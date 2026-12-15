import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { createZeusWebGLRenderer } from '@/lib/zeusWebGL';
import type { ZeusMood } from '@/lib/zeusPersona';

interface ZeusAvatar3DProps { mood: ZeusMood; speaking?: boolean; compact?: boolean; name?: string; }
const moodLabel: Record<ZeusMood, string> = { joyful:'Jovial et positif',calm:'Calme et disponible',thinking:'En pleine réflexion',speaking:'En train de parler',annoyed:'Pose une limite',ended:'Conversation interrompue' };

export function ZeusAvatar3D({ mood, speaking=false, compact=false, name='Zeus' }:ZeusAvatar3DProps){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const rendererRef=useRef<ReturnType<typeof createZeusWebGLRenderer>|null>(null);
  const effectiveMood=speaking?'speaking':mood;
  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas||typeof WebGLRenderingContext==='undefined')return;
    const renderer=createZeusWebGLRenderer(canvas,{compact});rendererRef.current=renderer;
    return()=>{renderer.dispose();rendererRef.current=null;};
  },[compact]);
  useEffect(()=>{rendererRef.current?.setState({mood:effectiveMood,speaking});},[effectiveMood,speaking]);
  return <div className={cn('zeus-avatar-webgl',compact&&'zeus-avatar-webgl--compact',`zeus-avatar-webgl--${effectiveMood}`)} role="img" aria-label={`${name}, ${moodLabel[effectiveMood]}`} title={moodLabel[effectiveMood]}>
    <canvas ref={canvasRef} className="zeus-avatar-webgl__canvas" aria-hidden="true" />
    <span className="zeus-avatar-webgl__fallback" aria-hidden="true">Z</span>
    {compact?null:<span className="zeus-avatar-webgl__status">{moodLabel[effectiveMood]}</span>}
  </div>;
}
