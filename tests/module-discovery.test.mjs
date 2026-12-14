import test from 'node:test';
import assert from 'node:assert/strict';
import {previews} from '../lib/module-discovery.ts';
import {answer} from '../lib/catalog-chat.ts';
test('new preview, no private URL or source data',()=>{
 const rows=previews('slug: "example",\ntitle: "Concrete Shear Wall — CSA A23.3:19",\nsummary: "https://private.example",\nreadiness: "Page proposal",');
 assert.equal(rows.length,1);
 assert.equal(rows[0].terms,'');
 for(const q of ['Is there a CSA concrete shear wall module?', 'دیوار برشی بتنی']){
   const a=answer(q,rows);
   assert.match(a.text,/A23.3:19/);
   assert.equal(a.links.length,0);
 }
});