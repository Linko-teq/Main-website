/**
 * Concrete Wall Pier Cracking Example (CAN/CSA-A23.3 & NBCC Part 4)
 * In-Plane Structural Stiffness and Effective Section Property Engine for Concrete Shear Walls
 *
 * Governing Standards & Methodology:
 * - CAN/CSA-A23.3-94 / CSA A23.3-04 / CSA A23.3:19 (Design of Concrete Structures):
 *   - Clause 8.6.2.2: Modulus of Elasticity Ec = (3300 * sqrt(f'c) + 6900) * (gamma_c / 2300)^1.5 (MPa)
 *   - Clause 8.6.4: Modulus of Rupture fcr = 0.6 * lambda * sqrt(f'c) (MPa, with lambda = 1.0 for normal-weight concrete)
 *   - Clause 10.14 / 10.15 / 14 / 21: In-plane flexural and axial stiffness modifiers for structural walls
 *     under combined axial load and lateral overturning moments for linear and response-spectrum dynamic analysis.
 *   - Modified Compression Field Theory (MCFT) / Vecchio-Collins tensile strain softening formulation for
 *     effective axial and shear area Ae / Ag under net axial tension: Ae / Ag = 1 / (1 + sqrt(500 * ecc)).
 * - NBCC (National Building Code of Canada) Part 4:
 *   - Structural wall lateral drift, P-delta stability, and seismic force distribution requiring cracked
 *     stiffness assignments (Ie, Ae) in commercial finite element solvers (such as ETABS, SAP2000).
 *
 * Historical Provenance & Lineage:
 * - Direct analytical parity against the Linkoteq benchmark workbook:
 *   "Linko-teq/Linkoteq_Excels": "Excell Spreadsheets/From Joseph/Example pier cracking.xls"
 *   Authored by Agha Hasan, Yolles Partnership Inc. (Toronto, Ontario).
 *   Worksheet: "W202" (ETABS Lessons, Pier 202 across 45 storeys and 24 load combinations).
 *
 * Mechanics & Mathematical Formulation:
 * 1. Uncracked Gross Section Properties:
 *    - Gross cross-sectional area: Ag = Lw * h (mm^2)
 *    - Second moment of area about in-plane major bending axis: Ig = (h * Lw^3) / 12 (mm^4)
 *    - Elastic section modulus: Sg = (h * Lw^2) / 6 (mm^3)
 *    - Modulus of rupture: fcr = 0.6 * sqrt(f'c) (MPa)
 *    - Modulus of elasticity: Ec = (3300 * sqrt(f'c) + 6900) * (gamma_c / 2300)^1.5 (MPa)
 *    - Cracking moment: Mcr = fcr * Sg * 10^-6 (kN*m)
 *
 * 2. In-Plane Eccentricity:
 *    - Axial force P (kN), where tension is positive (+) and compression is negative (-).
 *    - Bending moment M (kN*m).
 *    - Eccentricity: e = (|M| * 1000) / |P| (mm)
 *    - Eccentricity ratio: e / Lw = (|M| * 1000) / (|P| * Lw)
 *
 * 3. In-Plane Stiffness under Net Compression (P <= 0):
 *    - Flexural cracking parameter (Eqn 3.3):
 *        term1 = 0.27 + 0.63 * (1 / (6 * (e / Lw)) + Mcr / |M|)^4
 *        where 1 / (6 * (e / Lw)) = (P / Ag) / (6 * |M| / (h * Lw^2)) represents the axial compression
 *        stress contribution relative to extreme-fiber bending stress.
 *    - Compression interaction boundary:
 *        term2 = 1.2 - 1.4 * (e / Lw)
 *    - If term1 > 1.0 or term2 > 1.0 (or |M| == 0):
 *        Section remains uncracked: Ie / Ig = 1.0 ("Ie=Ig"), Ae / Ag = 1.0 ("Ae=Ag").
 *    - Otherwise:
 *        Section is cracked in compression: Ie / Ig = max(term1, term2), Ae / Ag = 1.0.
 *
 * 4. In-Plane Stiffness under Net Tension (P > 0):
 *    - Compression Eqn 3.3 does not apply ("tension").
 *    - Given sectional curvature demand phi (from ETABS or moment-curvature analysis, in 10^-6 rad/mm):
 *        Ie = (|M| * 10^12) / (Ec * phi) (mm^4)
 *        Ie / Ig = min(1.0, (|M| * 10^12) / (Ec * phi * Ig))
 *    - Average tensile millistrain:
 *        ecc = (|P| * 10^3) / (Ag * Ec) * 10^3 = (|P| * 10^6) / (Lw * h * Ec) (10^-3 millistrain)
 *    - Effective tension area reduction (Vecchio-Collins / MCFT softening):
 *        Ae / Ag = 1 / (1 + sqrt(500 * ecc))
 *        Ae = (Ae / Ag) * Ag (mm^2)
 */

export interface WallPierInput {
  /** Storey designation (e.g. "45TH", "17TH", "B1") */
  storey?: string;
  /** Wall pier identifier (e.g. "202", "P1") */
  pierId?: string | number;
  /** Load case name or number (e.g. "1", "1.25DL+1.5LL", "1.0DL+1.0E") */
  loadCase?: string | number;
  /** Wall pier in-plane length Lw (mm), must be > 0 */
  wallLengthLw_mm: number;
  /** Wall pier thickness h (mm), must be > 0 */
  wallThicknessH_mm: number;
  /** Specified concrete compressive strength f'c (MPa), 20 <= f'c <= 100 */
  concreteStrengthFc_mpa: number;
  /** Concrete density gamma_c (kg/m^3), default 2350 kg/m^3 for normal-density concrete */
  concreteDensityGammaC_kgM3?: number;
  /** Axial load P (kN): positive (+) for net tension, negative (-) for compression */
  axialLoadP_kn: number;
  /** In-plane bending moment M (kN*m) */
  bendingMomentM_knm: number;
  /** Sectional curvature demand phi (10^-6 rad/mm) for net tension cases, default 0.025 */
  curvaturePhi_microRadMm?: number;
}

export interface WallPierValidationIssue {
  field: keyof WallPierInput;
  message: string;
}

export interface WallPierValidationResult {
  valid: boolean;
  errors: WallPierValidationIssue[];
  warnings: WallPierValidationIssue[];
}

export type CrackingClassification =
  | "Uncracked (Ie = Ig)"
  | "Cracked in Compression (Eqn 3.3)"
  | "Net Tension (Curvature Governing)"
  | "Pure Axial (Zero Moment)";

export interface EtabsPropertyModifiers {
  /** Membrane f11 modifier (horizontal axial) */
  f11: number;
  /** Membrane f22 modifier (vertical axial: Ae / Ag) */
  f22: number;
  /** Membrane f12 modifier (in-plane shear: Ae / Ag) */
  f12: number;
  /** Bending m11 modifier (out-of-plane weak-axis) */
  m11: number;
  /** Bending m22 modifier (in-plane major flexure: Ie / Ig) */
  m22: number;
  /** Bending m12 modifier (torsional / twisting) */
  m12: number;
}

export interface WallPierOutput {
  /** Storey identifier */
  storey: string;
  /** Pier identifier */
  pierId: string;
  /** Load case */
  loadCase: string;
  /** Gross area Ag (mm^2) */
  grossAreaAg_mm2: number;
  /** Gross moment of inertia Ig (mm^4) */
  grossMomentOfInertiaIg_mm4: number;
  /** Section modulus Sg (mm^3) */
  sectionModulusSg_mm3: number;
  /** Concrete modulus of rupture fcr (MPa) per CSA A23.3 Cl 8.6.4 */
  modulusOfRuptureFcr_mpa: number;
  /** Concrete modulus of elasticity Ec (MPa) per CSA A23.3 Cl 8.6.2.2 */
  modulusOfElasticityEc_mpa: number;
  /** Cracking moment Mcr (kN*m) */
  crackingMomentMcr_knm: number;
  /** Applied moment magnitude |M| (kN*m) */
  appliedMomentMa_knm: number;
  /** Net axial load P (kN) */
  axialLoadP_kn: number;
  /** Whether the pier is under net tension (P > 0) */
  isNetTension: boolean;
  /** Eccentricity e (mm) */
  eccentricity_mm: number;
  /** Eccentricity ratio e / Lw */
  eccentricityRatio: number;
  /** Eqn 3.3 flexural cracking parameter term1 */
  term1: number;
  /** Eqn 3.3 compression interaction boundary term2 */
  term2: number;
  /** Governing effective moment of inertia ratio Ie / Ig */
  effectiveMomentOfInertiaRatio: number;
  /** Effective moment of inertia Ie (mm^4) */
  effectiveMomentOfInertiaIe_mm4: number;
  /** Governing effective cross-sectional area ratio Ae / Ag */
  effectiveAreaRatio: number;
  /** Effective cross-sectional area Ae (mm^2) */
  effectiveAreaAe_mm2: number;
  /** Average tensile strain ecc (millistrain, 10^-3) under net tension */
  tensileStrainEcc_millistrain: number;
  /** Curvature demand phi (10^-6 rad/mm) */
  curvaturePhi_microRadMm: number;
  /** Cracking classification verdict */
  crackingClassification: CrackingClassification;
  /** Percentage flexural stiffness reduction (1 - Ie / Ig) * 100% */
  stiffnessReductionPercent: number;
  /** ETABS stiffness modification factors for structural model assignment */
  etabsModifiers: EtabsPropertyModifiers;
  /** Detailed engineering calculation narrative */
  calculationNotes: readonly string[];
}

export function validateWallPierInput(input: WallPierInput): WallPierValidationResult {
  const errors: WallPierValidationIssue[] = [];
  const warnings: WallPierValidationIssue[] = [];

  if (!Number.isFinite(input.wallLengthLw_mm) || input.wallLengthLw_mm <= 0) {
    errors.push({ field: "wallLengthLw_mm", message: "Wall length Lw must be a positive finite number." });
  } else if (input.wallLengthLw_mm < 300) {
    warnings.push({ field: "wallLengthLw_mm", message: "Wall length Lw < 300 mm is typically designed as a column rather than a structural wall." });
  }

  if (!Number.isFinite(input.wallThicknessH_mm) || input.wallThicknessH_mm <= 0) {
    errors.push({ field: "wallThicknessH_mm", message: "Wall thickness h must be a positive finite number." });
  } else if (input.wallThicknessH_mm < 150) {
    warnings.push({ field: "wallThicknessH_mm", message: "Wall thickness h < 150 mm may not satisfy CSA A23.3 minimum wall thickness requirements." });
  }

  if (!Number.isFinite(input.concreteStrengthFc_mpa) || input.concreteStrengthFc_mpa <= 0) {
    errors.push({ field: "concreteStrengthFc_mpa", message: "Concrete compressive strength f'c must be a positive finite number." });
  } else if (input.concreteStrengthFc_mpa < 20 || input.concreteStrengthFc_mpa > 100) {
    warnings.push({ field: "concreteStrengthFc_mpa", message: "Concrete compressive strength f'c is outside typical CSA A23.3 structural wall range (20 to 100 MPa)." });
  }

  if (input.concreteDensityGammaC_kgM3 !== undefined) {
    if (!Number.isFinite(input.concreteDensityGammaC_kgM3) || input.concreteDensityGammaC_kgM3 <= 0) {
      errors.push({ field: "concreteDensityGammaC_kgM3", message: "Concrete density gamma_c must be a positive finite number." });
    } else if (input.concreteDensityGammaC_kgM3 < 1500 || input.concreteDensityGammaC_kgM3 > 2600) {
      warnings.push({ field: "concreteDensityGammaC_kgM3", message: "Concrete density gamma_c is outside standard structural concrete range (1500 to 2600 kg/m^3)." });
    }
  }

  if (!Number.isFinite(input.axialLoadP_kn)) {
    errors.push({ field: "axialLoadP_kn", message: "Axial load P must be a finite number." });
  }

  if (!Number.isFinite(input.bendingMomentM_knm)) {
    errors.push({ field: "bendingMomentM_knm", message: "Bending moment M must be a finite number." });
  }

  if (input.curvaturePhi_microRadMm !== undefined) {
    if (!Number.isFinite(input.curvaturePhi_microRadMm) || input.curvaturePhi_microRadMm <= 0) {
      errors.push({ field: "curvaturePhi_microRadMm", message: "Curvature phi must be a positive finite number." });
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Evaluates in-plane cracked stiffness and effective section properties for a concrete wall pier.
 * Fully reproduces analytical benchmarks from Example pier cracking.xls (W202).
 */
export function calculateWallPierCracking(input: WallPierInput): WallPierOutput {
  const validation = validateWallPierInput(input);
  if (!validation.valid) {
    throw new Error(`Invalid wall pier input: ${validation.errors.map((e) => `${e.field}: ${e.message}`).join("; ")}`);
  }

  const storey = input.storey ?? "45TH";
  const pierId = String(input.pierId ?? "202");
  const loadCase = String(input.loadCase ?? "1");

  const Lw = input.wallLengthLw_mm;
  const h = input.wallThicknessH_mm;
  const fc = input.concreteStrengthFc_mpa;
  const gammaC = input.concreteDensityGammaC_kgM3 ?? 2350.0;
  const P = input.axialLoadP_kn;
  const M = input.bendingMomentM_knm;
  const phi = input.curvaturePhi_microRadMm ?? 0.025;

  // 1. Gross section properties
  const Ag = Lw * h;
  const Ig = (h * Math.pow(Lw, 3)) / 12.0;
  const Sg = (h * Math.pow(Lw, 2)) / 6.0;

  // 2. Concrete material properties per CSA A23.3
  const fcr = 0.6 * Math.sqrt(fc);
  const Ec = (3300.0 * Math.sqrt(fc) + 6900.0) * Math.pow(gammaC / 2300.0, 1.5);
  const Mcr = (fcr * Sg) / 1.0e6; // in kN*m

  const appliedMomentMa = Math.abs(M);
  const isNetTension = P > 0;

  const notes: string[] = [];
  let e = 0.0;
  let eOverLw = 0.0;
  let term1 = 0.0;
  let term2 = 0.0;
  let IeOverIg = 1.0;
  let AeOverAg = 1.0;
  let ecc = 0.0;
  let crackingClassification: CrackingClassification = "Uncracked (Ie = Ig)";

  if (appliedMomentMa === 0 && P <= 0) {
    crackingClassification = "Pure Axial (Zero Moment)";
    IeOverIg = 1.0;
    AeOverAg = 1.0;
    notes.push("Pure concentric axial compression: zero in-plane moment; uncracked gross section properties govern (Ie = Ig, Ae = Ag).");
  } else if (!isNetTension) {
    // NET COMPRESSION (P <= 0)
    if (Math.abs(P) > 0) {
      e = (appliedMomentMa * 1000.0) / Math.abs(P);
      eOverLw = e / Lw;
    } else {
      // Pure bending with zero axial load
      e = Infinity;
      eOverLw = Infinity;
    }

    const termAxial = eOverLw > 0 && Number.isFinite(eOverLw) ? 1.0 / (6.0 * eOverLw) : 0.0;
    const termCr = appliedMomentMa > 0 ? (fcr * h * Math.pow(Lw, 2)) / (6.0 * appliedMomentMa * 1.0e6) : 0.0;
    const sumTerms = termAxial + termCr;

    term1 = 0.27 + 0.63 * Math.pow(sumTerms, 4);
    term2 = Number.isFinite(eOverLw) ? 1.2 - 1.4 * eOverLw : -Infinity;

    if (term1 > 1.0 || term2 > 1.0) {
      crackingClassification = "Uncracked (Ie = Ig)";
      IeOverIg = 1.0;
      AeOverAg = 1.0;
      notes.push(
        `Axial compression suppresses flexural cracking: term1 = ${term1.toFixed(4)}, term2 = ${term2.toFixed(4)} > 1.0; section remains uncracked (Ie = Ig).`,
      );
    } else {
      crackingClassification = "Cracked in Compression (Eqn 3.3)";
      IeOverIg = Math.max(term1, term2);
      IeOverIg = Math.min(1.0, Math.max(0.27, IeOverIg));
      AeOverAg = 1.0;
      notes.push(
        `Section cracked under combined compression and overturning moment: term1 = ${term1.toFixed(4)}, term2 = ${term2.toFixed(4)}; governing Ie/Ig = ${IeOverIg.toFixed(4)}.`,
      );
    }
  } else {
    // NET TENSION (P > 0)
    // Curvature-based Ie evaluation: Ie = M / (Ec * phi)
    // In workbook: (ABS(E7) / P7 / K7 / Q7) * 1e12
    if (phi > 0 && appliedMomentMa > 0) {
      const IeRaw = (appliedMomentMa / Ec / phi) * 1.0e12;
      IeOverIg = IeRaw / Ig;
      if (IeOverIg >= 1.0) {
        crackingClassification = "Uncracked (Ie = Ig)";
        IeOverIg = 1.0;
        notes.push("Under small curvature demand, calculated flexural stiffness exceeds gross section; uncracked Ie = Ig assigned.");
      } else {
        crackingClassification = "Net Tension (Curvature Governing)";
        notes.push(
          `Wall pier subjected to net axial tension P = +${P.toFixed(2)} kN: flexural stiffness determined from sectional curvature demand phi = ${phi.toFixed(4)} * 10^-6 rad/mm; Ie/Ig = ${IeOverIg.toFixed(4)}.`,
        );
      }
    } else {
      IeOverIg = 1.0;
      crackingClassification = "Uncracked (Ie = Ig)";
      notes.push("Net tension with zero moment: axial tension softening governs.");
    }

    // Tensile strain ecc in millistrain (10^-3)
    // In workbook: (P / Lw / h / Ec) * 1e6
    ecc = (P / Lw / h / Ec) * 1.0e6;

    // Vecchio-Collins / MCFT tensile softening for effective axial/shear area
    // Ae/Ag = 1 / (1 + sqrt(500 * ecc))
    AeOverAg = 1.0 / (1.0 + Math.sqrt(500.0 * Math.max(0.0, ecc)));
    notes.push(
      `Tensile strain ecc = ${ecc.toFixed(5)} * 10^-3 millistrain: Modified Compression Field Theory softening reduces effective in-plane axial and shear area to Ae/Ag = ${AeOverAg.toFixed(4)}.`,
    );
  }

  const Ie = IeOverIg * Ig;
  const Ae = AeOverAg * Ag;
  const stiffnessReductionPercent = (1.0 - IeOverIg) * 100.0;

  // Commercial FEM (ETABS / SAP2000) modifier assignment
  const etabsModifiers: EtabsPropertyModifiers = {
    f11: 1.0, // horizontal in-plane axial
    f22: Number(AeOverAg.toFixed(4)), // vertical axial (compression = 1.0, tension = Ae/Ag)
    f12: Number(AeOverAg.toFixed(4)), // in-plane shear
    m11: 0.25, // out-of-plane weak-axis flexure (standard CSA A23.3 cracked slab/wall modifier)
    m22: Number(IeOverIg.toFixed(4)), // in-plane major-axis flexure (governing Ie/Ig)
    m12: 0.25, // torsional / twisting resistance
  };

  return {
    storey,
    pierId,
    loadCase,
    grossAreaAg_mm2: Ag,
    grossMomentOfInertiaIg_mm4: Ig,
    sectionModulusSg_mm3: Sg,
    modulusOfRuptureFcr_mpa: fcr,
    modulusOfElasticityEc_mpa: Ec,
    crackingMomentMcr_knm: Mcr,
    appliedMomentMa_knm: appliedMomentMa,
    axialLoadP_kn: P,
    isNetTension,
    eccentricity_mm: e,
    eccentricityRatio: eOverLw,
    term1,
    term2,
    effectiveMomentOfInertiaRatio: IeOverIg,
    effectiveMomentOfInertiaIe_mm4: Ie,
    effectiveAreaRatio: AeOverAg,
    effectiveAreaAe_mm2: Ae,
    tensileStrainEcc_millistrain: ecc,
    curvaturePhi_microRadMm: phi,
    crackingClassification,
    stiffnessReductionPercent,
    etabsModifiers,
    calculationNotes: notes,
  };
}

/**
 * Batch calculation helper for a schedule of load cases on a wall pier.
 * Identifies the governing (minimum) Ie/Ig and Ae/Ag to assign in global building models.
 */
export function evaluateWallPierSchedule(pierCases: WallPierInput[]): {
  results: WallPierOutput[];
  governingIeOverIg: number;
  governingAeOverAg: number;
  governingCaseIe: WallPierOutput | null;
  governingCaseAe: WallPierOutput | null;
} {
  const results = pierCases.map((c) => calculateWallPierCracking(c));
  if (results.length === 0) {
    return {
      results: [],
      governingIeOverIg: 1.0,
      governingAeOverAg: 1.0,
      governingCaseIe: null,
      governingCaseAe: null,
    };
  }

  let minIe = results[0];
  let minAe = results[0];

  for (const r of results) {
    if (r.effectiveMomentOfInertiaRatio < minIe.effectiveMomentOfInertiaRatio) {
      minIe = r;
    }
    if (r.effectiveAreaRatio < minAe.effectiveAreaRatio) {
      minAe = r;
    }
  }

  return {
    results,
    governingIeOverIg: minIe.effectiveMomentOfInertiaRatio,
    governingAeOverAg: minAe.effectiveAreaRatio,
    governingCaseIe: minIe,
    governingCaseAe: minAe,
  };
}
