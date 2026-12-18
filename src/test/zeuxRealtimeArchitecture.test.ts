import { describe,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';

const read=(path:string)=>readFileSync(path,'utf8');

describe('Zeux Realtime voice architecture',()=>{
  it('mints short-lived credentials only after server-side user and plan checks',()=>{
    const edge=read('supabase/functions/zeux-realtime-session/index.ts');
    expect(edge).toContain('userClient.auth.getUser()');
    expect(edge).toContain('hasCreatorVoiceAccess');
    expect(edge).toContain("Deno.env.get('OPENAI_API_KEY')");
    expect(edge).toContain('/v1/realtime/client_secrets');
    expect(edge).toContain('OpenAI-Safety-Identifier');
  });

  it('uses persistent WebRTC with semantic turn detection and interruptions',()=>{
    const edge=read('supabase/functions/zeux-realtime-session/index.ts');
    const client=read('src/lib/zeusRealtime.ts');
    expect(edge).toContain("type: 'semantic_vad'");
    expect(edge).toContain('interrupt_response: true');
    expect(client).toContain('new RTCPeerConnection()');
    expect(client).toContain('echoCancellation:true');
    expect(client).not.toContain('OPENAI_API_KEY');
  });
});
