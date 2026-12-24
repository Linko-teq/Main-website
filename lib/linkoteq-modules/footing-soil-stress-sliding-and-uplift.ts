/**
 * LINKOTEQ — Autonomous Module Factory
 * Footing Soil Stress, Sliding and Uplift Calculation Engine
 *
 * Evaluates spread footing / shallow foundation geotechnical stability and structural
 * resistance per ACI 318-19 (Chapters 13, 22), CSA A23.3:19 (Clauses 13, 15), Canadian
 * Foundation Engineering Manual (CFEM 4th Ed.), IBC 2021/2024 (§1806, §1807, §1809), and
 * ASCE 7-16/7-22 (Overturning, Sliding, and Uplift safety factors).
 *
 * Key Capabilities:
 * - Concentric and eccentric rectangular spread footings under biaxial moments and shear forces.
 * - Soil overburden and surcharge pressure evaluation with concrete footing and pier dead weights.
 * - Net vertical force and tension uplift safety factor FS_uplift against net uplift forces.
 * - Biaxial eccentricity kern analysis (ex <= L/6, ey <= B/6) and partial contact tension detachment
 *   (compression-only soil pressure distribution with zero-tension cutoff).
 * - Serviceability Limit State (SLS) and Ultimate Limit State (ULS) soil bearing capacity checks.
 * - Base sliding resistance: interface friction (mu * N), adhesion (ca * A_eff), and optional passive resistance.
 * - Factor of safety against overturning (FS_ot) and base sliding (FS_slide) against standard ASD/limit state limits.
 * - Concrete structural sizing checks: one-way cantilever shear, two-way punching shear on b0,
 *   critical flexural moment at pier face, and minimum shrinkage/temperature steel As_min.
 * - Standard engineering presets: Standard Concentric Footing, High Lateral/Wind Footing,
 *   Partial Bearing Eccentric Footing, and Net Uplift Tension Anchor Footing.
 */

export type FootingStandard = "ACI_318_19" | "CSA_A23_3_19" | "IBC_ASCE7";
export type BearingContactStatus = "FULL_CONTACT_IN_KERN" | "PARTIAL_CONTACT_OUTSIDE_KERN" | "NET_UPLIFT_ZERO_CONTACT";
export type StabilityStatus = "STABLE" | "GOVERNED_BY_SLIDING" | "GOVERNED_BY_BEARING" | "GOVERNED_BY_OVERTURNING" | "UNSTABLE_UPLIFT";

export interface FootingSoilStressSlidingAndUpliftInput {
  standard: FootingStandard;

  /** Footing plan length along X-axis L [m] (e.g. 2.80 m) */
  footingLengthM: number;

  /** Footing plan width along Y-axis B [m] (e.g. 2.40 m) */
  footingWidthM: number;

  /** Footing total slab thickness H [mm] (e.g. 600 mm) */
  footingThicknessMm: number;

  /** Total depth of embedment from finished ground to footing base Df [m] (e.g. 1.50 m) */
  soilEmbedmentDepthM: number;

  /** Pedestal/pier dimension along X-axis cx [mm] (e.g. 500 mm) */
  pierLengthMm: number;

  /** Pedestal/pier dimension along Y-axis cy [mm] (e.g. 500 mm) */
  pierWidthMm: number;

  /** Pedestal/pier height extending above finished ground hp_ext [mm] (e.g. 200 mm) */
  pierHeightAboveGradeMm: number;

  /** Allowable soil bearing capacity at SLS qa [kPa] (e.g. 250 kPa) */
  soilAllowableBearingKpa: number;

  /** Factored soil bearing capacity at ULS qf [kPa] (e.g. 375 kPa) */
  soilFactoredBearingKpa: number;

  /** Soil unit weight gamma_soil [kN/m³] (e.g. 18.5 kN/m³) */
  soilUnitWeightKnM3: number;

  /** Uniform ground surface surcharge load qsurch [kPa] (e.g. 10.0 kPa) */
  surchargeKpa: number;

  /** Reinforced concrete unit weight gamma_c [kN/m³] (e.g. 24.0 kN/m³) */
  concreteUnitWeightKnM3: number;

  /** Base interface friction coefficient mu = tan(delta) (e.g. 0.45) */
  baseFrictionCoefficient: number;

  /** Base adhesion/cohesion ca [kPa] (e.g. 0 for granular soils, up to 25 kPa for cohesive) */
  baseAdhesionKpa: number;

  /** Rankine passive earth pressure coefficient Kp (e.g. 3.0) */
  passivePressureCoeff: number;

  /** Whether passive soil resistance along footing face is included in sliding resistance */
  includePassiveResistance: boolean;

  /** Concrete compressive strength f'c [MPa] (e.g. 30 MPa) */
  concreteStrengthMpa: number;

  /** Reinforcing steel yield strength fy [MPa] (e.g. 400 MPa) */
  rebarYieldMpa: number;

  /** Concrete clear cover to reinforcement [mm] (e.g. 75 mm for concrete cast against earth) */
  concreteCoverMm: number;

  /** Nominal reinforcement bar diameter [mm] (e.g. 20 mm for 20M / #6) */
  rebarDiameterMm: number;

  /** Applied service vertical load P_serv [kN] (positive for compression, negative for tension/uplift) */
  axialServiceLoadKn: number;

  /** Applied factored vertical load P_u [kN] (positive for compression, negative for tension/uplift) */
  axialFactoredLoadKn: number;

  /** Applied service lateral shear force along X-axis Hx_serv [kN] (e.g. 60 kN) */
  shearServiceXKn: number;

  /** Applied factored lateral shear force along X-axis Hx_u [kN] (e.g. 90 kN) */
  shearFactoredXKn: number;

  /** Applied service lateral shear force along Y-axis Hy_serv [kN] (e.g. 40 kN) */
  shearServiceYKn: number;

  /** Applied factored lateral shear force along Y-axis Hy_u [kN] (e.g. 60 kN) */
  shearFactoredYKn: number;

  /** Applied service moment about X-axis Mx_serv [kN·m] (e.g. 50 kN·m) */
  momentServiceXKnM: number;

  /** Applied factored moment about X-axis Mx_u [kN·m] (e.g. 75 kN·m) */
  momentFactoredXKnM: number;

  /** Applied service moment about Y-axis My_serv [kN·m] (e.g. 80 kN·m) */
  momentServiceYKnM: number;

  /** Applied factored moment about Y-axis My_u [kN·m] (e.g. 120 kN·m) */
  momentFactoredYKnM: number;
}

export interface StabilityCheckItem {
  checkName: string;
  demand: number;
  capacity: number;
  unit: string;
  ratio: number;
  factorOfSafety?: number;
  minAllowedFS?: number;
  passed: boolean;
  notes: string;
}

export interface FootingSoilStressSlidingAndUpliftResult {
  standard: FootingStandard;

  // Geometry & self-weights
  geometry: {
    footingAreaM2: number;
    pierAreaM2: number;
    effectiveDepthMm: number;
    soilOverburdenHeightM: number;
    pierTotalHeightM: number;
    leverArmFromPierTopM: number;
    footingWeightKn: number;
    pierWeightKn: number;
    soilOverburdenWeightKn: number;
    surchargeWeightKn: number;
    totalDeadWeightServKn: number;
    totalDeadWeightFactoredKn: number;
  };

  // Base reactions & moments
  actionsAtBase: {
    rvServiceKn: number;
    rvFactoredKn: number;
    shearResultantServKn: number;
    shearResultantFactoredKn: number;
    momentBaseXServKnM: number;
    momentBaseXFactoredKnM: number;
    momentBaseYServKnM: number;
    momentBaseYFactoredKnM: number;
    eccentricityXServM: number;
    eccentricityYServM: number;
    kernLimitXM: number;
    kernLimitYM: number;
    insideKern: boolean;
    contactStatus: BearingContactStatus;
    effectiveContactRatio: number;
  };

  // Soil bearing pressures
  bearing: {
    qMaxServKpa: number;
    qMinServKpa: number;
    allowableBearingKpa: number;
    bearingRatioServ: number;
    qMaxFactoredKpa: number;
    factoredBearingKpa: number;
    bearingRatioFactored: number;
    passedBearingServ: boolean;
    passedBearingFactored: boolean;
  };

  // Sliding resistance
  sliding: {
    drivingShearServKn: number;
    frictionResistanceServKn: number;
    adhesionResistanceServKn: number;
    passiveResistanceServKn: number;
    totalSlidingResistanceServKn: number;
    slidingFSServ: number;
    passedSliding: boolean;
  };

  // Uplift stability
  uplift: {
    isTensionApplied: boolean;
    tensileUpliftServKn: number;
    resistingDeadWeightKn: number;
    netUpliftServKn: number;
    upliftFSServ: number;
    passedUplift: boolean;
  };

  // Overturning stability
  overturning: {
    overturningMomentServKnM: number;
    resistingMomentServKnM: number;
    overturningFSServ: number;
    passedOverturning: boolean;
  };

  // Structural concrete checks
  structural: {
    cantileverProjectionXM: number;
    cantileverProjectionYM: number;
    netUniformSoilPressureFactoredKpa: number;
    oneWayShearDemandXKn: number;
    oneWayShearCapacityXKn: number;
    oneWayShearRatioX: number;
    punchingPerimeterMm: number;
    punchingShearDemandMpa: number;
    punchingShearCapacityMpa: number;
    punchingShearRatio: number;
    flexureDemandXKnM: number;
    flexureCapacityXKnM: number;
    flexureRatioX: number;
    requiredSteelAreaMm2: number;
    minimumSteelAreaMm2: number;
    governingSteelAreaMm2: number;
    passedStructural: boolean;
  };

  // Summary checks & status
  checks: StabilityCheckItem[];
  overallSatisfied: boolean;
  stabilityStatus: StabilityStatus;
  warnings: string[];
}

export const DEFAULT_FOOTING_INPUTS: FootingSoilStressSlidingAndUpliftInput = {
  standard: "ACI_318_19",
  footingLengthM: 2.80,
  footingWidthM: 2.40,
  footingThicknessMm: 600,
  soilEmbedmentDepthM: 1.50,
  pierLengthMm: 500,
  pierWidthMm: 500,
  pierHeightAboveGradeMm: 200,
  soilAllowableBearingKpa: 250,
  soilFactoredBearingKpa: 375,
  soilUnitWeightKnM3: 18.5,
  surchargeKpa: 10.0,
  concreteUnitWeightKnM3: 24.0,
  baseFrictionCoefficient: 0.45,
  baseAdhesionKpa: 0.0,
  passivePressureCoeff: 3.0,
  includePassiveResistance: false,
  concreteStrengthMpa: 30,
  rebarYieldMpa: 400,
  concreteCoverMm: 75,
  rebarDiameterMm: 20,
  axialServiceLoadKn: 750,
  axialFactoredLoadKn: 1050,
  shearServiceXKn: 60,
  shearFactoredXKn: 90,
  shearServiceYKn: 40,
  shearFactoredYKn: 60,
  momentServiceXKnM: 50,
  momentFactoredXKnM: 75,
  momentServiceYKnM: 80,
  momentFactoredYKnM: 120,
};

export interface FootingPreset {
  id: string;
  name: string;
  description: string;
  inputs: FootingSoilStressSlidingAndUpliftInput;
}

export const FOOTING_PRESETS: FootingPreset[] = [
  {
    id: "standard-concentric-spread-footing",
    name: "Standard Concentric Spread Footing",
    description: "Standard industrial building column footing with moderate axial load, light lateral shear, and full bearing within kern.",
    inputs: DEFAULT_FOOTING_INPUTS,
  },
  {
    id: "high-lateral-wind-footing",
    name: "High Lateral Wind & Shear Footing",
    description: "Exposed canopy / portal frame footing subjected to elevated lateral base shear, governing sliding resistance.",
    inputs: {
      ...DEFAULT_FOOTING_INPUTS,
      footingLengthM: 3.20,
      footingWidthM: 2.60,
      footingThicknessMm: 700,
      axialServiceLoadKn: 450,
      axialFactoredLoadKn: 630,
      shearServiceXKn: 140,
      shearFactoredXKn: 210,
      shearServiceYKn: 60,
      shearFactoredYKn: 90,
      momentServiceYKnM: 140,
      momentFactoredYKnM: 210,
      baseFrictionCoefficient: 0.45,
      includePassiveResistance: true,
    },
  },
  {
    id: "partial-bearing-eccentric-footing",
    name: "Partial Bearing Large-Moment Footing",
    description: "Retaining wall or exterior cantilever frame foundation with resultant outside kern (e > L/6), inducing zero-tension partial contact.",
    inputs: {
      ...DEFAULT_FOOTING_INPUTS,
      footingLengthM: 3.00,
      footingWidthM: 2.00,
      footingThicknessMm: 650,
      axialServiceLoadKn: 500,
      axialFactoredLoadKn: 700,
      shearServiceXKn: 95,
      shearFactoredXKn: 140,
      momentServiceYKnM: 260,
      momentFactoredYKnM: 380,
    },
  },
  {
    id: "uplift-anchor-tension-footing",
    name: "Tension Uplift Tower Anchor Footing",
    description: "Transmission tower or braced frame foundation subjected to net vertical tensile pull, verified against resisting soil/concrete ballast.",
    inputs: {
      ...DEFAULT_FOOTING_INPUTS,
      footingLengthM: 3.60,
      footingWidthM: 3.60,
      footingThicknessMm: 900,
      soilEmbedmentDepthM: 2.20,
      pierLengthMm: 600,
      pierWidthMm: 600,
      axialServiceLoadKn: -320,
      axialFactoredLoadKn: -480,
      shearServiceXKn: 40,
      shearFactoredXKn: 60,
      shearServiceYKn: 30,
      shearFactoredYKn: 45,
      momentServiceXKnM: 20,
      momentFactoredXKnM: 30,
      momentServiceYKnM: 20,
      momentFactoredYKnM: 30,
    },
  },
];

/**
 * Validates inputs for structural & mathematical limits.
 */
export function validateFootingInput(i: FootingSoilStressSlidingAndUpliftInput): string[] {
  const errors: string[] = [];

  if (i.footingLengthM <= 0.3 || i.footingLengthM > 30) errors.push("Footing length L must be between 0.3 m and 30 m.");
  if (i.footingWidthM <= 0.3 || i.footingWidthM > 30) errors.push("Footing width B must be between 0.3 m and 30 m.");
  if (i.footingThicknessMm < 150 || i.footingThicknessMm > 4000) errors.push("Footing thickness H must be between 150 mm and 4000 mm.");
  if (i.soilEmbedmentDepthM < i.footingThicknessMm / 1000) errors.push("Soil embedment depth Df cannot be less than footing thickness H.");
  if (i.pierLengthMm <= 50 || i.pierLengthMm >= i.footingLengthM * 1000) errors.push("Pier length cx must be > 50 mm and fit inside footing length L.");
  if (i.pierWidthMm <= 50 || i.pierWidthMm >= i.footingWidthM * 1000) errors.push("Pier width cy must be > 50 mm and fit inside footing width B.");

  if (i.soilAllowableBearingKpa <= 10 || i.soilAllowableBearingKpa > 5000) errors.push("Allowable soil bearing qa must be between 10 kPa and 5000 kPa.");
  if (i.soilFactoredBearingKpa <= 10 || i.soilFactoredBearingKpa > 7500) errors.push("Factored soil bearing qf must be between 10 kPa and 7500 kPa.");
  if (i.baseFrictionCoefficient <= 0 || i.baseFrictionCoefficient > 1.2) errors.push("Base friction coefficient mu must be between 0.05 and 1.2.");
  if (i.concreteStrengthMpa < 15 || i.concreteStrengthMpa > 100) errors.push("Concrete compressive strength f'c must be between 15 MPa and 100 MPa.");
  if (i.rebarYieldMpa < 200 || i.rebarYieldMpa > 600) errors.push("Rebar yield strength fy must be between 200 MPa and 600 MPa.");

  const effectiveD = i.footingThicknessMm - i.concreteCoverMm - i.rebarDiameterMm;
  if (effectiveD <= 50) errors.push("Effective depth d must be greater than 50 mm. Increase thickness or reduce cover.");

  return errors;
}

/**
 * Main Pure TypeScript Calculation Function
 */
export function calculateFootingSoilStressSlidingAndUplift(
  input: FootingSoilStressSlidingAndUpliftInput,
): FootingSoilStressSlidingAndUpliftResult {
  const validationErrors = validateFootingInput(input);
  if (validationErrors.length > 0) {
    throw new Error(`Footing input validation failed: ${validationErrors.join("; ")}`);
  }

  const warnings: string[] = [];
  const checks: StabilityCheckItem[] = [];

  const L = input.footingLengthM;
  const B = input.footingWidthM;
  const H_m = input.footingThicknessMm / 1000;
  const cx_m = input.pierLengthMm / 1000;
  const cy_m = input.pierWidthMm / 1000;
  const Df = input.soilEmbedmentDepthM;
  const hp_ext_m = input.pierHeightAboveGradeMm / 1000;

  // Geometry
  const areaFooting = L * B;
  const areaPier = cx_m * cy_m;
  const h_soil = Math.max(0, Df - H_m);
  const h_pier = h_soil + hp_ext_m;
  const leverArmTop = h_pier + H_m;
  const d_eff = input.footingThicknessMm - input.concreteCoverMm - input.rebarDiameterMm;

  // Stabilizing dead weights (kN)
  const W_ftg = areaFooting * H_m * input.concreteUnitWeightKnM3;
  const W_pier = areaPier * h_pier * input.concreteUnitWeightKnM3;
  const W_soil = Math.max(0, areaFooting - areaPier) * h_soil * input.soilUnitWeightKnM3;
  const W_surch = Math.max(0, areaFooting - areaPier) * input.surchargeKpa;

  const totalDeadServ = W_ftg + W_pier + W_soil + W_surch;
  // Factored dead weight for bearing (1.25D or 1.2D) and 1.5Surcharge
  const totalDeadFactored = (W_ftg + W_pier + W_soil) * 1.25 + W_surch * 1.5;

  // Vertical base reactions (kN)
  const Rv_serv = input.axialServiceLoadKn + totalDeadServ;
  const Rv_factored = input.axialFactoredLoadKn + totalDeadFactored;

  // Shear force resultants
  const H_serv = Math.sqrt(input.shearServiceXKn ** 2 + input.shearServiceYKn ** 2);
  const H_factored = Math.sqrt(input.shearFactoredXKn ** 2 + input.shearFactoredYKn ** 2);

  // Moments at footing base (kN·m)
  const Mx_base_serv = Math.abs(input.momentServiceXKnM) + Math.abs(input.shearServiceYKn) * leverArmTop;
  const My_base_serv = Math.abs(input.momentServiceYKnM) + Math.abs(input.shearServiceXKn) * leverArmTop;

  const Mx_base_u = Math.abs(input.momentFactoredXKnM) + Math.abs(input.shearFactoredYKn) * leverArmTop;
  const My_base_u = Math.abs(input.momentFactoredYKnM) + Math.abs(input.shearFactoredXKn) * leverArmTop;

  // 1. Uplift Stability Evaluation
  const isTensionApplied = input.axialServiceLoadKn < 0;
  const tensileUpliftServ = isTensionApplied ? Math.abs(input.axialServiceLoadKn) : 0;
  // Dead ballast available to resist net uplift (excluding transient surcharge)
  const ballastWeight = W_ftg + W_pier + W_soil;
  const netUpliftServ = Math.max(0, tensileUpliftServ - ballastWeight);
  const upliftFSServ = tensileUpliftServ > 0 ? ballastWeight / tensileUpliftServ : 999.0;
  const passedUplift = !isTensionApplied || (upliftFSServ >= 1.5 && netUpliftServ === 0);

  checks.push({
    checkName: "Uplift Resistance (Ballast vs Tensile Force)",
    demand: tensileUpliftServ,
    capacity: ballastWeight,
    unit: "kN",
    ratio: tensileUpliftServ > 0 ? tensileUpliftServ / ballastWeight : 0,
    factorOfSafety: Number(upliftFSServ.toFixed(2)),
    minAllowedFS: 1.5,
    passed: passedUplift,
    notes: isTensionApplied
      ? `Resisting ballast ${ballastWeight.toFixed(1)} kN vs applied tension ${tensileUpliftServ.toFixed(1)} kN (FS = ${upliftFSServ.toFixed(2)})`
      : "No applied tensile load (net compression state).",
  });

  if (isTensionApplied && !passedUplift) {
    warnings.push("Net uplift detected: dead ballast insufficient to resist applied tension. Deep foundation or anchor tie-down required.");
  }

  // 2. Base Eccentricity & Bearing Contact
  let ex_serv = 0;
  let ey_serv = 0;
  let insideKern = true;
  let contactStatus: BearingContactStatus = "FULL_CONTACT_IN_KERN";
  let contactRatio = 1.0;
  let qMax_serv = 0;
  let qMin_serv = 0;

  const kernX = L / 6;
  const kernY = B / 6;

  if (Rv_serv <= 0) {
    contactStatus = "NET_UPLIFT_ZERO_CONTACT";
    insideKern = false;
    contactRatio = 0.0;
    qMax_serv = 0;
    qMin_serv = 0;
  } else {
    ex_serv = My_base_serv / Rv_serv;
    ey_serv = Mx_base_serv / Rv_serv;

    const kernRatioCombined = (ex_serv / kernX) + (ey_serv / kernY);

    if (ex_serv <= kernX && ey_serv <= kernY && kernRatioCombined <= 1.0) {
      insideKern = true;
      contactStatus = "FULL_CONTACT_IN_KERN";
      contactRatio = 1.0;
      qMax_serv = (Rv_serv / areaFooting) * (1 + 6 * (ex_serv / L) + 6 * (ey_serv / B));
      qMin_serv = Math.max(0, (Rv_serv / areaFooting) * (1 - 6 * (ex_serv / L) - 6 * (ey_serv / B)));
    } else {
      insideKern = false;
      contactStatus = "PARTIAL_CONTACT_OUTSIDE_KERN";
      warnings.push("Resultant lies outside middle-third kern (e > L/6 or ey > B/6). Partial soil contact / tension detachment occurs.");

      // Governing uniaxial equivalent contact length
      const ratioX = ex_serv / L;
      const ratioY = ey_serv / B;

      if (ratioX >= ratioY) {
        const L_prime = Math.max(0.05, 3 * (L / 2 - ex_serv));
        contactRatio = Math.min(1.0, Math.max(0.01, L_prime / L));
        qMax_serv = (2 * Rv_serv) / (3 * B * Math.max(0.01, L / 2 - ex_serv));
      } else {
        const B_prime = Math.max(0.05, 3 * (B / 2 - ey_serv));
        contactRatio = Math.min(1.0, Math.max(0.01, B_prime / B));
        qMax_serv = (2 * Rv_serv) / (3 * L * Math.max(0.01, B / 2 - ey_serv));
      }
      qMin_serv = 0;
    }
  }

  // Factored soil bearing pressure evaluation
  let qMax_factored = 0;
  if (Rv_factored > 0) {
    const ex_u = My_base_u / Rv_factored;
    const ey_u = Mx_base_u / Rv_factored;
    if (ex_u <= kernX && ey_u <= kernY && (ex_u / kernX + ey_u / kernY) <= 1.0) {
      qMax_factored = (Rv_factored / areaFooting) * (1 + 6 * (ex_u / L) + 6 * (ey_u / B));
    } else {
      if (ex_u / L >= ey_u / B) {
        qMax_factored = (2 * Rv_factored) / (3 * B * Math.max(0.01, L / 2 - ex_u));
      } else {
        qMax_factored = (2 * Rv_factored) / (3 * L * Math.max(0.01, B / 2 - ey_u));
      }
    }
  }

  const bearingRatioServ = input.soilAllowableBearingKpa > 0 ? qMax_serv / input.soilAllowableBearingKpa : 999;
  const passedBearingServ = qMax_serv <= input.soilAllowableBearingKpa && Rv_serv > 0;

  checks.push({
    checkName: "SLS Soil Bearing Pressure Check (q_max <= qa)",
    demand: Number(qMax_serv.toFixed(1)),
    capacity: input.soilAllowableBearingKpa,
    unit: "kPa",
    ratio: Number(bearingRatioServ.toFixed(3)),
    passed: passedBearingServ,
    notes: insideKern
      ? `Full contact (q_max = ${qMax_serv.toFixed(1)} kPa, q_min = ${qMin_serv.toFixed(1)} kPa)`
      : `Partial contact (${(contactRatio * 100).toFixed(1)}% bearing contact area, q_max = ${qMax_serv.toFixed(1)} kPa)`,
  });

  const bearingRatioFactored = input.soilFactoredBearingKpa > 0 ? qMax_factored / input.soilFactoredBearingKpa : 999;
  const passedBearingFactored = qMax_factored <= input.soilFactoredBearingKpa && Rv_factored > 0;

  checks.push({
    checkName: "ULS Soil Bearing Pressure Check (q_f <= qrf)",
    demand: Number(qMax_factored.toFixed(1)),
    capacity: input.soilFactoredBearingKpa,
    unit: "kPa",
    ratio: Number(bearingRatioFactored.toFixed(3)),
    passed: passedBearingFactored,
    notes: `Factored maximum soil pressure = ${qMax_factored.toFixed(1)} kPa vs capacity ${input.soilFactoredBearingKpa} kPa.`,
  });

  // 3. Sliding Stability Evaluation
  const normalForceServ = Math.max(0, Rv_serv);
  const frictionResServ = input.baseFrictionCoefficient * normalForceServ;
  const adhesionResServ = input.baseAdhesionKpa * (areaFooting * contactRatio);
  // Passive resistance against front face of footing slab
  const passiveWidth = Math.min(L, B);
  const totalPassiveKn = 0.5 * input.passivePressureCoeff * input.soilUnitWeightKnM3 * (H_m ** 2) * passiveWidth;
  // Conservative safety reduction factor of 0.5 on passive soil pressure under ASD
  const passiveResServ = input.includePassiveResistance ? 0.5 * totalPassiveKn : 0;

  const totalSlidingResistanceServ = frictionResServ + adhesionResServ + passiveResServ;
  const slidingFSServ = H_serv > 0 ? totalSlidingResistanceServ / H_serv : 999.0;
  const passedSliding = H_serv === 0 || slidingFSServ >= 1.5;

  checks.push({
    checkName: "Base Sliding Resistance (FS_slide >= 1.5)",
    demand: Number(H_serv.toFixed(1)),
    capacity: Number(totalSlidingResistanceServ.toFixed(1)),
    unit: "kN",
    ratio: H_serv > 0 ? Number((H_serv / totalSlidingResistanceServ).toFixed(3)) : 0,
    factorOfSafety: Number(slidingFSServ.toFixed(2)),
    minAllowedFS: 1.5,
    passed: passedSliding,
    notes: `Driving lateral shear ${H_serv.toFixed(1)} kN vs resistance ${totalSlidingResistanceServ.toFixed(1)} kN (Friction: ${frictionResServ.toFixed(1)} kN${input.includePassiveResistance ? `, Passive: ${passiveResServ.toFixed(1)} kN` : ""})`,
  });

  if (!passedSliding) {
    warnings.push("Sliding resistance insufficient (FS < 1.5). Increase footing dimensions/depth, add shear key, or engage passive resistance.");
  }

  // 4. Overturning Stability Evaluation
  const Mot_serv = Math.sqrt(Mx_base_serv ** 2 + My_base_serv ** 2);
  const criticalToeDist = (ex_serv / L >= ey_serv / B) ? (L / 2) : (B / 2);
  const Mres_serv = normalForceServ * criticalToeDist;
  const overturningFSServ = Mot_serv > 0 ? Mres_serv / Mot_serv : 999.0;
  const passedOverturning = Mot_serv === 0 || overturningFSServ >= 1.5;

  checks.push({
    checkName: "Overturning Stability (FS_ot >= 1.5)",
    demand: Number(Mot_serv.toFixed(1)),
    capacity: Number(Mres_serv.toFixed(1)),
    unit: "kN·m",
    ratio: Mot_serv > 0 ? Number((Mot_serv / Mres_serv).toFixed(3)) : 0,
    factorOfSafety: Number(overturningFSServ.toFixed(2)),
    minAllowedFS: 1.5,
    passed: passedOverturning,
    notes: `Overturning moment ${Mot_serv.toFixed(1)} kN·m vs toe resisting moment ${Mres_serv.toFixed(1)} kN·m (FS = ${overturningFSServ.toFixed(2)})`,
  });

  if (!passedOverturning) {
    warnings.push("Overturning factor of safety below 1.5. Increase footing plan dimensions to increase toe restoring lever arm.");
  }

  // 5. Structural Concrete Checks
  const cantX = Math.max(0.1, (L - cx_m) / 2);
  const cantY = Math.max(0.1, (B - cy_m) / 2);
  const qNet_factored = Math.max(0, input.axialFactoredLoadKn / areaFooting);

  // One-way shear at distance d from pier face along critical X axis
  const d_m = d_eff / 1000;
  const shearTribLengthX = Math.max(0, cantX - d_m);
  const Vu_x = qNet_factored * B * shearTribLengthX;

  // Concrete one-way shear capacity
  let Vc_x = 0;
  if (input.standard === "CSA_A23_3_19") {
    // CSA A23.3:19 Cl. 11.3.4: Vr = phi_c * beta * sqrt(f'c) * bw * d
    const phi_c = 0.65;
    const beta = 0.18;
    Vc_x = phi_c * beta * Math.sqrt(input.concreteStrengthMpa) * (B * 1000) * d_eff / 1000;
  } else {
    // ACI 318-19 §22.5.5.1: phi * 0.17 * sqrt(f'c) * bw * d
    const phi = 0.75;
    Vc_x = phi * 0.17 * Math.sqrt(input.concreteStrengthMpa) * (B * 1000) * d_eff / 1000;
  }

  const oneWayShearRatio = Vc_x > 0 ? Vu_x / Vc_x : 999;
  const passedOneWayShear = Vu_x <= Vc_x;

  checks.push({
    checkName: "One-Way Beam Shear at d from Pier Face",
    demand: Number(Vu_x.toFixed(1)),
    capacity: Number(Vc_x.toFixed(1)),
    unit: "kN",
    ratio: Number(oneWayShearRatio.toFixed(3)),
    passed: passedOneWayShear,
    notes: `Factored shear Vu = ${Vu_x.toFixed(1)} kN vs concrete resistance Vc = ${Vc_x.toFixed(1)} kN (d = ${d_eff} mm)`,
  });

  // Two-way punching shear on perimeter b0 at d/2
  const b0_mm = 2 * (input.pierLengthMm + d_eff) + 2 * (input.pierWidthMm + d_eff);
  const areaPunching_m2 = ((input.pierLengthMm + d_eff) / 1000) * ((input.pierWidthMm + d_eff) / 1000);
  const Vpunch_u = Math.max(0, input.axialFactoredLoadKn - qNet_factored * areaPunching_m2);
  const punchStressMpa = (Vpunch_u * 1000) / (b0_mm * d_eff);

  // Concrete punching shear stress capacity
  let punchCapacityMpa = 0;
  if (input.standard === "CSA_A23_3_19") {
    // CSA A23.3:19 Cl. 13.3.4: min(0.38 * phi_c * sqrt(f'c), ...)
    const phi_c = 0.65;
    punchCapacityMpa = 0.38 * phi_c * Math.sqrt(input.concreteStrengthMpa);
  } else {
    // ACI 318-19 §22.6.5.2: phi * 0.33 * sqrt(f'c)
    const phi = 0.75;
    punchCapacityMpa = phi * 0.33 * Math.sqrt(input.concreteStrengthMpa);
  }

  const punchRatio = punchCapacityMpa > 0 ? punchStressMpa / punchCapacityMpa : 999;
  const passedPunching = punchStressMpa <= punchCapacityMpa;

  checks.push({
    checkName: "Two-Way (Punching) Shear on Perimeter b0",
    demand: Number(punchStressMpa.toFixed(2)),
    capacity: Number(punchCapacityMpa.toFixed(2)),
    unit: "MPa",
    ratio: Number(punchRatio.toFixed(3)),
    passed: passedPunching,
    notes: `Punching stress = ${punchStressMpa.toFixed(2)} MPa vs capacity ${punchCapacityMpa.toFixed(2)} MPa (b0 = ${b0_mm} mm)`,
  });

  // Critical flexural moment at pier face along X axis
  const Mu_x = (qNet_factored * B * (cantX ** 2)) / 2;
  // Minimum shrinkage and temperature reinforcement
  // ACI 318-19 §24.4.3.2 / CSA §7.8: As_min = 0.0018 * b * h
  const As_min = 0.0018 * (B * 1000) * input.footingThicknessMm;
  // Approximate required tension steel As_req = Mu / (phi * fy * 0.9d)
  const phi_flex = input.standard === "CSA_A23_3_19" ? 0.90 : 0.90;
  const As_req = (Mu_x * 1e6) / (phi_flex * input.rebarYieldMpa * 0.9 * d_eff);
  const As_gov = Math.max(As_req, As_min);

  // Flexural capacity with governed steel area
  const a_block = (As_gov * input.rebarYieldMpa) / (0.85 * input.concreteStrengthMpa * (B * 1000));
  const Mn_x = (As_gov * input.rebarYieldMpa * (d_eff - a_block / 2)) / 1e6;
  const phiMn_x = phi_flex * Mn_x;
  const flexRatio = phiMn_x > 0 ? Mu_x / phiMn_x : 999;
  const passedFlexure = Mu_x <= phiMn_x;

  checks.push({
    checkName: "Flexure at Pier Face (X-direction)",
    demand: Number(Mu_x.toFixed(1)),
    capacity: Number(phiMn_x.toFixed(1)),
    unit: "kN·m",
    ratio: Number(flexRatio.toFixed(3)),
    passed: passedFlexure,
    notes: `Factored moment Mu = ${Mu_x.toFixed(1)} kN·m, As_req = ${Math.round(As_gov)} mm² (As_min = ${Math.round(As_min)} mm²)`,
  });

  const passedStructural = passedOneWayShear && passedPunching && passedFlexure;

  // Overall satisfaction
  const overallSatisfied = passedUplift && passedBearingServ && passedBearingFactored && passedSliding && passedOverturning && passedStructural;

  let stabilityStatus: StabilityStatus = "STABLE";
  if (!passedUplift) {
    stabilityStatus = "UNSTABLE_UPLIFT";
  } else if (!passedSliding) {
    stabilityStatus = "GOVERNED_BY_SLIDING";
  } else if (!passedBearingServ || !passedBearingFactored) {
    stabilityStatus = "GOVERNED_BY_BEARING";
  } else if (!passedOverturning) {
    stabilityStatus = "GOVERNED_BY_OVERTURNING";
  }

  return {
    standard: input.standard,
    geometry: {
      footingAreaM2: Number(areaFooting.toFixed(2)),
      pierAreaM2: Number(areaPier.toFixed(3)),
      effectiveDepthMm: d_eff,
      soilOverburdenHeightM: Number(h_soil.toFixed(2)),
      pierTotalHeightM: Number(h_pier.toFixed(2)),
      leverArmFromPierTopM: Number(leverArmTop.toFixed(2)),
      footingWeightKn: Number(W_ftg.toFixed(1)),
      pierWeightKn: Number(W_pier.toFixed(1)),
      soilOverburdenWeightKn: Number(W_soil.toFixed(1)),
      surchargeWeightKn: Number(W_surch.toFixed(1)),
      totalDeadWeightServKn: Number(totalDeadServ.toFixed(1)),
      totalDeadWeightFactoredKn: Number(totalDeadFactored.toFixed(1)),
    },
    actionsAtBase: {
      rvServiceKn: Number(Rv_serv.toFixed(1)),
      rvFactoredKn: Number(Rv_factored.toFixed(1)),
      shearResultantServKn: Number(H_serv.toFixed(1)),
      shearResultantFactoredKn: Number(H_factored.toFixed(1)),
      momentBaseXServKnM: Number(Mx_base_serv.toFixed(1)),
      momentBaseXFactoredKnM: Number(Mx_base_u.toFixed(1)),
      momentBaseYServKnM: Number(My_base_serv.toFixed(1)),
      momentBaseYFactoredKnM: Number(My_base_u.toFixed(1)),
      eccentricityXServM: Number(ex_serv.toFixed(3)),
      eccentricityYServM: Number(ey_serv.toFixed(3)),
      kernLimitXM: Number(kernX.toFixed(3)),
      kernLimitYM: Number(kernY.toFixed(3)),
      insideKern,
      contactStatus,
      effectiveContactRatio: Number(contactRatio.toFixed(3)),
    },
    bearing: {
      qMaxServKpa: Number(qMax_serv.toFixed(1)),
      qMinServKpa: Number(qMin_serv.toFixed(1)),
      allowableBearingKpa: input.soilAllowableBearingKpa,
      bearingRatioServ: Number(bearingRatioServ.toFixed(3)),
      qMaxFactoredKpa: Number(qMax_factored.toFixed(1)),
      factoredBearingKpa: input.soilFactoredBearingKpa,
      bearingRatioFactored: Number(bearingRatioFactored.toFixed(3)),
      passedBearingServ,
      passedBearingFactored,
    },
    sliding: {
      drivingShearServKn: Number(H_serv.toFixed(1)),
      frictionResistanceServKn: Number(frictionResServ.toFixed(1)),
      adhesionResistanceServKn: Number(adhesionResServ.toFixed(1)),
      passiveResistanceServKn: Number(passiveResServ.toFixed(1)),
      totalSlidingResistanceServKn: Number(totalSlidingResistanceServ.toFixed(1)),
      slidingFSServ: Number(slidingFSServ.toFixed(2)),
      passedSliding,
    },
    uplift: {
      isTensionApplied,
      tensileUpliftServKn: Number(tensileUpliftServ.toFixed(1)),
      resistingDeadWeightKn: Number(ballastWeight.toFixed(1)),
      netUpliftServKn: Number(netUpliftServ.toFixed(1)),
      upliftFSServ: Number(upliftFSServ.toFixed(2)),
      passedUplift,
    },
    overturning: {
      overturningMomentServKnM: Number(Mot_serv.toFixed(1)),
      resistingMomentServKnM: Number(Mres_serv.toFixed(1)),
      overturningFSServ: Number(overturningFSServ.toFixed(2)),
      passedOverturning,
    },
    structural: {
      cantileverProjectionXM: Number(cantX.toFixed(2)),
      cantileverProjectionYM: Number(cantY.toFixed(2)),
      netUniformSoilPressureFactoredKpa: Number(qNet_factored.toFixed(1)),
      oneWayShearDemandXKn: Number(Vu_x.toFixed(1)),
      oneWayShearCapacityXKn: Number(Vc_x.toFixed(1)),
      oneWayShearRatioX: Number(oneWayShearRatio.toFixed(3)),
      punchingPerimeterMm: b0_mm,
      punchingShearDemandMpa: Number(punchStressMpa.toFixed(2)),
      punchingShearCapacityMpa: Number(punchCapacityMpa.toFixed(2)),
      punchingShearRatio: Number(punchRatio.toFixed(3)),
      flexureDemandXKnM: Number(Mu_x.toFixed(1)),
      flexureCapacityXKnM: Number(phiMn_x.toFixed(1)),
      flexureRatioX: Number(flexRatio.toFixed(3)),
      requiredSteelAreaMm2: Math.round(As_req),
      minimumSteelAreaMm2: Math.round(As_min),
      governingSteelAreaMm2: Math.round(As_gov),
      passedStructural,
    },
    checks,
    overallSatisfied,
    stabilityStatus,
    warnings,
  };
}
