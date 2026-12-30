/**
 * CANONICAL MODULE SCHEMA — single source of truth.
 *
 * Every module category, identity source type and validation state used anywhere
 * (catalog, readiness records, public review catalog, generators, tests) MUST be
 * taken from these runtime constants. Never type a category literal that is not
 * listed here (e.g. "Foundations" is invalid; the canonical value is "Foundation").
 * Generators and validators must import these arrays instead of duplicating them,
 * so future schema changes propagate automatically.
 */
export const LINKOTEQ_MODULE_CATEGORIES = [
  "Loads",
  "Steel",
  "Concrete",
  "Wood",
  "Masonry",
  "Foundation",
  "Geotechnical",
  "Analysis",
] as const;
export type LinkoteqModuleCategory = (typeof LINKOTEQ_MODULE_CATEGORIES)[number];

export const LINKOTEQ_MODULE_SOURCE_TYPES = ["Excel", "GitHub", "Independent"] as const;
export type LinkoteqModuleSourceType = (typeof LINKOTEQ_MODULE_SOURCE_TYPES)[number];

export const LINKOTEQ_MODULE_VALIDATION_STATES = [
  "Proposal",
  "Formula Reproduced",
  "Cross-Checked",
  "Benchmark-Validated",
  "Engineering-Reviewed",
] as const;
export type LinkoteqModuleValidationState = (typeof LINKOTEQ_MODULE_VALIDATION_STATES)[number];

export function isLinkoteqModuleCategory(value: unknown): value is LinkoteqModuleCategory {
  return typeof value === "string" && (LINKOTEQ_MODULE_CATEGORIES as readonly string[]).includes(value);
}

export type ModuleIdentity = {
  sourceType: LinkoteqModuleSourceType;
  sourceName: string; sourceUrl: string; referenceUrl: string;
  version: string; sourceCommit: string; license: string; licenseUrl: string;
  standard: string; clauses: string; units: string; assumptions: readonly string[];
  limitations: readonly string[];
  validation: LinkoteqModuleValidationState;
  lastValidation: string;
  evidence: { testCount: number; source: string; expected: string; actual: string; tolerance: string; engineBlobSha: string; status: string; untested: string; contractUrl: string };
};

export type LinkoteqModuleProposal = {
  slug: string;
  title: string;
  category: LinkoteqModuleCategory;
  sourceWorkbook: string;
  summary: string;
  readiness: "Page proposal";
  identity?: ModuleIdentity;
  applicationImage?: { src: string; alt: string; caption: string; width: number; height: number };
};

export const LINKOTEQ_MODULE_PROPOSALS: readonly LinkoteqModuleProposal[] = [
  {
    slug: "wind-asce-7-10",
    title: "Wind Loads",
    category: "Loads",
    sourceWorkbook: "ASCE 7-10 Wind Loads",
    summary: "A proposed input-to-results workspace for velocity pressure, net wall pressure and a transparent preliminary force summary.",
    readiness: "Page proposal",
  },
  {
    slug: "roof-snow-and-drift",
    title: "Roof Snow and Drift",
    category: "Loads",
    sourceWorkbook: "Roof Snow and Drift Worksheets",
    summary: "A proposed roof-condition workspace for uniform snow, parapet and lower-roof accumulation inputs.",
    readiness: "Page proposal",
  },
  {
    slug: "steel-beam-selection",
    title: "Steel Beam Selection",
    category: "Steel",
    sourceWorkbook: "Steel Beam Selection Table",
    summary: "A proposed beam workspace that separates factored strength checks from service-load deflection results.",
    readiness: "Page proposal",
  },
  {
    slug: "rc-flexure-and-shear",
    title: "RC Flexure and Shear",
    category: "Concrete",
    sourceWorkbook: "RC Flexure and Shear Capacity",
    summary: "A proposed concrete section workspace for geometry, reinforcement, demands and governing utilization.",
    readiness: "Page proposal",
  },
  {
    slug: "fillet-weld-strength",
    title: "Fillet Weld Strength",
    category: "Steel",
    sourceWorkbook: "Fillet Weld Strength (historical S16-09)",
    summary: "Review the source worksheet's weld and base-metal resistance arithmetic with live inputs and a trace.",
    readiness: "Page proposal",
  },
  {
    slug: "anchor-rod-plate-washer-dimensions",
    title: "Anchor Rod Plate Washer Dimensions",
    category: "Steel",
    sourceWorkbook: "Plate Washer Dimensions for Anchor Rods",
    summary: "Explore the worksheet arithmetic for square plate side, bearing pressure and washer thickness.",
    readiness: "Page proposal",
  },
  {
    slug: "seismic-elf-asce-7-22",
    title: "Seismic ELF — ASCE 7-22",
    category: "Loads",
    sourceWorkbook: "Structural Calculations (MIT)",
    summary: "Explore base shear and vertical seismic force distribution using user-supplied period and system factors.",
    readiness: "Page proposal",
    identity: {
        "sourceType": "GitHub",
        "sourceName": "andrewcoul/structural-calculations",
        "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
        "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/seismic_loads.py",
        "version": "Pinned notebook suite; no release tag used",
        "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
        "license": "MIT",
        "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
        "standard": "ASCE 7-22 (limited ELF Method 1 arithmetic)",
        "clauses": "Source cites 12.8-1 through 12.8-6 and 12.8-11 / 12.8-12; applicability not independently verified.",
        "units": "SI: m, kN, kN·m, s; spectral accelerations as ratios to g; no implicit conversion.",
        "assumptions": [
            "T, R, Ie and effective level weights are supplied by the user; no code tables imported.",
            "Positive story heights, 1–20 levels, forces applied at level elevations; fixed base datum.",
            "Two-period spectrum; excludes optional source 12.8.1.3 adjustment."
        ],
        "limitations": [
            "No ELF eligibility, SDC, height limits, period cap, seismic hazard/site selection, load combinations, drift, torsion, P–Delta or structural capacity checks.",
            "Not approved for professional engineering use. No code-compliance or PASS/FAIL verdict."
        ],
        "validation": "Cross-Checked",
        "lastValidation": "2026-12-13",
        "evidence": {
            "testCount": 6,
            "source": "Upstream test_short_period_cs_12_8_2 and independent two-level hand example",
            "expected": "Cs = 1.58/6.5; V = 87.69018789788461 kN; independent V = 40 kN, M = 200 kN·m",
            "actual": "Cs = 0.24307692307692308; V = 87.69018789788461 kN; independent V = 40 kN, M = 200 kN·m",
            "tolerance": "Absolute error ≤ 1e-9 × max(1, |expected|), in comparison units.",
            "engineBlobSha": "bca76b68ea7fb80a80f993d358c547db137532c3",
            "status": "6/6 local Node tests passed; strict engine TypeScript check passed.",
            "untested": "Full upstream solver, independent code verification, full-building design, browser accessibility and mobile interaction.",
            "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/seismic-elf-asce-7-22.md"
        }
    },
  },
  {
    slug: "wind-asce-7-22",
    title: "Wind Loads — ASCE 7-22",
    category: "Loads",
    sourceWorkbook: "Structural Calculations (MIT)",
    summary: "Explore wind velocity pressure, signed wall pressures and wall-only force and overturning for a rectangular flat-roof building.",
    readiness: "Page proposal",
    identity: {
      sourceType: "GitHub",
      sourceName: "andrewcoul/structural-calculations",
      sourceUrl: "https://github.com/andrewcoul/structural-calculations",
      referenceUrl: "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wind_loads.py",
      version: "Pinned notebook suite; no release tag used",
      sourceCommit: "199eb4ee9d41f4cfe804a9f973d06ede95829899",
      license: "MIT",
      licenseUrl: "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
      standard: "ASCE 7-22 (limited directional wall arithmetic)",
      clauses: "Source cites Eq. 26.10-1 and 27.3-1; code applicability not independently verified.",
      units: "SI: m, m/s, kPa, kN, kN·m. Source US coefficient converted at calculation boundary.",
      assumptions: [
        "Rectangular flat-roof building, one wind direction, constant projected wall width B; mean roof height equals h.",
        "User supplies alpha, zg, Kzt, Ke, Kd, G, Cp,w, Cp,l, and magnitude GCpi independently; no coefficient lookup tables imported.",
        "q at the leeward wall and internal pressure uses qh; uniform internal pressures cancel opposing equal projected walls. Windward external pressure varies with height; exact integral of the stated profile."
      ],
      limitations: [
        "Not a complete MWFRS or C&C design. Excludes roof, side walls, torsion, exposure selection, hazard/site speed, enclosure selection, minimum loads, load combinations and tornado loads.",
        "No code-compliance or professional engineering verdict. Assumes 0 ≤ z ≤ h ≤ zg, zg ≥ 4.572 m."
      ],
      validation: "Cross-Checked",
      lastValidation: "2026-12-13",
      evidence: {
        testCount: 7,
        source: "Upstream test_base_shear_flat_box_hand_calc; independent constant-pressure hand check and midpoint quadrature",
        expected: "qh = 1.0432888119532853 kPa; wall force = 136.55478985210542 kN; moment = 312.164249601913 kN·m (converted upstream equations).",
        actual: "qh = 1.0432888119532853 kPa; wall force = 136.55478985210542 kN; moment = 312.164249601913 kN·m.",
        tolerance: "1e-9 × max(1, |expected|) generally; independent 20,000-strip quadrature 1e-7 × max(1, |expected|).",
        engineBlobSha: "e4d98a55646782d34ea7527de804e3a87672be51",
        status: "7/7 local Node tests passed; strict engine TypeScript check passed.",
        untested: "Full upstream suite, code applicability, roof and C&C design, browser keyboard and mobile interaction.",
        contractUrl: "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wind-asce-7-22.md"
      }
    }
  },
  {
    slug: "snow-asce-7-22",
    title: "Snow Loads — ASCE 7-22",
    category: "Loads",
    sourceWorkbook: "Structural Calculations (MIT)",
    summary: "Explore balanced flat roof snow and separate leeward and windward roof-step drift geometry and pressure profiles.",
    readiness: "Page proposal",
    identity: {
      sourceType: "GitHub",
      sourceName: "andrewcoul/structural-calculations",
      sourceUrl: "https://github.com/andrewcoul/structural-calculations",
      referenceUrl: "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/snow_loads.py",
      version: "Pinned notebook suite; no release tag used",
      sourceCommit: "199eb4ee9d41f4cfe804a9f973d06ede95829899",
      license: "MIT",
      licenseUrl: "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
      standard: "ASCE 7-22 (limited flat roof / step drift arithmetic)",
      clauses: "Source cites 7.3-1, 7.6-1, 7.7-1 and 7.7.1; applicability not independently verified.",
      units: "SI: kPa, m, kN/m³; source empirical equations use psf, ft and pcf at conversion boundary.",
      assumptions: [
        "Strength-level ground snow load pg, Ce, Ct and W2 entered manually; no standard tables imported.",
        "Both roofs flat, same Ce and Ct; two independent wind directions, not additive. Drift surcharge triangular on lower roof and cut off at its edge.",
        "Source windward truncation expression explicitly requires independent verification; clearance ratio is informational only."
      ],
      limitations: [
        "No hazard lookup, risk category, applicability checks, minimum snow load, rain-on-snow, partial loads, parapet, sliding, unbalanced slope, ponding or combinations.",
        "Not an engineering design verdict. Zero geometric drift does not establish absence of required design loads."
      ],
      validation: "Cross-Checked",
      lastValidation: "2026-12-13",
      evidence: {
        testCount: 7,
        source: "Upstream Kansas City roof-step and truncated leeward tests; independent balanced load hand check",
        expected: "Kansas City: pf 23.94 psf; leeward hd 3.763 ft, w 15.05 ft, pd 67.4 psf; windward hd 2.048 ft, w 16.4 ft, pd 36.7 psf.",
        actual: "pf 1.1462534 kPa; leeward hd 1.14689288 m, w 4.58757152 m, pd 3.22490864 kPa; windward hd 0.62417320 m, w 4.99338559 m, pd 1.75509115 kPa.",
        tolerance: "Upstream rounded benchmark: pf ±0.01 psf, hd ±0.002 ft, w ±0.02 ft, pd ±0.1 psf; independent checks absolute 1e-9 in test units.",
        engineBlobSha: "67482908aafa691c953210be2909298d02f88acc",
        status: "7/7 local Node tests passed; strict engine TypeScript check passed.",
        untested: "Full upstream solver; applicability of ASCE clauses, windward truncation independent engineering verification, browser mobile and keyboard testing.",
        contractUrl: "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/snow-asce-7-22.md"
      }
    }
  },
  {
  "slug": "steel-beam-aisc-360-22",
  "title": "Steel Beam — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Review compact rolled W beam flexure, lateral-torsional buckling, shear and service deflection for a simple span.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/steel.py",
    "version": "Pinned source; no release tag used",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "AISC 360-22 (limited compact rolled W LRFD arithmetic)",
    "clauses": "Source cites F2, F2-5, F2-6, G2.1(a). Code applicability not independently reviewed.",
    "units": "SI: m, mm, MPa, kN, kN·m; user-supplied loads.",
    "assumptions": [
      "Simple span with full-span downward UDL and midspan point load; user supplies factored and service loads including self-weight.",
      "Compact doubly symmetric rolled W; manually supplied properties, Lb and Cb. No shape database imported."
    ],
    "limitations": [
      "No complete design verdict, lateral restraint design, load combinations, local bearing, fatigue, vibration, axial interaction, slender/noncompact sections or service deflection limit selection.",
      "Section properties and code applicability require independent verification."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 7,
      "source": "Upstream test_simple_span_udl and test_steel_beam_module; independent synthetic example",
      "expected": "Synthetic defaults Mu=105 kN·m, Vu=65 kN, phiVn=828 kN.",
      "actual": "7/7 passed; source-converted UDL and plastic capacity, synthetic Mu=105 kN·m, Vu=65 kN, phiVn=828 kN, LTB transitions and invalid/ratio cases.",
      "tolerance": "Planned 1e-9 relative-scaled, conversions 1e-8; LTB rounded boundary 0.5%.",
      "engineBlobSha": "caca967c5b13d19e6b5fb0352213604420bfc87c",
      "status": "7/7 Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 check passed; Vercel Preview previously READY.",
      "untested": "Full upstream suite, professional engineering applicability, hosted browser/mobile/keyboard.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-beam-aisc-360-22.md"
    }
  }
},
  {
  "slug": "steel-column-aisc-360-22",
  "title": "Steel Column — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore axial compression resistance and flexural and torsional buckling for a non-slender doubly symmetric W column.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/steel.py",
    "version": "Pinned source; no release tag used",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "AISC 360-22 (limited non-slender W axial compression)",
    "clauses": "Source cites E3 and E4; applicability not independently verified.",
    "units": "SI: m, mm, MPa, kN; manually selected LRFD demand.",
    "assumptions": [
      "Doubly symmetric non-slender W, concentric compression, user supplies effective-length factors and independently verified section properties.",
      "Flexural and torsional elastic buckling stresses; minimum governs. No section database."
    ],
    "limitations": [
      "No E7 slender elements, bending interaction, tension, second-order frame analysis, connections or load combinations.",
      "Not approved for professional engineering use; no PASS/FAIL verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 7,
      "source": "Upstream test_hand_calc_Fcr; independent synthetic E3/E4 arithmetic",
      "expected": "Euler x/y and torsional stress, transition at Fy/Fe=2.25, resistance and ratio per documented equations.",
      "actual": "7/7 passed; synthetic E3 source equation conversion, E3/E4 stress and resistance, three buckling modes, elastic boundary and invalid/ratio cases.",
      "tolerance": "Planned 1e-9 relative-scaled; boundary discontinuity <0.2%.",
      "engineBlobSha": "0875cf934499534bcaef0db235eeef6988041604",
      "status": "7/7 Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 check passed; Vercel Preview previously READY.",
      "untested": "Full upstream suite, professional engineering applicability, hosted browser/mobile/keyboard.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-column-aisc-360-22.md"
    }
  }
},
  {
  "slug": "wood-beam-nds-2024",
  "title": "Wood Beam — NDS 2024",
  "category": "Wood",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore sawn lumber, glulam, LVL and PSL beam bending, shear, bearing, CL/CV stability and elastic deflection using explicit sourced properties.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_beam.py",
    "version": "Pinned source; no release tag used",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "NDS 2024 (limited ASD rectangular sawn lumber, glulam, LVL and PSL beam)",
    "clauses": "Pinned source cites 3.3, 3.3.3, 3.4.2, 3.10.2 and glulam 5.3.6; applicability not independently verified.",
    "units": "SI: m, mm, MPa, kN, kN·m; user supplies ASD and service loads.",
    "assumptions": [
      "Simple span, full-span downward UDL and midspan point load, rectangular sawn, glulam, LVL or PSL member.",
      "Reference values, adjustment factors and effective lateral length are explicit user inputs; fully braced if le=0.",
      "Glulam uses the lesser of CL and CV. LVL/PSL values require manufacturer evidence or remain Preliminary / Unverified."
    ],
    "limitations": [
      "Species, grade and product labels do not populate design values. No proprietary NDS or manufacturer value table is bundled.",
      "No LRFD, multi-span analysis, notches, holes, creep, vibration, load combinations, restraint verification or automatic deflection-limit selection.",
      "Not approved for professional engineering use. No PASS/FAIL verdict, including for user-asserted manufacturer evidence."
    ],
    "validation": "Formula Reproduced",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 13,
      "source": "Pinned upstream 2x10 and isolated glulam CL examples; independent simple beam, factor-chain, glulam CV, LVL/PSL status and boundary cases",
      "expected": "Independent 4 m example: M=8 kN·m, V=6 kN, fb=12 MPa, fv=0.45 MPa, bearing=0.6 MPa; glulam uses min(CL,CV).",
      "actual": "13/13 engine tests matched expected arithmetic, material-state and validation behavior.",
      "tolerance": "1e-9 relative-scaled generally; pinned source SI conversions 1e-8 relative-scaled.",
      "engineBlobSha": "9789f5543ffac4d809e6f4446111b05c65acf410",
      "status": "13/13 local Node tests passed; repository TypeScript check passed.",
      "untested": "Independent professional NDS applicability review, authorized product-property verification and hosted browser/mobile interaction.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wood-beam-nds-2024.md"
    }
  }
},
  {
  "slug": "wood-column-nds-2024",
  "title": "Wood Column — NDS 2024",
  "category": "Wood",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore concentric compression, two-axis column stability and plate bearing for rectangular timber and engineered wood members.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_column.py",
    "version": "Pinned source dated 2026-11-23; no release tag used",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "NDS 2024 (limited ASD concentric rectangular wood column)",
    "clauses": "Source cites 3.7.1 and 3.10.2/3.10.4; applicability not independently verified.",
    "units": "SI: m, mm, MPa, kN; manually entered ASD load.",
    "assumptions": [
      "Single rectangular sawn lumber, glulam, LVL or PSL column; concentric axial compression; b ≤ d.",
      "User enters reference values, applicable factors, effective lengths and adjusted plate bearing strength. No property database."
    ],
    "limitations": [
      "No combined bending, built-up members, tension, fire, connections, load combinations or automatic property/factor selection.",
      "Product evidence user asserted only; no PASS/FAIL or engineering approval."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 11,
      "source": "Pinned upstream test_CP_hand; independent rectangular example and four material cases",
      "expected": "Source CP≈0.5561; independent example A=20000 mm², FcEy=4.5666667 MPa, fc=2 MPa, bearing ratio=0.5.",
      "actual": "11/11 passed; source CP=0.556140214749 (expected 0.5561 ±0.0001); independent FcEy=4.566666666667 MPa, fc=2 MPa and bearing ratio=0.5; all four material cases, invalid and boundary cases matched.",
      "tolerance": "1e-9 relative-scaled; source CP absolute 1e-4; SI conversion 1e-8 scaled.",
      "engineBlobSha": "7c4e94417e14e42e9f2480a0856dca8b78114533",
      "status": "11/11 Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 check passed.",
      "untested": "Repository-wide typecheck/build, hosted browser/mobile, full upstream solver and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wood-column-nds-2024.md"
    }
  }
},
  {
  "slug": "concrete-beam-aci-318-19",
  "title": "Concrete Beam — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Structural Calculations (MIT); related Concrete Beam Reinforcement workbook (parity unverified)",
  "summary": "Analysis / Check plus positive-flexure Design and Detailing: automatic ranked bar layouts, one/two tension rows, prescribed compression steel; original shear and deflection Check preserved.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/concrete_beam.py",
    "version": "Pinned source dated 2026-11-23; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 (limited positive flexure RC beam)",
    "clauses": "Source cites 22.2, 21.2.2, 22.5.5.1, 22.5.8.5.3, 9.6.1.2, 9.6.3.4, 9.7.6.2.2, 25.2.1 and 24.2.3.5; applicability unreviewed.",
    "units": "SI: m, mm, MPa, kN, kN·m. Empirical source psi coefficients converted at formula boundary.",
    "assumptions": [
      "Check: original single-span, singly reinforced rect/T, positive moment, user loads.",
      "Design/Detailing: independent tension-controlled layered positive-flexure section, prescribed compression steel and user product data."
    ],
    "limitations": [
      "Check shear and deflection only for original single-layer scope; Design/Detailing flexure only.",
      "No bundles, skin/hanger steel, development, negative bending, full detailing, code or engineering approval; workbook parity unverified."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 9,
      "source": "Pinned test_concrete_beam.py: simple span, singly reinforced, T flange, no stirrup size effect; independent closed form",
      "expected": "Mu=180 kN·m and Vu=120 kN for default; source conversions and closed-form cracked inertia.",
      "actual": "Original 9/9 matched earlier; extension 8/8 passed, adapted quadratic compression steel and ranked layout tests matched.",
      "tolerance": "1e-9 relative-scaled; 1e-8 conversion cases.",
      "engineBlobSha": "73e22f182558a945e831b91eb5338f6aed0ea877",
      "status": "Original 9/9 Check tests historical, engine unchanged; extension 8/8 native Node and strict engine TS passed; exact extension SHA in contract.",
      "untested": "Full repo typecheck/build/browser, normative and engineering approval, workbook parity; original Check tests not rerun in this batch.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-beam-aci-318-19.md"
    }
  }
},
  {
  "slug": "concrete-column-aci-318-19",
  "title": "Concrete Column — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore candidate biaxial compression–moment interaction and automatic two-axis slenderness screening for rectangular and circular reinforced concrete columns.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/concrete_column.py",
    "version": "Pinned source dated 2026-11-23; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 (biaxial and nonsway stability candidate)",
    "clauses": "Source cites 22.4.2.1/22.4.2.2, 22.2, Table 21.2.2, 10.6.1.1 and 25.2.3; applicability not independently reviewed.",
    "units": "SI: mm, MPa, kN, kN·m; source beta1 and Es converted from psi.",
    "assumptions": [
      "Rectangular tied, circular tied or circular spiral, symmetric perimeter reinforcement, normal-weight concrete.",
      "User enters factored compression, both moment magnitudes, unsupported lengths, effective length factors and restraint per axis. External second-order mode requires independent verification."
    ],
    "limitations": [
      "Sway magnification, automatic load combinations, tie/spiral qualification, seismic detailing and code verdict excluded.",
      "181 orientation samples at fixed axial force; selected numerical convergence and independent rectangular cross-check completed, ACI member/section applicability pending. Manual bars, no database."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 20,
      "source": "Pinned legacy tests, independent SciPy rectangular strip integration and force equilibrium; numerical sweep and angular refinement",
      "expected": "Po=1323.2 kip; balanced Pn≈361.5 kip and Mn≈304 kip-ft; phi=0.65.",
      "actual": "20/20 current engine tests passed; 15 independent rectangular contour states matched; 756 sweep cases resolved; 96 angular refinement comparisons.",
      "tolerance": "1e-9 relative-scaled; source axial 1e-8; balanced ±0.1 source units; pure bending interpolated 0.3%.",
      "engineBlobSha": "5520fe40eec81c2e88a05a544ab2153938612a13",
      "status": "20/20 tests passed; strict engine TypeScript passed; 15 independent rectangular benchmark states, 756 sweep cases and 96 angular refinement comparisons; code/engineering and hosted browser review pending",
      "untested": "Final build and hosted browser, licensed code clauses 6.2.5/6.6.4, independent circular biaxial benchmarks, detailing and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-column-aci-318-19.md"
    }
  }
},
  {
  "slug": "concrete-column-csa-a23-3-19",
  "title": "Concrete Column — CSA A23.3:19",
  "category": "Concrete",
  "sourceWorkbook": "Independent Linkoteq candidate",
  "summary": "Canadian candidate biaxial concrete column resistance and provisional two-axis slenderness screening; separate from ACI.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Linkoteq independent candidate",
    "sourceUrl": "https://github.com/dehghoon/Main-website/tree/feature/linkoteq-modules-prototypes/lib/linkoteq-modules",
    "referenceUrl": "https://github.com/dehghoon/Main-website/blob/18fbe031017576cc0d2a3a86730cc608e4702d2e/lib/linkoteq-modules/concrete-column-csa-2019.ts",
    "version": "Candidate 2019 edition; licensed text and adoption not verified",
    "sourceCommit": "18fbe031017576cc0d2a3a86730cc608e4702d2e",
    "license": "Linkoteq project code; no GPL imported",
    "licenseUrl": "https://github.com/dehghoon/Main-website",
    "standard": "CSA A23.3:19 target (unverified candidate)",
    "clauses": "Resistance and stability assumptions require comparison with licensed CSA text; no clause compliance claimed.",
    "units": "SI: mm, MPa, kN, kN·m.",
    "assumptions": [
      "Normal-weight concrete 20–60 MPa, Grade 400 steel, symmetric rectangular/circular perimeter reinforcement.",
      "Separate concrete and steel resistance factors; provisional 22 slenderness screen and reduced-stiffness nonsway model."
    ],
    "limitations": [
      "No verified CSA slenderness exemption, no sway magnification, no enhanced spiral resistance, no detailing or load combinations.",
      "No professional design verdict; CSA edition and local adoption not verified."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13 (numerical tests only)",
    "evidence": {
      "testCount": 8,
      "source": "Eight candidate regression cases; independent hand-calculation expectations",
      "expected": "Default Pr0=3808.81 kN, provisional cap=3047.048 kN.",
      "actual": "8/8 local Node tests passed, including independent hand calculations and regression guards.",
      "tolerance": "Test-specific relative tolerances; independent benchmark pending.",
      "engineBlobSha": "c33b46b4886e20331a8581f697ae13e65048cf24",
      "status": "8/8 local Node tests passed; strict engine TypeScript passed; exact Git blobs matched; CSA licensed text, independent Canadian benchmark and browser review pending",
      "untested": "Licensed CSA clauses, independent Canadian design benchmark, final build and browser.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-column-csa-a23-3-19.md"
    }
  }
},
  {
  "slug": "general-footing",
  "title": "General Footing — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore service soil pressure and separate concentric flexure, one-way shear and punching shear for a rectangular spread footing.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/general_footing.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 (limited concentric concrete; independent service bearing)",
    "clauses": "Source cites 22.2, 13.2.7.1, 22.5.5.1, 22.6.4.1, 22.6.5.2 and 7.6.1.1/24.4.3.2; IBC 1806 / ASCE 7-22 2.4 service bearing. Applicability unreviewed.",
    "units": "SI: m, mm, MPa, kPa, kN, kN·m; empirical psi coefficients converted.",
    "assumptions": [
      "Centered rectangular isolated footing, normal-weight concrete, interior punching perimeter. Gross service bearing with full contact or uniaxial partial contact.",
      "Independent concentric net factored column load for structural calculation; user confirms applicability. Manual material values and reinforcement areas."
    ],
    "limitations": [
      "No biaxial partial contact, eccentric factored design, settlement, sliding, uplift, development, detailing, edge punching, load combinations or complete engineering verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned test_general_footing.py concentric, biaxial kern and uniaxial partial contact; independent hand calculations",
      "expected": "Source Mu=126.75 kip-ft, contact 75%; independent qmax=100 kPa and Mu=96 kN·m.",
      "actual": "8/8 matched source conversions, independent calculations, boundary and invalid cases.",
      "tolerance": "1e-9 relative-scaled",
      "engineBlobSha": "8229b1ca237d1ff630f03d819709a77764da9e37",
      "status": "8/8 local Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 check passed.",
      "untested": "Full repository typecheck, Build, hosted browser, full upstream solver and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/general-footing.md"
    }
  }
},
  {
  "slug": "combined-footing",
  "title": "Combined Footing — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore two-column longitudinal soil bearing, shear and moment diagrams and limited longitudinal reinforced concrete arithmetic.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/combined_footing.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 (limited longitudinal combined footing)",
    "clauses": "Source cites 22.2, 22.5.5.1, 21.2.2; IBC 1806 / ASCE 7-22 2.4 for service bearing; applicability unreviewed.",
    "units": "SI: m, mm, kPa, MPa, kN, kN·m; source psi coefficients converted.",
    "assumptions": [
      "Two centered columns along rectangular footing length. Service full or uniaxial partial contact, gross bearing.",
      "Separate full-contact factored net compression case with no applied moments, lateral loads or uncanceled uniform weight; tension-controlled flexure."
    ],
    "limitations": [
      "Longitudinal analysis only; no punching, transverse strip design, local bearing, minimum steel, detailing, settlement, factored moments or partial contact. No PASS/FAIL."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned test_combined_footing.py service bearing, negative moment and closure; independent symmetric and pressure benchmarks",
      "expected": "Independent q=100 kPa service, 150 kPa factored, Mnegative=450 kN·m, Mpositive=96 kN·m.",
      "actual": "8/8 tests passed including source unit conversions and boundary/invalid inputs.",
      "tolerance": "1e-9 relative-scaled; source moment 1e-8.",
      "engineBlobSha": "8b6dcf09879d189f1917c47ac189cffa78760f17",
      "status": "8/8 Node v22.16.0 tests and strict engine TypeScript 5.8.3 check passed; exact local blob verified.",
      "untested": "Full repository typecheck, Build, hosted browser, full source solver and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/combined-footing.md"
    }
  }
},
  {
  "slug": "cantilever-retaining-wall",
  "title": "Cantilever Retaining Wall — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore dry static earth pressure, friction sliding, overturning, bearing and stem resistance.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/retaining_wall.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 / IBC 2024 (limited dry static retaining wall)",
    "clauses": "Source cites IBC 1807.2.3, 1806, ACI 22.2, 13.3.6, 22.5.5.1 and ASCE 7-22 2.3.1; applicability unreviewed.",
    "units": "SI per metre of wall: m, mm, kPa, MPa, kN/m, kN·m/m.",
    "assumptions": [
      "Dry level backfill; Rankine active or user-supplied equivalent fluid. Uniform stem; no passive resistance or stabilizing surcharge credit in FS.",
      "Gross service bearing includes surcharge weight; separate stem factored lateral load. Normal-weight, tension-controlled singly reinforced stem."
    ],
    "limitations": [
      "No water, seismic, global stability, settlement, toe/heel design, minimum reinforcement, load combinations or detailing. No PASS/FAIL."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned test_retaining_wall.py Rankine, static stability and stem moment; independent hand checks",
      "expected": "Pa=2.42 kip/ft; Mr=31.425 kip-ft/ft; source FS and stem moment, equivalent fluid and partial contact equilibrium.",
      "actual": "8/8 local cases matched expected source conversions, independent and invalid cases.",
      "tolerance": "1e-9 relative-scaled",
      "engineBlobSha": "9b2ff5ef533b14cd5265fa688256307692b380da",
      "status": "8/8 Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 check passed.",
      "untested": "Full repository typecheck/build, hosted browser, full upstream solver and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/cantilever-retaining-wall.md"
    }
  }
},
  {
  "slug": "wood-shear-wall-sdpws-2021",
  "title": "Wood Shear Wall — SDPWS 2021",
  "category": "Wood",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore segmented blocked panel shear capacity, chord couple and three-term seismic drift with user-supplied properties.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_shear_wall.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "SDPWS 2021 / ASCE 7-22; NDS 2024 context only",
    "clauses": "Source cites 4.1.4, 4.3.3.2, 4.3.5.5.1, 4.3.5.4.1, Table 4.3A note 3, Eq. 4.3-1, ASCE 7-22 12.8.6/12.12; applicability unreviewed.",
    "units": "SI: m, mm, kN, kN/m, kN/mm, MPa",
    "assumptions": [
      "Blocked segmented WSP, user-entered nominal panel capacity and stiffness; no table copied. Identical eligible sides, capacity-proportional distribution and user-selected aspect reduction.",
      "Manual strength-level wind/seismic load. Seismic drift optionally uses user-entered E, A, anchorage elongation and drift factors."
    ],
    "limitations": [
      "No NDS chord sizing/bearing, hold-down verification, gravity effects on chord forces, detailing, perforated wall, collector or load combination checks. Product metadata unverified; no code verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned tests/test_wood.py shear capacity and published drift example; independent LRFD benchmark",
      "expected": "Drift terms .021/.137/.168 in; independent capacity 38.4 kN and chord 27 kN.",
      "actual": "8/8 passed after correcting bending unit conversion; all reference and independent checks matched.",
      "tolerance": "1e-9 scaled, drift terms ±.001 in",
      "engineBlobSha": "f66643415f5356e17c8acf6f1bc403bc9b9408dc",
      "status": "Node v22.16.0 8/8 passed; strict engine TypeScript 5.8.3 passed",
      "untested": "Full repository build/typecheck, browser, product data and engineering review",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wood-shear-wall-sdpws-2021.md"
    }
  }
},
  {
  "slug": "wood-bolted-connection-nds-2024",
  "title": "Bolted Wood Connection — NDS 2024",
  "category": "Wood",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore wood and steel side-member bolt yield modes in single and symmetric double shear, with user-entered adjustment factors.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood_conn.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "NDS 2024 Chapter 12 (limited lateral yield equations)",
    "clauses": "Source cites 12.3.3, Tables 12.3.1A/B, Eq. 12.3-11, 12.3.6, 12.5.1 and Chapter 11; applicability unreviewed.",
    "units": "SI: mm, MPa, kN; empirical psi/in coefficients converted.",
    "assumptions": [
      "Main wood; wood or steel sides, single or symmetric double shear, concentric lateral loading.",
      "User supplied bearing values, fastener grade, geometry and group adjustment factors; no code table database."
    ],
    "limitations": [
      "No automatic group/geometry calculation, spacing or edge/end checks, splitting, net section, tearout, withdrawal, combined loads or steel plate design.",
      "Evidence user asserted only; no engineering verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned test_bolt_connection.py; Caltrans D-13 as reproduced by upstream; independent steel and factor calculations",
      "expected": "Single shear II ≈483 lb; double shear IIIs ≈1389 lb; adjusted D-13 total ≈13201 lb.",
      "actual": "8/8 passed; source rounded benchmarks and independent cases matched.",
      "tolerance": "1e-9 relative-scaled; rounded reference values 1–10 lb absolute as documented.",
      "engineBlobSha": "692677a6e749518ccf7384606af483bb761a0508",
      "status": "8/8 Node v22.16.0 tests passed; strict engine TypeScript 5.8.3 passed; exact engine/test blobs verified.",
      "untested": "Repository-wide typecheck/build, browser, full geometry and group design, engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wood-bolted-connection-nds-2024.md"
    }
  }
},
  {
  "slug": "wood-nailed-connection-nds-2024",
  "title": "Nailed / Screw Wood Connection — NDS 2024",
  "category": "Wood",
  "sourceWorkbook": "Structural Calculations (MIT)",
  "summary": "Explore single-shear smooth nail and conventional screw lateral, withdrawal and combined resistance with user-entered product data.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "andrewcoul/structural-calculations",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/nail_connection.py",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "NDS 2024 Chapter 12 (limited small-diameter single shear)",
    "clauses": "Source cites 12.1.6, 12.2-2/3, Table 12.3.1A/B, 12.3.3, 12.4-1/2, 12.5.2; applicability unreviewed.",
    "units": "SI mm, MPa, kN; empirical inch/psi coefficients converted.",
    "assumptions": [
      "Smooth nail or conventional wood screw in two wood members; user supplies effective diameter, penetration, yield strength and factors."
    ],
    "limitations": [
      "No toe-nail, diaphragm factors, proprietary or ring-shank fasteners, splitting, head pull-through, spacing, steel sides, tensile failure or complete design.",
      "No independently verified product data or engineering verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned test_nail_connection.py and independent interaction checks",
      "expected": "16d mode IV ≈141 lb; withdrawal ≈39.5 lb/in; #10 screw withdrawal expression.",
      "actual": "8/8 passed source values, independent interaction, invalid and boundary cases.",
      "tolerance": "1e-9 scaled except rounded references as documented.",
      "engineBlobSha": "ebe105d11ef036e3bc38348e2b0e1e2e0d9e9055",
      "status": "8/8 Node v22.16.0; strict engine TypeScript 5.8.3 passed; exact blobs matched.",
      "untested": "Full repo build, browser, toe-nail, connection detailing and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/wood-nailed-connection-nds-2024.md"
    }
  }
},
  {
  "slug": "one-way-slab-aci-318-19",
  "title": "One-Way Slab — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Mento (MIT)",
  "summary": "Explore one-way slab strip flexure, concrete shear, minimum tension reinforcement and spacing for direct demands or uniform simple span loading.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "mento-calc/mento",
    "sourceUrl": "https://github.com/mento-calc/mento",
    "referenceUrl": "https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/docs/source/theory/one_way_slab.rst",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "4d33f7dba6108dac8d6c9562172e8f1e9697b763",
    "license": "MIT",
    "licenseUrl": "https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/LICENSE",
    "standard": "ACI 318-19 (limited one-way slab strip)",
    "clauses": "7.6.1.1, 7.7.2.2/3, 24.3.2, 21.2.2, 22.2, 22.5.5.1(c), 22.5.5.1.3 and 22.5.3.1; applicability unreviewed.",
    "units": "SI inputs mm, MPa, kN, kPa, kN·m; selectable SI or converted US equation coefficients.",
    "assumptions": [
      "Normal weight nonprestressed solid one-way strip; single tension reinforcement layer, no axial force or stirrups.",
      "Direct factored forces or simple span uniform total factored loading; full support reaction used for shear."
    ],
    "limitations": [
      "No continuous span analysis, deflection, punching, distribution reinforcement, anchorage, shear reinforcement, load combinations or complete detailing.",
      "No engineering approval."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned Mento tests/elements/test_slab.py, corrected US fractional bar count and independent calculations",
      "expected": "Metric flexure ratios 0.573/1.431; minimum steel 360 mm²; US shear 18.04 kN.",
      "actual": "8/8 passed; actual ratios 0.5725755/1.4314388; source rounded benchmark and independent calculations matched.",
      "tolerance": "1e-9 scaled except rounded references as documented.",
      "engineBlobSha": "e69a9b22bc14b2416d3546ec29b94cea2d315611",
      "status": "8/8 Node v22.16.0; strict engine TypeScript 5.8.3 passed; exact engine and test blobs matched.",
      "untested": "Full repo build, browser, continuous slabs, deflection, complete detailing and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/one-way-slab-aci-318-19.md"
    }
  }
},
  {
  "slug": "concrete-shear-wall-aci-318-19",
  "title": "Concrete Shear Wall — ACI 318-19",
  "category": "Concrete",
  "sourceWorkbook": "Mento (MIT)",
  "summary": "Explore ordinary wall shear and candidate in-plane flexural design, seismic boundary screening, and out-of-plane bending, stability and shear.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "mento-calc/mento",
    "sourceUrl": "https://github.com/mento-calc/mento",
    "referenceUrl": "https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/docs/source/theory/shear_wall_aci_318_19.rst",
    "version": "Pinned 2026 source; no release tag",
    "sourceCommit": "4d33f7dba6108dac8d6c9562172e8f1e9697b763",
    "license": "MIT",
    "licenseUrl": "https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/LICENSE",
    "standard": "ACI 318-19 (ordinary shear plus unverified wall extension)",
    "clauses": "Original shear cites Chapter 11; candidate extension targets Chapters 18 and 22, licensed text/applicability not verified.",
    "units": "SI mm, MPa, kN, kN·m; out-of-plane forces per metre.",
    "assumptions": [
      "Normal-weight solid rectangular wall, two identical mesh curtains and symmetric added end steel.",
      "Concurrent factored in-plane forces; separate amplified seismic shear and out-of-plane strip forces; explicit second-order basis."
    ],
    "limitations": [
      "Candidate flexure, boundary screen, and out-of-plane strip calculations are unverified; no confinement cage, full seismic detailing, biaxial combination, slender-wall deflection, openings, coupling or anchorage.",
      "No engineering verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 20,
      "source": "Pinned Mento ordinary-wall tests, independent Python/SciPy event-split equilibrium, boundary and strip hand calculations",
      "expected": "Vc 1250 kN; design resistance approx 2362.5 kN; cap 2475 kN; rhoVmin .003373.",
      "actual": "20/20 current tests passed; 504 independent Python section comparisons, maximum relative discrepancy 9.481e-12 after root-sampling correction.",
      "tolerance": "1e-9 scaled except rounded reference values as documented.",
      "engineBlobSha": "4efe5be55f9daba32e75885d7b92a02a74fa9a6f",
      "status": "20/20 current Node tests passed; strict engine TypeScript passed; 252 combinations / 504 flexural reference comparisons; numeric Cross-Checked only; licensed ACI, detailing and browser review pending",
      "untested": "Licensed ACI clauses, independent seismic and external design benchmarks, final build/browser, full confinement, combined bending, slender-wall deflection and engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-shear-wall-aci-318-19.md"
    }
  }
},
  {
  "slug": "steel-base-plate",
  "title": "Steel Base Plate — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "steeljoints (MIT)",
  "summary": "Explore concentric compression bearing and conservative W-section base plate bending thickness with optional verified confinement.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "jmurgass99/steeljoints",
    "sourceUrl": "https://github.com/jmurgass99/steeljoints",
    "referenceUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/base_plate.py",
    "version": "Pinned 2026 source; DG1 3rd edition",
    "sourceCommit": "bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d",
    "license": "MIT",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "AISC 360-22 J8 / AISC Design Guide 1 (3rd ed.), limited LRFD",
    "clauses": "J8; source cites DG1 §3.3.4; conservative lambda=1; normative applicability unreviewed.",
    "units": "SI mm, MPa, kN",
    "assumptions": [
      "Centered W-section, rectangular unstiffened plate, positive concentric compression and uniform bearing.",
      "Confinement default none; user confirms eligible centered similar support for credit."
    ],
    "limitations": [
      "No moment, shear, uplift, anchors, welds, grout, pedestal design, stiffeners, seismic, detailing or engineering verdict."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned concentric axial example plus independent area, bending and scaling calculations",
      "expected": "450 mm square: fp=9.87654 MPa, phiFp=15.47 MPa, m=77.75 mm, n=103 mm.",
      "actual": "8/8 passed; example and independent calculations matched.",
      "tolerance": "1e-9 scaled.",
      "engineBlobSha": "3ca49ce5ca97bdae1725ff7fe02dab7c1bf08fd5",
      "status": "8/8 Node v22.16.0; strict engine TypeScript 5.8.3 passed; exact engine and test blobs matched.",
      "untested": "Full repository build, browser, complete base and anchorage design, engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-base-plate.md"
    }
  }
},
  {
  "slug": "steel-bolt-group",
  "title": "Steel Bolt Group — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "steeljoints (MIT)",
  "summary": "Explore elastic bolt group shear with candidate tension-shear interaction, slip-critical resistance and connected-plate checks.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "jmurgass99/steeljoints",
    "sourceUrl": "https://github.com/jmurgass99/steeljoints",
    "referenceUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/bolts.py",
    "version": "Pinned 2026 source; AISC Manual 15th edition Part 7",
    "sourceCommit": "bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d",
    "license": "MIT",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "AISC 360-22 candidate extended bolt and plate checks",
    "clauses": "Original J3.6/Table J3.2 elastic model; candidate Chapters D/J and RCSC slip provisions, normative applicability unverified.",
    "units": "SI mm, MPa, kN, kN·m",
    "assumptions": [
      "Identical bearing-type bolts, equal stiffness, in-plane elastic group, one or symmetric two shear planes.",
      "User verifies Fnv/Fnt, tensile demands, slip parameters and critical plate path areas/demands."
    ],
    "limitations": [
      "No ICR, automatic prying, out-of-plane force distribution, critical path search, code spacing compliance, slotted-hole bearing or complete connection checks.",
      "No engineering verdict; no unlicensed CSA source used."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 16,
      "source": "Historical pinned steeljoints reference; current isolated JS harness with hand-calculated extension checks",
      "expected": "A325-N example R≈79.5 kN; J=30937.5 mm²; force/moment equilibrium.",
      "actual": "16/16 JS harness cases passed; native current tests and strict TypeScript pending.",
      "tolerance": "1e-9 scaled except rounded R 0.1%.",
      "engineBlobSha": "fb17db5e736397d10290d6df73c9bf87b0f84223",
      "status": "Extended slip, combined tension-shear, local bearing/tearout and external-path plate checks; 16/16 isolated JS harness cases passed; native Node/TS, code review and independent benchmarks pending",
      "untested": "Native Node and strict TS, licensed AISC/RCSC, external benchmarks, final build/browser and full engineering review.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-bolt-group.md"
    }
  }
},
{
  "slug": "concrete-shear-wall-csa-a23-3-19",
  "title": "Concrete Shear Wall — CSA A23.3:19",
  "category": "Concrete",
  "sourceWorkbook": "Independent Linkoteq candidate",
  "summary": "Canadian candidate wall flexure, sectional shear, seismic boundary review and out-of-plane strip calculations.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Linkoteq independent candidate",
    "sourceUrl": "https://github.com/dehghoon/Main-website",
    "referenceUrl": "https://github.com/dehghoon/Main-website/blob/4d332ed7746d89517cd1b03f27a901e2c2bfc359/lib/linkoteq-modules/concrete-shear-wall-csa-2019.ts",
    "version": "2019 target; edition and adoption unverified",
    "sourceCommit": "4d332ed7746d89517cd1b03f27a901e2c2bfc359",
    "license": "Linkoteq project code; no GPL imported",
    "licenseUrl": "https://github.com/dehghoon/Main-website",
    "standard": "CSA A23.3:19 candidate",
    "clauses": "Licensed text unavailable; wall-specific shear, stability and seismic provisions require independent review.",
    "units": "SI mm, MPa, kN, kN·m; strip forces per metre.",
    "assumptions": [
      "Normal-weight rectangular wall, Grade 400 steel, symmetric two-face mesh and additive end groups.",
      "External beta/theta and seismic strain, confinement and dimensional criteria required."
    ],
    "limitations": [
      "No automatic CSA seismic boundary or confinement design, wall-specific shear rules, MCFT or minimum mesh/spacing.",
      "No combined bending, slender-wall deflection, anchorage or code verdict."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13 (JS arithmetic harness only)",
    "evidence": {
      "testCount": 8,
      "source": "Eight candidate tests executed in a JS harness after removing type-only syntax; native runner pending",
      "expected": "Hand-calculated factored section equilibrium, shear, strain and Euler relationships.",
      "actual": "8/8 JS harness cases passed; default flexural resistance 7467.890934 kN·m.",
      "tolerance": "1e-8 scaled unless explicitly stated in tests.",
      "engineBlobSha": "472e09699cddce17e6ab09de50d05733f4dcfc67",
      "status": "Canadian candidate built; 8/8 cases passed in JS harness after type-only syntax stripping; native Node/TypeScript, licensed CSA, independent benchmark and browser pending",
      "untested": "Native Node/TypeScript, licensed code and independent Canadian benchmark, final build/browser, complete detailing.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-shear-wall-csa-a23-3-19.md"
    }
  }
},
{
  "slug": "steel-bolt-group-csa-s16",
  "title": "Steel Bolt Group — CSA S16:19",
  "category": "Steel",
  "sourceWorkbook": "Independent Linkoteq candidate",
  "summary": "Canadian candidate bolt shear and tension interaction, slip and plate limit states.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Linkoteq independent candidate",
    "sourceUrl": "https://github.com/dehghoon/Main-website",
    "referenceUrl": "https://github.com/dehghoon/Main-website/blob/0cffdffe9f993d8f5502f4eab0d8a3fb9490fc39/lib/linkoteq-modules/steel-bolt-group-csa-s16.ts",
    "version": "2019 target; edition/adoption unverified",
    "sourceCommit": "0cffdffe9f993d8f5502f4eab0d8a3fb9490fc39",
    "license": "Linkoteq project code; no unlicensed source imported",
    "licenseUrl": "https://github.com/dehghoon/Main-website",
    "standard": "CSA S16:19 candidate",
    "clauses": "Licensed text unavailable; all factors and applicability require review.",
    "units": "SI mm, MPa, kN, kN·m",
    "assumptions": [
      "Identical bolts, elastic in-plane loads, external tension and slip correction factors.",
      "External critical plate paths and verified tearout coefficient."
    ],
    "limitations": [
      "No automatic CSA slip factors, prying, critical path search, spacing compliance or seismic checks.",
      "No professional design verdict."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13 (JS harness only)",
    "evidence": {
      "testCount": 8,
      "source": "Eight arithmetic regression cases in isolated JS harness",
      "expected": "Independent hand calculations for resistance, equilibrium, slip and plate checks.",
      "actual": "8/8 JS harness cases passed.",
      "tolerance": "1e-9 scaled",
      "engineBlobSha": "32ba6c57c27df56f2066cc053cf5dcd0df5ef4b7",
      "status": "Independent CSA S16:19 candidate; 8/8 JS harness cases passed; licensed CSA, native Node/TS, benchmarks and deployment pending",
      "untested": "Native Node/TS, official CSA clauses, independent benchmark, build/browser.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-bolt-group-csa-s16.md"
    }
  }
},
  {
  "slug": "steel-weld-group",
  "title": "Steel Weld Group — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "steeljoints (MIT)",
  "summary": "Elastic, pre-peak and first-ultimate ICR candidates weld group analysis with connected base-metal checks and external engineering review handoff.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "jmurgass99/steeljoints",
    "sourceUrl": "https://github.com/jmurgass99/steeljoints",
    "referenceUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/weld_group.py",
    "version": "Pinned 2026 source; manual edition for line method not independently verified",
    "sourceCommit": "bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d",
    "license": "MIT",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "AISC 360-22 candidate, elastic plus two ICR branches and base metal",
    "clauses": "Original J2.4/Manual Part 8 per source; candidate ICR law and Chapters D/J base metal, licensed applicability unverified.",
    "units": "SI mm, MPa, kN, kN·m, N/mm",
    "assumptions": [
      "Uniform equal-leg fillet welds, effective straight segments in one plane.",
      "User-entered electrode strength, effective lengths, external base-metal paths/demands; optional directional strength off by default."
    ],
    "limitations": [
      "Pre-peak and first-ultimate endpoints only, no post-fracture redistribution, full continuation or certified AISC ICR tables; no unequal sizes, out-of-plane loads, automatic base-metal paths, combined stress, fatigue, effective-length reductions or full detailing.",
      "External engineering evidence handoff only; no professional approval."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 25,
      "source": "Pinned elastic C-bracket; independent SciPy adaptive integration/Brent ICR reference, Simpson torsion and base-metal hand checks",
      "expected": "L=400 mm; cx=25 mm; J=3083333.333 mm³; M=-41.25 kN·m; peak=1920.868823 N/mm; required leg=12.508720 mm.",
      "actual": "25/25 native tests passed; first-ultimate independent C-bracket ratios 1.148081 vs 1.147835 and .906218 vs .905863; 96/96 sweep converged.",
      "tolerance": "1e-9 scaled except ICR numerical integration tolerances in tests.",
      "engineBlobSha": "41b883cd5cb508d68847539b5f1d258a77d8f538",
      "status": "25/25 native Node tests passed; strict engine TypeScript passed; first-ultimate C bracket independent numerical discrepancy <0.04%; 96/96 sweep converged; engineering review pending",
      "untested": "Licensed AISC, published independent design benchmark, build/browser, full detailing, professional review and signed record.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-weld-group.md"
    }
  }
},
  {
  "slug": "steel-connection-checks",
  "title": "Steel Connection Checks — AISC 360-22",
  "category": "Steel",
  "sourceWorkbook": "steeljoints (MIT)",
  "summary": "Selected shear and moment connections with candidate section, uniform weld, local column, panel-zone and end-plate strip screens.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "GitHub",
    "sourceName": "jmurgass99/steeljoints",
    "sourceUrl": "https://github.com/jmurgass99/steeljoints",
    "referenceUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/shear_tab.py",
    "version": "Pinned 2026 source",
    "sourceCommit": "bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d",
    "license": "MIT",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "AISC 360-22 selected shear and candidate moment connection checks",
    "clauses": "Source cites J3.6, J3.10, J4.2, J4.3; official text not independently accessed.",
    "units": "SI mm, MPa, kN, kN·m",
    "assumptions": [
      "Single row, single shear plane, equal direct shear, symmetric ends, standard round holes; one selected block path.",
      "User-supplied material and fastener properties; moment model assumes fixed compression resultant and externally verified prying and load paths."
    ],
    "limitations": [
      "Selected local yielding and low-axial panel screens only; no complete connection design, yield lines or prying, buckling/crippling, reinforcement design, CJP, slip, stiffness, fatigue or seismic qualification.",
      "Normative and engineering review pending; Preview only."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 43,
      "source": "Pinned block-shear example and independent analytic shear/bearing calculations",
      "expected": "Source example Agv=1800, Anv=1250, Ant=290 mm²; block resistance=316.275 kN.",
      "actual": "35/35 native moment tests and 8 historical shear tests; named family screening only.",
      "tolerance": "1e-9 scaled.",
      "engineBlobSha": "21f0285089af2dbea05b858be34348edc334e0d4",
      "status": "35/35 native moment tests (9 new family screens, 26 prior), strict engine TS passed; 8 historical shear tests; six named family candidates, no AISC 358 prequalification; normative/full UI/engineering review pending; build deferred",
      "untested": "Official AISC text, engineering approval, full repository typecheck/integration, browser and hosted build (deferred).",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-connection-checks.md"
    }
  }
},
{
  "slug": "steel-weld-group-csa-s16",
  "title": "Steel Weld Group — CSA S16:19",
  "category": "Steel",
  "sourceWorkbook": "Independent Linkoteq Canadian strength profile; shared MIT-referenced geometry",
  "summary": "Canadian candidate elastic weld group, research ICR and connected base-metal review.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Linkoteq Canadian strength profile",
    "sourceUrl": "https://github.com/dehghoon/Main-website",
    "referenceUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-weld-group-csa-s16.md",
    "version": "2019 candidate; adoption and S16:24 unverified",
    "sourceCommit": "5baac5b354aa477876a39f905020e97bbc01c147",
    "license": "Linkoteq project code; shared MIT attribution in US weld documentation",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "CSA S16:19 candidate",
    "clauses": "Licensed text unavailable; weld and base-metal factors and applicability require review.",
    "units": "SI mm, MPa, kN, kN·m, N/mm",
    "assumptions": [
      "Uniform equal-leg straight effective fillets; external material factors and base-metal failure paths.",
      "Shared dimensionless ICR is research-only, no directional strength by default."
    ],
    "limitations": [
      "No certified CSA ICR method, code detailing, automatic paths, post-fracture redistribution or professional sign-off.",
      "No unequal weld sizes, out-of-plane or fatigue checks."
    ],
    "validation": "Proposal",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 9,
      "source": "Native Node tests; hand calculations and scaled shared independent SciPy reference",
      "expected": "C bracket geometry, Canadian candidate resistance, ICR scaling and base-metal limit states.",
      "actual": "9/9 passed; elastic ratio 1.543750222; research ICR 1.171107675 and 1.133513166.",
      "tolerance": "1e-9 scaled except reference integration tolerance in tests",
      "engineBlobSha": "20509c3d22bf040ff6132197611c40a2b4e95138",
      "status": "9/9 native Node tests passed; strict engine TypeScript passed; shared ICR scaled reference within 0.1%; licensed CSA, external Canadian benchmark, full UI/build and engineering review pending",
      "untested": "Licensed CSA, independent Canadian benchmark, full UI/build and engineer sign-off.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/steel-weld-group-csa-s16.md"
    }
  }
},
  {
  "slug": "multi-span-beam-analysis",
  "title": "Multi-Span Beam Analysis",
  "category": "Analysis",
  "sourceWorkbook": "Multi-Span Beam Analysis (related workbook; equivalence unverified)",
  "summary": "Explore continuous beam support reactions, shear, moment and sampled deflection for variable spans and stiffness, point and distributed loads.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Euler–Bernoulli beam mechanics; IndeterminateBeam benchmark (MIT)",
    "sourceUrl": "https://github.com/JesseBonanno/IndeterminateBeam",
    "referenceUrl": "https://github.com/JesseBonanno/IndeterminateBeam/blob/4d504dff96b3855ef2bf37412de7dab3b37f69f9/tests/test_indeterminatebeam.py",
    "version": "Pinned numerical benchmark; independent implementation",
    "sourceCommit": "4d504dff96b3855ef2bf37412de7dab3b37f69f9",
    "license": "MIT benchmark reference; independent engine",
    "licenseUrl": "https://github.com/JesseBonanno/IndeterminateBeam/blob/4d504dff96b3855ef2bf37412de7dab3b37f69f9/LICENSE.txt",
    "standard": "Linear elastic structural mechanics; no code edition",
    "clauses": "Rotational stiffness, equilibrium, integration of curvature; no code design.",
    "units": "m, kN, kN/m, kN·m, kN·m², mm, rad",
    "assumptions": [
      "1–12 continuous spans, constant EI per span, restrained vertical support translations, simple or fixed ends.",
      "Signed full-span linear distributed loads and one interior point load per span."
    ],
    "limitations": [
      "No overhang, internal hinge, settlement, springs, shear deformation, axial or second-order effects, contact uplift or design checks.",
      "Sampled peak deflection; original workbook parity and engineering review pending."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned propped-cantilever upstream test and independent analytic mechanics examples",
      "expected": "Reactions 10.3125/4.6875 kN; moments -16.875/+14.0625 kN·m; two-span reactions 18.75/62.5/18.75 kN.",
      "actual": "8/8 native Node tests passed after correcting erroneous independent deflection expectation; results matched, deflection at x=3 m -16.3156077 mm.",
      "tolerance": "1e-9 scaled; upstream rounded deflection consistent.",
      "engineBlobSha": "4398fda4405ffcaa77acc3db5900c59ba4e9f9d9",
      "status": "Node 22.16.0; 8/8 passed; strict engine TypeScript 5.8.3 exit 0; exact engine/test blobs matched.",
      "untested": "Workbook parity, engineering approval, full repo build/typecheck/integration/browser; hosted build deferred.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/multi-span-beam-analysis.md"
    }
  }
},
  {
  "slug": "single-plate-shear-connection",
  "title": "Single-Plate Shear Connection — AISC 360-22 Preview",
  "category": "Steel",
  "sourceWorkbook": "Single-Plate Shear Connection (AISC 360-16 workbook; equivalence unverified)",
  "summary": "Integrated selected bolt, plate, beam web bearing and eccentric double-fillet-weld screens for a single-row shear connection.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Linkoteq shared US plate engine; steeljoints MIT references",
    "sourceUrl": "https://github.com/jmurgass99/steeljoints",
    "referenceUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/shear_tab_single_plate_two_to_six_bolts_all_limit_states_governing_check_and_capacity.py",
    "version": "Independent 360-22 candidate; original workbook 360-16",
    "sourceCommit": "bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d",
    "license": "MIT reference; Linkoteq independent integration",
    "licenseUrl": "https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE",
    "standard": "AISC 360-22 selected LRFD single-plate checks",
    "clauses": "Source J3, J4.2, J4.3 and elastic line weld method; official text not independently accessed.",
    "units": "SI mm, MPa, kN, kN·m, N/mm",
    "assumptions": [
      "Single row, single shear, equal bolt forces, full eccentric moment at two identical centered fillet weld lines.",
      "Verified user input for bolt, web, effective net deduction and weld properties."
    ],
    "limitations": [
      "No bolt eccentricity, plate flexure/buckling, web block shear, supporting member/base-metal weld checks, slip, tension, fatigue or complete detailing.",
      "Original 360-16 workbook parity unverified; preview only."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Pinned four-bolt geometry and independent bolt, plate, web and double-weld analytic checks",
      "expected": "H=301 mm; bolt capacity 318.085620 kN; gross plate shear 591.9165 kN; weld moment 10.36 kN·m.",
      "actual": "8/8 native Node tests; weld demand 577.937158 N/mm; required leg 3.763533 mm.",
      "tolerance": "1e-9 scaled.",
      "engineBlobSha": "52c4057d04139e140cf48087919b9241a9a10d2d",
      "status": "Node 22.16.0; strict engine TypeScript 5.8.3 exit 0; exact engine/test and reused dependency hashes checked.",
      "untested": "Full build/typecheck/browser, licensed AISC review, engineering and original workbook parity; hosted build deferred.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/single-plate-shear-connection.md"
    }
  }
},
  {
  "slug": "concrete-interface-shear",
  "title": "Concrete Interface Shear — ACI 318-19 Candidate",
  "category": "Concrete",
  "sourceWorkbook": "Concrete Interface Shear (related workbook; equivalence unverified)",
  "summary": "Explore preliminary shear-friction resistance, interface cap and required crossing reinforcement for three concrete surface conditions.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Independent shear-friction candidate; ACI 318-19 section 22.9 unverified",
    "sourceUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-interface-shear.md",
    "referenceUrl": "https://www.concrete.org/",
    "version": "Candidate coefficients; licensed standard not independently accessed",
    "sourceCommit": "Independent implementation; no upstream code used",
    "license": "Linkoteq independent engine; workbook redistribution unverified",
    "licenseUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-interface-shear.md",
    "standard": "ACI 318-19 section 22.9 candidate; US customary coefficient basis converted to SI",
    "clauses": "Section 22.9 candidate; exact table and applicability unverified.",
    "units": "SI mm, mm², MPa, kN, kN/m",
    "assumptions": [
      "Normal-weight concrete, perpendicular crossing bars, zero external normal force, verified anchorage and surface condition.",
      "Direct factored shear or uniform externally supplied shear flow; no cohesion/compression credit."
    ],
    "limitations": [
      "No steel interface, inclined reinforcement, lightweight concrete, axial force, anchorage, composite beam-specific provisions or complete detailing.",
      "No licensed-code verification, independent published benchmark or workbook parity; candidate only."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Independent arithmetic examples and US customary conversion; no external source benchmark verified",
      "expected": "US customary 12x24 in, 4 ksi, 4×0.79 in², 60 ksi: steel 142.2 kip, cap 172.8 kip.",
      "actual": "8/8 native Node tests matched; surface coefficients, concrete cap branches, unit conversion, boundary and invalid inputs.",
      "tolerance": "1e-9 scaled; conversion 1e-8.",
      "engineBlobSha": "eb530fbb47197ac298428eefe6531256338b2cf6",
      "status": "Node 22.16.0: 8/8; strict engine TypeScript 5.8.3 exit 0; exact engine/test blobs matched.",
      "untested": "Licensed ACI, external benchmark, workbook parity, engineering approval, full UI/browser/build; hosted build deferred.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/concrete-interface-shear.md"
    }
  }
},
  {
  "slug": "masonry-pier-checks",
  "title": "Masonry Pier Checks — Mechanics Preview",
  "category": "Masonry",
  "sourceWorkbook": "Masonry Pier Checks (related workbook; equivalence unverified)",
  "summary": "Explore entered-stress masonry shear, friction-only sliding and compression-only base contact equilibrium for a rectangular pier.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Independent equilibrium and compression-only contact mechanics",
    "sourceUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/masonry-pier-checks.md",
    "referenceUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/masonry-pier-checks.md",
    "version": "Independent mechanics preview, 2026-12-13",
    "sourceCommit": "Independent implementation; no upstream code used",
    "license": "Linkoteq independent engine; workbook redistribution unverified",
    "licenseUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/masonry-pier-checks.md",
    "standard": "No verified masonry code edition; externally verified design resistance inputs",
    "clauses": "No TMS 402 or CSA S304 normative resistance equations implemented.",
    "units": "SI mm, mm², MPa, kN, kN·m",
    "assumptions": [
      "Rectangular effective solid base contact, simultaneous net compression and shear, linear no-tension bearing; no anchors or cohesion.",
      "Externally verified effective masonry section area, design shear and contact stress and friction coefficient."
    ],
    "limitations": [
      "No masonry axial/flexural strength, slenderness, second-order effects, reinforcement/grout, out-of-plane action, anchorage or complete stability/design checks.",
      "No verified masonry code, external published benchmark or original workbook parity."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Independent statics and integration of triangular contact pressure",
      "expected": "L1200 mm, N180 kN, V45 kN, M72 kN·m: contact length 600 mm, peak 3 MPa; M108 kN·m reaches overturning boundary.",
      "actual": "8/8 native Node tests passed including integrated pressure resultant and moment, kern continuity, sign reversal and invalid conditions.",
      "tolerance": "1e-9 scaled; kern continuity 1e-7.",
      "engineBlobSha": "7dec6a12339ede4eefa2bbbb8f2ffa00726f611f",
      "status": "Node 22.16.0: 8/8; strict TypeScript 5.8.3 exit 0; exact local/remote hashes matched.",
      "untested": "Masonry normative verification, external benchmark, engineering review, original workbook parity, full UI/browser/build.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/masonry-pier-checks.md"
    }
  }
},
  {
  "slug": "slab-punching-shear",
  "title": "Slab Punching Shear — ACI 318-19 Candidate",
  "category": "Concrete",
  "sourceWorkbook": "Slab Punching Shear and Reinforcement (ACI 318M-11 workbook; equivalence unverified)",
  "summary": "Direct punching, advanced moment/opening screens, external CSA/steel checks, US interior product-aware stud search, and extended edge/corner/opening/biaxial layout screening using independent entered ACI or CSA evidence, plus a separate CSA research preview with secondary 2024 concrete-only resistance and two-end anchorage evidence.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Independent slab geometry; Structural Calculations MIT concrete helper and footing stress reference",
    "sourceUrl": "https://github.com/andrewcoul/structural-calculations",
    "referenceUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py",
    "version": "Pinned source; ACI 318-19 candidate; original workbook ACI 318M-11",
    "sourceCommit": "199eb4ee9d41f4cfe804a9f973d06ede95829899",
    "license": "MIT reference; independent slab implementation",
    "licenseUrl": "https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE",
    "standard": "ACI 318-19 concrete-only direct punching candidate",
    "clauses": "Table 22.6.5.2 candidate; size effect applied to all three terms unlike source helper; official text not independently reviewed.",
    "units": "mm, MPa, kN",
    "assumptions": [
      "Normal-weight concrete, rectangular column, interior or flush free edge/corner; no openings or other nearby discontinuities.",
      "Net direct shear supplied, no unbalanced moment transfer; user independently verifies applicability."
    ],
    "limitations": [
      "Original direct check unchanged; advanced thin-line stress model is not code-specific Jc; opening proximity and shear fractions externally verified.",
      "Stud/stirrup arithmetic and CSA external design stress only; no complete code-specific reinforcement or CSA resistance design, product qualification, workbook parity or engineering approval.",
      "Product-aware search limited to interior direct shear; external design values and lower-bound hull screen only. No automatic CSA search, code-specific outer section or construction layout approval.",
      "Extended mode adds edge/corner and opening-aware layout search, thin-line moment demand and entered component anchorage resistance screening. CSA edition input wrappers share geometry only; no verified CSA resistance formula or full anchorage derivation."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Independent geometry/capacity arithmetic; pinned general footing stress benchmark (geometry/stress only)",
      "expected": "400x400 mm, d200: interior bo2400, edge1600, corner1000 mm; interior demand 1.0416667 MPa at Vu500 kN.",
      "actual": "Historical 8 direct, 11 advanced, 10 interior stud tests; 11/11 new extended layout tests passed.",
      "tolerance": "1e-9 scaled; US conversion 1e-8.",
      "engineBlobSha": "85faf321e4e812ccd5e86c3ce9f112e3a1b52487",
      "status": "New extended engine and ACI/CSA wrappers: Node 22.16.0 11/11 and strict TS 5.8.3 exit 0; old workflows retained.",
      "untested": "Official ACI/CSA, full anchorage derivation, actual outer section and code-specific stress model, current product scope, published slab examples, complete UI/browser/build and engineering approval.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/slab-punching-shear.md"
    }
  }
},
  {
  "slug": "beam-ledge",
  "applicationImage": {"src":"/images/linkoteq-modules/beam-ledge-application.svg","alt":"Isometric concrete beam ledge supporting a precast floor member on a bearing pad, with a local schematic of tie and hanger reinforcement and the compression load path.","caption":"Typical application: precast floor bearing on a one-sided concrete beam ledge. Original conceptual illustration, not a construction detail.","width":1200,"height":675},
  "title": "Reinforced Concrete Beam Ledge — Mechanics Preview",
  "category": "Concrete",
  "sourceWorkbook": "Reinforced Concrete Beam Ledge (ACI 318M-11; equivalence unverified)",
  "summary": "Independent single-reaction ledge mechanics, bearing, direct shear, entered punching perimeter, local strut-and-tie, hanger reinforcement, global torsion and four anchorage-length comparisons with separate external ACI/CSA evidence. Independent Canadian research route includes simultaneous load envelopes and metric reinforcement area/fit screening.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Independent",
    "sourceName": "Original static equilibrium and stress arithmetic",
    "sourceUrl": "/learning/workbooks/beam-ledge",
    "referenceUrl": "/learning/workbooks/beam-ledge",
    "version": "Independent mechanics preview; historical workbook not reproduced",
    "sourceCommit": "",
    "license": "Independent implementation; private workbook rights not verified",
    "licenseUrl": "",
    "standard": "External evidence: ACI 318-19/-25 or CSA A23.3-19/-24",
    "clauses": "No licensed clause verification; no normative equations implemented.",
    "units": "mm, MPa, kN, kN·m",
    "assumptions": [
      "Single downward load and outward horizontal load at the idealized upper tie node; rectangular one-sided ledge.",
      "All design resistances, effective areas, punching perimeter and development requirements independently supplied."
    ],
    "limitations": [
      "Not a complete code design; no automatic critical section, torsion-shear interaction, strut/node factors, full beam design, development derivation or bar detailing.",
      "No workbook parity, independent published benchmark, professional approval or construction use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-13",
    "evidence": {
      "testCount": 8,
      "source": "Independent 3:4:5 static equilibrium and stress hand check",
      "expected": "V120/H12 kN, a180/z240 mm: strut150 kN, tie102 kN, M21.6 kN·m, torque30 kN·m, bearing4 MPa.",
      "actual": "All hand values reproduced; 8/8 native tests passed.",
      "tolerance": "1e-9 scaled",
      "engineBlobSha": "5bfaea4bb1375d3488708b121cacbc8117d52847",
      "status": "Node 22.16.0: 8/8; TypeScript 5.8.3 strict engine exit 0.",
      "untested": "Licensed ACI/CSA, independent published benchmarks, full repo TS/SEO, UI/browser/build, engineering approval.",
      "contractUrl": "https://github.com/dehghoon/Main-website/blob/feature/linkoteq-modules-prototypes/docs/learning/linkoteq-modules/beam-ledge.md"
    }
  }
},
  {
  "slug": "bracket-corbel",
  "applicationImage": {
    "src": "/images/linkoteq-modules/bracket-corbel-application.svg",
    "alt": "Isometric reinforced concrete column corbel supporting a precast girder on a bearing plate, with inset showing primary tension steel Asc, closed horizontal stirrups Ah, and compression load path.",
    "caption": "Typical application: precast girder end bearing on a reinforced concrete column corbel. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Reinforced Concrete Bracket and Corbel — ACI 318 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Reinforced Concrete Bracket and Corbel (ACI 318M-11 v0.03)",
  "summary": "Shear-friction bracket and corbel reinforcement (Avf, Af exact Whitney & 0.9d comparison, An, Asc, Ah), maximum shear-friction capacity φVn,max, and concrete bearing strength φPnb aligned with ACI 318M-11 §11.8 / ACI 318-19 §16.5.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "ACI 318M-11 RC Bracket and Corbel Design_v0.03_2017-04-10.xlsx",
    "sourceUrl": "/learning/workbooks/bracket-corbel",
    "referenceUrl": "/learning/workbooks/bracket-corbel",
    "version": "Workbook rev 0.03 parity + ACI 318-19 §16.5 / §22.9 shear-friction alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318M-11 §11.8 / ACI 318-19 §16.5 shear-friction candidate (SI)",
    "clauses": "ACI 318M-11 §11.8.1–11.8.5, §11.6.4, §10.14.1 / ACI 318-19 §16.5, §22.9, §22.8.3.2; licensed code text not directly retrieved.",
    "units": "SI: mm, MPa, kN, kN·m, mm²",
    "assumptions": [
      "Shear-friction corbel method applies only when av/d <= 1.0, Nuc <= Vu, and outer depth h1 >= 0.5·d.",
      "Minimum horizontal tension Nuc >= 0.2·Vu enforced by default unless special tension-avoidance detailing is independently verified.",
      "Shear-friction steel yield fyt capped at 420 MPa; bearing resistance uses conservative unconfined factor √(A2/A1) = 1.0."
    ],
    "limitations": [
      "Does not execute Strut-and-Tie Method (1.0 < av/d <= 2.0 or Nuc > Vu), cantilever beam design (av/d > 2.0), bar anchorage/welded cross-bar detailing (§11.8.6 / §16.5.6), or CSA A23.3 corbel rules.",
      "Beta engineering preview only; licensed ACI normative review and independent published PCA/PCI benchmark audit pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-20",
    "evidence": {
      "testCount": 9,
      "source": "ACI 318M-11 workbook rev 0.03 cached outputs + independent monolithic column corbel Whitney equilibrium check",
      "expected": "Workbook v0.03: d=90 mm, Mu=12.818 kN·m, φVn,max=465.75 kN, Avf=444.444 mm², Af(0.9d)=502.371 mm², Af(Whitney)=465.344 mm², Asc=603.958 mm² (8-Ø10), Ah=251.186 mm² (2 sets), φPnb=149.175 kN.",
      "actual": "All 9 native Node tests passed; workbook v0.03 outputs and independent Whitney equilibrium (φMn == Mu, C == T) reproduced within 1e-9.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "72e300a738cd9b4318f178183fd489f2ba386eee",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 / 318M-11 text audit, independent published PCA Notes Example 15.1 textbook verification, Strut-and-Tie mode, anchorage detailing, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/bracket-corbel.md"
    }
  }
},
{
  "slug": "footing-with-pier",
  "applicationImage": {
    "src": "/images/linkoteq-modules/footing-with-pier-application.svg",
    "alt": "Isometric reinforced concrete spread footing with pier supporting structural column, with inset showing two-way punching perimeter and trapezoidal flexural tributary area.",
    "caption": "Typical application: isolated reinforced concrete spread footing with pier supporting a superstructure column. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Footing with Pier — CSA A23.3 Preview",
  "category": "Foundation",
  "sourceWorkbook": "Footing with Pier (Footing with Pier calculator .xlsm)",
  "summary": "Isolated reinforced concrete spread footing supporting an integral column pier/pedestal per CSA A23.3:19 §13.3.4 (two-way punching shear), §10 (trapezoidal flexure), and Canadian Geotechnical Limit States.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Footing with Pier calculator .xlsm",
    "sourceUrl": "/learning/workbooks/footing-with-pier",
    "referenceUrl": "/learning/workbooks/footing-with-pier",
    "version": "Workbook rev A32MAX parity + CSA A23.3:19 / CFEM limit states alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CSA A23.3:19 / CSA A23.3-14 & CFEM Limit States (SI)",
    "clauses": "CSA A23.3:19 §13.3.4, §10, §7.8, §10.5.1; CFEM Limit States Design.",
    "units": "SI: mm, m, kN, kN·m, kPa, MPa, mm²/m",
    "assumptions": [
      "Concentric vertical column load with uniform gross soil bearing reaction; biaxial overturning moment and partial contact detachment are not modeled in this preview.",
      "Two-way punching shear evaluated at d/2 critical perimeter with size effect factor s = 1300 / (1000 + d).",
      "One-way bottom flexure evaluated across trapezoidal tributary cantilever area with minimum steel 0.002·Ft·1000 mm²/m."
    ],
    "limitations": [
      "Does not model biaxial overturning moments, uplift/partial contact detachment, one-way beam shear across full footing width, or column vertical bar dowel splice detailing.",
      "Beta engineering preview only; licensed CSA A23.3 normative clause verification and published textbook benchmark audit pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-20",
    "evidence": {
      "testCount": 6,
      "source": "Footing with Pier calculator .xlsm rev A32MAX cached outputs + presets A33MAX and B32MAX",
      "expected": "Workbook A32MAX: Pl=2050 mm, d=695 mm, Area=14.4 m², w2_ULS=63 kPa, w3_ULS=24 kPa, wf_ULS=111.144 kPa, Pf_ULS=709.343 kN, qTotal_ULS=160.404 kPa, b0=6812 mm, vr=1.300 MPa, Mf_x=140.379 kN·m, As_req=1600 mm²/m.",
      "actual": "All 6 native Node tests passed; workbook A32MAX outputs reproduced within 1e-9 tolerance.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "0e01607e516fff9a13ae094f81b82af65618b296",
      "status": "Node v22.23.5: 6/6 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA A23.3:19 text audit, published CFEM benchmark comparison, one-way beam shear, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/footing-with-pier.md"
    }
  }
},
{
  "slug": "retaining-wall-checks",
  "applicationImage": {
    "src": "/images/linkoteq-modules/retaining-wall-checks-application.svg",
    "alt": "Isometric cantilever reinforced concrete retaining wall supporting granular backfill and surcharge, with inset showing Rankine earth pressure and base soil reaction equilibrium.",
    "caption": "Typical application: cantilever reinforced concrete retaining wall supporting backfill soil and surcharge. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Retaining Wall Stability Checks — CFEM Preview",
  "category": "Foundation",
  "sourceWorkbook": "Retaining Wall Stability Checks",
  "summary": "Cantilever reinforced concrete retaining wall stability, sliding, overturning, bearing capacity, middle-third kern uplift, and stem structural checks per CFEM Limit States, NBCC 2020, and CSA A23.3:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Retaining Wall Stability Checks",
    "sourceUrl": "/learning/workbooks/retaining-wall-checks",
    "referenceUrl": "/learning/workbooks/retaining-wall-checks",
    "version": "Workbook catalog parity + CFEM / NBCC 2020 Limit States & CSA A23.3:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CFEM 4th Ed. / NBCC 2020 & CSA A23.3:19 (SI)",
    "clauses": "CFEM Limit States §18, NBCC Part 4; CSA A23.3:19 §10, §11.3.4.",
    "units": "SI: mm, m, kN, kN·m, kPa, MPa, mm²/m",
    "assumptions": [
      "Rigid cantilever wall supported on granular foundation with Rankine active earth pressure and uniform backfill surcharge.",
      "Overturning safety factor evaluated about the toe; sliding resistance along base evaluated from soil-concrete friction and base adhesion.",
      "Middle-third kern check flags tension detachment on heel; stem vertical flexure and concrete shear checked per CSA A23.3:19."
    ],
    "limitations": [
      "Does not model hydrostatic submerged water tables, seismic Mononobe-Okabe dynamic pressures, or 3D counterforts / MSE geogrids.",
      "Beta engineering preview only; licensed CFEM and CSA A23.3 normative clause verification and published textbook benchmark audit pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-20",
    "evidence": {
      "testCount": 7,
      "source": "Retaining Wall Stability Checks workbook layout & classical Rankine / CFEM stability benchmarks",
      "expected": "Standard cantilever wall: H_total=3900mm, Ka=0.307258525, FS_ot=3.42, FS_sl=1.71, e=0.218m, q_toe=105.1kPa, Mf=90.8kN·m/m, Mr=165.2kN·m/m.",
      "actual": "All 7 native Node tests passed; Rankine Ka and integrated triangular soil equilibrium verified within 1e-9 tolerance.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "de5565e0089210b0580092c729aa5a3de8aa7615",
      "status": "Node v22.23.5: 7/7 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA A23.3:19 text audit, published CFEM benchmark comparison, dynamic seismic forces, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/retaining-wall-checks.md"
    }
  }
},
{
  "slug": "slab-on-grade",
  "applicationImage": {
    "src": "/images/linkoteq-modules/slab-on-grade-application.svg",
    "alt": "Isometric concrete slab-on-ground assembly on elastic subgrade with sawcut contraction joint, doweled load transfer, forklift wheel loading, and warehouse rack post footprint.",
    "caption": "Typical application: industrial concrete floor slab on elastic ground subbase under forklift wheel, rack post, and aisle loading. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Slab-on-Grade Analysis — ACI 360R Preview",
  "category": "Concrete",
  "sourceWorkbook": "Slab-on-Grade Analysis (Archive 1)",
  "summary": "Industrial concrete slab-on-ground checks for concentrated wheel loads, warehouse rack posts, two-way punching shear, storage aisle flexure, subgrade contact bearing, and subgrade drag reinforcement per ACI 360R-10 and PCA methods.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Slab-on-Grade Analysis (Archive 1)",
    "sourceUrl": "/learning/workbooks/slab-on-grade-analysis-archive-1",
    "referenceUrl": "/learning/workbooks/slab-on-grade-analysis-archive-1",
    "version": "Workbook catalog parity + ACI 360R-10 & PCA Westergaard alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 360R-10 & PCA Concrete Floors on Ground (SI)",
    "clauses": "ACI 360R-10 §6.3, §6.5; PCA EB075 Westergaard formulations; Hetenyi elastic foundation.",
    "units": "SI: mm, m, kN, kN/m, kPa, MPa, N/mm, mm²/m",
    "assumptions": [
      "Unreinforced or crack-control reinforced slab on Winkler elastic subgrade modeled with modulus of subgrade reaction k.",
      "Service limit state flexural design governed by allowable tensile stress fr / FS to prevent cracking under repeated traffic.",
      "Subgrade drag equation per ACI 360R-10 §6.5 provides minimum crack control steel across contraction joint spacing."
    ],
    "limitations": [
      "Does not perform yield-line post-cracking plastic analysis or fiber-reinforced residual flexural strength calculations.",
      "Beta engineering preview only; licensed ACI normative clause audit and published textbook benchmark comparison pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 6,
      "source": "Slab-on-Grade Analysis (Archive 1) GRDSLAB workbook layout & classical Westergaard / ACI 360R-10 benchmarks",
      "expected": "Standard industrial slab: h=220mm, fc=32MPa, k=45MPa/m, P_wheel=38kN, P_post=45kN, ell=948mm, sigma_i=1.63MPa (vs 2.06MPa), sigma_e=1.60MPa, vp=0.20MPa, q_soil=5.2kPa, As=66.5mm²/m.",
      "actual": "All 6 native Node tests passed; Westergaard b0, interior/edge flexural tension, and subgrade drag steel verified within 1e-9 tolerance.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "6d6911edd5fc0b4edca0598ff53d9e7760178c7b",
      "status": "Node v22.23.5: 6/6 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 360R-10 text audit, published PCA benchmark comparison, differential shrinkage curling, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/slab-on-grade.md"
    }
  }
},
{
  "slug": "effective-concrete-stiffness-for-sap",
  "applicationImage": {
    "src": "/images/linkoteq-modules/effective-concrete-stiffness-for-sap-application.svg",
    "alt": "Multi-story reinforced concrete building frame modeled in SAP2000 and ETABS with cross-section inset showing transformed cracked section analysis and CSI property modification factors.",
    "caption": "Typical application: structural concrete frame building analysis with cracked section property modification factors in SAP2000 and ETABS. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Effective Concrete Stiffness for SAP — ACI 318 & CSA A23.3 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Effective Concrete Stiffness for SAP",
  "summary": "Transformed cracked section mechanics, Bischoff and Branson effective moment of inertia formulations, and CSI SAP2000 / ETABS frame property modification factors per ACI 318-19 and CSA A23.3:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Effective Concrete Stiffness for SAP",
    "sourceUrl": "/learning/workbooks/effective-concrete-stiffness-for-sap",
    "referenceUrl": "/learning/workbooks/effective-concrete-stiffness-for-sap",
    "version": "Workbook catalog parity + ACI 318-19 & CSA A23.3:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19 & CSA A23.3:19 (SI)",
    "clauses": "ACI 318-19 §6.6.3.1.1, §24.2.3.5; CSA A23.3:19 Cl. 10.14.1.2, Cl. 9.8.2.3; CSI SAP2000 Frame Property Modifiers.",
    "units": "SI: mm, m, kN, kN·m, MPa, mm²",
    "assumptions": [
      "Linear elastic cracked reinforced concrete cross-section mechanics with modular ratio n = Es / Ec.",
      "Effective flexural rigidity Ie computed using Bischoff equation (ACI 318-19 §24.2.3.5 / CSA A23.3-19) and classical Branson equation.",
      "Frame property modification factors output directly in SAP2000 format (f11, f12, f13, f22, f33, mass, weight)."
    ],
    "limitations": [
      "Formulated for linear elastic frame analysis; does not model non-linear fiber hinges or dynamic pushover curves.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3 normative clause verification and published textbook benchmark audit pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 7,
      "source": "Effective Concrete Stiffness for SAP workbook layout & classical ACI 318 / CSA A23.3 cracking benchmarks",
      "expected": "Typical beam (b=350, h=600, fc=30, As=1500, Ma=150): Ec=25743MPa, Mcr=71.3kN·m, c=155.6mm, Icr=2.19×10⁹mm⁴, Ie=2.56×10⁹mm⁴, f33=0.4071 (vs 0.35 table). Column (P=1500, Ma=120): uncracked, Ie=Ig, f33=1.000 (vs 0.70 table).",
      "actual": "All 7 native Node tests passed; transformed uncracked Aut/Iut, elastic cracked neutral axis c, Icr, and Bischoff/Branson Ie verified within 1e-9 tolerance.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "a6fcc5f3fa08905ea608ed9b6321dc8cf2c8fdc0",
      "status": "Node v22.23.5: 7/7 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3 text audit, published CSI benchmark comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/effective-concrete-stiffness-for-sap.md"
    }
  }
},
{
  "slug": "concrete-beam-selection-table",
  "applicationImage": {
    "src": "/images/linkoteq-modules/concrete-beam-selection-table-application.svg",
    "alt": "Cast-in-place reinforced concrete floor framing system with multi-span beams, tributary slab areas, cross-section detailing, and code design capacity checks under ACI 318-19 and CSA A23.3:19.",
    "caption": "Typical application: preliminary reinforced concrete floor beam sizing and scheme design verification under ACI 318-19 and CSA A23.3:19. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Concrete Beam Selection Table — ACI 318 & CSA A23.3 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Concrete Beam Selection Table",
  "summary": "Multi-span reinforced concrete beam preliminary sizing and selection table with factored flexural design, single-layer bar fit, ductility, shear stirrups, and Bischoff cracked deflection.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Concrete Beam Selection Table",
    "sourceUrl": "/learning/workbooks/concrete-beam-selection-table",
    "referenceUrl": "/learning/workbooks/concrete-beam-selection-table",
    "version": "Workbook catalog parity + ACI 318-19 & CSA A23.3:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19 & CSA A23.3:19 (SI)",
    "clauses": "ACI 318-19 Chapters 9, 10, 11, 22, 24; CSA A23.3:19 Clauses 9, 10, 11.",
    "units": "SI: mm, m, kN, kN/m, kPa, MPa, kN·m, mm²",
    "assumptions": [
      "Whitney equivalent rectangular stress block for singly reinforced rectangular cast-in-place concrete beams.",
      "Simple span support conditions with uniformly distributed dead and live floor loads.",
      "Effective moment of inertia computed using Bischoff equation (ACI 318-19 §24.2.3.5 / CSA A23.3:19 Cl. 9.8.2.3)."
    ],
    "limitations": [
      "Formulated for preliminary rectangular beam sizing; does not model continuous moment redistribution, T-beam overhanging flanges, or dynamic torsion.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3 normative clause verification and published textbook benchmark audit pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 6,
      "source": "Concrete Beam Selection Table workbook layout & classical ACI 318 / CSA A23.3 flexure and deflection benchmarks",
      "expected": "Candidate B3 (span 6m, trib 4m, 350x600, fc=30, fy=400): sw=5.04kN/m, wu=28.2kN/m, Mu=126.9kN·m, As=982mm² (2-#25), clear spacing=200mm, Mr=171.8kN·m (D/C=0.74), delta_LL=5.6mm (Limit=16.7mm, PASS).",
      "actual": "All 6 native Node tests passed; Whitney stress block, bar fit, tension strain, shear stirrup spacing, and Bischoff deflection verified within 1e-9 tolerance.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "30c812d0b36c15c2c3f36bcf16eda0b71af9f8d6",
      "status": "Node v22.23.5: 6/6 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3 text audit, published PCA benchmark comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-beam-selection-table.md"
    }
  }
},
{
  "slug": "live-loads-on-buried-structures",
  "applicationImage": {
    "src": "/images/linkoteq-modules/live-loads-on-buried-structures-application.svg",
    "alt": "Heavy highway vehicle wheel load distribution through earth fill onto buried structures showing single wheel, dual wheel axle overlap, and four-load tandem arrangements per AASHTO LRFD and CSA S6.",
    "caption": "Typical application: wheel load dispersion, dynamic load allowance attenuation, and earth pressure through fill onto buried box culverts and pipes per AASHTO LRFD and CSA S6. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Live Loads on Buried Structures — AASHTO LRFD & CSA S6 Preview",
  "category": "Loads",
  "sourceWorkbook": "Live Loads on Buried Structures",
  "summary": "Wheel load dispersion, dynamic load allowance, transverse and longitudinal overlap mechanics, and earth pressure through fill onto buried structures.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Live Loads on Buried Structures",
    "sourceUrl": "/learning/workbooks/live-loads-on-buried-structures",
    "referenceUrl": "/learning/workbooks/live-loads-on-buried-structures",
    "version": "Workbook catalog parity + AASHTO LRFD 9th & CSA S6:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "AASHTO LRFD (9th Ed. 2020) & CSA S6:19 (SI)",
    "clauses": "AASHTO LRFD §3.6.1.2.5, §3.6.1.2.6, §3.6.2.2; CSA S6:19 Clauses 3.8.3.2, 3.8.4.5, 3.8.7.",
    "units": "SI: mm, m, kN, kPa, m²",
    "assumptions": [
      "Truncated pyramidal wheel load dispersion through compacted backfill soil.",
      "AASHTO select granular fill factor k = 1.15 or classical 2:1 distribution slope k = 1.00.",
      "Dynamic load allowance decreases with depth per code specifications, reaching minimum at deep fill."
    ],
    "limitations": [
      "Shallow fill depths H < 0.60m require top slab flexural strip width provisions rather than pyramidal earth dispersion per AASHTO §3.6.1.2.6.",
      "Beta engineering preview only; licensed AASHTO and CSA S6 normative clause verification pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 8,
      "source": "Live Loads on Buried Structures workbook layout & AASHTO LRFD / CSA S6 wheel load dispersion benchmarks",
      "expected": "AASHTO HL-93 truck drive wheel at H=1.20m (P=72.5kN, w0=0.51m, l0=0.25m, Sx=1.80m, k=1.15): W1=1.89m > Sx (transverse overlap confirmed), W2=3.69m, A2=6.015m², q2=28.15 kPa, DLA=+16.8%.",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for single patch, dual axle overlap, 4-load biaxial overlap, DLA attenuation, and depth sweep.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "dbb19de4a0e1e7cd772a81b6583a9eed839da94a",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed AASHTO LRFD and CSA S6 code text audit, published bridge agency benchmark comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/live-loads-on-buried-structures.md"
    }
  }
},
{
  "slug": "composite-section-moment-curvature",
  "applicationImage": {
    "src": "/images/linkoteq-modules/composite-section-moment-curvature-application.svg",
    "alt": "Composite prestressed and reinforced concrete cross-section under flexure showing layered fiber strain compatibility, concrete topping slab, rebar, tendons, and nonlinear moment-curvature response per ACI 318 and CSA A23.3.",
    "caption": "Typical application: nonlinear moment-curvature flexural analysis, cracked stiffness degradation, and curvature ductility of composite concrete girders and T-beams per ACI 318 and CSA A23.3. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Composite Section Moment–Curvature — ACI 318 & CSA A23.3 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Composite Section Moment–Curvature",
  "summary": "Nonlinear layered fiber flexural analysis of composite reinforced and prestressed concrete sections with cracking, steel yielding, nominal capacity, and curvature ductility.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Composite Section Moment–Curvature",
    "sourceUrl": "/learning/workbooks/composite-section-moment-curvature",
    "referenceUrl": "/learning/workbooks/composite-section-moment-curvature",
    "version": "Workbook catalog parity + ACI 318-19 & CSA A23.3:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19 & CSA A23.3:19 (SI)",
    "clauses": "ACI 318-19 Chapters 9, 20, 22, 24; CSA A23.3:19 Clauses 9, 10, 17, 18.",
    "units": "SI: mm, m, MPa, kN, kN·m, rad/m, mm², mm⁴",
    "assumptions": [
      "Bernoulli-Euler hypothesis: plane sections remain plane and perpendicular to neutral axis under flexure.",
      "Full strain compatibility across composite interface between precast girder and cast-in-place topping slab.",
      "Concrete compressive stress modeled via modified Hognestad parabola or Popovics formulation."
    ],
    "limitations": [
      "Does not evaluate horizontal interface shear-friction transfer (ACI §16.5 / CSA Cl. 16.5) or time-dependent creep/shrinkage deflections.",
      "Beta engineering preview only; licensed ACI 318 and CSA A23.3 normative clause verification pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 8,
      "source": "Composite Section Moment–Curvature workbook layout & classical ACI 318 / CSA A23.3 nonlinear fiber benchmarks",
      "expected": "Pure rectangular RC benchmark (b=300, h=600, d=540, fc=30, fy=400, As=1500): Whitney Mn=300.5 kN·m, Mcr=61.1 kN·m, ductile mu_phi=5.92. Precast bridge girder (bf=1000, hf=150, bw=350, h=800, fcSlab=30, fcGirder=45, As=1600, Ap=1120): Mcr=485.6 kN·m, Mn=1642.8 kN·m, mu_phi=4.15.",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for Whitney closed-form theory, cracking moment, prestress precompression, and curvature ductility.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "8103ab6c375fc2ed285f9f9469a2c1cd98250a69",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3 normative text audit, published experimental girder benchmark comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/composite-section-moment-curvature.md"
    }
  }
},
{
  "slug": "footing-soil-stress-sliding-and-uplift",
  "applicationImage": {
    "src": "/images/linkoteq-modules/footing-soil-stress-sliding-and-uplift-application.svg",
    "alt": "Reinforced concrete spread footing with pedestal under axial, shear, and moment actions showing soil bearing pressure distribution, middle-third kern eccentricity, base sliding friction, and uplift ballast stability per ACI 318, CSA A23.3, and CFEM.",
    "caption": "Typical application: shallow spread footing stability, biaxial kern eccentricity, partial contact tension detachment, base sliding resistance, and overturning/uplift verification per ACI 318, CSA A23.3, and CFEM. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Footing Soil Stress, Sliding and Uplift — ACI 318, CSA A23.3 & CFEM Preview",
  "category": "Foundation",
  "sourceWorkbook": "Footing Soil Stress, Sliding and Uplift",
  "summary": "Shallow spread footing geotechnical stability, soil bearing pressure distribution, middle-third kern eccentricity, base sliding friction, overturning, and tension uplift ballast verification.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Footing Soil Stress, Sliding and Uplift",
    "sourceUrl": "/learning/workbooks/footing-soil-stress-sliding-and-uplift",
    "referenceUrl": "/learning/workbooks/footing-soil-stress-sliding-and-uplift",
    "version": "Workbook catalog parity + ACI 318-19, CSA A23.3:19 & CFEM alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19, CSA A23.3:19 & CFEM (SI)",
    "clauses": "ACI 318-19 Chapters 13, 22, 24; CSA A23.3:19 Clauses 10, 13, 15; CFEM 4th Ed. / IBC 2024 §1806, §1807, §1809.",
    "units": "SI: mm, m, kPa, MPa, kN, kN·m, mm²",
    "assumptions": [
      "Rigid footing assumption on homogeneous subgrade.",
      "Soil cannot sustain tensile adhesion; outside middle-third kern, compression-only triangular contact stress is enforced.",
      "Stabilizing dead ballast includes footing slab, pier, and soil overburden; transient surface surcharge is conservatively excluded for uplift checks."
    ],
    "limitations": [
      "Does not model flexible subgrade soil-structure interaction settlement profiles or deep foundation pile groups.",
      "Beta engineering preview only; licensed ACI 318, CSA A23.3, and CFEM normative clause verification pending. Not approved for professional engineering use."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-21",
    "evidence": {
      "testCount": 8,
      "source": "Footing Soil Stress, Sliding and Uplift workbook layout & classical ACI 318 / CSA A23.3 / CFEM foundation stability benchmarks",
      "expected": "Standard concentric spread footing (L=2.8m, B=2.4m, H=600mm, Df=1.5m, P=750kN, Hx=60kN, Hy=40kN, Mx=50kNm, My=80kNm): W_dead=275.8 kN, Rv=1025.8 kN, in-kern contact 100%, FS_slide=6.40 >= 1.5, FS_ot=6.60 >= 1.5. Tension uplift anchor footing (L=3.6m, B=3.6m, H=900mm, P=-320kN): W_ballast=594.3 kN, FS_uplift=1.86 >= 1.5.",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for dead ballast, middle-third kern eccentricity, partial contact tension detachment, sliding resistance, and uplift ballast.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "7bae42fb8eebb5befa6264a02c5ffd6220e50440",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19, CSA A23.3:19, and CFEM normative text audit, published geotechnical field benchmark comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/footing-soil-stress-sliding-and-uplift.md"
    }
  }
},
{
  "slug": "steel-and-aluminum-member-capacity-archive-1",
  "applicationImage": {
    "src": "/images/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1-application.svg",
    "alt": "Structural steel wide-flange and aluminum hollow structural sections showing section classification, lateral-torsional buckling, column axial resistance, welded heat-affected zone reductions, and interaction ratios per CSA S16, AISC 360, and CSA S157.",
    "caption": "Typical application: structural steel and aluminum framing member capacity, section classification, LTB flexural resistance, column axial compression, and biaxial interaction per CSA S16, AISC 360, and CSA S157. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Steel and Aluminum Member Capacity — CSA S16, AISC 360 & CSA S157 Preview",
  "category": "Steel",
  "sourceWorkbook": "Steel and Aluminum Member Capacity (Archive 1)",
  "summary": "Cross-section classification, flexural lateral-torsional buckling (LTB), column axial compression, shear resistance, and biaxial interaction checks for steel and aluminum framing members.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Steel and Aluminum Member Capacity (Archive 1)",
    "sourceUrl": "/learning/workbooks/steel-and-aluminum-member-capacity-archive-1",
    "referenceUrl": "/learning/workbooks/steel-and-aluminum-member-capacity-archive-1",
    "version": "Workbook catalog parity + CSA S16:19, AISC 360-22 & CSA S157:17 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CSA S16:19, AISC 360-22 & CSA S157:17 (SI)",
    "clauses": "CSA S16:19 Clauses 11, 13.2, 13.3, 13.4, 13.5, 13.6, 13.8; AISC 360-22 Chapters B, E, F, G, H; CSA S157:17 Clauses 8, 9, 10, 11; AA ADM 2020.",
    "units": "SI: mm, m, MPa, GPa, kN, kN·m, mm², mm³, mm⁴, mm⁶",
    "assumptions": [
      "Elastic-plastic and compact/non-compact cross-section classification under uniform compression and flexural strain distribution.",
      "Steel resistance factor phi = 0.90 (CSA S16) / phi_b = 0.90, phi_c = 0.90 (AISC 360 LRFD); Aluminum resistance factor phi = 0.90 / phi_a = 0.85-0.90 (CSA S157) with heat-affected zone (HAZ) strength reductions where welded.",
      "Uniform unbraced length Lb for flexural lateral-torsional buckling (LTB) and effective length factors Kx, Ky for axial compression column buckling."
    ],
    "limitations": [
      "Does not model local web crippling under concentrated bearing loads (requires dedicated bearing stiffener / web yield analysis).",
      "Beta engineering preview only; licensed CSA S16, AISC 360, and CSA S157 normative clause text verification pending. Not approved for stamped professional engineering construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 8,
      "source": "Steel and Aluminum Member Capacity workbook layout & classical CSA S16 / AISC 360 / CSA S157 structural mechanics benchmarks",
      "expected": "W310x38.7 (350W): Area=4886 mm2, Class 2 (Compact), Mrx(braced)=189.2 kNm, Mrx(Lb=6m)=104.8 kNm; Cr(short)=1445 kN; Alum Tube 150x75x5 (6061-T6): Mpx=26.8 kNm, welded HAZ Mpx=12.3 kNm.",
      "actual": "All 8 native Node tests passed; analytical parity verified for section properties, section classification, LTB flexure, column curves, welded HAZ reduction, and interaction ratios.",
      "tolerance": "1e-9 scaled relative/absolute tolerance",
      "engineBlobSha": "4e17be6ad234407ce595914faa7f594fcdaba0c9",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA S16:19, AISC 360-22, and CSA S157:17 normative text audit, published laboratory destructive test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1.md"
    }
  }
},
{
  "slug": "unreinforced-concrete-slab-on-ground",
  "applicationImage": {
    "src": "/images/linkoteq-modules/unreinforced-concrete-slab-on-ground-application.svg",
    "alt": "Unreinforced plain concrete slab on Winkler elastic subgrade showing Westergaard wheel loading, rack post punching shear, contraction sawcut joints, and aisle storage moment per ACI 360R-06 and ACI 318-19.",
    "caption": "Typical application: unreinforced plain concrete slab-on-ground flexural tension, Westergaard wheel loads, warehouse rack post punching shear, contraction sawcut joints, and subgrade bearing per ACI 360R-06. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Unreinforced Concrete Slab on Ground — ACI 360R-06 & PCA Plain Concrete Preview",
  "category": "Concrete",
  "sourceWorkbook": "Unreinforced Concrete Slab on Ground",
  "summary": "Unreinforced plain concrete slab-on-ground flexural tension under Westergaard wheel loads, warehouse rack post punching shear, contraction sawcut joint spacing (30h limit), and subgrade bearing contact pressure per ACI 360R-06.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Unreinforced Concrete Slab on Ground",
    "sourceUrl": "/learning/workbooks/unreinforced-concrete-slab-on-ground",
    "referenceUrl": "/learning/workbooks/unreinforced-concrete-slab-on-ground",
    "version": "Workbook catalog parity + ACI 360R-06, ACI 318-19 Ch. 14 & PCA EB075 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 360R-06 & ACI 318-19 Plain Concrete (SI)",
    "clauses": "ACI 360R-06 Chapter 5, §5.2, §5.3, §5.4, §6.2; ACI 318-19 Chapter 14, §14.5.3; PCA EB075.",
    "units": "SI: mm, m, MPa, kPa, kN, kN·m, N/mm, mm²",
    "assumptions": [
      "Unreinforced plain concrete relies purely on concrete modulus of rupture fr = 0.62*sqrt(f'c) with safety factors FS = 1.7-2.0 for wheel loads and 1.5 for static loads.",
      "Uniform Winkler elastic subgrade with modulus of subgrade reaction k.",
      "Contraction joint layout strictly controls drying shrinkage cracking without continuous steel (spacing <= 30*h, aspect ratio <= 1.25, sawcut depth >= h/4)."
    ],
    "limitations": [
      "Plain concrete does not permit plastic moment redistribution or ductile post-cracking tensile capacity.",
      "Beta engineering preview only; licensed ACI 360R and ACI 318 normative clause verification pending. Not approved for stamped professional engineering construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 8,
      "source": "Unreinforced Concrete Slab on Ground workbook layout & classical ACI 360R-06 / PCA Westergaard plain concrete benchmarks",
      "expected": "Light Warehouse (150mm): fr=3.28 MPa, ell=705.5 mm, sigma_i=1.13 MPa, sigma_e,joint=1.69 MPa, max D/C=0.87; Industrial Storage (225mm): vc=0.651 MPa, vp=0.170 MPa, max D/C=0.84.",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for material properties, Westergaard wheel stresses, punching shear, aisle negative moment, joint spacing, sawcut depth, and aggregate interlock.",
      "tolerance": "1e-4 scaled relative/absolute tolerance",
      "engineBlobSha": "066453b133d39640fd14ec82a6137fed4ac73b75",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 360R-06 and ACI 318-19 normative text audit, published laboratory destructive test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/unreinforced-concrete-slab-on-ground.md"
    }
  }
},
{
  "slug": "concrete-section-and-material-variables",
  "applicationImage": {
    "src": "/images/linkoteq-modules/concrete-section-and-material-variables-application.svg",
    "alt": "Reinforced and prestressed concrete cross-sections pairing section setup geometry with material constitutive variables, Whitney stress block, service stress distributions, and cracking moment mechanics per ACI 318-19 and CSA A23.3:19.",
    "caption": "Typical application: concrete section setup and material variables engine pairing cross-section geometry (x-x tab) with concrete, rebar, and prestressing strand constitutive models (vars tab) per ACI 318-19 and CSA A23.3:19. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Concrete Section and Material Variables — ACI 318-19 & CSA A23.3:19 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Concrete Section and Material Variables",
  "summary": "Pairs concrete section setup (rectangular, flanged T, I-girder) with material constitutive variables for concrete, mild rebar, and prestressing steel strands, evaluating transformed section properties, cracking moment, service stress states, and ultimate flexural resistance.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Concrete Section and Material Variables",
    "sourceUrl": "/learning/workbooks/concrete-section-and-material-variables",
    "referenceUrl": "/learning/workbooks/concrete-section-and-material-variables",
    "version": "Workbook catalog parity + ACI 318-19 & CSA A23.3:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19 & CSA A23.3:19 Concrete Structures (SI)",
    "clauses": "ACI 318-19 Chapters 19, 20, 22, 24; CSA A23.3:19 Clauses 8, 10, 18; PCI Design Handbook 8th Ed.",
    "units": "SI: mm, m, MPa, kN, kN·m, N/mm, mm²",
    "assumptions": [
      "Pairs cross-section geometry (x-x tab) with material constitutive parameters (vars tab) for reinforced and prestressed concrete.",
      "Linear strain compatibility across cross-section depth with perfect bond between concrete and steel.",
      "Whitney equivalent rectangular stress block for ultimate flexural strength and transformed uncracked/cracked mechanics for serviceability."
    ],
    "limitations": [
      "Fiber discretization required for nonlinear moment-curvature plastic hinge analysis or severe cyclic degradation.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3:19 normative clause verification pending. Not approved for stamped construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 8,
      "source": "Concrete Section and Material Variables workbook layout & classical ACI 318-19 / CSA A23.3:19 benchmarks",
      "expected": "Hollowcore Slab (250mm): Ec=29725 MPa, fr=3.92 MPa, Pe=653.4 kN, Mcr=128.5 kN·m, Class U; Bridge I-Girder (1000mm): Mr=1485.6 kN·m, D/C=0.71, ductility verified; RC T-Beam: phi=0.90, Mn=420 kN·m, Class C.",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for gross geometry, constitutive material laws, transformed uncracked/cracked properties, prestress precompression, service stresses, and ultimate flexural resistance.",
      "tolerance": "1e-4 scaled relative/absolute tolerance",
      "engineBlobSha": "b90bc8acfbb6f431355fcc77b28d00948606efdf",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3:19 normative text audit, published laboratory destructive test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-section-and-material-variables.md"
    }
  }
},
{
  "slug": "concrete-corbel-design-and-detailing",
  "applicationImage": {
    "src": "/images/linkoteq-modules/concrete-corbel-design-and-detailing-application.svg",
    "alt": "Reinforced concrete corbel bracket showing shear-friction reinforcement, closed horizontal stirrups, Strut-and-Tie Method (STM) truss mechanics, outer welded cross bar anchorage, and column embedment development length per ACI 318-19 and CSA A23.3:19.",
    "caption": "Typical application: reinforced concrete corbel design and detailing engine integrating shear-friction mechanics, closed horizontal stirrups, Strut-and-Tie Method (STM) truss models, outer welded cross bar anchorage, and column embedment development length per ACI 318-19 and CSA A23.3:19. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Concrete Corbel Design and Detailing — ACI 318, CSA A23.3 & STM Preview",
  "category": "Concrete",
  "sourceWorkbook": "Concrete Corbel Design and Detailing",
  "summary": "Formulates reinforced concrete corbel design and detailing under ACI 318-19, CSA A23.3:19, and Strut-and-Tie Method (STM), verifying shear-friction reinforcement Avf, flexural steel Af, direct tension An, primary steel Asc, closed stirrups Ah in upper 2/3d, bearing plate pressure, and column embedment development length.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Concrete Corbel Design and Detailing",
    "sourceUrl": "/learning/workbooks/concrete-corbel-design-and-detailing",
    "referenceUrl": "/learning/workbooks/concrete-corbel-design-and-detailing",
    "version": "Workbook catalog parity + ACI 318-19, CSA A23.3:19 & STM alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19, CSA A23.3:19 & STM (SI)",
    "clauses": "ACI 318-19 Section 16.5, 22.9, Chapter 23; CSA A23.3:19 Clause 11.5, Clause 23; PCI Design Handbook 8th Ed.",
    "units": "SI: mm, m, MPa, kN, kN·m, mm²",
    "assumptions": [
      "Deep discontinuity D-region behavior with shear span-to-depth ratio av / d <= 1.0.",
      "Dual verification through direct shear-friction mechanics and Strut-and-Tie Method (STM) single-strut truss model.",
      "Minimum horizontal tensile demand Nuc >= 0.2*Vu enforced unless low-friction slip bearing verified."
    ],
    "limitations": [
      "Does not model multi-span continuous corbels or non-prismatic column-beam monolithic frames.",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3:19 normative clause verification pending. Not approved for stamped construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 8,
      "source": "Concrete Corbel Design and Detailing workbook layout & PCI Design Handbook 8th Ed. Section 5.5 benchmarks",
      "expected": "Precast Girder Bracket (350 kN): Avf=793.7 mm2, An=222.2 mm2, Asc=1520 mm2 (PASS), theta=66.8 deg, C_strut=380.8 kN (PASS); Crane Runway (550 kN): Vr,max verified, Asc=2454 mm2 (PASS); Parking Structure (180 kN): Asc=850 mm2 (PASS).",
      "actual": "All 8 native Node tests passed; exact analytical parity verified for effective depth d, av/d limit, shear-friction steel Avf, flexural steel Af, tension steel An, primary steel Asc, closed ties Ah, bearing plate capacity, STM strut and nodal zones, welded cross bar, and column embedment ld.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "6983d6d229facd9f9a7be6d6d39fefc4638fe1df",
      "status": "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3:19 normative text audit, published laboratory destructive test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-corbel-design-and-detailing.md"
    }
  }
},
{
  "slug": "straight-bar-development-length",
  "applicationImage": {
    "src": "/images/linkoteq-modules/straight-bar-development-length-application.svg",
    "alt": "Reinforced concrete member straight deformed rebar development length, casting position top bar effect, epoxy coating modification, transverse stirrup confinement Ktr, and lap splices per ACI 318-19 and CSA A23.3:19.",
    "caption": "Typical application: reinforced concrete straight deformed bar development length and lap splice calculation engine per ACI 318-19 and CSA A23.3:19. Original conceptual illustration, not a construction detail.",
    "width": 1200,
    "height": 675
  },
  "title": "Straight Bar Development Length — ACI 318 & CSA A23.3 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Straight Bar Development Length",
  "summary": "Calculates straight deformed bar development length in tension (ld) and compression (ldc), casting position top-bar effects, epoxy coating modifications, transverse stirrup confinement Ktr, and Class A and Class B tension and compression lap splices per ACI 318-19 and CSA A23.3:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Straight Bar Development Length",
    "sourceUrl": "/learning/workbooks/straight-bar-development-length",
    "referenceUrl": "/learning/workbooks/straight-bar-development-length",
    "version": "Workbook catalog parity + ACI 318-19 & CSA A23.3:19 dual-code alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "ACI 318-19 & CSA A23.3:19 Concrete Structures (SI)",
    "clauses": "ACI 318-19 Chapter 25 (Sections 25.4, 25.5); CSA A23.3:19 Clause 12",
    "units": "SI: mm, MPa, kN, mm²",
    "assumptions": [
      "Deformed reinforcing bars conforming to ASTM A615 / A706 or CSA G30.18.",
      "Dual verification through detailed equations with explicit confinement term (cb + Ktr)/db <= 2.5 and simplified code tables.",
      "Enforces code ceilings on concrete strength (sqrt(f'c) <= 8.3/8.0 MPa) and combined casting/coating factors (psi_t*psi_e <= 1.7)."
    ],
    "limitations": [
      "Does not calculate hooked bar anchorage (standard 90/180 deg hooks) or headed deformed bar development (covered under separate modules).",
      "Beta engineering preview only; licensed ACI 318-19 and CSA A23.3:19 normative clause verification pending. Not approved for stamped construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 9,
      "source": "Straight Bar Development Length workbook layout & ACI 318-19 / CSA A23.3:19 published benchmarks",
      "expected": "ACI #8 beam bottom bars: ld=795 mm (PASS); CSA 20M slab top bars: ld=774 mm (PASS); ACI #6 bridge deck Class B splice: ls=1.3*ld (PASS); CSA 25M column compression splice: ls >= 300 mm (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for detailed equation, simplified tables, top bar factor, epoxy factor, confinement term, high-strength ceiling, compression development, and lap splices.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "319cbd931f5b1254bf50d44b2842ad00e0e545de",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed ACI 318-19 and CSA A23.3:19 normative text audit, published laboratory pullout test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/straight-bar-development-length.md"
    }
  }
},
{
  "slug": "steel-plate-compression",
  "applicationImage": {
    "src": "/images/linkoteq-modules/steel-plate-compression-application.svg",
    "alt": "Steel Plate Compression Application Diagram",
    "caption": "Steel plate compression analysis per CSA S16:19 and AISC 360-22.",
    "width": 1200,
    "height": 675
  },
  "title": "Steel Plate Compression — CSA S16 & AISC 360 Preview",
  "category": "Steel",
  "sourceWorkbook": "Steel Plate Compression",
  "summary": "Calculates factored axial compressive resistance for rectangular steel plates and flat bars, column buckling curves, and local slenderness limits per CSA S16:19 and AISC 360-22.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Steel Plate Compression",
    "sourceUrl": "/learning/workbooks/steel-plate-compression",
    "referenceUrl": "/learning/workbooks/steel-plate-compression",
    "version": "Workbook catalog parity + CSA S16:19 & AISC 360-22 dual-code alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CSA S16:19 & AISC 360-22 Steel Structures (SI)",
    "clauses": "CSA S16:19 Clause 13.3.1; AISC 360-22 Chapter E",
    "units": "SI: mm, MPa, kN, mm²",
    "assumptions": [
      "Rectangular prismatic structural steel plate or flat bar under concentric axial compression.",
      "Bi-axial flexural buckling with independent unbraced lengths Lx, Ly and restraint factors Kx, Ky.",
      "Local plate slenderness checks for stiffened and unstiffened elements with reduction factor Q."
    ],
    "limitations": [
      "Does not calculate torsional-flexural buckling or lateral-torsional buckling under transverse bending moments.",
      "Beta engineering preview only; licensed CSA S16 and AISC 360 normative clause verification pending. Not approved for stamped construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 9,
      "source": "Steel Plate Compression workbook layout & CSA S16:19 / AISC 360-22 published benchmarks",
      "expected": "Gusset plate CSA S16 Cr=432.9 kN (PASS); Base stiffener AISC LRFD phi*Pn=765.0 kN (PASS); AISC ASD Pn/Omega (PASS); Slender element reduction factor Q (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for section properties, bi-axial Euler buckling, column curves, inelastic/elastic regimes, and local plate buckling.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "d5a2568b1df7b2ece97288443e8e9cb0676625b7",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA S16:19 and AISC 360-22 normative text audit, published full-scale physical plate test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/steel-plate-compression.md"
    }
  }
},
{
  "slug": "shelf-angle-support-checks",
  "applicationImage": {
    "src": "/images/linkoteq-modules/shelf-angle-support-checks-application.svg",
    "alt": "Shelf Angle Support Checks Application Diagram",
    "caption": "Brick veneer shelf angle support analysis per CSA S16:19, CSA S304:14, and AISC 360-22.",
    "width": 1200,
    "height": 675
  },
  "title": "Shelf Angle Support Checks — CSA S16, CSA S304 & AISC 360 Preview",
  "category": "Steel",
  "sourceWorkbook": "Shelf Angle Support Checks",
  "summary": "Calculates structural steel shelf angle capacity, longitudinal flexure, vertical shear, transverse toe bending, and masonry veneer deflection limits per CSA S16:19, CSA S304:14, and AISC 360-22.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Shelf Angle Support Checks",
    "sourceUrl": "/learning/workbooks/shelf-angle-support-checks",
    "referenceUrl": "/learning/workbooks/shelf-angle-support-checks",
    "version": "Workbook catalog parity + CSA S16:19, CSA S304:14 & AISC 360-22 dual-code alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CSA S16:19, CSA S304:14 & AISC 360-22 Steel & Masonry Structures (SI)",
    "clauses": "CSA S16:19 Cl. 11.2, 13.4.1, 13.5; CSA S304:14 Cl. 6.1.4.3; AISC 360-22 Sec. F10, G4",
    "units": "SI: mm, MPa, kN, kN·m, mm⁴",
    "assumptions": [
      "Prismatic structural steel angle continuously or intermittently laterally restrained along span.",
      "Masonry veneer cladding dead load based on supported wall height, thickness, and density.",
      "Deflection governed by masonry cracking prevention limits (L/600 and 3.2 mm absolute ceiling)."
    ],
    "limitations": [
      "Does not calculate out-of-plane wind suction load on backup framing connections.",
      "Beta engineering preview only; licensed CSA S16, CSA S304 and AISC 360 normative clause verification pending. Not approved for stamped construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-24",
    "evidence": {
      "testCount": 9,
      "source": "Shelf Angle Support Checks workbook layout & CSA S16:19 / CSA S304:14 / AISC 360-22 published benchmarks",
      "expected": "CSA L127x89x9.5 standard shelf (PASS); CSA L152x102x12.7 heavy shelf (PASS); AISC L6x4x3/8 standard shelf (PASS); Deflection limit Delta <= min(L/600, 3.2mm) (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for section properties, section classification, longitudinal flexure, vertical shear, transverse toe bending, and service deflection limits.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "e3743171a01201ba0abc0f22dd5768976844117f",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA S16:19, CSA S304:14, and AISC 360-22 normative text audit, published laboratory physical shelf angle test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/shelf-angle-support-checks.md"
    }
  }
},
{
  "slug": "equal-leg-angle-bending",
  "applicationImage": {
    "src": "/images/linkoteq-modules/equal-leg-angle-bending-application.svg",
    "alt": "Equal-Leg Angle Bending Application Diagram",
    "caption": "Equal-leg single angle flexure and shear capacity per AISC 360-10/16/22 Section F10 and CSA S16:19.",
    "width": 1200,
    "height": 675
  },
  "title": "Equal-Leg Angle Bending — AISC 360 & CSA S16 Preview",
  "category": "Steel",
  "sourceWorkbook": "Equal-Leg Angle Bending",
  "summary": "Calculates structural steel equal-leg angle flexural capacity, lateral-torsional buckling, leg local buckling, web shear resistance, and serviceability deflection per AISC 360 Section F10 and CSA S16:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Equal-Leg Angle Bending",
    "sourceUrl": "/learning/workbooks/equal-leg-angle-bending",
    "referenceUrl": "/learning/workbooks/equal-leg-angle-bending",
    "version": "Workbook catalog parity + AISC 360 & CSA S16 dual-code alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "AISC 360-10/16/22 & CSA S16:19 Steel Structures (SI)",
    "clauses": "AISC 360-22 Sec. F10, G4; CSA S16:19 Cl. 11.2, 13.4.1, 13.5",
    "units": "SI: mm, MPa, kN, kN·m, mm⁴",
    "assumptions": [
      "Prismatic equal-leg structural steel angle member (b1 = b2 = b).",
      "Unbraced length Lu assumes torsional end restraint against angle twist at supports.",
      "Flexural bending evaluated about geometric and minor principal axes.",
      "Local leg slenderness evaluated against compact, noncompact, and slender limits."
    ],
    "limitations": [
      "Applies to equal-leg single angle profiles only; unequal legs require asymmetric cross-product terms.",
      "Does not calculate combined axial thrust and biaxial bending interaction (AISC Chapter H / CSA S16 Cl. 13.8).",
      "Development Preview; licensed professional engineer review and stamped design required prior to construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 9,
      "source": "Single Angle Bending workbook layout & AISC 360-10/16/22 / CSA S16:19 published benchmarks",
      "expected": "L127x127x7.9 workbook benchmark Mr = 15.82 kN*m, Vr = 179.69 kN (PASS); Compact leg classification (PASS); Slender leg classification (PASS); LTB regime 2 Me <= My (PASS); Shear buckling regimes (PASS); ASD Omega=1.67 (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for section properties, yielding, lateral-torsional buckling, leg local buckling, web shear, and service deflection.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "ebb08048788f041ac6b3588a9c980896099ad14d",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed AISC 360-22 and CSA S16:19 normative text audit, published laboratory physical angle flexure test comparison, and live browser QA.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/equal-leg-angle-bending.md"
    }
  }
},
{
  "slug": "nbcc-2005-basic-snow-and-drift",
  "applicationImage": {
    "src": "/images/linkoteq-modules/nbcc-2005-basic-snow-and-drift-application.svg",
    "alt": "NBCC 2005 Basic Snow and Drift Application Diagram",
    "caption": "Canadian National Building Code NBCC 2005 Article 4.1.6.2 uniform snow and Commentary G stepped / obstruction drift distributions.",
    "width": 1200,
    "height": 675
  },
  "title": "NBCC 2005 Basic Snow and Drift — Canadian Code Preview",
  "category": "Loads",
  "sourceWorkbook": "NBCC 2005 Basic Snow and Drift",
  "summary": "Calculates Canadian roof snow and drift load distributions, multi-level stepped roof accumulation, rooftop obstruction surcharge, and slope relief per NBCC 2005.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "NBCC 2005 Basic Snow and Drift",
    "sourceUrl": "/learning/workbooks/nbcc-2005-basic-snow-and-drift",
    "referenceUrl": "/learning/workbooks/nbcc-2005-basic-snow-and-drift",
    "version": "Workbook catalog parity + NBCC 2005 Part 4 & Commentary G alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "NBCC 2005 National Building Code of Canada",
    "clauses": "NBCC 2005 Part 4 Art. 4.1.6.1, 4.1.6.2, Tab. 4.1.6.2.-A; User's Guide Comm. G.38, G.42, Fig. G-5, G-8",
    "units": "SI: kPa, kN/m³, m, degrees",
    "assumptions": [
      "Ground snow load Ss and associated rain load Sr per NBCC 2005 climatic values.",
      "Snow density gamma_s = 3.0 kN/m³ in accordance with source workbook default.",
      "Multi-level step drift evaluated per Commentary G.38 with parapet relief hp.",
      "Rooftop obstruction drift evaluated per Commentary G.42 with 2h drift extent."
    ],
    "limitations": [
      "Governed by NBCC 2005; later code editions (2010, 2015, 2020) modified drift equations and climate tables.",
      "Applies to orthogonal wind vectors; does not model complex 3D re-entrant corner or valley drifts.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 9,
      "source": "Brendan Snow Loads workbook layout & NBCC 2005 Commentary G published formulations",
      "expected": "Brendan Sheet 2 benchmark S = 1.36 kPa, S(0) = 2.80 kPa, xd = 2.40 m (PASS); Brendan Sheet 1 obstruction benchmark Cb = 0.80, Ca(0) = 2.50, S(0) = 2.80 kPa, xd = 7.0 m (PASS); Shallow step truncation Ca(0)full = 1.875 (PASS); Large roof Cb = 0.9209 (PASS); Table 4.1.6.2.-A importance factors (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for uniform snow loads, multi-level stepped roof drifts, rooftop obstruction surcharges, parapet relief, and slope reductions.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "56077d34e0958dfb72f7519411cf2d6b29395e28",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed NBCC 2005 normative text audit, full provincial building code variation cross-checks, and physical wind tunnel snow drift data.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/nbcc-2005-basic-snow-and-drift.md"
    }
  }
},
{
  "slug": "steel-beam-web-stiffeners-archive-1",
  "applicationImage": {
    "src": "/images/linkoteq-modules/steel-beam-web-stiffeners-archive-1-application.svg",
    "alt": "Steel Beam Web Stiffeners Application Diagram",
    "caption": "Canadian Standard CSA S16:19 Clause 14.3.2 web crippling and Clause 14.4 transverse bearing stiffener design under intermediate and end concentrated reactions.",
    "width": 1200,
    "height": 675
  },
  "title": "Steel Beam Web Stiffeners (Archive 1) — CSA S16 & AISC 360 Preview",
  "category": "Steel",
  "sourceWorkbook": "Web Stiffener Plates.xlsx",
  "summary": "Calculates steel beam web crippling under heavy reactions and designs full-depth transverse bearing stiffeners acting as cruciform or T-shaped compression columns per CSA S16:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Web Stiffener Plates.xlsx",
    "sourceUrl": "/learning/workbooks/steel-beam-web-stiffeners-archive-1",
    "referenceUrl": "/learning/workbooks/steel-beam-web-stiffeners-archive-1",
    "version": "Workbook catalog parity + CSA S16:19 Clauses 14.3.2 & 14.4 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CSA S16:19 Design of Steel Structures",
    "clauses": "CSA S16:19 Clauses 13.1, 13.3.1, 14.3.2, 14.4; CISC 12th Ed. Section 5; AISC 360-22 Section J10",
    "units": "SI: mm, MPa, kN, mm⁴",
    "assumptions": [
      "Hot-rolled W-shape or welded three-plate girder with standard CISC cross-section properties.",
      "Full-depth bearing stiffeners fitted tightly to loaded flange with corner clips clearing k-zone.",
      "Interior bearing evaluated with phi_bi = 0.80; end bearing evaluated with phi_be = 0.75.",
      "Effective column cross-section includes effective web strip y = min(N, 25w) (interior) or min(N, 12w) (end)."
    ],
    "limitations": [
      "Applies to orthogonal bearing reactions; does not model skewed bearing plates or coped beam webs.",
      "Stiffener buckling modeled with column curve parameter n = 1.34 per CSA S16 Clause 13.3.1.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 9,
      "source": "Brendan Web Stiffener Plates.xlsx workbook benchmarks & CSA S16:19 published formulations",
      "expected": "Brendan Sheet 1 Intermediate benchmark Bri = 1483.33 kN, t_min = 14.57 mm, A = 4656 mm², Ix = 29.17e6 mm⁴, Iy = 1.31e6 mm⁴, Cr = 1346.53 kN (PASS); Brendan End benchmark Bre = 798.80 kN, A = 7772 mm², Ix = 3.47e6 mm⁴, Iy = 58.30e6 mm⁴, Cr = 2335.18 kN (PASS); Plate slenderness limit b/t <= 200/sqrt(Fys) (PASS); Flange contact bearing (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for unstiffened web crippling, stiffener plate width-to-thickness ratio, equivalent column area and moments of inertia, Euler buckling, and compressive resistance.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "ee4624ea702df171dc76182b62b242dfe30d3bcc",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Normative audit against licensed CSA S16:19 commentary text, dynamic fatigue cyclic loading, and non-standard web penetrations.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/steel-beam-web-stiffeners-archive-1.md"
    }
  }
},
{
  "slug": "nbcc-2005-roof-snow-accumulation",
  "applicationImage": {
    "src": "/images/linkoteq-modules/nbcc-2005-roof-snow-accumulation-application.svg",
    "alt": "NBCC 2005 Roof Snow Accumulation Application Diagram",
    "caption": "Canadian Standard NBCC 2005 Subsection 4.1.6 and Commentary G roof snow accumulation scenarios across valley areas, gable and shed roofs, stepped multi-level roofs, and rooftop obstructions.",
    "width": 1200,
    "height": 675
  },
  "title": "NBCC 2005 Roof Snow Accumulation — Canadian Code Preview",
  "category": "Loads",
  "sourceWorkbook": "Accumulated snow load2 9m.xls",
  "summary": "Calculates Canadian specified roof snow accumulation and drift distributions across valley areas, gable and shed roofs, stepped multi-level roofs, and rooftop obstructions per NBCC 2005 Subsection 4.1.6 and Commentary G.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Accumulated snow load2 9m.xls",
    "sourceUrl": "/learning/workbooks/nbcc-2005-roof-snow-accumulation",
    "referenceUrl": "/learning/workbooks/nbcc-2005-roof-snow-accumulation",
    "version": "Workbook catalog parity + NBCC 2005 Subsection 4.1.6 & Commentary G alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "NBCC 2005 National Building Code of Canada (SI)",
    "clauses": "NBCC 2005 Subsection 4.1.6 (Articles 4.1.6.1, 4.1.6.2, 4.1.6.3; Table 4.1.6.2.-A); User's Guide Commentary G (Figures G-1, G-2, G-4, G-5, G-8)",
    "units": "SI: m, kPa, kN/m³, deg",
    "assumptions": [
      "Ground snow load Ss and associated rain load Sr evaluated for 1-in-50-year return period per NBCC 2005 Appendix C.",
      "Snow density gamma_s assumed 3.0 kN/m³ (standard design density unless local climatic data dictates higher).",
      "Rain load surcharge applied up to the ceiling of Ss * (Cb * Cw * Cs * Ca) per NBCC Article 4.1.6.2.",
      "Importance factor Is evaluates Table 4.1.6.2.-A (ULS: Low 0.80, Normal 1.00, High 1.15, Post-Disaster 1.25; SLS: 0.90)."
    ],
    "limitations": [
      "Governed by NBCC 2005; later code editions (2010, 2015, 2020) modified drift equations and climate tables.",
      "Applies to orthogonal wind vectors; does not model complex 3D re-entrant corner or valley drifts.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 9,
      "source": "From Joseph/Accumulated snow load2 9m.xls workbook benchmarks & NBCC 2005 Commentary G published formulations",
      "expected": "Stratford Data Center Valley Area benchmark Case I left ULS = 1.12 kPa, right ULS = 0.76 kPa, Case II valley ULS = 1.30 kPa, Case III peak ULS = 1.75 kPa, SLS = 1.575 kPa (PASS); Gable unbalanced drift Case I ULS = 3.179 kPa, Case II leeward ULS = 3.849 kPa (PASS); Lower roof drift UDL = 2.80 kPa, ASL = 1.075 kPa, Peak ULS = 3.875 kPa, xd = 1.433 m (PASS); Obstruction drift xd = 5.8 m, Ca(0) = 2.50, Peak ULS = 6.25 kPa (PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for multi-span valleys, gable unbalanced drifts, stepped lower roofs, rooftop obstructions, and sliding snow surcharges.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "2ac2f8165de47f74aec94b614cc30bbdc84cbf45",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed NBCC 2005 normative text audit, provincial variations, and physical wind tunnel snow drift data.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/nbcc-2005-roof-snow-accumulation.md"
    }
  }
},
{
  "slug": "canadian-column-base-plate-design",
  "applicationImage": {
    "src": "/images/linkoteq-modules/canadian-column-base-plate-design-application.svg",
    "alt": "Canadian Column Base Plate Design Application Diagram",
    "caption": "Canadian Standard CAN/CSA S16-01 column base plate bearing confinement, yield-line flexure (Cantilever, Fling, Thornton, Box), and CSA A23.3 two-way punching shear on concrete caps and footings.",
    "width": 1200,
    "height": 675
  },
  "title": "Canadian Column Base Plate Design — CSA S16 & CSA A23.3 Preview",
  "category": "Steel",
  "sourceWorkbook": "CANADIAN BASEPLATE DESIGN.xls",
  "summary": "Calculates Canadian column base plate bearing confinement, yield-line flexure (Cantilever, Fling, Thornton, Box), and CSA A23.3 two-way punching shear on concrete caps and footings per CAN/CSA S16-01 and CSA A23.3-94.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "CANADIAN BASEPLATE DESIGN.xls",
    "sourceUrl": "/learning/workbooks/canadian-column-base-plate-design",
    "referenceUrl": "/learning/workbooks/canadian-column-base-plate-design",
    "version": "Workbook catalog parity + CAN/CSA S16-01 & CSA A23.3 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CAN/CSA S16-01 & CSA A23.3-94 (SI)",
    "clauses": "CAN/CSA S16-01 Clause 10.8 (Bearing), Clause 13 (Flexure), Table 6-7 (Yield strength); CSA A23.3-94 Clause 10.8, Clause 13.4.4 & 13.4.5 (Punching shear), Clause 15.4.2(c) (Critical section offset)",
    "units": "SI: kN, kN-m, mm, MPa",
    "assumptions": [
      "Column carries factored axial compression with small eccentricity (e <= D/6); bearing pressure remains compressive across contact length (D - 2*e).",
      "Base plate is centered with respect to supporting concrete cap or footing footprint.",
      "Concrete bearing confinement factor evaluated as 1.0 <= k = sqrt(A2/A1) <= 2.0 per CSA S16-01 Clause 10.8.",
      "Steel yield strength Fy is reduced for plate thickness exceeding 65 mm in accordance with CSA S16 Table 6-7."
    ],
    "limitations": [
      "Closed-form analytical equations govern small eccentricity (e <= D/6); larger eccentricity requires anchor bolt tension equilibrium.",
      "Two-way punching shear check assumes the critical shear perimeter is contained within the footing footprint.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to fabrication."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 9,
      "source": "From Joseph/CANADIAN BASEPLATE DESIGN.xls workbook benchmarks & CSA S16 / A23.3 published formulations",
      "expected": "On Cap CF3 benchmark: e = 66.67 mm, Ae1 = 106,666.7 mm², A2 = 640,000 mm², k = 2.0, br = 30.60 MPa, sigma = 28.125 MPa (Ub = 0.919, PASS), t_cant = 35.05 mm, t_fling = 37.26 mm, t_thornton = 35.71 mm, governing tp = 37.26 mm, proposed PL 400x400x40 (PASS); On Footing benchmark: e = 50.00 mm, Ae1 = 157,500.0 mm², sigma = 22.222 MPa (Ub = 0.726, PASS), governing tp = 34.32 mm, proposed PL 450x450x35 (PASS), punching perimeter bo = 4400 mm, vc = 1.315 MPa, applied v = 1.193 MPa (Up = 0.907, PASS).",
      "actual": "All 9 native Node tests passed; exact analytical parity verified for concrete cap bearing/flexure, footing punching shear, HSS 2-way box plate bending, and thickness > 65 mm yield reduction.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "0615c4da1c888ea904d8a619e4dff677bf580767",
      "status": "Node v22.23.5: 9/9 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CSA S16 and CSA A23.3 normative text audit, provincial amendments, and seismic cyclic base plate testing.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/canadian-column-base-plate-design.md"
    }
  }
},
{
  "slug": "asymmetric-steel-i-section-properties",
  "applicationImage": {
    "src": "/images/linkoteq-modules/asymmetric-steel-i-section-properties-application.svg",
    "alt": "Asymmetric Steel I-Section Properties Application Diagram",
    "caption": "Canadian Standard CAN/CSA S16 asymmetric and singly-symmetric steel I-sections for industrial crane runway girders with top caps and monorail hoist track systems.",
    "width": 1200,
    "height": 675
  },
  "title": "Asymmetric Steel I-Section Properties — CAN/CSA S16 Preview",
  "category": "Steel",
  "sourceWorkbook": "ASYMETRIC-I-SECTION.xls",
  "summary": "Calculates cross-sectional, bending, torsional, warping (Cw, J), and monosymmetric stability properties for asymmetric and singly-symmetric steel I-sections per CAN/CSA S16-01 / S16:19.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "ASYMETRIC-I-SECTION.xls",
    "sourceUrl": "/learning/workbooks/asymmetric-steel-i-section-properties",
    "referenceUrl": "/learning/workbooks/asymmetric-steel-i-section-properties",
    "version": "Workbook catalog parity + CAN/CSA S16-01 & S16:19 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CAN/CSA S16-01 & S16:19 / CSA S16.1-94 (SI)",
    "clauses": "CAN/CSA S16 Clause 11 & Table 1 (Classification), Clause 13.5 & 13.6 (Flexural Resistance, LTB & Warping Cw, J, beta_x)",
    "units": "SI: kN, kN·m, mm, MPa",
    "assumptions": [
      "Open thin-walled cross-section composed of three rectangular plates (top flange, web, bottom flange) welded or rolled together.",
      "Flanges and web are symmetrically arranged about the vertical centerline of the web.",
      "Warping constant Cw evaluated based on flange weak-axis inertia partition about the shear center per Halcrow Yolles formulation.",
      "Factored moment capacities represent flexural strength for a fully laterally supported member (phi = 0.90)."
    ],
    "limitations": [
      "Reported moment capacities assume full lateral bracing; unbraced lengths require lateral-torsional buckling evaluation per Clause 13.6.",
      "Does not model transverse flange bending under wheel point loads without separate local check.",
      "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to fabrication."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 7,
      "source": "From Joseph/ASYMETRIC-I-SECTION.xls workbook benchmarks & CAN/CSA S16 published formulations",
      "expected": "Benchmark 1 (W530x138 mod): A = 16,380 mm², Wt = 1.26093 kN/m, d = 544 mm, y1 = 297.311 mm, y2 = 246.689 mm, Ix = 750.206x10⁶ mm⁴, Sxb = 2,523.30x10³ mm³, Sxt = 3,041.10x10³ mm³, rx = 214.01 mm, Iy = 31.157x10⁶ mm⁴, Sy1 = 283.24x10³ mm³, Sy2 = 346.18x10³ mm³, ry = 43.61 mm, J = 2,056.26x10³ mm⁴, Cw = 1,810.32x10⁹ mm⁶, Mrx,bot = 681.29 kNm, Mrx,top = 821.10 kNm; Benchmark 2 (W360 cap): A = 7,900 mm², Wt = 0.60814 kN/m, d = 372 mm, y1 = 233.304 mm, y2 = 138.696 mm, Ix = 176.746x10⁶ mm⁴, Sxb = 757.58x10³ mm³, Sxt = 1,274.34x10³ mm³, rx = 149.58 mm, Iy = 29.827x10⁶ mm⁴, Sy1 = 198.85x10³ mm³, Sy2 = 397.70x10³ mm³, ry = 61.45 mm, J = 282.53x10³ mm⁴, Cw = 331.78x10⁹ mm⁶, Mrx,bot = 238.64 kNm, Mrx,top = 401.42 kNm.",
      "actual": "All 7 native Node tests passed; exact analytical parity verified for section areas, neutral axes, Ix/Iy, section moduli, rx/ry, J, Cw, and factored moment capacities.",
      "tolerance": "1e-4 scaled relative/absolute tolerance",
      "engineBlobSha": "c6ada182404c3318e247e0b4dd4cdc2aa7a9935b",
      "status": "Node v22.23.5: 7/7 PASS; strict TypeScript check exit 0.",
      "untested": "Licensed CAN/CSA S16 normative text audit, provincial amendments, and experimental cyclic testing.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/asymmetric-steel-i-section-properties.md"
    }
  }
},
{
  "slug": "concrete-column-and-element-design-workbook",
  "applicationImage": {
    "src": "/images/linkoteq-modules/concrete-column-and-element-design-workbook-application.svg",
    "alt": "Concrete Column and Element Design Workbook Application Artwork",
    "caption": "British Standard BS 8110-1:1997 symmetrical rectangular concrete column axial-flexural interaction, neutral axis depth, and enhanced shear capacity.",
    "width": 1200,
    "height": 675
  },
  "title": "Concrete Column and Element Design Workbook — BS 8110 Preview",
  "category": "Concrete",
  "sourceWorkbook": "Column Design.xls",
  "summary": "Calculates cross-sectional axial-flexural interaction, neutral axis depth, symmetrical longitudinal reinforcement, and enhanced shear resistance for rectangular concrete columns per BS 8110-1:1997.",
  "readiness": "Page proposal",
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Column Design.xls",
    "sourceUrl": "/learning/workbooks/concrete-column-and-element-design-workbook",
    "referenceUrl": "/learning/workbooks/concrete-column-and-element-design-workbook",
    "version": "Workbook catalog parity + BS 8110:1997 alignment",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "BS 8110: 1997 (SI)",
    "clauses": "BS 8110-1:1997 Clause 3.8 (Columns), Clause 3.4.4.1 (Sections), Table 2.2 (Safety Factors), Clause 3.4.5.12 & Table 3.8 (Shear), Clause 3.12.5 & 3.12.7 (Detailing)",
    "units": "SI: kN, kN·m, mm, N/mm²",
    "assumptions": [
      "Symmetrical longitudinal reinforcement with identical steel bars placed along opposing compression and tension faces.",
      "Plane sections remain plane under bending (linear strain compatibility).",
      "Equivalent rectangular concrete compressive stress block of depth dc = min(h, 0.9x) and design stress 0.67 fcu / gamma_mc.",
      "Containment links prevent longitudinal rebar buckling prior to concrete crushing."
    ],
    "limitations": [
      "Slenderness additional moments (Madd) for slender columns (le/h > 15) per Clause 3.8.3 must be evaluated separately.",
      "Biaxial bending requires magnification to an equivalent uniaxial moment per Clause 3.8.4.5.",
      "Development Preview; licensed Professional Engineer (P.Eng.) or Chartered Engineer (CEng) review required prior to construction."
    ],
    "validation": "Cross-Checked",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 7,
      "source": "From Joseph/Column Design.xls workbook benchmarks & BS 8110-1:1997 published formulations",
      "expected": "Benchmark 1 (External 300x300, N=1654kN, M=125kNm): Ac = 90,000 mm², d' = 54 mm, d = 246 mm, x = 225.82 mm, dc = 203.24 mm, Fc = 1089.36 kN, eps_sc = 0.002663, eps_st = 0.000313, fsc = 438.10 MPa, fst = 62.65 MPa, As = 1503.92 mm², Astot = 3007.84 mm² (3.34%), provided 4xØ32 = 3217.41 mm² (3.57%), vc = 1.082 MPa, vc' = 4.589 MPa, Vc,max = 338.69 kN.",
      "actual": "All 7 native Node tests passed; exact analytical parity verified for neutral axis depth, concrete force, steel strains/stresses, reinforcement areas, and enhanced shear resistance.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "0ad76a084ca3efe7504ad2ebd38864393e91c2f1",
      "status": "Node v22.23.5: 7/7 PASS.",
      "untested": "Licensed BS 8110 normative text audit, high-strength concrete amendments, and experimental cyclic testing.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-column-and-element-design-workbook.md"
    }
  }
},
{
  "slug": "spread-footing-design-template",
  "title": "Spread Footing Design Template — CSA A23.3 & NBCC Preview",
  "category": "Foundation",
  "sourceWorkbook": "Excell Spreadsheets/Foundation Template.xlsx",
  "summary": "Calculates soil bearing pressures across ULS combinations (LC1 1.25DL+1.5LL, LC2 1.0DL+1.0E, LC3 1.0DL+0.5LL+1.0E), one-way beam action shear, two-way punching shear with moment transfer (polar moment Jc and fraction gamma_v), overturning stability (FOS >= 2.0), and flexural reinforcement detailing for reinforced concrete spread footings per CAN/CSA-A23.3 and NBCC Part 4.",
  "readiness": "Page proposal",
  "applicationImage": {
    "src": "/images/linkoteq-modules/spread-footing-design-template-application.svg",
    "alt": "Spread Footing Design Template Application Artwork",
    "caption": "Engineering schematic of reinforced concrete spread footing designed per CAN/CSA-A23.3 and NBCC Part 4.",
    "width": 1200,
    "height": 675
  },
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Spread Footing Design Template (Foundation Template.xlsx)",
    "sourceUrl": "/learning/workbooks/spread-footing-design-template",
    "referenceUrl": "/learning/workbooks/spread-footing-design-template",
    "version": "1.0.0",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CAN/CSA-A23.3-94 / CSA A23.3-04 & NBCC",
    "clauses": "CSA A23.3 Clause 15 (Footings), Clause 13.4.4 (Punching shear), Clause 13.4.5 (Moment transfer), Clause 11.3 (One-way shear), Clause 12.2 & 12.3 (Development lengths), NBCC Part 4 (Load combinations)",
    "units": "Metric: kN, kN·m, m, mm, kPa, MPa",
    "assumptions": [
      "Rigid footing behavior with linear or planar soil bearing reaction distribution.",
      "Soil overburden and footing self-weight included as dead load in gross bearing and overturning resistance.",
      "Critical section for one-way shear located at distance d from pier faces per CSA A23.3 Clause 11.3.",
      "Critical perimeter for two-way punching shear located at distance d/2 from pier faces per Clause 13.4.4.",
      "Unbalanced moment transfer by eccentric shear stress fraction gamma_v per Clause 13.4.5."
    ],
    "limitations": [
      "Footing is assumed symmetric about the y-axis (pier centered along y); eccentricities along x are handled via parallel axis theorem.",
      "Soil bearing capacity is assumed uniform under concentric axial load; gross pressures must remain positive (no uplift).",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction."
    ],
    "validation": "Benchmark-Validated",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 7,
      "source": "Foundation Template.xlsx (Sheet 2 Federal Judicial Court/02111 & Sheet 1 Benchmark 1)",
      "expected": "Benchmark 2 (4.0x6.0m, P_DL=1000kN, P_LL=200kN, Mx=-500kNm, My=100kNm): Af = 24.0 m², d = 535.5 mm, q_over = 30.4 kPa, LC1 q_gross = 102.58 kPa, LC2 edges [51.23, 82.48, 78.32, 65.82] kPa, LC2 FOS edge 2 = 8.38, edge 3 = 34.59, one-way Vf = 765.8 kN ≤ Vc = 1191.9 kN, punching b0 = 5642 mm, vc = 1.315 MPa, Vr = 3971.6 kN, Vf = 1422.5 kN, combined Vf = 1498.0 kN, flexure Mx = 1582.3 kNm -> 33 No. 20 @ 118 mm c/c, My = 511.6 kNm -> 24 No. 20 @ 246 mm c/c, ld = 520 mm (no hooks req).",
      "actual": "All 7 native Node tests passed; exact analytical parity verified for soil bearing pressures, overturning stability, one-way and punching shear resistances, moment transfer, flexural reinforcement, and development lengths.",
      "tolerance": "1e-3 scaled relative/absolute tolerance",
      "engineBlobSha": "38e33f45fd843aba9bcd22dcedecdf82b2d07145",
      "status": "Node v22.23.5: 7/7 PASS.",
      "untested": "High groundwater uplift buoyant reduction, deep frost heave protection, and non-linear subgrade reaction finite element modeling.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/spread-footing-design-template.md"
    }
  }
},
{
  "slug": "concrete-wall-pier-cracking-example",
  "title": "Concrete Wall Pier Cracking Example — CAN/CSA A23.3 & NBCC Preview",
  "category": "Concrete",
  "sourceWorkbook": "Excell Spreadsheets/From Joseph/Example pier cracking.xls",
  "summary": "Calculates in-plane flexural and axial stiffness modifiers (Ie/Ig and Ae/Ag) for cracked reinforced concrete wall piers per CAN/CSA-A23.3 Eqn 3.3 and MCFT tension softening for ETABS finite element building models.",
  "readiness": "Page proposal",
  "applicationImage": {
    "src": "/images/linkoteq-modules/concrete-wall-pier-cracking-example-application.svg",
    "alt": "Concrete Wall Pier Cracking Example Application Artwork",
    "caption": "Engineering schematic of high-rise concrete shear wall pier cracking analysis per CAN/CSA-A23.3 and NBCC Part 4.",
    "width": 1200,
    "height": 675
  },
  "identity": {
    "sourceType": "Excel",
    "sourceName": "Concrete Wall Pier Cracking Example (Example pier cracking.xls)",
    "sourceUrl": "/learning/workbooks/concrete-wall-pier-cracking-example",
    "referenceUrl": "/learning/workbooks/concrete-wall-pier-cracking-example",
    "version": "1.0.0",
    "sourceCommit": "",
    "license": "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
    "licenseUrl": "",
    "standard": "CAN/CSA-A23.3-94 / CSA A23.3-04 & NBCC",
    "clauses": "CAN/CSA-A23.3 Clause 8.6.2.2 (Ec), Clause 8.6.4 (fcr), Eqn 3.3 (Cracked flexural stiffness), MCFT / Vecchio-Collins (Tensile strain softening), NBCC Part 4 (Lateral drift & stability)",
    "units": "Metric: kN, kN·m, mm, MPa, kg/m³",
    "assumptions": [
      "In-plane rectangular shear wall pier under combined axial load P and overturning moment M.",
      "Compression cracking governed by CSA A23.3 Eqn 3.3 flexural cracking parameter term1 and compression interaction boundary term2.",
      "Net tension cracking governed by sectional curvature demand phi and MCFT / Vecchio-Collins tensile strain softening formulation.",
      "ETABS shell property modifiers assigned to m22 (major bending), f22 (vertical axial membrane), and f12 (in-plane shear)."
    ],
    "limitations": [
      "Applies to in-plane structural wall piers; out-of-plane plate bending and twisting stiffness use CSA A23.3 recommended nominal factors (0.25).",
      "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction."
    ],
    "validation": "Benchmark-Validated",
    "lastValidation": "2026-12-25",
    "evidence": {
      "testCount": 10,
      "source": "Example pier cracking.xls (Sheet W202 Pier 202 ETABS Lessons, Agha Hasan, Yolles Partnership Inc.)",
      "expected": "Benchmark 1 (45TH Storey LC 1): Lw=1300mm, h=400mm, P=-746kN, M=17930kNm, f'c=40MPa -> e/Lw=18.4883, term1=0.270001, Ie/Ig=0.270001, Ae/Ag=1.0000; Benchmark 6 (45TH Storey LC 6 net tension): P=+23kN, M=8.26kNm, phi=0.025 -> Ie/Ig=0.157300, ecc=0.001542 millistrain, Ae/Ag=0.532452.",
      "actual": "All 10 native Node tests passed; exact analytical parity verified against Yolles Partnership Pier 202 workbook across compression, tension, and uncracked benchmark load cases.",
      "tolerance": "1e-4 relative/absolute tolerance",
      "engineBlobSha": "d5be3d53fa40357b239e2f998ce0ee68e9956a16",
      "status": "Node v22.23.5: 10/10 PASS.",
      "untested": "Non-linear cyclic shear-friction degradation, dynamic hysteretic pinching, and boundary element confinement detailing under CSA A23.3 Cl 21.5.",
      "contractUrl": "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-wall-pier-cracking-example.md"
    }
  }
},
  {
    slug: "i-section-with-inverted-tee-properties",
    title: "I-Section with Inverted Tee Properties — CAN/CSA S16 Preview",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/I-SECTION AND INVERTED T SECTION.xls",
    summary: "Calculates built-up section properties, elastic/factored moment capacities, interface horizontal shear flow (q = Vf*Q/Ix), and intermittent weld sizing for wide-flange beams reinforced with an inverted structural tee per CAN/CSA S16.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/i-section-with-inverted-tee-properties-application.svg",
      alt: "I-Section with Inverted Tee Properties Application Artwork",
      caption: "Engineering schematic of built-up steel I-beam with welded inverted tee, illustrating composite neutral axis shift and CSA S16 intermittent stitch weld sizing.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties I and inverted T sections (I-SECTION AND INVERTED T SECTION.xls)",
      sourceUrl: "/learning/workbooks/i-section-with-inverted-tee-properties",
      referenceUrl: "/learning/workbooks/i-section-with-inverted-tee-properties",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
      clauses: "CAN/CSA S16 Clause 13.5 & 13.6 (Flexural resistance), Clause 13.8 & 18 (Horizontal shear flow q = Vf*Q/Ix), Clause 13.13 (Intermittent stitch welds), CSA W59 (Fillet weld resistance vr = 0.153*D kN/mm)",
      units: "Metric: kN, kN·m, mm, mm², 10⁶ mm⁴, 10³ mm³, MPa, kN/m",
      assumptions: [
        "Fully laterally supported built-up member with vertical axis of symmetry (Y-Y) passing through webs of both base beam and tee.",
        "Linear elastic strain distribution across combined depth with complete composite interaction at interface.",
        "Interface horizontal shear transferred by double longitudinal fillet welds (one on each side of the tee stem).",
        "End weld length designed to develop the full tensile yield capacity of the attached tee section (Tr = phi * A2 * Fy)."
      ],
      limitations: [
        "Applies to flexure in the plane of the web; for unbraced spans exceeding Lu, lateral-torsional buckling per CSA S16 Clause 13.6 must be evaluated.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 9,
        source: "I-SECTION AND INVERTED T SECTION.xls (Sheet I-Sect + T, Joseph Fu / Chad Urbshott / S. Smith, Yolles Partnership Inc.)",
        expected: "Benchmark 1 (W610x125 + WT305x50.5, Vf=500kN): h=914mm, A=22380mm², yb=454.43mm, Ix=2337.35×10⁶mm⁴, Sxt=5085.90×10³mm³, Sxb=5143.52×10³mm³, Iy=54.0×10⁶mm⁴, Mrx=1602.06kNm, Q=2441831mm³, q=0.5224kN/mm, L_end=1111.76mm -> 1125mm, Lw@300mm=85.35mm -> 100mm.",
        actual: "All 9 native Node tests passed; exact analytical parity verified against 7 Halcrow Yolles workbook benchmarks across shear demands Vf = 500 to 1000 kN.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "145329c754b1d6bfd74e3ce8d7d4581700d5410f",
        status: "Node v22.23.5: 9/9 PASS.",
        untested: "Cyclic fatigue under moving crane wheel wheelpoint loads and non-uniform pre-stress under partial retrofitting.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/i-section-with-inverted-tee-properties.md"
      }
    }
  },
  {
    slug: "hollow-steel-section-properties-and-capacities",
    title: "Hollow Steel Section Properties and Capacities — CAN/CSA S16 Preview",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/HOLLOW-SECTION.xls",
    summary: "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compressive resistance (Cr), and dual-web shear capacities for hollow structural sections and built-up box girders.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/hollow-steel-section-properties-and-capacities-application.svg",
      alt: "Hollow Steel Section Properties and Capacities Application Artwork",
      caption: "Engineering schematic of structural hollow steel box section, illustrating CSA S16 section classification, major/minor inertia, Bredt torsional constant, column buckling, and dual-web shear resistance.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties/Capacities of Hollow Sections (HOLLOW-SECTION.xls)",
      sourceUrl: "/learning/workbooks/hollow-steel-section-properties-and-capacities",
      referenceUrl: "/learning/workbooks/hollow-steel-section-properties-and-capacities",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
      clauses: "Clause 11 (Width-to-thickness limits & section classification), Clause 13.3 (Factored compression Cr), Clause 13.5 & 13.6 (Factored moment Mrx & LTB moment Mu with Cw = 0), Clause 13.4.1.3 & 13.4.1.4 (Dual-web shear resistances Vr,end & Vr,int)",
      units: "Metric: kN, kN·m, mm, mm², 10⁶ mm⁴, 10³ mm³, MPa, kN/m, kg/m",
      assumptions: [
        "Closed prismatic rectangular hollow section or built-up steel box section with dual vertical webs.",
        "Section classification evaluated per CAN/CSA S16 Clause 11 for flange under uniform compression and webs under combined flexure and axial load.",
        "St. Venant torsional constant J evaluated using Bredt's thin-walled single-cell formula; warping constant Cw is zero.",
        "Dual-web shear design distinguishes between end panels without tension field action (Ft = 0) and interior panels with tension field action."
      ],
      limitations: [
        "Applies to doubly symmetric rectangular hollow sections; for Class 4 slender sections, effective width/modulus reduction per CSA S16 Clause 13.5 is required.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 9,
        source: "HOLLOW-SECTION.xls (Sheet HSS_SECT, S. Smith / D. Tong / Joseph Fu, Yolles Partnership Inc.)",
        expected: "Benchmark 1 (HSS 305x203x12.7mm, Fy=350MPa): A=12258mm², Wt=0.944kN/m, Ix=156.33×10⁶mm⁴, Sx=1025.78×10³mm³, Iy=82.24×10⁶mm⁴, J=162967×10³mm⁴, Mp=437.33kNm, My=359.02kNm, Mu=18053.5kNm, Mrx=393.60kNm, Cr=3621.89kN, Vr=1475.42kN.",
        actual: "All 9 native Node tests passed; exact analytical parity verified against 4 Halcrow Yolles workbook benchmarks across standard, heavy box, and box girder geometries.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "c90721b0ea7bd15895d284127f973f3cdde51e96",
        status: "Node v22.23.5: 9/9 PASS.",
        untested: "Class 4 post-buckling effective width iterative iterations and localized web crippling under concentrated bearing loads.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/hollow-steel-section-properties-and-capacities.md"
      }
    }
  },
  {
    slug: "steel-i-section-properties-and-capacities",
    title: "Steel I-Section Properties and Capacities — CAN/CSA S16 Preview",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/I-SECTION.xls",
    summary: "Calculates cross-sectional properties, CAN/CSA S16 section classification, flexural resistance (Mrx), axial compressive resistance (Cr), and shear capacities for hot-rolled wide-flange shapes and welded plate girders.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/steel-i-section-properties-and-capacities-application.svg",
      alt: "Steel I-Section Properties and Capacities Application Artwork",
      caption: "Engineering schematic of structural hot-rolled and welded steel I-sections, illustrating CSA S16 section classification, flexural resistance, column buckling, and shear resistance.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties/Capacities of I-Sections (I-SECTION.xls)",
      sourceUrl: "/learning/workbooks/steel-i-section-properties-and-capacities",
      referenceUrl: "/learning/workbooks/steel-i-section-properties-and-capacities",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
      clauses: "Clause 11 (Width-to-thickness limits & section classification), Clause 13.3 (Factored compression Cr), Clause 13.5 & 13.6 (Factored moment Mrx & LTB moment Mu with Cw and J), Clause 13.4.1 (Factored web shear resistances Vr,end & Vr,int)",
      units: "Metric: kN, kN·m, mm, mm², 10⁶ mm⁴, 10³ mm³, 10⁹ mm⁶, MPa, kN/m, kg/m",
      assumptions: [
        "Doubly symmetric structural steel I-section (hot-rolled W/S/M shapes or welded wide-flange girders).",
        "Section classification evaluated per CAN/CSA S16 Clause 11 for flange unstiffened compression element and web under combined flexure and axial load.",
        "Elastic lateral-torsional buckling moment Mu accounts for both St. Venant torsion J and flange warping Cw.",
        "Web shear resistance evaluated for end panels without tension field action and internal panels with tension field action."
      ],
      limitations: [
        "Applies to doubly symmetric I-sections; for monosymmetric sections refer to the asymmetric I-section module.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 9,
        source: "I-SECTION.xls (Sheet I-Sect, Chad Urbshott / S. Smith / NP / Joseph Fu, Yolles Partnership Inc.)",
        expected: "Benchmark 1 (W310x129, Fy=300MPa): A=16315.7mm², Wt=1.256kN/m, Ix=304.19×10⁶mm⁴, Sx=1913.1×10³mm³, Iy=100.37×10⁶mm⁴, J=2002.4×10³mm⁴, Cw=2219.3×10⁹mm⁶, Mp=641.36kNm, My=573.94kNm, Mu=1615.71kNm, Mrx=577.22kNm, Cr=3216.21kN, Vr=742.35kN.",
        actual: "All 9 native Node tests passed; exact analytical parity verified against 5 Halcrow Yolles workbook benchmarks across standard W, heavy W, welded WWF, and fabricated airport plate girders.",
        tolerance: "2e-4 relative tolerance",
        engineBlobSha: "43bb5914b28327465c796e6d266dbe464906590a",
        status: "Node v22.23.5: 9/9 PASS.",
        untested: "Class 4 slender web post-buckling effective section modulus iterations and web crippling under concentrated point loads.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/steel-i-section-properties-and-capacities.md"
      }
    }
  },
  {
    slug: "i-section-with-top-and-bottom-cover-plates",
    title: "I-Section with Top and Bottom Cover Plates — CAN/CSA S16 Preview",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/PLATED-I-SECTION-TOPANDBOTTOM.xls",
    summary: "Calculates cross-sectional properties, CAN/CSA S16 section classification, multi-material plastic modulus Zx, factored moment resistance Mrx, web shear capacities, interface horizontal shear flows, and intermittent weld schedules for I-sections with top and bottom cover plates.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/i-section-with-top-and-bottom-cover-plates-application.svg",
      alt: "I-Section with Top and Bottom Cover Plates Application Artwork",
      caption: "Engineering schematic of wide-flange steel beam reinforced with top and bottom cover plates, illustrating CNA/PNA shifts, interface horizontal shear flow, and CSA S16 fillet weld detailing.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties Plated I Sections Top and Bottom (PLATED-I-SECTION-TOPANDBOTTOM.xls)",
      sourceUrl: "/learning/workbooks/i-section-with-top-and-bottom-cover-plates",
      referenceUrl: "/learning/workbooks/i-section-with-top-and-bottom-cover-plates",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
      clauses: "Clause 11 (Width-to-thickness limits & section classification), Clause 13.5 & 13.6 (Factored moment Mrx, multi-material Mp & My, LTB moment Mu with Cw and J), Clause 13.4.1 (Factored web shear resistances Vr,end & Vr,int), Clause 13.13.2.2 (Fillet weld shear resistance under horizontal shear flow q = Vf*Q/Ix), Clause 19 (Built-up member stitch weld detailing)",
      units: "Metric: kN, kN·m, mm, mm², 10⁶ mm⁴, 10³ mm³, 10⁹ mm⁶, MPa, kN/mm, kg/m",
      assumptions: [
        "Base beam is hot-rolled wide flange or welded plate girder with rectangular cover plates attached to top, bottom, or both flanges.",
        "Neutral axes CNA (elastic) and PNA (plastic) are tracked independently using Halcrow Yolles 5-layer slicing.",
        "Multi-material yield moments account for distinct steel grades between base beam (Fyb) and plates (Fyp).",
        "Fillet welds designed for longitudinal shear flow q = Vf*Q/Ix with end development length Lend for full plate force transfer."
      ],
      limitations: [
        "Applies to I-sections with rectangular cover plates; for inverted tee reinforcement refer to i-section-with-inverted-tee-properties.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 9,
        source: "PLATED-I-SECTION-TOPANDBOTTOM.xls (Halcrow Yolles / Joseph Fu / C. Urbshott / KAT, Project T02N600)",
        expected: "Benchmark 1 (W200x27 + 2x 150x10 plates): Atot=6390mm², Ix=61.14×10⁶mm⁴, Zx=617.609×10³mm³, Mrx=179.31kNm, q=2.662kN/mm, Lend=225mm, L300=450mm.",
        actual: "All 9 native Node tests passed; 100% exact parity verified across all 6 Halcrow Yolles workbook benchmarks (BM1 through BM6) with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "74b648e23ba49e8705e36fe7128e7dd11f3030ec",
        status: "Node v22.23.5: 9/9 PASS.",
        untested: "Cover plate termination fatigue category E/E' cyclic range stress checks and Class 4 slender web post-buckling effective section reductions.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/i-section-with-top-and-bottom-cover-plates.md"
      }
    }
  },
  {
    slug: "plated-i-section-properties-and-flexural-capacity",
    title: "Plated I-Section Properties and Flexural Capacity — CAN/CSA S16 Preview",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/PLATED-I-SECTION.xls",
    summary: "Calculates cross-sectional properties, CAN/CSA S16 section classification, multi-material plastic modulus Zx, factored moment resistance Mrx, web shear capacities, interface horizontal shear flows, and intermittent weld schedules for I-sections with four internal cover plates.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/plated-i-section-properties-and-flexural-capacity-application.svg",
      alt: "Plated I-Section Properties and Flexural Capacity Application Artwork",
      caption: "Engineering schematic of wide-flange steel beam reinforced with four internal cover plates, showing double symmetry, longitudinal shear flow q = Vf Q / Ix, and CSA S16 intermittent stitch and end development fillet weld detailing.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties Plated I Sections (PLATED-I-SECTION.xls)",
      sourceUrl: "/learning/workbooks/plated-i-section-properties-and-flexural-capacity",
      referenceUrl: "/learning/workbooks/plated-i-section-properties-and-flexural-capacity",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16:19 & CSA S16.1-94",
      clauses: "Clause 11 (Width-to-thickness limits & section classification), Clause 13.5 & 13.6 (Factored moment Mrx, multi-material Mp & My, LTB moment Mu with Cw and J), Clause 13.4.1 (Factored web shear resistances Vr,end & Vr,int), Clause 13.13 (Fillet weld shear resistance under horizontal shear flow q = Vf*Q/Ix), Clause 19 (Built-up member stitch weld detailing)",
      units: "Metric: kN, kN·m, mm, mm², 10⁶ mm⁴, 10³ mm³, 10⁹ mm⁶, MPa, kN/mm, kg/m",
      assumptions: [
        "Base beam is hot-rolled wide flange (W, S, M) or welded plate girder (WWF) reinforced with four internal rectangular plates inside the flanges.",
        "Doubly symmetric cross-section preserves CNA and PNA at exact mid-depth (d/2) with zero vertical neutral axis shift.",
        "Total section depth Dtot = d remains unchanged, maintaining architectural and service clearances.",
        "Multi-material yield moments account for distinct steel grades between base beam (Fyb) and plates (Fyp).",
        "Fillet welds designed for longitudinal shear flow q = Vf*Q/Ix with end development length Lend for full plate force transfer."
      ],
      limitations: [
        "Applies to I-sections with four internal flange reinforcing plates; for external cover plates refer to i-section-with-top-and-bottom-cover-plates.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 8,
        source: "PLATED-I-SECTION.xls (Halcrow Yolles / Joseph Fu / CEU / KAT, Project T02N600)",
        expected: "Benchmark 1 (W610X341 + 4x 80x30 plates): Atot=53039.5mm², Ix=3880.00×10⁶mm⁴, Zx=13632.8×10³mm³, Mrx=4294.32kNm, q=0.1848kN/mm, Lend=425mm, L300=50mm.",
        actual: "All 8 native Node tests passed; 100% exact parity verified across all 5 Halcrow Yolles workbook benchmarks (BM1 through BM5) with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "3d4f8bb88a0cb8f50ead6126b8421e540d977c02",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Cover plate termination fatigue category E/E' cyclic range stress checks and Class 4 slender web post-buckling effective section reductions.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/plated-i-section-properties-and-flexural-capacity.md"
      }
    }
  },
  {
    slug: "wind-acceleration-by-simiu-miyata",
    title: "Wind Acceleration by Simiu & Miyata",
    category: "Loads",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/Simiu Miyata.xls",
    summary: "Calculates along-wind buffeting, across-wind vortex shedding, and torsional accelerations and rotational velocities for high-rise buildings per Simiu & Miyata (2006) and ASCE 7 dynamic procedures.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/wind-acceleration-by-simiu-miyata-application.svg",
      alt: "Wind Acceleration by Simiu & Miyata Application Artwork",
      caption: "Engineering schematic of tall building wind dynamics under along-wind turbulence, across-wind vortex shedding, and torsional buffeting per Simiu & Miyata (2006).",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Wind Acceleration Calculation (Simiu Miyata.xls)",
      sourceUrl: "/learning/workbooks/wind-acceleration-by-simiu-miyata",
      referenceUrl: "/learning/workbooks/wind-acceleration-by-simiu-miyata",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "Simiu & Miyata (2006) / ASCE 7",
      clauses: "Simiu & Miyata 'Design of Buildings and Bridges for Wind' (2006) Chapters 5 & 6 (Along-Wind, Across-Wind, and Torsional Acceleration and Dynamic Response of Tall Buildings); ASCE 7 Section 26.11 & Chapter 31 Dynamic Procedures; ISO 6897 / ISO 10137 occupant comfort criteria",
      units: "Metric: m, m/s, m/s², kg, kg/m³, Hz, milli-g, milli-rad/s, milli-rad/s², kN·m",
      assumptions: [
        "Atmospheric boundary layer mean hourly wind velocity scales logarithmically with height H and surface roughness zo.",
        "Along-wind resonant acceleration derived from longitudinal turbulence spectrum, modal mass M1, and drag CD.",
        "Across-wind peak response derived from Simiu & Miyata empirical vortex shedding formulations with power p=3.3.",
        "Torsional acceleration aT and velocities Vt(10) and Vt(1) derived from RMS aerodynamic twisting moment Trms.",
        "Translational corner acceleration combined with 0.80 coincidence factor against residential (15-18 milli-g) and commercial (20-30 milli-g) occupant comfort criteria."
      ],
      limitations: [
        "Applies to rectangular prismatic buildings with uncoupled translational and torsional modes.",
        "Development Preview; boundary layer wind tunnel (BLWT) physical testing required for final design of complex aerodynamic forms."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 8,
        source: "Simiu Miyata.xls (Joseph Fu / GFG / AH, Mar 2008)",
        expected: "Baseline Benchmark (240 m tower, open terrain zo=0.02 m, V10=24.6 m/s): V(H)=37.18 m/s, Dir 1 a1=2.23 milli-g, a2=11.05 milli-g, comb=14.01 milli-g, Dir 2 comb=16.99 milli-g, Vt(10)=1.62 milli-rad/s.",
        actual: "All 8 native Node tests passed; 100% exact analytical parity verified against Joseph Fu / GFG / AH workbook benchmarks with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "c77f67f0fbd44cb0e442cac49d01398aa51ab426",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Coupled 3D eccentric modal state-space interactions and complex aerodynamic setbacks.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/wind-acceleration-by-simiu-miyata.md"
      }
    }
  },
  {
    slug: "nbc-2005-wind-uplift-june-archive",
    title: "NBC 2005 Wind Uplift (June Archive)",
    category: "Loads",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/Storage--windUPlift-Tornado Wind--June28.xls",
    summary: "Formulates NBC 2005 low-rise building primary structural wind loads (Part 4, Section 4.1.7 and Commentary I Sentences 26–28, Figure I-7) and roof cladding uplift wind pressures (Figure I-9).",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/nbc-2005-wind-uplift-june-archive-application.svg",
      alt: "NBC 2005 Wind Uplift Application Artwork",
      caption: "Engineering schematic of low-rise building primary structural wind load distribution and roof cladding uplift zones per NBC 2005 Commentary I.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Storage Wind Uplift Tornado Wind (Storage--windUPlift-Tornado Wind--June28.xls)",
      sourceUrl: "/learning/workbooks/nbc-2005-wind-uplift-june-archive",
      referenceUrl: "/learning/workbooks/nbc-2005-wind-uplift-june-archive",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "NBC 2005 (Part 4, Section 4.1.7)",
      clauses: "NBC 2005 Subsection 4.1.7.1, Commentary I Sentences 26–28, Figure I-7 (Primary Actions on Low-Rise Buildings Cases A & B), and Figure I-9 (Cladding and Secondary Structural Members CpCg Curves)",
      units: "Metric: kPa, m, m², deg, kN",
      assumptions: [
        "Low-rise building with height-to-width ratio H/B <= 2.0 or H <= 20 m per NBC 2005 Part 4.",
        "Primary structural wind pressures evaluated using Figure I-7 external peak pressure coefficients (CpCg) for load cases A and B (windward/leeward walls, roof edge, and interior roof surfaces).",
        "Cladding and secondary member roof uplift pressures evaluated using Figure I-9 log-linear CpCg curves across tributary areas (1 to 100 m²) for corner zones (Zone 3 and 3o), edge strip (Zone 2), and interior field (Zone 1).",
        "Exposure factor Ce computed using NBC boundary layer power laws for Open (0.90*(H/10)^0.28), Rough (0.70*(H/12)^0.50), and Intermediate/Mixed terrain."
      ],
      limitations: [
        "Applies to low-rise buildings; tall or dynamically sensitive flexible structures require the Dynamic Procedure per Commentary I Sentence 29.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-26",
      evidence: {
        testCount: 8,
        source: "Storage--windUPlift-Tornado Wind--June28.xls (Joseph Fu / BH / RBC Data Centre T094019)",
        expected: "Benchmark 1 (RBC Data Centre T094019: q=0.48 kPa, Iw=1.25, Ce=0.936411, qeff=0.561847 kPa): primary Case A windward end +0.646124 kPa, roof edge end -1.123693 kPa, leeward end -0.561847 kPa; Benchmark 2 (Storage Tornado: q=3.35 kPa, Iw=1.0, Ce=0.90, qeff=3.015 kPa): Zone 2 P=-6.792568 kPa, Zone 3 P=-12.096132 kPa, Zone 3o P=-11.480710 kPa, Zone 1 P=-4.5225 kPa.",
        actual: "All 8 native Node tests passed; 100% exact parity verified across all 3 workbook benchmarks (BM1 through BM3) with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "84f88ab05dff2f378864936bdc0e747c70454647",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Curved barrel vaults, dominant internal openings with internal pressure coefficient Cpi > 0, and boundary layer wind tunnel (BLWT) physical test comparison.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/nbc-2005-wind-uplift-june-archive.md"
      }
    }
  },
  {
    slug: "steel-tee-section-properties",
    title: "Steel Tee Section Properties",
    category: "Steel",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/T-SECTION.xls",
    summary: "Calculates cross-sectional geometric properties, elastic and plastic section moduli (Ix, Iy, Zx, Zy, Cw, J), and CAN/CSA S16 section classification for structural steel tee sections.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/steel-tee-section-properties-application.svg",
      alt: "Steel Tee Section Properties Application Artwork",
      caption: "Engineering schematic of structural steel tee section cross-sectional properties, neutral axes, and CAN/CSA S16 classification.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Properties of Tee Sections (T-SECTION.xls)",
      sourceUrl: "/learning/workbooks/steel-tee-section-properties",
      referenceUrl: "/learning/workbooks/steel-tee-section-properties",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CSA S16.1-94 / CAN/CSA S16:19",
      clauses: "CSA S16.1-94 Clause 11, Clause 13; CAN/CSA S16:19 Clause 11 (Section Classification) and Clause 13.5 (Flexural Members)",
      units: "Metric: mm, mm², mm³, mm⁴, mm⁶, kN/m, MPa, kN·m",
      assumptions: [
        "Homogeneous isotropic structural steel member with linear elastic and rigid-plastic material response.",
        "Section is composed of two flat rectangular plates (flange and stem) with sharp corners; fillet radii omitted per baseline spreadsheet conventions.",
        "Major axis (x-x) passes through the centroid parallel to the flange plate; minor axis (y-y) lies on the stem centerline of symmetry.",
        "Plastic section modulus Zx evaluated across two equal-area zones assuming fully yielded stress distribution (tensile and compressive yield stress = Fy).",
        "Section classification evaluated per CAN/CSA S16:19 Table 2 and Clause 11 limits."
      ],
      limitations: [
        "Calculations reflect cross-sectional geometric and local classification limits; member lateral-torsional buckling (LTB) and web local crippling must be evaluated separately.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review and verification required prior to structural fabrication or construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "T-SECTION.xls (Joseph Fu / Halcrow Yolles / Yolles Partnership Inc.)",
        expected: "Benchmark 1 (C2 tall slim tee: b=120, t=8, d=440, w=5): A=3120 mm², y=283.692 mm, Ix=65.765 10⁶ mm⁴, Sxt=420.740 10³ mm³, Sxb=231.817 10³ mm³, rx=145.184 mm, x'=312.0 mm, Zx=398.400 10³ mm³, Iy=1.1565 10⁶ mm⁴, Sy=19.275 10³ mm³, ry=19.253 mm, Zy=31.500 10³ mm³, J=38.480 10³ mm⁴, Cw=293.928 10⁶ mm⁶; Benchmark 2 (C3 heavy flange/web tee: b=120, t=16, d=440, w=10): A=6160 mm², y=280.571 mm, Ix=127.525 10⁶ mm⁴, Zx=779.680 10³ mm³; Benchmark 3 (C4 wide flange shallow tee: b=300, t=10, d=200, w=20): A=6800 mm², y=139.118 mm, Ix=28.221 10⁶ mm⁴, Zx=368.000 10³ mm³.",
        actual: "All 8 native Node tests passed; 100% exact parity verified across all 3 Halcrow Yolles benchmarks (BM1 through BM3) and CISC WT geometry (BM4) with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "5a0d268ee39cec8a9e3fbbe58cd9efc87706f257",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Root fillet radius transition stress concentration, member lateral-torsional buckling (LTB), and combined axial-flexural interaction P-M curves.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/steel-tee-section-properties.md"
      }
    }
  },
  {
    slug: "roof-snow-drifts-at-canopies-and-equipment",
    title: "Roof Snow Drifts at Canopies and Equipment",
    category: "Loads",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/snow drifting at canopy.xls",
    summary: "Calculates multi-level roof step drifts, canopy accumulations, and rooftop equipment obstruction snow load distributions per NBCC 2005 Commentary G.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment-application.svg",
      alt: "Roof Snow Drifts at Canopies and Equipment Application Artwork",
      caption: "Engineering schematic of multi-level roof steps, canopy drifts, and equipment obstruction snow distributions per NBCC 2005 Commentary G.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Snow Accumulation Design Aid (snow drifting at canopy.xls)",
      sourceUrl: "/learning/workbooks/roof-snow-drifts-at-canopies-and-equipment",
      referenceUrl: "/learning/workbooks/roof-snow-drifts-at-canopies-and-equipment",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "NBCC 2005",
      clauses: "NBCC 2005 Subsection 4.1.6; Commentary G Paragraphs 38, 41, 42; Figures H-4 and H-6",
      units: "Metric: m, m², kPa, kN/m³, deg",
      assumptions: [
        "Snow load formulations follow NBCC 2005 Part 4.1.6 and User's Guide Commentary G (Figures H-4 and H-6).",
        "Nominal snow density assumed as 3.0 kN/m³ per Commentary G Paragraph 34 unless project-specific density is provided.",
        "Rain load Sr is combined with snow load per Clause 4.1.6.2 and capped at Ss(Cb·Cw·Cs·Ca)."
      ],
      limitations: [
        "Applicable to multi-level steps, canopies, and rectangular obstructions; curved or complex roofs require wind tunnel test procedures.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "snow drifting at canopy.xls (Joseph Fu / Halcrow Yolles / Yolles Partnership Inc.)",
        expected: "Benchmark 1 (RBC Parapet): Ca(0)=2.3253, xd=3.0m, S(0)=2.129 kPa; Benchmark 2 (Canada Post Canopy): Ca(0)=5.8140, xd=6.21m, S(0)=4.900 kPa; Benchmark 3 (RTU): Ca(0)=2.3256, xd=1.71m, S(0)=2.200 kPa; Benchmark 4 (Condenser): Ca(0)=2.3256, xd=1.71m, S(0)=2.200 kPa.",
        actual: "All 8 native Node tests passed; 100% exact parity verified across all 4 Halcrow Yolles benchmarks (BM1 through BM4) with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "f9e50855924b94cd4a28b0a37c660d3bb0a60981",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Curved barrel vaults, dominant internal openings, and dynamic boundary layer wind tunnel (BLWT) physical model testing.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment.md"
      }
    }
  },
  {
    slug: "nbc-2005-wind-uplift-november-archive",
    title: "NBC 2005 Wind Uplift (November Archive)",
    category: "Loads",
    sourceWorkbook: "Excell Spreadsheets/From Joseph/windUPlift-Tornado Wind--NOV10 2010.xls",
    summary: "Calculates low-rise building primary structural wind loads (Part 4, Section 4.1.7 and Commentary I Sentences 26–28, Figure I-7), internal cavity dynamics (Sentence 22), and roof cladding uplift wind pressures (Figure I-9).",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/nbc-2005-wind-uplift-november-archive-application.svg",
      alt: "NBC 2005 Wind Uplift Application Artwork",
      caption: "Engineering schematic of low-rise building primary wind load distribution, internal cavity dynamics, and roof cladding uplift zones per NBC 2005 Commentary I.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Storage Wind Uplift Tornado Wind (windUPlift-Tornado Wind--NOV10 2010.xls)",
      sourceUrl: "/learning/workbooks/nbc-2005-wind-uplift-november-archive",
      referenceUrl: "/learning/workbooks/nbc-2005-wind-uplift-november-archive",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "NBC 2005 (Part 4, Section 4.1.7)",
      clauses: "4.1.7.1, Commentary I Sentences 22, 26, 27, 28, Figures I-7, I-9, I-10",
      units: "SI (m, m2, m3, kPa, degrees)",
      assumptions: [
        "Low-rise building with H <= 20 m and B >= 2H or H/B < 1",
        "Uniform or non-uniform background envelope leakage modeled via internal pressure Categories 1, 2, or 3",
        "Flat or low-slope roof with slope alpha <= 7 deg for Figure I-9 cladding provisions"
      ],
      limitations: [
        "Applies to low-rise buildings with H <= 20 m; dynamic along-wind and across-wind procedures per Commentary I Sentence 29 apply to taller structures.",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/From Joseph/windUPlift-Tornado Wind--NOV10 2010.xls",
        expected: "Exact analytical parity across Benchmarks 1-3 (RBC Building Nov 10 baseline, Open Shed Cat 3 with Parapet, Mixed SLS Gabled)",
        actual: "All 8 native Node tests passed; 100% exact parity verified across all 3 workbook benchmarks with 0.000% error.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "0c5d8b8c1c98c36668fcf78afc39475e58ec1c1d",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Aeroelastic physical wind tunnel testing and complex curved barrel vaults.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/nbc-2005-wind-uplift-november-archive.md"
      }
    }
  },
  {
    slug: "typical-structural-design-loads-reference",
    title: "Typical Structural Design Loads Reference",
    category: "Loads",
    sourceWorkbook: "Excell Spreadsheets/Loading_sheet.xls",
    summary: "Evaluates multi-layer structural dead load schedules, occupancy live loads, composite suspended floors, cavity walls, and limit states load combinations per OBC, NBCC Part 4, CPCA, and OCBA.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/typical-structural-design-loads-reference-application.svg",
      alt: "Typical Structural Design Loads Reference Application Artwork",
      caption: "Engineering schematic of building roof assemblies, composite suspended floors, cavity block walls, and limit state load combinations per OBC, NBCC Part 4, and CPCA.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Typical Structural Design Loads (Loading_sheet.xls)",
      sourceUrl: "/learning/workbooks/typical-structural-design-loads-reference",
      referenceUrl: "/learning/workbooks/typical-structural-design-loads-reference",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "OBC 2006/2012/2024 (Part 4) & NBCC (Part 4)",
      clauses: "4.1.2, 4.1.3, 4.1.4, 4.1.5, Table 4.1.5.3, 4.1.6",
      units: "SI (kPa, kN/m, kN) & Imperial (psf, plf, kips)",
      assumptions: [
        "Linear elastic tributary load distribution",
        "Uniform dead and live load intensities across designated tributary areas",
        "Exact workbook unit conversion 1 psf = 0.048 kPa",
        "Standard building components conforming to CPCA, OCBA, Vicwest, and Coreslab catalogs"
      ],
      limitations: [
        "Unreduced occupancy live load intensities; area-based live load reductions (LLRF) apply to framing design",
        "Discrete masonry interior partitions require explicit line load modeling",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/Loading_sheet.xls (Alireza Dehghani / Giffels Associates / GEI Design Build)",
        expected: "Exact mathematical parity across Benchmarks 1-4 (0.000% error)",
        actual: "BM1 Roof 1 DL=0.47088 kPa (9.81 psf), ULS=3.2886 kPa; BM2 Roof 2 DL=0.69792 kPa (14.54 psf), ULS=4.1724 kPa; BM3 Floor DL=4.6896 kPa (97.7 psf), ULS=10.902 kPa, Pf=588.708 kN; BM4 Cavity Wall 1 DL=3.5424 kPa (73.8 psf), wf=20.82931 kN/m",
        tolerance: "1e-5 relative tolerance",
        engineBlobSha: "202500a9f05c98e2446c5273d05e9597151bdf0d",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Dynamic walking floor vibration serviceability and complex non-orthogonal framing distributions.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/typical-structural-design-loads-reference.md"
      }
    }
  },
  {
    slug: "seismic-retaining-wall-design",
    title: "Seismic Retaining Wall Design",
    category: "Foundation",
    sourceWorkbook: "Excell Spreadsheets/Mike/20180529_Retaling Wall  .xlsx",
    summary: "Evaluates pseudo-static Mononobe-Okabe seismic earth pressures, Richards-Elms displacement criterion, sliding/overturning stability, and stem flexure/shear.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/seismic-retaining-wall-design-application.svg",
      alt: "Seismic Retaining Wall Design Application Artwork",
      caption: "Engineering cross-section of cantilever retaining wall showing Mononobe-Okabe dynamic earth pressure, Richards-Elms displacement criterion, structural inertia, and stability limits.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Seismic Retaining Wall Design (20180529_Retaling Wall  .xlsx)",
      sourceUrl: "/learning/workbooks/seismic-retaining-wall-design",
      referenceUrl: "/learning/workbooks/seismic-retaining-wall-design",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CFEM 4th Ed. / AASHTO LRFD §11 / Eurocode 8 / SI 413 & SI 466",
      clauses: "CFEM Ch. 24, AASHTO 11.6.5, EN 1998-5 Annex E",
      units: "SI (m, mm, kN, kN·m, kPa, MPa, cm²/m)",
      assumptions: [
        "Planar Coulomb / Mononobe-Okabe wedge failure mechanism",
        "Cohesionless backfill soil obeying Mohr-Coulomb shear strength criterion",
        "Pseudo-static seismic acceleration representation with inertial body force F_in = W * kh",
        "Displacement-based seismic coefficient kh per Richards & Elms (1979)"
      ],
      limitations: [
        "Cohesive clayey soils (c > 0) require trial-wedge or generalized limit equilibrium analysis",
        "Extreme seismic acceleration where kh >= (1 - kv)*tan(phi - i) causes active wedge instability",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/Mike/20180529_Retaling Wall  .xlsx (Alireza Dehghani / Michael Sheinin)",
        expected: "Exact mathematical parity across Benchmarks 1-4 (0.000% error)",
        actual: "BM1 Static Ka=0.333, FS_over=6.1441, FS_slide=1.8919, q_max=41.74 kPa; Seismic kh=0.07318, theta=4.185 deg, Kae=0.3459, FS_slide=2.48; BM2 Kae=0.594135, Eae=647.01 kN, Ww=575.38 kN; BM3 kh=0.1841, theta=10.43 deg; BM4 kh=0.1016, FS_over=2.62",
        tolerance: "1e-5 relative tolerance",
        engineBlobSha: "0310d274a7d6b92f832f042f80895eec48bf5200",
        status: "Node v22.23.5: 8/8 PASS.",
        untested: "Excess hydrodynamic liquefaction pore pressures and flexible soil-structure dynamic interaction.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/seismic-retaining-wall-design.md"
      }
    }
  },
  {
    slug: "concrete-pile-in-cohesive-soil",
    title: "Concrete Pile in Cohesive Soil",
    category: "Foundation",
    sourceWorkbook: "Excell Spreadsheets/Mike/Concrete Pile Design.xlsx",
    summary: "Evaluates laterally loaded concrete pile and drilled shaft design in cohesive soil with rotation limits, frost depth, and Broms lateral capacity.",
    readiness: "Page proposal",
    applicationImage: {
      src: "/images/linkoteq-modules/concrete-pile-in-cohesive-soil-application.svg",
      alt: "Concrete Pile in Cohesive Soil Application Artwork",
      caption: "Engineering cross-section of drilled concrete shaft in cohesive soil showing frost depth inactive zone, Broms lateral resistance, and rotation limits.",
      width: 1200,
      height: 675,
    },
    identity: {
      sourceType: "Excel",
      sourceName: "Concrete Pile in Cohesive Soil (Concrete Pile Design.xlsx)",
      sourceUrl: "/learning/workbooks/concrete-pile-in-cohesive-soil",
      referenceUrl: "/learning/workbooks/concrete-pile-in-cohesive-soil",
      version: "1.0.0",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CSA S6 / CFEM 4th Ed. / Broms (1964) / CSA A23.3",
      clauses: "CSA S6 Cl. 6.6 & Annex A.3.1.1, CFEM Ch. 18 & 24, CSA A23.3 Cl. 10 & 15",
      units: "SI (m, mm, kN, kN·m, kPa, Pa, MPa)",
      assumptions: [
        "Homogeneous cohesive soil obeying undrained shear strength (c_u = Q_u / 2)",
        "Rigid pile body rotation without in-ground plastic hinge mechanism",
        "Inactive surface zone V_uls = max(F, 1.5*D) provides zero lateral resistance",
        "Service load rotation governed by semi-empirical fixed-point formula"
      ],
      limitations: [
        "Layered soils, sand strata, or high groundwater require layered p-y analysis",
        "Shaft lengths exceeding rigid boundary (55*D/Qu^(2/7)) require flexible pile analysis",
        "Development Preview; licensed Professional Engineer (P.Eng.) review required prior to structural construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 7,
        source: "Linkoteq_Excels/Excell Spreadsheets/Mike/Concrete Pile Design.xlsx (Mike Sheinin / Alireza Dehghani)",
        expected: "Exact mathematical parity across Benchmark 1 (0.000% error)",
        actual: "BM1 Psls=11.472 kN, Puls=21.306 kN, e=7.473 m, E=7.773 m, Vrot=0.60 m, Vuls=0.90 m, Lrot=2.784 m, L_embed=3.39 m, Mf=203.254 kN·m, Mr=1080 kN·m, theta(2m)=0.0114 rad; exact analytical parity verified",
        tolerance: "1e-5 relative tolerance",
        engineBlobSha: "af4e64bf55bebe83d14939a499fc6b236981a442",
        status: "Node v22.23.5: 7/7 PASS.",
        untested: "Layered stratigraphy and cyclic lateral p-y degradation under high-cycle dynamic loading.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/concrete-pile-in-cohesive-soil.md"
      }
    }
  },
  {
    slug: "csa-s16-01-steel-beam-column-design",
    applicationImage: {
      src: "/images/linkoteq-modules/csa-s16-01-steel-beam-column-design-application.svg",
      alt: "CAN/CSA S16-01 Steel Beam-Column Design Application Diagram",
      caption: "Canadian Standard CAN/CSA S16-01 Limit States Design for structural steel beam-columns under combined axial compression and biaxial bending, evaluating cross-section classification, member stability, lateral-torsional buckling, and interaction checks.",
      width: 1200,
      height: 675,
    },
    title: "CSA S16-01 Steel Beam-Column Design",
    category: "Steel",
    sourceWorkbook: "S16-01_column-beam_mp-design.2.xls",
    summary: "Calculates section classification (Class 1-4), factored axial compressive resistance Cr, lateral-torsional buckling moment resistance Mrx/Mry, moment magnification U1, and biaxial interaction ratios (Ratio A, B, C, D) per CAN/CSA S16-01.",
    readiness: "Page proposal",
    identity: {
      sourceType: "Excel",
      sourceName: "S16-01_column-beam_mp-design.2.xls",
      sourceUrl: "/learning/workbooks/csa-s16-01-steel-beam-column-design",
      referenceUrl: "/learning/workbooks/csa-s16-01-steel-beam-column-design",
      version: "Workbook catalog parity + CAN/CSA S16-01 Limit States Design alignment",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "CAN/CSA S16-01 / S16-14 / S16:19 (SI)",
      clauses: "CAN/CSA S16-01 Clause 11 & Table 1 (Classification), Clause 13.3.1 (Compressive resistance Cr, column curve n=1.34), Clause 13.5 & 13.6 (Flexural resistance Mr & LTB Mu), Clause 13.8.1-13.8.3 (Interaction ratios A, B, C, D), Clause 13.8.5 (Magnification U1 & Euler load Ce)",
      units: "SI: mm, m, kN, kN·m, MPa",
      assumptions: [
        "Structural steel member under combined factored axial compression and biaxial bending moments.",
        "Section properties conform to CISC Handbook of Steel Construction or custom user-defined open I-shapes / rectangular HSS.",
        "Column slenderness parameter evaluated using effective length factors kx and ky with unbraced lengths Lx and Ly.",
        "Moment gradient factor omega2 and equivalent moment factor omega1 conform to CSA S16-01 Clause 13.6 and Clause 13.8.5."
      ],
      limitations: [
        "Class 4 slender sections require effective width or reduced section properties per Clause 13.5(c).",
        "Severe axial compression approaching or exceeding Euler buckling loads (Cf >= Ce) triggers stability warnings.",
        "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and stamped design required prior to structural fabrication."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/S16-01_column-beam_mp-design.2.xls workbook benchmarks & CAN/CSA S16-01 published formulations",
        expected: "Benchmark 1 (W360x990 base case): Mpx = 8505.0 kNm, Mux = 249575.1 kNm, Mrx = 8718.68 kNm, Cr = 39114.61 kN, Ratio B = 0.025816, Ratio C = 0.025816, Ratio D = 0.030372; exact 0.000% parity verified.",
        actual: "All 8 native Node tests passed; exact mathematical parity verified for W360x990 workbook benchmark, heavy biaxial interaction, W310x97 strict phi*Mp capping, HSS203x203x13 LTB immunity, slenderness 200 threshold, sway frame vs braced frame, section classification, and input boundary validation.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "66af9e25510e6c8d3400a2286ed9b6610f32459b",
        status: "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
        untested: "Licensed CAN/CSA S16 standard text audit, provincial building code amendments, and physical cyclic testing.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/csa-s16-01-steel-beam-column-design.md"
      }
    }
  },
  {
    slug: "slab-on-grade-analysis-archive-2",
    applicationImage: {
      src: "/images/linkoteq-modules/slab-on-grade-analysis-archive-2-application.svg",
      alt: "Slab-on-Grade Analysis Application Diagram",
      caption: "Concrete slab-on-grade analysis under concentrated wheel/post loading, dowel joint shear transfer, continuous wall line loads, and uniform warehouse storage loading on Winkler elastic subgrade.",
      width: 1200,
      height: 675,
    },
    title: "Slab-on-Grade Analysis (Archive 2)",
    category: "Concrete",
    sourceWorkbook: "GRDSLAB.xls",
    summary: "Calculates concrete slab-on-grade flexural, surface bearing, and punching shear stresses under concentrated post/wheel loads, subgrade drag shrinkage steel, dowel bar joint load transfer, continuous wall loads, and stationary uniform live loads per ACI 360R, PCA IS195.01D, and US Army TM 5-809-12.",
    readiness: "Page proposal",
    identity: {
      sourceType: "Excel",
      sourceName: "GRDSLAB.xls",
      sourceUrl: "/learning/workbooks/slab-on-grade-analysis-archive-2",
      referenceUrl: "/learning/workbooks/slab-on-grade-analysis-archive-2",
      version: "Workbook catalog parity + ACI 360R / PCA IS195.01D / US Army TM 5-809-12 alignment",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "ACI 360R-06 / ACI 360R-10 / PCA IS195.01D / US Army TM 5-809-12 / Hetényi",
      clauses: "ACI 360R Chapters 5, 6, 8 & Appendix 2 (Dowel bearing, concentrated loads, drag steel, critical aisle width); PCA IS195.01D (Industrial floor flexural & uniform loading); US Army TM 5-809-12 Chap. 15 (Wall line load & uniform storage); Hetényi (Elastic foundation lambda & Blx)",
      units: "US Customary: in., ft., lbs., psi, psf, pci, pcf (with SI conversions)",
      assumptions: [
        "Thin concrete slab resting on continuous elastic Winkler subgrade with constant modulus of subgrade reaction k.",
        "Concentrated loads applied via rectangular or circular contact footprints with Westergaard thick-plate shear radius correction b.",
        "Load transfer across construction joints governed by smooth steel dowels embedded in concrete with modulus of support kc = 1.5x10^6 psi.",
        "Continuous wall loading analyzed as unit 12-inch strip on elastic foundation per Hetényi formulation."
      ],
      limitations: [
        "Subgrade modulus k must reflect site geotechnical conditions and plate load testing; non-uniform subgrade support requires advanced finite element modeling.",
        "Does not account for curling stresses, slab warping, expansive soils, or severe chemical attack.",
        "Development Preview; licensed Professional Engineer (PE / P.Eng.) review and sealed drawings required prior to construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/Slab On Grade/GRDSLAB.xls workbook benchmarks & ACI 360R / PCA / US Army TM 5-809-12 published formulations",
        expected: "Benchmark 1 (Base Case concentrated wheel load P=12,500 lbs, t=8\", k=100 pci): a = 6.0239 in., Ec = 4286826 psi, MR = 636.40 psi, Lr = 36.99 in., b = 5.65 in., fb1 = 267.58 psi, Fb = 318.20 psi, fp = 109.65 psi, fv = 20.91 psi, As = 0.0333 sq.in./ft, Ne = 3.1065, Pc = 2011.88 lbs, fd = 5299.09 psi, Fd = 5416.67 psi; exact 0.000% parity verified.",
        actual: "All 8 native Node tests passed; exact mathematical parity verified for concentrated wheel load base case, continuous wall line load, stationary uniform storage load, AASHTO H-20 vehicle loading, corner/edge conditions, dowel joint gap exceedance, slender slab warning, and strict input validation.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "d0d8fc6073305580aea6aad8c9ea082e47941acb",
        status: "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
        untested: "Physical slab curling measurements, long-term soil settlement, and multi-wheel tandem axle influence surface integration.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/slab-on-grade-analysis-archive-2.md"
      }
    }
  },
  {
    slug: "building-gravity-loads-by-zone",
    applicationImage: {
      src: "/images/linkoteq-modules/building-gravity-loads-by-zone-application.svg",
      alt: "Building Gravity Loads by Zone Application Diagram",
      caption: "Multi-zone building gravity load takeoff, unfactored multi-layer dead/live/snow pressures, framing member line loads, and column axial takedowns per NBCC Part 4.",
      width: 1200,
      height: 675,
    },
    title: "Building Gravity Loads by Zone",
    category: "Loads",
    sourceWorkbook: "Structural Loading and Calculations(shatha).xlsm",
    summary: "Calculates and organizes unfactored gravity dead, live, and snow loads by building zone, evaluates NBCC 4.1.3 limit states load combinations, distributes tributary line loads to framing members, and calculates column axial gravity load takedowns per NBCC Part 4 and CSA S16.",
    readiness: "Page proposal",
    identity: {
      sourceType: "Excel",
      sourceName: "Structural Loading and Calculations(shatha).xlsm",
      sourceUrl: "/learning/workbooks/building-gravity-loads-by-zone",
      referenceUrl: "/learning/workbooks/building-gravity-loads-by-zone",
      version: "Workbook catalog parity + NBCC 2015 / NBCC 2020 Part 4 & CSA S16 alignment",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "NBCC 2015 / NBCC 2020 Part 4 / CSA S16 / CSA A23.3",
      clauses: "NBCC Cl. 4.1.3 (Limit states design load combinations), Cl. 4.1.4 (Dead load material buildups), Cl. 4.1.5 (Specified live loads & Cl. 4.1.5.3 non-coexistent roof live load), Cl. 4.1.6 (Specified roof snow & drift loads); CSA S16 Cl. 13 & 15 (Gravity framing member line loads & simple-span reactions)",
      units: "SI Metric: kPa, m, m², kN/m, kN (with US Customary equivalents: psf, ft, sq.ft, plf, kips)",
      assumptions: [
        "Unfactored surface loads represent nominal specified loads per NBCC Part 4.",
        "Limit states combinations evaluate 1.4D, 1.25D + 1.5L + 0.5S, and 1.25D + 1.5S + 0.5L (or non-coexistent roof live/snow per NBCC 4.1.5.3).",
        "Framing line loads and simple-span shear reactions and moments assume uniform tributary width loading.",
        "Column takedowns apply 2D tributary area methodology with 15% framing self-weight allowance (f_sw = 1.15)."
      ],
      limitations: [
        "Assumes simple-span framing without continuous beam moments or frame sway redistribution.",
        "Does not account for pattern live load envelope redistribution on multi-span two-way floor systems.",
        "Development Preview; licensed Canadian Professional Engineer (P.Eng.) review and sealed drawings required prior to construction."
      ],
      validation: "Benchmark-Validated",
      lastValidation: "2026-12-27",
      evidence: {
        testCount: 8,
        source: "Linkoteq_Excels/Excell Spreadsheets/Structural Loading and Calculations(shatha).xlsm workbook benchmarks & NBCC Part 4 formulations",
        expected: "Benchmark 1 (Summary sheet parity): Bus Garage SOG DL=1.0, LL=12.0, Factored=19.25 kPa; Bus Garage Roof DL=2.4, LL=1.0, SL=1.44, Factored=5.65 kPa; Office Roof DL=7.46, Factored=11.75 kPa. Benchmark 2 (Drive Aisle): Joist 1 wD=17.55, wL=9.75, wS=13.37, wf=46.86 kN/m; Joist 2 wD=33.75, wf=90.12 kN/m. Benchmark 3 (Joist Sections): Drift joist wf=15.425118 kN/m; Base snow joist wf=7.603161 kN/m. Benchmark 4 (Columns): Col A-7 Area=60.9 m², PD=126.063 kN, PS=77.952 kN, Pf=304.96 kN; Col A-9 Area=121.8 m², PD=252.126 kN. Exact 0.000% parity verified.",
        actual: "All 8 native Node tests passed; exact mathematical parity verified for zone unfactored pressures, framing member line loads, joist sections limit states, column axial takedowns, mechanical loads, heavy vehicular/drift warnings, and strict input boundaries.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "67e509a93ba596b033d2f66b5d1a1f10f0eae2ac",
        status: "Node v22.23.5: 8/8 PASS; strict TypeScript check exit 0.",
        untested: "Pattern live load skip-loading on continuous spans, lateral drift frame sway, and dynamic crane/monorail impact factors.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/building-gravity-loads-by-zone.md"
      }
    }
  },
  {
    slug: "primary-building-wind-loads",
    applicationImage: {
      src: "/images/linkoteq-modules/primary-building-wind-loads-application.svg",
      alt: "Primary Building Wind Loads Application Diagram",
      caption: "Primary building external, internal, and net wind pressures, along-wind base shear, overturning moment, and roof uplift per NBCC Part 4 Cl. 4.1.7 Static Procedure.",
      width: 1200,
      height: 675,
    },
    title: "Primary Building Wind Loads",
    category: "Loads",
    sourceWorkbook: "Primary Building Wind Loads (NBCC Part 4 Cl. 4.1.7)",
    summary: "Calculates specified external, internal, and net building wind pressures, along-wind base shear, overturning moment, and roof uplift for rectangular buildings per NBCC 2015 / NBCC 2020 Part 4 Cl. 4.1.7 Static Procedure.",
    readiness: "Page proposal",
    identity: {
      sourceType: "Excel",
      sourceName: "Primary Building Wind Loads (NBCC Part 4 Cl. 4.1.7)",
      sourceUrl: "/learning/workbooks/primary-building-wind-loads",
      referenceUrl: "/learning/workbooks/primary-building-wind-loads",
      version: "Independent NBCC 2015 / NBCC 2020 Part 4 Cl. 4.1.7 Static Procedure implementation",
      sourceCommit: "",
      license: "Independent Linkoteq TypeScript implementation; private source workbook rights unverified",
      licenseUrl: "",
      standard: "NBCC 2015 / NBCC 2020 Part 4",
      clauses: "NBCC Cl. 4.1.7.2 (Static procedure eligibility), Cl. 4.1.7.3 (Specified external wind pressure p = Iw*q*Ce*Ct*Cg*Cp, Table 4.1.7.3 Iw, Cl. 4.1.7.3(5) Ce), Cl. 4.1.7.4 (Topographic factor Ct), Cl. 4.1.7.7 (Internal pressure pi & Cpi), Cl. 4.1.3.2 (ULS wind load factor 1.4)",
      units: "SI Metric: kPa, m, m², kN, kN·m",
      assumptions: [
        "Rectangular flat- or low-slope-roof building evaluated under NBCC Part 4 Cl. 4.1.7 Static Procedure.",
        "Exposure factor Ce uses NBCC Cl. 4.1.7.3(5) open and rough terrain power-law profiles with statutory minimum floors (0.9 open, 0.7 rough).",
        "External pressure coefficients Cp follow NBCC Commentary I Fig. I-15 interpolation over building aspect ratio H/D.",
        "Internal pressures pi are evaluated at mid-height Ce(H/2) across both positive and negative Cpi limits."
      ],
      limitations: [
        "Does not perform NBCC Dynamic Procedure (Cl. 4.1.7.8) for tall/slender buildings (H > 60 m or H/min(B,D) > 4.0) or torsional/partial wind loading cases (Cl. 4.1.7.9).",
        "Does not compute local cladding and components (C&C) corner/edge suction zones.",
        "Private source workbook parity is unverified; Development Preview only — licensed Canadian Professional Engineer (P.Eng.) review required prior to construction."
      ],
      validation: "Cross-Checked",
      lastValidation: "2026-12-30",
      evidence: {
        testCount: 8,
        source: "Hand-verified NBCC 2015 / NBCC 2020 Part 4 Cl. 4.1.7 analytical benchmarks",
        expected: "BM1 Low-Rise Warehouse (Open, H=8m, D=20m, B=30m, q=0.45kPa): Ce(H)=0.95635, Ce(H/2)=0.900, Cp_w=0.64, Cp_l=-0.34, p_total=0.8261 kPa, V_W=198.26 kN, V_fW=277.57 kN. BM2 Medium-Rise Office (Rough, H=24m): Ce(H)=0.86180, Ce(H/2)=0.700, Cp_w=0.80, Cp_l=-0.50. BM3-BM8: Iw=1.25 scaling, SLS Iw=0.75, Ce floors, H/D interpolation, Cl. 4.1.7.2 warning, and boundary rejection.",
        actual: "All 8/8 native Node tests passed within 1e-4 tolerance; strict engine TypeScript check exit 0.",
        tolerance: "1e-4 relative tolerance",
        engineBlobSha: "ce3977789dd3ee5ce2c5c1b44412ae885b6f3966",
        status: "Node v22: 8/8 PASS; strict TypeScript check exit 0.",
        untested: "NBCC Dynamic Procedure, torsional/partial loading cases, gable/hipped roof slopes, and cladding/components (C&C) local pressures.",
        contractUrl: "https://github.com/Linko-teq/Main-website/blob/main/docs/learning/linkoteq-modules/primary-building-wind-loads.md"
      }
    }
  },
];

export const linkoteqModulePath = (slug: string) => `/knowledge/linkoteq-modules/${slug}`;

export function getLinkoteqModuleProposal(slug: string) {
  return LINKOTEQ_MODULE_PROPOSALS.find((module) => module.slug === slug);
}

