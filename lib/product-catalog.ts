import { LINKOTEQ_MODULE_PROPOSALS, linkoteqModulePath } from "@/lib/linkoteq-modules/catalog";
import { workbookPath, workbooks } from "@/lib/workbooks/catalog";

export const PRODUCT_CATALOG_SCHEMA = "linkoteq.product-catalog.v1";
export const PRODUCT_CATALOG_REVISION = "2026-12-13";
export type ReleaseStatus = "Released" | "Beta" | "Development Preview" | "In Development" | "Planned" | "Unavailable";

const origin = "https://www.linkoteq.com";
const workbookByTitle = new Map(workbooks.map((workbook) => [workbook.title.toLowerCase(), workbook]));

export function productCatalog() {
  const modules = LINKOTEQ_MODULE_PROPOSALS.map((module) => {
    const workbook = workbookByTitle.get(module.sourceWorkbook.toLowerCase()) ??
      workbooks.find((item) => item.id === module.slug || module.sourceWorkbook.toLowerCase().includes(item.title.toLowerCase()));
    const identity = module.identity;
    return {
      id: `module:${module.slug}`,
      kind: "Linkoteq Module" as const,
      title: module.title,
      category: module.category,
      status: "Development Preview" as ReleaseStatus,
      publicAccess: false,
      canonicalUrl: origin + linkoteqModulePath(module.slug),
      standard: identity?.standard ?? null,
      edition: identity?.standard.match(/(?:19|20)\d{2}|(?<=:)(?:\d{2})\b/)?.[0] ?? null,
      units: identity?.units ?? null,
      capabilities: [module.summary],
      inputs: workbook?.inputs ?? null,
      outputs: workbook?.outputs ?? null,
      limitations: identity?.limitations ?? ["Proposal page only; calculation scope and engineering validation are not established."],
      validation: identity?.validation ?? "Proposal",
      validationDate: identity?.lastValidation ?? null,
      workbook: workbook ? { id: workbook.id, canonicalUrl: origin + workbookPath(workbook.id) } : null,
      tutorial: null,
      article: null,
      disclosure: "Development Preview pages are not released for professional engineering use and are intentionally noindex.",
    };
  });
  return {
    schema: PRODUCT_CATALOG_SCHEMA,
    revision: PRODUCT_CATALOG_REVISION,
    generatedFrom: ["lib/linkoteq-modules/catalog.ts", "lib/workbooks/catalog.ts"],
    statusDefinitions: {
      Released: "Publicly available and released.", Beta: "Public or invited beta with stated limitations.",
      "Development Preview": "Private or preview implementation; not a public engineering product.",
      "In Development": "Implementation is active but no usable preview is promised.", Planned: "Accepted roadmap item without an implemented product.",
      Unavailable: "Not offered or access has been withdrawn.",
    },
    modules,
    counts: Object.fromEntries(["Released", "Beta", "Development Preview", "In Development", "Planned", "Unavailable"].map(status => [status, modules.filter(item => item.status === status).length])),
  };
}
