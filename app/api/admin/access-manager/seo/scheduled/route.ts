import {createClient} from "@supabase/supabase-js";
import {scheduledIdentity,reportStart} from "@/lib/seo/scheduled";

export const maxDuration=120;
function reply(status:number,result:string){
 return Response.json({status:result},{status,headers:{"Cache-Control":"private, no-store"}});
}

// No caller-selected action, URL, date, SQL or report data. Use the collector's
// existing atomic period claim to suppress duplicate refreshes.
export async function POST(request:Request){
 if(process.env.VERCEL_ENV!=="production"||!await scheduledIdentity(request.headers.get("authorization")))
  return reply(401,"unauthorized");
 const root=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!root||!key)return reply(503,"unconfigured");
 try{
  const start=reportStart();
  const r=await fetch(root+"/functions/v1/seo-weekly-report",{
   method:"POST",redirect:"error",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
   body:"{}",signal:AbortSignal.timeout(105000)
  });
  if(!r.ok)return reply(502,"collector_failed");
  const db=createClient(root,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await db.from("seo_weekly_reports").select("status,generated_at,sources")
   .eq("period_start",start).abortSignal(AbortSignal.timeout(6000)).maybeSingle();
  if(error||!data||!["complete","partial"].includes(data.status)||
     !(Math.abs(Date.now()-Date.parse(data.generated_at))<3600000))return reply(503,"readback_failed");
  if(data.sources?.ga4?.status!=="ready"||data.sources?.searchConsole?.status!=="ready")
   return reply(503,"analytics_unavailable");
  return reply(200,data.status);
 }catch{return reply(503,"refresh_unavailable");}
}
