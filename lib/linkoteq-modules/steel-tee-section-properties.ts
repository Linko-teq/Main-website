/**
 * Pure TypeScript engineering calculation engine for Steel Tee Section Properties.
 *
 * Implements geometric, elastic, and plastic cross-sectional properties for structural
 * steel tee sections per CSA S16.1-94 / CAN/CSA S16:19.
 *
 * Mathematical formulation & workbook basis:
 * - Halcrow Yolles "PROPERTIES OF TEE SECTIONS" design aid (T-SECTION.xls)
 * - Authors: NP, S. Smith (Halcrow Yolles / Yolles Partnership Inc.)
 * - Code edition: Limit State Design - Metric (CSA S16.1-94 / CAN/CSA S16:19)
 *
 * Properties calculated:
 * 1. Geometry:
 *    - Stem clear depth: d - t (mm)
 *    - Flange outstand: (b - w) / 2 (mm), total outstand b - w (mm)
 *    - Cross-sectional area: A = b * t + (d - t) * w (mm²)
 *    - Nominal linear weight: Wt = A * 7.698e-5 (kN/m) [or 7850 kg/m³ density]
 * 2. Major Axis (x-x):
 *    - Elastic neutral axis: y = [ (d-t)*w * (d-t)/2 + b*t * (d - t/2) ] / A (mm from bottom of stem)
 *    - Distance to top: y_top = d - y (mm)
 *    - Moment of inertia: Ix = [ w*(d-t)³/12 + w*(d-t)*(y - (d-t)/2)² + b*t³/12 + b*t*(d - t/2 - y)² ] * 1e-6 (10⁶ mm⁴)
 *    - Section modulus top: Sxt = (Ix * 1e6 / y_top) * 1e-3 (10³ mm³)
 *    - Section modulus bottom: Sxb = (Ix * 1e6 / y) * 1e-3 (10³ mm³)
 *    - Radius of gyration: rx = sqrt(Ix * 1e6 / A) (mm)
 *    - Plastic neutral axis: x' from bottom of stem
 *      If half_area <= (d-t)*w: x' = half_area / w (in stem)
 *      If half_area > (d-t)*w: x' = d - half_area / b (in flange)
 *    - Plastic section modulus: Zx (10³ mm³)
 * 3. Minor Axis (y-y):
 *    - Moment of inertia: Iy = [ t*b³/12 + (d-t)*w³/12 ] * 1e-6 (10⁶ mm⁴)
 *    - Section modulus: Sy = (2 * Iy * 1e6 / b) * 1e-3 (10³ mm³)
 *    - Radius of gyration: ry = sqrt(Iy * 1e6 / A) (mm)
 *    - Plastic section modulus: Zy = [ t*b²/4 + (d-t)*w²/4 ] * 1e-3 (10³ mm³)
 * 4. Torsion & Warping:
 *    - St. Venant torsional constant: J = [ (b*t³ + (d-t)*w³) / 3 ] * 1e-3 (10³ mm⁴)
 *    - Warping constant: Cw = [ (t³*b³)/144 + (w³*(d - t/2)³)/36 ] * 1e-6 (10⁶ mm⁶)
 * 5. Section Classification (CAN/CSA S16 Clause 11):
 *    - Flange ratio: (b / 2) / t compared against Class 1 (145/sqrt(Fy)), Class 2 (170/sqrt(Fy)), Class 3 (200/sqrt(Fy))
 *    - Stem ratio: (d - t) / w compared against Class 1 (340/sqrt(Fy)), Class 2 (420/sqrt(Fy)), Class 3 (340/sqrt(Fy))
 *    - Governing section class: 1, 2, 3, or 4 (slender)
 *    - Factored flexural resistance: Mrx = phi * Zx * Fy * 1e-3 (kN·m) for Class 1/2 (phi = 0.90)
 */

export interface SteelTeeInput {
  flangeWidthBMm: number;
  flangeThicknessTMm: number;
  totalDepthDMm: number;
  webThicknessWMm: number;
  yieldStrengthFyMpa?: number;
  designation?: string;
}

export type SectionClass = 1 | 2 | 3 | 4;

export interface SteelTeeResult {
  // Identification
  designation: string;
  governingStandard: string;

  // Geometry
  flangeWidthBMm: number;
  flangeThicknessTMm: number;
  totalDepthDMm: number;
  webThicknessWMm: number;
  yieldStrengthFyMpa: number;
  dMinusTMm: number;
  bMinusWMm: number;
  areaMm2: number;
  linearWeightKnM: number;
  linearWeightKgM: number;

  // Major Axis (x-x)
  elasticNeutralAxisYMm: number;
  distanceYTopMm: number;
  momentOfInertiaIx10e6Mm4: number;
  sectionModulusSxt10e3Mm3: number;
  sectionModulusSxb10e3Mm3: number;
  radiusOfGyrationRxMm: number;
  plasticNeutralAxisXPrimeMm: number;
  pnaLocation: "Web" | "Flange";
  plasticSectionModulusZx10e3Mm3: number;

  // Minor Axis (y-y)
  momentOfInertiaIy10e6Mm4: number;
  sectionModulusSy10e3Mm3: number;
  radiusOfGyrationRyMm: number;
  plasticSectionModulusZy10e3Mm3: number;

  // Torsion & Warping
  torsionalConstantJ10e3Mm4: number;
  warpingConstantCw10e6Mm6: number;

  // CAN/CSA S16 Classification
  flangeWidthToThicknessRatio: number;
  flangeClass1Limit: number;
  flangeClass2Limit: number;
  flangeClass3Limit: number;
  flangeClass: SectionClass;

  stemDepthToThicknessRatio: number;
  stemClass1Limit: number;
  stemClass2Limit: number;
  stemClass3Limit: number;
  stemClass: SectionClass;

  governingClass: SectionClass;
  factoredFlexuralResistanceMrxKnm: number;

  // Traceability & checks
  assumptions: readonly string[];
  limitations: readonly string[];
}

export interface SteelTeeBenchmark {
  benchmarkId: string;
  mark: string;
  source: string;
  input: SteelTeeInput;
  expected: {
    dMinusTMm: number;
    bMinusWMm: number;
    areaMm2: number;
    linearWeightKnM: number;
    elasticNeutralAxisYMm: number;
    momentOfInertiaIx10e6Mm4: number;
    sectionModulusSxt10e3Mm3: number;
    sectionModulusSxb10e3Mm3: number;
    radiusOfGyrationRxMm: number;
    plasticNeutralAxisXPrimeMm: number;
    plasticSectionModulusZx10e3Mm3: number;
    momentOfInertiaIy10e6Mm4: number;
    sectionModulusSy10e3Mm3: number;
    radiusOfGyrationRyMm: number;
    plasticSectionModulusZy10e3Mm3: number;
    torsionalConstantJ10e3Mm4: number;
    warpingConstantCw10e6Mm6: number;
  };
}

export const STEEL_TEE_BENCHMARKS: readonly SteelTeeBenchmark[] = [
  {
    benchmarkId: "BM1",
    mark: "Column C2 (Tall Slim Tee)",
    source: "T-SECTION.xls Sheet T-Sect Col C (Joseph Fu / Halcrow Yolles)",
    input: {
      flangeWidthBMm: 120.0,
      flangeThicknessTMm: 8.0,
      totalDepthDMm: 440.0,
      webThicknessWMm: 5.0,
      yieldStrengthFyMpa: 300.0,
      designation: "T 120x8 / 440x5 (BM1)",
    },
    expected: {
      dMinusTMm: 432.0,
      bMinusWMm: 115.0,
      areaMm2: 3120.0,
      linearWeightKnM: 0.2401776,
      elasticNeutralAxisYMm: 283.6923076923077,
      momentOfInertiaIx10e6Mm4: 65.76482461538461,
      sectionModulusSxt10e3Mm3: 420.7395275590551,
      sectionModulusSxb10e3Mm3: 231.81744034707157,
      radiusOfGyrationRxMm: 145.18426026263276,
      plasticNeutralAxisXPrimeMm: 312.0,
      plasticSectionModulusZx10e3Mm3: 398.4,
      momentOfInertiaIy10e6Mm4: 1.1565,
      sectionModulusSy10e3Mm3: 19.275,
      radiusOfGyrationRyMm: 19.252871913641272,
      plasticSectionModulusZy10e3Mm3: 31.5,
      torsionalConstantJ10e3Mm4: 38.48,
      warpingConstantCw10e6Mm6: 293.9282222222222,
    },
  },
  {
    benchmarkId: "BM2",
    mark: "Column C3 (Heavy Flange/Web Tee)",
    source: "T-SECTION.xls Sheet T-Sect Col D (Joseph Fu / Halcrow Yolles)",
    input: {
      flangeWidthBMm: 120.0,
      flangeThicknessTMm: 16.0,
      totalDepthDMm: 440.0,
      webThicknessWMm: 10.0,
      yieldStrengthFyMpa: 300.0,
      designation: "T 120x16 / 440x10 (BM2)",
    },
    expected: {
      dMinusTMm: 424.0,
      bMinusWMm: 110.0,
      areaMm2: 6160.0,
      linearWeightKnM: 0.4741968,
      elasticNeutralAxisYMm: 280.57142857142856,
      momentOfInertiaIx10e6Mm4: 127.5252419047619,
      sectionModulusSxt10e3Mm3: 799.8895101553165,
      sectionModulusSxb10e3Mm3: 454.5197012898846,
      radiusOfGyrationRxMm: 143.88241608988898,
      plasticNeutralAxisXPrimeMm: 308.0,
      plasticSectionModulusZx10e3Mm3: 779.68,
      momentOfInertiaIy10e6Mm4: 2.3393333333333333,
      sectionModulusSy10e3Mm3: 38.98888888888889,
      radiusOfGyrationRyMm: 19.487480718705147,
      plasticSectionModulusZy10e3Mm3: 68.2,
      torsionalConstantJ10e3Mm4: 305.17333333333335,
      warpingConstantCw10e6Mm6: 2288.64,
    },
  },
  {
    benchmarkId: "BM3",
    mark: "Column C4 (Wide Flange Shallow Tee)",
    source: "T-SECTION.xls Sheet T-Sect Col E (Joseph Fu / Halcrow Yolles)",
    input: {
      flangeWidthBMm: 300.0,
      flangeThicknessTMm: 10.0,
      totalDepthDMm: 200.0,
      webThicknessWMm: 20.0,
      yieldStrengthFyMpa: 300.0,
      designation: "T 300x10 / 200x20 (BM3)",
    },
    expected: {
      dMinusTMm: 190.0,
      bMinusWMm: 280.0,
      areaMm2: 6800.0,
      linearWeightKnM: 0.523464,
      elasticNeutralAxisYMm: 139.11764705882354,
      momentOfInertiaIx10e6Mm4: 28.221372549019602,
      sectionModulusSxt10e3Mm3: 463.53945249597416,
      sectionModulusSxb10e3Mm3: 202.85976039464407,
      radiusOfGyrationRxMm: 64.42206023905212,
      plasticNeutralAxisXPrimeMm: 170.0,
      plasticSectionModulusZx10e3Mm3: 368.0,
      momentOfInertiaIy10e6Mm4: 22.626666666666665,
      sectionModulusSy10e3Mm3: 150.84444444444443,
      radiusOfGyrationRyMm: 57.68406175359149,
      plasticSectionModulusZy10e3Mm3: 244.0,
      torsionalConstantJ10e3Mm4: 606.6666666666666,
      warpingConstantCw10e6Mm6: 1835.25,
    },
  },
  {
    benchmarkId: "BM4",
    mark: "Standard Metric Tee (WT150x22.5 Dimensions)",
    source: "Standard Metric WT geometry (b=152, t=10.9, d=151, w=6.6, Fy=350 MPa)",
    input: {
      flangeWidthBMm: 152.0,
      flangeThicknessTMm: 10.9,
      totalDepthDMm: 151.0,
      webThicknessWMm: 6.6,
      yieldStrengthFyMpa: 350.0,
      designation: "WT150x22.5",
    },
    expected: {
      dMinusTMm: 140.1,
      bMinusWMm: 145.4,
      areaMm2: 2581.46,
      linearWeightKnM: 0.1987207908,
      elasticNeutralAxisYMm: 118.50645487437342,
      momentOfInertiaIx10e6Mm4: 4.911673801309097,
      sectionModulusSxt10e3Mm3: 151.158446464354,
      sectionModulusSxb10e3Mm3: 41.44646640991729,
      radiusOfGyrationRxMm: 43.61963811245457,
      plasticNeutralAxisXPrimeMm: 142.5083552631579,
      plasticSectionModulusZx10e3Mm3: 72.92036638881581,
      momentOfInertiaIy10e6Mm4: 3.193248782466667,
      sectionModulusSy10e3Mm3: 42.01643134824562,
      radiusOfGyrationRyMm: 35.17091586189125,
      plasticSectionModulusZy10e3Mm3: 64.484089,
      torsionalConstantJ10e3Mm4: 79.04086586666668,
      warpingConstantCw10e6Mm6: 56.20700744250132,
    },
  },
];

export function validateSteelTeeInput(input: SteelTeeInput): void {
  const { flangeWidthBMm, flangeThicknessTMm, totalDepthDMm, webThicknessWMm } = input;
  const Fy = input.yieldStrengthFyMpa ?? 300;

  if (
    !Number.isFinite(flangeWidthBMm) ||
    !Number.isFinite(flangeThicknessTMm) ||
    !Number.isFinite(totalDepthDMm) ||
    !Number.isFinite(webThicknessWMm) ||
    !Number.isFinite(Fy)
  ) {
    throw new Error("All dimensions and material parameters must be finite numbers.");
  }

  if (flangeWidthBMm <= 0) {
    throw new Error(`Flange width b must be strictly positive (got ${flangeWidthBMm} mm).`);
  }
  if (flangeThicknessTMm <= 0) {
    throw new Error(`Flange thickness t must be strictly positive (got ${flangeThicknessTMm} mm).`);
  }
  if (totalDepthDMm <= 0) {
    throw new Error(`Total depth d must be strictly positive (got ${totalDepthDMm} mm).`);
  }
  if (webThicknessWMm <= 0) {
    throw new Error(`Web thickness w must be strictly positive (got ${webThicknessWMm} mm).`);
  }
  if (Fy <= 0) {
    throw new Error(`Yield strength Fy must be strictly positive (got ${Fy} MPa).`);
  }

  if (flangeThicknessTMm >= totalDepthDMm) {
    throw new Error(
      `Flange thickness t (${flangeThicknessTMm} mm) must be strictly less than total depth d (${totalDepthDMm} mm).`,
    );
  }
  if (webThicknessWMm >= flangeWidthBMm) {
    throw new Error(
      `Web thickness w (${webThicknessWMm} mm) must be strictly less than flange width b (${flangeWidthBMm} mm).`,
    );
  }
}

export function calculateSteelTeeProperties(input: SteelTeeInput): SteelTeeResult {
  validateSteelTeeInput(input);

  const b = input.flangeWidthBMm;
  const t = input.flangeThicknessTMm;
  const d = input.totalDepthDMm;
  const w = input.webThicknessWMm;
  const Fy = input.yieldStrengthFyMpa ?? 300.0;
  const designation = input.designation?.trim() || `T ${b}x${t} / ${d}x${w}`;

  // 1. Geometry
  const dMinusT = d - t;
  const bMinusW = b - w;
  const areaFlange = b * t;
  const areaStem = dMinusT * w;
  const area = areaFlange + areaStem;

  // Linear weight: workbook uses 7.698e-5 kN/m per mm² (equivalent to 7850 kg/m³ * 9.80665 m/s² * 1e-6)
  const linearWeightKnM = area * 7.698e-5;
  const linearWeightKgM = (area * 7850) / 1e6;

  // 2. Major Axis (x-x)
  // Distance from bottom of stem to elastic neutral axis
  const yCentroid = (areaStem * (dMinusT / 2.0) + areaFlange * (d - t / 2.0)) / area;
  const yTop = d - yCentroid;
  const yBot = yCentroid;

  // Major axis moment of inertia: parallel axis theorem
  const IxStem = (w * Math.pow(dMinusT, 3)) / 12.0 + areaStem * Math.pow(yCentroid - dMinusT / 2.0, 2);
  const IxFlange = (b * Math.pow(t, 3)) / 12.0 + areaFlange * Math.pow(d - t / 2.0 - yCentroid, 2);
  const IxMm4 = IxStem + IxFlange;
  const Ix10e6 = IxMm4 * 1e-6;

  const Sxt10e3 = (IxMm4 / yTop) * 1e-3;
  const Sxb10e3 = (IxMm4 / yBot) * 1e-3;
  const rx = Math.sqrt(IxMm4 / area);

  // Plastic Neutral Axis (PNA)
  const halfArea = area / 2.0;
  let xPrime: number;
  let pnaLocation: "Web" | "Flange";
  let ZxMm3: number;

  if (areaStem >= halfArea) {
    pnaLocation = "Web";
    xPrime = halfArea / w;
    // Plastic modulus about x-x:
    // Below PNA: stem portion of height xPrime
    const M_below = (w * Math.pow(xPrime, 2)) / 2.0;
    // Above PNA: stem portion of height (dMinusT - xPrime)
    const M_above_stem = (w * Math.pow(dMinusT - xPrime, 2)) / 2.0;
    // Flange: centroid at (d - t/2 - xPrime) from PNA
    const M_flange = areaFlange * (d - t / 2.0 - xPrime);
    ZxMm3 = M_below + M_above_stem + M_flange;
  } else {
    pnaLocation = "Flange";
    // PNA lies in the flange. Distance from top of flange:
    const yPnaFromTop = halfArea / b;
    xPrime = d - yPnaFromTop;
    // Below PNA: entire stem + lower portion of flange
    const flangeBelowPnaH = t - yPnaFromTop;
    const M_stem = areaStem * (xPrime - dMinusT / 2.0);
    const M_flange_below = (b * Math.pow(flangeBelowPnaH, 2)) / 2.0;
    const M_flange_above = (b * Math.pow(yPnaFromTop, 2)) / 2.0;
    ZxMm3 = M_stem + M_flange_below + M_flange_above;
  }
  const Zx10e3 = ZxMm3 * 1e-3;

  // 3. Minor Axis (y-y)
  const IyFlange = (t * Math.pow(b, 3)) / 12.0;
  const IyStem = (dMinusT * Math.pow(w, 3)) / 12.0;
  const IyMm4 = IyFlange + IyStem;
  const Iy10e6 = IyMm4 * 1e-6;

  const Sy10e3 = (IyMm4 / (b / 2.0)) * 1e-3;
  const ry = Math.sqrt(IyMm4 / area);
  const Zy10e3 = ((t * Math.pow(b, 2)) / 4.0 + (dMinusT * Math.pow(w, 2)) / 4.0) * 1e-3;

  // 4. Torsion & Warping
  const JMm4 = (b * Math.pow(t, 3) + dMinusT * Math.pow(w, 3)) / 3.0;
  const J10e3 = JMm4 * 1e-3;

  // Warping constant per Yolles formulation: Cw = (t³ * b³ / 144 + w³ * (d - t/2)³ / 36) * 1e-6
  const CwMm6 = (Math.pow(t, 3) * Math.pow(b, 3)) / 144.0 + (Math.pow(w, 3) * Math.pow(d - t / 2.0, 3)) / 36.0;
  const Cw10e6 = CwMm6 * 1e-6;

  // 5. Section Classification per CAN/CSA S16 Clause 11 / Table 2
  // Flange outstand: b_el = (b - w) / 2 or b / 2?
  // CSA S16 Table 2: unstiffened elements under compression: b' / t where b' = b / 2 for rolled/welded tees
  const bEl = b / 2.0;
  const flangeRatio = bEl / t;
  const sqrtFy = Math.sqrt(Fy);

  const flangeClass1Limit = 145.0 / sqrtFy;
  const flangeClass2Limit = 170.0 / sqrtFy;
  const flangeClass3Limit = 200.0 / sqrtFy;

  let flangeClass: SectionClass;
  if (flangeRatio <= flangeClass1Limit) flangeClass = 1;
  else if (flangeRatio <= flangeClass2Limit) flangeClass = 2;
  else if (flangeRatio <= flangeClass3Limit) flangeClass = 3;
  else flangeClass = 4;

  // Stem under flexure: d / w or (d - t) / w?
  // CSA S16 Clause 11.2: stems of tee sections
  const stemRatio = dMinusT / w;
  const stemClass1Limit = 340.0 / sqrtFy;
  const stemClass2Limit = 420.0 / sqrtFy;
  const stemClass3Limit = 340.0 / sqrtFy; // Unstiffened elements in axial or stem tip flexure

  let stemClass: SectionClass;
  if (stemRatio <= stemClass1Limit) stemClass = 1;
  else if (stemRatio <= stemClass2Limit) stemClass = 2;
  else if (stemRatio <= stemClass3Limit) stemClass = 3;
  else stemClass = 4;

  const governingClass = Math.max(flangeClass, stemClass) as SectionClass;

  // Factored flexural resistance Mrx (CAN/CSA S16 Clause 13.5)
  // For Class 1 or 2 sections: Mrx = phi * Zx * Fy
  // For Class 3 sections: Mrx = phi * Sx * Fy (governed by minimum Sx: Sxt or Sxb)
  // For Class 4 sections: Slender, reduced effective section required
  const phi = 0.90;
  let MrxKnm: number;
  if (governingClass === 1 || governingClass === 2) {
    MrxKnm = phi * (Zx10e3 * 1e3) * Fy * 1e-6;
  } else if (governingClass === 3) {
    const minSx10e3 = Math.min(Sxt10e3, Sxb10e3);
    MrxKnm = phi * (minSx10e3 * 1e3) * Fy * 1e-6;
  } else {
    // Class 4 preview approximation based on Class 3 limit
    const minSx10e3 = Math.min(Sxt10e3, Sxb10e3);
    MrxKnm = phi * (minSx10e3 * 1e3) * Fy * 1e-6 * (stemClass3Limit / stemRatio);
  }

  const assumptions: readonly string[] = [
    "Homogeneous isotropic structural steel member with linear elastic and rigid-plastic material response.",
    "Section is composed of two flat rectangular plates (flange and stem) with sharp corners; fillet radii (r) omitted per baseline spreadsheet conventions.",
    "Major axis (x-x) passes through the centroid parallel to the flange plate; minor axis (y-y) lies on the stem centerline of symmetry.",
    "Plastic section modulus Zx evaluated across two equal-area zones assuming fully yielded stress distribution (tensile and compressive yield stress = Fy).",
    "Section classification evaluated per CAN/CSA S16:19 Table 2 and Clause 11 limits.",
  ];

  const limitations: readonly string[] = [
    "Calculations reflect cross-sectional geometric and local classification limits; member lateral-torsional buckling (LTB) and web local crippling must be evaluated separately.",
    "Development Preview; licensed Professional Engineer (P.Eng.) review and verification required prior to structural construction or steel fabrication.",
  ];

  return {
    designation,
    governingStandard: "CSA S16.1-94 / CAN/CSA S16:19",
    flangeWidthBMm: b,
    flangeThicknessTMm: t,
    totalDepthDMm: d,
    webThicknessWMm: w,
    yieldStrengthFyMpa: Fy,
    dMinusTMm: dMinusT,
    bMinusWMm: bMinusW,
    areaMm2: area,
    linearWeightKnM,
    linearWeightKgM,
    elasticNeutralAxisYMm: yCentroid,
    distanceYTopMm: yTop,
    momentOfInertiaIx10e6Mm4: Ix10e6,
    sectionModulusSxt10e3Mm3: Sxt10e3,
    sectionModulusSxb10e3Mm3: Sxb10e3,
    radiusOfGyrationRxMm: rx,
    plasticNeutralAxisXPrimeMm: xPrime,
    pnaLocation,
    plasticSectionModulusZx10e3Mm3: Zx10e3,
    momentOfInertiaIy10e6Mm4: Iy10e6,
    sectionModulusSy10e3Mm3: Sy10e3,
    radiusOfGyrationRyMm: ry,
    plasticSectionModulusZy10e3Mm3: Zy10e3,
    torsionalConstantJ10e3Mm4: J10e3,
    warpingConstantCw10e6Mm6: Cw10e6,
    flangeWidthToThicknessRatio: flangeRatio,
    flangeClass1Limit,
    flangeClass2Limit,
    flangeClass3Limit,
    flangeClass,
    stemDepthToThicknessRatio: stemRatio,
    stemClass1Limit,
    stemClass2Limit,
    stemClass3Limit,
    stemClass,
    governingClass,
    factoredFlexuralResistanceMrxKnm: MrxKnm,
    assumptions,
    limitations,
  };
}
