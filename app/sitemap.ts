import type { MetadataRoute } from "next";
import { PUBLIC_TOOLS, SITE_ORIGIN, toolPreviewPath } from "@/lib/tool-discovery";

import { learningResources } from "@/lib/learning/catalog";
import { publishedLearningSitemapRows } from "@/lib/learning/published";
import { learningIndexable } from "@/lib/learning/seo";
import { workbookPath, workbooks } from "@/lib/workbooks/catalog";

export const dynamic = "force-dynamic";
const origin = SITE_ORIGIN;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {url:origin+"/",changeFrequency:"monthly",priority:1},
    {url:origin+"/blog",changeFrequency:"daily",priority:0.9},
    {url:origin+"/knowledge/ai-structural-engineering",changeFrequency:"monthly",priority:0.8},
    {url:origin+"/news",changeFrequency:"weekly",priority:0.7},
    {url:origin+"/pricing",changeFrequency:"monthly",priority:0.5},
    {url:origin+"/contact",changeFrequency:"monthly",priority:0.5},
    {url:origin+"/privacy-policy",changeFrequency:"yearly",priority:0.3},
    {url:origin+"/terms-of-service",changeFrequency:"yearly",priority:0.3},
    {url:origin+"/tools/2d-analysis",changeFrequency:"monthly",priority:0.7},
    {url:origin+"/tools",changeFrequency:"monthly",priority:0.8},
    {url:origin+"/tools/wind-load",changeFrequency:"monthly",priority:0.7},
    {url:origin+"/tools/concrete-beam",changeFrequency:"monthly",priority:0.5},
    {url:origin+"/tools/wood-design",changeFrequency:"monthly",priority:0.5},
    {url:origin+"/tools/seismic",changeFrequency:"monthly",priority:0.7},
    ...PUBLIC_TOOLS.map(tool => ({url: origin + toolPreviewPath(tool), changeFrequency: "monthly" as const, priority: 0.7})),
  ];
  if (learningIndexable()) {
    const paths = new Set([
      '/learning',
      '/learning/workbooks',
      '/learning/tutorials',
      ...workbooks.map(({ id }) => workbookPath(id)),
      ...learningResources.flatMap(({ guideHref }) => guideHref ? [guideHref] : []),
    ]);
    for (const path of paths) entries.push({ url: origin + path });
    for (const { id, published_at } of await publishedLearningSitemapRows()) {
      entries.push({ url: `${origin}/learning/resources/${id}`, lastModified: published_at });
    }
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return entries;
  const pageSize = 500;
  const seen = new Set(entries.map(entry => entry.url));
  try {
    for (let offset = 0; offset < 50_000; offset += pageSize) {
    const query = new URLSearchParams({select:"slug,published_at",status:"eq.published",order:"slug.asc",limit:String(pageSize),offset:String(offset)});
    const response = await fetch(`${base}/rest/v1/blog_posts?${query}`,{headers:{apikey:key,Authorization:`Bearer ${key}`},cache:"no-store",signal:AbortSignal.timeout(5000)});
    if (!response.ok) { console.warn('SEO sitemap blog source unavailable', response.status); return entries; }
    const posts = await response.json() as Array<{slug:string|null;published_at:string|null}>;
    if (!Array.isArray(posts)) throw new Error('Invalid blog sitemap payload');
    const before = seen.size;
    for (const post of posts) {
      if (!post.slug || !/^[a-z0-9-]+$/.test(post.slug)) continue;
      const url = `${origin}/blog/${post.slug}`;
      if (seen.has(url)) continue;
      seen.add(url);
      entries.push({url,...(post.published_at && Number.isFinite(Date.parse(post.published_at))?{lastModified:new Date(post.published_at)}:{}),changeFrequency:"monthly",priority:0.7});
    }
    if (posts.length < pageSize) break;
    if (seen.size === before) { console.warn('SEO sitemap pagination made no progress'); break; }
    if (offset + pageSize >= 50_000) console.warn('SEO sitemap pagination limit reached');
    }
  } catch { console.warn('SEO sitemap blog source failed; returning available routes'); }
  return entries;
}

