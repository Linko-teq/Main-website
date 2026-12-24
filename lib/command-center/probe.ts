import type {Service} from "./health";
// Shared identity for both independent provider reads. Never follow a transfer redirect.
const site = {
  owner: "Linko-teq", repo: "Main-website", repoId: 1325830788, branch: "main",
  project: "prj_qLUl4n2dzoBVfGlUxTbDn1FL4YoI", team: "team_bV90SLU0vv6rMFv3oM5KitHb",
} as const;
export async function probe(service:Service, env:NodeJS.ProcessEnv=process.env, request=fetch) {
  const signal=AbortSignal.timeout(12000);
  const root=env.NEXT_PUBLIC_SUPABASE_URL, key=env.SUPABASE_SERVICE_ROLE_KEY;
  const read=async (url:string,token:string,headers:Record<string,string>={})=>{
    const response=await request(url,{headers:{...headers,Authorization:"Bearer "+token},cache:"no-store",redirect:"error",signal});
    if(!response.ok) return response.status===403 && response.headers.get("x-ratelimit-remaining")==="0"?429:response.status;
    const data=await response.json().catch(()=>null);
    if(service==="GitHub") {
      if(data?.id!==site.repoId || data.full_name!==site.owner+"/"+site.repo || data.default_branch!==site.branch || data.archived!==false) return 409;
      return data.permissions?.pull===true ? 200:403;
    }
    if(service==="Vercel") {
      const link=data?.link;
      return data?.id===site.project && data.accountId===site.team && link?.type==="github" &&
        String(link.repoId)===String(site.repoId) && link.productionBranch===site.branch &&
        link.org===site.owner && link.repo===site.repo ? 200:409;
    }
    if(service==="Supabase") return Array.isArray(data)?200:502;
    if(service==="Command Center Runner") return data?.status==="ok" ? 200:502;
    return Number.isInteger(data?.status) ? Number(data.status):502;
  };
  try {
    if(service==="GitHub"){
      const token=env.LINKOTEQ_ORG_GITHUB_TOKEN||env.COMMAND_CENTER_GITHUB_READ_TOKEN||env.GPT7_GITHUB_TOKEN;
      return token ? await read(`https://api.github.com/repos/${site.owner}/${site.repo}`,token):424;
    }
    if(service==="Vercel") return env.VERCEL_TOKEN ? await read(`https://api.vercel.com/v9/projects/${site.project}?teamId=${site.team}`,env.VERCEL_TOKEN):424;
    if(service==="Command Center Runner"){
      const url=env.COMMAND_CENTER_RUNNER_HEALTH_URL;
      return url?.startsWith("https://") && env.COMMAND_CENTER_RUNNER_TOKEN ? await read(url,env.COMMAND_CENTER_RUNNER_TOKEN):424;
    }
    if(!root||!key) return 424;
    const path=service==="Supabase"?"/rest/v1/seo_weekly_reports?select=period_start&limit=0":"/functions/v1/connection-health?service="+encodeURIComponent(service);
    return await read(root+path,key,{apikey:key});
  } catch { return signal.aborted?408:503; }
}

type AccountCheck = {
  configured?: unknown; verified?: unknown; missing?: unknown; error?: unknown;
  windsor_configured?: unknown; windsor_action_available?: unknown;
};

function describeAccount(account:AccountCheck | undefined) {
  if(!account || !Array.isArray(account.missing) || !account.missing.every(x=>typeof x==="string") ||
    typeof account.configured!=="boolean" || typeof account.verified!=="boolean" ||
    typeof account.windsor_configured!=="boolean" || typeof account.windsor_action_available!=="boolean" ||
    account.configured !== (account.missing.length===0) || (!account.configured && account.verified) ||
    (!account.windsor_configured && account.windsor_action_available)) return null;
  const disabled=account.missing.includes("NEWS_DIRECT_PUBLISH_ENABLED");
  const action=account.windsor_action_available;
  const direct=disabled?"Publisher disabled":!account.configured?"Not configured":
    account.verified?"Account verified":"Verification failed";
  const windsor=!account.windsor_configured?"Not configured":action?"Image action listed":"Image action unverified";
  // Match news-manual-publish. Failed reads alone never authorize a retry through Windsor.
  const route=disabled?"Disabled":!account.configured?
    (action?"Windsor":account.windsor_configured?"Windsor unverified":"No route configured"):
    account.verified?(action?"Direct · Windsor on permission denial":"Direct"):
    account.error==="publish_permission_denied" && action?"Windsor fallback possible":"Direct unverified";
  return {direct,windsor,route};
}

export async function checkPublisher(env:NodeJS.ProcessEnv=process.env, request=fetch) {
  const root=env.NEXT_PUBLIC_SUPABASE_URL, key=env.SUPABASE_SERVICE_ROLE_KEY;
  if(!root || !key) return {status:424};
  const signal=AbortSignal.timeout(24000);
  try {
    const response=await request(root+"/functions/v1/news-manual-publish",{
      method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({health:true,verify:true}),cache:"no-store",redirect:"error",signal
    });
    if(!response.ok) return {status:response.status};
    const body=await response.json().catch(()=>null);
    if(body?.provider!=="direct-with-windsor-fallback" || !body.connections) return {status:502};
    const accounts={
      LinkedIn:describeAccount(body.connections.linkedin),
      Facebook:describeAccount(body.connections.facebook),
      Instagram:describeAccount(body.connections.instagram)
    };
    return {status:200,accounts};
  } catch {return {status:signal.aborted?408:503};}
}

export function deploymentSource(env:NodeJS.ProcessEnv=process.env) {
  if(!env.VERCEL_GIT_REPO_OWNER || !env.VERCEL_GIT_REPO_SLUG || !env.VERCEL_GIT_COMMIT_REF ||
     !env.VERCEL_GIT_REPO_ID || !env.VERCEL_GIT_COMMIT_SHA) return "Git metadata unavailable";
  if(env.VERCEL_ENV!=="production") return "Non-production build";
  return env.VERCEL_GIT_REPO_OWNER===site.owner && env.VERCEL_GIT_REPO_SLUG===site.repo &&
    env.VERCEL_GIT_REPO_ID===String(site.repoId) && env.VERCEL_GIT_COMMIT_REF===site.branch ?
    "Production build source matches main" : "Production build source mismatch";
}
