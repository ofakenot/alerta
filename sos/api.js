/* Rescate Paraguay — llamadas al servidor. Una sola forma: POST /rest/v1/rpc/<función>
   (Supabase/PostgREST). La usan la página y el service worker. */
self.API = {
  on(){ const C=self.CONFIG||{}; return !!(C.apiUrl&&C.apiKey); },
  async call(fn,args){
    const C=self.CONFIG||{};
    if(!this.on()){ const e=new Error('sin servidor'); e.offline=true; throw e; }
    const r=await fetch(C.apiUrl.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{ method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json',apikey:C.apiKey,Authorization:'Bearer '+C.apiKey},
      body:JSON.stringify(args||{}) });
    if(!r.ok){ const e=new Error('HTTP '+r.status); e.status=r.status; throw e; }
    const t=await r.text(); return t?JSON.parse(t):null;
  }
};
