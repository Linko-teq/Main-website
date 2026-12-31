import {createRemoteJWKSet,jwtVerify,type JWTVerifyGetKey} from "jose";

const issuer="https://token.actions.githubusercontent.com";
const keys=createRemoteJWKSet(new URL(issuer+"/.well-known/jwks"));
const repository="Linko-teq/Main-website";
const ref="refs/heads/main";
const workflow=repository+"/.github/workflows/seo-weekly-audit.yml@"+ref;

export async function scheduledIdentity(header:string|null,key:JWTVerifyGetKey=keys){
 if(!header?.startsWith("Bearer ")||header.length>12000)return false;
 try{
  const {payload:p}=await jwtVerify(header.slice(7),key,{
   issuer,audience:"https://www.linkoteq.com/api/admin/access-manager/seo/scheduled",
   algorithms:["RS256"],maxTokenAge:"120s",requiredClaims:["exp","iat","nbf","sub"],
   subject:"repo:"+repository+":ref:"+ref,
  });
  return p.repository===repository&&p.repository_id==="1325830788"&&
   p.repository_owner_id==="363791166"&&p.ref===ref&&p.workflow_ref===workflow&&
   p.event_name==="schedule"&&p.runner_environment==="github-hosted"&&
   (!p.job_workflow_ref||p.job_workflow_ref===workflow);
 }catch{return false;}
}

export function reportStart(now=new Date()){
 const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"}).format(now);
 return new Date(Date.parse(day+"T12:00:00Z")-9*86400000).toISOString().slice(0,10);
}
