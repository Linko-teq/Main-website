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

test('catalog answers preserve owner-approved Beta vs preview and explicitly distinguish regional variants',()=>{
 const items=[
  {kind:'module',title:'Reinforced Concrete Beam Ledge — Mechanics Preview',url:'',status:'Beta',engineeringReadiness:'BETA'},
  {kind:'module',title:'Reinforced Concrete Beam Ledge — CSA',url:'',status:'Beta',engineeringReadiness:'BETA'},
  {kind:'module',title:'Concrete Shear Wall — ACI 318-19',url:'',status:'Development Preview',engineeringReadiness:'VALIDATED'},
  {kind:'module',title:'Concrete Shear Wall — CSA A23.3:19',url:'',status:'Beta',engineeringReadiness:'BETA'},
  {kind:'module',title:'Wind Acceleration by Simiu & Miyata',url:'',status:'Development Preview',engineeringReadiness:'BETA'},
  {kind:'module',title:'Canadian Column Base Plate Design Code',url:'',status:'Development Preview'},
 ];
 const ledge=answer('Do you have Beam Ledge CSA and US modules?',items);
 assert.match(ledge.text,/Mechanics Preview · Beta/);
 assert.match(ledge.text,/CSA · Beta/);
 assert.match(ledge.text,/No explicitly US-labelled match/);
 assert.deepEqual(ledge.links,[]);
 const ca=answer('ماژول دیوار برشی بتن کانادا دارید؟',items);
 assert.match(ca.text,/CSA A23.3:19 · Beta/);
 assert.doesNotMatch(ca.text,/ACI/);
 const englishCa=answer("Canadian concrete shear wall",items);
 assert.match(englishCa.text,/CSA A23.3:19 · Beta/);
 assert.doesNotMatch(englishCa.text,/ACI/);
 assert.match(answer("Concrete shear wall Canadian code",items).text,/CSA A23.3:19 · Beta/);
 const comparison=answer("Do you support both the Canadian and US concrete shear wall?",items);
 assert.match(comparison.text,/ACI 318-19 · Development Preview/);
 assert.match(comparison.text,/CSA A23.3:19 · Beta/);
 const absentUS=answer("Concrete shear wall ACI 318-25",items);
 assert.match(absentUS.text,/No catalog module matches the requested code edition/);
 assert.doesNotMatch(absentUS.text,/ACI 318-19/);
 const absentCA=answer("Concrete shear wall CSA A23.3:24",items);
 assert.match(absentCA.text,/No catalog module matches the requested code edition/);
 assert.doesNotMatch(absentCA.text,/CSA A23.3:19/);
 assert.match(answer("Concrete shear wall ACI 318-19",items).text,/ACI 318-19 · Development Preview/);
 assert.match(answer("Concrete shear wall CSA A23.3:19",items).text,/CSA A23.3:19 · Beta/);
 const mixed=answer('Concrete shear wall ACI and CSA',items);
 assert.match(mixed.text,/ACI 318-19 · Development Preview/);
 assert.match(mixed.text,/CSA A23.3:19 · Beta/);
 const crowded=answer("Concrete shear wall CSA and US",[
  ...Array.from({length:7},(_,n)=>({kind:"module",title:"Concrete Shear Wall CSA variant "+n,status:"Development Preview",url:""})),
  ...items
 ]);
 assert.match(crowded.text,/ACI 318-19 · Development Preview/);
 assert.doesNotMatch(crowded.text,/No explicitly US-labelled/);
 assert.match(answer('Wind Acceleration Simiu Miyata',items).text,/Development Preview/);
 assert.match(answer('Can you run or certify a concrete column design?',items).text,/cannot run or certify/);
});
