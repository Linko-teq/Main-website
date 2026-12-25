import {workbooks, workbookPath} from '@/lib/workbooks/catalog';
import {learningResources} from '@/lib/learning/catalog';
import {searchConsolePath} from '@/lib/seo/workflows';

export type SeoReviewCandidate={path:string;title:string;group:string;source:'catalog'|'published_article'|'sitemap';};
const core:ReadonlyArray<SeoReviewCandidate>=[
 {path:'/',title:'Structural Engineering Software',group:'home',source:'catalog'},
 {path:'/knowledge/ai-structural-engineering',title:'AI Structural Engineering Software',group:'home',source:'catalog'},
 ...([['snow-load','Canadian Roof Snow Load Calculator'],['w-section','CSA S16 Steel W-Section Design Calculator'],['3d-model','Online 3D Structural Modeling Software'],['wind-load','Canadian Wind Load Calculator'],['seismic','NBCC Seismic Load Calculator'],['2d-analysis','Online 2D Structural Analysis'],['wood-design','Wood Beam Design Calculator'],['concrete-beam','Reinforced Concrete Beam Calculator']] as const).map(([slug,title])=>({path:'/tools/'+slug,title,group:'tools',source:'catalog' as const})),
 {path:'/tools',title:'Structural Engineering Tools',group:'indexes',source:'catalog'},
 {path:'/learning',title:'Learning and Resources',group:'indexes',source:'catalog'},
 {path:'/learning/workbooks',title:'Structural Engineering Excel Workbooks',group:'indexes',source:'catalog'},
 {path:'/learning/tutorials',title:'Linkoteq Tutorials',group:'indexes',source:'catalog'},
 {path:'/blog',title:'Engineering Blog',group:'indexes',source:'catalog'},
 {path:'/news',title:'Engineering News',group:'indexes',source:'catalog'},
];
const approvedSitemapRoute=/^\/(?:learning(?:\/|$)|tools(?:\/|$)|blog(?:\/|$)|knowledge(?:\/|$)|news(?:\/|$)|modules(?:\/|$))/;
function groupOf(path:string){
 if(path.startsWith('/learning/workbooks/'))return 'workbooks';
 if(path.startsWith('/learning/'))return 'learning';
 if(path.startsWith('/blog/'))return 'articles';
 if(path.startsWith('/tools/'))return 'tools';
 return 'indexes';
}
/** Public SEO review queue discovery, not an indexing or product-release assertion. */
export function buildSeoReviewInventory(articles:readonly {slug:string;title:string}[]=[],sitemapUrls:readonly string[]=[]):SeoReviewCandidate[]{
 const byPath=new Map<string,SeoReviewCandidate>();
 const add=(candidate:SeoReviewCandidate)=>{
  if(!candidate.path||candidate.path.includes('//')||candidate.path.includes('..'))return;
  if(!byPath.has(candidate.path))byPath.set(candidate.path,candidate);
 };
 core.forEach(add);
 for(const w of workbooks)add({path:workbookPath(w.id),title:w.title+' Excel Workbook',group:'workbooks',source:'catalog'});
 for(const guide of learningResources)if(guide.guideHref?.startsWith('/learning/'))add({path:guide.guideHref,title:guide.title,group:'learning',source:'catalog'});
 for(const a of articles)if(/^[a-z0-9-]+$/.test(a.slug))add({path:'/blog/'+a.slug,title:a.title,group:'articles',source:'published_article'});
 for(const url of sitemapUrls){
  const path=searchConsolePath(url);
  if(!path||!approvedSitemapRoute.test(path))continue;
  add({path,title:path.split('/').filter(Boolean).pop()?.replace(/-/g,' ')||path,group:groupOf(path),source:'sitemap'});
 }
 return [...byPath.values()].sort((a,b)=>a.path.localeCompare(b.path));
}
/** Discover new production canonical paths; fetch failures must remain visible. */
export async function fetchSeoSitemapUrls():Promise<{urls:string[];status:'ready'|'unavailable'}>{
 try{
  const r=await fetch('https://www.linkoteq.com/sitemap.xml',{next:{revalidate:3600},signal:AbortSignal.timeout(8000)});
  if(!r.ok) return {urls:[],status:'unavailable'};
  const xml=await r.text();
  // A truncated document or an unexpanded sitemap index is not a complete inventory.
  if(xml.length>2_000_000||!xml.includes('<urlset')||!xml.includes('</urlset>'))return {urls:[],status:'unavailable'};
  const urls=[...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(m=>m[1].trim());
  if(!urls.length||urls.length>2000)return {urls:[],status:'unavailable'};
  return {urls,status:'ready'};
 }catch{return {urls:[],status:'unavailable'};}
}
