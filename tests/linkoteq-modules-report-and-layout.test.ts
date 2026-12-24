import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildEngineeringCalculationReport,
  determineWorkspaceTabMode,
  generateCalculationReportDocxBytes,
  generateCalculationReportPdfBytes,
  normalizePdfText,
  SPLIT_GROUP_THRESHOLD,
  SPLIT_INPUT_THRESHOLD,
  type ReportModuleMetadata,
} from "../lib/linkoteq-modules/calculation-report.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

function walk(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full));
    else results.push(full);
  }
  return results;
}

const SAMPLE_MODULE_META: ReportModuleMetadata = {
  slug: "concrete-beam-selection-table",
  title: "Concrete Beam Selection Table — ACI 318 & CSA A23.3 Preview",
  category: "Concrete",
  summary: "Preliminary sizing and selection table for reinforced concrete rectangular beams.",
  jurisdiction: "United States & Canada",
  codeEdition: "ACI 318-19 & CSA A23.3:19 (SI)",
  supportedScope: "Singly reinforced rectangular beams under uniform gravity loads.",
  engineeringReadiness: "BETA",
  lifecycleStatus: "Development Preview",
  standard: "ACI 318-19 & CSA A23.3:19",
  clauses: "ACI 318-19 Ch. 9, 22, 24; CSA A23.3:19 Cl. 9, 10, 11",
  units: "SI (mm, m, MPa, kPa, kN, kN·m)",
  sourceWorkbook: "Concrete Beam Selection Table (Excel)",
  license: "Proprietary",
  assumptions: [
    "Simply supported prismatic rectangular reinforced concrete beam.",
    "Uniformly distributed dead and live gravity loads over tributary width.",
  ],
  limitations: [
    "Does not model continuous negative moment redistribution or flanged T-beam sections.",
    "Licensed normative clause verification pending.",
  ],
};

test("determineWorkspaceTabMode matches snow.linkoteq.com unified/split rules", () => {
  // Compact desktop module -> unified Input & Results + Report
  assert.equal(
    determineWorkspaceTabMode({ inputCount: 6, groupCount: 2, isMobile: false }),
    "unified",
  );
  assert.equal(
    determineWorkspaceTabMode({
      inputCount: SPLIT_INPUT_THRESHOLD - 1,
      groupCount: SPLIT_GROUP_THRESHOLD - 1,
      isMobile: false,
    }),
    "unified",
  );

  // Many inputs on desktop -> separated Inputs + Results + Report
  assert.equal(
    determineWorkspaceTabMode({
      inputCount: SPLIT_INPUT_THRESHOLD,
      groupCount: 1,
      isMobile: false,
    }),
    "split",
  );

  // Many input groups on desktop -> separated Inputs + Results + Report
  assert.equal(
    determineWorkspaceTabMode({
      inputCount: 8,
      groupCount: SPLIT_GROUP_THRESHOLD,
      isMobile: false,
    }),
    "split",
  );

  // Mobile viewport -> always separated Inputs + Results + Report
  assert.equal(
    determineWorkspaceTabMode({ inputCount: 3, groupCount: 1, isMobile: true }),
    "split",
  );

  // Explicit override
  assert.equal(
    determineWorkspaceTabMode({ inputCount: 3, groupCount: 1, isMobile: false, forceSplit: true }),
    "split",
  );
});

test("buildEngineeringCalculationReport satisfies GPT-1 / GPT-2 / GPT-3 report contract without suppressing warnings", () => {
  const fixedDate = new Date("2026-12-21T06:00:00.000Z");
  const report = buildEngineeringCalculationReport({
    moduleMeta: SAMPLE_MODULE_META,
    project: {
      projectName: "Windsor Civic Annex",
      projectNumber: "2026-STR-101",
      client: "City Engineering Dept.",
      preparedBy: "A. Engineer, EIT",
      checkedBy: "B. Reviewer, P.Eng.",
      date: "2026-12-21",
    },
    inputs: [
      { parameter: "Concrete Strength f'c", value: "30", unit: "MPa", group: "Materials" },
      { parameter: "Steel Yield fy", value: "400", unit: "MPa", group: "Materials" },
      { parameter: "Span L", value: "6.0", unit: "m", group: "Geometry" },
    ],
    results: [
      { metric: "Factored Moment Mu", value: "126.9 kN·m", status: "PASS (D/C = 0.72)" },
      { metric: "Live Load Deflection", value: "9.4 mm", status: "PASS (≤ 16.7 mm)" },
    ],
    tables: [
      {
        title: "Multi-Span Candidate Selection Table",
        headers: ["ID", "Size (b×h)", "Mu (kN·m)", "Flexure D/C", "Status"],
        rows: [
          ["B1", "300 × 450 mm", "41.6", "0.61", "PASS"],
          ["B3", "350 × 600 mm", "126.9", "0.72", "PASS"],
        ],
      },
    ],
    narrative: [
      "Whitney stress block α1 = 0.805, β1 = 0.895 per CSA A23.3:19 Cl. 10.1.7.",
      "Bischoff effective moment of inertia Ie applied for service live-load deflection.",
    ],
    warnings: [
      "Engineering preview only; licensed PE / P.Eng. review required prior to construction.",
    ],
    generatedAt: fixedDate,
  });

  assert.equal(report.identity.brand, "LINKOTEQ ENGINEERING TECHNOLOGY");
  assert.equal(report.identity.coreSchemaVersion, "v0.6");
  assert.equal(report.identity.moduleSlug, "concrete-beam-selection-table");
  assert.equal(report.identity.engineeringReadiness, "BETA");
  assert.match(report.identity.runId, /^LQ-CONCRETE-BEAM-SELECTION-TABL-20261221060000$/);
  assert.equal(report.project.projectName, "Windsor Civic Annex");
  assert.equal(report.inputs.length, 3);
  assert.equal(report.results.length, 2);
  assert.equal(report.tables.length, 1);
  assert.equal(report.warnings.length, 1);
  assert.equal(report.assumptions.length, 2);
  assert.equal(report.limitations.length, 2);
  assert.ok(report.traceabilityChain.length >= 4);
  assert.match(report.disclaimer, /does not constitute Professional Engineer/i);
});

test("generateCalculationReportDocxBytes builds valid OOXML .docx archive with all GPT-1/2/3 sections and optional PNG diagram", () => {
  const report = buildEngineeringCalculationReport({
    moduleMeta: SAMPLE_MODULE_META,
    inputs: [{ parameter: "Concrete Strength f'c & Cover", value: "30", unit: "MPa", group: "Materials" }],
    results: [{ metric: "Factored Moment Mr ≥ Mf", value: "176.2 kN·m", status: "PASS" }],
    tables: [
      {
        title: "Candidate Summary",
        headers: ["ID", "Mu", "Status"],
        rows: [["B3", "126.9 kN·m", "PASS"]],
      },
    ],
    narrative: ["Effective inertia computed via Bischoff formulation."],
    warnings: ["Verify cover & exposure class <CSA A23.1>."],
    figures: [
      {
        title: "Cross Section & Elevation",
        caption: "Schematic beam cross section.",
        widthPx: 600,
        heightPx: 300,
        pngBytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      },
    ],
    generatedAt: new Date("2026-12-21T06:00:00.000Z"),
  });

  const docxBytes = generateCalculationReportDocxBytes(report);
  assert.ok(docxBytes.length > 2000, "DOCX should contain full OOXML structure");
  // Verify ZIP local file header magic bytes PK\x03\x04
  assert.equal(docxBytes[0], 0x50);
  assert.equal(docxBytes[1], 0x4b);
  assert.equal(docxBytes[2], 0x03);
  assert.equal(docxBytes[3], 0x04);

  const asciiText = new TextDecoder("utf-8", { fatal: false }).decode(docxBytes);
  for (const part of [
    "[Content_Types].xml",
    "_rels/.rels",
    "word/document.xml",
    "word/styles.xml",
    "word/header1.xml",
    "word/footer1.xml",
    "word/_rels/document.xml.rels",
    "word/media/diagram1.png",
  ]) {
    assert.ok(asciiText.includes(part), `DOCX archive missing required OOXML part: ${part}`);
  }
  assert.ok(asciiText.includes("1. Document Control &amp; Project Metadata"));
  assert.ok(asciiText.includes("5. Calculated Results &amp; Governing Checks"));
  assert.ok(asciiText.includes("8. Engineering Responsibility &amp; Verification Statement"));
  assert.ok(asciiText.includes("&lt;CSA A23.1&gt;"), "XML special characters must be escaped");
});

test("generateCalculationReportPdfBytes builds valid multi-page A4 PDF 1.4 with Unicode normalization and optional JPEG image", () => {
  const manyInputs = Array.from({ length: 30 }, (_, idx) => ({
    parameter: `Parameter α_${idx + 1} (≥ β·γ)`,
    value: `${(idx + 1) * 12.5} mm²`,
    unit: "kN·m",
    group: "Design Inputs",
  }));

  const report = buildEngineeringCalculationReport({
    moduleMeta: SAMPLE_MODULE_META,
    inputs: manyInputs,
    results: [
      { metric: "Factored Resistance φMn", value: "185.4 kN·m", status: "✓ PASS" },
      { metric: "Deflection Δ", value: "9.4 mm ≤ 16.7 mm", status: "✓ PASS" },
    ],
    tables: [
      {
        title: "Candidate Selection Table",
        headers: ["Beam", "b×h (mm)", "Mu (kN·m)", "D/C", "Status"],
        rows: [
          ["B1", "300×450", "41.6", "0.61", "PASS"],
          ["B3", "350×600", "126.9", "0.72", "PASS"],
        ],
      },
    ],
    narrative: ["Strain check εt ≥ 0.005 satisfied; Ø25 bars fit single layer."],
    warnings: ["BETA preview — verify against licensed ACI 318-19 / CSA A23.3:19."],
    figures: [
      {
        title: "Beam Section Diagram",
        caption: "Live schematic section.",
        widthPx: 640,
        heightPx: 360,
        jpegBytes: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]),
      },
    ],
    generatedAt: new Date("2026-12-21T06:00:00.000Z"),
  });

  const pdfBytes = generateCalculationReportPdfBytes(report);
  const pdfText = new TextDecoder("latin1").decode(pdfBytes);

  assert.ok(pdfText.startsWith("%PDF-1.4\n"), "PDF must begin with %PDF-1.4 header");
  assert.ok(pdfText.trimEnd().endsWith("%%EOF"), "PDF must end with %%EOF");
  assert.ok(pdfText.includes("xref\n"), "PDF must contain xref table");
  assert.ok(pdfText.includes("/Filter /DCTDecode"), "PDF should embed JPEG figure XObject");
  assert.ok(pdfText.includes("Page 1 of "), "PDF must include running page numbering");
  assert.ok(pdfText.includes("Page 2 of "), "Large report must paginate cleanly across multiple pages");
  assert.ok(pdfText.includes("8. Engineering Responsibility"), "PDF must include responsibility section");

  // Verify Unicode normalization for WinAnsi safety
  assert.equal(normalizePdfText("350×600 mm² · φMn ≥ Mu (Δ ≤ L/360) ✓"), "350x600 mm^2 * phiMn >= Mu (Delta <= L/360) [OK]");
});

test("all current and future module components avoid nested two-column grids and mount ModuleWorkspaceShell", () => {
  const modulesDir = join(root, "app/knowledge/linkoteq-modules");
  const tsxFiles = walk(modulesDir).filter((file) => file.endsWith(".tsx"));

  const nestedOffenders: string[] = [];
  for (const file of tsxFiles) {
    if (file.endsWith("module-workspace-shell.tsx")) continue;
    const src = readFileSync(file, "utf8");
    const hasWorkspace = /\bstyles\.workspace\b/.test(src);
    const hasInnerTwoCol = /\bstyles\.(twoColumn|workspaceGrid|grid)\b/.test(src);
    if (hasWorkspace && hasInnerTwoCol) {
      nestedOffenders.push(file.replace(root, ""));
    }
  }
  assert.deepEqual(
    nestedOffenders,
    [],
    `Found nested 2-column grids inside styles.workspace (use styles.container as outer vertical stack):\n${nestedOffenders.join("\n")}`,
  );

  // Verify ModuleReadinessGuard universally mounts ModuleWorkspaceShell for all 44+ modules
  const readinessUi = readFileSync(join(modulesDir, "module-readiness.tsx"), "utf8");
  assert.match(readinessUi, /ModuleWorkspaceShell/);
  assert.doesNotMatch(readinessUi, /record\.engineBlobSha/);
  assert.doesNotMatch(readinessUi, /record\.testEvidence/);

  // Verify shared stylesheet includes unified tab shell, report panel, auto-fit inputGrid, and 1080px breakpoint
  const css = readFileSync(join(modulesDir, "modules.module.css"), "utf8");
  assert.match(css, /\.workspaceShell\b/);
  assert.match(css, /\.toolTabs\b/);
  assert.match(css, /\.toolTabActive\b/);
  assert.match(css, /\.calcReportPanel\b/);
  assert.match(css, /\.calcReportPdfBtn\b/);
  assert.match(css, /\.calcReportWordBtn\b/);
  assert.match(css, /@media\s*\(max-width:\s*1080px\)/);
  assert.match(css, /repeat\(auto-fit,\s*minmax\(min\(220px,\s*100%\),\s*1fr\)\)/);
});
