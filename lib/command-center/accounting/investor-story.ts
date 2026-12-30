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
    slides.length === 10 &&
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
  add(
    "Linkoteq",
    t(
      "Structural engineers can start with a familiar Excel check and explore the same design problem in a web module.",
      "مهندس سازه می‌تواند از یک محاسبه آشنا در اکسل شروع کند و همان مسئله را در ماژول وب بررسی کند.",
    ),
    totals,
    inv ? source : sheet,
  );
  add(
    t(
      "A beam check starts with its assumptions",
      "کنترل تیر از فرض‌های محاسبه شروع می‌شود",
    ),
    t(
      "Two engineers can get different results for the same beam if they place a load on different spans. A reviewer needs the load pattern as well as the result.",
      "اگر دو مهندس بار را روی دهانه‌های متفاوت بگذارند، نتیجه تحلیل یک تیر تغییر می‌کند. بازبین باید الگوی بار را هم ببیند.",
    ),
    t(
      "The Linkoteq workbook distinguishes point loads, uniform loads and loads that vary along the span.",
      "فایل لینکوتک بار متمرکز، گسترده یکنواخت و بار با تغییر خطی را جدا می‌کند.",
    ),
    sheet,
  );
  add(
    t("A multi-span beam in Excel and on the web", "یک محاسبه در دو محیط"),
    t(
      "The Multi-Span Beam Analysis workbook starts with span lengths and load patterns. Its instructions describe shear, moment and deflection outputs.",
      "در فایل تحلیل تیر چنددهانه، کار با طول دهانه و الگوی بار آغاز می‌شود. راهنما خروجی‌های برش، لنگر و خیز را توضیح می‌دهد.",
    ),
    t(
      "The matching web module is a development preview. The workbook calculations remain unverified.",
      "ماژول وب در مرحله پیش‌نمایش توسعه است. محاسبات فایل اکسل تأیید نشده‌اند.",
    ),
    sheet + "\n" + source,
  );
  add(
    t(
      "Our first target is structural design offices",
      "بازار اولیه، دفاتر طراحی سازه است",
    ),
    t(
      "Our first target is a Canadian structural design office where several engineers review recurring calculations.",
      "فرض اولیه ما یک دفتر طراحی سازه کانادایی است که چند مهندس در آن محاسبات تکراری را بازبینی می‌کنند.",
    ),
    t(
      "In 2025, Canada had 20,037 employer establishments in architecture, engineering and related services, including 6,764 in Ontario. Only a subset works in structural design.",
      "در ۲۰۲۵ کانادا ۲۰٬۰۳۷ واحد دارای کارمند در معماری، مهندسی و خدمات مرتبط داشت که ۶٬۷۶۴ مورد در انتاریو بودند. دفاتر سازه زیرمجموعه این گروه‌اند.",
    ),
    "ISED · NAICS 5413 · 2025 · https://ised-isde.canada.ca/app/ixb/cis/businesses-entreprises/5413",
  );
  add(
    t("Where Linkoteq fits in a design office", "جایگاه لینکوتک در دفتر طراحی"),
    t(
      "ETABS handles building modelling and analysis. ClearCalcs offers browser-based beam analysis. Linkoteq pairs familiar spreadsheet examples with a catalog of web checks.",
      "ETABS برای مدل‌سازی و تحلیل ساختمان است. ClearCalcs تحلیل تیر در مرورگر دارد. لینکوتک مثال‌های اکسل را در کنار فهرست کنترل‌های تحت وب عرضه می‌کند.",
    ),
    t(
      "The test for a pilot is whether a second engineer can reproduce the assumptions and review the result in less time.",
      "در پایلوت می‌سنجیم آیا مهندس دوم می‌تواند فرض‌ها را بازسازی کند و نتیجه را سریع‌تر بازبینی کند.",
    ),
    "https://www.csiamerica.com/products/etabs\nhttps://app.clearcalcs.com/freetools/beam-analysis\n" +
      sheet,
  );
  add(
    t(
      "A proposed path from free use to team plans",
      "مسیر پیشنهادی از استفاده رایگان تا اشتراک تیمی",
    ),
    t(
      "The proposed Starter plan gives engineers a free entry point. Pro targets individual users and Company targets teams.",
      "طرح پیشنهادی Starter برای شروع رایگان است. Pro برای کاربران فردی و Company برای تیم‌ها در نظر گرفته شده است.",
    ),
    t(
      "Published proposals list Pro at $15 monthly or $100 yearly and Company at $100 monthly or $700 yearly. Actual sales may differ.",
      "قیمت پیشنهادی Pro ماهانه ۱۵ یا سالانه ۱۰۰ دلار و Company ماهانه ۱۰۰ یا سالانه ۷۰۰ دلار است. این ارقام فروش واقعی را نشان نمی‌دهند.",
    ),
    url + "/pricing",
  );
  const billed = b
    ? t(
        `Wave recorded ${money(b.cents / 100)} in gross invoices for ${b.month}. This covers ${b.count} invoices and does not measure cash receipts or recurring revenue.`,
        `جمع ناخالص ${b.count} صورتحساب در Wave برای ${b.month} برابر ${money(b.cents / 100)} است. این رقم وصولی یا درآمد تکرارشونده نیست.`,
      )
    : "";
  if (budget) {
    add(
      t(
        `Proposed ${d.horizon}-month budget`,
        `بودجه پیشنهادی ${d.horizon} ماهه`,
      ),
      t(
        `Of ${money(+d.raise)}, new hires account for ${money(+d.hireBudget)}, founder costs for ${money(+d.founderBudget)} and existing collaborators for ${money(+d.supportBudget)}.`,
        `از ${money(+d.raise)}، برای استخدام‌های جدید ${money(+d.hireBudget)}، هزینه بنیان‌گذار ${money(+d.founderBudget)} و همکاران فعلی ${money(+d.supportBudget)} پیشنهاد می‌شود.`,
      ),
      t(
        `Infrastructure and testing receive ${money(+d.infraBudget)}, pilots and marketing ${money(+d.pilotBudget)}, and the reserve ${money(+d.reserveBudget)}.`,
        `سهم زیرساخت و آزمون ${money(+d.infraBudget)}، پایلوت و بازاریابی ${money(+d.pilotBudget)} و ذخیره احتیاطی ${money(+d.reserveBudget)} است.`,
      ),
      d.budgetBasis +
        "\\n" +
        t("Average monthly allocation", "میانگین تخصیص ماهانه") +
        " · " +
        money(+d.raise / +d.horizon),
    );
  } else if (!planning && model && has("modelRef", 6, 105) && +d.raise > 0) {
    const low = forecast(d, -1)!,
      high = forecast(d, 1)!;
    add(
      t(
        "How customer acquisition affects the forecast",
        "اثر جذب مشتری بر پیش‌بینی مالی",
      ),
      t(
        `At ${money(+d.price)} a month per account, the base case reaches ${money(model.years[0].arr)} in annual recurring revenue at month 12. Varying new accounts by 25% gives a range of ${money(low.years[0].arr)} to ${money(high.years[0].arr)}.`,
        `با قیمت ماهانه ${money(+d.price)}، درآمد تکرارشونده سالانه در پایان سال اول در سناریوی پایه ${money(model.years[0].arr)} است. تغییر ۲۵ درصدی جذب مشتری، بازه ${money(low.years[0].arr)} تا ${money(high.years[0].arr)} را می‌دهد.`,
      ),
      billed ||
        t(
          `Before financing, the five-year model shows a peak cash shortfall of ${money(model.gap)}. This scenario uses management assumptions.`,
          `در سناریوی پنج‌ساله و پیش از تأمین مالی، بیشترین کسری نقدی بر اساس فرض‌های مدیریت ${money(model.gap)} است.`,
        ),
      d.modelRef +
        "\n" +
        t(
          "Starting accounts, monthly additions, churn %, margin %, monthly costs and cash",
          "تعداد حساب، جذب ماهانه، ریزش درصدی، حاشیه سود درصدی، هزینه ماهانه و موجودی نقد",
        ) +
        " · " +
        [d.accounts, d.adds, d.churn, d.margin, d.opex, d.cash].join(" / ") +
        (b ? "\nWave · " + b.month : ""),
    );
  } else
    add(
      t(
        "A pilot can test willingness to pay",
        "پایلوت می‌تواند تمایل به پرداخت را بسنجد",
      ),
      t(
        "The proposed pilot starts with one recurring beam check per office. The commercial signal is a team returning for another project and choosing a paid plan.",
        "پایلوت پیشنهادی با یک کنترل تکراری تیر در هر دفتر شروع می‌شود. استفاده در پروژه بعدی و انتخاب اشتراک پولی نشانه تقاضای تجاری است.",
      ),
      billed ||
        t(
          "A team plan at the proposed annual price would generate $700 per year before discounts or cancellations.",
          "یک اشتراک تیمی با قیمت پیشنهادی سالانه، پیش از تخفیف یا لغو، ۷۰۰ دلار در سال ارزش دارد.",
        ),
      b ? "Wave · " + b.month : url + "/pricing",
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
      t(
        "Site traffic alone cannot establish demand for paid plans.",
        "بازدید سایت به‌تنهایی تقاضا برای اشتراک پولی را اثبات نمی‌کند.",
      ),
    ]
      .filter(Boolean)
      .join(" ");
    add(
      t(
        "What a week of site traffic tells us",
        "بازدید یک هفته چه چیزی نشان می‌دهد؟",
      ),
      t(
        `From ${report.start} to ${report.end}, ${active.current} active users accounted for ${ses.current} sessions.`,
        `از ${report.start} تا ${report.end}، سایت ${active.current} کاربر فعال و ${ses.current} نشست داشت.`,
      ) + growth,
      details,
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
          .join("\n"),
    );
  } else
    add(
      t("Which usage matters?", "کدام نوع استفاده اهمیت دارد؟"),
      t(
        "A return visit to run the same check on a different project would be stronger evidence than a single workbook download.",
        "استفاده دوباره از یک کنترل در پروژه‌ای دیگر، نشانه قوی‌تری از دانلود یک‌باره فایل است.",
      ),
      t(
        "The proposed pilot follows a calculation from first use to review by a second engineer.",
        "پایلوت پیشنهادی مسیر محاسبه را از اولین استفاده تا بازبینی مهندس دوم دنبال می‌کند.",
      ),
      sheet,
    );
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
      d.roundTarget,
      t(
        "Illustrative pre-money valuation at 20% dilution, subject to negotiation",
        "ارزش فرضی پیش از سرمایه‌گذاری با واگذاری ۲۰ درصد، قابل مذاکره",
      ) +
        " · " +
        money(+d.raise * 4),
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
      url,
    );
  return { frames, needs };
}
