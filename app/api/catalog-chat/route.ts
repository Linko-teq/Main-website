import {previewOrigin,route} from "@/lib/public-review-catalog";
import { ENGINEERING_TOOLS } from "@/lib/tool-access/catalog";
import { PUBLIC_TOOLS, toolPreviewPath } from "@/lib/tool-discovery";
import { workbooks, workbookPath } from "@/lib/workbooks/catalog";
import { publishedTutorials } from "@/lib/workbooks/tutorials";

import {registeredPreviews} from "@/lib/module-discovery";

export const revalidate = 900;
import {moduleRows} from "@/lib/module-registry";
async function articles() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return [];
  const response = await fetch(base + "/rest/v1/blog_posts?select=title,slug&status=eq.published&order=published_at.desc&limit=100", {
    headers: { apikey:key, Authorization:"Bearer " + key }, signal:AbortSignal.timeout(4000),
    next:{revalidate:1800}
  });
  if (!response.ok) return [];
  const posts: {title:string;slug:string}[] = await response.json();
  return posts.filter(p=>p.slug && /^[a-z0-9-]+$/.test(p.slug))
    .map(p=>({kind:"article",title:p.title,url:"/blog/"+p.slug}));
}

export async function GET() {
  const [posts, tutorials, modules] = await Promise.all([articles().catch(()=>[]),publishedTutorials().catch(()=>[]),moduleRows()]);
  const paths:Record<string,string> = {wind_load:"/tools/wind-load",earthquake:"/tools/seismic",wood_design:"/tools/wood-design",concrete_beam:"/tools/concrete-beam"};
  return Response.json([
    ...ENGINEERING_TOOLS.map(t=>{
      const page=PUBLIC_TOOLS.find(p=>p.key===t.key);
      return {kind:"tool",title:t.name,status:t.readiness,url:page?toolPreviewPath(page):paths[t.key]||"/tools"};
    }),
    ...workbooks.map(w=>({kind:"workbook",title:w.title,url:workbookPath(w.id),terms:w.keywords.join(" ")})),
    ...tutorials.map(t=>({kind:"tutorial",title:t.title,url:"/learning/tutorials"})),
    ...registeredPreviews([],modules.filter(m=>m.available),previewOrigin+route),
    ...modules.filter(m=>!m.available).map(m=>({kind:"module",title:m.title,url:"",status:"Preview pending"})),
    ...posts
  ]);
}
