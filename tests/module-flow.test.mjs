import test from 'node:test';
import assert from 'node:assert/strict';
import {deadline,validPath,nextSteps} from '../lib/module-flow.ts';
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
test('Toronto weekends and DST',()=>{
 assert.equal(new Date(deadline('2026-03-06T15:00:00Z')).toISOString(),'2026-03-10T14:00:00.000Z');
});