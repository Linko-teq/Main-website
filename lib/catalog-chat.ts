export type Item = {kind:string;title:string;url:string;terms?:string;status?:string;engineeringReadiness?:"VALIDATED"|"BETA"|"INCOMPLETE";calculationsDisabled?:boolean};
const aliases: Record<string,string> = {
  bolted:"bolt",bolting:"bolt",timber:"wood",lumber:"wood",welded:"weld",welding:"weld",
  footing:"footing",rebars:"rebar",reinforcement:"rebar",
  baseplate:"base plate",rc:"concrete",
};
const engineering = "bolt weld beam column wall slab plate anchor steel wood shear concrete connection section footing seismic snow wind truss joist drift punching masonry retaining deck stair roof base group load ledge screw nail washer rod rebar".split(" ");
function near(a:string,b:string) {
  if(Math.abs(a.length-b.length)>1 || a.length<4) return false;
  let i=0;
  while(i<Math.min(a.length,b.length)&&a[i]===b[i]) i++;
  if(a.length!==b.length) return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}
function canonical(w:string) {
  if(!/^[a-z]{4,}$/.test(w)) return w;
  const singular=w.replace(/(truss|box|switch)es$/,"$1").replace(/(?<!s|i)s$/,"");
  return Object.hasOwn(aliases,w)?aliases[w]:Object.hasOwn(aliases,singular)?aliases[singular]:singular;
}
function correct(w:string) {
  if(!/^[a-z]{4,14}$/.test(w)||engineering.includes(w)||["what","with","have","will","well","show","both","find","tool","code","need","want","from","about","help","work","used","best","that","your","this","design","check","calculate","cost","made","load","built","build","more","free","size","high","good","only","wall","when","like","some","does","where","also","which","would","look","send","support","tell","list","give"].includes(w)) return w;
  const choices=engineering.filter(t=>near(w,t) && (t.length>=5 || w.split("").sort().join("")===t.split("").sort().join("") || w.length>t.length));
  return choices.length===1?choices[0]:w;
}
const normalize=(s:string)=>s.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک")
  .replace(/[۰-۹]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
  .replace(/پیچ|بولت|بلت/g," bolt ").replace(/جوش/g," weld ").replace(/اتصال|اتصالات/g," connection ")
  .replace(/پانچ/g," punching ").replace(/دال/g," slab ").replace(/فونداسیون|شالوده|(?:^|\s)پی(?=\s|$)/g," footing ")
  .replace(/آرماتور|میلگرد/g," rebar ").replace(/نگهبان|حائل/g," retaining ").replace(/گروه/g," group ")
  .replace(/بتن[ی]?/g," concrete ").replace(/دیوار/g," wall ").replace(/برشی/g," shear ")
  .replace(/ستون/g," column ").replace(/تیر/g," beam ").replace(/برف/g," snow ")
  .replace(/باد/g," wind ").replace(/چوبی?/g," wood ").replace(/زلزله/g," seismic ")
  .replace(/صفحه پایه|بیس پلیت/g," base plate ").replace(/سه بعدی|مدل سه|۳بعدی|3بعدی/g," 3d ")
  .replace(/فولاد[ی]?/g," steel ").replace(/[^a-z0-9]+/g," ").trim().split(" ").map(canonical).join(" ");

export function answer(input:string, items:Item[], context="") {
  const fa=/[\u0600-\u06ff]/.test(input);
  const say=(en:string,ir:string)=>fa?ir:en;
  const q=normalize(input).split(" ").map(correct).join(" ");
  // Regional requests must not conflate named standards or infer an unnamed
  // regional edition from a related mechanics-only module.
  const caRequested=/\b(csa|canada|canadian|nbcc)\b|کانادا/i.test(input);
  const usRequested=/\bUS\b/.test(input)||/\b(usa|u\.s\.?|united states|american|aisc|aci|asce|nds|sdpws)\b|آمریکا|امریکا/i.test(input);
  const geographyTerms=new Set(["canada","canadian","usa","us","united","states","american"]);
  const codeTerms=new Set(["csa","nbcc","aisc","aci","asce","nds","sdpws"]);
  const caTitle=(i:Item)=>/\b(csa|canadian|canada|nbcc)\b/i.test(i.title);
  const usTitle=(i:Item)=>/\b(aisc|aci|asce|nds|sdpws|american|usa)\b/i.test(i.title);
  const regionalComparison=caRequested&&usRequested;
  // An explicit standard/edition request must match the contiguous code tokens
  // in the catalog title. An unknown edition is not silently replaced by one
  // from the catalog vocabulary.
  const qTokens=q.split(" ");
  const editionRequests:{code:string;edition:string[]}[]=[];
  for(let i=0;i<qTokens.length;i++){
    if(!codeTerms.has(qTokens[i])) continue;
    const edition:string[]=[];
    for(let j=i+1;j<qTokens.length&&edition.length<4&&/^[a-z]?\d+[a-z]?$/.test(qTokens[j]);j++) edition.push(qTokens[j]);
    if(edition.length)editionRequests.push({code:qTokens[i],edition});
  }
  const editionTokens=new Set(editionRequests.flatMap(r=>r.edition));
  const editionMatch=(i:Item)=>{
    if(!editionRequests.length)return true;
    const tokens=normalize(i.title).split(" ");
    const relevant=editionRequests.filter(r=>tokens.includes(r.code));
    if(relevant.length)return relevant.some(r=>tokens.some((token,index)=>token===r.code&&r.edition.every((part,n)=>tokens[index+n+1]===part)));
    if(!regionalComparison)return false;
    const caCode=(code:string)=>code==="csa"||code==="nbcc";
    return (caTitle(i)&&!editionRequests.some(r=>caCode(r.code)))||
      (usTitle(i)&&!editionRequests.some(r=>!caCode(r.code)));
  };
  const kind=/excel|workbook|spreadsheet|اکسل/i.test(input)?"workbook":/tutorial|video|آموزش/i.test(input)?"tutorial":/article|blog|مقاله|وبلاگ/i.test(input)?"article":"";
  const words=q.split(" ").filter(w=>/^(snow|wind|seismic|earthquake|wood|beam|3d|section|concrete|column|wall|shear|base|plate|footing|slab|steel|weld|bolt|truss|foundation|roof|drift|anchor|retaining|masonry|punching|timber|joist|stair|bridge|connection|deck|rebar|reinforcement|sap2000|etabs)$/.test(w));
  const follow=kind||/access|link|standard|دسترسی|لینک|استاندارد/i.test(input);
  const topic=words.length?words.join(" "):follow?context:"";
  const reply=(text:string,links:Item[]=[])=>({text,links,topic});
  const link=(title:string,url:string)=>({kind:"link",title,url});
  if(!kind && !topic && /nds 2024|aci 318 19|a23 3 19|nbcc 2020|s16 19/.test(q)){
    const name=q.includes("nds")?"Wood Design":q.includes("nbcc")?"Snow Load":q.includes("s16")?"W-Section":"Concrete Beam";
    const tool=items.find(i=>i.kind==="tool" && i.title===name);
    return reply(say("Related tool only. Check the applicable edition and limitations before use.","ابزار مرتبط است. ویرایش استاندارد و محدودیت‌ها را پیش از استفاده بررسی کنید."),tool?[{...tool,title:name+" · "+tool.status}]:[]);
  }
  if(!kind && /beta tester|request access|ثبت نام|درخواست دسترسی|بتا تست/i.test(input))
    return reply(say("Sign in and request access. Approval is required.","وارد حساب شوید و درخواست دسترسی بدهید. تأیید لازم است."),[link("Request access","/customer-login")]);
  if(!kind && /drawing|pdf|نقشه/i.test(input) && /3d|model|مدل/i.test(input))
    return reply(say("Drawing conversion is in development. The beta 3D workspace is separate.","تبدیل نقشه در حال توسعه است. محیط مدل‌سازی سه‌بعدی بتا و جداگانه است."),[link("3D Model","/tools/3d-model"),link("Roadmap","/knowledge/ai-structural-engineering")]);
  if(!kind && /calculate|solve|design my|certif(?:y|ication|ied)|\brun\b.*\b(design|calculation|checks?)\b|محاسبه کن|طراحی کن|تأیید مهندسی|گواهی/i.test(input))
    return reply(say("I can locate tools but cannot run or certify engineering checks.","می‌توانم ابزار پیدا کنم، اما محاسبه مهندسی اجرا یا تأیید نمی‌کنم."),[link("Tools","/tools")]);
  const all=!kind&&!topic&&/which tools|available tools|public tools|what tools|ابزارها|چه ابزار/i.test(input);
  const keys=topic?topic.split(" "):[];
  const matches=items.filter(i=>i.kind===(kind||"tool")).filter(i=>{
    const tokens=normalize(i.title+" "+(i.terms||"")).split(" ");
    return all || (keys.length>0 && keys.every(k=>tokens.includes(k)));
  });
  const links=matches.slice(0,all?8:4).map(i=>({...i,title:i.title+(i.status?" · "+i.status:"")}));
  if(kind) links.push(link(say("Browse all","مشاهده فهرست"),kind==="article"?"/blog":"/learning/"+kind+"s"));
  if(!kind&&!all){
    const modules=items.filter(i=>i.kind==="module");
    const vocab=new Set(modules.flatMap(i=>normalize(i.title).split(" ")));
    const terms=[...new Set([...keys,...q.split(" ").filter(w=>w.length>2&&vocab.has(w)&&!["the","and","design","preview","checks","can","how","you","have","what","which","does","will","about","want","need","please","support","both","module","tool","code"].includes(w))])]
      .filter(w=>!editionTokens.has(w)&&!((caRequested||usRequested)&&geographyTerms.has(w))&&!(regionalComparison&&codeTerms.has(w)));
    let hits=modules.filter(i=>{
      const tokens=normalize(i.title).split(" ");
      return terms.length>0 && terms.every(k=>tokens.includes(k)) &&
        (regionalComparison||(!caRequested||caTitle(i))&&(!usRequested||usTitle(i)))&&editionMatch(i);
    }).sort((a,b)=>Number(/bolted/i.test(a.title))-Number(/bolted/i.test(b.title)));
    if(keys.includes("bolt") && !keys.includes("wood") && hits.some(i=>/Steel Bolt Group/i.test(i.title))) hits=hits.filter(i=>!/^Bolted Wood/i.test(i.title));
    const isAllowedModuleUrl=(url:string)=>{
      const legacyPrefix="https://main-website-git-feature-linkoteq-modules-prototypes-structara.vercel.app/knowledge/linkoteq-modules/";
      if(url.startsWith(legacyPrefix)) return /^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(url.slice(legacyPrefix.length));
      if(url.startsWith("/knowledge/linkoteq-modules/")) return /^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(url.slice("/knowledge/linkoteq-modules/".length));
      return false;
    };
    const isDisabledModule=(row:Item)=>Boolean(row.calculationsDisabled || row.engineeringReadiness==="INCOMPLETE");
    const reviews=(rows:Item[])=>rows.flatMap(row=>
      !isDisabledModule(row) && isAllowedModuleUrl(row.url)
        ? [link(say("Open preview · ","مشاهده پیش‌نمایش · ")+row.title,row.url)] : []);
    const beta=(row:Item)=>row.status==="Beta"&&row.engineeringReadiness!=="INCOMPLETE";
    const named=(row:Item)=>row.title+" · "+(beta(row)?"Beta":"Development Preview");
    const regionNote=(rows:Item[])=>regionalComparison
      ? (rows.some(caTitle)?"":say(" No explicitly Canadian-labelled match."," گزینه‌ای با عنوان صریح کانادایی پیدا نشد."))+
        (rows.some(usTitle)?"":say(" No explicitly US-labelled match; a mechanics preview is not evidence of a US edition."," گزینه‌ای با عنوان صریح آمریکایی پیدا نشد؛ پیش‌نمایش مکانیکی مدرک نسخه آمریکا نیست."))
      : "";
    if(hits.length){
      const regionalFirst=regionalComparison
        ? [hits.find(caTitle),hits.find(usTitle)].filter((item):item is Item=>Boolean(item))
        : [];
      const shown=[...new Set([...regionalFirst,...hits])].slice(0,5);
      const scope=hits.length===1&&hits[0].terms?" "+hits[0].terms:"";
      const disabledNote=shown.some(isDisabledModule)
        ? say(" Incomplete modules have calculations disabled until defects are resolved."," محاسبات ماژول‌های ناقص تا رفع اشکالات غیرفعال است.")
        : "";
      const intro=shown.some(beta)
        ? say("Catalog matches; Beta and Development Preview are not design approval: ","نتایج کاتالوگ؛ بتا و پیش‌نمایش به معنی تأیید طراحی نیست: ")
        : say("Development Preview only. Proposed scope, not validated for design: ","پیش‌نمایش توسعه، بدون تأیید برای طراحی: ");
      return reply(intro+shown.map(named).join(" · ")+scope+disabledNote+regionNote(shown)+
        (links.length?say(" Separate public resources below."," منابع عمومی جداگانه در پایین آمده‌اند."):""),[...reviews(shown),...links]);
    }
    if(editionRequests.length && !hits.length) return reply(say(
      "No catalog module matches the requested code edition. Other tools are separate resources; check their scope.",
      "ماژولی مطابق ویرایش درخواستی استاندارد پیدا نشد. ابزارهای دیگر منابع جداگانه‌اند؛ دامنه آن‌ها را بررسی کنید."),links);
    if(!links.length && keys.length>1 && !caRequested && !usRequested && !/\b(aisc|csa|aci|nds|asce|nbcc|\d+)\b/.test(q)){
      const related=modules.map(m=>({...m,n:keys.filter(k=>normalize(m.title).split(" ").includes(k)).length}))
        .filter(m=>m.n>=Math.max(1,keys.length-1)).sort((a,b)=>b.n-a.n);
      if(related.length) return reply(say("No exact match. Related catalog entries, not design approval: ","تطابق دقیق پیدا نشد. موارد مرتبط کاتالوگ، بدون تأیید طراحی: ")+related.slice(0,3).map(named).join(" · "),reviews(related.slice(0,3)));
    }
    if(!modules.length&&!links.length&&/wall|column|plate/.test(topic))
      return reply(say("Development Preview catalog unavailable. Availability unconfirmed.","فهرست پیش‌نمایش در دسترس نیست. وضعیت تأیید نشد."));
  }
  if(matches.length)return reply(kind?say("Related resources. Check the edition before use.","منابع مرتبط. ویرایش استاندارد را بررسی کنید."):say("Tool status is shown below. Access may require approval.","وضعیت ابزارها در ادامه آمده است. دسترسی ممکن است نیازمند تأیید باشد."),links);
  return reply(say("I couldn’t verify a specific match. Try a product name.","تطابق مشخصی پیدا نکردم. نام ابزار را وارد کنید."),links);
}
