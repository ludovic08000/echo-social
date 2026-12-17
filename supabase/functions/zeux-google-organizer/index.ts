import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';

const enc = new TextEncoder();
const dec = new TextDecoder();
const GOOGLE_SCOPES = [
  'openid', 'email',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
];

function b64(bytes: Uint8Array): string {
  let out = ''; for (const byte of bytes) out += String.fromCharCode(byte);
  return btoa(out);
}
function unb64(value: string): Uint8Array {
  const raw = atob(value); return Uint8Array.from(raw, char => char.charCodeAt(0));
}
async function sha256(value: string): Promise<string> {
  return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(value))));
}
async function tokenKey(): Promise<CryptoKey> {
  const raw = Deno.env.get('ZEUX_GOOGLE_TOKEN_KEY');
  if (!raw) throw new Error('GOOGLE_ORGANIZER_NOT_CONFIGURED');
  const bytes = unb64(raw);
  if (bytes.length !== 32) throw new Error('GOOGLE_ORGANIZER_KEY_INVALID');
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(value: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await tokenKey(), enc.encode(value));
  return `${b64(iv)}.${b64(new Uint8Array(cipher))}`;
}
async function open(ciphertext: string): Promise<string> {
  const [iv, body] = ciphertext.split('.');
  if (!iv || !body) throw new Error('GOOGLE_TOKEN_CORRUPT');
  return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await tokenKey(), unb64(body)));
}
function serviceClient() {
  const url = Deno.env.get('SUPABASE_URL')!;
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const current = Deno.env.get('SUPABASE_SECRET_KEYS');
  const key = legacy || (current ? JSON.parse(current).default : '');
  if (!key) throw new Error('SERVICE_KEY_MISSING');
  return createClient(url, key, { auth: { persistSession: false } });
}
async function caller(req: Request) {
  const bearer = req.headers.get('Authorization');
  if (!bearer?.startsWith('Bearer ')) return null;
  const url = Deno.env.get('SUPABASE_URL')!;
  const publishable = Deno.env.get('SUPABASE_ANON_KEY') || JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}').default;
  const client = createClient(url, publishable, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false } });
  return (await client.auth.getUser()).data.user;
}
function json(req: Request, body: unknown, status = 200) {
  return Response.json(body, { status, headers: getCorsHeaders(req) });
}
function safePath(value: unknown): string {
  return typeof value === 'string' && /^\/[a-z0-9?=&_-]*$/i.test(value) ? value : '/settings?tab=organizer';
}
async function refreshToken(row: any, admin: ReturnType<typeof serviceClient>) {
  if (new Date(row.token_expires_at).getTime() > Date.now() + 60_000) return open(row.access_token_ciphertext);
  if (!row.refresh_token_ciphertext) throw new Error('GOOGLE_RECONNECT_REQUIRED');
  const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({
    client_id: Deno.env.get('GOOGLE_ORGANIZER_CLIENT_ID')!,
    client_secret: Deno.env.get('GOOGLE_ORGANIZER_CLIENT_SECRET')!,
    refresh_token: await open(row.refresh_token_ciphertext), grant_type: 'refresh_token',
  }) });
  const token = await response.json();
  if (!response.ok || !token.access_token) throw new Error('GOOGLE_RECONNECT_REQUIRED');
  await admin.from('zeux_google_connections').update({
    access_token_ciphertext: await seal(token.access_token),
    token_expires_at: new Date(Date.now() + Number(token.expires_in || 3600) * 1000).toISOString(), updated_at: new Date().toISOString(),
  }).eq('user_id', row.user_id);
  return token.access_token as string;
}
async function google(accessToken: string, url: string, init?: RequestInit) {
  const response = await fetch(url, { ...init, headers: { Authorization: `Bearer ${accessToken}`, 'content-type': 'application/json', ...(init?.headers || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `GOOGLE_API_${response.status}`);
  return body;
}

Deno.serve(async req => {
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const admin = serviceClient();
  const url = new URL(req.url);
  try {
    if (req.method === 'GET' && url.searchParams.has('code')) {
      const state = url.searchParams.get('state') || '';
      const { data: stateRow } = await admin.from('zeux_google_oauth_states').select('*').eq('state_hash', await sha256(state)).gt('expires_at', new Date().toISOString()).maybeSingle();
      if (!stateRow) return new Response('État OAuth expiré.', { status: 400 });
      await admin.from('zeux_google_oauth_states').delete().eq('state_hash', stateRow.state_hash);
      const redirectUri = Deno.env.get('ZEUX_GOOGLE_REDIRECT_URI')!;
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({
        code: url.searchParams.get('code')!, client_id: Deno.env.get('GOOGLE_ORGANIZER_CLIENT_ID')!, client_secret: Deno.env.get('GOOGLE_ORGANIZER_CLIENT_SECRET')!, redirect_uri: redirectUri, grant_type: 'authorization_code',
      }) });
      const tokens = await tokenResponse.json();
      if (!tokenResponse.ok || !tokens.access_token) throw new Error('GOOGLE_OAUTH_EXCHANGE_FAILED');
      const info = await google(tokens.access_token, 'https://openidconnect.googleapis.com/v1/userinfo');
      const previous = await admin.from('zeux_google_connections').select('refresh_token_ciphertext').eq('user_id', stateRow.user_id).maybeSingle();
      await admin.from('zeux_google_connections').upsert({
        user_id: stateRow.user_id, google_subject: info.sub, google_email: info.email,
        access_token_ciphertext: await seal(tokens.access_token),
        refresh_token_ciphertext: tokens.refresh_token ? await seal(tokens.refresh_token) : previous.data?.refresh_token_ciphertext,
        token_expires_at: new Date(Date.now() + Number(tokens.expires_in || 3600) * 1000).toISOString(),
        scopes: String(tokens.scope || '').split(' ').filter(Boolean), updated_at: new Date().toISOString(),
      });
      return Response.redirect(`https://forsure.fans${safePath(stateRow.redirect_path)}&google=connected`, 302);
    }

    const user = await caller(req);
    if (!user) return json(req, { error: 'Non autorisé' }, 401);
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const action = body.action || 'status';
    const oauthConfigured=Boolean(Deno.env.get('GOOGLE_ORGANIZER_CLIENT_ID')&&Deno.env.get('GOOGLE_ORGANIZER_CLIENT_SECRET')&&Deno.env.get('ZEUX_GOOGLE_REDIRECT_URI')&&Deno.env.get('ZEUX_GOOGLE_TOKEN_KEY'));
    if (action === 'start') {
      if(!oauthConfigured)return json(req,{error:'GOOGLE_ORGANIZER_NOT_CONFIGURED'},503);
      const state = b64(crypto.getRandomValues(new Uint8Array(32)));
      await admin.from('zeux_google_oauth_states').insert({ state_hash: await sha256(state), user_id: user.id, redirect_path: safePath(body.redirect_path), expires_at: new Date(Date.now() + 10 * 60_000).toISOString() });
      const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      auth.search = new URLSearchParams({ client_id: Deno.env.get('GOOGLE_ORGANIZER_CLIENT_ID')!, redirect_uri: Deno.env.get('ZEUX_GOOGLE_REDIRECT_URI')!, response_type: 'code', scope: GOOGLE_SCOPES.join(' '), access_type: 'offline', include_granted_scopes: 'true', prompt: 'consent', state }).toString();
      return json(req, { url: auth.toString() });
    }
    if (action === 'disconnect') {
      await admin.from('zeux_google_connections').delete().eq('user_id', user.id);
      return json(req, { connected: false });
    }
    const { data: connection } = await admin.from('zeux_google_connections').select('*').eq('user_id', user.id).maybeSingle();
    if (action === 'status') return json(req, { configured:oauthConfigured, maps_configured:Boolean(Deno.env.get('GOOGLE_MAPS_API_KEY')), connected: Boolean(connection), email: connection?.google_email || null, scopes: connection?.scopes || [] });
    if (!connection) return json(req, { error: 'GOOGLE_NOT_CONNECTED' }, 409);
    const access = await refreshToken(connection, admin);
    if (action === 'calendar_list') {
      const params = new URLSearchParams({ singleEvents: 'true', orderBy: 'startTime', timeMin: body.time_min || new Date().toISOString(), maxResults: String(Math.min(Number(body.limit || 20), 50)) });
      return json(req, await google(access, `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`));
    }
    if (action === 'calendar_create') {
      if (body.confirmed !== true) return json(req, { error: 'CONFIRMATION_REQUIRED' }, 409);
      const event = { summary: String(body.summary || '').slice(0, 300), description: String(body.description || '').slice(0, 4000), start: body.start, end: body.end, location: body.location };
      if (!event.summary || !event.start || !event.end) return json(req, { error: 'EVENT_INVALID' }, 400);
      return json(req, await google(access, 'https://www.googleapis.com/calendar/v3/calendars/primary/events', { method: 'POST', body: JSON.stringify(event) }));
    }
    const mapsKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
    if (!mapsKey) throw new Error('GOOGLE_MAPS_NOT_CONFIGURED');
    if (action === 'place_search') {
      const query = String(body.query || '').slice(0, 300);
      if (!query) return json(req, { error: 'QUERY_REQUIRED' }, 400);
      const result = await fetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': mapsKey, 'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.googleMapsUri,places.primaryType' }, body: JSON.stringify({ textQuery: query, maxResultCount: Math.min(Number(body.limit || 10), 20), languageCode: 'fr' }) });
      return json(req, await result.json(), result.status);
    }
    if (action === 'route') {
      const result = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': mapsKey, 'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.description' }, body: JSON.stringify({ origin: { address: String(body.origin || '') }, destination: { address: String(body.destination || '') }, travelMode: body.travel_mode || 'DRIVE', computeAlternativeRoutes: true, languageCode: 'fr-FR' }) });
      return json(req, await result.json(), result.status);
    }
    return json(req, { error: 'ACTION_NOT_SUPPORTED' }, 400);
  } catch (error) {
    console.error('zeux-google-organizer', error);
    return json(req, { error: error instanceof Error ? error.message : 'Erreur interne' }, 500);
  }
});
