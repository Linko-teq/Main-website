import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {forecast,scan,proof,questions,rubric,scores,change,validDraft} from "../lib/command-center/accounting/investor-kit.ts"
import {sources} from "../lib/command-center/accounting/funding-sources.ts"
test("pitch review never imputes missing ratings",()=>{
 assert.equal(rubric.length,11)
 assert.equal(new Set(questions.map(x=>x[0])).size,35)
 assert.equal(questions.filter(x=>x[1]).length,35)
 assert.equal(proof.length,13)
 assert.ok(scan("").every(x=>!x.quote&&!x.score))
 assert.ok(scan("رشد درآمد ما ۳۰ درصد است")[7].score)
 const draft=Object.fromEntries(rubric.map((_,i)=>["r"+i,"5"]))
 assert.equal(scores(draft,"r",11),55)
 delete draft.r0
 assert.equal(scores(draft,"r",11),null)
})
const base={cash:"100000",accounts:"10",price:"100",opex:"5000",adds:"2",margin:"80",churn:"0",raise:"500000"}
test("matches GPT-11 reference case without financing double counts",()=>{
 const f=forecast(base)
 assert.equal(f.months.length,60)
 assert.equal(f.years[0].revenue,27600)
 assert.equal(f.years[4].cash,140800)
 assert.equal(f.years[4].arr,156000)
 assert.equal(f.equity[2].pre,2000000)
 assert.equal(forecast({...base,cash:'0'}).deficit,1)
 assert.equal(forecast({...base,churn:'100'}).months[0].customers,2)
 assert.ok(forecast(base,-1).years[4].arr<forecast(base,1).years[4].arr)
 for(const patch of [{price:""},{accounts:"NaN"},{churn:"101"},{margin:"-1"}])assert.equal(forecast({...base,...patch}),null)
})
test("relative changes keep missing and zero separate",()=>{
 assert.equal(change("","12"),"—")
 assert.equal(change("2","0"),"+2 (—)")
 assert.equal(change("15","10"),"+5 (50.0%)")
})
test("backup rejects nested data, reserved keys and oversized values",()=>{
 assert.equal(validDraft({note:"ثبت آزمایشی"}),true)
 for(const x of [null,{},[],{constructor:"bad"},{note:{s:1}},{note:"x".repeat(50001)}])assert.equal(validDraft(x),false)
})
test("research links and program counts",()=>{
 assert.equal(sources.filter(x=>x.program).length,10)
 assert.equal(sources.filter(x=>!x.program).length,20)
 assert.equal(new Set(sources.map(x=>x.id)).size,30)
 assert.ok(sources.every(x=>new URL(x.url).protocol==="https:"))
})
test("owner scoped version storage and immutable grants",()=>{
 const sql=readFileSync("docs/sql/fundraising_studio_staged.sql","utf8")
 assert.match(sql,/primary key\(owner_id,revision\)/)
 assert.match(sql,/enable row level security/)
 assert.match(sql,/grant select,insert on public.fundraising_studio_versions to service_role/)
 const route=readFileSync("app/api/admin/access-manager/accounting/fundraising/studio/route.ts","utf8")
 assert.match(route,/await requireAccountingOwner/)
 assert.doesNotMatch(route,/body\.owner_id|\.delete\(|\.update\(/)
})

test("editable deck keeps XML escaping, count and separate speaker notes",async()=>{
 const {buildDeck}=await import("../app/admin/access-manager/fundraisingFiles.ts")
 const {unzipSync,strFromU8}=await import("fflate")
 for(const count of [6,12]){
 const bytes=await buildDeck(Array.from({length:count},(_,i)=>({title:"ارائه "+i,point:"A & <B>",proof:"CAD",notes:"Internal "+i})),true,count===6)
 const parts=unzipSync(bytes)
 assert.equal(Object.keys(parts).filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k)).length,count)
 const text=strFromU8(parts["ppt/slides/slide"+count+".xml"])
 assert.ok(text.includes("A &amp; &lt;B&gt;")&&!text.includes("Internal"))
 assert.ok(strFromU8(parts["ppt/notesSlides/notesSlide"+count+".xml"]).includes("Internal "+(count-1)))
 }
})
