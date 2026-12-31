import test from "node:test";
import assert from "node:assert/strict";
import {
  upgradePitch,
  inventory,
  story,
  validFrames,
} from "../lib/command-center/accounting/investor-story.ts";
import {
  aggregateInvoices,
  closedMonth,
} from "../lib/command-center/accounting/invoice-evidence.ts";
import { prepare } from "../lib/command-center/accounting/run-investor.ts";
import { buildDeck } from "../app/admin/access-manager/fundraisingFiles.ts";
import { unzipSync, strFromU8 } from "fflate";
const db = {
  today: "2026-12-30",
  leads: [],
  report: {
    start: "2026-12-19",
    end: "2026-12-25",
    stale: false,
    values: ["activeUsers", "sessions", "engagedSessions", "keyEvents"].map(
      (key, i) => ({
        key,
        current: [20, 50, 25, 0][i],
        previous: [10, 32, 14, 0][i],
      }),
    ),
  },
};
const cat = {
  synchronization: "live",
  products: [{ id: "workbook:1" }, { id: "module:1", lifecycle: "Beta" }],
  reconciliation: {
    upstreamComplete: true,
    workbooks: 1,
    classifiedWebsite: 1,
  },
};
const facts = { inventory: inventory(cat) };
test("Catalog counts require a complete live snapshot", () => {
  assert.equal(facts.inventory.beta, 1);
  assert.equal(inventory({ ...cat, synchronization: "stale" }), undefined);
  assert.equal(inventory({ ...cat, products: [] }), undefined);
});
test("An incomplete run produces substantiated background, not an investment ask", async () => {
  for (const fa of [false, true]) {
    const { frames, needs } = story({}, db, fa, facts);
    assert.equal(needs.length, 3);
    assert.ok(validFrames(frames));
    assert.match(frames[5].proof, /50\.0[%٪]/);
    assert.match(frames[5].proof, / 0 |0 رویداد/);
    assert.match(frames[7].notes, /5413/);
    const parts = unzipSync(await buildDeck(frames, fa, false));
    assert.match(
      strFromU8(parts["ppt/slides/slide6.xml"]),
      fa ? /10 ← 20/ : /10 → 20/,
    );
    frames[2].proof = "Draft · verify";
    assert.equal(validFrames(frames), false);
    frames[2].proof = "";
    assert.equal(validFrames(frames), false);
  }
});
test("Missing or expired GA4 clears old evidence even when a title was edited", () => {
  const a = prepare({}, db, false);
  const b = prepare(
    { ...a.draft, slide5title: "Manual title" },
    { ...db, report: { ...db.report, stale: true } },
    false,
  );
  assert.equal(b.draft.slide5title, undefined);
  assert.doesNotMatch(b.draft.slide5notes, /activeUsers/);
  assert.doesNotMatch(b.draft.slide5proof, /50\.0[%٪]/);
});
test("Financing requires a basis, team and quantified milestone", () => {
  const inputs = {
    teamBio: "Synthetic founder with test experience",
    teamRef: "Example bio",
    roundStage: "Seed",
    raise: "50000",
    fundUse: "Product trials",
    roundTarget: "25 trials in 6 months",
    modelRef: "Scenario test",
    price: "100",
    accounts: "10",
    adds: "1",
    churn: "0",
    margin: "80",
    cash: "100",
    opex: "500",
  };
  const r = story(inputs, db, false, facts);
  assert.ok(validFrames(r.frames));
  assert.equal(r.needs.length, 0);
  assert.match(r.frames[9].point, /26,400/);
  assert.match(r.frames[11].notes, /200,000/);
  assert.equal(
    story({ ...inputs, modelRef: "" }, db, false, facts).needs.length,
    1,
  );
});
test("Billing excludes drafts and rejects duplicates, currency mismatches and partial periods", () => {
  const day = "2027-01-05";
  assert.equal(closedMonth(day).start, "2026-12-01");
  const invoice = {
    id: "a",
    invoiceDate: "2026-12-10",
    total: { value: "27.17", currency: { code: "CAD" } },
    status: "PAID",
  };
  const page = {
    pageInfo: { totalPages: 1, currentPage: 1, totalCount: 2 },
    edges: [
      { node: invoice },
      { node: { ...invoice, id: "b", status: "DRAFT" } },
    ],
  };
  assert.deepEqual(aggregateInvoices(page, day), {
    month: "2026-12",
    count: 1,
    cents: 2717,
  });
  assert.equal(
    aggregateInvoices(
      { ...page, pageInfo: { ...page.pageInfo, totalPages: 2 } },
      day,
    ),
    null,
  );
  assert.equal(
    aggregateInvoices({ ...page, edges: [page.edges[0], page.edges[0]] }, day),
    null,
  );
  invoice.total.currency.code = "USD";
  assert.equal(aggregateInvoices(page, day), null);
});

test("A reconciled plan can support the ask without inventing revenue", () => {
  const a = {
    raise: "10000",
    horizon: "12",
    budgetBasis: "Synthetic test plan for a new team",
    hireBudget: "7000",
    founderBudget: "0",
    supportBudget: "0",
    infraBudget: "1000",
    pilotBudget: "1000",
    reserveBudget: "1000",
  };
  const r = story(a, db, false, facts);
  assert.match(r.frames[11].notes, /12-month/);
  assert.equal(r.needs.length, 2);
  assert.equal(
    story({ ...a, raise: "9999" }, db, false, facts).needs.length,
    3,
  );
  assert.equal(
    story({ ...a, founderBudget: "" }, db, false, facts).needs.length,
    3,
  );
});

test("Persian milestone digits work for funding rounds", () => {
  const x = story(
    {
      raise: "100",
      roundStage: "پیش‌بذری",
      fundUse: "توسعه محصول و آزمون",
      roundTarget: "۱۰ دفتر تا ماه ۱۸",
    },
    db,
    true,
    facts,
  );
  assert.match(x.frames[11].point, /CAD 100/);
});

test("Legacy backups retain edits, move team and ask once and allow fresh metrics", () => {
  const d = upgradePitch({
    slide8: "Owner",
    slide9notes: "Target",
    slide7: "Old",
    generated_slide7: "Old",
    slide4title: "Competitors",
    teamBio: "kept",
  });
  assert.deepEqual(d, {
    slide10: "Owner",
    slide11notes: "Target",
    slide6title: "Competitors",
    teamBio: "kept",
    pitchSchema: "12",
  });
  assert.deepEqual(upgradePitch(d), d);
});
test("Both languages export twelve linked slides and notes with a separate scenario", async () => {
  for (const fa of [false, true]) {
    const { frames } = story({}, db, fa, facts);
    assert.equal(frames.length, 12);
    assert.match(frames[7].notes, /541330/);
    assert.match(frames[9].point, /157,500/);
    assert.match(frames[9].point, /210,000/);
    const z = unzipSync(await buildDeck(frames, fa, false));
    const ids = [
      ...strFromU8(z["ppt/presentation.xml"]).matchAll(
        /<p:sldId id="(\d+)" r:id="(rId\d+)"/g,
      ),
    ];
    assert.equal(new Set(ids.map((m) => m[1])).size, 12);
    const rels = strFromU8(z["ppt/_rels/presentation.xml.rels"]);
    ids.forEach((m, i) => {
      const name = "slides/slide" + (i + 1) + ".xml";
      assert.ok(
        rels.includes(
          'Id="' +
            m[2] +
            '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="' +
            name +
            '"',
        ),
      );
      for (const path of [
        "ppt/" + name,
        "ppt/notesSlides/notesSlide" + (i + 1) + ".xml",
      ]) {
        assert.ok(z[path]);
        assert.ok(
          strFromU8(z["[Content_Types].xml"]).includes(
            'PartName="/' + path + '"',
          ),
        );
      }
    });
  }
});
