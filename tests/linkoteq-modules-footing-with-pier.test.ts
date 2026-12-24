import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  calculateFootingWithPier,
  FOOTING_WITH_PIER_WORKBOOK_A32MAX,
  FOOTING_WITH_PIER_WORKBOOK_A33MAX,
  FOOTING_WITH_PIER_WORKBOOK_B32MAX,
  type FootingWithPierInput,
} from "../lib/linkoteq-modules/footing-with-pier.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

function assertClose(actual: number, expected: number, relTol = 1e-9, label = "") {
  const tol = relTol * Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)} > tol ${tol})`,
  );
}

test("reproduces Dmitri workbook rev A32MAX cached values within 1e-9", () => {
  const r = calculateFootingWithPier(FOOTING_WITH_PIER_WORKBOOK_A32MAX);

  // Geometric & embedment checks
  assert.equal(r.Pl, 2050, "Pl = D - Poff - Ft = 3200 - 350 - 800");
  assert.equal(r.d, 695, "d = Ft - cover - 30M = 800 - 75 - 30");
  assertClose(r.area, 14.4, 1e-9, "Footing plan area (3.6 * 4.0)");

  // Overburden & uniform loads (kPa)
  assertClose(r.w2_ULS, 63.0, 1e-9, "w2 (ULS) soil overburden");
  assertClose(r.w2_SLS, 50.4, 1e-9, "w2 (SLS) soil overburden");
  assertClose(r.w3_ULS, 24.0, 1e-9, "w3 (ULS) slab weight");
  assertClose(r.w3_SLS, 19.2, 1e-9, "w3 (SLS) slab weight");
  assertClose(r.wf_ULS, 111.14375, 1e-9, "wf (ULS) total overburden");
  assertClose(r.wf_SLS, 86.4625, 1e-9, "wf (SLS) total overburden");

  // Pier self-weight (kN)
  assertClose(r.pierWeight_ULS, 68.59759199999999, 1e-9, "pierWeight_ULS");
  assertClose(r.pierWeight_SLS, 48.998279999999994, 1e-9, "pierWeight_SLS");

  // Axial load at pier base & soil bearing pressures
  assertClose(r.Pf_ULS, 709.3429296325879, 1e-9, "Pf_ULS");
  assertClose(r.qNet_ULS, 49.25992566892972, 1e-9, "qNet_ULS (Pf/A)");
  assertClose(r.qTotal_ULS, 160.4036756689297, 1e-9, "qTotal_ULS");
  assertClose(r.totalPointLoad_ULS, 2309.8129296325878, 1e-9, "Point Load ULS");

  assertClose(r.qNet_SLS, 35.18566119209266, 1e-9, "qNet_SLS");
  assertClose(r.qTotal_SLS, 121.64816119209266, 1e-9, "qTotal_SLS");
  assertClose(r.totalPointLoad_SLS, 1751.7335211661343, 1e-9, "Point Load SLS");

  // Two-way punching shear per CSA A23.3 §13.3.4
  assert.equal(r.b0, 6812, "Critical perimeter b0");
  assertClose(r.betaC, 1.327944572748268, 1e-9, "Aspect ratio beta_c");
  assertClose(r.sizeEffect_s, 0.7669616519174042, 1e-9, "Size effect s");

  assertClose(r.vr_a, 1.3001617070292864, 1e-9, "vr_a (Clause 13.3.4.1a)");
  assertClose(r.vr_b, 1.6331416942904553, 1e-9, "vr_b (Clause 13.3.4.1b)");
  assertClose(r.vr_c, 1.3528747170377604, 1e-9, "vr_c (Clause 13.3.4.1c)");
  assertClose(r.vr, 1.3001617070292864, 1e-9, "Governing vr");
  assertClose(r.workbook_vf_literal, 0.10413137545986317, 1e-9, "Dmitri workbook literal vf");

  // True two-way shear stress vf = Vf / (b0 * d)
  assertClose(r.vf, 709342.9296325879 / (6812 * 695), 1e-9, "True vf");
  assert.ok(r.vf < r.vr, "Punching shear satisfied");

  // Trapezoidal flexure X
  assertClose(r.flexureX.ab, 1.367, 1e-9, "abx");
  assertClose(r.flexureX.centroidDist, 0.8095825242718447, 1e-9, "centroid x");
  assertClose(r.flexureX.Pf, 173.39616985277436, 1e-9, "Pf_x");
  assertClose(r.flexureX.Mf, 140.37850888847862, 1e-9, "Mf_x");
  assertClose(r.flexureX.AsMin, 1600, 1e-9, "AsMin_x");
  assertClose(r.flexureX.AsReq, 1600, 1e-9, "AsReq_x (governed by AsMin)");
  assertClose(r.flexureX.AsProv, 1666.6666666666667, 1e-9, "AsProv_x");
  assert.equal(r.flexureX.satisfied, true);

  // Trapezoidal flexure Y
  assertClose(r.flexureY.ab, 1.425, 1e-9, "aby");
  assertClose(r.flexureY.centroidDist, 0.8578929690998657, 1e-9, "centroid y");
  assertClose(r.flexureY.Pf, 156.7463149766761, 1e-9, "Pf_y");
  assertClose(r.flexureY.Mf, 134.47156155080341, 1e-9, "Mf_y");
  assertClose(r.flexureY.AsMin, 1600, 1e-9, "AsMin_y");
  assertClose(r.flexureY.AsReq, 1600, 1e-9, "AsReq_y (governed by AsMin)");
  assertClose(r.flexureY.AsProv, 1666.6666666666667, 1e-9, "AsProv_y");
  assert.equal(r.flexureY.satisfied, true);

  assert.equal(r.overallSatisfied, true, "Overall A32MAX verification");
});

test("evaluates workbook preset A33MAX cleanly", () => {
  const r = calculateFootingWithPier(FOOTING_WITH_PIER_WORKBOOK_A33MAX);

  assert.equal(r.area, 3.6 * 3.6);
  assert.equal(r.Pl, 2050);
  assert.equal(r.d, 695);
  // Pier volume: 0.866 * 0.650 * 2.050 * 24 * 1.4 = 38.8315 kN
  assertClose(r.pierWeight_ULS, 0.866 * 0.650 * 2.050 * 24 * 1.4, 1e-9, "pierWeight A33MAX");
  assert.ok(r.Pf_ULS > 1100, "Higher axial load");
  assert.ok(r.qTotal_ULS < 350, "ULS bearing satisfied");
  assert.ok(r.qTotal_SLS < 240, "SLS bearing satisfied");
  assert.ok(r.vf < r.vr, "Punching shear satisfied");
  assert.equal(r.overallSatisfied, true);
});

test("evaluates workbook preset B32MAX (shallow D=2400 mm, high axial load)", () => {
  const r = calculateFootingWithPier(FOOTING_WITH_PIER_WORKBOOK_B32MAX);

  assert.equal(r.Pl, 800, "Pl = 2400 - 800 - 800 = 800");
  assert.equal(r.area, 3.3 * 3.8);
  assert.ok(r.Pf_ULS > 1500, "High axial load Pf");
  assert.ok(r.qTotal_ULS < 350, "Bearing within limit");
  assert.ok(r.vf < r.vr, "Punching shear passes");
  assert.equal(r.overallSatisfied, true);
});

test("two-way punching shear clause sensitivity and size effect behavior", () => {
  const r = calculateFootingWithPier(FOOTING_WITH_PIER_WORKBOOK_A32MAX);

  // Check size effect factor
  const rThin = calculateFootingWithPier({
    ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
    Ft: 350, // d = 350 - 75 - 30 = 245 mm <= 300 mm
    D: 3200,
  });
  assert.equal(rThin.d, 245);
  assert.equal(rThin.sizeEffect_s, 1.0, "s = 1.0 for d <= 300 mm");

  // Check column location alpha_s: interior=4, edge=3, corner=2
  const rEdge = calculateFootingWithPier({
    ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
    columnLocation: "edge",
  });
  assert.equal(rEdge.alphaS, 3);
  assert.ok(rEdge.vr_b < r.vr_b, "Edge column reduces vr_b");

  const rCorner = calculateFootingWithPier({
    ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
    columnLocation: "corner",
  });
  assert.equal(rCorner.alphaS, 2);
  assert.ok(rCorner.vr_b < rEdge.vr_b, "Corner column further reduces vr_b");
});

test("flags out-of-bounds geometry and capacity exceedances", () => {
  // Bearing capacity failure
  const rOverloaded = calculateFootingWithPier({
    ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
    Lz: 5000, // 5000 kN axial force
  });
  assert.equal(rOverloaded.overallSatisfied, false);
  const ulsCheck = rOverloaded.checks.find((c) => c.id === "bearing-uls");
  assert.ok(ulsCheck && !ulsCheck.satisfied, "ULS bearing fails under extreme load");

  // Invalid geometry: Pier larger than footing
  assert.throws(
    () =>
      calculateFootingWithPier({
        ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
        Px: 4000,
        Fx: 3600,
      }),
    /smaller than footing dimensions/i,
  );

  // Invalid geometry: Negative pier length (D <= Poff + Ft)
  assert.throws(
    () =>
      calculateFootingWithPier({
        ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
        D: 1000,
        Ft: 800,
        Poff: 350,
      }),
    /Pier length Pl = D - Poff - Ft.*must be positive/i,
  );

  // Non-finite value
  assert.throws(
    () =>
      calculateFootingWithPier({
        ...FOOTING_WITH_PIER_WORKBOOK_A32MAX,
        Lz: Number.NaN,
      }),
    /must be finite numbers/i,
  );
});

test("footing-with-pier route enforces noindex, ModuleReadinessGuard, and application artwork", () => {
  const pagePath = join(root, "app/knowledge/linkoteq-modules/footing-with-pier/page.tsx");
  assert.ok(existsSync(pagePath), "Missing page.tsx");
  const content = readFileSync(pagePath, "utf8");
  assert.match(content, /robots\s*:\s*\{\s*index\s*:\s*false\s*,\s*follow\s*:\s*false\s*\}/);
  assert.match(content, /ModuleReadinessGuard/);
  assert.match(content, /slug="footing-with-pier"/);

  const appImgPath = join(root, "public/images/linkoteq-modules/footing-with-pier-application.svg");
  assert.ok(existsSync(appImgPath), "Missing application illustration SVG");
  const svgContent = readFileSync(appImgPath, "utf8");
  assert.match(svgContent, /width="1200"/);
  assert.match(svgContent, /height="675"/);
});
