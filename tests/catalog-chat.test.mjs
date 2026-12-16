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

const previews=['Steel Bolt Group — AISC 360-22','Steel Bolt Group — CSA S16:19','Bolted Wood Connection — NDS 2024','Concrete Column — CSA A23.3:19'].map(title=>({kind:'module',url:'',title}));
test('natural questions, plural, typo and Persian bolt searches',()=>{
 for(const q of ['how to design bolts?','How can I design bolts','bolt','steel bolts','steel blots','طراحی پیچ','بولت‌های فولادی','پیچ‌ها']){
  const result=answer(q,previews);
  assert.match(result.text,/AISC 360-22/,q);
  assert.match(result.text,/CSA S16:19/,q);
  assert.doesNotMatch(result.text,/Wood/);
  assert.deepEqual(result.links,[]);
 }
});
test('preserve materials, codes and follow-up context',()=>{
 assert.match(answer('bolted timber connections',previews).text,/NDS 2024/);
 assert.doesNotMatch(answer('CSA steel bolts',previews).text,/AISC/);
 assert.match(answer('concrete colums',previews).text,/Concrete Column/);
 assert.match(answer('steel columns',previews).text,/No exact match/);
 assert.match(answer('steel bolts',previews).topic,/bolt/);
});

import {modules,previewOrigin,route} from '../lib/public-review-catalog.ts';
test('both bolt editions link to registered reviews only',()=>{
 const items=modules.map(m=>({kind:'module',title:m.title,url:previewOrigin+route+'/'+m.slug}));
 for(const q of ['how can i design bolts?', 'طراحی پیچ']){
  const result=answer(q,items);
  assert.equal(result.links.length,2);
  assert.ok(result.links.every(l=>l.url.startsWith(previewOrigin+route+'/steel-bolt-group')));
 }
 assert.equal(answer('steel bolts',items.map(i=>({...i,url:'https://private.example/'}))).links.length,0);
});

import {registeredPreviews} from '../lib/module-discovery.ts';
test('registered bolt links survive missing upstream catalog',()=>{
 const rows=registeredPreviews([],modules,previewOrigin+route);
 for(const question of ['how to design bolts?', 'how can i design bolts?', 'طراحی پیچ']){
  const result=answer(question,rows);
  assert.equal(result.links.length,2);
  assert.match(result.text,/preview|پیش‌نمایش/i);
 }
});
