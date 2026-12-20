import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  BRACKET_CORBEL_COLUMN_EXAMPLE,
  BRACKET_CORBEL_WORKBOOK_EXAMPLE,
  calculateBracketCorbel,
  type CorbelInput,
} from "../lib/linkoteq-modules/bracket-corbel.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

function assertClose(actual: number, expected: number, relTol = 1e-9, label = "") {
  const tol = relTol * Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)} > tol ${tol})`,
  );
}

test("reproduces ACI 318M-11 workbook v0.03 cached values within 1e-9", () => {
  const r = calculateBracketCorbel(BRACKET_CORBEL_WORKBOOK_EXAMPLE);

  assert.equal(r.d, 90);
  assertClose(r.avOverD, 84.7 / 90, 1e-9, "av/d");
  assert.equal(r.scopeStatus, "shear-friction-applicable");
  assert.equal(r.withinShearFrictionScope, true);
  assert.equal(r.h1Min, 45);
  assert.equal(r.h1Satisfied, true);
  assertClose(r.NucMin, 28, 1e-9, "NucMin");
  assertClose(r.NucDesign, 32, 1e-9, "NucDesign");
  assert.equal(r.minNucApplied, false);
  assertClose(r.Mu, 12.818, 1e-9, "Mu");

  assertClose(r.mu, 1.0, 1e-9, "mu");
  assert.equal(r.shearCapBranch, "normalweight-monolithic-or-roughened");
  assertClose(r.phiVnMaxLimit1, 607.5, 1e-9, "phiVnMaxLimit1");
  assertClose(r.phiVnMaxLimit2, 465.75, 1e-9, "phiVnMaxLimit2");
  assertClose(r.phiVnMaxLimit3 ?? -1, 742.5, 1e-9, "phiVnMaxLimit3");
  assertClose(r.phiVnMax, 465.75, 1e-9, "phiVnMax");
  assertClose(r.Avf, 444.44444444444446, 1e-9, "Avf");

  // Both simplified (cell F28) and exact Whitney (cell O28) match workbook cached values
  assertClose(r.afSimplified09d, 502.3711542230061, 1e-9, "afSimplified09d");
  assertClose(r.afExactWhitney ?? -1, 465.34374334347115, 1e-9, "afExactWhitney");
  assertClose(r.Af, 502.3711542230061, 1e-9, "Af (simplified mode)");

  assertClose(r.An, 101.58730158730158, 1e-9, "An");
  assertClose(r.ascFlexurePlusTension, 603.9584558103077, 1e-9, "Af + An");
  assertClose(r.ascShearFrictionPlusTension, 397.88359788359787, 1e-9, "2/3 Avf + An");
  assertClose(r.ascMin, 385.7142857142857, 1e-9, "Asc,min");
  assertClose(r.Asc, 603.9584558103077, 1e-9, "Asc");
  assert.equal(r.governingAscBranch, "flexure-plus-tension");
  assert.equal(r.primaryBarCount, 8);

  assertClose(r.Ah, 251.18557711150305, 1e-9, "Ah");
  assertClose(r.tieDistributionDepth, 60, 1e-9, "(2/3)d");
  assert.equal(r.tieSetCount, 2);

  assert.equal(r.bearingArea, 6000);
  assertClose(r.phiPnb, 149.175, 1e-9, "phiPnb");
  assert.ok(r.checks.every((c) => c.satisfied), "All workbook checks should be satisfied");
});

test("independent column corbel benchmark satisfies exact Whitney flexural equilibrium", () => {
  const r = calculateBracketCorbel(BRACKET_CORBEL_COLUMN_EXAMPLE);

  assert.equal(r.d, 450);
  assertClose(r.avOverD, 200 / 450, 1e-9, "av/d");
  assertClose(r.Mu, 76.0, 1e-9, "Mu");
  assertClose(r.mu, 1.4, 1e-9, "mu");
  assertClose(r.phiVnMax, 720.5625, 1e-9, "phiVnMax");
  assertClose(r.Avf, 360000 / (0.75 * 420 * 1.4), 1e-9, "Avf");
  assertClose(r.An, 80000 / (0.75 * 420), 1e-9, "An");
  assertClose(r.ascMin, 525, 1e-9, "ascMin");
  assertClose(r.phiPnb, 725.15625, 1e-9, "phiPnb");

  // Exact rectangular stress-block equilibrium check: phi * Af * fy * (d - a/2) = Mu
  assert.ok(r.afExactWhitney !== null && r.whitneyDepthA !== null);
  const phiMn =
    (r.phi * r.afExactWhitney * BRACKET_CORBEL_COLUMN_EXAMPLE.fy * (r.d - r.whitneyDepthA / 2)) /
    1e6;
  assertClose(phiMn, r.Mu, 1e-9, "Whitney equilibrium phi*Mn == Mu");

  // Horizontal force equilibrium C = T: 0.85 * fc * bw * a == Af * fy
  const C = 0.85 * BRACKET_CORBEL_COLUMN_EXAMPLE.fc * BRACKET_CORBEL_COLUMN_EXAMPLE.bw * r.whitneyDepthA;
  const T = r.afExactWhitney * BRACKET_CORBEL_COLUMN_EXAMPLE.fy;
  assertClose(C, T, 1e-9, "Whitney C == T");

  // For this case Af + An = 803.666 mm² > (2/3)*Avf + An = 798.186 mm² -> flexure-plus-tension governs
  assert.equal(r.governingAscBranch, "flexure-plus-tension");
  assertClose(r.Asc, r.afExactWhitney + r.An, 1e-9, "Asc flexure-plus-tension branch");

  // Short-span roughened corbel exercises the shear-friction-plus-tension governing branch
  const rSf = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    av: 120,
    surface: "roughened",
  });
  assert.equal(rSf.governingAscBranch, "shear-friction-plus-tension");
  assertClose(rSf.Asc, (2 / 3) * rSf.Avf + rSf.An, 1e-9, "Asc shear-friction branch");
});

test("switches shear-friction cap and mu across all four surfaces and lightweight concrete", () => {
  const base: CorbelInput = { ...BRACKET_CORBEL_COLUMN_EXAMPLE, fc: 40, lambda: 1.0 };

  const mono = calculateBracketCorbel({ ...base, surface: "monolithic" });
  const rough = calculateBracketCorbel({ ...base, surface: "roughened" });
  const smooth = calculateBracketCorbel({ ...base, surface: "not-roughened" });
  const steel = calculateBracketCorbel({ ...base, surface: "steel-anchored" });
  const lightweight = calculateBracketCorbel({ ...base, surface: "monolithic", lambda: 0.75 });

  assertClose(mono.mu, 1.4, 1e-9);
  assertClose(rough.mu, 1.0, 1e-9);
  assertClose(smooth.mu, 0.6, 1e-9);
  assertClose(steel.mu, 0.7, 1e-9);
  assertClose(lightweight.mu, 1.05, 1e-9);

  assert.equal(mono.shearCapBranch, "normalweight-monolithic-or-roughened");
  assert.equal(rough.shearCapBranch, "normalweight-monolithic-or-roughened");
  assert.equal(smooth.shearCapBranch, "normalweight-other-surface");
  assert.equal(steel.shearCapBranch, "normalweight-other-surface");
  assert.equal(lightweight.shearCapBranch, "lightweight-corbel");

  // Normalweight other surfaces: min(0.2*40=8, 5.5) = 5.5 MPa -> 0.75 * 5.5 * 350 * 450 / 1000 = 649.6875 kN
  assertClose(smooth.phiVnMax, 649.6875, 1e-9, "smooth cap");
  assertClose(steel.phiVnMax, 649.6875, 1e-9, "steel cap");
  assert.equal(smooth.phiVnMaxLimit3, null);

  // Lightweight corbel (ACI 318M-11 §11.8.3.2.2 / 318-19 §16.5.2.5):
  // av/d = 200/450 = 4/9 -> min((0.2 - 0.07*4/9)*40 = 6.7555..., 5.5 - 1.9*4/9 = 4.6555...) = 4.6555555... MPa
  // phi*Vn,max = 0.75 * (5.5 - 1.9 * 200 / 450) * 350 * 450 / 1000 = 549.9375 kN
  assertClose(lightweight.phiVnMax, 549.9375, 1e-9, "lightweight av/d-dependent cap");

  // At av/d = 1.0, lightweight stress limit drops to min(0.13*40=5.2, 5.5 - 1.9=3.6) = 3.6 MPa
  const lwAtOne = calculateBracketCorbel({ ...base, surface: "monolithic", lambda: 0.75, av: 450 });
  assertClose(lwAtOne.phiVnMax, (0.75 * 3.6 * 350 * 450) / 1000, 1e-9, "lightweight cap at av/d=1.0");
});

test("exercises minimum reinforcement governing branch and minimum Nuc = 0.2*Vu toggle", () => {
  const lightlyLoaded = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    Vu: 80,
    Nuc: 0,
    enforceMinNuc: true,
  });

  assert.equal(lightlyLoaded.minNucApplied, true);
  assertClose(lightlyLoaded.NucDesign, 16, 1e-9, "NucDesign raised to 0.2*Vu");
  assert.equal(lightlyLoaded.governingAscBranch, "minimum-reinforcement");
  assertClose(lightlyLoaded.Asc, 525, 1e-9, "Asc == ascMin");
  assert.ok(lightlyLoaded.warnings.some((w) => /0\.2·Vu/.test(w)));

  const override = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    Vu: 80,
    Nuc: 0,
    enforceMinNuc: false,
  });
  assert.equal(override.minNucApplied, false);
  assert.equal(override.NucDesign, 0);
  assert.equal(override.An, 0);
  assert.ok(override.warnings.some((w) => /Special detailing/.test(w)));
});

test("caps fyt at 420 MPa for shear-friction Avf", () => {
  const r = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    fyt: 500,
  });
  assert.equal(r.fytCapped, true);
  assert.equal(r.fytShearFrictionEff, 420);
  assert.ok(r.warnings.some((w) => /capped at 420 MPa/.test(w)));
});

test("flags out-of-scope geometry and loads (av/d > 1, av/d > 2, Nuc > Vu, h1 < 0.5d)", () => {
  const stmAv = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    av: 600, // av/d = 600/450 = 1.333
  });
  assert.equal(stmAv.scopeStatus, "strut-and-tie-required");
  assert.equal(stmAv.withinShearFrictionScope, false);
  assert.equal(stmAv.checks.find((c) => c.id === "av-over-d")?.satisfied, false);

  const cantAv = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    av: 1000, // av/d = 2.222
  });
  assert.equal(cantAv.scopeStatus, "cantilever-beam-required");
  assert.equal(cantAv.withinShearFrictionScope, false);

  const highNuc = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    Vu: 200,
    Nuc: 250,
  });
  assert.equal(highNuc.scopeStatus, "strut-and-tie-required");
  assert.equal(highNuc.withinShearFrictionScope, false);
  assert.equal(highNuc.checks.find((c) => c.id === "nuc-limit")?.satisfied, false);

  const shallowTip = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    h1: 200, // < 0.5 * 450 = 225
  });
  assert.equal(shallowTip.h1Satisfied, false);
  assert.equal(shallowTip.withinShearFrictionScope, false);
  assert.equal(shallowTip.checks.find((c) => c.id === "outer-depth")?.satisfied, false);
});

test("detects shear-friction cap exceedance, bearing failure, and flexural crushing in checks", () => {
  const overloaded = calculateBracketCorbel({
    ...BRACKET_CORBEL_WORKBOOK_EXAMPLE,
    Vu: 900,
    Nuc: 200,
    flexureMethod: "exact-whitney",
  });
  assert.equal(overloaded.checks.find((c) => c.id === "shear-friction-cap")?.satisfied, false);
  assert.equal(overloaded.checks.find((c) => c.id === "concrete-bearing")?.satisfied, false);

  // Role 6 F2 repro: within shear-friction scope and bearing, but flexural compression block crushes
  const crushed = calculateBracketCorbel({
    ...BRACKET_CORBEL_COLUMN_EXAMPLE,
    h: 220,
    h1: 60,
    bw: 300,
    clearCover: 120,
    primaryBarDia: 10,
    av: 95,
    Vu: 80,
    Nuc: 80,
    fc: 20,
    bearingWidth: 300,
    bearingLength: 300,
    flexureMethod: "exact-whitney",
  });
  assert.equal(crushed.withinShearFrictionScope, true);
  assert.equal(crushed.flexureCompressionCrushing, true);
  assert.equal(crushed.afExactWhitney, null);
  assert.equal(crushed.checks.find((c) => c.id === "flexural-compression-block")?.satisfied, false);
  assert.equal(crushed.checks.every((c) => c.satisfied), false);
  assert.ok(crushed.warnings.some((w) => /compression block capacity/.test(w)));
});

test("rejects invalid, non-finite, or physically impossible inputs", () => {
  const badCases: Partial<CorbelInput>[] = [
    { h: 0 },
    { h: -100 },
    { h1: 600 }, // h1 > h (500)
    { clearCover: 495 }, // d <= 0
    { bw: Number.NaN },
    { Vu: Number.POSITIVE_INFINITY },
    { Nuc: -5 },
    { lambda: 0.7 },
    { lambda: 1.05 },
    { tieLegs: 1.5 },
    { tieLegs: 0 },
    { bearingWidth: 0 },
  ];

  for (const patch of badCases) {
    assert.throws(
      () => calculateBracketCorbel({ ...BRACKET_CORBEL_COLUMN_EXAMPLE, ...patch }),
      /must be|cannot exceed|between|Unsupported/i,
      `Expected throw for ${JSON.stringify(patch)}`,
    );
  }
});

test("bracket-corbel route enforces noindex, ModuleReadinessGuard, and application artwork", () => {
  const pagePath = join(root, "app/knowledge/linkoteq-modules/bracket-corbel/page.tsx");
  const uiPath = join(root, "app/knowledge/linkoteq-modules/bracket-corbel/corbel.tsx");
  const svgPath = join(root, "public/images/linkoteq-modules/bracket-corbel-application.svg");
  const docPath = join(root, "docs/learning/linkoteq-modules/bracket-corbel.md");

  assert.ok(existsSync(pagePath), "Missing bracket-corbel/page.tsx");
  assert.ok(existsSync(uiPath), "Missing bracket-corbel/corbel.tsx");
  assert.ok(existsSync(svgPath), "Missing bracket-corbel-application.svg");
  assert.ok(existsSync(docPath), "Missing docs/learning/linkoteq-modules/bracket-corbel.md");

  const page = readFileSync(pagePath, "utf8");
  const ui = readFileSync(uiPath, "utf8");
  assert.match(page, /robots\s*:\s*\{\s*index\s*:\s*false\s*,\s*follow\s*:\s*false\s*\}/);
  assert.match(page, /ModuleReadinessGuard/);
  assert.match(page, /ModuleIdentity/);
  assert.match(ui, /<svg/);
  assert.match(ui, /Not approved for professional engineering use/i);
});
