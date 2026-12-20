import {Collector,configuration} from "../seo-weekly-report/collector.ts";

const get=(name:string)=>Deno.env.get(name);
async function check(service:string){
  const signal=AbortSignal.timeout(9000);
  let status=502;
  const send=async(url:string,init:RequestInit={})=>{
    const r=await fetch(url,{...init,redirect:"error",signal});
    status=r.status;
    return r;
  };
  try {
    let url="", token="", init:RequestInit={};
    const headers:Record<string,string>={};
    if(["GA4","Google Search Console","Google Business Profile"].includes(service)){
      const c=configuration(get);
      const business=service==="Google Business Profile";
      if(business&&!/^locations\/\d+$/.test(c.businessLocation)) return 424;
      token=await new Collector(c,(url,opts)=>send(String(url),opts)).token(business);
      if(service==="GA4"){
        url="https://analyticsdata.googleapis.com/v1beta/properties/"+encodeURIComponent(c.property)+":runReport";
        headers["Content-Type"]="application/json";
        init={method:"POST",body:JSON.stringify({dateRanges:[{startDate:"yesterday",endDate:"yesterday"}],metrics:[{name:"sessions"}],limit:"1"})};
      } else if(business){
        const u=new URL("https://businessprofileperformance.googleapis.com/v1/"+c.businessLocation+":fetchMultiDailyMetricsTimeSeries");
        u.searchParams.set("dailyMetrics","WEBSITE_CLICKS");
        const date=new Date(Date.now()-7*86400000);
        for(const part of ["startDate","endDate"]){
          const prefix="dailyRange."+part+".";
          u.searchParams.set(prefix+"year",String(date.getUTCFullYear()));
          u.searchParams.set(prefix+"month",String(date.getUTCMonth()+1));
          u.searchParams.set(prefix+"day",String(date.getUTCDate()));
        }
        url=u.href;
      } else url="https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(c.site);
    } else if(service==="LinkedIn Organic"){
      token=get("LINKEDIN_ACCESS_TOKEN")||"";
      const id=get("LINKEDIN_ORGANIZATION_ID");
      if(!id) return 424;
      headers["LinkedIn-Version"]=get("LINKEDIN_API_VERSION")||"202609";
      headers["X-Restli-Protocol-Version"]="2.0.0";
      url="https://api.linkedin.com/rest/organizations/"+encodeURIComponent(id);
    } else if(service==="Facebook"||service==="Instagram"){
      token=get("META_PAGE_ACCESS_TOKEN")||"";
      const id=get(service==="Facebook"?"FACEBOOK_PAGE_ID":"INSTAGRAM_ACCOUNT_ID");
      if(!id) return 424;
      url="https://graph.facebook.com/"+(get("META_GRAPH_VERSION")||"v25.0")+"/"+encodeURIComponent(id)+"?fields=id";
    } else if(service==="Windsor.ai"){
      const key=get("WINDSOR_API_KEY");
      if(!key) return 424;
      url="https://connectors.windsor.ai/googleanalytics4?fields=date,sessions&date_preset=last_1d&api_key="+encodeURIComponent(key);
    } else return 400;
    if(token) headers.Authorization="Bearer "+token;
    else if(service!=="Windsor.ai") return 424;
    const response=await send(url,{...init,headers});
    const raw=await response.text();
    if(service==="Windsor.ai" && (response.status===402 || /reads are paused|your free plan|upgrade your plan|quota exceeded|account limit/i.test(raw))) return 429;
    let data;
    try {data=JSON.parse(raw);} catch {return response.ok?502:response.status;}
    if(data?.error?.code===190) return 401;
    if([4,17,32,613].includes(data?.error?.code)||data?.error?.status==="RESOURCE_EXHAUSTED") return 429;
    if([10,200].includes(data?.error?.code)||data?.permissionLevel==="siteUnverifiedUser") return 403;
    if(!response.ok) return response.status;
    if(!data||data.error||typeof data!=="object") return 502;
    if(service==="Windsor.ai"&&!Array.isArray(data)&&!Array.isArray(data.data)) return 502;
    return 200;
  }catch(error){
    if(signal.aborted) return 408;
    if(error instanceof Error && error.message==="needs_connection") return 424;
    return status===400?401:status>=400?status:502;
  }
}
Deno.serve(async request=>{
  const key=get("SUPABASE_SERVICE_ROLE_KEY");
  if(!key||request.headers.get("authorization")!=="Bearer "+key) return new Response(null,{status:403});
  if(request.method!=="GET") return new Response(null,{status:405});
  return Response.json({status:await check(new URL(request.url).searchParams.get("service")||"")},{headers:{"Cache-Control":"no-store"}});
});
