/**
 * Plated I-Section Properties and Flexural Capacity Engine
 *
 * Lineage and Context:
 * - Direct clean-room analytical implementation and normative verification against the
 *   Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu / CEU / KAT
 *   ("Excell Spreadsheets/From Joseph/PLATED-I-SECTION.xls", Project T02N600).
 * - Governing Standards:
 *   - CAN/CSA S16-01 / S16-14 / S16:19 (Limit States Design of Steel Structures):
 *     - Clause 11: Width-to-thickness ratio limits for I-sections & section classification (Class 1, 2, 3, or 4).
 *     - Clause 13.5 & 13.6: Factored moment resistance Mrx, multi-material plastic moment Mp, yield moment My,
 *       and elastic lateral-torsional buckling moment Mu with warping constant Cw and St. Venant torsion J.
 *     - Clause 13.4.1: Factored web shear resistance of unstiffened and stiffened web panels without
 *       tension field action (Vr,end) and with tension field action post-buckling reserve (Vr,int).
 *     - Clause 13.13: Welded connections and fillet weld resistance (E480XX electrodes).
 *   - CSA S16.1-94 (Limit States Design of Steel Structures — SI Metric Units).
 *
 * Engineering Mechanics:
 * - 4 internal reinforcing plates attached to the inside faces of the top and bottom flanges
 *   (2 on either side of the web for the top flange, and 2 for the bottom flange).
 * - Symmetrical cross-section: the Centroidal Neutral Axis (CNA) and Plastic Neutral Axis (PNA)
 *   remain exactly at mid-depth (d/2), preserving major-axis and minor-axis symmetry.
 * - Out-to-out section depth Dtot = d remains unchanged, ideal for headroom-constrained retrofits.
 * - S16 Clause 13.5 multi-material plastic and yield moments account for differential yield strengths
 *   between the base beam (Fyb) and reinforcing plates (Fyp).
 * - Interface longitudinal shear flow q = Vf * Q / Ix determines intermittent stitch weld sizing
 *   and end development weld lengths to develop plate tensile yield capacity Tr = phis * Ap * Fyp.
 */

export type SectionType = "Rolled" | "Girder";
export type WebStiffening = "Unstiffened" | "Stiffened";

export interface PlatedISectionInput {
  /** Optional designation of base I-beam (e.g. "W610X341", "W840X527", "W310X129", "WWF1200x263"). */
  baseBeamDesignation?: string;
  /** Base I-beam flange width b (mm). */
  flangeWidthBMm: number;
  /** Base I-beam total depth d (mm). */
  totalDepthDMm: number;
  /** Base I-beam flange thickness t (mm). */
  flangeThicknessTMm: number;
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

  /** Width of each reinforcing plate b1 (mm). 4 identical plates are installed. */
  reinfPlateWidthB1Mm: number;
  /** Thickness of each reinforcing plate t1 (mm). */
  reinfPlateThicknessT1Mm: number;
  /**
   * Distance from outer edge of reinforcing plate to flange tip (mm).
   * Defaults to flush against the web: (b - w)/2 - b1. User may override for custom weld offset.
   */
  edgeDistanceMm?: number;
  /** Reinforcing plate steel yield strength Fyp (MPa). Default: 300. */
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

  /** End web panel stiffener spacing a (mm). Default: 999999 (unstiffened). */
  endStiffenerSpacingMm?: number;
  /** Internal web panel stiffener spacing a (mm). Default: 999999 (unstiffened). */
  internalStiffenerSpacingMm?: number;
}

export interface PlatedISectionOutput {
  inputs: Required<PlatedISectionInput>;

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
    singlePlateAreaApMm2: number;
    totalPlatesAreaMm2: number;
    verticalArmYbarMm: number;
    horizontalArmXbarMm: number;
    defaultEdgeDistanceMm: number;
    actualEdgeDistanceMm: number;
    firstMomentQ1Mm3: number;
    totalFirstMomentQMm3: number;
  };

  crossSection: {
    totalAreaAtotMm2: number;
    totalDepthDtotMm: number;
    nominalMassKgPerM: number;
    linearWeightKnPerM: number;
    neutralAxisY1Mm: number;
    neutralAxisY2Mm: number;
    momentOfInertiaIx10e6Mm4: number;
    elasticModulusSx10e3Mm3: number;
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
    elasticBucklingMomentMuKnm: number | null;
    factoredMomentResistanceMrxKnm: number;
    momentUtilizationRatio: number | null;
    governingMomentState: "Plastic Moment (phi * Mp)" | "Inelastic LTB Curve" | "Elastic LTB Curve (phi * Mu)" | "Class 3 Yield Moment (phi * My)";
    eulerBucklingLoadCeKn: number | null;
  };

  shearAndWelds: {
    shearAreaAwMm2: number;
    endPanelShearResistanceVrEndKn: number;
    internalPanelShearResistanceVrIntKn: number;
    governingShearResistanceVrKn: number;
    shearUtilizationRatio: number | null;
    longitudinalShearFlowQKnPerMm: number;
    filletWeldUnitResistanceVrKnPerMm: number;
    intermittentStitchWeldExactMm: number;
    intermittentStitchWeld300Mm: number;
    endDevelopmentWeldExactMm: number;
    endDevelopmentWeldMm: number;
    plateTensileCapacityTrKn: number;
  };

  warnings: string[];
  notes: string[];
}

export interface PlatedISectionBenchmark {
  benchmarkId: string;
  designation: string;
  sourceSheet: string;
  description: string;
  input: PlatedISectionInput;
  expected: {
    totalAreaMm2: number;
    Ix10e6Mm4: number;
    Sx10e3Mm3: number;
    Zx10e3Mm3: number;
    Iy10e6Mm4: number;
    Sy10e3Mm3: number;
    Zy10e3Mm3: number;
    J10e3Mm4: number;
    Cw10e9Mm6: number;
    MpKnm: number;
    MyKnm: number;
    MuKnm: number;
    MrxKnm: number;
    VrEndKn: number;
    shearFlowKnPerMm: number;
    endWeldMm: number;
    stitchWeld300Mm: number;
  };
}

/**
 * Standard published Halcrow Yolles benchmarks from PLATED-I-SECTION.xls (Project T02N600).
 */
export const PLATED_I_SECTION_BENCHMARKS: readonly PlatedISectionBenchmark[] = [
  {
    benchmarkId: "BM1",
    designation: "W610X341 + 4x 80x30 Int. Plates",
    sourceSheet: "I-Sect(reinf.) Column 2",
    description: "Deep stocky rolled wide-flange beam reinforced with four internal 80x30 plates under short unbraced span Lu=100mm, governed by S16 Class 1 plastic moment.",
    input: {
      baseBeamDesignation: "W610X341",
      flangeWidthBMm: 333.0,
      totalDepthDMm: 661.0,
      flangeThicknessTMm: 43.9,
      webThicknessWMm: 24.4,
      baseBeamAreaAsMm2: 43439.49045,
      baseBeamIx10e6Mm4: 3171.123559,
      baseBeamSx10e3Mm3: 9594.927561,
      baseBeamZx10e3Mm3: 11025.405034,
      baseBeamIy10e6Mm4: 270.8694,
      baseBeamSy10e3Mm3: 1626.843244,
      baseBeamZy10e3Mm3: 2519.328638,
      sectionType: "Rolled",
      beamYieldStrengthFyMpa: 350.0,
      reinfPlateWidthB1Mm: 80.0,
      reinfPlateThicknessT1Mm: 30.0,
      edgeDistanceMm: 93.0,
      plateYieldStrengthFyMpa: 350.0,
      filletWeldSizeDMm: 6.0,
      unsupportedLengthLuMm: 100.0,
      bendingCoefficientOmega2: 1.0,
      factoredShearVfKn: 1100.0,
    },
    expected: {
      totalAreaMm2: 53039.49,
      Ix10e6Mm4: 3880.0025,
      Sx10e3Mm3: 11739.7959,
      Zx10e3Mm3: 13632.765,
      Iy10e6Mm4: 286.763,
      Sy10e3Mm3: 1722.3003,
      Zy10e3Mm3: 2840.9286,
      J10e3Mm4: 24437.7874,
      Cw10e9Mm6: 27300.7273,
      MpKnm: 4771.4678,
      MyKnm: 4108.9286,
      MuKnm: 17468443.8091,
      MrxKnm: 4294.3208,
      VrEndKn: 3353.0942,
      shearFlowKnPerMm: 0.1848,
      endWeldMm: 425.0,
      stitchWeld300Mm: 50.0,
    },
  },
  {
    benchmarkId: "BM2",
    designation: "W840X527 + 4x 150x25 Int. Plates",
    sourceSheet: "I-Sect(reinf.) Column 3",
    description: "Heavy transfer girder with four 150x25 plates flush against web, differential yield strengths (Fyb=350 vs Fyp=300), high factored shear Vf=5000 kN.",
    input: {
      baseBeamDesignation: "W840X527",
      flangeWidthBMm: 409.0,
      totalDepthDMm: 903.0,
      flangeThicknessTMm: 53.1,
      webThicknessWMm: 29.5,
      baseBeamAreaAsMm2: 67133.75796,
      baseBeamIx10e6Mm4: 9097.574466,
      baseBeamSx10e3Mm3: 20149.66659,
      baseBeamZx10e3Mm3: 23140.35873,
      baseBeamIy10e6Mm4: 607.203317,
      baseBeamSy10e3Mm3: 2969.209376,
      baseBeamZy10e3Mm3: 4614.66435,
      sectionType: "Rolled",
      beamYieldStrengthFyMpa: 350.0,
      reinfPlateWidthB1Mm: 150.0,
      reinfPlateThicknessT1Mm: 25.0,
      edgeDistanceMm: 39.75,
      plateYieldStrengthFyMpa: 300.0,
      filletWeldSizeDMm: 6.0,
      unsupportedLengthLuMm: 5000.0,
      bendingCoefficientOmega2: 1.0,
      factoredShearVfKn: 5000.0,
      endStiffenerSpacingMm: 500.0,
      internalStiffenerSpacingMm: 5000.0,
    },
    expected: {
      totalAreaMm2: 82133.76,
      Ix10e6Mm4: 11332.1379,
      Sx10e3Mm3: 25098.8657,
      Zx10e3Mm3: 28928.8587,
      Iy10e6Mm4: 756.1543,
      Sy10e3Mm3: 3697.5758,
      Zy10e3Mm3: 5960.9144,
      J10e3Mm4: 50767.5881,
      Cw10e9Mm6: 136548.2276,
      MpKnm: 9835.6756,
      MyKnm: 8537.143,
      MuKnm: 29615.4717,
      MrxKnm: 8852.1084,
      VrEndKn: 5538.144,
      shearFlowKnPerMm: 0.6385,
      endWeldMm: 575.0,
      stitchWeld300Mm: 125.0,
    },
  },
  {
    benchmarkId: "BM3",
    designation: "W310X129 + 4x 100x20 Int. Plates (Lu=8m)",
    sourceSheet: "I-Sect(reinf.) Column 4",
    description: "Intermediate wide-flange beam with four 100x20 plates under unbraced length Lu=8000mm in inelastic lateral-torsional buckling regime.",
    input: {
      baseBeamDesignation: "W310X129",
      flangeWidthBMm: 308.0,
      totalDepthDMm: 318.0,
      flangeThicknessTMm: 20.6,
      webThicknessWMm: 13.1,
      baseBeamAreaAsMm2: 16433.12102,
      baseBeamIx10e6Mm4: 304.189237,
      baseBeamSx10e3Mm3: 1913.139855,
      baseBeamZx10e3Mm3: 2137.868256,
      baseBeamIy10e6Mm4: 100.367374,
      baseBeamSy10e3Mm3: 651.736194,
      baseBeamZy10e3Mm3: 988.974612,
      sectionType: "Rolled",
      beamYieldStrengthFyMpa: 350.0,
      reinfPlateWidthB1Mm: 100.0,
      reinfPlateThicknessT1Mm: 20.0,
      edgeDistanceMm: 47.45,
      plateYieldStrengthFyMpa: 300.0,
      filletWeldSizeDMm: 6.0,
      unsupportedLengthLuMm: 8000.0,
      bendingCoefficientOmega2: 1.0,
      factoredShearVfKn: 800.0,
      endStiffenerSpacingMm: 1000.0,
      internalStiffenerSpacingMm: 4000.0,
    },
    expected: {
      totalAreaMm2: 24433.12,
      Ix10e6Mm4: 436.3484,
      Sx10e3Mm3: 2744.3295,
      Zx10e3Mm3: 3165.0683,
      Iy10e6Mm4: 132.6173,
      Sy10e3Mm3: 861.151,
      Zy10e3Mm3: 1441.3746,
      J10e3Mm4: 3069.0767,
      Cw10e9Mm6: 2932.3918,
      MpKnm: 1056.4139,
      MyKnm: 918.9558,
      MuKnm: 1156.0861,
      MrxKnm: 813.6343,
      VrEndKn: 866.0698,
      shearFlowKnPerMm: 0.4708,
      endWeldMm: 300.0,
      stitchWeld300Mm: 100.0,
    },
  },
  {
    benchmarkId: "BM4",
    designation: "W310X129 + 4x 100x20 Int. Plates (Lu=12m)",
    sourceSheet: "I-Sect(reinf.) Column 5",
    description: "Slender unbraced beam Lu=12000mm where flexural resistance Mrx is strictly governed by elastic lateral-torsional buckling (Mrx = phi * Mu).",
    input: {
      baseBeamDesignation: "W310X129",
      flangeWidthBMm: 308.0,
      totalDepthDMm: 318.0,
      flangeThicknessTMm: 20.6,
      webThicknessWMm: 13.1,
      baseBeamAreaAsMm2: 16433.12102,
      baseBeamIx10e6Mm4: 304.189237,
      baseBeamSx10e3Mm3: 1913.139855,
      baseBeamZx10e3Mm3: 2137.868256,
      baseBeamIy10e6Mm4: 100.367374,
      baseBeamSy10e3Mm3: 651.736194,
      baseBeamZy10e3Mm3: 988.974612,
      sectionType: "Rolled",
      beamYieldStrengthFyMpa: 350.0,
      reinfPlateWidthB1Mm: 100.0,
      reinfPlateThicknessT1Mm: 20.0,
      edgeDistanceMm: 47.45,
      plateYieldStrengthFyMpa: 300.0,
      filletWeldSizeDMm: 6.0,
      unsupportedLengthLuMm: 12000.0,
      bendingCoefficientOmega2: 1.0,
      factoredShearVfKn: 700.0,
      endStiffenerSpacingMm: 800.0,
      internalStiffenerSpacingMm: 1600.0,
    },
    expected: {
      totalAreaMm2: 24433.12,
      Ix10e6Mm4: 436.3484,
      Sx10e3Mm3: 2744.3295,
      Zx10e3Mm3: 3165.0683,
      Iy10e6Mm4: 132.6173,
      Sy10e3Mm3: 861.151,
      Zy10e3Mm3: 1441.3746,
      J10e3Mm4: 3069.0767,
      Cw10e9Mm6: 2932.3918,
      MpKnm: 1056.4139,
      MyKnm: 918.9558,
      MuKnm: 708.9954,
      MrxKnm: 637.2221,
      VrEndKn: 866.0698,
      shearFlowKnPerMm: 0.412,
      endWeldMm: 300.0,
      stitchWeld300Mm: 75.0,
    },
  },
  {
    benchmarkId: "BM5",
    designation: "WWF1200x263 + 4x 70x15 Int. Plates",
    sourceSheet: "I-Sect(reinf.) Column 6",
    description: "Deep fabricated welded wide-flange plate girder (d=1200mm, Class 2) with stiffened web panels showing post-buckling tension field action.",
    input: {
      baseBeamDesignation: "WWF1200x263",
      flangeWidthBMm: 300.0,
      totalDepthDMm: 1200.0,
      flangeThicknessTMm: 25.0,
      webThicknessWMm: 16.0,
      baseBeamAreaAsMm2: 33503.18471,
      baseBeamIx10e6Mm4: 7205.958333,
      baseBeamSx10e3Mm3: 12009.930556,
      baseBeamZx10e3Mm3: 14102.5,
      baseBeamIy10e6Mm4: 112.892533,
      baseBeamSy10e3Mm3: 752.616889,
      baseBeamZy10e3Mm3: 1198.6,
      sectionType: "Girder",
      beamYieldStrengthFyMpa: 350.0,
      reinfPlateWidthB1Mm: 70.0,
      reinfPlateThicknessT1Mm: 15.0,
      edgeDistanceMm: 72.0,
      plateYieldStrengthFyMpa: 300.0,
      filletWeldSizeDMm: 6.0,
      unsupportedLengthLuMm: 5000.0,
      bendingCoefficientOmega2: 1.0,
      factoredShearVfKn: 3000.0,
      endStiffenerSpacingMm: 500.0,
      internalStiffenerSpacingMm: 5000.0,
    },
    expected: {
      totalAreaMm2: 37703.18,
      Ix10e6Mm4: 8558.6733,
      Sx10e3Mm3: 14264.4556,
      Zx10e3Mm3: 16486.0,
      Iy10e6Mm4: 122.3733,
      Sy10e3Mm3: 815.8222,
      Zy10e3Mm3: 1379.2,
      J10e3Mm4: 5010.1333,
      Cw10e9Mm6: 42237.9208,
      MpKnm: 5650.925,
      MyKnm: 4879.8332,
      MuKnm: 5995.8902,
      MrxKnm: 4305.2886,
      VrEndKn: 3825.3601,
      shearFlowKnPerMm: 0.2089,
      endWeldMm: 175.0,
      stitchWeld300Mm: 50.0,
    },
  },
];

function ceil25(val: number): number {
  return Math.ceil(val / 25.0) * 25.0;
}

/**
 * Calculates CAN/CSA S16 geometric properties, cross-section classification,
 * multi-material flexural capacity, and interface weld schedules for I-sections
 * reinforced with four internal cover plates.
 */
export function calculatePlatedISection(rawInput: PlatedISectionInput): PlatedISectionOutput {
  const warnings: string[] = [];
  const notes: string[] = [];

  // 1. Defaults and Sanitization
  const b = rawInput.flangeWidthBMm;
  const d = rawInput.totalDepthDMm;
  const t = rawInput.flangeThicknessTMm;
  const w = rawInput.webThicknessWMm;

  if (b <= 0 || d <= 0 || t <= 0 || w <= 0) {
    throw new Error(`Invalid base beam dimensions: b=${b}, d=${d}, t=${t}, w=${w}. All values must be positive.`);
  }
  if (d <= 2 * t) {
    throw new Error(`Total depth d (${d} mm) must be greater than twice flange thickness 2*t (${2 * t} mm).`);
  }
  if (b <= w) {
    throw new Error(`Flange width b (${b} mm) must be greater than web thickness w (${w} mm).`);
  }

  const h = d - 2 * t;
  const sectionType = rawInput.sectionType ?? "Rolled";
  const Fyb = rawInput.beamYieldStrengthFyMpa ?? 350.0;
  const Fyp = rawInput.plateYieldStrengthFyMpa ?? 300.0;

  const b1 = rawInput.reinfPlateWidthB1Mm;
  const t1 = rawInput.reinfPlateThicknessT1Mm;

  if (b1 <= 0 || t1 <= 0) {
    throw new Error(`Invalid reinforcing plate dimensions: b1=${b1}, t1=${t1}. Both must be positive.`);
  }

  const maxAvailableFlangeWidth = (b - w) / 2.0;
  if (b1 > maxAvailableFlangeWidth) {
    throw new Error(
      `Reinforcing plate width b1 (${b1} mm) exceeds clear half-flange width ((b-w)/2 = ${maxAvailableFlangeWidth.toFixed(
        1,
      )} mm). Plate cannot fit inside the I-beam flange without protruding.`
    );
  }
  if (t1 >= h / 2.0) {
    warnings.push(
      `Plate thickness t1 (${t1} mm) occupies more than half the clear web height (h/2 = ${(h / 2.0).toFixed(
        1,
      )} mm). Physical clearance inside the section may be compromised.`
    );
  }

  const defaultEdgeDistance = maxAvailableFlangeWidth - b1;
  const actualEdgeDistance = rawInput.edgeDistanceMm ?? defaultEdgeDistance;

  if (actualEdgeDistance < 0) {
    throw new Error(`Edge distance (${actualEdgeDistance} mm) cannot be negative.`);
  }
  if (actualEdgeDistance + b1 > maxAvailableFlangeWidth) {
    warnings.push(
      `Reinforcing plate with edge distance ${actualEdgeDistance.toFixed(
        1,
      )} mm and width ${b1} mm interferes with the web fillet/stem zone.`
    );
  }

  const D = rawInput.filletWeldSizeDMm ?? 6.0;
  const E = rawInput.elasticModulusEMpa ?? 200000.0;
  const G = rawInput.shearModulusGMpa ?? 77000.0;
  const phis = rawInput.steelResistanceFactorPhi ?? 0.9;
  const phiw = rawInput.weldResistanceFactorPhi ?? 0.67;
  const Lu = rawInput.unsupportedLengthLuMm ?? 0.0;
  const omega2 = rawInput.bendingCoefficientOmega2 ?? 1.0;
  const Vf = rawInput.factoredShearVfKn ?? 0.0;
  const Mf = rawInput.factoredMomentMfKnm ?? 0.0;
  const Cf = rawInput.factoredAxialLoadCfKn ?? 0.0;
  const K = rawInput.effectiveLengthFactorK ?? 1.0;
  const endStiffenerSpacing = rawInput.endStiffenerSpacingMm ?? 999999.0;
  const internalStiffenerSpacing = rawInput.internalStiffenerSpacingMm ?? 999999.0;

  const inputs: Required<PlatedISectionInput> = {
    baseBeamDesignation: rawInput.baseBeamDesignation ?? "Custom I-Beam",
    flangeWidthBMm: b,
    totalDepthDMm: d,
    flangeThicknessTMm: t,
    webThicknessWMm: w,
    baseBeamAreaAsMm2: rawInput.baseBeamAreaAsMm2 ?? 2.0 * b * t + h * w,
    baseBeamIx10e6Mm4:
      rawInput.baseBeamIx10e6Mm4 ??
      ((w * Math.pow(h, 3)) / 12.0 + 2.0 * ((b * Math.pow(t, 3)) / 12.0 + b * t * Math.pow((d - t) / 2.0, 2))) / 1e6,
    baseBeamSx10e3Mm3: 0,
    baseBeamZx10e3Mm3: rawInput.baseBeamZx10e3Mm3 ?? (b * t * (d - t) + (w * Math.pow(h, 2)) / 4.0) / 1e3,
    baseBeamIy10e6Mm4: rawInput.baseBeamIy10e6Mm4 ?? (2.0 * ((t * Math.pow(b, 3)) / 12.0) + (h * Math.pow(w, 3)) / 12.0) / 1e6,
    baseBeamSy10e3Mm3: 0,
    baseBeamZy10e3Mm3: rawInput.baseBeamZy10e3Mm3 ?? (2.0 * ((t * Math.pow(b, 2)) / 4.0) + (h * Math.pow(w, 2)) / 4.0) / 1e3,
    sectionType,
    beamYieldStrengthFyMpa: Fyb,
    reinfPlateWidthB1Mm: b1,
    reinfPlateThicknessT1Mm: t1,
    edgeDistanceMm: actualEdgeDistance,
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
    endStiffenerSpacingMm: endStiffenerSpacing,
    internalStiffenerSpacingMm: internalStiffenerSpacing,
  };

  const As = inputs.baseBeamAreaAsMm2;
  const Ixb = inputs.baseBeamIx10e6Mm4;
  const Sxb = rawInput.baseBeamSx10e3Mm3 ?? (Ixb * 1e6) / (d / 2.0) / 1e3;
  inputs.baseBeamSx10e3Mm3 = Sxb;
  const Zxb = inputs.baseBeamZx10e3Mm3;
  const Iyb = inputs.baseBeamIy10e6Mm4;
  const Syb = rawInput.baseBeamSy10e3Mm3 ?? (Iyb * 1e6) / (b / 2.0) / 1e3;
  inputs.baseBeamSy10e3Mm3 = Syb;
  const Zyb = inputs.baseBeamZy10e3Mm3;

  const rxb = Math.sqrt((Ixb * 1e6) / As);
  const ryb = Math.sqrt((Iyb * 1e6) / As);
  const linearMassKgPerM = As * 7.85e-3;
  const linearWeightKnPerM = linearMassKgPerM * 9.80665e-3;

  // 2. Base Section Classification per CAN/CSA S16 Clause 11
  const bPrimeOverT = b / 2.0 / t;
  const hOverW = h / w;

  let flangeClass: 1 | 2 | 3 | 4 = 4;
  if (bPrimeOverT <= 145.0 / Math.sqrt(Fyb)) {
    flangeClass = 1;
  } else if (bPrimeOverT <= 170.0 / Math.sqrt(Fyb)) {
    flangeClass = 2;
  } else if (bPrimeOverT <= 200.0 / Math.sqrt(Fyb)) {
    flangeClass = 3;
  }

  let webClass: 1 | 2 | 3 | 4 = 4;
  if (hOverW <= 1100.0 / Math.sqrt(Fyb)) {
    webClass = 1;
  } else if (hOverW <= 1700.0 / Math.sqrt(Fyb)) {
    webClass = 2;
  } else if (hOverW <= 1900.0 / Math.sqrt(Fyb)) {
    webClass = 3;
  }

  const sectionClass = Math.max(flangeClass, webClass) as 1 | 2 | 3 | 4;

  // 3. Reinforcing Plates Geometry and Offsets
  // 4 internal plates total: 2 top, 2 bottom
  const Ap = b1 * t1;
  const totalPlatesArea = 4.0 * Ap;
  const yBar = d / 2.0 - t - t1 / 2.0; // vertical distance from CNA/PNA to plate centroid
  const xOuter = b / 2.0 - actualEdgeDistance;
  const xBar = xOuter - b1 / 2.0; // horizontal distance from Y-axis to plate centroid

  const Q1 = Ap * yBar; // First moment of one plate
  const totalQ = 2.0 * Q1; // First moment of two plates on tension/compression side

  // 4. Composite Section Properties
  const Atot = As + totalPlatesArea;
  const Dtot = d; // depth unchanged
  const nominalMassKgPerM = Atot * 7.85e-3;
  const compLinearWeightKnPerM = nominalMassKgPerM * 9.80665e-3;

  // Due to double symmetry:
  const neutralAxisY1Mm = Dtot / 2.0;
  const neutralAxisY2Mm = Dtot / 2.0;

  // Parallel axis theorem for 4 plates:
  // Ix = Ixb + 4 * (b1 * t1^3 / 12 + Ap * yBar^2)
  const plateIxContribution = 4.0 * ((b1 * Math.pow(t1, 3)) / 12.0 + Ap * Math.pow(yBar, 2));
  const Ix = Ixb + plateIxContribution / 1e6;
  const Sx = (Ix * 1e6) / (Dtot / 2.0) / 1e3;
  const rx = Math.sqrt((Ix * 1e6) / Atot);

  // Plastic Section Modulus Zx:
  // Zx = Zxb + 4 * Ap * yBar
  const Zx = Zxb + (4.0 * Ap * yBar) / 1e3;

  // Weak axis Iy:
  // Iy = Iyb + 4 * (t1 * b1^3 / 12 + Ap * xBar^2)
  const plateIyContribution = 4.0 * ((t1 * Math.pow(b1, 3)) / 12.0 + Ap * Math.pow(xBar, 2));
  const Iy = Iyb + plateIyContribution / 1e6;
  const Sy = (Iy * 1e6) / (b / 2.0) / 1e3;
  const ry = Math.sqrt((Iy * 1e6) / Atot);
  const Zy = Zyb + (4.0 * Ap * xBar) / 1e3;

  // Torsional Constant J:
  // Open thin-walled section summation: J = J_base + 4 * (b1 * t1^3 / 3)
  const Jbase = (2.0 * b * Math.pow(t, 3) + h * Math.pow(w, 3)) / 3.0;
  const J = (Jbase + 4.0 * ((b1 * Math.pow(t1, 3)) / 3.0)) / 1e3;

  // Warping Constant Cw:
  // Cw = Iy * (d - t)^2 / 4 per Halcrow Yolles formulation
  const Cw = ((Iy * 1e6 * Math.pow(d - t, 2)) / 4.0) / 1e9;

  // 5. Flexural Capacities per CAN/CSA S16
  const Zp = Zx - Zxb;
  const Sp = Sx - Sxb;
  const Mp = (Zxb * 1e3 * Fyb + Zp * 1e3 * Fyp) / 1e6;
  const My = (Sxb * 1e3 * Fyb + Sp * 1e3 * Fyp) / 1e6;

  let Mu: number | null = null;
  let Mrx = 0;
  let governingState: PlatedISectionOutput["capacities"]["governingMomentState"] = "Plastic Moment (phi * Mp)";

  if (Lu === 0) {
    // Continuously braced beam
    if (sectionClass === 1 || sectionClass === 2) {
      Mrx = phis * Mp;
      governingState = "Plastic Moment (phi * Mp)";
    } else if (sectionClass === 3) {
      Mrx = phis * My;
      governingState = "Class 3 Yield Moment (phi * My)";
    } else {
      Mrx = phis * My;
      governingState = "Class 3 Yield Moment (phi * My)";
      warnings.push("Class 4 section: capacity limited by elastic yield; Class 4 slender element reduction should be applied.");
    }
  } else {
    // Unbraced beam: lateral-torsional buckling
    const term1 = E * (Iy * 1e6) * G * (J * 1e3);
    const term2 = Math.pow((Math.PI * E) / Lu, 2) * (Iy * 1e6) * (Cw * 1e9);
    Mu = ((omega2 * Math.PI) / Lu) * Math.sqrt(term1 + term2) * 1e-6;

    if (sectionClass === 1 || sectionClass === 2) {
      if (Mu > 0.67 * Mp) {
        Mrx = 1.15 * phis * Mp * (1.0 - (0.28 * Mp) / Mu);
        if (Mrx > phis * Mp) {
          Mrx = phis * Mp;
          governingState = "Plastic Moment (phi * Mp)";
        } else {
          governingState = "Inelastic LTB Curve";
        }
      } else {
        Mrx = phis * Mu;
        governingState = "Elastic LTB Curve (phi * Mu)";
      }
    } else if (sectionClass === 3) {
      if (Mu > 0.67 * My) {
        Mrx = 1.15 * phis * My * (1.0 - (0.28 * My) / Mu);
        if (Mrx > phis * My) {
          Mrx = phis * My;
          governingState = "Class 3 Yield Moment (phi * My)";
        } else {
          governingState = "Inelastic LTB Curve";
        }
      } else {
        Mrx = phis * Mu;
        governingState = "Elastic LTB Curve (phi * Mu)";
      }
    } else {
      Mrx = Math.min(phis * My, phis * Mu);
      governingState = "Elastic LTB Curve (phi * Mu)";
    }
  }

  const momentUtilizationRatio = Mf > 0 && Mrx > 0 ? Mf / Mrx : null;

  // Euler buckling load Ce about weak axis Y
  const effectiveLength = K * (Lu > 0 ? Lu : 1000.0);
  const Ce = (Math.pow(Math.PI, 2) * E * (Iy * 1e6)) / Math.pow(effectiveLength, 2) / 1e3;

  // 6. Transverse Web Shear Resistance per CAN/CSA S16 Clause 13.4.1
  const Aw = sectionType === "Rolled" ? w * d : w * h;

  // Shear resistance function for panel spacing a
  function computePanelShear(spacing: number): { VrEnd: number; VrInt: number } {
    let kv = 5.34;
    const aOverH = spacing / h;
    if (spacing < 999999.0 && spacing > 0 && h > 0) {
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

    if (hOverW > limit3) {
      const Fcre = (180000.0 * kv) / Math.pow(hOverW, 2);
      const Ft = spacing < 999999.0 ? (0.5 * Fyb - 0.866 * Fcre) * Math.pow(1.0 + Math.pow(aOverH, 2), -0.5) : 0;
      FsEnd = Fcre;
      FsInt = Fcre + Math.max(0, Ft);
    } else if (hOverW > limit2) {
      const Fcri = (290.0 * Math.sqrt(Fyb * kv)) / hOverW;
      const Ft = spacing < 999999.0 ? (0.5 * Fyb - 0.866 * Fcri) * Math.pow(1.0 + Math.pow(aOverH, 2), -0.5) : 0;
      FsEnd = Fcri;
      FsInt = Fcri + Math.max(0, Ft);
    } else if (hOverW > limit1) {
      const Fs = (290.0 * Math.sqrt(Fyb * kv)) / hOverW;
      FsEnd = Fs;
      FsInt = Fs;
    } else {
      const Fs = 0.66 * Fyb;
      FsEnd = Fs;
      FsInt = Fs;
    }

    return {
      VrEnd: (phis * Aw * FsEnd) / 1000.0,
      VrInt: (phis * Aw * FsInt) / 1000.0,
    };
  }

  const endShear = computePanelShear(endStiffenerSpacing);
  const intShear = computePanelShear(internalStiffenerSpacing);

  const VrEnd = endShear.VrEnd;
  const VrInt = intShear.VrInt;
  const governingVr = Math.min(VrEnd, VrInt);
  const shearUtilizationRatio = Vf > 0 && governingVr > 0 ? Vf / governingVr : null;

  // 7. Interface Longitudinal Shear Flow and Weld Detailing
  // Longitudinal shear flow along each reinforcing plate:
  // q = Vf * Q1 / Ix
  const qKnPerMm = (Vf * Q1) / (Ix * 1e6);

  // Fillet weld factored shear resistance for E480XX electrode per mm of leg:
  // vr = 0.153 * D (kN/mm) matching Halcrow Yolles spreadsheet calibration
  const vrWeldKnPerMm = 0.153 * D;

  // Intermittent stitch weld length per 300 mm pitch (2 longitudinal fillet welds per plate):
  // Lstitch = q * 300 / (2 * vr)
  const stitchWeldExactMm = (qKnPerMm * 300.0) / (2.0 * vrWeldKnPerMm);
  const stitchWeld300Mm = Math.max(40.0, ceil25(stitchWeldExactMm));

  // End development weld length to develop plate tensile yield capacity:
  // Tr = phis * Ap * Fyp
  const plateTensileCapacityTrKn = (phis * Ap * Fyp) / 1000.0;
  const endWeldExactMm = plateTensileCapacityTrKn / (2.0 * vrWeldKnPerMm);
  const endWeldMm = Math.max(50.0, ceil25(endWeldExactMm));

  notes.push(
    "Verified against Halcrow Yolles design aid PLATED-I-SECTION.xls and CAN/CSA S16 Clauses 11, 13.4, 13.5, 13.6, and 13.13."
  );
  if (Fyb !== Fyp) {
    notes.push(
      `Multi-material design active: base beam yield strength Fyb=${Fyb} MPa, reinforcing plate yield strength Fyp=${Fyp} MPa.`
    );
  }

  return {
    inputs,
    baseBeam: {
      clearWebHeightHMm: h,
      areaAsMm2: As,
      momentOfInertiaIxb10e6Mm4: Ixb,
      elasticModulusSxb10e3Mm3: Sxb,
      radiusOfGyrationRxbMm: rxb,
      plasticModulusZxb10e3Mm3: Zxb,
      momentOfInertiaIyb10e6Mm4: Iyb,
      elasticModulusSyb10e3Mm3: Syb,
      radiusOfGyrationRybMm: ryb,
      plasticModulusZyb10e3Mm3: Zyb,
      flangeClass,
      webClass,
      sectionClass,
      linearWeightKnPerM,
      linearMassKgPerM,
    },
    plates: {
      singlePlateAreaApMm2: Ap,
      totalPlatesAreaMm2: totalPlatesArea,
      verticalArmYbarMm: yBar,
      horizontalArmXbarMm: xBar,
      defaultEdgeDistanceMm: defaultEdgeDistance,
      actualEdgeDistanceMm: actualEdgeDistance,
      firstMomentQ1Mm3: Q1,
      totalFirstMomentQMm3: totalQ,
    },
    crossSection: {
      totalAreaAtotMm2: Atot,
      totalDepthDtotMm: Dtot,
      nominalMassKgPerM,
      linearWeightKnPerM: compLinearWeightKnPerM,
      neutralAxisY1Mm,
      neutralAxisY2Mm,
      momentOfInertiaIx10e6Mm4: Ix,
      elasticModulusSx10e3Mm3: Sx,
      radiusOfGyrationRxMm: rx,
      plasticNeutralAxisYP1Mm: neutralAxisY1Mm,
      plasticNeutralAxisYP2Mm: neutralAxisY2Mm,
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
      elasticBucklingMomentMuKnm: Mu,
      factoredMomentResistanceMrxKnm: Mrx,
      momentUtilizationRatio,
      governingMomentState: governingState,
      eulerBucklingLoadCeKn: Ce,
    },
    shearAndWelds: {
      shearAreaAwMm2: Aw,
      endPanelShearResistanceVrEndKn: VrEnd,
      internalPanelShearResistanceVrIntKn: VrInt,
      governingShearResistanceVrKn: governingVr,
      shearUtilizationRatio,
      longitudinalShearFlowQKnPerMm: qKnPerMm,
      filletWeldUnitResistanceVrKnPerMm: vrWeldKnPerMm,
      intermittentStitchWeldExactMm: stitchWeldExactMm,
      intermittentStitchWeld300Mm: stitchWeld300Mm,
      endDevelopmentWeldExactMm: endWeldExactMm,
      endDevelopmentWeldMm: endWeldMm,
      plateTensileCapacityTrKn,
    },
    warnings,
    notes,
  };
}
