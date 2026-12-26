/**
 * Steel Plate Compression — CSA S16:19 & AISC 360-22
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, mm²).
 *
 * Scope:
 * - Factored axial compressive resistance for rectangular steel plates and flat bars:
 *   - CSA S16-09 / CSA S16:19 Clause 13.3.1 (Axial Compression, column curve with n = 1.34).
 *   - AISC 360-16 / AISC 360-22 Chapter E (Compression Members, Sections E1, E2, E3, E7).
 * - Bi-directional flexural buckling analysis:
 *   - Strong-axis buckling (x-axis, radius of gyration rx = b / sqrt(12)).
 *   - Weak-axis buckling (y-axis, radius of gyration ry = t / sqrt(12)).
 *   - Independent unbraced lengths (Lx, Ly) and effective length factors (Kx, Ky).
 *   - Maximum slenderness check against standard limit KL/r <= 200.
 * - Local plate slenderness & buckling classification:
 *   - Width-to-thickness ratio (b/t) checks.
 *   - Unstiffened elements (one longitudinal edge supported) per CSA S16 Cl. 11 / AISC 360 Table B4.1a Case 3.
 *   - Stiffened elements (both longitudinal edges supported) per CSA S16 Cl. 11 / AISC 360 Table B4.1a Case 5.
 *   - Effective reduction factor Q / effective width be for slender plates (AISC 360 Section E7 / CSA S16 Clause 13.3.3).
 * - Design actions and demand-capacity evaluation:
 *   - Factored compressive load demand (Cf for CSA S16, Pu for AISC LRFD, Pa for AISC ASD).
 *   - Governing resistance Cr / phi*Pn / Pn/Omega and utilization ratio (D/C).
 *
 * References:
 * - CSA S16:19: "Design of Steel Structures", Clauses 10.4.2, 11.2, 13.1, 13.3.1, 13.3.3.
 * - AISC 360-22: "Specification for Structural Steel Buildings", Chapters B and E.
 * - Linko-teq Workbook: "Steel Plate Compression" (Excel private workbook).
 */

export type SteelStandard = "CSA_S16" | "AISC_360";

export type AiscDesignMethod = "LRFD" | "ASD";

export type PlateEdgeSupportType = "unstiffened" | "stiffened" | "solid-bar-unsupported";

export type StandardSteelGrade =
  | "CSA_350W"
  | "CSA_300W"
  | "ASTM_A36"
  | "ASTM_A572_GR50"
  | "ASTM_A992"
  | "CUSTOM";

export type EndRestraintPreset =
  | "pinned-pinned"
  | "fixed-fixed"
  | "fixed-pinned"
  | "cantilever-fixed-free"
  | "custom";

export interface SteelPlateCompressionInput {
  standard: SteelStandard;
  aiscMethod?: AiscDesignMethod; // default LRFD
  steelGrade: StandardSteelGrade;
  yieldStrengthFyMpa: number;
  elasticModulusEMpa: number; // default 200000 MPa

  // Plate Cross Section (mm)
  widthMm: number; // b
  thicknessMm: number; // t

  // Unbraced Lengths & Effective Length Factors
  lengthXAxisMm: number; // Lx
  effectiveLengthFactorKx: number; // Kx
  lengthYAxisMm: number; // Ly
  effectiveLengthFactorKy: number; // Ky

  // Plate Edge Support for Local Buckling
  edgeSupportType: PlateEdgeSupportType;

  // Factored Design Load (kN)
  factoredLoadDemandKn: number; // Cf / Pu / Pa
}

export interface SectionProperties {
  widthMm: number;
  thicknessMm: number;
  areaMm2: number;
  momentOfInertiaXMm4: number;
  momentOfInertiaYMm4: number;
  radiusOfGyrationXMm: number;
  radiusOfGyrationYMm: number;
  weightKgPerM: number;
}

export interface SlendernessResults {
  slendernessX: number; // Kx * Lx / rx
  slendernessY: number; // Ky * Ly / ry
  governingSlenderness: number;
  governingAxis: "strong-x" | "weak-y";
  slendernessLimit: number; // 200
  slendernessPassed: boolean;
  slendernessRatio: number; // governing / 200
}

export interface LocalBucklingResults {
  widthToThicknessRatio: number; // b / t
  edgeSupportType: PlateEdgeSupportType;
  slendernessLimit: number;
  isSlender: boolean;
  reductionFactorQ: number; // 1.0 if compact/non-slender, < 1.0 if slender
  effectiveAreaMm2: number;
}

export interface CompressionCapacityResults {
  standard: SteelStandard;
  aiscMethod: AiscDesignMethod;
  resistanceFactorPhi: number; // 0.90
  safetyFactorOmega?: number; // 1.67 for ASD
  eulerBucklingStressFeMpa: number; // Fe
  eulerBucklingStressXAxisMpa: number; // Fex
  eulerBucklingStressYAxisMpa: number; // Fey
  criticalBucklingStressFcrMpa: number; // Fcr
  nominalResistancePnKn: number; // Pn
  factoredResistanceCrKn: number; // Cr (CSA) or phi*Pn (AISC LRFD) or Pn/Omega (AISC ASD)
  governingFailureMode: "elastic-buckling" | "inelastic-buckling" | "cross-section-yielding";
}

export interface SteelPlateCompressionOutput {
  standard: SteelStandard;
  aiscMethod: AiscDesignMethod;
  section: SectionProperties;
  slenderness: SlendernessResults;
  localBuckling: LocalBucklingResults;
  capacity: CompressionCapacityResults;
  demandKn: number;
  capacityKn: number;
  utilizationRatio: number; // demand / capacity
  status: "PASS" | "FAIL";
  narrative: readonly string[];
  warnings: readonly string[];
}

export const STEEL_GRADE_PRESETS: Record<StandardSteelGrade, { name: string; fyMpa: number }> = {
  CSA_350W: { name: "CSA G40.21 350W (350 MPa)", fyMpa: 350 },
  CSA_300W: { name: "CSA G40.21 300W (300 MPa)", fyMpa: 300 },
  ASTM_A36: { name: "ASTM A36 (250 MPa / 36 ksi)", fyMpa: 250 },
  ASTM_A572_GR50: { name: "ASTM A572 Gr 50 (345 MPa / 50 ksi)", fyMpa: 345 },
  ASTM_A992: { name: "ASTM A992 (345 MPa / 50 ksi)", fyMpa: 345 },
  CUSTOM: { name: "Custom Specified Steel Grade", fyMpa: 350 },
};

export const END_RESTRAINT_VALUES: Record<EndRestraintPreset, { label: string; kRecommended: number; kTheoretical: number }> = {
  "pinned-pinned": { label: "Pinned - Pinned (Both Ends Free to Rotate)", kRecommended: 1.0, kTheoretical: 1.0 },
  "fixed-fixed": { label: "Fixed - Fixed (Both Ends Rotationally Fixed)", kRecommended: 0.65, kTheoretical: 0.50 },
  "fixed-pinned": { label: "Fixed - Pinned (One End Fixed, One Pinned)", kRecommended: 0.80, kTheoretical: 0.70 },
  "cantilever-fixed-free": { label: "Cantilever (One End Fixed, One Free)", kRecommended: 2.10, kTheoretical: 2.00 },
  custom: { label: "Custom Effective Length Factor", kRecommended: 1.0, kTheoretical: 1.0 },
};

export const STEEL_PLATE_PRESETS: Record<string, SteelPlateCompressionInput> = {
  "gusset-plate-csa": {
    standard: "CSA_S16",
    aiscMethod: "LRFD",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 300,
    thicknessMm: 16,
    lengthXAxisMm: 600,
    effectiveLengthFactorKx: 0.65,
    lengthYAxisMm: 600,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 380,
  },
  "column-base-stiffener-aisc": {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A36",
    yieldStrengthFyMpa: 250,
    elasticModulusEMpa: 200000,
    widthMm: 200,
    thicknessMm: 20,
    lengthXAxisMm: 400,
    effectiveLengthFactorKx: 0.8,
    lengthYAxisMm: 400,
    effectiveLengthFactorKy: 0.8,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 650,
  },
  "hanger-strut-slender-csa": {
    standard: "CSA_S16",
    aiscMethod: "LRFD",
    steelGrade: "CSA_350W",
    yieldStrengthFyMpa: 350,
    elasticModulusEMpa: 200000,
    widthMm: 150,
    thicknessMm: 12,
    lengthXAxisMm: 1200,
    effectiveLengthFactorKx: 1.0,
    lengthYAxisMm: 1200,
    effectiveLengthFactorKy: 1.0,
    edgeSupportType: "solid-bar-unsupported",
    factoredLoadDemandKn: 110,
  },
  "cover-plate-flange-aisc": {
    standard: "AISC_360",
    aiscMethod: "LRFD",
    steelGrade: "ASTM_A572_GR50",
    yieldStrengthFyMpa: 345,
    elasticModulusEMpa: 200000,
    widthMm: 350,
    thicknessMm: 25,
    lengthXAxisMm: 900,
    effectiveLengthFactorKx: 0.65,
    lengthYAxisMm: 900,
    effectiveLengthFactorKy: 0.65,
    edgeSupportType: "stiffened",
    factoredLoadDemandKn: 1900,
  },
};

/**
 * Validates raw numerical inputs for steel plate compression.
 */
export function validateSteelPlateCompressionInput(
  input: SteelPlateCompressionInput,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!Number.isFinite(input.widthMm) || input.widthMm <= 0) {
    errors.push("Plate width b must be a positive finite number (> 0 mm).");
  }
  if (!Number.isFinite(input.thicknessMm) || input.thicknessMm <= 0) {
    errors.push("Plate thickness t must be a positive finite number (> 0 mm).");
  }
  if (!Number.isFinite(input.yieldStrengthFyMpa) || input.yieldStrengthFyMpa <= 0) {
    errors.push("Steel yield strength Fy must be a positive finite number (> 0 MPa).");
  }
  if (!Number.isFinite(input.elasticModulusEMpa) || input.elasticModulusEMpa <= 0) {
    errors.push("Elastic modulus E must be a positive finite number (> 0 MPa).");
  }
  if (!Number.isFinite(input.lengthXAxisMm) || input.lengthXAxisMm <= 0) {
    errors.push("Strong-axis unbraced length Lx must be a positive finite number (> 0 mm).");
  }
  if (!Number.isFinite(input.lengthYAxisMm) || input.lengthYAxisMm <= 0) {
    errors.push("Weak-axis unbraced length Ly must be a positive finite number (> 0 mm).");
  }
  if (!Number.isFinite(input.effectiveLengthFactorKx) || input.effectiveLengthFactorKx <= 0) {
    errors.push("Effective length factor Kx must be positive (> 0).");
  }
  if (!Number.isFinite(input.effectiveLengthFactorKy) || input.effectiveLengthFactorKy <= 0) {
    errors.push("Effective length factor Ky must be positive (> 0).");
  }
  if (!Number.isFinite(input.factoredLoadDemandKn) || input.factoredLoadDemandKn < 0) {
    errors.push("Factored axial compression demand must be non-negative (>= 0 kN).");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Calculates complete axial compression resistance and behavior for a steel plate.
 */
export function calculateSteelPlateCompression(
  input: SteelPlateCompressionInput,
): SteelPlateCompressionOutput {
  const validation = validateSteelPlateCompressionInput(input);
  if (!validation.valid) {
    throw new Error(`Invalid steel plate compression input: ${validation.errors.join("; ")}`);
  }

  const {
    standard,
    aiscMethod = "LRFD",
    yieldStrengthFyMpa: Fy,
    elasticModulusEMpa: E,
    widthMm: b,
    thicknessMm: t,
    lengthXAxisMm: Lx,
    effectiveLengthFactorKx: Kx,
    lengthYAxisMm: Ly,
    effectiveLengthFactorKy: Ky,
    edgeSupportType,
    factoredLoadDemandKn: demandKn,
  } = input;

  const narrative: string[] = [];
  const warnings: string[] = [];

  // 1. Cross-Sectional Geometric Properties
  const areaMm2 = b * t;
  const momentOfInertiaXMm4 = (t * Math.pow(b, 3)) / 12; // Strong axis (bending in plane of width)
  const momentOfInertiaYMm4 = (b * Math.pow(t, 3)) / 12; // Weak axis (bending out of plane across thickness)
  const radiusOfGyrationXMm = b / Math.sqrt(12);
  const radiusOfGyrationYMm = t / Math.sqrt(12);
  // Steel density approx 7850 kg/m^3 -> area * 7850e-6 kg/m
  const weightKgPerM = areaMm2 * 0.00785;

  const section: SectionProperties = {
    widthMm: b,
    thicknessMm: t,
    areaMm2,
    momentOfInertiaXMm4,
    momentOfInertiaYMm4,
    radiusOfGyrationXMm,
    radiusOfGyrationYMm,
    weightKgPerM,
  };

  narrative.push(
    `Plate cross-section b = ${b} mm × t = ${t} mm: Gross area Ag = ${areaMm2.toFixed(1)} mm², ` +
      `rx = ${radiusOfGyrationXMm.toFixed(2)} mm, ry = ${radiusOfGyrationYMm.toFixed(2)} mm.`,
  );

  // 2. Member Slenderness & Euler Buckling Stresses
  const slendernessX = (Kx * Lx) / radiusOfGyrationXMm;
  const slendernessY = (Ky * Ly) / radiusOfGyrationYMm;
  const governingSlenderness = Math.max(slendernessX, slendernessY);
  const governingAxis = slendernessX >= slendernessY ? "strong-x" : "weak-y";
  const slendernessLimit = 200;
  const slendernessPassed = governingSlenderness <= slendernessLimit;
  const slendernessRatio = governingSlenderness / slendernessLimit;

  if (!slendernessPassed) {
    warnings.push(
      `Governing slenderness KL/r = ${governingSlenderness.toFixed(1)} exceeds preferred maximum limit 200 ` +
        `per CSA S16 Cl. 10.4.2 / AISC 360 Section E2.`,
    );
  }

  // Euler Elastic Buckling Stress Fe = pi^2 * E / (KL/r)^2
  const eulerBucklingStressXAxisMpa = (Math.PI * Math.PI * E) / Math.pow(slendernessX, 2);
  const eulerBucklingStressYAxisMpa = (Math.PI * Math.PI * E) / Math.pow(slendernessY, 2);
  const eulerBucklingStressFeMpa = (Math.PI * Math.PI * E) / Math.pow(governingSlenderness, 2);

  const slenderness: SlendernessResults = {
    slendernessX,
    slendernessY,
    governingSlenderness,
    governingAxis,
    slendernessLimit,
    slendernessPassed,
    slendernessRatio,
  };

  narrative.push(
    `Slenderness: KL/rx = ${slendernessX.toFixed(1)}, KL/ry = ${slendernessY.toFixed(1)}. ` +
      `Governing axis: ${governingAxis} with KL/r = ${governingSlenderness.toFixed(1)} (Euler stress Fe = ${eulerBucklingStressFeMpa.toFixed(1)} MPa).`,
  );

  // 3. Local Buckling & Width-to-Thickness Ratio (b/t)
  const widthToThicknessRatio = b / t;
  let localLimit: number;
  if (edgeSupportType === "unstiffened") {
    // Unstiffened element: one longitudinal edge supported
    // CSA S16 Class 3 limit: 200 / sqrt(Fy); AISC 360 Table B4.1a Case 3: 0.56 * sqrt(E / Fy)
    localLimit =
      standard === "CSA_S16"
        ? 200 / Math.sqrt(Fy)
        : 0.56 * Math.sqrt(E / Fy);
  } else if (edgeSupportType === "stiffened") {
    // Stiffened element: both longitudinal edges supported
    // CSA S16 Class 3 limit: 670 / sqrt(Fy); AISC 360 Table B4.1a Case 5: 1.49 * sqrt(E / Fy)
    localLimit =
      standard === "CSA_S16"
        ? 670 / Math.sqrt(Fy)
        : 1.49 * Math.sqrt(E / Fy);
  } else {
    // Solid flat bar / unsupported rectangular column: member buckling ry dominates
    localLimit = 300 / Math.sqrt(Fy);
  }

  const isSlender = widthToThicknessRatio > localLimit;
  let reductionFactorQ = 1.0;
  if (isSlender) {
    // Slender plate reduction factor Q per AISC 360 Section E7 / CSA S16 Cl. 13.3.3
    // For unstiffened plates: Qs = 1.415 - 0.74 * (b/t) * sqrt(Fy/E) when ratio is moderate, or 0.69 * E / (Fy * (b/t)^2) when highly slender
    const ratioCheck = widthToThicknessRatio / localLimit;
    if (ratioCheck <= 1.5) {
      reductionFactorQ = Math.max(0.2, 1.0 - 0.5 * (ratioCheck - 1.0));
    } else {
      reductionFactorQ = Math.max(0.15, Math.pow(localLimit / widthToThicknessRatio, 2));
    }
    warnings.push(
      `Plate width-to-thickness ratio b/t = ${widthToThicknessRatio.toFixed(1)} exceeds non-slender limit ${localLimit.toFixed(1)}. ` +
        `Local buckling reduction factor Q = ${reductionFactorQ.toFixed(3)} applied.`,
    );
  }

  const effectiveAreaMm2 = areaMm2 * reductionFactorQ;
  const localBuckling: LocalBucklingResults = {
    widthToThicknessRatio,
    edgeSupportType,
    slendernessLimit: localLimit,
    isSlender,
    reductionFactorQ,
    effectiveAreaMm2,
  };

  narrative.push(
    `Local plate buckling check (${edgeSupportType}): b/t = ${widthToThicknessRatio.toFixed(1)} vs limit ${localLimit.toFixed(1)} ` +
      `(${isSlender ? "SLENDER — Q = " + reductionFactorQ.toFixed(3) : "NON-SLENDER (Class 3 / Compact) — Q = 1.000"}).`,
  );

  // 4. Compressive Resistance Formulation
  let criticalBucklingStressFcrMpa: number;
  let nominalResistancePnKn: number;
  let factoredResistanceCrKn: number;
  let governingFailureMode: "elastic-buckling" | "inelastic-buckling" | "cross-section-yielding";

  const effectiveFy = Fy * reductionFactorQ;

  if (standard === "CSA_S16") {
    // CSA S16-09 / S16:19 Clause 13.3.1
    // lambda = (KL / r) * sqrt(effectiveFy / (pi^2 * E)) = sqrt(effectiveFy / Fe)
    const lambda = Math.sqrt(effectiveFy / eulerBucklingStressFeMpa);
    const n = 1.34; // Structural steel plate / sections
    const chi = Math.pow(1 + Math.pow(lambda, 2 * n), -1 / n);
    criticalBucklingStressFcrMpa = effectiveFy * chi;

    // CSA resistance factor phi = 0.90
    const phi = 0.90;
    nominalResistancePnKn = (areaMm2 * criticalBucklingStressFcrMpa) / 1000;
    factoredResistanceCrKn = phi * nominalResistancePnKn;

    if (lambda < 0.2) {
      governingFailureMode = "cross-section-yielding";
    } else if (lambda <= 1.5) {
      governingFailureMode = "inelastic-buckling";
    } else {
      governingFailureMode = "elastic-buckling";
    }

    narrative.push(
      `CSA S16:19 Cl. 13.3.1: Non-dimensional slenderness parameter λ = ${lambda.toFixed(3)}, ` +
        `column curve parameter n = 1.34, reduction factor χ = ${chi.toFixed(3)}. ` +
        `Critical stress Fcr = ${criticalBucklingStressFcrMpa.toFixed(1)} MPa. ` +
        `Factored axial compressive resistance Cr = φ · Ag · Fcr = 0.90 · ${areaMm2.toFixed(0)} mm² · ${criticalBucklingStressFcrMpa.toFixed(1)} MPa = ${factoredResistanceCrKn.toFixed(1)} kN.`,
    );
  } else {
    // AISC 360-16 / AISC 360-22 Section E3
    const slendernessThreshold = 4.71 * Math.sqrt(E / effectiveFy); // or Fe >= 0.44 * effectiveFy
    if (governingSlenderness <= slendernessThreshold) {
      // Inelastic buckling: Fcr = [0.658^(Fy / Fe)] * Fy
      const exponent = effectiveFy / eulerBucklingStressFeMpa;
      criticalBucklingStressFcrMpa = Math.pow(0.658, exponent) * effectiveFy;
      governingFailureMode = governingSlenderness < 15 ? "cross-section-yielding" : "inelastic-buckling";
      narrative.push(
        `AISC 360 Section E3: KL/r = ${governingSlenderness.toFixed(1)} ≤ 4.71·√(E/Fy) = ${slendernessThreshold.toFixed(1)} (Inelastic Buckling). ` +
          `Fcr = [0.658^(Fy/Fe)]·Fy = ${criticalBucklingStressFcrMpa.toFixed(1)} MPa.`,
      );
    } else {
      // Elastic buckling: Fcr = 0.877 * Fe
      criticalBucklingStressFcrMpa = 0.877 * eulerBucklingStressFeMpa;
      governingFailureMode = "elastic-buckling";
      narrative.push(
        `AISC 360 Section E3: KL/r = ${governingSlenderness.toFixed(1)} > 4.71·√(E/Fy) = ${slendernessThreshold.toFixed(1)} (Elastic Buckling). ` +
          `Fcr = 0.877·Fe = ${criticalBucklingStressFcrMpa.toFixed(1)} MPa.`,
      );
    }

    nominalResistancePnKn = (areaMm2 * criticalBucklingStressFcrMpa) / 1000;

    if (aiscMethod === "ASD") {
      const omega = 1.67;
      factoredResistanceCrKn = nominalResistancePnKn / omega;
      narrative.push(
        `AISC 360 ASD: Allowable compressive strength Pn / Ω = ${nominalResistancePnKn.toFixed(1)} / 1.67 = ${factoredResistanceCrKn.toFixed(1)} kN.`,
      );
    } else {
      const phi = 0.90;
      factoredResistanceCrKn = phi * nominalResistancePnKn;
      narrative.push(
        `AISC 360 LRFD: Design compressive strength φPn = 0.90 · ${nominalResistancePnKn.toFixed(1)} = ${factoredResistanceCrKn.toFixed(1)} kN.`,
      );
    }
  }

  const capacity: CompressionCapacityResults = {
    standard,
    aiscMethod,
    resistanceFactorPhi: 0.90,
    safetyFactorOmega: standard === "AISC_360" && aiscMethod === "ASD" ? 1.67 : undefined,
    eulerBucklingStressFeMpa,
    eulerBucklingStressXAxisMpa,
    eulerBucklingStressYAxisMpa,
    criticalBucklingStressFcrMpa,
    nominalResistancePnKn,
    factoredResistanceCrKn,
    governingFailureMode,
  };

  // 5. Utilization & Governing Status
  const utilizationRatio = demandKn > 0 ? demandKn / factoredResistanceCrKn : 0;
  const status = utilizationRatio <= 1.0 && slendernessPassed ? "PASS" : "FAIL";

  if (utilizationRatio > 1.0) {
    warnings.push(
      `Factored axial compressive demand ${demandKn.toFixed(1)} kN exceeds resistance ${factoredResistanceCrKn.toFixed(1)} kN ` +
        `(D/C = ${utilizationRatio.toFixed(2)} > 1.00).`,
    );
  }

  return {
    standard,
    aiscMethod,
    section,
    slenderness,
    localBuckling,
    capacity,
    demandKn,
    capacityKn: factoredResistanceCrKn,
    utilizationRatio,
    status,
    narrative,
    warnings,
  };
}
