import test from 'node:test';
import assert from 'node:assert/strict';
import {deadline,queueFor,verifiedRelease,validPath,nextSteps} from '../lib/module-flow.ts';
test('owner gates and final review',()=>{
 assert.ok(nextSteps.received.includes('approved'));
 assert.equal(nextSteps.received.includes('released'),false);
 assert.deepEqual(Object.keys(nextSteps).filter(k=>nextSteps[k].includes('released')),['ready']);
 assert.equal(nextSteps.rejected,undefined);
 assert.equal(nextSteps.released,undefined);
});
test('release links restricted',()=>{
 assert.ok(validPath('/knowledge/linkoteq-modules/steel-beam'));
 for(const p of ['https://evil.example','//evil','/knowledge/linkoteq-modules/../x','/knowledge/linkoteq-modules/?q=1'])assert.equal(validPath(p),false);
});
test('48 elapsed hours including weekends and DST',()=>{
 assert.equal(new Date(deadline('2026-03-06T15:00:00Z')).toISOString(),'2026-03-08T15:00:00.000Z');
});
test('release queue is distinct from development and closed requests',()=>{
 assert.deepEqual(['received','queued','in_progress','validation','ready','released','closed'].map(queueFor),
 ['Review','GPT10 P1','Development','Development','Release queue','History','History']);
});
test('release requires exact production canonical and no preview warning',()=>{
 const path='/knowledge/linkoteq-modules/example';
 const html='<link rel="canonical" href="https://www.linkoteq.com'+path+'"></head>';
 assert.ok(verifiedRelease(html,path));
 for(const bad of ['',html+'Development preview',html+'Not validated for design',html.replace('example','other'),'<meta content="noindex">'+html])assert.ok(!verifiedRelease(bad,path));
});
