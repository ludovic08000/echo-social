import { cn } from '@/lib/utils';
import type { ZeusMood } from '@/lib/zeusPersona';

interface ZeusAvatar3DProps { mood: ZeusMood; speaking?: boolean; compact?: boolean; name?: string; }
const moodLabel: Record<ZeusMood, string> = { joyful:'Jovial et positif',calm:'Calme et disponible',thinking:'En pleine réflexion',speaking:'En train de parler',annoyed:'Pose une limite',ended:'Conversation interrompue' };
const moodAsset: Record<ZeusMood, string> = {
  joyful:'/zeux-mood-kind.png',
  calm:'/zeux-mood-kind.png',
  speaking:'/zeux-mood-kind.png',
  thinking:'/zeux-mood-guard.png',
  annoyed:'/zeux-mood-angry.png',
  ended:'/zeux-mood-angry.png',
};

export function ZeusAvatar3D({ mood, speaking=false, compact=false, name='Zeus' }:ZeusAvatar3DProps){
  const effectiveMood=speaking?'speaking':mood;
  return <div className={cn('zeus-avatar-webgl',compact&&'zeus-avatar-webgl--compact',`zeus-avatar-webgl--${effectiveMood}`)} role="img" aria-label={`${name}, ${moodLabel[effectiveMood]}`} title={moodLabel[effectiveMood]}>
    <span className="zeus-avatar-webgl__aura" aria-hidden="true" />
    <img src={moodAsset[effectiveMood]} alt="" className="zeus-avatar-webgl__mascot" draggable={false} aria-hidden="true" />
    {compact?null:<span className="zeus-avatar-webgl__status">{moodLabel[effectiveMood]}</span>}
  </div>;
}
