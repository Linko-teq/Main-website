import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../lib/catalog-chat.ts';
const rows=[{kind:'tool',title:'Snow Load',url:'/tools/snow-load',status:'released'},{kind:'workbook',title:'Snow',url:'/learning/workbooks/snow'}];
test('Persian search and follow-up',()=>{
 const a=answer('بار برف',rows);
 assert.match(a.links[0].title,/released/);
 assert.equal(answer('اکسل آن؟',rows,a.topic).links[0].kind,'workbook');
});
test('preview has no links',()=>{
 for(const q of ['دیوار برشی بتنی','Concrete column','Steel base plate']) {
  const a=answer(q,rows);
  assert.equal(a.links.length,0);
  assert.match(a.text,/Preview|پیش‌نمایش/);
 }
});
test('no synthetic links, computations or unsupported matches',()=>{
 assert.equal(answer('unknown',rows).links.length,0);
 assert.match(answer('Calculate snow',rows).text,/cannot/);
 assert.equal(answer('Which tools can I use today?',rows).links.length,1);
 assert.match(answer('Can I turn structural drawings into a 3D model?',rows).text,/in development/);
});
