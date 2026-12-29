import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {weekly,localDay,monday,parseLead,stages} from "../lib/command-center/accounting/fundraising.ts";
const now=new Date("2026-12-29T15:00:00Z");
const data={property:"561630872",current:{sessions:0,keyEvents:2},previous:{sessions:9}};
const row={period_start:"2026-12-16",period_end:"2026-12-22",generated_at:"2026-12-25T15:00:00Z",sources:{ga4:{status:"ready",data}}};
test("Toronto weeks across UTC midnight and year change",()=>{
 assert.equal(localDay(new Date("2027-01-04T04:59:59Z")),"2027-01-03");
 assert.equal(monday("2027-01-03"),"2026-12-28");
 assert.equal(monday("2027-01-04"),"2027-01-04");
});
test("GA4 zero, missing, stale and previous values remain distinct",()=>{
 const r=weekly(row,now);
 assert.equal(r.values[0].current,null);
 assert.equal(r.values[1].current,0);
 assert.equal(r.values[1].previous,9);
 assert.equal(r.stale,false);
 assert.equal(weekly(row,new Date("2027-01-01T12:00:00Z")).stale,true);
});
test("reject wrong property, bad periods, future timestamps and unready data",()=>{
 for(const patch of [{period_start:"2026-12-15"},{period_start:"invalid"},{generated_at:"2030-01-01"},{sources:{}},
 {sources:{ga4:{status:"unavailable",data}}},{sources:{ga4:{status:"ready",data:{...data,property:"123"}}}}])
 assert.equal(weekly({...row,...patch},now),null);
});
test("pipeline validation and field allowlist",()=>{
 const lead={firm:"VC",action:"Review",stage:"research",due:"2027-01-04"};
 for(const stage of stages)assert.deepEqual(parseLead({...lead,stage,owner_id:"bad"}),{...lead,stage});
 for(const patch of [{firm:" "},{stage:"send"},{due:"2027-02-29"},{action:"x".repeat(301)}])
 assert.equal(parseLead({...lead,...patch}),null);
});
test("accounting owner gate, server snapshot and isolation",()=>{
 const src=readFileSync("app/api/admin/access-manager/accounting/fundraising/route.ts","utf8");
 assert.ok(src.indexOf("await requireAccountingOwner(")>0 && src.indexOf("await requireAccountingOwner(")<src.indexOf("db.from("));
 assert.match(src,/eq\("updated_at",body.updated_at\)/);
 assert.doesNotMatch(src,/body\.(owner_id|report)|\.delete\(/);
 const sql=readFileSync("docs/sql/fundraising_owner_staged.sql","utf8");
 assert.match(sql,/primary key\(owner_id,week\)/);
 assert.equal(sql.match(/enable row level security/g).length,2);
});
test("Monday schedule has no auto grants",()=>{
 const job=JSON.parse(readFileSync("ops/antigravity/platform/role5/gpt11/sidecar.json","utf8"));
 assert.equal(job.args[0],"CRON_TZ=America/Toronto 0 10 * * 1");
 assert.equal(job.agent_permissions.access_grants,undefined);
});
