/**
 * Asymmetric Steel I-Section Properties Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures)
 *   Clause 11: Width-to-Thickness Ratios (Section Classification: Class 1, 2, 3, 4);
 *   Clause 13.5 & 13.6: Bending Resistance of Singly Symmetric / Asymmetric Members;
 *   Clause 13.6: Lateral-Torsional Buckling of Monosymmetric I-Sections and Warping (Cw, J);
 *   Table 1: Slenderness limits for elements in compression.
 * - CSA S16.1-94 (Limit States Design of Steel Structures — SI Units)
 *
 * Lineage & Provenance:
 * - Direct analytical parity against Halcrow Yolles / Joseph Fu Canadian engineering workbook:
 *   "Linko-teq/Linkoteq_Excels": "From Joseph/ASYMETRIC-I-SECTION.xls"
 *   Sheets: "General", "I-Sect(Assym.)"
 *   Authors: Joseph Fu, Chad Urbshott, S. Smith (Yolles Partnership Inc.)
 *
 * Mechanics & Mathematical Formulations:
 * 1. Geometry & Areas:
 *    - Top flange area: A1 = b1 * t1
 *    - Bottom flange area: A2 = b2 * t2
 *    - Clear web area: Aw = w * h
 *    - Total cross-sectional area: A = A1 + A2 + Aw (mm^2)
 *    - Total section depth: d = t1 + h + t2 (mm)
 *    - Linear weight: Wt = A * 7.698e-5 kN/m (steel density 7850 kg/m^3, g = 9.80665 m/s^2)
 *
 * 2. Neutral Axis & Major Axis (X-X) Bending:
 *    - Dist from bottom to ENA: y1 = [A1*(d - t1/2) + Aw*(t2 + h/2) + A2*(t2/2)] / A (mm)
 *    - Dist from top to ENA: y2 = d - y1 (mm)
 *    - Top flange inertia: Ix1 = (b1 * t1^3) / 12 + A1 * (y2 - t1/2)^2
 *    - Bottom flange inertia: Ix2 = (b2 * t2^3) / 12 + A2 * (y1 - t2/2)^2
 *    - Web inertia: Ixw = (w * h^3) / 12 + Aw * (y1 - t2 - h/2)^2
 *    - Total Ix = (Ix1 + Ix2 + Ixw) / 10^6 (10^6 mm^4)
 *    - Bottom section modulus: Sxb = (Ix * 1000) / y1 (10^3 mm^3)
 *    - Top section modulus: Sxt = (Ix * 1000) / y2 (10^3 mm^3)
 *    - Radius of gyration: rx = sqrt(Ix * 10^6 / A) (mm)
 *
 * 3. Minor Axis (Y-Y) Bending:
 *    - Top flange: Iy1 = (t1 * b1^3) / 12
 *    - Bottom flange: Iy2 = (t2 * b2^3) / 12
 *    - Web: Iyw = (h * w^3) / 12
 *    - Total Iy = (Iy1 + Iy2 + Iyw) / 10^6 (10^6 mm^4)
 *    - Section moduli: Sy1 = (Iy * 1000) / (b1 / 2); Sy2 = (Iy * 1000) / (b2 / 2) (10^3 mm^3)
 *    - Radius of gyration: ry = sqrt(Iy * 10^6 / A) (mm)
 *
 * 4. Torsional & Warping Properties:
 *    - St. Venant torsional constant: J = (b1*t1^3 + b2*t2^3 + h*w^3) / (3 * 1000) (10^3 mm^4)
 *    - Flange centroid separation: hs = d - (t1 + t2) / 2 (mm)
 *    - Warping constant: Cw = [hs^2 * Iy1 * Iy2] / (Iy * 10^6 * 10^9) (10^9 mm^6)
 *    - Shear center location:
 *      e1 = hs * Iy2 / (Iy1 + Iy2) (from top flange centroid)
 *      e2 = hs * Iy1 / (Iy1 + Iy2) (from bottom flange centroid)
 *      ysc = t2/2 + e2 (from bottom fiber)
 *      yo = ysc - y1 (shear center eccentricity from ENA)
 *
 * 5. Plastic Properties:
 *    - Plastic neutral axis (PNA) equal-area split
 *    - Plastic modulus Zx and Zy (10^3 mm^3)
 *
 * 6. Factored Moment Capacities (Fully Laterally Supported):
 *    - Mrx,bot = Sxb * 0.90 * Fy * 0.001 (kN·m)
 *    - Mrx,top = Sxt * 0.90 * Fy * 0.001 (kN·m)
 *    - Plastic capacity: Mpx = Zx * 0.90 * Fy * 0.001 (kN·m)
 */

export type AsymmetricSteelISectionInput = {
  /** Width of top flange (mm) */
  b1Mm: number;
  /** Thickness of top flange (mm) */
  t1Mm: number;
  /** Width of bottom flange (mm) */
  b2Mm: number;
  /** Thickness of bottom flange (mm) */
  t2Mm: number;
  /** Thickness of web (mm) */
  wMm: number;
  /** Clear height of web (mm) */
  hMm: number;
  /** Specified yield strength of steel Fy (MPa) */
  yieldStrengthFyMpa: number;
  /** Optional section description / label */
  designation?: string;
  /** Optional resistance factor phi (defaults to 0.90 per CAN/CSA S16) */
  resistanceFactorPhi?: number;
};

export type SteelSectionClass = 1 | 2 | 3 | 4;

export type AsymmetricSteelISectionOutput = {
  inputs: AsymmetricSteelISectionInput;
  /** Overall depth d = t1 + h + t2 (mm) */
  totalDepthDMm: number;
  /** Component areas (mm^2) */
  topFlangeAreaA1Mm2: number;
  botFlangeAreaA2Mm2: number;
  webAreaAwMm2: number;
  totalAreaAMm2: number;

  /** Weight and mass */
  nominalWeightKnM: number;
  linearMassKgM: number;

  /** Centroid and Neutral Axis (mm) */
  distFromBotToEnaY1Mm: number;
  distFromTopToEnaY2Mm: number;
  distFromBotToPnaMm: number;
  pnaLocation: "web" | "top_flange" | "bottom_flange";

  /** Strong-Axis (X-X) Bending */
  momentOfInertiaIx1E6Mm4: number;
  momentOfInertiaIxMm4: number;
  sectionModulusBotSxb1E3Mm3: number;
  sectionModulusTopSxt1E3Mm3: number;
  governingElasticModulusSx1E3Mm3: number;
  radiusOfGyrationRxMm: number;
  plasticModulusZx1E3Mm3: number;
  shapeFactorX: number;
  factoredMomentCapacityBotMrxKnm: number;
  factoredMomentCapacityTopMrxKnm: number;
  governingElasticMomentCapacityMrxKnm: number;
  factoredPlasticMomentCapacityMpxKnm: number;

  /** Weak-Axis (Y-Y) Bending */
  momentOfInertiaIy1E6Mm4: number;
  momentOfInertiaIyMm4: number;
  topFlangeWeakInertiaIy1Mm4: number;
  botFlangeWeakInertiaIy2Mm4: number;
  webWeakInertiaIywMm4: number;
  sectionModulusSy11E3Mm3: number;
  sectionModulusSy21E3Mm3: number;
  governingWeakModulusSy1E3Mm3: number;
  radiusOfGyrationRyMm: number;
  plasticModulusZy1E3Mm3: number;
  shapeFactorY: number;

  /** Torsional & Warping Properties */
  flangeCentroidDistanceHsMm: number;
  torsionalConstantJ1E3Mm4: number;
  torsionalConstantJMm4: number;
  warpingConstantCw1E9Mm6: number;
  warpingConstantCwMm6: number;
  shearCenterDistFromTopFlangeE1Mm: number;
  shearCenterDistFromBotFlangeE2Mm: number;
  shearCenterHeightFromBotYscMm: number;
  shearCenterEccentricityYoMm: number;
  monosymmetryParameterBetaXMm: number;

  /** CSA S16 Classification */
  topFlangeSlenderness: number;
  topFlangeClass: SteelSectionClass;
  botFlangeSlenderness: number;
  botFlangeClass: SteelSectionClass;
  webSlenderness: number;
  webDepthInCompressionHcMm: number;
  webClass: SteelSectionClass;
  governingSectionClass: SteelSectionClass;

  /** Status Flags & Warnings */
  isSymmetric: boolean;
  isTopFlangeDominant: boolean;
  flangeAreaRatio: number;
  warnings: readonly string[];
};

export const ASYMMETRIC_STEEL_PRESETS: Record<string, AsymmetricSteelISectionInput> = {
  "workbook-benchmark-1": {
    designation: "Halcrow Yolles Benchmark 1 (W530x138 modified)",
    b1Mm: 220,
    t1Mm: 24,
    b2Mm: 180,
    t2Mm: 20,
    wMm: 15,
    hMm: 500,
    yieldStrengthFyMpa: 300,
    resistanceFactorPhi: 0.90,
  },
  "workbook-benchmark-2": {
    designation: "Halcrow Yolles Benchmark 2 (W360 Crane Girder with Cap)",
    b1Mm: 300,
    t1Mm: 12,
    b2Mm: 150,
    t2Mm: 10,
    wMm: 8,
    hMm: 350,
    yieldStrengthFyMpa: 350,
    resistanceFactorPhi: 0.90,
  },
  "crane-runway-girder": {
    designation: "Industrial Crane Runway Girder with Wide Top Flange",
    b1Mm: 380,
    t1Mm: 25,
    b2Mm: 220,
    t2Mm: 16,
    wMm: 12,
    hMm: 650,
    yieldStrengthFyMpa: 350,
    resistanceFactorPhi: 0.90,
  },
  "monorail-hoist-beam": {
    designation: "Monorail Hoist Beam with Heavy Bottom Track Flange",
    b1Mm: 200,
    t1Mm: 14,
    b2Mm: 300,
    t2Mm: 28,
    wMm: 14,
    hMm: 450,
    yieldStrengthFyMpa: 350,
    resistanceFactorPhi: 0.90,
  },
  "symmetric-w530x138": {
    designation: "Symmetric Reference Profile (W530x138)",
    b1Mm: 211,
    t1Mm: 21.1,
    b2Mm: 211,
    t2Mm: 21.1,
    wMm: 12.7,
    hMm: 496.8,
    yieldStrengthFyMpa: 350,
    resistanceFactorPhi: 0.90,
  },
};

/**
 * Classifies a plate element in compression according to CAN/CSA S16 Table 1.
 */
function classifyFlange(slenderness: number, fy: number): SteelSectionClass {
  const sqrtFy = Math.sqrt(fy);
  const limit1 = 145 / sqrtFy;
  const limit2 = 170 / sqrtFy;
  const limit3 = 200 / sqrtFy;
  if (slenderness <= limit1) return 1;
  if (slenderness <= limit2) return 2;
  if (slenderness <= limit3) return 3;
  return 4;
}

/**
 * Classifies a web in flexural compression according to CAN/CSA S16 Table 1.
 */
function classifyWeb(hcOverW: number, fy: number): SteelSectionClass {
  const sqrtFy = Math.sqrt(fy);
  const limit1 = 670 / sqrtFy;
  const limit2 = 820 / sqrtFy;
  const limit3 = 1700 / sqrtFy;
  if (hcOverW <= limit1) return 1;
  if (hcOverW <= limit2) return 2;
  if (hcOverW <= limit3) return 3;
  return 4;
}

/**
 * Pure TypeScript engineering calculation engine for Asymmetric Steel I-Section Properties.
 */
export function calculateAsymmetricSteelISection(
  input: AsymmetricSteelISectionInput,
): AsymmetricSteelISectionOutput {
  const { b1Mm, t1Mm, b2Mm, t2Mm, wMm, hMm, yieldStrengthFyMpa } = input;
  const phi = input.resistanceFactorPhi ?? 0.90;

  // Strict physical validity checks
  if (
    !Number.isFinite(b1Mm) ||
    !Number.isFinite(t1Mm) ||
    !Number.isFinite(b2Mm) ||
    !Number.isFinite(t2Mm) ||
    !Number.isFinite(wMm) ||
    !Number.isFinite(hMm) ||
    !Number.isFinite(yieldStrengthFyMpa)
  ) {
    throw new Error("All geometric dimensions and yield strength must be finite numbers.");
  }

  if (b1Mm <= 0 || t1Mm <= 0 || b2Mm <= 0 || t2Mm <= 0 || wMm <= 0 || hMm <= 0) {
    throw new Error("All cross-section dimensions (b1, t1, b2, t2, w, h) must be strictly greater than zero.");
  }

  if (yieldStrengthFyMpa <= 0) {
    throw new Error("Yield strength Fy must be strictly greater than zero.");
  }

  const warnings: string[] = [];

  if (wMm >= b1Mm || wMm >= b2Mm) {
    warnings.push(
      `Web thickness (${wMm} mm) exceeds or equals flange width (Top: ${b1Mm} mm, Bot: ${b2Mm} mm). Cross-section geometry is invalid.`,
    );
  }

  if (hMm / wMm > 300) {
    warnings.push(
      `Web slenderness h/w = ${(hMm / wMm).toFixed(1)} exceeds 300. Web buckling or stiffeners required per CSA S16.`,
    );
  }

  if (b1Mm / (2 * t1Mm) > 30 || b2Mm / (2 * t2Mm) > 30) {
    warnings.push(
      "Flange outstand width-to-thickness ratio exceeds 30. Local flange buckling is highly critical (Class 4).",
    );
  }

  // 1. Component & Total Areas
  const topFlangeAreaA1Mm2 = b1Mm * t1Mm;
  const botFlangeAreaA2Mm2 = b2Mm * t2Mm;
  const webAreaAwMm2 = wMm * hMm;
  const totalAreaAMm2 = topFlangeAreaA1Mm2 + botFlangeAreaA2Mm2 + webAreaAwMm2;

  // Total Depth
  const totalDepthDMm = t1Mm + hMm + t2Mm;

  // Linear Mass & Nominal Weight
  // In Yolles workbook: Wt = A * 7.698e-5 kN/m
  const nominalWeightKnM = totalAreaAMm2 * 7.698e-5;
  const linearMassKgM = totalAreaAMm2 * 0.007850;

  // 2. Neutral Axis (Centroids from bottom fiber)
  // Top flange centroid from bot: d - t1/2
  // Web centroid from bot: t2 + h/2
  // Bottom flange centroid from bot: t2/2
  const yTopCentroid = totalDepthDMm - t1Mm / 2;
  const yWebCentroid = t2Mm + hMm / 2;
  const yBotCentroid = t2Mm / 2;

  const firstMomentOfArea =
    topFlangeAreaA1Mm2 * yTopCentroid +
    webAreaAwMm2 * yWebCentroid +
    botFlangeAreaA2Mm2 * yBotCentroid;

  const distFromBotToEnaY1Mm = firstMomentOfArea / totalAreaAMm2;
  const distFromTopToEnaY2Mm = totalDepthDMm - distFromBotToEnaY1Mm;

  // 3. Strong-Axis Moment of Inertia (Parallel Axis Theorem)
  // Top flange:
  const Ix1 = (b1Mm * Math.pow(t1Mm, 3)) / 12 + topFlangeAreaA1Mm2 * Math.pow(distFromTopToEnaY2Mm - t1Mm / 2, 2);
  // Bottom flange:
  const Ix2 = (b2Mm * Math.pow(t2Mm, 3)) / 12 + botFlangeAreaA2Mm2 * Math.pow(distFromBotToEnaY1Mm - t2Mm / 2, 2);
  // Web:
  const Ixw = (wMm * Math.pow(hMm, 3)) / 12 + webAreaAwMm2 * Math.pow(distFromBotToEnaY1Mm - t2Mm - hMm / 2, 2);

  const momentOfInertiaIxMm4 = Ix1 + Ix2 + Ixw;
  const momentOfInertiaIx1E6Mm4 = momentOfInertiaIxMm4 / 1e6;

  // Elastic Section Moduli (Strong Axis)
  const sectionModulusBotSxb1E3Mm3 = (momentOfInertiaIx1E6Mm4 * 1000) / distFromBotToEnaY1Mm;
  const sectionModulusTopSxt1E3Mm3 = (momentOfInertiaIx1E6Mm4 * 1000) / distFromTopToEnaY2Mm;
  const governingElasticModulusSx1E3Mm3 = Math.min(sectionModulusBotSxb1E3Mm3, sectionModulusTopSxt1E3Mm3);

  // Radius of Gyration X
  const radiusOfGyrationRxMm = Math.sqrt(momentOfInertiaIxMm4 / totalAreaAMm2);

  // 4. Weak-Axis Moment of Inertia (Symmetric about web)
  const topFlangeWeakInertiaIy1Mm4 = (t1Mm * Math.pow(b1Mm, 3)) / 12;
  const botFlangeWeakInertiaIy2Mm4 = (t2Mm * Math.pow(b2Mm, 3)) / 12;
  const webWeakInertiaIywMm4 = (hMm * Math.pow(wMm, 3)) / 12;

  const momentOfInertiaIyMm4 = topFlangeWeakInertiaIy1Mm4 + botFlangeWeakInertiaIy2Mm4 + webWeakInertiaIywMm4;
  const momentOfInertiaIy1E6Mm4 = momentOfInertiaIyMm4 / 1e6;

  // Elastic Section Moduli (Weak Axis)
  const sectionModulusSy11E3Mm3 = (momentOfInertiaIy1E6Mm4 * 1000) / (b1Mm / 2);
  const sectionModulusSy21E3Mm3 = (momentOfInertiaIy1E6Mm4 * 1000) / (b2Mm / 2);
  const governingWeakModulusSy1E3Mm3 = Math.min(sectionModulusSy11E3Mm3, sectionModulusSy21E3Mm3);

  // Radius of Gyration Y
  const radiusOfGyrationRyMm = Math.sqrt(momentOfInertiaIyMm4 / totalAreaAMm2);

  // 5. Torsional & Warping Properties
  // St. Venant torsional constant J (open thin-walled profile)
  const torsionalConstantJMm4 = (b1Mm * Math.pow(t1Mm, 3) + b2Mm * Math.pow(t2Mm, 3) + hMm * Math.pow(wMm, 3)) / 3;
  const torsionalConstantJ1E3Mm4 = torsionalConstantJMm4 / 1000;

  // Flange centroid separation
  const flangeCentroidDistanceHsMm = totalDepthDMm - (t1Mm + t2Mm) / 2;

  // Warping constant Cw per Yolles formula:
  // Cw = [hs^2 * Iy1 * Iy2] / Iy
  const warpingConstantCwMm6 =
    (Math.pow(flangeCentroidDistanceHsMm, 2) * topFlangeWeakInertiaIy1Mm4 * botFlangeWeakInertiaIy2Mm4) /
    momentOfInertiaIyMm4;
  const warpingConstantCw1E9Mm6 = warpingConstantCwMm6 / 1e9;

  // Shear Center Location:
  // e1 from top flange centroid, e2 from bottom flange centroid
  const sumFlangeWeakInertia = topFlangeWeakInertiaIy1Mm4 + botFlangeWeakInertiaIy2Mm4;
  const shearCenterDistFromTopFlangeE1Mm =
    sumFlangeWeakInertia > 0 ? (flangeCentroidDistanceHsMm * botFlangeWeakInertiaIy2Mm4) / sumFlangeWeakInertia : 0;
  const shearCenterDistFromBotFlangeE2Mm = flangeCentroidDistanceHsMm - shearCenterDistFromTopFlangeE1Mm;
  const shearCenterHeightFromBotYscMm = t2Mm / 2 + shearCenterDistFromBotFlangeE2Mm;
  const shearCenterEccentricityYoMm = shearCenterHeightFromBotYscMm - distFromBotToEnaY1Mm;

  // Monosymmetry parameter beta_x per CAN/CSA S16 Cl. 13.6
  // beta_x ~ [ (y2 - t1/2)*Iy1 - (y1 - t2/2)*Iy2 ] / Ix_raw * 0.9 - 2*yo
  const distTopFlangeToEna = distFromTopToEnaY2Mm - t1Mm / 2;
  const distBotFlangeToEna = distFromBotToEnaY1Mm - t2Mm / 2;
  const monosymmetryParameterBetaXMm =
    (distTopFlangeToEna * topFlangeWeakInertiaIy1Mm4 - distBotFlangeToEna * botFlangeWeakInertiaIy2Mm4) /
      momentOfInertiaIxMm4 -
    2 * shearCenterEccentricityYoMm;

  // 6. Plastic Neutral Axis (PNA) and Plastic Modulus Zx
  const halfArea = totalAreaAMm2 / 2;
  let distFromBotToPnaMm = 0;
  let pnaLocation: "web" | "top_flange" | "bottom_flange" = "web";
  let plasticModulusZxMm3 = 0;

  if (botFlangeAreaA2Mm2 >= halfArea) {
    // PNA in bottom flange
    pnaLocation = "bottom_flange";
    distFromBotToPnaMm = halfArea / b2Mm;
    const yPna = distFromBotToPnaMm;
    const lowerBotFlange = b2Mm * yPna * (yPna / 2);
    const upperBotFlange = b2Mm * (t2Mm - yPna) * ((t2Mm - yPna) / 2);
    const webContrib = webAreaAwMm2 * (yWebCentroid - yPna);
    const topFlangeContrib = topFlangeAreaA1Mm2 * (yTopCentroid - yPna);
    plasticModulusZxMm3 = lowerBotFlange + upperBotFlange + webContrib + topFlangeContrib;
  } else if (botFlangeAreaA2Mm2 + webAreaAwMm2 >= halfArea) {
    // PNA in web (standard case)
    pnaLocation = "web";
    const webDistFromBotOfWeb = (halfArea - botFlangeAreaA2Mm2) / wMm;
    distFromBotToPnaMm = t2Mm + webDistFromBotOfWeb;
    const yPna = distFromBotToPnaMm;
    const hWebLower = webDistFromBotOfWeb;
    const hWebUpper = hMm - webDistFromBotOfWeb;

    const botFlangeContrib = botFlangeAreaA2Mm2 * (yPna - yBotCentroid);
    const lowerWebContrib = wMm * Math.pow(hWebLower, 2) / 2;
    const upperWebContrib = wMm * Math.pow(hWebUpper, 2) / 2;
    const topFlangeContrib = topFlangeAreaA1Mm2 * (yTopCentroid - yPna);

    plasticModulusZxMm3 = botFlangeContrib + lowerWebContrib + upperWebContrib + topFlangeContrib;
  } else {
    // PNA in top flange
    pnaLocation = "top_flange";
    const topDistFromTopOfFlange = halfArea / b1Mm;
    distFromBotToPnaMm = totalDepthDMm - topDistFromTopOfFlange;
    const yPna = distFromBotToPnaMm;
    const upperTopFlange = b1Mm * topDistFromTopOfFlange * (topDistFromTopOfFlange / 2);
    const lowerTopFlange = b1Mm * (t1Mm - topDistFromTopOfFlange) * ((t1Mm - topDistFromTopOfFlange) / 2);
    const webContrib = webAreaAwMm2 * (yPna - yWebCentroid);
    const botFlangeContrib = botFlangeAreaA2Mm2 * (yPna - yBotCentroid);
    plasticModulusZxMm3 = upperTopFlange + lowerTopFlange + webContrib + botFlangeContrib;
  }

  const plasticModulusZx1E3Mm3 = plasticModulusZxMm3 / 1000;
  const shapeFactorX = plasticModulusZx1E3Mm3 / governingElasticModulusSx1E3Mm3;

  // Minor axis plastic modulus Zy (symmetric about web)
  const plasticModulusZyMm3 =
    (t1Mm * Math.pow(b1Mm, 2)) / 4 + (t2Mm * Math.pow(b2Mm, 2)) / 4 + (hMm * Math.pow(wMm, 2)) / 4;
  const plasticModulusZy1E3Mm3 = plasticModulusZyMm3 / 1000;
  const shapeFactorY = plasticModulusZy1E3Mm3 / governingWeakModulusSy1E3Mm3;

  // 7. Factored Moment Capacities (Fully Laterally Supported)
  // Matching Yolles workbook rows 43 & 44:
  // Mrx_bot = Sxb * 0.90 * Fy * 0.001
  // Mrx_top = Sxt * 0.90 * Fy * 0.001
  const factoredMomentCapacityBotMrxKnm = sectionModulusBotSxb1E3Mm3 * phi * yieldStrengthFyMpa * 0.001;
  const factoredMomentCapacityTopMrxKnm = sectionModulusTopSxt1E3Mm3 * phi * yieldStrengthFyMpa * 0.001;
  const governingElasticMomentCapacityMrxKnm = Math.min(
    factoredMomentCapacityBotMrxKnm,
    factoredMomentCapacityTopMrxKnm,
  );
  const factoredPlasticMomentCapacityMpxKnm = plasticModulusZx1E3Mm3 * phi * yieldStrengthFyMpa * 0.001;

  // 8. Slenderness & Section Classification per CAN/CSA S16
  const topFlangeOutstand = (b1Mm - wMm) / 2;
  const topFlangeSlenderness = topFlangeOutstand / t1Mm;
  const topFlangeClass = classifyFlange(topFlangeSlenderness, yieldStrengthFyMpa);

  const botFlangeOutstand = (b2Mm - wMm) / 2;
  const botFlangeSlenderness = botFlangeOutstand / t2Mm;
  const botFlangeClass = classifyFlange(botFlangeSlenderness, yieldStrengthFyMpa);

  const webSlenderness = hMm / wMm;
  // Depth of web in compression under positive bending (top flange in compression):
  const webDepthInCompressionHcMm = Math.max(0, distFromTopToEnaY2Mm - t1Mm);
  const webHcOverW = webDepthInCompressionHcMm / wMm;
  const webClass = classifyWeb(webHcOverW, yieldStrengthFyMpa);

  const governingSectionClass = Math.max(topFlangeClass, botFlangeClass, webClass) as SteelSectionClass;

  const isSymmetric = Math.abs(b1Mm - b2Mm) < 0.1 && Math.abs(t1Mm - t2Mm) < 0.1;
  const isTopFlangeDominant = topFlangeAreaA1Mm2 >= botFlangeAreaA2Mm2;
  const flangeAreaRatio = topFlangeAreaA1Mm2 / botFlangeAreaA2Mm2;

  warnings.push(
    "NOTE: Moment capacities represent flexural strength for a fully laterally supported section. Verify lateral-torsional buckling (Clause 13.6) if unbraced.",
  );

  return {
    inputs: input,
    totalDepthDMm,
    topFlangeAreaA1Mm2,
    botFlangeAreaA2Mm2,
    webAreaAwMm2,
    totalAreaAMm2,
    nominalWeightKnM,
    linearMassKgM,
    distFromBotToEnaY1Mm,
    distFromTopToEnaY2Mm,
    distFromBotToPnaMm,
    pnaLocation,
    momentOfInertiaIx1E6Mm4,
    momentOfInertiaIxMm4,
    sectionModulusBotSxb1E3Mm3,
    sectionModulusTopSxt1E3Mm3,
    governingElasticModulusSx1E3Mm3,
    radiusOfGyrationRxMm,
    plasticModulusZx1E3Mm3,
    shapeFactorX,
    factoredMomentCapacityBotMrxKnm,
    factoredMomentCapacityTopMrxKnm,
    governingElasticMomentCapacityMrxKnm,
    factoredPlasticMomentCapacityMpxKnm,
    momentOfInertiaIy1E6Mm4,
    momentOfInertiaIyMm4,
    topFlangeWeakInertiaIy1Mm4,
    botFlangeWeakInertiaIy2Mm4,
    webWeakInertiaIywMm4,
    sectionModulusSy11E3Mm3,
    sectionModulusSy21E3Mm3,
    governingWeakModulusSy1E3Mm3,
    radiusOfGyrationRyMm,
    plasticModulusZy1E3Mm3,
    shapeFactorY,
    flangeCentroidDistanceHsMm,
    torsionalConstantJ1E3Mm4,
    torsionalConstantJMm4,
    warpingConstantCw1E9Mm6,
    warpingConstantCwMm6,
    shearCenterDistFromTopFlangeE1Mm,
    shearCenterDistFromBotFlangeE2Mm,
    shearCenterHeightFromBotYscMm,
    shearCenterEccentricityYoMm,
    monosymmetryParameterBetaXMm,
    topFlangeSlenderness,
    topFlangeClass,
    botFlangeSlenderness,
    botFlangeClass,
    webSlenderness,
    webDepthInCompressionHcMm,
    webClass,
    governingSectionClass,
    isSymmetric,
    isTopFlangeDominant,
    flangeAreaRatio,
    warnings,
  };
}
