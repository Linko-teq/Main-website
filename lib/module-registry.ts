import {modules} from "./public-review-catalog";
const snapshot=[...modules,{slug:"beam-ledge",title:"Reinforced Concrete Beam Ledge — Mechanics Preview",category:"Concrete"}];
const registered=new Set<string>(modules.map(m=>m.slug));
export async function moduleRows(){
 const fallback=snapshot.map(m=>({...m,available:registered.has(m.slug)}));
 const token=process.env.MODULE_CATALOG_READ_TOKEN||process.env.COMMAND_CENTER_GITHUB_READ_TOKEN||process.env.COMMAND_CENTER_GITHUB_WRITE_TOKEN;
 if(!token)return fallback;
 try{
  const res=await fetch("https://api.github.com/repos/Linko-teq/linkoteq-modules/contents/catalog.json?ref=main",{
   headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github.raw+json"},
   next:{revalidate:900},signal:AbortSignal.timeout(4000),redirect:"error"});
  if(!res.ok)return fallback;
  const rows:unknown=await res.json();
  if(!Array.isArray(rows)||!rows.length||rows.length>2000)return fallback;
  const seen=new Set<string>();
  return rows.map(({slug,title,category,status})=>{
   if(status!=="preview"||typeof slug!=="string"||!/^[a-z0-9-]{1,100}$/.test(slug)||seen.has(slug)||
    ![title,category].every(x=>typeof x==="string"&&x.length>0&&x.length<=150&&!/[<>@]|https?:|private|secret/i.test(x)))throw Error("Invalid catalog");
   seen.add(slug);
   return {slug:String(slug),title:String(title),category:String(category),available:registered.has(slug)};
  });
 }catch{return fallback}
}
