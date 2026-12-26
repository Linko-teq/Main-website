/**
 * Steel I-Section Properties and Capacities Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures):
 *   Clause 11: Width-to-thickness ratio limits for I-sections & section classification (Class 1, 2, 3, or 4).
 *   Clause 13.3: Factored axial compressive resistance Cr of columns and compression members.
 *   Clause 13.5 & 13.6: Factored moment resistance Mrx, plastic moment Mp, yield moment My,
 *   and elastic lateral-torsional buckling moment Mu with warping constant Cw and St. Venant torsion J.
 *   Clause 13.4.1: Factored web shear resistance of unstiffened/stiffened web panels without
 *   tension field action (Vr,end) and with tension field action post-buckling reserve (Vr,int).
 *   Table 1 & Table 2: Slenderness limits for elements in compression and flexure.
 * - CSA S16.1-94 (Limit States Design of Steel Structures — SI Metric Units).
 *
 * Lineage and Context:
 * - Direct clean-room analytical implementation and verification against the Canadian structural
 *   engineering design aid authored by Halcrow Yolles / Joseph Fu / Chad Urbshott / S. Smith
 *   (Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/From Joseph/I-SECTION.xls", Sheet "I-Sect").
 * - Covers standard hot-rolled wide-flange shapes (W-shapes, S-shapes, M-shapes) and welded wide-flange
 *   sections (WWF) as well as custom fabricated plate girders under axial load, major-axis bending,
 *   and transverse web shear.
 *
 * Core Engineering Formulations:
 * 1. Geometry & Areas:
 *    - Flange width b, flange thickness t, total section depth d, web thickness w.
 *    - Clear web height: h = d - 2*t (mm).
 *    - Cross-sectional area: A = 2*b*t + w*h (mm²).
 *    - Linear weight: Wt = A * 7.698e-5 (kN/m).
 *    - Linear mass: m = A * 7.85e-3 (kg/m).
 *    - Yield compression capacity: Cy = A * Fy / 1000 (kN).
 *
 * 2. Section Classification per CAN/CSA S16 Clause 11:
 *    - Flange slenderness ratio: b / (2*t) for unstiffened elements in compression.
 *      Class 1 limit: b / (2*t) <= 145 / sqrt(Fy)
 *      Class 2 limit: b / (2*t) <= 170 / sqrt(Fy)
 *      Class 3 limit: b / (2*t) <= 200 / sqrt(Fy)
 *      Otherwise: Class 4 (slender).
 *    - Web slenderness ratio: h / w under flexure and axial compression:
 *      Class 1 limit: h / w <= (1100 / sqrt(Fy)) * (1 - 0.39 * Cf / Cy)
 *      Class 2 limit: h / w <= (1700 / sqrt(Fy)) * (1 - 0.61 * Cf / Cy)
 *      Class 3 limit: h / w <= (1900 / sqrt(Fy)) * (1 - 0.65 * Cf / Cy)
 *      Otherwise: Class 4 (slender).
 *    - Overall governing section class: Class = max(FlangeClass, WebClass).
 *
 * 3. Strong Axis (X-X) Bending Properties:
 *    - Moment of inertia: Ix = [2 * (b * t³ / 12 + b * t * ((d - t)/2)²) + w * h³ / 12] / 10⁶ (10⁶ mm⁴).
 *    - Elastic section modulus: Sx = 2 * Ix * 10³ / d (10³ mm³).
 *    - Radius of gyration: rx = sqrt(Ix * 10⁶ / A) (mm).
 *    - Plastic section modulus: Zx = [b * t * (d - t) + w * h² / 4] / 1000 (10³ mm³).
 *
 * 4. Weak Axis (Y-Y) Bending Properties:
 *    - Moment of inertia: Iy = [2 * (t * b³ / 12) + h * w³ / 12] / 10⁶ (10⁶ mm⁴).
 *    - Elastic section modulus: Sy = 2 * Iy * 10³ / b (10³ mm³).
 *    - Radius of gyration: ry = sqrt(Iy * 10⁶ / A) (mm).
 *    - Plastic section modulus: Zy = [2 * (t * b² / 4) + h * w² / 4] / 1000 (10³ mm³).
 *
 * 5. Torsion & Warping Constants:
 *    - St. Venant torsional constant for open I-section:
 *      J = (2 * b * t³ + h * w³) / 3 / 1000 (10³ mm⁴).
 *    - Warping constant:
 *      Cw = (Iy * 10⁶ * (d - t)² / 4) / 10⁹ (10⁹ mm⁶).
 *
 * 6. Factored Moment Resistance (Mrx, phi = 0.90):
 *    - Plastic moment: Mp = Zx * Fy / 1000 (kN·m).
 *    - Yield moment: My = Sx * Fy / 1000 (kN·m).
 *    - Lateral-torsional buckling moment:
 *      Mu = (omega2 * pi / Lu) * sqrt(E * Iy * G * J + (pi * E / Lu)² * Iy * Cw) * 10⁻⁶ (kN·m).
 *    - For Class 1 & 2 sections:
 *      If Lu = 0: Mrx = 0.90 * Mp
 *      If Mu > 0.67 * Mp: Mrx = min(0.90 * Mp, 1.15 * 0.90 * Mp * (1 - 0.28 * Mp / Mu))
 *      Else: Mrx = 0.90 * Mu
 *    - For Class 3 sections:
 *      If Lu = 0: Mrx = 0.90 * My
 *      If Mu > 0.67 * My: Mrx = min(0.90 * My, 1.15 * 0.90 * My * (1 - 0.28 * My / Mu))
 *      Else: Mrx = 0.90 * Mu
 *
 * 7. Factored Compressive Resistance (Cr, phi = 0.90):
 *    - Column slenderness parameter: lambda = (K * Lu / ry) * sqrt(Fy / (pi² * E)).
 *    - Euler buckling load: Ce = pi² * E * Iy * 10⁶ / Lu² / 1000 (kN).
 *    - Factored resistance per CSA S16 Cl. 13.3:
 *      Cr_calc = 0.90 * A * Fy * (1 + lambda^(2*n))^(-1/n) / 1000 (kN).
 *      n = 1.34 for hot-rolled shapes (Type R), n = 2.24 for welded plate girders (Type G).
 *      Cr = min(Ce, Cr_calc).
 *
 * 8. Factored Shear Resistance (Vr, phi = 0.90):
 *    - Shear area: Aw = d * w for rolled shapes (Type R), Aw = h * w for welded girders (Type G).
 *    - Shear buckling coefficient kv based on aspect ratio a / h:
 *      If a / h < 1.0: kv = 4.0 + 5.34 / (a / h)²
 *      Else: kv = 5.34 + 4.0 / (a / h)²
 *    - Web slenderness limits (621*sqrt(kv/Fy), 502*sqrt(kv/Fy), 439*sqrt(kv/Fy)):
 *      End panel without tension field action (Vr,end, Ft = 0).
 *      Internal panel with tension field action (Vr,int, Ft > 0).
 *      Vr = 0.90 * Aw * Fs / 1000 (kN).
 */

export type SteelSectionType = "R" | "G";

export interface SteelISectionInput {
  /** Optional descriptive identifier (e.g. "W310x129" or "WWF1200x263") */
  designation?: string;
  /** Flange width b (mm) */
  flangeWidthBMm: number;
  /** Flange thickness t (mm) */
  flangeThicknessTMm: number;
  /** Total section depth d (mm) */
  totalDepthDMm: number;
  /** Web thickness w (mm) */
  webThicknessWMm: number;
  /** Section type: "R" for hot-rolled shapes, "G" for welded plate girders */
  sectionType?: SteelSectionType;
  /** Specified minimum steel yield strength Fy (MPa), default 350 MPa */
  yieldStrengthFyMpa?: number;
  /** Unsupported length for buckling & lateral-torsional buckling Lu (mm), default 5000 mm */
  unsupportedLengthLuMm?: number;
  /** Factored axial compressive load Cf (kN), default 0 kN */
  factoredAxialLoadCfKn?: number;
  /** Factored bending moment Mf (kN·m), default 0 kN·m */
  factoredMomentMfKnm?: number;
  /** Effective column length factor K, default 1.0 */
  effectiveLengthFactorK?: number;
  /** Compressive resistance parameter n per CSA S16 Cl. 13.3 (1.34 for rolled, 2.24 for welded girder) */
  compressiveResistanceExponentN?: number;
  /** Lateral torsional buckling coefficient omega2 per CSA S16 Cl. 13.6, default 1.0 */
  bendingCoefficientOmega2?: number;
  /** End panel transverse stiffener spacing a_end (mm), default 500 mm */
  endStiffenerSpacingAEndMm?: number;
  /** Internal panel transverse stiffener spacing a_int (mm), default 5000 mm */
  internalStiffenerSpacingAIntMm?: number;
  /** Modulus of elasticity of structural steel E (MPa), default 200,000 MPa */
  elasticModulusEMpa?: number;
  /** Shear modulus of structural steel G (MPa), default 77,000 MPa */
  shearModulusGMpa?: number;
}

export interface SteelISectionOutput {
  inputs: Required<SteelISectionInput>;
  /** Clear internal web height h = d - 2*t (mm) */
  internalWebHeightHMm: number;
  /** Cross-sectional area A (mm²) */
  crossSectionalAreaAMm2: number;
  /** Linear weight Wt (kN/m) */
  nominalWeightKnM: number;
  /** Linear mass m (kg/m) */
  nominalMassKgM: number;

  /** Flange width-to-thickness ratio b / (2*t) */
  flangeRatio: number;
  /** Flange slenderness class per CSA S16 (1, 2, 3, or 4) */
  flangeClass: 1 | 2 | 3 | 4;
  /** Web depth-to-thickness ratio h / w */
  webRatio: number;
  /** Web slenderness class per CSA S16 (1, 2, 3, or 4) */
  webClass: 1 | 2 | 3 | 4;
  /** Overall governing section class: max(FlangeClass, WebClass) */
  overallSectionClass: 1 | 2 | 3 | 4;
  /** Compressive resistance at yield stress Cy = A * Fy / 1000 (kN) */
  yieldCompressionCyKn: number;

  /** Strong-axis (X-X) moment of inertia Ix (10⁶ mm⁴) */
  momentOfInertiaIx1E6Mm4: number;
  /** Strong-axis (X-X) elastic section modulus Sx (10³ mm³) */
  elasticSectionModulusSx1E3Mm3: number;
  /** Strong-axis (X-X) radius of gyration rx (mm) */
  radiusOfGyrationRxMm: number;
  /** Strong-axis (X-X) plastic section modulus Zx (10³ mm³) */
  plasticSectionModulusZx1E3Mm3: number;

  /** Weak-axis (Y-Y) moment of inertia Iy (10⁶ mm⁴) */
  momentOfInertiaIy1E6Mm4: number;
  /** Weak-axis (Y-Y) elastic section modulus Sy (10³ mm³) */
  elasticSectionModulusSy1E3Mm3: number;
  /** Weak-axis (Y-Y) radius of gyration ry (mm) */
  radiusOfGyrationRyMm: number;
  /** Weak-axis (Y-Y) plastic section modulus Zy (10³ mm³) */
  plasticSectionModulusZy1E3Mm3: number;

  /** St. Venant torsional constant J (10³ mm⁴) */
  torsionalConstantJ1E3Mm4: number;
  /** Warping torsional constant Cw (10⁹ mm⁶) */
  warpingConstantCw1E9Mm6: number;

  /** Plastic moment capacity Mp = Zx * Fy / 1000 (kN·m) */
  plasticMomentMpKnm: number;
  /** Yield moment capacity My = Sx * Fy / 1000 (kN·m) */
  yieldMomentMyKnm: number;
  /** Elastic lateral-torsional buckling moment Mu (kN·m) */
  elasticLtbMomentMuKnm: number;
  /** Factored flexural resistance Mrx (kN·m) */
  factoredMomentResistanceMrxKnm: number;

  /** Column slenderness parameter lambda */
  columnSlendernessLambda: number;
  /** Euler elastic column buckling load Ce (kN) */
  eulerBucklingCeKn: number;
  /** Factored compressive resistance Cr (kN) */
  factoredCompressiveResistanceCrKn: number;

  /** Shear buckling coefficient for end panel kv,end */
  shearBucklingCoefficientKvEnd: number;
  /** Shear buckling coefficient for internal panel kv,int */
  shearBucklingCoefficientKvInt: number;
  /** Effective shear area Aw (mm²) */
  shearAreaAwMm2: number;
  /** Factored shear resistance of end panel without tension field action Vr,end (kN) */
  factoredShearResistanceEndVrKn: number;
  /** Factored shear resistance of internal panel with tension field action Vr,int (kN) */
  factoredShearResistanceIntVrKn: number;

  /** Demand-to-capacity ratio for axial compression Cf / Cr */
  axialUtilizationRatio: number;
  /** Demand-to-capacity ratio for flexure Mf / Mrx */
  momentUtilizationRatio: number;
  /** Informational notices and standard limit warnings */
  warnings: readonly string[];
}

/**
 * Computes the shear buckling coefficient kv for a rectangular web panel.
 */
export function calculateShearBucklingCoefficientKv(aspectRatio: number): number {
  if (aspectRatio <= 0 || !Number.isFinite(aspectRatio)) return 5.34;
  if (aspectRatio < 1.0) {
    return 4.0 + 5.34 / (aspectRatio * aspectRatio);
  }
  return 5.34 + 4.0 / (aspectRatio * aspectRatio);
}

/**
 * Computes web shear stress resistance Fs (MPa) according to CAN/CSA S16 / S16.1.
 * For end panels (isEnd = true), tension field action cannot develop (Ft = 0).
 * For internal panels (isEnd = false), tension field action post-buckling reserve is included.
 */
export function calculateWebShearStressFs(
  h: number,
  w: number,
  a: number,
  Fy: number,
  isEnd: boolean,
): { Fs: number; kv: number; isSlender: boolean } {
  if (w <= 0 || h <= 0 || Fy <= 0) return { Fs: 0, kv: 5.34, isSlender: false };

  const hw = h / w;
  if (hw > 83000.0 / Fy) {
    return { Fs: 0, kv: 5.34, isSlender: true };
  }

  const aspectRatio = a / h;
  const kv = calculateShearBucklingCoefficientKv(aspectRatio);

  const slenderLim1 = 621.0 * Math.sqrt(kv / Fy);
  const slenderLim2 = 502.0 * Math.sqrt(kv / Fy);
  const slenderLim3 = 439.0 * Math.sqrt(kv / Fy);

  let Fs: number;
  let Ft = 0.0;

  if (hw > slenderLim1) {
    const Fcre = (180000.0 * kv) / (hw * hw);
    if (!isEnd) {
      Ft = (0.5 * Fy - 0.866 * Fcre) * Math.pow(1.0 + aspectRatio * aspectRatio, -0.5);
    }
    Fs = Fcre + Ft;
  } else if (hw > slenderLim2) {
    const Fcri = (290.0 * Math.sqrt(Fy * kv)) / hw;
    if (!isEnd) {
      Ft = (0.5 * Fy - 0.866 * Fcri) * Math.pow(1.0 + aspectRatio * aspectRatio, -0.5);
    }
    Fs = Fcri + Ft;
  } else if (hw > slenderLim3) {
    Fs = (290.0 * Math.sqrt(Fy * kv)) / hw;
  } else {
    Fs = 0.66 * Fy;
  }

  return { Fs, kv, isSlender: false };
}

/**
 * Evaluates CAN/CSA S16 / S16.1 width-to-thickness limits and returns the cross-section class (1, 2, 3, or 4).
 */
export function classifySteelISection(
  b: number,
  t: number,
  h: number,
  w: number,
  Fy: number,
  Cf: number,
  Cy: number,
): {
  flangeClass: 1 | 2 | 3 | 4;
  webClass: 1 | 2 | 3 | 4;
  overallClass: 1 | 2 | 3 | 4;
} {
  // Flange unstiffened element in compression: b / (2*t)
  const flangeRatio = b / (2.0 * t);
  const flLim1 = 145.0 / Math.sqrt(Fy);
  const flLim2 = 170.0 / Math.sqrt(Fy);
  const flLim3 = 200.0 / Math.sqrt(Fy);

  let flangeClass: 1 | 2 | 3 | 4;
  if (flangeRatio <= flLim1) flangeClass = 1;
  else if (flangeRatio <= flLim2) flangeClass = 2;
  else if (flangeRatio <= flLim3) flangeClass = 3;
  else flangeClass = 4;

  const webRatio = h / w;
  const axialRatio = Cy > 0 ? Cf / Cy : 0;
  const webLim1 = (1100.0 / Math.sqrt(Fy)) * Math.max(0, 1.0 - 0.39 * axialRatio);
  const webLim2 = (1700.0 / Math.sqrt(Fy)) * Math.max(0, 1.0 - 0.61 * axialRatio);
  const webLim3 = (1900.0 / Math.sqrt(Fy)) * Math.max(0, 1.0 - 0.65 * axialRatio);

  let webClass: 1 | 2 | 3 | 4;
  if (webRatio <= webLim1) webClass = 1;
  else if (webRatio <= webLim2) webClass = 2;
  else if (webRatio <= webLim3) webClass = 3;
  else webClass = 4;

  const overallClass = Math.max(flangeClass, webClass) as 1 | 2 | 3 | 4;
  return { flangeClass, webClass, overallClass };
}

/**
 * Standard published Canadian benchmark sections for steel I-section design.
 */
export const STANDARD_STEEL_I_SECTIONS = [
  {
    designation: "W310x129",
    flangeWidthBMm: 308.0,
    flangeThicknessTMm: 20.6,
    totalDepthDMm: 318.0,
    webThicknessWMm: 13.1,
    yieldStrengthFyMpa: 300.0,
    sectionType: "R" as const,
    unsupportedLengthLuMm: 5000.0,
    endStiffenerSpacingAEndMm: 500.0,
    internalStiffenerSpacingAIntMm: 5000.0,
  },
  {
    designation: "W840x527",
    flangeWidthBMm: 409.0,
    flangeThicknessTMm: 53.1,
    totalDepthDMm: 903.0,
    webThicknessWMm: 29.5,
    yieldStrengthFyMpa: 300.0,
    sectionType: "R" as const,
    unsupportedLengthLuMm: 8000.0,
    endStiffenerSpacingAEndMm: 800.0,
    internalStiffenerSpacingAIntMm: 1200.0,
  },
  {
    designation: "WWF1200x263",
    flangeWidthBMm: 300.0,
    flangeThicknessTMm: 25.0,
    totalDepthDMm: 1200.0,
    webThicknessWMm: 16.0,
    yieldStrengthFyMpa: 350.0,
    sectionType: "G" as const,
    unsupportedLengthLuMm: 10000.0,
    endStiffenerSpacingAEndMm: 2000.0,
    internalStiffenerSpacingAIntMm: 2000.0,
  },
  {
    designation: "Airport Plate Girder",
    flangeWidthBMm: 500.0,
    flangeThicknessTMm: 35.0,
    totalDepthDMm: 1400.0,
    webThicknessWMm: 16.0,
    yieldStrengthFyMpa: 350.0,
    sectionType: "G" as const,
    unsupportedLengthLuMm: 10000.0,
    endStiffenerSpacingAEndMm: 2000.0,
    internalStiffenerSpacingAIntMm: 2000.0,
  },
  {
    designation: "W610x92",
    flangeWidthBMm: 179.0,
    flangeThicknessTMm: 11.2,
    totalDepthDMm: 603.0,
    webThicknessWMm: 8.0,
    yieldStrengthFyMpa: 350.0,
    sectionType: "R" as const,
    unsupportedLengthLuMm: 6000.0,
    endStiffenerSpacingAEndMm: 1000.0,
    internalStiffenerSpacingAIntMm: 3000.0,
  },
  {
    designation: "W360x79",
    flangeWidthBMm: 254.0,
    flangeThicknessTMm: 14.9,
    totalDepthDMm: 359.0,
    webThicknessWMm: 9.4,
    yieldStrengthFyMpa: 350.0,
    sectionType: "R" as const,
    unsupportedLengthLuMm: 4500.0,
    endStiffenerSpacingAEndMm: 800.0,
    internalStiffenerSpacingAIntMm: 4000.0,
  },
] as const;

/**
 * Pure TypeScript engineering calculation engine for steel I-section properties and capacities per CAN/CSA S16.
 */
export function calculateSteelISection(input: SteelISectionInput): SteelISectionOutput {
  const b = input.flangeWidthBMm;
  const t = input.flangeThicknessTMm;
  const d = input.totalDepthDMm;
  const w = input.webThicknessWMm;
  const sectionType = input.sectionType ?? "R";
  const Fy = input.yieldStrengthFyMpa ?? 350;
  const Lu = input.unsupportedLengthLuMm ?? 5000;
  const Cf = input.factoredAxialLoadCfKn ?? 0;
  const Mf = input.factoredMomentMfKnm ?? 0;
  const K = input.effectiveLengthFactorK ?? 1.0;
  const defaultN = sectionType === "G" ? 2.24 : 1.34;
  const n = input.compressiveResistanceExponentN ?? defaultN;
  const omega2 = input.bendingCoefficientOmega2 ?? 1.0;
  const aEnd = input.endStiffenerSpacingAEndMm ?? 500;
  const aInt = input.internalStiffenerSpacingAIntMm ?? 5000;
  const E = input.elasticModulusEMpa ?? 200000;
  const G = input.shearModulusGMpa ?? 77000;
  const designation = input.designation ?? `I-Sect ${d}x${b}x${w}`;

  const warnings: string[] = [];

  if (b <= 0 || d <= 0 || t <= 0 || w <= 0) {
    throw new Error("Section dimensions (flangeWidthBMm, totalDepthDMm, flangeThicknessTMm, webThicknessWMm) must be strictly positive numbers.");
  }
  if (d <= 2 * t) {
    throw new Error(`Total depth d (${d} mm) must exceed twice flange thickness 2*t (${2 * t} mm).`);
  }
  if (b <= w) {
    throw new Error(`Flange width b (${b} mm) must exceed web thickness w (${w} mm).`);
  }
  if (Fy <= 0) {
    throw new Error(`Yield strength Fy (${Fy} MPa) must be strictly positive.`);
  }

  const h = d - 2.0 * t;

  // Cross sectional area and mass
  const A = 2.0 * b * t + w * h;
  const nominalWeightKnM = A * 7.698e-5;
  const nominalMassKgM = A * 7.85e-3;

  const Cy = (A * Fy) / 1000.0;

  // Section classification per CSA S16 Cl. 11
  const { flangeClass, webClass, overallClass } = classifySteelISection(b, t, h, w, Fy, Cf, Cy);
  const flangeRatio = b / (2.0 * t);
  const webRatio = h / w;

  if (overallClass === 4) {
    warnings.push("Section is Class 4 (slender). Effective section properties per CSA S16 Cl. 13.5 must be applied.");
  }

  // Major axis X-X
  const Ix = (2.0 * (b * Math.pow(t, 3) / 12.0 + b * t * Math.pow((d - t) / 2.0, 2)) + w * Math.pow(h, 3) / 12.0) / 1e6;
  const Sx = (2.0 * Ix * 1e3) / d;
  const rx = Math.sqrt((Ix * 1e6) / A);
  const Zx = (b * t * (d - t) + w * Math.pow(h, 2) / 4.0) / 1e3;

  // Minor axis Y-Y
  const Iy = (2.0 * (t * Math.pow(b, 3) / 12.0) + h * Math.pow(w, 3) / 12.0) / 1e6;
  const Sy = (2.0 * Iy * 1e3) / b;
  const ry = Math.sqrt((Iy * 1e6) / A);
  const Zy = (2.0 * (t * Math.pow(b, 2) / 4.0) + h * Math.pow(w, 2) / 4.0) / 1e3;

  // Torsional properties for open I-section
  const J = (2.0 * b * Math.pow(t, 3) + h * Math.pow(w, 3)) / 3.0 / 1e3;
  const Cw = (Iy * 1e6 * Math.pow(d - t, 2) / 4.0) / 1e9;

  // Capacities
  const Mp = (Zx * Fy) / 1000.0;
  const My = (Sx * Fy) / 1000.0;

  // Lateral torsional buckling Mu (kN·m) per CSA S16 Cl. 13.6
  let Mu: number;
  if (Lu === 0) {
    Mu = 1e99;
  } else {
    const term1 = E * Iy * 1e6 * G * J * 1e3;
    const term2 = Math.pow((Math.PI * E) / Lu, 2) * Iy * 1e6 * Cw * 1e9;
    Mu = ((omega2 * Math.PI) / Lu) * (Math.sqrt(term1 + term2) / 1e6);
  }

  // Factored moment resistance Mrx (kN·m) per CSA S16 Cl. 13.5 / 13.6
  let Mrx = 0.0;
  if (overallClass === 4) {
    Mrx = 0.0;
  } else if (Lu === 0) {
    if (overallClass === 1 || overallClass === 2) {
      Mrx = 0.9 * Mp;
    } else {
      Mrx = 0.9 * My;
    }
  } else {
    if (overallClass === 1 || overallClass === 2) {
      if (Mu > 0.67 * Mp) {
        Mrx = 1.15 * 0.9 * Mp * (1.0 - (0.28 * Mp) / Mu);
        if (Mrx > 0.9 * Mp) Mrx = 0.9 * Mp;
      } else {
        Mrx = 0.9 * Mu;
      }
    } else if (overallClass === 3) {
      if (Mu > 0.67 * My) {
        Mrx = 1.15 * 0.9 * My * (1.0 - (0.28 * My) / Mu);
        if (Mrx > 0.9 * My) Mrx = 0.9 * My;
      } else {
        Mrx = 0.9 * Mu;
      }
    }
  }

  // Column buckling & compression Cr (kN) per CSA S16 Cl. 13.3
  const lambda = ((K * Lu) / ry) * Math.sqrt(Fy / (Math.PI * Math.PI * E));

  let Ce: number;
  if (Lu === 0) {
    Ce = 1e99;
  } else {
    Ce = (Math.PI * Math.PI * E * Iy * 1e6) / (Lu * Lu) / 1000.0;
  }

  let Cr = 0.0;
  if (overallClass === 4) {
    Cr = 0.0;
  } else {
    const CrCalc = (0.9 * A * Fy * Math.pow(1.0 + Math.pow(lambda, 2.0 * n), -1.0 / n)) / 1000.0;
    Cr = Math.min(Ce, CrCalc);
  }

  // Single web shear resistances (end and internal panels)
  // Shear area Aw: d * w for rolled shapes (Type R), h * w for welded girders (Type G)
  const Aw = sectionType === "G" ? h * w : d * w;

  const endShear = calculateWebShearStressFs(h, w, aEnd, Fy, true);
  const intShear = calculateWebShearStressFs(h, w, aInt, Fy, false);

  if (endShear.isSlender || intShear.isSlender) {
    warnings.push("Web slenderness h/w exceeds 83,000 / Fy. Transverse web stiffeners required per CSA S16.");
  }

  const VrEnd = (0.9 * Aw * endShear.Fs) / 1000.0;
  const VrInt = (0.9 * Aw * intShear.Fs) / 1000.0;

  // Demand-capacity ratios
  const axialUtilizationRatio = Cr > 0 ? Cf / Cr : 0;
  const momentUtilizationRatio = Mrx > 0 ? Mf / Mrx : 0;

  if (axialUtilizationRatio > 1.0) {
    warnings.push(`Axial compression Cf (${Cf} kN) exceeds factored resistance Cr (${Cr.toFixed(1)} kN).`);
  }
  if (momentUtilizationRatio > 1.0) {
    warnings.push(`Bending moment Mf (${Mf} kN·m) exceeds factored resistance Mrx (${Mrx.toFixed(1)} kN·m).`);
  }

  return {
    inputs: {
      designation,
      flangeWidthBMm: b,
      flangeThicknessTMm: t,
      totalDepthDMm: d,
      webThicknessWMm: w,
      sectionType,
      yieldStrengthFyMpa: Fy,
      unsupportedLengthLuMm: Lu,
      factoredAxialLoadCfKn: Cf,
      factoredMomentMfKnm: Mf,
      effectiveLengthFactorK: K,
      compressiveResistanceExponentN: n,
      bendingCoefficientOmega2: omega2,
      endStiffenerSpacingAEndMm: aEnd,
      internalStiffenerSpacingAIntMm: aInt,
      elasticModulusEMpa: E,
      shearModulusGMpa: G,
    },
    internalWebHeightHMm: h,
    crossSectionalAreaAMm2: A,
    nominalWeightKnM,
    nominalMassKgM,
    flangeRatio,
    flangeClass,
    webRatio,
    webClass,
    overallSectionClass: overallClass,
    yieldCompressionCyKn: Cy,
    momentOfInertiaIx1E6Mm4: Ix,
    elasticSectionModulusSx1E3Mm3: Sx,
    radiusOfGyrationRxMm: rx,
    plasticSectionModulusZx1E3Mm3: Zx,
    momentOfInertiaIy1E6Mm4: Iy,
    elasticSectionModulusSy1E3Mm3: Sy,
    radiusOfGyrationRyMm: ry,
    plasticSectionModulusZy1E3Mm3: Zy,
    torsionalConstantJ1E3Mm4: J,
    warpingConstantCw1E9Mm6: Cw,
    plasticMomentMpKnm: Mp,
    yieldMomentMyKnm: My,
    elasticLtbMomentMuKnm: Mu,
    factoredMomentResistanceMrxKnm: Mrx,
    columnSlendernessLambda: lambda,
    eulerBucklingCeKn: Ce,
    factoredCompressiveResistanceCrKn: Cr,
    shearBucklingCoefficientKvEnd: endShear.kv,
    shearBucklingCoefficientKvInt: intShear.kv,
    shearAreaAwMm2: Aw,
    factoredShearResistanceEndVrKn: VrEnd,
    factoredShearResistanceIntVrKn: VrInt,
    axialUtilizationRatio,
    momentUtilizationRatio,
    warnings,
  };
}
