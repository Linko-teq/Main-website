import { forecast, type Draft } from "./investor-kit.ts";
import type { Billing } from "./invoice-evidence.ts";
import type { Dashboard } from "./fundraising.ts";
export type Facts = {
  inventory?: ReturnType<typeof inventory>;
  billing?: Billing | null;
};
export function inventory(c: any) {
  if (
    c?.synchronization !== "live" ||
    !Array.isArray(c.products) ||
    !c.reconciliation?.upstreamComplete
  )
    return;
  const m = c.products.filter((x: any) => x?.id?.startsWith("module:"));
  const w = c.products.filter((x: any) => x?.id?.startsWith("workbook:"));
  if (
    !w.length ||
    !m.length ||
    w.length !== c.reconciliation.workbooks ||
    m.length !== c.reconciliation.classifiedWebsite ||
    new Set([...m, ...w].map((x) => x.id)).size !== m.length + w.length
  )
    return;
  return {
    workbooks: w.length,
    modules: m.length,
    beta: m.filter((x: any) => x.lifecycle === "Beta").length,
    preview: m.filter((x: any) => x.lifecycle === "Development Preview").length,
  };
}
export type Frame = {
  title: string;
  point: string;
  proof: string;
  notes: string;
};
export const placeholder =
  /draft\s*·\s*verify|measure time spent|demonstrate one verified|supply a dated|addressable firms ×|compare manual work|show inputs, output|add founder experience|define the round|پیش‌نویس · نیازمند بررسی|هدف دور را تعیین|تجربه بنیان‌گذاران را مستند|^(?:TBD|TODO|N\/A|—|-|\.{2,})$/i;
export function validFrames(slides: Frame[]) {
  return (
    slides.length === 12 &&
    slides.every((s) =>
      ["title", "point", "proof", "notes"].every((k) => {
        const v = s[k as keyof Frame]?.trim();
        return (
          v &&
          !placeholder.test(v) &&
          v.length <=
            ({ title: 82, point: 300, proof: 285, notes: 4000 }[k] || 0)
        );
      }),
    )
  );
}
export const planKeys = [
  "hireBudget",
  "founderBudget",
  "supportBudget",
  "infraBudget",
  "pilotBudget",
  "reserveBudget",
] as const;
export function fundedPlan(d: Draft) {
  if (
    !/^\d{1,2}$/.test(d.horizon) ||
    +d.horizon < 1 ||
    +d.horizon > 60 ||
    !d.budgetBasis?.trim() ||
    d.budgetBasis.length > 1800 ||
    d.budgetBasis.trim().length < 20 ||
    placeholder.test(d.budgetBasis) ||
    !/^\d{1,10}$/.test(d.raise) ||
    +d.raise <= 0
  )
    return false;
  return (
    planKeys.every((k) => /^\d{1,10}$/.test(d[k])) &&
    planKeys.reduce((n, k) => n + Number(d[k]), 0) === Number(d.raise)
  );
}
export const pitchTitles = (fa: boolean) =>
  fa
    ? [
        "لینکوتک",
        "هزینه بازسازی مدل",
        "راهکار",
        "از نقشه تا طراحی",
        "کاربران و خریدار",
        "وضعیت محصول",
        "مقایسه ابزارها",
        "بازار کانادا و آمریکا",
        "مدل درآمد",
        "سناریوی پنج‌ساله",
        "تیم",
        "سرمایه و اهداف",
      ]
    : [
        "Linkoteq",
        "Cost of revisions",
        "Solution",
        "Drawing to design",
        "Users and buyer",
        "Product evidence",
        "Alternatives",
        "Canada and US",
        "Revenue model",
        "Five-year scenario",
        "Team",
        "Funding and milestones",
      ];
export function upgradePitch(d: Draft): Draft {
  if (d.pitchSchema || Object.keys(d).some((k) => /^slide1[01]/.test(k)))
    return { ...d, pitchSchema: "12" };
  const result: Draft = { ...d, pitchSchema: "12" };
  for (const k of Object.keys(d)) {
    const m = /^(generated_)?slide(\d)(title|proof|notes)?$/.exec(k);
    if (!m) continue;
    delete result[k];
  }
  for (const [i, j] of [0, 1, 2, 7, 6, 8, 9, 5, 10, 11].entries()) {
    for (const suffix of ["", "title", "proof", "notes"]) {
      const key = "slide" + i + suffix;
      if (d[key] && d[key] !== d["generated_" + key])
        result["slide" + j + suffix] = d[key];
    }
  }
  return result;
}
export function story(d: Draft, db: Dashboard, fa: boolean, f: Facts = {}) {
  const t = (a: string, b: string) => (fa ? b : a);
  const inv = f.inventory,
    b = f.billing;
  const report = db.report && !db.report.stale ? db.report : null;
  const metric = (key: string) => report?.values.find((x) => x.key === key);
  const active = metric("activeUsers"),
    ses = metric("sessions"),
    eng = metric("engagedSessions"),
    events = metric("keyEvents");
  const usage = !!report && active?.current != null && ses?.current != null;
  const delta =
    active?.previous && active.current != null
      ? ((active.current / active.previous - 1) * 100).toFixed(1)
      : null;
  const pct =
    eng?.current != null && ses?.current && eng.current <= ses.current
      ? ((100 * eng.current) / ses.current).toFixed(1)
      : null;
  const money = (n: number) =>
    "CAD " + n.toLocaleString("en-CA", { maximumFractionDigits: 2 });
  const model = forecast(d);
  const planning = Boolean(
    d.horizon || d.budgetBasis || planKeys.some((k) => d[k]),
  );
  const budget = fundedPlan(d);
  const needs: string[] = [];
  function need(ok: unknown, a: string, p: string) {
    if (!ok) needs.push(t(a, p));
  }
  const has = (k: string, min = 8, max = 210) => {
    const v = d[k]?.trim();
    return v && v.length >= min && v.length <= max && !placeholder.test(v);
  };
  const team = has("teamBio", 25) && has("teamRef", 6, 150);
  const round =
    has("roundStage", 3, 40) &&
    Number(d.raise) > 0 &&
    has("fundUse", 10, 100) &&
    has("roundTarget", 10, 110) &&
    /[0-9۰-۹٠-٩]/.test(d.roundTarget);
  need(inv, "Current product catalog", "کاتالوگ فعلی محصولات");
  need(
    usage,
    "Current GA4 users and sessions",
    "گزارش معتبر کاربران و نشست‌های GA4",
  );
  need(team, "Team experience and source", "تجربه تیم و منبع");
  need(
    round,
    "Round, CAD amount, use and measurable target",
    "مرحله، مبلغ به دلار کانادا، محل مصرف و هدف عددی",
  );
  need(
    planning ? budget : model && has("modelRef", 6, 105),
    planning
      ? "Complete budget and basis. Allocations must match the round."
      : "Finance assumptions and basis or a funding budget",
    planning
      ? "بودجه و مبنا را تکمیل کنید. جمع باید برابر مبلغ دور باشد."
      : "فرض‌های مالی و مبنای آن‌ها یا بودجه جذب",
  );
  const frames: Frame[] = [];
  function add(title: string, point: string, proof: string, notes: string) {
    frames.push({ title, point, proof, notes });
  }
  const url = "https://www.linkoteq.com";
  const source = url + "/linkoteq-product-catalog.json · " + db.today;
  const sheet = url + "/learning/workbooks/multi-span-beam-analysis";
  const totals = inv
    ? t(
        `${inv.workbooks} workbook entries and ${inv.modules} web modules. ${inv.beta} modules are in beta and ${inv.preview} are in development preview.`,
        `${inv.workbooks} فایل اکسل و ${inv.modules} ماژول وب در فهرست ثبت شده‌اند. ${inv.beta} ماژول بتا و ${inv.preview} ماژول پیش‌نمایش توسعه هستند.`,
      )
    : t(
        "The multi-span beam workbook documents how spans and loads enter a calculation.",
        "فایل تیر چنددهانه روش ورود دهانه‌ها و بارها را توضیح می‌دهد.",
      );
  const billed = b
    ? t(
        `Wave recorded ${money(b.cents / 100)} in gross invoices for ${b.month}. This covers ${b.count} invoices and does not measure cash receipts or recurring revenue.`,
        `جمع ناخالص ${b.count} صورتحساب در Wave برای ${b.month} برابر ${money(b.cents / 100)} است. این رقم وصولی یا درآمد تکرارشونده نیست.`,
      )
    : "";

  const pricing = url + "/pricing";
  const vendors =
    "https://www.autodesk.com/ca-en/compare/autocad-vs-revit\nhttps://www.bentley.com/en/products/staad-pro/\nhttps://www.csiamerica.com/sales";
  const status = t(
    "Snow Load and W-Section are released. Wind, Seismic and 3D Model are in beta for evaluation. PDF to Model is in development.",
    "بار برف و مقاطع W منتشر شده‌اند. باد، زلزله و مدل سه‌بعدی برای ارزیابی در مرحله بتا هستند. تبدیل PDF به مدل در حال توسعه است.",
  );
  const limits = t(
    "Check trial terms and permissions. Verify 2D execution separately. Independent validation is required before professional use. 3D analysis, standalone drafting and Revit exchange remain goals.",
    "شرایط دوره آزمایشی و دسترسی را بررسی کنید. اجرای تحلیل دوبعدی نیازمند بررسی جداگانه است. استفاده حرفه‌ای نیاز به اعتبارسنجی مستقل دارد. تحلیل سه‌بعدی، ترسیم مستقل و تبادل با رویت از اهداف توسعه‌اند.",
  );
  add(
    t("Linkoteq", "لینکوتک"),
    t(
      "From a 2D drawing to a 3D structural model, analysis and design in one online workspace.",
      "از نقشه دوبعدی تا مدل سه‌بعدی سازه، تحلیل و طراحی در یک محیط آنلاین.",
    ),
    t(
      "We are building this workflow for design offices that receive PDFs and need editable models. ",
      "این مسیر را برای دفاتر طراحی می‌سازیم که نقشه PDF دریافت می‌کنند و به مدل قابل ویرایش نیاز دارند. ",
    ) + (round ? d.roundStage + " · " + money(+d.raise) : ""),
    source + "\n" + totals,
  );
  add(
    t(
      "A revised drawing can mean rebuilding the model",
      "تغییر نقشه می‌تواند به بازسازی مدل بینجامد",
    ),
    t(
      "When an architect moves a column on a PDF, an engineer may have to redraw the grid, update the analysis model and check every connected beam.",
      "وقتی معمار ستونی را در نقشه PDF جابه‌جا می‌کند، مهندس ممکن است ناچار شود محورها را دوباره ترسیم کند، مدل تحلیل را تغییر دهد و تیرهای متصل را کنترل کند.",
    ),
    t(
      "That work adds hours on top of software costs. Autodesk lists annual Canadian subscriptions around CAD 2,900 for AutoCAD and CAD 4,200 for Revit.",
      "این کار علاوه بر هزینه نرم‌افزار، وقت مهندس را می‌گیرد. اشتراک سالانه اتوکد در کانادا حدود ۲٬۹۰۰ و رویت حدود ۴٬۲۰۰ دلار کاناداست.",
    ),
    vendors +
      "\n2026-12 · " +
      t(
        "Separate subscription examples. Check current quotes. Measure labour on identical revisions and count only licences actually retired.",
        "این‌ها نمونه قیمت دو اشتراک جداگانه‌اند. قیمت روز را استعلام کنید. زمان را روی تغییر یکسان بسنجید و فقط مجوزهای حذف‌شده را در صرفه‌جویی منظور کنید.",
      ),
  );
  add(
    t(
      "One beam check can lead to a whole project",
      "از کنترل یک تیر تا مدل کل پروژه",
    ),
    t(
      "Free modules help engineers check a member. The beam workbook shows the inputs. Our next step is to reuse that work in a shared model.",
      "ماژول‌های رایگان به مهندس در کنترل یک عضو کمک می‌کنند. فایل تیر ورودی‌ها را نشان می‌دهد. گام بعدی استفاده از همان اطلاعات در مدل مشترک است.",
    ),
    t(
      "We plan free early drafting and paid tools for PDF conversion, 3D modelling, 2D and 3D analysis and design reports.",
      "ترسیم اولیه رایگان و تبدیل PDF، مدل‌سازی سه‌بعدی، تحلیل دوبعدی و سه‌بعدی و گزارش طراحی پولی در برنامه‌اند.",
    ),
    sheet + "\n" + pricing + "\n" + limits,
  );
  add(
    t("How a drawing becomes a design", "از نقشه تا طراحی"),
    t(
      "1   Upload a PDF or import an existing model.\n2   Check grids, levels and uncertain members against the drawing.\n3   Approve editable 3D geometry before applying loads.",
      "۱   نقشه یا مدل موجود را وارد کنید.\n۲   محورها، ترازها و اعضای مشکوک را با نقشه تطبیق دهید.\n۳   پیش از بارگذاری، هندسه سه‌بعدی قابل ویرایش را تأیید کنید.",
    ),
    t(
      "4   Compare load cases, check members and export reports. This is the planned workflow. Each solver needs independent tests before design use.",
      "۴   حالت‌های بار را مقایسه، اعضا را کنترل و گزارش تهیه کنید. این مسیر پیشنهادی است. هر موتور تحلیل پیش از استفاده در طراحی به آزمون مستقل نیاز دارد.",
    ),
    limits +
      "\n" +
      t(
        "Test vector extraction and OCR against dimensions and grid intersections. Ask an engineer to resolve missing members, scale or ambiguous connections. File import alone proves no solver accuracy.",
        "متن و هندسه استخراج‌شده را با ابعاد و تقاطع محورها بسنجید. مهندس باید ابهام در مقیاس، اعضای مفقود و اتصالات را رفع کند. ورود فایل دقت تحلیل را اثبات نمی‌کند.",
      ),
  );
  add(
    t(
      "Who uses the model and who pays?",
      "چه کسی از مدل استفاده می‌کند و چه کسی می‌خرد؟",
    ),
    t(
      "The project manager compares scope. The architect tests grids and column layouts. The structural engineer reviews geometry, loads and member checks.",
      "مدیر پروژه گزینه‌های اجرایی را مقایسه می‌کند. معمار چیدمان محورها و ستون‌ها را می‌آزماید. مهندس سازه هندسه، بارها و کنترل اعضا را بازبینی می‌کند.",
    ),
    t(
      "Our first buyer is the principal of a Canadian structural office. A second project tests whether the time saved justifies a team subscription.",
      "خریدار هدف، مدیر دفتر طراحی سازه در کاناداست. در پروژه دوم می‌سنجیم که آیا زمان صرفه‌جویی‌شده هزینه اشتراک تیم را توجیه می‌کند.",
    ),
    t(
      "Recruit offices with recurring PDF revisions. Compare time through independent review, missed members and corrections against manual modelling.",
      "دفاتری را انتخاب کنید که مرتب نقشه اصلاحی دریافت می‌کنند. زمان تا پایان بازبینی مستقل، اعضای جاافتاده و اصلاحات را با مدل‌سازی دستی بسنجید.",
    ),
  );
  if (usage && report) {
    const growth =
      delta == null
        ? ""
        : t(
            ` Active users changed by ${delta}% from the prior period.`,
            ` تغییر تعداد کاربران فعال نسبت به دوره قبل ${delta}٪ بود.`,
          );
    const details = [
      pct
        ? t(
            `${eng?.current} engaged sessions (${pct}%).`,
            `${eng?.current} نشست تعاملی (${pct}٪).`,
          )
        : "",
      events?.current != null
        ? t(
            `GA4 recorded ${events.current} key events.`,
            `GA4 تعداد ${events.current} رویداد کلیدی ثبت کرد.`,
          )
        : "",
      t("Traffic does not prove sales.", "بازدید، فروش را اثبات نمی‌کند."),
    ]
      .filter(Boolean)
      .join(" ");
    add(
      t("Product availability and site traffic", "وضعیت محصول و بازدید سایت"),
      t(
        `From ${report.start} to ${report.end}, ${active.current} active users accounted for ${ses.current} sessions.`,
        `از ${report.start} تا ${report.end}، سایت ${active.current} کاربر فعال و ${ses.current} نشست داشت.`,
      ) +
        growth +
        "\n" +
        status,
      totals + " " + details,
      "GA4 · " +
        report.start +
        " – " +
        report.end +
        "\n" +
        report.values
          .map(
            (v) =>
              v.key + " · " + (v.previous ?? "—") + " → " + (v.current ?? "—"),
          )
          .join("\n") +
        "\n" +
        source +
        "\n" +
        limits,
    );
  } else
    add(
      t("Product availability", "وضعیت محصول"),
      status,
      totals,
      source + "\n" + limits,
    );
  add(
    t(
      "Where Linkoteq could replace a step",
      "کدام مرحله را می‌توان در لینکوتک انجام داد؟",
    ),
    t(
      "For an early layout, we plan free drafting so teams can test grids and framing before opening AutoCAD for detailed drawings or Revit for BIM coordination.",
      "برای طرح اولیه، ابزار ترسیم رایگان را در نظر داریم تا تیم پیش از ترسیم جزئیات در اتوکد یا هماهنگی مدل در رویت، محورها و قاب‌بندی را بیازماید.",
    ),
    t(
      "ETABS, SAP2000 and STAAD.Pro are benchmarks for analysis. We will compare reactions, drift and member forces on matched models before offering a substitute for a specific check.",
      "برای تحلیل، واکنش‌ها، دریفت و نیروهای اعضا را روی مدل‌های یکسان با ETABS، SAP2000 و STAAD.Pro مقایسه می‌کنیم. جایگزینی هر کنترل به نتیجه همان آزمون وابسته است.",
    ),
    vendors + "\n" + limits,
  );
  add(
    t("Which offices could buy?", "کدام دفاتر می‌توانند خریدار باشند؟"),
    t(
      "Canada had 20,037 employer locations in architecture, engineering and related services in 2025, including 6,764 in Ontario. The US had 63,233 engineering services employer establishments in 2023.",
      "در سال ۲۰۲۵ کانادا ۲۰٬۰۳۷ واحد دارای کارمند در معماری، مهندسی و خدمات مرتبط داشت که ۶٬۷۶۴ واحد در انتاریو بودند. آمریکا در سال ۲۰۲۳ در خدمات مهندسی ۶۳٬۲۳۳ واحد دارای کارمند داشت.",
    ),
    t(
      "These categories differ and include other disciplines. Start in Ontario, screen for structural teams handling repeated PDF revisions and test paid conversion office by office.",
      "سال و دامنه دو آمار متفاوت است و رشته‌های دیگر را هم شامل می‌شود. از انتاریو شروع می‌کنیم و تمایل دفاتر سازه با اصلاحات مکرر PDF را به خرید می‌سنجیم.",
    ),
    "Canada 2025 NAICS 5413 https://ised-isde.canada.ca/app/ixb/cis/businesses-entreprises/5413\nUS 2023 NAICS 541330 https://data.census.gov/table/CBP2023.CB2300CBP?n=541330\n" +
      t(
        "Estimate annual opportunity as qualified offices × observed adoption × annual office price. Structural share is unknown.",
        "فرصت سالانه برابر تعداد دفاتر واجد شرایط ضرب در نرخ خرید مشاهده‌شده و قیمت سالانه است. سهم سازه مشخص نیست.",
      ),
  );
  add(
    t("From a free check to a paid team", "از کنترل رایگان تا اشتراک تیمی"),
    t(
      "Free modules attract engineers. A pilot lets an office measure time saved on a real revision. Repeat projects could justify paying for model imports, exports and shared access.",
      "ماژول رایگان مهندس را جذب می‌کند. دفتر طراحی در پایلوت زمان صرفه‌جویی‌شده را روی یک تغییر واقعی می‌سنجد. تکرار پروژه می‌تواند خرید اشتراک برای ورود و خروج مدل و کار تیمی را توجیه کند.",
    ),
    t(
      "Proposed plans are inactive. Starter is free, Pro is $15 monthly or $100 annually and Company is $100 monthly or $700 annually. PDF processing needs a separate price test.",
      "طرح‌ها هنوز فعال نیستند. استارتر رایگان، پرو ماهانه ۱۵ یا سالانه ۱۰۰ دلار و شرکتی ماهانه ۱۰۰ یا سالانه ۷۰۰ دلار پیشنهاد شده است. قیمت پردازش PDF باید جداگانه آزموده شود.",
    ),
    pricing +
      "\n" +
      t(
        "Currency unspecified. Starter allows five imports per month. Pro proposes 100 monthly exports per calculator and 100 AI drawing exports with unlimited DXF and IFC imports. Company proposes unlimited users, imports and exports. Track compute, review and support cost per accepted model.",
        "نوع دلار مشخص نیست. استارتر ماهانه پنج ورودی دارد. پرو ماهانه ۱۰۰ خروجی هر محاسبه‌گر و ۱۰۰ خروجی نقشه هوش مصنوعی با ورود نامحدود DXF و IFC پیشنهاد می‌کند. طرح شرکتی کاربر و ورود و خروج نامحدود دارد. هزینه پردازش، بازبینی و پشتیبانی هر مدل را بسنجید.",
      ) +
      "\n" +
      billed,
  );
  const useModel = model && has("modelRef", 6, 105) ? model : null;
  const teams = [0, 10, 30, 75, 150];
  const years =
    useModel?.years ??
    teams.map((n, i) => ({
      revenue: 700 * (n + (teams[i - 1] ?? 0)),
      arr: n * 1400,
    }));
  const series = (key: "arr" | "revenue") =>
    years
      .map((x) => Math.round(x[key]).toLocaleString("en-CA"))
      .join("   /   ");
  const sensitivity = useModel
    ? t(
        "Year 5 ARR with 25% fewer or more new accounts",
        "درآمد تکرارشونده پایان سال پنجم با ۲۵٪ کاهش یا افزایش جذب حساب",
      ) +
      " · " +
      [-1, 1].map((i) => money(forecast(d, i)!.years[4].arr)).join(" – ")
    : t(
        "At CAD 700–2,800 per office, year 5 ARR ranges from CAD 105,000 to 420,000.",
        "با قیمت سالانه ۷۰۰ تا ۲٬۸۰۰ دلار کانادا، درآمد تکرارشونده پایان سال پنجم بین ۱۰۵ تا ۴۲۰ هزار دلار است.",
      );
  add(
    t("Five-year scenario in CAD", "سناریوی پنج‌ساله به دلار کانادا"),
    t("Years 1–5 · Revenue", "درآمد سال‌های ۱ تا ۵") +
      "\n" +
      series("revenue") +
      "\n" +
      t(
        "Year-end recurring revenue (ARR)",
        "درآمد تکرارشونده سالانه در پایان هر سال",
      ) +
      "\n" +
      series("arr"),
    (useModel
      ? t("Monthly price ", "قیمت ماهانه ") +
        money(+d.price) +
        " · " +
        d.adds +
        t(" new accounts per month. ", " حساب جدید در ماه. ")
      : t(
          "Illustration only. At CAD 1,400 per office per year, paying teams reach 0, 10, 30, 75 and 150. ",
          "مثال فرضی با قیمت سالانه ۱٬۴۰۰ دلار کانادا و تعداد تیم‌های پرداخت‌کننده ۰، ۱۰، ۳۰، ۷۵ و ۱۵۰. ",
        )) + sensitivity,
    (useModel
      ? d.modelRef +
        "\n" +
        t(
          "Starting accounts, monthly churn %, gross margin %, monthly costs, opening cash",
          "حساب اولیه، درصد ریزش ماهانه، درصد حاشیه ناخالص، هزینه ماهانه و نقد اولیه",
        ) +
        " · " +
        [d.accounts, d.churn, d.margin, d.opex, d.cash].join(" / ")
      : t(
          "Hypothetical premium price independent of listed plans. Linear additions within each year, no churn. Annual revenue uses the average opening and closing team counts. Five offices at month 18 imply CAD 7,000 ARR. Operating costs and profitability are unknown.",
          "قیمت فرضی خدمت پیشرفته مستقل از تعرفه سایت است. جذب طی سال یکنواخت و ریزش صفر است. درآمد از میانگین تعداد تیم ابتدا و انتهای سال محاسبه می‌شود. پنج دفتر در ماه ۱۸ معادل ۷ هزار دلار درآمد تکرارشونده سالانه است. هزینه و سود مشخص نیست.",
        )) +
      "\n" +
      t(
        "Financing excluded. Closing date unconfirmed.",
        "جذب سرمایه لحاظ نشده است. تاریخ تأمین مالی مشخص نیست.",
      ),
  );
  const allocation = budget
    ? d.horizon +
      t("-month plan", " ماه") +
      " · " +
      planKeys
        .map(
          (k, i) =>
            (fa
              ? [
                  "استخدام",
                  "بنیان‌گذار",
                  "پشتیبانی",
                  "زیرساخت",
                  "پایلوت",
                  "ذخیره",
                ]
              : [
                  "Hires",
                  "Founder",
                  "Support",
                  "Infrastructure",
                  "Pilots",
                  "Reserve",
                ])[i] +
            " " +
            Number(d[k]).toLocaleString("en-CA"),
        )
        .join(" · ")
    : "";
  if (team)
    add(
      t("The team behind Linkoteq", "تیم لینکوتک"),
      d.teamBio,
      has("teamPlan", 10, 240) ? d.teamPlan : d.teamRef,
      d.teamRef,
    );
  else
    add(
      t("Engineering review remains essential", "بازبینی مهندسی ضروری است"),
      t(
        "A reviewer checks load assumptions, the applicable code edition and the result before using it in a project. A beta label describes product maturity.",
        "بازبین پیش از استفاده در پروژه، فرض‌های بارگذاری، ویرایش آیین‌نامه و نتیجه را کنترل می‌کند. برچسب بتا وضعیت توسعه محصول را نشان می‌دهد.",
      ),
      t(
        "The public workbook page identifies which instructions were reviewed and which calculations remain unverified.",
        "صفحه عمومی فایل اکسل دامنه بررسی راهنما و تأیید نشدن محاسبات را توضیح می‌دهد.",
      ),
      sheet,
    );
  if (round)
    add(
      t("The financing proposal", "پیشنهاد جذب سرمایه"),
      d.roundStage + " · " + money(+d.raise) + "\n" + d.fundUse,
      d.roundTarget + (budget ? "\n" + allocation : ""),
      t(
        "Illustrative pre-money valuation at 20% dilution, subject to negotiation",
        "ارزش فرضی پیش از سرمایه‌گذاری با واگذاری ۲۰ درصد، قابل مذاکره",
      ) +
        " · " +
        money(+d.raise * 4) +
        (budget ? "\n" + allocation + "\n" + d.budgetBasis : ""),
    );
  else
    add(
      t("An invitation to design partners", "دعوت از دفاتر طراحی برای همکاری"),
      t(
        "We are interested in meeting structural design offices that can compare a familiar spreadsheet check with its web counterpart.",
        "به دنبال آشنایی با دفاتر طراحی سازه‌ای هستیم که بتوانند یک کنترل آشنا در اکسل را با نسخه وب مقایسه کنند.",
      ),
      t(
        "The proposed trial compares review time, discrepancies in load assumptions and repeat use on a second project.",
        "در این آزمایش زمان بازبینی، اختلاف فرض‌های بارگذاری و استفاده مجدد در پروژه دوم سنجیده می‌شود.",
      ),
      allocation || url,
    );
  return { frames, needs };
}
