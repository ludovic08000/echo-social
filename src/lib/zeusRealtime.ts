import { supabase } from '@/integrations/supabase/client';
import { AudioLipSync } from '@/lib/voice/audioLipSync';

export type ZeuxRealtimeState = 'connecting'|'listening'|'speaking'|'ready'|'closed'|'error';
export interface ZeuxRealtimeCallbacks { onState:(state:ZeuxRealtimeState)=>void; onUserText?:(text:string)=>void; onAssistantText?:(text:string)=>void; onError?:(message:string)=>void; }

export class ZeuxRealtimeSession {
  private pc:RTCPeerConnection|null=null; private stream:MediaStream|null=null; private audio:HTMLAudioElement|null=null; private channel:RTCDataChannel|null=null;
  private lipSync=new AudioLipSync();
  constructor(private callbacks:ZeuxRealtimeCallbacks){}
  async connect():Promise<void>{
    this.callbacks.onState('connecting');
    const {data,error}=await supabase.functions.invoke('zeux-realtime-session',{body:{}});
    const key=data?.value || data?.client_secret?.value;
    if(error||!key)throw new Error(data?.error||error?.message||'Conversation Live indisponible');
    const pc=new RTCPeerConnection();this.pc=pc;
    const audio=document.createElement('audio');audio.autoplay=true;audio.setAttribute('playsinline','true');this.audio=audio;
    pc.ontrack=event=>{
      const remoteStream=event.streams[0] || new MediaStream([event.track]);
      audio.srcObject=remoteStream;
      void audio.play().catch(()=>undefined);
      void this.lipSync.attach(remoteStream);
    };
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});this.stream=stream;
    stream.getAudioTracks().forEach(track=>pc.addTrack(track,stream));
    const channel=pc.createDataChannel('oai-events');this.channel=channel;
    channel.onmessage=event=>this.handleEvent(event.data);
    channel.onopen=()=>this.callbacks.onState('listening');
    channel.onerror=()=>this.callbacks.onError?.('La liaison audio Live a été interrompue.');
    pc.onconnectionstatechange=()=>{if(['failed','disconnected'].includes(pc.connectionState))this.callbacks.onError?.('Connexion Live perdue.');};
    const offer=await pc.createOffer();await pc.setLocalDescription(offer);
    const answer=await fetch('https://api.openai.com/v1/realtime/calls',{method:'POST',body:offer.sdp,headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/sdp'}});
    if(!answer.ok)throw new Error('Connexion au service vocal impossible');
    await pc.setRemoteDescription({type:'answer',sdp:await answer.text()});
  }
  private handleEvent(raw:string){
    try{const event=JSON.parse(raw);const type=String(event.type||'');
      if(type==='input_audio_buffer.speech_started')this.callbacks.onState('listening');
      else if(type==='response.created'||type==='response.output_audio.delta')this.callbacks.onState('speaking');
      else if(type==='response.done')this.callbacks.onState('listening');
      else if(type.includes('input_audio_transcription')&&type.endsWith('completed'))this.callbacks.onUserText?.(event.transcript||'');
      else if(type==='response.output_audio_transcript.done')this.callbacks.onAssistantText?.(event.transcript||'');
      else if(type==='error')this.callbacks.onError?.(event.error?.message||'Erreur de conversation Live');
    }catch{/* Ignore unknown provider events. */}
  }
  close(){this.lipSync.stop();this.channel?.close();this.pc?.close();this.stream?.getTracks().forEach(track=>track.stop());if(this.audio){this.audio.pause();this.audio.srcObject=null;}this.callbacks.onState('closed');}
}
