import {requireCommandCenterOwner,commandCenterError} from "@/lib/command-center/server";
import {service,notify,configured} from "@/lib/module-mail";
import {nextSteps,validPath,verifiedRelease} from "@/lib/module-flow";
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
async function handle(req:Request){
 try{
  await requireCommandCenterOwner(req.headers.get("authorization"));
  const db=service();
  if(req.method==="GET"){
   const url=new URL(req.url),id=url.searchParams.get("download");
   if(id){
    const {data}=await db.from("module_requests").select("extension").eq("id",id).not("status","in","(failed,uploading)").single();
    if(!data)return json({},404);
    const file=await db.storage.from("module-request-samples").download(id+".bin");
    if(!file.data)return json({},404);
    return new Response(file.data,{headers:{"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="sample.'+data.extension+'.bin"',"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}});
   }
   const {data,error}=await db.from("module_requests").select("id,email,details,extension,status,created_at,approved_at,revision,review_note,release_path,module_request_events(*)").not("status","in","(failed,uploading)").order("created_at",{ascending:false});
   if(error)throw error;
   const reports=await db.from("module_report_priority").select("slug,kind,reporters,latest").limit(50);
   return json({rows:data,mail:configured(),reports:reports.data});
  }
  const {id,revision,status,note,path,retry}=await req.json();
  const {data:row}=await db.from("module_requests").select("status,revision").eq("id",id).eq("revision",revision).single();
  if(!row)return json({error:"Request changed. Refresh."},409);
  if(retry===true){await notify(id,revision);return json({ok:true})}
  if(typeof status!=="string"||!nextSteps[row.status]?.includes(status))return json({},409);
  if(status==="rejected"&&(!note?.trim()||note.length>600))return json({error:"Enter a reason for the requester."},400);
  if(status==="released"){
   if(!validPath(path))return json({error:"Enter a production module path."},400);
   const response=await fetch("https://www.linkoteq.com"+path,{redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(7000)});
   if(response.status!==200||!response.headers.get("content-type")?.includes("text/html")||!verifiedRelease(await response.text(),path))return json({error:"Public release not verified."},422);
  }
  const {data,error}=await db.from("module_requests").update({status,review_note:status==="rejected"?note:null,release_path:status==="released"?path:null}).eq("id",id).eq("revision",revision).select("revision").single();
  if(error||!data)return json({error:"Update failed. Refresh and retry."},409);
  await notify(id,data.revision).catch(()=>null);
  return json({ok:true});
 }catch(e){const error=commandCenterError(e);return json(error,error.status)}
}
export {handle as GET,handle as POST};
