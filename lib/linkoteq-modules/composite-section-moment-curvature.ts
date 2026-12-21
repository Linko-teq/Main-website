/**
 * LINKOTEQ — Autonomous Module Factory
 * Composite Section Moment–Curvature Calculation Engine
 *
 * Evaluates the nonlinear moment–curvature (M-phi) flexural response, cracked section
 * mechanics, ductility, and flexural rigidity (EI) of composite reinforced and prestressed
 * concrete sections per ACI 318-19 (Chapters 9, 20, 22), CSA A23.3:19 (Clauses 9, 10, 18),
 * and classical fiber discretization mechanics (Popovics / Hognestad concrete, bilinear
 * strain-hardening rebar, and Mattock / Ramberg-Osgood power-law prestress tendon).
 *
 * Key Capabilities:
 * - Flanged composite T-beam and I-girder cross-sections with distinct slab and girder concrete strengths.
 * - Non-prestressed mild tension/compression reinforcement and low-relaxation prestressing tendons.
 * - Layered fiber slice integration across section depth for accurate nonlinear strain compatibility.
 * - Complete moment-curvature (M-phi) response curve up to ultimate concrete crushing strain.
 * - Automatic identification of key milestones: cracking (Mcr, phi_cr), steel yield (My, phi_y),
 *   nominal peak capacity (Mn, phi_n), and ultimate limit state (Mu, phi_u).
 * - Curvature ductility ratio mu_phi = phi_u / phi_y and ductility classification.
 * - Transformed uncracked properties, cracked neutral axis, and secant flexural rigidity (EI).
 * - Standard engineering presets: Precast Bridge Girder with Slab, Monolithic T-Beam, Prestressed Hollowcore with Topping, and Pure Rectangular RC Benchmark.
 */

export type CompositeStandard = "ACI_318_19" | "CSA_A23_3_19";
export type ConcreteConstitutiveModel = "HOGNESTAD" | "POPOVICS";
export type DuctilityClassification = "BRITTLE" | "LOW_DUCTILITY" | "MODERATE_DUCTILITY" | "HIGH_DUCTILITY";

export interface CompositeSectionMomentCurvatureInput {
  standard: CompositeStandard;

  /** Width of composite slab or top flange bf [mm] (e.g. 1000 mm) */
  flangeWidthMm: number;

  /** Thickness of composite slab or top flange hf [mm] (e.g. 150 mm) */
  flangeThicknessMm: number;

  /** Width of precast beam or stem bw [mm] (e.g. 350 mm) */
  webWidthMm: number;

  /** Total composite section depth h [mm] (e.g. 800 mm) */
  totalDepthMm: number;

  /** Specified compressive strength of topping/slab concrete f'c,slab [MPa] (e.g. 30 MPa) */
  slabConcreteStrengthMpa: number;

  /** Specified compressive strength of girder/stem concrete f'c,girder [MPa] (e.g. 45 MPa) */
  girderConcreteStrengthMpa: number;

  /** Concrete nonlinear constitutive model */
  concreteModel: ConcreteConstitutiveModel;

  /** Mild tension reinforcement area As [mm²] (e.g. 1600 mm²) */
  tensionRebarAreaMm2: number;

  /** Depth from top fiber to centroid of mild tension steel ds [mm] (e.g. 730 mm) */
  tensionRebarDepthMm: number;

  /** Mild compression reinforcement area A's [mm²] (e.g. 400 mm², 0 if none) */
  compressionRebarAreaMm2: number;

  /** Depth from top fiber to centroid of compression steel d's [mm] (e.g. 60 mm) */
  compressionRebarDepthMm: number;

  /** Yield strength of mild reinforcement fy [MPa] (e.g. 400 MPa) */
  rebarYieldStrengthMpa: number;

  /** Modulus of elasticity of mild reinforcement Es [MPa] (e.g. 200,000 MPa) */
  rebarModulusMpa: number;

  /** Post-yield strain hardening ratio (Esh / Es, e.g. 0.01) */
  rebarHardeningRatio?: number;

  /** Prestressing tendon area Ap [mm²] (0 if non-prestressed, e.g. 1120 mm²) */
  tendonAreaMm2: number;

  /** Depth from top fiber to centroid of prestressing tendons dp [mm] (e.g. 710 mm) */
  tendonDepthMm: number;

  /** Ultimate tensile strength of prestressing tendons fpu [MPa] (e.g. 1860 MPa) */
  tendonUltimateStrengthMpa: number;

  /** Effective prestress stress after all losses fpe [MPa] (e.g. 1100 MPa) */
  tendonEffectivePrestressMpa: number;

  /** Modulus of elasticity of prestress tendons Ep [MPa] (e.g. 195,000 MPa) */
  tendonModulusMpa: number;

  /** Applied axial force P [kN] (compression positive, default 0 for pure flexure) */
  axialLoadKn?: number;

  /** Number of depth discretization fiber layers (default 100, min 20, max 200) */
  fiberLayers?: number;

  /** Number of curvature calculation increments (default 40, min 15, max 80) */
  curvatureSteps?: number;
}

export interface MomentCurvaturePoint {
  curvatureRadM: number;
  momentKnM: number;
  neutralAxisDepthMm: number;
  topConcreteStrain: number;
  tensionSteelStrain: number;
  compressionSteelStrain: number;
  tendonStressMpa: number;
  secantEIKnM2: number;
  isCracked: boolean;
  isYielded: boolean;
}

export interface MilestoneState {
  momentKnM: number;
  curvatureRadM: number;
  neutralAxisDepthMm: number;
  secantEIKnM2: number;
}

export interface CompositeSectionProperties {
  grossAreaMm2: number;
  grossCentroidFromTopMm: number;
  grossMomentOfInertiaMm4: number;
  topSectionModulusMm3: number;
  bottomSectionModulusMm3: number;
  slabModulusEcMpa: number;
  girderModulusEcMpa: number;
  modularRatio: number;
  girderRuptureModulusMpa: number;
  crackingMomentKnM: number;
  crackingCurvatureRadM: number;
}

export interface CompositeSectionMomentCurvatureResult {
  standard: CompositeStandard;
  properties: CompositeSectionProperties;
  milestones: {
    cracking: MilestoneState;
    yield: MilestoneState | null;
    peakNominal: MilestoneState;
    ultimate: MilestoneState;
  };
  curvatureDuctility: number;
  ductilityClassification: DuctilityClassification;
  isDuctileSection: boolean;
  curve: MomentCurvaturePoint[];
  warnings: string[];
  assumptions: string[];
  limitations: string[];
}

export const DEFAULT_COMPOSITE_INPUTS: CompositeSectionMomentCurvatureInput = {
  standard: "ACI_318_19",
  flangeWidthMm: 1000,
  flangeThicknessMm: 150,
  webWidthMm: 350,
  totalDepthMm: 800,
  slabConcreteStrengthMpa: 30,
  girderConcreteStrengthMpa: 45,
  concreteModel: "HOGNESTAD",
  tensionRebarAreaMm2: 1600,
  tensionRebarDepthMm: 730,
  compressionRebarAreaMm2: 400,
  compressionRebarDepthMm: 60,
  rebarYieldStrengthMpa: 400,
  rebarModulusMpa: 200000,
  rebarHardeningRatio: 0.01,
  tendonAreaMm2: 1120,
  tendonDepthMm: 710,
  tendonUltimateStrengthMpa: 1860,
  tendonEffectivePrestressMpa: 1100,
  tendonModulusMpa: 195000,
  axialLoadKn: 0,
  fiberLayers: 100,
  curvatureSteps: 40,
};

export interface CompositeSectionPreset {
  id: string;
  name: string;
  description: string;
  inputs: CompositeSectionMomentCurvatureInput;
}

export const COMPOSITE_SECTION_PRESETS: CompositeSectionPreset[] = [
  {
    id: "precast-composite-bridge-girder",
    name: "Precast Bridge Girder with Slab (Prestressed + RC)",
    description: "Deep precast prestressed I/T girder with composite cast-in-place concrete topping slab per ACI 318 / CSA A23.3.",
    inputs: { ...DEFAULT_COMPOSITE_INPUTS },
  },
  {
    id: "monolithic-composite-t-beam",
    name: "Cast-in-Place Flanged T-Beam (Non-Prestressed RC)",
    description: "Conventional monolithic reinforced concrete T-beam with composite compressive flange and tension rebar.",
    inputs: {
      standard: "ACI_318_19",
      flangeWidthMm: 800,
      flangeThicknessMm: 125,
      webWidthMm: 300,
      totalDepthMm: 600,
      slabConcreteStrengthMpa: 35,
      girderConcreteStrengthMpa: 35,
      concreteModel: "HOGNESTAD",
      tensionRebarAreaMm2: 2400,
      tensionRebarDepthMm: 530,
      compressionRebarAreaMm2: 400,
      compressionRebarDepthMm: 50,
      rebarYieldStrengthMpa: 400,
      rebarModulusMpa: 200000,
      rebarHardeningRatio: 0.01,
      tendonAreaMm2: 0,
      tendonDepthMm: 0,
      tendonUltimateStrengthMpa: 1860,
      tendonEffectivePrestressMpa: 0,
      tendonModulusMpa: 195000,
      axialLoadKn: 0,
      fiberLayers: 100,
      curvatureSteps: 40,
    },
  },
  {
    id: "prestressed-hollowcore-with-topping",
    name: "Prestressed Hollowcore / Inverted-T with Topping",
    description: "Precast prestressed floor unit with high-strength concrete and structural cast-in-place concrete topping.",
    inputs: {
      standard: "CSA_A23_3_19",
      flangeWidthMm: 1200,
      flangeThicknessMm: 75,
      webWidthMm: 300,
      totalDepthMm: 450,
      slabConcreteStrengthMpa: 25,
      girderConcreteStrengthMpa: 50,
      concreteModel: "POPOVICS",
      tensionRebarAreaMm2: 300,
      tensionRebarDepthMm: 400,
      compressionRebarAreaMm2: 0,
      compressionRebarDepthMm: 40,
      rebarYieldStrengthMpa: 400,
      rebarModulusMpa: 200000,
      rebarHardeningRatio: 0.01,
      tendonAreaMm2: 700,
      tendonDepthMm: 390,
      tendonUltimateStrengthMpa: 1860,
      tendonEffectivePrestressMpa: 1150,
      tendonModulusMpa: 195000,
      axialLoadKn: 0,
      fiberLayers: 100,
      curvatureSteps: 40,
    },
  },
  {
    id: "pure-rectangular-rc-benchmark",
    name: "Pure Rectangular RC Section Benchmark",
    description: "Homogeneous rectangular reinforced concrete beam for exact closed-form Whitney block analytical verification.",
    inputs: {
      standard: "ACI_318_19",
      flangeWidthMm: 300,
      flangeThicknessMm: 600,
      webWidthMm: 300,
      totalDepthMm: 600,
      slabConcreteStrengthMpa: 30,
      girderConcreteStrengthMpa: 30,
      concreteModel: "HOGNESTAD",
      tensionRebarAreaMm2: 1500,
      tensionRebarDepthMm: 540,
      compressionRebarAreaMm2: 0,
      compressionRebarDepthMm: 50,
      rebarYieldStrengthMpa: 400,
      rebarModulusMpa: 200000,
      rebarHardeningRatio: 0.0,
      tendonAreaMm2: 0,
      tendonDepthMm: 0,
      tendonUltimateStrengthMpa: 1860,
      tendonEffectivePrestressMpa: 0,
      tendonModulusMpa: 195000,
      axialLoadKn: 0,
      fiberLayers: 120,
      curvatureSteps: 40,
    },
  },
];

/**
 * Evaluates concrete compressive stress sigma_c [MPa] given strain eps_c (positive in compression)
 */
export function evaluateConcreteStress(
  strain: number,
  fcMpa: number,
  model: ConcreteConstitutiveModel,
  ecMpa: number,
): number {
  if (strain <= 0) return 0; // Concrete carries no tension in flexural fiber integration

  // Peak strain eps_0
  const eps0 = (2 * fcMpa) / ecMpa;

  if (model === "HOGNESTAD") {
    if (strain <= eps0) {
      const ratio = strain / eps0;
      return fcMpa * (2 * ratio - ratio * ratio);
    }
    // Descending branch down to 0.85 f'c at crushing strain 0.003
    const epsCu = 0.0035;
    if (strain >= epsCu) return 0.85 * fcMpa;
    const factor = 1.0 - 0.15 * ((strain - eps0) / (epsCu - eps0));
    return fcMpa * Math.max(0.85, factor);
  } else {
    // POPOVICS model
    const n = 0.8 + fcMpa / 17;
    const k = strain > eps0 ? 0.67 + fcMpa / 62 : 1.0;
    const x = strain / eps0;
    const denominator = n - 1 + Math.pow(x, n * k);
    if (denominator <= 0) return fcMpa;
    return fcMpa * (x * n / denominator);
  }
}

/**
 * Evaluates mild rebar stress sigma_s [MPa] (positive tension, negative compression)
 */
export function evaluateRebarStress(
  strain: number,
  fyMpa: number,
  esMpa: number,
  hardeningRatio: number = 0.01,
): number {
  const epsY = fyMpa / esMpa;
  const absStrain = Math.abs(strain);
  const sign = strain >= 0 ? 1 : -1;

  if (absStrain <= epsY) {
    return sign * absStrain * esMpa;
  }
  const plasticStrain = absStrain - epsY;
  const stress = fyMpa + hardeningRatio * esMpa * plasticStrain;
  return sign * stress;
}

/**
 * Evaluates prestressing tendon stress fps [MPa] using Ramberg-Osgood / Mattock power formula
 */
export function evaluatePrestressStress(
  totalStrain: number,
  fpuMpa: number,
  epMpa: number,
): number {
  if (totalStrain <= 0) return 0;
  // Mattock/PCI power formula for 1860 MPa (270 ksi) low-relaxation strand
  // fps = Ep * eps * [0.025 + 0.975 / (1 + (118 * eps)^10)^0.1]
  const epsTerm = Math.max(0, totalStrain);
  const factor = 118 * epsTerm;
  const powerTerm = Math.pow(factor, 10);
  const denom = Math.pow(1 + powerTerm, 0.1);
  const fps = epMpa * epsTerm * (0.025 + 0.975 / denom);
  return Math.min(fpuMpa, fps);
}

/**
 * Core Moment-Curvature Calculation Engine
 */
export function calculateCompositeSectionMomentCurvature(
  input: CompositeSectionMomentCurvatureInput,
): CompositeSectionMomentCurvatureResult {
  const warnings: string[] = [];
  const assumptions: string[] = [];
  const limitations: string[] = [];

  // 1. Validation & Input Normalization
  const bf = input.flangeWidthMm;
  const hf = input.flangeThicknessMm;
  const bw = input.webWidthMm;
  const h = input.totalDepthMm;
  const fcSlab = input.slabConcreteStrengthMpa;
  const fcGirder = input.girderConcreteStrengthMpa;
  const ds = input.tensionRebarDepthMm;
  const As = input.tensionRebarAreaMm2;
  const dPrime = input.compressionRebarDepthMm;
  const AsPrime = input.compressionRebarAreaMm2;
  const fy = input.rebarYieldStrengthMpa;
  const Es = input.rebarModulusMpa;
  const hardening = input.rebarHardeningRatio ?? 0.01;
  const Ap = input.tendonAreaMm2;
  const dp = input.tendonDepthMm;
  const fpu = input.tendonUltimateStrengthMpa;
  const fpe = input.tendonEffectivePrestressMpa;
  const Ep = input.tendonModulusMpa;
  const P = (input.axialLoadKn ?? 0) * 1e3; // Convert kN to N (compression positive)
  const numLayers = Math.min(200, Math.max(20, Math.round(input.fiberLayers ?? 100)));
  const numSteps = Math.min(80, Math.max(15, Math.round(input.curvatureSteps ?? 40)));

  if (bf <= 0 || hf <= 0 || bw <= 0 || h <= 0) {
    throw new Error("All geometric dimensions (bf, hf, bw, h) must be strictly positive numbers.");
  }
  if (hf > h) {
    throw new Error("Flange thickness hf cannot exceed total composite depth h.");
  }
  if (bw > bf) {
    throw new Error("Web width bw cannot exceed top flange width bf for composite flanged sections.");
  }
  if (fcSlab < 15 || fcSlab > 120 || fcGirder < 15 || fcGirder > 120) {
    throw new Error("Concrete strengths must be within standard engineering limits (15 to 120 MPa).");
  }
  if (As < 0 || AsPrime < 0 || Ap < 0) {
    throw new Error("Reinforcement and tendon areas cannot be negative.");
  }
  if (As === 0 && Ap === 0) {
    throw new Error("Section must contain either mild tension reinforcement (As > 0) or prestress tendons (Ap > 0).");
  }
  if (As > 0 && (ds <= 0 || ds > h)) {
    throw new Error("Mild tension rebar depth ds must be between 0 and total section depth h.");
  }
  if (Ap > 0 && (dp <= 0 || dp > h)) {
    throw new Error("Tendon depth dp must be between 0 and total section depth h.");
  }

  // 2. Concrete Moduli & Elastic Properties
  // ACI: Ec = 4700 * sqrt(f'c)
  // CSA: Ec = 4500 * sqrt(f'c) (for normal density concrete)
  const isCsa = input.standard === "CSA_A23_3_19";
  const ecSlab = isCsa ? 4500 * Math.sqrt(fcSlab) : 4700 * Math.sqrt(fcSlab);
  const ecGirder = isCsa ? 4500 * Math.sqrt(fcGirder) : 4700 * Math.sqrt(fcGirder);
  const nMod = ecSlab / ecGirder; // Slab transformed to girder concrete equivalent

  // Modulus of rupture fr of girder concrete (bottom tensile fiber)
  // ACI: fr = 0.62 * sqrt(f'c)
  // CSA: fr = 0.60 * sqrt(f'c)
  const frGirder = isCsa ? 0.60 * Math.sqrt(fcGirder) : 0.62 * Math.sqrt(fcGirder);

  // Ultimate concrete compression strain
  // ACI: eps_cu = 0.003
  // CSA: eps_cu = 0.0035
  const epsCu = isCsa ? 0.0035 : 0.0030;

  // 3. Gross Transformed Section Geometry (Girder Concrete Reference)
  // Slab part: width nMod * bf (or bf for monolithic), height hf
  // Stem part: width bw, height (h - hf)
  const flangeTransformedWidth = nMod * (bf - bw);
  const a1 = flangeTransformedWidth * hf; // overhang transformed area
  const y1 = hf / 2;
  const a2 = bw * h; // full height web area
  const y2 = h / 2;
  const grossArea = a1 + a2;
  const grossYbar = (a1 * y1 + a2 * y2) / grossArea;

  const I1 = (flangeTransformedWidth * Math.pow(hf, 3)) / 12 + a1 * Math.pow(grossYbar - y1, 2);
  const I2 = (bw * Math.pow(h, 3)) / 12 + a2 * Math.pow(grossYbar - y2, 2);
  const grossIg = I1 + I2;

  const Stop = grossIg / grossYbar;
  const Sbot = grossIg / (h - grossYbar);

  // Prestress initial bottom fiber stress & cracking moment
  let fBottomPrestress = 0;
  if (Ap > 0 && fpe > 0) {
    const Pe = Ap * fpe; // N
    const eccentricity = dp - grossYbar;
    fBottomPrestress = Pe / grossArea + (Pe * eccentricity) / Sbot;
  }
  // Axial load bottom stress
  const fBottomAxial = P !== 0 ? P / grossArea : 0;

  // Cracking moment Mcr [N*mm] -> [kN*m]
  const crackingMomentNm = (frGirder + fBottomPrestress + fBottomAxial) * Sbot;
  const crackingMomentKnM = Math.max(0, crackingMomentNm * 1e-6);
  // Cracking curvature phi_cr [rad/m]
  const crackingCurvatureRadM = (crackingMomentNm / (ecGirder * grossIg)) * 1e3;

  const properties: CompositeSectionProperties = {
    grossAreaMm2: Math.round(grossArea),
    grossCentroidFromTopMm: Math.round(grossYbar * 10) / 10,
    grossMomentOfInertiaMm4: Math.round(grossIg),
    topSectionModulusMm3: Math.round(Stop),
    bottomSectionModulusMm3: Math.round(Sbot),
    slabModulusEcMpa: Math.round(ecSlab),
    girderModulusEcMpa: Math.round(ecGirder),
    modularRatio: Math.round(nMod * 1000) / 1000,
    girderRuptureModulusMpa: Math.round(frGirder * 100) / 100,
    crackingMomentKnM: Math.round(crackingMomentKnM * 10) / 10,
    crackingCurvatureRadM: Math.round(crackingCurvatureRadM * 100000) / 100000,
  };

  // 4. Fiber Discretization Setup
  const dy = h / numLayers;
  const fibers: { yCentroid: number; width: number; fc: number; ec: number }[] = [];
  for (let i = 0; i < numLayers; i++) {
    const yMid = (i + 0.5) * dy;
    const isFlange = yMid <= hf;
    const fiberWidth = isFlange ? bf : bw;
    const fiberFc = isFlange ? fcSlab : fcGirder;
    const fiberEc = isFlange ? ecSlab : ecGirder;
    fibers.push({ yCentroid: yMid, width: fiberWidth, fc: fiberFc, ec: fiberEc });
  }

  // Prestress decompression strain
  const epsP0 = Ap > 0 && fpe > 0 ? fpe / Ep : 0;
  const epsYield = fy / Es;

  // 5. Internal Force & Moment Evaluation Function at Curvature phi & Neutral Axis c
  function evaluateSectionAt(phiRadMm: number, cMm: number): {
    axialN: number;
    momentNm: number;
    topEpsC: number;
    epsS: number;
    epsSPrime: number;
    fps: number;
  } {
    let totalC = 0;
    let momentAboutRef = 0; // Moment about centroid grossYbar

    // Fiber integration
    for (const f of fibers) {
      const strain = phiRadMm * (cMm - f.yCentroid); // positive in compression
      if (strain > 0) {
        const stress = evaluateConcreteStress(strain, f.fc, input.concreteModel, f.ec);
        const force = stress * f.width * dy; // N (compression)
        totalC += force;
        momentAboutRef += force * (grossYbar - f.yCentroid);
      }
    }

    // Compression rebar
    let epsSPrime = 0;
    let FsPrime = 0;
    if (AsPrime > 0) {
      epsSPrime = phiRadMm * (cMm - dPrime);
      if (epsSPrime > 0) {
        const stress = evaluateRebarStress(epsSPrime, fy, Es, hardening);
        FsPrime = AsPrime * stress;
        totalC += FsPrime;
        momentAboutRef += FsPrime * (grossYbar - dPrime);
      }
    }

    // Tension rebar
    let epsS = 0;
    let Fs = 0;
    if (As > 0) {
      epsS = phiRadMm * (ds - cMm); // positive in tension
      const stress = evaluateRebarStress(epsS, fy, Es, hardening);
      Fs = As * stress; // tension force (N)
      momentAboutRef += Fs * (ds - grossYbar);
    }

    // Prestress tendon
    let fps = 0;
    let Fp = 0;
    if (Ap > 0) {
      const deltaEpsP = phiRadMm * (dp - cMm);
      const totalTendonStrain = Math.max(0, epsP0 + deltaEpsP);
      fps = evaluatePrestressStress(totalTendonStrain, fpu, Ep);
      Fp = Ap * fps;
      momentAboutRef += Fp * (dp - grossYbar);
    }

    // Axial equilibrium: Sum(Tension) + P_applied - Sum(Compression) = 0
    // Internal resisting axial force: C - T
    const axialEquilibriumResidual = totalC - (Fs + Fp) - P;

    return {
      axialN: axialEquilibriumResidual,
      momentNm: momentAboutRef,
      topEpsC: phiRadMm * cMm,
      epsS,
      epsSPrime,
      fps,
    };
  }

  // 6. Root Finding for Neutral Axis c at Given Curvature phi
  function solveNeutralAxis(phiRadMm: number, cGuess: number): number {
    let low = 1.0; // 1 mm from top
    let high = h * 1.5;

    // Check bounds
    let fLow = evaluateSectionAt(phiRadMm, low).axialN;
    let fHigh = evaluateSectionAt(phiRadMm, high).axialN;

    // If fLow and fHigh don't bracket 0, adjust search range
    if (fLow * fHigh > 0) {
      low = 0.1;
      high = h * 2.5;
      fLow = evaluateSectionAt(phiRadMm, low).axialN;
      fHigh = evaluateSectionAt(phiRadMm, high).axialN;
      if (fLow * fHigh > 0) {
        return cGuess; // fallback
      }
    }

    // Bisection / Secant iteration
    let c = cGuess;
    for (let iter = 0; iter < 40; iter++) {
      c = (low + high) / 2;
      const res = evaluateSectionAt(phiRadMm, c).axialN;
      if (Math.abs(res) < 1.0 || (high - low) < 0.01) break;

      if (fLow * res <= 0) {
        high = c;
        fHigh = res;
      } else {
        low = c;
        fLow = res;
      }
    }
    return c;
  }

  // 7. Determine Ultimate Curvature Bound
  // Concrete compression limit: phi_cu = epsCu / c
  // Estimate c at ultimate flexure:
  // Using Whitney nominal block estimate as starting seed:
  const approxTensileForce = As * fy + (Ap > 0 ? Ap * 0.95 * fpu : 0) + P;
  const approxA = approxTensileForce / (0.85 * fcSlab * bf);
  const approxC = Math.min(h * 0.9, Math.max(20, approxA / 0.85));
  const estimatedPhiUltimate = epsCu / approxC; // rad/mm
  const maxPhiRadM = Math.min(0.12, Math.max(0.02, estimatedPhiUltimate * 1e3 * 1.25));

  // 8. Generate Curvature Increments & Track Milestones
  const curve: MomentCurvaturePoint[] = [];
  const phiStepRadM = maxPhiRadM / numSteps;

  let prevC = approxC;
  let milestoneCracking: MilestoneState | null = null;
  let milestoneYield: MilestoneState | null = null;
  let maxMomentNm = 0;
  let peakPoint: MomentCurvaturePoint | null = null;
  let ultimatePoint: MomentCurvaturePoint | null = null;

  for (let s = 1; s <= numSteps; s++) {
    const phiRadM = s * phiStepRadM;
    const phiRadMm = phiRadM * 1e-3;

    const c = solveNeutralAxis(phiRadMm, prevC);
    prevC = c;

    const evalRes = evaluateSectionAt(phiRadMm, c);
    const momentKnM = evalRes.momentNm * 1e-6;
    const secantEI = phiRadM > 0 ? momentKnM / phiRadM : ecGirder * grossIg * 1e-9;

    const isCracked = momentKnM >= crackingMomentKnM;
    const isYielded = evalRes.epsS >= epsYield || (Ap > 0 && evalRes.fps >= 0.90 * fpu);

    const pt: MomentCurvaturePoint = {
      curvatureRadM: Math.round(phiRadM * 10000) / 10000,
      momentKnM: Math.round(momentKnM * 10) / 10,
      neutralAxisDepthMm: Math.round(c * 10) / 10,
      topConcreteStrain: Math.round(evalRes.topEpsC * 100000) / 100000,
      tensionSteelStrain: Math.round(evalRes.epsS * 100000) / 100000,
      compressionSteelStrain: Math.round(evalRes.epsSPrime * 100000) / 100000,
      tendonStressMpa: Math.round(evalRes.fps * 10) / 10,
      secantEIKnM2: Math.round(secantEI),
      isCracked,
      isYielded,
    };
    curve.push(pt);

    // Track Cracking milestone
    if (!milestoneCracking && isCracked) {
      milestoneCracking = {
        momentKnM: pt.momentKnM,
        curvatureRadM: pt.curvatureRadM,
        neutralAxisDepthMm: pt.neutralAxisDepthMm,
        secantEIKnM2: pt.secantEIKnM2,
      };
    }

    // Track Yield milestone
    if (!milestoneYield && isYielded) {
      milestoneYield = {
        momentKnM: pt.momentKnM,
        curvatureRadM: pt.curvatureRadM,
        neutralAxisDepthMm: pt.neutralAxisDepthMm,
        secantEIKnM2: pt.secantEIKnM2,
      };
    }

    // Track Peak Nominal Moment
    if (evalRes.momentNm > maxMomentNm) {
      maxMomentNm = evalRes.momentNm;
      peakPoint = pt;
    }

    // Check if concrete crushing reached (ultimate limit state)
    if (evalRes.topEpsC >= epsCu) {
      ultimatePoint = pt;
      break;
    }
  }

  // Fallbacks if loop bounds fell slightly short
  if (!milestoneCracking) {
    milestoneCracking = {
      momentKnM: properties.crackingMomentKnM,
      curvatureRadM: properties.crackingCurvatureRadM,
      neutralAxisDepthMm: Math.round(grossYbar * 10) / 10,
      secantEIKnM2: Math.round(ecGirder * grossIg * 1e-9),
    };
  }

  if (!peakPoint) {
    peakPoint = curve[curve.length - 1];
  }
  if (!ultimatePoint) {
    ultimatePoint = curve[curve.length - 1];
  }

  const milestonePeak: MilestoneState = {
    momentKnM: peakPoint.momentKnM,
    curvatureRadM: peakPoint.curvatureRadM,
    neutralAxisDepthMm: peakPoint.neutralAxisDepthMm,
    secantEIKnM2: peakPoint.secantEIKnM2,
  };

  const milestoneUlt: MilestoneState = {
    momentKnM: ultimatePoint.momentKnM,
    curvatureRadM: ultimatePoint.curvatureRadM,
    neutralAxisDepthMm: ultimatePoint.neutralAxisDepthMm,
    secantEIKnM2: ultimatePoint.secantEIKnM2,
  };

  // 9. Curvature Ductility mu_phi = phi_u / phi_y
  let ductility = 1.0;
  let classification: DuctilityClassification = "BRITTLE";
  if (milestoneYield && milestoneYield.curvatureRadM > 0) {
    ductility = milestoneUlt.curvatureRadM / milestoneYield.curvatureRadM;
    if (ductility < 2.0) {
      classification = "BRITTLE";
      warnings.push(
        "Low curvature ductility (mu_phi < 2.0): section behaves in a brittle manner with limited plastic deformation capacity.",
      );
    } else if (ductility < 4.0) {
      classification = "LOW_DUCTILITY";
    } else if (ductility < 8.0) {
      classification = "MODERATE_DUCTILITY";
    } else {
      classification = "HIGH_DUCTILITY";
    }
  } else {
    warnings.push("Tension reinforcement does not yield prior to concrete crushing (compression-controlled brittle failure).");
  }

  // Additional engineering safeguards & warnings
  if (Ap > 0 && fpe > 0.80 * fpu) {
    warnings.push("Effective prestress fpe exceeds 80% fpu; exceeds customary code allowable limits after losses.");
  }
  if (ultimatePoint.neutralAxisDepthMm > hf) {
    warnings.push("Neutral axis at ultimate penetrates into the web (c > hf); flanged T-beam compressive action governs.");
  }

  assumptions.push("Bernoulli-Euler hypothesis: plane sections remain plane and perpendicular to neutral axis under flexure.");
  assumptions.push("Full composite strain compatibility between precast girder and cast-in-place topping slab without interface slip.");
  assumptions.push("Concrete tensile strength neglected in nonlinear flexural post-cracking equilibrium.");
  assumptions.push("Prestress tendons bonded; strain increment compatibility delta_eps_p = phi * (dp - c) applied directly.");

  limitations.push("Does not evaluate longitudinal interface shear friction requirements between precast girder and topping slab (ACI §16.5 / CSA Cl. 16.5).");
  limitations.push("Time-dependent creep, shrinkage, and differential temperature gradient deflections not included.");
  limitations.push("Beta engineering preview only; licensed ACI 318 and CSA A23.3 normative clause verification pending.");

  return {
    standard: input.standard,
    properties,
    milestones: {
      cracking: milestoneCracking,
      yield: milestoneYield,
      peakNominal: milestonePeak,
      ultimate: milestoneUlt,
    },
    curvatureDuctility: Math.round(ductility * 100) / 100,
    ductilityClassification: classification,
    isDuctileSection: ductility >= 3.0,
    curve,
    warnings,
    assumptions,
    limitations,
  };
}
