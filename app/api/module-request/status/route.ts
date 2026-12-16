import {service,verify} from "@/lib/module-mail";
export async function POST(req:Request){
 const {id,key}=await req.json().catch(()=>null)||{};
 const missing=()=>new Response(null,{status:404});
 if(typeof id!=="string"||typeof key!=="string"||!verify(id,key))return missing();
 const {data}=await service().from("module_requests").select("status,created_at,updated_at,release_path,review_note").eq("id",id).single();
 if(!data)return missing();
 return Response.json({...data,review_note:data.status==="rejected"?data.review_note:null},{headers:{"Cache-Control":"private, no-store"}});
}