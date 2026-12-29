import assert from 'node:assert/strict';
import {followUp} from '../lib/workbooks/tutorial-follow-up.ts';
const row={platform:'instagram',approved_at:'ok',status:'processing',provider_state:{phase:'waiting-media',provider:'direct',container_id:'123'}};
assert.equal(followUp(row),'resume');
for(const change of [{approved_at:null},{platform:'facebook'},{status:'draft'},{status:'unknown'},{status:'published'},{provider_state:{phase:'publishing'}},{external_post_id:'1'}])assert.equal(followUp({...row,...change}),null);
for(const platform of ['youtube','instagram','facebook','linkedin'])assert.equal(followUp({...row,platform,status:'submitted',external_post_id:'1'}),platform==='youtube'?'youtube':'receipt');
