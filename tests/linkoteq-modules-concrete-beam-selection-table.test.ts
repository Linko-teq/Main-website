import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateConcreteBeamCandidate,
  calculateConcreteBeamSelectionTable,
  DEFAULT_CONCRETE_BEAM_CANDIDATES,
  DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
  validateConcreteBeamSelectionInputs,
  type ConcreteBeamCandidateInput,
  type ConcreteBeamSelectionTableInputs,
  type ConcreteStandard,
} from "../lib/linkoteq-modules/concrete-beam-selection-table.ts";

test("Concrete Beam Selection Table: validates default CSA A23.3:19 candidate B3 within 1e-9 tolerance", () => {
  const inputs: ConcreteBeamSelectionTableInputs = {
    ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
    standard: "CSA_A23_3_19",
  };

  const candidateB3: ConcreteBeamCandidateInput = {
    id: "B3",
    label: "Span 6.0m × Trib 4.0m (350×600)",
    spanM: 6.0,
    tributaryWidthM: 4.0,
    beamWidthMm: 350,
    beamDepthMm: 600,
  };

  const res = calculateConcreteBeamCandidate(inputs, candidateB3);

  // Self weight: 24.0 * 0.35 * 0.60 = 5.04 kN/m
  const expectedSw = 24.0 * 0.35 * 0.6;
  assert.ok(Math.abs(res.selfWeightKnPerM - expectedSw) < 1e-9);

  // Service Dead: 1.5 * 4.0 + 5.04 = 11.04 kN/m
  const expectedSd = 1.5 * 4.0 + expectedSw;
  assert.ok(Math.abs(res.serviceDeadLoadKnPerM - expectedSd) < 1e-9);

  // Service Live: 2.4 * 4.0 = 9.6 kN/m
  const expectedSl = 2.4 * 4.0;
  assert.ok(Math.abs(res.serviceLiveLoadKnPerM - expectedSl) < 1e-9);

  // CSA Factored UDL: 1.25 * 11.04 + 1.50 * 9.6 = 13.80 + 14.40 = 28.20 kN/m
  const expectedWu = 1.25 * expectedSd + 1.5 * expectedSl;
  assert.ok(Math.abs(res.factoredLoadKnPerM - expectedWu) < 1e-9);

  // Factored Moment: 28.20 * 6^2 / 8 = 126.90 kN·m
  const expectedMu = (expectedWu * 6.0 ** 2) / 8;
  assert.ok(Math.abs(res.factoredMomentKnm - expectedMu) < 1e-9);

  // Effective depth: 600 - 40 (cover) - 10 (stirrup) - 25/2 (db/2) = 537.5 mm
  assert.equal(res.effectiveDepthMm, 537.5);

  // Section status must be PASS with ductile strain and single-layer fit
  assert.equal(res.fitsInSingleLayer, true);
  assert.equal(res.isDuctile, true);
  assert.equal(res.status, "PASS");
  assert.ok(res.governingUtilizationRatio <= 1.0);
});

test("Concrete Beam Selection Table: validates ACI 318-19 load combination and flexural capacity within 1e-9 tolerance", () => {
  const inputs: ConcreteBeamSelectionTableInputs = {
    ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
    standard: "ACI_318_19",
    fcMpa: 28,
    fyMpa: 420,
    fytMpa: 420,
    superimposedDeadLoadKpa: 2.0,
    liveLoadKpa: 3.0,
  };

  const candidate: ConcreteBeamCandidateInput = {
    id: "ACI_T1",
    label: "ACI Test Beam 5m (300×500)",
    spanM: 5.0,
    tributaryWidthM: 3.0,
    beamWidthMm: 300,
    beamDepthMm: 500,
  };

  const res = calculateConcreteBeamCandidate(inputs, candidate);

  // Self-weight: 24 * 0.3 * 0.5 = 3.6 kN/m
  // Service Dead: 2.0 * 3.0 + 3.6 = 9.6 kN/m
  // Service Live: 3.0 * 3.0 = 9.0 kN/m
  // ACI Factored UDL: 1.2 * 9.6 + 1.6 * 9.0 = 11.52 + 14.40 = 25.92 kN/m
  const expectedWu = 1.2 * (2.0 * 3.0 + 3.6) + 1.6 * (3.0 * 3.0);
  assert.ok(Math.abs(res.factoredLoadKnPerM - expectedWu) < 1e-9);

  // Factored moment: 25.92 * 5^2 / 8 = 81.0 kN·m
  const expectedMu = (expectedWu * 5.0 ** 2) / 8;
  assert.ok(Math.abs(res.factoredMomentKnm - expectedMu) < 1e-9);

  // Critical shear at d = 500 - 40 - 10 - 12.5 = 437.5 mm
  // Vu_crit = 25.92 * (5/2 - 0.4375) = 25.92 * 2.0625 = 53.46 kN
  const expectedVuCrit = expectedWu * (2.5 - 0.4375);
  assert.ok(Math.abs(res.factoredShearCriticalKn - expectedVuCrit) < 1e-9);

  // Capacity check
  assert.ok(res.factoredMomentResistanceKnm > res.factoredMomentKnm);
  assert.ok(res.flexuralUtilizationRatio < 1.0);
  assert.equal(res.status, "PASS");
});

test("Concrete Beam Selection Table: detects bar fit failure when tension bars cannot fit across narrow web", () => {
  const inputs: ConcreteBeamSelectionTableInputs = {
    ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
    coverMm: 40,
    stirrupDiameterMm: 10,
    barDiameterMm: 32,
    aggregateSizeMm: 20,
  };

  // Heavy load on narrow 200mm beam forcing multiple large bars
  const narrowCandidate: ConcreteBeamCandidateInput = {
    id: "NARROW_FAIL",
    label: "Narrow beam with high moment",
    spanM: 8.0,
    tributaryWidthM: 6.0,
    beamWidthMm: 200, // too narrow for 4x32mm bars
    beamDepthMm: 600,
  };

  const res = calculateConcreteBeamCandidate(inputs, narrowCandidate);

  // Available clear space: 200 - 2*(40+10) = 100 mm. For >= 3 bars of 32mm, 100 - 3*32 = 4 mm clear space < 32 mm
  assert.equal(res.fitsInSingleLayer, false);
  assert.equal(res.status, "FAIL_BAR_FIT");
  assert.match(res.recommendation, /clear spacing/i);
});

test("Concrete Beam Selection Table: calculates Bischoff effective stiffness and service deflection correctly", () => {
  const inputs: ConcreteBeamSelectionTableInputs = {
    ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
    standard: "CSA_A23_3_19",
    fcMpa: 30,
    liveLoadKpa: 4.0,
    deflectionLimitRatio: 480,
  };

  const candidate: ConcreteBeamCandidateInput = {
    id: "DEFL_TEST",
    label: "Flexible Span 7m (300×450)",
    spanM: 7.0,
    tributaryWidthM: 3.5,
    beamWidthMm: 300,
    beamDepthMm: 450,
  };

  const res = calculateConcreteBeamCandidate(inputs, candidate);

  // Gross inertia: 300 * 450^3 / 12 = 2.278125e9 mm4
  const expectedIg = (300 * 450 ** 3) / 12;
  assert.ok(Math.abs(res.grossInertiaMm4 - expectedIg) < 1e-9);

  // Cracked inertia must be strictly positive and less than gross inertia
  assert.ok(res.crackedInertiaMm4 > 0);
  assert.ok(res.crackedInertiaMm4 < res.grossInertiaMm4);

  // Effective inertia must be bounded between Icr and Ig
  assert.ok(res.effectiveInertiaMm4 >= res.crackedInertiaMm4);
  assert.ok(res.effectiveInertiaMm4 <= res.grossInertiaMm4);

  // Deflection limit: 7000 / 480 = 14.583 mm
  const expectedLimit = 7000 / 480;
  assert.ok(Math.abs(res.deflectionLimitMm - expectedLimit) < 1e-9);
});

test("Concrete Beam Selection Table: batch table execution returns complete summary and pass counts", () => {
  const inputs: ConcreteBeamSelectionTableInputs = {
    ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
    standard: "CSA_A23_3_19",
  };

  const output = calculateConcreteBeamSelectionTable(inputs);

  assert.equal(output.totalCandidates, DEFAULT_CONCRETE_BEAM_CANDIDATES.length);
  assert.ok(output.passCount > 0);
  assert.equal(output.results.length, DEFAULT_CONCRETE_BEAM_CANDIDATES.length);
  assert.match(output.standardTitle, /CSA A23\.3/);
  assert.match(output.summary, /beam candidates satisfy/);
});

test("Concrete Beam Selection Table: rejects invalid or out-of-range inputs with explicit errors", () => {
  // Test invalid standard
  assert.throws(
    () =>
      validateConcreteBeamSelectionInputs({
        ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
        standard: "INVALID_CODE" as unknown as ConcreteStandard,
      }),
    /Unsupported standard/
  );

  // Test fc out of range
  assert.throws(
    () =>
      validateConcreteBeamSelectionInputs({
        ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
        fcMpa: 10, // min is 20
      }),
    /fcMpa \(10\) is outside permitted range/
  );

  // Test empty candidates
  assert.throws(
    () =>
      validateConcreteBeamSelectionInputs({
        ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
        candidates: [],
      }),
    /must contain at least one candidate beam/
  );

  // Test beamDepthMm out of range (< 200 mm)
  assert.throws(
    () =>
      validateConcreteBeamSelectionInputs({
        ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
        candidates: [
          {
            id: "SHALLOW_RANGE",
            label: "Too shallow",
            spanM: 4.0,
            tributaryWidthM: 3.0,
            beamWidthMm: 250,
            beamDepthMm: 150,
          },
        ],
      }),
    /Candidate field beamDepthMm \(row SHALLOW_RANGE\) \(150\) is outside permitted range/
  );

  // Test effective depth d <= 100 mm with valid depth 200mm but heavy cover and large bars
  assert.throws(
    () =>
      validateConcreteBeamSelectionInputs({
        ...DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
        coverMm: 80,
        stirrupDiameterMm: 20,
        barDiameterMm: 45, // d = 200 - 80 - 20 - 22.5 = 77.5 mm <= 100
        candidates: [
          {
            id: "SHALLOW_EFF",
            label: "Effective depth too small",
            spanM: 4.0,
            tributaryWidthM: 3.0,
            beamWidthMm: 250,
            beamDepthMm: 200,
          },
        ],
      }),
    /Effective depth d for candidate SHALLOW_EFF \(77\.5 mm\) is too small/
  );
});
