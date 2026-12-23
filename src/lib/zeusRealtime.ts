import { supabase } from '@/integrations/supabase/client';
import { AudioLipSync } from '@/lib/voice/audioLipSync';

export type ZeuxRealtimeState = 'connecting' | 'listening' | 'speaking' | 'ready' | 'closed' | 'error';
export interface ZeuxRealtimeCallbacks {
  onState: (state: ZeuxRealtimeState) => void;
  onUserText?: (text: string) => void;
  onAssistantText?: (text: string) => void;
  onError?: (message: string) => void;
}

export class ZeuxRealtimeSession {
  private pc: RTCPeerConnection | null = null;
  private stream: MediaStream | null = null;
  private audio: HTMLAudioElement | null = null;
  private channel: RTCDataChannel | null = null;
  private readonly lifetime = new AbortController();
  private playing = false;
  private generatingId: string | null = null;
  private outputId: string | null = null;
  private interruptedId: string | null = null;
  private drainTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly lipSync = new AudioLipSync(() => {
    if (this.drainTimer !== null) this.finishOutput();
  });

  constructor(private callbacks: ZeuxRealtimeCallbacks) {}

  async connect(): Promise<void> {
    const { signal } = this.lifetime;
    if (signal.aborted) return;
    this.callbacks.onState('connecting');
    this.lipSync.prepare();
    try {
      const { data, error } = await supabase.functions.invoke('zeux-realtime-session', { body: {} });
      if (signal.aborted) return;
      const key = data?.value || data?.client_secret?.value;
      if (error || !key) throw new Error(data?.error || error?.message || 'Conversation Live indisponible');

      const pc = this.pc = new RTCPeerConnection();
      const audio = this.audio = document.createElement('audio');
      audio.autoplay = true;
      audio.setAttribute('playsinline', 'true');
      audio.onwaiting = audio.onpause = () => {
        this.playing = false;
        this.lipSync.setActive(false);
        if (this.outputId !== null) this.callbacks.onState('listening');
      };
      audio.onplaying = () => {
        if (signal.aborted || this.playing) return;
        this.playing = true;
        this.startOutputIfReady();
      };
      pc.ontrack = async event => {
        if (signal.aborted) return;
        const remoteStream = event.streams[0] || new MediaStream([event.track]);
        this.playing = false;
        audio.srcObject = remoteStream;
        this.lipSync.attach(remoteStream);
        try {
          await audio.play();
          if (signal.aborted || audio.srcObject !== remoteStream || this.playing) return;
          this.playing = true;
          this.startOutputIfReady();
        } catch {
          if (audio.srcObject === remoteStream) this.fail('La lecture audio Live est bloquée. Relancez le micro pour réessayer.');
        }
      };
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation:true, noiseSuppression: true, autoGainControl: true }, video: false,
      });
      if (signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      stream.getAudioTracks().forEach(track => pc.addTrack(track, stream));
      const channel = this.channel = pc.createDataChannel('oai-events');
      channel.onmessage = event => this.handleEvent(event.data);
      channel.onopen = () => {
        if (!signal.aborted) this.callbacks.onState('listening');
      };
      channel.onerror = channel.onclose = () => this.fail('La liaison audio Live a été interrompue.');
      pc.onconnectionstatechange = () => {
        if (['failed', 'disconnected'].includes(pc.connectionState)) this.fail('Connexion Live perdue.');
      };
      const offer = await pc.createOffer();
      if (signal.aborted) return;
      await pc.setLocalDescription(offer);
      const answer = await fetch('https://api.openai.com/v1/realtime/calls', {
        method: 'POST', body: offer.sdp, headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/sdp' }, signal,
      });
      if (!answer.ok) throw new Error('Connexion au service vocal impossible');
      const sdp = await answer.text();
      if (!signal.aborted) await pc.setRemoteDescription({ type: 'answer', sdp });
    } catch (error) {
      if (signal.aborted) return;
      this.close();
      throw error;
    }
  }

  private startOutputIfReady() {
    if (!this.playing || this.outputId === null) return;
    this.callbacks.onState('speaking');
    this.lipSync.setActive(true);
  }

  private clearDrainTimer() {
    if (this.drainTimer !== null) clearTimeout(this.drainTimer);
    this.drainTimer = null;
  }

  private finishOutput() {
    this.clearDrainTimer();
    this.outputId = null;
    this.lipSync.setActive(false);
    this.callbacks.onState('listening');
  }

  private handleEvent(raw: string) {
    if (this.lifetime.signal.aborted) return;
    let event;
    try { event = JSON.parse(raw); } catch { return; }
    const type = String(event?.type || '');
    const id = event?.response_id ?? event?.response?.id;
    const matches = !id || this.outputId === id;
    const interruptible = matches || (this.outputId === null && id === this.generatingId);

    // response.created / response.done describe generation, not WebRTC playout.
    if (type === 'response.created') {
      this.generatingId = id ?? null;
    } else if (type === 'output_audio_buffer.started') {
      if (id && id === this.interruptedId) return;
      this.clearDrainTimer();
      this.outputId = id ?? '';
      this.startOutputIfReady();
    } else if (type === 'output_audio_buffer.stopped' && matches) {
      // The server drained its buffer. Let any audible local tail finish, bounded
      // in case requestAnimationFrame is suspended or the track produces noise.
      if (!this.lipSync.open) this.finishOutput();
      else if (this.drainTimer === null) this.drainTimer = setTimeout(() => this.finishOutput(), 450);
    } else if (type === 'input_audio_buffer.speech_started' ||
        (type === 'output_audio_buffer.cleared' && interruptible) ||
        (type === 'response.done' && interruptible && ['cancelled', 'failed'].includes(event.response?.status))) {
      this.interruptedId = id ?? this.outputId ?? this.generatingId ?? this.interruptedId;
      this.finishOutput();
    } else if (type === 'response.done' && id === this.generatingId) {
      this.generatingId = null;
    } else if (type.includes('input_audio_transcription') && type.endsWith('completed')) {
      this.callbacks.onUserText?.(event.transcript || '');
    } else if (type === 'response.output_audio_transcript.done' && (!id || id !== this.interruptedId)) {
      this.callbacks.onAssistantText?.(event.transcript || '');
    } else if (type === 'error') {
      this.fail(event.error?.message || 'Erreur de conversation Live');
    }
  }

  private fail(message: string) {
    if (this.lifetime.signal.aborted) return;
    this.close();
    this.callbacks.onError?.(message);
  }

  close() {
    if (this.lifetime.signal.aborted) return;
    this.lifetime.abort();
    this.clearDrainTimer();
    this.lipSync.stop();
    this.channel?.close();
    this.pc?.close();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.audio) {
      this.audio.onplaying = this.audio.onwaiting = this.audio.onpause = null;
      this.audio.pause();
      this.audio.srcObject = null;
    }
    this.callbacks.onState('closed');
  }
}
