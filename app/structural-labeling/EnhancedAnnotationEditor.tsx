"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent as PE,WheelEvent as WE,MouseEvent as ME} from "react";
import {applyAffine,rasterBBoxToSourcePage,validateRoundTrip} from "../../lib/structural-labeling/coordinates";
import {LABEL_CLASSES,bboxFromOrientedBBox,normalizeRotationDeg,type Annotation,type LabelClass,type OrientedBBox,type PdfPointBBox,type Point2D,type TransformMetadata,validateOrientedBBox} from "../../lib/structural-labeling/contract";
import {assertAnnotationsValid} from "../../lib/structural-labeling/validation";
import {labelingApi} from "./client";
import PrivateSourceCanvas from "./PrivateSourceCanvas";
import RotatedAnnotationOverlay from "./RotatedAnnotationOverlay";

type C={id:string;page_index:number|null;workflow_state:string;transform_metadata:unknown};
type R={annotations:Annotation[];transform_metadata:TransformMetadata;revision_no:number;revision_kind:string};
type Tool="draw"|"select";
const clone=(a:Annotation[])=>a.map(x=>({...x,bbox:{...x.bbox},oriented_bbox:x.oriented_bbox?{...x.oriented_bbox}:undefined,flags:{...x.flags}}));
function valid(v:unknown):v is TransformMetadata{
 if(!v||typeof v!=="object")return false;const x=v as Partial<TransformMetadata>;
 return x.coordinate_space==="source-page"&&x.unit==="pdf-point"&&x.transform_validation_state==="validated"&&typeof x.raster_width_px==="number"&&typeof x.raster_height_px==="number"&&typeof x.effective_page_width_pt==="number"&&typeof x.effective_page_height_pt==="number"&&Array.isArray(x.source_page_to_raster_affine)&&Array.isArray(x.raster_to_source_page_affine)
}
function obb(a:Annotation):OrientedBBox{return a.oriented_bbox??{center_x:(a.bbox.xmin+a.bbox.xmax)/2,center_y:(a.bbox.ymin+a.bbox.ymax)/2,width:a.bbox.xmax-a.bbox.xmin,height:a.bbox.ymax-a.bbox.ymin,rotation_deg:0}}

export default function EnhancedAnnotationEditor({candidate,revisions,canEdit,onSaved,onMessage}:{candidate:C;revisions:R[];canEdit:boolean;onSaved:()=>void;onMessage:(m:string)=>void}){
 const latest=revisions.at(-1),ct=valid(candidate.transform_metadata)?candidate.transform_metadata:null,t=latest?.transform_metadata??ct;
 const [focused,setFocused]=useState(false),[a,setA]=useState<Annotation[]>(clone(latest?.annotations??[])),[hist,setHist]=useState<Annotation[][]>([]),[future,setFuture]=useState<Annotation[][]>([]),[cls,setCls]=useState<LabelClass>("column"),[tool,setTool]=useState<Tool>("draw"),[rotate,setRotate]=useState(false),[selected,setSelected]=useState<string[]>([]),[line,setLine]=useState(3),[font,setFont]=useState(12),[zoom,setZoom]=useState(100),[start,setStart]=useState<Point2D|null>(null),[selectStart,setSelectStart]=useState<Point2D|null>(null),[menu,setMenu]=useState<{x:number;y:number}|null>(null),[w,setW]=useState(0),[rotBase,setRotBase]=useState<Annotation[]|null>(null);
 const host=useRef<HTMLDivElement>(null),viewport=useRef<HTMLDivElement>(null),pan=useRef<{id:number;x:number;y:number;left:number;top:number}|null>(null);
 useEffect(()=>{setA(clone(latest?.annotations??[]));setHist([]);setFuture([]);setSelected([]);setTool("draw");setRotate(false)},[candidate.id,latest?.revision_no]);
 useEffect(()=>{const n=host.current;if(!n)return;const f=()=>setW(n.clientWidth);f();const o=new ResizeObserver(f);o.observe(n);return()=>o.disconnect()},[]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{const target=e.target as HTMLElement|null;if(target&&(target.tagName==="INPUT"||target.tagName==="SELECT"||target.tagName==="TEXTAREA"))return;if(e.key==="Escape"){setMenu(null);setStart(null);setSelectStart(null);if(focused)setFocused(false)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();if(e.shiftKey)redo();else undo()}else if((e.key==="Delete"||e.key==="Backspace")&&selected.length){e.preventDefault();del()}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey)});
 useEffect(()=>{if(!focused)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous}},[focused]);
 if(!t)return <p>Pixel-only or unvalidated source. Labeling is blocked until a reversible PDF-point transform is validated.</p>;
 const rw=Math.max(1,t.raster_width_px),rh=Math.max(1,t.raster_height_px),fit=w?Math.min(1,w/rw):1,scale=Math.max(.01,fit*zoom/100),dw=rw*scale,dh=rh*scale;
 const commit=(n:Annotation[])=>{setHist(h=>[...h,clone(a)].slice(-100));setFuture([]);setA(clone(n));setSelected(ids=>ids.filter(id=>n.some(x=>x.annotation_id===id)))};
 const undo=()=>setHist(h=>{const p=h.at(-1);if(!p)return h;setFuture(f=>[clone(a),...f].slice(0,100));setA(clone(p));setSelected([]);return h.slice(0,-1)});
 const redo=()=>setFuture(f=>{const n=f[0];if(!n)return f;setHist(h=>[...h,clone(a)].slice(-100));setA(clone(n));setSelected([]);return f.slice(1)});
 const point=(e:PE<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}};
 const sourcePoint=(e:PE<SVGSVGElement>)=>{const r=e.currentTarget.getBoundingClientRect();return applyAffine(t.raster_to_source_page_affine,{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale})};
 const finish=(e:PE<HTMLDivElement>)=>{
  if(!canEdit)return;
  const q=point(e);
  if(tool==="select"&&selectStart){
   const rb:PdfPointBBox={xmin:Math.min(selectStart.x,q.x),ymin:Math.min(selectStart.y,q.y),xmax:Math.max(selectStart.x,q.x),ymax:Math.max(selectStart.y,q.y)},box=rasterBBoxToSourcePage(rb,t);
   const hits=a.filter(x=>x.bbox.xmax>=box.xmin&&x.bbox.xmin<=box.xmax&&x.bbox.ymax>=box.ymin&&x.bbox.ymin<=box.ymax).map(x=>x.annotation_id);
   const additive=e.shiftKey||e.ctrlKey||e.metaKey;setSelected(ids=>additive?Array.from(new Set([...ids,...hits])):hits);setSelectStart(null);return;
  }
  if(tool!=="draw"||!start)return;
  const rb:PdfPointBBox={xmin:Math.min(start.x,q.x),ymin:Math.min(start.y,q.y),xmax:Math.max(start.x,q.x),ymax:Math.max(start.y,q.y)},bbox=rasterBBoxToSourcePage(rb,t),width=bbox.xmax-bbox.xmin,height=bbox.ymax-bbox.ymin;
  if(!(width>0&&height>0)){onMessage("Annotation box must have positive width and height.");setStart(null);return}
  const n:Annotation={annotation_id:crypto.randomUUID(),class:cls,bbox,annotation_spec_version:rotate?"v0.3":"v0.2",flags:{}};
  if(rotate)n.oriented_bbox={center_x:(bbox.xmin+bbox.xmax)/2,center_y:(bbox.ymin+bbox.ymax)/2,width,height,rotation_deg:0};
  commit([...a,n]);setStart(null)
 };
 const del=()=>{if(canEdit&&selected.length){const ids=new Set(selected);commit(a.filter(x=>!ids.has(x.annotation_id)));setSelected([])}};
 const beginRotate=(e:PE<SVGCircleElement>,id:string)=>{if(!canEdit||!rotate)return;e.preventDefault();e.stopPropagation();setSelected([id]);setRotBase(clone(a));e.currentTarget.setPointerCapture(e.pointerId)};
 const moveRotate=(e:PE<SVGSVGElement>)=>{if(!rotBase||selected.length!==1||!rotate)return;const active=selected[0],cur=a.find(x=>x.annotation_id===active);if(!cur)return;const base=obb(cur),p=sourcePoint(e),angle=Math.atan2(p.y-base.center_y,p.x-base.center_x)*180/Math.PI,next:OrientedBBox={...base,rotation_deg:normalizeRotationDeg(angle+90)},bbox=bboxFromOrientedBBox(next);if(validateOrientedBBox(next,bbox,t.effective_page_width_pt,t.effective_page_height_pt).length)return;setA(items=>items.map(x=>x.annotation_id===active?{...x,bbox,oriented_bbox:next,annotation_spec_version:"v0.3"}:x))};
 const endRotate=(e:PE<SVGSVGElement>)=>{if(!rotBase)return;e.preventDefault();setHist(h=>[...h,clone(rotBase)].slice(-100));setRotBase(null)};
 const zoomWheel=(e:WE<HTMLDivElement>)=>{e.preventDefault();const v=viewport.current;if(!v)return;const rect=v.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top,old=zoom,next=Math.max(10,Math.min(300,old*(e.deltaY<0?1.12:.89)));if(Math.abs(next-old)<.01)return;const ratio=next/old;setZoom(next);requestAnimationFrame(()=>{v.scrollLeft=(v.scrollLeft+px)*ratio-px;v.scrollTop=(v.scrollTop+py)*ratio-py})};
 const beginViewportPointer=(e:PE<HTMLDivElement>)=>{if(e.button!==1)return;const v=viewport.current;if(!v)return;e.preventDefault();pan.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:v.scrollLeft,top:v.scrollTop};e.currentTarget.setPointerCapture(e.pointerId)};
 const moveViewportPointer=(e:PE<HTMLDivElement>)=>{const p=pan.current,v=viewport.current;if(!p||p.id!==e.pointerId||!v)return;v.scrollLeft=p.left-(e.clientX-p.x);v.scrollTop=p.top-(e.clientY-p.y)};
 const endViewportPointer=(e:PE<HTMLDivElement>)=>{if(pan.current?.id===e.pointerId)pan.current=null};
 const openMenu=(e:ME<HTMLDivElement>)=>{e.preventDefault();setMenu({x:e.clientX,y:e.clientY})};
 const chooseTool=(next:LabelClass)=>{setCls(next);setTool("draw");setSelected([]);setStart(null);setMenu(null)};
 const save=async()=>{try{validateRoundTrip(t,.01);assertAnnotationsValid(a,t);await labelingApi("/api/structural-labeling/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({candidateId:candidate.id,action:"save-revision",annotations:a,transform:t})});onMessage("Annotation revision saved.");onSaved()}catch(e){onMessage(e instanceof Error?e.message:"Save failed")}};

 return <section className={`structural-annotation-workspace${focused?" is-focused":""}`} style={{width:"100%",background:"#fff"}}>
  <div className="structural-annotation-toolbar" style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",padding:"10px 0",position:"sticky",top:0,zIndex:20,background:"#fff"}}>
   <button type="button" className="structural-focus-toggle" onClick={()=>setFocused(v=>!v)} aria-pressed={focused}>{focused?"Exit focus (Esc)":"Focus workspace"}</button>
   <strong>Label:</strong>
   {LABEL_CLASSES.map(x=><button key={x} disabled={!canEdit} aria-pressed={tool==="draw"&&cls===x} onClick={()=>{setCls(x);setTool("draw");setSelected([])}}>{x}</button>)}
   <label style={{display:"inline-flex",gap:6,alignItems:"center",padding:"4px 7px",border:"1px solid #94a3b8",borderRadius:6}}>
    <input type="checkbox" checked={rotate} disabled={!canEdit} onChange={e=>{const v=e.target.checked;setRotate(v);setStart(null);if(v)setTool("select")}}/>Rotate box
   </label>
   <button disabled={!canEdit} aria-pressed={tool==="select"} onClick={()=>{setTool(tool==="select"?"draw":"select");setStart(null)}}>{tool==="select"?"Exit select":"Select"}</button>
   <button disabled={!canEdit||!selected.length} onClick={del}>Delete selected ({selected.length})</button>
   <label>Box line <input type="range" min={1} max={8} value={line} onChange={e=>setLine(+e.target.value)}/>{line}px</label>
   <label>Label font <input type="range" min={8} max={24} value={font} onChange={e=>setFont(+e.target.value)}/>{font}px</label>
   <button onClick={()=>setZoom(z=>Math.max(10,z-10))}>−</button><input aria-label="Zoom percentage" type="range" min={10} max={300} step={10} value={zoom} onChange={e=>setZoom(+e.target.value)}/><strong>{zoom}%</strong><button onClick={()=>setZoom(z=>Math.min(300,z+10))}>+</button>
   <button disabled={!canEdit||!hist.length} onClick={undo}>Undo</button><button disabled={!canEdit||!future.length} onClick={redo}>Redo</button>{canEdit&&<button onClick={()=>void save()}>Save revision</button>}
  </div>
  <p>{rotate?"Rotation enabled: select a label box and drag its circular rotation handle.":tool==="select"?"Select mode: click a label box, then delete it if needed.":"Draw mode: choose a class and drag a box."} Line width and font size are display-only.</p>
  <div ref={n=>{host.current=n;viewport.current=n}} className="structural-annotation-viewport" onWheel={zoomWheel} onPointerDown={beginViewportPointer} onPointerMove={moveViewportPointer} onPointerUp={endViewportPointer} onPointerCancel={endViewportPointer} style={{width:"100%",height:"72vh",minHeight:520,overflow:"auto",border:"1px solid #94a3b8",background:"#e2e8f0"}}>
   <div onContextMenu={openMenu} onPointerDown={e=>{if(e.button===1)return;if(canEdit&&tool==="draw"){setStart(point(e));setMenu(null)}else if(tool==="select"&&e.target===e.currentTarget){setSelectStart(point(e));if(!(e.shiftKey||e.ctrlKey||e.metaKey))setSelected([])}}} onPointerUp={finish} onPointerCancel={()=>{setStart(null);setSelectStart(null)}} style={{position:"relative",width:dw,height:dh,margin:"0 auto",background:"#fff",touchAction:"none",cursor:tool==="draw"?"crosshair":"default"}}>
    <PrivateSourceCanvas candidateId={candidate.id} pageIndex={candidate.page_index} transform={t} displayWidth={dw} displayHeight={dh} onError={onMessage}/>
    <svg width={dw} height={dh} viewBox={`0 0 ${dw} ${dh}`} onPointerMove={moveRotate} onPointerUp={endRotate} onPointerCancel={endRotate} style={{position:"absolute",inset:0,overflow:"visible",pointerEvents:tool==="select"||rotate?"auto":"none"}}>
     {a.map(x=><RotatedAnnotationOverlay key={x.annotation_id} annotation={x} transform={t} scale={scale} lineWidth={line} fontSize={font} selected={selected.includes(x.annotation_id)} interactive={tool==="select"||rotate} rotationEnabled={rotate} onSelect={additive=>setSelected(ids=>additive?(ids.includes(x.annotation_id)?ids.filter(id=>id!==x.annotation_id):[...ids,x.annotation_id]):[x.annotation_id])} onBeginRotate={e=>beginRotate(e,x.annotation_id)}/>)}
    </svg>
   </div>
  </div>
  {menu&&<div className="structural-context-menu" role="menu" style={{position:"fixed",left:menu.x,top:menu.y,zIndex:1200}}>
   <button type="button" role="menuitem" onClick={()=>{setTool("select");setMenu(null)}}>Select</button>
   <button type="button" role="menuitem" onClick={()=>chooseTool("column")}>Add column</button>
   <button type="button" role="menuitem" onClick={()=>chooseTool("beam")}>Add beam</button>
   <button type="button" role="menuitem" onClick={()=>chooseTool("wall")}>Add wall</button>
   {selected.length>0&&<>
    <button type="button" role="menuitem" onClick={()=>{const ids=new Set(selected);commit(a.map(x=>ids.has(x.annotation_id)?{...x,class:"column"}:x));setMenu(null)}}>Change to column</button>
    <button type="button" role="menuitem" onClick={()=>{const ids=new Set(selected);commit(a.map(x=>ids.has(x.annotation_id)?{...x,class:"beam"}:x));setMenu(null)}}>Change to beam</button>
    <button type="button" role="menuitem" onClick={()=>{const ids=new Set(selected);commit(a.map(x=>ids.has(x.annotation_id)?{...x,class:"wall"}:x));setMenu(null)}}>Change to wall</button>
    <button type="button" role="menuitem" onClick={()=>{del();setMenu(null)}}>Delete selected ({selected.length})</button>
   </>}
  </div>}
  <h3>Annotations ({a.length})</h3>
  <div style={{display:"grid",gap:6}}>{a.map((x,i)=><div key={x.annotation_id} style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
   <strong>#{i+1}</strong><select disabled={!canEdit} value={x.class} onChange={e=>commit(a.map((v,j)=>j===i?{...v,class:e.target.value as LabelClass}:v))}>{LABEL_CLASSES.map(v=><option key={v}>{v}</option>)}</select>
   <span>{x.oriented_bbox?`rotation ${normalizeRotationDeg(x.oriented_bbox.rotation_deg).toFixed(1)}°`:"rotation 0°"}</span>
   {canEdit&&<button onClick={()=>commit(a.filter((_,j)=>j!==i))}>Delete label</button>}
  </div>)}</div>
 </section>
}
