import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {getWorkbook} from './catalog';
import {publicSocialUrl} from '@/lib/seo/workflows';
export async function publishedTutorials(workbookId?:string){
 const root=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!root||!key)return [];
 const db=createClient(root,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const q=db.from('workbook_tutorial_drafts').select('id,title,workbook_id,workbook_tutorial_dispatches(platform,external_post_url,status,video_url),workbook_tutorial_media(id,kind,status,public_url,created_at)').eq('status','approved');
 const {data,error}=await (workbookId?q.eq('workbook_id',workbookId):q).order('week_start',{ascending:false});
 if(error||!data)return [];
 const {data:articles}=await db.from('blog_posts').select('slug,title,calculator_url,body').eq('status','published');
 return data.flatMap(t=>{
  if(t.workbook_id!==null&&!getWorkbook(t.workbook_id))return [];
  const links=(t.workbook_tutorial_dispatches||[]).flatMap(d=>{
   const url=d.status==='published'?publicSocialUrl(d.external_post_url,d.platform):null;
   return url?[{platform:d.platform,url}]:[];
  });
  // Only expose media already associated with a verified public dispatch.
  const media=(t.workbook_tutorial_media||[]).sort((a,b)=>b.created_at.localeCompare(a.created_at));
  const safeMedia=(kind:string,extension:string)=>{
   const m=media.find(x=>x.kind===kind);
   if(!m||m.status!=='ready')return null;
   try{
    const u=new URL(m.public_url);
    return u.origin===new URL(root).origin&&u.protocol==='https:'&&!u.search&&!u.hash&&!u.username&&!u.password&&u.pathname==='/storage/v1/object/public/blog-media/workbook-tutorials/'+t.id+'/'+m.id+extension?u.href:null;
   }catch{return null;}
  };
  const videoUrl=safeMedia('video','.mp4');
  const verifiedVideo=videoUrl&&(t.workbook_tutorial_dispatches||[]).some(d=>d.status==='published'&&d.video_url===videoUrl&&publicSocialUrl(d.external_post_url,d.platform))?videoUrl:null;
  return links.length?[{id:t.id,title:t.title,workbookId:t.workbook_id,links,articles:!t.workbook_id?[]:(articles||[]).filter(a=>/^[a-z0-9-]+$/.test(a.slug)&&[a.calculator_url,a.body].some(v=>typeof v==='string'&&(v.includes('/learning/workbooks/'+t.workbook_id)||v.includes('/knowledge/linkoteq-modules/'+t.workbook_id)))).map(a=>({slug:a.slug,title:a.title})),videoUrl:verifiedVideo,thumbnailUrl:verifiedVideo?safeMedia('thumbnail','.jpg'):null}]:[];
 });
}
