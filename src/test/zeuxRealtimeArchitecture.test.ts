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

  it('drives the avatar mouth from the remote audio and tears the analyser down',()=>{
    const client=read('src/lib/zeusRealtime.ts');
    const lipSync=read('src/lib/voice/audioLipSync.ts');
    expect(client).toContain('this.lipSync.attach(remoteStream)');
    expect(client).toContain('this.lipSync.stop()');
    expect(lipSync).toContain('getByteTimeDomainData');
    expect(lipSync).toContain("new CustomEvent(LIP_SYNC_EVENT");
    expect(lipSync).toContain('cancelAnimationFrame');
    expect(lipSync).toContain('context.close()');
  });
});
