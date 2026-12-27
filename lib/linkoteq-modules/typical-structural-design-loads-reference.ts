/**
 * Typical Structural Design Loads Reference & Takeoff Engine
 *
 * Implements the Ontario Building Code (OBC 2006/2012/2024 Division B Part 4),
 * National Building Code of Canada (NBCC 2005/2010/2015/2020 Part 4), CPCA Concrete
 * Design Handbook, Ontario Concrete Block Association (OCBA), Vicwest Steel Deck Catalog,
 * and Coreslab Structures Precast Floor Technical Guide.
 *
 * Lineage & Verification:
 *   - Verified against internal engineering reference workbook from Linkoteq_Excels:
 *     "Loading_sheet.xls" (Alireza Dehghani / Giffels Associates / GEI Design Build).
 *   - Implements full schedule of building materials, components, and assemblies:
 *       1. Roof dead load layers (membranes, ballasts, fibreboards, insulation, metal decks, M&E, ceilings, joists)
 *       2. Suspended floor dead load layers (composite slab on deck, hollow core precast slabs, toppings, partitions)
 *       3. Wall and cladding elements (precast panels, flexwall panels, metal siding, hollow concrete masonry units)
 *       4. Building occupancy live loads (office, assembly/mezzanine, roof live loads)
 *   - Provides exact SI (kPa, kN/m, kN) and Imperial (psf, plf, kips) unit parity (1 psf = 0.048 kPa exact workbook factor).
 *   - Calculates ultimate limit states (ULS) and serviceability limit states (SLS) load combinations per NBCC/OBC Part 4.
 */

export type LoadCategory = "Roofs" | "Suspended Floors" | "Walls & Cladding" | "Live Loads";

export interface MaterialLoadItem {
  id: string;
  name: string;
  category: LoadCategory;
  psf: number;
  kPa: number;
  source: string;
  notes?: string;
}

export const WORKBOOK_CONVERSION_FACTOR_PSF_TO_KPA = 0.048; // Exact workbook conversion multiplier

/** Authoritative material catalog from Loading_sheet.xls (Alireza Dehghani / Giffels Associates) */
export const TYPICAL_STRUCTURAL_LOAD_CATALOG: readonly MaterialLoadItem[] = [
  // --- Roofs: Dead Load Items ---
  {
    id: "roof-4ply-gravel",
    name: '4-Ply Felt & Gravel',
    category: "Roofs",
    psf: 6.7,
    kPa: 0.3216,
    source: "OBC / CPCA Concrete Design Handbook",
    notes: "Conventional built-up bituminous roof membrane with gravel ballast",
  },
  {
    id: "roof-4ply-no-gravel",
    name: "4-Ply Felt (No Gravel)",
    category: "Roofs",
    psf: 4.2,
    kPa: 0.2016,
    source: "OBC / CPCA Concrete Design Handbook",
    notes: "Smooth surfaced or cap sheet built-up roof membrane",
  },
  {
    id: "roof-epdm-045",
    name: '0.045" Thick Single Ply EPDM',
    category: "Roofs",
    psf: 0.28,
    kPa: 0.01344,
    source: "OBC / Vicwest",
    notes: "Unballasted single-ply ethylene propylene diene monomer membrane",
  },
  {
    id: "roof-epdm-060",
    name: '0.060" Thick Single Ply EPDM',
    category: "Roofs",
    psf: 0.38,
    kPa: 0.01824,
    source: "OBC / Vicwest",
    notes: "Heavy-duty unballasted single-ply elastomeric membrane",
  },
  {
    id: "roof-ballast",
    name: "Ballast (River Washed Gravel / Stone)",
    category: "Roofs",
    psf: 12.0,
    kPa: 0.576,
    source: "OBC / Single Ply Roofing Institute (SPRI)",
    notes: "Ballast stone for loose-laid membrane systems",
  },
  {
    id: "roof-fibre-board-13mm",
    name: '13mm (0.5") Fibre Board',
    category: "Roofs",
    psf: 0.85,
    kPa: 0.0408,
    source: "OBC / CPCA",
    notes: "High-density wood fibre roof cover board",
  },
  {
    id: "roof-rigid-foam-64mm",
    name: '64mm (2.5") Rigid Foam Insulation',
    category: "Roofs",
    psf: 0.5,
    kPa: 0.024,
    source: "OBC / CPCA",
    notes: "Extruded or expanded polystyrene (XPS/EPS) roof insulation",
  },
  {
    id: "roof-rigid-foam-76mm",
    name: '76mm (3") Rigid Foam Insulation',
    category: "Roofs",
    psf: 0.612,
    kPa: 0.029376,
    source: "OBC / CPCA",
    notes: "Continuous thermal insulation layer",
  },
  {
    id: "roof-metal-deck-22ga",
    name: "38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Roofs",
    psf: 1.76,
    kPa: 0.08448,
    source: "VICWEST Catalogue",
    notes: "Standard 38mm deep corrugated roof profile steel deck",
  },
  {
    id: "roof-metal-deck-20ga",
    name: "38mm x 0.91mm THK (20 GA) Metal Deck",
    category: "Roofs",
    psf: 2.08,
    kPa: 0.09984,
    source: "VICWEST Catalogue",
    notes: "Heavy gauge 38mm deep roof steel deck",
  },
  {
    id: "roof-me-joists-beams",
    name: "M & E: For Joists & Beams",
    category: "Roofs",
    psf: 2.0,
    kPa: 0.096,
    source: "GEI Design Build Standard",
    notes: "Ducts, piping, and fixtures allowance for secondary framing",
  },
  {
    id: "roof-me-columns-footings",
    name: "M & E: For Columns & Footings",
    category: "Roofs",
    psf: 3.0,
    kPa: 0.144,
    source: "GEI Design Build Standard",
    notes: "Accumulated mechanical allowance for primary vertical members",
  },
  {
    id: "roof-ceiling-office",
    name: "Ceiling (Office Only)",
    category: "Roofs",
    psf: 2.0,
    kPa: 0.096,
    source: "OBC / CISCA",
    notes: "Acoustic tile suspended T-bar grid ceiling system",
  },
  {
    id: "roof-steel-joists",
    name: "Steel Weight: Steel Joists",
    category: "Roofs",
    psf: 3.0,
    kPa: 0.144,
    source: "CISC / Canam",
    notes: "Open web steel joist self-weight allowance",
  },
  {
    id: "roof-steel-columns-footings",
    name: "Steel Weight: For Columns & Footings Design",
    category: "Roofs",
    psf: 5.0,
    kPa: 0.24,
    source: "CISC / GEI Design Build",
    notes: "Primary steel framing self-weight allowance on foundations",
  },

  // --- Suspended Floors: Dead Load Items ---
  {
    id: "floor-slab-64mm-deck",
    name: "64mm Slab + 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 39.7,
    kPa: 1.9056,
    source: "VICWEST / CPCA",
    notes: "Composite concrete slab on ribbed metal deck (total depth 102mm)",
  },
  {
    id: "floor-slab-74mm-deck",
    name: "74mm Slab + 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 45.7,
    kPa: 2.1936,
    source: "VICWEST / CPCA",
    notes: "Composite slab with 74mm cover above ribs (total depth 112mm)",
  },
  {
    id: "floor-slab-89mm-deck",
    name: "89mm Slab + 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 51.6,
    kPa: 2.4768,
    source: "VICWEST / CPCA",
    notes: "Heavy composite floor slab (total depth 127mm)",
  },
  {
    id: "floor-slab-inv-64mm-deck",
    name: "64mm Slab + INV 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 44.3,
    kPa: 2.1264,
    source: "VICWEST / CPCA",
    notes: "Inverted fluted deck composite concrete slab",
  },
  {
    id: "floor-slab-inv-74mm-deck",
    name: "74mm Slab + INV 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 50.3,
    kPa: 2.4144,
    source: "VICWEST / CPCA",
    notes: "Inverted fluted deck composite floor slab",
  },
  {
    id: "floor-slab-inv-89mm-deck",
    name: "89mm Slab + INV 38mm x 0.76mm THK (22 GA) Metal Deck",
    category: "Suspended Floors",
    psf: 56.2,
    kPa: 2.6976,
    source: "VICWEST / CPCA",
    notes: "Inverted fluted heavy composite slab",
  },
  {
    id: "floor-coreslab-200mm",
    name: '200mm (8") CORESLAB',
    category: "Suspended Floors",
    psf: 62.0,
    kPa: 2.976,
    source: "CORESLAB STRUCTURES Catalogue",
    notes: "Prestressed hollow core precast concrete floor plank",
  },
  {
    id: "floor-coreslab-250mm",
    name: '250mm (10") CORESLAB',
    category: "Suspended Floors",
    psf: 72.0,
    kPa: 3.456,
    source: "CORESLAB STRUCTURES Catalogue",
    notes: "Prestressed hollow core precast plank for medium spans",
  },
  {
    id: "floor-coreslab-300mm",
    name: '300mm (12") CORESLAB',
    category: "Suspended Floors",
    psf: 86.0,
    kPa: 4.128,
    source: "CORESLAB STRUCTURES Catalogue",
    notes: "Heavy precast hollow core plank for long spans",
  },
  {
    id: "floor-topping-normal-10mm",
    name: "Normal Density Conc. Topping (per 10mm THK)",
    category: "Suspended Floors",
    psf: 5.0,
    kPa: 0.24,
    source: "CPCA Concrete Design Handbook",
    notes: "Density ~24 kN/m3 (150 pcf), 0.24 kPa per 10mm thickness",
  },
  {
    id: "floor-topping-semi-low-10mm",
    name: "Semi-Low Density Conc. Topping (per 10mm THK)",
    category: "Suspended Floors",
    psf: 3.96,
    kPa: 0.19008,
    source: "CPCA Concrete Design Handbook",
    notes: "Structural semi-lightweight topping, 0.19 kPa per 10mm",
  },
  {
    id: "floor-topping-low-10mm",
    name: "Low Density Conc. Topping (per 10mm THK)",
    category: "Suspended Floors",
    psf: 3.125,
    kPa: 0.15,
    source: "CPCA Concrete Design Handbook",
    notes: "Cellular / insulating lightweight topping, 0.15 kPa per 10mm",
  },
  {
    id: "floor-superimposed-partition",
    name: "Superimposed DL (Partitions)",
    category: "Suspended Floors",
    psf: 20.0,
    kPa: 0.96,
    source: "OBC / NBCC Part 4",
    notes: "Demountable or permanent drywall partitions minimum allowance (OBC 4.1.5.1)",
  },
  {
    id: "floor-me-below",
    name: "M & E (Below Floor)",
    category: "Suspended Floors",
    psf: 3.0,
    kPa: 0.144,
    source: "GEI Design Build Standard",
    notes: "HVAC piping, conduit, and fire protection under suspended floor",
  },
  {
    id: "floor-ceiling-below",
    name: "Ceiling (Below Floor)",
    category: "Suspended Floors",
    psf: 2.0,
    kPa: 0.096,
    source: "CISCA / OBC",
    notes: "Suspended ceiling system on underside of floor",
  },
  {
    id: "floor-structural-steel",
    name: "Structural Steel Framing (Floor)",
    category: "Suspended Floors",
    psf: 8.0,
    kPa: 0.384,
    source: "CISC / GEI Design Build",
    notes: "Floor beams, girders, and connections self-weight allowance",
  },

  // --- Walls & Cladding ---
  {
    id: "wall-precast-panel-200mm",
    name: '200mm (8") Insulated Precast Panel',
    category: "Walls & Cladding",
    psf: 75.0,
    kPa: 3.6,
    source: "CPCA / CPCI Architectural Precast Concrete",
    notes: "Sandwich insulated architectural exterior panel",
  },
  {
    id: "wall-flexwall-200mm",
    name: '200mm (8") Flexwall Panel',
    category: "Walls & Cladding",
    psf: 75.0,
    kPa: 3.6,
    source: "CORESLAB STRUCTURES Catalogue",
    notes: "Prestressed insulated load-bearing wall panel",
  },
  {
    id: "wall-flexwall-225mm",
    name: '225mm (9") Flexwall Panel',
    category: "Walls & Cladding",
    psf: 82.0,
    kPa: 3.936,
    source: "CORESLAB STRUCTURES Catalogue",
    notes: "Heavy-duty prestressed insulated wall panel",
  },
  {
    id: "wall-insulated-metal-siding",
    name: "Insulated Metal Siding",
    category: "Walls & Cladding",
    psf: 6.25,
    kPa: 0.3,
    source: "VICWEST Catalogue",
    notes: "Insulated foam-core architectural steel wall cladding",
  },
  {
    id: "wall-block-90mm-normal",
    name: "90mm Hollow Normal Weight Block",
    category: "Walls & Cladding",
    psf: 28.2,
    kPa: 1.3536,
    source: "OCBA / Ontario Building Code",
    notes: "Normal density concrete masonry unit (~2300 kg/m3)",
  },
  {
    id: "wall-block-90mm-light",
    name: "90mm Hollow Light Weight Block",
    category: "Walls & Cladding",
    psf: 22.9,
    kPa: 1.0992,
    source: "OCBA / Ontario Building Code",
    notes: "Lightweight concrete masonry unit (~1700 kg/m3)",
  },
  {
    id: "wall-block-190mm-normal",
    name: "190mm Hollow Normal Weight Block",
    category: "Walls & Cladding",
    psf: 45.6,
    kPa: 2.1888,
    source: "OCBA / Ontario Building Code",
    notes: "Standard structural normal weight concrete block wall",
  },
  {
    id: "wall-block-190mm-light",
    name: "190mm Hollow Light Weight Block",
    category: "Walls & Cladding",
    psf: 37.0,
    kPa: 1.776,
    source: "OCBA / Ontario Building Code",
    notes: "Structural lightweight concrete block wall",
  },
  {
    id: "wall-block-240mm-normal",
    name: "240 mm Hollow Normal Weight Block",
    category: "Walls & Cladding",
    psf: 55.0,
    kPa: 2.64,
    source: "OCBA / Ontario Building Code",
    notes: "Heavy normal weight concrete block wall (10-inch CMU)",
  },
  {
    id: "wall-block-240mm-light",
    name: "240 mm Hollow Light Weight Block",
    category: "Walls & Cladding",
    psf: 44.0,
    kPa: 2.112,
    source: "OCBA / Ontario Building Code",
    notes: "Heavy lightweight concrete block wall (10-inch CMU)",
  },

  // --- Specified Live Loads ---
  {
    id: "live-office-standard",
    name: "Office Area (Basic)",
    category: "Live Loads",
    psf: 50.0,
    kPa: 2.4,
    source: "OBC Table 4.1.5.3 / NBCC Table 4.1.5.3",
    notes: "Standard general office occupancy floors",
  },
  {
    id: "live-office-partitions",
    name: "Office Area (incl. Partitions)",
    category: "Live Loads",
    psf: 70.0,
    kPa: 3.36,
    source: "OBC / NBCC Table 4.1.5.3",
    notes: "General office floors with movable drywall partition allowance",
  },
  {
    id: "live-mezzanine-assembly",
    name: "Mezzanine (Assembly Areas)",
    category: "Live Loads",
    psf: 100.0,
    kPa: 4.8,
    source: "OBC / NBCC Table 4.1.5.3",
    notes: "Assembly areas with fixed seats, corridors, or heavy storage mezzanine",
  },
];

export type PresetAssemblyId =
  | "roof-composition-1"
  | "roof-composition-2"
  | "cavity-wall-1"
  | "cavity-wall-2"
  | "suspended-office-floor-composite";

export interface PresetAssemblyDefinition {
  id: PresetAssemblyId;
  title: string;
  category: LoadCategory;
  description: string;
  itemIds: string[];
  toppingThicknessMm?: number;
  expectedTotalPsf: number;
  expectedTotalKPa: number;
}

export const PRESET_ASSEMBLIES: Record<PresetAssemblyId, PresetAssemblyDefinition> = {
  "roof-composition-1": {
    id: "roof-composition-1",
    title: "Typical Roof Composition (1): 4-Ply Built-up with Gravel",
    category: "Roofs",
    description: "4-Ply Felt & Gravel + 13mm Fibre Board + 64mm Insulation + 22GA Steel Deck",
    itemIds: [
      "roof-4ply-gravel",
      "roof-fibre-board-13mm",
      "roof-rigid-foam-64mm",
      "roof-metal-deck-22ga",
    ],
    expectedTotalPsf: 9.81,
    expectedTotalKPa: 0.47088,
  },
  "roof-composition-2": {
    id: "roof-composition-2",
    title: "Typical Roof Composition (2): Ballasted Single-Ply EPDM",
    category: "Roofs",
    description: '0.045" Single Ply EPDM + Stone Ballast + 64mm Insulation + 22GA Steel Deck',
    itemIds: [
      "roof-epdm-045",
      "roof-ballast",
      "roof-rigid-foam-64mm",
      "roof-metal-deck-22ga",
    ],
    expectedTotalPsf: 14.54,
    expectedTotalKPa: 0.69792,
  },
  "cavity-wall-1": {
    id: "cavity-wall-1",
    title: "Typical Cavity Wall Composition (1): 90mm + 75mm Cavity + 190mm Normal Weight Block",
    category: "Walls & Cladding",
    description: "90mm Hollow Normal Weight Block veneer + 75mm Air Space + 190mm Normal Weight CMU",
    itemIds: ["wall-block-90mm-normal", "wall-block-190mm-normal"],
    expectedTotalPsf: 73.8,
    expectedTotalKPa: 3.5424,
  },
  "cavity-wall-2": {
    id: "cavity-wall-2",
    title: "Typical Cavity Wall Composition (2): 90mm + 75mm Cavity + 240mm Normal Weight Block",
    category: "Walls & Cladding",
    description: "90mm Hollow Normal Weight Block veneer + 75mm Air Space + 240mm Normal Weight CMU",
    itemIds: ["wall-block-90mm-normal", "wall-block-240mm-normal"],
    expectedTotalPsf: 83.2,
    expectedTotalKPa: 3.9936,
  },
  "suspended-office-floor-composite": {
    id: "suspended-office-floor-composite",
    title: "Typical Suspended Floor: Composite Slab + 50mm Topping + Office Partitions",
    category: "Suspended Floors",
    description: "64mm Slab on 22GA Deck + 50mm Normal Density Topping + Partitions + M&E + Ceiling + Steel",
    itemIds: [
      "floor-slab-64mm-deck",
      "floor-superimposed-partition",
      "floor-me-below",
      "floor-ceiling-below",
      "floor-structural-steel",
    ],
    toppingThicknessMm: 50,
    expectedTotalPsf: 97.7,
    expectedTotalKPa: 4.6896,
  },
};

export interface SelectedLayerInput {
  catalogId: string;
  customName?: string;
  customKPa?: number;
  multiplier?: number; // e.g. for thickness in units of 10mm or count
}

export interface TypicalLoadsTakeoffInput {
  selectedPresetId?: PresetAssemblyId | "custom";
  selectedLayers?: SelectedLayerInput[];

  // Topping adjustments (if applicable)
  toppingType?: "normal" | "semi-low" | "low" | "none";
  toppingThicknessMm?: number;

  // Specified Live Load
  specifiedLiveLoadKPa?: number; // custom or selected from live load items

  // Climatic / Environmental Loads (Part 4)
  specifiedSnowLoadKPa?: number; // S (kPa)
  specifiedRainLoadKPa?: number; // R (kPa)

  // Structural Member Tributary Geometry
  tributaryWidthM?: number; // Width s (m) for beam/joist line loads (default 1.0)
  tributaryLengthM?: number; // Span length L (m) for column/footing point load
}

export interface FactoredLoadCombinations {
  ulsComb1_14D_kPa: number; // 1.4 D
  ulsComb2_125D_15L_kPa: number; // 1.25 D + 1.5 L
  ulsComb3_125D_15S_kPa: number; // 1.25 D + 1.5 S (or 1.25 D + 1.5 S + 0.5 L)
  ulsComb4_125D_15L_05S_kPa: number; // 1.25 D + 1.5 L + 0.5 S
  slsComb_10D_10L_kPa: number; // 1.0 D + 1.0 L
  slsComb_10D_10S_kPa: number; // 1.0 D + 1.0 S
  governingUlsKPa: number;
  governingCombinationName: string;
}

export interface LayerBreakdown {
  id: string;
  name: string;
  psf: number;
  kPa: number;
  source: string;
  percentageOfDeadLoad: number;
}

export interface TypicalLoadsTakeoffResult {
  presetTitle: string;
  layers: LayerBreakdown[];

  // Dead Load
  totalDeadLoadKPa: number;
  totalDeadLoadPsf: number;

  // Live Load
  totalLiveLoadKPa: number;
  totalLiveLoadPsf: number;

  // Snow & Rain
  snowLoadKPa: number;
  rainLoadKPa: number;

  // Tributary Geometry
  tributaryWidthM: number;
  tributaryLengthM: number;
  tributaryAreaM2: number;

  // Tributary Line Loads (for Beams / Joists / Walls)
  deadLineLoadKNPerM: number;
  liveLineLoadKNPerM: number;
  snowLineLoadKNPerM: number;
  deadLineLoadPlf: number;
  liveLineLoadPlf: number;
  snowLineLoadPlf: number;

  // Tributary Point Loads (for Columns / Footings)
  deadPointLoadKN: number;
  livePointLoadKN: number;
  snowPointLoadKN: number;
  deadPointLoadKips: number;
  livePointLoadKips: number;
  snowPointLoadKips: number;

  // Factored Combinations
  combinations: FactoredLoadCombinations;
  governingFactoredLineLoadKNPerM: number;
  governingFactoredPointLoadKN: number;

  // Verification & Checks
  status: "OK" | "WARNING";
  diagnostics: string[];
}

/**
 * Executes analytical structural load takeoff and combinations
 */
export function calculateTypicalStructuralLoads(
  input: TypicalLoadsTakeoffInput,
): TypicalLoadsTakeoffResult {
  const diagnostics: string[] = [];
  const layers: LayerBreakdown[] = [];

  const catalogMap = new Map<string, MaterialLoadItem>(
    TYPICAL_STRUCTURAL_LOAD_CATALOG.map((item) => [item.id, item]),
  );

  let presetTitle = "Custom Takeoff Assembly";
  let activeItemIds: { id: string; mult: number }[] = [];

  if (input.selectedPresetId && input.selectedPresetId !== "custom") {
    const preset = PRESET_ASSEMBLIES[input.selectedPresetId];
    if (preset) {
      presetTitle = preset.title;
      activeItemIds = preset.itemIds.map((id) => ({ id, mult: 1 }));

      // Handle topping if preset includes topping
      if (preset.toppingThicknessMm && (!input.toppingThicknessMm || input.toppingThicknessMm <= 0)) {
        input.toppingThicknessMm = preset.toppingThicknessMm;
        input.toppingType = input.toppingType ?? "normal";
      }
    }
  } else if (input.selectedPresetId === "custom" || input.selectedLayers !== undefined) {
    presetTitle = "Custom Takeoff Assembly";
    if (input.selectedLayers && input.selectedLayers.length > 0) {
      for (const layer of input.selectedLayers) {
        activeItemIds.push({ id: layer.catalogId, mult: layer.multiplier ?? 1 });
      }
    }
  } else {
    // Default fallback to Roof Composition 1
    const defaultPreset = PRESET_ASSEMBLIES["roof-composition-1"];
    presetTitle = defaultPreset.title;
    activeItemIds = defaultPreset.itemIds.map((id) => ({ id, mult: 1 }));
  }

  // Aggregate standard catalog layers
  let runningDeadLoadKPa = 0;
  let runningDeadLoadPsf = 0;

  for (const entry of activeItemIds) {
    const item = catalogMap.get(entry.id);
    if (item) {
      const kPa = item.kPa * entry.mult;
      const psf = item.psf * entry.mult;
      runningDeadLoadKPa += kPa;
      runningDeadLoadPsf += psf;
      layers.push({
        id: item.id,
        name: entry.mult !== 1 ? `${item.name} (x${entry.mult})` : item.name,
        psf,
        kPa,
        source: item.source,
        percentageOfDeadLoad: 0, // calculated after total
      });
    } else {
      diagnostics.push(`Unrecognized catalog material item ID: "${entry.id}"`);
    }
  }

  // Topping layer calculation
  const toppingType = input.toppingType ?? "none";
  const toppingThicknessMm = Math.max(0, input.toppingThicknessMm ?? 0);

  if (toppingType !== "none" && toppingThicknessMm > 0) {
    let toppingItem: MaterialLoadItem | undefined;
    if (toppingType === "normal") toppingItem = catalogMap.get("floor-topping-normal-10mm");
    else if (toppingType === "semi-low") toppingItem = catalogMap.get("floor-topping-semi-low-10mm");
    else if (toppingType === "low") toppingItem = catalogMap.get("floor-topping-low-10mm");

    if (toppingItem) {
      const unitsOf10mm = toppingThicknessMm / 10.0;
      const toppingKPa = toppingItem.kPa * unitsOf10mm;
      const toppingPsf = toppingItem.psf * unitsOf10mm;
      runningDeadLoadKPa += toppingKPa;
      runningDeadLoadPsf += toppingPsf;
      layers.push({
        id: toppingItem.id,
        name: `${toppingThicknessMm}mm ${toppingItem.name.replace(" (per 10mm THK)", "")}`,
        psf: toppingPsf,
        kPa: toppingKPa,
        source: toppingItem.source,
        percentageOfDeadLoad: 0,
      });
    }
  }

  // Compute percentage contributions
  const totalDeadLoadKPa = Number(runningDeadLoadKPa.toFixed(6));
  const totalDeadLoadPsf = Number(runningDeadLoadPsf.toFixed(4));

  for (const layer of layers) {
    layer.percentageOfDeadLoad =
      totalDeadLoadKPa > 0 ? Number(((layer.kPa / totalDeadLoadKPa) * 100).toFixed(1)) : 0;
  }

  // Live Load
  const totalLiveLoadKPa = Math.max(0, input.specifiedLiveLoadKPa ?? 0);
  const totalLiveLoadPsf = Number((totalLiveLoadKPa / WORKBOOK_CONVERSION_FACTOR_PSF_TO_KPA).toFixed(2));

  // Snow & Rain Loads
  const snowLoadKPa = Math.max(0, input.specifiedSnowLoadKPa ?? 0);
  const rainLoadKPa = Math.max(0, input.specifiedRainLoadKPa ?? 0);

  // Geometry
  const tributaryWidthM = Math.max(0.1, input.tributaryWidthM ?? 1.0);
  const tributaryLengthM = Math.max(0.1, input.tributaryLengthM ?? 1.0);
  const tributaryAreaM2 = Number((tributaryWidthM * tributaryLengthM).toFixed(4));

  // Tributary line loads (kN/m & plf)
  // Conversion: 1 kN/m = 68.52176585679 plf; 1 kPa * 1 m = 1 kN/m
  const deadLineLoadKNPerM = Number((totalDeadLoadKPa * tributaryWidthM).toFixed(5));
  const liveLineLoadKNPerM = Number((totalLiveLoadKPa * tributaryWidthM).toFixed(5));
  const snowLineLoadKNPerM = Number((snowLoadKPa * tributaryWidthM).toFixed(5));

  const METRIC_LINE_TO_PLF = 68.52176585679;
  const deadLineLoadPlf = Number((deadLineLoadKNPerM * METRIC_LINE_TO_PLF).toFixed(2));
  const liveLineLoadPlf = Number((liveLineLoadKNPerM * METRIC_LINE_TO_PLF).toFixed(2));
  const snowLineLoadPlf = Number((snowLineLoadKNPerM * METRIC_LINE_TO_PLF).toFixed(2));

  // Point loads (kN & kips)
  // Conversion: 1 kN = 0.22480894 kips
  const KN_TO_KIPS = 0.22480894;
  const deadPointLoadKN = Number((totalDeadLoadKPa * tributaryAreaM2).toFixed(4));
  const livePointLoadKN = Number((totalLiveLoadKPa * tributaryAreaM2).toFixed(4));
  const snowPointLoadKN = Number((snowLoadKPa * tributaryAreaM2).toFixed(4));

  const deadPointLoadKips = Number((deadPointLoadKN * KN_TO_KIPS).toFixed(2));
  const livePointLoadKips = Number((livePointLoadKN * KN_TO_KIPS).toFixed(2));
  const snowPointLoadKips = Number((snowPointLoadKN * KN_TO_KIPS).toFixed(2));

  // Factored Load Combinations per NBCC 2005/2010/2015/2020 Part 4.1.3 & OBC 4.1.3
  const ulsComb1_14D_kPa = Number((1.4 * totalDeadLoadKPa).toFixed(5));
  const ulsComb2_125D_15L_kPa = Number((1.25 * totalDeadLoadKPa + 1.5 * totalLiveLoadKPa).toFixed(5));
  const ulsComb3_125D_15S_kPa = Number(
    (1.25 * totalDeadLoadKPa + 1.5 * snowLoadKPa + 0.5 * totalLiveLoadKPa).toFixed(5),
  );
  const ulsComb4_125D_15L_05S_kPa = Number(
    (1.25 * totalDeadLoadKPa + 1.5 * totalLiveLoadKPa + 0.5 * snowLoadKPa).toFixed(5),
  );
  const slsComb_10D_10L_kPa = Number((1.0 * totalDeadLoadKPa + 1.0 * totalLiveLoadKPa).toFixed(5));
  const slsComb_10D_10S_kPa = Number((1.0 * totalDeadLoadKPa + 1.0 * snowLoadKPa).toFixed(5));

  const ulsCandidates: { name: string; val: number }[] = [
    { name: "1.4D", val: ulsComb1_14D_kPa },
    { name: "1.25D + 1.5L", val: ulsComb2_125D_15L_kPa },
    { name: "1.25D + 1.5S + 0.5L", val: ulsComb3_125D_15S_kPa },
    { name: "1.25D + 1.5L + 0.5S", val: ulsComb4_125D_15L_05S_kPa },
  ];

  ulsCandidates.sort((a, b) => b.val - a.val);
  const governing = ulsCandidates[0];

  const governingFactoredLineLoadKNPerM = Number((governing.val * tributaryWidthM).toFixed(5));
  const governingFactoredPointLoadKN = Number((governing.val * tributaryAreaM2).toFixed(4));

  if (totalDeadLoadKPa <= 0) {
    diagnostics.push("Total assembly dead load is 0.0 kPa; select at least one material layer.");
  }
  if (tributaryWidthM > 30) {
    diagnostics.push(`Tributary width (${tributaryWidthM} m) is unusually large for single beam takeoff.`);
  }

  return {
    presetTitle,
    layers,
    totalDeadLoadKPa,
    totalDeadLoadPsf,
    totalLiveLoadKPa,
    totalLiveLoadPsf,
    snowLoadKPa,
    rainLoadKPa,
    tributaryWidthM,
    tributaryLengthM,
    tributaryAreaM2,
    deadLineLoadKNPerM,
    liveLineLoadKNPerM,
    snowLineLoadKNPerM,
    deadLineLoadPlf,
    liveLineLoadPlf,
    snowLineLoadPlf,
    deadPointLoadKN,
    livePointLoadKN,
    snowPointLoadKN,
    deadPointLoadKips,
    livePointLoadKips,
    snowPointLoadKips,
    combinations: {
      ulsComb1_14D_kPa,
      ulsComb2_125D_15L_kPa,
      ulsComb3_125D_15S_kPa,
      ulsComb4_125D_15L_05S_kPa,
      slsComb_10D_10L_kPa,
      slsComb_10D_10S_kPa,
      governingUlsKPa: governing.val,
      governingCombinationName: governing.name,
    },
    governingFactoredLineLoadKNPerM,
    governingFactoredPointLoadKN,
    status: diagnostics.length === 0 ? "OK" : "WARNING",
    diagnostics,
  };
}

/** Pre-calculated benchmarks for automated regression testing and parity */
export const TYPICAL_STRUCTURAL_LOADS_BENCHMARKS = [
  {
    id: "BM1",
    name: "Typical Roof 1 (4-Ply Built-up with Gravel)",
    input: {
      selectedPresetId: "roof-composition-1" as const,
      specifiedSnowLoadKPa: 1.8,
      tributaryWidthM: 6.0,
      tributaryLengthM: 10.0,
    },
    expected: {
      deadLoadKPa: 0.47088,
      deadLoadPsf: 9.81,
      deadLineLoadKNPerM: 2.82528,
      governingComb: "1.25D + 1.5S + 0.5L",
      governingUlsKPa: 3.2886,
      governingLineLoadKNPerM: 19.7316,
    },
  },
  {
    id: "BM2",
    name: "Typical Roof 2 (Ballasted Single-Ply EPDM)",
    input: {
      selectedPresetId: "roof-composition-2" as const,
      specifiedSnowLoadKPa: 2.2,
      tributaryWidthM: 7.5,
      tributaryLengthM: 12.0,
    },
    expected: {
      deadLoadKPa: 0.69792,
      deadLoadPsf: 14.54,
      deadLineLoadKNPerM: 5.2344,
      governingComb: "1.25D + 1.5S + 0.5L",
      governingUlsKPa: 4.1724,
      governingLineLoadKNPerM: 31.293,
    },
  },
  {
    id: "BM3",
    name: "Typical Suspended Floor (Composite Slab + 50mm Topping + Office Partitions)",
    input: {
      selectedPresetId: "suspended-office-floor-composite" as const,
      toppingType: "normal" as const,
      toppingThicknessMm: 50,
      specifiedLiveLoadKPa: 3.36,
      tributaryWidthM: 6.0,
      tributaryLengthM: 9.0,
    },
    expected: {
      deadLoadKPa: 4.6896,
      deadLoadPsf: 97.7,
      liveLoadKPa: 3.36,
      pointLoadDeadKN: 253.2384,
      pointLoadLiveKN: 181.44,
      governingUlsKPa: 10.902,
      governingPointLoadKN: 588.708,
    },
  },
  {
    id: "BM4",
    name: "Typical Cavity Wall 1 (90mm Block + 75mm Space + 190mm Normal Weight Block)",
    input: {
      selectedPresetId: "cavity-wall-1" as const,
      tributaryWidthM: 4.2, // wall height as tributary width
      tributaryLengthM: 1.0,
    },
    expected: {
      deadLoadKPa: 3.5424,
      deadLoadPsf: 73.8,
      deadLineLoadKNPerM: 14.87808,
      governingComb: "1.4D",
      governingUlsKPa: 4.95936,
      governingLineLoadKNPerM: 20.82931,
    },
  },
];
