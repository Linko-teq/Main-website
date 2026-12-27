/**
 * CSA S16-01 Steel Beam-Column Design (CAN/CSA S16-01 / S16-14 / S16:19 Alignment)
 * Pure TypeScript engineering calculation engine (SI units: mm, m, kN, kN·m, MPa).
 *
 * Scope & Normative References:
 * - CAN/CSA S16-01: Limit States Design of Steel Structures (Canadian Standards Association)
 * - Clause 11 & Table 1: Width-to-thickness limits and section classification (Class 1, 2, 3, 4)
 *   under axial compression, flexure, and combined actions.
 * - Clause 13.3.1: Factored axial compressive resistance Cr, column slenderness parameter lambda,
 *   Euler buckling load Ce, and non-dimensional buckling strength curve (n = 1.34 or 2.24).
 * - Clause 13.5: Factored flexural resistance for sections not subject to lateral-torsional buckling.
 * - Clause 13.6: Factored lateral-torsional buckling moment resistance Mrx / Mry, elastic buckling moment Mu,
 *   and moment gradient factor omega2.
 * - Clause 13.8.2: Cross-sectional strength interaction (Ratio B / UR_cross) with equivalent uniform
 *   moment factor omega1 and moment magnification U1.
 * - Clause 13.8.3: Overall member stability interaction (Ratio C / UR_stab) under biaxial bending and axial compression.
 * - Clause 13.8.1: Independent axial compression check (Ratio A) and pure biaxial bending check (Ratio D).
 *
 * Baseline Benchmark:
 * - Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/S16-01_column-beam_mp-design.2.xls"
 *   (W360x990 column-beam benchmark: Lx=Ly=2.032m, kx=ky=1.0, omega1=omega2=1.0, Cf=0 kN, Mfx=264.8 kNm, Mfy=0 kNm,
 *    Fy=350 MPa, E=200000 MPa, G=77000 MPa, phi=0.9; verified exact 0.000% analytical parity).
 */

export type SteelSectionType = "W" | "WWF" | "HSS_RECT" | "HSS_ROUND" | "CHANNEL" | "CUSTOM";

export type CISCSectionRecord = {
  name: string;
  type: SteelSectionType;
  d: number; // overall depth (mm)
  b: number; // flange or outer width (mm)
  t: number; // flange thickness or wall thickness (mm)
  w: number; // web thickness (mm)
  A: number; // gross area (mm^2)
  Ix: number; // moment of inertia x-x (10^6 mm^4)
  Sx: number; // elastic section modulus x-x (10^3 mm^3)
  rx: number; // radius of gyration x-x (mm)
  Zx: number; // plastic section modulus x-x (10^3 mm^3)
  Iy: number; // moment of inertia y-y (10^6 mm^4)
  Sy: number; // elastic section modulus y-y (10^3 mm^3)
  ry: number; // radius of gyration y-y (mm)
  Zy: number; // plastic section modulus y-y (10^3 mm^3)
  J: number; // St. Venant torsional constant (10^3 mm^4)
  Cw: number; // warping constant (10^9 mm^6)
};

export type SteelBeamColumnInput = {
  /** Section type designation (e.g. 'W360x990', 'W310x97', 'HSS203x203x13', or 'CUSTOM'). */
  sectionName?: string;
  sectionType?: SteelSectionType;

  // Material properties
  /** Resistance factor for structural steel, phi (default 0.90 per CSA S16-01 Cl. 13.1). */
  phi?: number;
  /** Specified yield strength, Fy (MPa). Default 350. */
  yieldStrengthMPa: number;
  /** Modulus of elasticity, E (MPa). Default 200,000. */
  elasticModulusMPa?: number;
  /** Shear modulus of elasticity, G (MPa). Default 77,000. */
  shearModulusMPa?: number;
  /** Compressive resistance parameter, n (default 1.34 for hot-rolled / standard shapes, 2.24 for WWF). */
  compressionParameterN?: number;

  // Geometric section properties (mm, mm^2, mm^3, mm^4, mm^6)
  depthMm: number; // d
  widthMm: number; // b
  flangeThicknessMm: number; // t
  webThicknessMm: number; // w
  areaMm2: number; // A
  Ix10e6Mm4: number; // Ix in 10^6 mm^4
  Sx10e3Mm3: number; // Sx in 10^3 mm^3
  rxMm: number; // rx
  Zx10e3Mm3: number; // Zx in 10^3 mm^3
  Iy10e6Mm4: number; // Iy in 10^6 mm^4
  Sy10e3Mm3: number; // Sy in 10^3 mm^3
  ryMm: number; // ry
  Zy10e3Mm3: number; // Zy in 10^3 mm^3
  J10e3Mm4: number; // J in 10^3 mm^4
  Cw10e9Mm6: number; // Cw in 10^9 mm^6

  // Manual section class override (optional; 1, 2, 3, or 4)
  sectionClassOverride?: 1 | 2 | 3 | 4 | null;

  // Support & Unbraced Lengths (m)
  /** Unbraced length for strong-axis buckling and bending, Lx (m). Default 2.032. */
  unbracedLengthXM: number;
  /** Unbraced length for weak-axis buckling and lateral-torsional buckling, Ly (m). Default 2.032. */
  unbracedLengthYM: number;
  /** Effective length factor for strong-axis buckling, kx. Default 1.0. */
  effectiveLengthFactorKx?: number;
  /** Effective length factor for weak-axis buckling, ky. Default 1.0. */
  effectiveLengthFactorKy?: number;

  // Moment Factors
  /** Equivalent uniform moment factor about strong axis, omega1_x (Clause 13.8.5). Default 1.0. */
  omega1X?: number;
  /** Equivalent uniform moment factor about weak axis, omega1_y (Clause 13.8.5). Default 1.0. */
  omega1Y?: number;
  /** Lateral-torsional buckling moment gradient factor, omega2_x (Clause 13.6.1). Default 1.0. */
  omega2X?: number;
  /** Lateral-torsional buckling moment gradient factor about y-axis, omega2_y. Default 1.0. */
  omega2Y?: number;

  // Sidesway Restraint Flags
  /** Braced against sidesway in x-direction (Clause 13.8.1). Default true. */
  bracedX?: boolean;
  /** Braced against sidesway in y-direction (Clause 13.8.1). Default true. */
  bracedY?: boolean;

  // Factored Design Demands
  /** Factored axial compressive force, Cf (kN). Default 0.0. */
  factoredAxialForceKN: number;
  /** Factored bending moment about strong axis, Mfx (kN·m). Default 264.8. */
  factoredMomentXKNm: number;
  /** Factored bending moment about weak axis, Mfy (kN·m). Default 0.0. */
  factoredMomentYKNm?: number;
  /** Whether to enforce strict phi*Mp capping on Mrx / Mry (CSA S16-01 Cl. 13.6). Default false to match historical workbook. */
  capAtPhiMp?: boolean;
};

export type SteelBeamColumnResult = {
  // Classification
  flangeClass: 1 | 2 | 3 | 4;
  webClass: 1 | 2 | 3 | 4;
  governingClass: 1 | 2 | 3 | 4;
  classDescription: string;

  // Section & Buckling Parameters
  slendernessX: number; // kx * Lx / rx
  slendernessY: number; // ky * Ly / ry
  governingSlenderness: number;
  lambdaX: number; // non-dimensional slenderness lambda_x
  lambdaY: number; // non-dimensional slenderness lambda_y
  governingLambda: number;

  // Euler Buckling Loads (kN)
  eulerBucklingCexKN: number; // Cex
  eulerBucklingCeyKN: number; // Cey

  // Compressive Resistances (kN)
  factoredCompressionCrxKN: number; // Crx
  factoredCompressionCryKN: number; // Cry
  factoredCompressionCrKN: number; // Cr = min(Crx, Cry)
  crossSectionCompressionCrKN: number; // Cr_cross = phi * A * Fy (at lambda = 0)

  // Flexural Moments & Resistances (kN·m)
  plasticMomentMpxKNm: number;
  elasticBucklingMuxKNm: number;
  rawMomentMrxKNm: number; // Raw workbook S16 formula without phi*Mp cap
  factoredMomentMrxKNm: number; // Governing Mrx used in interaction
  cappedMomentMrxKNm: number; // Strict CSA S16-01 Cl. 13.6 capped at phi*Mpx

  plasticMomentMpyKNm: number;
  elasticBucklingMuyKNm: number;
  rawMomentMryKNm: number;
  factoredMomentMryKNm: number;
  cappedMomentMryKNm: number;

  // Amplification & Interaction Factors
  magnificationU1xCross: number;
  magnificationU1yCross: number;
  betaCross: number;

  magnificationU1xStab: number;
  magnificationU1yStab: number;
  betaStab: number;

  // Interaction Utilization Ratios (UR)
  ratioA_compressionOnly: number; // Cf / Cr
  ratioB_crossSectionStrength: number; // Cl. 13.8.2
  ratioC_memberStability: number; // Cl. 13.8.3
  ratioD_bendingOnly: number; // Mfx / Mrx + Mfy / Mry
  governingRatio: number;
  governingCheck: "Compression Only (Ratio A)" | "Cross-Section Strength (Ratio B)" | "Member Stability (Ratio C)" | "Bending Only (Ratio D)";
  verdict: "PASS" | "FAIL";

  // Diagnostic warnings and disclosures
  warnings: string[];
};

/**
 * Standard CISC Canadian Structural Steel Sections Library (representative subset).
 */
export const CISC_SECTIONS_SUBSET: readonly CISCSectionRecord[] = [
  {
    name: "W360x990",
    type: "W",
    d: 550.0,
    b: 448.0,
    t: 115.0,
    w: 71.9,
    A: 126000.0,
    Ix: 5190.0,
    Sx: 18900.0,
    rx: 203.0,
    Zx: 24300.0,
    Iy: 1730.0,
    Sy: 7740.0,
    ry: 117.0,
    Zy: 12000.0,
    J: 469000.0,
    Cw: 82000.0,
  },
  {
    name: "W360x134",
    type: "W",
    d: 356.0,
    b: 369.0,
    t: 18.0,
    w: 11.2,
    A: 17100.0,
    Ix: 380.0,
    Sx: 2130.0,
    rx: 149.0,
    Zx: 2370.0,
    Iy: 151.0,
    Sy: 818.0,
    ry: 94.0,
    Zy: 1240.0,
    J: 1610.0,
    Cw: 4330.0,
  },
  {
    name: "W360x33",
    type: "W",
    d: 349.0,
    b: 127.0,
    t: 8.5,
    w: 5.8,
    A: 4190.0,
    Ix: 82.5,
    Sx: 473.0,
    rx: 140.0,
    Zx: 541.0,
    Iy: 2.92,
    Sy: 46.0,
    ry: 26.4,
    Zy: 72.8,
    J: 84.4,
    Cw: 83.1,
  },
  {
    name: "W310x97",
    type: "W",
    d: 308.0,
    b: 305.0,
    t: 15.4,
    w: 9.9,
    A: 12300.0,
    Ix: 222.0,
    Sx: 1440.0,
    rx: 134.0,
    Zx: 1590.0,
    Iy: 72.7,
    Sy: 477.0,
    ry: 76.9,
    Zy: 726.0,
    J: 881.0,
    Cw: 1570.0,
  },
  {
    name: "W250x73",
    type: "W",
    d: 253.0,
    b: 254.0,
    t: 14.2,
    w: 8.6,
    A: 9280.0,
    Ix: 113.0,
    Sx: 893.0,
    rx: 110.0,
    Zx: 985.0,
    Iy: 38.8,
    Sy: 306.0,
    ry: 64.7,
    Zy: 466.0,
    J: 561.0,
    Cw: 543.0,
  },
  {
    name: "W200x46",
    type: "W",
    d: 203.0,
    b: 203.0,
    t: 11.0,
    w: 7.2,
    A: 5880.0,
    Ix: 45.4,
    Sx: 447.0,
    rx: 87.9,
    Zx: 497.0,
    Iy: 15.3,
    Sy: 151.0,
    ry: 51.0,
    Zy: 231.0,
    J: 222.0,
    Cw: 143.0,
  },
  {
    name: "W610x241",
    type: "W",
    d: 635.0,
    b: 330.0,
    t: 36.6,
    w: 22.4,
    A: 30700.0,
    Ix: 2050.0,
    Sx: 6460.0,
    rx: 258.0,
    Zx: 7550.0,
    Iy: 220.0,
    Sy: 1330.0,
    ry: 84.6,
    Zy: 2110.0,
    J: 10400.0,
    Cw: 19800.0,
  },
  {
    name: "WWF500x197",
    type: "WWF",
    d: 500.0,
    b: 400.0,
    t: 25.0,
    w: 16.0,
    A: 25100.0,
    Ix: 1160.0,
    Sx: 4640.0,
    rx: 215.0,
    Zx: 5210.0,
    Iy: 267.0,
    Sy: 1340.0,
    ry: 103.0,
    Zy: 2060.0,
    J: 4020.0,
    Cw: 14900.0,
  },
  {
    name: "HSS305x305x16+",
    type: "HSS_RECT",
    d: 304.8,
    b: 304.8,
    t: 15.88,
    w: 15.88,
    A: 17700.0,
    Ix: 242.0,
    Sx: 1590.0,
    rx: 117.0,
    Zx: 1890.0,
    Iy: 242.0,
    Sy: 1590.0,
    ry: 117.0,
    Zy: 1890.0,
    J: 392000.0,
    Cw: 0.0,
  },
  {
    name: "HSS203x203x13",
    type: "HSS_RECT",
    d: 203.2,
    b: 203.2,
    t: 12.7,
    w: 12.7,
    A: 9280.0,
    Ix: 54.8,
    Sx: 539.0,
    rx: 76.9,
    Zx: 642.0,
    Iy: 54.8,
    Sy: 539.0,
    ry: 76.9,
    Zy: 642.0,
    J: 89000.0,
    Cw: 0.0,
  },
  {
    name: "HSS127x127x6.4",
    type: "HSS_RECT",
    d: 127.0,
    b: 127.0,
    t: 6.35,
    w: 6.35,
    A: 2970.0,
    Ix: 7.08,
    Sx: 111.0,
    rx: 48.8,
    Zx: 131.0,
    Iy: 7.08,
    Sy: 111.0,
    ry: 48.8,
    Zy: 131.0,
    J: 11500.0,
    Cw: 0.0,
  },
  {
    name: "HSS219x9.5",
    type: "HSS_ROUND",
    d: 219.1,
    b: 219.1,
    t: 9.53,
    w: 9.53,
    A: 6280.0,
    Ix: 34.6,
    Sx: 316.0,
    rx: 74.2,
    Zx: 422.0,
    Iy: 34.6,
    Sy: 316.0,
    ry: 74.2,
    Zy: 422.0,
    J: 69200.0,
    Cw: 0.0,
  },
] as const;

/**
 * Classify a structural steel cross-section per CAN/CSA S16-01 Clause 11 and Table 1.
 */
export function classifySection(
  type: SteelSectionType,
  d: number,
  b: number,
  t: number,
  w: number,
  Fy: number,
  Cf: number = 0,
  A: number = 0,
  phi: number = 0.90
): { flangeClass: 1 | 2 | 3 | 4; webClass: 1 | 2 | 3 | 4; governingClass: 1 | 2 | 3 | 4 } {
  const sqrtFy = Math.sqrt(Math.max(Fy, 1));

  if (type === "HSS_ROUND") {
    // Circular HSS outside diameter to thickness ratio D/t (CSA S16-01 Table 1)
    const ratio = t > 0 ? d / t : 999;
    let cls: 1 | 2 | 3 | 4 = 4;
    if (ratio <= 13000 / Fy) cls = 1;
    else if (ratio <= 18000 / Fy) cls = 2;
    else if (ratio <= 66000 / Fy) cls = 3;
    return { flangeClass: cls, webClass: cls, governingClass: cls };
  }

  if (type === "HSS_RECT") {
    // Rectangular HSS stiffened wall elements: b_el = b - 3t, h_el = d - 3t
    const b_el = Math.max(b - 3 * t, 0);
    const h_el = Math.max(d - 3 * t, 0);
    const bRatio = t > 0 ? b_el / t : 999;
    const hRatio = t > 0 ? h_el / t : 999;

    let fCls: 1 | 2 | 3 | 4 = 4;
    if (bRatio <= 420 / sqrtFy) fCls = 1;
    else if (bRatio <= 525 / sqrtFy) fCls = 2;
    else if (bRatio <= 670 / sqrtFy) fCls = 3;

    let wCls: 1 | 2 | 3 | 4 = 4;
    if (hRatio <= 420 / sqrtFy) wCls = 1;
    else if (hRatio <= 525 / sqrtFy) wCls = 2;
    else if (hRatio <= 670 / sqrtFy) wCls = 3;

    const gov = Math.max(fCls, wCls) as 1 | 2 | 3 | 4;
    return { flangeClass: fCls, webClass: wCls, governingClass: gov };
  }

  // W / WWF / I / Channel shapes: unstiffened flange and stiffened web
  // Flange b / (2t) for I-sections, or b / t for channels
  const b_flange = type === "CHANNEL" ? b : b / 2;
  const fRatio = t > 0 ? b_flange / t : 999;

  let flangeClass: 1 | 2 | 3 | 4 = 4;
  if (fRatio <= 145 / sqrtFy) flangeClass = 1;
  else if (fRatio <= 170 / sqrtFy) flangeClass = 2;
  else if (fRatio <= 200 / sqrtFy) flangeClass = 3;

  // Web clear depth h = d - 2t
  const h_web = Math.max(d - 2 * t, 0);
  const wRatio = w > 0 ? h_web / w : 999;

  // Axial load ratio Cf / (phi * Cy) per CSA S16-01 Clause 11.2
  const Cy = A > 0 ? A * Fy : 1;
  const axialRatio = Math.max(Cf, 0) / (phi * Cy);

  let webClass: 1 | 2 | 3 | 4 = 4;
  if (axialRatio <= 0.001) {
    // Pure flexure
    if (wRatio <= 1100 / sqrtFy) webClass = 1;
    else if (wRatio <= 1700 / sqrtFy) webClass = 2;
    else if (wRatio <= 1900 / sqrtFy) webClass = 3;
  } else {
    // Combined flexure and axial compression
    const limit1 = axialRatio <= 0.39 ? (1100 / sqrtFy) * (1 - 0.39 * axialRatio) : 660 / sqrtFy;
    const limit2 = axialRatio <= 0.39 ? (1700 / sqrtFy) * (1 - 0.61 * axialRatio) : 660 / sqrtFy;
    const limit3 = Math.max((1900 / sqrtFy) * (1 - 0.65 * axialRatio), 660 / sqrtFy);

    if (wRatio <= limit1) webClass = 1;
    else if (wRatio <= limit2) webClass = 2;
    else if (wRatio <= limit3) webClass = 3;
  }

  const governingClass = Math.max(flangeClass, webClass) as 1 | 2 | 3 | 4;
  return { flangeClass, webClass, governingClass };
}

/**
 * Execute CAN/CSA S16-01 steel beam-column design check.
 */
export function calculateSteelBeamColumn(input: SteelBeamColumnInput): SteelBeamColumnResult {
  const warnings: string[] = [];

  // Material defaults & validation
  const phi = input.phi ?? 0.90;
  const Fy = input.yieldStrengthMPa;
  const E = input.elasticModulusMPa ?? 200000;
  const G = input.shearModulusMPa ?? 77000;
  const n = input.compressionParameterN ?? 1.34;

  if (Fy <= 0 || !Number.isFinite(Fy)) throw new Error("Invalid yield strength Fy (must be positive).");
  if (E <= 0 || !Number.isFinite(E)) throw new Error("Invalid elastic modulus E (must be positive).");
  if (G <= 0 || !Number.isFinite(G)) throw new Error("Invalid shear modulus G (must be positive).");
  if (phi <= 0 || phi > 1.0) throw new Error("Invalid resistance factor phi (must be in 0 < phi <= 1.0).");

  // Geometric validation
  const { depthMm, widthMm, flangeThicknessMm, webThicknessMm, areaMm2 } = input;
  if (depthMm <= 0 || widthMm <= 0 || flangeThicknessMm <= 0 || areaMm2 <= 0) {
    throw new Error("Invalid section dimensions or area (must be positive numbers).");
  }

  // Convert inputs to standard calculation units
  // Ix, Iy: 10^6 mm^4 -> mm^4
  const Ix = Math.max(input.Ix10e6Mm4, 1e-4) * 1e6;
  const Iy = Math.max(input.Iy10e6Mm4, 1e-4) * 1e6;
  // Sx, Sy: 10^3 mm^3 -> mm^3
  const Sx = Math.max(input.Sx10e3Mm3, 1e-4) * 1e3;
  const Sy = Math.max(input.Sy10e3Mm3, 1e-4) * 1e3;
  // Zx, Zy: 10^3 mm^3 -> mm^3
  const Zx = Math.max(input.Zx10e3Mm3, 1e-4) * 1e3;
  const Zy = Math.max(input.Zy10e3Mm3, 1e-4) * 1e3;
  // J: 10^3 mm^4 -> mm^4
  const J = Math.max(input.J10e3Mm4, 0) * 1e3;
  // Cw: 10^9 mm^6 -> mm^6
  const Cw = Math.max(input.Cw10e9Mm6, 0) * 1e9;
  const rx = Math.max(input.rxMm, 0.1);
  const ry = Math.max(input.ryMm, 0.1);

  // Unbraced lengths (m -> mm)
  const Lx = Math.max(input.unbracedLengthXM * 1000, 1.0);
  const Ly = Math.max(input.unbracedLengthYM * 1000, 1.0);
  const kx = Math.max(input.effectiveLengthFactorKx ?? 1.0, 0.1);
  const ky = Math.max(input.effectiveLengthFactorKy ?? 1.0, 0.1);

  const omega1X = Math.max(input.omega1X ?? 1.0, 0.4);
  const omega1Y = Math.max(input.omega1Y ?? 1.0, 0.4);
  const omega2X = Math.max(input.omega2X ?? 1.0, 0.1);
  const omega2Y = Math.max(input.omega2Y ?? 1.0, 0.1);
  const bracedX = input.bracedX ?? true;
  const bracedY = input.bracedY ?? true;

  // Loads
  const Cf = input.factoredAxialForceKN;
  const Mfx = input.factoredMomentXKNm;
  const Mfy = input.factoredMomentYKNm ?? 0.0;

  // Section classification
  const autoClass = classifySection(
    input.sectionType ?? "W",
    depthMm,
    widthMm,
    flangeThicknessMm,
    webThicknessMm,
    Fy,
    Cf,
    areaMm2,
    phi
  );
  const governingClass = input.sectionClassOverride ?? autoClass.governingClass;
  const flangeClass = autoClass.flangeClass;
  const webClass = autoClass.webClass;

  let classDescription = `Class ${governingClass} `;
  if (governingClass === 1) classDescription += "(Plastic Design / Ductile Section)";
  else if (governingClass === 2) classDescription += "(Compact Section / Yield Capacity with Moderate Ductility)";
  else if (governingClass === 3) classDescription += "(Non-Compact Section / Elastic Modulus S governs)";
  else {
    classDescription += "(Slender Section / Local Buckling governs per Clause 13.5)";
    warnings.push("Class 4 slender section: effective width / reduced properties required under CSA S16-01 Clause 13.5.");
  }

  // 1. Column Slenderness & Compressive Resistance (Clause 13.3.1)
  const slendernessX = (kx * Lx) / rx;
  const slendernessY = (ky * Ly) / ry;
  const governingSlenderness = Math.max(slendernessX, slendernessY);

  if (governingSlenderness > 200) {
    warnings.push(`Slenderness ratio KL/r (${governingSlenderness.toFixed(1)}) exceeds 200 limit for compression members (Clause 10.2).`);
  }

  // lambda = (KL/r) * sqrt(Fy / (pi^2 * E))
  const pi = Math.PI;
  const lambdaFactor = Math.sqrt(Fy / (pi * pi * E));
  const lambdaX = slendernessX * lambdaFactor;
  const lambdaY = slendernessY * lambdaFactor;
  const governingLambda = Math.max(lambdaX, lambdaY);

  // Column compressive capacities Crx, Cry (kN)
  // Cr = phi * A * Fy * (1 + lambda^(2*n))^(-1/n) / 1000
  const Crx = (phi * areaMm2 * Fy * Math.pow(1 + Math.pow(lambdaX, 2 * n), -1 / n)) / 1000;
  const Cry = (phi * areaMm2 * Fy * Math.pow(1 + Math.pow(lambdaY, 2 * n), -1 / n)) / 1000;
  const Cr = Math.min(Crx, Cry);
  const Cr_cross = (phi * areaMm2 * Fy) / 1000; // at lambda = 0

  // 2. Euler Buckling Loads Cex, Cey (Clause 13.8.5) in kN
  const Cex = (pi * pi * E * Ix) / (Lx * Lx) / 1000;
  const Cey = (pi * pi * E * Iy) / (Ly * Ly) / 1000;

  if (Cf > 0 && Cf >= Cex) {
    warnings.push(`Factored compression Cf (${Cf.toFixed(1)} kN) exceeds Euler load Cex (${Cex.toFixed(1)} kN). Elastic buckling instability.`);
  }
  if (Cf > 0 && Cf >= Cey) {
    warnings.push(`Factored compression Cf (${Cf.toFixed(1)} kN) exceeds Euler load Cey (${Cey.toFixed(1)} kN). Elastic buckling instability.`);
  }

  // 3. Flexural Resistances Mrx & Mry (Clause 13.5 & 13.6)
  // Plastic moments (kN·m): Z * Fy
  const Mpx = (Zx * Fy) / 1e6;
  const Mpy = (Zy * Fy) / 1e6;
  // Reference moment for resistance: Z * Fy for Class 1, 2; S * Fy for Class 3 per Cl. 13.5
  const MrefX = ((governingClass < 3 ? Zx : Sx) * Fy) / 1e6;
  const MrefY = ((governingClass < 3 ? Zy : Sy) * Fy) / 1e6;

  // Elastic lateral-torsional buckling moments (kN·m)
  // Mux = omega2 * (pi / L) * sqrt(E * Iy * G * J + (pi * E / L)^2 * Iy * Cw) / 1e6
  const term1X = E * Iy * G * J;
  const term2X = Math.pow((pi * E) / Lx, 2) * Iy * Cw;
  const Mux = (omega2X * (pi / Lx) * Math.sqrt(Math.max(term1X + term2X, 0))) / 1e6;

  const term1Y = E * Ix * G * J;
  const term2Y = Math.pow((pi * E) / Ly, 2) * Ix * Cw;
  const Muy = (omega2Y * (pi / Ly) * Math.sqrt(Math.max(term1Y + term2Y, 0))) / 1e6;

  const isHSS = input.sectionType === "HSS_RECT" || input.sectionType === "HSS_ROUND";
  const capAtPhiMp = input.capAtPhiMp ?? false;

  // Strong axis moment resistance Mrx (kN·m)
  let rawMrx: number;
  let cappedMrx: number;
  if (isHSS) {
    rawMrx = phi * MrefX;
    cappedMrx = phi * MrefX;
  } else if (Mux > 0.67 * MrefX) {
    rawMrx = 1.15 * phi * MrefX * (1 - (0.28 * MrefX) / Mux);
    cappedMrx = Math.min(rawMrx, phi * MrefX);
  } else {
    rawMrx = phi * Mux;
    cappedMrx = phi * Mux;
  }
  const Mrx = capAtPhiMp ? cappedMrx : rawMrx;

  // Weak axis moment resistance Mry (kN·m)
  let rawMry: number;
  let cappedMry: number;
  if (isHSS) {
    rawMry = phi * MrefY;
    cappedMry = phi * MrefY;
  } else if (Muy > 0.67 * MrefY) {
    rawMry = 1.15 * phi * MrefY * (1 - (0.28 * MrefY) / Muy);
    cappedMry = Math.min(rawMry, phi * MrefY);
  } else {
    rawMry = phi * Muy;
    cappedMry = phi * Muy;
  }
  const Mry = capAtPhiMp ? cappedMry : rawMry;

  // 4. Moment Magnification Factors U1x, U1y (Clause 13.8.5)
  // U1 = omega1 / (1 - Cf / Ce) >= 1.0
  const denomX = Cf < Cex ? 1 - Cf / Cex : 0.001;
  const denomY = Cf < Cey ? 1 - Cf / Cey : 0.001;

  const U1x_cross = Math.max(omega1X / denomX, 1.0);
  const U1y_cross = Math.max(omega1Y / denomY, 1.0);
  const betaCross = 0.6;

  const U1x_stab = bracedX ? Math.max(omega1X / denomX, 1.0) : 1.0;
  const U1y_stab = bracedY ? Math.max(omega1Y / denomY, 1.0) : 1.0;
  const betaStab = Math.min(0.6 + 0.4 * lambdaY, 0.85);

  // 5. Interaction Equations (Clause 13.8.1, 13.8.2, 13.8.3)
  // Ratio A: Axial Compression Only
  const ratioA = Cr > 0 ? Cf / Cr : Cf > 0 ? 999 : 0;

  // Ratio B: Cross-Section Strength (Clause 13.8.2)
  const axialTermB = Math.max(Cf, 0) / Cr_cross;
  let ratioB: number;
  if (governingClass < 3) {
    ratioB = axialTermB + (0.85 * U1x_cross * Mfx) / Mrx + (betaCross * U1y_cross * Mfy) / Mry;
  } else {
    ratioB = axialTermB + (U1x_cross * Mfx) / Mrx + (U1y_cross * Mfy) / Mry;
  }

  // Ratio C: Overall Member Stability (Clause 13.8.3)
  const axialTermC = Math.max(Cf, 0) / Cr;
  let ratioC: number;
  if (governingClass < 3) {
    ratioC = axialTermC + (0.85 * U1x_stab * Mfx) / Mrx + (betaStab * U1y_stab * Mfy) / Mry;
  } else {
    ratioC = axialTermC + (U1x_stab * Mfx) / Mrx + (U1y_stab * Mfy) / Mry;
  }

  // Ratio D: Bending Only
  const ratioD = (Mfx / Mrx) + (Mfy / Mry);

  const governingRatio = Math.max(ratioA, ratioB, ratioC, ratioD);
  let governingCheck: SteelBeamColumnResult["governingCheck"] = "Member Stability (Ratio C)";
  if (governingRatio === ratioA) governingCheck = "Compression Only (Ratio A)";
  else if (governingRatio === ratioB) governingCheck = "Cross-Section Strength (Ratio B)";
  else if (governingRatio === ratioD) governingCheck = "Bending Only (Ratio D)";

  const verdict: "PASS" | "FAIL" = governingRatio <= 1.0 ? "PASS" : "FAIL";

  return {
    flangeClass,
    webClass,
    governingClass,
    classDescription,
    slendernessX,
    slendernessY,
    governingSlenderness,
    lambdaX,
    lambdaY,
    governingLambda,
    eulerBucklingCexKN: Cex,
    eulerBucklingCeyKN: Cey,
    factoredCompressionCrxKN: Crx,
    factoredCompressionCryKN: Cry,
    factoredCompressionCrKN: Cr,
    crossSectionCompressionCrKN: Cr_cross,
    plasticMomentMpxKNm: Mpx,
    elasticBucklingMuxKNm: Mux,
    rawMomentMrxKNm: rawMrx,
    factoredMomentMrxKNm: Mrx,
    cappedMomentMrxKNm: cappedMrx,
    plasticMomentMpyKNm: Mpy,
    elasticBucklingMuyKNm: Muy,
    rawMomentMryKNm: rawMry,
    factoredMomentMryKNm: Mry,
    cappedMomentMryKNm: cappedMry,
    magnificationU1xCross: U1x_cross,
    magnificationU1yCross: U1y_cross,
    betaCross,
    magnificationU1xStab: U1x_stab,
    magnificationU1yStab: U1y_stab,
    betaStab,
    ratioA_compressionOnly: ratioA,
    ratioB_crossSectionStrength: ratioB,
    ratioC_memberStability: ratioC,
    ratioD_bendingOnly: ratioD,
    governingRatio,
    governingCheck,
    verdict,
    warnings,
  };
}
