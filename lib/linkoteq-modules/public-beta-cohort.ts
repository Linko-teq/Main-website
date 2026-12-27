/** Owner-approved public Beta cohort — 2026-12-26.
 * Exact stable IDs from website main 33cf65e6f05c67a926b6c36b4308603dbe06f8d7.
 * New engineering BETA modules do not automatically receive product Beta.
 * Neither publication metadata nor this list confers execution access, engineering approval,
 * indexing eligibility, or permission to lift production/consent holds.
 */
export const OWNER_APPROVED_PUBLIC_BETA_SLUGS = Object.freeze([
  "wind-asce-7-10",
  "roof-snow-and-drift",
  "steel-beam-selection",
  "rc-flexure-and-shear",
  "fillet-weld-strength",
  "anchor-rod-plate-washer-dimensions",
  "concrete-column-csa-a23-3-19",
  "steel-bolt-group",
  "concrete-shear-wall-csa-a23-3-19",
  "steel-bolt-group-csa-s16",
  "steel-connection-checks",
  "steel-weld-group-csa-s16",
  "concrete-interface-shear",
  "masonry-pier-checks",
  "slab-punching-shear",
  "beam-ledge",
  "beam-ledge/csa",
  "bracket-corbel",
  "footing-with-pier",
  "retaining-wall-checks",
  "slab-on-grade",
  "effective-concrete-stiffness-for-sap",
  "concrete-beam-selection-table",
  "live-loads-on-buried-structures",
  "composite-section-moment-curvature",
  "footing-soil-stress-sliding-and-uplift",
  "steel-and-aluminum-member-capacity-archive-1",
  "unreinforced-concrete-slab-on-ground",
  "concrete-section-and-material-variables",
  "concrete-corbel-design-and-detailing",
  "straight-bar-development-length",
  "steel-plate-compression",
  "shelf-angle-support-checks",
  "equal-leg-angle-bending",
  "nbcc-2005-basic-snow-and-drift",
  "steel-beam-web-stiffeners-archive-1",
  "nbcc-2005-roof-snow-accumulation",
  "canadian-column-base-plate-design",
  "asymmetric-steel-i-section-properties",
  "concrete-column-and-element-design-workbook",
  "spread-footing-design-template",
  "concrete-wall-pier-cracking-example",
  "i-section-with-inverted-tee-properties",
  "hollow-steel-section-properties-and-capacities",
] as const);
const approvedBetaSlugs: ReadonlySet<string> = new Set(OWNER_APPROVED_PUBLIC_BETA_SLUGS);

export function isOwnerApprovedPublicBeta(slug: string, engineeringReadiness: string): boolean {
  return engineeringReadiness === "BETA" && approvedBetaSlugs.has(slug);
}
