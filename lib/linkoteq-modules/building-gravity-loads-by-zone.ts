/**
 * Pure TypeScript calculation engine for Building Gravity Loads by Zone.
 *
 * Formulations & Standards:
 * - National Building Code of Canada (NBCC 2015 / NBCC 2020 Part 4):
 *   * Cl. 4.1.3: Limit States Design Load Combinations (1.4D, 1.25D + 1.5L + 0.5S, 1.25D + 1.5S + 0.5L, or non-coexistent roof live/snow)
 *   * Cl. 4.1.4: Dead Loads & Component Material Buildup
 *   * Cl. 4.1.5: Specified Live Loads for Use and Occupancy (Cl. 4.1.5.3 non-coexistent roof live load)
 *   * Cl. 4.1.6: Specified Snow Loads on Roofs, Slopes & Drifts
 * - CSA S16 (Design of Steel Structures) & CSA A23.3 (Design of Concrete Structures) gravity framing conventions
 * - Verified against Linko-teq private engineering workbook `Structural Loading and Calculations(shatha).xlsm`
 */

export type BuildingImportanceCategory = "Low" | "Normal" | "High" | "Post-Disaster";

export interface LoadComponent {
  name: string;
  valueKpa: number;
}

export interface BuildingZoneLevel {
  zone: string;
  level: string;
  deadLoadKpa: number;
  liveLoadKpa: number;
  snowLoadKpa: number;
  components?: readonly LoadComponent[];
  occupancyDescription?: string;
  notes?: string;
}

export interface FramingMemberInput {
  id: string;
  label: string;
  zone: string;
  level: string;
  spanM: number;
  tributaryWidthM: number;
  deadLoadKpa: number;
  liveLoadKpa: number;
  snowLoadKpa: number;
  orientation?: "Horizontal" | "Vertical" | "Skew";
  gridRef?: string;
}

export interface FramingMemberResult {
  id: string;
  label: string;
  spanM: number;
  tributaryWidthM: number;
  supportedAreaM2: number;
  unfactoredDeadLineLoadKnm: number;
  unfactoredLiveLineLoadKnm: number;
  unfactoredSnowLineLoadKnm: number;
  factoredLineLoadKnm: number;
  governingCombination: string;
  maxShearReactionKn: number;
  maxBendingMomentKnm: number;
  unfactoredDeadLineLoadPlf: number;
  unfactoredLiveLineLoadPlf: number;
  unfactoredSnowLineLoadPlf: number;
  factoredLineLoadPlf: number;
  maxShearReactionKips: number;
  maxBendingMomentKipFt: number;
}

export interface ColumnTakedownInput {
  id: string;
  columnRef: string;
  zone: string;
  level: string;
  leftWidthM: number;
  rightWidthM: number;
  topLengthM: number;
  bottomLengthM: number;
  deadLoadKpa: number;
  liveLoadKpa: number;
  snowLoadKpa: number;
  mechanicalPointLoadKn?: number;
  framingSelfWeightFactor?: number; // Standard 1.15 in Canadian practice
}

export interface ColumnTakedownResult {
  id: string;
  columnRef: string;
  tributaryAreaM2: number;
  tributaryAreaSqFt: number;
  effectiveWidthM: number;
  effectiveLengthM: number;
  unfactoredDeadLoadKn: number;
  unfactoredLiveLoadKn: number;
  unfactoredSnowLoadKn: number;
  mechanicalLoadKn: number;
  factoredAxialDemandKn: number;
  governingCombination: string;
  unfactoredDeadLoadKips: number;
  unfactoredLiveLoadKips: number;
  unfactoredSnowLoadKips: number;
  factoredAxialDemandKips: number;
}

export interface BuildingZoneSummaryRow extends BuildingZoneLevel {
  peakFactoredPressureKpa: number;
  governingCombination: string;
  deadLoadPsf: number;
  liveLoadPsf: number;
  snowLoadPsf: number;
  peakFactoredPressurePsf: number;
}

export interface BuildingGravityLoadsInput {
  zones: readonly BuildingZoneLevel[];
  framingMembers: readonly FramingMemberInput[];
  columns: readonly ColumnTakedownInput[];
  importanceCategory?: BuildingImportanceCategory;
}

export interface BuildingGravityLoadsResult {
  summaryTable: readonly BuildingZoneSummaryRow[];
  framingResults: readonly FramingMemberResult[];
  columnResults: readonly ColumnTakedownResult[];
  totals: {
    totalFramingSupportedAreaM2: number;
    totalColumnTakedownAreaM2: number;
    totalUnfactoredDeadLoadKn: number;
    totalUnfactoredLiveLoadKn: number;
    totalUnfactoredSnowLoadKn: number;
    totalFactoredGravityAxialKn: number;
  };
  warnings: readonly string[];
}

// Unit conversion constants
const KPA_TO_PSF = 20.8854342;
const KNM_TO_PLF = 68.5217658;
const KN_TO_KIPS = 0.224808943;
const KNM_TO_KIPFT = 0.737562149;
const M2_TO_SQFT = 10.7639104;

export const DEFAULT_IMPORTANCE_FACTORS: Record<BuildingImportanceCategory, { ULS: number; SLS: number }> = {
  Low: { ULS: 0.8, SLS: 0.9 },
  Normal: { ULS: 1.0, SLS: 1.0 },
  High: { ULS: 1.15, SLS: 1.0 },
  "Post-Disaster": { ULS: 1.25, SLS: 1.0 },
};

/**
 * Standard workbook zones from `Structural Loading and Calculations(shatha).xlsm`.
 */
export const STANDARD_WORKBOOK_ZONES: readonly BuildingZoneLevel[] = [
  {
    zone: "Bus Garage",
    level: "SOG",
    deadLoadKpa: 1.0,
    liveLoadKpa: 12.0,
    snowLoadKpa: 0.0,
    occupancyDescription: "Heavy vehicle slab-on-grade bus parking and turning apron",
    components: [{ name: "Partition Walls", valueKpa: 1.0 }],
  },
  {
    zone: "Bus Garage",
    level: "Roof",
    deadLoadKpa: 2.4,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.435265,
    occupancyDescription: "Long-span insulated steel joist roof with solar preheat",
    components: [
      { name: "Roof Assembly", valueKpa: 0.6 },
      { name: "Roof Deck", valueKpa: 0.15 },
      { name: "Insulation (rigid)", valueKpa: 0.05 },
      { name: "Joists and Joist Girders", valueKpa: 0.5 },
      { name: "M&E Services", valueKpa: 0.5 },
      { name: "Solar Panels and Preheat", valueKpa: 0.6 },
    ],
  },
  {
    zone: "Bus Maintenance (1-3)",
    level: "SOG",
    deadLoadKpa: 1.5,
    liveLoadKpa: 12.0,
    snowLoadKpa: 0.0,
    occupancyDescription: "Maintenance bay service slab with washdown & repair partitions",
    components: [{ name: "Partition Walls", valueKpa: 1.5 }],
  },
  {
    zone: "Bus Maintenance (1-3)",
    level: "Low Roof",
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.28,
    occupancyDescription: "Low roof adjacent to high roof step (base snow without drift)",
    components: [
      { name: "Roof Assembly + Deck", valueKpa: 0.75 },
      { name: "Insulation (rigid)", valueKpa: 0.05 },
      { name: "Joists and Girders", valueKpa: 0.5 },
      { name: "M&E Services", valueKpa: 0.5 },
    ],
  },
  {
    zone: "Maintenance - High Roof",
    level: "High Roof",
    deadLoadKpa: 2.1,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.332646,
    occupancyDescription: "High-bay steel truss roof over primary bus lift maintenance",
    components: [
      { name: "Roof Assembly", valueKpa: 0.6 },
      { name: "Roof Deck", valueKpa: 0.15 },
      { name: "Insulation (rigid)", valueKpa: 0.05 },
      { name: "Steel Trusses", valueKpa: 0.8 },
      { name: "M&E Services", valueKpa: 0.5 },
    ],
  },
  {
    zone: "Bus Drive Aisle",
    level: "Low Roof",
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.370857,
    occupancyDescription: "Covered bus transit drive aisle connecting parking to service bays",
    components: [
      { name: "Roof Assembly + Deck", valueKpa: 0.75 },
      { name: "Insulation (rigid)", valueKpa: 0.05 },
      { name: "Joists and Joist Girders", valueKpa: 0.5 },
      { name: "M&E Services", valueKpa: 0.5 },
    ],
  },
  {
    zone: "Mezzanine",
    level: "2nd Floor",
    deadLoadKpa: 4.2,
    liveLoadKpa: 4.8,
    snowLoadKpa: 0.0,
    occupancyDescription: "Suspended 150mm composite concrete slab equipment & office mezzanine",
    components: [
      { name: "Composite Slab (150mm min)", valueKpa: 2.4 },
      { name: "Steel Framing", valueKpa: 0.3 },
      { name: "Partition Allowance", valueKpa: 1.0 },
      { name: "M&E Services", valueKpa: 0.5 },
    ],
  },
  {
    zone: "Parking Garage",
    level: "Floors",
    deadLoadKpa: 1.0,
    liveLoadKpa: 2.4,
    snowLoadKpa: 0.0,
    occupancyDescription: "Multi-level automobile parking deck per NBCC 4.1.5.3",
    components: [{ name: "Finishes and Partitions", valueKpa: 1.0 }],
  },
  {
    zone: "Office",
    level: "1st & 2nd Floor",
    deadLoadKpa: 4.81,
    liveLoadKpa: 2.4,
    snowLoadKpa: 0.0,
    occupancyDescription: "Administration office floor: composite deck with 1.0 kPa partition allowance",
    components: [
      { name: "Composite Slab (159mm min)", valueKpa: 3.36 },
      { name: "Framing Self-Weight", valueKpa: 0.3 },
      { name: "M&E Services", valueKpa: 0.15 },
      { name: "Demountable Partitions", valueKpa: 1.0 },
    ],
  },
  {
    zone: "Office",
    level: "Roof (Green Roof)",
    deadLoadKpa: 7.46,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.28,
    occupancyDescription: "Extensive green roof over concrete composite deck",
    components: [
      { name: "Composite Deck & Assembly", valueKpa: 3.96 },
      { name: "Rigid Insulation", valueKpa: 0.05 },
      { name: "Steel Framing", valueKpa: 0.3 },
      { name: "M&E Services", valueKpa: 0.15 },
      { name: "Extensive Green Roof Media", valueKpa: 3.0 },
    ],
  },
];

export const STANDARD_WORKBOOK_FRAMING: readonly FramingMemberInput[] = [
  {
    id: "J-BDA-1",
    label: "Joist 1 (Grids 1-5, Q)",
    zone: "Bus Drive Aisle",
    level: "Low Roof",
    spanM: 33.0,
    tributaryWidthM: 9.75,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.370857,
    orientation: "Horizontal",
    gridRef: "Between 1-5 and Q",
  },
  {
    id: "J-BDA-2",
    label: "Joist 2 (Grids 1-5, P)",
    zone: "Bus Drive Aisle",
    level: "Low Roof",
    spanM: 33.0,
    tributaryWidthM: 18.75,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.370857,
    orientation: "Horizontal",
    gridRef: "Between 1-5 and P",
  },
  {
    id: "J-BM-10-11-JK",
    label: "Joist J-K (Grids 10-11, Drift)",
    zone: "Bus Maintenance (1-3)",
    level: "Low Roof",
    spanM: 13.0,
    tributaryWidthM: 1.8233,
    deadLoadKpa: 1.8,
    liveLoadKpa: 0.0, // Non-coexistent roof live load per NBCC 4.1.5.3 (snow governs)
    snowLoadKpa: 4.14,
    orientation: "Vertical",
    gridRef: "Between 10-11 and J-K",
  },
  {
    id: "J-BM-10-11-KL",
    label: "Joist K-L (Grids 10-11, Base Snow)",
    zone: "Bus Maintenance (1-3)",
    level: "Low Roof",
    spanM: 13.0,
    tributaryWidthM: 1.8233,
    deadLoadKpa: 1.8,
    liveLoadKpa: 0.0, // Non-coexistent roof live load per NBCC 4.1.5.3 (snow governs)
    snowLoadKpa: 1.28,
    orientation: "Vertical",
    gridRef: "Between 10-11 and K-L",
  },
  {
    id: "J-BM-17-18-IJ",
    label: "Joist I-J (Grids 17-18, Long Span)",
    zone: "Bus Maintenance (1-3)",
    level: "Low Roof",
    spanM: 16.0,
    tributaryWidthM: 1.8125,
    deadLoadKpa: 1.8,
    liveLoadKpa: 0.0,
    snowLoadKpa: 4.14,
    orientation: "Vertical",
    gridRef: "Between 17-18 and I-J",
  },
];

export const STANDARD_WORKBOOK_COLUMNS: readonly ColumnTakedownInput[] = [
  {
    id: "COL-A-7",
    columnRef: "Column A-7",
    zone: "Bus Maintenance (1-3)",
    level: "Roof / Column Line A",
    leftWidthM: 0.0,
    rightWidthM: 10.15,
    topLengthM: 0.0,
    bottomLengthM: 24.0,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.28,
    framingSelfWeightFactor: 1.15,
  },
  {
    id: "COL-A-9",
    columnRef: "Column A-9",
    zone: "Bus Maintenance (1-3)",
    level: "Roof / Column Line A",
    leftWidthM: 10.15,
    rightWidthM: 10.15,
    topLengthM: 0.0,
    bottomLengthM: 24.0,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.28,
    framingSelfWeightFactor: 1.15,
  },
  {
    id: "COL-D-7",
    columnRef: "Column D-7",
    zone: "Bus Drive Aisle",
    level: "Roof / Column Line D",
    leftWidthM: 0.0,
    rightWidthM: 15.2085,
    topLengthM: 0.0,
    bottomLengthM: 24.0,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 1.370857,
    framingSelfWeightFactor: 1.15,
  },
  {
    id: "COL-D-10",
    columnRef: "Column D-10",
    zone: "Bus Maintenance (1-3)",
    level: "High/Low Step Column",
    leftWidthM: 10.15,
    rightWidthM: 13.0,
    topLengthM: 0.0,
    bottomLengthM: 24.0,
    deadLoadKpa: 1.8,
    liveLoadKpa: 1.0,
    snowLoadKpa: 4.14,
    mechanicalPointLoadKn: 25.0,
    framingSelfWeightFactor: 1.15,
  },
];

export const DEFAULT_BUILDING_GRAVITY_LOADS_INPUT: BuildingGravityLoadsInput = {
  zones: STANDARD_WORKBOOK_ZONES,
  framingMembers: STANDARD_WORKBOOK_FRAMING,
  columns: STANDARD_WORKBOOK_COLUMNS,
  importanceCategory: "Normal",
};

/**
 * Computes NBCC 4.1.3 Factored Limit States Load Combinations:
 * Case 1: 1.4 * D
 * Case 2: 1.25 * D + 1.5 * L + 0.5 * S
 * Case 3: 1.25 * D + 1.5 * S + 0.5 * L
 */
export function computeFactoredGravityCombination(
  D: number,
  L: number,
  S: number,
): { factored: number; combination: string } {
  const case1 = 1.4 * D;
  const case2 = 1.25 * D + 1.5 * L + 0.5 * S;
  const case3 = 1.25 * D + 1.5 * S + 0.5 * L;

  if (case1 >= case2 && case1 >= case3) {
    return { factored: case1, combination: "1.4D (Dead Load Only)" };
  } else if (case2 >= case3) {
    return { factored: case2, combination: "1.25D + 1.5L + 0.5S (Live Load Principal)" };
  } else {
    return { factored: case3, combination: "1.25D + 1.5S + 0.5L (Snow Load Principal)" };
  }
}

/**
 * Validates inputs to ensure non-negative finite numbers and non-empty IDs.
 */
export function validateBuildingGravityLoadsInput(
  input: unknown,
): asserts input is BuildingGravityLoadsInput {
  if (!input || typeof input !== "object") {
    throw new Error("Invalid input: must be an object");
  }

  const { zones, framingMembers, columns } = input as Partial<BuildingGravityLoadsInput>;

  if (!Array.isArray(zones) || zones.length === 0) {
    throw new Error("Invalid input: at least one building zone is required");
  }

  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (!z.zone || typeof z.zone !== "string" || !z.level || typeof z.level !== "string") {
      throw new Error(`Zone ${i + 1}: zone and level name strings are required`);
    }
    if (!Number.isFinite(z.deadLoadKpa) || z.deadLoadKpa < 0) {
      throw new Error(`Zone ${z.zone} (${z.level}): deadLoadKpa must be a non-negative finite number`);
    }
    if (!Number.isFinite(z.liveLoadKpa) || z.liveLoadKpa < 0) {
      throw new Error(`Zone ${z.zone} (${z.level}): liveLoadKpa must be a non-negative finite number`);
    }
    if (!Number.isFinite(z.snowLoadKpa) || z.snowLoadKpa < 0) {
      throw new Error(`Zone ${z.zone} (${z.level}): snowLoadKpa must be a non-negative finite number`);
    }
  }

  if (Array.isArray(framingMembers)) {
    for (let i = 0; i < framingMembers.length; i++) {
      const f = framingMembers[i];
      if (!Number.isFinite(f.spanM) || f.spanM <= 0) {
        throw new Error(`Framing member ${f.label || i + 1}: spanM must be a positive finite number`);
      }
      if (!Number.isFinite(f.tributaryWidthM) || f.tributaryWidthM <= 0) {
        throw new Error(`Framing member ${f.label || i + 1}: tributaryWidthM must be a positive finite number`);
      }
    }
  }

  if (Array.isArray(columns)) {
    for (let i = 0; i < columns.length; i++) {
      const c = columns[i];
      if (
        !Number.isFinite(c.leftWidthM) ||
        c.leftWidthM < 0 ||
        !Number.isFinite(c.rightWidthM) ||
        c.rightWidthM < 0 ||
        !Number.isFinite(c.topLengthM) ||
        c.topLengthM < 0 ||
        !Number.isFinite(c.bottomLengthM) ||
        c.bottomLengthM < 0
      ) {
        throw new Error(`Column ${c.columnRef || i + 1}: tributary dimensions must be non-negative finite numbers`);
      }
    }
  }
}

/**
 * Main calculation engine for Building Gravity Loads by Zone.
 */
export function calculateBuildingGravityLoads(
  rawInput: BuildingGravityLoadsInput,
): BuildingGravityLoadsResult {
  validateBuildingGravityLoadsInput(rawInput);

  const warnings: string[] = [];

  // 1. Process Zone Summary Table
  const summaryTable: BuildingZoneSummaryRow[] = rawInput.zones.map((z) => {
    const { factored, combination } = computeFactoredGravityCombination(
      z.deadLoadKpa,
      z.liveLoadKpa,
      z.snowLoadKpa,
    );

    if (z.liveLoadKpa > 10.0) {
      warnings.push(
        `Zone "${z.zone} (${z.level})": Heavy vehicular/storage live load (${z.liveLoadKpa} kPa / ${(z.liveLoadKpa * KPA_TO_PSF).toFixed(1)} psf) detected. Verify punch-through shear and wheel axle contact footprint.`,
      );
    }
    if (z.snowLoadKpa > 3.5) {
      warnings.push(
        `Zone "${z.zone} (${z.level})": High drifted snow accumulation (${z.snowLoadKpa} kPa / ${(z.snowLoadKpa * KPA_TO_PSF).toFixed(1)} psf) detected. Verify parapet/step sliding and adjacent high roof shedding.`,
      );
    }

    return {
      ...z,
      peakFactoredPressureKpa: factored,
      governingCombination: combination,
      deadLoadPsf: z.deadLoadKpa * KPA_TO_PSF,
      liveLoadPsf: z.liveLoadKpa * KPA_TO_PSF,
      snowLoadPsf: z.snowLoadKpa * KPA_TO_PSF,
      peakFactoredPressurePsf: factored * KPA_TO_PSF,
    };
  });

  // 2. Process Framing Members
  let totalFramingSupportedAreaM2 = 0;
  const framingResults: FramingMemberResult[] = (rawInput.framingMembers || []).map((f) => {
    const area = f.spanM * f.tributaryWidthM;
    totalFramingSupportedAreaM2 += area;

    const w_D = f.deadLoadKpa * f.tributaryWidthM;
    const w_L = f.liveLoadKpa * f.tributaryWidthM;
    const w_S = f.snowLoadKpa * f.tributaryWidthM;

    const { factored: w_f, combination } = computeFactoredGravityCombination(w_D, w_L, w_S);

    const shearReactionKn = (w_f * f.spanM) / 2;
    const bendingMomentKnm = (w_f * f.spanM * f.spanM) / 8;

    if (f.spanM > 25.0) {
      warnings.push(
        `Framing member "${f.label}": Long span (${f.spanM} m) exceeds 25 m. Verify live-load deflection, camber, and joist bridging/vibration criteria per CSA S16.`,
      );
    }

    return {
      id: f.id,
      label: f.label,
      spanM: f.spanM,
      tributaryWidthM: f.tributaryWidthM,
      supportedAreaM2: area,
      unfactoredDeadLineLoadKnm: w_D,
      unfactoredLiveLineLoadKnm: w_L,
      unfactoredSnowLineLoadKnm: w_S,
      factoredLineLoadKnm: w_f,
      governingCombination: combination,
      maxShearReactionKn: shearReactionKn,
      maxBendingMomentKnm: bendingMomentKnm,
      unfactoredDeadLineLoadPlf: w_D * KNM_TO_PLF,
      unfactoredLiveLineLoadPlf: w_L * KNM_TO_PLF,
      unfactoredSnowLineLoadPlf: w_S * KNM_TO_PLF,
      factoredLineLoadPlf: w_f * KNM_TO_PLF,
      maxShearReactionKips: shearReactionKn * KN_TO_KIPS,
      maxBendingMomentKipFt: bendingMomentKnm * KNM_TO_KIPFT,
    };
  });

  // 3. Process Column Takedowns
  let totalColumnTakedownAreaM2 = 0;
  let totalUnfactoredDeadLoadKn = 0;
  let totalUnfactoredLiveLoadKn = 0;
  let totalUnfactoredSnowLoadKn = 0;
  let totalFactoredGravityAxialKn = 0;

  const columnResults: ColumnTakedownResult[] = (rawInput.columns || []).map((c) => {
    const effWidth = (c.leftWidthM + c.rightWidthM) / 2;
    const effLength = (c.topLengthM + c.bottomLengthM) / 2;
    const tribArea = effWidth * effLength;
    totalColumnTakedownAreaM2 += tribArea;

    const swFactor = c.framingSelfWeightFactor ?? 1.15;
    const mech = c.mechanicalPointLoadKn ?? 0.0;

    const P_D = c.deadLoadKpa * tribArea * swFactor;
    const P_L = c.liveLoadKpa * tribArea;
    const P_S = c.snowLoadKpa * tribArea + mech;

    const { factored: P_f, combination } = computeFactoredGravityCombination(P_D, P_L, P_S);

    totalUnfactoredDeadLoadKn += P_D;
    totalUnfactoredLiveLoadKn += P_L;
    totalUnfactoredSnowLoadKn += P_S;
    totalFactoredGravityAxialKn += P_f;

    return {
      id: c.id,
      columnRef: c.columnRef,
      tributaryAreaM2: tribArea,
      tributaryAreaSqFt: tribArea * M2_TO_SQFT,
      effectiveWidthM: effWidth,
      effectiveLengthM: effLength,
      unfactoredDeadLoadKn: P_D,
      unfactoredLiveLoadKn: P_L,
      unfactoredSnowLoadKn: P_S,
      mechanicalLoadKn: mech,
      factoredAxialDemandKn: P_f,
      governingCombination: combination,
      unfactoredDeadLoadKips: P_D * KN_TO_KIPS,
      unfactoredLiveLoadKips: P_L * KN_TO_KIPS,
      unfactoredSnowLoadKips: P_S * KN_TO_KIPS,
      factoredAxialDemandKips: P_f * KN_TO_KIPS,
    };
  });

  return {
    summaryTable,
    framingResults,
    columnResults,
    totals: {
      totalFramingSupportedAreaM2,
      totalColumnTakedownAreaM2,
      totalUnfactoredDeadLoadKn,
      totalUnfactoredLiveLoadKn,
      totalUnfactoredSnowLoadKn,
      totalFactoredGravityAxialKn,
    },
    warnings,
  };
}
