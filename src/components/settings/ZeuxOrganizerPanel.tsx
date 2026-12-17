import { useEffect,useState } from 'react';
import { CalendarDays,Link2,Loader2,MapPinned,ShieldCheck,Unlink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { zeuxGoogleOrganizer,type GoogleOrganizerStatus } from '@/lib/zeuxGoogleOrganizer';

export function ZeuxOrganizerPanel(){
  const [status,setStatus]=useState<GoogleOrganizerStatus|null>(null);
  const [busy,setBusy]=useState(false);
  const refresh=async()=>{try{setStatus(await zeuxGoogleOrganizer.status());}catch(error){toast.error(error instanceof Error?error.message:'Connexion Google indisponible');}};
  useEffect(()=>{void refresh();},[]);
  const run=async(task:()=>Promise<unknown>)=>{setBusy(true);try{await task();await refresh();}catch(error){toast.error(error instanceof Error?error.message:'Action impossible');}finally{setBusy(false);}};
  return <div className="space-y-4">
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex items-start gap-3"><div className="rounded-xl bg-primary/10 p-2"><CalendarDays className="h-5 w-5 text-primary"/></div><div className="flex-1">
        <h3 className="font-semibold">Zeux organisateur</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Agenda Google, recherche d’hôtels et de lieux, calcul des trajets et propositions d’organisation.</p>
      </div></div>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3">
        <div><p className="text-sm font-medium">{status?.connected?'Compte Google connecté':'Google non connecté'}</p><p className="text-xs text-muted-foreground">{status?.email||'Connexion séparée et révocable'}</p></div>
        {!status?<Loader2 className="h-4 w-4 animate-spin"/>:status.connected?<Button variant="outline" disabled={busy} onClick={()=>void run(()=>zeuxGoogleOrganizer.disconnect())}><Unlink className="mr-2 h-4 w-4"/>Déconnecter</Button>:<Button disabled={busy||!status.configured} onClick={()=>void run(()=>zeuxGoogleOrganizer.connect())}><Link2 className="mr-2 h-4 w-4"/>{status.configured?'Connecter Google':'Configuration requise'}</Button>}
      </div>
      {status&&!status.configured&&<p className="mt-2 text-xs text-amber-600">Le propriétaire doit terminer la configuration OAuth Google avant d’activer cette connexion.</p>}
    </div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border p-3"><MapPinned className="mb-2 h-4 w-4 text-primary"/><p className="text-sm font-medium">Trajets et hôtels</p><p className="text-xs text-muted-foreground">Recherche et comparaison. Aucune réservation ni paiement automatique.</p></div><div className="rounded-xl border p-3"><ShieldCheck className="mb-2 h-4 w-4 text-emerald-500"/><p className="text-sm font-medium">Confirmation obligatoire</p><p className="text-xs text-muted-foreground">Zeux demande votre accord avant de créer ou modifier un événement.</p></div></div>
  </div>;
}
