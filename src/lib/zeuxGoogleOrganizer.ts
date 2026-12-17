import { supabase } from '@/integrations/supabase/client';

export type GoogleOrganizerStatus = { configured:boolean; maps_configured:boolean; connected:boolean; email:string|null; scopes:string[] };

async function call<T>(action:string,payload:Record<string,unknown>={}):Promise<T>{
  const {data:{session}}=await supabase.auth.getSession();
  if(!session)throw new Error('Reconnectez-vous.');
  const response=await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/zeux-google-organizer`,{
    method:'POST',headers:{'content-type':'application/json',Authorization:`Bearer ${session.access_token}`,apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY},
    body:JSON.stringify({action,...payload}),
  });
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||'Service Google indisponible.');
  return result as T;
}

export const zeuxGoogleOrganizer={
  status:()=>call<GoogleOrganizerStatus>('status'),
  connect:async()=>{const result=await call<{url:string}>('start',{redirect_path:'/settings?tab=organizer'});window.location.assign(result.url);},
  disconnect:()=>call<GoogleOrganizerStatus>('disconnect'),
  listAgenda:(timeMin?:string)=>call<{items?:unknown[]}>('calendar_list',{time_min:timeMin}),
  createEvent:(event:Record<string,unknown>,confirmed=false)=>call('calendar_create',{...event,confirmed}),
  searchPlaces:(query:string,limit=8)=>call<{places?:unknown[]}>('place_search',{query,limit}),
  computeRoute:(origin:string,destination:string,travelMode='DRIVE')=>call<{routes?:unknown[]}>('route',{origin,destination,travel_mode:travelMode}),
};
