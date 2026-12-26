import {unifiedCatalog} from "@/lib/unified-product-catalog-server";
import {selectCatalogItems} from "@/lib/unified-product-catalog";
import { workbooks } from "@/lib/workbooks/catalog";
import { publishedTutorials } from "@/lib/workbooks/tutorials";
import { getModuleReadiness, isCalculationEnabled } from "@/lib/linkoteq-modules/readiness";

export const dynamic = "force-dynamic";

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
  const [posts, tutorials, modules] = await Promise.all([articles().catch(()=>[]),publishedTutorials().catch(()=>[]),unifiedCatalog()]);
  const catalogRecords = selectCatalogItems(modules).map(item => {
    if(item.kind==="workbook") return {...item,terms:workbooks.find(w=>("workbook:"+w.id)===item.id)?.keywords.join(" ")??""};
    if (item.kind !== "module") return item;
    const slug = item.id.slice("module:".length);
    const record = getModuleReadiness(slug);
    if (!record) return { ...item, engineeringReadiness: null, calculationsDisabled: null };
    return {
      ...item,
      engineeringReadiness: record.engineeringReadiness,
      calculationsDisabled: !isCalculationEnabled(slug, record),
    };
  });
  const records=[
    ...catalogRecords,
    ...tutorials.map(t=>({kind:"tutorial",title:t.title,url:"/learning/tutorials"})),
    ...posts
  ];
  return Response.json(records,{headers:{
    "Cache-Control":"no-store, max-age=0",
    "X-Catalog-Revision":modules.revision,
    "X-Linkoteq-Catalog-Revision":modules.revision,
    "X-Catalog-Source-Revision":modules.sourceRevision||"unavailable",
    "X-Catalog-Synchronization":modules.synchronization
  }});
}
