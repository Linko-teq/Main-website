export type Item = {kind:string;title:string;url:string;terms?:string;status?:string};
const normalize=(s:string)=>s.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک")
  .replace(/[۰-۹]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
  .replace(/بتن[ی]?/g," concrete ").replace(/دیوار/g," wall ").replace(/برشی/g," shear ")
  .replace(/ستون/g," column ").replace(/تیر/g," beam ").replace(/برف/g," snow ")
  .replace(/باد/g," wind ").replace(/چوبی?/g," wood ").replace(/زلزله/g," seismic ")
  .replace(/صفحه پایه|بیس پلیت/g," base plate ").replace(/سه بعدی|مدل سه|۳بعدی|3بعدی/g," 3d ")
  .replace(/فولاد[ی]?/g," steel ").replace(/[^a-z0-9]+/g," ").trim();

export function answer(input:string, items:Item[], context="") {
  const fa=/[\u0600-\u06ff]/.test(input);
  const say=(en:string,ir:string)=>fa?ir:en;
  const q=normalize(input);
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
  if(!kind && /calculate|solve|design my|محاسبه کن|طراحی کن/i.test(input))
    return reply(say("I can locate tools but cannot run engineering checks.","می‌توانم ابزار پیدا کنم، اما محاسبه مهندسی اجرا نمی‌کنم."),[link("Tools","/tools")]);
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
    const terms=[...new Set([...keys,...q.split(" ").filter(w=>w.length>2&&vocab.has(w)&&!["the","and","design","preview","checks"].includes(w))])];
    const hits=modules.filter(i=>{
      const tokens=normalize(i.title).split(" ");
      return terms.length>0 && terms.every(k=>tokens.includes(k)||tokens.includes(k+"s"));
    });
    if(hits.length){
      const scope=hits.length===1&&hits[0].terms?" "+hits[0].terms:"";
      return reply(say("Development Preview only. Proposed scope, not validated for design: ","پیش‌نمایش توسعه، بدون تأیید برای طراحی: ")+hits.slice(0,5).map(i=>i.title).join(" · ")+scope+
        (links.length?say(" Separate public resources below."," منابع عمومی جداگانه در پایین آمده‌اند."):""),links);
    }
    if(!modules.length&&!links.length&&/wall|column|plate/.test(topic))
      return reply(say("Development Preview catalog unavailable. Availability unconfirmed.","فهرست پیش‌نمایش در دسترس نیست. وضعیت تأیید نشد."));
  }
  if(matches.length)return reply(kind?say("Related resources. Check the edition before use.","منابع مرتبط. ویرایش استاندارد را بررسی کنید."):say("Tool status is shown below. Access may require approval.","وضعیت ابزارها در ادامه آمده است. دسترسی ممکن است نیازمند تأیید باشد."),links);
  return reply(say("I couldn’t verify a specific match. Try a product name.","تطابق مشخصی پیدا نکردم. نام ابزار را وارد کنید."),links);
}
