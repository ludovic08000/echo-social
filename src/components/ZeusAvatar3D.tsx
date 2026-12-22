import { useEffect,useRef,useState,type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import type { ZeusMood } from '@/lib/zeusPersona';

interface ZeusAvatar3DProps { mood: ZeusMood; speaking?: boolean; compact?: boolean; name?: string; }
const moodLabel: Record<ZeusMood, string> = { joyful:'Jovial et positif',excited:'Enthousiaste',empathetic:'Doux et rassurant',calm:'Calme et disponible',thinking:'En pleine réflexion',speaking:'En train de parler',annoyed:'Pose une limite',ended:'Conversation interrompue' };
export function ZeusAvatar3D({ mood, speaking=false, compact=false, name='Zeus' }:ZeusAvatar3DProps){
  const effectiveMood=speaking?'speaking':mood;
  const [mouth,setMouth]=useState({open:false,intensity:0});
  const [sleeping,setSleeping]=useState(false);
  const sleepTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const wakeTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>{const listener=(event:Event)=>{const detail=(event as CustomEvent<{open:boolean;intensity:number}>).detail;if(detail)setMouth(detail);};window.addEventListener('zeux-lipsync',listener);return()=>window.removeEventListener('zeux-lipsync',listener);},[]);
  useEffect(()=>{
    clearTimeout(sleepTimer.current);clearTimeout(wakeTimer.current);setSleeping(false);
    if(compact||speaking||effectiveMood==='thinking'||effectiveMood==='annoyed'||effectiveMood==='ended')return;
    sleepTimer.current=setTimeout(()=>{setSleeping(true);wakeTimer.current=setTimeout(()=>setSleeping(false),6500);},18000);
    return()=>{clearTimeout(sleepTimer.current);clearTimeout(wakeTimer.current);};
  },[compact,effectiveMood,speaking]);
  return <div data-character-mood={mood} data-mouth-open={speaking&&mouth.open?'true':'false'} data-sleeping={sleeping?'true':'false'} style={{'--zeux-mouth':String(mouth.intensity)} as CSSProperties} className={cn('zeus-avatar-webgl','zeus-avatar-live3d',compact&&'zeus-avatar-webgl--compact',`zeus-avatar-webgl--${mood}`,speaking&&'zeus-avatar-webgl--speaking')} role="img" aria-label={`${name}, ${sleeping?'endormi':speaking?`${moodLabel[mood]}, en train de parler`:moodLabel[effectiveMood]}`} title={sleeping?'Zeux dort':speaking?`${moodLabel[mood]} — parle`:moodLabel[effectiveMood]}>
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
        <i className="zeux-muzzle"/><i className="zeux-nose"/><span className="zeus-avatar-webgl__mouth"><i/></span>
      </span>
      <span className="zeux-sleep">Z<sup>z</sup></span><span className="zeux-thought">•••</span>
    </span>
    {compact?null:<span className="zeus-avatar-webgl__status">{moodLabel[effectiveMood]}</span>}
  </div>;
}
