import {accountingHeaders as headers,requireAccountingOwner} from "@/lib/command-center/accounting/server";
import {commandCenterError} from "@/lib/command-center/server";
import {weekly,localDay,monday,parseLead} from "@/lib/command-center/accounting/fundraising";
export const dynamic="force-dynamic";
const reply=(value:unknown,status=200)=>Response.json(value,{headers,status});
const fields="id,firm,stage,action,due,updated_at";
const prospects="fundraising_prospects";
const reviews="fundraising_weekly_reviews";

async function handle(req:Request,write:boolean){
  try{
    const {db,user}=await requireAccountingOwner(req.headers.get("authorization"));
    const now=new Date(), today=localDay(now), week=monday(today);
    const body=write?await req.json().catch(()=>null):null;
    if(write && (!req.headers.get("content-type")?.startsWith("application/json") || !body))
      return reply({error:"invalid"},400);
    if(write && body.op==="lead"){
      const lead=parseLead(body);
      if(!lead || (body.id!==undefined && (typeof body.id!=="string" || !body.id ||
          typeof body.updated_at!=="string")))return reply({error:"invalid"},400);
      const change=body.id
        ?db.from(prospects).update({...lead,updated_at:now.toISOString()}).eq("owner_id",user.id)
          .eq("id",body.id).eq("updated_at",body.updated_at)
        :db.from(prospects).insert({...lead,owner_id:user.id});
      const result=await change.select(fields).maybeSingle();
      if(result.error?.code==="23505" || (!result.error && !result.data)) return reply({error:"conflict"},409);
      return result.error?reply({error:"storage"},503):reply(result.data);
    }
    if(write && body.op!=="review")return reply({error:"invalid"},400);
    const [seo,rows,last]=await Promise.all([
      db.from("seo_weekly_reports").select("period_start,period_end,generated_at,sources")
        .in("status",["complete","partial"]).order("period_end",{ascending:false}).limit(1).maybeSingle(),
      db.from(prospects).select(fields).eq("owner_id",user.id).order("due").limit(501),
      db.from(reviews).select("reviewed_at").eq("owner_id",user.id).eq("week",week).maybeSingle()
    ]);
    const report=seo.error?null:weekly(seo.data,now);
    const leads=rows.error || !rows.data || rows.data.length>500?null:rows.data;
    if(!write)return reply({today,week,report,leads,reviewed:last.data?.reviewed_at??null});
    if(!leads || last.error)return reply({error:"storage"},503);
    if(last.data)return reply({week,reviewed:last.data.reviewed_at});
    if(body.week!==week || !report || report.stale || report.generated!==body.generated ||
      report.values.some(v=>v.current===null))return reply({error:"refresh"},409);
    const open=leads.filter(l=>!["declined","closed"].includes(l.stage));
    const saved=await db.from(reviews).insert({owner_id:user.id,week,report,open_count:open.length,
      overdue_count:open.filter(l=>l.due<today).length}).select("reviewed_at").single();
    if(saved.error)return reply({error:"refresh"},saved.error.code==="23505"?409:503);
    return reply({week,reviewed:saved.data.reviewed_at});
  }catch(e){
    const result=commandCenterError(e);
    return reply({error:result.error},result.status);
  }
}
export function GET(req:Request){return handle(req,false)}
export function POST(req:Request){return handle(req,true)}
