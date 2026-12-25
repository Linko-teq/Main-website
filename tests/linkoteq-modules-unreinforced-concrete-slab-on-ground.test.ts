import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateUnreinforcedSlabOnGround,
  calculateWestergaardB0,
  validateUnreinforcedSlabInput,
  UNREINFORCED_SLAB_PRESETS,
  type UnreinforcedSlabInput,
} from "../lib/linkoteq-modules/unreinforced-concrete-slab-on-ground.ts";

const near = (actual: number, expected: number, tolerance = 1e-4, msg?: string) => {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    diff <= tolerance * scale,
    `${msg ?? "Value mismatch"}: actual ${actual} != expected ${expected} (diff ${diff}, tol ${tolerance * scale})`,
  );
};

test("Benchmark 1: Light Warehouse material and Westergaard elastic subgrade parameters parity", () => {
  const p = UNREINFORCED_SLAB_PRESETS["light-warehouse"];
  const res = calculateUnreinforcedSlabOnGround(p);

  // Exact material properties
  // Ec = 4700 * sqrt(28)
  const expectedEc = 4700 * Math.sqrt(28);
  near(res.elasticModulusEcMpa, expectedEc, 1e-4, "Concrete modulus of elasticity Ec");

  // fr = 0.62 * sqrt(28)
  const expectedFr = 0.62 * Math.sqrt(28);
  near(res.modulusOfRuptureFrMpa, expectedFr, 1e-4, "Modulus of rupture fr");

  // Flexural Rigidity D = Ec * h^3 / [12 * (1 - nu^2)]
  // h = 150 mm, nu = 0.15
  const expectedD = (expectedEc * Math.pow(150, 3)) / (12 * (1 - Math.pow(0.15, 2)));
  near(res.flexuralRigidityDNmm, expectedD, 1e-4, "Slab flexural rigidity D");

  // Radius of relative stiffness ell = (D / k)^(1/4)
  // k = 35 MPa/m = 0.035 N/mm3
  const k_NPerMm3 = 35 * 1e-3;
  const expectedEll = Math.pow(expectedD / k_NPerMm3, 0.25);
  near(res.radiusRelativeStiffnessEllMm, expectedEll, 1e-4, "Radius of relative stiffness ell");

  // Foundation parameter lambda = 1 / (sqrt(2) * ell)
  const expectedLambda = 1 / (Math.SQRT2 * expectedEll);
  near(res.foundationParameterLambdaMmInv, expectedLambda, 1e-4, "Characteristic foundation parameter lambda");

  // Wheel contact equivalent radius a = sqrt(160 * 180 / pi) = sqrt(28800 / pi) ≈ 95.746 mm
  const expectedA = Math.sqrt((160 * 180) / Math.PI);
  near(res.wheelEquivalentRadiusAMm, expectedA, 1e-4, "Wheel contact equivalent radius a");

  // Westergaard thick-plate b0: a < 1.724 * 150 = 258.6 mm
  const expectedB0 = Math.sqrt(1.6 * Math.pow(expectedA, 2) + Math.pow(150, 2)) - 0.675 * 150;
  near(res.wheelWestergaardRadiusB0Mm, expectedB0, 1e-4, "Westergaard equivalent radius b0");

  assert.equal(res.overallStatus, "PASS");
  assert.equal(res.checks.length, 11);
});

test("Concentrated wheel load stress formulations: interior, free edge, corner and soil pressure", () => {
  const p = UNREINFORCED_SLAB_PRESETS["light-warehouse"];
  const res = calculateUnreinforcedSlabOnGround(p);

  const h = 150;
  const nu = 0.15;
  const P_wheel_N = 14 * 1000;
  const Ec = 4700 * Math.sqrt(28);
  const k_NPerMm3 = 35 * 1e-3;
  const D = (Ec * Math.pow(h, 3)) / (12 * (1 - Math.pow(nu, 2)));
  const ell = Math.pow(D / k_NPerMm3, 0.25);
  const a = Math.sqrt((160 * 180) / Math.PI);
  const b0 = Math.sqrt(1.6 * Math.pow(a, 2) + Math.pow(h, 2)) - 0.675 * h;

  // Interior stress
  const expectedSigmaI =
    ((3 * (1 + nu) * P_wheel_N) / (2 * Math.PI * Math.pow(h, 2))) * (Math.log((2 * ell) / b0) + 0.6159);
  near(res.wheelStressInteriorMpa, expectedSigmaI, 1e-4, "Wheel interior flexural stress");

  // Free edge stress
  const factorE = (3 * (1 + nu) * P_wheel_N) / (Math.PI * (3 + nu) * Math.pow(h, 2));
  const termLog = Math.log((Ec * Math.pow(h, 3)) / (100 * k_NPerMm3 * Math.pow(a, 4)));
  const termMisc = 1.84 - (4 * nu) / 3 + (1 - nu) / 2 + 1.18 * (1 + 2 * nu) * (a / ell);
  const expectedSigmaEdgeFree = factorE * (termLog + termMisc);
  near(res.wheelStressEdgeFreeMpa, expectedSigmaEdgeFree, 1e-4, "Wheel free edge flexural stress");

  // Corner stress
  const termCorner = Math.pow((a * Math.SQRT2) / ell, 0.6);
  const expectedSigmaCorner = ((3 * P_wheel_N) / Math.pow(h, 2)) * (1 - termCorner);
  near(res.wheelStressCornerMpa, expectedSigmaCorner, 1e-4, "Wheel corner flexural stress");

  // Subgrade contact pressure and deflection
  const expectedDeflection = P_wheel_N / (8 * k_NPerMm3 * Math.pow(ell, 2));
  const expectedSoilPressureKpa = (P_wheel_N / (8 * Math.pow(ell, 2))) * 1000;
  near(res.wheelSubgradeDeflectionMm, expectedDeflection, 1e-4, "Wheel subgrade deflection");
  near(res.wheelSubgradeSoilPressureKpa, expectedSoilPressureKpa, 1e-4, "Wheel subgrade soil pressure");
});

test("Benchmark 2: Commercial Retail joint conditions (tight sawcut vs wide sawcut vs doweled vs free edge)", () => {
  const pBase = UNREINFORCED_SLAB_PRESETS["commercial-retail"];

  // 1. Tight sawcut panel (2.5 m joint spacing) where opening = 0.65 * 2.5 * 1000 * 0.0005 = 0.8125 mm <= 0.9 mm
  const resTightSawcut = calculateUnreinforcedSlabOnGround({
    ...pBase,
    jointSpacingLengthM: 2.5,
    jointSpacingWidthM: 2.5,
    jointCondition: "unreinforced-sawcut",
  });
  assert.equal(resTightSawcut.aggregateInterlockRetained, true, "Expected aggregate interlock retained for 2.5m panel");
  assert.ok(
    resTightSawcut.jointLoadTransferEfficiency > 0 && resTightSawcut.jointLoadTransferEfficiency < 0.25,
    "Aggregate interlock transfer should be between 0 and 0.25",
  );
  assert.ok(
    resTightSawcut.wheelStressEdgeJointMpa < resTightSawcut.wheelStressEdgeFreeMpa,
    "Joint stress should be lower than free edge stress due to aggregate interlock",
  );

  // 2. Wide sawcut panel (4.2 m joint spacing) where opening = 0.65 * 4.2 * 1000 * 0.0005 = 1.365 mm > 0.9 mm
  const resWideSawcut = calculateUnreinforcedSlabOnGround({
    ...pBase,
    jointSpacingLengthM: 4.2,
    jointSpacingWidthM: 4.0,
    jointCondition: "unreinforced-sawcut",
  });
  assert.equal(resWideSawcut.aggregateInterlockRetained, false);
  near(resWideSawcut.jointLoadTransferEfficiency, 0.0, 1e-4);
  near(resWideSawcut.wheelStressEdgeJointMpa, resWideSawcut.wheelStressEdgeFreeMpa, 1e-4);

  // 3. Doweled joint (standard 25% load transfer)
  const resDoweled = calculateUnreinforcedSlabOnGround({
    ...pBase,
    jointCondition: "doweled",
  });
  near(resDoweled.jointLoadTransferEfficiency, 0.25, 1e-4, "Doweled load transfer");
  near(
    resDoweled.wheelStressEdgeJointMpa,
    resDoweled.wheelStressEdgeFreeMpa * 0.75,
    1e-4,
    "Doweled edge stress",
  );

  // 4. Isolation free edge (0% load transfer)
  const resFree = calculateUnreinforcedSlabOnGround({
    ...pBase,
    jointCondition: "isolation-free-edge",
  });
  near(resFree.jointLoadTransferEfficiency, 0.0, 1e-4, "Free edge transfer");
  near(resFree.wheelStressEdgeJointMpa, resFree.wheelStressEdgeFreeMpa, 1e-4, "Free edge stress equality");
});

test("Benchmark 3: Industrial Storage heavy rack post flexural tension and plain concrete punching shear", () => {
  const p = UNREINFORCED_SLAB_PRESETS["industrial-storage"];
  const res = calculateUnreinforcedSlabOnGround(p);

  const h = 225;
  const fc = 35;
  const P_post_N = 65 * 1000;
  const B_p = 200;
  const L_p = 200;

  // Punching shear perimeter b0 at d/2 where d = h
  // b0 = 2 * (Bp + h) + 2 * (Lp + h) = 2 * (200 + 225) + 2 * (200 + 225) = 1700 mm
  const expectedB0 = 2 * (B_p + h) + 2 * (L_p + h);
  near(res.punchingCriticalPerimeterB0Mm, expectedB0, 1e-4, "Critical punching perimeter b0");

  // Shear stress v = P / (b0 * h)
  const expectedShearStress = P_post_N / (expectedB0 * h);
  near(res.punchingShearStressMpa, expectedShearStress, 1e-4, "Plain concrete punching shear stress");

  // Plain concrete two-way shear capacity = 0.11 * sqrt(f'c) per ACI 318-19 §14.5.3
  const expectedShearCapacity = 0.11 * Math.sqrt(fc);
  near(res.plainConcretePunchingCapacityMpa, expectedShearCapacity, 1e-4, "Punching shear capacity");

  assert.ok(res.punchingShearStressMpa < res.plainConcretePunchingCapacityMpa, "Punching shear should pass");
});

test("Continuous aisle storage loading and critical aisle width negative moment formulation", () => {
  const p = UNREINFORCED_SLAB_PRESETS["commercial-retail"];
  const res = calculateUnreinforcedSlabOnGround(p);

  const ell = res.radiusRelativeStiffnessEllMm;
  const expectedCritAisleWidth = Math.PI * ell;
  near(res.criticalAisleWidthMm, expectedCritAisleWidth, 1e-4, "Critical aisle width W_crit");

  // Peak aisle negative moment
  const q_NPerMm2 = p.uniformAisleLoadKpa * 1e-3;
  const lambda = res.foundationParameterLambdaMmInv;
  const W_half = (p.aisleWidthMm * lambda) / 2;
  const expectedM_unit = (q_NPerMm2 / (2 * Math.pow(lambda, 2))) * Math.exp(-W_half) * Math.sin(W_half);
  const expectedM_knm_per_m = Math.abs(expectedM_unit * 1e-3);
  near(res.peakAisleNegativeMomentKnMPerM, expectedM_knm_per_m, 1e-4, "Peak aisle moment");

  // Flexural stress in slab = 6 * M_unit / h^2
  const expectedStress = (6 * Math.abs(expectedM_unit)) / Math.pow(p.slabThicknessMm, 2);
  near(res.aisleFlexuralStressMpa, expectedStress, 1e-4, "Aisle flexural tensile stress");
});

test("ACI 360R-06 unreinforced slab joint spacing, panel aspect ratio, and sawcut depth checks", () => {
  const p = UNREINFORCED_SLAB_PRESETS["light-warehouse"];
  const res = calculateUnreinforcedSlabOnGround(p);

  // Recommended joint spacing: min(30 * 150 / 1000, 4.5) = min(4.5, 4.5) = 4.5 m
  near(res.maxRecommendedJointSpacingM, 4.5, 1e-4, "Recommended joint spacing limit");

  // Minimum sawcut depth: max(150 / 4, 30) = max(37.5, 30) = 37.5 mm
  near(res.minimumRecommendedSawcutDepthMm, 37.5, 1e-4, "Minimum sawcut depth");

  // Panel aspect ratio: 3.6 / 3.6 = 1.0
  near(res.panelAspectRatio, 1.0, 1e-4, "Panel aspect ratio");

  // Provided sawcut depth is 40 mm >= 37.5 mm -> PASS
  const sawcutCheck = res.checks.find((c) => c.name.includes("Sawcut Depth"));
  assert.ok(sawcutCheck);
  assert.equal(sawcutCheck.status, "PASS");
});

test("Drying shrinkage joint opening calculation and aggregate interlock threshold behavior", () => {
  // Test case with very large joint spacing (6.5 m) where joint opening exceeds 0.9 mm
  const largeSpacingInput: UnreinforcedSlabInput = {
    ...UNREINFORCED_SLAB_PRESETS["commercial-retail"],
    jointSpacingLengthM: 6.5,
    jointSpacingWidthM: 6.5,
    shrinkageStrain: 0.0006,
    subgradeRestraintFactor: 0.65,
  };
  const resLarge = calculateUnreinforcedSlabOnGround(largeSpacingInput);

  // Expected opening = 0.65 * 6.5 * 1000 * 0.0006 = 2.535 mm
  const expectedOpening = 0.65 * 6.5 * 1000 * 0.0006;
  near(resLarge.expectedJointOpeningMm, expectedOpening, 1e-4, "Expected joint opening");
  assert.equal(resLarge.aggregateInterlockRetained, false);
  assert.equal(resLarge.jointLoadTransferEfficiency, 0.0);

  const openingCheck = resLarge.checks.find((c) => c.name.includes("Aggregate Interlock Joint Opening"));
  assert.ok(openingCheck);
  assert.equal(openingCheck.status, "FAIL");
});

test("Input validation boundaries and error throwing for invalid configurations", () => {
  // 1. Slab thickness too small (< 100 mm)
  assert.throws(
    () =>
      calculateUnreinforcedSlabOnGround({
        ...UNREINFORCED_SLAB_PRESETS["light-warehouse"],
        slabThicknessMm: 80,
      }),
    /Slab thickness must be between 100 mm and 450 mm/,
  );

  // 2. Concrete strength out of range
  assert.throws(
    () =>
      calculateUnreinforcedSlabOnGround({
        ...UNREINFORCED_SLAB_PRESETS["light-warehouse"],
        concreteStrengthMpa: 10,
      }),
    /Concrete compressive strength f'c must be between 15 MPa and 65 MPa/,
  );

  // 3. Negative wheel load
  assert.throws(
    () =>
      calculateUnreinforcedSlabOnGround({
        ...UNREINFORCED_SLAB_PRESETS["light-warehouse"],
        wheelLoadKn: -5,
      }),
    /Concentrated wheel load must be between 0 kN and 250 kN/,
  );

  // 4. Zero contact width
  assert.throws(
    () =>
      calculateUnreinforcedSlabOnGround({
        ...UNREINFORCED_SLAB_PRESETS["light-warehouse"],
        wheelContactWidthMm: 0,
      }),
    /Wheel contact dimensions must be positive/,
  );

  // 5. Direct validateUnreinforcedSlabInput returns array of error strings
  const errors = validateUnreinforcedSlabInput({
    ...UNREINFORCED_SLAB_PRESETS["light-warehouse"],
    slabThicknessMm: 500,
    subgradeModulusMpaPerM: 2,
    providedSawcutDepthMm: -10,
  });
  assert.equal(errors.length, 3);
});
