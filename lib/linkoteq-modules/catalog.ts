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
  
];

export const linkoteqModulePath = (slug: string) => `/knowledge/linkoteq-modules/${slug}`;

export function getLinkoteqModuleProposal(slug: string) {
  return LINKOTEQ_MODULE_PROPOSALS.find((module) => module.slug === slug);
}
