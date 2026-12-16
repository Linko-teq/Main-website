// Treat the public development source as text, never execute it or export private paths.
export function previews(source:string) {
  const rows=source.split(/^\s*"?slug"?:\s*"[a-z0-9-]+",/m).slice(1);
  return rows.flatMap(row=>{
    const title=row.match(/^\s*"?title"?:\s*"([A-Za-z0-9 .,:()&/+–—-]{3,110})",/m)?.[1];
    const scope=row.match(/^\s*"?summary"?:\s*"([^"\n]{1,420})",/m)?.[1]||"";
    if(!title || !/^\s*"?readiness"?:\s*"Page proposal"/m.test(row)) return [];
    const safe=(s:string)=>!/@|https?:|www\.|\/\/|\.com\b|private|confidential|secret|token|[<>]/i.test(s);
    if(!safe(title)) return [];
    return [{kind:"module",title,status:"Development Preview",url:"",terms:safe(scope)?scope:""}];
  });
}

export function registeredPreviews(items:ReturnType<typeof previews>,reviews:readonly {slug:string,title:string}[],base:string){
  // Keep registered links available during upstream timeouts or title changes.
  const rows=new Map(items.map(item=>[item.title,item]));
  for(const {slug,title} of reviews){
    if(!/^[a-z0-9-]+$/.test(slug)) continue;
    rows.set(title,{kind:"module",title,status:"Development Preview",terms:rows.get(title)?.terms||"",url:base+"/"+slug});
  }
  return Array.from(rows.values());
}
