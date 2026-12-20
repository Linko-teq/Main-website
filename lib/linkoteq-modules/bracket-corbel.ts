/**
 * Reinforced Concrete Bracket and Corbel — ACI 318-19 §16.5 / ACI 318M-11 §11.8
 * Pure TypeScript calculation engine (SI units: mm, MPa, kN, kN·m, mm²).
 *
 * Scope:
 * - Shear-friction corbel method for av / d <= 1.0 and Nuc <= Vu.
 * - Independent calculation of shear-friction reinforcement Avf, flexural
 *   reinforcement Af (both exact Whitney rectangular stress block and simplified
 *   jd = 0.9*d PCA Notes comparison), direct tension reinforcement An, governing
 *   primary tension reinforcement Asc, closed horizontal stirrups/ties Ah,
 *   maximum shear-friction capacity phi*Vn,max, and concrete bearing strength phi*Pnb.
 * - Not a complete Strut-and-Tie (STM) solver, bar development/anchorage verifier,
 *   or professional engineering approval.
 */

export type CorbelSurface =
  | "monolithic"
  | "roughened"
  | "not-roughened"
  | "steel-anchored";

export type CorbelFlexureMethod = "exact-whitney" | "simplified-0.9d";

export type CorbelInput = {
  /** Overall corbel depth at face of support, h (mm). */
  h: number;
  /** Overall corbel depth at outside edge of bearing area, h1 (mm). */
  h1: number;
  /** Corbel width, bw (mm). */
  bw: number;
  /** Clear concrete cover to primary tension reinforcement (mm). */
  clearCover: number;
  /** Nominal diameter of primary tension bar, d_Asc (mm). */
  primaryBarDia: number;
  /** Shear span from face of support to vertical load Vu, av (mm). */
  av: number;
  /** Factored vertical shear force, Vu (kN). */
  Vu: number;
  /** User-entered factored horizontal tensile force at top of corbel, Nuc (kN). */
  Nuc: number;
  /** Enforce ACI minimum Nuc >= 0.2 * Vu unless special provisions eliminate tension. */
  enforceMinNuc: boolean;
  /** Specified concrete compressive strength, f'c (MPa). */
  fc: number;
  /** Concrete modification factor lambda (1.0 for normalweight; 0.75–1.0 lightweight). */
  lambda: number;
  /** Yield strength of primary flexural/tension reinforcement, fy (MPa). */
  fy: number;
  /** Yield strength of shear-friction / horizontal tie reinforcement, fyt (MPa). */
  fyt: number;
  /** Shear-friction interface condition (ACI 318M-11 §11.6.4.3 / ACI 318-19 Table 22.9.4.2). */
  surface: CorbelSurface;
  /** Flexural reinforcement computation basis. */
  flexureMethod: CorbelFlexureMethod;
  /** Bearing plate width parallel to bw, W (mm). */
  bearingWidth: number;
  /** Bearing plate length along projection, L (mm). */
  bearingLength: number;
  /** Nominal diameter of closed horizontal stirrups/ties (mm). */
  tieBarDia: number;
  /** Number of legs per closed horizontal stirrup/tie set crossing the interface. */
  tieLegs: number;
};

export type CorbelScopeStatus =
  | "shear-friction-applicable"
  | "strut-and-tie-required"
  | "cantilever-beam-required";

export type CorbelGoverningAscBranch =
  | "flexure-plus-tension"
  | "shear-friction-plus-tension"
  | "minimum-reinforcement";

export type CorbelCheckRow = {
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

export type CorbelResult = {
  /** Effective depth d = h - clearCover - primaryBarDia / 2 (mm). */
  d: number;
  /** Shear span-to-depth ratio av / d. */
  avOverD: number;
  /** Scope classification based on av / d and Nuc <= Vu. */
  scopeStatus: CorbelScopeStatus;
  /** Whether shear-friction corbel method is within geometric and load applicability limits. */
  withinShearFrictionScope: boolean;
  /** Minimum depth at outside edge of bearing area, 0.5 * d (mm). */
  h1Min: number;
  /** Whether h1 >= 0.5 * d is satisfied. */
  h1Satisfied: boolean;
  /** Minimum horizontal tension force 0.2 * Vu (kN). */
  NucMin: number;
  /** Design horizontal tension force used in calculations (kN). */
  NucDesign: number;
  /** Whether NucDesign was raised from user-entered Nuc to 0.2 * Vu. */
  minNucApplied: boolean;
  /** Factored moment at face of support Mu = (Vu*av + NucDesign*(h - d)) / 1000 (kN·m). */
  Mu: number;
  /** Strength reduction factor for corbel shear, flexure, tension, and shear-friction. */
  phi: number;
  /** Strength reduction factor for concrete bearing. */
  phiBearing: number;
  /** Effective shear-friction coefficient mu = mu_base * lambda. */
  mu: number;
  /** Effective yield strength used for shear-friction Avf, min(fyt, 420 MPa). */
  fytShearFrictionEff: number;
  /** Whether fyt exceeded 420 MPa and was capped for shear-friction. */
  fytCapped: boolean;
  /** Shear-friction upper bound mode used (ACI 318M-11 §11.8.3.2 / ACI 318-19 §16.5.2.4–16.5.2.5). */
  shearCapBranch:
    | "normalweight-monolithic-or-roughened"
    | "normalweight-other-surface"
    | "lightweight-corbel";
  /** Individual nominal*phi shear-friction upper limits (kN). */
  phiVnMaxLimit1: number;
  phiVnMaxLimit2: number;
  phiVnMaxLimit3: number | null;
  /** Governing maximum factored shear-friction resistance phi*Vn,max (kN). */
  phiVnMax: number;
  /** Required shear-friction reinforcement area Avf (mm²). */
  Avf: number;
  /** Flexural reinforcement area from exact Whitney stress block (mm²), or null if section crushes. */
  afExactWhitney: number | null;
  /** Whitney compression stress block depth a (mm), or null if section crushes. */
  whitneyDepthA: number | null;
  /** Flexural reinforcement area from simplified jd = 0.9*d formula (mm²). */
  afSimplified09d: number;
  /** Flexural reinforcement area Af selected by flexureMethod (mm²). */
  Af: number;
  /** Whether exact Whitney stress block is infeasible (1 - 2*Rn/(0.85*fc) <= 0). */
  flexureCompressionCrushing: boolean;
  /** Required direct tension reinforcement area An (mm²). */
  An: number;
  /** Primary tension reinforcement candidates (mm²). */
  ascFlexurePlusTension: number;
  ascShearFrictionPlusTension: number;
  ascMin: number;
  /** Governing required primary tension reinforcement area Asc (mm²). */
  Asc: number;
  /** Governing branch for Asc. */
  governingAscBranch: CorbelGoverningAscBranch;
  /** Single primary bar nominal area pi * d_Asc^2 / 4 (mm²). */
  primaryBarArea: number;
  /** Arithmetic minimum count of primary bars ceil(Asc / primaryBarArea). */
  primaryBarCount: number;
  /** Provided area of primaryBarCount bars (mm²). */
  primaryAreaProvided: number;
  /** Required closed horizontal stirrup/tie area Ah = 0.5 * (Asc - An) (mm²). */
  Ah: number;
  /** Distribution depth (2/3) * d adjacent to primary tension reinforcement (mm). */
  tieDistributionDepth: number;
  /** Area of one tie set tieLegs * pi * tieBarDia^2 / 4 (mm²). */
  tieAreaPerSet: number;
  /** Arithmetic minimum number of closed tie sets ceil(Ah / tieAreaPerSet). */
  tieSetCount: number;
  /** Provided area of tieSetCount tie sets (mm²). */
  tieAreaProvided: number;
  /** Bearing plate contact area A1 = W * L (mm²). */
  bearingArea: number;
  /** Factored concrete bearing resistance phi*Pnb = phiBearing * 0.85 * fc * A1 / 1000 (kN). */
  phiPnb: number;
  /** Structured engineering check screens. */
  checks: readonly CorbelCheckRow[];
  /** Non-blocking engineering notices and scope warnings. */
  warnings: readonly string[];
};

export const PHI_CORBEL = 0.75;
export const PHI_BEARING = 0.65;
export const FY_SHEAR_FRICTION_CAP_MPA = 420;

export const SURFACE_FRICTION_BASE: Record<CorbelSurface, { muBase: number; label: string }> = {
  monolithic: {
    muBase: 1.4,
    label: "Concrete placed monolithically (μ = 1.4λ)",
  },
  roughened: {
    muBase: 1.0,
    label: "Hardened concrete, intentionally roughened to 6 mm (μ = 1.0λ)",
  },
  "not-roughened": {
    muBase: 0.6,
    label: "Hardened concrete, not intentionally roughened (μ = 0.6λ)",
  },
  "steel-anchored": {
    muBase: 0.7,
    label: "Concrete anchored to as-rolled structural steel (μ = 0.7λ)",
  },
};

/**
 * Exact default inputs from Linko-teq/Linkoteq_Excels:
 * "ACI 318M-11 RC Bracket and Corbel Design_v0.03_2017-04-10.xlsx"
 */
export const BRACKET_CORBEL_WORKBOOK_EXAMPLE: CorbelInput = {
  h: 120,
  h1: 120,
  bw: 1000,
  clearCover: 25,
  primaryBarDia: 10,
  av: 84.7,
  Vu: 140,
  Nuc: 32,
  enforceMinNuc: true,
  fc: 45,
  lambda: 1.0,
  fy: 420,
  fyt: 420,
  surface: "roughened",
  flexureMethod: "simplified-0.9d",
  bearingWidth: 60,
  bearingLength: 100,
  tieBarDia: 10,
  tieLegs: 2,
};

/**
 * Independent realistic column-corbel worked example (monolithic normalweight concrete,
 * exact Whitney rectangular stress block).
 */
export const BRACKET_CORBEL_COLUMN_EXAMPLE: CorbelInput = {
  h: 500,
  h1: 280,
  bw: 350,
  clearCover: 40,
  primaryBarDia: 20,
  av: 200,
  Vu: 360,
  Nuc: 80,
  enforceMinNuc: true,
  fc: 35,
  lambda: 1.0,
  fy: 420,
  fyt: 420,
  surface: "monolithic",
  flexureMethod: "exact-whitney",
  bearingWidth: 250,
  bearingLength: 150,
  tieBarDia: 10,
  tieLegs: 2,
};

function requirePositive(value: number, name: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a finite positive number.`);
  }
}

function requireNonNegative(value: number, name: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a finite non-negative number.`);
  }
}

export function calculateBracketCorbel(input: CorbelInput): CorbelResult {
  requirePositive(input.h, "Overall depth h");
  requirePositive(input.h1, "Outer edge depth h1");
  requirePositive(input.bw, "Corbel width bw");
  requireNonNegative(input.clearCover, "Clear cover");
  requirePositive(input.primaryBarDia, "Primary bar diameter");
  requirePositive(input.av, "Shear span av");
  requirePositive(input.Vu, "Factored vertical shear Vu");
  requireNonNegative(input.Nuc, "Factored horizontal tension Nuc");
  requirePositive(input.fc, "Concrete strength f'c");
  requirePositive(input.fy, "Primary steel yield strength fy");
  requirePositive(input.fyt, "Tie steel yield strength fyt");
  requirePositive(input.bearingWidth, "Bearing width W");
  requirePositive(input.bearingLength, "Bearing length L");
  requirePositive(input.tieBarDia, "Tie bar diameter");

  if (!Number.isFinite(input.lambda) || input.lambda < 0.75 || input.lambda > 1.0) {
    throw new Error("Concrete modification factor λ must be between 0.75 and 1.0.");
  }
  if (!Number.isInteger(input.tieLegs) || input.tieLegs < 1 || input.tieLegs > 12) {
    throw new Error("Tie legs per set must be an integer between 1 and 12.");
  }
  if (input.h1 > input.h) {
    throw new Error("Outer edge depth h1 cannot exceed overall depth h at the support face.");
  }
  if (!(input.surface in SURFACE_FRICTION_BASE)) {
    throw new Error("Unsupported shear-friction surface category.");
  }
  if (input.flexureMethod !== "exact-whitney" && input.flexureMethod !== "simplified-0.9d") {
    throw new Error("Unsupported flexure method.");
  }

  const d = input.h - input.clearCover - input.primaryBarDia / 2;
  if (d <= 0) {
    throw new Error("Effective depth d = h - clearCover - d_Asc/2 must be positive.");
  }

  const warnings: string[] = [];

  if (input.fc < 17 || input.fc > 70) {
    warnings.push(
      `Concrete strength f'c = ${input.fc} MPa is outside the typical 17–70 MPa ACI 318 range; verify applicability.`,
    );
  }
  if (input.bearingWidth > input.bw) {
    warnings.push(
      `Bearing width W (${input.bearingWidth} mm) exceeds corbel width bw (${input.bw} mm).`,
    );
  }

  const avOverD = input.av / d;
  const NucMin = 0.2 * input.Vu;
  const minNucApplied = input.enforceMinNuc && input.Nuc < NucMin;
  const NucDesign = minNucApplied ? NucMin : input.Nuc;

  if (minNucApplied) {
    warnings.push(
      `Entered Nuc (${input.Nuc.toFixed(2)} kN) is less than 0.2·Vu (${NucMin.toFixed(2)} kN); minimum Nuc = 0.2·Vu applied per ACI 318M-11 §11.8.3.4 / ACI 318-19 §16.5.3.5.`,
    );
  } else if (!input.enforceMinNuc && input.Nuc < NucMin) {
    warnings.push(
      `Entered Nuc (${input.Nuc.toFixed(2)} kN) is below 0.2·Vu (${NucMin.toFixed(2)} kN). Special detailing to prevent restraint tension must be independently verified.`,
    );
  }

  let scopeStatus: CorbelScopeStatus = "shear-friction-applicable";
  if (avOverD > 2.0) {
    scopeStatus = "cantilever-beam-required";
    warnings.push(
      `av/d = ${avOverD.toFixed(3)} > 2.0: outside bracket/corbel provisions; design as a cantilever beam.`,
    );
  } else if (avOverD > 1.0) {
    scopeStatus = "strut-and-tie-required";
    warnings.push(
      `1.0 < av/d = ${avOverD.toFixed(3)} <= 2.0: outside shear-friction corbel scope; Strut-and-Tie Method (ACI 318-19 Ch. 23 / 318M-11 Appendix A) is required.`,
    );
  }

  if (NucDesign > input.Vu) {
    if (scopeStatus === "shear-friction-applicable") {
      scopeStatus = "strut-and-tie-required";
    }
    warnings.push(
      `Nuc (${NucDesign.toFixed(2)} kN) > Vu (${input.Vu.toFixed(2)} kN): outside shear-friction scope per ACI 318M-11 §11.8.1(b) / ACI 318-19 §16.5.1.1(b); use Strut-and-Tie Method.`,
    );
  }

  const h1Min = 0.5 * d;
  const h1Satisfied = input.h1 >= h1Min - 1e-12;
  if (!h1Satisfied) {
    warnings.push(
      `Outer edge depth h1 (${input.h1} mm) < 0.5·d (${h1Min.toFixed(2)} mm), violating ACI 318M-11 §11.8.2 / ACI 318-19 §16.5.2.2.`,
    );
  }

  const withinShearFrictionScope =
    avOverD <= 1.0 + 1e-12 && NucDesign <= input.Vu + 1e-12 && h1Satisfied;

  // Factored moment at face of support (kN·m)
  const Mu = (input.Vu * input.av + NucDesign * (input.h - d)) / 1000;

  // Shear-friction parameters
  const mu = SURFACE_FRICTION_BASE[input.surface].muBase * input.lambda;
  const fytShearFrictionEff = Math.min(input.fy, input.fyt, FY_SHEAR_FRICTION_CAP_MPA);
  const fytCapped =
    input.fyt > FY_SHEAR_FRICTION_CAP_MPA || input.fy > FY_SHEAR_FRICTION_CAP_MPA;
  if (fytCapped) {
    warnings.push(
      `Shear-friction reinforcement yield capped at ${FY_SHEAR_FRICTION_CAP_MPA} MPa for Avf per ACI 318-19 §22.9.1.3 / ACI 318M-11 §11.6.6.`,
    );
  }
  if (Math.abs(input.fy - input.fyt) > 1e-9) {
    warnings.push(
      `Primary steel fy (${input.fy} MPa) differs from tie steel fyt (${input.fyt} MPa); conservative min(fy, fyt, 420) = ${fytShearFrictionEff} MPa used for shear-friction Avf.`,
    );
  }

  // Maximum shear-friction capacity (ACI 318M-11 §11.8.3.2 / ACI 318-19 §16.5.2.4–16.5.2.5)
  const isLightweight = input.lambda < 1.0 - 1e-12;
  const isNormalweightMonolithicOrRoughened =
    !isLightweight && (input.surface === "monolithic" || input.surface === "roughened");

  let phiVnMaxLimit1: number;
  let phiVnMaxLimit2: number;
  let phiVnMaxLimit3: number | null;
  let phiVnMax: number;
  let shearCapBranch: CorbelResult["shearCapBranch"];

  if (isLightweight) {
    // ACI 318M-11 §11.8.3.2.2 / ACI 318-19 §16.5.2.5 lightweight corbel upper bound
    shearCapBranch = "lightweight-corbel";
    const stress1 = Math.max(0, 0.2 - 0.07 * avOverD) * input.fc;
    const stress2 = Math.max(0, 5.5 - 1.9 * avOverD);
    phiVnMaxLimit1 = (PHI_CORBEL * stress1 * input.bw * d) / 1000;
    phiVnMaxLimit2 = (PHI_CORBEL * stress2 * input.bw * d) / 1000;
    phiVnMaxLimit3 = null;
    phiVnMax = Math.min(phiVnMaxLimit1, phiVnMaxLimit2);
  } else if (isNormalweightMonolithicOrRoughened) {
    // ACI 318M-11 §11.8.3.2.1 / ACI 318-19 §16.5.2.4 normalweight monolithic or roughened
    shearCapBranch = "normalweight-monolithic-or-roughened";
    phiVnMaxLimit1 = (PHI_CORBEL * 0.2 * input.fc * input.bw * d) / 1000;
    phiVnMaxLimit2 = (PHI_CORBEL * (3.3 + 0.08 * input.fc) * input.bw * d) / 1000;
    phiVnMaxLimit3 = (PHI_CORBEL * 11 * input.bw * d) / 1000;
    phiVnMax = Math.min(phiVnMaxLimit1, phiVnMaxLimit2, phiVnMaxLimit3);
  } else {
    // Normalweight other surfaces (not-roughened / steel-anchored): ACI 318-19 Table 22.9.4.4
    shearCapBranch = "normalweight-other-surface";
    phiVnMaxLimit1 = (PHI_CORBEL * 0.2 * input.fc * input.bw * d) / 1000;
    phiVnMaxLimit2 = (PHI_CORBEL * 5.5 * input.bw * d) / 1000;
    phiVnMaxLimit3 = null;
    phiVnMax = Math.min(phiVnMaxLimit1, phiVnMaxLimit2);
  }

  if (input.Vu > phiVnMax) {
    warnings.push(
      `Factored shear Vu (${input.Vu.toFixed(2)} kN) exceeds maximum shear-friction capacity φVn,max (${phiVnMax.toFixed(2)} kN); increase bw, d, or f'c.`,
    );
  }

  // 1. Shear-friction reinforcement Avf (mm²)
  const Avf = (input.Vu * 1000) / (PHI_CORBEL * fytShearFrictionEff * mu);

  // 2. Flexural reinforcement Af (mm²)
  const afSimplified09d = (Mu * 1e6) / (PHI_CORBEL * input.fy * 0.9 * d);
  const Rn = (Mu * 1e6) / (PHI_CORBEL * input.bw * d * d);
  const rnMax = 0.425 * input.fc;
  const radicand = 1 - (2 * Rn) / (0.85 * input.fc);
  let afExactWhitney: number | null = null;
  let whitneyDepthA: number | null = null;
  let flexureCompressionCrushing = false;

  if (radicand <= 0) {
    flexureCompressionCrushing = true;
    warnings.push(
      "Flexural moment Mu exceeds rectangular concrete compression block capacity (1 - 2·Rn/(0.85·f'c) <= 0); increase depth d, width bw, or f'c.",
    );
  } else {
    whitneyDepthA = d * (1 - Math.sqrt(radicand));
    afExactWhitney = (0.85 * input.fc * input.bw * whitneyDepthA) / input.fy;
    if (input.flexureMethod === "simplified-0.9d" && whitneyDepthA > 0.2 * d) {
      warnings.push(
        `Simplified jd = 0.9·d underestimates required flexural steel because compression block depth a (${whitneyDepthA.toFixed(1)} mm) > 0.2·d (${(0.2 * d).toFixed(1)} mm). Use exact Whitney mode for deep compression blocks.`,
      );
    }
  }

  const Af =
    input.flexureMethod === "exact-whitney"
      ? (afExactWhitney ?? afSimplified09d)
      : afSimplified09d;

  // 3. Direct tension reinforcement An (mm²)
  const An = (NucDesign * 1000) / (PHI_CORBEL * input.fy);

  // 4. Primary tension reinforcement Asc (mm²)
  const ascFlexurePlusTension = Af + An;
  const ascShearFrictionPlusTension = (2 / 3) * Avf + An;
  const ascMin = 0.04 * (input.fc / input.fy) * input.bw * d;

  let Asc = ascFlexurePlusTension;
  let governingAscBranch: CorbelGoverningAscBranch = "flexure-plus-tension";
  if (ascShearFrictionPlusTension > Asc) {
    Asc = ascShearFrictionPlusTension;
    governingAscBranch = "shear-friction-plus-tension";
  }
  if (ascMin > Asc) {
    Asc = ascMin;
    governingAscBranch = "minimum-reinforcement";
  }

  const primaryBarArea = (Math.PI * input.primaryBarDia * input.primaryBarDia) / 4;
  const primaryBarCount = Math.ceil(Asc / primaryBarArea);
  const primaryAreaProvided = primaryBarCount * primaryBarArea;

  // 5. Closed horizontal stirrups / ties Ah (mm²)
  const Ah = Math.max(0, 0.5 * (Asc - An));
  const tieDistributionDepth = (2 / 3) * d;
  const tieAreaPerSet = input.tieLegs * ((Math.PI * input.tieBarDia * input.tieBarDia) / 4);
  const tieSetCount = Ah > 0 ? Math.ceil(Ah / tieAreaPerSet) : 0;
  const tieAreaProvided = tieSetCount * tieAreaPerSet;

  // 6. Concrete bearing strength phi*Pnb (kN) — conservative A2/A1 = 1.0
  const bearingArea = input.bearingWidth * input.bearingLength;
  const phiPnb = (PHI_BEARING * 0.85 * input.fc * bearingArea) / 1000;
  if (input.Vu > phiPnb) {
    warnings.push(
      `Factored vertical load Vu (${input.Vu.toFixed(2)} kN) exceeds concrete bearing capacity φPnb (${phiPnb.toFixed(2)} kN); enlarge bearing plate W×L or f'c.`,
    );
  }

  const checks: CorbelCheckRow[] = [
    {
      id: "av-over-d",
      label: "Shear span ratio av / d",
      clause: "ACI 318M-11 §11.8.1 / 318-19 §16.5.1.1",
      demand: avOverD,
      capacity: 1.0,
      unit: "ratio",
      ratio: avOverD / 1.0,
      satisfied: avOverD <= 1.0 + 1e-12,
      note:
        avOverD <= 1.0 + 1e-12
          ? "Within shear-friction corbel scope (av/d <= 1.0)"
          : avOverD <= 2.0 + 1e-12
            ? "Use Strut-and-Tie Method (1.0 < av/d <= 2.0)"
            : "Design as cantilever beam (av/d > 2.0)",
    },
    {
      id: "nuc-limit",
      label: "Horizontal tension limit Nuc <= Vu",
      clause: "ACI 318M-11 §11.8.1(b) / 318-19 §16.5.1.1(b)",
      demand: NucDesign,
      capacity: input.Vu,
      unit: "kN",
      ratio: NucDesign / input.Vu,
      satisfied: NucDesign <= input.Vu + 1e-12,
      note: NucDesign <= input.Vu + 1e-12 ? "Within shear-friction tension limit" : "Exceeds Vu; STM required",
    },
    {
      id: "outer-depth",
      label: "Outer bearing edge depth h1 >= 0.5·d",
      clause: "ACI 318M-11 §11.8.2 / 318-19 §16.5.2.2",
      demand: h1Min,
      capacity: input.h1,
      unit: "mm",
      ratio: h1Min / input.h1,
      satisfied: h1Satisfied,
      note: h1Satisfied ? "Outer depth satisfies minimum 0.5·d" : "Outer depth below 0.5·d minimum",
    },
    {
      id: "shear-friction-cap",
      label: "Maximum shear-friction capacity φVn,max",
      clause:
        shearCapBranch === "lightweight-corbel"
          ? "ACI 318M-11 §11.8.3.2.2 / 318-19 §16.5.2.5"
          : "ACI 318M-11 §11.8.3.2.1 / 318-19 §16.5.2.4",
      demand: input.Vu,
      capacity: phiVnMax,
      unit: "kN",
      ratio: phiVnMax > 0 ? input.Vu / phiVnMax : Number.POSITIVE_INFINITY,
      satisfied: input.Vu <= phiVnMax + 1e-12,
      note:
        shearCapBranch === "lightweight-corbel"
          ? "Lightweight corbel cap: min((0.2 - 0.07·av/d)f'c, 5.5 - 1.9·av/d)"
          : shearCapBranch === "normalweight-monolithic-or-roughened"
            ? "Normalweight monolithic/roughened cap: min(0.2f'c, 3.3+0.08f'c, 11 MPa)"
            : "Normalweight other-surface cap: min(0.2f'c, 5.5 MPa)",
    },
    {
      id: "flexural-compression-block",
      label: "Flexural compression block Rn < 0.425·f'c",
      clause: "ACI 318M-11 §11.8.3.3 / 318-19 §16.5.4.2",
      demand: Rn,
      capacity: rnMax,
      unit: "MPa",
      ratio: Rn / rnMax,
      satisfied: !flexureCompressionCrushing,
      note: flexureCompressionCrushing
        ? "Rectangular stress block crushed; increase d, bw, or f'c"
        : "Rectangular Whitney compression block equilibrium valid",
    },
    {
      id: "concrete-bearing",
      label: "Concrete bearing resistance φPnb",
      clause: "ACI 318M-11 §10.14.1 / 318-19 §22.8.3.2",
      demand: input.Vu,
      capacity: phiPnb,
      unit: "kN",
      ratio: input.Vu / phiPnb,
      satisfied: input.Vu <= phiPnb + 1e-12,
      note: "Unconfined concrete bearing (φb = 0.65, √(A2/A1) = 1.0 conservative)",
    },
  ];

  return {
    d,
    avOverD,
    scopeStatus,
    withinShearFrictionScope,
    h1Min,
    h1Satisfied,
    NucMin,
    NucDesign,
    minNucApplied,
    Mu,
    phi: PHI_CORBEL,
    phiBearing: PHI_BEARING,
    mu,
    fytShearFrictionEff,
    fytCapped,
    shearCapBranch,
    phiVnMaxLimit1,
    phiVnMaxLimit2,
    phiVnMaxLimit3,
    phiVnMax,
    Avf,
    afExactWhitney,
    whitneyDepthA,
    afSimplified09d,
    Af,
    flexureCompressionCrushing,
    An,
    ascFlexurePlusTension,
    ascShearFrictionPlusTension,
    ascMin,
    Asc,
    governingAscBranch,
    primaryBarArea,
    primaryBarCount,
    primaryAreaProvided,
    Ah,
    tieDistributionDepth,
    tieAreaPerSet,
    tieSetCount,
    tieAreaProvided,
    bearingArea,
    phiPnb,
    checks,
    warnings,
  };
}
