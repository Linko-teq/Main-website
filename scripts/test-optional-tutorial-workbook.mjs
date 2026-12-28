import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import assert from 'node:assert/strict';
const code=readFileSync('app/api/admin/access-manager/tutorials/route.ts','utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
let saved;
const db={from:()=>({insert:row=>{saved=row;return {select:()=>({single:()=>({data:{id:'test'}})})}}})};
const post=Function('seoContext','getWorkbook','privateHeaders','seoError',stripTypeScriptTypes(code)+'\nreturn POST')(()=>({db}),id=>id==='known',{},e=>{throw e});
for(const [workbook_id,action,status,expected] of [[undefined,undefined,201,null],[null,undefined,201,null],['  ',undefined,201,null],[' known ',undefined,201,'known'],['unknown',undefined,400],[false,undefined,400],[null,'weekly-draft',400],['known','weekly-draft',201,'known']]){
 saved=undefined;
 const response=await post({json:async()=>({workbook_id,action,week_start:'2026-12-28',title:'Guide',package_text:'Copy'})});
 assert.equal(response.status,status);
 assert.equal(saved?.workbook_id,expected);
}
