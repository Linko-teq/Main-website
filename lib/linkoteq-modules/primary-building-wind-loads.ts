/**
 * Primary Building Wind Loads — NBCC 2015 / NBCC 2020 Part 4, Cl. 4.1.7 (Static Procedure)
 *
 * Pure TypeScript calculation engine for specified external, internal, and net
 * wind pressures, along-wind base shear, overturning moment, and roof uplift
 * for rectangular buildings under NBCC Part 4 Static Procedure.
 *
 * Units: SI Metric (kPa, m, m², kN, kN·m).
 */

export type WindImportanceCategory =
  | "low"
  | "normal"
  | "high"
  | "post-disaster";

export type WindLimitState = "ULS" | "SLS";

export type WindTerrainExposure = "open" | "rough";

export type WindEnclosureCategory = "category1" | "category2" | "category3";

export interface PrimaryBuildingWindInput {
  /** NBCC edition label for traceability ("NBCC 2020" | "NBCC 2015") */
  codeEdition: "NBCC 2020" | "NBCC 2015";
  /** Limit state: ULS (1/50 pressure, Iw per Table 4.1.7.3) or SLS (1/10 pressure, Iw = 0.75) */
  limitState: WindLimitState;
  /** Building importance category (NBCC Table 4.1.2.1) */
  importanceCategory: WindImportanceCategory;
  /** Reference velocity pressure q (kPa): q_1/50 for ULS or q_1/10 for SLS */
  referencePressureKpa: number;
  /** Terrain exposure type (NBCC Cl. 4.1.7.3(5)) */
  terrainExposure: WindTerrainExposure;
  /** Internal pressure enclosure category (NBCC Cl. 4.1.7.7) */
  enclosureCategory: WindEnclosureCategory;
  /** Building width perpendicular to wind B (m) */
  buildingWidthM: number;
  /** Building depth parallel to wind D (m) */
  buildingDepthM: number;
  /** Building mean roof / eave height H (m) */
  buildingHeightM: number;
  /** Topographic factor Ct (>= 1.0, NBCC Cl. 4.1.7.4) */
  topographicFactorCt: number;
  /** External gust effect factor Cg (default 2.0 for primary structure, NBCC Cl. 4.1.7.3(6)) */
  gustFactorCg: number;
  /** Internal gust effect factor Cgi (default 2.0, or 1.0 for large volume, NBCC Cl. 4.1.7.7) */
  internalGustFactorCgi: number;
  /** ULS wind load factor alpha_W (default 1.4 per NBCC Table 4.1.3.2-A) */
  windLoadFactor: number;
}

export interface SurfaceWindPressure {
  id: string;
  label: string;
  referenceHeightM: number;
  exposureFactorCe: number;
  cp: number;
  externalPressureKpa: number;
  netPressurePosCpiKpa: number;
  netPressureNegCpiKpa: number;
  governingNetPressureKpa: number;
  factoredNetPressureKpa: number;
}

export interface PrimaryBuildingWindResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  input: PrimaryBuildingWindInput;
  /** Importance factor Iw */
  importanceFactorIw: number;
  /** Aspect ratio H / D */
  aspectRatioHD: number;
  /** Slenderness ratio H / min(B, D) */
  slendernessRatio: number;
  /** Whether building qualifies for NBCC Cl. 4.1.7.2 Static Procedure */
  staticProcedureEligible: boolean;
  /** Exposure factor Ce at roof height H */
  ceRoof: number;
  /** Exposure factor Ce at mid-height H/2 */
  ceMidHeight: number;
  /** Internal pressure coefficients [Cpi_neg, Cpi_pos] */
  cpiMin: number;
  cpiMax: number;
  /** Specified internal pressures (kPa) */
  internalPressureMinKpa: number;
  internalPressureMaxKpa: number;
  /** External pressure coefficients */
  cpWindward: number;
  cpLeeward: number;
  cpSideWall: number;
  cpRoofWindward: number;
  cpRoofInterior: number;
  /** Surface-by-surface pressure table */
  surfaces: SurfaceWindPressure[];
  /** Combined windward + leeward horizontal drag pressure (kPa) */
  totalHorizontalPressureKpa: number;
  /** Factored combined horizontal drag pressure (kPa) */
  factoredHorizontalPressureKpa: number;
  /** Projected windward area B * H (m²) */
  projectedWallAreaM2: number;
  /** Roof plan area B * D (m²) */
  roofPlanAreaM2: number;
  /** Unfactored along-wind base shear V_W (kN) */
  baseShearKn: number;
  /** Factored along-wind base shear V_fW (kN) */
  factoredBaseShearKn: number;
  /** Unfactored overturning moment M_OT (kN·m) */
  overturningMomentKnm: number;
  /** Factored overturning moment M_fOT (kN·m) */
  factoredOverturningMomentKnm: number;
  /** Unfactored governing roof uplift force (kN, positive upward) */
  roofUpliftForceKn: number;
  /** Factored governing roof uplift force (kN, positive upward) */
  factoredRoofUpliftForceKn: number;
}

export interface PrimaryBuildingWindPreset {
  id: string;
  label: string;
  description: string;
  input: PrimaryBuildingWindInput;
}

export const PRIMARY_BUILDING_WIND_PRESETS: readonly PrimaryBuildingWindPreset[] = [
  {
    id: "low-rise-warehouse-open",
    label: "Low-Rise Warehouse (Open Terrain, ULS)",
    description: "Normal importance, q = 0.45 kPa, B = 30 m, D = 20 m, H = 8 m, Open terrain, Category 2 enclosure.",
    input: {
      codeEdition: "NBCC 2020",
      limitState: "ULS",
      importanceCategory: "normal",
      referencePressureKpa: 0.45,
      terrainExposure: "open",
      enclosureCategory: "category2",
      buildingWidthM: 30,
      buildingDepthM: 20,
      buildingHeightM: 8,
      topographicFactorCt: 1.0,
      gustFactorCg: 2.0,
      internalGustFactorCgi: 2.0,
      windLoadFactor: 1.4,
    },
  },
  {
    id: "medium-rise-office-rough",
    label: "Medium-Rise Office (Rough Terrain, ULS)",
    description: "Normal importance, q = 0.50 kPa, B = 24 m, D = 18 m, H = 24 m, Rough terrain, Category 1 enclosed.",
    input: {
      codeEdition: "NBCC 2020",
      limitState: "ULS",
      importanceCategory: "normal",
      referencePressureKpa: 0.5,
      terrainExposure: "rough",
      enclosureCategory: "category1",
      buildingWidthM: 24,
      buildingDepthM: 18,
      buildingHeightM: 24,
      topographicFactorCt: 1.0,
      gustFactorCg: 2.0,
      internalGustFactorCgi: 2.0,
      windLoadFactor: 1.4,
    },
  },
  {
    id: "post-disaster-facility-open",
    label: "Post-Disaster Facility (Open Terrain, ULS)",
    description: "Post-disaster importance (Iw = 1.25), q = 0.55 kPa, B = 20 m, D = 15 m, H = 12 m, Open terrain.",
    input: {
      codeEdition: "NBCC 2020",
      limitState: "ULS",
      importanceCategory: "post-disaster",
      referencePressureKpa: 0.55,
      terrainExposure: "open",
      enclosureCategory: "category1",
      buildingWidthM: 20,
      buildingDepthM: 15,
      buildingHeightM: 12,
      topographicFactorCt: 1.0,
      gustFactorCg: 2.0,
      internalGustFactorCgi: 2.0,
      windLoadFactor: 1.4,
    },
  },
];

export const DEFAULT_PRIMARY_BUILDING_WIND_INPUT: PrimaryBuildingWindInput =
  PRIMARY_BUILDING_WIND_PRESETS[0].input;

/**
 * NBCC Table 4.1.7.3 — Importance Factor for Wind Load (Iw)
 */
export function getWindImportanceFactor(
  category: WindImportanceCategory,
  limitState: WindLimitState
): number {
  if (limitState === "SLS") {
    return 0.75;
  }
  switch (category) {
    case "low":
      return 0.8;
    case "normal":
      return 1.0;
    case "high":
      return 1.15;
    case "post-disaster":
      return 1.25;
  }
}

/**
 * NBCC Cl. 4.1.7.3(5) — Exposure Factor Ce for Static Procedure
 * Open terrain: Ce = (h / 10)^0.2 >= 0.9
 * Rough terrain: Ce = 0.7 * (h / 12)^0.3 >= 0.7
 */
export function computeExposureFactorCe(
  heightM: number,
  terrain: WindTerrainExposure
): number {
  if (terrain === "open") {
    return Math.max(0.9, Math.pow(heightM / 10, 0.2));
  }
  return Math.max(0.7, 0.7 * Math.pow(heightM / 12, 0.3));
}

/**
 * NBCC Cl. 4.1.7.7 — Internal Pressure Coefficient Range [Cpi_min, Cpi_max]
 */
export function getInternalPressureCoefficients(
  enclosure: WindEnclosureCategory
): { cpiMin: number; cpiMax: number } {
  switch (enclosure) {
    case "category1":
      return { cpiMin: -0.15, cpiMax: 0.0 };
    case "category2":
      return { cpiMin: -0.45, cpiMax: 0.3 };
    case "category3":
      return { cpiMin: -0.7, cpiMax: 0.7 };
  }
}

/**
 * NBCC Commentary I (Fig. I-15) — External Pressure Coefficients Cp for Rectangular Buildings
 */
export function computeExternalPressureCoefficients(aspectRatioHD: number): {
  cpWindward: number;
  cpLeeward: number;
  cpSideWall: number;
  cpRoofWindward: number;
  cpRoofInterior: number;
} {
  let cpWindward: number;
  let cpLeeward: number;

  if (aspectRatioHD <= 0.25) {
    cpWindward = 0.6;
    cpLeeward = -0.3;
  } else if (aspectRatioHD >= 1.0) {
    cpWindward = 0.8;
    cpLeeward = -0.5;
  } else {
    const t = (aspectRatioHD - 0.25) / 0.75;
    cpWindward = 0.6 + 0.2 * t;
    cpLeeward = -0.3 - 0.2 * t;
  }

  const cpSideWall = -0.7;
  const cpRoofWindward = -1.0;
  const cpRoofInterior = aspectRatioHD < 0.5 ? -0.5 : -0.7;

  return {
    cpWindward,
    cpLeeward,
    cpSideWall,
    cpRoofWindward,
    cpRoofInterior,
  };
}

export function validatePrimaryBuildingWindInput(
  input: PrimaryBuildingWindInput
): string[] {
  const errors: string[] = [];

  if (!Number.isFinite(input.referencePressureKpa) || input.referencePressureKpa <= 0 || input.referencePressureKpa > 5.0) {
    errors.push("Reference velocity pressure q must be a finite number between 0 and 5.0 kPa.");
  }
  if (!Number.isFinite(input.buildingWidthM) || input.buildingWidthM <= 0 || input.buildingWidthM > 500) {
    errors.push("Building width B must be a finite number between 0 and 500 m.");
  }
  if (!Number.isFinite(input.buildingDepthM) || input.buildingDepthM <= 0 || input.buildingDepthM > 500) {
    errors.push("Building depth D must be a finite number between 0 and 500 m.");
  }
  if (!Number.isFinite(input.buildingHeightM) || input.buildingHeightM <= 0 || input.buildingHeightM > 300) {
    errors.push("Building height H must be a finite number between 0 and 300 m.");
  }
  if (!Number.isFinite(input.topographicFactorCt) || input.topographicFactorCt < 1.0 || input.topographicFactorCt > 3.0) {
    errors.push("Topographic factor Ct must be between 1.0 and 3.0.");
  }
  if (!Number.isFinite(input.gustFactorCg) || input.gustFactorCg < 1.0 || input.gustFactorCg > 4.0) {
    errors.push("Gust effect factor Cg must be between 1.0 and 4.0.");
  }
  if (!Number.isFinite(input.internalGustFactorCgi) || input.internalGustFactorCgi < 1.0 || input.internalGustFactorCgi > 4.0) {
    errors.push("Internal gust factor Cgi must be between 1.0 and 4.0.");
  }
  if (!Number.isFinite(input.windLoadFactor) || input.windLoadFactor <= 0 || input.windLoadFactor > 3.0) {
    errors.push("Wind load factor alpha_W must be between 0 and 3.0.");
  }

  return errors;
}

export function calculatePrimaryBuildingWindLoads(
  input: PrimaryBuildingWindInput
): PrimaryBuildingWindResult {
  const errors = validatePrimaryBuildingWindInput(input);
  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      warnings: [],
      input,
      importanceFactorIw: 0,
      aspectRatioHD: 0,
      slendernessRatio: 0,
      staticProcedureEligible: false,
      ceRoof: 0,
      ceMidHeight: 0,
      cpiMin: 0,
      cpiMax: 0,
      internalPressureMinKpa: 0,
      internalPressureMaxKpa: 0,
      cpWindward: 0,
      cpLeeward: 0,
      cpSideWall: 0,
      cpRoofWindward: 0,
      cpRoofInterior: 0,
      surfaces: [],
      totalHorizontalPressureKpa: 0,
      factoredHorizontalPressureKpa: 0,
      projectedWallAreaM2: 0,
      roofPlanAreaM2: 0,
      baseShearKn: 0,
      factoredBaseShearKn: 0,
      overturningMomentKnm: 0,
      factoredOverturningMomentKnm: 0,
      roofUpliftForceKn: 0,
      factoredRoofUpliftForceKn: 0,
    };
  }

  const warnings: string[] = [];
  const iw = getWindImportanceFactor(input.importanceCategory, input.limitState);
  const aspectRatioHD = input.buildingHeightM / input.buildingDepthM;
  const minPlanDim = Math.min(input.buildingWidthM, input.buildingDepthM);
  const slendernessRatio = input.buildingHeightM / minPlanDim;

  const staticProcedureEligible = input.buildingHeightM <= 60 && slendernessRatio <= 4.0;
  if (!staticProcedureEligible) {
    warnings.push(
      `NBCC Cl. 4.1.7.2: Building height H = ${input.buildingHeightM.toFixed(1)} m or slenderness H/min(B,D) = ${slendernessRatio.toFixed(2)} exceeds static procedure limits (H <= 60 m and H/min(B,D) <= 4.0). Dynamic Procedure or wind tunnel testing is required.`
    );
  }
  if (input.limitState === "SLS" && Math.abs(input.windLoadFactor - 1.0) > 1e-6) {
    warnings.push(
      "SLS mode selected: NBCC serviceability combinations typically use an unfactored wind load factor of 1.0 (currently set to " +
        input.windLoadFactor.toFixed(2) +
        ")."
    );
  }
  if (input.topographicFactorCt > 1.0) {
    warnings.push(
      `Topographic factor Ct = ${input.topographicFactorCt.toFixed(2)} applied; verify hill/escarpment geometry per NBCC Cl. 4.1.7.4.`
    );
  }

  const ceRoof = computeExposureFactorCe(input.buildingHeightM, input.terrainExposure);
  const ceMidHeight = computeExposureFactorCe(input.buildingHeightM / 2, input.terrainExposure);

  const { cpiMin, cpiMax } = getInternalPressureCoefficients(input.enclosureCategory);
  // Internal pressure evaluated at mid-height Ce(H/2) per NBCC Cl. 4.1.7.7
  const internalPressureMinKpa =
    iw * input.referencePressureKpa * ceMidHeight * input.topographicFactorCt * input.internalGustFactorCgi * cpiMin;
  const internalPressureMaxKpa =
    iw * input.referencePressureKpa * ceMidHeight * input.topographicFactorCt * input.internalGustFactorCgi * cpiMax;

  const { cpWindward, cpLeeward, cpSideWall, cpRoofWindward, cpRoofInterior } =
    computeExternalPressureCoefficients(aspectRatioHD);

  const loadFactor = input.limitState === "SLS" ? 1.0 : input.windLoadFactor;

  const buildSurface = (
    id: string,
    label: string,
    refHeightM: number,
    ce: number,
    cp: number
  ): SurfaceWindPressure => {
    const ext = iw * input.referencePressureKpa * ce * input.topographicFactorCt * input.gustFactorCg * cp;
    // Net pressure p_net = p_ext - p_int (positive = inward toward building interior; negative = outward suction/uplift)
    const netPosCpi = ext - internalPressureMaxKpa;
    const netNegCpi = ext - internalPressureMinKpa;
    const governingNet =
      Math.abs(netNegCpi) >= Math.abs(netPosCpi) ? netNegCpi : netPosCpi;
    return {
      id,
      label,
      referenceHeightM: refHeightM,
      exposureFactorCe: ce,
      cp,
      externalPressureKpa: ext,
      netPressurePosCpiKpa: netPosCpi,
      netPressureNegCpiKpa: netNegCpi,
      governingNetPressureKpa: governingNet,
      factoredNetPressureKpa: governingNet * loadFactor,
    };
  };

  const windwardTop = buildSurface(
    "windward-top",
    "Windward Wall (Top, z = H)",
    input.buildingHeightM,
    ceRoof,
    cpWindward
  );
  const windwardMid = buildSurface(
    "windward-mid",
    "Windward Wall (Mid, z = H/2)",
    input.buildingHeightM / 2,
    ceMidHeight,
    cpWindward
  );
  const leeward = buildSurface(
    "leeward",
    "Leeward Wall (z = H/2)",
    input.buildingHeightM / 2,
    ceMidHeight,
    cpLeeward
  );
  const sideWall = buildSurface(
    "side-wall",
    "Side Walls (z = H/2)",
    input.buildingHeightM / 2,
    ceMidHeight,
    cpSideWall
  );
  const roofWindward = buildSurface(
    "roof-windward",
    "Roof — Windward Edge Zone (z = H)",
    input.buildingHeightM,
    ceRoof,
    cpRoofWindward
  );
  const roofInterior = buildSurface(
    "roof-interior",
    "Roof — Interior / Leeward Zone (z = H)",
    input.buildingHeightM,
    ceRoof,
    cpRoofInterior
  );

  const surfaces: SurfaceWindPressure[] = [
    windwardTop,
    windwardMid,
    leeward,
    sideWall,
    roofWindward,
    roofInterior,
  ];

  // Overall along-wind horizontal drag uses windward (top envelope) minus leeward suction (internal pressures cancel across opposite walls)
  const totalHorizontalPressureKpa = windwardTop.externalPressureKpa - leeward.externalPressureKpa;
  const factoredHorizontalPressureKpa = totalHorizontalPressureKpa * loadFactor;

  const projectedWallAreaM2 = input.buildingWidthM * input.buildingHeightM;
  const roofPlanAreaM2 = input.buildingWidthM * input.buildingDepthM;

  const baseShearKn = totalHorizontalPressureKpa * projectedWallAreaM2;
  const factoredBaseShearKn = baseShearKn * loadFactor;

  const overturningMomentKnm = baseShearKn * (input.buildingHeightM / 2);
  const factoredOverturningMomentKnm = overturningMomentKnm * loadFactor;

  // Conservative uniform roof uplift using windward edge zone governing net suction
  const roofUpliftPressureKpa = Math.max(
    0,
    -Math.min(roofWindward.netPressurePosCpiKpa, roofWindward.netPressureNegCpiKpa)
  );
  const roofUpliftForceKn = roofUpliftPressureKpa * roofPlanAreaM2;
  const factoredRoofUpliftForceKn = roofUpliftForceKn * loadFactor;

  return {
    valid: true,
    errors: [],
    warnings,
    input,
    importanceFactorIw: iw,
    aspectRatioHD,
    slendernessRatio,
    staticProcedureEligible,
    ceRoof,
    ceMidHeight,
    cpiMin,
    cpiMax,
    internalPressureMinKpa,
    internalPressureMaxKpa,
    cpWindward,
    cpLeeward,
    cpSideWall,
    cpRoofWindward,
    cpRoofInterior,
    surfaces,
    totalHorizontalPressureKpa,
    factoredHorizontalPressureKpa,
    projectedWallAreaM2,
    roofPlanAreaM2,
    baseShearKn,
    factoredBaseShearKn,
    overturningMomentKnm,
    factoredOverturningMomentKnm,
    roofUpliftForceKn,
    factoredRoofUpliftForceKn,
  };
}
