#!/usr/bin/env node
/** Private, non-publishing catalog inventory check. The existing maintenance
 * executor may call this with its existing scoped token. Never prints paths,
 * raw asset records, credentials, or private workbook content.
 */
import {pathToFileURL} from "node:url";
import {workbooks} from "../lib/workbooks/catalog.ts";
const workbookExt=/\.(xlsx|xlsm|xls|xlsb)$/i;
const addinExt=/\.(xla|xlam)$/i;
export function reconcileWorkbookInventory(catalog, tree, assetMap){
  if(!Array.isArray(tree))throw Error("invalid_excel_tree");
  const blobs=tree.filter(x=>x.type==="blob"&&typeof x.path==="string");
  const sourcePaths=new Set(blobs.filter(x=>workbookExt.test(x.path)).map(x=>x.path));
  const ids=new Set(catalog.map(x=>x.id));
  if(ids.size!==catalog.length)throw Error("duplicate_workbook_id");
  const base={referenceIds:ids.size,sourceBlobs:blobs.length,sourceWorkbookFiles:sourcePaths.size,sourceAddIns:blobs.filter(x=>addinExt.test(x.path)).length};
  if(!assetMap||typeof assetMap!=="object"||Array.isArray(assetMap))return {...base,mapping:"unavailable",pinnedBlobVerification:"not_performed",mappedReferenceIds:null,unmappedReferenceIds:null,orphanSourceFiles:null,missingSourceFiles:null,unknownManifestIds:null};
  const mapped=new Set(),paths=new Set();let missing=0,unknown=0;
  for(const [id,entry] of Object.entries(assetMap)){
    if(!ids.has(id)){unknown++;continue;}
    const item=entry?.workbook;
    if(typeof item?.path!=="string"||!item.path.startsWith("Excell Spreadsheets/")||!workbookExt.test(item.path)||!/^[a-f0-9]{40}$/.test(item.ref)||item.path.split("/").some(x=>!x||x==="."||x===".."))continue;
    mapped.add(id);
    if(sourcePaths.has(item.path))paths.add(item.path);else missing++;
  }
  return {...base,mapping:"head_path_coverage",pinnedBlobVerification:"not_performed",mappedReferenceIds:mapped.size,unmappedReferenceIds:ids.size-mapped.size,orphanSourceFiles:sourcePaths.size-paths.size,missingSourceFiles:missing,unknownManifestIds:unknown};
}
export async function readExcelTree(token,fetcher=fetch){
  if(!token)throw Error("missing_excel_read_credentials");
  const root="https://api.github.com/repos/Linko-teq/Linkoteq_Excels";
  const get=async path=>{
    const res=await fetcher(root+path,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error("excel_source_http_"+res.status);
    return res.json();
  };
  const sha=(await get("/git/ref/heads/main"))?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(sha??""))throw Error("invalid_excel_revision");
  const treeSha=(await get("/git/commits/"+sha))?.tree?.sha;
  if(!/^[a-f0-9]{40}$/.test(treeSha??""))throw Error("invalid_excel_tree_revision");
  const tree=await get("/git/trees/"+treeSha+"?recursive=1");
  if(tree.truncated!==false||!Array.isArray(tree.tree))throw Error("incomplete_excel_inventory");
  return {sha,tree:tree.tree};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sha,tree}=await readExcelTree(process.env.WORKBOOK_GITHUB_TOKEN);
  let manifest=null;try{manifest=JSON.parse(process.env.WORKBOOK_ASSETS??"null")}catch{}
  console.log(JSON.stringify({sourceRevision:sha,...reconcileWorkbookInventory(workbooks,tree,manifest)},null,2));
}
