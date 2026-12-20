/**
 * Footing with Pier — CSA A23.3:19 / CSA A23.3-14 & Canadian Geotechnical Limit States
 * Pure TypeScript calculation engine (SI units: mm, m, kN, kN·m, kPa, MPa, mm²/m).
 *
 * Scope:
 * - Concentric rectangular reinforced concrete spread footing supporting a rectangular pier / pedestal.
 * - Surcharge and overburden pressure (floor load w1, soil overburden w2, footing slab self-weight w3).
 * - Factored pier self-weight and net/gross soil bearing pressure at ULS and SLS.
 * - Two-way (punching) shear resistance per CSA A23.3:19 §13.3.4 (clauses 13.3.4.1a, b, c and size effect 13.3.4.3).
 * - One-way flexure with trapezoidal tributary soil pressure per CSA A23.3:19 §10.
 * - Minimum flexural reinforcement per CSA A23.3:19 §10.5.1 / §7.8 (As,min = 0.002 * Ft * 1000 mm²/m).
 * - Standard Canadian metric reinforcement bars (10M through 35M).
 *
 * Reference:
 * - Linko-teq/Linkoteq_Excels: "Excell Spreadsheets/Dmitri/Footing with Pier calculator .xlsm"
 * - CSA A23.3:19 / CSA A23.3-14 Design of Concrete Structures
 * - Canadian Foundation Engineering Manual (CFEM)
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

export type ColumnLocation = "interior" | "edge" | "corner";

export type FootingWithPierInput = {
  /** Factored soil bearing capacity at ULS, qsf (kPa). */
  qsf: number;
  /** Service soil bearing capacity at SLS, qst (kPa). */
  qst: number;
  /** Total bearing depth from finished ground surface to bottom of footing, D (mm). */
  D: number;
  /** Footing dimension along X-axis, Fx (mm). */
  Fx: number;
  /** Footing dimension along Y-axis, Fy (mm). */
  Fy: number;
  /** Footing slab thickness, Ft (mm). */
  Ft: number;
  /** Pier dimension along X-axis, Px (mm). */
  Px: number;
  /** Pier dimension along Y-axis, Py (mm). */
  Py: number;
  /** Pier reveal / offset above finished ground, Poff (mm). */
  Poff: number;
  /** Clear concrete cover to bottom reinforcement (mm). Default 75 mm for concrete against earth. */
  clearCover: number;
  /** Assumed bar size for effective depth calculation. Default 30M. */
  effectiveDepthBarSize?: CanadianBarSize;
  /** Unit weight of backfill soil, gamma_soil (kN/m³). Default 21 kN/m³. */
  gammaSoil: number;
  /** Unit weight of concrete, gamma_concrete (kN/m³). Default 24 kN/m³. */
  gammaConcrete: number;
  /** Concrete compressive strength, f'c (MPa). */
  fc: number;
  /** Reinforcement yield strength, fy (MPa). Default 400 MPa per Canadian practice. */
  fy: number;
  /** Concrete density modification factor lambda (1.0 for normalweight concrete). */
  lambda: number;
  /** Column position for punching shear: interior (alpha_s = 4), edge (3), corner (2). Default interior. */
  columnLocation?: ColumnLocation;
  /** Surcharge dead + live load on surface, w1 at ULS (kPa). */
  w1_ULS: number;
  /** Surcharge dead + live load on surface, w1 at SLS (kPa). */
  w1_SLS: number;
  /** Dead load factor for pier self-weight. Default 1.4 per NBCC/CSA. */
  deadLoadFactorPier?: number;
  /** Factored horizontal shear force in X direction, Lx / Vx (kN). */
  Lx: number;
  /** Factored horizontal shear force in Y direction, Ly / Vy (kN). */
  Ly: number;
  /** Factored axial compressive load at top of pier, Lz / Pz / Pu (kN). Downward is positive. */
  Lz: number;
  /** Factored bending moment about X-axis, Mx (kN·m). */
  Mx: number;
  /** Factored bending moment about Y-axis, My (kN·m). */
  My: number;
  /** Selected reinforcement bar size in X direction. */
  barSizeX: CanadianBarSize;
  /** Reinforcement spacing in X direction, sx (mm). */
  barSpacingX: number;
  /** Selected reinforcement bar size in Y direction. */
  barSizeY: CanadianBarSize;
  /** Reinforcement spacing in Y direction, sy (mm). */
  barSpacingY: number;
};

export type FootingWithPierCheckRow = {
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

export type DirectionFlexureResult = {
  /** Cantilever projection of footing slab beyond pier face (m). */
  ab: number;
  /** Distance from outer footing edge to centroid of trapezoidal tributary area, x or y (m). */
  centroidDist: number;
  /** Factored upward soil force on trapezoidal cantilever, Pf (kN). */
  Pf: number;
  /** Factored bending moment at pier face, Mf (kN·m). */
  Mf: number;
  /** Theoretical required flexural steel area per Whitney equilibrium (mm²/m). */
  AsFlex: number;
  /** Minimum flexural reinforcement per CSA A23.3 §10.5.1 / §7.8 = 0.002 * Ft * 1000 (mm²/m). */
  AsMin: number;
  /** Governing required reinforcement area = max(AsFlex, AsMin) (mm²/m). */
  AsReq: number;
  /** Selected bar size. */
  barSize: CanadianBarSize;
  /** Nominal bar area (mm²). */
  barArea: number;
  /** Bar spacing (mm). */
  barSpacing: number;
  /** Provided reinforcement area per meter = 1000 / spacing * barArea (mm²/m). */
  AsProv: number;
  /** Flexural utilization ratio = AsReq / AsProv. */
  ratio: number;
  /** Whether provided steel meets or exceeds required steel. */
  satisfied: boolean;
};

export type FootingWithPierResult = {
  /** Embedded length of pier between footing top and ground: Pl = D - Poff - Ft (mm). */
  Pl: number;
  /** Footing plan area: A = (Fx/1000) * (Fy/1000) (m²). */
  area: number;
  /** Effective flexural depth: d = Ft - clearCover - barDia (mm). */
  d: number;
  /** Soil overburden pressure at ULS, w2 (kPa). */
  w2_ULS: number;
  /** Soil overburden pressure at SLS, w2 (kPa). */
  w2_SLS: number;
  /** Footing self-weight pressure at ULS, w3 (kPa). */
  w3_ULS: number;
  /** Footing self-weight pressure at SLS, w3 (kPa). */
  w3_SLS: number;
  /** Total uniform surcharge + soil + slab pressure at ULS, wf (kPa). */
  wf_ULS: number;
  /** Total uniform surcharge + soil + slab pressure at SLS, wf (kPa). */
  wf_SLS: number;
  /** Pier self-weight at ULS (kN). */
  pierWeight_ULS: number;
  /** Pier self-weight at SLS (kN). */
  pierWeight_SLS: number;
  /** Total factored axial load at pier base at ULS, Pf = |Lz| + pierWeight_ULS (kN). */
  Pf_ULS: number;
  /** Total service axial load at pier base at SLS, Pf = |Lz|/1.4 + pierWeight_SLS (kN). */
  Pf_SLS: number;
  /** Net soil pressure from pier load at ULS: Pf/A (kPa). */
  qNet_ULS: number;
  /** Net soil pressure from pier load at SLS: Pf/A (kPa). */
  qNet_SLS: number;
  /** Total gross bearing pressure at ULS: qNet_ULS + wf_ULS (kPa). */
  qTotal_ULS: number;
  /** Total gross bearing pressure at SLS: qNet_SLS + wf_SLS (kPa). */
  qTotal_SLS: number;
  /** Total factored point reaction at ULS: qTotal_ULS * area (kN). */
  totalPointLoad_ULS: number;
  /** Total service point reaction at SLS: qTotal_SLS * area (kN). */
  totalPointLoad_SLS: number;
  /** ULS bearing utilization ratio = qTotal_ULS / qsf. */
  bearingRatio_ULS: number;
  /** SLS bearing utilization ratio = qTotal_SLS / qst. */
  bearingRatio_SLS: number;
  /** Critical punching shear perimeter at d/2 from pier: b0 = 2(Px + d) + 2(Py + d) (mm). */
  b0: number;
  /** Pier aspect ratio beta_c = max(Px, Py) / min(Px, Py). */
  betaC: number;
  /** Column location factor alpha_s (4 for interior, 3 for edge, 2 for corner). */
  alphaS: number;
  /** Size effect factor per CSA A23.3 §13.3.4.3 = min(1.0, 1300 / (1000 + d)). */
  sizeEffect_s: number;
  /** Two-way concrete shear stress capacity clause 13.3.4.1(a) (MPa). */
  vr_a: number;
  /** Two-way concrete shear stress capacity clause 13.3.4.1(b) (MPa). */
  vr_b: number;
  /** Two-way concrete shear stress capacity clause 13.3.4.1(c) (MPa). */
  vr_c: number;
  /** Governing two-way concrete shear stress capacity: vr = min(vr_a, vr_b, vr_c) (MPa). */
  vr: number;
  /** Factored punching shear force: Vf = |Lz| + pierWeight_ULS (kN). */
  Vf: number;
  /** True factored punching shear stress: vf = (Vf * 1000) / (b0 * d) (MPa). */
  vf: number;
  /** Dmitri workbook literal punching ratio (Vf / b0) (kN/mm). */
  workbook_vf_literal: number;
  /** Punching shear utilization ratio = vf / vr. */
  punchingRatio: number;
  /** Flexure analysis in X direction (cantilever projection abx). */
  flexureX: DirectionFlexureResult;
  /** Flexure analysis in Y direction (cantilever projection aby). */
  flexureY: DirectionFlexureResult;
  /** Governing engineering check rows. */
  checks: FootingWithPierCheckRow[];
  /** Overall engineering PASS status across all verified checks. */
  overallSatisfied: boolean;
};

/**
 * Dmitri workbook rev A32MAX preset inputs.
 * Exact worked baseline from Linko-teq/Linkoteq_Excels "Footing with Pier calculator .xlsm".
 */
export const FOOTING_WITH_PIER_WORKBOOK_A32MAX: FootingWithPierInput = {
  qsf: 350,
  qst: 240,
  D: 3200,
  Fx: 3600,
  Fy: 4000,
  Ft: 800,
  Px: 866,
  Py: 1150,
  Poff: 350,
  clearCover: 75,
  effectiveDepthBarSize: "30M",
  gammaSoil: 21,
  gammaConcrete: 24,
  fc: 30,
  fy: 400,
  lambda: 1.0,
  columnLocation: "interior",
  w1_ULS: 24.14375,
  w1_SLS: 16.8625,
  deadLoadFactorPier: 1.4,
  Lx: 32.723165932438498,
  Ly: 68.272155554288901,
  Lz: 640.74533763258796,
  Mx: 0,
  My: 0,
  barSizeX: "25M",
  barSpacingX: 300,
  barSizeY: "25M",
  barSpacingY: 300,
};

/**
 * Dmitri workbook rev A33MAX preset inputs.
 */
export const FOOTING_WITH_PIER_WORKBOOK_A33MAX: FootingWithPierInput = {
  qsf: 350,
  qst: 240,
  D: 3200,
  Fx: 3600,
  Fy: 3600,
  Ft: 800,
  Px: 866,
  Py: 650,
  Poff: 350,
  clearCover: 75,
  effectiveDepthBarSize: "30M",
  gammaSoil: 21,
  gammaConcrete: 24,
  fc: 30,
  fy: 400,
  lambda: 1.0,
  columnLocation: "interior",
  w1_ULS: 24.14375,
  w1_SLS: 16.8625,
  deadLoadFactorPier: 1.4,
  Lx: 71.530548381197605,
  Ly: 21.130494921024599,
  Lz: 1101.18312229456,
  Mx: 0,
  My: 0,
  barSizeX: "25M",
  barSpacingX: 300,
  barSizeY: "25M",
  barSpacingY: 300,
};

/**
 * Dmitri workbook rev B32MAX preset inputs.
 */
export const FOOTING_WITH_PIER_WORKBOOK_B32MAX: FootingWithPierInput = {
  qsf: 350,
  qst: 240,
  D: 2400,
  Fx: 3300,
  Fy: 3800,
  Ft: 800,
  Px: 650,
  Py: 1150,
  Poff: 800,
  clearCover: 75,
  effectiveDepthBarSize: "30M",
  gammaSoil: 21,
  gammaConcrete: 24,
  fc: 30,
  fy: 400,
  lambda: 1.0,
  columnLocation: "interior",
  w1_ULS: 24.14375,
  w1_SLS: 16.8625,
  deadLoadFactorPier: 1.4,
  Lx: 16.4293458548564,
  Ly: 89.1122214647242,
  Lz: 1492.9519472971299,
  Mx: 0,
  My: 0,
  barSizeX: "25M",
  barSpacingX: 300,
  barSizeY: "25M",
  barSpacingY: 300,
};

/**
 * Pure calculation function for Footing with Pier.
 */
export function calculateFootingWithPier(input: FootingWithPierInput): FootingWithPierResult {
  const {
    qsf,
    qst,
    D,
    Fx,
    Fy,
    Ft,
    Px,
    Py,
    Poff,
    clearCover,
    effectiveDepthBarSize = "30M",
    gammaSoil,
    gammaConcrete,
    fc,
    fy,
    lambda,
    columnLocation = "interior",
    w1_ULS,
    w1_SLS,
    deadLoadFactorPier = 1.4,
    Lx,
    Ly,
    Lz,
    Mx,
    My,
    barSizeX,
    barSpacingX,
    barSizeY,
    barSpacingY,
  } = input;

  // Input validation
  const numericValues = [
    qsf,
    qst,
    D,
    Fx,
    Fy,
    Ft,
    Px,
    Py,
    Poff,
    clearCover,
    gammaSoil,
    gammaConcrete,
    fc,
    fy,
    lambda,
    w1_ULS,
    w1_SLS,
    deadLoadFactorPier,
    Lx,
    Ly,
    Lz,
    Mx,
    My,
    barSpacingX,
    barSpacingY,
  ];

  if (!numericValues.every(Number.isFinite)) {
    throw new Error("All geometric dimensions, material properties, and load values must be finite numbers.");
  }

  if (qsf <= 0 || qst <= 0) {
    throw new Error("Factored (ULS) and service (SLS) soil bearing capacities must be positive.");
  }
  if (Fx <= 0 || Fy <= 0 || Ft <= 0) {
    throw new Error("Footing dimensions (Fx, Fy, Ft) must be strictly positive.");
  }
  if (Px <= 0 || Py <= 0) {
    throw new Error("Pier dimensions (Px, Py) must be strictly positive.");
  }
  if (clearCover <= 0) {
    throw new Error("Clear cover must be positive.");
  }
  if (fc <= 0 || fy <= 0) {
    throw new Error("Concrete compressive strength f'c and steel yield strength fy must be positive.");
  }
  if (lambda <= 0 || lambda > 1.0) {
    throw new Error("Concrete density factor lambda must be within (0, 1.0].");
  }
  if (gammaSoil <= 0 || gammaConcrete <= 0) {
    throw new Error("Soil and concrete unit weights must be positive.");
  }
  if (barSpacingX <= 0 || barSpacingY <= 0) {
    throw new Error("Reinforcement bar spacing must be positive.");
  }
  if (Px >= Fx || Py >= Fy) {
    throw new Error(`Pier dimensions (Px=${Px}, Py=${Py}) must be smaller than footing dimensions (Fx=${Fx}, Fy=${Fy}).`);
  }

  const Pl = D - Poff - Ft;
  if (Pl <= 0) {
    throw new Error(
      `Pier length Pl = D - Poff - Ft (${D} - ${Poff} - ${Ft} = ${Pl} mm) must be positive. Check bearing depth D and thickness Ft.`,
    );
  }

  const nominalBarDia = CANADIAN_BAR_DIAMETERS[effectiveDepthBarSize] ?? 30;
  const d = Ft - clearCover - nominalBarDia;
  if (d <= 0) {
    throw new Error(`Effective flexural depth d = Ft - cover - barDia (${Ft} - ${clearCover} - ${nominalBarDia} = ${d} mm) must be positive.`);
  }

  // Basic Footing Geometry
  const area = (Fx / 1000) * (Fy / 1000); // m²

  // Overburden Pressures (kPa)
  // Soil depth over footing = (D - Ft) = Poff + Pl
  const soilDepth_m = (D - Ft) / 1000;
  const slabDepth_m = Ft / 1000;

  const w2_ULS = soilDepth_m * gammaSoil * 1.25;
  const w2_SLS = soilDepth_m * gammaSoil;

  const w3_ULS = slabDepth_m * gammaConcrete * 1.25;
  const w3_SLS = slabDepth_m * gammaConcrete;

  const wf_ULS = w1_ULS + w2_ULS + w3_ULS;
  const wf_SLS = w1_SLS + w2_SLS + w3_SLS;

  // Pier Self-Weight (kN)
  const pierVolume_m3 = (Px / 1000) * (Py / 1000) * (Pl / 1000);
  const pierWeight_ULS = pierVolume_m3 * gammaConcrete * deadLoadFactorPier;
  const pierWeight_SLS = pierVolume_m3 * gammaConcrete;

  // Total Axial Loads at Pier Base (kN)
  const Pf_ULS = Math.abs(Lz) + pierWeight_ULS;
  const Pf_SLS = Math.abs(Lz) / (deadLoadFactorPier || 1.4) + pierWeight_SLS;

  // Bearing Pressures (kPa)
  const qNet_ULS = Pf_ULS / area;
  const qNet_SLS = Pf_SLS / area;

  const qTotal_ULS = qNet_ULS + wf_ULS;
  const qTotal_SLS = qNet_SLS + wf_SLS;

  const totalPointLoad_ULS = qTotal_ULS * area;
  const totalPointLoad_SLS = qTotal_SLS * area;

  const bearingRatio_ULS = qTotal_ULS / qsf;
  const bearingRatio_SLS = qTotal_SLS / qst;

  // Two-Way (Punching) Shear per CSA A23.3:19 §13.3.4
  const b0 = 2 * (Px + d) + 2 * (Py + d); // mm
  const betaC = Math.max(Px, Py) / Math.min(Px, Py);

  let alphaS = 4;
  if (columnLocation === "edge") alphaS = 3;
  if (columnLocation === "corner") alphaS = 2;

  // Size effect factor per CSA A23.3 §13.3.4.3
  const sizeEffect_s = d > 300 ? 1300 / (1000 + d) : 1.0;

  // Concrete resistance factor phi_c = 0.65
  const phic = 0.65;
  const sqrtFc = Math.sqrt(fc);

  // vr expressions per §13.3.4.1 (MPa)
  const vr_a = (1 + 2 / betaC) * 0.19 * lambda * phic * sqrtFc * sizeEffect_s;
  const vr_b = ((alphaS * d) / b0 + 0.19) * lambda * phic * sqrtFc * sizeEffect_s;
  const vr_c = 0.38 * lambda * phic * sqrtFc;

  const vr = Math.min(vr_a, vr_b, vr_c);

  const Vf = Pf_ULS; // kN
  const vf = (Vf * 1000) / (b0 * d); // MPa
  const workbook_vf_literal = Vf / b0; // Dmitri literal formula =F19/F20 (kN/mm)
  const punchingRatio = vf / vr;

  // One-Way Flexural Analysis per CSA A23.3:19 §10
  // Concrete stress block parameters per CSA A23.3:19 §10.1.7
  const alpha1 = Math.max(0.67, 0.85 - 0.0015 * fc);
  const beta1 = Math.max(0.67, 0.97 - 0.0025 * fc);
  const phis = 0.85;

  const calculateDirectionFlexure = (
    cantileverSpan_m: number,
    nearWidth_m: number,
    farWidth_m: number,
    barSize: CanadianBarSize,
    barSpacing: number,
  ): DirectionFlexureResult => {
    // Distance from outer footing edge to centroid of trapezoid
    const centroidDist =
      cantileverSpan_m -
      (cantileverSpan_m * (2 * nearWidth_m + farWidth_m)) / (3 * (nearWidth_m + farWidth_m));

    // Trapezoidal tributary upward force from net pier pressure
    const tributaryArea = cantileverSpan_m * ((nearWidth_m + farWidth_m) / 2); // m²
    const Pf = qNet_ULS * tributaryArea; // kN
    const Mf = Pf * centroidDist; // kN·m

    // Theoretical flexural steel per Whitney rectangular stress block (b = 1000 mm)
    const b = 1000;
    const Mf_Nmm = Mf * 1e6;
    const discriminantTerm = (2 * Mf_Nmm) / (alpha1 * phic * fc * b);

    let AsFlex = 0;
    if (d * d > discriminantTerm) {
      const a = d - Math.sqrt(d * d - discriminantTerm);
      AsFlex = (alpha1 * phic * fc * b * a) / (phis * fy);
    } else {
      // Concrete crushing or non-tension controlled section
      AsFlex = (Mf_Nmm) / (phis * fy * 0.85 * d);
    }

    // Minimum reinforcement per CSA A23.3 §10.5.1 / §7.8
    const AsMin = 0.002 * Ft * 1000; // mm²/m
    const AsReq = Math.max(AsFlex, AsMin);

    const barArea = CANADIAN_BAR_AREAS[barSize];
    const AsProv = (1000 / barSpacing) * barArea; // mm²/m
    const ratio = AsReq / AsProv;
    const satisfied = AsProv >= AsReq;

    return {
      ab: cantileverSpan_m,
      centroidDist,
      Pf,
      Mf,
      AsFlex,
      AsMin,
      AsReq,
      barSize,
      barArea,
      barSpacing,
      AsProv,
      ratio,
      satisfied,
    };
  };

  const abx_m = (Fx - Px) / 2 / 1000;
  const aby_m = (Fy - Py) / 2 / 1000;
  const Px_m = Px / 1000;
  const Py_m = Py / 1000;
  const Fx_m = Fx / 1000;
  const Fy_m = Fy / 1000;

  const flexureX = calculateDirectionFlexure(abx_m, Py_m, Fy_m, barSizeX, barSpacingX);
  const flexureY = calculateDirectionFlexure(aby_m, Px_m, Fx_m, barSizeY, barSpacingY);

  // Check Table Rows
  const checks: FootingWithPierCheckRow[] = [
    {
      id: "bearing-uls",
      label: "Factored Soil Bearing Pressure (ULS)",
      clause: "CFEM / NBCC ULS Geotechnical",
      demand: qTotal_ULS,
      capacity: qsf,
      unit: "kPa",
      ratio: bearingRatio_ULS,
      satisfied: qTotal_ULS <= qsf,
      note: `Total gross factored pressure qTotal=${qTotal_ULS.toFixed(1)} kPa <= qsf=${qsf} kPa.`,
    },
    {
      id: "bearing-sls",
      label: "Service Soil Bearing Pressure (SLS)",
      clause: "CFEM / NBCC SLS Geotechnical",
      demand: qTotal_SLS,
      capacity: qst,
      unit: "kPa",
      ratio: bearingRatio_SLS,
      satisfied: qTotal_SLS <= qst,
      note: `Total gross service pressure qTotal=${qTotal_SLS.toFixed(1)} kPa <= qst=${qst} kPa.`,
    },
    {
      id: "punching-shear",
      label: "Two-Way (Punching) Shear Resistance",
      clause: "CSA A23.3:19 §13.3.4",
      demand: vf,
      capacity: vr,
      unit: "MPa",
      ratio: punchingRatio,
      satisfied: vf <= vr,
      note: `Factored shear stress vf=${vf.toFixed(3)} MPa <= vr=${vr.toFixed(3)} MPa (governed by clause ${
        vr === vr_a ? "13.3.4.1a" : vr === vr_b ? "13.3.4.1b" : "13.3.4.1c"
      }, size effect s=${sizeEffect_s.toFixed(3)}).`,
    },
    {
      id: "flexure-x",
      label: "Bottom Flexural Steel — X Direction",
      clause: "CSA A23.3:19 §10 & §7.8",
      demand: flexureX.AsReq,
      capacity: flexureX.AsProv,
      unit: "mm²/m",
      ratio: flexureX.ratio,
      satisfied: flexureX.satisfied,
      note: `As,req=${flexureX.AsReq.toFixed(0)} mm²/m (${flexureX.AsReq === flexureX.AsMin ? "governed by As,min" : "flexure"}) <= As,prov=${flexureX.AsProv.toFixed(0)} mm²/m (${barSizeX} @ ${barSpacingX} mm).`,
    },
    {
      id: "flexure-y",
      label: "Bottom Flexural Steel — Y Direction",
      clause: "CSA A23.3:19 §10 & §7.8",
      demand: flexureY.AsReq,
      capacity: flexureY.AsProv,
      unit: "mm²/m",
      ratio: flexureY.ratio,
      satisfied: flexureY.satisfied,
      note: `As,req=${flexureY.AsReq.toFixed(0)} mm²/m (${flexureY.AsReq === flexureY.AsMin ? "governed by As,min" : "flexure"}) <= As,prov=${flexureY.AsProv.toFixed(0)} mm²/m (${barSizeY} @ ${barSpacingY} mm).`,
    },
  ];

  const overallSatisfied = checks.every((c) => c.satisfied);

  return {
    Pl,
    area,
    d,
    w2_ULS,
    w2_SLS,
    w3_ULS,
    w3_SLS,
    wf_ULS,
    wf_SLS,
    pierWeight_ULS,
    pierWeight_SLS,
    Pf_ULS,
    Pf_SLS,
    qNet_ULS,
    qNet_SLS,
    qTotal_ULS,
    qTotal_SLS,
    totalPointLoad_ULS,
    totalPointLoad_SLS,
    bearingRatio_ULS,
    bearingRatio_SLS,
    b0,
    betaC,
    alphaS,
    sizeEffect_s,
    vr_a,
    vr_b,
    vr_c,
    vr,
    Vf,
    vf,
    workbook_vf_literal,
    punchingRatio,
    flexureX,
    flexureY,
    checks,
    overallSatisfied,
  };
}
