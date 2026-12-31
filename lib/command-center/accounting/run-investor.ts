import {
  forecast,
  financeKeys,
  scan,
  rubric,
  change,
  proof,
  questions,
  type Draft,
} from "./investor-kit.ts";
import { sources } from "./funding-sources.ts";
import type { Dashboard } from "./fundraising.ts";

export type Candidate = {
  name: string;
  url: string;
  reason: string;
  program: boolean;
};
export function researchItems(raw: unknown): Candidate[] {
  if (!Array.isArray(raw)) return [];
  const items: Candidate[] = [];
  const seen = new Set<string>();
  for (const item of raw.slice(0, 25)) {
    if (
      !item ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      item.name.length > 120 ||
      typeof item.reason !== "string" ||
      !item.reason.trim() ||
      item.reason.length > 400 ||
      typeof item.program !== "boolean" ||
      typeof item.url !== "string" ||
      item.url.length > 500
    )
      continue;
    try {
      const url = new URL(item.url);
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.port ||
        !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) ||
        /\.(local|internal|test|invalid)$/.test(url.hostname)
      )
        continue;
      const key = item.name.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        name: item.name.trim(),
        url: url.href,
        reason: item.reason,
        program: item.program,
      });
    } catch {
      continue;
    }
  }
  return items;
}
export function shortlist(d: Draft, dashboard: Dashboard, live: Candidate[]) {
  const known = new Set(
    dashboard.leads?.map((l) => l.firm.toLowerCase().trim()),
  );
  const rows = sources
    .map((x) => {
      const ratings = Array.from({ length: 5 }, (_, i) => d[x.id + "fit" + i]);
      const score = ratings.every((v) => /^[012]$/.test(v))
        ? ratings.reduce((n, v) => n + Number(v), 0)
        : null;
      const focus = /construction|AEC|built environment/i.test(x.tag);
      return {
        name: x.name,
        url: x.url,
        program: x.program,
        reason: x.tag + (score === null ? "" : " · " + score + "/10"),
        rank: score ?? (focus ? -0.5 : -1),
      };
    })
    .sort((a, b) => b.rank - a.rank);
  const all: Candidate[] = [];
  for (const x of [...live, ...rows]) {
    const key = x.name.trim().toLowerCase();
    if (
      (!x.program && known.has(key)) ||
      all.some((y) => y.name.toLowerCase() === key)
    )
      continue;
    all.push(x);
  }
  return all;
}
export function prepare(
  d: Draft,
  dashboard: Dashboard,
  fa: boolean,
  live: Candidate[] = [],
) {
  const t = (a: string, b: string) => (fa ? b : a);
  const report = dashboard.report;
  const fresh = report && !report.stale ? report : null;
  const week = fresh ? fresh.start + " – " + fresh.end : "";
  const traffic = fresh
    ? fresh.values
        .map(
          (v, i) =>
            (fa
              ? ["کاربر فعال", "نشست", "نشست تعاملی", "رویداد کلیدی"][i]
              : v.key) +
            " " +
            (v.current ?? "—") +
            " · " +
            change(v.current?.toString(), v.previous?.toString()),
        )
        .join("\n")
    : t("No current GA4 week", "هفتهٔ جاری GA4 در دسترس نیست");
  const analytics = [week, traffic].filter(Boolean).join("\n");
  const open = dashboard.leads?.filter(
    (l) => !["declined", "closed"].includes(l.stage),
  );
  const overdue = open?.filter((x) => x.due < dashboard.today).length;
  const pipeline =
    t("Open / overdue", "باز / معوق") +
    " " +
    (open?.length ?? "—") +
    " / " +
    (overdue ?? "—");
  const ready = proof.filter((_, i) => /^[45]$/.test(d["p" + i])).length;
  const rated = proof.filter((_, i) => /^[1-5]$/.test(d["p" + i])).length;
  const rating =
    ready +
    "/13 " +
    t("rated ≥4", "با نمره ۴ یا ۵") +
    " · " +
    (13 - rated) +
    " " +
    t("unrated", "بدون امتیاز");
  const indicators = scan(d.pitch || "");
  const gaps = indicators
    .filter((x) => !x.score)
    .map((x) => rubric[x.i][fa ? 1 : 0]);
  const critique = indicators
    .map(
      (x) =>
        rubric[x.i][fa ? 1 : 0] +
        " " +
        (x.score || "—") +
        "/5 · " +
        (x.quote || rubric[x.i][fa ? 4 : 3]),
    )
    .join("\n");
  const money = (x: number) =>
    "CAD " + x.toLocaleString("en-CA", { maximumFractionDigits: 2 });
  const inputs = { ...d };
  if (d.month && d.source) {
    if ((!inputs.cash || inputs.cash === d.generated_cash) && d.cur4)
      inputs.cash = d.cur4;
    if (
      (!inputs.accounts || inputs.accounts === d.generated_accounts) &&
      d.cur1
    )
      inputs.accounts = d.cur1;
  }
  const model = forecast(inputs);
  const missing = financeKeys.filter((k) => !inputs[k]?.trim());
  const fallback =
    t("Check model inputs", "ورودی‌های مدل را بررسی کنید") +
    " " +
    missing.join(", ");
  const outlook = model
    ? [-1, 0, 1]
        .map((v, i) => {
          const x = forecast(inputs, v)!;
          return (
            (fa
              ? ["جذب مشتری کمتر", "پایه", "جذب مشتری بیشتر"]
              : ["−25% acquisition", "Base", "+25% acquisition"])[i] +
            " · " +
            t("Year 5 ARR", "ARR سال پنجم") +
            " " +
            money(x.years[4].arr) +
            " · " +
            t("cash gap", "کسری") +
            " " +
            money(x.gap)
          );
        })
        .join("\n") +
      "\n" +
      (Number(inputs.raise) > 0
        ? model.equity
            .map(
              (x) =>
                x.percent +
                "% · " +
                t("pre / post", "پیش / پس") +
                " " +
                money(x.pre) +
                " / " +
                money(x.post),
            )
            .join("\n")
        : t("No equity raise", "بدون جذب سهام"))
    : fallback;
  const items = shortlist(d, dashboard, live);
  const list = (program: boolean) =>
    items
      .filter((x) => x.program === program)
      .slice(0, 5)
      .map((x) => x.name + " · " + x.reason + "\n" + x.url)
      .join("\n");
  const priorities = [
    !fresh &&
      t("Refresh weekly GA4 evidence.", "گزارش هفتگی GA4 را تازه کنید."),
    !open && t("Verify pipeline access.", "دسترسی به فهرست را بررسی کنید."),
    overdue && t("Review overdue follow-ups.", "موعدهای معوق را بررسی کنید."),
    !model && fallback,
    gaps.length &&
      t("Document: ", "مستند کنید — ") + gaps.slice(0, 3).join(" · "),
    ready < 8 &&
      t(
        "Validate adoption and retention before outreach.",
        "پیش از تماس، استفاده مجدد و ماندگاری را بررسی کنید.",
      ),
    t(
      "Verify cheque sizes, conflicts and program deadlines.",
      "مبلغ سرمایه‌گذاری، تعارض‌ها و مهلت‌ها را بررسی کنید.",
    ),
  ]
    .filter(Boolean)
    .join("\n");
  const chunks = (d.pitch || "")
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const line = (re: RegExp, otherwise: string) =>
    chunks.find((x) => re.test(x))?.slice(0, 400) || otherwise;
  const objective =
    d.goal ||
    t(
      "Define the round, amount and milestone.",
      "مرحله، مبلغ و هدف دور را تعیین کنید.",
    );
  const draft: Draft = {};
  const put = (key: string, v: string) => {
    if (v && (!d[key]?.trim() || d[key] === d["generated_" + key])) {
      draft[key] = v;
      draft["generated_" + key] = v;
    }
  };
  const title = fa
    ? [
        "هدف لینکوتک",
        "مسئله مهندس",
        "راهکار",
        "چرا اکنون",
        "بازار",
        "رقبا",
        "نمایش محصول",
        "شواهد استفاده",
        "تیم",
        "جذب سرمایه",
      ]
    : [
        "Linkoteq",
        "Buyer problem",
        "Solution",
        "Timing",
        "Market",
        "Competition",
        "Demo",
        "Usage evidence",
        "Team",
        "Financing",
      ];
  const points = [
    chunks[0]?.slice(0, 320) ||
      t(
        "Engineering tools for structural design teams.",
        "ابزارهای مهندسی برای تیم‌های طراحی سازه.",
      ),
    line(
      /problem|pain|مسئله|مشکل/i,
      t(
        "Measure time spent re-entering structural data.",
        "زمان ورود دوباره داده‌های سازه را اندازه بگیرید.",
      ),
    ),
    line(
      /solution|راهکار/i,
      t(
        "Demonstrate one verified workflow from model to review.",
        "یک گردش کار تأییدشده از مدل تا بازبینی را نشان دهید.",
      ),
    ),
    line(
      /why now|چرا اکنون/i,
      t(
        "Supply a dated change in buyer demand.",
        "تغییر تقاضای خریدار را با تاریخ مستند کنید.",
      ),
    ),
    line(
      /market|بازار/i,
      t(
        "Addressable firms × annual contract value.",
        "تعداد شرکت‌های هدف × مبلغ قرارداد سالانه.",
      ),
    ),
    line(
      /compet|رقیب|رقبا/i,
      t(
        "Compare manual work and current alternatives on the same project.",
        "فرایند دستی و ابزار موجود را روی یک پروژه مقایسه کنید.",
      ),
    ),
    line(
      /demo|نمایش/i,
      t(
        "Show inputs, output and engineer review.",
        "ورودی، خروجی و بازبینی مهندس را نشان دهید.",
      ),
    ),
    fresh
      ? t(
          "Weekly GA4, not paying customers",
          "داده هفتگی GA4، مستقل از مشتری پرداخت‌کننده",
        )
      : traffic,
    line(
      /team|founder|تیم|بنیان/i,
      t(
        "Add founder experience and evidence.",
        "تجربه بنیان‌گذاران را مستند کنید.",
      ),
    ),
    objective,
  ];
  points.forEach((p, i) => {
    if (
      ["", "title", "proof", "notes"].some((s) => {
        const k = "slide" + i + s;
        return d[k]?.trim() && d[k] !== d["generated_" + k];
      })
    )
      return;
    put("slide" + i + "title", title[i]);
    put("slide" + i, p);
    put(
      "slide" + i + "proof",
      i === 7
        ? analytics
        : i === 9 && model
          ? money(+inputs.raise)
          : d.source || t("Draft · verify", "پیش‌نویس · نیازمند بررسی"),
    );
    put(
      "slide" + i + "notes",
      i === 7
        ? t("Do not infer revenue.", "درآمد از بازدید قابل استنتاج نیست.")
        : t(
            "Check sources before sharing.",
            "منابع را پیش از ارائه بررسی کنید.",
          ),
    );
  });
  const plan = [
    priorities,
    t(
      "Verify fit and rehearse with the selected firms.",
      "تناسب را بررسی و جلسه را تمرین کنید.",
    ) +
      "\n" +
      list(false),
    t(
      "Prepare diligence material, compare terms and document ownership impacts.",
      "مدارک را آماده، شرایط را مقایسه و اثر بر مالکیت را ثبت کنید.",
    ) +
      "\n" +
      outlook,
  ];
  plan.forEach((v, i) => put("plan" + i, v));
  const monthly =
    d.month && d.source
      ? [
          d.month,
          d.source,
          ...[
            "MRR",
            "Customers",
            "Active users",
            "Key events",
            "Cash",
            "Net burn",
          ].map(
            (label, i) =>
              label +
              " " +
              (d["cur" + i] || "—") +
              " · " +
              change(d["cur" + i], d["prev" + i]),
          ),
          d.wins,
          d.risks,
          d.ask,
          d.milestone,
        ]
          .filter(Boolean)
          .join("\n")
      : t(
          "Enter a reporting month and monthly source. Weekly counts were not added.",
          "ماه و منبع ماهانه را وارد کنید. ارقام هفتگی جمع نشده‌اند.",
        );
  const board = [
    rating,
    analytics,
    outlook,
    d.milestone || priorities,
    objective,
    d.decision || priorities,
  ];
  board.forEach((p, i) => put("board" + i, p));
  if (model) {
    put("cash", inputs.cash);
    put("accounts", inputs.accounts);
  }
  const summary = [rating, pipeline, analytics, priorities].join("\n");
  const answers = questions
    .map((pair, i) => ({ i, text: pair[fa ? 1 : 0] }))
    .filter(
      (x) => !(d["answer" + x.i] && d["message" + x.i] && d["evidence" + x.i]),
    )
    .slice(0, 3)
    .map((x) => x.text)
    .join("\n");
  const sections = [
    critique,
    points.join("\n"),
    answers,
    plan.join("\n"),
    monthly,
    board.join("\n"),
    outlook,
    list(false),
    list(true),
    summary,
  ];
  sections.forEach((v, i) => {
    put("auto" + i, v);
    if (i !== 2) put("output" + i, v);
  });
  return {
    draft,
    sections,
    model,
    summary,
    items,
    priorities,
    analytics,
    outlook,
  };
}
