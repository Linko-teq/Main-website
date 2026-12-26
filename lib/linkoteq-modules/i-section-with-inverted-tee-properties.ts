/**
 * I-Section with Inverted Tee Properties Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures)
 *   Clause 13.5 & 13.6: Flexural resistance of built-up beams with attached tee sections;
 *   Clause 13.8 & Clause 18: Built-up member shear flow q = (Vf * Q) / Ix and connection of elements in contact;
 *   Clause 13.13: Intermittent weld spacing and weld sizing;
 *   Clause 13.13.2.2 & CSA W59: Fillet welds with matching electrodes (E480XX / E49XX, Xu = 480 / 490 MPa),
 *   factored shear resistance vr = 0.67 * phi_w * Xu * (D / sqrt(2)) = 0.153 * D kN/mm.
 * - CSA S16.1-94 (Limit States Design of Steel Structures — Metric Units)
 *
 * Lineage & Provenance:
 * - Direct analytical parity against Halcrow Yolles / Joseph Fu Canadian engineering workbook:
 *   "Linko-teq/Linkoteq_Excels": "From Joseph/I-SECTION AND INVERTED T SECTION.xls"
 *   Sheets: "General", "I-Sect + T"
 *   Authors: Joseph Fu, Chad Urbshott, S. Smith (Yolles Partnership Inc.)
 *
 * Mechanics & Mathematical Formulations:
 * 1. Geometry & Centroidal Alignment:
 *    - Base I-Beam: depth d1, flange width b1, area As1, Ix1, Iy1, yield Fy1
 *    - Attached Inverted T-Section (welded to bottom of I-beam):
 *      depth d2, flange width b2, area A2, Ix2, Iy2, distance y from bottom of flange to T-centroid, yield Fy2
 *    - Total combined depth: h = d1 + d2 (mm)
 *    - Total cross-sectional area: A = As1 + A2 (mm^2)
 *    - Linear weight: Wt = A * 7.698e-5 kN/m (steel density 7850 kg/m^3, g = 9.80665 m/s^2)
 *    - Linear mass: M = A * 7.85e-3 kg/m
 *    - Distance from bottom of combined section to centroid (Neutral Axis):
 *      yb = [A2 * y + As1 * (d2 + d1 / 2)] / A (mm)
 *    - Distance from top of combined section to centroid:
 *      yt = h - yb (mm)
 *
 * 2. Major Axis (X-X) Bending & Parallel Axis Theorem:
 *    - I-beam centroid distance from bottom: y_cg1 = d2 + d1 / 2
 *    - I-beam moment of inertia about combined neutral axis:
 *      Ix1_cg = Ix1 * 10^6 + As1 * (yb - (d2 + d1 / 2))^2 (mm^4)
 *    - T-section centroid distance from bottom: y_cg2 = y
 *    - T-section moment of inertia about combined neutral axis:
 *      Ix2_cg = Ix2 * 10^6 + A2 * (yb - y)^2 (mm^4)
 *    - Total strong-axis moment of inertia: Ix = (Ix1_cg + Ix2_cg) / 10^6 (10^6 mm^4)
 *    - Elastic section modulus top: Sxt = (Ix * 10^6) / yt / 1000 (10^3 mm^3)
 *    - Elastic section modulus bottom: Sxb = (Ix * 10^6) / yb / 1000 (10^3 mm^3)
 *    - Governing elastic section modulus: Sx = min(Sxt, Sxb) (10^3 mm^3)
 *    - Radius of gyration: rx = sqrt(Ix * 10^6 / A) (mm)
 *
 * 3. Minor Axis (Y-Y) Bending:
 *    - Since the vertical webs of both I-beam and inverted T lie in the common plane of symmetry (Y-Y),
 *      no parallel-axis shift occurs about the minor axis:
 *      Iy = Iy1 + Iy2 (10^6 mm^4)
 *    - Section modulus about I-beam outer flange tips: Sy1 = (Iy * 10^6) / (b1 / 2) / 1000 (10^3 mm^3)
 *    - Section modulus about T-section outer flange tips: Sy2 = (Iy * 10^6) / (b2 / 2) / 1000 (10^3 mm^3)
 *    - Radius of gyration: ry = sqrt(Iy * 10^6 / A) (mm)
 *
 * 4. Factored Bending Resistance (CAN/CSA S16):
 *    - Resistance factor for structural steel: phi = 0.90
 *    - Top flange yield moment capacity: Mrxt = phi * Sxt * 10^3 * Fy1 * 1e-6 (kN*m)
 *    - Bottom flange yield moment capacity: Mrxb = phi * Sxb * 10^3 * Fy2 * 1e-6 (kN*m)
 *    - Governing elastic moment capacity: Mrx = min(Mrxt, Mrxb) (kN*m)
 *
 * 5. Interface Horizontal Shear Flow & Weld Connection:
 *    - Distance from combined neutral axis to centroid of attached T-section:
 *      y_bar = yb - y (mm)
 *    - First moment of area of attached T-section about combined neutral axis:
 *      Q = A2 * y_bar (mm^3)
 *    - Horizontal shear flow at interface between I-beam and inverted T:
 *      q = (Vf * Q) / (Ix * 10^6) (kN/mm)
 *    - Fillet weld factored shear resistance (matching E480XX / E49XX electrodes):
 *      vr = 0.153 * D (kN/mm for single fillet weld of size D mm)
 *    - End weld development length to develop full yield capacity of attached T-section:
 *      L_end = (phi * A2 * Fy2) / (2 * vr) (mm)
 *    - End weld rounded to practical increment (ceil to 25 mm)
 *    - Intermittent weld segment length at pitch spacing s (e.g., 300 mm):
 *      L_w = (q * s) / (2 * vr) (mm, for double fillet welds)
 *    - Intermittent weld rounded to practical increment (ceil to 25 mm)
 *    - Status check: if L_w > s, flag "INCREASE SIZE" (continuous weld required).
 */

export interface ISectionWithInvertedTeeInput {
  /** Designation of base I-beam (e.g. "W610x125") */
  iBeamDesignation?: string;
  /** Flange width of I-beam b1 (mm) */
  iBeamFlangeWidthB1Mm: number;
  /** Overall depth of I-beam d1 (mm) */
  iBeamDepthD1Mm: number;
  /** Cross-sectional area of I-beam As1 (mm^2) */
  iBeamAreaAs1Mm2: number;
  /** Moment of inertia of I-beam Ix1 (10^6 mm^4) */
  iBeamMomentOfInertiaIx1_1E6Mm4: number;
  /** Moment of inertia of I-beam Iy1 (10^6 mm^4) */
  iBeamMomentOfInertiaIy1_1E6Mm4: number;
  /** Specified yield strength of I-beam Fy1 (MPa) */
  iBeamYieldStrengthFyMpa?: number;

  /** Designation of attached inverted T-section (e.g. "WT305x50.5") */
  teeDesignation?: string;
  /** Flange width of T-section b2 (mm) */
  teeFlangeWidthB2Mm: number;
  /** Overall depth of T-section d2 (mm) */
  teeDepthD2Mm: number;
  /** Cross-sectional area of T-section A2 (mm^2) */
  teeAreaA2Mm2: number;
  /** Moment of inertia of T-section Ix2 (10^6 mm^4) */
  teeMomentOfInertiaIx2_1E6Mm4: number;
  /** Moment of inertia of T-section Iy2 (10^6 mm^4) */
  teeMomentOfInertiaIy2_1E6Mm4: number;
  /** Distance from outer face of T-flange to centroid of T-section y (mm) */
  teeCgDistYMm: number;
  /** Specified yield strength of T-section Fy2 (MPa) */
  teeYieldStrengthFyMpa?: number;

  /** Maximum factored vertical shear force (Vf)max (kN) */
  factoredShearForceVfKn: number;
  /** Fillet weld leg size D (mm), e.g. 5, 6, 8, 10, 12, 14 mm */
  filletWeldSizeDMm: number;
  /** Intermittent weld pitch / center-to-center spacing s (mm), default 300 mm */
  weldPitchSpacingSMm?: number;
  /** Resistance factor for structural steel phi (default 0.90 per CSA S16) */
  resistanceFactorPhi?: number;
  /** Resistance factor for weld metal phi_w (default 0.67 per CSA S16) */
  weldResistanceFactorPhiW?: number;
}

export interface ISectionWithInvertedTeeOutput {
  inputs: Required<ISectionWithInvertedTeeInput>;

  // Combined Section Geometry
  totalDepthHMm: number;
  totalAreaAMm2: number;
  nominalWeightKnM: number;
  linearMassKgM: number;
  distToCgFromBotYbMm: number;
  distToCgFromTopYtMm: number;

  // Major Axis (X-X) Bending
  iBeamIxAboutCombinedCg1E6Mm4: number;
  teeIxAboutCombinedCg1E6Mm4: number;
  totalMomentOfInertiaIx1E6Mm4: number;
  sectionModulusTopSxt1E3Mm3: number;
  sectionModulusBotSxb1E3Mm3: number;
  governingSectionModulusSx1E3Mm3: number;
  radiusOfGyrationRxMm: number;

  // Minor Axis (Y-Y) Bending
  totalMomentOfInertiaIy1E6Mm4: number;
  sectionModulusSy1_1E3Mm3: number;
  sectionModulusSy2_1E3Mm3: number;
  radiusOfGyrationRyMm: number;

  // Bending Capacities (CSA S16)
  factoredMomentCapacityTopMrxKnm: number;
  factoredMomentCapacityBotMrxKnm: number;
  governingFactoredMomentCapacityMrxKnm: number;

  // Horizontal Shear Flow & Weld Connection
  yBarToTeeCentroidMm: number;
  firstMomentOfAreaQMm3: number;
  shearFlowQKnMm: number;
  unitWeldResistanceVrKnMm: number;
  endWeldLengthMm: number;
  roundedEndWeldLengthMm: number;
  intermittentWeldLengthAtPitchMm: number;
  roundedWeldLengthAtPitchMm: number;
  weldStatus: "PASS" | "INCREASE SIZE";

  // Comparison metrics against unreinforced base I-beam
  depthIncreasePercent: number;
  areaIncreasePercent: number;
  momentOfInertiaIxIncreasePercent: number;
  governingSxIncreasePercent: number;
}

/** Standard weld unit resistance lookup per mm of weld length (E480XX / E49XX, CSA S16) */
export const CSA_WELD_UNIT_RESISTANCE_LOOKUP: Record<number, number> = {
  5: 0.765,
  6: 0.918,
  8: 1.224,
  10: 1.530,
  12: 1.836,
  14: 2.142,
};

export function getUnitWeldResistance(sizeDMm: number): number {
  if (CSA_WELD_UNIT_RESISTANCE_LOOKUP[sizeDMm] !== undefined) {
    return CSA_WELD_UNIT_RESISTANCE_LOOKUP[sizeDMm];
  }
  // Formula: 0.153 * D (kN/mm)
  return 0.153 * sizeDMm;
}

export function calculateISectionWithInvertedTee(
  rawInput: ISectionWithInvertedTeeInput,
): ISectionWithInvertedTeeOutput {
  const iBeamDesignation = rawInput.iBeamDesignation || "W610x125";
  const b1 = rawInput.iBeamFlangeWidthB1Mm;
  const d1 = rawInput.iBeamDepthD1Mm;
  const As1 = rawInput.iBeamAreaAs1Mm2;
  const Ix1 = rawInput.iBeamMomentOfInertiaIx1_1E6Mm4;
  const Iy1 = rawInput.iBeamMomentOfInertiaIy1_1E6Mm4;
  const Fy1 = rawInput.iBeamYieldStrengthFyMpa ?? 350;

  const teeDesignation = rawInput.teeDesignation || "WT305x50.5";
  const b2 = rawInput.teeFlangeWidthB2Mm;
  const d2 = rawInput.teeDepthD2Mm;
  const A2 = rawInput.teeAreaA2Mm2;
  const Ix2 = rawInput.teeMomentOfInertiaIx2_1E6Mm4;
  const Iy2 = rawInput.teeMomentOfInertiaIy2_1E6Mm4;
  const y = rawInput.teeCgDistYMm;
  const Fy2 = rawInput.teeYieldStrengthFyMpa ?? 350;

  const Vf = rawInput.factoredShearForceVfKn;
  const D = rawInput.filletWeldSizeDMm;
  const s = rawInput.weldPitchSpacingSMm ?? 300;
  const phi = rawInput.resistanceFactorPhi ?? 0.90;
  const phi_w = rawInput.weldResistanceFactorPhiW ?? 0.67;

  // Validation guards
  if (b1 <= 0 || !Number.isFinite(b1)) throw new RangeError("I-beam flange width b1 must be positive");
  if (d1 <= 0 || !Number.isFinite(d1)) throw new RangeError("I-beam depth d1 must be positive");
  if (As1 <= 0 || !Number.isFinite(As1)) throw new RangeError("I-beam area As1 must be positive");
  if (Ix1 <= 0 || !Number.isFinite(Ix1)) throw new RangeError("I-beam Ix1 must be positive");
  if (Iy1 <= 0 || !Number.isFinite(Iy1)) throw new RangeError("I-beam Iy1 must be positive");
  if (Fy1 <= 0 || !Number.isFinite(Fy1)) throw new RangeError("I-beam yield strength Fy1 must be positive");

  if (b2 <= 0 || !Number.isFinite(b2)) throw new RangeError("T-section flange width b2 must be positive");
  if (d2 <= 0 || !Number.isFinite(d2)) throw new RangeError("T-section depth d2 must be positive");
  if (A2 <= 0 || !Number.isFinite(A2)) throw new RangeError("T-section area A2 must be positive");
  if (Ix2 <= 0 || !Number.isFinite(Ix2)) throw new RangeError("T-section Ix2 must be positive");
  if (Iy2 <= 0 || !Number.isFinite(Iy2)) throw new RangeError("T-section Iy2 must be positive");
  if (y <= 0 || y >= d2 || !Number.isFinite(y)) {
    throw new RangeError("T-section centroid y must be positive and less than depth d2");
  }
  if (Fy2 <= 0 || !Number.isFinite(Fy2)) throw new RangeError("T-section yield strength Fy2 must be positive");

  if (Vf < 0 || !Number.isFinite(Vf)) throw new RangeError("Factored shear force Vf must be non-negative");
  if (D <= 0 || !Number.isFinite(D)) throw new RangeError("Weld size D must be positive");
  if (s <= 0 || !Number.isFinite(s)) throw new RangeError("Weld pitch spacing s must be positive");
  if (phi <= 0 || phi > 1.0) throw new RangeError("Resistance factor phi must be between 0 and 1.0");

  // 1. Cross-sectional Geometry
  const totalDepthHMm = d1 + d2;
  const totalAreaAMm2 = As1 + A2;
  const nominalWeightKnM = totalAreaAMm2 * 7.698e-5;
  const linearMassKgM = (nominalWeightKnM / 9.80665) * 1000;

  // Centroid (Neutral Axis) location from bottom of combined section
  // Bottom of section is the flange face of the inverted T
  const distToCgFromBotYbMm = (A2 * y + As1 * (d2 + d1 / 2)) / totalAreaAMm2;
  const distToCgFromTopYtMm = totalDepthHMm - distToCgFromBotYbMm;

  // 2. Major Axis (X-X) Inertia via Parallel Axis Theorem
  const iBeamCentroidFromBot = d2 + d1 / 2;
  const iBeamIxAboutCombinedCg1E6Mm4 =
    Ix1 + (As1 * Math.pow(distToCgFromBotYbMm - iBeamCentroidFromBot, 2)) / 1e6;

  const teeIxAboutCombinedCg1E6Mm4 =
    Ix2 + (A2 * Math.pow(distToCgFromBotYbMm - y, 2)) / 1e6;

  const totalMomentOfInertiaIx1E6Mm4 =
    iBeamIxAboutCombinedCg1E6Mm4 + teeIxAboutCombinedCg1E6Mm4;

  const sectionModulusTopSxt1E3Mm3 =
    (totalMomentOfInertiaIx1E6Mm4 * 1e6) / distToCgFromTopYtMm / 1000;
  const sectionModulusBotSxb1E3Mm3 =
    (totalMomentOfInertiaIx1E6Mm4 * 1e6) / distToCgFromBotYbMm / 1000;
  const governingSectionModulusSx1E3Mm3 = Math.min(
    sectionModulusTopSxt1E3Mm3,
    sectionModulusBotSxb1E3Mm3,
  );
  const radiusOfGyrationRxMm = Math.sqrt(
    (totalMomentOfInertiaIx1E6Mm4 * 1e6) / totalAreaAMm2,
  );

  // 3. Minor Axis (Y-Y) Inertia
  const totalMomentOfInertiaIy1E6Mm4 = Iy1 + Iy2;
  const sectionModulusSy1_1E3Mm3 =
    (totalMomentOfInertiaIy1E6Mm4 * 1e6) / (b1 / 2) / 1000;
  const sectionModulusSy2_1E3Mm3 =
    (totalMomentOfInertiaIy1E6Mm4 * 1e6) / (b2 / 2) / 1000;
  const radiusOfGyrationRyMm = Math.sqrt(
    (totalMomentOfInertiaIy1E6Mm4 * 1e6) / totalAreaAMm2,
  );

  // 4. Factored Moment Capacities (CAN/CSA S16)
  const factoredMomentCapacityTopMrxKnm =
    phi * sectionModulusTopSxt1E3Mm3 * 1e3 * Fy1 * 1e-6;
  const factoredMomentCapacityBotMrxKnm =
    phi * sectionModulusBotSxb1E3Mm3 * 1e3 * Fy2 * 1e-6;
  const governingFactoredMomentCapacityMrxKnm = Math.min(
    factoredMomentCapacityTopMrxKnm,
    factoredMomentCapacityBotMrxKnm,
  );

  // 5. Interface Horizontal Shear Flow & Weld Connection
  const yBarToTeeCentroidMm = distToCgFromBotYbMm - y;
  const firstMomentOfAreaQMm3 = A2 * yBarToTeeCentroidMm;
  const shearFlowQKnMm = (Vf * firstMomentOfAreaQMm3) / (totalMomentOfInertiaIx1E6Mm4 * 1e6);

  const unitWeldResistanceVrKnMm = getUnitWeldResistance(D);

  // End weld development length: (phi * A2 * Fy2) / (2 * vr * 1000) (converting N to kN)
  const endWeldLengthMm = (phi * A2 * Fy2) / (2 * unitWeldResistanceVrKnMm * 1000);
  const roundedEndWeldLengthMm = Math.ceil(endWeldLengthMm / 25) * 25;

  // Intermittent weld length at pitch s: q * s / (2 * vr)
  const intermittentWeldLengthAtPitchMm = (shearFlowQKnMm * s) / (2 * unitWeldResistanceVrKnMm);
  const roundedWeldLengthAtPitchMm = Math.ceil(intermittentWeldLengthAtPitchMm / 25) * 25;
  const weldStatus: "PASS" | "INCREASE SIZE" =
    intermittentWeldLengthAtPitchMm <= s ? "PASS" : "INCREASE SIZE";

  // Comparison metrics vs base I-beam
  const baseSx1E3 = (Ix1 * 1e6) / (d1 / 2) / 1000;
  const depthIncreasePercent = ((totalDepthHMm - d1) / d1) * 100;
  const areaIncreasePercent = ((totalAreaAMm2 - As1) / As1) * 100;
  const momentOfInertiaIxIncreasePercent =
    ((totalMomentOfInertiaIx1E6Mm4 - Ix1) / Ix1) * 100;
  const governingSxIncreasePercent =
    ((governingSectionModulusSx1E3Mm3 - baseSx1E3) / baseSx1E3) * 100;

  return {
    inputs: {
      iBeamDesignation,
      iBeamFlangeWidthB1Mm: b1,
      iBeamDepthD1Mm: d1,
      iBeamAreaAs1Mm2: As1,
      iBeamMomentOfInertiaIx1_1E6Mm4: Ix1,
      iBeamMomentOfInertiaIy1_1E6Mm4: Iy1,
      iBeamYieldStrengthFyMpa: Fy1,
      teeDesignation,
      teeFlangeWidthB2Mm: b2,
      teeDepthD2Mm: d2,
      teeAreaA2Mm2: A2,
      teeMomentOfInertiaIx2_1E6Mm4: Ix2,
      teeMomentOfInertiaIy2_1E6Mm4: Iy2,
      teeCgDistYMm: y,
      teeYieldStrengthFyMpa: Fy2,
      factoredShearForceVfKn: Vf,
      filletWeldSizeDMm: D,
      weldPitchSpacingSMm: s,
      resistanceFactorPhi: phi,
      weldResistanceFactorPhiW: phi_w,
    },
    totalDepthHMm,
    totalAreaAMm2,
    nominalWeightKnM,
    linearMassKgM,
    distToCgFromBotYbMm,
    distToCgFromTopYtMm,
    iBeamIxAboutCombinedCg1E6Mm4,
    teeIxAboutCombinedCg1E6Mm4,
    totalMomentOfInertiaIx1E6Mm4,
    sectionModulusTopSxt1E3Mm3,
    sectionModulusBotSxb1E3Mm3,
    governingSectionModulusSx1E3Mm3,
    radiusOfGyrationRxMm,
    totalMomentOfInertiaIy1E6Mm4,
    sectionModulusSy1_1E3Mm3,
    sectionModulusSy2_1E3Mm3,
    radiusOfGyrationRyMm,
    factoredMomentCapacityTopMrxKnm,
    factoredMomentCapacityBotMrxKnm,
    governingFactoredMomentCapacityMrxKnm,
    yBarToTeeCentroidMm,
    firstMomentOfAreaQMm3,
    shearFlowQKnMm,
    unitWeldResistanceVrKnMm,
    endWeldLengthMm,
    roundedEndWeldLengthMm,
    intermittentWeldLengthAtPitchMm,
    roundedWeldLengthAtPitchMm,
    weldStatus,
    depthIncreasePercent,
    areaIncreasePercent,
    momentOfInertiaIxIncreasePercent,
    governingSxIncreasePercent,
  };
}

/**
 * Standard Presets & Yolles Workbook Benchmarks
 * Lineage: From Joseph/I-SECTION AND INVERTED T SECTION.xls (Yolles Partnership Inc.)
 */
export const I_SECTION_WITH_INVERTED_TEE_PRESETS: Record<
  string,
  ISectionWithInvertedTeeInput & { name: string; description: string }
> = {
  "workbook-benchmark-1": {
    name: "Yolles Benchmark 1 (W610x125 + WT305x50.5, Vf = 500 kN)",
    description:
      "Exact workbook column C2: W610x125 beam with WT305x50.5 inverted tee, 6mm fillet weld @ 300mm spacing, Vf = 500 kN.",
    iBeamDesignation: "W610x125",
    iBeamFlangeWidthB1Mm: 229.0,
    iBeamDepthD1Mm: 612.0,
    iBeamAreaAs1Mm2: 15900.0,
    iBeamMomentOfInertiaIx1_1E6Mm4: 985.0,
    iBeamMomentOfInertiaIy1_1E6Mm4: 39.3,
    iBeamYieldStrengthFyMpa: 350.0,
    teeDesignation: "WT305x50.5",
    teeFlangeWidthB2Mm: 228.0,
    teeDepthD2Mm: 302.0,
    teeAreaA2Mm2: 6480.0,
    teeMomentOfInertiaIx2_1E6Mm4: 57.2,
    teeMomentOfInertiaIy2_1E6Mm4: 14.7,
    teeCgDistYMm: 77.6,
    teeYieldStrengthFyMpa: 350.0,
    factoredShearForceVfKn: 500.0,
    filletWeldSizeDMm: 6.0,
    weldPitchSpacingSMm: 300.0,
    resistanceFactorPhi: 0.90,
  },
  "workbook-benchmark-2": {
    name: "Yolles Benchmark 2 (W610x125 + WT305x50.5, Vf = 700 kN)",
    description:
      "Exact workbook column C3: high shear demand Vf = 700 kN yielding shear flow q = 0.731 kN/mm and 125mm welds @ 300mm.",
    iBeamDesignation: "W610x125",
    iBeamFlangeWidthB1Mm: 229.0,
    iBeamDepthD1Mm: 612.0,
    iBeamAreaAs1Mm2: 15900.0,
    iBeamMomentOfInertiaIx1_1E6Mm4: 985.0,
    iBeamMomentOfInertiaIy1_1E6Mm4: 39.3,
    iBeamYieldStrengthFyMpa: 350.0,
    teeDesignation: "WT305x50.5",
    teeFlangeWidthB2Mm: 228.0,
    teeDepthD2Mm: 302.0,
    teeAreaA2Mm2: 6480.0,
    teeMomentOfInertiaIx2_1E6Mm4: 57.2,
    teeMomentOfInertiaIy2_1E6Mm4: 14.7,
    teeCgDistYMm: 77.6,
    teeYieldStrengthFyMpa: 350.0,
    factoredShearForceVfKn: 700.0,
    filletWeldSizeDMm: 6.0,
    weldPitchSpacingSMm: 300.0,
    resistanceFactorPhi: 0.90,
  },
  "workbook-benchmark-5": {
    name: "Yolles Benchmark 5 (W610x125 + WT305x50.5, Vf = 1000 kN)",
    description:
      "Exact workbook column C6: heavy shear load Vf = 1000 kN yielding shear flow q = 1.045 kN/mm and 175mm welds @ 300mm.",
    iBeamDesignation: "W610x125",
    iBeamFlangeWidthB1Mm: 229.0,
    iBeamDepthD1Mm: 612.0,
    iBeamAreaAs1Mm2: 15900.0,
    iBeamMomentOfInertiaIx1_1E6Mm4: 985.0,
    iBeamMomentOfInertiaIy1_1E6Mm4: 39.3,
    iBeamYieldStrengthFyMpa: 350.0,
    teeDesignation: "WT305x50.5",
    teeFlangeWidthB2Mm: 228.0,
    teeDepthD2Mm: 302.0,
    teeAreaA2Mm2: 6480.0,
    teeMomentOfInertiaIx2_1E6Mm4: 57.2,
    teeMomentOfInertiaIy2_1E6Mm4: 14.7,
    teeCgDistYMm: 77.6,
    teeYieldStrengthFyMpa: 350.0,
    factoredShearForceVfKn: 1000.0,
    filletWeldSizeDMm: 6.0,
    weldPitchSpacingSMm: 300.0,
    resistanceFactorPhi: 0.90,
  },
  "cisc-w460-wt180": {
    name: "Medium Floor Girder Retrofit (W460x60 + WT180x24)",
    description:
      "Standard Canadian building retrofit: W460x60 base beam strengthened with WT180x24 inverted tee, Vf = 350 kN, 6mm welds.",
    iBeamDesignation: "W460x60",
    iBeamFlangeWidthB1Mm: 177.0,
    iBeamDepthD1Mm: 455.0,
    iBeamAreaAs1Mm2: 7590.0,
    iBeamMomentOfInertiaIx1_1E6Mm4: 255.0,
    iBeamMomentOfInertiaIy1_1E6Mm4: 11.2,
    iBeamYieldStrengthFyMpa: 350.0,
    teeDesignation: "WT180x24",
    teeFlangeWidthB2Mm: 171.0,
    teeDepthD2Mm: 179.0,
    teeAreaA2Mm2: 3040.0,
    teeMomentOfInertiaIx2_1E6Mm4: 7.3,
    teeMomentOfInertiaIy2_1E6Mm4: 4.8,
    teeCgDistYMm: 43.0,
    teeYieldStrengthFyMpa: 350.0,
    factoredShearForceVfKn: 350.0,
    filletWeldSizeDMm: 6.0,
    weldPitchSpacingSMm: 300.0,
    resistanceFactorPhi: 0.90,
  },
};
