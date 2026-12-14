import test from 'node:test'
import assert from 'node:assert/strict'
import {incidentGroups} from '../lib/seo/incidents.ts'
const run=(id,error='HTTP 503 secret',strategy='mobile')=>({run_id:id,generated_at:'2026-12-01',payload:{pages:[{url:'https://example.org/path?secret='+id,strategy,error}]}})
test('500 failures grouped, duplicate snapshots ignored and private data omitted',()=>{
 const groups=incidentGroups([...Array.from({length:500},(_,i)=>run(i)),run(1)])
 assert.equal(groups.length,1)
 assert.equal(groups[0].count,500)
 assert.equal(groups[0].review,true)
 assert.doesNotMatch(JSON.stringify(groups),/secret|path/)
})
test('known failures separated and successes ignored',()=>{
 const rows=incidentGroups(['429','404','timeout','ENOTFOUND','unexpected',''].map((e,i)=>run(i,e)))
 assert.equal(rows.length,5)
 assert.deepEqual(rows.filter(r=>r.review).map(r=>r.kind),['unknown'])
 assert.equal(incidentGroups([run(1),run(2,'503','desktop')]).length,2)
})