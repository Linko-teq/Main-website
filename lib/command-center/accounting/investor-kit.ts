export type Draft = Record<string, string>;
export const questions = [
  [
    "Why hasn't someone else already built this?",
    "چرا تا حالا کسی این راهکار را نساخته؟",
  ],
  [
    "Is this a feature or a company?",
    "این یک قابلیت است یا یک کسب‌وکار مستقل؟",
  ],
  [
    "How big is this market, really?",
    "اندازه بازار از پایین به بالا چقدر است؟",
  ],
  [
    "What if [Big Tech Co] builds this?",
    "اگر یک غول فناوری این را بسازد چه می‌کنید؟",
  ],
  [
    "Why will this be a venture-scale outcome?",
    "چرا این فرصت برای سرمایه‌گذاری خطرپذیر مناسب است؟",
  ],
  ["What's your churn rate, and why?", "ریزش مشتریان چقدر است و چرا؟"],
  [
    "How do you know you have product-market fit?",
    "از کجا می‌دانید محصول با نیاز بازار تطابق دارد؟",
  ],
  [
    "What's your unit economics? When do you break even on a customer?",
    "اقتصاد هر مشتری و دوره بازگشت هزینه جذب چگونه است؟",
  ],
  ["Your growth seems to have flattened -- what happened?", "چرا رشد کند شده؟"],
  [
    "How much of your growth is organic vs. paid?",
    "چه سهمی از رشد طبیعی و چه سهمی پولی است؟",
  ],
  ["Why are you the team to build this?", "چرا تیم شما مناسب این کار است؟"],
  ["What's your unfair advantage?", "مزیت خاص شما چیست؟"],
  ["Have you done this before?", "قبلاً چنین کاری کرده‌اید؟"],
  [
    "How do you plan to hire the team you need?",
    "افراد مورد نیاز را چگونه جذب می‌کنید؟",
  ],
  [
    "Tell me about a time you were wrong and what you did.",
    "چه زمانی اشتباه کردید و چه چیزی را تغییر دادید؟",
  ],
  ["How do you make money?", "چطور درآمد کسب می‌کنید؟"],
  [
    "Your burn seems high relative to your revenue. How do you think about capital efficiency?",
    "با توجه به درآمد، مصرف نقدینگی را چگونه کنترل می‌کنید؟",
  ],
  [
    "What happens if you can't raise your next round?",
    "اگر دور بعدی جذب سرمایه انجام نشود چه می‌کنید؟",
  ],
  [
    "Walk me through your financial projections -- what are the key assumptions?",
    "فرض‌های اصلی پیش‌بینی مالی چیست؟",
  ],
  ["Why this valuation?", "چرا این ارزش‌گذاری؟"],
  [
    "Who's your biggest competitor, and why will you win?",
    "رقیب اصلی کیست و چرا برنده می‌شوید؟",
  ],
  ["What's your moat?", "چه چیزی مانع تقلید می‌شود؟"],
  [
    "What happens when pricing pressure increases?",
    "اگر فشار قیمت بیشتر شود چه می‌کنید؟",
  ],
  ["How defensible is this in 5 years?", "پنج سال دیگر چقدر قابل دفاع هستید؟"],
  [
    "What do your customers use today, and why would they switch?",
    "مشتری امروز از چه استفاده می‌کند و چرا عوض می‌کند؟",
  ],
  [
    "What would you do differently if you were starting over?",
    "اگر دوباره شروع می‌کردید چه چیزی را تغییر می‌دادید؟",
  ],
  ["What's the biggest risk to this business?", "بزرگ‌ترین ریسک چیست؟"],
  ["Why now? What changed?", "چرا الان؟ چه چیزی تغییر کرده؟"],
  [
    "What does this company look like in 10 years?",
    "ده سال دیگر شرکت چه شکلی دارد؟",
  ],
  [
    "Why are you raising this specific amount?",
    "چرا دقیقاً این مبلغ را جذب می‌کنید؟",
  ],
  [
    "Why will this be a $10B+ company?",
    "چگونه شرکت می‌تواند به ارزش ده میلیارد دلار برسد؟",
  ],
  ["Who else are you talking to?", "با چه سرمایه‌گذاران دیگری صحبت می‌کنید؟"],
  ["What's your timeline for closing?", "زمان‌بندی نهایی شدن دور چیست؟"],
  [
    "Why hasn't a bigger player done this already?",
    "چرا شرکت‌های بزرگ‌تر هنوز این را نساخته‌اند؟",
  ],
  [
    "What happens if you don't raise this round?",
    "اگر این دور به نتیجه نرسد چه می‌کنید؟",
  ],
];
export const proof = [
  "Traction",
  "Product-Market Fit",
  "Unit Economics",
  "Big Vision",
  "Compelling Narrative",
  "Team",
  "Defensibility",
  "Scarcity Potential",
  "VC Relationships",
  "Momentum",
  "Ladder of Proof",
  "World-Class Deck",
  "Social Proof",
];

export const rubric = [
  [
    "Narrative",
    "روایت",
    "problem|solution|purpose|مسئله|راهکار|هدف",
    "Connect the buyer’s problem to one outcome.",
    "مسئله خریدار را به یک نتیجه وصل کنید.",
  ],
  [
    "Earned insight",
    "بینش تجربی",
    "interview|learned|discovered|مصاحبه|آموختیم",
    "Quote a real customer observation.",
    "یک مشاهده واقعی از مشتری بیاورید.",
  ],
  [
    "Why now",
    "زمان‌بندی",
    "why now|regulation|shift|چرا اکنون|تغییر",
    "Date the change that unlocked this market.",
    "تاریخ تغییر بازار را ذکر کنید.",
  ],
  [
    "Value validation",
    "اثبات ارزش",
    "pilot|saved|retention|آزمایشی|صرفه|ماندگاری",
    "Compare a measured pilot with its baseline.",
    "نتیجه پایلوت را با وضعیت قبلی مقایسه کنید.",
  ],
  [
    "Buyer",
    "خریدار",
    "buyer|customer|engineer|خریدار|مشتری|مهندس",
    "Identify who pays and why.",
    "پرداخت‌کننده و انگیزه او را مشخص کنید.",
  ],
  [
    "Market",
    "بازار",
    "market|TAM|SAM|بازار",
    "Show buyers × annual price with sources.",
    "تعداد خریدار و قیمت سالانه را مستند کنید.",
  ],
  [
    "Clarity",
    "شفافیت",
    "we help|we build|we enable|ما به|ما برای",
    "State the business in a single sentence.",
    "کسب‌وکار را در یک جمله توضیح دهید.",
  ],
  [
    "Traction",
    "کشش بازار",
    "MRR|ARR|growth|paying|رشد|درآمد",
    "Show comparable paid cohorts over time.",
    "روند گروه‌های مشتریان پرداخت‌کننده را نشان دهید.",
  ],
  [
    "Retellability",
    "امکان بازگویی",
    "differen|unique|unlike|مزیت|تمایز",
    "Explain a distinctive advantage in 30 seconds.",
    "مزیت متمایز را در ۳۰ ثانیه بیان کنید.",
  ],
  [
    "Urgency",
    "فوریت",
    "deadline|window|milestone|مهلت|نقطه عطف",
    "Link a real deadline to a milestone.",
    "مهلت واقعی را به هدف مشخص وصل کنید.",
  ],
  [
    "Stage fit",
    "تناسب دور",
    "seed|series|raising|round|جذب|دور",
    "Tie the ask to a specific financing stage.",
    "درخواست سرمایه را به مرحله تأمین مالی وصل کنید.",
  ],
];
export function scan(text: string) {
  const sentences = text
    .split(/[\n.!?؟]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  return rubric.map((r, i) => {
    const hits = sentences.filter((s) => new RegExp(r[2], "iu").test(s));
    if (!hits.length) return { i, quote: "", score: 0 };
    const quote = hits.find((s) => /[0-9۰-۹]/.test(s)) || hits[0];
    return {
      i,
      quote: quote.slice(0, 240),
      score:
        1 +
        Number(quote.length >= 28) +
        Number(/[0-9۰-۹]/.test(quote)) +
        Number(/https?:|source|study|survey|منبع|پژوهش|داده/i.test(quote)) +
        Number(hits.length > 1),
    };
  });
}
export function scores(d: Draft, prefix: string, n: number) {
  const list = Array.from({ length: n }, (_, i) => Number(d[prefix + i]));
  return list.every((x) => Number.isInteger(x) && x >= 1 && x <= 5)
    ? list.reduce((s, x) => s + x, 0)
    : null;
}
export const financeKeys = [
  "cash",
  "accounts",
  "price",
  "adds",
  "churn",
  "margin",
  "opex",
  "raise",
] as const;
export function forecast(d: Draft, scenario = 0) {
  if (
    financeKeys.some(
      (k) =>
        !d[k]?.trim() || !Number.isFinite(+d[k]) || +d[k] < 0 || +d[k] > 1e12,
    ) ||
    +d.margin > 100 ||
    +d.churn > 100
  )
    return null;
  let cash = +d.cash,
    customers = +d.accounts,
    min = cash,
    deficit = 0;
  const months: {
    m: number;
    customers: number;
    revenue: number;
    cash: number;
  }[] = [];
  for (let m = 1; m <= 60; m++) {
    customers =
      customers * (1 - Number(d.churn) / 100) +
      Number(d.adds) * (1 + scenario * 0.25);
    const revenue = customers * Number(d.price);
    cash += (revenue * Number(d.margin)) / 100 - Number(d.opex);
    min = Math.min(min, cash);
    if (!deficit && cash < 0) deficit = m;
    months.push({ m, customers, revenue, cash });
  }
  const years = Array.from({ length: 5 }, (_, i) => {
    const a = months.slice(i * 12, i * 12 + 12),
      last = a[11];
    return {
      year: i + 1,
      revenue: a.reduce((s, r) => s + r.revenue, 0),
      arr: last.revenue * 12,
      cash: last.cash,
    };
  });
  return {
    years,
    months,
    deficit,
    gap: -Math.min(0, min),
    equity: [10, 15, 20].map((percent) => ({
      percent,
      post: (+d.raise * 100) / percent,
      pre: (+d.raise * (100 - percent)) / percent,
    })),
  };
}
export function validDraft(v: unknown): v is Draft {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const entries = Object.entries(v);
  return (
    entries.length > 0 &&
    entries.length <= 800 &&
    entries.every(
      ([k, x]) =>
        /^[a-z][a-zA-Z0-9_]{0,63}$/.test(k) &&
        !["constructor", "prototype"].includes(k) &&
        typeof x === "string" &&
        x.length <= 50000,
    ) &&
    JSON.stringify(v).length <= 180000
  );
}
export function change(a?: string, b?: string) {
  if (!a?.trim() || !b?.trim() || ![+a, +b].every(Number.isFinite)) return "—";
  const diff = +a - Number(b);
  return (
    (diff > 0 ? "+" : "") +
    Number(diff.toFixed(2)) +
    " (" +
    (+b === 0 ? "—" : ((100 * diff) / Math.abs(+b)).toFixed(1) + "%") +
    ")"
  );
}
