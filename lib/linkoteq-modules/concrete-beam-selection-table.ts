/**
 * LINKOTEQ — Autonomous Module Factory
 * Concrete Beam Selection Table Calculation Engine
 *
 * Implements preliminary and scheme design selection table evaluations for reinforced concrete
 * rectangular beams under uniformly distributed service and factored loads per ACI 318-19 and
 * CSA A23.3:19. Evaluates factored flexure, single-layer rebar fit, tension ductility, concrete
 * shear capacity, required stirrups, and cracked effective stiffness deflection (Bischoff formulation).
 */

export type ConcreteStandard = "ACI_318_19" | "CSA_A23_3_19";

export interface ConcreteBeamCandidateInput {
  id: string;
  label: string;
  spanM: number;
  tributaryWidthM: number;
  beamWidthMm: number;
  beamDepthMm: number;
}

export interface ConcreteBeamSelectionTableInputs {
  standard: ConcreteStandard;
  fcMpa: number; // Concrete compressive strength f'c [MPa]
  fyMpa: number; // Longitudinal rebar yield strength fy [MPa]
  fytMpa: number; // Stirrup rebar yield strength fyt [MPa]
  coverMm: number; // Clear cover to stirrups [mm]
  barDiameterMm: number; // Assumed longitudinal bar diameter db [mm]
  stirrupDiameterMm: number; // Assumed stirrup diameter ds [mm]
  aggregateSizeMm: number; // Max aggregate size [mm]
  superimposedDeadLoadKpa: number; // Superimposed dead load on tributary slab [kPa]
  liveLoadKpa: number; // Live load on tributary slab [kPa]
  concreteDensityKnM3: number; // Reinforced concrete unit weight [kN/m³]
  deflectionLimitRatio: number; // Span / delta limit ratio (e.g. 360)
  candidates: ConcreteBeamCandidateInput[];
}

export interface ConcreteBeamCandidateResult {
  id: string;
  label: string;
  spanM: number;
  tributaryWidthM: number;
  beamWidthMm: number;
  beamDepthMm: number;
  effectiveDepthMm: number;
  selfWeightKnPerM: number;
  serviceDeadLoadKnPerM: number;
  serviceLiveLoadKnPerM: number;
  totalServiceLoadKnPerM: number;
  factoredLoadKnPerM: number;
  factoredMomentKnm: number;
  factoredShearSupportKn: number;
  factoredShearCriticalKn: number;
  requiredSteelAreaMm2: number;
  minimumSteelAreaMm2: number;
  designSteelAreaMm2: number;
  numberOfBars: number;
  barDiameterMm: number;
  stirrupDiameterMm: number;
  providedSteelAreaMm2: number;
  clearBarSpacingMm: number;
  minClearSpacingMm: number;
  fitsInSingleLayer: boolean;
  compressionBlockDepthMm: number;
  neutralAxisDepthMm: number;
  tensionStrain: number;
  isDuctile: boolean;
  factoredMomentResistanceKnm: number;
  flexuralUtilizationRatio: number;
  concreteShearResistanceKn: number;
  maxShearResistanceKn: number;
  requiredStirrupSpacingMm: number;
  maxStirrupSpacingMm: number;
  designatedStirrupSpacingMm: number;
  shearUtilizationRatio: number;
  grossInertiaMm4: number;
  crackingMomentKnm: number;
  crackedNeutralAxisMm: number;
  crackedInertiaMm4: number;
  effectiveInertiaMm4: number;
  serviceLiveLoadDeflectionMm: number;
  deflectionLimitMm: number;
  deflectionUtilizationRatio: number;
  governingUtilizationRatio: number;
  status: "PASS" | "FAIL_BAR_FIT" | "FAIL_DUCTILITY" | "FAIL_FLEXURE" | "FAIL_SHEAR" | "FAIL_DEFLECTION";
  recommendation: string;
}

export interface ConcreteBeamSelectionTableOutput {
  standard: ConcreteStandard;
  standardTitle: string;
  loadFactors: { dead: number; live: number };
  materialFactors: { concrete: number; steel: number; shear: number };
  elasticModulusConcreteMpa: number;
  elasticModulusSteelMpa: number;
  modulusOfRuptureMpa: number;
  modularRatio: number;
  results: ConcreteBeamCandidateResult[];
  passCount: number;
  totalCandidates: number;
  summary: string;
}

export const DEFAULT_CONCRETE_BEAM_CANDIDATES: ConcreteBeamCandidateInput[] = [
  { id: "B1", label: "Span 4.0m × Trib 3.0m (300×450)", spanM: 4.0, tributaryWidthM: 3.0, beamWidthMm: 300, beamDepthMm: 450 },
  { id: "B2", label: "Span 5.0m × Trib 3.5m (300×500)", spanM: 5.0, tributaryWidthM: 3.5, beamWidthMm: 300, beamDepthMm: 500 },
  { id: "B3", label: "Span 6.0m × Trib 4.0m (350×600)", spanM: 6.0, tributaryWidthM: 4.0, beamWidthMm: 350, beamDepthMm: 600 },
  { id: "B4", label: "Span 7.0m × Trib 4.5m (400×700)", spanM: 7.0, tributaryWidthM: 4.5, beamWidthMm: 400, beamDepthMm: 700 },
  { id: "B5", label: "Span 8.0m × Trib 5.0m (450×800)", spanM: 8.0, tributaryWidthM: 5.0, beamWidthMm: 450, beamDepthMm: 800 },
];

export const DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS: ConcreteBeamSelectionTableInputs = {
  standard: "CSA_A23_3_19",
  fcMpa: 30,
  fyMpa: 400,
  fytMpa: 400,
  coverMm: 40,
  barDiameterMm: 25,
  stirrupDiameterMm: 10,
  aggregateSizeMm: 20,
  superimposedDeadLoadKpa: 1.5,
  liveLoadKpa: 2.4,
  concreteDensityKnM3: 24.0,
  deflectionLimitRatio: 360,
  candidates: DEFAULT_CONCRETE_BEAM_CANDIDATES,
};

/**
 * Validates input parameters with strict bounds.
 */
export function validateConcreteBeamSelectionInputs(inputs: ConcreteBeamSelectionTableInputs): void {
  const {
    standard,
    fcMpa,
    fyMpa,
    fytMpa,
    coverMm,
    barDiameterMm,
    stirrupDiameterMm,
    aggregateSizeMm,
    superimposedDeadLoadKpa,
    liveLoadKpa,
    concreteDensityKnM3,
    deflectionLimitRatio,
    candidates,
  } = inputs;

  if (standard !== "ACI_318_19" && standard !== "CSA_A23_3_19") {
    throw new Error(`Unsupported standard: ${standard}. Supported: ACI_318_19, CSA_A23_3_19.`);
  }

  const numericScalars = [
    { name: "fcMpa", val: fcMpa, min: 20, max: 80 },
    { name: "fyMpa", val: fyMpa, min: 300, max: 600 },
    { name: "fytMpa", val: fytMpa, min: 250, max: 550 },
    { name: "coverMm", val: coverMm, min: 20, max: 80 },
    { name: "barDiameterMm", val: barDiameterMm, min: 10, max: 45 },
    { name: "stirrupDiameterMm", val: stirrupDiameterMm, min: 6, max: 20 },
    { name: "aggregateSizeMm", val: aggregateSizeMm, min: 10, max: 40 },
    { name: "superimposedDeadLoadKpa", val: superimposedDeadLoadKpa, min: 0, max: 50 },
    { name: "liveLoadKpa", val: liveLoadKpa, min: 0, max: 50 },
    { name: "concreteDensityKnM3", val: concreteDensityKnM3, min: 18, max: 28 },
    { name: "deflectionLimitRatio", val: deflectionLimitRatio, min: 100, max: 1000 },
  ];

  for (const item of numericScalars) {
    if (!Number.isFinite(item.val)) {
      throw new Error(`Input ${item.name} must be a finite number.`);
    }
    if (item.val < item.min || item.val > item.max) {
      throw new Error(`Input ${item.name} (${item.val}) is outside permitted range [${item.min}, ${item.max}].`);
    }
  }

  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error("Candidates list must contain at least one candidate beam.");
  }
  if (candidates.length > 20) {
    throw new Error("Candidates list cannot exceed 20 rows.");
  }

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (!c.id || typeof c.id !== "string") {
      throw new Error(`Candidate row #${i + 1} must have a valid string id.`);
    }
    const cNums = [
      { name: `spanM (row ${c.id})`, val: c.spanM, min: 1.0, max: 25.0 },
      { name: `tributaryWidthM (row ${c.id})`, val: c.tributaryWidthM, min: 0.5, max: 20.0 },
      { name: `beamWidthMm (row ${c.id})`, val: c.beamWidthMm, min: 150, max: 1500 },
      { name: `beamDepthMm (row ${c.id})`, val: c.beamDepthMm, min: 200, max: 2500 },
    ];
    for (const num of cNums) {
      if (!Number.isFinite(num.val)) {
        throw new Error(`Candidate field ${num.name} must be a finite number.`);
      }
      if (num.val < num.min || num.val > num.max) {
        throw new Error(`Candidate field ${num.name} (${num.val}) is outside permitted range [${num.min}, ${num.max}].`);
      }
    }
    const effD = c.beamDepthMm - coverMm - stirrupDiameterMm - barDiameterMm / 2;
    if (effD <= 100) {
      throw new Error(
        `Effective depth d for candidate ${c.id} (${effD} mm) is too small. Increase depth or decrease cover/bar size.`
      );
    }
  }
}

/**
 * Computes single beam candidate selection parameters.
 */
export function calculateConcreteBeamCandidate(
  inputs: ConcreteBeamSelectionTableInputs,
  candidate: ConcreteBeamCandidateInput
): ConcreteBeamCandidateResult {
  const {
    standard,
    fcMpa,
    fyMpa,
    fytMpa,
    coverMm,
    barDiameterMm,
    stirrupDiameterMm,
    aggregateSizeMm,
    superimposedDeadLoadKpa,
    liveLoadKpa,
    concreteDensityKnM3,
    deflectionLimitRatio,
  } = inputs;

  const { id, label, spanM, tributaryWidthM, beamWidthMm: b, beamDepthMm: h } = candidate;

  const isAci = standard === "ACI_318_19";

  // Code-dependent load factors & resistance factors
  const gammaD = isAci ? 1.2 : 1.25;
  const gammaL = isAci ? 1.6 : 1.5;
  const phiC = isAci ? 0.9 : 0.65; // ACI tension-controlled flexure phi = 0.90; CSA material phi_c = 0.65
  const phiS = isAci ? 1.0 : 0.85; // CSA material phi_s = 0.85; ACI uses member phi
  const phiV = isAci ? 0.75 : 1.0; // ACI shear phi = 0.75; CSA uses material phi_c in Vc

  // Stress block parameters
  const alpha1 = isAci ? 0.85 : Math.max(0.67, 0.85 - 0.0015 * fcMpa);
  const beta1 = isAci
    ? Math.max(0.65, 0.85 - (0.05 * Math.max(0, fcMpa - 28)) / 7)
    : Math.max(0.67, 0.97 - 0.0025 * fcMpa);

  // Elastic modulus & rupture modulus
  const es = 200000; // MPa
  const ec = isAci ? 4700 * Math.sqrt(fcMpa) : 4500 * Math.sqrt(fcMpa); // MPa
  const fr = isAci ? 0.62 * Math.sqrt(fcMpa) : 0.6 * Math.sqrt(fcMpa); // MPa
  const modularRatio = es / ec;

  // Geometry
  const d = h - coverMm - stirrupDiameterMm - barDiameterMm / 2; // mm

  // Loads
  const selfWeightKnPerM = concreteDensityKnM3 * (b / 1000) * (h / 1000);
  const serviceDeadLoadKnPerM = superimposedDeadLoadKpa * tributaryWidthM + selfWeightKnPerM;
  const serviceLiveLoadKnPerM = liveLoadKpa * tributaryWidthM;
  const totalServiceLoadKnPerM = serviceDeadLoadKnPerM + serviceLiveLoadKnPerM;
  const factoredLoadKnPerM = gammaD * serviceDeadLoadKnPerM + gammaL * serviceLiveLoadKnPerM;

  // Demands
  const factoredMomentKnm = (factoredLoadKnPerM * spanM ** 2) / 8;
  const factoredShearSupportKn = (factoredLoadKnPerM * spanM) / 2;
  const factoredShearCriticalKn = Math.max(0, factoredLoadKnPerM * (spanM / 2 - d / 1000));

  // Required flexural steel area As,req
  // In ACI: Mu*1e6 = phi * As * fy * (d - a/2) where a = As * fy / (0.85 * fc * b)
  // In CSA: Mr*1e6 = phi_s * As * fy * (d - a/2) where a = phi_s * As * fy / (alpha1 * phi_c * fc * b)
  const denomA = isAci ? 0.85 * fcMpa * b : alpha1 * phiC * fcMpa * b;
  const phiFlex = isAci ? 0.9 : phiS;
  const radTerm = d ** 2 - (2 * (factoredMomentKnm * 1e6)) / (phiFlex * denomA);

  let requiredSteelAreaMm2 = 0;
  if (radTerm > 0) {
    requiredSteelAreaMm2 = (denomA / fyMpa) * (d - Math.sqrt(radTerm));
  } else {
    // Section is compression-crushed/undersized
    requiredSteelAreaMm2 = (denomA / fyMpa) * d; // fallback indicates extreme demand
  }

  // Minimum flexural steel
  const minimumSteelAreaMm2 = isAci
    ? Math.max((0.25 * Math.sqrt(fcMpa)) / fyMpa, 1.4 / fyMpa) * b * d
    : ((0.2 * Math.sqrt(fcMpa)) / fyMpa) * b * h;

  const designSteelAreaMm2 = Math.max(requiredSteelAreaMm2, minimumSteelAreaMm2);

  // Bar selection & fit
  const singleBarAreaMm2 = (Math.PI * barDiameterMm ** 2) / 4;
  const numberOfBars = Math.max(2, Math.ceil(designSteelAreaMm2 / singleBarAreaMm2));
  const providedSteelAreaMm2 = numberOfBars * singleBarAreaMm2;

  // Clear spacing check
  const clearBarSpacingMm = (b - 2 * (coverMm + stirrupDiameterMm) - numberOfBars * barDiameterMm) / (numberOfBars - 1);
  const minClearSpacingMm = Math.max(barDiameterMm, 25.0, (4 / 3) * aggregateSizeMm);
  const fitsInSingleLayer = clearBarSpacingMm >= minClearSpacingMm;

  // Recalculate actual capacity with provided As
  const a = isAci
    ? (providedSteelAreaMm2 * fyMpa) / (0.85 * fcMpa * b)
    : (phiS * providedSteelAreaMm2 * fyMpa) / (alpha1 * phiC * fcMpa * b);
  const c = a / beta1;
  const ecu = isAci ? 0.003 : 0.0035;
  const tensionStrain = ecu * ((d - c) / c);

  // ACI phi transition vs CSA ductility check
  let actualPhiFlex = 0.9;
  if (isAci) {
    if (tensionStrain >= 0.005) {
      actualPhiFlex = 0.9;
    } else if (tensionStrain <= 0.002) {
      actualPhiFlex = 0.65;
    } else {
      actualPhiFlex = 0.65 + 0.25 * ((tensionStrain - 0.002) / (0.005 - 0.002));
    }
  }

  const isDuctile = isAci ? tensionStrain >= 0.005 : c / d <= 700 / (700 + fyMpa);

  const factoredMomentResistanceKnm = isAci
    ? (actualPhiFlex * providedSteelAreaMm2 * fyMpa * (d - a / 2)) / 1e6
    : (phiS * providedSteelAreaMm2 * fyMpa * (d - a / 2)) / 1e6;

  const flexuralUtilizationRatio = factoredMomentKnm / factoredMomentResistanceKnm;

  // Shear calculations
  let concreteShearResistanceKn = 0;
  let maxShearResistanceKn = 0;

  if (isAci) {
    const vcNominal = 0.17 * Math.sqrt(fcMpa) * b * d * 1e-3;
    concreteShearResistanceKn = phiV * vcNominal;
    const vnMax = (0.17 * Math.sqrt(fcMpa) + 0.66 * Math.sqrt(fcMpa)) * b * d * 1e-3;
    maxShearResistanceKn = phiV * vnMax;
  } else {
    const dv = Math.max(0.9 * d, 0.72 * h);
    concreteShearResistanceKn = phiC * 0.18 * Math.sqrt(fcMpa) * b * dv * 1e-3;
    maxShearResistanceKn = 0.25 * phiC * fcMpa * b * dv * 1e-3;
  }

  // Required stirrups (2 legs)
  const av = 2 * ((Math.PI * stirrupDiameterMm ** 2) / 4);
  let requiredStirrupSpacingMm = 600;
  const vuCrit = factoredShearCriticalKn;

  if (isAci) {
    if (vuCrit > concreteShearResistanceKn) {
      const vsReq = (vuCrit - concreteShearResistanceKn) / phiV; // kN
      requiredStirrupSpacingMm = (av * fytMpa * d) / (vsReq * 1e3);
    } else {
      requiredStirrupSpacingMm = 600;
    }
  } else {
    if (vuCrit > concreteShearResistanceKn) {
      const dv = Math.max(0.9 * d, 0.72 * h);
      const vsReq = (vuCrit - concreteShearResistanceKn) / phiS; // kN
      const cotTheta = 1.428; // theta = 35 deg
      requiredStirrupSpacingMm = (av * fytMpa * dv * cotTheta) / (vsReq * 1e3);
    } else {
      requiredStirrupSpacingMm = 600;
    }
  }

  const maxStirrupSpacingMm = isAci
    ? Math.min(d / 2, 600)
    : Math.min(0.7 * Math.max(0.9 * d, 0.72 * h), 600);

  const designatedStirrupSpacingMm = Math.max(
    50,
    Math.min(maxStirrupSpacingMm, Math.floor(requiredStirrupSpacingMm / 25) * 25)
  );

  const shearUtilizationRatio = factoredShearCriticalKn / maxShearResistanceKn;

  // Deflection (Bischoff formulation)
  const grossInertiaMm4 = (b * h ** 3) / 12;
  const crackingMomentKnm = (fr * grossInertiaMm4) / ((h / 2) * 1e6);

  // Cracked section neutral axis (kd)
  const nAs = modularRatio * providedSteelAreaMm2;
  const kd = (-nAs + Math.sqrt(nAs ** 2 + 2 * b * nAs * d)) / b;
  const crackedInertiaMm4 = (b * kd ** 3) / 3 + modularRatio * providedSteelAreaMm2 * (d - kd) ** 2;

  const serviceMomentKnm = (totalServiceLoadKnPerM * spanM ** 2) / 8;
  let effectiveInertiaMm4 = grossInertiaMm4;

  if (serviceMomentKnm > crackingMomentKnm) {
    const ratio = crackingMomentKnm / serviceMomentKnm;
    const bischoffDenom = 1 - ratio ** 2 * (1 - crackedInertiaMm4 / grossInertiaMm4);
    effectiveInertiaMm4 = Math.min(grossInertiaMm4, crackedInertiaMm4 / bischoffDenom);
  }

  // Immediate live load deflection
  const serviceLiveLoadDeflectionMm =
    (5 * serviceLiveLoadKnPerM * (spanM * 1000) ** 4) / (384 * ec * effectiveInertiaMm4);
  const deflectionLimitMm = (spanM * 1000) / deflectionLimitRatio;
  const deflectionUtilizationRatio = serviceLiveLoadDeflectionMm / deflectionLimitMm;

  // Governing evaluation
  const governingUtilizationRatio = Math.max(
    flexuralUtilizationRatio,
    shearUtilizationRatio,
    deflectionUtilizationRatio
  );

  let status: ConcreteBeamCandidateResult["status"] = "PASS";
  let recommendation = "Section satisfies all strength, bar fit, ductility, and serviceability checks.";

  if (!fitsInSingleLayer) {
    status = "FAIL_BAR_FIT";
    recommendation = `Required tension reinforcement (${numberOfBars}-#${barDiameterMm}) clear spacing (${clearBarSpacingMm.toFixed(
      1
    )} mm) is less than min (${minClearSpacingMm.toFixed(1)} mm). Increase beam width or bar diameter.`;
  } else if (!isDuctile) {
    status = "FAIL_DUCTILITY";
    recommendation = `Section is over-reinforced (${isAci ? `epsilon_t = ${tensionStrain.toFixed(4)} < 0.005` : `c/d = ${(c / d).toFixed(3)} exceeds limit`}). Increase beam depth to ensure ductile failure.`;
  } else if (flexuralUtilizationRatio > 1.0) {
    status = "FAIL_FLEXURE";
    recommendation = `Factored moment demand (${factoredMomentKnm.toFixed(1)} kN·m) exceeds capacity (${factoredMomentResistanceKnm.toFixed(
      1
    )} kN·m, D/C = ${flexuralUtilizationRatio.toFixed(2)}). Increase section depth.`;
  } else if (shearUtilizationRatio > 1.0) {
    status = "FAIL_SHEAR";
    recommendation = `Critical shear demand (${factoredShearCriticalKn.toFixed(1)} kN) exceeds maximum web capacity (${maxShearResistanceKn.toFixed(
      1
    )} kN, D/C = ${shearUtilizationRatio.toFixed(2)}). Increase beam width or depth.`;
  } else if (deflectionUtilizationRatio > 1.0) {
    status = "FAIL_DEFLECTION";
    recommendation = `Live load deflection (${serviceLiveLoadDeflectionMm.toFixed(1)} mm) exceeds L/${deflectionLimitRatio} limit (${deflectionLimitMm.toFixed(
      1
    )} mm, D/C = ${deflectionUtilizationRatio.toFixed(2)}). Increase beam depth for higher inertia.`;
  }

  return {
    id,
    label,
    spanM,
    tributaryWidthM,
    beamWidthMm: b,
    beamDepthMm: h,
    effectiveDepthMm: d,
    selfWeightKnPerM,
    serviceDeadLoadKnPerM,
    serviceLiveLoadKnPerM,
    totalServiceLoadKnPerM,
    factoredLoadKnPerM,
    factoredMomentKnm,
    factoredShearSupportKn,
    factoredShearCriticalKn,
    requiredSteelAreaMm2,
    minimumSteelAreaMm2,
    designSteelAreaMm2,
    numberOfBars,
    barDiameterMm,
    stirrupDiameterMm,
    providedSteelAreaMm2,
    clearBarSpacingMm,
    minClearSpacingMm,
    fitsInSingleLayer,
    compressionBlockDepthMm: a,
    neutralAxisDepthMm: c,
    tensionStrain,
    isDuctile,
    factoredMomentResistanceKnm,
    flexuralUtilizationRatio,
    concreteShearResistanceKn,
    maxShearResistanceKn,
    requiredStirrupSpacingMm,
    maxStirrupSpacingMm,
    designatedStirrupSpacingMm,
    shearUtilizationRatio,
    grossInertiaMm4,
    crackingMomentKnm,
    crackedNeutralAxisMm: kd,
    crackedInertiaMm4,
    effectiveInertiaMm4,
    serviceLiveLoadDeflectionMm,
    deflectionLimitMm,
    deflectionUtilizationRatio,
    governingUtilizationRatio,
    status,
    recommendation,
  };
}

/**
 * Executes full concrete beam selection table calculation across all candidates.
 */
export function calculateConcreteBeamSelectionTable(
  inputs: ConcreteBeamSelectionTableInputs
): ConcreteBeamSelectionTableOutput {
  validateConcreteBeamSelectionInputs(inputs);

  const isAci = inputs.standard === "ACI_318_19";
  const standardTitle = isAci
    ? "ACI 318-19 (Building Code Requirements for Structural Concrete)"
    : "CSA A23.3:19 (Design of Concrete Structures)";

  const loadFactors = isAci ? { dead: 1.2, live: 1.6 } : { dead: 1.25, live: 1.5 };
  const materialFactors = isAci
    ? { concrete: 0.9, steel: 1.0, shear: 0.75 }
    : { concrete: 0.65, steel: 0.85, shear: 1.0 };

  const ec = isAci ? 4700 * Math.sqrt(inputs.fcMpa) : 4500 * Math.sqrt(inputs.fcMpa);
  const fr = isAci ? 0.62 * Math.sqrt(inputs.fcMpa) : 0.6 * Math.sqrt(inputs.fcMpa);
  const modularRatio = 200000 / ec;

  const results: ConcreteBeamCandidateResult[] = inputs.candidates.map((candidate) =>
    calculateConcreteBeamCandidate(inputs, candidate)
  );

  const passCount = results.filter((r) => r.status === "PASS").length;
  const totalCandidates = results.length;

  const summary = `${passCount} of ${totalCandidates} beam candidates satisfy all factored strength (flexure & shear), single-layer rebar fit, tension ductility, and service deflection limits under ${inputs.standard}.`;

  return {
    standard: inputs.standard,
    standardTitle,
    loadFactors,
    materialFactors,
    elasticModulusConcreteMpa: ec,
    elasticModulusSteelMpa: 200000,
    modulusOfRuptureMpa: fr,
    modularRatio,
    results,
    passCount,
    totalCandidates,
    summary,
  };
}
