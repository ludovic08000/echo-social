import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
const read=(path:string)=>readFileSync(path,'utf8');

describe('Zeux Google organizer security architecture',()=>{
  it('keeps encrypted tokens unavailable to browser roles',()=>{
    const sql=read('supabase/migrations/20261217102420_zeux_google_organizer.sql');
    expect(sql).toContain('access_token_ciphertext');
    expect(sql).toContain('enable row level security');
    expect(sql).toContain('revoke all on table public.zeux_google_connections from anon, authenticated');
    expect(sql).toContain('references public.profiles(user_id) on delete cascade');
    expect(sql).not.toContain('references auth.users');
  });
  it('requires a valid user and explicit confirmation for calendar writes',()=>{
    const fn=read('supabase/functions/zeux-google-organizer/index.ts');
    expect(fn).toContain('const user = await caller(req)');
    expect(fn).toContain("body.confirmed !== true");
    expect(fn).toContain("error: 'CONFIRMATION_REQUIRED'");
  });
  it('never grants Gmail access and keeps travel APIs server-side',()=>{
    const fn=read('supabase/functions/zeux-google-organizer/index.ts');
    expect(fn).not.toContain('auth/gmail');
    expect(fn).toContain('https://places.googleapis.com/v1/places:searchText');
    expect(fn).toContain('https://routes.googleapis.com/directions/v2:computeRoutes');
    expect(fn).toContain("Deno.env.get('GOOGLE_MAPS_API_KEY')");
  });
  it('exposes organizer controls in settings and Zeux actions',()=>{
    expect(read('src/pages/Settings.tsx')).toContain("'organizer'");
    expect(read('src/components/ZeusCompanion.tsx')).toContain("action.type==='calendar_create'");
    expect(read('supabase/functions/agent-chat/index.ts')).toContain('Toute écriture dans Google Calendar exige la confirmation explicite');
  });
});
