export type ModuleIdentity = {
  sourceType: "Excel" | "GitHub" | "Independent";
  sourceName: string; sourceUrl: string; referenceUrl: string;
  version: string; sourceCommit: string; license: string; licenseUrl: string;
  standard: string; clauses: string; units: string; assumptions: readonly string[];
  limitations: readonly string[];
  validation: "Proposal" | "Formula Reproduced" | "Cross-Checked" | "Benchmark-Validated" | "Engineering-Reviewed";
  lastValidation: string;
  evidence: { testCount: number; source: string; expected: string; actual: string; tolerance: string; engineBlobSha: string; status: string; untested: string; contractUrl: string };
};

export type LinkoteqModuleProposal = {
  slug: string;
  title: string;
  category: "Loads" | "Steel" | "Concrete" | "Wood" | "Masonry" | "Foundation" | "Geotechnical" | "Analysis";
  sourceWorkbook: string;
  summary: string;
  readiness: "Page proposal";
  identity?: ModuleIdentity;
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
];

export const linkoteqModulePath = (slug: string) => `/knowledge/linkoteq-modules/${slug}`;

export function getLinkoteqModuleProposal(slug: string) {
  return LINKOTEQ_MODULE_PROPOSALS.find((module) => module.slug === slug);
}
