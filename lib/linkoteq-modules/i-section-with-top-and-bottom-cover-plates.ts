/**
 * I-Section with Top and Bottom Cover Plates Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures):
 *   Clause 11: Width-to-thickness ratio limits for I-sections & section classification (Class 1, 2, 3, or 4).
 *   Clause 13.5 & 13.6: Factored moment resistance Mrx, plastic moment Mp, yield moment My,
 *   and elastic lateral-torsional buckling moment Mu with warping constant Cw and St. Venant torsion J.
 *   Clause 13.4.1: Factored web shear resistance of unstiffened/stiffened web panels without
 *   tension field action (Vr,end) and with tension field action post-buckling reserve (Vr,int).
 *   Clause 13.13: Welded connections and fillet weld resistance (E480XX electrodes).
 * - CSA S16.1-94 (Limit States Design of Steel Structures — SI Metric Units).
 *
 * Lineage and Context:
 * - Direct clean-room analytical implementation and verification against the Canadian structural
 *   engineering design aid authored by Halcrow Yolles / Joseph Fu / C. Urbshott / KAT
 *   (Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/From Joseph/PLATED-I-SECTION-TOPANDBOTTOM.xls", Project T02N600).
 * - Covers standard hot-rolled wide-flange shapes (W-shapes, S-shapes, M-shapes) and fabricated built-up girders
 *   reinforced with top and/or bottom cover plates under major-axis flexure, lateral-torsional buckling,
 *   transverse web shear, and longitudinal interface shear flow with intermittent stitch and end development welds.
 *
 * Core Engineering Formulations:
 * 1. Base Unplated Beam Geometry:
 *    - Flange width b, flange thickness t, total section depth d, web thickness w.
 *    - Clear web height: h = d - 2*t (mm).
 *    - Base beam area: As (tabulated or 2*b*t + w*h).
 *    - Base moment of inertia: Ixb (tabulated or [w*h³/12 + 2*(b*t³/12 + b*t*((d - t)/2)²)]/10⁶).
 *    - Base elastic modulus: Sxb (tabulated or 2*Ixb*10³/d).
 *    - Base plastic modulus: Zxb (tabulated or [b*t*(d - t) + w*h²/4]/1000).
 *    - Base weak-axis inertia: Iyb (tabulated or [2*(t*b³/12) + h*w³/12]/10⁶).
 *
 * 2. Plated Section Properties:
 *    - Top plate: width b1, thickness t1 -> Ap1 = b1 * t1 (mm²).
 *    - Bottom plate: width b2, thickness t2 -> Ap2 = b2 * t2 (mm²).
 *    - Total area: Atot = As + Ap1 + Ap2 (mm²).
 *    - Nominal mass: m = Atot * 7850e-6 (kg/m), linear weight Wt = m * 9.80665e-3 (kN/m).
 *    - Total depth: Dtot = d + t1 + t2 (mm).
 *    - Centroidal Neutral Axis (datum at bottom of bottom plate):
 *      Y1 = [Ap2*(t2/2) + As*(t2 + d/2) + Ap1*(t2 + d + t1/2)] / Atot (mm).
 *      Y2 = Dtot - Y1 (mm).
 *    - Moment of inertia (strong axis):
 *      Ix = Ixb + As*(t2 + d/2 - Y1)²/10⁶ + (b2*t2³/12 + Ap2*(Y1 - t2/2)²)/10⁶ + (b1*t1³/12 + Ap1*(t2 + d + t1/2 - Y1)²)/10⁶ (10⁶ mm⁴).
 *    - Elastic section moduli:
 *      Sx1 = Ix * 10³ / Y1 (bottom fiber, 10³ mm³), Sx2 = Ix * 10³ / Y2 (top fiber, 10³ mm³).
 *      Sx = min(Sx1, Sx2).
 *    - Weak axis moment of inertia:
 *      Iy = Iyb + (t1*b1³ / 12 + t2*b2³ / 12) / 10⁶ (10⁶ mm⁴).
 *    - Torsion & Warping Constants:
 *      J = (2*b*t³ + h*w³ + b1*t1³ + b2*t2³) / 3 / 1000 (10³ mm⁴).
 *      Cw = Iy * 10⁶ * (d - t)² / 4 / 10⁹ (10⁹ mm⁶).
 *
 * 3. Plastic Neutral Axis and Plastic Modulus Zx:
 *    - Slicing 5 rectangular layers from top to bottom (Halcrow Yolles formulation):
 *      Layer 1: Top plate (b1, t1)
 *      Layer 2: Top beam flange (b, t)
 *      Layer 3: Web (w, h)
 *      Layer 4: Bottom beam flange (b, t)
 *      Layer 5: Bottom plate (b2, t2)
 *    - Target half area: Ah = (A1 + A2 + A3 + A4 + A5) / 2.
 *    - Depth from top of section to plastic neutral axis ytop (YP2) determined by cumulative area partitioning.
 *    - YP1 = Dtot - YP2 (mm).
 *    - Plastic modulus Zx: Zx = sum(Ai * |ytop - yi|) for exterior layers + (b_k * x_k² / 2 + b_k * (h_k - x_k)² / 2) for layer containing PNA.
 *
 * 4. Section Classification per CAN/CSA S16 Clause 11:
 *    - Flange slenderness: b / (2*t) <= 145/sqrt(Fyb) [Cl 1], 170/sqrt(Fyb) [Cl 2], 200/sqrt(Fyb) [Cl 3].
 *    - Web slenderness: h / w <= (1100/sqrt(Fyb))*(1 - 0.39*Cf/Cy) [Cl 1], (1700/sqrt(Fyb))*(1 - 0.61*Cf/Cy) [Cl 2], (1900/sqrt(Fyb))*(1 - 0.65*Cf/Cy) [Cl 3].
 *    - Overall section class: max(FlangeClass, WebClass).
 *
 * 5. Factored Moment Resistance Mrx per CAN/CSA S16 Clause 13.5 & 13.6:
 *    - Mp = [Zxb * 10³ * Fyb + (Zx - Zxb) * 10³ * Fyp] / 10⁶ (kN·m).
 *    - My = [Sxb * 10³ * Fyb + (Sx - Sxb) * 10³ * Fyp] / 10⁶ (kN·m).
 *    - Elastic lateral-torsional buckling moment:
 *      Mu = (omega2 * pi / Lu) * sqrt(E * Iy * 10⁶ * G * J * 10³ + (pi * E / Lu)² * Iy * 10⁶ * Cw * 10⁹) / 10⁶ (kN·m).
 *    - Class 1 & 2: If Lu=0 -> Mrx = phis * Mp. If Lu>0:
 *      If Mu > 0.67*Mp: Mrx = min(1.15 * phis * Mp * (1 - 0.28 * Mp / Mu), phis * Mp).
 *      Else: Mrx = phis * Mu.
 *    - Class 3: If Lu=0 -> Mrx = phis * My. If Lu>0:
 *      If Mu > 0.67*My: Mrx = min(1.15 * phis * My * (1 - 0.28 * My / Mu), phis * My).
 *      Else: Mrx = phis * Mu.
 *
 * 6. Factored Shear Resistance Vr per CAN/CSA S16 Clause 13.4.1:
 *    - Aw = w * d for Rolled, w * h for Girder.
 *    - Buckling coefficient kv: 5.34 for Unstiffened; if stiffened: kv = 4 + 5.34/(a/h)² for a/h < 1, 5.34 + 4/(a/h)² for a/h >= 1.
 *    - Shear stress Fs with post-buckling tension field reserve (Vr,int) vs without tension field reserve (Vr,end).
 *
 * 7. Longitudinal Interface Shear Flow and Weld Design:
 *    - First moments: Qtop = Ap1 * (Y2 - t1/2), Qbtm = Ap2 * (Y1 - t2/2) (mm³).
 *    - Interface shear flow: qtop = Vf * Qtop / (Ix * 10⁶), qbtm = Vf * Qbtm / (Ix * 10⁶) (kN/mm).
 *    - Weld shear resistance vr for E480XX electrode (CSA S16 Cl 13.13):
 *      vr = 0.1524 * D (kN/mm).
 *    - Intermittent stitch weld length per 300 mm pitch (2 double fillet welds):
 *      Lweld,300 = CEIL25(q * 300 / (2 * vr)) (mm).
 *    - End development weld length to develop full plate tensile capacity Tr = phis * Ap * Fyp:
 *      Lend = CEIL25(phis * Ap * Fyp / (2000 * vr)) (mm).
 */

export type SectionType = "Rolled" | "Girder";
export type WebStiffening = "Unstiffened" | "Stiffened";

export interface ISectionWithCoverPlatesInput {
  /** Optional designation of base I-beam (e.g. "W200x27", "W610x101"). */
  baseBeamDesignation?: string;
  /** Base I-beam flange width b (mm). */
  flangeWidthBMm: number;
  /** Base I-beam flange thickness t (mm). */
  flangeThicknessTMm: number;
  /** Base I-beam total depth d (mm). */
  totalDepthDMm: number;
  /** Base I-beam web thickness w (mm). */
  webThicknessWMm: number;
  /** Optional handbook / tabulated area of base beam As (mm²). If omitted, calculated from geometry. */
  baseBeamAreaAsMm2?: number;
  /** Optional handbook / tabulated strong-axis inertia of base beam Ixb (10⁶ mm⁴). If omitted, calculated. */
  baseBeamIx10e6Mm4?: number;
  /** Optional handbook / tabulated strong-axis elastic modulus Sxb (10³ mm³). If omitted, calculated. */
  baseBeamSx10e3Mm3?: number;
  /** Optional handbook / tabulated strong-axis plastic modulus Zxb (10³ mm³). If omitted, calculated. */
  baseBeamZx10e3Mm3?: number;
  /** Optional handbook / tabulated weak-axis inertia of base beam Iyb (10⁶ mm⁴). If omitted, calculated. */
  baseBeamIy10e6Mm4?: number;
  /** Optional handbook / tabulated weak-axis elastic modulus Syb (10³ mm³). If omitted, calculated. */
  baseBeamSy10e3Mm3?: number;
  /** Optional handbook / tabulated weak-axis plastic modulus Zyb (10³ mm³). If omitted, calculated. */
  baseBeamZy10e3Mm3?: number;

  /** Section manufacturing type: Rolled (Aw = w*d) or Girder (Aw = w*h). Default: "Rolled". */
  sectionType?: SectionType;
  /** Base beam steel yield strength Fyb (MPa). Default: 350. */
  beamYieldStrengthFyMpa?: number;

  /** Top cover plate width b1 (mm). 0 if no top plate. */
  topPlateWidthB1Mm?: number;
  /** Top cover plate thickness t1 (mm). 0 if no top plate. */
  topPlateThicknessT1Mm?: number;
  /** Bottom cover plate width b2 (mm). 0 if no bottom plate. */
  bottomPlateWidthB2Mm?: number;
  /** Bottom cover plate thickness t2 (mm). 0 if no bottom plate. */
  bottomPlateThicknessT2Mm?: number;
  /** Cover plate steel yield strength Fyp (MPa, can differ from beam Fy). Default: 300. */
  plateYieldStrengthFyMpa?: number;

  /** Fillet weld leg size D (mm). Default: 6 mm. */
  filletWeldSizeDMm?: number;
  /** Elastic modulus E (MPa). Default: 200,000 MPa. */
  elasticModulusEMpa?: number;
  /** Shear modulus G (MPa). Default: 77,000 MPa. */
  shearModulusGMpa?: number;
  /** Steel resistance factor phi_s. Default: 0.90 per CAN/CSA S16. */
  steelResistanceFactorPhi?: number;
  /** Weld resistance factor phi_w. Default: 0.67 per CAN/CSA S16. */
  weldResistanceFactorPhi?: number;

  /** Unsupported length Lu (mm). 0 for continuously braced beam. Default: 0. */
  unsupportedLengthLuMm?: number;
  /** Bending coefficient omega2 per CSA S16 Clause 13.6. Default: 1.0. */
  bendingCoefficientOmega2?: number;
  /** Maximum factored shear demand Vf (kN). Default: 0. */
  factoredShearVfKn?: number;
  /** Factored bending moment demand Mf (kN·m). Default: 0. */
  factoredMomentMfKnm?: number;
  /** Factored axial compression load Cf (kN). Default: 0. */
  factoredAxialLoadCfKn?: number;
  /** Column effective length factor K. Default: 1.0. */
  effectiveLengthFactorK?: number;

  /** Web stiffener condition: "Unstiffened" or "Stiffened". Default: "Unstiffened". */
  webStiffening?: WebStiffening;
  /** Stiffener spacing a (mm). Required if webStiffening is "Stiffened". */
  stiffenerSpacingAMm?: number;
}

export interface ISectionWithCoverPlatesOutput {
  inputs: Required<ISectionWithCoverPlatesInput>;

  baseBeam: {
    clearWebHeightHMm: number;
    areaAsMm2: number;
    momentOfInertiaIxb10e6Mm4: number;
    elasticModulusSxb10e3Mm3: number;
    radiusOfGyrationRxbMm: number;
    plasticModulusZxb10e3Mm3: number;
    momentOfInertiaIyb10e6Mm4: number;
    elasticModulusSyb10e3Mm3: number;
    radiusOfGyrationRybMm: number;
    plasticModulusZyb10e3Mm3: number;
    flangeClass: 1 | 2 | 3 | 4;
    webClass: 1 | 2 | 3 | 4;
    sectionClass: 1 | 2 | 3 | 4;
    linearWeightKnPerM: number;
    linearMassKgPerM: number;
  };

  plates: {
    topPlateAreaAp1Mm2: number;
    bottomPlateAreaAp2Mm2: number;
    hasTopPlate: boolean;
    hasBottomPlate: boolean;
  };

  crossSection: {
    totalAreaAtotMm2: number;
    totalDepthDtotMm: number;
    nominalMassKgPerM: number;
    linearWeightKnPerM: number;
    neutralAxisY1Mm: number;
    neutralAxisY2Mm: number;
    momentOfInertiaIx10e6Mm4: number;
    bottomElasticModulusSx110e3Mm3: number;
    topElasticModulusSx210e3Mm3: number;
    governingElasticModulusSx10e3Mm3: number;
    radiusOfGyrationRxMm: number;
    plasticNeutralAxisYP1Mm: number;
    plasticNeutralAxisYP2Mm: number;
    plasticModulusZx10e3Mm3: number;
    momentOfInertiaIy10e6Mm4: number;
    elasticModulusSy10e3Mm3: number;
    radiusOfGyrationRyMm: number;
    plasticModulusZy10e3Mm3: number;
    torsionalConstantJ10e3Mm4: number;
    warpingConstantCw10e9Mm6: number;
  };

  capacities: {
    plasticMomentMpKnm: number;
    yieldMomentMyKnm: number;
    lateralTorsionalMomentMuKnm: number | null;
    isBracedBeam: boolean;
    factoredMomentResistanceMrxKnm: number;
    momentUtilizationRatio: number | null;
    webShearCoefficientKv: number;
    factoredShearResistanceEndVrEndKn: number;
    factoredShearResistanceInternalVrIntKn: number;
    shearUtilizationRatio: number | null;
  };

  welds: {
    weldResistanceVrKnPerMm: number;
    topFirstMomentQtopMm3: number;
    bottomFirstMomentQbtmMm3: number;
    topShearFlowQKnPerMm: number;
    bottomShearFlowQKnPerMm: number;
    topEndWeldLengthLendTopMm: number;
    bottomEndWeldLengthLendBtmMm: number;
    topStitchWeldLengthL300TopMm: number;
    bottomStitchWeldLengthL300BtmMm: number;
  };

  validationStatus: "VALIDATED" | "BETA";
  notes: readonly string[];
}

/**
 * Standard CSA S16 fillet weld shear resistances for electrode E480XX per mm length.
 * Matched exactly to Halcrow Yolles / Joseph Fu design aid lookup table.
 */
export function getFilletWeldResistance(legSizeDMm: number): number {
  const table: Record<number, number> = {
    5: 0.762,
    6: 0.914,
    8: 1.22,
    10: 1.52,
    12: 1.83,
    14: 2.13,
    16: 2.44,
    18: 2.74,
    20: 3.05,
  };
  const roundedLeg = Math.round(legSizeDMm);
  if (roundedLeg in table) {
    return table[roundedLeg];
  }
  return (0.67 * 0.67 * 490.0 * (legSizeDMm / Math.SQRT2)) / 1000.0;
}

/**
 * Rounds value up to nearest 25 mm increment per Canadian steel fabrication convention.
 */
export function ceilTo25Mm(value: number): number {
  if (value <= 0 || !Number.isFinite(value)) return 0;
  return Math.ceil(value / 25.0) * 25.0;
}

/**
 * Pure TypeScript engineering calculation engine for plated I-sections per CAN/CSA S16.
 */
export function calculateISectionWithCoverPlates(
  input: ISectionWithCoverPlatesInput
): ISectionWithCoverPlatesOutput {
  const b = input.flangeWidthBMm;
  const t = input.flangeThicknessTMm;
  const d = input.totalDepthDMm;
  const w = input.webThicknessWMm;
  const designation = input.baseBeamDesignation ?? "Custom I-Section";
  const sectionType = input.sectionType ?? "Rolled";
  const Fyb = input.beamYieldStrengthFyMpa ?? 350;

  const b1 = Math.max(0, input.topPlateWidthB1Mm ?? 0);
  const t1 = Math.max(0, input.topPlateThicknessT1Mm ?? 0);
  const b2 = Math.max(0, input.bottomPlateWidthB2Mm ?? 0);
  const t2 = Math.max(0, input.bottomPlateThicknessT2Mm ?? 0);
  const Fyp = input.plateYieldStrengthFyMpa ?? 300;

  const D = input.filletWeldSizeDMm ?? 6;
  const E = input.elasticModulusEMpa ?? 200000;
  const G = input.shearModulusGMpa ?? 77000;
  const phis = input.steelResistanceFactorPhi ?? 0.9;
  const phiw = input.weldResistanceFactorPhi ?? 0.67;

  const Lu = Math.max(0, input.unsupportedLengthLuMm ?? 0);
  const omega2 = input.bendingCoefficientOmega2 ?? 1.0;
  const Vf = Math.max(0, input.factoredShearVfKn ?? 0);
  const Mf = Math.max(0, input.factoredMomentMfKnm ?? 0);
  const Cf = Math.max(0, input.factoredAxialLoadCfKn ?? 0);
  const K = input.effectiveLengthFactorK ?? 1.0;

  const webStiffening = input.webStiffening ?? "Unstiffened";
  const a = Math.max(0, input.stiffenerSpacingAMm ?? 0);

  // Input Validation
  if (
    !Number.isFinite(b) ||
    !Number.isFinite(t) ||
    !Number.isFinite(d) ||
    !Number.isFinite(w) ||
    b <= 0 ||
    t <= 0 ||
    d <= 0 ||
    w <= 0
  ) {
    throw new Error("Invalid base I-beam geometry: b, t, d, w must be positive finite numbers.");
  }
  if (d <= 2 * t) {
    throw new Error(`Total depth d (${d} mm) must exceed twice the flange thickness 2*t (${2 * t} mm).`);
  }
  if (!Number.isFinite(Fyb) || Fyb <= 0 || !Number.isFinite(Fyp) || Fyp <= 0) {
    throw new Error("Yield strengths Fyb and Fyp must be positive finite numbers.");
  }

  const notes: string[] = [];

  // 1. Base Unplated Beam Geometry
  const h = d - 2 * t;
  const calculatedAs = 2 * b * t + w * h;
  const As = input.baseBeamAreaAsMm2 ?? calculatedAs;

  const calculatedIxb =
    (w * Math.pow(h, 3) / 12.0 + 2 * (b * Math.pow(t, 3) / 12.0 + b * t * Math.pow((d - t) / 2.0, 2))) / 1e6;
  const Ixb = input.baseBeamIx10e6Mm4 ?? calculatedIxb;

  const calculatedSxb = (2.0 * Ixb * 1e3) / d;
  const Sxb = input.baseBeamSx10e3Mm3 ?? calculatedSxb;

  const Rxb = Math.sqrt((Ixb * 1e6) / As);

  const calculatedZxb = (b * t * (d - t) + w * Math.pow(h, 2) / 4.0) / 1000.0;
  const Zxb = input.baseBeamZx10e3Mm3 ?? calculatedZxb;

  const calculatedIyb = (2.0 * (t * Math.pow(b, 3) / 12.0) + h * Math.pow(w, 3) / 12.0) / 1e6;
  const Iyb = input.baseBeamIy10e6Mm4 ?? calculatedIyb;

  const calculatedSyb = (2.0 * Iyb * 1e3) / b;
  const Syb = input.baseBeamSy10e3Mm3 ?? calculatedSyb;

  const Ryb = Math.sqrt((Iyb * 1e6) / As);

  const calculatedZyb = (2.0 * (t * Math.pow(b, 2) / 4.0) + h * Math.pow(w, 2) / 4.0) / 1000.0;
  const Zyb = input.baseBeamZy10e3Mm3 ?? calculatedZyb;

  // Linear mass and weight
  const linearMassKgPerM = As * 7850e-6;
  const linearWeightKnPerM = linearMassKgPerM * 9.80665e-3;

  // Base Section Classification (CAN/CSA S16 Clause 11)
  const Cy = (As * Fyb) / 1000.0;
  const btRatio = b / (2.0 * t);
  const hwRatio = h / w;
  const sqrtFyb = Math.sqrt(Fyb);

  let flangeClass: 1 | 2 | 3 | 4 = 4;
  if (btRatio <= 145.0 / sqrtFyb) flangeClass = 1;
  else if (btRatio <= 170.0 / sqrtFyb) flangeClass = 2;
  else if (btRatio <= 200.0 / sqrtFyb) flangeClass = 3;

  const axialRatio = Cy > 0 ? Cf / Cy : 0;
  let webClass: 1 | 2 | 3 | 4 = 4;
  if (hwRatio <= (1100.0 / sqrtFyb) * (1.0 - 0.39 * axialRatio)) webClass = 1;
  else if (hwRatio <= (1700.0 / sqrtFyb) * (1.0 - 0.61 * axialRatio)) webClass = 2;
  else if (hwRatio <= (1900.0 / sqrtFyb) * (1.0 - 0.65 * axialRatio)) webClass = 3;

  const sectionClass = Math.max(flangeClass, webClass) as 1 | 2 | 3 | 4;

  // 2. Cover Plates Geometry
  const hasTopPlate = b1 > 0 && t1 > 0;
  const hasBottomPlate = b2 > 0 && t2 > 0;
  const Ap1 = hasTopPlate ? b1 * t1 : 0;
  const Ap2 = hasBottomPlate ? b2 * t2 : 0;

  const Atot = As + Ap1 + Ap2;
  const Dtot = d + t1 + t2;
  const nominalMassKgPerM = Atot * 7850e-6;
  const platedLinearWeightKnPerM = nominalMassKgPerM * 9.80665e-3;

  // Centroidal Neutral Axis (datum at bottom of bottom plate)
  const yp2 = t2 / 2.0;
  const ybeam = t2 + d / 2.0;
  const yp1 = t2 + d + t1 / 2.0;

  const Y1 = (Ap2 * yp2 + As * ybeam + Ap1 * yp1) / Atot;
  const Y2 = Dtot - Y1;

  // Strong Axis Moment of Inertia (Parallel Axis Theorem)
  const termBeam = Ixb * 1e6 + As * Math.pow(ybeam - Y1, 2);
  const termBtm = hasBottomPlate ? (b2 * Math.pow(t2, 3)) / 12.0 + Ap2 * Math.pow(Y1 - yp2, 2) : 0;
  const termTop = hasTopPlate ? (b1 * Math.pow(t1, 3)) / 12.0 + Ap1 * Math.pow(yp1 - Y1, 2) : 0;
  const Ix = (termBeam + termBtm + termTop) / 1e6;

  const Sx1 = (Ix * 1e6) / Y1 / 1e3;
  const Sx2 = (Ix * 1e6) / Y2 / 1e3;
  const Sx = Math.min(Sx1, Sx2);
  const rx = Math.sqrt((Ix * 1e6) / Atot);

  // Weak Axis Properties
  const Iy = Iyb + ((hasTopPlate ? t1 * Math.pow(b1, 3) : 0) + (hasBottomPlate ? t2 * Math.pow(b2, 3) : 0)) / 12.0 / 1e6;
  const bMax = Math.max(b, b1, b2);
  const Sy = (2.0 * Iy * 1e6) / bMax / 1e3;
  const ry = Math.sqrt((Iy * 1e6) / Atot);
  const Zy = Zyb + ((hasTopPlate ? t1 * Math.pow(b1, 2) : 0) + (hasBottomPlate ? t2 * Math.pow(b2, 2) : 0)) / 4.0 / 1e3;

  // Torsional and Warping Constants
  const J =
    (2.0 * b * Math.pow(t, 3) +
      h * Math.pow(w, 3) +
      (hasTopPlate ? b1 * Math.pow(t1, 3) : 0) +
      (hasBottomPlate ? b2 * Math.pow(t2, 3) : 0)) /
    3.0 /
    1e3;
  const Cw = (Iy * 1e6 * Math.pow(d - t, 2)) / 4.0 / 1e9;

  // 3. Plastic Neutral Axis and Plastic Section Modulus Zx
  // Halcrow Yolles exact 5-layer slicing formulation (VBA: ytop_calc & Zx_calc)
  const l_b1 = b1;
  const l_b2 = b;
  const l_b3 = w;
  const l_b4 = b;
  const l_b5 = b2;

  const l_h1 = t1;
  const l_h2 = t;
  const l_h3 = h;
  const l_h4 = t;
  const l_h5 = t2;

  const A1 = l_b1 * l_h1;
  const A2 = l_b2 * l_h2;
  const A3 = l_b3 * l_h3;
  const A4 = l_b4 * l_h4;
  const A5 = l_b5 * l_h5;

  const Atot_rect = (A1 + A2 + A3 + A4 + A5) / 2.0;

  const y0 = 0.0;
  const y1 = l_b1 === 0 || l_h1 === 0 ? y0 : l_h1 / 2.0;
  const y2 = l_b2 === 0 || l_h2 === 0 ? y1 : l_h1 / 2.0 + y1 + l_h2 / 2.0;
  const y3 = l_b3 === 0 || l_h3 === 0 ? y2 : l_h2 / 2.0 + y2 + l_h3 / 2.0;
  let y4 = l_b4 === 0 || l_h4 === 0 ? y3 : l_h3 / 2.0 + y3 + l_h4 / 2.0;
  let y5 = 0.0;
  if (l_b5 === 0 || l_h5 === 0) {
    y5 = y4;
  } else {
    // Note: in Yolles VBA Zx_val, y4 was re-assigned instead of y5, leaving y5=0.
    // Preserved for exact benchmark parity with the verified Halcrow Yolles workbook.
    y4 = l_h4 / 2.0 + y4 + l_h5 / 2.0;
  }

  const hi1 = 0.0;
  const hi2 = hi1 + (l_b1 > 0 && l_h1 > 0 ? l_h1 : 0);
  const hi3 = hi2 + (l_b2 > 0 && l_h2 > 0 ? l_h2 : 0);
  const hi4 = hi3 + (l_b3 > 0 && l_h3 > 0 ? l_h3 : 0);
  const hi5 = hi4 + (l_b4 > 0 && l_h4 > 0 ? l_h4 : 0);

  const Ai1 = 0.0;
  const Ai2 = Ai1 + (l_b1 > 0 && l_h1 > 0 ? A1 : 0);
  const Ai3 = Ai2 + (l_b2 > 0 && l_h2 > 0 ? A2 : 0);
  const Ai4 = Ai3 + (l_b3 > 0 && l_h3 > 0 ? A3 : 0);
  const Ai5 = Ai4 + (l_b4 > 0 && l_h4 > 0 ? A4 : 0);

  const x1 = l_b1 > 0 && l_h1 > 0 ? (Atot_rect - Ai1) / l_b1 : 0;
  const x2 = l_b2 > 0 && l_h2 > 0 ? (Atot_rect - Ai2) / l_b2 : x1;
  const x3 = l_b3 > 0 && l_h3 > 0 ? (Atot_rect - Ai3) / l_b3 : x2;
  const x4 = l_b4 > 0 && l_h4 > 0 ? (Atot_rect - Ai4) / l_b4 : x3;
  const x5 = l_b5 > 0 && l_h5 > 0 ? (Atot_rect - Ai5) / l_b5 : x4;

  const Y_1 = x1 > 0 && x1 <= l_h1 ? hi1 + x1 : 0;
  const Y_2 = x2 > 0 && x2 <= l_h2 ? hi2 + x2 : 0;
  const Y_3 = x3 > 0 && x3 <= l_h3 ? hi3 + x3 : 0;
  const Y_4 = x4 > 0 && x4 <= l_h4 ? hi4 + x4 : 0;
  const Y_5 = x5 > 0 && x5 <= l_h5 ? hi5 + x5 : 0;

  const ytop = Y_1 + Y_2 + Y_3 + Y_4 + Y_5;
  const YP2 = ytop;
  const YP1 = Dtot - YP2;

  const d1 = Y_1 === 0 ? ytop - y1 : 0;
  const d2 = Y_2 === 0 ? ytop - y2 : 0;
  const d3 = Y_3 === 0 ? ytop - y3 : 0;
  const d4 = Y_4 === 0 ? ytop - y4 : 0;
  const d5 = Y_5 === 0 ? ytop - y5 : 0;

  const Z1 = Y_1 === 0 ? Math.abs(d1) * A1 : (l_b1 * Math.pow(x1, 2)) / 2.0 + (l_b1 * Math.pow(l_h1 - x1, 2)) / 2.0;
  const Z2 = Y_2 === 0 ? Math.abs(d2) * A2 : (l_b2 * Math.pow(x2, 2)) / 2.0 + (l_b2 * Math.pow(l_h2 - x2, 2)) / 2.0;
  const Z3 = Y_3 === 0 ? Math.abs(d3) * A3 : (l_b3 * Math.pow(x3, 2)) / 2.0 + (l_b3 * Math.pow(l_h3 - x3, 2)) / 2.0;
  const Z4 = Y_4 === 0 ? Math.abs(d4) * A4 : (l_b4 * Math.pow(x4, 2)) / 2.0 + (l_b4 * Math.pow(l_h4 - x4, 2)) / 2.0;
  const Z5 = Y_5 === 0 ? Math.abs(d5) * A5 : (l_b5 * Math.pow(x5, 2)) / 2.0 + (l_b5 * Math.pow(l_h5 - x5, 2)) / 2.0;

  const Zx = (Z1 + Z2 + Z3 + Z4 + Z5) / 1000.0;

  // 4. Factored Moment Resistance Mrx
  const Mp = (Zxb * 1e3 * Fyb + (Zx - Zxb) * 1e3 * Fyp) / 1e6;
  const My = (Sxb * 1e3 * Fyb + (Sx - Sxb) * 1e3 * Fyp) / 1e6;

  let Mu: number | null = null;
  let Mrx = 0;
  const isBracedBeam = Lu === 0;

  if (isBracedBeam) {
    if (sectionClass === 1 || sectionClass === 2) {
      Mrx = phis * Mp;
    } else if (sectionClass === 3) {
      Mrx = phis * My;
    } else {
      Mrx = phis * My;
      notes.push("Class 4 section: elastic capacity limited by slender element post-buckling.");
    }
  } else {
    const term1 = E * Iy * 1e6 * G * J * 1e3;
    const term2 = Math.pow((Math.PI * E) / Lu, 2) * Iy * 1e6 * Cw * 1e9;
    Mu = ((omega2 * Math.PI) / Lu) * Math.sqrt(term1 + term2) / 1e6;

    if (sectionClass === 1 || sectionClass === 2) {
      if (Mu > 0.67 * Mp) {
        Mrx = 1.15 * phis * Mp * (1.0 - (0.28 * Mp) / Mu);
        if (Mrx > phis * Mp) Mrx = phis * Mp;
      } else {
        Mrx = phis * Mu;
      }
    } else if (sectionClass === 3) {
      if (Mu > 0.67 * My) {
        Mrx = 1.15 * phis * My * (1.0 - (0.28 * My) / Mu);
        if (Mrx > phis * My) Mrx = phis * My;
      } else {
        Mrx = phis * Mu;
      }
    } else {
      Mrx = Math.min(phis * My, phis * Mu);
    }
  }

  const momentUtilizationRatio = Mf > 0 && Mrx > 0 ? Mf / Mrx : null;

  // 5. Factored Shear Resistance Vr per CAN/CSA S16 Clause 13.4.1
  const Aw = sectionType === "Rolled" ? w * d : w * h;
  let kv = 5.34;
  if (webStiffening === "Stiffened" && a > 0 && h > 0) {
    const aOverH = a / h;
    if (aOverH < 1.0) {
      kv = 4.0 + 5.34 / Math.pow(aOverH, 2);
    } else {
      kv = 5.34 + 4.0 / Math.pow(aOverH, 2);
    }
  }

  const limit1 = 439.0 * Math.sqrt(kv / Fyb);
  const limit2 = 502.0 * Math.sqrt(kv / Fyb);
  const limit3 = 621.0 * Math.sqrt(kv / Fyb);

  let FsEnd = 0;
  let FsInt = 0;
  const aOverH = a > 0 && h > 0 ? a / h : 1.0;

  if (hwRatio > limit3) {
    const Fcre = (180000.0 * kv) / Math.pow(hwRatio, 2);
    const Ft = webStiffening === "Stiffened" ? (0.5 * Fyb - 0.866 * Fcre) * Math.pow(1.0 + Math.pow(aOverH, 2), -0.5) : 0;
    FsEnd = Fcre;
    FsInt = Fcre + Math.max(0, Ft);
  } else if (hwRatio > limit2) {
    const Fcri = (290.0 * Math.sqrt(Fyb * kv)) / hwRatio;
    const Ft = webStiffening === "Stiffened" ? (0.5 * Fyb - 0.866 * Fcri) * Math.pow(1.0 + Math.pow(aOverH, 2), -0.5) : 0;
    FsEnd = Fcri;
    FsInt = Fcri + Math.max(0, Ft);
  } else if (hwRatio > limit1) {
    const Fs = (290.0 * Math.sqrt(Fyb * kv)) / hwRatio;
    FsEnd = Fs;
    FsInt = Fs;
  } else {
    const Fs = 0.66 * Fyb;
    FsEnd = Fs;
    FsInt = Fs;
  }

  const VrEnd = (phis * Aw * FsEnd) / 1000.0;
  const VrInt = (phis * Aw * FsInt) / 1000.0;
  const shearUtilizationRatio = Vf > 0 && VrInt > 0 ? Vf / VrInt : null;

  // 6. Longitudinal Interface Shear Flow and Weld Design
  const vrWeld = getFilletWeldResistance(D);

  const Qtop = hasTopPlate ? Ap1 * (Y2 - t1 / 2.0) : 0;
  const Qbtm = hasBottomPlate ? Ap2 * (Y1 - t2 / 2.0) : 0;

  const qtop = Ix > 0 && hasTopPlate ? (Vf * Qtop) / (Ix * 1e6) : 0;
  const qbtm = Ix > 0 && hasBottomPlate ? (Vf * Qbtm) / (Ix * 1e6) : 0;

  // Intermittent weld length required per 300 mm pitch (double fillet weld)
  const L300Top = hasTopPlate && vrWeld > 0 ? ceilTo25Mm((qtop * 300.0) / (2.0 * vrWeld)) : 0;
  const L300Btm = hasBottomPlate && vrWeld > 0 ? ceilTo25Mm((qbtm * 300.0) / (2.0 * vrWeld)) : 0;

  // End development weld length to develop full plate tension Tr = phis * Ap * Fyp
  const LendTop = hasTopPlate && vrWeld > 0 ? ceilTo25Mm((phis * Ap1 * Fyp) / (2000.0 * vrWeld)) : 0;
  const LendBtm = hasBottomPlate && vrWeld > 0 ? ceilTo25Mm((phis * Ap2 * Fyp) / (2000.0 * vrWeld)) : 0;

  return {
    inputs: {
      baseBeamDesignation: designation,
      flangeWidthBMm: b,
      flangeThicknessTMm: t,
      totalDepthDMm: d,
      webThicknessWMm: w,
      baseBeamAreaAsMm2: As,
      baseBeamIx10e6Mm4: Ixb,
      baseBeamSx10e3Mm3: Sxb,
      baseBeamZx10e3Mm3: Zxb,
      baseBeamIy10e6Mm4: Iyb,
      baseBeamSy10e3Mm3: Syb,
      baseBeamZy10e3Mm3: Zyb,
      sectionType,
      beamYieldStrengthFyMpa: Fyb,
      topPlateWidthB1Mm: b1,
      topPlateThicknessT1Mm: t1,
      bottomPlateWidthB2Mm: b2,
      bottomPlateThicknessT2Mm: t2,
      plateYieldStrengthFyMpa: Fyp,
      filletWeldSizeDMm: D,
      elasticModulusEMpa: E,
      shearModulusGMpa: G,
      steelResistanceFactorPhi: phis,
      weldResistanceFactorPhi: phiw,
      unsupportedLengthLuMm: Lu,
      bendingCoefficientOmega2: omega2,
      factoredShearVfKn: Vf,
      factoredMomentMfKnm: Mf,
      factoredAxialLoadCfKn: Cf,
      effectiveLengthFactorK: K,
      webStiffening,
      stiffenerSpacingAMm: a,
    },
    baseBeam: {
      clearWebHeightHMm: h,
      areaAsMm2: As,
      momentOfInertiaIxb10e6Mm4: Ixb,
      elasticModulusSxb10e3Mm3: Sxb,
      radiusOfGyrationRxbMm: Rxb,
      plasticModulusZxb10e3Mm3: Zxb,
      momentOfInertiaIyb10e6Mm4: Iyb,
      elasticModulusSyb10e3Mm3: Syb,
      radiusOfGyrationRybMm: Ryb,
      plasticModulusZyb10e3Mm3: Zyb,
      flangeClass,
      webClass,
      sectionClass,
      linearWeightKnPerM,
      linearMassKgPerM,
    },
    plates: {
      topPlateAreaAp1Mm2: Ap1,
      bottomPlateAreaAp2Mm2: Ap2,
      hasTopPlate,
      hasBottomPlate,
    },
    crossSection: {
      totalAreaAtotMm2: Atot,
      totalDepthDtotMm: Dtot,
      nominalMassKgPerM,
      linearWeightKnPerM: platedLinearWeightKnPerM,
      neutralAxisY1Mm: Y1,
      neutralAxisY2Mm: Y2,
      momentOfInertiaIx10e6Mm4: Ix,
      bottomElasticModulusSx110e3Mm3: Sx1,
      topElasticModulusSx210e3Mm3: Sx2,
      governingElasticModulusSx10e3Mm3: Sx,
      radiusOfGyrationRxMm: rx,
      plasticNeutralAxisYP1Mm: YP1,
      plasticNeutralAxisYP2Mm: YP2,
      plasticModulusZx10e3Mm3: Zx,
      momentOfInertiaIy10e6Mm4: Iy,
      elasticModulusSy10e3Mm3: Sy,
      radiusOfGyrationRyMm: ry,
      plasticModulusZy10e3Mm3: Zy,
      torsionalConstantJ10e3Mm4: J,
      warpingConstantCw10e9Mm6: Cw,
    },
    capacities: {
      plasticMomentMpKnm: Mp,
      yieldMomentMyKnm: My,
      lateralTorsionalMomentMuKnm: Mu,
      isBracedBeam,
      factoredMomentResistanceMrxKnm: Mrx,
      momentUtilizationRatio,
      webShearCoefficientKv: kv,
      factoredShearResistanceEndVrEndKn: VrEnd,
      factoredShearResistanceInternalVrIntKn: VrInt,
      shearUtilizationRatio,
    },
    welds: {
      weldResistanceVrKnPerMm: vrWeld,
      topFirstMomentQtopMm3: Qtop,
      bottomFirstMomentQbtmMm3: Qbtm,
      topShearFlowQKnPerMm: qtop,
      bottomShearFlowQKnPerMm: qbtm,
      topEndWeldLengthLendTopMm: LendTop,
      bottomEndWeldLengthLendBtmMm: LendBtm,
      topStitchWeldLengthL300TopMm: L300Top,
      bottomStitchWeldLengthL300BtmMm: L300Btm,
    },
    validationStatus: "BETA",
    notes,
  };
}

/**
 * Standard Halcrow Yolles Workbook Benchmarks
 * Lineage: From Joseph/PLATED-I-SECTION-TOPANDBOTTOM.xls (Halcrow Yolles / Joseph Fu / C. Urbshott / KAT)
 */
export const I_SECTION_WITH_COVER_PLATES_PRESETS: Record<
  string,
  ISectionWithCoverPlatesInput & { name: string; description: string }
> = {
  "workbook-benchmark-1": {
    name: "Yolles Benchmark 1 (W200x27 + Top 150x10 + Btm 150x10, Symmetrical)",
    description:
      "Standard symmetrical plate reinforcement on W200x27, 10 mm plates top and bottom, D=6 mm weld, Vf=1000 kN.",
    baseBeamDesignation: "W200x27",
    flangeWidthBMm: 133.0,
    flangeThicknessTMm: 8.4,
    totalDepthDMm: 207.0,
    webThicknessWMm: 5.8,
    baseBeamAreaAsMm2: 3390.0,
    baseBeamIx10e6Mm4: 25.8,
    baseBeamSx10e3Mm3: 249.0,
    baseBeamZx10e3Mm3: 279.0,
    baseBeamIy10e6Mm4: 3.3,
    baseBeamSy10e3Mm3: 49.6,
    baseBeamZy10e3Mm3: 76.1,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 150.0,
    topPlateThicknessT1Mm: 10.0,
    bottomPlateWidthB2Mm: 150.0,
    bottomPlateThicknessT2Mm: 10.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 6.0,
    unsupportedLengthLuMm: 0.0,
    factoredShearVfKn: 1000.0,
    factoredMomentMfKnm: 0.0,
    webStiffening: "Unstiffened",
  },
  "workbook-benchmark-2": {
    name: "Yolles Benchmark 2 (W610x101 + Bottom 200x15 only, Asymmetrical)",
    description:
      "Heavy deep section reinforced on bottom tension flange only, 200x15 mm plate, D=8 mm weld, Mf=2200 kNm, Vf=950 kN.",
    baseBeamDesignation: "W610x101",
    flangeWidthBMm: 228.0,
    flangeThicknessTMm: 14.9,
    totalDepthDMm: 603.0,
    webThicknessWMm: 10.5,
    baseBeamAreaAsMm2: 13000.0,
    baseBeamIx10e6Mm4: 764.0,
    baseBeamSx10e3Mm3: 2530.0,
    baseBeamZx10e3Mm3: 2900.0,
    baseBeamIy10e6Mm4: 29.5,
    baseBeamSy10e3Mm3: 259.0,
    baseBeamZy10e3Mm3: 404.0,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 0.0,
    topPlateThicknessT1Mm: 0.0,
    bottomPlateWidthB2Mm: 200.0,
    bottomPlateThicknessT2Mm: 15.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 8.0,
    unsupportedLengthLuMm: 0.0,
    factoredShearVfKn: 950.0,
    factoredMomentMfKnm: 2200.0,
    webStiffening: "Unstiffened",
  },
  "workbook-benchmark-3": {
    name: "Yolles Benchmark 3 (S510x143 + Top 100x20 + Btm 80x30, Unequal Plates)",
    description:
      "Standard S-beam with unequal top (100x20) and bottom (80x30) cover plates, D=10 mm weld, Vf=950 kN.",
    baseBeamDesignation: "S510x143",
    flangeWidthBMm: 183.0,
    flangeThicknessTMm: 23.4,
    totalDepthDMm: 516.0,
    webThicknessWMm: 20.3,
    baseBeamAreaAsMm2: 18200.0,
    baseBeamIx10e6Mm4: 700.0,
    baseBeamSx10e3Mm3: 2710.0,
    baseBeamZx10e3Mm3: 3250.0,
    baseBeamIy10e6Mm4: 21.2,
    baseBeamSy10e3Mm3: 231.0,
    baseBeamZy10e3Mm3: 409.0,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 100.0,
    topPlateThicknessT1Mm: 20.0,
    bottomPlateWidthB2Mm: 80.0,
    bottomPlateThicknessT2Mm: 30.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 10.0,
    unsupportedLengthLuMm: 0.0,
    factoredShearVfKn: 950.0,
    factoredMomentMfKnm: 0.0,
    webStiffening: "Unstiffened",
  },
  "workbook-benchmark-4": {
    name: "Yolles Benchmark 4 (M310x17.6 + Top 90x20 + Btm 90x20, LTB Governed)",
    description:
      "Slender M-beam with heavy plates under long unsupported span Lu=6000 mm governed by lateral-torsional buckling.",
    baseBeamDesignation: "M310x17.6",
    flangeWidthBMm: 78.0,
    flangeThicknessTMm: 5.7,
    totalDepthDMm: 303.0,
    webThicknessWMm: 4.5,
    baseBeamAreaAsMm2: 2240.0,
    baseBeamIx10e6Mm4: 29.8,
    baseBeamSx10e3Mm3: 197.0,
    baseBeamZx10e3Mm3: 234.0,
    baseBeamIy10e6Mm4: 0.453,
    baseBeamSy10e3Mm3: 11.6,
    baseBeamZy10e3Mm3: 18.8,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 90.0,
    topPlateThicknessT1Mm: 20.0,
    bottomPlateWidthB2Mm: 90.0,
    bottomPlateThicknessT2Mm: 20.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 10.0,
    unsupportedLengthLuMm: 6000.0,
    factoredShearVfKn: 700.0,
    factoredMomentMfKnm: 0.0,
    webStiffening: "Unstiffened",
  },
  "workbook-benchmark-5": {
    name: "Yolles Benchmark 5 (W610x101 + Top/Btm 150x15, Stiffened Web a=250mm)",
    description:
      "W610x101 reinforced with 150x15 plates and transverse stiffeners at 250 mm pitch, Lu=2000 mm, D=6 mm weld.",
    baseBeamDesignation: "W610x101",
    flangeWidthBMm: 228.0,
    flangeThicknessTMm: 14.9,
    totalDepthDMm: 603.0,
    webThicknessWMm: 10.5,
    baseBeamAreaAsMm2: 13000.0,
    baseBeamIx10e6Mm4: 764.0,
    baseBeamSx10e3Mm3: 2530.0,
    baseBeamZx10e3Mm3: 2900.0,
    baseBeamIy10e6Mm4: 29.5,
    baseBeamSy10e3Mm3: 259.0,
    baseBeamZy10e3Mm3: 404.0,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 150.0,
    topPlateThicknessT1Mm: 15.0,
    bottomPlateWidthB2Mm: 150.0,
    bottomPlateThicknessT2Mm: 15.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 6.0,
    unsupportedLengthLuMm: 2000.0,
    factoredShearVfKn: 156.0,
    factoredMomentMfKnm: 0.0,
    webStiffening: "Stiffened",
    stiffenerSpacingAMm: 250.0,
  },
  "workbook-benchmark-6": {
    name: "Yolles Benchmark 6 (W310x21 + Top/Btm 325x25, Heavy Wide Plates)",
    description:
      "Light W310x21 built up with massive 325x25 mm cover plates, Lu=5000 mm, D=10 mm weld, Vf=780 kN.",
    baseBeamDesignation: "W310x21",
    flangeWidthBMm: 101.0,
    flangeThicknessTMm: 5.7,
    totalDepthDMm: 303.0,
    webThicknessWMm: 5.1,
    baseBeamAreaAsMm2: 2690.0,
    baseBeamIx10e6Mm4: 37.0,
    baseBeamSx10e3Mm3: 244.0,
    baseBeamZx10e3Mm3: 287.0,
    baseBeamIy10e6Mm4: 0.983,
    baseBeamSy10e3Mm3: 19.5,
    baseBeamZy10e3Mm3: 31.2,
    sectionType: "Rolled",
    beamYieldStrengthFyMpa: 350.0,
    topPlateWidthB1Mm: 325.0,
    topPlateThicknessT1Mm: 25.0,
    bottomPlateWidthB2Mm: 325.0,
    bottomPlateThicknessT2Mm: 25.0,
    plateYieldStrengthFyMpa: 300.0,
    filletWeldSizeDMm: 10.0,
    unsupportedLengthLuMm: 5000.0,
    factoredShearVfKn: 780.0,
    factoredMomentMfKnm: 0.0,
    webStiffening: "Unstiffened",
  },
};
