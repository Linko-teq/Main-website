import {createTransport} from "nodemailer";
import {createClient} from "@supabase/supabase-js";
import {createHmac,timingSafeEqual} from "node:crypto";
import {deadline,nextSteps,labels} from "./module-flow";
const origin="https://www.linkoteq.com";
export const service=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
const sign=(id:string)=>createHmac("sha256",process.env.SUPABASE_SERVICE_ROLE_KEY!).update("module-tracking-v1:"+id).digest("hex");
export function verify(id:string,key:string){
 return /^[a-f0-9-]{36}$/.test(id)&&/^[a-f0-9]{64}$/.test(key)&&timingSafeEqual(Buffer.from(key),Buffer.from(sign(id)));
}
export const track=(id:string)=>"/module-status#"+id+"."+sign(id);
export const configured=()=>Boolean(process.env.LINKOTEQ_SMTP_APP_PASSWORD && process.env.VERCEL_ENV==="production");
export async function notify(id:string,revision:number){
 const db=service();
 const {data:r}=await db.from("module_requests").select("created_at,email,status,release_path,module_request_events(*)").eq("id",id).eq("revision",revision).single();
 const event=r?.module_request_events?.find((e:{revision:number})=>e.revision===revision);
 if(!r||!event||!labels[r.status]||r.status==="closed")return;
 await Promise.all((["owner","customer"] as const).map(async who=>{
  const field=who+"_mail";
  const previous=event[field];
  if(!previous || !/^(pending|not configured|failed( [0-9]+)?)$/.test(previous))return;
  const {data:claim}=await db.from("module_request_events").update({[field]:"sending"})
    .eq("request_id",id).eq("revision",revision).eq(field,previous).select("revision").maybeSingle();
  if(!claim)return;
  const owner=who==="owner";
  const link=origin+(owner?"/admin/access-manager?moduleRequest="+id:track(id));
  let state="not configured";
  if(configured()){
   try{
    const from="admin@linkoteq.com";
    const transport=createTransport({
      host:"mail.privateemail.com",port:465,secure:true,
      tls:{minVersion:"TLSv1.2",rejectUnauthorized:true},
      auth:{user:from,pass:process.env.LINKOTEQ_SMTP_APP_PASSWORD},
      connectionTimeout:5000,greetingTimeout:5000,socketTimeout:10000,
      disableFileAccess:true,disableUrlAccess:true
    });
    const recipient=owner?(process.env.ACCESS_REQUEST_OWNER_EMAIL||"dehghani.pmp@gmail.com"):r.email;
    if(!/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(recipient))throw {responseCode:553};
    const result=await transport.sendMail({from,to:recipient,
       messageId:"<module-"+id+"-"+revision+"-"+who+"@linkoteq.com>",
       subject:"Linkoteq module request · "+labels[r.status],
       text:"Request "+id+"\n"+labels[r.status]+"\n"+(owner?"Owner review":"Track your request privately")+": "+link+
       (nextSteps[r.status]?"\n48-hour target (subject to validation and owner approval): "+new Date(deadline(r.created_at)).toISOString():"")+
       (r.status==="released"?"\nOpen module: "+origin+r.release_path:"")+"\nPlease keep this link private."});
    state=result.accepted.length===1?"accepted":"failed";
   }catch(error){
    const e=error as {responseCode?:number;code?:string};
    state=e.responseCode||["EAUTH","EDNS","ECONNECTION"].includes(e.code||"")?"failed":"unconfirmed";
   }
  }
  await db.from("module_request_events").update({[field]:state}).eq("request_id",id).eq("revision",revision).eq(field,"sending");
 }));
}
