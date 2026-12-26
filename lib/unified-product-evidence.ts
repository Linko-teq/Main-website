import type {CatalogProduct,Lifecycle} from "./unified-product-catalog.ts";
import {ENGINEERING_TOOLS} from "./tool-access/catalog.ts";
import {PUBLIC_TOOLS} from "./tool-discovery.ts";
/**
 * CAT-001 owner-supplied product evidence, NOT access authorization.
 * Never add a functioning app link merely because a source repository exists.
 * Unresolved lifecycle is null; "Unverified" is never used as a lifecycle.
 */
const lifecycleByKey:Record<string,Lifecycle|null>={
 snow_load:"Released", "3d_model":"Beta", w_section:"Released",
 wind_load:"Beta",earthquake:"Beta",wood_design:"Beta",concrete_beam:null
};
const descriptions:Record<string,string>={
 snow_load:"Snow Load", "3d_model":"3D Structural Model",w_section:"W-Section",
 wind_load:"Wind Load",earthquake:"Earthquake / Seismic",
 wood_design:"Wood Design",concrete_beam:"Concrete Beam"
};
const sourceRevisions:Record<string,string|null>={
 "3d_model":"9b282e735e6745211339baa804395e69b452730d"
};
const publicToolUrl=(key:string)=>{
 const page=PUBLIC_TOOLS.find(p=>p.key===key);
 return page?"/tools/"+page.slug:
 key==="wind_load"?"/tools/wind-load":
 key==="earthquake"?"/tools/seismic":
 key==="wood_design"?"/tools/wood-design":
 key==="concrete_beam"?"/tools/concrete-beam":null;
};
export const verifiedEvidenceProducts:ReadonlyArray<CatalogProduct>=Object.freeze([
 ...ENGINEERING_TOOLS.map(t=>({
   id:"tool:"+t.key,slug:t.key,title:descriptions[t.key]||t.name,
   category:"Engineering Tool",lifecycle:lifecycleByKey[t.key]??null,
   url:publicToolUrl(t.key),canonicalUrl:t.url||null,entitlement:"unverified" as const,
   liveVerification:"unverified" as const,sourceRevision:sourceRevisions[t.key]||null
 })),
 {id:"tool:2d_analysis",slug:"2d-analysis",title:"2D Structural Analysis",category:"Engineering Tool",
   lifecycle:"Beta",url:"/tools/2d-analysis",canonicalUrl:"https://www.linkoteq.com/tools/2d-analysis",entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:"f132384b561fde1272eb47ad6e12e8222dd6d092"},
 {id:"product:pdf-to-model",slug:"pdf-to-model",title:"PDF-to-Model",category:"Reconstruction",
   lifecycle:"In Development",url:null,canonicalUrl:null,entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:"28549cbaff78e8656a53f3936d0f94414694a0ec"},
 {id:"product:drawing-reconstruction",slug:"drawing-reconstruction",title:"Drawing Reconstruction",
   category:"Reconstruction",lifecycle:"In Development",url:null,canonicalUrl:null,entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:"28549cbaff78e8656a53f3936d0f94414694a0ec"},
 {id:"product:structural-detection",slug:"structural-detection",title:"AI Structural Detection",
   category:"Detection",lifecycle:"In Development",url:null,canonicalUrl:null,entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:"ebcdcd619827f7f904b29dba9310121df1fe9418"},
 {id:"product:structural-labeling",slug:"structural-labeling",title:"Structural Labeling Studio",
   category:"Detection",lifecycle:null,url:null,canonicalUrl:null,entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:null},
 {id:"product:structural-drawing",slug:"structural-drawing",title:"Structural Drawing / BIM",
   category:"Drawing",lifecycle:null,url:null,canonicalUrl:null,entitlement:"unverified",
   liveVerification:"unverified",sourceRevision:"720704d99655c473883c9806645265edc9a27003"},
 ...["etabs","sap2000","staad-pro"].map(slug=>({
   id:"importer:"+slug,slug,title:slug==="etabs"?"ETABS Importer":slug==="sap2000"?"SAP2000 Importer":"STAAD.Pro Importer",
   category:"Importer",lifecycle:null,url:null,canonicalUrl:null,entitlement:"unverified" as const,
   liveVerification:"unverified" as const,sourceRevision:"6654d7c24d4207071d39ff70374a04f58ec60ede"
 }))
] satisfies CatalogProduct[]);
