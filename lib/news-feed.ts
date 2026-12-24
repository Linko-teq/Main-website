import 'server-only';
import {createClient} from '@supabase/supabase-js';
const sourceHosts = new Set(["linkoteq.com", "www.linkoteq.com"]);
const storageHost = "xssiwlwlsyxrwdbninqe.supabase.co";
const platformHosts = {
  linkedin: ["linkedin.com", "www.linkedin.com"],
  instagram: ["instagram.com", "www.instagram.com"],
  facebook: ["facebook.com", "www.facebook.com", "m.facebook.com"],
  youtube: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"],
  reddit: ["reddit.com", "www.reddit.com", "old.reddit.com"],
} as const;

export const platforms = ["linkedin", "instagram", "facebook"] as const;
export const platformLabels = { linkedin: "LinkedIn", instagram: "Instagram", facebook: "Facebook" };

function secureUrl(value: unknown): URL | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port ? url : null;
  } catch {
    return null;
  }
}

export function parseNewsCard(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const row = data as Record<string, unknown>;
  const { slug, title, summary, image_alt: imageAlt, published_at: date } = row;
  if (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      typeof title !== "string" || !title.trim() || typeof summary !== "string" || !summary.trim() ||
      typeof imageAlt !== "string" || !imageAlt.trim() || typeof date !== "string" ||
      !Number.isFinite(Date.parse(date)) || Date.parse(date) > Date.now()) return null;

  const source = secureUrl(row.source_url);
  const image = secureUrl(row.image_url);
  if (!source || !image || !/\.jpe?g$/i.test(image.pathname)) return null;
  const websiteImage = sourceHosts.has(image.hostname) && image.pathname.startsWith("/marketing/");
  const storageImage = image.hostname === storageHost && image.pathname.startsWith("/storage/v1/object/public/blog-media/");
  // Public, repo-scoped editorial assets are also valid News cover images.
  const githubImage = image.hostname === "raw.githubusercontent.com" &&
    (image.pathname.startsWith("/Linko-teq/Main-website/main/public/marketing/") ||
    image.pathname.startsWith("/dehghoon/Main-website/main/public/marketing/"));
  if (!websiteImage && !storageImage && !githubImage) return null;

  const social = row.social_links;
  const urls = social && typeof social === "object" && !Array.isArray(social)
    ? social as Record<string, unknown> : {};
  const links = platforms.flatMap(platform => {
    const url = secureUrl(urls[platform]);
    const allowedHosts: readonly string[] = platformHosts[platform];
    return url && (allowedHosts.includes(url.hostname) || (platform === "linkedin" && url.hostname === "lnkd.in")) && url.pathname !== "/"
      ? [{ platform, url: url.href }] : [];
  });

  const video = row.video_links;
  const videoUrls = video && typeof video === "object" && !Array.isArray(video)
    ? video as Record<string, unknown> : {};
  const videoPlatforms = ["youtube", "instagram", "facebook", "linkedin", "reddit"] as const;
  const videoLinks = videoPlatforms.flatMap(platform => {
    const url = secureUrl(videoUrls[platform]);
    const allowedHosts: readonly string[] = platformHosts[platform];
    return url && (allowedHosts.includes(url.hostname) || (platform === "linkedin" && url.hostname === "lnkd.in")) && url.pathname !== "/"
      ? [{ platform, url: url.href }] : [];
  });

  return { slug, title, summary, imageAlt, date, sourceUrl: source.href, imageUrl: githubImage && image.pathname.endsWith("/marketing/Nov26/Linkoteq_Collage.jpg")
    ? "https://www.linkoteq.com/marketing/Nov26/Linkoteq_Collage.jpg"
    : githubImage ? image.href.replace('/dehghoon/Main-website/', '/Linko-teq/Main-website/') : image.href, links, videoLinks };
}

async function publishedNewsVideos(slugs:string[]) {
  const result = new Map<string,string>();
  const root=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!root||!key||!slugs.length)return result;
  try {
    const db=createClient(root,key,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error}=await db.from('ai_news_social_assets').select('id,slug,news_workspace_media(id,kind,status,public_url,created_at),news_manual_dispatches(kind,status,media_urls)').in('slug',slugs);
    if(error||!data)return result;
    for(const a of data){
      const m=(a.news_workspace_media||[]).filter(x=>x.kind==='video').sort((x,y)=>y.created_at.localeCompare(x.created_at))[0];
      if(!m||m.status!=='ready')continue;
      const u=secureUrl(m.public_url);
      if(!u||u.hostname!==storageHost||u.search||u.hash||u.pathname!=='/storage/v1/object/public/blog-media/news-command-center/'+a.id+'/'+m.id+'.mp4')continue;
      if((a.news_manual_dispatches||[]).some(d=>d.kind==='video'&&d.status==='published'&&Array.isArray(d.media_urls)&&d.media_urls.includes(u.href)))result.set(a.slug,u.href);
    }
  }catch { /* Preserve the existing public feed if video lookup fails. */ }
  return result;
}

export async function getNewsFeed() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return null;

  const query = new URLSearchParams({
    select: "slug,title,summary,source_url,image_url,image_alt,social_links,video_links,published_at",
    order: "published_at.desc,slug.asc",
  });
  try {
    const response = await fetch(`${base}/rest/v1/ai_news_website_feed?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const rows: unknown = await response.json();
    if(!Array.isArray(rows))return null;
    const cards=rows.map(parseNewsCard).filter(card=>card!==null);
    const videos=await publishedNewsVideos(cards.map(card=>card.slug));
    return cards.map(card=>({...card,videoUrl:videos.get(card.slug)||null}));
  } catch {
    return null;
  }
}
