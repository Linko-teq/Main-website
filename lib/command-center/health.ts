export const services = ["GitHub","Vercel","Supabase","GA4","Google Search Console","Google Business Profile","LinkedIn Organic","Facebook","Instagram","Windsor.ai","Command Center Runner"] as const;
export type Service = typeof services[number];
export function classify(status:number) {
  if(status===200) return "Connected";
  if(status===401) return "Authentication";
  if(status===403) return "Permission";
  if(status===429) return "Quota";
  if(status===408 || status===504) return "Timeout";
  if(status===409) return "Git integration mismatch";
  if(status===424) return "Missing configuration";
  if(status===404) return "Resource missing or hidden";
  if(status>=500) return "Server Error";
  return "Invalid response";
}
export function result(status:number) {
  return {status: classify(status), checked:new Date().toISOString(),
    permission:status===200?"Read verified":status===403?"Denied":"Unknown"};
}
