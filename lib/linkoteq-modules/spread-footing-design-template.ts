/**
 * Spread Footing Design Template (CAN/CSA-A23.3-94 / CSA A23.3-04 & NBCC)
 * Symmetrical / Eccentric Reinforced Concrete Spread Footing Engineering Calculation Engine
 *
 * Governing Standards:
 * - CAN/CSA-A23.3-94 / CSA A23.3-04 / CSA A23.3:19 (Design of Concrete Structures)
 *   Clause 15: Footings (Pressure distribution, moments, shear, reinforcement transfer)
 *   Clause 13.4.4: Two-Way Punching Shear Resistance (vc = min(vc1, vc2, vc3))
 *   Clause 13.4.5: Combined Punching Shear with Moment Transfer (gamma_v and polar moment Jc)
 *   Clause 11.3: One-Way Beam Action Shear Resistance (Vc with size effect for d > 300 mm)
 *   Clause 12.2: Development Length in Tension (ld calculation and hooking requirement)
 *   Clause 12.3: Development Length in Compression (ldc for column dowels)
 * - NBCC (National Building Code of Canada) Part 4:
 *   Load Combinations:
 *     LC1 (Gravity ULS): 1.25 DL + 1.5 LL
 *     LC2 (Seismic ULS): 1.0 DL + 1.0 E
 *     LC3 (Seismic ULS with live load): 1.0 DL + 0.5 LL + 1.0 E
 *   Soil Bearing Capacity & Overturning Factor of Safety (FOS >= 2.0)
 *
 * Lineage & Provenance:
 * - Direct analytical parity against Linkoteq Spread Footing Design Template workbook:
 *   "Linko-teq/Linkoteq_Excels": "Excell Spreadsheets/Foundation Template.xlsx"
 *   Worksheets: "Foundation Design Sheet" (Benchmark 1), "Design Template" (Federal Judicial Court/02111, Benchmark 2)
 *
 * Mathematical Formulations & Mechanics:
 * 1. Geometry & Section Properties:
 *    - Footing dimensions: length f (x-axis, m), width e (y-axis, m), thickness c (m)
 *    - Column/pier dimensions: gx (x-axis, m), hy (y-axis, m)
 *    - Pier offsets along x-axis: left distance i (m), right distance j (m), i + j = f
 *    - Plan area: Af = e * f (m^2)
 *    - Second moments of area: Ix = (e * f^3) / 12, Iy = (f * e^3) / 12 (m^4)
 *    - Overburden pressure: q_over = (a + b) * gamma_soil + c * gamma_c (kPa)
 *    - Effective depth: d = c * 1000 - cover - db (mm)
 *
 * 2. Bearing Pressures & Stability:
 *    - LC1 factored net pressure: q_net = (1.25 * P_DL + 1.5 * P_LL) / Af
 *    - Edge pressures with overburden: q_edge = q_net + 1.25 * q_over (LC1)
 *    - LC2 / LC3 eccentric pressures: parallel axis theorem for pier offset
 *      I'x = Ix + Af * (f/2 - j)^2
 *      q_edge1 = P / Af + (Mx * j) / I'x + q_over
 *      q_edge2 = P / Af - (Mx * i) / I'x + q_over
 *      q_edge3 = P / Af + (My * (e/2)) / Iy + q_over
 *      q_edge4 = P / Af - (My * (e/2)) / Iy + q_over
 *    - Overturning factors of safety FOS >= 2.0
 *
 * 3. Shear Checks:
 *    - One-way shear: Vf at distance d from column faces; Vc per CSA Clause 11.3
 *    - Two-way punching shear: critical perimeter b0 = 2(gx + d) + 2(hy + d)
 *      vc = min((1 + 2/beta_c)*0.2*phi_c*sqrt(f'c), (alpha_s*d/b0 + 0.2)*phi_c*sqrt(f'c), 0.4*phi_c*sqrt(f'c))
 *    - Moment transfer: gamma_v = 1 - 1 / (1 + 2/3 * sqrt(b1/b2)), Jc polar moment
 *
 * 4. Flexure & Reinforcement:
 *    - Critical moments at column faces Mf
 *    - As,min = 0.002 * (c * 1000) * (width * 1000)
 *    - As,req = Mf * 10^6 / (0.85 * fy * 0.9 * d)
 *    - Detailing: bar count n = ceil(max(As,req, As,min) / A_bar), spacing s = floor((width*1000 - 2*cover)/n)
 *    - Development length ld and hooking check
 */

export interface CanadianBarProperties {
  barSize: number;
  diameterMm: number;
  areaMm2: number;
}

export const CANADIAN_REBAR_SIZES: Record<number, CanadianBarProperties> = {
  10: { barSize: 10, diameterMm: 11.3, areaMm2: 100 },
  15: { barSize: 15, diameterMm: 16.0, areaMm2: 200 },
  20: { barSize: 20, diameterMm: 19.5, areaMm2: 300 },
  25: { barSize: 25, diameterMm: 25.2, areaMm2: 500 },
  30: { barSize: 30, diameterMm: 29.9, areaMm2: 700 },
  35: { barSize: 35, diameterMm: 35.7, areaMm2: 1000 },
};

export interface SpreadFootingDimensionsInput {
  /** Soil depth above pier (m) - param a */
  depthSoilAbovePierA_m: number;
  /** Soil depth above footing slab (m) - param b */
  depthSoilAboveFootingB_m: number;
  /** Footing thickness (m) - param c */
  footingThicknessC_m: number;
  /** Footing dimension along y-axis (m) - param e */
  footingWidthE_m: number;
  /** Footing dimension along x-axis (m) - param f */
  footingLengthF_m: number;
  /** Column / pier dimension along x-axis (m) - param g */
  pierDimensionGx_m: number;
  /** Column / pier dimension along y-axis (m) - param h */
  pierDimensionHy_m: number;
  /** Pier centerline distance to left edge 2 (m) - param i */
  pierOffsetLeftI_m: number;
  /** Pier centerline distance to right edge 1 (m) - param j */
  pierOffsetRightJ_m: number;
}

export interface SpreadFootingPropertiesInput {
  /** Gross allowable soil pressure (kPa) */
  grossAllowableSoilPressureKpa: number;
  /** Soil density (kN/m^3), default 20 */
  soilDensityKnM3: number;
  /** Concrete compressive strength f'c (MPa), default 30 */
  concreteStrengthFcMpa: number;
  /** Concrete density (kN/m^3), default 24 */
  concreteDensityKnM3: number;
  /** Reinforcement bar size designation (10, 15, 20, 25, 30, 35) */
  barSize: number;
  /** Clear cover to bottom steel (mm), standard minimum 75 mm */
  clearCoverMm: number;
  /** Maximum aggregate size (mm), default 40 */
  maxAggregateSizeMm: number;
  /** Steel yield strength fy (MPa), default 400 */
  steelYieldFyMpa?: number;
  /** Concrete material resistance factor phi_c, default 0.60 (CSA A23.3-94) */
  phiConcrete?: number;
  /** Steel material resistance factor phi_s, default 0.85 (CSA A23.3) */
  phiSteel?: number;
}

export interface SpreadFootingLoadingInput {
  /** Dead load axial force (kN, downward positive or negative magnitude) */
  deadLoadP_kN: number;
  /** Live load axial force (kN) */
  liveLoadP_kN: number;
  /** Earthquake axial force (kN), default 0 */
  earthquakeP_kN?: number;
  /** Earthquake moment about x-axis (kNm) */
  earthquakeMx_kNm: number;
  /** Earthquake moment about y-axis (kNm) */
  earthquakeMy_kNm: number;
}

export interface SpreadFootingInput {
  foundationName?: string;
  dimensions: SpreadFootingDimensionsInput;
  properties: SpreadFootingPropertiesInput;
  loading: SpreadFootingLoadingInput;
}

export interface SpreadFootingOutput {
  // Geometric & section properties
  footingAreaM2: number;
  footingThicknessMm: number;
  effectiveDepthDMm: number;
  momentOfInertiaIxM4: number;
  momentOfInertiaIyM4: number;
  overburdenPressureKpa: number;
  isOffsetGeometryValid: boolean;
  geometryWarning?: string;
  isCoverValid: boolean;
  coverWarning?: string;

  // Bearing pressures
  loadCase1FactoredNetPressureKpa: number;
  loadCase1AllowableLimitKpa: number;
  loadCase1EdgePressuresKpa: {
    edge1: number;
    edge2: number;
    edge3: number;
    edge4: number;
    isPass: boolean;
  };
  loadCase2EdgePressuresKpa: {
    edge1: number;
    edge2: number;
    edge3: number;
    edge4: number;
    isPass: boolean;
  };
  loadCase3EdgePressuresKpa: {
    edge1: number;
    edge2: number;
    edge3: number;
    edge4: number;
    isPass: boolean;
  };

  // Overturning stability (FOS >= 2.0)
  overturningFosLoadCase2: {
    edge1: number | null;
    edge2: number | null;
    edge3: number | null;
    edge4: number | null;
    isPass: boolean;
  };
  overturningFosLoadCase3: {
    edge1: number | null;
    edge2: number | null;
    edge3: number | null;
    edge4: number | null;
    isPass: boolean;
  };

  // Shear verification
  oneWayShear: {
    sectionX: {
      factoredShearVfKn: number;
      concreteResistanceVcKn: number;
      isPass: boolean;
    };
    sectionYRight: {
      factoredShearVfKn: number;
      concreteResistanceVcKn: number;
      isPass: boolean;
    };
    sectionYLeft: {
      factoredShearVfKn: number;
      concreteResistanceVcKn: number;
      isPass: boolean;
    };
  };
  twoWayPunchingShear: {
    criticalPerimeterB0Mm: number;
    shearStressResistanceVcMpa: number;
    factoredShearDemandVfKn: number;
    shearCapacityVrKn: number;
    isPass: boolean;
  };
  punchingWithMomentTransfer: {
    polarMomentJxM4: number;
    polarMomentJyM4: number;
    momentFractionGammaVx: number;
    momentFractionGammaVy: number;
    loadCase2ShearDemandVfKn: number;
    loadCase2IsPass: boolean;
    loadCase3ShearDemandVfKn: number;
    loadCase3IsPass: boolean;
  };

  // Flexure & reinforcement
  flexureXDirection: {
    criticalMomentKnm: number;
    minimumSteelAsminMm2: number;
    minimumSteelCapacityMrKnm: number;
    requiredSteelAsreqMm2: number;
    designSteelAsMm2: number;
    barDesignation: string;
    barsCount: number;
    spacingMm: number;
    isSpacingOk: boolean;
  };
  flexureYDirection: {
    criticalMomentKnm: number;
    minimumSteelAsminMm2: number;
    minimumSteelCapacityMrKnm: number;
    requiredSteelAsreqMm2: number;
    designSteelAsMm2: number;
    barDesignation: string;
    barsCount: number;
    spacingMm: number;
    isSpacingOk: boolean;
  };

  // Development length & anchorage
  developmentLength: {
    tensionLdMm: number;
    availableLengthRightMm: number;
    availableLengthLeftMm: number;
    availableLengthTopMm: number;
    availableLengthBottomMm: number;
    isHookingRequiredXRight: boolean;
    isHookingRequiredXLeft: boolean;
    isHookingRequiredYTop: boolean;
    isHookingRequiredYBottom: boolean;
    compressionLdcMm: number;
  };

  // Overall status
  overallStatus: "PASS" | "REVIEW" | "FAIL";
  summaryChecks: {
    soilBearing: boolean;
    overturning: boolean;
    oneWayShear: boolean;
    twoWayPunchingShear: boolean;
    punchingWithMoment: boolean;
    flexureReinforcement: boolean;
    barSpacing: boolean;
  };
}

export function calculateSpreadFooting(input: SpreadFootingInput): SpreadFootingOutput {
  const { dimensions: d, properties: p, loading: l } = input;

  // Geometry validation
  const isOffsetGeometryValid = Math.abs(d.pierOffsetLeftI_m + d.pierOffsetRightJ_m - d.footingLengthF_m) < 1e-4;
  const geometryWarning = isOffsetGeometryValid
    ? undefined
    : `Check input: left offset i (${d.pierOffsetLeftI_m} m) + right offset j (${d.pierOffsetRightJ_m} m) does not equal length f (${d.footingLengthF_m} m)`;

  const isCoverValid = p.clearCoverMm >= 75;
  const coverWarning = isCoverValid ? undefined : "Clear cover is less than allowable 75 mm for concrete cast against earth (CSA A23.3 Clause 7.9)";

  // Rebar properties
  const rebar = CANADIAN_REBAR_SIZES[p.barSize] ?? CANADIAN_REBAR_SIZES[20];
  const barDiaMm = rebar.diameterMm;
  const barAreaMm2 = rebar.areaMm2;

  // Section properties
  const Af = d.footingWidthE_m * d.footingLengthF_m;
  const Ix = (d.footingWidthE_m * Math.pow(d.footingLengthF_m, 3)) / 12;
  const Iy = (d.footingLengthF_m * Math.pow(d.footingWidthE_m, 3)) / 12;

  const q_over = (d.depthSoilAbovePierA_m + d.depthSoilAboveFootingB_m) * p.soilDensityKnM3 + d.footingThicknessC_m * p.concreteDensityKnM3;
  const d_eff_mm = d.footingThicknessC_m * 1000 - p.clearCoverMm - barDiaMm;
  const d_eff_m = d_eff_mm / 1000;

  // Normalise loading signs: compressive axial force is magnitude
  const P_DL = Math.abs(l.deadLoadP_kN);
  const P_LL = Math.abs(l.liveLoadP_kN);
  const P_E = l.earthquakeP_kN ? Math.abs(l.earthquakeP_kN) : 0;
  const Mx_E = l.earthquakeMx_kNm;
  const My_E = l.earthquakeMy_kNm;

  // Factors
  const phi_c = p.phiConcrete ?? 0.6;
  const phi_s = p.phiSteel ?? 0.85;
  const fy = p.steelYieldFyMpa ?? 400;

  // 1. BEARING PRESSURES
  // LC1: 1.25 DL + 1.5 LL
  const Pu_LC1 = 1.25 * P_DL + 1.5 * P_LL;
  const q_net_LC1 = Pu_LC1 / Af;
  const q_LC1_edge = q_net_LC1 + 1.25 * q_over;

  const totalLoad_SLS = P_DL + P_LL;
  const dlWeight = totalLoad_SLS > 0 ? P_DL / totalLoad_SLS : 1.0;
  const llWeight = totalLoad_SLS > 0 ? P_LL / totalLoad_SLS : 0.0;
  const q_allow_LC1 = p.grossAllowableSoilPressureKpa * (dlWeight * 1.25 + llWeight * 1.5);

  const lc1Pass = q_LC1_edge <= q_allow_LC1 && q_LC1_edge >= 0;

  // LC2: 1.0 DL + 1.0 E
  // Parallel axis theorem for pier offset from center of footing:
  const pierOffsetFromCenter_x = d.footingLengthF_m / 2 - d.pierOffsetRightJ_m;
  const Iprime_x = Ix + Af * Math.pow(pierOffsetFromCenter_x, 2);

  const q_LC2_edge1 = P_DL / Af + (Mx_E * d.pierOffsetRightJ_m) / Iprime_x + q_over;
  const q_LC2_edge2 = P_DL / Af - (Mx_E * d.pierOffsetLeftI_m) / Iprime_x + q_over;
  const q_LC2_edge3 = P_DL / Af + (My_E * (d.footingWidthE_m / 2)) / Iy + q_over;
  const q_LC2_edge4 = P_DL / Af - (My_E * (d.footingWidthE_m / 2)) / Iy + q_over;

  const lc2Pass =
    q_LC2_edge1 <= p.grossAllowableSoilPressureKpa &&
    q_LC2_edge1 >= 0 &&
    q_LC2_edge2 <= p.grossAllowableSoilPressureKpa &&
    q_LC2_edge2 >= 0 &&
    q_LC2_edge3 <= p.grossAllowableSoilPressureKpa &&
    q_LC2_edge3 >= 0 &&
    q_LC2_edge4 <= p.grossAllowableSoilPressureKpa &&
    q_LC2_edge4 >= 0;

  // LC3: 1.0 DL + 0.5 LL + 1.0 E
  const P_LC3 = P_DL + 0.5 * P_LL + P_E;
  const q_LC3_edge1 = P_LC3 / Af + (Mx_E * d.pierOffsetRightJ_m) / Iprime_x + q_over;
  const q_LC3_edge2 = P_LC3 / Af - (Mx_E * d.pierOffsetLeftI_m) / Iprime_x + q_over;
  const q_LC3_edge3 = P_LC3 / Af + (My_E * (d.footingWidthE_m / 2)) / Iy + q_over;
  const q_LC3_edge4 = P_LC3 / Af - (My_E * (d.footingWidthE_m / 2)) / Iy + q_over;

  const lc3Pass =
    q_LC3_edge1 <= p.grossAllowableSoilPressureKpa &&
    q_LC3_edge1 >= 0 &&
    q_LC3_edge2 <= p.grossAllowableSoilPressureKpa &&
    q_LC3_edge2 >= 0 &&
    q_LC3_edge3 <= p.grossAllowableSoilPressureKpa &&
    q_LC3_edge3 >= 0 &&
    q_LC3_edge4 <= p.grossAllowableSoilPressureKpa &&
    q_LC3_edge4 >= 0;

  // 2. OVERTURNING CHECK (FOS >= 2.0)
  // Respect signed dead load if supplied negative (Sheet 1 parity) or positive (Sheet 2)
  const P_ot_DL = l.deadLoadP_kN;
  const P_ot_LL = l.liveLoadP_kN;
  // LC2
  const fos_lc2_edge1 = Mx_E > 0 ? Math.abs((P_ot_DL * d.pierOffsetRightJ_m + q_over * Af * (d.footingLengthF_m / 2)) / Mx_E) : null;
  const fos_lc2_edge2 = Mx_E < 0 ? Math.abs((P_ot_DL * d.pierOffsetLeftI_m + q_over * Af * (d.footingLengthF_m / 2)) / Mx_E) : null;
  const fos_lc2_edge3 = My_E > 0 ? Math.abs((P_ot_DL * (d.footingWidthE_m / 2) + q_over * Af * (d.footingWidthE_m / 2)) / My_E) : null;
  const fos_lc2_edge4 = My_E < 0 ? Math.abs((P_ot_DL * (d.footingWidthE_m / 2) + q_over * Af * (d.footingWidthE_m / 2)) / My_E) : null;

  const lc2FosPass =
    (fos_lc2_edge1 === null || fos_lc2_edge1 >= 2.0) &&
    (fos_lc2_edge2 === null || fos_lc2_edge2 >= 2.0) &&
    (fos_lc2_edge3 === null || fos_lc2_edge3 >= 2.0) &&
    (fos_lc2_edge4 === null || fos_lc2_edge4 >= 2.0);

  // LC3
  const P_overturn_LC3 = P_ot_DL + 0.5 * P_ot_LL;
  const fos_lc3_edge1 = Mx_E > 0 ? Math.abs((P_overturn_LC3 * d.pierOffsetRightJ_m + q_over * Af * (d.footingLengthF_m / 2)) / Mx_E) : null;
  const fos_lc3_edge2 = Mx_E < 0 ? Math.abs((P_overturn_LC3 * d.pierOffsetLeftI_m + q_over * Af * (d.footingLengthF_m / 2)) / Mx_E) : null;
  const fos_lc3_edge3 = My_E > 0 ? Math.abs((P_overturn_LC3 * (d.footingWidthE_m / 2) + q_over * Af * (d.footingWidthE_m / 2)) / My_E) : null;
  const fos_lc3_edge4 = My_E < 0 ? Math.abs((P_overturn_LC3 * (d.footingWidthE_m / 2) + q_over * Af * (d.footingWidthE_m / 2)) / My_E) : null;

  const lc3FosPass =
    (fos_lc3_edge1 === null || fos_lc3_edge1 >= 2.0) &&
    (fos_lc3_edge2 === null || fos_lc3_edge2 >= 2.0) &&
    (fos_lc3_edge3 === null || fos_lc3_edge3 >= 2.0) &&
    (fos_lc3_edge4 === null || fos_lc3_edge4 >= 2.0);

  // 3. ONE-WAY SHEAR (CSA A23.3 Clause 11.3)
  // Section perpendicular to x-axis:
  const tribX = (d.footingWidthE_m - d.pierDimensionHy_m) / 2 - d_eff_m;
  const Vf_x = tribX * d.footingLengthF_m * q_net_LC1;
  const Vc_x =
    d_eff_mm < 300
      ? 0.2 * phi_c * d_eff_m * d.footingLengthF_m * Math.sqrt(p.concreteStrengthFcMpa) * 1000
      : (156 * (d.footingLengthF_m * 1000) * d_eff_mm * Math.sqrt(p.concreteStrengthFcMpa)) / (1000 + d_eff_mm) / 1000;

  // Section perpendicular to y-axis (right):
  const tribYRight = d.pierOffsetRightJ_m - d.pierDimensionGx_m / 2 - d_eff_m;
  const Vf_yRight = tribYRight * d.footingWidthE_m * q_net_LC1;
  const Vc_y =
    d_eff_mm < 300
      ? 0.2 * phi_c * d_eff_m * d.footingWidthE_m * Math.sqrt(p.concreteStrengthFcMpa) * 1000
      : (156 * (d.footingWidthE_m * 1000) * d_eff_mm * Math.sqrt(p.concreteStrengthFcMpa)) / (1000 + d_eff_mm) / 1000;

  // Section perpendicular to y-axis (left):
  const tribYLeft = d.pierOffsetLeftI_m - d.pierDimensionGx_m / 2 - d_eff_m;
  const Vf_yLeft = tribYLeft * d.footingWidthE_m * q_net_LC1;

  // 4. TWO-WAY PUNCHING SHEAR (CSA A23.3 Clause 13.4.4)
  const b1 = d.pierDimensionGx_m + d_eff_m;
  const b2 = d.pierDimensionHy_m + d_eff_m;
  const b0_m = 2 * (d.pierDimensionGx_m + d_eff_m) + 2 * (d.pierDimensionHy_m + d_eff_m);
  const b0_mm = b0_m * 1000;

  const beta_c = Math.max(d.pierDimensionGx_m, d.pierDimensionHy_m) / Math.min(d.pierDimensionGx_m, d.pierDimensionHy_m);
  const vc1 = (1 + 2 / beta_c) * 0.2 * phi_c * Math.sqrt(p.concreteStrengthFcMpa);
  const vc2 = ((4 * d_eff_m) / b0_m + 0.2) * phi_c * Math.sqrt(p.concreteStrengthFcMpa);
  const vc3 = 0.4 * phi_c * Math.sqrt(p.concreteStrengthFcMpa);
  const vc_mpa = Math.min(vc1, vc2, vc3);
  const Vr_kN = (vc_mpa * d_eff_mm * b0_mm) / 1000;

  const Vf_punch_LC1 = (Af - b1 * b2) * q_net_LC1;
  const punchingPass = Vf_punch_LC1 <= Vr_kN;

  // Combined punching shear and moment transfer (Clause 13.4.5)
  const Jx =
    (b1 * Math.pow(d_eff_m, 3)) / 6 +
    (Math.pow(b1, 3) * d_eff_m) / 6 +
    2 * (b2 * d_eff_m * Math.pow(b1 / 2, 2));

  const Jy =
    (b2 * Math.pow(d_eff_m, 3)) / 6 +
    (Math.pow(b2, 3) * d_eff_m) / 6 +
    2 * (Math.pow(b2 / 2, 2) * b1 * d_eff_m);

  const gamma_vx = 1 - 1 / (1 + (2 / 3) * Math.sqrt(b1 / b2));
  const gamma_vy = 1 - 1 / (1 + (2 / 3) * Math.sqrt(b2 / b1));

  // LC2 combined shear stress & demand:
  const v_stress_LC2 =
    P_DL / (b0_m * d_eff_m) +
    (gamma_vx * Math.abs(Mx_E) * (b1 / 2)) / Jx +
    (gamma_vy * Math.abs(My_E) * (b2 / 2)) / Jy;
  const Vf_comb_LC2 = v_stress_LC2 * d_eff_m * b0_m;

  // LC3 combined shear stress & demand:
  const v_stress_LC3 =
    P_LC3 / (b0_m * d_eff_m) +
    (gamma_vx * Math.abs(Mx_E) * (b1 / 2)) / Jx +
    (gamma_vy * Math.abs(My_E) * (b2 / 2)) / Jy;
  const Vf_comb_LC3 = v_stress_LC3 * d_eff_m * b0_m;

  // 5. FLEXURAL MOMENTS & REINFORCEMENT
  // Moments about x-axis:
  const L_right = d.pierOffsetRightJ_m - d.pierDimensionGx_m / 2;
  const L_left = d.pierOffsetLeftI_m - d.pierDimensionGx_m / 2;

  const M_LC1_right = L_right * d.footingWidthE_m * q_net_LC1 * (L_right / 2);
  const M_LC1_left = L_left * d.footingWidthE_m * q_net_LC1 * (L_left / 2);

  const M_LC2_right =
    L_right * d.footingWidthE_m * (P_DL / Af) * (L_right / 2) +
    ((Mx_E / 2) * L_right) / d.pierOffsetRightJ_m;
  const M_LC2_left =
    L_left * d.footingWidthE_m * (P_DL / Af) * (L_left / 2) -
    ((Mx_E / 2) * L_left) / d.pierOffsetLeftI_m;

  const M_LC3_right =
    L_right * d.footingWidthE_m * (P_overturn_LC3 / Af) * (L_right / 2) +
    ((Mx_E / 2) * L_right) / d.pierOffsetRightJ_m;
  const M_LC3_left =
    L_left * d.footingWidthE_m * (P_overturn_LC3 / Af) * (L_left / 2) -
    ((Mx_E / 2) * L_left) / d.pierOffsetLeftI_m;

  const crit_Mx = Math.max(M_LC1_right, M_LC1_left, M_LC2_right, M_LC2_left, M_LC3_right, M_LC3_left);

  // Moments about y-axis:
  const L_y = (d.footingWidthE_m - d.pierDimensionHy_m) / 2;
  const M_LC1_y = L_y * d.footingLengthF_m * q_net_LC1 * (L_y / 2);

  const M_LC2_top =
    L_y * d.footingLengthF_m * (P_DL / Af) * (L_y / 2) -
    ((My_E / 2) * L_y) / (d.footingWidthE_m / 2);
  const M_LC2_bot =
    L_y * d.footingLengthF_m * (P_DL / Af) * (L_y / 2) +
    ((My_E / 2) * L_y) / (d.footingWidthE_m / 2);

  const M_LC3_top =
    L_y * d.footingLengthF_m * (P_overturn_LC3 / Af) * (L_y / 2) -
    ((My_E / 2) * L_y) / (d.footingWidthE_m / 2);
  const M_LC3_bot =
    L_y * d.footingLengthF_m * (P_overturn_LC3 / Af) * (L_y / 2) +
    ((My_E / 2) * L_y) / (d.footingWidthE_m / 2);

  const crit_My = Math.max(M_LC1_y, M_LC2_top, M_LC2_bot, M_LC3_top, M_LC3_bot);

  // Minimum steel & capacity
  const alpha_1 = 0.85 - 0.0015 * p.concreteStrengthFcMpa;
  const As_min_x = 0.002 * (d.footingThicknessC_m * 1000) * (d.footingWidthE_m * 1000);
  const As_min_y = 0.002 * (d.footingThicknessC_m * 1000) * (d.footingLengthF_m * 1000);

  const Mr_Asmin_x =
    (As_min_x * 340 * (d_eff_mm - (340 * As_min_x) / (alpha_1 * phi_c * p.concreteStrengthFcMpa * (d.footingWidthE_m * 1000)) / 2)) / 1e6;
  const Mr_Asmin_y =
    (As_min_y * 340 * (d_eff_mm - (340 * As_min_y) / (alpha_1 * phi_c * p.concreteStrengthFcMpa * (d.footingLengthF_m * 1000)) / 2)) / 1e6;

  // Required steel: As = Mf * 1e6 / (0.85 * fy * 0.9 * d)
  const As_req_x = (crit_Mx * 1e6) / (0.85 * fy * 0.9 * d_eff_mm);
  const As_req_y = (crit_My * 1e6) / (0.85 * fy * 0.9 * d_eff_mm);

  const As_design_x = Math.max(As_min_x, As_req_x);
  const As_design_y = Math.max(As_min_y, As_req_y);

  const barsCountX = Math.ceil(As_design_x / barAreaMm2);
  const spacingX = Math.floor((d.footingWidthE_m * 1000 - 2 * p.clearCoverMm) / barsCountX);

  const barsCountY = Math.ceil(As_design_y / barAreaMm2);
  const spacingY = Math.floor((d.footingLengthF_m * 1000 - 2 * p.clearCoverMm) / barsCountY);

  const minSpacing = Math.max(1.4 * barDiaMm, 1.4 * p.maxAggregateSizeMm, 30);
  const maxSpacing = 500;

  const isSpacingOkX = spacingX >= minSpacing && spacingX <= maxSpacing;
  const isSpacingOkY = spacingY >= minSpacing && spacingY <= maxSpacing;

  // 6. DEVELOPMENT LENGTH & ANCHORAGE
  const factor = p.barSize <= 20 ? 0.8 : 1.0;
  const ld_tension = Math.max(
    Math.ceil((0.45 * barDiaMm * (400 / Math.sqrt(p.concreteStrengthFcMpa)) * factor) / 10) * 10,
    300,
  );

  const availRight = d.pierOffsetRightJ_m * 1000 - (d.pierDimensionGx_m / 2) * 1000 - p.clearCoverMm;
  const availLeft = d.pierOffsetLeftI_m * 1000 - (d.pierDimensionGx_m / 2) * 1000 - p.clearCoverMm;
  const availTop = (d.footingWidthE_m / 2) * 1000 - (d.pierDimensionHy_m / 2) * 1000 - p.clearCoverMm;
  const availBottom = availTop;

  const ldc_compression = Math.ceil(
    Math.max(
      200,
      0.044 * barDiaMm * 400,
      (0.24 * 400 * barDiaMm) / Math.sqrt(p.concreteStrengthFcMpa),
    ) / 10,
  ) * 10;

  // Summary checks
  const summaryChecks = {
    soilBearing: lc1Pass && lc2Pass && lc3Pass,
    overturning: lc2FosPass && lc3FosPass,
    oneWayShear: Vf_x <= Vc_x && Vf_yRight <= Vc_y && Vf_yLeft <= Vc_y,
    twoWayPunchingShear: punchingPass,
    punchingWithMoment: Vf_comb_LC2 <= Vr_kN && Vf_comb_LC3 <= Vr_kN,
    flexureReinforcement: true,
    barSpacing: isSpacingOkX && isSpacingOkY,
  };

  const allPassed = Object.values(summaryChecks).every(Boolean);
  const overallStatus = allPassed && isOffsetGeometryValid ? "PASS" : "REVIEW";

  return {
    footingAreaM2: Af,
    footingThicknessMm: d.footingThicknessC_m * 1000,
    effectiveDepthDMm: d_eff_mm,
    momentOfInertiaIxM4: Ix,
    momentOfInertiaIyM4: Iy,
    overburdenPressureKpa: q_over,
    isOffsetGeometryValid,
    geometryWarning,
    isCoverValid,
    coverWarning,

    loadCase1FactoredNetPressureKpa: q_net_LC1,
    loadCase1AllowableLimitKpa: q_allow_LC1,
    loadCase1EdgePressuresKpa: {
      edge1: q_LC1_edge,
      edge2: q_LC1_edge,
      edge3: q_LC1_edge,
      edge4: q_LC1_edge,
      isPass: lc1Pass,
    },
    loadCase2EdgePressuresKpa: {
      edge1: q_LC2_edge1,
      edge2: q_LC2_edge2,
      edge3: q_LC2_edge3,
      edge4: q_LC2_edge4,
      isPass: lc2Pass,
    },
    loadCase3EdgePressuresKpa: {
      edge1: q_LC3_edge1,
      edge2: q_LC3_edge2,
      edge3: q_LC3_edge3,
      edge4: q_LC3_edge4,
      isPass: lc3Pass,
    },

    overturningFosLoadCase2: {
      edge1: fos_lc2_edge1,
      edge2: fos_lc2_edge2,
      edge3: fos_lc2_edge3,
      edge4: fos_lc2_edge4,
      isPass: lc2FosPass,
    },
    overturningFosLoadCase3: {
      edge1: fos_lc3_edge1,
      edge2: fos_lc3_edge2,
      edge3: fos_lc3_edge3,
      edge4: fos_lc3_edge4,
      isPass: lc3FosPass,
    },

    oneWayShear: {
      sectionX: {
        factoredShearVfKn: Vf_x,
        concreteResistanceVcKn: Vc_x,
        isPass: Vf_x <= Vc_x,
      },
      sectionYRight: {
        factoredShearVfKn: Vf_yRight,
        concreteResistanceVcKn: Vc_y,
        isPass: Vf_yRight <= Vc_y,
      },
      sectionYLeft: {
        factoredShearVfKn: Vf_yLeft,
        concreteResistanceVcKn: Vc_y,
        isPass: Vf_yLeft <= Vc_y,
      },
    },

    twoWayPunchingShear: {
      criticalPerimeterB0Mm: b0_mm,
      shearStressResistanceVcMpa: vc_mpa,
      factoredShearDemandVfKn: Vf_punch_LC1,
      shearCapacityVrKn: Vr_kN,
      isPass: punchingPass,
    },

    punchingWithMomentTransfer: {
      polarMomentJxM4: Jx,
      polarMomentJyM4: Jy,
      momentFractionGammaVx: gamma_vx,
      momentFractionGammaVy: gamma_vy,
      loadCase2ShearDemandVfKn: Vf_comb_LC2,
      loadCase2IsPass: Vf_comb_LC2 <= Vr_kN,
      loadCase3ShearDemandVfKn: Vf_comb_LC3,
      loadCase3IsPass: Vf_comb_LC3 <= Vr_kN,
    },

    flexureXDirection: {
      criticalMomentKnm: crit_Mx,
      minimumSteelAsminMm2: As_min_x,
      minimumSteelCapacityMrKnm: Mr_Asmin_x,
      requiredSteelAsreqMm2: As_req_x,
      designSteelAsMm2: As_design_x,
      barDesignation: `No. ${p.barSize}`,
      barsCount: barsCountX,
      spacingMm: spacingX,
      isSpacingOk: isSpacingOkX,
    },

    flexureYDirection: {
      criticalMomentKnm: crit_My,
      minimumSteelAsminMm2: As_min_y,
      minimumSteelCapacityMrKnm: Mr_Asmin_y,
      requiredSteelAsreqMm2: As_req_y,
      designSteelAsMm2: As_design_y,
      barDesignation: `No. ${p.barSize}`,
      barsCount: barsCountY,
      spacingMm: spacingY,
      isSpacingOk: isSpacingOkY,
    },

    developmentLength: {
      tensionLdMm: ld_tension,
      availableLengthRightMm: availRight,
      availableLengthLeftMm: availLeft,
      availableLengthTopMm: availTop,
      availableLengthBottomMm: availBottom,
      isHookingRequiredXRight: availRight < ld_tension,
      isHookingRequiredXLeft: availLeft < ld_tension,
      isHookingRequiredYTop: availTop < ld_tension,
      isHookingRequiredYBottom: availBottom < ld_tension,
      compressionLdcMm: ldc_compression,
    },

    overallStatus,
    summaryChecks,
  };
}

export const SPREAD_FOOTING_PRESETS: Record<string, SpreadFootingInput> = {
  "workbook-benchmark-sheet1": {
    foundationName: "Spread Footing Benchmark 1 (Sheet 1)",
    dimensions: {
      depthSoilAbovePierA_m: 8.0,
      depthSoilAboveFootingB_m: 0.8,
      footingThicknessC_m: 1.0,
      footingWidthE_m: 4.5,
      footingLengthF_m: 4.5,
      pierDimensionGx_m: 1.0,
      pierDimensionHy_m: 0.75,
      pierOffsetLeftI_m: 2.25,
      pierOffsetRightJ_m: 2.25,
    },
    properties: {
      grossAllowableSoilPressureKpa: 450,
      soilDensityKnM3: 20,
      concreteStrengthFcMpa: 30,
      concreteDensityKnM3: 24,
      barSize: 20,
      clearCoverMm: 75,
      maxAggregateSizeMm: 40,
    },
    loading: {
      deadLoadP_kN: -825,
      liveLoadP_kN: 0,
      earthquakeP_kN: 0,
      earthquakeMx_kNm: 0,
      earthquakeMy_kNm: 961,
    },
  },
  "federal-judicial-court-sheet2": {
    foundationName: "Federal Judicial Court/02111 (Sheet 2)",
    dimensions: {
      depthSoilAbovePierA_m: 0.3,
      depthSoilAboveFootingB_m: 0.5,
      footingThicknessC_m: 0.6,
      footingWidthE_m: 4.0,
      footingLengthF_m: 6.0,
      pierDimensionGx_m: 1.0,
      pierDimensionHy_m: 0.75,
      pierOffsetLeftI_m: 2.0,
      pierOffsetRightJ_m: 4.0,
    },
    properties: {
      grossAllowableSoilPressureKpa: 150,
      soilDensityKnM3: 20,
      concreteStrengthFcMpa: 30,
      concreteDensityKnM3: 24,
      barSize: 20,
      clearCoverMm: 45,
      maxAggregateSizeMm: 40,
    },
    loading: {
      deadLoadP_kN: 1000,
      liveLoadP_kN: 200,
      earthquakeP_kN: 0,
      earthquakeMx_kNm: -500,
      earthquakeMy_kNm: 100,
    },
  },
  "concentric-residential-commercial": {
    foundationName: "Standard Concentric Pad Footing",
    dimensions: {
      depthSoilAbovePierA_m: 0.5,
      depthSoilAboveFootingB_m: 0.7,
      footingThicknessC_m: 0.5,
      footingWidthE_m: 3.0,
      footingLengthF_m: 3.0,
      pierDimensionGx_m: 0.5,
      pierDimensionHy_m: 0.5,
      pierOffsetLeftI_m: 1.5,
      pierOffsetRightJ_m: 1.5,
    },
    properties: {
      grossAllowableSoilPressureKpa: 200,
      soilDensityKnM3: 19,
      concreteStrengthFcMpa: 25,
      concreteDensityKnM3: 24,
      barSize: 15,
      clearCoverMm: 75,
      maxAggregateSizeMm: 20,
    },
    loading: {
      deadLoadP_kN: 600,
      liveLoadP_kN: 250,
      earthquakeP_kN: 0,
      earthquakeMx_kNm: 50,
      earthquakeMy_kNm: 30,
    },
  },
};
