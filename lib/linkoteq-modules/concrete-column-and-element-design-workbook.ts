/**
 * Concrete Column and Element Design Workbook (BS 8110:1997 / BS 8110-1:1997)
 * Symmetrical Rectangular Concrete Column Engineering Calculation Engine
 *
 * Governing Standards:
 * - BS 8110-1:1997 (Structural use of concrete — Part 1: Code of practice for design and construction)
 *   Clause 3.8: Design of Columns (Short braced/unbraced columns, symmetrical reinforcement)
 *   Clause 3.4.4.1 & Figures 2.1, 2.2, 3.3: Analysis of Sections (Rectangular stress block dc = min(h, 0.9x))
 *   Table 2.2: Partial Safety Factors for Loads and Materials (gamma_mc = 1.50 for concrete, gamma_ms = 1.05 for steel)
 *   Clause 3.4.5.12 & Table 3.8: Shear Resistance with Axial Compression (Formula 6b: vc' = vc * sqrt(1 + N / (Ac * vc)))
 *   Clause 3.12.5.3: Minimum and Maximum Longitudinal Reinforcement (0.4% <= Astot <= 6.0%)
 *   Clause 3.12.7.1 & 3.12.7.2: Containment Links & Spacing (phi_link >= max(6, phi_bar/4), spacing <= min(12*phi_bar, b, h, 300 mm))
 *
 * Lineage & Provenance:
 * - Direct analytical parity against British Cement Association (BCA) / Reinforced Concrete Council (RCC) workbook:
 *   "Linko-teq/Linkoteq_Excels": "From Joseph/Column Design.xls" / "RCC11 Element Design.xls"
 *   Worksheets: "COLUMN", "Notes"
 *   Authors: British Cement Association (BCA) & Reinforced Concrete Council (RCC) / Joseph Fu (Yolles Partnership)
 *
 * Mechanics & Mathematical Formulations:
 * 1. Geometry & Reinforcement Layout:
 *    - Overall column depth in bending direction: h (mm)
 *    - Column breadth: b (mm)
 *    - Gross cross-sectional area: Ac = b * h (mm^2)
 *    - Distance to compression steel centroid: d' = cover + linkDia + barDia / 2 (mm)
 *    - Effective depth to tension steel centroid: d = h - d' (mm)
 *    - Internal lever arm between steel layers: z_steel = h - 2 * d' (mm)
 *
 * 2. Materials & Design Stresses:
 *    - Concrete characteristic cube strength: fcu (N/mm^2)
 *    - Design concrete compressive strength: fcd = 0.67 * fcu / gamma_mc = 0.4467 * fcu (N/mm^2)
 *    - Steel characteristic yield strength: fy (N/mm^2)
 *    - Design steel yield strength: fyd = fy / gamma_ms (N/mm^2)
 *    - Steel elastic modulus: Es = 200,000 N/mm^2
 *    - Steel yield strain: eps_y = fyd / Es
 *    - Concrete ultimate compressive strain: eps_u = 0.0035
 *
 * 3. Section Analysis & Neutral Axis Iteration:
 *    - Neutral axis depth from compression face: x (mm)
 *    - Concrete stress block depth: dc = min(h, 0.9 * x) (mm)
 *    - Concrete compressive force: Fc = fcd * b * dc (N)
 *    - Concrete moment about plastic centroid (h/2): Mc = Fc * (h/2 - dc/2) (N*mm)
 *    - Strain in compression steel: eps_sc = 0.0035 * (x - d') / x
 *    - Strain in tension steel: eps_st = 0.0035 * (d - x) / x
 *    - Compression steel stress: fsc = clamp(Es * eps_sc, -fyd, fyd) (N/mm^2)
 *    - Tension steel stress: fst = clamp(Es * eps_st, -fyd, fyd) (N/mm^2)
 *    - Required steel per face from axial equilibrium: As_N = (N - Fc) / (fsc - fst)
 *    - Required steel per face from moment equilibrium: As_M = (M - Mc) / ((h/2 - d') * (fsc + fst))
 *    - Iteration: Find unique x such that As_N(x) == As_M(x)
 *    - Total longitudinal steel: Astot = 2 * As (mm^2)
 *    - Steel ratio: rho = Astot / Ac * 100%
 *
 * 4. Shear Verification with Axial Compression:
 *    - Design shear stress: v = (V * 10^3) / (b * d) (N/mm^2)
 *    - Concrete shear resistance: vc = (0.79 / gamma_mv) * (100 * As_prov / (b * d))^(1/3) * (400 / d)^(1/4) * (fcu / 25)^(1/3)
 *    - Axial compression enhancement (Formula 6b): vc' = vc * sqrt(1 + (N * 10^3) / (Ac * vc))
 *    - Shear capacity without shear links: Vc_max = vc' * b * d / 1000 (kN)
 *    - Link spacing check & nominal tie detailing per Cl 3.12.7
 */

export interface ConcreteColumnElementInput {
  // Dimensions
  breadthBMm: number;
  heightHMm: number;

  // Materials
  concreteCubeStrengthFcuMpa: number;
  steelYieldStrengthFyMpa: number;
  linksYieldStrengthFyvMpa: number;
  gammaConcrete: number;
  gammaSteel: number;

  // Reinforcement Detailing
  nominalCoverMm: number;
  mainBarDiameterMm: number;
  linksDiameterMm: number;
  barsPerFace: number;

  // Design Actions (Ultimate Limit State)
  designAxialLoadNKn: number;
  designMomentMKnm: number;
  designShearVKn: number;
}

export interface ConcreteColumnElementOutput {
  inputs: ConcreteColumnElementInput;

  // Section geometry
  grossAreaAcMm2: number;
  depthToCompressionSteelDPrimeMm: number;
  effectiveDepthDMm: number;
  leverArmBetweenSteelMm: number;

  // Material design strengths
  designConcreteCompressiveStressFcdMpa: number;
  designSteelYieldStressFydMpa: number;
  steelYieldStrain: number;

  // Iteration & Neutral Axis
  neutralAxisDepthXMm: number;
  concreteStressBlockDepthDcMm: number;
  concreteCompressiveForceFcKn: number;
  concreteMomentAboutCentroidMcKnm: number;

  // Steel strains and stresses at equilibrium
  steelCompressionStrainEpsSc: number;
  steelTensionStrainEpsSt: number;
  steelCompressionStressFscMpa: number;
  steelTensionStressFstMpa: number;
  isCompressionSteelYielded: boolean;
  isTensionSteelYielded: boolean;

  // Required Reinforcement
  requiredAreaPerFaceAsMm2: number;
  requiredAreaFromAxialAsNMm2: number;
  requiredAreaFromMomentAsMMm2: number;
  areaEquilibriumDiscrepancyMm2: number;
  totalRequiredSteelAstotMm2: number;
  requiredSteelPercentage: number;

  // Provided Reinforcement
  totalBarsProvided: number;
  providedAreaPerFaceMm2: number;
  totalProvidedSteelAstotMm2: number;
  providedSteelPercentage: number;
  steelAreaShortfallOrExcessMm2: number;
  isSteelAreaAdequate: boolean;

  // Detailing Checks
  minAllowedSteelPercentage: number;
  maxAllowedSteelPercentage: number;
  isMinSteelSatisfied: boolean;
  isMaxSteelSatisfied: boolean;
  barClearSpacingMm: number;
  barCenterSpacingMm: number;
  isBarSpacingAdequate: boolean;

  // Link & Shear Checks
  appliedShearStressVMpa: number;
  baseConcreteShearResistanceVcMpa: number;
  enhancedConcreteShearResistanceVcPrimeMpa: number;
  maxShearCapacityWithoutLinksVcMaxKn: number;
  isShearCritical: boolean;
  isShearPass: boolean;
  nominalLinkSpacingMm: number;
  governingLinkSpacingMm: number;
  shearCheckEccentricityRatio: number; // M / (N * h)

  // Overall status
  isDesignSatisfied: boolean;
}

export const BS8110_COLUMN_PRESETS: Record<string, ConcreteColumnElementInput> = {
  "workbook-benchmark-1": {
    breadthBMm: 300,
    heightHMm: 300,
    concreteCubeStrengthFcuMpa: 40,
    steelYieldStrengthFyMpa: 460,
    linksYieldStrengthFyvMpa: 460,
    gammaConcrete: 1.5,
    gammaSteel: 1.05,
    nominalCoverMm: 30,
    mainBarDiameterMm: 32,
    linksDiameterMm: 8,
    barsPerFace: 2,
    designAxialLoadNKn: 1654,
    designMomentMKnm: 125,
    designShearVKn: 10,
  },
  "interior-column-heavy-axial": {
    breadthBMm: 400,
    heightHMm: 400,
    concreteCubeStrengthFcuMpa: 35,
    steelYieldStrengthFyMpa: 460,
    linksYieldStrengthFyvMpa: 460,
    gammaConcrete: 1.5,
    gammaSteel: 1.05,
    nominalCoverMm: 35,
    mainBarDiameterMm: 25,
    linksDiameterMm: 8,
    barsPerFace: 3,
    designAxialLoadNKn: 2400,
    designMomentMKnm: 110,
    designShearVKn: 25,
  },
  "corner-column-high-moment": {
    breadthBMm: 350,
    heightHMm: 350,
    concreteCubeStrengthFcuMpa: 40,
    steelYieldStrengthFyMpa: 500,
    linksYieldStrengthFyvMpa: 500,
    gammaConcrete: 1.5,
    gammaSteel: 1.05,
    nominalCoverMm: 30,
    mainBarDiameterMm: 25,
    linksDiameterMm: 8,
    barsPerFace: 2,
    designAxialLoadNKn: 950,
    designMomentMKnm: 175,
    designShearVKn: 35,
  },
  "rectangular-column-asymmetric-aspect": {
    breadthBMm: 300,
    heightHMm: 450,
    concreteCubeStrengthFcuMpa: 40,
    steelYieldStrengthFyMpa: 460,
    linksYieldStrengthFyvMpa: 460,
    gammaConcrete: 1.5,
    gammaSteel: 1.05,
    nominalCoverMm: 30,
    mainBarDiameterMm: 25,
    linksDiameterMm: 8,
    barsPerFace: 2,
    designAxialLoadNKn: 1800,
    designMomentMKnm: 210,
    designShearVKn: 40,
  },
};

/**
 * Pure calculation engine for BS 8110 symmetrical rectangular concrete columns.
 */
export function calculateConcreteColumnElement(
  rawInput: ConcreteColumnElementInput,
): ConcreteColumnElementOutput {
  const b = Math.max(100, Math.min(2000, rawInput.breadthBMm));
  const h = Math.max(100, Math.min(2000, rawInput.heightHMm));
  const fcu = Math.max(15, Math.min(100, rawInput.concreteCubeStrengthFcuMpa));
  const fy = Math.max(200, Math.min(800, rawInput.steelYieldStrengthFyMpa));
  const fyv = Math.max(200, Math.min(800, rawInput.linksYieldStrengthFyvMpa));
  const gammaC = Math.max(1.0, rawInput.gammaConcrete || 1.5);
  const gammaS = Math.max(1.0, rawInput.gammaSteel || 1.05);

  const cover = Math.max(15, rawInput.nominalCoverMm);
  const barDia = Math.max(10, Math.min(50, rawInput.mainBarDiameterMm));
  const linkDia = Math.max(6, Math.min(20, rawInput.linksDiameterMm));
  const barsPerFace = Math.max(2, Math.floor(rawInput.barsPerFace));

  const N_kn = Math.max(0.1, rawInput.designAxialLoadNKn);
  const M_knm = Math.max(0.1, rawInput.designMomentMKnm);
  const V_kn = Math.max(0.0, rawInput.designShearVKn);

  const input: ConcreteColumnElementInput = {
    breadthBMm: b,
    heightHMm: h,
    concreteCubeStrengthFcuMpa: fcu,
    steelYieldStrengthFyMpa: fy,
    linksYieldStrengthFyvMpa: fyv,
    gammaConcrete: gammaC,
    gammaSteel: gammaS,
    nominalCoverMm: cover,
    mainBarDiameterMm: barDia,
    linksDiameterMm: linkDia,
    barsPerFace,
    designAxialLoadNKn: N_kn,
    designMomentMKnm: M_knm,
    designShearVKn: V_kn,
  };

  // Geometric properties
  const grossAreaAcMm2 = b * h;
  const depthToCompressionSteelDPrimeMm = cover + linkDia + barDia / 2;
  const effectiveDepthDMm = h - depthToCompressionSteelDPrimeMm;
  const leverArmBetweenSteelMm = h - 2 * depthToCompressionSteelDPrimeMm;

  // Material design strengths
  const designConcreteCompressiveStressFcdMpa = (0.67 * fcu) / gammaC;
  const designSteelYieldStressFydMpa = fy / gammaS;
  const Es = 200000; // N/mm^2
  const steelYieldStrain = designSteelYieldStressFydMpa / Es;

  const N = N_kn * 1000; // N
  const M = M_knm * 1e6; // N*mm

  // Function to evaluate section equilibrium for a given neutral axis depth x
  const evalSection = (xVal: number) => {
    const xClamped = Math.max(1e-3, xVal);
    const dc = Math.min(h, 0.9 * xClamped);
    const Fc = designConcreteCompressiveStressFcdMpa * b * dc; // N
    const armC = h / 2 - dc / 2;
    const Mc = Fc * armC; // N*mm

    // Linear strains from compression face eps_cu = 0.0035
    const eps_sc = (0.0035 * (xClamped - depthToCompressionSteelDPrimeMm)) / xClamped;
    const eps_st = (0.0035 * (effectiveDepthDMm - xClamped)) / xClamped;

    // Steel stresses
    let fsc = Es * eps_sc;
    if (fsc > designSteelYieldStressFydMpa) fsc = designSteelYieldStressFydMpa;
    if (fsc < -designSteelYieldStressFydMpa) fsc = -designSteelYieldStressFydMpa;

    let fst = Es * eps_st;
    if (fst > designSteelYieldStressFydMpa) fst = designSteelYieldStressFydMpa;
    if (fst < -designSteelYieldStressFydMpa) fst = -designSteelYieldStressFydMpa;

    const armS = h / 2 - depthToCompressionSteelDPrimeMm; // mm

    // Required steel area per face from moment equilibrium
    const denomM = armS * (fsc + fst);
    const As_M = Math.abs(denomM) > 1e-6 ? (M - Mc) / denomM : 0;

    // Required steel area per face from axial equilibrium
    const denomN = fsc - fst;
    const As_N = Math.abs(denomN) > 1e-6 ? (N - Fc) / denomN : 0;

    return {
      x: xClamped,
      dc,
      Fc,
      Mc,
      eps_sc,
      eps_st,
      fsc,
      fst,
      As_M,
      As_N,
      diff: As_N - As_M,
    };
  };

  // Solve for neutral axis depth x using bracketed bisection search
  let lowX = depthToCompressionSteelDPrimeMm * 0.1;
  let highX = h * 2.5;

  // Verify bracket
  let evalLow = evalSection(lowX);
  let evalHigh = evalSection(highX);

  if (evalLow.diff * evalHigh.diff > 0) {
    // Expand search bounds
    lowX = 1.0;
    highX = h * 4.0;
    evalLow = evalSection(lowX);
    evalHigh = evalSection(highX);
  }

  let finalSol = evalSection((lowX + highX) / 2);
  const maxIterations = 80;
  for (let iter = 0; iter < maxIterations; iter++) {
    const midX = (lowX + highX) / 2;
    const cur = evalSection(midX);
    finalSol = cur;

    if (Math.abs(cur.diff) < 1e-5 || Math.abs(highX - lowX) < 1e-6) {
      break;
    }

    if (cur.diff > 0) {
      lowX = midX;
    } else {
      highX = midX;
    }
  }

  const neutralAxisDepthXMm = finalSol.x;
  const concreteStressBlockDepthDcMm = finalSol.dc;
  const concreteCompressiveForceFcKn = finalSol.Fc / 1000;
  const concreteMomentAboutCentroidMcKnm = finalSol.Mc / 1e6;

  const steelCompressionStrainEpsSc = finalSol.eps_sc;
  const steelTensionStrainEpsSt = finalSol.eps_st;
  const steelCompressionStressFscMpa = finalSol.fsc;
  const steelTensionStressFstMpa = finalSol.fst;

  const isCompressionSteelYielded =
    Math.abs(Math.abs(finalSol.fsc) - designSteelYieldStressFydMpa) < 0.05;
  const isTensionSteelYielded =
    Math.abs(Math.abs(finalSol.fst) - designSteelYieldStressFydMpa) < 0.05;

  const requiredAreaFromAxialAsNMm2 = finalSol.As_N;
  const requiredAreaFromMomentAsMMm2 = finalSol.As_M;
  const requiredAreaPerFaceAsMm2 = Math.max(0, (finalSol.As_M + finalSol.As_N) / 2);
  const areaEquilibriumDiscrepancyMm2 = Math.abs(finalSol.As_M - finalSol.As_N);

  const totalRequiredSteelAstotMm2 = 2 * requiredAreaPerFaceAsMm2;
  const requiredSteelPercentage = (totalRequiredSteelAstotMm2 / grossAreaAcMm2) * 100;

  // Reinforcement detailing & provision
  const singleBarArea = (Math.PI * Math.pow(barDia, 2)) / 4;
  const totalBarsProvided = 2 * barsPerFace;
  const providedAreaPerFaceMm2 = barsPerFace * singleBarArea;
  const totalProvidedSteelAstotMm2 = totalBarsProvided * singleBarArea;
  const providedSteelPercentage = (totalProvidedSteelAstotMm2 / grossAreaAcMm2) * 100;

  const steelAreaShortfallOrExcessMm2 = totalProvidedSteelAstotMm2 - totalRequiredSteelAstotMm2;
  // Allow up to 2% shortfall tolerance per workbook notation: "….. up to 2% shortfall in area - say ok"
  const isSteelAreaAdequate =
    totalProvidedSteelAstotMm2 >= totalRequiredSteelAstotMm2 * 0.98;

  // Code limits per BS 8110 Cl 3.12.5.3
  const minAllowedSteelPercentage = 0.40;
  const maxAllowedSteelPercentage = 6.00;
  const isMinSteelSatisfied = providedSteelPercentage >= minAllowedSteelPercentage;
  const isMaxSteelSatisfied = providedSteelPercentage <= maxAllowedSteelPercentage;

  // Bar spacing checks per Cl 3.12.7.2
  const barClearSpacingMm =
    barsPerFace > 1
      ? (b - 2 * (cover + linkDia) - barsPerFace * barDia) / (barsPerFace - 1)
      : b - 2 * (cover + linkDia) - barDia;
  const barCenterSpacingMm = barClearSpacingMm + barDia;
  const isBarSpacingAdequate = barClearSpacingMm >= Math.max(25, barDia) && barClearSpacingMm <= 300;

  // Shear check with axial enhancement per Cl 3.4.5.12 & Table 3.8
  const appliedShearStressVMpa = (V_kn * 1000) / (b * effectiveDepthDMm);

  // Tension face reinforcement ratio for shear (percentage)
  const pt = Math.min(3.0, (100 * providedAreaPerFaceMm2) / (b * effectiveDepthDMm));
  const depthFactor = Math.max(1.0, Math.pow(400 / effectiveDepthDMm, 0.25));
  const fcuFactor = Math.pow(Math.min(40, fcu) / 25, 1 / 3);
  const baseConcreteShearResistanceVcMpa =
    (0.79 / 1.25) * Math.pow(pt, 1 / 3) * depthFactor * fcuFactor;

  // Enhanced concrete shear resistance under axial load: vc' = vc * sqrt(1 + N / (Ac * vc))
  const axialStressRatio = (N_kn * 1000) / (grossAreaAcMm2 * baseConcreteShearResistanceVcMpa);
  const enhancedConcreteShearResistanceVcPrimeMpa =
    baseConcreteShearResistanceVcMpa * Math.sqrt(1 + axialStressRatio);

  const maxShearCapacityWithoutLinksVcMaxKn =
    (enhancedConcreteShearResistanceVcPrimeMpa * b * effectiveDepthDMm) / 1000;

  const isShearCritical = appliedShearStressVMpa > baseConcreteShearResistanceVcMpa;
  const isShearPass = appliedShearStressVMpa <= enhancedConcreteShearResistanceVcPrimeMpa;

  // Link spacing rules per Cl 3.12.7.2
  // Max link pitch: min(12 * barDia, b, h, 300 mm)
  const nominalLinkSpacingMm = Math.min(12 * barDia, b, h, 300);
  const governingLinkSpacingMm = nominalLinkSpacingMm;

  // Eccentricity check M / (N * h)
  const shearCheckEccentricityRatio = M_knm / (N_kn * (h / 1000));

  const isDesignSatisfied =
    isSteelAreaAdequate &&
    isMinSteelSatisfied &&
    isMaxSteelSatisfied &&
    isBarSpacingAdequate &&
    isShearPass;

  return {
    inputs: input,
    grossAreaAcMm2,
    depthToCompressionSteelDPrimeMm,
    effectiveDepthDMm,
    leverArmBetweenSteelMm,
    designConcreteCompressiveStressFcdMpa,
    designSteelYieldStressFydMpa,
    steelYieldStrain,
    neutralAxisDepthXMm,
    concreteStressBlockDepthDcMm,
    concreteCompressiveForceFcKn,
    concreteMomentAboutCentroidMcKnm,
    steelCompressionStrainEpsSc,
    steelTensionStrainEpsSt,
    steelCompressionStressFscMpa,
    steelTensionStressFstMpa,
    isCompressionSteelYielded,
    isTensionSteelYielded,
    requiredAreaPerFaceAsMm2,
    requiredAreaFromAxialAsNMm2,
    requiredAreaFromMomentAsMMm2,
    areaEquilibriumDiscrepancyMm2,
    totalRequiredSteelAstotMm2,
    requiredSteelPercentage,
    totalBarsProvided,
    providedAreaPerFaceMm2,
    totalProvidedSteelAstotMm2,
    providedSteelPercentage,
    steelAreaShortfallOrExcessMm2,
    isSteelAreaAdequate,
    minAllowedSteelPercentage,
    maxAllowedSteelPercentage,
    isMinSteelSatisfied,
    isMaxSteelSatisfied,
    barClearSpacingMm,
    barCenterSpacingMm,
    isBarSpacingAdequate,
    appliedShearStressVMpa,
    baseConcreteShearResistanceVcMpa,
    enhancedConcreteShearResistanceVcPrimeMpa,
    maxShearCapacityWithoutLinksVcMaxKn,
    isShearCritical,
    isShearPass,
    nominalLinkSpacingMm,
    governingLinkSpacingMm,
    shearCheckEccentricityRatio,
    isDesignSatisfied,
  };
}
