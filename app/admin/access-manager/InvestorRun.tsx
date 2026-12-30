"use client";
import { useEffect, useRef, useState } from "react";
import type { Dashboard } from "@/lib/command-center/accounting/fundraising";
import {
  validDraft,
  type Draft,
} from "@/lib/command-center/accounting/investor-kit";
import {
  prepare,
  researchItems,
  type Candidate,
} from "@/lib/command-center/accounting/run-investor";
import { buildDeck } from "./fundraisingFiles";
import css from "./fundraising.module.css";
type Props = {
  token: string;
  fa: boolean;
  current: Draft;
  apply: (d: Draft, db: Dashboard) => void;
  disabled: boolean;
  lock: (v: boolean) => void;
};
const api = "/api/admin/access-manager/accounting/fundraising";
export default function InvestorRun({
  token,
  fa,
  current,
  apply,
  disabled,
  lock,
}: Props) {
  const t = (en: string, faText: string) => (fa ? faText : en);
  const [phase, stage] = useState(""),
    [error, fail] = useState(""),
    [link, setLink] = useState("");
  const [result, show] = useState<{
    analysis: ReturnType<typeof prepare>;
    agent: string;
    time: string;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(
    () => () => {
      if (link) URL.revokeObjectURL(link);
    },
    [link],
  );
  const headers = { Authorization: "Bearer " + token };
  async function run() {
    if (controller.current || disabled) return;
    const ac = new AbortController();
    controller.current = ac;
    lock(true);
    stage(
      t(
        "Checking owner access and weekly evidence…",
        "بررسی دسترسی و اطلاعات هفتگی…",
      ),
    );
    fail("");
    setLink("");
    show(null);
    const timeout = setTimeout(() => ac.abort(), 120000);
    try {
      const res = await fetch(api, {
        headers,
        cache: "no-store",
        signal: ac.signal,
      });
      if (!res.ok) throw Error(String(res.status));
      const db: Dashboard = await res.json();
      if (
        !db.today ||
        !db.week ||
        (!Array.isArray(db.leads) && db.leads !== null)
      )
        throw Error("source");
      stage(
        t(
          "Preparing the assessment and checking Platform research…",
          "آماده‌سازی ارزیابی و بررسی اتصال پلتفرم…",
        ),
      );
      let items: Candidate[] = [],
        state = "offline";
      try {
        const reply = await fetch(api + "/run", {
          method: "POST",
          headers: { ...headers, "x-linkoteq-action": "public-discovery" },
          cache: "no-store",
          signal: ac.signal,
        });
        if (reply.status === 401 || reply.status === 403)
          throw Error(String(reply.status));
        if (reply.ok) {
          const response = await reply.json();
          state = response.state;
          if (state === "ready") items = researchItems(response.items);
        }
      } catch (e) {
        if (
          ac.signal.aborted ||
          (e instanceof Error && ["401", "403"].includes(e.message))
        )
          throw e;
      }
      if (ac.signal.aborted) return;
      const analysis = prepare(current, db, fa, items);
      const time = new Date().toISOString();
      const agent = items.length
        ? t(
            "Antigravity · public candidates, verify each source",
            "Antigravity · پیشنهادهای عمومی، منابع را بررسی کنید",
          )
        : t(
            "Reference list only · live search unavailable",
            "فقط فهرست اولیه · جست‌وجوی زنده فعال نیست",
          ) +
          " (" +
          state +
          ")";
      const merged: Draft = {
        ...current,
        ...analysis.draft,
        runAt: time,
        runSource: agent,
        research: JSON.stringify(items),
      };
      if (!validDraft(merged)) throw Error("size");
      stage(
        t("Building the ten-slide PowerPoint…", "ساخت پاورپوینت ده‌اسلایدی…"),
      );
      const slides = Array.from({ length: 10 }, (_, i) => ({
        title: merged["slide" + i + "title"] || String(i + 1),
        point: merged["slide" + i] || "",
        proof: merged["slide" + i + "proof"] || "",
        notes: merged["slide" + i + "notes"] || "",
      }));
      const bytes = await buildDeck(slides, fa, false);
      if (ac.signal.aborted) return;
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], {
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        }),
      );
      setLink(url);
      apply(merged, db);
      show({ analysis, agent, time });
    } catch (e) {
      const code = e instanceof Error ? e.message : "";
      if (!ac.signal.aborted)
        fail(
          code === "size"
            ? t(
                "Draft too large. Back up and shorten it first.",
                "پیش‌نویس بزرگ است. پشتیبان بگیرید و متن را کوتاه کنید.",
              )
            : t(
                "Could not complete the run. Existing fields are unchanged.",
                "اجرا تکمیل نشد. اطلاعات قبلی حفظ شد.",
              ) +
                " " +
                (/^[0-9]+$/.test(code) ? code : ""),
        );
    } finally {
      clearTimeout(timeout);
      controller.current = null;
      stage("");
      lock(false);
    }
  }
  return (
    <article className={css.runBox}>
      <div className={css.line}>
        <strong>{t("Business assessment", "ارزیابی تجاری")}</strong>
        {phase ? (
          <button
            type="button"
            onClick={() => {
              controller.current?.abort();
              fail(
                t(
                  "Stopped locally. A remote search may still finish.",
                  "اجرای محلی متوقف شد. جست‌وجوی بیرونی ممکن است ادامه یابد.",
                ),
              );
            }}
          >
            {t("Stop", "توقف")}
          </button>
        ) : (
          <button type="button" disabled={disabled} onClick={run}>
            Run GPT-11
          </button>
        )}
      </div>
      <p>
        {t(
          "Refresh weekly data, screen opportunities and build a private draft. For valuation, fill in Finance first. Financial inputs stay in your browser.",
          "داده‌های هفتگی تازه می‌شوند و فرصت‌ها و ارائهٔ خصوصی آماده می‌شوند. برای ارزش‌گذاری ابتدا بخش مالی را کامل کنید. محاسبات در مرورگر انجام می‌شود.",
        )}
      </p>
      {phase && <p role="status">{phase}</p>}
      {error && <p role="alert">{error}</p>}
      {result && link && (
        <>
          <p role="status">
            {t("Draft ready", "پیش‌نویس آماده است")} · <bdi>{result.time}</bdi>
          </p>
          <a download="Linkoteq-Investor-Draft.pptx" href={link}>
            {t("Download this run’s PowerPoint", "دانلود پاورپوینت این اجرا")}
          </a>
          <pre>{result.analysis.summary}</pre>
          <details open={!result.analysis.model}>
            <summary>
              {t(
                "Financial scenarios & implied valuation",
                "سناریوهای مالی و ارزش ضمنی",
              )}
            </summary>
            <pre>{result.analysis.outlook}</pre>
          </details>
          <p>{result.agent}</p>
          {[false, true].map((program) => (
            <details key={String(program)}>
              <summary>
                {program
                  ? t("Canadian programs", "حمایت‌های کانادا")
                  : t("Potential investors", "سرمایه‌گذاران پیشنهادی")}
              </summary>
              {result.analysis.items
                .filter((x) => x.program === program)
                .slice(0, 5)
                .map((x) => (
                  <p key={x.name}>
                    <a href={x.url} rel="noreferrer" target="_blank">
                      {x.name}
                    </a>{" "}
                    · {x.reason}
                  </p>
                ))}
            </details>
          ))}
          <p>
            {t(
              "Review before sharing. Use private JSON backup before leaving.",
              "پیش از ارائه بازبینی کنید. پیش از خروج پشتیبان خصوصی JSON بگیرید.",
            )}
          </p>
        </>
      )}
    </article>
  );
}
