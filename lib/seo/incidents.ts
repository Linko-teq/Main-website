type Run = {run_id:number; generated_at:string; payload:{pages:{url:string;strategy:string;error?:string}[]}}
function classify(error:string) {
  if (/\b429\b|rate limit/i.test(error)) return "rate-limit"
  if (/ENOTFOUND|EAI_AGAIN|ERR_NAME_NOT_RESOLVED/i.test(error)) return "dns"
  if (/timeout|timed out/i.test(error)) return "timeout"
  if (/\b404\b/.test(error)) return "missing-page"
  if (/\b5\d\d\b/.test(error)) return "server"
  return "unknown"
}

// Derive from persisted audits. Never copy raw errors, queries or paths to handoffs.
export function incidentGroups(runs:Run[]) {
  const groups=new Map<string,{kind:string;device:string;count:number;last:string;review:boolean}>()
  const seen=new Set<number>()
  for(const run of runs){
    if(seen.has(run.run_id)) continue
    seen.add(run.run_id)
    for(const page of run.payload.pages){
      if(!page.error) continue
      let route:string
      try {const u=new URL(page.url); route=u.origin+u.pathname} catch {continue}
      const kind=classify(page.error)
      const device=["mobile","desktop"].includes(page.strategy)?page.strategy:"other"
      const key=JSON.stringify([route,device,kind])
      const group=groups.get(key)??{kind,device,count:0,last:run.generated_at,review:kind==="unknown"||kind==="server"}
      group.count++
      if(Date.parse(run.generated_at)>Date.parse(group.last)) group.last=run.generated_at
      groups.set(key,group)
    }
  }
  return [...groups.values()].sort((a,b)=>Number(b.review)-Number(a.review)||b.count-a.count)
}
