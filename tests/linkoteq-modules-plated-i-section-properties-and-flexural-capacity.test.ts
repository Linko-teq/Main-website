import assert from "node:assert/strict";
import test from "node:test";

import {
  calculatePlatedISection,
  PLATED_I_SECTION_BENCHMARKS,
  type PlatedISectionInput,
} from "../lib/linkoteq-modules/plated-i-section-properties-and-flexural-capacity.ts";

function relError(actual: number, expected: number): number {
  if (expected === 0) return Math.abs(actual);
  return Math.abs(actual - expected) / Math.abs(expected);
}

test("Benchmark Parity: 100% exact parity across all 5 Halcrow Yolles benchmarks from PLATED-I-SECTION.xls", () => {
  for (const bm of PLATED_I_SECTION_BENCHMARKS) {
    const result = calculatePlatedISection(bm.input);
    const exp = bm.expected;

    // Cross-sectional geometry
    assert.ok(
      relError(result.crossSection.totalAreaAtotMm2, exp.totalAreaMm2) < 1e-4,
      `${bm.benchmarkId}: Area error (actual ${result.crossSection.totalAreaAtotMm2}, expected ${exp.totalAreaMm2})`
    );
    assert.ok(
      relError(result.crossSection.momentOfInertiaIx10e6Mm4, exp.Ix10e6Mm4) < 1e-4,
      `${bm.benchmarkId}: Ix error (actual ${result.crossSection.momentOfInertiaIx10e6Mm4}, expected ${exp.Ix10e6Mm4})`
    );
    assert.ok(
      relError(result.crossSection.elasticModulusSx10e3Mm3, exp.Sx10e3Mm3) < 1e-4,
      `${bm.benchmarkId}: Sx error (actual ${result.crossSection.elasticModulusSx10e3Mm3}, expected ${exp.Sx10e3Mm3})`
    );
    assert.ok(
      relError(result.crossSection.plasticModulusZx10e3Mm3, exp.Zx10e3Mm3) < 1e-4,
      `${bm.benchmarkId}: Zx error (actual ${result.crossSection.plasticModulusZx10e3Mm3}, expected ${exp.Zx10e3Mm3})`
    );
    assert.ok(
      relError(result.crossSection.momentOfInertiaIy10e6Mm4, exp.Iy10e6Mm4) < 1e-4,
      `${bm.benchmarkId}: Iy error (actual ${result.crossSection.momentOfInertiaIy10e6Mm4}, expected ${exp.Iy10e6Mm4})`
    );
    assert.ok(
      relError(result.crossSection.elasticModulusSy10e3Mm3, exp.Sy10e3Mm3) < 1e-4,
      `${bm.benchmarkId}: Sy error (actual ${result.crossSection.elasticModulusSy10e3Mm3}, expected ${exp.Sy10e3Mm3})`
    );
    assert.ok(
      relError(result.crossSection.plasticModulusZy10e3Mm3, exp.Zy10e3Mm3) < 1e-4,
      `${bm.benchmarkId}: Zy error (actual ${result.crossSection.plasticModulusZy10e3Mm3}, expected ${exp.Zy10e3Mm3})`
    );
    assert.ok(
      relError(result.crossSection.torsionalConstantJ10e3Mm4, exp.J10e3Mm4) < 1e-4,
      `${bm.benchmarkId}: J error (actual ${result.crossSection.torsionalConstantJ10e3Mm4}, expected ${exp.J10e3Mm4})`
    );
    assert.ok(
      relError(result.crossSection.warpingConstantCw10e9Mm6, exp.Cw10e9Mm6) < 1e-4,
      `${bm.benchmarkId}: Cw error (actual ${result.crossSection.warpingConstantCw10e9Mm6}, expected ${exp.Cw10e9Mm6})`
    );

    // Flexural capacities
    assert.ok(
      relError(result.capacities.plasticMomentMpKnm, exp.MpKnm) < 1e-4,
      `${bm.benchmarkId}: Mp error (actual ${result.capacities.plasticMomentMpKnm}, expected ${exp.MpKnm})`
    );
    assert.ok(
      relError(result.capacities.yieldMomentMyKnm, exp.MyKnm) < 1e-4,
      `${bm.benchmarkId}: My error (actual ${result.capacities.yieldMomentMyKnm}, expected ${exp.MyKnm})`
    );
    if (result.capacities.elasticBucklingMomentMuKnm !== null) {
      assert.ok(
        relError(result.capacities.elasticBucklingMomentMuKnm, exp.MuKnm) < 1e-4,
        `${bm.benchmarkId}: Mu error (actual ${result.capacities.elasticBucklingMomentMuKnm}, expected ${exp.MuKnm})`
      );
    }
    assert.ok(
      relError(result.capacities.factoredMomentResistanceMrxKnm, exp.MrxKnm) < 1e-4,
      `${bm.benchmarkId}: Mrx error (actual ${result.capacities.factoredMomentResistanceMrxKnm}, expected ${exp.MrxKnm})`
    );

    // Transverse shear & weld detailing
    assert.ok(
      relError(result.shearAndWelds.endPanelShearResistanceVrEndKn, exp.VrEndKn) < 1e-4,
      `${bm.benchmarkId}: VrEnd error (actual ${result.shearAndWelds.endPanelShearResistanceVrEndKn}, expected ${exp.VrEndKn})`
    );
    if (bm.input.factoredShearVfKn && bm.input.factoredShearVfKn > 0) {
      assert.ok(
        relError(result.shearAndWelds.longitudinalShearFlowQKnPerMm, exp.shearFlowKnPerMm) < 1e-3,
        `${bm.benchmarkId}: shear flow q error (actual ${result.shearAndWelds.longitudinalShearFlowQKnPerMm}, expected ${exp.shearFlowKnPerMm})`
      );
    }
    assert.equal(
      result.shearAndWelds.endDevelopmentWeldMm,
      exp.endWeldMm,
      `${bm.benchmarkId}: end development weld mismatch`
    );
    assert.equal(
      result.shearAndWelds.intermittentStitchWeld300Mm,
      exp.stitchWeld300Mm,
      `${bm.benchmarkId}: stitch weld mismatch`
    );
  }
});

test("Input Validation: rejects negative or invalid geometric dimensions", () => {
  const baseValid: PlatedISectionInput = {
    flangeWidthBMm: 300,
    totalDepthDMm: 600,
    flangeThicknessTMm: 20,
    webThicknessWMm: 12,
    reinfPlateWidthB1Mm: 80,
    reinfPlateThicknessT1Mm: 15,
  };

  assert.throws(() => calculatePlatedISection({ ...baseValid, flangeWidthBMm: 0 }), /Invalid base beam dimensions/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, totalDepthDMm: -10 }), /Invalid base beam dimensions/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, totalDepthDMm: 40, flangeThicknessTMm: 25 }), /must be greater than twice flange thickness/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, flangeWidthBMm: 10, webThicknessWMm: 12 }), /must be greater than web thickness/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, reinfPlateWidthB1Mm: 0 }), /Invalid reinforcing plate dimensions/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, reinfPlateThicknessT1Mm: -5 }), /Invalid reinforcing plate dimensions/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, reinfPlateWidthB1Mm: 200 }), /exceeds clear half-flange width/);
  assert.throws(() => calculatePlatedISection({ ...baseValid, edgeDistanceMm: -10 }), /cannot be negative/);
});

test("CAN/CSA S16 Clause 11: Section Classification for base rolled and welded shapes", () => {
  // Stocky Class 1 section: W610x341 with Fyb=350 MPa
  const class1Beam = calculatePlatedISection({
    flangeWidthBMm: 333.0,
    totalDepthDMm: 661.0,
    flangeThicknessTMm: 43.9,
    webThicknessWMm: 24.4,
    beamYieldStrengthFyMpa: 350.0,
    reinfPlateWidthB1Mm: 80.0,
    reinfPlateThicknessT1Mm: 20.0,
  });
  assert.equal(class1Beam.baseBeam.flangeClass, 1);
  assert.equal(class1Beam.baseBeam.webClass, 1);
  assert.equal(class1Beam.baseBeam.sectionClass, 1);

  // Slender web Class 2 section: WWF1200x263 with Fyb=350 MPa
  const class2Beam = calculatePlatedISection({
    flangeWidthBMm: 300.0,
    totalDepthDMm: 1200.0,
    flangeThicknessTMm: 25.0,
    webThicknessWMm: 16.0,
    beamYieldStrengthFyMpa: 350.0,
    reinfPlateWidthB1Mm: 70.0,
    reinfPlateThicknessT1Mm: 15.0,
  });
  assert.equal(class2Beam.baseBeam.flangeClass, 1);
  assert.equal(class2Beam.baseBeam.webClass, 2);
  assert.equal(class2Beam.baseBeam.sectionClass, 2);
});

test("Multi-Material Capacities: verifies S16 formula Mp = Zxb*Fyb + Zp*Fyp", () => {
  const Fyb = 350.0;
  const Fyp = 300.0;
  const result = calculatePlatedISection({
    flangeWidthBMm: 308.0,
    totalDepthDMm: 318.0,
    flangeThicknessTMm: 20.6,
    webThicknessWMm: 13.1,
    baseBeamAreaAsMm2: 16433.12,
    baseBeamIx10e6Mm4: 304.189,
    baseBeamZx10e3Mm3: 2137.868,
    beamYieldStrengthFyMpa: Fyb,
    reinfPlateWidthB1Mm: 100.0,
    reinfPlateThicknessT1Mm: 20.0,
    plateYieldStrengthFyMpa: Fyp,
  });

  const Zxb = 2137.868;
  const Zp = result.crossSection.plasticModulusZx10e3Mm3 - Zxb;
  const expectedMp = (Zxb * 1e3 * Fyb + Zp * 1e3 * Fyp) / 1e6;

  assert.ok(
    relError(result.capacities.plasticMomentMpKnm, expectedMp) < 1e-6,
    "Plastic moment Mp does not match multi-material equation"
  );
});

test("Lateral-Torsional Buckling Regimes: transitions from plastic to inelastic to elastic LTB", () => {
  const baseProps = {
    flangeWidthBMm: 308.0,
    totalDepthDMm: 318.0,
    flangeThicknessTMm: 20.6,
    webThicknessWMm: 13.1,
    baseBeamAreaAsMm2: 16433.12,
    baseBeamIx10e6Mm4: 304.189,
    baseBeamSx10e3Mm3: 1913.14,
    baseBeamZx10e3Mm3: 2137.868,
    baseBeamIy10e6Mm4: 100.367,
    baseBeamSy10e3Mm3: 651.736,
    baseBeamZy10e3Mm3: 988.975,
    beamYieldStrengthFyMpa: 350.0,
    reinfPlateWidthB1Mm: 100.0,
    reinfPlateThicknessT1Mm: 20.0,
    plateYieldStrengthFyMpa: 300.0,
  };

  // 1. Continuously braced beam (Lu=0)
  const braced = calculatePlatedISection({ ...baseProps, unsupportedLengthLuMm: 0 });
  assert.equal(braced.capacities.governingMomentState, "Plastic Moment (phi * Mp)");
  assert.equal(braced.capacities.factoredMomentResistanceMrxKnm, 0.9 * braced.capacities.plasticMomentMpKnm);

  // 2. Intermediate unbraced length (Lu=8000mm) -> Inelastic LTB
  const inelastic = calculatePlatedISection({ ...baseProps, unsupportedLengthLuMm: 8000 });
  assert.equal(inelastic.capacities.governingMomentState, "Inelastic LTB Curve");
  assert.ok(inelastic.capacities.factoredMomentResistanceMrxKnm < 0.9 * inelastic.capacities.plasticMomentMpKnm);

  // 3. Very long unbraced span (Lu=14000mm) -> Elastic LTB
  const elastic = calculatePlatedISection({ ...baseProps, unsupportedLengthLuMm: 14000 });
  assert.equal(elastic.capacities.governingMomentState, "Elastic LTB Curve (phi * Mu)");
  assert.ok(
    relError(
      elastic.capacities.factoredMomentResistanceMrxKnm,
      0.9 * (elastic.capacities.elasticBucklingMomentMuKnm ?? 0)
    ) < 1e-4
  );
});

test("Geometry Symmetry: verifies double symmetry, CNA/PNA alignment, and out-to-out depth Dtot = d", () => {
  const result = calculatePlatedISection({
    flangeWidthBMm: 350.0,
    totalDepthDMm: 700.0,
    flangeThicknessTMm: 30.0,
    webThicknessWMm: 18.0,
    reinfPlateWidthB1Mm: 90.0,
    reinfPlateThicknessT1Mm: 25.0,
  });

  // Out-to-out depth remains unchanged (plates are internal)
  assert.equal(result.crossSection.totalDepthDtotMm, 700.0);
  // Centroidal neutral axis at exact mid-depth
  assert.equal(result.crossSection.neutralAxisY1Mm, 350.0);
  assert.equal(result.crossSection.neutralAxisY2Mm, 350.0);
  // Plastic neutral axis at exact mid-depth
  assert.equal(result.crossSection.plasticNeutralAxisYP1Mm, 350.0);
  assert.equal(result.crossSection.plasticNeutralAxisYP2Mm, 350.0);
});

test("Interface Shear Flow & Weld Detailing: verifies Q, shear flow q, stitch weld, and end development weld", () => {
  const result = calculatePlatedISection({
    flangeWidthBMm: 409.0,
    totalDepthDMm: 903.0,
    flangeThicknessTMm: 53.1,
    webThicknessWMm: 29.5,
    baseBeamAreaAsMm2: 67133.76,
    baseBeamIx10e6Mm4: 9097.574,
    reinfPlateWidthB1Mm: 150.0,
    reinfPlateThicknessT1Mm: 25.0,
    edgeDistanceMm: 39.75,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 6.0,
    factoredShearVfKn: 5000.0,
  });

  const Ap = 150.0 * 25.0; // 3750 mm²
  const yBar = 903.0 / 2.0 - 53.1 - 25.0 / 2.0; // 385.9 mm
  const expectedQ = Ap * yBar; // 1,447,125 mm³
  assert.equal(result.plates.firstMomentQ1Mm3, expectedQ);

  const expectedQKnPerMm = (5000.0 * expectedQ) / (result.crossSection.momentOfInertiaIx10e6Mm4 * 1e6);
  assert.ok(relError(result.shearAndWelds.longitudinalShearFlowQKnPerMm, expectedQKnPerMm) < 1e-6);

  // Weld capacity vr = 0.153 * 6 = 0.918 kN/mm
  assert.ok(Math.abs(result.shearAndWelds.filletWeldUnitResistanceVrKnPerMm - 0.918) < 1e-6);

  // End development weld length for Tr = 0.90 * 3750 * 300 / 1000 = 1012.5 kN
  // Lend,exact = 1012.5 / (2 * 0.918) = 551.47 mm -> 575 mm rounded up
  assert.equal(result.shearAndWelds.endDevelopmentWeldExactMm.toFixed(2), "551.47");
  assert.equal(result.shearAndWelds.endDevelopmentWeldMm, 575.0);

  // Stitch weld length for q = 0.6385 kN/mm:
  // Lstitch,exact = 0.6385 * 300 / (2 * 0.918) = 104.33 mm -> 125 mm rounded up
  assert.equal(result.shearAndWelds.intermittentStitchWeld300Mm, 125.0);
});

test("Default Edge Distance: positions plates flush against the web stem", () => {
  const b = 300.0;
  const w = 20.0;
  const b1 = 80.0;
  const result = calculatePlatedISection({
    flangeWidthBMm: b,
    totalDepthDMm: 600.0,
    flangeThicknessTMm: 20.0,
    webThicknessWMm: w,
    reinfPlateWidthB1Mm: b1,
    reinfPlateThicknessT1Mm: 15.0,
  });

  const expectedDefaultEdgeDistance = (b - w) / 2.0 - b1; // (300 - 20)/2 - 80 = 140 - 80 = 60 mm
  assert.equal(result.plates.defaultEdgeDistanceMm, expectedDefaultEdgeDistance);
  assert.equal(result.plates.actualEdgeDistanceMm, expectedDefaultEdgeDistance);
  // Verify horizontal distance from Y-axis to plate centroid
  // xBar = (b/2 - edge_dist - b1/2) = (150 - 60 - 40) = 50 mm
  // Inner edge of plate = w/2 = 10 mm. Center = 10 + 40 = 50 mm!
  assert.equal(result.plates.horizontalArmXbarMm, 50.0);
});
