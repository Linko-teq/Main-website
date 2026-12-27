/**
 * Hollow Steel Section Properties & Capacities Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures)
 *   Clause 11: Width-to-thickness ratio limits for hollow rectangular sections & section classification (Class 1, 2, 3, 4);
 *   Clause 13.3: Factored axial compressive resistance Cr of column and beam-column elements;
 *   Clause 13.5 & 13.6: Factored moment resistance Mrx, plastic moment Mp, yield moment My, and
 *     elastic lateral-torsional buckling moment Mu with warping constant Cw = 0 for closed rectangular hollow sections;
 *   Clause 13.4.1.3 & 13.4.1.4: Factored shear resistance of webs without tension field action (end panels)
 *     and with tension field action (interior panels) for dual web plates;
 *   Clause 13.8: Combined axial compression and biaxial bending interaction.
 * - CSA S16.1-94 (Limit States Design of Steel Structures — SI Metric Units)
 *
 * Lineage & Provenance:
 * - Direct clean-room analytical parity against Halcrow Yolles / Joseph Fu Canadian engineering workbook:
 *   "Linko-teq/Linkoteq_Excels": "Excell Spreadsheets/From Joseph/HOLLOW-SECTION.xls"
 *   Sheets: "General", "HSS_SECT"
 *   Authors: S. Smith, D. Tong, Joseph Fu, NP (Yolles Partnership Inc., 1998–2008)
 *
 * Mechanics & Mathematical Formulations:
 * 1. Geometry & Cross-Sectional Properties:
 *    - Width of section b (mm), Depth of section d (mm)
 *    - Top and bottom flange plate thickness t (mm), side web plate thickness w (mm)
 *    - Clear internal web height: h = d - 2*t (mm)
 *    - Clear internal flange width: b_int = b - 2*w (mm)
 *    - Total cross-sectional area: A = b*d - h*b_int = 2*b*t + 2*h*w (mm²)
 *    - Linear weight: Wt = A * 7.698e-5 (kN/m)
 *    - Linear mass: m = A * 7.85e-3 (kg/m)
 *
 * 2. Section Classification per CAN/CSA S16 / S16.1 Cl. 11:
 *    - Yield compressive capacity: Cy = A * Fy / 1000 (kN)
 *    - Flange width-to-thickness ratio b / t:
 *      b/t <= 420 / sqrt(Fy) -> Class 1
 *      b/t <= 525 / sqrt(Fy) -> Class 2
 *      b/t <= 670 / sqrt(Fy) -> Class 3
 *      else -> Class 4
 *    - Web depth-to-thickness ratio h / w (with axial load reduction factor):
 *      h/w <= (1100 / sqrt(Fy)) * (1 - 0.39 * Cf / Cy) -> Class 1
 *      h/w <= (1700 / sqrt(Fy)) * (1 - 0.61 * Cf / Cy) -> Class 2
 *      h/w <= (1900 / sqrt(Fy)) * (1 - 0.65 * Cf / Cy) -> Class 3
 *      else -> Class 4
 *    - Overall section class: max(Flange Class, Web Class)
 *
 * 3. Major Axis (X-X) Bending Properties:
 *    - Moment of inertia: Ix = (b*d³ - b_int*h³) / 12 / 1e6 (10⁶ mm⁴)
 *    - Elastic section modulus: Sx = (2 * Ix * 1e3) / d (10³ mm³)
 *    - Radius of gyration: rx = sqrt(Ix * 1e6 / A) (mm)
 *    - Plastic section modulus: Zx = (b*d² - b_int*h²) / 4 / 1e3 (10³ mm³)
 *
 * 4. Minor Axis (Y-Y) Bending Properties:
 *    - Moment of inertia: Iy = (d*b³ - h*b_int³) / 12 / 1e6 (10⁶ mm⁴)
 *    - Elastic section modulus: Sy = (2 * Iy * 1e3) / b (10³ mm³)
 *    - Radius of gyration: ry = sqrt(Iy * 1e6 / A) (mm)
 *    - Plastic section modulus: Zy = (d*b² - h*b_int²) / 4 / 1e3 (10³ mm³)
 *
 * 5. Torsion & Warping Constants:
 *    - Bredt's thin-walled closed single-cell formula:
 *      J = 2 * (b - w)² * (d - t)² / [ (b - w)/t + (d - t)/w ] / 1000 (10³ mm⁴)
 *    - Warping constant: Cw = 0 (10⁹ mm⁶) (negligible for closed hollow sections)
 *
 * 6. Factored Moment Resistance (Mrx):
 *    - Plastic moment: Mp = Zx * Fy / 1000 (kN·m)
 *    - Yield moment: My = Sx * Fy / 1000 (kN·m)
 *    - Elastic lateral-torsional buckling moment per CSA S16 Cl. 13.6:
 *      Mu = (omega2 * pi / Lu) * sqrt(E * Iy*1e6 * G * J*1e3) / 1e6 (kN·m)
 *    - Factored moment resistance Mrx (phi = 0.90):
 *      For Class 1 or 2:
 *        If Lu = 0: Mrx = 0.9 * Mp
 *        If Mu > 0.67 * Mp: Mrx = min(0.9 * Mp, 1.15 * 0.9 * Mp * (1 - 0.28 * Mp / Mu))
 *        Else: Mrx = 0.9 * Mu
 *      For Class 3:
 *        If Lu = 0: Mrx = 0.9 * My
 *        If Mu > 0.67 * My: Mrx = min(0.9 * My, 1.15 * 0.9 * My * (1 - 0.28 * My / Mu))
 *        Else: Mrx = 0.9 * Mu
 *      For Class 4: Flagged as Class 4 requiring effective section reduction.
 *
 * 7. Factored Compressive Resistance (Cr):
 *    - Radius of gyration r_min = min(rx, ry)
 *    - Column slenderness parameter: lambda = (K * Lu / r_min) * sqrt(Fy / (pi² * E))
 *    - Euler buckling load: Ce = pi² * E * min(Ix, Iy)*1e6 / Lu² / 1000 (kN)
 *    - Column resistance: Cr_calc = 0.9 * A * Fy * (1 + lambda^(2*n))^(-1/n) / 1000 (kN)
 *    - Factored compressive resistance: Cr = min(Ce, Cr_calc)
 *
 * 8. Factored Shear Resistance (Vr):
 *    - Total web area for dual webs: Aw = 2 * w * h (mm²)
 *    - Aspect ratio a / h:
 *      If a/h < 1: kv = 4 + 5.34 / (a/h)²
 *      Else: kv = 5.34 + 4 / (a/h)²
 *    - Web slenderness limits (621*sqrt(kv/Fy), 502*sqrt(kv/Fy), 439*sqrt(kv/Fy)):
 *      End panel without tension field action (shearend): Fs based on Fcre / Fcri / 0.66*Fy with Ft = 0.
 *      Internal panel with tension field action (shear): Fs includes Ft tension field post-buckling reserve.
 *      Factored resistance: Vr = 0.9 * Aw * Fs / 1000 (kN).
 */

export interface HollowSteelSectionInput {
  /** Optional descriptive identifier (e.g. "HSS 305x203x12.7" or "Box Girder BM-1") */
  designation?: string;
  /** Overall width of hollow box section b (mm) */
  widthBMm: number;
  /** Overall depth of hollow box section d (mm) */
  depthDMm: number;
  /** Flange plate thickness (top & bottom) t (mm) */
  flangeThicknessTMm: number;
  /** Web plate thickness (side plates) w (mm) */
  webThicknessWMm: number;
  /** Specified minimum steel yield strength Fy (MPa), default 350 MPa */
  yieldStrengthFyMpa?: number;
  /** Unsupported length for buckling & lateral-torsional buckling Lu (mm), default 2500 mm */
  unsupportedLengthLuMm?: number;
  /** Factored axial compressive load Cf (kN), default 0 kN */
  factoredAxialLoadCfKn?: number;
  /** Factored bending moment Mf (kN·m), default 0 kN·m */
  factoredMomentMfKnm?: number;
  /** Effective column length factor K, default 1.0 */
  effectiveLengthFactorK?: number;
  /** Compressive resistance parameter n per CSA S16 Cl. 13.3, default 1.34 */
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

export interface HollowSteelSectionOutput {
  inputs: Required<HollowSteelSectionInput>;
  /** Clear internal web height h = d - 2*t (mm) */
  internalWebHeightHMm: number;
  /** Clear internal width b_int = b - 2*w (mm) */
  internalClearWidthBIntMm: number;
  /** Total cross-sectional area A (mm²) */
  crossSectionalAreaAMm2: number;
  /** Linear weight Wt (kN/m) */
  nominalWeightKnM: number;
  /** Linear mass m (kg/m) */
  nominalMassKgM: number;

  /** Flange width-to-thickness ratio b / t */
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

  /** Minor-axis (Y-Y) moment of inertia Iy (10⁶ mm⁴) */
  momentOfInertiaIy1E6Mm4: number;
  /** Minor-axis (Y-Y) elastic section modulus Sy (10³ mm³) */
  elasticSectionModulusSy1E3Mm3: number;
  /** Minor-axis (Y-Y) radius of gyration ry (mm) */
  radiusOfGyrationRyMm: number;
  /** Minor-axis (Y-Y) plastic section modulus Zy (10³ mm³) */
  plasticSectionModulusZy1E3Mm3: number;

  /** St. Venant torsional constant J (10³ mm⁴) via Bredt's closed cell formula */
  torsionalConstantJ1E3Mm4: number;
  /** Warping constant Cw (10⁹ mm⁶) (zero for closed hollow sections) */
  warpingConstantCw1E9Mm6: number;

  /** Plastic moment capacity Mp = Zx * Fy / 1000 (kN·m) */
  plasticMomentCapacityMpKnm: number;
  /** Yield moment capacity My = Sx * Fy / 1000 (kN·m) */
  yieldMomentCapacityMyKnm: number;
  /** Elastic lateral torsional buckling moment Mu per CSA S16 Cl. 13.6 (kN·m) */
  elasticBucklingMomentMuKnm: number;
  /** Column slenderness parameter lambda */
  slendernessParameterLambda: number;
  /** Factored moment resistance Mrx per CSA S16 Cl. 13.5 & 13.6 (kN·m) */
  factoredMomentCapacityMrxKnm: number;
  /** Euler column buckling load Ce (kN) */
  eulerBucklingLoadCeKn: number;
  /** Factored compressive resistance Cr per CSA S16 Cl. 13.3 (kN) */
  factoredCompressiveResistanceCrKn: number;

  /** Shear buckling coefficient for end panel kv_end */
  shearBucklingCoeffKvEnd: number;
  /** Shear buckling coefficient for internal panel kv_int */
  shearBucklingCoeffKvInt: number;
  /** Factored shear resistance of end panel without tension field action Vr_end (kN) */
  factoredShearResistanceEndVrKn: number;
  /** Factored shear resistance of internal panel with tension field action Vr_int (kN) */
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
export function classifyHollowSection(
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
  const flangeRatio = b / t;
  const flLim1 = 420.0 / Math.sqrt(Fy);
  const flLim2 = 525.0 / Math.sqrt(Fy);
  const flLim3 = 670.0 / Math.sqrt(Fy);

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
 * Pure TypeScript engineering calculation engine for hollow steel section properties and capacities per CAN/CSA S16.
 */
export function calculateHollowSteelSection(input: HollowSteelSectionInput): HollowSteelSectionOutput {
  const b = input.widthBMm;
  const d = input.depthDMm;
  const t = input.flangeThicknessTMm;
  const w = input.webThicknessWMm;
  const Fy = input.yieldStrengthFyMpa ?? 350;
  const Lu = input.unsupportedLengthLuMm ?? 2500;
  const Cf = input.factoredAxialLoadCfKn ?? 0;
  const Mf = input.factoredMomentMfKnm ?? 0;
  const K = input.effectiveLengthFactorK ?? 1.0;
  const n = input.compressiveResistanceExponentN ?? 1.34;
  const omega2 = input.bendingCoefficientOmega2 ?? 1.0;
  const aEnd = input.endStiffenerSpacingAEndMm ?? 500;
  const aInt = input.internalStiffenerSpacingAIntMm ?? 5000;
  const E = input.elasticModulusEMpa ?? 200000;
  const G = input.shearModulusGMpa ?? 77000;
  const designation = input.designation ?? `HSS ${d}x${b}x${w}`;

  const warnings: string[] = [];

  if (b <= 0 || d <= 0 || t <= 0 || w <= 0) {
    throw new Error("Section dimensions (b, d, t, w) must be strictly positive numbers.");
  }
  if (d <= 2 * t) {
    throw new Error(`Total depth d (${d} mm) must exceed twice flange thickness 2*t (${2 * t} mm).`);
  }
  if (b <= 2 * w) {
    throw new Error(`Total width b (${b} mm) must exceed twice web thickness 2*w (${2 * w} mm).`);
  }
  if (Fy <= 0) {
    throw new Error(`Yield strength Fy (${Fy} MPa) must be strictly positive.`);
  }

  const h = d - 2.0 * t;
  const bInt = b - 2.0 * w;

  // Cross sectional area and mass
  const A = b * d - h * bInt;
  const nominalWeightKnM = A * 7.698e-5;
  const nominalMassKgM = A * 7.85e-3;

  const Cy = (A * Fy) / 1000.0;

  // Section classification per CSA S16 Cl. 11
  const { flangeClass, webClass, overallClass } = classifyHollowSection(b, t, h, w, Fy, Cf, Cy);
  const flangeRatio = b / t;
  const webRatio = h / w;

  if (overallClass === 4) {
    warnings.push("Section is Class 4 (slender). Effective section properties per CSA S16 Cl. 13.5 must be applied.");
  }

  // Major axis X-X
  const Ix = (b * Math.pow(d, 3) - bInt * Math.pow(h, 3)) / 12.0 / 1e6;
  const Sx = (2.0 * Ix * 1e3) / d;
  const rx = Math.sqrt((Ix * 1e6) / A);
  const Zx = (b * Math.pow(d, 2) - bInt * Math.pow(h, 2)) / 4.0 / 1e3;

  // Minor axis Y-Y
  const Iy = (d * Math.pow(b, 3) - h * Math.pow(bInt, 3)) / 12.0 / 1e6;
  const Sy = (2.0 * Iy * 1e3) / b;
  const ry = Math.sqrt((Iy * 1e6) / A);
  const Zy = (d * Math.pow(b, 2) - h * Math.pow(bInt, 2)) / 4.0 / 1e3;

  // Torsional properties via Bredt's formula
  const J =
    (2.0 * Math.pow(b - w, 2) * Math.pow(d - t, 2)) /
    ((b - w) / t + (d - t) / w) /
    1000.0;
  const Cw = 0.0;

  // Capacities
  const Mp = (Zx * Fy) / 1000.0;
  const My = (Sx * Fy) / 1000.0;

  // Lateral torsional buckling Mu (kN·m)
  let Mu: number;
  if (Lu === 0) {
    Mu = 1e99;
  } else {
    Mu = ((omega2 * Math.PI) / Lu) * (Math.sqrt(E * Iy * 1e6 * G * J * 1e3) / 1e6);
  }

  // Factored moment resistance Mrx (kN·m)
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

  // Column buckling & compression Cr (kN)
  const rMin = Math.min(rx, ry);
  const lambda = ((K * Lu) / rMin) * Math.sqrt(Fy / (Math.PI * Math.PI * E));

  let Ce: number;
  if (Lu === 0) {
    Ce = 1e99;
  } else {
    Ce = (Math.PI * Math.PI * E * Math.min(Ix, Iy) * 1e6) / (Lu * Lu) / 1000.0;
  }

  let Cr = 0.0;
  if (overallClass === 4) {
    Cr = 0.0;
  } else {
    const CrCalc = (0.9 * A * Fy * Math.pow(1.0 + Math.pow(lambda, 2.0 * n), -1.0 / n)) / 1000.0;
    Cr = Math.min(Ce, CrCalc);
  }

  // Dual-web shear resistances (end and internal panels)
  const Aw = 2.0 * w * h;
  const endShear = calculateWebShearStressFs(h, w, aEnd, Fy, true);
  const intShear = calculateWebShearStressFs(h, w, aInt, Fy, false);

  if (endShear.isSlender || intShear.isSlender) {
    warnings.push("Web slenderness h/w exceeds 83,000 / Fy limit; web is too slender for standard shear design.");
  }

  const VrEnd = (0.9 * Aw * endShear.Fs) / 1000.0;
  const VrInt = (0.9 * Aw * intShear.Fs) / 1000.0;

  const axialUtilizationRatio = Cr > 0 ? Cf / Cr : 0;
  const momentUtilizationRatio = Mrx > 0 ? Mf / Mrx : 0;

  if (axialUtilizationRatio > 1.0) {
    warnings.push(`Factored axial compression Cf (${Cf} kN) exceeds resistance Cr (${Cr.toFixed(1)} kN).`);
  }
  if (momentUtilizationRatio > 1.0) {
    warnings.push(`Factored moment Mf (${Mf} kN·m) exceeds moment resistance Mrx (${Mrx.toFixed(1)} kN·m).`);
  }

  return {
    inputs: {
      designation,
      widthBMm: b,
      depthDMm: d,
      flangeThicknessTMm: t,
      webThicknessWMm: w,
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
    internalClearWidthBIntMm: bInt,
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
    plasticMomentCapacityMpKnm: Mp,
    yieldMomentCapacityMyKnm: My,
    elasticBucklingMomentMuKnm: Mu,
    slendernessParameterLambda: lambda,
    factoredMomentCapacityMrxKnm: Mrx,
    eulerBucklingLoadCeKn: Ce,
    factoredCompressiveResistanceCrKn: Cr,
    shearBucklingCoeffKvEnd: endShear.kv,
    shearBucklingCoeffKvInt: intShear.kv,
    factoredShearResistanceEndVrKn: VrEnd,
    factoredShearResistanceIntVrKn: VrInt,
    axialUtilizationRatio,
    momentUtilizationRatio,
    warnings,
  };
}

/** Predefined engineering presets matching Halcrow Yolles HOLLOW-SECTION.xls benchmarks. */
export const HOLLOW_STEEL_SECTION_PRESETS: Record<
  string,
  HollowSteelSectionInput & { name: string; description: string }
> = {
  "workbook-benchmark-1": {
    name: "Yolles BM 1 (305x203x12.7 mm)",
    description: "Halcrow Yolles Benchmark 1 (Column C): b=203.2mm, d=304.8mm, t=12.7mm, w=12.7mm, Fy=350 MPa, Lu=2500mm.",
    designation: "HSS 305x203x12.7",
    widthBMm: 203.2,
    depthDMm: 304.8,
    flangeThicknessTMm: 12.7,
    webThicknessWMm: 12.7,
    yieldStrengthFyMpa: 350,
    unsupportedLengthLuMm: 2500,
    factoredAxialLoadCfKn: 0,
    factoredMomentMfKnm: 0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 1.34,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 500,
    internalStiffenerSpacingAIntMm: 5000,
  },
  "workbook-benchmark-2": {
    name: "Yolles BM 2 (400x200x15/12 mm)",
    description: "Halcrow Yolles Benchmark 2 (Column D): b=200mm, d=400mm, t=15mm, w=12mm, Fy=300 MPa, Lu=2500mm.",
    designation: "Box 400x200x15/12",
    widthBMm: 200,
    depthDMm: 400,
    flangeThicknessTMm: 15,
    webThicknessWMm: 12,
    yieldStrengthFyMpa: 300,
    unsupportedLengthLuMm: 2500,
    factoredAxialLoadCfKn: 0,
    factoredMomentMfKnm: 0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 1.34,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 500,
    internalStiffenerSpacingAIntMm: 5000,
  },
  "workbook-benchmark-4": {
    name: "Yolles BM 4 (500x500x50/20 mm Heavy)",
    description: "Halcrow Yolles Benchmark 4 (Column F): b=500mm, d=500mm, t=50mm, w=20mm, Fy=350 MPa, Lu=1500mm, Cf=200kN, K=0.8, n=2.1, w2=1.5.",
    designation: "Heavy Box 500x500x50/20",
    widthBMm: 500,
    depthDMm: 500,
    flangeThicknessTMm: 50,
    webThicknessWMm: 20,
    yieldStrengthFyMpa: 350,
    unsupportedLengthLuMm: 1500,
    factoredAxialLoadCfKn: 200,
    factoredMomentMfKnm: 0,
    effectiveLengthFactorK: 0.8,
    compressiveResistanceExponentN: 2.1,
    bendingCoefficientOmega2: 1.5,
    endStiffenerSpacingAEndMm: 1000,
    internalStiffenerSpacingAIntMm: 6000,
  },
  "workbook-benchmark-5": {
    name: "Yolles BM 5 (500x300x20/15 mm Girder)",
    description: "Halcrow Yolles Benchmark 5 (Column G): b=300mm, d=500mm, t=20mm, w=15mm, Fy=350 MPa, Lu=5000mm, a_end=500mm, a_int=5000mm.",
    designation: "Box Girder 500x300x20/15",
    widthBMm: 300,
    depthDMm: 500,
    flangeThicknessTMm: 20,
    webThicknessWMm: 15,
    yieldStrengthFyMpa: 350,
    unsupportedLengthLuMm: 5000,
    factoredAxialLoadCfKn: 0,
    factoredMomentMfKnm: 0,
    effectiveLengthFactorK: 1.0,
    compressiveResistanceExponentN: 1.34,
    bendingCoefficientOmega2: 1.0,
    endStiffenerSpacingAEndMm: 500,
    internalStiffenerSpacingAIntMm: 5000,
  },
};
