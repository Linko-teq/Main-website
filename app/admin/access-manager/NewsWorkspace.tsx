'use client';
import {useEffect,useState} from 'react';
import {newsImagesFromZip} from '@/lib/news/zip';
import {captionParts,captionLimit} from '@/lib/news/policy';
import {newsDestinations} from '@/lib/news/batch';
import type {BatchResult} from '@/lib/news/batch';
import type {Platform,MediaKind} from '@/lib/news/policy';
type Media={id:string;kind:MediaKind;slot:number;status:string;public_url:string;github_path:string|null;filename:string};
type Dispatch={platform:Platform;kind:MediaKind;description:string;hashtags:string;status:string;external_post_id:string|null;external_post_url:string|null;error_message:string|null;provider_state?:{phase?:string}};
type Brief={website?:{title?:string;summary?:string;image_alt?:string};slides?:{headline?:string;detail?:string;visual?:string}[];captions?:Partial<Record<Platform,string>>;claim_limitations?:string};
export type WorkspaceReport={id:string;title:string;subtitle?:string|null;source_url:string;creative_brief:unknown;image_url?:string|null;carousel_urls?:string[];media?:Media[];dispatches?:Dispatch[];publications:{platform:string;status:string;external_post_url:string|null;caption?:string|null}[]};
function briefValue(value:unknown):Brief{return value&&typeof value==='object'&&!Array.isArray(value)?value as Brief:{};}
function safeUrl(value:unknown){try{const u=new URL(String(value));return u.protocol==='https:'&&!u.username&&!u.password?u.href:undefined;}catch{return undefined;}}
function defaultCopy(report:WorkspaceReport,platform:Platform,kind:MediaKind){
 const brief=briefValue(report.creative_brief),raw=(brief.captions?.[platform]||brief.website?.summary||report.subtitle||report.title).replace(/\\n/g,'\n');
 const tags=[...new Set(raw.match(/#[\p{L}\p{N}_]+/gu)??['#Linkoteq','#EngineeringTechnology'])].join(' ');
 let description=raw.replace(/#[\p{L}\p{N}_]+/gu,'').trim();
 if(kind==='video')description=`${report.title}\n\n${description.replace(/swipe[^.!?]*[.!?]?/gi,'').trim()}\n\nWatch the video and share your perspective.`;
 if(!description.includes(report.source_url))description+=`\n\nSource: ${report.source_url}`;
 return {description,hashtags:tags};
}
const errors:Record<string,string>={invalid_news_zip:'فایل ZIP معتبر نیست یا از ۶۰ مگابایت بیشتر است.',zip_requires_six_jpegs:'فایل ZIP باید دقیقاً پنج اسلاید JPEG و یک کلاژ JPEG داشته باشد؛ فایل‌های اضافی را حذف کنید.',zip_invalid_jpeg:'حداقل یکی از فایل‌های داخل ZIP تصویر JPEG معتبر نیست.',zip_image_dimensions_invalid:'پنج تصویر باید ۱۲۰۰×۱۲۰۰ و کلاژ باید ۱۶۰۰×۱۲۰۰ پیکسل باشد.',publish_already_claimed:'این ارسال قبلاً آغاز شده است؛ وضعیت را تازه‌سازی کنید.',existing_publication_requires_reconciliation:'برای این خبر قبلاً ارسال ثبت شده؛ ابتدا نتیجهٔ قبلی را بررسی کنید.',github_media_write_denied:'توکن‌های سرور مجوز آرشیو در مخزن Main-website ندارند؛ رسانه در Storage محفوظ است.',github_media_result_unknown:'نتیجه ثبت در GitHub نامشخص است؛ پیش از تلاش مجدد مخزن را بررسی کنید.',github_media_rate_limited:'محدودیت درخواست GitHub فعال است؛ نتیجه آرشیو را بررسی کنید.',github_branch_update_rejected:'GitHub به‌روزرسانی مستقیم شاخه main را رد کرد؛ مجوز و قوانین شاخه باید بررسی شوند.',github_branch_advanced_retry_finalize:'شاخه main هم‌زمان تغییر کرد؛ ثبت آرشیو نیازمند بررسی است.',image_requires_1200_square_or_1600_collage:'اسلاید باید ۱۲۰۰×۱۲۰۰ و تصویر کلاژ ۱۶۰۰×۱۲۰۰ پیکسل باشد.',media_required_upload_and_finalize:'رسانه‌های لازم و کلاژ را ابتدا بارگذاری کنید.',description_length_invalid:'توضیح حداقل ۴۰ نویسه باشد و از محدودیت شبکه بیشتر نشود.',publish_provider_not_configured:'اتصال انتشار روی سرور پیکربندی نشده است.'};
Object.assign(errors,{publish_replacement_unavailable:'قابلیت جایگزینی هنوز روی سرور فعال نیست.',publish_replacement_changed:'وضعیت انتشار تغییر کرده؛ صفحه را تازه‌سازی کنید.',publish_delete_manual_required:'حذف مستقیم برای این پست در دسترس نیست؛ پست را در خود شبکه حذف کنید.',publish_delete_unconfirmed:'حذف مستقیم تأیید نشد. پست را در شبکه بررسی کنید؛ هنوز انتشار مجدد باز نشده است.',publish_replacement_unconfirmed:'ثبت حذف تأیید نشد؛ بعد از بررسی پست، حذف دستی را تأیید کنید.',media_video_remove_failed:'حذف ویدیو انجام نشد؛ دوباره تلاش کنید.',media_removed:'این ویدیو حذف شده است؛ فایل تازه‌ای انتخاب کنید.',media_video_selection_required:'ویدیوی جدید هنوز آماده یا تأیید نشده است. انتشار مسدود شد؛ دوباره فایل را انتخاب کنید.',publish_video_pin_unavailable:'نسخهٔ امن انتشار ویدیو هنوز فعال نیست.',publish_permission_denied:'مجوز انتشار مستقیم این حساب کافی نیست یا اعتبار اتصال تمام شده است.',publish_connection_check_failed:'بررسی اتصال سرور انجام نشد؛ تنظیمات انتشار مستقیم را بررسی کنید.',publish_provider_rejected:'شبکه درخواست را نپذیرفت؛ نتیجهٔ قبلی را پیش از هر ارسال بررسی کنید.',publish_media_processing_failed:'پردازش رسانه در شبکه ناموفق بود؛ نیازمند بررسی است.'});
export default function NewsWorkspace({report,token,onRefresh}:{report:WorkspaceReport;token:string;onRefresh:()=>void}){
 const brief=briefValue(report.creative_brief),[platform,setPlatform]=useState<Platform>('instagram'),[kind,setKind]=useState<MediaKind>('image');
 const initial=(p:Platform,k:MediaKind)=>report.dispatches?.find(d=>d.platform===p&&d.kind===k)||defaultCopy(report,p,k);
 const [copy,setCopy]=useState<Record<string,{description:string;hashtags:string}>>({}),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[approved,setApproved]=useState(false),[postUrl,setPostUrl]=useState('');
 const [batchResults,setBatchResults]=useState<BatchResult[]>([]);
 const [communityPreview,setCommunityPreview]=useState<string[]>([]);
 const [selectedVideo,setSelectedVideo]=useState<{url:string;filename:string;id?:string;media?:Media}|null>(null);
 const [videoCleared,setVideoCleared]=useState(false);
 const [approvedVideoId,setApprovedVideoId]=useState<string|null>(null);
 const localVideoUrl=selectedVideo?.url;
 useEffect(()=>()=>{if(localVideoUrl)URL.revokeObjectURL(localVideoUrl);},[localVideoUrl]);
 const [videoTitle,setVideoTitle]=useState(report.title.slice(0,100));
 const [videoDescription,setVideoDescription]=useState(report.subtitle||report.title);
 const [videoResults,setVideoResults]=useState<string[]>([]);
 const [receipts,setReceipts]=useState<{destination:string;status:string;post_url:string|null;detail:string|null}[]>([]);
 const [connections,setConnections]=useState<Record<string,{configured:boolean;verified:boolean;windsor_configured?:boolean}>|null>(null);
 const key=platform+kind,draft=copy[key]||initial(platform,kind),job=report.dispatches?.find(d=>d.platform===platform&&d.kind===kind),locked=!!job&&job.status!=='draft',legacy=kind==='image'&&report.publications.some(p=>p.platform===platform&&['published','processing'].includes(p.status));
 const latest=(k:MediaKind,slot:number)=>report.media?.find(m=>m.kind===k&&m.slot===slot&&m.status==='ready');
 // Never skip an unfinished newer video and silently fall back to an older ready one.
 const latestAttempt=report.media?.find(m=>m.kind==='video'&&m.slot===0);
 // Failed is the existing terminal, non-publishable state; removal invalidates all prior attempts.
 const latestVideo=!videoCleared&&latestAttempt?.status!=='failed'?latestAttempt:undefined;
 const currentVideo=selectedVideo?(selectedVideo.media||report.media?.find(m=>m.kind==='video'&&m.id===selectedVideo.id&&m.status==='ready')):latestVideo;
 const videoId=currentVideo?.status==='ready'&&safeUrl(currentVideo.public_url)?currentVideo.id:null;
 const videoPreview=selectedVideo?.url||(videoId?safeUrl(currentVideo?.public_url):undefined);
 const videoApproved=!!videoId&&approved&&approvedVideoId===videoId;
 const imageUrls=[0,1,2,3,4,5].map((slot)=>latest('image',slot)?.public_url||(slot===5?report.image_url:report.carousel_urls?.[slot]));
 async function api(path:string,body:unknown){const r=await fetch('/api/admin/access-manager/news/'+path,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw Error(data.error||'request_failed');return data;}
 async function replacePublished(destination:string,url:string,direct:boolean,mediaKind:MediaKind='video'){
  const prompt=direct?'پست منتشرشده در '+destination+' به‌صورت دائمی از شبکه حذف شود؟ پس از تأیید حذف، امکان انتشار مجدد باز می‌شود.':'آیا پست قبلی را در '+destination+' واقعاً حذف کرده‌اید؟ با تأیید، لینک قبلی برداشته می‌شود و امکان انتشار مجدد باز خواهد شد.';
  if(!window.confirm(prompt))return;
  setApproved(false);setApprovedVideoId(null);
  await run(async()=>{
   await api('replacement',{action:direct?'delete-direct':'confirm-deleted',assetId:report.id,destination,kind:mediaKind,expectedUrl:url,approved:true});
   setMessage(mediaKind==='image'?'حذف ثبت شد؛ تصاویر جدید را بررسی و دوباره تأیید کنید.':'حذف ثبت شد؛ اکنون ویدیوی صحیح را انتخاب و دوباره تأیید کنید.');await refreshReceipts();onRefresh();
  });
 }
 async function refreshReceipts(){const result=await api('video-social',{action:'status',assetId:report.id});setReceipts(result.rows);}
 useEffect(()=>{let live=true;api('video-social',{action:'status',assetId:report.id}).then(result=>{if(live)setReceipts(result.rows);}).catch(()=>{});return ()=>{live=false;};},[report.id,token]);
 async function publishExtra(network:'youtube'|'reddit',singleCommunity?:string){
  if(!videoApproved)throw Error('media_video_selection_required');
  const messages:string[]=[];
  try{
   const groups:string[]=network==='reddit'?(singleCommunity?[singleCommunity]:(await api('video-social',{action:'memberships',assetId:report.id})).communities):[''];
   if(network==='reddit'){setCommunityPreview(groups);if(!groups.length)messages.push('Reddit · No joined communities');}
   for(const community of groups){
    const label=community?'r/'+community:'YouTube';
    try{
     const outcome=await api('video-social',{action:'publish',network,community,assetId:report.id,mediaId:videoId,approved:videoApproved,title:videoTitle,description:videoDescription});
     messages.push(label+' · '+(outcome.detail||outcome.status));
     if(/RATELIMIT|http_429/i.test(outcome.detail||'')){messages.push('Reddit · Rate limit reached; remaining communities pending');break;}
    }catch(e){messages.push(label+' · '+(e instanceof Error?e.message:'publish_unavailable'));}
   }
  }catch(e){messages.push(network+' · '+(e instanceof Error?e.message:'publish_unavailable'));}
  setVideoResults(old=>[...old,...messages]);await refreshReceipts();
 }
 // Continue only previously owner-approved containers. Never retry a final creation with an uncertain result.
 const pending=report.dispatches?.filter(d=>d.status==='processing'&&d.provider_state?.phase==='waiting-media')??[];
 const pendingKey=pending.map(d=>d.platform+':'+d.kind).join(',');
 useEffect(()=>{
  if(!pendingKey||busy)return;
  let cancelled=false;
  const timer=setTimeout(()=>void (async()=>{
   for(const item of pending){if(cancelled)break;try{await api('workspace',{action:'reconcile',assetId:report.id,platform:item.platform,kind:item.kind});}catch{/* The persisted job stays available for owner reconciliation. */}}
   if(!cancelled)onRefresh();
  })(),10000);
  return ()=>{cancelled=true;clearTimeout(timer);};
 },[pendingKey,report,busy,token]);
 async function run(action:()=>Promise<void>){setBusy(true);setMessage('');try{await action();}catch(e){const code=e instanceof Error?e.message:'request_failed';setMessage(errors[code]||`عملیات انجام نشد: ${code}`);onRefresh();}finally{setBusy(false);}}

 async function uploadVideo(file:File){
  setVideoCleared(false);setApproved(false);setApprovedVideoId(null);
  const url=URL.createObjectURL(file);
  const selection={url,filename:file.name};
  setSelectedVideo(selection);
  await run(async()=>{
   setMessage('در حال بارگذاری ویدیوی انتخاب‌شده…');
   const init=await api('media',{action:'prepare',assetId:report.id,filename:file.name,type:file.type,size:file.size,kind:'video',slot:0});
   setSelectedVideo({...selection,id:init.mediaId});
   const response=await fetch(init.uploadUrl,{method:'PUT',headers:{'Content-Type':file.type,'x-upsert':'false'},body:file});
   if(!response.ok)throw Error('upload_failed');
   const result=await api('media',{action:'finalize',assetId:report.id,mediaId:init.mediaId});
   if(result.media?.id!==init.mediaId||result.media.status!=='ready')throw Error('media_video_selection_required');
   setSelectedVideo({...selection,id:init.mediaId,media:result.media});
   setMessage(result.archive_warning?'ویدیوی انتخاب‌شده در Storage معتبر است؛ آرشیو GitHub ناقص: '+(errors[result.archive_warning]||result.archive_warning):'ویدیوی انتخاب‌شده آماده است؛ پیش از انتشار دوباره تأیید کنید.');onRefresh();
  });
 }
 async function removeVideo(){
  if(!window.confirm('ویدیوی فعلی و نسخه‌های قبلی آن از این خبر حذف شوند؟ پست‌های منتشرشده و سوابق انتشار تغییر نمی‌کنند.'))return;
  setApproved(false);setApprovedVideoId(null);
  await run(async()=>{
   await api('media',{action:'remove-video',assetId:report.id});
   setSelectedVideo(null);setVideoCleared(true);
   setMessage('ویدیو از این خبر حذف شد. فایل جدید را انتخاب کنید.');onRefresh();
  });
 }
 async function uploadZip(file:File){await run(async()=>{
  setMessage('در حال بررسی فایل ZIP و ابعاد تصاویر…');
  const files=await newsImagesFromZip(file);
  const failures:string[]=[];
  let completed=0,archived=0;
  try{
   for(let slot=0;slot<files.length;slot++){
    const image=files[slot];
    try{
     setMessage('در حال بارگذاری تصویر '+(slot+1)+' از ۶…');
     const init=await api('media',{action:'prepare',assetId:report.id,filename:image.name,type:image.type,size:image.size,kind:'image',slot});
     const response=await fetch(init.uploadUrl,{method:'PUT',headers:{'Content-Type':image.type,'x-upsert':'false'},body:image});
     if(!response.ok)throw Error('upload_failed');
     setMessage('در حال تأیید و ثبت تصویر '+(slot+1)+' از ۶ در GitHub…');
     const result=await api('media',{action:'finalize',assetId:report.id,mediaId:init.mediaId});
     completed++;
     if(result.archive_warning)failures.push((slot+1)+': '+(errors[result.archive_warning]||result.archive_warning));
     else archived++;
    }catch(error){
     const code=error instanceof Error?error.message:'request_failed';
     failures.push((slot+1)+': '+(errors[code]||code));
    }
   }
   setMessage('تصاویر تأییدشده در Storage: '+completed+' از ۶؛ آرشیو GitHub: '+archived+' از ۶'+(failures.length?'؛ '+failures.join(' | '):''));
  }finally{onRefresh();}
 });}
 async function retryImageArchive(){await run(async()=>{
  const failures:string[]=[];
  let completed=0;
  try{
   for(let slot=0;slot<6;slot++){
    const media=latest('image',slot);
    if(!media||media.github_path)continue;
    try{const result=await api('media',{action:'finalize',assetId:report.id,mediaId:media.id});if(result.archive_warning)failures.push((slot+1)+': '+(errors[result.archive_warning]||result.archive_warning));else completed++;}
    catch(error){const code=error instanceof Error?error.message:'request_failed';failures.push((slot+1)+': '+(errors[code]||code));}
   }
   setMessage('ثبت مجدد در GitHub: '+completed+(failures.length?'؛ '+failures.join(' | '):''));
  }finally{onRefresh();}
 });}
 async function send(action:string){await run(async()=>{if(action==='publish'&&kind==='video'&&!videoApproved)throw Error('media_video_selection_required');const result=await api('workspace',{action,assetId:report.id,platform,kind,...draft,mediaId:kind==='video'?videoId:undefined,approved:kind==='video'?videoApproved:approved,url:postUrl});setMessage(action==='save'?'پیش‌نویس ذخیره شد.':action==='verify'?'لینک انتشار ثبت و کارت خبر به‌روز شد.':['published','submitted'].includes(result.status)?'ارسال ثبت شد؛ نتیجه را در شبکه بررسی کنید.':'نتیجهٔ ارسال نامشخص است؛ پیش از هر اقدامی شبکه را بررسی کنید.');setApproved(false);onRefresh();});}
 async function publishAll(mediaKind:MediaKind){await run(async()=>{
  if(mediaKind==='video'&&!videoApproved)throw Error('media_video_selection_required');
 const copies=Object.fromEntries(newsDestinations.map(p=>[p,copy[p+mediaKind]||initial(p,mediaKind)]));
 setMessage('در حال ارسال به Instagram، Facebook و LinkedIn…');setBatchResults([]);
 setVideoResults([]);
 const [batch]=await Promise.allSettled([
   api('workspace',{action:'publish-all',assetId:report.id,kind:mediaKind,copies,mediaId:mediaKind==='video'?videoId:undefined,approved:mediaKind==='video'?videoApproved:approved}),
   ...(mediaKind==='video'?[publishExtra('youtube'),publishExtra('reddit')]:[])
 ]);
 if(batch.status==='rejected')throw batch.reason;
 const result=batch.value;
 setBatchResults(result.results);setMessage('نتیجهٔ ارسال در هر شبکه در زیر نمایش داده شده است.');setApproved(false);onRefresh();
 });}
 const statusLabels:Record<string,string>={submitted:'ارسال ثبت شد؛ لینک پست را بررسی کنید',published:'منتشرشده',processing:'در حال ارسال؛ دوباره ارسال نمی‌شود',unknown:'نتیجه نامشخص؛ ابتدا پست موجود را بررسی کنید',existing_published:'قبلاً منتشرشده؛ دوباره ارسال نشد',existing_processing:'ارسال قبلی در جریان است',blocked:'ارسال انجام نشد',draft_save_failed:'ذخیرهٔ پیش‌نویس ناموفق',changed_refresh_required:'وضعیت تغییر کرده؛ تازه‌سازی کنید'};
 return <details style={{marginTop:16}}><summary style={{fontWeight:700,cursor:'pointer'}}>پیش‌نمایش پیش‌نویس، رسانه‌ها و انتشار</summary>
 <div style={{fontSize:14,lineHeight:1.8,paddingTop:16}}>
 <section aria-label="اتصال مستقیم شبکه‌ها" style={{padding:12,background:'#eef6f3',borderRadius:8,marginBottom:16}}>
 <strong>انتشار مستقیم با مسیر جایگزین Windsor</strong>
 <p>ابتدا API مستقیم شبکه امتحان می‌شود؛ در نبود توکن یا رد قطعی مجوز، Windsor همان محتوا را ارسال می‌کند. نتیجهٔ نامشخص باعث ارسال مجدد نمی‌شود.</p>
 <button type="button" disabled={busy} onClick={()=>void run(async()=>{const result=await api('workspace',{action:'provider-status'});setConnections(result.connections);})}>بررسی اتصال حساب‌ها</button>
 {connections&&<ul>{newsDestinations.map(p=><li key={p}>{p}: {connections[p]?.verified?'هویت حساب بررسی شد؛ مجوز انتشار هنگام ارسال کنترل می‌شود':connections[p]?.configured?'تنظیمات موجود است؛ اعتبار یا مجوز حساب نیازمند بررسی است':connections[p]?.windsor_configured?'انتشار مستقیم متصل نیست؛ Windsor به‌عنوان جایگزین آماده است':'حساب انتشار هنوز متصل نشده است'}{connections[p]?.configured&&connections[p]?.windsor_configured?' · جایگزین Windsor فعال':''}</li>)}</ul>}
 </section>
 <section aria-label="پیش‌نمایش خبر" style={{background:'#f5faf8',padding:16,borderRadius:12}}>
 <h4 dir="auto">{brief.website?.title||report.title}</h4><p dir="auto" style={{whiteSpace:'pre-wrap'}}>{brief.website?.summary||report.subtitle}</p>
 {brief.claim_limitations&&<p dir="auto">{brief.claim_limitations}</p>}
  <label style={{display:'block',margin:'12px 0',padding:12,border:'1px solid #c9d9d4',borderRadius:8}}>
  <strong>آپلود یک فایل ZIP شامل ۶ تصویر</strong>
  <input type="file" accept=".zip,application/zip,application/x-zip-compressed" aria-label="بارگذاری ZIP پنج اسلاید و یک کلاژ" disabled={busy} style={{display:'block',maxWidth:'100%',marginTop:8}} onChange={e=>{const f=e.target.files?.[0];if(f)void uploadZip(f);e.target.value='';}}/>
  <span style={{display:'block',fontSize:12}}>پنج عکس ۱۲۰۰×۱۲۰۰ به ترتیب نام فایل‌ها (01 تا 05) و یک کلاژ ۱۶۰۰×۱۲۰۰. حداکثر ۸ مگابایت برای هر JPEG.</span>
 </label>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>{[0,1,2,3,4,5].map(slot=><figure key={slot} style={{margin:0,border:'1px solid #dbe5ed',padding:12,borderRadius:8}}>
 {safeUrl(imageUrls[slot])?<img src={safeUrl(imageUrls[slot])} alt={slot===5?'کلاژ خبر':brief.slides?.[slot]?.headline||`اسلاید ${slot+1}`} style={{width:'100%',height:'auto',borderRadius:6}}/>:<div style={{padding:24,background:'#e4efeb',textAlign:'center'}}>رسانه هنوز بارگذاری نشده</div>}
 <figcaption>{slot===5?'۶. کلاژ نهایی':`${slot+1}. ${brief.slides?.[slot]?.headline||'اسلاید'}`}</figcaption>
 {slot<5&&<><p dir="auto">{brief.slides?.[slot]?.detail}</p>{brief.slides?.[slot]?.visual&&<details><summary>طرح تصویر</summary><p dir="auto">{brief.slides[slot].visual}</p></details>}</>}
 {latest('image',slot)?.github_path&&<a href={`https://github.com/Linko-teq/Main-website/blob/main/${latest('image',slot)?.github_path}`} target="_blank" rel="noreferrer">ثبت‌شده در GitHub</a>}
 </figure>)}</div>
 <p>فایل ZIP باید شامل پنج اسلاید برای Instagram و یک کلاژ برای Facebook و LinkedIn باشد. نام فایل‌ها ترتیب اسلایدها را مشخص می‌کند.</p>
 {report.media?.some(m=>m.kind==='image'&&m.status==='ready'&&!m.github_path)&&<button type="button" disabled={busy} onClick={()=>void retryImageArchive()}>تلاش مجدد ثبت تصاویر آماده در GitHub</button>}
 <h4>ویدیو</h4>
 {(selectedVideo||latestVideo)&&<button type="button" disabled={busy} onClick={()=>void removeVideo()} style={{color:'#a32020',marginBottom:8}}>حذف ویدیو</button>}
 {!selectedVideo&&!latestVideo&&<p>هیچ ویدیویی انتخاب نشده است.</p>}
 {videoPreview&&<video key={videoPreview} controls preload="metadata" src={videoPreview} style={{width:'100%',maxHeight:400}}/>}
  {(selectedVideo||latestVideo)&&<p dir="auto">{selectedVideo?.filename||latestVideo?.filename} · {videoId?'آمادهٔ تأیید انتشار':'بارگذاری تکمیل نشده؛ انتشار ویدیو مسدود است'}</p>}
 <label>MP4 · حداکثر ۸۰ مگابایت<input type="file" accept="video/mp4" aria-label="بارگذاری ویدیو" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void uploadVideo(f);e.target.value='';}}/></label>
 {currentVideo?.status==='ready'&&!currentVideo.github_path&&<p>ویدیو در Storage ذخیره و اعتبارسنجی شده است؛ ثبت آرشیو GitHub هنوز تکمیل نشده است.</p>}
 {currentVideo?.github_path&&<p><a href={`https://github.com/Linko-teq/Main-website/blob/main/${currentVideo?.github_path}`} target="_blank" rel="noreferrer">ویدیو در GitHub</a></p>}
 {report.media?.filter(m=>!m.github_path&&(m.kind!=='video'||(!videoCleared&&m.status!=='failed'&&m.id===(selectedVideo?selectedVideo.id:latestVideo?.id)))).map(m=><p key={m.id}>{m.filename} · ثبت در GitHub تکمیل نشده <button type="button" disabled={busy} onClick={()=>void run(async()=>{const result=await api('media',{action:'finalize',assetId:report.id,mediaId:m.id});if(m.kind==='video'){setApproved(false);setApprovedVideoId(null);if(result.media?.id!==m.id||result.media.status!=='ready')throw Error('media_video_selection_required');if(selectedVideo)setSelectedVideo({...selectedVideo,media:result.media});}setMessage(result.archive_warning?'رسانه معتبر است؛ آرشیو GitHub ناقص: '+(errors[result.archive_warning]||result.archive_warning):'ثبت در GitHub تکمیل شد.');onRefresh();})}>تکمیل ثبت</button></p>)}
 </section>
 <section aria-label="انتشار جداگانه شبکه‌ها" style={{paddingTop:20}}><h4>توضیح، هشتگ و انتشار هر شبکه</h4>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{(['instagram','facebook','linkedin'] as Platform[]).map(p=><button key={p} type="button" aria-pressed={platform===p} disabled={busy} onClick={()=>{setPlatform(p);setApproved(false);setPostUrl('');}}>{p}</button>)}</div>
 <div style={{display:'flex',gap:8,marginTop:8}}>{(['image','video'] as MediaKind[]).map(k=><button type="button" key={k} aria-pressed={kind===k} disabled={busy} onClick={()=>{setKind(k);setApproved(false);setPostUrl('');}}>{k==='image'?'پست عکس':'پست ویدیو'}</button>)}</div>
 <p>متن پیشنهادی از پیش‌نویس همین خبر تهیه شده؛ پیش از انتشار آن را بررسی و ویرایش کنید.</p>
 <label style={{display:'block'}}>توضیح<textarea dir="auto" rows={8} value={draft.description} disabled={busy||locked||legacy} onChange={e=>{setApproved(false);setCopy({...copy,[key]:{...draft,description:e.target.value}});}} style={{width:'100%',boxSizing:'border-box',fontSize:14}}/></label>
 <label style={{display:'block'}}>هشتگ‌ها<textarea dir="auto" rows={2} value={draft.hashtags} disabled={busy||locked||legacy} onChange={e=>{setApproved(false);setCopy({...copy,[key]:{...draft,hashtags:e.target.value}});}} style={{width:'100%',boxSizing:'border-box',fontSize:14}}/></label>
 <details open><summary>پیش‌نمایش پست {platform}</summary><p dir="auto" style={{whiteSpace:'pre-wrap'}}>{captionParts(draft.description,draft.hashtags)}</p></details>
 <p>{captionParts(draft.description,draft.hashtags).length} / {captionLimit(platform)} · وضعیت: {job?.status||'پیش‌نویس'}</p>
 {legacy&&<p>انتشار قبلی این خبر در همین شبکه ثبت شده؛ ارسال دوباره مسدود است.</p>}
 {!locked&&!legacy&&<button type="button" disabled={busy} onClick={()=>void send('save')}>ذخیرهٔ پیش‌نویس {platform}</button>}
 <label style={{display:'block',margin:'12px 0'}}><input type="checkbox" checked={approved} disabled={busy} onChange={e=>{setApproved(e.target.checked);setApprovedVideoId(e.target.checked?videoId:null);}}/> متن و رسانه را برای مقصدهای دکمهٔ انتخاب‌شده تأیید می‌کنم.</label>
 {!locked&&!legacy&&kind==='video'&&<button type="button" disabled={busy||!videoApproved} onClick={()=>void send('publish')}>انتشار ویدیوی جدید فقط در {platform}</button>}
 <div style={{display:'flex',gap:12,flexWrap:'wrap'}}><button type="button" disabled={busy||!approved} onClick={()=>void publishAll('image')}>انتشار عکس در هر سه شبکه</button><button type="button" disabled={busy||!videoApproved} onClick={()=>void publishAll('video')}>انتشار ویدیو در هر پنج شبکه</button></div>
 <p>هر دکمه با متن و هشتگ مخصوص هر شبکه ارسال می‌کند. ارسال‌های ثبت‌شده یا نامشخص دوباره ارسال نمی‌شوند.</p>
 {report.dispatches?.filter(d=>['processing','submitted','unknown'].includes(d.status)).map(d=><p key={d.platform+d.kind}>{d.platform} · {d.kind==='image'?'عکس':'ویدیو'} · {d.status==='processing'?'در حال آماده‌سازی؛ ادامهٔ پردازش به‌صورت خودکار بررسی می‌شود':d.status==='submitted'?'ارسال ثبت شده؛ لینک در حال بررسی است':'نتیجه نامشخص؛ ارسال دوباره مسدود است'} <button type="button" disabled={busy} onClick={()=>void run(async()=>{const result=await api('workspace',{action:'reconcile',assetId:report.id,platform:d.platform,kind:d.kind});setMessage(result.status==='published'?'انتشار تأیید شد و لینک خبر به‌روز شد.':result.status==='processing'?'رسانه هنوز در شبکه در حال پردازش است.':'وضعیت بررسی شد؛ اگر لینک تأیید نشد، همان پست موجود را در شبکه بررسی کنید.');onRefresh();})}>بررسی نتیجهٔ همین ارسال</button></p>)}
 {batchResults.length>0&&<ul aria-label="نتیجهٔ انتشار در سه شبکه">{batchResults.map(r=><li key={r.platform}>{r.platform}: {statusLabels[r.status]||r.status}{r.error&&<> · {errors[r.error]||r.error}</>}</li>)}</ul>}

 <section aria-label="مدیریت تصاویر منتشرشده" style={{padding:12,border:'1px solid #dbe5ed',borderRadius:8,marginTop:16}}>
 <h4>حذف و جایگزینی تصاویر منتشرشده</h4>
 <p>ابتدا شش تصویر جدید را بررسی کنید. حذف پست قبلی دائمی است و انتشار جدید نیازمند تأیید جداگانه است.</p>
 {(report.dispatches??[]).filter(d=>d.kind==='image'&&['published','submitted'].includes(d.status)&&d.external_post_url).map(d=><div key={d.platform}>
 <strong>{d.platform}</strong> · {safeUrl(d.external_post_url)&&<a href={safeUrl(d.external_post_url)} target="_blank" rel="noreferrer">باز کردن پست قبلی</a>}
 <button type="button" disabled={busy||!imageUrls.every(u=>!!safeUrl(u))} onClick={()=>void replacePublished(d.platform,d.external_post_url!,true,'image')}>حذف مستقیم پست تصویری</button>
 <button type="button" disabled={busy} onClick={()=>void replacePublished(d.platform,d.external_post_url!,false,'image')}>پست را دستی حذف کردم · جایگزینی</button>
 </div>)}
 </section>
 <section aria-label="مدیریت ویدیوهای منتشرشده" style={{padding:12,border:'1px solid #dbe5ed',borderRadius:8,marginTop:16}}>
 <h4>حذف و جایگزینی ویدیوی منتشرشده</h4>
 <p>پس از حذف پست قبلی در همان شبکه، لینک قبلی از خبر برداشته و انتشار ویدیوی جدید برای همان مقصد باز می‌شود. ابتدا حذف را تأیید کنید؛ انتشار جدید خودکار نیست.</p>
 {[
  ...(report.dispatches??[]).filter(d=>d.kind==='video'&&['published','submitted'].includes(d.status)&&d.external_post_url).map(d=>({destination:d.platform,url:d.external_post_url!})),
  ...receipts.filter(r=>r.status==='submitted'&&r.post_url).map(r=>({destination:r.destination,url:r.post_url!}))
 ].map(({destination,url})=><div key={destination} style={{padding:8,borderBottom:'1px solid #dbe5ed'}}>
  <strong dir="ltr">{destination}</strong>{safeUrl(url)&&<> · <a href={safeUrl(url)} target="_blank" rel="noreferrer">باز کردن پست قبلی</a></>}
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <button type="button" disabled={busy} onClick={()=>void replacePublished(destination,url,true)} style={{color:'#a32020'}}>حذف مستقیم پست</button>
   <button type="button" disabled={busy} onClick={()=>void replacePublished(destination,url,false)}>پست را دستی حذف کردم · جایگزینی</button>
  </div>
 </div>)}
 <p>اگر حذف مستقیم به‌دلیل مجوز شبکه انجام نشد، لینک پست را باز کنید، آن را در شبکه حذف کنید و سپس گزینهٔ تأیید حذف دستی را بزنید.</p>
 </section>
 <section><h4>YouTube @linkoteq · Reddit u/Linkoteq</h4>
 <button type="button" disabled={busy} onClick={()=>void run(async()=>{const result=await api('video-social',{action:'connection-status'});setVideoResults((['youtube','reddit'] as const).map(network=>{const s=result[network];return network+' · '+(s.verified?'Connection verified':s.error||'Connection check failed')+(s.missing?.length?' · Missing: '+s.missing.join(', '):'');}));})}>Test YouTube / Reddit Connection</button>
 <p>ویدیوی مربعی یا عمودی تا سه دقیقه برای Shorts ارسال می‌شود. ویدیوهای دیگر به‌صورت عادی بارگذاری می‌شوند. در Reddit لینک ویدیو به انجمن‌های عضو ارسال می‌شود و نتیجهٔ هر انجمن جدا ثبت می‌شود.</p>
 <details><summary>اتصال حساب‌های انتشار در Vercel</summary>
 <button type="button" disabled={busy} onClick={()=>void run(async()=>{
 const r=await fetch('/api/admin/access-manager/youtube-oauth/start',{method:'POST',headers:{Authorization:`Bearer ${token}`},cache:'no-store'});
 const data=await r.json();if(!r.ok)throw Error(data.error||'publish_oauth_not_configured');
 const u=new URL(data.url);if(u.origin!=='https://accounts.google.com'||u.pathname!=='/o/oauth2/v2/auth')throw Error('invalid_oauth_redirect');
 window.location.assign(u.href);
 })}>Reconnect YouTube</button>
 <p>اتصال مجدد YouTube فقط برای مالک و کانال پیکربندی‌شده مجاز است. پس از تکمیل مجوز گوگل به Command Center برگردید و اتصال را بررسی کنید. Reddit همچنان از تنظیمات سروری مستقل استفاده می‌کند.</p>
 </details>
 <label>عنوان ویدیو <input maxLength={100} disabled={busy} value={videoTitle} onChange={e=>{setApproved(false);setVideoTitle(e.target.value);}}/></label>
 <label>توضیح YouTube <textarea maxLength={5000} disabled={busy} value={videoDescription} onChange={e=>{setApproved(false);setVideoDescription(e.target.value);}}/></label>
 <button type="button" disabled={busy} onClick={()=>void run(async()=>{const result=await api('video-social',{action:'memberships',assetId:report.id});setCommunityPreview(result.communities);setMessage(result.communities.length+' انجمن');})}>نمایش انجمن‌های عضو</button>
 {communityPreview.length>0&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{communityPreview.map(n=><button key={n} type="button" disabled={busy||!videoApproved} onClick={()=>void run(async()=>{setVideoResults([]);await publishExtra('reddit',n);setApproved(false);})}>انتشار فقط در r/{n}</button>)}</div>}
 {(['youtube','reddit'] as const).map(network=><button key={network} type="button" disabled={busy||!videoApproved} onClick={()=>void run(async()=>{setVideoResults([]);await publishExtra(network);setApproved(false);})}>انتشار ویدیو · {network}</button>)}
 {videoResults.map((line,i)=><p key={i} dir="auto">{line}</p>)}
 {receipts.map(r=><p key={r.destination} dir="auto">{r.destination} · {r.detail||r.status} {r.post_url&&<a href={r.post_url} target="_blank" rel="noreferrer">مشاهدهٔ پست</a>}</p>)}
 </section>
 {job?.error_message&&<p dir="auto">{job.error_message}</p>}
 {job&&['submitted','unknown','published'].includes(job.status)&&<div><p>برای جلوگیری از ارسال تکراری، پست موجود را در حساب شبکه بررسی کنید و لینک همان پست را ثبت کنید.</p>{job.external_post_id&&<p dir="ltr">Post ID: {job.external_post_id}</p>}{safeUrl(job.external_post_url)&&<p><a href={safeUrl(job.external_post_url)}>مشاهدهٔ پست ثبت‌شده</a></p>}<input type="url" dir="ltr" aria-label="لینک پست منتشرشده" value={postUrl} onChange={e=>setPostUrl(e.target.value)} placeholder="https://…" style={{width:'100%',boxSizing:'border-box'}}/><button type="button" disabled={busy||!postUrl} onClick={()=>void send('verify')}>ثبت لینک پست و به‌روزرسانی خبر</button></div>}
 <p>YouTube: انتشار تا تأیید هویت کانال متصل فعال نیست.</p>
 </section>
 {message&&<p role="status" style={{padding:12,background:'#eef6f3'}}>{message}</p>}
 </div></details>;
}
