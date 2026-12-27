/**
 * Slab-on-Grade Analysis (Archive 2) Calculation Engine
 *
 * Implements concrete slab-on-grade structural analysis based on:
 *   1. ACI 360R-06 / ACI 360R-10 ("Design of Slabs-on-Ground", American Concrete Institute).
 *   2. PCA (Portland Cement Association, 1976 - "Slab Thickness Design for Industrial Concrete Floors on Grade", IS195.01D by Robert G. Packard).
 *   3. US Army TM 5-809-12 / Air Force Manual AFM 88-3 Chapter 15 ("Concrete Floor Slabs on Grade Subjected to Heavy Loads", 1987).
 *   4. M. Hetényi ("Beams on Elastic Foundations", University of Michigan Press).
 *   5. H.M. Westergaard (1926/1948) rigid pavement flexural formulations.
 *
 * Evaluates:
 *   - Case 1: Concentrated wheel / post loads (interior, edge, and corner flexure; bearing; punching shear;
 *             shrinkage/temperature reinforcement by subgrade drag; dowel bar joint load transfer and concrete bearing).
 *   - Case 2: Continuous wall line loads (Hetényi elastic foundation; allowable center and free-edge loads).
 *   - Case 3: Stationary uniform live loads (US Army TM 5-809-12 and PCA IS195.01D allowable loads and min thickness).
 *
 * Standard baseline workbook parity: GRDSLAB.xls
 */

export type ConcentratedLoadLocation = "interior" | "edge_circular" | "edge_semicircular" | "corner";

export type SlabOnGradeInput = {
  // Slab & Material Properties
  slabThicknessIn: number;           // t (in.)
  concreteStrengthPsi: number;       // f'c (psi)
  concreteUnitWeightPcf: number;     // wc (pcf), typically 145-150 pcf
  reinforcingYieldPsi: number;       // fy (psi), typically 60,000 psi
  subgradeModulusPci: number;        // k (pci), Westergaard subgrade modulus of reaction
  factorOfSafetyFlexure: number;     // FS (typically 1.5 - 2.0)

  // Concentrated Post / Wheel Load Case
  concentratedLoadLbs: number;       // P (lbs)
  contactAreaSqIn: number;           // Ac (in.^2)
  loadLocation: ConcentratedLoadLocation;

  // Joint and Dowel Details
  dowelDiameterIn: number;           // db (in.), e.g. 0.75 in. (3/4")
  dowelSpacingIn: number;            // s (in.), e.g. 12 in.
  jointWidthIn: number;              // z (in.), construction joint gap, e.g. 0.25 in.
  jointSpacingFt: number;            // L (ft), slab panel length between contraction/construction joints
  tempRangeDegF: number;             // Delta T (°F)
  frictionFactor: number;            // F (subgrade drag friction factor, typically 1.5 - 2.0)

  // Continuous Wall Load Case
  wallLoadPlf: number;               // P_wall (lb/ft)

  // Stationary Uniform Live Load Case
  uniformLiveLoadPsf: number;        // w_LL (psf)
};

export type SlabOnGradeResult = {
  // Material and Section Properties
  effectiveLoadRadiusAIn: number;      // a = sqrt(Ac / pi) (in.)
  elasticModulusEcPsi: number;         // Ec = 33 * wc^1.5 * sqrt(f'c) (psi)
  modulusOfRuptureMrPsi: number;       // MR = 9 * sqrt(f'c) (psi)
  poissonRatio: number;                // m = 0.15
  radiusOfStiffnessLrIn: number;       // Lr = (Ec * t^3 / (12 * (1 - m^2) * k))^0.25 (in.)
  equivalentRadiusBIn: number;         // b (in.) Westergaard equivalent radius

  // Concentrated Flexural Stress Check
  actualFlexuralStressPsi: number;     // fb (actual) (psi)
  actualFlexuralStressWestergaardPsi: number; // fb1 (Westergaard / Ref 1)
  actualFlexuralStressYoderPsi: number;       // fb2 (Yoder & Witczak / Ref 2)
  allowableFlexuralStressPsi: number;  // Fb(allow) = MR / FS (psi)
  flexuralRatio: number;               // fb / Fb(allow)
  flexuralVerdict: "PASS" | "FAIL";

  // Concentrated Bearing Stress Check
  actualBearingStressPsi: number;      // fp = P / Ac (psi)
  allowableBearingStressPsi: number;   // Fp(allow) = 4.2*MR (interior) or 2.1*MR (edge/corner)
  bearingRatio: number;
  bearingVerdict: "PASS" | "FAIL";

  // Concentrated Punching Shear Stress Check
  criticalPerimeterBoIn: number;       // bo = 4 * sqrt(Ac) (in.)
  actualPunchingShearPsi: number;      // fv (actual) (psi)
  allowablePunchingShearPsi: number;   // Fv(allow) = 0.27 * MR (psi)
  punchingShearRatio: number;
  punchingShearVerdict: "PASS" | "FAIL";

  // Shrinkage & Temperature Reinforcement (Subgrade Drag Theory)
  slabWeightPsf: number;               // W = wc * (t / 12) (psf)
  reinfAllowableStressPsi: number;     // fs = 0.75 * fy (psi)
  requiredAsSqInPerFt: number;         // As = F * L * W / (2 * fs) (in.^2/ft)

  // Dowel Bar Load Transfer at Joint
  applicableDistanceLeIn: number;      // Le = 1.0 * Lr (in.)
  effectiveDowelsNe: number;           // Ne = 1.0 + 2 * sum(1 - d_i / Le)
  jointTransferredLoadPtLbs: number;   // Pt = 0.50 * P (lbs)
  criticalDowelLoadPcLbs: number;      // Pc = Pt / Ne (lbs)
  dowelInertiaIbIn4: number;           // Ib = pi * db^4 / 64 (in.^4)
  relativeBarStiffnessBetaInInv: number; // beta = (kc * db / (4 * Eb * Ib))^0.25 (in.^-1)
  actualDowelBearingPsi: number;       // fd(actual) (psi)
  allowableDowelBearingPsi: number;    // Fd(allow) = (4 - db)/3 * f'c (psi)
  dowelBearingRatio: number;
  dowelBearingVerdict: "PASS" | "FAIL";

  // Continuous Wall Load Results
  wallSectionModulusSIn3PerFt: number; // S = b * t^2 / 6 (in.^3/ft)
  wallMomentOfInertiaIIn4PerFt: number;// I = b * t^3 / 12 (in.^4/ft)
  wallStiffnessFactorLambdaInInv: number; // lambda = (k * b / (4 * Ec * I))^0.25 (in.^-1)
  hetenyiCoefficientBlx: number;       // Blx = 0.3224
  allowableWallLoadCenterPlf: number;  // Pc = 4 * Fb * S * lambda (lb/ft)
  allowableWallLoadEdgePlf: number;    // Pe = Fb * S * lambda / Blx (lb/ft)
  wallLoadRatioCenter: number;         // P_wall / Pc
  wallLoadRatioEdge: number;           // P_wall / Pe
  wallLoadVerdict: "PASS" | "FAIL";

  // Stationary Uniform Live Load Results
  criticalAisleWidthWcrFt: number;     // Wcr = (2.209 * Lr) / 12 (ft)
  allowableUniformLoadRef1Psf: number; // wLL(allow) Ref 1 (US Army TM 5-809-12) (psf)
  allowableUniformLoadRef2Psf: number; // wLL(allow) Ref 2 (Packard / PCA IS195.01D) (psf)
  minSlabThicknessRef1In: number;      // t(min) Ref 1 (in.)
  minSlabThicknessRef2In: number;      // t(min) Ref 2 (in.)
  uniformLoadRatioRef1: number;        // wLL / wLL(allow)1
  uniformLoadRatioRef2: number;        // wLL / wLL(allow)2
  uniformLoadVerdict: "PASS" | "FAIL";

  // Overall Verdict & Diagnostic Disclosures
  overallVerdict: "PASS" | "FAIL";
  governingRatio: number;
  warnings: string[];
};

export const DEFAULT_SLAB_ON_GRADE_INPUT: SlabOnGradeInput = {
  slabThicknessIn: 8.0,
  concreteStrengthPsi: 5000.0,
  concreteUnitWeightPcf: 150.0,
  reinforcingYieldPsi: 60000.0,
  subgradeModulusPci: 100.0,
  factorOfSafetyFlexure: 2.0,
  concentratedLoadLbs: 12500.0,
  contactAreaSqIn: 114.0,
  loadLocation: "interior",
  dowelDiameterIn: 0.75,
  dowelSpacingIn: 12.0,
  jointWidthIn: 0.25,
  jointSpacingFt: 20.0,
  tempRangeDegF: 50.0,
  frictionFactor: 1.5,
  wallLoadPlf: 800.0,
  uniformLiveLoadPsf: 850.0,
};

export type StandardVehiclePreset = {
  id: string;
  name: string;
  category: "AASHTO" | "Forklift";
  axleLoadLbs: number;
  wheelLoadLbs: number;
  contactAreaSqIn: number;
  description: string;
};

export const STANDARD_VEHICLE_PRESETS: readonly StandardVehiclePreset[] = [
  {
    id: "H-10",
    name: "AASHTO H-10 Highway Truck",
    category: "AASHTO",
    axleLoadLbs: 16000,
    wheelLoadLbs: 8000,
    contactAreaSqIn: 80,
    description: "Standard AASHTO H-10 10-ton single rear axle loading (8,000 lb wheel).",
  },
  {
    id: "H-15",
    name: "AASHTO H-15 / HS-15 Highway Truck",
    category: "AASHTO",
    axleLoadLbs: 24000,
    wheelLoadLbs: 12000,
    contactAreaSqIn: 120,
    description: "Standard AASHTO H-15 15-ton rear axle loading (12,000 lb wheel).",
  },
  {
    id: "H-20",
    name: "AASHTO H-20 / HS-20 Highway Truck",
    category: "AASHTO",
    axleLoadLbs: 32000,
    wheelLoadLbs: 16000,
    contactAreaSqIn: 160,
    description: "Standard AASHTO H-20 20-ton design vehicle rear axle loading (16,000 lb wheel).",
  },
  {
    id: "H-25",
    name: "AASHTO H-25 / HS-25 Highway Truck",
    category: "AASHTO",
    axleLoadLbs: 40000,
    wheelLoadLbs: 20000,
    contactAreaSqIn: 200,
    description: "Standard AASHTO H-25 heavy interstate vehicle rear axle loading (20,000 lb wheel).",
  },
  {
    id: "FL-4K",
    name: "4,000 lb Capacity Cushion-Tire Forklift",
    category: "Forklift",
    axleLoadLbs: 10400,
    wheelLoadLbs: 5200,
    contactAreaSqIn: 48,
    description: "Typical industrial solid/cushion tire 4,000 lb rated lift truck (drive axle load ~10.4 kips).",
  },
  {
    id: "FL-10K",
    name: "10,000 lb Capacity Pneumatic-Tire Forklift",
    category: "Forklift",
    axleLoadLbs: 24500,
    wheelLoadLbs: 12250,
    contactAreaSqIn: 110,
    description: "Heavy yard/warehouse pneumatic forklift carrying rated 10 kip payload (drive axle ~24.5 kips).",
  },
];

/**
 * Validates inputs to ensure physical realism, code compliance boundaries, and finite numbers.
 */
export function validateSlabOnGradeInput(input: SlabOnGradeInput): string[] {
  const errors: string[] = [];

  if (!Number.isFinite(input.slabThicknessIn) || input.slabThicknessIn < 3.0 || input.slabThicknessIn > 36.0) {
    errors.push("Slab thickness t must be between 3.0 in. and 36.0 in.");
  }
  if (!Number.isFinite(input.concreteStrengthPsi) || input.concreteStrengthPsi < 2000 || input.concreteStrengthPsi > 12000) {
    errors.push("Concrete compressive strength f'c must be between 2,000 psi and 12,000 psi.");
  }
  if (!Number.isFinite(input.concreteUnitWeightPcf) || input.concreteUnitWeightPcf < 100 || input.concreteUnitWeightPcf > 180) {
    errors.push("Concrete unit weight wc must be between 100 pcf and 180 pcf.");
  }
  if (!Number.isFinite(input.reinforcingYieldPsi) || input.reinforcingYieldPsi < 30000 || input.reinforcingYieldPsi > 100000) {
    errors.push("Reinforcing steel yield strength fy must be between 30,000 psi and 100,000 psi.");
  }
  if (!Number.isFinite(input.subgradeModulusPci) || input.subgradeModulusPci < 20 || input.subgradeModulusPci > 1000) {
    errors.push("Westergaard subgrade modulus k must be between 20 pci and 1,000 pci.");
  }
  if (!Number.isFinite(input.factorOfSafetyFlexure) || input.factorOfSafetyFlexure < 1.0 || input.factorOfSafetyFlexure > 10.0) {
    errors.push("Flexural factor of safety FS must be between 1.0 and 10.0.");
  }
  if (!Number.isFinite(input.concentratedLoadLbs) || input.concentratedLoadLbs < 0 || input.concentratedLoadLbs > 500000) {
    errors.push("Concentrated load P must be non-negative and <= 500,000 lbs.");
  }
  if (!Number.isFinite(input.contactAreaSqIn) || input.contactAreaSqIn < 1.0 || input.contactAreaSqIn > 5000) {
    errors.push("Contact area Ac must be between 1.0 in.^2 and 5,000 in.^2.");
  }
  if (!Number.isFinite(input.dowelDiameterIn) || input.dowelDiameterIn < 0.375 || input.dowelDiameterIn > 2.5) {
    errors.push("Dowel bar diameter db must be between 0.375 in. (3/8\") and 2.5 in.");
  }
  if (!Number.isFinite(input.dowelSpacingIn) || input.dowelSpacingIn < 4.0 || input.dowelSpacingIn > 48.0) {
    errors.push("Dowel bar spacing s must be between 4.0 in. and 48.0 in.");
  }
  if (!Number.isFinite(input.jointWidthIn) || input.jointWidthIn < 0 || input.jointWidthIn > 2.0) {
    errors.push("Construction joint gap z must be between 0 and 2.0 in.");
  }
  if (!Number.isFinite(input.jointSpacingFt) || input.jointSpacingFt < 3.0 || input.jointSpacingFt > 100.0) {
    errors.push("Joint spacing L must be between 3.0 ft and 100.0 ft.");
  }
  if (!Number.isFinite(input.tempRangeDegF) || input.tempRangeDegF < 0 || input.tempRangeDegF > 150.0) {
    errors.push("Temperature variation Delta T must be between 0 °F and 150 °F.");
  }
  if (!Number.isFinite(input.frictionFactor) || input.frictionFactor < 0.5 || input.frictionFactor > 5.0) {
    errors.push("Subgrade drag friction factor F must be between 0.5 and 5.0.");
  }
  if (!Number.isFinite(input.wallLoadPlf) || input.wallLoadPlf < 0 || input.wallLoadPlf > 100000) {
    errors.push("Wall line load must be non-negative and <= 100,000 lb/ft.");
  }
  if (!Number.isFinite(input.uniformLiveLoadPsf) || input.uniformLiveLoadPsf < 0 || input.uniformLiveLoadPsf > 10000) {
    errors.push("Uniform live load must be non-negative and <= 10,000 psf.");
  }

  return errors;
}

/**
 * Calculates concrete slab-on-grade flexural, bearing, punching, drag, dowel, wall, and uniform capacities.
 */
export function calculateSlabOnGrade(input: SlabOnGradeInput): SlabOnGradeResult {
  const errors = validateSlabOnGradeInput(input);
  if (errors.length > 0) {
    throw new Error(`Invalid Slab-on-Grade input parameters:\n${errors.join("\n")}`);
  }

  const warnings: string[] = [];

  const t = input.slabThicknessIn;
  const fc = input.concreteStrengthPsi;
  const wc = input.concreteUnitWeightPcf;
  const fy = input.reinforcingYieldPsi;
  const k = input.subgradeModulusPci;
  const FS = input.factorOfSafetyFlexure;
  const P = input.concentratedLoadLbs;
  const Ac = input.contactAreaSqIn;
  const db = input.dowelDiameterIn;
  const s = input.dowelSpacingIn;
  const z = input.jointWidthIn;
  const L = input.jointSpacingFt;
  const F = input.frictionFactor;

  // 1. Material and Elastic Properties
  const effectiveLoadRadiusAIn = Math.sqrt(Ac / Math.PI);
  const elasticModulusEcPsi = 33 * Math.pow(wc, 1.5) * Math.sqrt(fc);
  const modulusOfRuptureMrPsi = 9.0 * Math.sqrt(fc);
  const poissonRatio = 0.15;

  // Radius of relative stiffness Lr = [Ec * t^3 / (12 * (1 - m^2) * k)]^0.25
  const radiusOfStiffnessLrIn = Math.pow(
    (elasticModulusEcPsi * Math.pow(t, 3)) / (12.0 * (1.0 - Math.pow(poissonRatio, 2)) * k),
    0.25
  );

  // Westergaard Equivalent Radius b
  let equivalentRadiusBIn: number;
  if (effectiveLoadRadiusAIn < 1.724 * t) {
    equivalentRadiusBIn = Math.sqrt(1.6 * Math.pow(effectiveLoadRadiusAIn, 2) + Math.pow(t, 2)) - 0.675 * t;
  } else {
    equivalentRadiusBIn = effectiveLoadRadiusAIn;
  }

  // 2. Concentrated Load Flexural Stress Analysis
  // Ref 1: Westergaard (Univ of Minnesota) formula for interior load
  const fb_westergaard =
    ((3.0 * P * (1.0 + poissonRatio)) / (2.0 * Math.PI * Math.pow(t, 2))) *
    (Math.log(radiusOfStiffnessLrIn / equivalentRadiusBIn) + 0.6159);

  // Ref 2: Yoder & Witczak (1975) / PCA IS195.01D formula for interior load
  const fb_yoder =
    ((0.316 * P) / Math.pow(t, 2)) *
    (4.0 * Math.log10(radiusOfStiffnessLrIn / equivalentRadiusBIn) + 1.069);

  // Corner load (Ref 1):
  const a_over_Lr = effectiveLoadRadiusAIn / radiusOfStiffnessLrIn;
  const fb_corner = ((3.0 * P) / Math.pow(t, 2)) * (1.0 - Math.pow(1.772 * a_over_Lr, 0.72));

  // Edge load (circular contact area, Ref 1):
  const fb_edge_circ =
    ((3.0 * (1.0 + poissonRatio) * P) / (Math.PI * (3.0 + poissonRatio) * Math.pow(t, 2))) *
    (Math.log((elasticModulusEcPsi * Math.pow(t, 3)) / (100.0 * k * Math.pow(effectiveLoadRadiusAIn, 4))) +
      1.84 -
      (4.0 * poissonRatio) / 3.0 +
      (1.0 - poissonRatio) / 2.0 +
      (1.18 * (1.0 + 2.0 * poissonRatio) * effectiveLoadRadiusAIn) / radiusOfStiffnessLrIn);

  // Edge load (semi-circular contact area, Ref 1):
  const fb_edge_semicirc =
    ((3.0 * (1.0 + poissonRatio) * P) / (Math.PI * (3.0 + poissonRatio) * Math.pow(t, 2))) *
    (Math.log((elasticModulusEcPsi * Math.pow(t, 3)) / (100.0 * k * Math.pow(effectiveLoadRadiusAIn, 4))) +
      3.84 -
      (4.0 * poissonRatio) / 3.0 +
      ((1.0 + 2.0 * poissonRatio) * effectiveLoadRadiusAIn) / (2.0 * radiusOfStiffnessLrIn));

  let actualFlexuralStressPsi: number;
  if (input.loadLocation === "edge_circular") {
    actualFlexuralStressPsi = fb_edge_circ;
  } else if (input.loadLocation === "edge_semicircular") {
    actualFlexuralStressPsi = fb_edge_semicirc;
  } else if (input.loadLocation === "corner") {
    actualFlexuralStressPsi = fb_corner;
  } else {
    // default interior: workbook baseline evaluates Westergaard fb1
    actualFlexuralStressPsi = fb_westergaard;
  }

  const allowableFlexuralStressPsi = modulusOfRuptureMrPsi / FS;
  const flexuralRatio = allowableFlexuralStressPsi > 0 ? actualFlexuralStressPsi / allowableFlexuralStressPsi : 0;
  const flexuralVerdict: "PASS" | "FAIL" = flexuralRatio <= 1.0 ? "PASS" : "FAIL";

  // 3. Concentrated Load Bearing Stress Check
  const actualBearingStressPsi = P / Ac;
  const allowableBearingStressPsi =
    input.loadLocation === "interior" ? 4.2 * modulusOfRuptureMrPsi : 2.1 * modulusOfRuptureMrPsi;
  const bearingRatio = allowableBearingStressPsi > 0 ? actualBearingStressPsi / allowableBearingStressPsi : 0;
  const bearingVerdict: "PASS" | "FAIL" = bearingRatio <= 1.0 ? "PASS" : "FAIL";

  // 4. Punching Shear Stress Check
  const criticalPerimeterBoIn = 4.0 * Math.sqrt(Ac);
  let actualPunchingShearPsi: number;
  if (input.loadLocation === "edge_circular" || input.loadLocation === "edge_semicircular") {
    actualPunchingShearPsi = P / (t * (0.75 * criticalPerimeterBoIn + 2.0 * t));
  } else if (input.loadLocation === "corner") {
    actualPunchingShearPsi = P / (t * (0.5 * criticalPerimeterBoIn + t));
  } else {
    // Interior load condition
    actualPunchingShearPsi = P / (t * (criticalPerimeterBoIn + 4.0 * t));
  }
  const allowablePunchingShearPsi = 0.27 * modulusOfRuptureMrPsi;
  const punchingShearRatio = allowablePunchingShearPsi > 0 ? actualPunchingShearPsi / allowablePunchingShearPsi : 0;
  const punchingShearVerdict: "PASS" | "FAIL" = punchingShearRatio <= 1.0 ? "PASS" : "FAIL";

  // 5. Shrinkage & Temperature Reinforcement (Subgrade Drag Theory)
  const slabWeightPsf = wc * (t / 12.0);
  const reinfAllowableStressPsi = 0.75 * fy;
  const requiredAsSqInPerFt = (F * L * slabWeightPsf) / (2.0 * reinfAllowableStressPsi);

  // 6. Dowel Bar Load Transfer at Joint
  const applicableDistanceLeIn = 1.0 * radiusOfStiffnessLrIn;
  const numDowelsEachSide = Math.floor(applicableDistanceLeIn / s);
  let sumDowelDamp = 0;
  for (let n = 1; n <= numDowelsEachSide; n++) {
    const dist = n * s;
    if (dist < applicableDistanceLeIn) {
      sumDowelDamp += 1.0 - dist / applicableDistanceLeIn;
    }
  }
  const effectiveDowelsNe = 1.0 + 2.0 * sumDowelDamp;
  const jointTransferredLoadPtLbs = 0.5 * P;
  const criticalDowelLoadPcLbs = effectiveDowelsNe > 0 ? jointTransferredLoadPtLbs / effectiveDowelsNe : 0;

  const dowelInertiaIbIn4 = (Math.PI * Math.pow(db, 4)) / 64.0;
  const concreteModulusOfDowelSupportKc = 1500000.0; // kc = 1.5 x 10^6 psi
  const steelModulusOfElasticityEb = 29000000.0;    // Eb = 29 x 10^6 psi

  const relativeBarStiffnessBetaInInv = Math.pow(
    (concreteModulusOfDowelSupportKc * db) / (4.0 * steelModulusOfElasticityEb * dowelInertiaIbIn4),
    0.25
  );

  // Dowel bearing stress on concrete: fd = kc * [Pc * (2 + beta * z) / (4 * beta^3 * Eb * Ib)]
  const denom = 4.0 * Math.pow(relativeBarStiffnessBetaInInv, 3) * steelModulusOfElasticityEb * dowelInertiaIbIn4;
  const actualDowelBearingPsi =
    denom > 0
      ? concreteModulusOfDowelSupportKc *
        ((criticalDowelLoadPcLbs * (2.0 + relativeBarStiffnessBetaInInv * z)) / denom)
      : 0;

  // ACI 360R allowable dowel bearing stress: Fd(allow) = [(4 - db) / 3] * f'c
  const allowableDowelBearingPsi = ((4.0 - db) / 3.0) * fc;
  const dowelBearingRatio = allowableDowelBearingPsi > 0 ? actualDowelBearingPsi / allowableDowelBearingPsi : 0;
  const dowelBearingVerdict: "PASS" | "FAIL" = dowelBearingRatio <= 1.0 ? "PASS" : "FAIL";

  // 7. Continuous Wall Line Load (Hetényi Elastic Foundation)
  const wallWidthB = 12.0; // 12 in. strip per foot of wall
  const wallSectionModulusSIn3PerFt = (wallWidthB * Math.pow(t, 2)) / 6.0;
  const wallMomentOfInertiaIIn4PerFt = (wallWidthB * Math.pow(t, 3)) / 12.0;
  const Ec_wall = 57000.0 * Math.sqrt(fc); // US Army TM 5-809-12 uses 57000 * sqrt(f'c)
  const wallStiffnessFactorLambdaInInv = Math.pow(
    (k * wallWidthB) / (4.0 * Ec_wall * wallMomentOfInertiaIIn4PerFt),
    0.25
  );
  const hetenyiCoefficientBlx = 0.3224; // Hetényi maximum moment factor at free edge
  const Fb_wall = 1.6 * Math.sqrt(fc);  // Recommended in TM 5-809-12 / AFM 88-3

  const allowableWallLoadCenterPlf = 4.0 * Fb_wall * wallSectionModulusSIn3PerFt * wallStiffnessFactorLambdaInInv;
  const allowableWallLoadEdgePlf =
    (Fb_wall * wallSectionModulusSIn3PerFt * wallStiffnessFactorLambdaInInv) / hetenyiCoefficientBlx;

  const wallLoadRatioCenter = allowableWallLoadCenterPlf > 0 ? input.wallLoadPlf / allowableWallLoadCenterPlf : 0;
  const wallLoadRatioEdge = allowableWallLoadEdgePlf > 0 ? input.wallLoadPlf / allowableWallLoadEdgePlf : 0;
  const wallLoadVerdict: "PASS" | "FAIL" =
    wallLoadRatioCenter <= 1.0 && wallLoadRatioEdge <= 1.0 ? "PASS" : "FAIL";

  // 8. Stationary Uniform Distributed Live Load (PCA / US Army)
  const Ec_unif = 57000.0 * Math.sqrt(fc);
  const Lr_unif = Math.pow(
    (Ec_unif * Math.pow(t, 3)) / (12.0 * (1.0 - Math.pow(poissonRatio, 2)) * k),
    0.25
  );
  const criticalAisleWidthWcrFt = (2.209 * Lr_unif) / 12.0; // ACI 360R-06 Appendix 2
  const Fb_unif = modulusOfRuptureMrPsi / FS;

  // Ref 1 (US Army TM 5-809-12): wLL(allow) = 257.876 * Fb * sqrt(k * t / Ec)
  const allowableUniformLoadRef1Psf = 257.876 * Fb_unif * Math.sqrt((k * t) / Ec_unif);

  // Ref 2 (Packard / PCA IS195.01D): wLL(allow) = 0.123 * Fb * sqrt(k * t)
  const allowableUniformLoadRef2Psf = 0.123 * Fb_unif * Math.sqrt(k * t);

  // Minimum required thickness for applied uniform live load
  const minSlabThicknessRef1In =
    Fb_unif > 0 ? (Ec_unif * Math.pow(input.uniformLiveLoadPsf / (257.876 * Fb_unif), 2)) / k : 0;
  const minSlabThicknessRef2In =
    Fb_unif > 0 ? Math.pow(input.uniformLiveLoadPsf / (0.123 * Fb_unif), 2) / k : 0;

  const uniformLoadRatioRef1 =
    allowableUniformLoadRef1Psf > 0 ? input.uniformLiveLoadPsf / allowableUniformLoadRef1Psf : 0;
  const uniformLoadRatioRef2 =
    allowableUniformLoadRef2Psf > 0 ? input.uniformLiveLoadPsf / allowableUniformLoadRef2Psf : 0;
  const uniformLoadVerdict: "PASS" | "FAIL" =
    uniformLoadRatioRef1 <= 1.0 && uniformLoadRatioRef2 <= 1.0 ? "PASS" : "FAIL";

  // Overall Governing Ratio & Verdict
  const governingRatio = Math.max(
    flexuralRatio,
    bearingRatio,
    punchingShearRatio,
    dowelBearingRatio,
    wallLoadRatioCenter,
    wallLoadRatioEdge,
    uniformLoadRatioRef1,
    uniformLoadRatioRef2
  );
  const overallVerdict: "PASS" | "FAIL" = governingRatio <= 1.0 ? "PASS" : "FAIL";

  if (flexuralRatio > 1.0) {
    warnings.push(
      `Flexural tensile stress (${actualFlexuralStressPsi.toFixed(1)} psi) exceeds allowable bending stress (${allowableFlexuralStressPsi.toFixed(1)} psi) by ${((flexuralRatio - 1) * 100).toFixed(1)}%. Increase slab thickness or subgrade reaction modulus k.`
    );
  }
  if (bearingRatio > 1.0) {
    warnings.push(
      `Bearing stress on concrete surface (${actualBearingStressPsi.toFixed(1)} psi) exceeds allowable bearing limit (${allowableBearingStressPsi.toFixed(1)} psi). Enlarge base plate / contact area.`
    );
  }
  if (punchingShearRatio > 1.0) {
    warnings.push(
      `Punching shear stress (${actualPunchingShearPsi.toFixed(1)} psi) exceeds allowable shear resistance (${allowablePunchingShearPsi.toFixed(1)} psi). Thicken slab or increase contact perimeter.`
    );
  }
  if (dowelBearingRatio > 1.0) {
    warnings.push(
      `Dowel bar bearing stress on concrete (${actualDowelBearingPsi.toFixed(1)} psi) exceeds allowable dowel bearing limit (${allowableDowelBearingPsi.toFixed(1)} psi) per ACI 360R. Increase dowel diameter db or decrease dowel spacing s.`
    );
  }
  if (wallLoadRatioCenter > 1.0 || wallLoadRatioEdge > 1.0) {
    warnings.push(
      `Continuous wall line load (${input.wallLoadPlf.toFixed(0)} lb/ft) exceeds allowable capacity (Center: ${allowableWallLoadCenterPlf.toFixed(0)} lb/ft, Edge: ${allowableWallLoadEdgePlf.toFixed(0)} lb/ft) on elastic foundation.`
    );
  }
  if (uniformLoadRatioRef1 > 1.0 || uniformLoadRatioRef2 > 1.0) {
    warnings.push(
      `Stationary uniform live load (${input.uniformLiveLoadPsf.toFixed(0)} psf) exceeds allowable uniform capacity (PCA: ${allowableUniformLoadRef2Psf.toFixed(0)} psf, US Army: ${allowableUniformLoadRef1Psf.toFixed(0)} psf). Required minimum thickness is ${Math.max(minSlabThicknessRef1In, minSlabThicknessRef2In).toFixed(2)} in.`
    );
  }
  if (t < 5.0) {
    warnings.push(
      "Slab thickness is under 5.0 inches. ACI 360R recommends a minimum 5-inch to 6-inch thickness for heavy wheeled vehicular traffic."
    );
  }

  return {
    effectiveLoadRadiusAIn,
    elasticModulusEcPsi,
    modulusOfRuptureMrPsi,
    poissonRatio,
    radiusOfStiffnessLrIn,
    equivalentRadiusBIn,
    actualFlexuralStressPsi,
    actualFlexuralStressWestergaardPsi: fb_westergaard,
    actualFlexuralStressYoderPsi: fb_yoder,
    allowableFlexuralStressPsi,
    flexuralRatio,
    flexuralVerdict,
    actualBearingStressPsi,
    allowableBearingStressPsi,
    bearingRatio,
    bearingVerdict,
    criticalPerimeterBoIn,
    actualPunchingShearPsi,
    allowablePunchingShearPsi,
    punchingShearRatio,
    punchingShearVerdict,
    slabWeightPsf,
    reinfAllowableStressPsi,
    requiredAsSqInPerFt,
    applicableDistanceLeIn,
    effectiveDowelsNe,
    jointTransferredLoadPtLbs,
    criticalDowelLoadPcLbs,
    dowelInertiaIbIn4,
    relativeBarStiffnessBetaInInv,
    actualDowelBearingPsi,
    allowableDowelBearingPsi,
    dowelBearingRatio,
    dowelBearingVerdict,
    wallSectionModulusSIn3PerFt,
    wallMomentOfInertiaIIn4PerFt,
    wallStiffnessFactorLambdaInInv,
    hetenyiCoefficientBlx,
    allowableWallLoadCenterPlf,
    allowableWallLoadEdgePlf,
    wallLoadRatioCenter,
    wallLoadRatioEdge,
    wallLoadVerdict,
    criticalAisleWidthWcrFt,
    allowableUniformLoadRef1Psf,
    allowableUniformLoadRef2Psf,
    minSlabThicknessRef1In,
    minSlabThicknessRef2In,
    uniformLoadRatioRef1,
    uniformLoadRatioRef2,
    uniformLoadVerdict,
    overallVerdict,
    governingRatio,
    warnings,
  };
}
