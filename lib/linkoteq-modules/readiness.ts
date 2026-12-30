import type { LinkoteqModuleCategory } from "./catalog.ts";
import { isOwnerApprovedPublicBeta } from "./public-beta-cohort.ts";

export type EngineeringReadiness = "VALIDATED" | "BETA" | "INCOMPLETE";

export type CanonicalLifecycleStatus =
  | "Released"
  | "Beta"
  | "Development Preview"
  | "In Development"
  | "Planned"
  | "Unavailable";

export type ModuleReadinessRecord = {
  slug: string;
  title: string;
  /** Must be a canonical category from LINKOTEQ_MODULE_CATEGORIES (lib/linkoteq-modules/catalog.ts). */
  category: LinkoteqModuleCategory;
  route: string;
  /** Canonical six-state product lifecycle; strictly independent from engineeringReadiness. */
  lifecycleStatus: CanonicalLifecycleStatus;
  /** Owner MODULE-BATCH-001 engineering readiness classification. */
  engineeringReadiness: EngineeringReadiness;
  jurisdiction: string;
  codeEdition: string;
  supportedScope: string;
  engineFiles: readonly string[];
  engineBlobSha: string;
  sourceCommit: string;
  testSuite: string;
  testEvidence: string;
  limitations: readonly string[];
  knownDefects: readonly string[];
  pendingCorrectiveWork: readonly string[];
  /** Disabled automatically whenever engineeringReadiness === "INCOMPLETE". */
  calculationsEnabled: boolean;
};

export const MODULE_BATCH_SOURCE_COMMIT = "25f98bd042c65ccd04b7951ca1910bf44d3a8c82";

const RAW_RECORDS: readonly Omit<ModuleReadinessRecord, "route" | "lifecycleStatus" | "sourceCommit" | "calculationsEnabled">[] = [
  {
    slug: "wind-asce-7-10",
    title: "Wind Loads",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "United States",
    codeEdition: "ASCE 7-10 (formula preview; workbook parity unverified)",
    supportedScope: "Preliminary velocity pressure qz, external/internal wall pressure, and projected wall force arithmetic.",
    engineFiles: ["lib/linkoteq-modules/wind-proposal.ts"],
    engineBlobSha: "f558b5d91434679f23080379374b4387d3684294",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "2/2 native Node tests passed (2026-12-19); strict TypeScript passed; no independent ASCE 7-10 benchmark verified.",
    limitations: [
      "Legacy ASCE 7-10 formula preview only; does not compute Kz/Kzt/Kd tables, roof/leeward/side-wall pressures, or MWFRS/C&C load cases.",
      "Workbook parity and independent engineering benchmark verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete workbook parity audit against source spreadsheet or supersede with validated ASCE 7-22 workflow.",
      "Add independent ASCE 7-10 published benchmark verification.",
    ],
  },
  {
    slug: "roof-snow-and-drift",
    title: "Roof Snow and Drift",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada / General",
    codeEdition: "Unverified NBCC-style snow formula preview (code edition unverified)",
    supportedScope: "Preliminary specified roof snow load S = Is*(Ss*Cb*Cw*Cs*Ca + Sr) and tributary line load arithmetic.",
    engineFiles: ["lib/linkoteq-modules/snow-proposal.ts"],
    engineBlobSha: "44c279f3b405fdad6fd0ca3a26b450e61bd87551",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "2/2 native Node tests passed (2026-12-19); strict TypeScript passed; code edition and drift geometry unverified.",
    limitations: [
      "Code edition unverified; geometry-derived drift accumulation factors Ca and step/gable profiles are not computed automatically.",
      "Workbook parity and independent normative benchmark pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify exact governing code edition (NBCC 2020) and workbook formulas.",
      "Implement and benchmark geometry-derived drift factor calculations.",
    ],
  },
  {
    slug: "steel-beam-selection",
    title: "Steel Beam Selection",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "General Mechanics",
    codeEdition: "Unverified code edition (plastic flexure & immediate deflection preview)",
    supportedScope: "Simple-span UDL moment/shear demand, plastic moment phi*Fy*Zx preview, and 5wL^4/(384EI) immediate deflection.",
    engineFiles: ["lib/linkoteq-modules/steel-beam-proposal.ts"],
    engineBlobSha: "15b634e36ea75aab04f26714cca55b0fbab39400",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "2/2 native Node tests passed (2026-12-19); strict TypeScript passed; omits section classification, LTB, and shear.",
    limitations: [
      "No verified code edition; omits section classification, lateral-torsional buckling, web shear, bearing, and load combinations.",
      "Workbook parity and independent code benchmark verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Bind to a verified steel code edition or consolidate with validated Steel Beam — AISC 360-22 / CSA S16 engine.",
      "Add section classification, LTB, and shear resistance checks with published benchmarks.",
    ],
  },
  {
    slug: "rc-flexure-and-shear",
    title: "RC Flexure and Shear",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "General Mechanics",
    codeEdition: "Unverified code edition (simplified rectangular beam flexure & concrete shear preview)",
    supportedScope: "Simple-span UDL demand, rectangular stress-block moment capacity, and simplified concrete shear capacity.",
    engineFiles: ["lib/linkoteq-modules/rc-beam-proposal.ts"],
    engineBlobSha: "6700f519f62fc2e900ce538ec88bb85161feeeb3",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "2/2 native Node tests passed (2026-12-19); strict TypeScript passed; no verified concrete standard or workbook parity.",
    limitations: [
      "No verified concrete design standard; omits strain-controlled phi transition, minimum/maximum steel, stirrup shear, development, and deflection.",
      "Workbook parity and independent normative verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify source workbook code edition or supersede with validated Concrete Beam — ACI 318-19 / CSA A23.3 engine.",
      "Add strain-compatibility, detailing, and shear reinforcement verification.",
    ],
  },
  {
    slug: "fillet-weld-strength",
    title: "Fillet Weld Strength",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "Historical CSA S16-09 workbook arithmetic reproduction (superseded edition)",
    supportedScope: "Reproduces historical Sheet1 fillet weld throat, weld metal, and base metal strength arithmetic for user-entered factors.",
    engineFiles: ["lib/linkoteq-modules/fillet-weld-proposal.ts"],
    engineBlobSha: "43d40d0f0e7c81f855da52cf237c55beaf4414ae",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "3/3 native Node tests passed (2026-12-19) matching cached historical cells; strict TypeScript passed; current CSA S16:19/24 review pending.",
    limitations: [
      "Reproduces historical CSA S16-09 workbook arithmetic only; not verified against current CSA S16:19 or S16:24 provisions.",
      "No weld detailing, minimum/maximum leg size checks, eccentric loading, or professional design verdict.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Audit against licensed CSA S16:19 / S16:24 Cl. 13.13 provisions and add independent Canadian benchmark tests.",
    ],
  },
  {
    slug: "anchor-rod-plate-washer-dimensions",
    title: "Anchor Rod Plate Washer Dimensions",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "General Mechanics",
    codeEdition: "Unverified code edition (Sheet1 square plate washer arithmetic reproduction)",
    supportedScope: "Reproduces Sheet1 bearing area, required washer side length, cantilever bending moment, and plate thickness arithmetic.",
    engineFiles: ["lib/linkoteq-modules/anchor-washer-proposal.ts"],
    engineBlobSha: "f563d963d4d0fe14f63cc9262d8a450cc0c7f3a3",
    testSuite: "tests/linkoteq-modules-calculations.test.ts",
    testEvidence: "4/4 native Node tests passed (2026-12-19); strict TypeScript passed; no verified design code edition.",
    limitations: [
      "No verified code edition; omits anchor bolt tension/shear breakout, concrete cone, prying, and AISC/CSA washer detailing limits.",
      "Independent published engineering benchmark verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify governing standard (AISC Design Guide 1 / CSA S16) and add independent published plate washer benchmark.",
    ],
  },
  {
    slug: "seismic-elf-asce-7-22",
    title: "Seismic ELF — ASCE 7-22",
    category: "Loads",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ASCE 7-22 (limited ELF Method 1 arithmetic)",
    supportedScope: "Approximate fundamental period Ta, seismic response coefficient Cs, base shear V, and vertical force distribution Fx for user-entered parameters.",
    engineFiles: ["lib/linkoteq-modules/seismic-elf-proposal.ts"],
    engineBlobSha: "bca76b68ea7fb80a80f993d358c547db137532c3",
    testSuite: "tests/linkoteq-modules-seismic-elf.test.ts",
    testEvidence: "6/6 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream test_short_period_cs_12_8_2 and independent two-level hand example verified.",
    limitations: [
      "No ELF eligibility, SDC, height limits, Cu*Ta period cap, seismic hazard lookup, drift, torsion, P-Delta, or load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval or full normative compliance.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ASCE 7-22 normative review and expanded SDC/drift/torsion checks if promoted beyond limited ELF scope.",
    ],
  },
  {
    slug: "wind-asce-7-22",
    title: "Wind Loads — ASCE 7-22",
    category: "Loads",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ASCE 7-22 (limited directional wall arithmetic)",
    supportedScope: "Directional velocity pressure profile qz, windward/leeward wall pressures, and integrated base shear for flat-box geometry.",
    engineFiles: ["lib/linkoteq-modules/wind-722-proposal.ts"],
    engineBlobSha: "e4d98a55646782d34ea7527de804e3a87672be51",
    testSuite: "tests/linkoteq-modules-wind-722.test.ts",
    testEvidence: "7/7 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream test_base_shear_flat_box_hand_calc and independent midpoint quadrature verified.",
    limitations: [
      "Not a complete MWFRS or C&C design; excludes roof, side walls, torsion, exposure/hazard lookup, enclosure selection, and minimum wind load.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ASCE 7-22 normative audit and roof/side-wall/torsional load case expansion.",
    ],
  },
  {
    slug: "snow-asce-7-22",
    title: "Snow Loads — ASCE 7-22",
    category: "Loads",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ASCE 7-22 (limited flat roof & roof-step drift arithmetic)",
    supportedScope: "Balanced flat-roof snow load pf and leeward/windward roof-step drift surcharge and width arithmetic.",
    engineFiles: ["lib/linkoteq-modules/snow-722-proposal.ts"],
    engineBlobSha: "67482908aafa691c953210be2909298d02f88acc",
    testSuite: "tests/linkoteq-modules-snow-722.test.ts",
    testEvidence: "7/7 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream Kansas City roof-step and truncated leeward tests plus independent hand check verified.",
    limitations: [
      "No hazard lookup, risk category, minimum snow load, rain-on-snow, partial loads, parapet/sliding/unbalanced slope drifts, or ponding.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ASCE 7-22 normative review and additional roof geometry cases.",
    ],
  },
  {
    slug: "steel-beam-aisc-360-22",
    title: "Steel Beam — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 (limited compact rolled W-shape LRFD arithmetic)",
    supportedScope: "Compact doubly symmetric W-shape flexure (Chapter F2 LTB zones), web shear (G2), and simple-span UDL deflection.",
    engineFiles: ["lib/linkoteq-modules/steel-beam-722.ts"],
    engineBlobSha: "caca967c5b13d19e6b5fb0352213604420bfc87c",
    testSuite: "tests/linkoteq-modules-steel-beam-722.test.ts",
    testEvidence: "7/7 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream test_simple_span_udl and test_steel_beam_module plus synthetic check verified.",
    limitations: [
      "Compact rolled W-shapes only; excludes noncompact/slender webs/flanges, axial interaction, bearing, fatigue, vibration, and load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed AISC 360-22 normative review and noncompact/slender section extensions.",
    ],
  },
  {
    slug: "steel-column-aisc-360-22",
    title: "Steel Column — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 (limited non-slender W-shape axial compression, E3/E4)",
    supportedScope: "Non-slender doubly symmetric W-shape flexural buckling (E3) and torsional buckling (E4) axial compression LRFD.",
    engineFiles: ["lib/linkoteq-modules/steel-column-722.ts"],
    engineBlobSha: "0875cf934499534bcaef0db235eeef6988041604",
    testSuite: "tests/linkoteq-modules-steel-column-722.test.ts",
    testEvidence: "7/7 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream test_hand_calc_Fcr and independent E3/E4 checks verified.",
    limitations: [
      "Excludes E7 slender elements, combined bending-axial (Chapter H), tension, second-order frame analysis, and load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed AISC 360-22 review and Chapter E7/H interaction extensions.",
    ],
  },
  {
    slug: "wood-beam-nds-2024",
    title: "Wood Beam — NDS 2024",
    category: "Wood",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "NDS 2024 (limited ASD rectangular sawn lumber, glulam, LVL, and PSL beam)",
    supportedScope: "ASD adjustment factor chain, beam stability CL, glulam volume factor CV, flexure, shear, bearing, and simple-span deflection for user-entered reference design values.",
    engineFiles: ["lib/linkoteq-modules/wood-beam-2024.ts"],
    engineBlobSha: "9789f5543ffac4d809e6f4446111b05c65acf410",
    testSuite: "tests/linkoteq-modules-wood-beam-2024.test.ts",
    testEvidence: "13/13 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream 2x10 and glulam CL examples plus independent factor-chain and LVL/PSL checks verified.",
    limitations: [
      "No proprietary NDS or manufacturer value table bundled; user must supply verified reference design values (especially for LVL/PSL).",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed NDS 2024 normative audit and verified product-value integration where licensed.",
    ],
  },
  {
    slug: "wood-column-nds-2024",
    title: "Wood Column — NDS 2024",
    category: "Wood",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "NDS 2024 (limited ASD concentric rectangular wood column)",
    supportedScope: "Concentric axial compression stability factor Cp, slenderness limit (le/d <= 50), and adjusted Fc' across four wood material families.",
    engineFiles: ["lib/linkoteq-modules/wood-column-2024.ts"],
    engineBlobSha: "7c4e94417e14e42e9f2480a0856dca8b78114533",
    testSuite: "tests/linkoteq-modules-wood-column-2024.test.ts",
    testEvidence: "11/11 native Node tests passed (2026-12-19); strict TypeScript passed; pinned upstream test_CP_hand and independent rectangular & four-material benchmarks verified.",
    limitations: [
      "No combined bending, built-up columns, tension, fire, connections, or automatic property/factor selection.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed NDS 2024 review and combined bending-axial column extension.",
    ],
  },
  {
    slug: "concrete-beam-aci-318-19",
    title: "Concrete Beam — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (limited positive flexure, shear/deflection check, and reinforcement selection)",
    supportedScope: "Singly/multi-layer rectangular and T-beam positive flexure, shear/deflection check (single-layer scope), and bar-layout reinforcement checks.",
    engineFiles: [
      "lib/linkoteq-modules/concrete-beam-31819.ts",
      "lib/linkoteq-modules/concrete-beam-reinforcement-31819.ts",
    ],
    engineBlobSha: "73e22f182558a945e831b91eb5338f6aed0ea877",
    testSuite: "tests/linkoteq-modules-concrete-beam-31819.test.ts + tests/linkoteq-modules-concrete-beam-reinforcement-31819.test.ts",
    testEvidence: "17/17 native Node tests passed (9/9 base + 8/8 reinforcement, 2026-12-19); strict TypeScript passed; pinned test_concrete_beam.py and independent closed-form checks verified.",
    limitations: [
      "Check shear and deflection apply to single-layer scope only; Design/Detailing covers positive flexure only; workbook parity unverified.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 review, workbook parity reconciliation, and negative-moment/torsion detailing.",
    ],
  },
  {
    slug: "concrete-column-aci-318-19",
    title: "Concrete Column — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (biaxial interaction & nonsway slenderness candidate)",
    supportedScope: "Rectangular and circular column biaxial P-Mx-My fiber/strip interaction and nonsway moment magnification (supersedes PR #154 ACI column).",
    engineFiles: ["lib/linkoteq-modules/concrete-column-31819.ts"],
    engineBlobSha: "5520fe40eec81c2e88a05a544ab2153938612a13",
    testSuite: "tests/linkoteq-modules-concrete-column-31819.test.ts",
    testEvidence: "20/20 native Node tests passed (2026-12-19); strict TypeScript passed; pinned legacy tests + 15 independent SciPy strip benchmarks, 756 sweep cases, and 96 angular refinements verified.",
    limitations: [
      "Excludes sway magnification, automatic load combinations, tie/spiral qualification, seismic detailing, and code compliance verdict.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 normative review and sway-frame / seismic confinement detailing.",
    ],
  },
  {
    slug: "concrete-column-csa-a23-3-19",
    title: "Concrete Column — CSA A23.3:19",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA A23.3:19 candidate (unverified Canadian edition)",
    supportedScope: "Independent Canadian rectangular/circular column biaxial P-M interaction and nonsway candidate checks (supersedes PR #154 CSA column).",
    engineFiles: ["lib/linkoteq-modules/concrete-column-csa-2019.ts"],
    engineBlobSha: "c33b46b4886e20331a8581f697ae13e65048cf24",
    testSuite: "tests/linkoteq-modules-concrete-column-csa-2019.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; licensed CSA A23.3:19 text and independent Canadian published benchmark pending.",
    limitations: [
      "Candidate CSA A23.3:19 implementation pending licensed CSA text and independent Canadian benchmark verification.",
      "No verified CSA slenderness exemption, sway magnification, enhanced spiral resistance, detailing, or load combinations.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed CSA A23.3:19 normative verification and add independent Canadian concrete handbook benchmarks.",
    ],
  },
  {
    slug: "general-footing",
    title: "General Footing — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (limited concentric concrete; independent service bearing)",
    supportedScope: "Service soil bearing (concentric, biaxial kern, uniaxial partial contact) and concentric factored one-way shear, two-way punching, and flexure.",
    engineFiles: ["lib/linkoteq-modules/general-footing-31819.ts"],
    engineBlobSha: "8229b1ca237d1ff630f03d819709a77764da9e37",
    testSuite: "tests/linkoteq-modules-general-footing-31819.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned test_general_footing.py and independent hand calculations verified.",
    limitations: [
      "No biaxial partial contact, eccentric factored concrete design, settlement, sliding, uplift, development, edge punching, or load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 review and eccentric factored / biaxial partial-contact extensions.",
    ],
  },
  {
    slug: "combined-footing",
    title: "Combined Footing — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (limited longitudinal combined footing)",
    supportedScope: "Two-column rectangular combined footing service bearing, longitudinal shear/moment diagram, and longitudinal flexural steel arithmetic.",
    engineFiles: ["lib/linkoteq-modules/combined-footing-31819.ts"],
    engineBlobSha: "8b6dcf09879d189f1917c47ac189cffa78760f17",
    testSuite: "tests/linkoteq-modules-combined-footing-31819.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned test_combined_footing.py and independent symmetric/pressure benchmarks verified.",
    limitations: [
      "Longitudinal strip analysis only; no punching shear, transverse strip design, bearing transfer, minimum steel, development, or settlement.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 review plus punching and transverse strip design extensions.",
    ],
  },
  {
    slug: "cantilever-retaining-wall",
    title: "Cantilever Retaining Wall — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 / IBC 2024 (limited dry static retaining wall)",
    supportedScope: "Rankine/equivalent-fluid lateral earth pressure, dry static overturning/sliding/bearing stability, and cantilever stem flexure/shear.",
    engineFiles: ["lib/linkoteq-modules/retaining-wall-31819.ts"],
    engineBlobSha: "9b2ff5ef533b14cd5265fa688256307692b380da",
    testSuite: "tests/retaining-wall.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned test_retaining_wall.py and independent hand checks verified.",
    limitations: [
      "Dry static backfill only; excludes groundwater, seismic (Mononobe-Okabe), global stability, settlement, toe/heel design, minimum steel, and detailing.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 / IBC 2024 review and toe/heel/water-table/seismic extensions.",
    ],
  },
  {
    slug: "wood-shear-wall-sdpws-2021",
    title: "Wood Shear Wall — SDPWS 2021",
    category: "Wood",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "SDPWS 2021 / ASCE 7-22 (NDS 2024 context only)",
    supportedScope: "Wood structural panel shear wall ASD/LRFD unit shear capacity, aspect-ratio adjustments, and three-term deflection estimate.",
    engineFiles: ["lib/linkoteq-modules/wood-shear-wall-2021.ts"],
    engineBlobSha: "f66643415f5356e17c8acf6f1bc403bc9b9408dc",
    testSuite: "tests/linkoteq-modules-wood-shear-wall-2021.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned tests/test_wood.py, published drift example, and independent LRFD benchmark verified.",
    limitations: [
      "No NDS chord sizing/bearing, hold-down anchorage, gravity-chord interaction, perforated walls, collectors, or load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed SDPWS 2021 normative review and chord/hold-down integration.",
    ],
  },
  {
    slug: "wood-bolted-connection-nds-2024",
    title: "Bolted Wood Connection — NDS 2024",
    category: "Wood",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "NDS 2024 Chapter 12 (limited lateral yield equations)",
    supportedScope: "Single-bolt dowel-bearing and yield-limit modes (Im, Is, II, IIIm, IIIs, IV) for wood-to-wood and wood-to-steel shear planes.",
    engineFiles: ["lib/linkoteq-modules/wood-bolted-2024.ts"],
    engineBlobSha: "692677a6e749518ccf7384606af483bb761a0508",
    testSuite: "tests/linkoteq-modules-wood-bolted-2024.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned test_bolt_connection.py, Caltrans D-13 upstream benchmark, and independent checks verified.",
    limitations: [
      "No automatic group-action factor Cg geometry, spacing/edge/end compliance, row tearout, net section, splitting, withdrawal, or steel plate checks.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed NDS 2024 Chapter 12 audit and multi-bolt geometry/row-tearout checks.",
    ],
  },
  {
    slug: "wood-nailed-connection-nds-2024",
    title: "Nailed / Screw Wood Connection — NDS 2024",
    category: "Wood",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "NDS 2024 Chapter 12 (limited small-diameter single shear & withdrawal)",
    supportedScope: "Single-shear lateral yield equations, withdrawal capacity, and linear/squared combined lateral-withdrawal interaction for smooth nails and wood screws.",
    engineFiles: ["lib/linkoteq-modules/wood-nailed-2024.ts"],
    engineBlobSha: "ebe105d11ef036e3bc38348e2b0e1e2e0d9e9055",
    testSuite: "tests/linkoteq-modules-wood-nailed-2024.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned test_nail_connection.py and independent interaction checks verified.",
    limitations: [
      "No toe-nail, diaphragm factor, proprietary/ring-shank fasteners, head pull-through, spacing, splitting, or steel side-plate checks.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed NDS 2024 Chapter 12 review and fastener detailing checks.",
    ],
  },
  {
    slug: "one-way-slab-aci-318-19",
    title: "One-Way Slab — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (limited one-way slab strip)",
    supportedScope: "Unit-width one-way slab strip flexural strength, minimum shrinkage/temperature steel, bar spacing, and one-way shear check.",
    engineFiles: ["lib/linkoteq-modules/one-way-slab-31819.ts"],
    engineBlobSha: "e69a9b22bc14b2416d3546ec29b94cea2d315611",
    testSuite: "tests/linkoteq-modules-one-way-slab-31819.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned Mento test_slab.py and independent calculations verified.",
    limitations: [
      "No continuous-span moment distribution, deflection, punching shear, distribution steel, anchorage, or load combinations.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 review and multi-span deflection/detailing extensions.",
    ],
  },
  {
    slug: "concrete-shear-wall-aci-318-19",
    title: "Concrete Shear Wall — ACI 318-19",
    category: "Concrete",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 (ordinary in-plane shear + numerically cross-checked flexural extension)",
    supportedScope: "Ordinary shear wall in-plane shear strength plus numerically cross-checked flexural P-M, boundary screen, and out-of-plane strip checks.",
    engineFiles: ["lib/linkoteq-modules/concrete-shear-wall-31819.ts"],
    engineBlobSha: "4efe5be55f9daba32e75885d7b92a02a74fa9a6f",
    testSuite: "tests/linkoteq-modules-concrete-shear-wall-31819.test.ts",
    testEvidence: "20/20 native Node tests passed (2026-12-19); strict TypeScript passed; pinned Mento ordinary-wall tests + 252 combinations / 504 SciPy equilibrium comparisons verified.",
    limitations: [
      "Candidate flexural, boundary-element screen, and out-of-plane strip extensions remain pending licensed ACI 318-19 normative review.",
      "No confinement cage detailing, full seismic special wall detailing, biaxial interaction, or foundation transfer.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed ACI 318-19 Chapter 18 normative audit of flexural/boundary extensions.",
    ],
  },
  {
    slug: "steel-base-plate",
    title: "Steel Base Plate — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 Section J8 / AISC Design Guide 1 (3rd ed.), limited concentric LRFD",
    supportedScope: "Concentric axial compression concrete bearing (A2/A1 confinement) and cantilever base-plate bending thickness for W-shape columns.",
    engineFiles: ["lib/linkoteq-modules/steel-base-plate.ts"],
    engineBlobSha: "3ca49ce5ca97bdae1725ff7fe02dab7c1bf08fd5",
    testSuite: "tests/linkoteq-modules-steel-base-plate.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned concentric axial example and independent area/bending/scaling checks verified.",
    limitations: [
      "Concentric axial compression only; no bending moment, shear, uplift, anchor rods, welds, grout, pedestal design, or stiffeners.",
      "Numerical verification for stated limited scope only; not professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed AISC 360-22 / DG1 review and eccentric moment + anchor rod tension extensions.",
    ],
  },
  {
    slug: "steel-bolt-group",
    title: "Steel Bolt Group — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 candidate (elastic bolt group + extended slip/bearing/plate checks)",
    supportedScope: "Elastic in-plane bolt shear distribution, combined tension-shear, slip-critical check, local bearing/tearout, and external-path plate checks.",
    engineFiles: ["lib/linkoteq-modules/steel-bolt-group.ts"],
    engineBlobSha: "fb17db5e736397d10290d6df73c9bf87b0f84223",
    testSuite: "tests/linkoteq-modules-steel-bolt-group.test.ts",
    testEvidence: "16/16 native Node tests passed (2026-12-19); strict TypeScript passed; independent published benchmarks for extended slip/plate checks and normative review pending.",
    limitations: [
      "No instantaneous center of rotation (ICR), automatic prying, out-of-plane force distribution, automatic critical-path search, or spacing compliance.",
      "Extended slip/bearing/plate checks are Beta candidates pending independent benchmarks and licensed AISC review.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add independent AISC 360-22 / Manual Part 7 published benchmarks for slip, combined tension-shear, and plate checks.",
    ],
  },
  {
    slug: "concrete-shear-wall-csa-a23-3-19",
    title: "Concrete Shear Wall — CSA A23.3:19",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA A23.3:19 candidate (unverified Canadian edition)",
    supportedScope: "Independent Canadian candidate in-plane wall shear and flexural equilibrium screening.",
    engineFiles: ["lib/linkoteq-modules/concrete-shear-wall-csa-2019.ts"],
    engineBlobSha: "472e09699cddce17e6ab09de50d05733f4dcfc67",
    testSuite: "tests/linkoteq-modules-concrete-shear-wall-csa-2019.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; licensed CSA A23.3:19 text and independent Canadian published benchmark pending.",
    limitations: [
      "Candidate Canadian engine; no automatic CSA seismic boundary/confinement design, MCFT shear derivation, or minimum mesh/spacing compliance.",
      "Not validated against licensed CSA A23.3:19 text or published Canadian wall benchmarks.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed CSA A23.3:19 normative verification and independent Canadian concrete handbook benchmarks.",
    ],
  },
  {
    slug: "steel-bolt-group-csa-s16",
    title: "Steel Bolt Group — CSA S16:19",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA S16:19 candidate (unverified Canadian edition)",
    supportedScope: "Independent Canadian candidate elastic bolt-group shear, tension-shear, slip, bearing, and plate checks.",
    engineFiles: ["lib/linkoteq-modules/steel-bolt-group-csa-s16.ts"],
    engineBlobSha: "32ba6c57c27df56f2066cc053cf5dcd0df5ef4b7",
    testSuite: "tests/linkoteq-modules-steel-bolt-group-csa-s16.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; licensed CSA S16:19 text and independent Canadian CISC benchmarks pending.",
    limitations: [
      "No automatic CSA slip-factor lookup, ICR, prying, critical-path search, spacing compliance, or seismic checks.",
      "Candidate CSA S16:19 implementation pending licensed standard review and external Canadian benchmarks.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify against licensed CSA S16:19 / CISC Handbook bolt-group examples.",
    ],
  },
  {
    slug: "steel-weld-group",
    title: "Steel Weld Group — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 (elastic weld group, pre-peak & first-ultimate ICR, and base metal)",
    supportedScope: "1–40 equal-leg fillet weld segments under in-plane Vx, Vy, Mz via elastic method and two ICR branches plus base-metal shear checks.",
    engineFiles: ["lib/linkoteq-modules/steel-weld-group.ts"],
    engineBlobSha: "41b883cd5cb508d68847539b5f1d258a77d8f538",
    testSuite: "tests/linkoteq-modules-steel-weld-group.test.ts",
    testEvidence: "25/25 native Node tests passed (2026-12-19); strict TypeScript passed; pinned elastic C-bracket + independent SciPy ICR reference (<0.04% discrepancy, 96/96 sweep converged).",
    limitations: [
      "Pre-peak and first-ultimate endpoints only; no post-fracture redistribution, unequal weld leg sizes, out-of-plane forces, or fatigue.",
      "Numerical verification for stated limited scope only; not certified AISC Manual tables or professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed AISC 360-22 / Manual Part 8 review and out-of-plane / unequal-leg weld extensions.",
    ],
  },
  {
    slug: "steel-connection-checks",
    title: "Steel Connection Checks — AISC 360-22",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 selected shear & unverified candidate moment connection family screens",
    supportedScope: "Selected shear/block-shear checks plus six candidate moment-connection family screens (non-prequalified).",
    engineFiles: [
      "lib/linkoteq-modules/steel-connection-checks.ts",
      "lib/linkoteq-modules/steel-moment-connection.ts",
      "lib/linkoteq-modules/steel-moment-families.ts",
      "lib/linkoteq-modules/steel-moment-reinforcement.ts",
      "lib/linkoteq-modules/steel-moment-screen.ts",
    ],
    engineBlobSha: "21f0285089af2dbea05b858be34348edc334e0d4",
    testSuite: "tests/linkoteq-modules-steel-connection-checks.test.ts + 4 steel-moment-*.test.ts",
    testEvidence: "43/43 native Node tests passed (8 shear + 35 moment tests, 2026-12-19); strict TypeScript passed; moment family screens lack AISC 358 prequalification and normative review.",
    limitations: [
      "Selected local yielding and low-axial panel screens only; no AISC 358 prequalification, yield-line/prying analysis, buckling/crippling, or complete connection design.",
      "Moment connection family extensions are Beta candidates pending licensed AISC 360-22 / 358 normative verification.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed AISC 360-22 / 358 normative review and independent published benchmarks for all six moment families.",
    ],
  },
  {
    slug: "steel-weld-group-csa-s16",
    title: "Steel Weld Group — CSA S16:19",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA S16:19 candidate (shared geometry + research ICR profile)",
    supportedScope: "Independent Canadian strength profile for equal-leg fillet weld groups (elastic & research ICR) with user-editable provisional factors.",
    engineFiles: ["lib/linkoteq-modules/steel-weld-group-csa-s16.ts"],
    engineBlobSha: "20509c3d22bf040ff6132197611c40a2b4e95138",
    testSuite: "tests/linkoteq-modules-steel-weld-group-csa-s16.test.ts",
    testEvidence: "9/9 native Node tests passed (2026-12-19); strict TypeScript passed; licensed CSA S16:19 review and external Canadian CISC benchmark pending.",
    limitations: [
      "No certified CSA ICR method, code detailing, automatic critical paths, post-fracture redistribution, unequal leg sizes, or out-of-plane checks.",
      "Provisional Canadian candidate pending licensed CSA S16:19 verification and independent CISC Handbook benchmarks.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify against licensed CSA S16:19 provisions and published CISC eccentric weld-group tables.",
    ],
  },
  {
    slug: "multi-span-beam-analysis",
    title: "Multi-Span Beam Analysis",
    category: "Analysis",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "General Mechanics",
    codeEdition: "Linear elastic Euler-Bernoulli structural mechanics (no design code edition)",
    supportedScope: "Multi-span continuous beam reactions, shear/moment diagrams, and sampled elastic deflections under point and distributed loads.",
    engineFiles: ["lib/linkoteq-modules/multi-span-beam.ts"],
    engineBlobSha: "4398fda4405ffcaa77acc3db5900c59ba4e9f9d9",
    testSuite: "tests/linkoteq-modules-multi-span-beam.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned propped-cantilever upstream test and independent analytic mechanics benchmarks verified.",
    limitations: [
      "No overhangs, internal hinges, support settlement, elastic springs, shear deformation, axial/second-order effects, or member code design checks.",
      "Sampled peak deflection; original workbook parity and professional engineering review pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify parity with related Multi-Span Beam Analysis workbook and expand support/hinge boundary options.",
    ],
  },
  {
    slug: "single-plate-shear-connection",
    title: "Single-Plate Shear Connection — AISC 360-22 Preview",
    category: "Steel",
    engineeringReadiness: "VALIDATED",
    jurisdiction: "United States",
    codeEdition: "AISC 360-22 selected LRFD single-plate checks (workbook 360-16 parity unverified)",
    supportedScope: "Selected concentric single-plate bolt shear, bolt bearing/tearout, plate gross/net shear, block shear, and double-sided fillet weld checks.",
    engineFiles: ["lib/linkoteq-modules/single-plate-shear-connection.ts"],
    engineBlobSha: "52c4057d04139e140cf48087919b9241a9a10d2d",
    testSuite: "tests/linkoteq-modules-single-plate-shear-connection.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; pinned four-bolt geometry and independent bolt/plate/web/weld analytic checks verified.",
    limitations: [
      "No bolt eccentricity, plate flexure/buckling, beam-web block shear, supporting-member base-metal weld checks, slip, tension, or fatigue.",
      "Original AISC 360-16 workbook parity unverified; numerical verification for stated limited scope only.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Licensed AISC 360-22 Manual Part 10 review, eccentricity/plate-buckling checks, and 360-16 workbook reconciliation.",
    ],
  },
  {
    slug: "concrete-interface-shear",
    title: "Concrete Interface Shear — ACI 318-19 Candidate",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States",
    codeEdition: "ACI 318-19 Section 22.9 candidate (US customary coefficients converted to SI)",
    supportedScope: "Shear-friction nominal/factored horizontal interface shear transfer for normalweight concrete interfaces with perpendicular tie reinforcement.",
    engineFiles: ["lib/linkoteq-modules/concrete-interface-shear.ts"],
    engineBlobSha: "eb530fbb47197ac298428eefe6531256338b2cf6",
    testSuite: "tests/linkoteq-modules-concrete-interface-shear.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; no external published benchmark, licensed ACI text, or workbook parity verified.",
    limitations: [
      "No steel-to-concrete interface, inclined reinforcement, lightweight concrete, axial compression/tension, anchorage, or composite-beam provisions.",
      "No licensed ACI 318-19 verification, independent published benchmark, or workbook parity.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify against licensed ACI 318-19 Section 22.9 and add independent published ACI/PCI shear-friction benchmarks.",
    ],
  },
  {
    slug: "masonry-pier-checks",
    title: "Masonry Pier Checks — Mechanics Preview",
    category: "Masonry",
    engineeringReadiness: "BETA",
    jurisdiction: "General Mechanics",
    codeEdition: "No verified masonry code edition (statics & externally supplied resistance inputs)",
    supportedScope: "Rigid-body pier overturning/eccentricity/triangular contact pressure statics compared against user-supplied externally verified design resistances.",
    engineFiles: ["lib/linkoteq-modules/masonry-pier-checks.ts"],
    engineBlobSha: "7dec6a12339ede4eefa2bbbb8f2ffa00726f611f",
    testSuite: "tests/linkoteq-modules-masonry-pier-checks.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; no masonry design standard, external published benchmark, or workbook parity.",
    limitations: [
      "No masonry axial/flexural strength derivation, slenderness, second-order effects, reinforcement/grout, out-of-plane bending, or TMS 402 / CSA S304 code equations.",
      "Requires user-supplied externally verified masonry resistances; mechanics preview only.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Bind to verified masonry standard (TMS 402 / CSA S304) with published engineering benchmarks and workbook parity.",
    ],
  },
  {
    slug: "slab-punching-shear",
    title: "Slab Punching Shear — ACI 318-19 Candidate",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / Canada (Research)",
    codeEdition: "ACI 318-19 direct punching candidate + unverified CSA A23.3-19/-24 research tabs",
    supportedScope: "Direct two-way punching perimeter/capacity, thin-line eccentric stress diagnostic, stud-rail/stirrup layout screening, and CSA research tabs.",
    engineFiles: [
      "lib/linkoteq-modules/slab-punching-shear.ts",
      "lib/linkoteq-modules/slab-punching-advanced.ts",
      "lib/linkoteq-modules/slab-punching-csa.ts",
      "lib/linkoteq-modules/punching-perimeter.ts",
      "lib/linkoteq-modules/punching-reinforcement.ts",
      "lib/linkoteq-modules/csa-punching-research.ts",
      "lib/linkoteq-modules/csa-research-layout.ts",
      "lib/linkoteq-modules/stud-layout-aci.ts",
      "lib/linkoteq-modules/stud-layout-csa.ts",
      "lib/linkoteq-modules/stud-layout-screen.ts",
      "lib/linkoteq-modules/stud-rail-design.ts",
    ],
    engineBlobSha: "85faf321e4e812ccd5e86c3ce9f112e3a1b52487",
    testSuite: "tests/linkoteq-modules-slab-punching-shear.test.ts + 4 punching/stud/CSA test suites",
    testEvidence: "48/48 native Node tests passed across 5 suites (2026-12-19); strict TypeScript passed; official ACI/CSA normative text, code-specific Jc, and published slab benchmarks pending.",
    limitations: [
      "Thin-line stress model is not code-specific Jc; CSA 2024 concrete stress formula is explicitly tagged SECONDARY_2024_UNVERIFIED.",
      "Stud/stirrup layout screens use entered component resistances; no code-specific outer section, full anchorage derivation, or workbook parity.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify ACI 318-19 Jc and CSA A23.3:19/:24 punching clauses against licensed standards and published slab benchmarks.",
    ],
  },
  {
    slug: "beam-ledge",
    title: "Reinforced Concrete Beam Ledge — Mechanics Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / Canada",
    codeEdition: "Mechanics preview with external evidence basis (ACI 318-19/-25 or CSA A23.3-19/-24)",
    supportedScope: "Static equilibrium strut-tie force resolution, bearing pressure, and externally supplied resistance ratios for beam ledges.",
    engineFiles: [
      "lib/linkoteq-modules/beam-ledge.ts",
      "lib/linkoteq-modules/beam-ledge-aci.ts",
      "lib/linkoteq-modules/beam-ledge-csa.ts",
    ],
    engineBlobSha: "5bfaea4bb1375d3488708b121cacbc8117d52847",
    testSuite: "tests/linkoteq-modules-beam-ledge.test.ts",
    testEvidence: "8/8 native Node tests passed (2026-12-19); strict TypeScript passed; licensed ACI/CSA verification, independent published benchmarks, and workbook parity pending.",
    limitations: [
      "Not a complete code design; no automatic critical section, torsion-shear interaction, strut/node efficiency factor derivation, or bar development.",
      "No workbook parity, independent published benchmark, or professional engineering approval.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Verify against licensed ACI 318-19 / PCI Handbook and CSA A23.3 ledge provisions with independent benchmarks.",
    ],
  },
  {
    slug: "beam-ledge/csa",
    title: "Reinforced Concrete Beam Ledge — CSA",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA A23.3:19 candidate factors & CSA A23.3:24 external factors (research preview)",
    supportedScope: "Independent Canadian beam ledge equilibrium, metric reinforcement bar selection, and external resistance/anchorage screening across up to 50 load combinations.",
    engineFiles: ["lib/linkoteq-modules/beam-ledge-canada.ts"],
    engineBlobSha: "657f5f1a9300a4824f8c589170b3d184ca574b3f",
    testSuite: "tests/linkoteq-modules-beam-ledge-canada.test.ts",
    testEvidence: "6/6 native Node tests passed (2026-12-19); strict TypeScript passed; licensed CSA A23.3:19/:24 verification and independent Canadian benchmark pending.",
    limitations: [
      "Canadian CSA research preview only; CSA A23.3:24 resistance factors must be independently supplied with no 2019 fallback.",
      "No automatic strut/node efficiency derivation, shear/punching stress derivation, bar development derivation, or complete code verdict.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed CSA A23.3:19 / :24 normative audit and add independent Canadian concrete design benchmarks.",
    ],
  },
  {
    slug: "bracket-corbel",
    title: "Reinforced Concrete Bracket and Corbel — ACI 318 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / SI Metric",
    codeEdition: "ACI 318M-11 §11.8 workbook parity / ACI 318-19 §16.5 & §22.9 shear-friction candidate",
    supportedScope:
      "Shear-friction bracket and corbel reinforcement (Avf, Af exact Whitney & 0.9d comparison, An, Asc, Ah), maximum shear-friction cap φVn,max, and unconfined concrete bearing φPnb for av/d <= 1.0 and Nuc <= Vu.",
    engineFiles: ["lib/linkoteq-modules/bracket-corbel.ts"],
    engineBlobSha: "72e300a738cd9b4318f178183fd489f2ba386eee",
    testSuite: "tests/linkoteq-modules-bracket-corbel.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-20); strict TypeScript passed; exact 1e-9 parity with ACI 318M-11 workbook v0.03 cached values and independent Whitney flexural equilibrium verified; licensed ACI normative review pending.",
    limitations: [
      "Shear-friction scope only (av/d <= 1.0, Nuc <= Vu, h1 >= 0.5d); does not solve Strut-and-Tie Method (1.0 < av/d <= 2.0) or cantilever beams (av/d > 2.0).",
      "Does not verify bar anchorage/welded cross-bar detailing (§11.8.6 / §16.5.6), column-face development length, bearing confinement √(A2/A1) > 1.0, or Canadian CSA A23.3 corbel provisions.",
      "Licensed ACI 318-19 / 318M-11 normative text audit and independent published PCA Notes Example 15.1 textbook verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed ACI 318-19 §16.5 normative clause audit and verify against published PCA/PCI corbel worked examples.",
      "Add optional Strut-and-Tie solver for 1.0 < av/d <= 2.0 and primary bar anchorage detailing checks.",
    ],
  },
  {
    slug: "footing-with-pier",
    title: "Footing with Pier — CSA A23.3 Preview",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada / SI Metric",
    codeEdition: "CSA A23.3:19 / CSA A23.3-14 & Canadian Geotechnical Limit States",
    supportedScope:
      "Concentric isolated spread footing with rectangular pier under axial compression, two-way punching shear per CSA A23.3 §13.3.4, one-way trapezoidal flexure per §10, and ULS/SLS gross soil bearing checks.",
    engineFiles: ["lib/linkoteq-modules/footing-with-pier.ts"],
    engineBlobSha: "0e01607e516fff9a13ae094f81b82af65618b296",
    testSuite: "tests/linkoteq-modules-footing-with-pier.test.ts",
    testEvidence:
      "6/6 native Node tests passed (2026-12-20); strict TypeScript passed; exact 1e-9 parity with Dmitri workbook rev A32MAX cached values and presets A33MAX/B32MAX verified; licensed CSA normative review pending.",
    limitations: [
      "Concentric vertical column load only; does not model biaxial overturning moments, uplift, or partial contact detachment.",
      "Does not evaluate one-way beam shear across the full footing width per CSA A23.3 §11 or pier vertical column reinforcement and dowel splice detailing.",
      "Licensed CSA A23.3:19 normative text audit and published CFEM benchmark comparison pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete licensed CSA A23.3:19 normative clause audit and verify against published Canadian foundation worked examples.",
      "Add biaxial overturning moment equilibrium and one-way beam shear checks.",
    ],
  },
  {
    slug: "retaining-wall-checks",
    title: "Retaining Wall Stability Checks — CFEM Preview",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada / General Mechanics",
    codeEdition: "CFEM 4th Edition / NBCC 2020 & CSA A23.3:19 (SI)",
    supportedScope:
      "Cantilever reinforced concrete retaining wall overturning stability (FS_ot), base sliding safety (FS_sl), middle-third kern uplift, SLS/ULS soil bearing, and stem flexure/shear preview.",
    engineFiles: ["lib/linkoteq-modules/retaining-wall-checks.ts"],
    engineBlobSha: "de5565e0089210b0580092c729aa5a3de8aa7615",
    testSuite: "tests/linkoteq-modules-retaining-wall-checks.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-20); strict TypeScript passed; exact 1e-9 Rankine Ka and integrated triangular bearing equilibrium verified; licensed CSA/CFEM normative clause audit pending.",
    limitations: [
      "Dry/drained granular backfill with Rankine active pressure; buoyant submerged groundwater tables and dynamic seismic Mononobe-Okabe forces omitted.",
      "Unit 1-meter strip plane strain assumption; 3D counterfort wall buttresses and MSE geogrids not modeled.",
      "Beta engineering preview only; licensed CFEM and CSA A23.3 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add hydrostatic groundwater table pressure and buoyant uplift checks.",
      "Complete normative audit against licensed CFEM 4th Edition and NBCC 2020 Part 4.",
    ],
  },
  {
    slug: "slab-on-grade",
    title: "Slab-on-Grade Analysis — ACI 360R Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / General Mechanics",
    codeEdition: "ACI 360R-10 & PCA Concrete Floors on Ground (SI)",
    supportedScope:
      "Industrial concrete slab-on-ground checks for concentrated wheel loads (interior, edge, corner), warehouse rack posts, two-way punching shear, storage aisle flexure, and subgrade drag reinforcement preview.",
    engineFiles: ["lib/linkoteq-modules/slab-on-grade.ts"],
    engineBlobSha: "6d6911edd5fc0b4edca0598ff53d9e7760178c7b",
    testSuite: "tests/linkoteq-modules-slab-on-grade.test.ts",
    testEvidence:
      "6/6 native Node tests passed (2026-12-21); strict TypeScript passed; exact 1e-9 Westergaard b0, interior/edge flexural tension, and subgrade drag steel verified; licensed ACI normative clause audit pending.",
    limitations: [
      "Plain concrete elastic flexural stress assumption; does not perform yield-line plastic analysis or fiber residual strength checks.",
      "Uniform Winkler subgrade reaction modulus k assumption; localized subgrade pumping or differential shrinkage curling omitted.",
      "Beta engineering preview only; licensed ACI 360R-10 normative clause audit and published PCA textbook comparison pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 360R-10 and published PCA worked examples.",
      "Add differential shrinkage curling and thermal gradient stress superposition.",
    ],
  },
  {
    slug: "effective-concrete-stiffness-for-sap",
    title: "Effective Concrete Stiffness for SAP — ACI 318 & CSA A23.3 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19 & CSA A23.3:19 (SI)",
    supportedScope:
      "Transformed cracked section mechanics, Bischoff and Branson effective moment of inertia formulations, and CSI SAP2000 / ETABS frame property modification factors for beams, columns, walls, and slabs.",
    engineFiles: ["lib/linkoteq-modules/effective-concrete-stiffness-for-sap.ts"],
    engineBlobSha: "a6fcc5f3fa08905ea608ed9b6321dc8cf2c8fdc0",
    testSuite: "tests/linkoteq-modules-effective-concrete-stiffness-for-sap.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-21); strict TypeScript passed; exact 1e-9 transformed uncracked Aut/Iut, elastic cracked neutral axis c, Icr, and Bischoff/Branson Ie verified; licensed ACI/CSA normative clause audit pending.",
    limitations: [
      "Linear elastic frame analysis assumption; does not model non-linear fiber hinges or dynamic pushover curves.",
      "Rectangular cross-section geometry; flanged T-beams with slab contribution and circular columns require manual transformed equivalent web entry.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Table 6.6.3.1.1(a) and CSA A23.3:19 Cl. 10.14.",
      "Add flanged T-beam effective flange width calculation per ACI 318 §6.3.2.",
    ],
  },
  {
    slug: "concrete-beam-selection-table",
    title: "Concrete Beam Selection Table — ACI 318 & CSA A23.3 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19 & CSA A23.3:19 (SI)",
    supportedScope:
      "Preliminary sizing and selection table for reinforced concrete rectangular beams evaluating factored flexure, single-layer rebar fit, tension ductility, concrete shear resistance, required stirrups, and Bischoff cracked deflection.",
    engineFiles: ["lib/linkoteq-modules/concrete-beam-selection-table.ts"],
    engineBlobSha: "a510d8d295b68f53032cd55ff12ddca4e58048a1",
    testSuite: "tests/linkoteq-modules-concrete-beam-selection-table.test.ts",
    testEvidence:
      "6/6 native Node tests passed (2026-12-21); strict TypeScript passed; exact 1e-9 Whitney stress block, bar fit, tension strain, shear stirrup spacing, and Bischoff deflection verified; licensed ACI/CSA normative clause audit pending.",
    limitations: [
      "Singly reinforced rectangular cast-in-place concrete beams under uniform gravity loading; does not model continuous moment redistribution, T-beam overhanging flanges, or dynamic torsion.",
      "Assumes simple span support conditions; cantilever overhangs and fixed-end framed moment connections require manual boundary condition adjustment.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Chapters 9, 10, 11, 22, 24 and CSA A23.3:19 Clauses 9, 10, 11.",
      "Add continuous two-span moment redistribution envelope solver.",
    ],
  },
  {
    slug: "live-loads-on-buried-structures",
    title: "Live Loads on Buried Structures — AASHTO LRFD & CSA S6 Preview",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "AASHTO LRFD (9th Ed. 2020) & CSA S6:19 (SI)",
    supportedScope:
      "Wheel load dispersion through earth fills onto buried structures evaluating single wheel, dual wheel axle overlap, four-load tandem axle overlap, dynamic load allowance, and soil overburden surcharge.",
    engineFiles: ["lib/linkoteq-modules/live-loads-on-buried-structures.ts"],
    engineBlobSha: "dbb19de4a0e1e7cd772a81b6583a9eed839da94a",
    testSuite: "tests/linkoteq-modules-live-loads-on-buried-structures.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-21); exact analytical parity verified for single patch, dual axle overlap, 4-load biaxial overlap, AASHTO/CSA DLA attenuation, and depth sweep; licensed code text audit pending.",
    limitations: [
      "Shallow fill depths H < 0.60m require concrete slab flexural strip width provisions rather than pyramidal soil dispersion per AASHTO §3.6.1.2.6.",
      "Assumes uniform backfill soil density and constant spread slope factor k; layered heterogeneous soil strata requires multi-layer integration.",
      "Beta engineering preview only; licensed AASHTO and CSA S6 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed AASHTO LRFD 9th Edition §3.6.1.2.5/2.6 and CSA S6:19 Clauses 3.8.3.2/3.8.4.5.",
      "Add multi-layer soil stratification and pavement structure stiffness equivalent thickness models.",
    ],
  },
  {
    slug: "composite-section-moment-curvature",
    title: "Composite Section Moment–Curvature — ACI 318 & CSA A23.3 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19 & CSA A23.3:19 (SI)",
    supportedScope:
      "Nonlinear layered fiber moment-curvature (M-phi) analysis of composite reinforced and prestressed concrete sections, cracked stiffness degradation, yielding, peak capacity, and curvature ductility.",
    engineFiles: ["lib/linkoteq-modules/composite-section-moment-curvature.ts"],
    engineBlobSha: "8103ab6c375fc2ed285f9f9469a2c1cd98250a69",
    testSuite: "tests/linkoteq-modules-composite-section-moment-curvature.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-21); exact analytical parity verified for Whitney closed-form theory, cracking moment, prestress precompression, and curvature ductility; licensed code text audit pending.",
    limitations: [
      "Does not evaluate horizontal interface shear-friction transfer (ACI §16.5 / CSA Cl. 16.5) or time-dependent creep/shrinkage deflections.",
      "Assumes Bernoulli-Euler plane sections remain plane and bonded tendon strain compatibility.",
      "Beta engineering preview only; licensed ACI 318 and CSA A23.3 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Chapters 9, 20, 22 and CSA A23.3:19 Clauses 9, 10, 17, 18.",
      "Add horizontal interface shear detailing and long-term creep/shrinkage curvature loss integration.",
    ],
  },
  {
    slug: "footing-soil-stress-sliding-and-uplift",
    title: "Footing Soil Stress, Sliding and Uplift — ACI 318, CSA A23.3 & CFEM Preview",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19, CSA A23.3:19 & CFEM (SI)",
    supportedScope:
      "Shallow spread footing geotechnical stability, soil bearing pressure distribution, middle-third kern eccentricity, base sliding friction, overturning, and tension uplift ballast verification.",
    engineFiles: ["lib/linkoteq-modules/footing-soil-stress-sliding-and-uplift.ts"],
    engineBlobSha: "7bae42fb8eebb5befa6264a02c5ffd6220e50440",
    testSuite: "tests/linkoteq-modules-footing-soil-stress-sliding-and-uplift.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-21); exact analytical parity verified for dead ballast, middle-third kern eccentricity, partial contact tension detachment, sliding resistance, and uplift ballast; licensed code text audit pending.",
    limitations: [
      "Rigid footing assumption on homogeneous subgrade; flexible subgrade settlement redistribution is not modeled.",
      "Soil cannot sustain tensile adhesion; outside middle-third kern, compression-only triangular contact stress is enforced.",
      "Beta engineering preview only; licensed ACI 318, CSA A23.3, and CFEM normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Chapters 13, 22, CSA A23.3:19 Clauses 10, 13, 15, and CFEM 4th Edition.",
      "Add layered soil profile stratigraphy and elastic settlement consolidation integration.",
    ],
  },
  {
    slug: "steel-and-aluminum-member-capacity-archive-1",
    title: "Steel and Aluminum Member Capacity — CSA S16, AISC 360 & CSA S157 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "CSA S16:19, AISC 360-22 & CSA S157:17 (SI)",
    supportedScope:
      "Cross-section classification, flexural lateral-torsional buckling (LTB), column axial compression, shear resistance, and biaxial interaction checks for steel and aluminum framing members.",
    engineFiles: ["lib/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1.ts"],
    engineBlobSha: "4e17be6ad234407ce595914faa7f594fcdaba0c9",
    testSuite: "tests/linkoteq-modules-steel-and-aluminum-member-capacity-archive-1.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-24); exact analytical parity verified for section properties, section classification, LTB flexural resistance, column curves, welded HAZ reduction, and interaction ratios; licensed code text audit pending.",
    limitations: [
      "Does not model local web crippling under concentrated point loads at bearings (requires dedicated bearing stiffener / web yield analysis).",
      "Torsional buckling and flexural-torsional buckling of mono-symmetric or un-symmetric open sections require dedicated Warping-Torsion analysis.",
      "Beta engineering preview only; licensed CSA S16, AISC 360, and CSA S157 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CSA S16:19 Clauses 11, 13, AISC 360-22 Chapters B, E, F, G, H, and CSA S157:17 Clauses 8, 9, 10, 11.",
      "Add bearing stiffener web crippling calculation and open-profile torsional-flexural buckling mode analysis.",
    ],
  },
  {
    slug: "unreinforced-concrete-slab-on-ground",
    title: "Unreinforced Concrete Slab on Ground — ACI 360R-06 & PCA Plain Concrete Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 360R-06 & ACI 318-19 Plain Concrete (SI)",
    supportedScope:
      "Unreinforced plain concrete slabs-on-ground flexural tension, Westergaard wheel loads, warehouse rack post punching shear, contraction sawcut joint spacing (30h limit), and subgrade bearing contact pressure.",
    engineFiles: ["lib/linkoteq-modules/unreinforced-concrete-slab-on-ground.ts"],
    engineBlobSha: "066453b133d39640fd14ec82a6137fed4ac73b75",
    testSuite: "tests/linkoteq-modules-unreinforced-concrete-slab-on-ground.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-24); exact analytical parity verified for material properties, Westergaard wheel stresses, punching shear, aisle moment, joint spacing, sawcut depth, and aggregate interlock; licensed code text audit pending.",
    limitations: [
      "Plain concrete does not model post-cracking tensile stress redistribution or ductile bending resistance.",
      "Aggregate interlock load transfer across contraction joints is valid only for tight joint openings (<= 0.9 mm / 0.035 in); dowels required for wider joints.",
      "Beta engineering preview only; licensed ACI 360R-06 and ACI 318-19 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 360R-06 Chapter 5, §5.2, §5.3, §5.4, §6.2, and ACI 318-19 Chapter 14.",
      "Add curled unreinforced slab corner uplift gap analysis and curling stress superposition.",
    ],
  },
  {
    slug: "concrete-section-and-material-variables",
    title: "Concrete Section and Material Variables — ACI 318-19 & CSA A23.3:19 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19 & CSA A23.3:19 Concrete Structures (SI)",
    supportedScope:
      "Pairs concrete section geometry (rectangular, flanged T, I-girder) with material constitutive parameters for concrete, mild rebar, and prestressing steel strands, evaluating transformed section properties, cracking moment, service stress states, and ultimate flexural resistance.",
    engineFiles: ["lib/linkoteq-modules/concrete-section-and-material-variables.ts"],
    engineBlobSha: "b90bc8acfbb6f431355fcc77b28d00948606efdf",
    testSuite: "tests/linkoteq-modules-concrete-section-and-material-variables.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-24); exact analytical parity verified for gross geometry, constitutive material laws, transformed uncracked/cracked properties, prestress precompression, service stresses, and ultimate flexural resistance; licensed code text audit pending.",
    limitations: [
      "Fiber discretization required for nonlinear moment-curvature plastic hinge analysis or severe cyclic degradation.",
      "Prestress losses must be estimated or provided via effective prestress fse input.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3:19 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Chapters 19, 20, 22, 24 and CSA A23.3:19 Clauses 8, 10, 18.",
      "Add time-dependent prestress loss calculations (creep, shrinkage, steel relaxation per PCI / AASHTO lump-sum and refined methods).",
    ],
  },
  {
    slug: "concrete-corbel-design-and-detailing",
    title: "Concrete Corbel Design and Detailing — ACI 318, CSA A23.3 & STM Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19, CSA A23.3:19 & STM (SI)",
    supportedScope:
      "Formulates reinforced concrete corbel design and detailing under ACI 318-19, CSA A23.3:19, and Strut-and-Tie Method (STM), verifying shear-friction reinforcement Avf, flexural steel Af, direct tension An, primary steel Asc, closed stirrups Ah in upper 2/3d, bearing plate pressure, and column embedment development length.",
    engineFiles: ["lib/linkoteq-modules/concrete-corbel-design-and-detailing.ts"],
    engineBlobSha: "6983d6d229facd9f9a7be6d6d39fefc4638fe1df",
    testSuite: "tests/linkoteq-modules-concrete-corbel-design-and-detailing.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-24); exact analytical parity verified for effective depth d, av/d limit, shear-friction steel Avf, flexural steel Af, tension steel An, primary steel Asc, closed ties Ah, bearing plate capacity, STM strut and nodal zones, welded cross bar, and column embedment ld; licensed code text audit pending.",
    limitations: [
      "Deep discontinuity D-region behavior requires shear span-to-depth ratio av / d <= 1.0; beam flexure provisions govern for longer projections.",
      "Does not model multi-span continuous corbels or non-prismatic column-beam monolithic frames.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3:19 normative clause verification pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Section 16.5, 22.9, Chapter 23 and CSA A23.3:19 Clause 11.5, Clause 23.",
      "Add 3D nonlinear finite element continuum comparison for non-rectangular column geometries.",
    ],
  },
  {
    slug: "straight-bar-development-length",
    title: "Straight Bar Development Length — ACI 318 & CSA A23.3 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "ACI 318-19 & CSA A23.3:19 Concrete Structures (SI)",
    supportedScope:
      "Calculates straight deformed bar development length in tension (ld) and compression (ldc), casting position top-bar effects, epoxy coating modifications, transverse stirrup confinement Ktr, and Class A and Class B tension and compression lap splices per ACI 318-19 and CSA A23.3:19.",
    engineFiles: ["lib/linkoteq-modules/straight-bar-development-length.ts"],
    engineBlobSha: "319cbd931f5b1254bf50d44b2842ad00e0e545de",
    testSuite: "tests/linkoteq-modules-straight-bar-development-length.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-24); exact analytical parity verified for detailed equation, simplified tables, top bar factor, epoxy factor, confinement term, high-strength ceiling, compression development, and lap splices; licensed code text audit pending.",
    limitations: [
      "Calculates straight deformed rebar development and lap splices only; standard 90/180-degree hooks and headed bars are covered under separate modules.",
      "Beta engineering preview only; licensed ACI 318-19 Chapter 25 and CSA A23.3:19 Clause 12 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed ACI 318-19 Chapter 25 and CSA A23.3:19 Clause 12 text.",
      "Add bundled bar development factors and seismic plastic hinge region special anchorage rules.",
    ],
  },
  {
    slug: "steel-plate-compression",
    title: "Steel Plate Compression — CSA S16 & AISC 360 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada & United States",
    codeEdition: "CSA S16:19 & AISC 360-22 (SI)",
    supportedScope:
      "Calculates factored axial compressive resistance for rectangular steel plates and flat bars, bi-axial Euler column buckling, inelastic and elastic buckling regimes, and local width-to-thickness slenderness checks per CSA S16:19 and AISC 360-22.",
    engineFiles: ["lib/linkoteq-modules/steel-plate-compression.ts"],
    engineBlobSha: "d5a2568b1df7b2ece97288443e8e9cb0676625b7",
    testSuite: "tests/linkoteq-modules-steel-plate-compression.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-24); exact analytical parity verified for section properties, bi-axial Euler buckling, column curves, inelastic/elastic regimes, and local plate buckling; licensed code text audit pending.",
    limitations: [
      "Calculates concentric axial compression of rectangular flat plates only; does not evaluate combined bending, torsion, or lateral-torsional buckling.",
      "Beta engineering preview only; licensed CSA S16:19 and AISC 360-22 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CSA S16:19 Clause 13.3.1 and AISC 360-22 Chapter E text.",
      "Add post-buckling reserve strength models for thin web panels under shear-compression interaction.",
    ],
  },
  {
    slug: "shelf-angle-support-checks",
    title: "Shelf Angle Support Checks — CSA S16, CSA S304 & AISC 360 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada & United States",
    codeEdition: "CSA S16:19, CSA S304:14 & AISC 360-22 (SI)",
    supportedScope:
      "Calculates structural steel shelf angle capacity, longitudinal flexure, vertical shear, transverse toe bending, and masonry veneer deflection limits per CSA S16:19, CSA S304:14, and AISC 360-22.",
    engineFiles: ["lib/linkoteq-modules/shelf-angle-support-checks.ts"],
    engineBlobSha: "e3743171a01201ba0abc0f22dd5768976844117f",
    testSuite: "tests/linkoteq-modules-shelf-angle-support-checks.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-24); exact analytical parity verified for section properties, section classification, longitudinal flexure, vertical shear, transverse toe bending, and service deflection limits; licensed code text audit pending.",
    limitations: [
      "Calculates prismatic steel angle relief shelf supports for masonry veneer; does not calculate out-of-plane wind suction load on backup framing connections.",
      "Beta engineering preview only; licensed CSA S16, CSA S304 and AISC 360 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CSA S16:19, CSA S304:14, and AISC 360-22 text.",
      "Add thermal break bracket thermal bridge reduction factors.",
    ],
  },
  {
    slug: "equal-leg-angle-bending",
    title: "Equal-Leg Angle Bending — AISC 360 & CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "United States & Canada",
    codeEdition: "AISC 360-10/16/22 & CSA S16:19 (SI)",
    supportedScope:
      "Calculates structural steel equal-leg angle flexural capacity, lateral-torsional buckling, leg local buckling, web shear resistance, and serviceability deflection per AISC 360 Section F10 and CSA S16:19.",
    engineFiles: ["lib/linkoteq-modules/equal-leg-angle-bending.ts"],
    engineBlobSha: "ebb08048788f041ac6b3588a9c980896099ad14d",
    testSuite: "tests/linkoteq-modules-equal-leg-angle-bending.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-25); exact analytical parity verified for section properties, yielding, lateral-torsional buckling, leg local buckling, web shear, and service deflection; licensed code text audit pending.",
    limitations: [
      "Applies to equal-leg single angle profiles only; unequal legs require asymmetric cross-product terms.",
      "Does not calculate combined axial thrust and biaxial bending interaction (AISC Chapter H / CSA S16 Cl. 13.8).",
      "Beta engineering preview only; licensed AISC 360 and CSA S16 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed AISC 360-22 Section F10 and CSA S16:19 Clause 13.5 text.",
      "Add general unequal leg angle section bending and biaxial P-M-M interaction models.",
    ],
  },
  {
    slug: "nbcc-2005-basic-snow-and-drift",
    title: "NBCC 2005 Basic Snow and Drift — Canadian Code Preview",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBCC 2005 (Part 4 & Commentary G)",
    supportedScope:
      "Calculates Canadian roof snow and drift load distributions, multi-level stepped roof accumulation, rooftop obstruction surcharge, and slope relief per NBCC 2005.",
    engineFiles: ["lib/linkoteq-modules/nbcc-2005-basic-snow-and-drift.ts"],
    engineBlobSha: "56077d34e0958dfb72f7519411cf2d6b29395e28",
    testSuite: "tests/linkoteq-modules-nbcc-2005-basic-snow-and-drift.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-25); exact analytical parity verified for uniform snow loads, multi-level stepped roof drifts, rooftop obstruction surcharges, parapet relief, and slope reductions; licensed code text audit pending.",
    limitations: [
      "Governed by NBCC 2005; later code editions (2010, 2015, 2020) modified drift equations and climate tables.",
      "Applies to orthogonal wind vectors; does not model complex 3D re-entrant corner or valley drifts.",
      "Beta engineering preview only; licensed NBCC 2005 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed NBCC 2005 Part 4 and Structural Commentaries (Commentary G) text.",
      "Add multi-code comparison against NBCC 2010, 2015, and 2020 snow and drift formulations.",
    ],
  },
  {
    slug: "steel-beam-web-stiffeners-archive-1",
    title: "Steel Beam Web Stiffeners (Archive 1) — CSA S16 & AISC 360 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA S16:19 (Clauses 14.3.2 & 14.4)",
    supportedScope:
      "Calculates steel beam web crippling under heavy reactions and designs full-depth transverse bearing stiffeners acting as cruciform or T-shaped compression columns per CSA S16:19.",
    engineFiles: ["lib/linkoteq-modules/steel-beam-web-stiffeners-archive-1.ts"],
    engineBlobSha: "ee4624ea702df171dc76182b62b242dfe30d3bcc",
    testSuite: "tests/linkoteq-modules-steel-beam-web-stiffeners-archive-1.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-25); exact analytical parity verified for unstiffened web crippling, stiffener plate width-to-thickness ratio, equivalent column area and moments of inertia, Euler buckling, and compressive resistance; licensed code text audit pending.",
    limitations: [
      "Governed by CSA S16:19; does not model skewed bearing plates or coped beam webs.",
      "Stiffener buckling modeled with column curve parameter n = 1.34 per CSA S16 Clause 13.3.1.",
      "Beta engineering preview only; licensed CSA S16:19 normative commentary audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CSA S16:19 standard and commentary text.",
      "Add multi-code comparison against AISC 360-16/22 Chapter J10 web crippling and transverse stiffener formulations.",
    ],
  },
  {
    slug: "nbcc-2005-roof-snow-accumulation",
    title: "NBCC 2005 Roof Snow Accumulation — Canadian Code Preview",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBCC 2005 (Subsection 4.1.6 & Commentary G)",
    supportedScope:
      "Calculates Canadian specified roof snow accumulation and drift distributions across valley areas, gable and shed roofs, stepped multi-level roofs, and rooftop obstructions per NBCC 2005 Subsection 4.1.6 and Commentary G.",
    engineFiles: ["lib/linkoteq-modules/nbcc-2005-roof-snow-accumulation.ts"],
    engineBlobSha: "2ac2f8165de47f74aec94b614cc30bbdc84cbf45",
    testSuite: "tests/linkoteq-modules-nbcc-2005-roof-snow-accumulation.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-25); exact analytical parity verified for multi-span valleys, gable unbalanced drifts, stepped lower roofs, rooftop obstructions, and sliding snow surcharges; licensed code text audit pending.",
    limitations: [
      "Governed by NBCC 2005; later code editions (2010, 2015, 2020) modified drift equations and climate tables.",
      "Applies to orthogonal wind vectors; does not model complex 3D re-entrant corner or valley drifts.",
      "Beta engineering preview only; licensed NBCC 2005 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed NBCC 2005 Part 4 and Structural Commentaries (Commentary G) text.",
      "Add multi-code comparison against NBCC 2010, 2015, and 2020 snow accumulation and drift formulations.",
    ],
  },
  {
    slug: "canadian-column-base-plate-design",
    title: "Canadian Column Base Plate Design — CSA S16 & CSA A23.3 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 & CSA A23.3-94",
    supportedScope:
      "Calculates Canadian column base plate bearing confinement, yield-line flexure (Cantilever, Fling, Thornton, Box), and CSA A23.3 two-way punching shear on concrete caps and footings per CAN/CSA S16-01 and CSA A23.3-94.",
    engineFiles: ["lib/linkoteq-modules/canadian-column-base-plate-design.ts"],
    engineBlobSha: "bfed00c808f8367587d09408809f71a43a0ed145",
    testSuite: "tests/linkoteq-modules-canadian-column-base-plate-design.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-25); exact analytical parity verified for concrete cap bearing/flexure, footing punching shear, HSS 2-way box plate bending, and thickness > 65 mm yield reduction; licensed standard text audit pending.",
    limitations: [
      "Closed-form analytical equations govern small eccentricity (e <= D/6); larger eccentricity requires anchor bolt tension equilibrium.",
      "Two-way punching shear check assumes the critical shear perimeter is contained within the footing footprint.",
      "Beta engineering preview only; licensed CSA S16 and CSA A23.3 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CAN/CSA S16 and CSA A23.3 standard texts.",
      "Add multi-code comparison against AISC Design Guide 1 and ACI 318 column base plate provisions.",
    ],
  },
  {
    slug: "asymmetric-steel-i-section-properties",
    title: "Asymmetric Steel I-Section Properties — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 & S16:19 / CSA S16.1-94",
    supportedScope:
      "Calculates cross-sectional, bending, torsional, warping (Cw, J), and monosymmetric stability properties for asymmetric and singly-symmetric steel I-sections per CAN/CSA S16-01 / S16:19.",
    engineFiles: ["lib/linkoteq-modules/asymmetric-steel-i-section-properties.ts"],
    engineBlobSha: "c6ada182404c3318e247e0b4dd4cdc2aa7a9935b",
    testSuite: "tests/linkoteq-modules-asymmetric-steel-i-section-properties.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-25); exact analytical parity verified for section areas, neutral axes, Ix/Iy, section moduli, rx/ry, J, Cw, and factored moment capacities; licensed standard text audit pending.",
    limitations: [
      "Reported moment capacities assume full lateral bracing; unbraced lengths require lateral-torsional buckling evaluation per Clause 13.6.",
      "Does not model transverse flange bending under wheel point loads without separate local check.",
      "Beta engineering preview only; licensed CAN/CSA S16 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed CAN/CSA S16 standard text.",
      "Add lateral-torsional buckling curve calculation for unbraced beam spans using Cw, J, and beta_x.",
    ],
  },
  {
    slug: "concrete-column-and-element-design-workbook",
    title: "Concrete Column and Element Design Workbook — BS 8110 Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United Kingdom",
    codeEdition: "BS 8110: 1997 / BS 8110-1:1997",
    supportedScope:
      "Calculates cross-sectional axial-flexural interaction, neutral axis depth, symmetrical longitudinal reinforcement, and enhanced shear resistance for rectangular concrete columns per BS 8110-1:1997.",
    engineFiles: ["lib/linkoteq-modules/concrete-column-and-element-design-workbook.ts"],
    engineBlobSha: "0ad76a084ca3efe7504ad2ebd38864393e91c2f1",
    testSuite: "tests/linkoteq-modules-concrete-column-and-element-design-workbook.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-25); exact analytical parity verified for neutral axis depth, concrete force, steel strains/stresses, reinforcement areas, and enhanced shear resistance; licensed standard text audit pending.",
    limitations: [
      "Slenderness additional moments (Madd) for slender columns (le/h > 15) per Clause 3.8.3 must be evaluated separately.",
      "Biaxial bending requires magnification to an equivalent uniaxial moment per Clause 3.8.4.5.",
      "Beta engineering preview only; licensed BS 8110 normative text audit pending.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed BS 8110 standard text.",
      "Add biaxial bending interaction surface generator and circular column geometry support.",
    ],
  },
  {
    slug: "spread-footing-design-template",
    title: "Spread Footing Design Template — CSA A23.3 & NBCC Preview",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA-A23.3-94 / CSA A23.3-04 & NBCC",
    supportedScope:
      "Calculates soil bearing pressures across ULS combinations (LC1 1.25DL+1.5LL, LC2 1.0DL+1.0E, LC3 1.0DL+0.5LL+1.0E), one-way beam action shear, two-way punching shear with moment transfer (polar moment Jc and fraction gamma_v), overturning stability (FOS >= 2.0), and flexural reinforcement detailing for reinforced concrete spread footings per CAN/CSA-A23.3 and NBCC Part 4.",
    engineFiles: ["lib/linkoteq-modules/spread-footing-design-template.ts"],
    engineBlobSha: "38e33f45fd843aba9bcd22dcedecdf82b2d07145",
    testSuite: "tests/linkoteq-modules-spread-footing-design-template.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-25); exact analytical parity verified for soil bearing pressures, overturning stability, one-way and punching shear resistances, moment transfer, flexural reinforcement, and development lengths.",
    limitations: [
      "Rigid footing assumption with planar soil bearing distribution; flexible soil-structure interaction requires numerical analysis.",
      "Footing is assumed symmetric about the y-axis (pier centered along y); eccentricities along x are handled via parallel axis theorem.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add biaxial eccentricity combined kern geometry visualization.",
      "Add support for stepped and sloped footing profiles.",
    ],
  },
  {
    slug: "concrete-wall-pier-cracking-example",
    title: "Concrete Wall Pier Cracking Example — CAN/CSA A23.3 & NBCC Preview",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA-A23.3-94 / CSA A23.3-04 & NBCC",
    supportedScope:
      "Calculates in-plane flexural and axial stiffness modifiers (Ie/Ig and Ae/Ag) for cracked reinforced concrete wall piers per CAN/CSA-A23.3 Eqn 3.3 and MCFT tension softening for ETABS finite element building models.",
    engineFiles: ["lib/linkoteq-modules/concrete-wall-pier-cracking-example.ts"],
    engineBlobSha: "d5be3d53fa40357b239e2f998ce0ee68e9956a16",
    testSuite: "tests/linkoteq-modules-concrete-wall-pier-cracking-example.test.ts",
    testEvidence:
      "10/10 native Node tests passed (2026-12-25); exact analytical parity verified against Yolles Partnership Pier 202 workbook across compression, tension, and uncracked benchmark load cases.",
    limitations: [
      "Applies to in-plane structural wall piers; out-of-plane plate bending and twisting stiffness use CSA A23.3 recommended nominal factors (0.25).",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add boundary element transverse confinement detailing generator per CSA A23.3 Cl 21.5.",
      "Add automated batch ETABS e2k / text file stiffness modifier export helper.",
    ],
  },
  {
    slug: "i-section-with-inverted-tee-properties",
    title: "I-Section with Inverted Tee Properties — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
    supportedScope:
      "Calculates built-up composite section properties, elastic/factored moment capacities, interface horizontal shear flow (q = Vf*Q/Ix), and intermittent stitch weld sizing for wide-flange beams reinforced with an inverted structural tee per CAN/CSA S16.",
    engineFiles: ["lib/linkoteq-modules/i-section-with-inverted-tee-properties.ts"],
    engineBlobSha: "145329c754b1d6bfd74e3ce8d7d4581700d5410f",
    testSuite: "tests/linkoteq-modules-i-section-with-inverted-tee-properties.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-26); exact analytical parity verified against 7 Halcrow Yolles workbook benchmarks (I-SECTION AND INVERTED T SECTION.xls).",
    limitations: [
      "Applies to flexure in the plane of the web; for unbraced spans exceeding Lu, lateral-torsional buckling per CSA S16 Clause 13.6 must be evaluated.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add support for non-uniform pre-stress under partial retrofitting of existing loaded beams.",
      "Add automated CISC standard section picker for base beams and structural tees.",
    ],
  },
  {
    slug: "hollow-steel-section-properties-and-capacities",
    title: "Hollow Steel Section Properties and Capacities — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
    supportedScope:
      "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compressive resistance (Cr), and dual-web shear capacities for hollow structural sections and built-up box girders.",
    engineFiles: ["lib/linkoteq-modules/hollow-steel-section-properties-and-capacities.ts"],
    engineBlobSha: "c90721b0ea7bd15895d284127f973f3cdde51e96",
    testSuite: "tests/linkoteq-modules-hollow-steel-section-properties-and-capacities.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-26); exact analytical parity verified against 4 Halcrow Yolles workbook benchmarks (HOLLOW-SECTION.xls).",
    limitations: [
      "Applies to doubly symmetric rectangular hollow sections; for Class 4 slender sections, effective width/modulus reduction per CSA S16 Clause 13.5 is required.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add iterative effective width reduction algorithm for slender Class 4 web/flange elements.",
      "Add web crippling and bearing stiffener checks for concentrated point loads.",
    ],
  },
  {
    slug: "steel-i-section-properties-and-capacities",
    title: "Steel I-Section Properties and Capacities — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
    supportedScope:
      "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compressive resistance (Cr), and shear capacities for hot-rolled wide-flange shapes and welded plate girders.",
    engineFiles: ["lib/linkoteq-modules/steel-i-section-properties-and-capacities.ts"],
    engineBlobSha: "43bb5914b28327465c796e6d266dbe464906590a",
    testSuite: "tests/linkoteq-modules-steel-i-section-properties-and-capacities.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-26); exact analytical parity verified against 5 Halcrow Yolles workbook benchmarks (I-SECTION.xls).",
    limitations: [
      "Applies to doubly symmetric I-sections; for monosymmetric sections refer to the asymmetric I-section module.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add iterative effective section modulus algorithm for slender Class 4 web and flange elements.",
      "Add web crippling and localized flange yielding checks for concentrated bearing loads.",
    ],
  },
  {
    slug: "i-section-with-top-and-bottom-cover-plates",
    title: "I-Section with Top and Bottom Cover Plates — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
    supportedScope:
      "Calculates cross-sectional properties, CAN/CSA S16 section classification, multi-material plastic modulus Zx, factored moment resistance Mrx, web shear capacities, interface horizontal shear flows, and intermittent weld schedules for I-sections with top and bottom cover plates.",
    engineFiles: ["lib/linkoteq-modules/i-section-with-top-and-bottom-cover-plates.ts"],
    engineBlobSha: "74b648e23ba49e8705e36fe7128e7dd11f3030ec",
    testSuite: "tests/linkoteq-modules-i-section-with-top-and-bottom-cover-plates.test.ts",
    testEvidence:
      "9/9 native Node tests passed (2026-12-26); exact analytical parity verified against 6 Halcrow Yolles workbook benchmarks (PLATED-I-SECTION-TOPANDBOTTOM.xls).",
    limitations: [
      "Applies to I-sections with rectangular cover plates; for inverted tee reinforcement refer to i-section-with-inverted-tee-properties.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add fatigue category E/E' stress range verification for cover plate termination details under cyclic crane/bridge loading.",
      "Add iterative effective width reduction algorithm for slender Class 4 web/flange elements.",
    ],
  },
  {
    slug: "plated-i-section-properties-and-flexural-capacity",
    title: "Plated I-Section Properties and Flexural Capacity — CAN/CSA S16 Preview",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
    supportedScope:
      "Calculates cross-sectional properties, CAN/CSA S16 section classification, multi-material plastic modulus Zx, factored moment resistance Mrx, web shear capacities, interface horizontal shear flows, and intermittent weld schedules for I-sections with four internal cover plates.",
    engineFiles: ["lib/linkoteq-modules/plated-i-section-properties-and-flexural-capacity.ts"],
    engineBlobSha: "3d4f8bb88a0cb8f50ead6126b8421e540d977c02",
    testSuite: "tests/linkoteq-modules-plated-i-section-properties-and-flexural-capacity.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-26); exact analytical parity verified across all 5 Halcrow Yolles workbook benchmarks (PLATED-I-SECTION.xls).",
    limitations: [
      "Applies to I-sections with four internal flange reinforcing plates; for external cover plates refer to i-section-with-top-and-bottom-cover-plates.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add fatigue category E/E' stress range verification for cover plate termination details under cyclic crane/bridge loading.",
      "Add iterative effective width reduction algorithm for slender Class 4 web/flange elements.",
    ],
  },
  {
    slug: "wind-acceleration-by-simiu-miyata",
    title: "Wind Acceleration by Simiu & Miyata",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / International",
    codeEdition: "Simiu & Miyata (2006) / ASCE 7 (BETA preview)",
    supportedScope:
      "Calculates along-wind buffeting, across-wind vortex shedding, and torsional accelerations and rotational velocities for high-rise buildings per Simiu & Miyata (2006) and ASCE 7 dynamic procedures.",
    engineFiles: ["lib/linkoteq-modules/wind-acceleration-by-simiu-miyata.ts"],
    engineBlobSha: "c77f67f0fbd44cb0e442cac49d01398aa51ab426",
    testSuite: "tests/linkoteq-modules-wind-acceleration-by-simiu-miyata.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-26); exact analytical parity verified against Joseph Fu / GFG / AH workbook benchmarks (Simiu Miyata.xls).",
    limitations: [
      "Applies to rectangular prismatic buildings with uncoupled translational and torsional modes.",
      "Development Preview; boundary layer wind tunnel (BLWT) physical testing required for final design of complex aerodynamic forms.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add 3D coupled eccentric modal state-space formulation for buildings with large structural eccentricity.",
      "Incorporate boundary layer wind tunnel aerodynamic database benchmarks for irregular architectural forms.",
    ],
  },
  {
    slug: "nbc-2005-wind-uplift-june-archive",
    title: "NBC 2005 Wind Uplift (June Archive)",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBC 2005 (BETA preview)",
    supportedScope:
      "Calculates low-rise building primary structural wind loads (Part 4, Section 4.1.7 and Commentary I Sentences 26–28, Figure I-7) and roof cladding uplift wind pressures (Figure I-9).",
    engineFiles: ["lib/linkoteq-modules/nbc-2005-wind-uplift-june-archive.ts"],
    engineBlobSha: "84f88ab05dff2f378864936bdc0e747c70454647",
    testSuite: "tests/linkoteq-modules-nbc-2005-wind-uplift-june-archive.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-26); exact analytical parity verified against Storage--windUPlift-Tornado Wind--June28.xls across RBC Data Centre (BM1), Storage Tornado Uplift (BM2), and Rough Exposure (BM3) benchmarks.",
    limitations: [
      "Applies to low-rise buildings with H/B <= 2.0 or H <= 20 m; dynamic along-wind and across-wind procedures per Commentary I Sentence 29 apply to taller structures.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Complete normative audit against licensed NBC 2005 standard text.",
      "Incorporate internal pressure coefficient Cpi combination cases for buildings with significant wall openings.",
    ],
  },
  {
    slug: "steel-tee-section-properties",
    title: "Steel Tee Section Properties",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CSA S16.1-94 / CAN/CSA S16:19 (BETA preview)",
    supportedScope:
      "Calculates cross-sectional geometric properties, elastic and plastic section moduli (Ix, Iy, Zx, Zy, Cw, J), and CAN/CSA S16 section classification for structural steel tee sections.",
    engineFiles: ["lib/linkoteq-modules/steel-tee-section-properties.ts"],
    engineBlobSha: "5a0d268ee39cec8a9e3fbbe58cd9efc87706f257",
    testSuite: "tests/linkoteq-modules-steel-tee-section-properties.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against T-SECTION.xls across BM1 (C2), BM2 (C3), BM3 (C4) Halcrow Yolles benchmarks, and standard CISC WT150x22.5 geometry (BM4).",
    limitations: [
      "Open thin-walled cross-section formulation without root fillet radii; lateral-torsional buckling (LTB) and member compression limits must be checked separately.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate root fillet radius (r) section property adjustments for hot-rolled standard shapes.",
      "Add interactive P-M axial-flexural interaction curves and lateral-torsional buckling capacity checks.",
    ],
  },
  {
    slug: "roof-snow-drifts-at-canopies-and-equipment",
    title: "Roof Snow Drifts at Canopies and Equipment",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBCC 2005 Part 4.1.6 / Commentary G (BETA preview)",
    supportedScope:
      "Calculates multi-level roof step drifts, canopy accumulations, and rooftop equipment obstruction snow load distributions per NBCC 2005 Commentary G.",
    engineFiles: ["lib/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment.ts"],
    engineBlobSha: "f9e50855924b94cd4a28b0a37c660d3bb0a60981",
    testSuite: "tests/linkoteq-modules-roof-snow-drifts-at-canopies-and-equipment.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against snow drifting at canopy.xls across Parapet (BM1), Canopy (BM2), RTU (BM3), and Condenser (BM4) Halcrow Yolles benchmarks.",
    limitations: [
      "Applies to standard multi-level roof steps, canopies, and rectangular rooftop equipment per Commentary G Figures H-4 and H-6; specialized geometry requires wind tunnel testing.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate automated wind tunnel test coefficient comparison module.",
      "Add 3D finite-element drift accumulation surface mesh generation.",
    ],
  },
  {
    slug: "nbc-2005-wind-uplift-november-archive",
    title: "NBC 2005 Wind Uplift (November Archive)",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBC 2005 (BETA preview)",
    supportedScope:
      "Calculates low-rise building primary structural wind loads (Part 4, Section 4.1.7 and Commentary I Sentences 26–28, Figure I-7), internal cavity dynamics (Sentence 22), and roof cladding uplift wind pressures (Figure I-9).",
    engineFiles: ["lib/linkoteq-modules/nbc-2005-wind-uplift-november-archive.ts"],
    engineBlobSha: "0c5d8b8c1c98c36668fcf78afc39475e58ec1c1d",
    testSuite: "tests/linkoteq-modules-nbc-2005-wind-uplift-november-archive.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against windUPlift-Tornado Wind--NOV10 2010.xls across RBC Building Nov 10 baseline (BM1), Open Shed Cat 3 with Parapet (BM2), and Mixed SLS Gabled (BM3) benchmarks.",
    limitations: [
      "Applies to low-rise buildings with H <= 20 m; dynamic along-wind and across-wind procedures per Commentary I Sentence 29 apply to taller structures.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate physical boundary layer wind tunnel (BLWT) aerodynamic model correlation benchmarks.",
      "Add automated calculation report export with envelope load case envelopes for structural frame design.",
    ],
  },
  {
    slug: "typical-structural-design-loads-reference",
    title: "Typical Structural Design Loads Reference",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "OBC / NBCC Part 4 (BETA preview)",
    supportedScope:
      "Evaluates multi-layer structural dead load schedules, occupancy live loads, composite suspended floors, cavity walls, and limit states load combinations per OBC, NBCC Part 4, CPCA, and OCBA.",
    engineFiles: ["lib/linkoteq-modules/typical-structural-design-loads-reference.ts"],
    engineBlobSha: "202500a9f05c98e2446c5273d05e9597151bdf0d",
    testSuite: "tests/linkoteq-modules-typical-structural-design-loads-reference.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against Loading_sheet.xls across Built-up Roof 1 (BM1), Ballasted Roof 2 (BM2), Composite Office Floor (BM3), and Cavity Wall 1 (BM4) benchmarks.",
    limitations: [
      "Unreduced occupancy live loads; live load reduction factors (LLRF) per OBC 4.1.5.8 apply to member frame analysis.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate dynamic floor walking vibration serviceability criteria per NBCC Commentary D.",
      "Add automated calculation report export with custom multi-layer takeoff summaries.",
    ],
  },
  {
    slug: "seismic-retaining-wall-design",
    title: "Seismic Retaining Wall Design",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "International / Canada / US / Israel",
    codeEdition: "CFEM 4th Ed. / AASHTO LRFD §11 / Eurocode 8 / SI 413 & SI 466",
    supportedScope:
      "Evaluates pseudo-static Mononobe-Okabe seismic active/passive earth pressure, Richards-Elms displacement criterion, sliding/overturning stability, and stem flexure/shear.",
    engineFiles: ["lib/linkoteq-modules/seismic-retaining-wall-design.ts"],
    engineBlobSha: "0310d274a7d6b92f832f042f80895eec48bf5200",
    testSuite: "tests/linkoteq-modules-seismic-retaining-wall-design.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against 20180529_Retaling Wall.xlsx (Mike) across Benchmarks 1-4; strict engine TypeScript check passed.",
    limitations: [
      "Cohesionless granular soil formulation; cohesive soils (c > 0) require trial-wedge analysis.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate hydrodynamic liquefaction excess pore pressure assessment per Westergaard.",
      "Add automated calculation report export with custom multi-limit-state stability summaries.",
    ],
  },
  {
    slug: "concrete-pile-in-cohesive-soil",
    title: "Concrete Pile in Cohesive Soil",
    category: "Foundation",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada / International",
    codeEdition: "CSA S6 / CFEM 4th Ed. / Broms (1964) / CSA A23.3",
    supportedScope:
      "Evaluates laterally loaded concrete pile and drilled shaft design in cohesive soil with rotation limits, frost depth, and Broms lateral capacity.",
    engineFiles: ["lib/linkoteq-modules/concrete-pile-in-cohesive-soil.ts"],
    engineBlobSha: "41ea6574f85b1a3ce41bc172111e705671bb96b8",
    testSuite: "tests/linkoteq-modules-concrete-pile-in-cohesive-soil.test.ts",
    testEvidence:
      "7/7 native Node tests passed (2026-12-27); exact analytical parity verified against Concrete Pile Design.xlsx (Mike Sheinin / Alireza Dehghani); strict engine TypeScript check passed.",
    limitations: [
      "Homogeneous cohesive soil formulation; layered soils require layered p-y analysis.",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate cyclic lateral degradation and multi-layer soil profiles.",
      "Add automated calculation report export with custom geotechnical boring logs.",
    ],
  },
  {
    slug: "csa-s16-01-steel-beam-column-design",
    title: "CSA S16-01 Steel Beam-Column Design",
    category: "Steel",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "CAN/CSA S16-01 / S16-14 / S16:19",
    supportedScope:
      "Calculates section classification (Class 1-4), factored axial compressive resistance Cr, lateral-torsional buckling moment resistance Mrx/Mry, moment magnification U1, and biaxial interaction ratios (Ratio A, B, C, D) per CAN/CSA S16-01.",
    engineFiles: ["lib/linkoteq-modules/csa-s16-01-steel-beam-column-design.ts"],
    engineBlobSha: "66af9e25510e6c8d3400a2286ed9b6610f32459b",
    testSuite: "tests/linkoteq-modules-csa-s16-01-steel-beam-column-design.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against S16-01_column-beam_mp-design.2.xls; strict engine TypeScript check passed.",
    limitations: [
      "Class 4 slender sections require effective width or reduced section properties per Clause 13.5(c).",
      "Severe axial compression approaching or exceeding Euler buckling loads (Cf >= Ce) triggers stability warnings.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review required prior to structural fabrication.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate second-order P-delta frame stability analysis directly from structural joint drift inputs.",
      "Add automated calculation report export with custom CISC section summary tables.",
    ],
  },
  {
    slug: "slab-on-grade-analysis-archive-2",
    title: "Slab-on-Grade Analysis (Archive 2)",
    category: "Concrete",
    engineeringReadiness: "BETA",
    jurisdiction: "United States / International",
    codeEdition: "ACI 360R-06 / ACI 360R-10 / PCA IS195.01D / US Army TM 5-809-12",
    supportedScope:
      "Calculates concrete slab-on-grade flexural, surface bearing, and punching shear stresses under concentrated post/wheel loads, subgrade drag shrinkage steel, dowel bar joint load transfer, continuous wall loads, and stationary uniform live loads on elastic foundation.",
    engineFiles: ["lib/linkoteq-modules/slab-on-grade-analysis-archive-2.ts"],
    engineBlobSha: "d0d8fc6073305580aea6aad8c9ea082e47941acb",
    testSuite: "tests/linkoteq-modules-slab-on-grade-analysis-archive-2.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against GRDSLAB.xls across Benchmarks 1-8 (concentrated load, wall line load, uniform live load, AASHTO H-20 truck, corner/edge conditions, dowel bearing, and boundary rejection); strict engine TypeScript check passed.",
    limitations: [
      "Assumes uniform modulus of subgrade reaction k without localized soil voids or soft spots.",
      "Does not account for curling due to differential moisture/temperature gradients or expansive clay subgrades.",
      "Development Preview; licensed Professional Engineer (PE / P.Eng.) review required prior to structural slab construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add automated calculation report export with custom geotechnical subgrade boring logs.",
      "Incorporate multi-wheel tandem axle influence chart integration.",
    ],
  },
  {
    slug: "building-gravity-loads-by-zone",
    title: "Building Gravity Loads by Zone",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBCC 2015 / NBCC 2020 Part 4 / CSA S16 / CSA A23.3",
    supportedScope:
      "Calculates and organizes unfactored gravity dead, live, and snow loads by building zone, evaluates NBCC 4.1.3 limit states load combinations, distributes tributary line loads to framing members, and calculates column axial gravity load takedowns per NBCC Part 4 and CSA S16.",
    engineFiles: ["lib/linkoteq-modules/building-gravity-loads-by-zone.ts"],
    engineBlobSha: "67e509a93ba596b033d2f66b5d1a1f10f0eae2ac",
    testSuite: "tests/linkoteq-modules-building-gravity-loads-by-zone.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-27); exact analytical parity verified against Structural Loading and Calculations(shatha).xlsm across Benchmarks 1-8 (zone surface pressures, joist line loads, joist sections limit states, column axial takedowns, mechanical loads, heavy vehicular/drift warnings, and strict input boundaries); strict engine TypeScript check passed.",
    limitations: [
      "Assumes simple-span framing without continuous beam moments or frame sway redistribution.",
      "Does not account for pattern live load envelope redistribution on multi-span two-way floor systems.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review required prior to structural fabrication or construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Incorporate continuous beam multi-span pattern live load analysis.",
      "Add automated calculation report export with custom building zone schedule tables.",
    ],
  },
  {
    slug: "primary-building-wind-loads",
    title: "Primary Building Wind Loads",
    category: "Loads",
    engineeringReadiness: "BETA",
    jurisdiction: "Canada",
    codeEdition: "NBCC 2015 / NBCC 2020 Part 4, Cl. 4.1.7 (Static Procedure)",
    supportedScope:
      "Calculates specified external, internal, and net building wind pressures, along-wind base shear, overturning moment, and roof uplift for rectangular buildings per NBCC Part 4 Cl. 4.1.7 Static Procedure.",
    engineFiles: ["lib/linkoteq-modules/primary-building-wind-loads.ts"],
    engineBlobSha: "ce3977789dd3ee5ce2c5c1b44412ae885b6f3966",
    testSuite: "tests/linkoteq-modules-primary-building-wind-loads.test.ts",
    testEvidence:
      "8/8 native Node tests passed (2026-12-30); hand-verified NBCC Cl. 4.1.7 static procedure benchmarks across open/rough terrain, ULS/SLS, Iw categories, H/D Cp interpolation, dynamic procedure eligibility warning, and strict input boundaries; strict engine TypeScript check passed.",
    limitations: [
      "Does not perform NBCC Dynamic Procedure (Cl. 4.1.7.8) or torsional/partial wind loading cases (Cl. 4.1.7.9).",
      "Does not compute cladding and components (C&C) local corner/edge pressures; private source workbook parity unverified.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review required prior to construction.",
    ],
    knownDefects: [],
    pendingCorrectiveWork: [
      "Add NBCC Cl. 4.1.7.9 partial/torsional wind load cases and sloped roof Cp tables.",
      "Verify direct workbook parity once private workbook source rights are cleared.",
    ],
  },
];

export const MODULE_READINESS_RECORDS: readonly ModuleReadinessRecord[] = RAW_RECORDS.map((record) => ({
  ...record,
  route: `/knowledge/linkoteq-modules/${record.slug}`,
  lifecycleStatus: isOwnerApprovedPublicBeta(record.slug, record.engineeringReadiness) ? "Beta" : "Development Preview",
  sourceCommit: MODULE_BATCH_SOURCE_COMMIT,
  calculationsEnabled: record.engineeringReadiness !== "INCOMPLETE",
}));

const READINESS_BY_SLUG = new Map<string, ModuleReadinessRecord>(
  MODULE_READINESS_RECORDS.map((record) => [record.slug, record]),
);

export class ModuleCalculationDisabledError extends Error {
  readonly slug: string;
  readonly readiness: EngineeringReadiness;
  readonly knownDefects: readonly string[];
  readonly pendingCorrectiveWork: readonly string[];

  constructor(record: ModuleReadinessRecord) {
    super(
      `Calculations are disabled for module "${record.slug}" (${record.engineeringReadiness}). ` +
        (record.knownDefects.length
          ? `Known defects: ${record.knownDefects.join("; ")}.`
          : "Pending engineering validation and corrective work."),
    );
    this.name = "ModuleCalculationDisabledError";
    this.slug = record.slug;
    this.readiness = record.engineeringReadiness;
    this.knownDefects = record.knownDefects;
    this.pendingCorrectiveWork = record.pendingCorrectiveWork;
  }
}

export function getModuleReadiness(slug: string): ModuleReadinessRecord | undefined {
  return READINESS_BY_SLUG.get(slug);
}

export function isCalculationEnabled(
  slug: string,
  recordOverride?: ModuleReadinessRecord,
): boolean {
  const record = recordOverride ?? READINESS_BY_SLUG.get(slug);
  if (!record) return false;
  return record.calculationsEnabled && record.engineeringReadiness !== "INCOMPLETE";
}

export function assertCalculationEnabled(
  slug: string,
  recordOverride?: ModuleReadinessRecord,
): ModuleReadinessRecord {
  const record = recordOverride ?? READINESS_BY_SLUG.get(slug);
  if (!record) {
    throw new Error(`Unknown Linkoteq module readiness record for "${slug}".`);
  }
  if (!isCalculationEnabled(slug, record)) {
    throw new ModuleCalculationDisabledError(record);
  }
  return record;
}

export function guardModuleCalculation<T>(
  slug: string,
  compute: () => T,
  recordOverride?: ModuleReadinessRecord,
):
  | { enabled: true; value: T; readiness: EngineeringReadiness; record: ModuleReadinessRecord }
  | {
      enabled: false;
      value: null;
      readiness: "INCOMPLETE";
      reason: string;
      knownDefects: readonly string[];
      pendingCorrectiveWork: readonly string[];
      record?: ModuleReadinessRecord;
    } {
  const record = recordOverride ?? READINESS_BY_SLUG.get(slug);
  if (!record || !isCalculationEnabled(slug, record)) {
    return {
      enabled: false,
      value: null,
      readiness: "INCOMPLETE",
      reason: record
        ? `Calculations disabled for ${record.title}: engineering validation incomplete or confirmed calculation defects present.`
        : `Calculations disabled: unregistered module "${slug}".`,
      knownDefects: record?.knownDefects ?? ["Module is not registered in the verified readiness registry."],
      pendingCorrectiveWork: record?.pendingCorrectiveWork ?? ["Register module and complete engineering validation."],
      record,
    };
  }
  return {
    enabled: true,
    value: compute(),
    readiness: record.engineeringReadiness,
    record,
  };
}

export function readinessWarningCopy(readiness: EngineeringReadiness): {
  label: string;
  headline: string;
  disclaimer: string;
} {
  switch (readiness) {
    case "VALIDATED":
      return {
        label: "VALIDATED",
        headline: "Applicable engineering tests passed for the documented limited scope.",
        disclaimer:
          "Numerical test pass does not constitute professional engineering approval, stamped design verification, or full normative code compliance.",
      };
    case "BETA":
      return {
        label: "BETA",
        headline: "Beta engineering preview — insufficient independent benchmark or normative verification.",
        disclaimer:
          "Use for technical review and educational comparison only. Do not present or rely on outputs as approved structural designs.",
      };
    case "INCOMPLETE":
      return {
        label: "INCOMPLETE",
        headline: "Calculations disabled — confirmed engineering calculation defects or failed validation.",
        disclaimer:
          "Numerical outputs are intentionally suppressed across UI, APIs, reports, and AI interfaces until documented defects are resolved and re-verified.",
      };
  }
}

export function summarizeReadinessCounts(): {
  total: number;
  validated: number;
  beta: number;
  incomplete: number;
} {
  let validated = 0;
  let beta = 0;
  let incomplete = 0;
  for (const r of MODULE_READINESS_RECORDS) {
    if (r.engineeringReadiness === "VALIDATED") validated++;
    else if (r.engineeringReadiness === "BETA") beta++;
    else incomplete++;
  }
  return { total: MODULE_READINESS_RECORDS.length, validated, beta, incomplete };
}
