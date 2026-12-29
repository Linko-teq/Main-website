export const stages = ["research","qualified","contacted","meeting","diligence","terms","closed","declined"] as const;
export const metrics = ["activeUsers","sessions","engagedSessions","keyEvents"] as const;
export type Prospect = { firm:string; stage:typeof stages[number]; action:string; due:string };
export type Entry = Prospect & { id:string; updated_at:string };
export function validDate(s:unknown):s is string {
  return typeof s==="string" && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0,10)===s;
}
export function parseLead(x:Partial<Prospect>):Prospect|null {
  const {firm,stage,action,due}=x;
  if(typeof firm!=="string" || typeof action!=="string" || !stage || !stages.includes(stage) ||
     !validDate(due) || !firm.trim() || !action.trim() || firm.length>100 || action.length>300) return null;
  return {firm:firm.trim().replace(/\s+/g," "),stage,action:action.trim(),due};
}
export function localDay(now:Date){
  return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"}).format(now);
}
export function monday(day:string) {
  const d=new Date(day);
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  return d.toISOString().slice(0,10);
}
type Stats=Partial<Record<typeof metrics[number],unknown>>;
type Report={period_start:string; period_end:string; generated_at:string;
 sources?:{ga4?:{status?:string;data?:{property?:string;current?:Stats;previous?:Stats}}}};
export function weekly(row:Report|null, now=new Date()){
  const day=localDay(now);
  if(!row || !validDate(row.period_start) || !validDate(row.period_end) ||
    Date.parse(row.period_end)-Date.parse(row.period_start)!==6*86400000 ||
    row.period_end>=day || !Number.isFinite(Date.parse(row.generated_at)) ||
    Date.parse(row.generated_at)>now.getTime() || Date.parse(row.generated_at)<Date.parse(row.period_end)) return null;
  const ga=row.sources?.ga4;
  if(ga?.status!=="ready" || ga.data?.property!=="561630872") return null;
  const safe=(v:unknown)=>typeof v==="number" && Number.isFinite(v) && v>=0?v:null;
  const values=metrics.map(key=>({key,current:safe(ga.data?.current?.[key]),previous:safe(ga.data?.previous?.[key])}));
  return {start:row.period_start,end:row.period_end,generated:row.generated_at,values,
    stale:Date.parse(day)-Date.parse(row.period_end)>9*86400000};
}
export type Dashboard={today:string; week:string; report:ReturnType<typeof weekly>; leads:Entry[]|null; reviewed:string|null};
