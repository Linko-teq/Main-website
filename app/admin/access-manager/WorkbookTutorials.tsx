'use client';
import {useEffect,useRef,useState} from 'react';
import styles from './seo.module.css';

type Platform='youtube'|'linkedin'|'facebook'|'instagram'|'reddit';
type Kind='video'|'thumbnail';
type Dispatch={id:string;tutorial_id:string;platform:Platform;description:string;video_url:string;status:string;approved_at:string|null;external_post_url:string|null;provider_state?:{community?:string}};
type Media={id:string;tutorial_id:string;kind:Kind;status:'uploading'|'ready'|'removed';public_url:string;filename:string;byte_size:number;created_at:string};
type Draft={id:string;week_start:string;workbook_id:string|null;title:string;package_text:string;status:'draft'|'approved'|'archived'};
const platforms:Platform[]=['youtube','linkedin','facebook','instagram','reddit'];
const group=/^(YOUTUBE|LINKEDIN|FACEBOOK|INSTAGRAM|REDDIT|Private publication checklist):/i;
function fromPackage(t:Draft,platform:Platform){
 let active=false,copy='';
 for(const line of t.package_text.split(/\r?\n/)){
  const prefix=platform.toUpperCase()+':';
  if(line.startsWith(prefix)){active=true;copy=line.slice(prefix.length).trim();continue;}
  if(active&&group.test(line))break;
  if(active)copy+='\n'+line;
 }
 return copy.trim()||`Linkoteq engineering training: ${t.title}.`;
}
function uploadWithProgress(url:string,file:File,progress:(percent:number)=>void){
 return new Promise<void>((resolve,reject)=>{
  const xhr=new XMLHttpRequest();xhr.open('PUT',url);
  xhr.setRequestHeader('Content-Type',file.type);xhr.setRequestHeader('x-upsert','false');
  xhr.timeout=300000;
  xhr.upload.onprogress=e=>{if(e.lengthComputable)progress(Math.round(100*e.loaded/e.total));};
  xhr.onerror=()=>reject(Error('Upload connection failed'));
  xhr.ontimeout=()=>reject(Error('Upload timed out; reselect the file'));
  xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(Error('Upload failed: HTTP '+xhr.status));
  xhr.send(file);
 });
}
export default function WorkbookTutorials({token,preview}:{token:string;preview:boolean}){
 const [dispatches,setDispatches]=useState<Dispatch[]>([]),[media,setMedia]=useState<Media[]>([]);
 const [rows,setRows]=useState<Draft[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [week,setWeek]=useState(''),[workbook,setWorkbook]=useState(''),[title,setTitle]=useState(''),[body,setBody]=useState('');
 const [message,setMessage]=useState(''),[progress,setProgress]=useState<number|null>(null);
 const [selected,setSelected]=useState<Platform[]>(['youtube','linkedin','facebook','instagram']);
 const [community,setCommunity]=useState(''),[approved,setApproved]=useState<Record<string,boolean>>({});
 const [copies,setCopies]=useState<Record<string,string>>({});
 const [previews,setPreviews]=useState<Record<string,string>>({});
 const previewRefs=useRef<Record<string,string>>({});
 useEffect(()=>()=>{for(const url of Object.values(previewRefs.current))URL.revokeObjectURL(url);},[]);
 const latest=(id:string,kind:Kind)=>media.find(m=>m.tutorial_id===id&&m.kind===kind);
 const chosen=(t:Draft,p:Platform)=>copies[t.id+':'+p]??fromPackage(t,p);
 async function load(){
  const r=await fetch('/api/admin/access-manager/tutorials',{headers:{Authorization:'Bearer '+token},cache:'no-store'});
  const data=await r.json();if(!r.ok)throw Error(data.error||'Tutorial storage unavailable');
  setRows(data.drafts||[]);setDispatches(data.dispatches||[]);setMedia(data.media||[]);
 }
 useEffect(()=>{if(!preview)void load().catch(e=>setError(String(e)));},[token,preview]);
 async function api(payload:Record<string,unknown>,route=''){
  const r=await fetch('/api/admin/access-manager/tutorials'+route,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await r.json().catch(()=>({error:'Request failed'}));
  if(!r.ok)throw Error(data.error||'Request failed');
  return data;
 }
 async function run(action:()=>Promise<void>){
  setBusy(true);setError('');setMessage('');
  try{await action();}catch(e){setError(e instanceof Error?e.message:String(e));}
  finally{setBusy(false);setProgress(null);}
 }
 function setLocal(key:string,url:string|null){
  if(previewRefs.current[key])URL.revokeObjectURL(previewRefs.current[key]);
  if(url)previewRefs.current[key]=url;else delete previewRefs.current[key];
  setPreviews(old=>{const next={...old};if(url)next[key]=url;else delete next[key];return next;});
 }
 async function upload(t:Draft,kind:Kind,file:File){
  const max=kind==='video'?80*1024*1024:8*1024*1024;
  if(file.size>max||file.size<1){setError(kind==='video'?'MP4 must be at most 80 MB':'JPEG must be at most 8 MB');return;}
  if(file.type!==(kind==='video'?'video/mp4':'image/jpeg')){setError('Choose a valid '+(kind==='video'?'MP4':'JPEG')+' file');return;}
  setApproved(old=>({...old,[t.id]:false}));setLocal(t.id+':'+kind,URL.createObjectURL(file));
  await run(async()=>{
   setMessage('Preparing new '+kind+' upload');
   const init=await api({action:'prepare',tutorialId:t.id,kind,type:file.type,size:file.size,filename:file.name},'/media');
   setMessage('Uploading '+file.name);
   await uploadWithProgress(init.uploadUrl,file,setProgress);
   setMessage('Validating uploaded bytes and selecting this version');
   const result=await api({action:'finalize',tutorialId:t.id,mediaId:init.mediaId},'/media');
   if(result.media?.id!==init.mediaId||result.media?.status!=='ready')throw Error('Uploaded media not ready');
   await load();setMessage('Upload ready. Review the preview before publishing.');
  });
 }
 async function remove(t:Draft,kind:Kind){
  if(!window.confirm('Remove current and older '+kind+' attempts from this tutorial? Published external posts will not be deleted.'))return;
  setApproved(old=>({...old,[t.id]:false}));
  await run(async()=>{
   const result=await api({action:kind==='video'?'remove-video':'remove-thumbnail',tutorialId:t.id},'/media');
   setLocal(t.id+':'+kind,null);
   await load();setMessage(result.cleanupPending?'Media removed from tutorial; storage cleanup pending.':'Media removed; select a new file.');
  });
 }
 async function save(){
  await run(async()=>{
   await api({week_start:week,workbook_id:workbook.trim()||null,title,package_text:body});
   await load();setBody('');setWorkbook('');setMessage('Private draft saved');
  });
 }
 async function approveScript(t:Draft){
  await run(async()=>{await api({action:'approve',id:t.id});await load();setMessage('Script approved; no video published');});
 }
 function togglePlatform(p:Platform){
  setSelected(old=>old.includes(p)?old.filter(x=>x!==p):[...old,p]);
  setApproved({});
 }
 async function publishSelected(t:Draft){
  await run(async()=>{
   const current=latest(t.id,'video');
   if(!current||current.status!=='ready')throw Error('Upload and finalize the newest MP4 first');
   if(!approved[t.id])throw Error('Review and approve the selected video and captions first');
   if(!selected.length)throw Error('Select at least one platform');
   if(selected.includes('reddit')&&!/^[A-Za-z0-9_]{2,21}$/.test(community.trim()))throw Error('Select a joined subreddit for the Reddit link post');
   if(t.status==='draft')await api({action:'approve',id:t.id});
   let successes=0;const outcomes:string[]=[];
   for(const platform of selected){
    try{
     const description=chosen(t,platform);
     if(description.length<40||description.length>2200)throw Error('Caption must be 40–2200 characters');
     const prepared=await api({action:'prepare-dispatch',id:t.id,platform,description,video_url:current.public_url,community:platform==='reddit'?community.trim():undefined});
     if(!prepared.already_approved)await api({action:'approve-dispatch',id:prepared.id});
     const result=await api({action:'dispatch',id:prepared.id});
     const final=result.result||result;
     outcomes.push(platform+': '+(final.status||'request accepted')+(final.external_post_url?' · '+final.external_post_url:''));
     successes++;
    }catch(e){outcomes.push(platform+': '+(e instanceof Error?e.message:'unknown result; reconcile before retry'));}
   }
   setApproved(old=>({...old,[t.id]:false}));
   await load();
   setMessage('Publication outcomes ('+successes+'/'+selected.length+'): '+outcomes.join(' | '));
  });
 }
 return <section className={styles.root}>
  <h3>Weekly Engineering Tutorials</h3>
  <p>GPT8 · Thursday 09:00 Toronto · English · 2–3 minutes</p>
  <p>Direct owner upload: MP4 up to 80 MB, 1280×720 JPEG thumbnail. Publishing requires explicit approval. Reddit is a community-approved <strong>link post</strong>, not a native uploaded Reddit video.</p>
  <label>Week starting (Monday)<input type="date" value={week} onChange={e=>setWeek(e.target.value)}/></label>
  <label>Workbook ID (optional)<input value={workbook} onChange={e=>setWorkbook(e.target.value)}/></label>
  <label>Title<input value={title} onChange={e=>setTitle(e.target.value)}/></label>
  <label>Script, storyboard, SEO and five captions<textarea rows={8} value={body} onChange={e=>setBody(e.target.value)}/></label>
  <button type="button" disabled={preview||busy||!week||!title.trim()||!body.trim()} onClick={()=>void save()}>Save private draft</button>
  {error&&<p role="alert">{error}</p>}
  {message&&<p role="status" style={{overflowWrap:'anywhere'}}>{message}</p>}
  {progress!==null&&<label>Upload progress <progress max={100} value={progress}>{progress}%</progress> {progress}%</label>}
  {rows.map(t=>{
   const video=latest(t.id,'video'),thumbnail=latest(t.id,'thumbnail');
   const jobs=dispatches.filter(x=>x.tutorial_id===t.id);
   const videoUrl=previews[t.id+':video']||(video?.status==='ready'?video.public_url:'');
   const thumbnailUrl=previews[t.id+':thumbnail']||(thumbnail?.status==='ready'?thumbnail.public_url:'');
   return <details key={t.id}><summary>{t.week_start} · {t.title} · {t.status}</summary>
    {t.workbook_id&&<p><a href={'/learning/workbooks/'+t.workbook_id}>Workbook page</a></p>}
    <details><summary>Scenario / SEO / captions</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{t.package_text}</pre></details>
    {t.status==='draft'&&<>
     <form onSubmit={e=>{e.preventDefault();const v=new FormData(e.currentTarget);void run(async()=>{await api({action:'edit',id:t.id,title:v.get('title'),package_text:v.get('body')});await load();setMessage('Draft updated');});}}>
      <label>Title<input name="title" defaultValue={t.title} required maxLength={200}/></label>
      <label>Script / SEO<textarea name="body" defaultValue={t.package_text} required maxLength={40000} rows={6}/></label>
      <button disabled={busy||preview}>Save draft edits</button>
     </form>
     <button type="button" disabled={busy||preview} onClick={()=>void approveScript(t)}>Approve script (does not publish)</button>
    </>}
    <section aria-label="Tutorial media" style={{border:'1px solid #dbe5ed',borderRadius:8,padding:12,marginTop:14}}>
     <h4>Video · Choose File</h4>
     {videoUrl&&<video key={videoUrl} src={videoUrl} poster={thumbnailUrl||undefined} controls preload="metadata" style={{width:'100%',maxWidth:720,maxHeight:420}}/>}
     <p>{video?video.filename+' · '+video.status:'No video uploaded'} · New upload never falls back to a previous video.</p>
     <label>Upload or replace MP4<input type="file" accept="video/mp4,.mp4" aria-label="Upload tutorial MP4" disabled={busy||preview} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(t,'video',file);e.target.value='';}}/></label>
     {video&&video.status!=='removed'&&<button type="button" disabled={busy||preview} onClick={()=>void remove(t,'video')}>Remove video</button>}
     <h4>Thumbnail · 1280×720 JPEG</h4>
     {thumbnailUrl&&<img src={thumbnailUrl} alt={'Thumbnail for '+t.title} style={{width:'100%',maxWidth:420,aspectRatio:'16 / 9',objectFit:'contain'}}/>}
     <p>{thumbnail?thumbnail.filename+' · '+thumbnail.status:'Thumbnail not uploaded'}</p>
     <label>Upload or replace thumbnail<input type="file" accept="image/jpeg,.jpg,.jpeg" aria-label="Upload tutorial thumbnail" disabled={busy||preview} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(t,'thumbnail',file);e.target.value='';}}/></label>
     {thumbnail&&thumbnail.status!=='removed'&&<button type="button" disabled={busy||preview} onClick={()=>void remove(t,'thumbnail')}>Remove thumbnail</button>}
    </section>
    <section aria-label="Tutorial publishing" style={{border:'1px solid #dbe5ed',borderRadius:8,padding:12,marginTop:14}}>
     <h4>Review captions and publish</h4>
     <p>The Publish button sends only to checked destinations, using each platform's caption, except Reddit, which posts a disclosure-labelled title and a link to the MP4 (its draft caption is for review only). Existing, processing and uncertain submissions will not be resent.</p>
     {platforms.map(platform=><div key={platform} style={{padding:8,borderBottom:'1px solid #eee'}}>
      <label><input type="checkbox" checked={selected.includes(platform)} disabled={busy||preview} onChange={()=>togglePlatform(platform)}/> {platform}{platform==='reddit'?' (link post; subreddit rules apply)':''}</label>
      <textarea rows={3} aria-label={platform+' tutorial caption'} disabled={busy||preview} value={chosen(t,platform)}
       onChange={e=>{setCopies(old=>({...old,[t.id+':'+platform]:e.target.value}));setApproved(old=>({...old,[t.id]:false}));}}/>
      {jobs.filter(x=>x.platform===platform).map(j=><p key={j.id}>{j.status} {j.platform==='facebook'&&j.status==='processing'&&'Check the Facebook Page before retrying.'} {j.external_post_url&&<a href={j.external_post_url} target="_blank" rel="noreferrer">Publication receipt</a>} {['linkedin','facebook','instagram','youtube'].includes(j.platform)&&(j.status==='submitted'||(j.status==='processing'&&j.platform==='instagram'&&(j.provider_state as {phase?:string})?.phase==='waiting-media'))&&<button type="button" disabled={busy||preview} onClick={()=>void run(async()=>{const result=await api({action:'dispatch',id:j.id});await load();setMessage('Checked existing dispatch: '+JSON.stringify(result).slice(0,600));})}>Check or resume this approved dispatch</button>}{j.platform==='youtube'&&j.status==='submitted'&&' · YouTube upload receipt saved; public visibility unverified'}</p>)}
     </div>)}
     {selected.includes('reddit')&&<label>Joined subreddit name (without r/)<input value={community} onChange={e=>{setCommunity(e.target.value);setApproved({});}} placeholder="Example: structuralengineering" disabled={busy||preview}/></label>}
     <label><input type="checkbox" checked={!!approved[t.id]} disabled={busy||preview||video?.status!=='ready'} onChange={e=>setApproved(old=>({...old,[t.id]:e.target.checked}))}/> I reviewed this exact MP4 and approve publication to the selected platforms.</label>
     <button type="button" disabled={busy||preview||!approved[t.id]||video?.status!=='ready'||!selected.length} onClick={()=>void publishSelected(t)}>Publish approved video to selected platforms</button>
     <p>Published network posts are not replaced or deleted by changing the MP4 in this draft. Reconcile each existing post before publishing a replacement.</p>
    </section>
   </details>;
  })}
 </section>;
}
