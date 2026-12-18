import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';
import { hasCreatorVoiceAccess } from '../_shared/creator-access.ts';

serve(async req => {
  const cors = getCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Méthode refusée' }), { status: 405, headers: { ...cors, 'Content-Type': 'application/json' } });
  try {
    const authorization = req.headers.get('Authorization') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error } = await userClient.auth.getUser();
    if (error || !user) return new Response(JSON.stringify({ error: 'Non autorisé' }), { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } });
    const serviceClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (!(await hasCreatorVoiceAccess(serviceClient, user.id))) return new Response(JSON.stringify({ error: 'Accès vocal Créateur requis' }), { status: 403, headers: { ...cors, 'Content-Type': 'application/json' } });
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) return new Response(JSON.stringify({ error: 'Conversation Live non configurée', configured: false }), { status: 503, headers: { ...cors, 'Content-Type': 'application/json' } });
    const safetyId = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user.id)).then(buffer => Array.from(new Uint8Array(buffer)).map(byte => byte.toString(16).padStart(2, '0')).join(''));
    const upstream = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'OpenAI-Safety-Identifier': safetyId },
      body: JSON.stringify({ session: {
        type: 'realtime', model: 'gpt-realtime-2.1',
        instructions: 'Tu es Zeux, compagnon vocal français de ForSure. Réponds naturellement, chaleureusement et brièvement. Laisse la personne finir, accepte les interruptions et ne prétends jamais avoir exécuté une action du site. Pour toute action, invite simplement à utiliser le chat Zeux sécurisé.',
        audio: { input: { turn_detection: { type: 'semantic_vad', eagerness: 'auto', create_response: true, interrupt_response: true } }, output: { voice: 'marin' } },
      } }),
    });
    const payload = await upstream.text();
    return new Response(payload, { status: upstream.status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('zeux-realtime-session', error);
    return new Response(JSON.stringify({ error: 'Session Live indisponible' }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
});
