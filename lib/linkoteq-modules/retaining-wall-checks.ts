/**
 * Retaining Wall Stability Checks — Canadian Geotechnical Limit States & Classical Mechanics
 * Pure TypeScript calculation engine (SI units: mm, m, kN, kN·m, kPa, MPa, mm²/m).
 *
 * Scope:
 * - Cantilever and gravity reinforced concrete retaining walls supporting earth backfill and uniform surcharge.
 * - Active earth pressure using Rankine formulation with horizontal or sloping backfill.
 * - Vertical stabilizing load accounting for concrete stem, footing base, heel soil block, toe soil cover, and surcharge.
 * - Factor of safety against overturning about the toe (FS_ot) and sliding along the base (FS_sl).
 * - Resultant location, eccentricity from footing centerline, middle-third kern check, and tension detachment / uplift.
 * - Serviceability Limit State (SLS) and Ultimate Limit State (ULS) gross soil bearing pressure checks against allowable/factored capacities.
 * - Critical stem base flexure and one-way concrete shear verification per CSA A23.3:19 §10 and §11.
 * - Standard Canadian metric reinforcement bars (10M through 35M).
 *
 * References:
 * - Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/Retaining Wall Stability Checks"
 * - Canadian Foundation Engineering Manual (CFEM) Limit States Design
 * - National Building Code of Canada 2020 (NBCC Part 4 Structural Design)
 * - CSA A23.3:19 Design of Concrete Structures
 */

export type CanadianBarSize = "10M" | "15M" | "20M" | "25M" | "30M" | "35M";

export const CANADIAN_BAR_AREAS: Record<CanadianBarSize, number> = {
  "10M": 100,
  "15M": 200,
  "20M": 300,
  "25M": 500,
  "30M": 700,
  "35M": 1000,
};

export const CANADIAN_BAR_DIAMETERS: Record<CanadianBarSize, number> = {
  "10M": 11.3,
  "15M": 16.0,
  "20M": 19.5,
  "25M": 25.2,
  "30M": 30.0,
  "35M": 35.8,
};

export type RetainingWallInput = {
  /** Wall stem height above top of footing, H_stem (mm). */
  H_stem: number;
  /** Stem thickness at top, t_top (mm). */
  t_top: number;
  /** Stem thickness at base, t_base (mm). Must be >= t_top. */
  t_base: number;
  /** Total footing base width, B (mm). */
  B: number;
  /** Footing toe projection from front face of stem, B_toe (mm). */
  B_toe: number;
  /** Footing slab thickness, t_footing (mm). */
  t_footing: number;
  /** Soil cover depth over the toe, h_toe_soil (mm). */
  h_toe_soil: number;

  /** Unit weight of retained backfill soil, gammaSoil (kN/m³). Default 19 kN/m³. */
  gammaSoil: number;
  /** Unit weight of reinforced concrete, gammaConcrete (kN/m³). Default 24 kN/m³. */
  gammaConcrete: number;
  /** Backfill soil internal friction angle, phiSoil (degrees). */
  phiSoil: number;
  /** Foundation soil-base friction angle, phiBase (degrees). */
  phiBase: number;
  /** Base soil cohesion / adhesion, cohesionBase (kPa). Default 0 kPa. */
  cohesionBase: number;
  /** Slope angle of backfill surface with horizontal, betaBackfill (degrees). Default 0°. */
  betaBackfill: number;

  /** Uniform ground surcharge pressure on backfill, q_surcharge (kPa). */
  q_surcharge: number;
  /** Additional vertical superstructure line load at top of stem, P_vertical (kN/m). */
  P_vertical: number;
  /** Additional horizontal lateral load at top of stem, P_horizontal (kN/m). */
  P_horizontal: number;

  /** Allowable soil bearing capacity at SLS, qa (kPa). */
  qa: number;
  /** Factored geotechnical bearing resistance at ULS, qrf (kPa). */
  qrf: number;
  /** Minimum required Factor of Safety against overturning. Default 1.5. */
  minFS_OT?: number;
  /** Minimum required Factor of Safety against sliding. Default 1.5. */
  minFS_SL?: number;
  /** Whether to credit passive earth pressure resistance in front of toe. Default false. */
  includePassive?: boolean;

  /** Concrete compressive strength for stem, fc (MPa). */
  fc: number;
  /** Reinforcement yield strength, fy (MPa). Default 400 MPa. */
  fy: number;
  /** Clear concrete cover to stem vertical tension reinforcement, clearCoverStem (mm). Default 50 mm. */
  clearCoverStem: number;
  /** Bar size for stem vertical flexural reinforcement. */
  barSizeStem: CanadianBarSize;
  /** Center-to-center spacing of stem vertical bars, barSpacingStem (mm). */
  barSpacingStem: number;
  /** Factored load multiplier for ULS stem flexure and shear. Default 1.5 per NBCC earth pressure factor. */
  loadFactorULS?: number;
};

export type RetainingWallCheckRow = {
  id: string;
  label: string;
  clause: string;
  demand: number;
  capacity: number;
  unit: string;
  ratio: number;
  satisfied: boolean;
  note: string;
};

export type RetainingWallResult = {
  /** Active earth pressure coefficient Ka. */
  Ka: number;
  /** Passive earth pressure coefficient Kp. */
  Kp: number;
  /** Base friction coefficient mu = tan(phiBase). */
  mu: number;
  /** Heel projection length: B_heel = B - B_toe - t_base (mm). */
  B_heel: number;
  /** Total wall height from bottom of footing to top of stem: H_total = H_stem + t_footing (mm). */
  H_total: number;

  /** Total vertical stabilizing weight N (kN/m). */
  N: number;
  /** Resisting moment about the toe Mr (kN·m/m). */
  Mr: number;
  /** Overturning moment about the toe Mo (kN·m/m). */
  Mo: number;
  /** Factor of safety against overturning: FS_OT = Mr / Mo. */
  FS_OT: number;
  /** Overturning utilization ratio = minFS_OT / FS_OT. */
  overturningRatio: number;

  /** Total horizontal driving thrust Fh_total (kN/m). */
  Fh_total: number;
  /** Total sliding resistance along base R_sliding (kN/m). */
  R_sliding: number;
  /** Factor of safety against sliding: FS_SL = R_sliding / Fh_total. */
  FS_SL: number;
  /** Sliding utilization ratio = minFS_SL / FS_SL. */
  slidingRatio: number;

  /** Distance from toe to vertical resultant resultant location x_res (m). */
  x_res: number;
  /** Resultant eccentricity from footing centerline: e = B/2 - x_res (m). Positive toward toe. */
  eccentricity: number;
  /** Middle-third kern limit: B / 6 (m). */
  kernLimit: number;
  /** Whether resultant lies inside the middle-third kern (|e| <= B/6). */
  insideKern: boolean;
  /** Whether tension detachment / uplift occurs on the heel (|e| > B/6). */
  upliftOccurs: boolean;
  /** Effective bearing contact width (m). */
  effectiveContact: number;
  /** Ratio of effective bearing contact to total footing base width. */
  contactRatio: number;

  /** Toe bearing pressure at SLS (kPa). */
  q_toe_SLS: number;
  /** Heel bearing pressure at SLS (kPa). */
  q_heel_SLS: number;
  /** Peak SLS soil bearing utilization ratio against allowable bearing qa. */
  bearingRatio_SLS: number;

  /** Factored ULS toe bearing pressure (kPa). */
  q_toe_ULS: number;
  /** Factored ULS soil bearing utilization ratio against factored capacity qrf. */
  bearingRatio_ULS: number;

  /** Factored stem base bending moment Mf_stem (kN·m/m). */
  Mf_stem: number;
  /** Factored stem base moment resistance Mr_stem per CSA A23.3:19 §10 (kN·m/m). */
  Mr_stem: number;
  /** Stem flexural utilization ratio = Mf_stem / Mr_stem. */
  flexureRatio_stem: number;

  /** Required minimum flexural reinforcement area per CSA A23.3 §10.5.1 (mm²/m). */
  As_min_stem: number;
  /** Provided vertical reinforcement area in stem (mm²/m). */
  As_prov_stem: number;
  /** Minimum steel ratio = As_min_stem / As_prov_stem. */
  minSteelRatio_stem: number;

  /** Factored stem base shear Vf_stem (kN/m). */
  Vf_stem: number;
  /** Factored stem base concrete shear resistance Vc_stem per CSA A23.3:19 §11.3.4 (kN/m). */
  Vc_stem: number;
  /** Stem one-way shear utilization ratio = Vf_stem / Vc_stem. */
  shearRatio_stem: number;

  /** Comprehensive individual engineering check rows. */
  checks: readonly RetainingWallCheckRow[];
  /** Whether all geotechnical stability, bearing, and structural checks are satisfied. */
  overallSatisfied: boolean;
};

/**
 * Standard worked preset 1: Standard Cantilever Wall 3.5 m (Level backfill, q = 10 kPa, B = 2.4 m).
 */
export const RETAINING_WALL_PRESET_STANDARD: RetainingWallInput = {
  H_stem: 3500,
  t_top: 300,
  t_base: 400,
  B: 2600,
  B_toe: 650,
  t_footing: 400,
  h_toe_soil: 300,

  gammaSoil: 19.0,
  gammaConcrete: 24.0,
  phiSoil: 32.0,
  phiBase: 28.0,
  cohesionBase: 0,
  betaBackfill: 0,

  q_surcharge: 10.0,
  P_vertical: 0,
  P_horizontal: 0,

  qa: 200.0,
  qrf: 350.0,
  minFS_OT: 1.5,
  minFS_SL: 1.5,
  includePassive: false,

  fc: 30.0,
  fy: 400.0,
  clearCoverStem: 50,
  barSizeStem: "20M",
  barSpacingStem: 200,
  loadFactorULS: 1.5,
};

/**
 * Worked preset 2: Sloped Backfill Wall 4.0 m (beta = 12°, phi = 34°, B = 2.8 m).
 */
export const RETAINING_WALL_PRESET_SLOPED: RetainingWallInput = {
  H_stem: 4000,
  t_top: 300,
  t_base: 450,
  B: 2800,
  B_toe: 700,
  t_footing: 450,
  h_toe_soil: 350,

  gammaSoil: 19.5,
  gammaConcrete: 24.0,
  phiSoil: 34.0,
  phiBase: 30.0,
  cohesionBase: 0,
  betaBackfill: 12.0,

  q_surcharge: 5.0,
  P_vertical: 0,
  P_horizontal: 0,

  qa: 220.0,
  qrf: 330.0,
  minFS_OT: 1.5,
  minFS_SL: 1.5,
  includePassive: false,

  fc: 30.0,
  fy: 400.0,
  clearCoverStem: 50,
  barSizeStem: "25M",
  barSpacingStem: 200,
  loadFactorULS: 1.5,
};

/**
 * Worked preset 3: High Commercial Surcharge Wall 3.0 m (q = 20 kPa, B = 2.2 m).
 */
export const RETAINING_WALL_PRESET_HIGH_SURCHARGE: RetainingWallInput = {
  H_stem: 3000,
  t_top: 250,
  t_base: 350,
  B: 2200,
  B_toe: 550,
  t_footing: 350,
  h_toe_soil: 250,

  gammaSoil: 18.5,
  gammaConcrete: 24.0,
  phiSoil: 30.0,
  phiBase: 26.0,
  cohesionBase: 0,
  betaBackfill: 0,

  q_surcharge: 20.0,
  P_vertical: 0,
  P_horizontal: 0,

  qa: 180.0,
  qrf: 270.0,
  minFS_OT: 1.5,
  minFS_SL: 1.5,
  includePassive: false,

  fc: 25.0,
  fy: 400.0,
  clearCoverStem: 50,
  barSizeStem: "20M",
  barSpacingStem: 175,
  loadFactorULS: 1.5,
};

/**
 * Pure calculation engine for Retaining Wall Stability & Geotechnical Checks.
 */
export function calculateRetainingWall(input: RetainingWallInput): RetainingWallResult {
  const {
    H_stem,
    t_top,
    t_base,
    B,
    B_toe,
    t_footing,
    h_toe_soil,
    gammaSoil,
    gammaConcrete,
    phiSoil,
    phiBase,
    cohesionBase,
    betaBackfill,
    q_surcharge,
    P_vertical,
    P_horizontal,
    qa,
    qrf,
    minFS_OT = 1.5,
    minFS_SL = 1.5,
    includePassive = false,
    fc,
    fy,
    clearCoverStem,
    barSizeStem,
    barSpacingStem,
    loadFactorULS = 1.5,
  } = input;

  // 1. Strict Input Validation
  const numericValues = [
    H_stem,
    t_top,
    t_base,
    B,
    B_toe,
    t_footing,
    h_toe_soil,
    gammaSoil,
    gammaConcrete,
    phiSoil,
    phiBase,
    cohesionBase,
    betaBackfill,
    q_surcharge,
    P_vertical,
    P_horizontal,
    qa,
    qrf,
    minFS_OT,
    minFS_SL,
    fc,
    fy,
    clearCoverStem,
    barSpacingStem,
    loadFactorULS,
  ];

  if (!numericValues.every((v) => typeof v === "number" && Number.isFinite(v))) {
    throw new Error("Invalid input: all parameters must be finite numeric values.");
  }

  if (H_stem <= 0 || t_top <= 0 || t_base <= 0 || B <= 0 || t_footing <= 0) {
    throw new Error("Invalid geometry: wall stem, thickness, base, and footing must be strictly positive.");
  }

  if (t_base < t_top) {
    throw new Error("Invalid stem geometry: stem base thickness (t_base) must be greater than or equal to top thickness (t_top).");
  }

  if (B_toe < 0) {
    throw new Error("Invalid toe dimension: toe projection (B_toe) cannot be negative.");
  }

  const B_heel = B - B_toe - t_base;
  if (B_heel <= 0) {
    throw new Error(`Invalid footing layout: heel projection (B_heel = ${B_heel} mm) must be positive.`);
  }

  if (gammaSoil <= 0 || gammaConcrete <= 0) {
    throw new Error("Invalid material densities: unit weights must be strictly positive.");
  }

  if (phiSoil <= 0 || phiSoil >= 60) {
    throw new Error("Invalid soil friction angle: phiSoil must be between 0° and 60°.");
  }

  if (phiBase < 0 || phiBase >= 60) {
    throw new Error("Invalid base friction angle: phiBase must be between 0° and 60°.");
  }

  if (betaBackfill < 0 || betaBackfill >= phiSoil) {
    throw new Error("Invalid backfill slope: betaBackfill must be non-negative and less than soil friction angle phiSoil.");
  }

  if (q_surcharge < 0 || P_vertical < 0 || P_horizontal < 0) {
    throw new Error("Invalid load inputs: surcharge and superstructure loads must be non-negative.");
  }

  if (qa <= 0 || qrf <= 0) {
    throw new Error("Invalid geotechnical capacities: allowable and factored bearing pressures must be strictly positive.");
  }

  if (minFS_OT <= 0 || minFS_SL <= 0) {
    throw new Error("Invalid safety factor thresholds: minFS_OT and minFS_SL must be strictly positive.");
  }

  if (fc <= 0 || fy <= 0 || barSpacingStem <= 0) {
    throw new Error("Invalid concrete reinforcement parameters: fc, fy, and bar spacing must be strictly positive.");
  }

  if (!CANADIAN_BAR_AREAS[barSizeStem]) {
    throw new Error(`Invalid Canadian bar size: ${barSizeStem}. Must be 10M, 15M, 20M, 25M, 30M, or 35M.`);
  }

  // 2. Earth Pressure Coefficients
  const phiRad = (phiSoil * Math.PI) / 180;
  const betaRad = (betaBackfill * Math.PI) / 180;
  const phiBaseRad = (phiBase * Math.PI) / 180;

  let Ka: number;
  if (betaBackfill === 0) {
    Ka = Math.tan(Math.PI / 4 - phiRad / 2) ** 2;
  } else {
    const cosB = Math.cos(betaRad);
    const cosP = Math.cos(phiRad);
    const radTerm = Math.sqrt(Math.max(0, cosB ** 2 - cosP ** 2));
    Ka = cosB * ((cosB - radTerm) / (cosB + radTerm));
  }

  const Kp = Math.tan(Math.PI / 4 + phiRad / 2) ** 2;
  const mu = Math.tan(phiBaseRad);

  // 3. Geometry in meters
  const H_total = H_stem + t_footing;
  const H_total_m = H_total / 1000;
  const H_s_m = H_stem / 1000;
  const t_f_m = t_footing / 1000;
  const B_m = B / 1000;
  const B_toe_m = B_toe / 1000;
  const t_top_m = t_top / 1000;
  const t_base_m = t_base / 1000;
  const B_heel_m = B_heel / 1000;
  const h_toe_m = h_toe_soil / 1000;
  const t_taper_m = t_base_m - t_top_m;

  // 4. Vertical Stabilizing Weights and Centroids (measured from toe at x = 0)
  // W1: Footing slab
  const W_footing = gammaConcrete * B_m * t_f_m;
  const x_footing = B_m / 2;
  const M_footing = W_footing * x_footing;

  // W2: Stem rectangular part
  const W_stem_rect = gammaConcrete * t_top_m * H_s_m;
  const x_stem_rect = B_toe_m + t_top_m / 2;
  const M_stem_rect = W_stem_rect * x_stem_rect;

  // W3: Stem triangular taper (on earth face)
  const W_stem_taper = 0.5 * gammaConcrete * t_taper_m * H_s_m;
  const x_stem_taper = B_toe_m + t_top_m + t_taper_m / 3;
  const M_stem_taper = W_stem_taper * x_stem_taper;

  // W4: Soil block over heel (rectangular)
  const W_soil_heel = gammaSoil * B_heel_m * H_s_m;
  const x_soil_heel = B_m - B_heel_m / 2;
  const M_soil_heel = W_soil_heel * x_soil_heel;

  // W5: Soil triangular volume over stem taper
  const W_soil_taper = 0.5 * gammaSoil * t_taper_m * H_s_m;
  const x_soil_taper = B_toe_m + t_top_m + (2 / 3) * t_taper_m;
  const M_soil_taper = W_soil_taper * x_soil_taper;

  // W6: Backfill slope surcharge soil triangular wedge (if betaBackfill > 0)
  const h_slope_heel = B_heel_m * Math.tan(betaRad);
  const W_soil_slope = 0.5 * gammaSoil * B_heel_m * h_slope_heel;
  const x_soil_slope = B_m - B_heel_m / 3;
  const M_soil_slope = W_soil_slope * x_soil_slope;

  // W7: Soil over toe
  const W_soil_toe = gammaSoil * B_toe_m * h_toe_m;
  const x_soil_toe = B_toe_m / 2;
  const M_soil_toe = W_soil_toe * x_soil_toe;

  // W8: Ground surcharge over heel
  const W_surcharge_heel = q_surcharge * B_heel_m;
  const x_surcharge_heel = B_m - B_heel_m / 2;
  const M_surcharge_heel = W_surcharge_heel * x_surcharge_heel;

  // W9: Superstructure vertical load
  const W_applied = P_vertical;
  const x_applied = B_toe_m + t_top_m / 2;
  const M_applied = W_applied * x_applied;

  // 5. Lateral Active Earth Thrusts (at base of footing slab)
  const Pa_soil = 0.5 * Ka * gammaSoil * (H_total_m ** 2);
  const arm_soil = H_total_m / 3;

  const Pa_q = Ka * q_surcharge * H_total_m;
  const arm_q = H_total_m / 2;

  const Fh_soil = Pa_soil * Math.cos(betaRad);
  const Fh_q = Pa_q * Math.cos(betaRad);
  const Fh_total = Fh_soil + Fh_q + P_horizontal;

  const Pv_soil = Pa_soil * Math.sin(betaRad);
  const Pv_q = Pa_q * Math.sin(betaRad);
  const Pv_total = Pv_soil + Pv_q;
  const M_Pv = Pv_total * B_m;

  // 6. Overturning and Resisting Moments about the Toe
  const Mo_soil = Fh_soil * arm_soil;
  const Mo_q = Fh_q * arm_q;
  const Mo_applied = P_horizontal * H_total_m;
  const Mo = Mo_soil + Mo_q + Mo_applied;

  const Mr =
    M_footing +
    M_stem_rect +
    M_stem_taper +
    M_soil_heel +
    M_soil_taper +
    M_soil_slope +
    M_soil_toe +
    M_surcharge_heel +
    M_applied +
    M_Pv;

  const N =
    W_footing +
    W_stem_rect +
    W_stem_taper +
    W_soil_heel +
    W_soil_taper +
    W_soil_slope +
    W_soil_toe +
    W_surcharge_heel +
    W_applied +
    Pv_total;

  const FS_OT = Mo > 0 ? Mr / Mo : 999.0;
  const overturningRatio = minFS_OT / FS_OT;

  // 7. Sliding Resistance along Base
  const R_friction = mu * N;
  const R_adhesion = (cohesionBase * B_m);
  const Pp = includePassive ? 0.5 * Kp * gammaSoil * (h_toe_m ** 2) : 0;
  const R_sliding = R_friction + R_adhesion + Pp;
  const FS_SL = Fh_total > 0 ? R_sliding / Fh_total : 999.0;
  const slidingRatio = minFS_SL / FS_SL;

  // 8. Resultant Location, Eccentricity & Bearing Pressure
  const x_res = N > 0 ? (Mr - Mo) / N : 0;
  const eccentricity = B_m / 2 - x_res;
  const kernLimit = B_m / 6;
  const insideKern = Math.abs(eccentricity) <= kernLimit;
  const upliftOccurs = !insideKern;

  let q_toe_SLS: number;
  let q_heel_SLS: number;
  let effectiveContact: number;

  if (insideKern) {
    q_toe_SLS = (N / B_m) * (1 + (6 * eccentricity) / B_m);
    q_heel_SLS = (N / B_m) * (1 - (6 * eccentricity) / B_m);
    effectiveContact = B_m;
  } else {
    // Tension detachment: compression only triangle over 3 * x_res
    effectiveContact = 3 * Math.max(0, x_res);
    q_toe_SLS = effectiveContact > 0 ? (2 * N) / effectiveContact : Infinity;
    q_heel_SLS = 0;
  }

  const contactRatio = Math.min(1.0, Math.max(0, effectiveContact / B_m));
  const bearingRatio_SLS = qa > 0 ? Math.max(q_toe_SLS, q_heel_SLS) / qa : 0;

  // ULS Factored Soil Bearing Pressure (NBCC load combination 1.25D + 1.5L + 1.5H)
  const N_ULS =
    1.25 * (W_footing + W_stem_rect + W_stem_taper + W_soil_heel + W_soil_taper + W_soil_toe) +
    1.5 * (W_surcharge_heel + W_applied) +
    1.5 * Pv_total;

  const Mo_ULS = 1.5 * (Mo_soil + Mo_q) + 1.5 * Mo_applied;
  // Conservative stabilizing moment factor 0.9 on self-weight
  const Mr_ULS =
    0.9 * (M_footing + M_stem_rect + M_stem_taper + M_soil_heel + M_soil_taper + M_soil_toe) +
    0.9 * M_applied +
    M_Pv;

  const x_res_ULS = N_ULS > 0 ? (Mr_ULS - Mo_ULS) / N_ULS : 0;
  const e_ULS = B_m / 2 - x_res_ULS;

  let q_toe_ULS: number;
  if (Math.abs(e_ULS) <= kernLimit) {
    q_toe_ULS = (N_ULS / B_m) * (1 + (6 * e_ULS) / B_m);
  } else {
    const effContact_ULS = 3 * Math.max(0.01, x_res_ULS);
    q_toe_ULS = (2 * N_ULS) / effContact_ULS;
  }
  const bearingRatio_ULS = qrf > 0 ? q_toe_ULS / qrf : 0;

  // 9. Stem Critical Section Flexure and Shear at Junction with Footing (H_s_m)
  const Pa_stem = 0.5 * Ka * gammaSoil * (H_s_m ** 2);
  const Pq_stem = Ka * q_surcharge * H_s_m;
  const V_stem_SLS = Pa_stem + Pq_stem;
  const M_stem_SLS = Pa_stem * (H_s_m / 3) + Pq_stem * (H_s_m / 2);

  const Vf_stem = loadFactorULS * V_stem_SLS;
  const Mf_stem = loadFactorULS * M_stem_SLS;

  const barDia = CANADIAN_BAR_DIAMETERS[barSizeStem];
  const barArea = CANADIAN_BAR_AREAS[barSizeStem];
  const d_stem = t_base - clearCoverStem - barDia / 2;

  const As_prov_stem = (1000 / barSpacingStem) * barArea;
  const alpha1 = Math.max(0.67, 0.85 - 0.0015 * fc);
  const phi_c = 0.65;
  const phi_s = 0.85;

  const a_block = (As_prov_stem * phi_s * fy) / (alpha1 * phi_c * fc * 1000);
  const Mr_stem = (phi_s * As_prov_stem * fy * (d_stem - a_block / 2)) / 1e6;
  const flexureRatio_stem = Mr_stem > 0 ? Mf_stem / Mr_stem : Infinity;

  const As_min_stem = 0.002 * t_base * 1000;
  const minSteelRatio_stem = As_min_stem / As_prov_stem;

  // CSA A23.3:19 §11.3.4 concrete shear resistance
  const s_z = d_stem > 300 ? Math.min(1.0, 1300 / (1000 + d_stem)) : 1.0;
  const beta_v = 0.21;
  const Vc_stem = (phi_c * 1.0 * beta_v * Math.sqrt(fc) * 1000 * d_stem * s_z) / 1000;
  const shearRatio_stem = Vc_stem > 0 ? Vf_stem / Vc_stem : Infinity;

  // 10. Check Rows Formulation
  const checks: RetainingWallCheckRow[] = [
    {
      id: "overturning",
      label: "Factor of Safety against Overturning (FS_ot)",
      clause: "CFEM Stability / NBCC",
      demand: minFS_OT,
      capacity: FS_OT,
      unit: "—",
      ratio: overturningRatio,
      satisfied: FS_OT >= minFS_OT,
      note: `Mr = ${Mr.toFixed(1)} kN·m/m, Mo = ${Mo.toFixed(1)} kN·m/m. Min required: ${minFS_OT.toFixed(2)}.`,
    },
    {
      id: "sliding",
      label: "Factor of Safety against Sliding (FS_sl)",
      clause: "CFEM Stability / NBCC",
      demand: minFS_SL,
      capacity: FS_SL,
      unit: "—",
      ratio: slidingRatio,
      satisfied: FS_SL >= minFS_SL,
      note: `R_base = ${R_sliding.toFixed(1)} kN/m, Fh = ${Fh_total.toFixed(1)} kN/m (mu = ${mu.toFixed(3)}). Min: ${minFS_SL.toFixed(2)}.`,
    },
    {
      id: "kern",
      label: "Resultant Middle-Third Kern & Uplift Check",
      clause: "Geotechnical Contact / Uplift",
      demand: Math.abs(eccentricity),
      capacity: kernLimit,
      unit: "m",
      ratio: kernLimit > 0 ? Math.abs(eccentricity) / kernLimit : 0,
      satisfied: insideKern,
      note: insideKern
        ? `Resultant inside kern (e = ${eccentricity.toFixed(3)} m <= B/6 = ${kernLimit.toFixed(3)} m). Full compression contact.`
        : `Uplift / detachment on heel: e = ${eccentricity.toFixed(3)} m > B/6 = ${kernLimit.toFixed(3)} m (contact ratio ${(contactRatio * 100).toFixed(1)}%).`,
    },
    {
      id: "bearing_sls",
      label: "Service Bearing Pressure (SLS)",
      clause: "CFEM SLS Bearing Limit",
      demand: Math.max(q_toe_SLS, q_heel_SLS),
      capacity: qa,
      unit: "kPa",
      ratio: bearingRatio_SLS,
      satisfied: Math.max(q_toe_SLS, q_heel_SLS) <= qa,
      note: `q_toe = ${q_toe_SLS.toFixed(1)} kPa, q_heel = ${q_heel_SLS.toFixed(1)} kPa <= qa = ${qa.toFixed(1)} kPa.`,
    },
    {
      id: "bearing_uls",
      label: "Factored Bearing Pressure (ULS)",
      clause: "CFEM ULS Factored Resistance",
      demand: q_toe_ULS,
      capacity: qrf,
      unit: "kPa",
      ratio: bearingRatio_ULS,
      satisfied: q_toe_ULS <= qrf,
      note: `q_toe,ULS = ${q_toe_ULS.toFixed(1)} kPa <= qrf = ${qrf.toFixed(1)} kPa.`,
    },
    {
      id: "stem_flexure",
      label: "Stem Base Flexural Resistance (ULS)",
      clause: "CSA A23.3:19 §10.1",
      demand: Mf_stem,
      capacity: Mr_stem,
      unit: "kN·m/m",
      ratio: flexureRatio_stem,
      satisfied: Mf_stem <= Mr_stem,
      note: `Mf = ${Mf_stem.toFixed(1)} kN·m/m, Mr = ${Mr_stem.toFixed(1)} kN·m/m (d = ${d_stem.toFixed(0)} mm).`,
    },
    {
      id: "stem_min_steel",
      label: "Stem Minimum Reinforcement Area",
      clause: "CSA A23.3:19 §10.5.1",
      demand: As_min_stem,
      capacity: As_prov_stem,
      unit: "mm²/m",
      ratio: minSteelRatio_stem,
      satisfied: As_prov_stem >= As_min_stem,
      note: `As,min = 0.002·t_base·1000 = ${As_min_stem.toFixed(0)} mm²/m, As,prov = ${As_prov_stem.toFixed(0)} mm²/m (${barSizeStem}@${barSpacingStem}mm).`,
    },
    {
      id: "stem_shear",
      label: "Stem One-Way Concrete Shear Resistance (ULS)",
      clause: "CSA A23.3:19 §11.3.4",
      demand: Vf_stem,
      capacity: Vc_stem,
      unit: "kN/m",
      ratio: shearRatio_stem,
      satisfied: Vf_stem <= Vc_stem,
      note: `Vf = ${Vf_stem.toFixed(1)} kN/m, Vc = ${Vc_stem.toFixed(1)} kN/m (size effect sz = ${s_z.toFixed(3)}).`,
    },
  ];

  const overallSatisfied = checks.every((c) => c.satisfied);

  return {
    Ka,
    Kp,
    mu,
    B_heel,
    H_total,
    N,
    Mr,
    Mo,
    FS_OT,
    overturningRatio,
    Fh_total,
    R_sliding,
    FS_SL,
    slidingRatio,
    x_res,
    eccentricity,
    kernLimit,
    insideKern,
    upliftOccurs,
    effectiveContact,
    contactRatio,
    q_toe_SLS,
    q_heel_SLS,
    bearingRatio_SLS,
    q_toe_ULS,
    bearingRatio_ULS,
    Mf_stem,
    Mr_stem,
    flexureRatio_stem,
    As_min_stem,
    As_prov_stem,
    minSteelRatio_stem,
    Vf_stem,
    Vc_stem,
    shearRatio_stem,
    checks,
    overallSatisfied,
  };
}
