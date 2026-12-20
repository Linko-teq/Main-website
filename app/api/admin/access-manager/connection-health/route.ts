import {requireCommandCenterOwner,commandCenterError} from "@/lib/command-center/server";
import {services,result} from "@/lib/command-center/health";
import {probe} from "@/lib/command-center/probe";

export async function POST(request:Request){
  const headers={"Cache-Control":"private, no-store"};
  try {
    await requireCommandCenterOwner(request.headers.get("authorization"));
    const name=new URL(request.url).searchParams.get("service");
    const id=services.find(s=>s===name);
    if(!id) return Response.json({error:"Invalid service"},{status:400,headers});
    return Response.json(result(await probe(id)),{headers});
  } catch(e){
    const {status,error}=commandCenterError(e);
    return Response.json({error},{status,headers});
  }
}
