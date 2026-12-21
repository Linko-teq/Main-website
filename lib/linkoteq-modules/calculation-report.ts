/**
 * LINKOTEQ — Universal Engineering Calculation Report & Workspace Layout Engine
 *
 * Implements:
 * 1. Adaptive workspace tab mode selection (unified "Input & Results" + "Report" on desktop
 *    for compact modules, separated "Inputs" + "Results" + "Report" when inputs are numerous
 *    or on mobile viewports, matching snow.linkoteq.com).
 * 2. GPT-1 / GPT-2 / GPT-3 compliant structured engineering calculation report contract
 *    (Linko-teq/linkoteq-structural-core: GPT1_CALCULATION_REPORT_GUIDELINE.md,
 *     GPT1_SPEC_RULES.md, GPT2_IMPLEMENTATION_RULES.md, GPT3_INTEGRATION_RELEASE_RULES.md).
 * 3. Pure, zero-dependency binary Word (.docx OOXML) and binary PDF 1.4 generators for all
 *    current and future Linkoteq engineering modules.
 */

export type WorkspaceTabLayoutMode = "unified" | "split";

export const SPLIT_INPUT_THRESHOLD = 12;
export const SPLIT_GROUP_THRESHOLD = 4;

export interface WorkspaceTabModeInput {
  inputCount: number;
  groupCount: number;
  isMobile: boolean;
  forceSplit?: boolean;
}

/**
 * Determines whether the module workspace should display a unified "Input & Results" tab
 * alongside "Report" (snow.linkoteq.com standard) or split into separate "Inputs", "Results",
 * and "Report" tabs when inputs are numerous or on mobile screens.
 */
export function determineWorkspaceTabMode(input: WorkspaceTabModeInput): WorkspaceTabLayoutMode {
  if (input.isMobile || input.forceSplit) return "split";
  if (input.inputCount >= SPLIT_INPUT_THRESHOLD || input.groupCount >= SPLIT_GROUP_THRESHOLD) {
    return "split";
  }
  return "unified";
}

export interface ReportProjectMetadata {
  projectName: string;
  projectNumber: string;
  client: string;
  preparedBy: string;
  checkedBy: string;
  date: string;
}

export interface ReportModuleMetadata {
  slug: string;
  title: string;
  category: string;
  summary: string;
  jurisdiction: string;
  codeEdition: string;
  supportedScope: string;
  engineeringReadiness: "VALIDATED" | "BETA" | "INCOMPLETE";
  lifecycleStatus: string;
  standard: string;
  clauses?: string;
  units: string;
  sourceWorkbook: string;
  license?: string;
  assumptions: readonly string[];
  limitations: readonly string[];
}

export interface ReportInputRow {
  parameter: string;
  value: string;
  unit: string;
  group: string;
}

export interface ReportResultRow {
  metric: string;
  value: string;
  status: string;
}

export interface ReportTableBlock {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ReportFigureBlock {
  title: string;
  caption: string;
  widthPx: number;
  heightPx: number;
  pngBytes?: Uint8Array;
  jpegBytes?: Uint8Array;
}

export interface EngineeringCalculationReportData {
  identity: {
    brand: string;
    reportTitle: string;
    moduleSlug: string;
    moduleTitle: string;
    category: string;
    coreSchemaVersion: string;
    reportRevision: string;
    runId: string;
    generatedAtIso: string;
    engineeringReadiness: "VALIDATED" | "BETA" | "INCOMPLETE";
    lifecycleStatus: string;
    canonicalRoute: string;
  };
  project: ReportProjectMetadata;
  standard: {
    jurisdiction: string;
    codeEdition: string;
    standard: string;
    clauses: string;
    units: string;
    supportedScope: string;
    sourceReference: string;
    license: string;
  };
  inputs: ReportInputRow[];
  results: ReportResultRow[];
  tables: ReportTableBlock[];
  narrative: string[];
  figures: ReportFigureBlock[];
  warnings: string[];
  assumptions: string[];
  limitations: string[];
  traceabilityChain: string[];
  disclaimer: string;
}

export interface BuildReportArgs {
  moduleMeta: ReportModuleMetadata;
  project?: Partial<ReportProjectMetadata>;
  inputs: ReportInputRow[];
  results: ReportResultRow[];
  tables: ReportTableBlock[];
  narrative: string[];
  warnings: string[];
  figures?: ReportFigureBlock[];
  generatedAt?: Date;
}

const DEFAULT_DISCLAIMER =
  "Engineering Responsibility Notice: This calculation report is generated from the active module inputs and Linkoteq engineering engine for engineering review and preliminary/reference calculation documentation. It does not constitute Professional Engineer (PE / P.Eng.) approval or stamped construction documentation. A licensed structural engineer must independently verify all inputs, load combinations, governing code editions, local amendments, assumptions, detailing requirements, and applicability before construction or fabrication.";

function cleanText(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

function dedupeStrings(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const cleaned = cleanText(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

export function formatRunId(slug: string, date: Date): string {
  const safeSlug = slug.replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "module";
  const stamp = date
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
  return `LQ-${safeSlug.toUpperCase().slice(0, 28)}-${stamp}`;
}

/**
 * Builds a canonical GPT-1 / GPT-2 / GPT-3 compliant engineering calculation report record.
 * Never suppresses warnings, failed checks, or limitations, and never embeds internal-only
 * verification hashes or private commit metadata in public reports.
 */
export function buildEngineeringCalculationReport(
  args: BuildReportArgs,
): EngineeringCalculationReportData {
  const now = args.generatedAt ?? new Date();
  const iso = now.toISOString();
  const defaultDate = iso.slice(0, 10);
  const m = args.moduleMeta;

  const project: ReportProjectMetadata = {
    projectName: cleanText(args.project?.projectName ?? "") || "Untitled Structural Calculation",
    projectNumber: cleanText(args.project?.projectNumber ?? "") || "—",
    client: cleanText(args.project?.client ?? "") || "—",
    preparedBy: cleanText(args.project?.preparedBy ?? "") || "Linkoteq Engineering User",
    checkedBy: cleanText(args.project?.checkedBy ?? "") || "Independent PE / P.Eng. Review Required",
    date: cleanText(args.project?.date ?? "") || defaultDate,
  };

  const runId = formatRunId(m.slug, now);

  const readinessNote =
    m.engineeringReadiness === "VALIDATED"
      ? "Engine classification: VALIDATED (Development Preview — benchmarked numerical engine; independent PE/P.Eng. verification required)."
      : m.engineeringReadiness === "BETA"
        ? "Engine classification: BETA (Development Preview — limited scope / normative review pending; do not rely on outputs as approved design)."
        : "Engine classification: INCOMPLETE — calculations disabled.";

  const traceabilityChain = [
    `Source Basis: ${cleanText(m.sourceWorkbook || "Linkoteq Engineering Module Specification")}`,
    `Module Engine ID: ${m.slug} (Canonical Platform Core Schema v0.6)`,
    `Governing Code / Edition: ${cleanText(m.jurisdiction)} — ${cleanText(m.codeEdition)}`,
    `Calculation Run ID: ${runId} (${iso})`,
    `Report Contract: GPT-1 Calculation Report Guideline + GPT-2/GPT-3 Traceability Standard`,
  ];

  return {
    identity: {
      brand: "LINKOTEQ ENGINEERING TECHNOLOGY",
      reportTitle: `${m.title} — Engineering Calculation Report`,
      moduleSlug: m.slug,
      moduleTitle: m.title,
      category: m.category,
      coreSchemaVersion: "v0.6",
      reportRevision: "Rev 1.0 (GPT-1/2/3 Standard)",
      runId,
      generatedAtIso: iso,
      engineeringReadiness: m.engineeringReadiness,
      lifecycleStatus: m.lifecycleStatus,
      canonicalRoute: `/knowledge/linkoteq-modules/${m.slug}`,
    },
    project,
    standard: {
      jurisdiction: cleanText(m.jurisdiction) || "See module identity",
      codeEdition: cleanText(m.codeEdition) || cleanText(m.standard) || "See module identity",
      standard: cleanText(m.standard) || cleanText(m.codeEdition) || "See module identity",
      clauses: cleanText(m.clauses ?? "") || "Applicable clauses per module scope",
      units: cleanText(m.units) || "Explicit units shown per parameter",
      supportedScope: cleanText(m.supportedScope || m.summary),
      sourceReference: cleanText(m.sourceWorkbook) || "Linkoteq internal specification",
      license: cleanText(m.license ?? "") || "Proprietary / Linkoteq Engineering Platform",
    },
    inputs: args.inputs.map((row) => ({
      parameter: cleanText(row.parameter),
      value: cleanText(row.value) || "—",
      unit: cleanText(row.unit) || "—",
      group: cleanText(row.group) || "General",
    })),
    results: args.results.map((row) => ({
      metric: cleanText(row.metric),
      value: cleanText(row.value) || "—",
      status: cleanText(row.status) || "Calculated",
    })),
    tables: args.tables
      .map((t) => ({
        title: cleanText(t.title) || "Engineering Check Table",
        headers: t.headers.map((h) => cleanText(h)),
        rows: t.rows
          .map((r) => r.map((c) => cleanText(c)))
          .filter((r) => r.some((c) => c.length > 0)),
      }))
      .filter((t) => t.headers.length > 0 && t.rows.length > 0),
    narrative: dedupeStrings(args.narrative),
    figures: args.figures ?? [],
    warnings: dedupeStrings(args.warnings),
    assumptions: dedupeStrings(m.assumptions),
    limitations: dedupeStrings(m.limitations),
    traceabilityChain,
    disclaimer: `${readinessNote} ${DEFAULT_DISCLAIMER}`,
  };
}

/* ============================================================================
 * Shared Text / Binary Utilities (Zero External Dependencies)
 * ========================================================================== */

const utf8Encoder = new TextEncoder();

function encodeUtf8(str: string): Uint8Array {
  return utf8Encoder.encode(str);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Normalizes Unicode engineering and mathematical characters into clean WinAnsi / ASCII
 * text for PDF Type 1 StandardFonts (Helvetica / Helvetica-Bold) so PDF generation never
 * drops glyphs or throws encoding errors.
 */
export function normalizePdfText(raw: string): string {
  const replaced = raw
    .replace(/\u00d7/g, "x")
    .replace(/\u00b7/g, "*")
    .replace(/\u2022/g, "-")
    .replace(/\u00b2/g, "^2")
    .replace(/\u00b3/g, "^3")
    .replace(/\u2074/g, "^4")
    .replace(/\u207b/g, "-")
    .replace(/\u00b0/g, " deg")
    .replace(/\u2265/g, ">=")
    .replace(/\u2264/g, "<=")
    .replace(/\u2260/g, "!=")
    .replace(/\u2248/g, "~=")
    .replace(/\u2212/g, "-")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201c\u201d\u2033]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "->")
    .replace(/\u2713|\u2714/g, "[OK]")
    .replace(/\u2717|\u2718/g, "[X]")
    .replace(/\u03b1/g, "alpha")
    .replace(/\u03b2/g, "beta")
    .replace(/\u03b3/g, "gamma")
    .replace(/\u03b4/g, "delta")
    .replace(/\u03b5/g, "eps")
    .replace(/\u03c6|\u03d5/g, "phi")
    .replace(/\u03c1/g, "rho")
    .replace(/\u03bc/g, "mu")
    .replace(/\u03c3/g, "sigma")
    .replace(/\u03c4/g, "tau")
    .replace(/\u03bb/g, "lambda")
    .replace(/\u0394/g, "Delta")
    .replace(/\u03a3/g, "Sum")
    .replace(/\u03a9/g, "Omega")
    .replace(/\u00d8|\u2300/g, "dia ")
    .replace(/\u00b1/g, "+/-");

  return replaced
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, " ");
}

function escapePdfLiteral(str: string): string {
  return normalizePdfText(str)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/* ============================================================================
 * Pure TypeScript ZIP (STORE) & OOXML Word (.docx) Generator
 * ========================================================================== */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encodeUtf8(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression: STORE
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5421, true); // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;
  for (const p of localParts) {
    output.set(p, cursor);
    cursor += p.length;
  }
  for (const p of centralParts) {
    output.set(p, cursor);
    cursor += p.length;
  }
  output.set(eocd, cursor);
  return output;
}

function docxParagraph(
  text: string,
  opts?: { style?: string; bold?: boolean; color?: string; sizeHalfPt?: number; spaceAfter?: number },
): string {
  const pStyle = opts?.style ? `<w:pStyle w:val="${opts.style}"/>` : "";
  const spacing =
    opts?.spaceAfter !== undefined ? `<w:spacing w:after="${opts.spaceAfter}"/>` : "";
  const pPr = pStyle || spacing ? `<w:pPr>${pStyle}${spacing}</w:pPr>` : "";
  const rPrParts: string[] = [];
  if (opts?.bold) rPrParts.push("<w:b/>");
  if (opts?.color) rPrParts.push(`<w:color w:val="${opts.color}"/>`);
  if (opts?.sizeHalfPt) rPrParts.push(`<w:sz w:val="${opts.sizeHalfPt}"/>`);
  const rPr = rPrParts.length ? `<w:rPr>${rPrParts.join("")}</w:rPr>` : "";
  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function docxCalloutBox(title: string, lines: string[], fillHex: string, borderHex: string, textHex: string): string {
  const inner =
    docxParagraph(title, { bold: true, color: textHex, sizeHalfPt: 20, spaceAfter: 80 }) +
    lines.map((line) => docxParagraph(line, { color: textHex, sizeHalfPt: 18, spaceAfter: 60 })).join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="10080" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:color="${borderHex}"/><w:left w:val="single" w:sz="24" w:color="${borderHex}"/><w:bottom w:val="single" w:sz="6" w:color="${borderHex}"/><w:right w:val="single" w:sz="6" w:color="${borderHex}"/></w:tblBorders></w:tblPr><w:tr><w:tc><w:tcPr><w:tcW w:w="10080" w:type="dxa"/><w:shd w:val="clear" w:fill="${fillHex}"/><w:tcMar><w:top w:w="120" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar></w:tcPr>${inner}</w:tc></w:tr></w:tbl>`;
}

function docxTable(headers: string[], rows: string[][]): string {
  const colCount = Math.max(1, headers.length);
  const colWidth = Math.floor(10080 / colCount);
  const headerCells = headers
    .map(
      (h) =>
        `<w:tc><w:tcPr><w:tcW w:w="${colWidth}" w:type="dxa"/><w:shd w:val="clear" w:fill="D9EAF7"/><w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar></w:tcPr>${docxParagraph(h, { bold: true, color: "173B5D", sizeHalfPt: 18, spaceAfter: 0 })}</w:tc>`,
    )
    .join("");
  const headerRow = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${headerCells}</w:tr>`;

  const bodyRows = rows
    .map((row, rowIdx) => {
      const fill = rowIdx % 2 === 1 ? "F7FAFC" : "FFFFFF";
      const cells = Array.from({ length: colCount }, (_, cIdx) => {
        const val = row[cIdx] ?? "—";
        return `<w:tc><w:tcPr><w:tcW w:w="${colWidth}" w:type="dxa"/><w:shd w:val="clear" w:fill="${fill}"/><w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar></w:tcPr>${docxParagraph(val, { bold: cIdx === 0, color: "1A2633", sizeHalfPt: 18, spaceAfter: 0 })}</w:tc>`;
      }).join("");
      return `<w:tr>${cells}</w:tr>`;
    })
    .join("");

  return `<w:tbl><w:tblPr><w:tblW w:w="10080" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="9AA8B3"/><w:left w:val="single" w:sz="4" w:color="9AA8B3"/><w:bottom w:val="single" w:sz="4" w:color="9AA8B3"/><w:right w:val="single" w:sz="4" w:color="9AA8B3"/><w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/></w:tblBorders></w:tblPr>${headerRow}${bodyRows}</w:tbl>`;
}

function docxImageParagraph(relId: string, docPrId: number, widthPx: number, heightPx: number, name: string): string {
  const maxWidthEmu = 5943600; // ~6.5 inches (165 mm)
  const maxHeightEmu = 3657600; // ~4.0 inches
  const aspect = widthPx > 0 && heightPx > 0 ? widthPx / heightPx : 16 / 9;
  let cx = maxWidthEmu;
  let cy = Math.round(cx / aspect);
  if (cy > maxHeightEmu) {
    cy = maxHeightEmu;
    cx = Math.round(cy * aspect);
  }
  return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${docPrId}" name="${escapeXml(name)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${escapeXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

/**
 * Generates a valid, standards-compliant Word (.docx OOXML) engineering calculation report
 * formatted according to GPT-1, GPT-2, and GPT-3 specifications.
 */
export function generateCalculationReportDocxBytes(
  report: EngineeringCalculationReportData,
): Uint8Array {
  const mediaEntries: Array<{ relId: string; path: string; data: Uint8Array; figure: ReportFigureBlock }> = [];
  for (const fig of report.figures) {
    if (fig.pngBytes && fig.pngBytes.length > 0) {
      const idx = mediaEntries.length + 1;
      mediaEntries.push({
        relId: `rIdImg${idx}`,
        path: `word/media/diagram${idx}.png`,
        data: fig.pngBytes,
        figure: fig,
      });
    }
  }

  let body = "";
  body += docxParagraph(report.identity.brand, { style: "Title", bold: true, color: "173B5D", sizeHalfPt: 28, spaceAfter: 40 });
  body += docxParagraph(report.identity.reportTitle, { style: "Heading1", bold: true, color: "1F4E78", sizeHalfPt: 24, spaceAfter: 80 });
  body += docxParagraph(
    `Module ID: ${report.identity.moduleSlug}  |  Readiness: ${report.identity.engineeringReadiness} (${report.identity.lifecycleStatus})  |  Core Schema: ${report.identity.coreSchemaVersion}  |  Run ID: ${report.identity.runId}`,
    { color: "4A5B6C", sizeHalfPt: 17, spaceAfter: 160 },
  );

  // 1. Document Control & Project Metadata
  body += docxParagraph("1. Document Control & Project Metadata", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  body += docxTable(
    ["Field", "Value", "Field", "Value"],
    [
      ["Project Name", report.project.projectName, "Project Number", report.project.projectNumber],
      ["Client", report.project.client, "Calculation Date", report.project.date],
      ["Prepared By", report.project.preparedBy, "Checked / Reviewed By", report.project.checkedBy],
      ["Module Category", report.identity.category, "Report Revision", report.identity.reportRevision],
      ["Readiness Status", `${report.identity.engineeringReadiness} (${report.identity.lifecycleStatus})`, "Generated (UTC)", report.identity.generatedAtIso],
    ],
  );
  body += docxParagraph("", { spaceAfter: 100 });

  // 2. Governing Standard, Scope & Units
  body += docxParagraph("2. Governing Standard, Unit System & Scope", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  body += docxTable(
    ["Specification Item", "Details"],
    [
      ["Jurisdiction", report.standard.jurisdiction],
      ["Governing Standard / Edition", report.standard.codeEdition],
      ["Applicable Clauses", report.standard.clauses],
      ["Unit System", report.standard.units],
      ["Supported Scope", report.standard.supportedScope],
      ["Reference Source", report.standard.sourceReference],
      ["Canonical Route", report.identity.canonicalRoute],
    ],
  );
  body += docxParagraph("", { spaceAfter: 100 });

  // 3. Input Parameters Summary
  body += docxParagraph("3. Input Parameters Summary", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  if (report.inputs.length > 0) {
    body += docxTable(
      ["Parameter / Symbol", "Entered Value", "Unit", "Section / Basis"],
      report.inputs.map((item) => [item.parameter, item.value, item.unit, item.group]),
    );
  } else {
    body += docxParagraph("No active scalar inputs captured.", { color: "4A5B6C", sizeHalfPt: 18, spaceAfter: 80 });
  }
  body += docxParagraph("", { spaceAfter: 100 });

  // 4. Engineering Diagram / Geometry Figures
  if (mediaEntries.length > 0) {
    body += docxParagraph("4. Engineering Diagram & Geometry Reference", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
    mediaEntries.forEach((m, i) => {
      body += docxParagraph(`Figure ${i + 1}: ${m.figure.title}`, { bold: true, color: "1F4E78", sizeHalfPt: 19, spaceAfter: 40 });
      body += docxImageParagraph(m.relId, i + 1, m.figure.widthPx, m.figure.heightPx, `diagram${i + 1}.png`);
      if (m.figure.caption) {
        body += docxParagraph(m.figure.caption, { color: "4A5B6C", sizeHalfPt: 17, spaceAfter: 100 });
      }
    });
  }

  // 5. Calculated Results & Governing Engineering Checks
  body += docxParagraph("5. Calculated Results & Governing Checks", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  if (report.results.length > 0) {
    body += docxTable(
      ["Calculated Metric / Output", "Value", "Status / Basis"],
      report.results.map((r) => [r.metric, r.value, r.status]),
    );
    body += docxParagraph("", { spaceAfter: 100 });
  }
  for (const tbl of report.tables) {
    body += docxParagraph(tbl.title, { bold: true, color: "1F4E78", sizeHalfPt: 19, spaceAfter: 60 });
    body += docxTable(tbl.headers, tbl.rows);
    body += docxParagraph("", { spaceAfter: 100 });
  }
  if (report.results.length === 0 && report.tables.length === 0) {
    body += docxParagraph("Verify that all input fields are valid to populate calculated results.", { color: "7A4D00", sizeHalfPt: 18, spaceAfter: 100 });
  }

  // 6. Calculation Narrative, Formulas & GPT-1/2/3 Traceability
  body += docxParagraph("6. Calculation Narrative & Traceability Chain", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  for (const line of report.narrative) {
    body += docxParagraph(`• ${line}`, { color: "1A2633", sizeHalfPt: 18, spaceAfter: 60 });
  }
  body += docxParagraph("GPT-1 / GPT-2 / GPT-3 Provenance & Traceability:", { bold: true, color: "1F4E78", sizeHalfPt: 19, spaceAfter: 50 });
  for (const step of report.traceabilityChain) {
    body += docxParagraph(`- ${step}`, { color: "334155", sizeHalfPt: 17, spaceAfter: 45 });
  }
  body += docxParagraph("", { spaceAfter: 100 });

  // 7. Warnings, Assumptions & Engineering Limitations (Never suppressed per GPT-1 §9)
  body += docxParagraph("7. Warnings, Assumptions & Limitations", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  if (report.warnings.length > 0) {
    body += docxCalloutBox(
      "Active Engineering Warnings & Applicability Notices",
      report.warnings.map((w) => `• ${w}`),
      "FFF8E8",
      "E3B25C",
      "684C14",
    );
    body += docxParagraph("", { spaceAfter: 90 });
  }
  if (report.assumptions.length > 0) {
    body += docxParagraph("Engineering Assumptions:", { bold: true, color: "1F4E78", sizeHalfPt: 19, spaceAfter: 45 });
    for (const a of report.assumptions) {
      body += docxParagraph(`• ${a}`, { color: "1A2633", sizeHalfPt: 18, spaceAfter: 45 });
    }
  }
  if (report.limitations.length > 0) {
    body += docxParagraph("Known Limitations & Scope Boundaries:", { bold: true, color: "1F4E78", sizeHalfPt: 19, spaceAfter: 45 });
    for (const lim of report.limitations) {
      body += docxParagraph(`• ${lim}`, { color: "1A2633", sizeHalfPt: 18, spaceAfter: 45 });
    }
  }
  body += docxParagraph("", { spaceAfter: 100 });

  // 8. Engineering Responsibility & Disclaimer
  body += docxParagraph("8. Engineering Responsibility & Verification Statement", { style: "Heading2", bold: true, color: "173B5D", sizeHalfPt: 22, spaceAfter: 80 });
  body += docxCalloutBox(
    "Professional Responsibility & Non-Approval Notice",
    [report.disclaimer],
    "FFF8E8",
    "E3B25C",
    "684C14",
  );

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${body}
    <w:sectPr>
      <w:headerReference w:type="default" r:id="rIdHeader1"/>
      <w:footerReference w:type="default" r:id="rIdFooter1"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1080" w:right="900" w:bottom="1080" w:left="900" w:header="540" w:footer="540"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${docxParagraph(`${report.identity.brand}  |  ${report.identity.moduleTitle}  |  ${report.standard.codeEdition}`, { color: "526577", sizeHalfPt: 16, spaceAfter: 0 })}
</w:hdr>`;

  const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  ${docxParagraph(`Module: ${report.identity.moduleSlug}  |  Run: ${report.identity.runId}  |  ${report.identity.engineeringReadiness} Preview — Independent PE / P.Eng. Verification Required`, { color: "526577", sizeHalfPt: 15, spaceAfter: 0 })}
</w:ftr>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/><w:color w:val="1A2633"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="28"/><w:color w:val="173B5D"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="24"/><w:color w:val="1F4E78"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:sz w:val="22"/><w:color w:val="173B5D"/></w:rPr>
  </w:style>
</w:styles>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const imgRels = mediaEntries
    .map(
      (m) =>
        `<Relationship Id="${m.relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${m.path.replace(/^word\//, "")}"/>`,
    )
    .join("");

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  ${imgRels}
</Relationships>`;

  const files: Array<{ name: string; data: Uint8Array }> = [
    { name: "[Content_Types].xml", data: encodeUtf8(contentTypesXml) },
    { name: "_rels/.rels", data: encodeUtf8(rootRelsXml) },
    { name: "word/document.xml", data: encodeUtf8(documentXml) },
    { name: "word/styles.xml", data: encodeUtf8(stylesXml) },
    { name: "word/header1.xml", data: encodeUtf8(headerXml) },
    { name: "word/footer1.xml", data: encodeUtf8(footerXml) },
    { name: "word/_rels/document.xml.rels", data: encodeUtf8(docRelsXml) },
    ...mediaEntries.map((m) => ({ name: m.path, data: m.data })),
  ];

  return buildZipStore(files);
}

/* ============================================================================
 * Pure TypeScript Multi-Page A4 PDF 1.4 Vector Generator
 * ========================================================================== */

const PDF_PAGE_W = 595.28;
const PDF_PAGE_H = 841.89;
const PDF_MARGIN_X = 38;
const PDF_MARGIN_TOP = 46;
const PDF_MARGIN_BOTTOM = 46;
const PDF_CONTENT_W = PDF_PAGE_W - PDF_MARGIN_X * 2;

function estimateTextWidthPt(text: string, fontSize: number, bold: boolean): number {
  const safe = normalizePdfText(text);
  let factor = 0;
  for (let i = 0; i < safe.length; i++) {
    const ch = safe[i];
    if ("ilI1.,:;|!'` ".includes(ch)) factor += 0.28;
    else if ("mwMW@#%&".includes(ch)) factor += 0.78;
    else if (ch >= "A" && ch <= "Z") factor += 0.64;
    else factor += 0.53;
  }
  return factor * fontSize * (bold ? 1.06 : 1.0);
}

function wrapPdfText(text: string, maxWidthPt: number, fontSize: number, bold = false): string[] {
  const safe = normalizePdfText(text).replace(/\s+/g, " ").trim();
  if (!safe) return [""];
  const words = safe.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidthPt(candidate, fontSize, bold) <= maxWidthPt) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break overly long unspaced tokens
      if (estimateTextWidthPt(word, fontSize, bold) > maxWidthPt) {
        let chunk = "";
        for (const ch of word) {
          if (estimateTextWidthPt(chunk + ch, fontSize, bold) > maxWidthPt && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

interface PdfImageResource {
  name: string;
  widthPx: number;
  heightPx: number;
  jpegBytes: Uint8Array;
}

class SimplePdfBuilder {
  private pages: string[][] = [];
  private currentOps: string[] = [];
  private cursorY = PDF_PAGE_H - PDF_MARGIN_TOP;
  private images: PdfImageResource[] = [];

  constructor() {
    this.startNewPage();
  }

  private startNewPage(): void {
    this.currentOps = [];
    this.pages.push(this.currentOps);
    this.cursorY = PDF_PAGE_H - PDF_MARGIN_TOP;
  }

  ensureSpace(requiredPt: number): void {
    if (this.cursorY - requiredPt < PDF_MARGIN_BOTTOM) {
      this.startNewPage();
    }
  }

  get y(): number {
    return this.cursorY;
  }

  moveDown(pt: number): void {
    this.cursorY -= pt;
  }

  drawRect(
    x: number,
    yTop: number,
    w: number,
    h: number,
    fillRgb?: [number, number, number],
    strokeRgb?: [number, number, number],
    lineWidth = 0.5,
  ): void {
    const yBottom = yTop - h;
    this.currentOps.push("q");
    if (fillRgb) this.currentOps.push(`${fillRgb[0].toFixed(3)} ${fillRgb[1].toFixed(3)} ${fillRgb[2].toFixed(3)} rg`);
    if (strokeRgb) {
      this.currentOps.push(`${strokeRgb[0].toFixed(3)} ${strokeRgb[1].toFixed(3)} ${strokeRgb[2].toFixed(3)} RG`);
      this.currentOps.push(`${lineWidth.toFixed(2)} w`);
    }
    const op = fillRgb && strokeRgb ? "B" : fillRgb ? "f" : "S";
    this.currentOps.push(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
    this.currentOps.push("Q");
  }

  drawTextLine(
    text: string,
    x: number,
    baselineY: number,
    size: number,
    bold: boolean,
    rgb: [number, number, number],
  ): void {
    const fontKey = bold ? "F2" : "F1";
    this.currentOps.push(
      `BT /${fontKey} ${size.toFixed(1)} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${baselineY.toFixed(2)} Tm (${escapePdfLiteral(text)}) Tj ET`,
    );
  }

  drawSectionHeading(text: string): void {
    this.ensureSpace(28);
    this.moveDown(4);
    this.drawRect(PDF_MARGIN_X, this.cursorY, PDF_CONTENT_W, 18, [0.91, 0.95, 0.98], [0.76, 0.85, 0.91], 0.5);
    this.drawTextLine(text, PDF_MARGIN_X + 7, this.cursorY - 12.8, 10, true, [0.09, 0.23, 0.36]);
    this.moveDown(24);
  }

  drawParagraph(text: string, fontSize = 8.8, bold = false, rgb: [number, number, number] = [0.12, 0.16, 0.21], indent = 0): void {
    const lineHeight = fontSize * 1.38;
    const lines = wrapPdfText(text, PDF_CONTENT_W - indent, fontSize, bold);
    for (const line of lines) {
      this.ensureSpace(lineHeight + 2);
      this.drawTextLine(line, PDF_MARGIN_X + indent, this.cursorY - fontSize, fontSize, bold, rgb);
      this.moveDown(lineHeight);
    }
    this.moveDown(3);
  }

  drawCallout(
    title: string,
    paragraphs: string[],
    fillRgb: [number, number, number],
    borderRgb: [number, number, number],
    textRgb: [number, number, number],
  ): void {
    const padX = 10;
    const padY = 8;
    const innerW = PDF_CONTENT_W - padX * 2;
    const wrapped: Array<{ text: string; bold: boolean; size: number }> = [
      { text: title, bold: true, size: 9 },
    ];
    for (const p of paragraphs) {
      for (const l of wrapPdfText(p, innerW, 8.3, false)) {
        wrapped.push({ text: l, bold: false, size: 8.3 });
      }
    }
    const lineH = 11.8;
    const boxH = padY * 2 + wrapped.length * lineH;
    this.ensureSpace(boxH + 8);
    const startY = this.cursorY;
    this.drawRect(PDF_MARGIN_X, startY, PDF_CONTENT_W, boxH, fillRgb, borderRgb, 0.8);
    this.drawRect(PDF_MARGIN_X, startY, 3.5, boxH, borderRgb);
    let ty = startY - padY;
    for (const item of wrapped) {
      this.drawTextLine(item.text, PDF_MARGIN_X + padX, ty - item.size, item.size, item.bold, textRgb);
      ty -= lineH;
    }
    this.cursorY = startY - boxH - 8;
  }

  drawTable(headers: string[], rows: string[][], colRatios?: number[]): void {
    const colCount = Math.max(1, headers.length);
    const ratios =
      colRatios && colRatios.length === colCount
        ? colRatios
        : Array.from({ length: colCount }, () => 1 / colCount);
    const ratioSum = ratios.reduce((a, b) => a + b, 0);
    const colWidths = ratios.map((r) => (r / ratioSum) * PDF_CONTENT_W);
    const padX = 5;
    const padY = 4;
    const fontSize = colCount > 6 ? 7.2 : 8.2;
    const lineH = fontSize * 1.32;

    const drawHeaderRow = () => {
      const headerWrapped = headers.map((h, idx) =>
        wrapPdfText(h, Math.max(24, colWidths[idx] - padX * 2), fontSize, true),
      );
      const maxLines = Math.max(1, ...headerWrapped.map((l) => l.length));
      const rowH = maxLines * lineH + padY * 2;
      this.ensureSpace(rowH + 18);
      const topY = this.cursorY;
      let cx = PDF_MARGIN_X;
      for (let c = 0; c < colCount; c++) {
        this.drawRect(cx, topY, colWidths[c], rowH, [0.85, 0.92, 0.97], [0.6, 0.66, 0.7], 0.45);
        let ly = topY - padY;
        for (const line of headerWrapped[c]) {
          this.drawTextLine(line, cx + padX, ly - fontSize, fontSize, true, [0.09, 0.23, 0.36]);
          ly -= lineH;
        }
        cx += colWidths[c];
      }
      this.cursorY = topY - rowH;
    };

    drawHeaderRow();

    rows.forEach((row, rIdx) => {
      const cellWrapped = Array.from({ length: colCount }, (_, c) =>
        wrapPdfText(row[c] ?? "—", Math.max(24, colWidths[c] - padX * 2), fontSize, c === 0),
      );
      const maxLines = Math.max(1, ...cellWrapped.map((l) => l.length));
      const rowH = maxLines * lineH + padY * 2;

      if (this.cursorY - rowH < PDF_MARGIN_BOTTOM) {
        this.startNewPage();
        drawHeaderRow();
      }

      const topY = this.cursorY;
      const fill: [number, number, number] = rIdx % 2 === 1 ? [0.97, 0.98, 0.99] : [1, 1, 1];
      let cx = PDF_MARGIN_X;
      for (let c = 0; c < colCount; c++) {
        this.drawRect(cx, topY, colWidths[c], rowH, fill, [0.76, 0.8, 0.84], 0.4);
        let ly = topY - padY;
        for (const line of cellWrapped[c]) {
          this.drawTextLine(line, cx + padX, ly - fontSize, fontSize, c === 0, [0.12, 0.16, 0.21]);
          ly -= lineH;
        }
        cx += colWidths[c];
      }
      this.cursorY = topY - rowH;
    });

    this.moveDown(10);
  }

  drawJpegImage(jpegBytes: Uint8Array, widthPx: number, heightPx: number, caption?: string): void {
    const name = `Im${this.images.length + 1}`;
    this.images.push({ name, widthPx: Math.max(1, widthPx), heightPx: Math.max(1, heightPx), jpegBytes });

    const maxW = PDF_CONTENT_W;
    const maxH = 220;
    const aspect = widthPx > 0 && heightPx > 0 ? widthPx / heightPx : 16 / 9;
    let drawW = maxW;
    let drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }
    const totalNeeded = drawH + (caption ? 22 : 10);
    this.ensureSpace(totalNeeded);
    const x = PDF_MARGIN_X + (PDF_CONTENT_W - drawW) / 2;
    const yBottom = this.cursorY - drawH;
    this.drawRect(x - 2, this.cursorY + 2, drawW + 4, drawH + 4, [1, 1, 1], [0.82, 0.87, 0.9], 0.5);
    this.currentOps.push(
      `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${yBottom.toFixed(2)} cm /${name} Do Q`,
    );
    this.cursorY = yBottom - 8;
    if (caption) {
      this.drawParagraph(caption, 7.8, false, [0.35, 0.43, 0.5]);
    }
  }

  finalize(footerLeft: string): Uint8Array {
    const totalPages = this.pages.length;

    // Stamp running footer on every page
    this.pages.forEach((ops, idx) => {
      const footerY = 24;
      const lineY = 34;
      ops.push(
        `q 0.78 0.83 0.87 RG 0.5 w ${PDF_MARGIN_X.toFixed(2)} ${lineY.toFixed(2)} m ${(PDF_PAGE_W - PDF_MARGIN_X).toFixed(2)} ${lineY.toFixed(2)} l S Q`,
      );
      ops.push(
        `BT /F1 7.5 Tf 0.35 0.43 0.50 rg 1 0 0 1 ${PDF_MARGIN_X.toFixed(2)} ${footerY.toFixed(2)} Tm (${escapePdfLiteral(footerLeft)}) Tj ET`,
      );
      const pageLabel = `Page ${idx + 1} of ${totalPages}`;
      const labelW = estimateTextWidthPt(pageLabel, 7.5, true);
      ops.push(
        `BT /F2 7.5 Tf 0.09 0.23 0.36 rg 1 0 0 1 ${(PDF_PAGE_W - PDF_MARGIN_X - labelW).toFixed(2)} ${footerY.toFixed(2)} Tm (${escapePdfLiteral(pageLabel)}) Tj ET`,
      );
    });

    // Assemble PDF objects:
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold,
    // 5..: Image XObjects, then pairs of (Page, ContentStream)
    const objects: Uint8Array[] = [];
    const addObj = (content: string | Uint8Array): number => {
      objects.push(typeof content === "string" ? encodeUtf8(content) : content);
      return objects.length;
    };

    // Placeholders for Catalog (1) and Pages (2)
    addObj("");
    addObj("");
    const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

    const imageObjMap: Array<{ name: string; id: number }> = [];
    for (const img of this.images) {
      const header = encodeUtf8(
        `<< /Type /XObject /Subtype /Image /Width ${Math.round(img.widthPx)} /Height ${Math.round(img.heightPx)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.jpegBytes.length} >>\nstream\n`,
      );
      const footer = encodeUtf8("\nendstream");
      const combined = new Uint8Array(header.length + img.jpegBytes.length + footer.length);
      combined.set(header, 0);
      combined.set(img.jpegBytes, header.length);
      combined.set(footer, header.length + img.jpegBytes.length);
      const id = addObj(combined);
      imageObjMap.push({ name: img.name, id });
    }

    const xObjectDict =
      imageObjMap.length > 0
        ? ` /XObject << ${imageObjMap.map((m) => `/${m.name} ${m.id} 0 R`).join(" ")} >>`
        : "";

    const pageIds: number[] = [];
    for (const ops of this.pages) {
      const streamBytes = encodeUtf8(ops.join("\n"));
      const contentHead = encodeUtf8(`<< /Length ${streamBytes.length} >>\nstream\n`);
      const contentTail = encodeUtf8("\nendstream");
      const contentObj = new Uint8Array(contentHead.length + streamBytes.length + contentTail.length);
      contentObj.set(contentHead, 0);
      contentObj.set(streamBytes, contentHead.length);
      contentObj.set(contentTail, contentHead.length + streamBytes.length);
      const contentId = addObj(contentObj);

      const pageId = addObj(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_PAGE_W.toFixed(2)} ${PDF_PAGE_H.toFixed(2)}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >>${xObjectDict} >> /Contents ${contentId} 0 R >>`,
      );
      pageIds.push(pageId);
    }

    objects[0] = encodeUtf8("<< /Type /Catalog /Pages 2 0 R >>");
    objects[1] = encodeUtf8(
      `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`,
    );

    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let byteOffset = 0;

    const pushChunk = (bytes: Uint8Array) => {
      chunks.push(bytes);
      byteOffset += bytes.length;
    };

    pushChunk(encodeUtf8("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));

    objects.forEach((objBytes, idx) => {
      offsets.push(byteOffset);
      pushChunk(encodeUtf8(`${idx + 1} 0 obj\n`));
      pushChunk(objBytes);
      pushChunk(encodeUtf8("\nendobj\n"));
    });

    const xrefStart = byteOffset;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    pushChunk(encodeUtf8(xref));

    const result = new Uint8Array(byteOffset);
    let pos = 0;
    for (const chunk of chunks) {
      result.set(chunk, pos);
      pos += chunk.length;
    }
    return result;
  }
}

/**
 * Generates a multi-page A4 binary PDF engineering calculation report formatted according
 * to GPT-1, GPT-2, and GPT-3 specifications.
 */
export function generateCalculationReportPdfBytes(
  report: EngineeringCalculationReportData,
): Uint8Array {
  const pdf = new SimplePdfBuilder();

  // Top Linkoteq Navy Header Banner
  const bannerTop = pdf.y;
  const bannerH = 62;
  pdf.drawRect(PDF_MARGIN_X, bannerTop, PDF_CONTENT_W, bannerH, [0.09, 0.23, 0.36]);
  pdf.drawTextLine(report.identity.brand, PDF_MARGIN_X + 12, bannerTop - 18, 9, true, [0.75, 0.87, 0.96]);
  pdf.drawTextLine(report.identity.reportTitle, PDF_MARGIN_X + 12, bannerTop - 36, 13.5, true, [1, 1, 1]);
  pdf.drawTextLine(
    `Module: ${report.identity.moduleSlug}  |  Readiness: ${report.identity.engineeringReadiness} (${report.identity.lifecycleStatus})  |  Core ${report.identity.coreSchemaVersion}  |  Run: ${report.identity.runId}`,
    PDF_MARGIN_X + 12,
    bannerTop - 52,
    7.6,
    false,
    [0.85, 0.91, 0.96],
  );
  pdf.moveDown(bannerH + 12);

  // 1. Document Control & Project Metadata
  pdf.drawSectionHeading("1. Document Control & Project Metadata");
  pdf.drawTable(
    ["Field", "Value", "Field", "Value"],
    [
      ["Project Name", report.project.projectName, "Project Number", report.project.projectNumber],
      ["Client", report.project.client, "Calculation Date", report.project.date],
      ["Prepared By", report.project.preparedBy, "Checked / Reviewed By", report.project.checkedBy],
      ["Category", report.identity.category, "Report Revision", report.identity.reportRevision],
      ["Readiness Status", `${report.identity.engineeringReadiness} (${report.identity.lifecycleStatus})`, "Generated (UTC)", report.identity.generatedAtIso],
    ],
    [0.19, 0.31, 0.21, 0.29],
  );

  // 2. Governing Standard, Unit System & Scope
  pdf.drawSectionHeading("2. Governing Standard, Unit System & Scope");
  pdf.drawTable(
    ["Specification Item", "Details"],
    [
      ["Jurisdiction", report.standard.jurisdiction],
      ["Governing Standard / Edition", report.standard.codeEdition],
      ["Applicable Clauses", report.standard.clauses],
      ["Unit System", report.standard.units],
      ["Supported Scope", report.standard.supportedScope],
      ["Reference Source", report.standard.sourceReference],
      ["Canonical Route", report.identity.canonicalRoute],
    ],
    [0.28, 0.72],
  );

  // 3. Input Parameters Summary
  pdf.drawSectionHeading("3. Input Parameters Summary");
  if (report.inputs.length > 0) {
    pdf.drawTable(
      ["Parameter / Symbol", "Entered Value", "Unit", "Section / Basis"],
      report.inputs.map((item) => [item.parameter, item.value, item.unit, item.group]),
      [0.38, 0.2, 0.14, 0.28],
    );
  } else {
    pdf.drawParagraph("No active scalar inputs captured.");
  }

  // 4. Engineering Diagram(s)
  const jpegFigures = report.figures.filter((f) => f.jpegBytes && f.jpegBytes.length > 0);
  if (jpegFigures.length > 0) {
    pdf.drawSectionHeading("4. Engineering Diagram & Geometry Reference");
    jpegFigures.forEach((fig, idx) => {
      pdf.drawParagraph(`Figure ${idx + 1}: ${fig.title}`, 8.8, true, [0.12, 0.31, 0.47]);
      pdf.drawJpegImage(fig.jpegBytes!, fig.widthPx, fig.heightPx, fig.caption);
    });
  }

  // 5. Calculated Results & Governing Checks
  pdf.drawSectionHeading("5. Calculated Results & Governing Checks");
  if (report.results.length > 0) {
    pdf.drawTable(
      ["Calculated Metric / Output", "Value", "Status / Basis"],
      report.results.map((r) => [r.metric, r.value, r.status]),
      [0.44, 0.28, 0.28],
    );
  }
  for (const tbl of report.tables) {
    pdf.drawParagraph(tbl.title, 8.8, true, [0.12, 0.31, 0.47]);
    pdf.drawTable(tbl.headers, tbl.rows);
  }
  if (report.results.length === 0 && report.tables.length === 0) {
    pdf.drawParagraph("Verify that all input fields are valid to populate calculated results.");
  }

  // 6. Calculation Narrative & Traceability Chain
  pdf.drawSectionHeading("6. Calculation Narrative & Traceability Chain");
  for (const line of report.narrative) {
    pdf.drawParagraph(`- ${line}`, 8.4, false, [0.12, 0.16, 0.21], 4);
  }
  pdf.drawParagraph("GPT-1 / GPT-2 / GPT-3 Provenance & Traceability:", 8.6, true, [0.12, 0.31, 0.47]);
  for (const step of report.traceabilityChain) {
    pdf.drawParagraph(`- ${step}`, 8.1, false, [0.22, 0.28, 0.34], 4);
  }

  // 7. Warnings, Assumptions & Limitations
  pdf.drawSectionHeading("7. Warnings, Assumptions & Limitations");
  if (report.warnings.length > 0) {
    pdf.drawCallout(
      "Active Engineering Warnings & Applicability Notices",
      report.warnings.map((w) => `- ${w}`),
      [1.0, 0.97, 0.91],
      [0.89, 0.7, 0.36],
      [0.41, 0.3, 0.08],
    );
  }
  if (report.assumptions.length > 0) {
    pdf.drawParagraph("Engineering Assumptions:", 8.6, true, [0.12, 0.31, 0.47]);
    for (const a of report.assumptions) {
      pdf.drawParagraph(`- ${a}`, 8.2, false, [0.12, 0.16, 0.21], 4);
    }
  }
  if (report.limitations.length > 0) {
    pdf.drawParagraph("Known Limitations & Scope Boundaries:", 8.6, true, [0.12, 0.31, 0.47]);
    for (const lim of report.limitations) {
      pdf.drawParagraph(`- ${lim}`, 8.2, false, [0.12, 0.16, 0.21], 4);
    }
  }

  // 8. Engineering Responsibility & Disclaimer
  pdf.drawSectionHeading("8. Engineering Responsibility & Verification Statement");
  pdf.drawCallout(
    "Professional Responsibility & Non-Approval Notice",
    [report.disclaimer],
    [1.0, 0.97, 0.91],
    [0.89, 0.7, 0.36],
    [0.41, 0.3, 0.08],
  );

  return pdf.finalize(
    `LINKOTEQ ENGINEERING TECHNOLOGY  |  ${report.identity.moduleSlug}  |  ${report.identity.engineeringReadiness} Preview — Independent PE / P.Eng. Review Required`,
  );
}
