import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { ZeusMood } from '@/lib/zeusPersona';
import type { LipSyncFrame } from '@/lib/voice/audioLipSync';

interface ZeusAvatar3DProps { mood: ZeusMood; speaking?: boolean; compact?: boolean; name?: string; }
const moodLabel: Record<ZeusMood, string> = { joyful:'Jovial et positif',excited:'Enthousiaste',empathetic:'Doux et rassurant',calm:'Calme et disponible',thinking:'En pleine réflexion',speaking:'En train de parler',annoyed:'Pose une limite',ended:'Conversation interrompue' };
function ZeusMouth({ mood, opening }: { mood: ZeusMood; opening: number }) {
  const clip = useId();
  const firm = mood === 'annoyed' || mood === 'ended';
  const happy = mood === 'joyful' || mood === 'excited';
  // Both curves share their corners. Only the jaw drops as the sound gets louder.
  const corner = firm ? 26 : happy ? 9 : 16;
  const curve = firm ? 12 : happy ? 34 : 26;
  const x = (happy ? 6 : 12) + 6 * opening;
  const y = corner + (13 - corner) * opening;
  const upper = curve + (2 - curve) * opening;
  const lower = curve + (62 - curve) * opening;
  const outline = `M${x} ${y} C${x+9} ${upper} ${91-x} ${upper} ${100-x} ${y} C${91-x} ${lower} ${x+9} ${lower} ${x} ${y} Z`;
  return (
    <svg className="zeus-avatar-webgl__mouth" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true">
      <path d={outline} fill="#39162b" stroke="#1b1225" strokeWidth="8" strokeLinejoin="round" />
      {opening > 0 && <>
        <defs><clipPath id={clip}><path d={outline} /></clipPath></defs>
        <g clipPath={`url(#${clip})`}>
          <ellipse cx="50" cy={y + (lower - y) * 0.81} rx="26" ry={16 * opening} fill="#f87992" />
        </g>
      </>}
    </svg>
  );
}

export function ZeusAvatar3D({ mood, speaking=false, compact=false, name='Zeus' }:ZeusAvatar3DProps){
  const effectiveMood=speaking?'speaking':mood;
  const [intensity, setIntensity] = useState(0);
  const opening = speaking ? intensity : 0;
  const [sleeping,setSleeping]=useState(false);
  const sleepTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const wakeTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(() => {
    const listener = (event: Event) => {
      const frame = (event as CustomEvent<LipSyncFrame>).detail;
      setIntensity(frame?.open && Number.isFinite(frame.intensity) ? Math.min(1, Math.max(0, frame.intensity)) : 0);
    };
    window.addEventListener('zeux-lipsync', listener);
    return () => window.removeEventListener('zeux-lipsync', listener);
  }, []);
  useEffect(() => {
    if (!speaking) setIntensity(0);
  }, [speaking]);
  useEffect(()=>{
    clearTimeout(sleepTimer.current);clearTimeout(wakeTimer.current);setSleeping(false);
    if(compact||speaking||effectiveMood==='thinking'||effectiveMood==='annoyed'||effectiveMood==='ended')return;
    sleepTimer.current=setTimeout(()=>{setSleeping(true);wakeTimer.current=setTimeout(()=>setSleeping(false),6500);},18000);
    return()=>{clearTimeout(sleepTimer.current);clearTimeout(wakeTimer.current);};
  },[compact,effectiveMood,speaking]);
  return <div data-character-mood={mood} data-mouth-open={opening>0?'true':'false'} data-sleeping={sleeping?'true':'false'} className={cn('zeus-avatar-webgl','zeus-avatar-live3d',compact&&'zeus-avatar-webgl--compact',`zeus-avatar-webgl--${mood}`,speaking&&'zeus-avatar-webgl--speaking')} role="img" aria-label={`${name}, ${sleeping?'endormi':speaking?`${moodLabel[mood]}, en train de parler`:moodLabel[effectiveMood]}`} title={sleeping?'Zeux dort':speaking?`${moodLabel[mood]} — parle`:moodLabel[effectiveMood]}>
    <span className="zeus-avatar-webgl__aura" aria-hidden="true" />
    <span className="zeux-creature" aria-hidden="true">
      <span className="zeux-tail"><i/><b/></span>
      <span className="zeux-body"><i className="zeux-chest"/><i className="zeux-core">ϟ</i></span>
      <span className="zeux-leg zeux-leg--left"><i/></span><span className="zeux-leg zeux-leg--right"><i/></span>
      <span className="zeux-head">
        <i className="zeux-ear zeux-ear--left"/><i className="zeux-ear zeux-ear--right"/>
        <i className="zeux-tuft zeux-tuft--one"/><i className="zeux-tuft zeux-tuft--two"/><i className="zeux-tuft zeux-tuft--three"/>
        <span className="zeux-eye zeux-eye--left"><i/></span><span className="zeux-eye zeux-eye--right"><i/></span>
        <i className="zeux-brow zeux-brow--left"/><i className="zeux-brow zeux-brow--right"/>
        <span className="zeux-muzzle">
          <i className="zeux-nose" />
          <ZeusMouth mood={mood} opening={opening} />
        </span>
      </span>
      <span className="zeux-sleep">Z<sup>z</sup></span><span className="zeux-thought">•••</span>
    </span>
    {compact?null:<span className="zeus-avatar-webgl__status">{moodLabel[effectiveMood]}</span>}
  </div>;
}
