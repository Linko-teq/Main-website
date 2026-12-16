import {notify,track} from "@/lib/module-mail";
import {createClient} from "@supabase/supabase-js";
import {createHmac} from "node:crypto";

function accepts(ext:string,b:Buffer) {
  const header=b.subarray(0,1024).toString("utf8");
  if(ext==="pdf") return header.startsWith("%PDF-") && b.subarray(-1024).includes("%%EOF");
  if(ext==="xls" || ext==="mcd") return b.subarray(0,8).toString("hex")==="d0cf11e0a1b11ae1" || (ext==="mcd" && /^\.?MCAD/i.test(header));
  if(ext==="xmcd") return /<(?:\w+:)?worksheet\b/i.test(header) && /mathcad/i.test(header);
  if(!["xlsx","xlsm","mcdx"].includes(ext) || !b.subarray(0,4).equals(Buffer.from([80,75,3,4]))) return false;
  return b.includes(ext==="mcdx"?"worksheet.xml":"xl/workbook.xml") && b.includes(Buffer.from([80,75,5,6]));
}

export async function POST(req:Request) {
  const fail=(status:number)=>Response.json({ok:false},{status});
  if(req.headers.get("origin")!==new URL(req.url).origin || req.headers.get("x-module-intake")!=="1") return fail(403);
  const length=Number(req.headers.get("content-length"));
  if(!length || length>3200000) return fail(413);
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return fail(503);
  const form=await req.formData().catch(()=>null);
  const file=form?.get("sample"),email=String(form?.get("email")||"").trim().toLowerCase();
  const details=String(form?.get("details")||"").trim();
  if(!(file instanceof File)||!file.size||file.size>3145728||form?.get("consent")!=="yes"||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||details.length<8||details.length>1200) return fail(400);
  const extension=file.name.split(".").pop()?.toLowerCase()||"";
  const bytes=Buffer.from(await file.arrayBuffer());
  if(!accepts(extension,bytes)) return fail(415);
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const ip=req.headers.get("x-vercel-forwarded-for")?.split(",")[0]||req.headers.get("x-real-ip")||"unknown";
  const client_hash=createHmac("sha256",key).update("module-intake:"+ip).digest("hex");
  const {data,error}=await db.from("module_requests").insert({email,details,extension,client_hash}).select("id").single();
  if(error||!data) return fail(error?.code==="P0429"?429:503);
  // Quarantine originals as opaque binary. Never preview, execute or publish user files.
  const upload=await db.storage.from("module-request-samples").upload(data.id+".bin",bytes,{contentType:"application/octet-stream",upsert:false});
  const saved=await db.from("module_requests").update({status:upload.error?"failed":"received"}).eq("id",data.id).select("id,revision").single();
  if(upload.error||saved.error||!saved.data) return fail(503);
  await notify(data.id,saved.data.revision).catch(()=>null);
  return Response.json({ok:true,id:data.id,tracking:track(data.id)},{status:201,headers:{"Cache-Control":"no-store"}});
}