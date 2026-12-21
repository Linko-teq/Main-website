"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  buildEngineeringCalculationReport,
  determineWorkspaceTabMode,
  generateCalculationReportDocxBytes,
  generateCalculationReportPdfBytes,
  type EngineeringCalculationReportData,
  type ReportFigureBlock,
  type ReportInputRow,
  type ReportModuleMetadata,
  type ReportProjectMetadata,
  type ReportResultRow,
  type ReportTableBlock,
} from "@/lib/linkoteq-modules/calculation-report";
import styles from "./modules.module.css";

type ActiveTab = "workspace" | "inputs" | "results" | "report";

interface CapturedFigurePreview {
  title: string;
  caption: string;
  svgMarkup: string;
  widthPx: number;
  heightPx: number;
}

interface CapturedSnapshot {
  inputs: ReportInputRow[];
  results: ReportResultRow[];
  tables: ReportTableBlock[];
  narrative: string[];
  warnings: string[];
  figures: CapturedFigurePreview[];
}

function cleanText(raw: string | null | undefined): string {
  return (raw ?? "").replace(/\s+/g, " ").trim();
}

function splitLabelAndUnit(rawLabel: string, explicitUnit?: string): { parameter: string; unit: string } {
  const unitFromSibling = cleanText(explicitUnit);
  const cleaned = cleanText(rawLabel);
  if (unitFromSibling) {
    return { parameter: cleaned, unit: unitFromSibling };
  }
  const parenMatch = cleaned.match(/^(.*?)\s*\(([^()]{1,22})\)\s*$/);
  if (parenMatch) {
    const candidateUnit = cleanText(parenMatch[2]);
    if (
      candidateUnit &&
      !/^(?:e\.g\.|see|optional|corners|positive|negative|approx)/i.test(candidateUnit) &&
      candidateUnit.length <= 16
    ) {
      return { parameter: cleanText(parenMatch[1]), unit: candidateUnit };
    }
  }
  return { parameter: cleaned, unit: "—" };
}

function hasAnyClass(el: Element, classes: Array<string | undefined>): boolean {
  return classes.some((cls) => Boolean(cls) && el.classList.contains(cls as string));
}

function hasFormControls(el: Element): boolean {
  return el.querySelector('input:not([type="hidden"]):not([type="radio"]), select, textarea') !== null;
}

function isLikelyResultsElement(el: Element): boolean {
  if (
    hasAnyClass(el, [
      styles.resultPanel,
      styles.rightColumn,
      styles.cardHighlight,
    ])
  ) {
    return true;
  }
  if (el.getAttribute("aria-live") === "polite") return true;
  if (
    el.querySelector(
      `.${styles.resultCard}, .${styles.metricCard}, .${styles.metricBox}, .${styles.resultGrid}, .${styles.checkTable}, .${styles.moduleTable}, .${styles.diagramSvg}, .${styles.moduleDiagram}`,
    ) &&
    !el.matches("form")
  ) {
    return true;
  }
  return false;
}

/**
 * Classifies live DOM panels inside any Linkoteq module (classic 1-39 & Stage 2+ & future)
 * so unified/split tabs show and hide the right regions without unmounting React state.
 */
function classifyWorkspacePanels(root: HTMLElement): { inputCount: number; groupCount: number } {
  root.querySelectorAll("[data-lq-role]").forEach((el) => el.removeAttribute("data-lq-role"));
  root.querySelectorAll("[data-lq-grid]").forEach((el) => el.removeAttribute("data-lq-grid"));

  const gridClassList = [styles.workspace, styles.workspaceGrid, styles.twoColumn, styles.grid].filter(Boolean);
  const grids: HTMLElement[] = [];

  for (const cls of gridClassList) {
    root.querySelectorAll<HTMLElement>(`.${cls}`).forEach((el) => {
      if (!grids.includes(el)) grids.push(el);
    });
  }

  // Keep only top-most layout grids that actually have >= 2 column children (skip nested small grids)
  const primaryGrids = grids.filter((g) => {
    const parentGrid = g.parentElement?.closest("[data-lq-grid-candidate='true']");
    if (parentGrid) return false;
    if (g.children.length >= 2) {
      g.setAttribute("data-lq-grid-candidate", "true");
      return true;
    }
    return false;
  });
  root.querySelectorAll("[data-lq-grid-candidate]").forEach((el) => el.removeAttribute("data-lq-grid-candidate"));

  let primaryGrid: HTMLElement | null = null;
  for (const g of primaryGrids) {
    const children = Array.from(g.children) as HTMLElement[];
    if (children.length < 2) continue;
    const first = children[0];
    const rest = children.slice(1);
    const firstHasInputs = first.matches("form") || hasAnyClass(first, [styles.inputPanel]) || hasFormControls(first);
    const restHasResults = rest.some((c) => isLikelyResultsElement(c));

    if (firstHasInputs || restHasResults) {
      primaryGrid = g;
      g.setAttribute("data-lq-grid", "true");
      first.setAttribute("data-lq-role", "inputs");
      for (const r of rest) {
        r.setAttribute("data-lq-role", "results");
      }
      break;
    }
  }

  // Tag sibling panels outside the primary grid (preset bars, headers, full-width result tables, notices)
  const container =
    (primaryGrid?.parentElement && primaryGrid.parentElement !== root
      ? primaryGrid.parentElement
      : root) as HTMLElement;

  let seenPrimaryGrid = false;
  for (const child of Array.from(container.children) as HTMLElement[]) {
    if (child === primaryGrid) {
      seenPrimaryGrid = true;
      continue;
    }
    if (child.hasAttribute("data-lq-role")) continue;

    if (
      hasAnyClass(child, [
        styles.presetBar,
        styles.header,
        styles.workspaceHeader,
        styles.errorAlert,
        styles.errorBanner,
      ])
    ) {
      child.setAttribute("data-lq-role", "shared");
      continue;
    }

    if (hasAnyClass(child, [styles.notice])) {
      child.setAttribute("data-lq-role", "shared");
      continue;
    }

    if (!seenPrimaryGrid) {
      // Mode selector or intro bar before the workspace grid stays shared
      child.setAttribute("data-lq-role", "shared");
    } else if (isLikelyResultsElement(child) || !hasFormControls(child)) {
      // Full-width result tables, scope cards, or secondary result blocks after the grid
      child.setAttribute("data-lq-role", "results");
    } else {
      child.setAttribute("data-lq-role", "shared");
    }
  }

  const inputScope = root.querySelector<HTMLElement>('[data-lq-role="inputs"]') ?? root;
  const controls = inputScope.querySelectorAll(
    'input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), select, textarea',
  );
  const groupSelectors = [
    "fieldset",
    styles.controlGroup ? `.${styles.controlGroup}` : "",
    styles.fieldGroup ? `.${styles.fieldGroup}` : "",
    styles.groupBlock ? `.${styles.groupBlock}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  const groups = groupSelectors ? inputScope.querySelectorAll(groupSelectors) : [];

  return {
    inputCount: controls.length,
    groupCount: groups.length,
  };
}

function getGroupHeading(el: Element): string {
  const fieldset = el.closest("fieldset");
  if (fieldset) {
    const legend = cleanText(fieldset.querySelector("legend")?.textContent);
    if (legend) return legend;
  }
  const groupClasses = [styles.controlGroup, styles.fieldGroup, styles.groupBlock].filter(Boolean);
  for (const cls of groupClasses) {
    const group = el.closest(`.${cls}`);
    if (group) {
      const heading = cleanText(
        group.querySelector(`.${styles.groupTitle}, .${styles.groupHeading}, h3, h4, h2`)?.textContent,
      );
      if (heading) return heading;
    }
  }
  const panel = el.closest(`.${styles.panel}, .${styles.inputPanel}, .${styles.card}`);
  if (panel) {
    const heading = cleanText(panel.querySelector("h2, h3")?.textContent);
    if (heading) return heading;
  }
  return "Design Inputs";
}

function captureDomSnapshot(root: HTMLElement): CapturedSnapshot {
  const inputs: ReportInputRow[] = [];
  const seenInputKeys = new Set<string>();

  const inputContainers = Array.from(
    root.querySelectorAll<HTMLElement>('[data-lq-role="inputs"], [data-lq-role="shared"]'),
  );
  const scanRoots = inputContainers.length > 0 ? inputContainers : [root];

  for (const container of scanRoots) {
    const controls = container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type="hidden"]):not([type="radio"]), select, textarea',
    );
    controls.forEach((ctrl) => {
      if (ctrl.closest("table")) return;
      let rawLabel = "";
      let explicitUnit = "";

      if (ctrl.id) {
        const linked = root.querySelector(`label[for="${CSS.escape(ctrl.id)}"]`);
        if (linked) rawLabel = cleanText(linked.textContent);
      }
      if (!rawLabel) {
        const parentLabel = ctrl.closest("label");
        if (parentLabel) {
          const clone = parentLabel.cloneNode(true) as HTMLElement;
          clone.querySelectorAll("input, select, textarea").forEach((n) => n.remove());
          const unitEl = clone.querySelector(`.${styles.unitTag}, .${styles.fieldUnit}`);
          if (unitEl) {
            explicitUnit = cleanText(unitEl.textContent);
            unitEl.remove();
          }
          rawLabel = cleanText(clone.textContent);
        }
      }
      if (!rawLabel && ctrl.parentElement) {
        const row = ctrl.closest(`.${styles.fieldRow}`) ?? ctrl.parentElement;
        const lbl = row.querySelector(`.${styles.fieldLabel}, .${styles.label}, label`);
        if (lbl) rawLabel = cleanText(lbl.textContent);
      }

      const rowContainer = ctrl.closest(`.${styles.fieldRow}`) ?? ctrl.parentElement;
      if (!explicitUnit && rowContainer) {
        const unitNode = rowContainer.querySelector(`.${styles.fieldUnit}, .${styles.unitTag}`);
        if (unitNode) explicitUnit = cleanText(unitNode.textContent);
      }

      if (!rawLabel) {
        rawLabel = cleanText(ctrl.getAttribute("aria-label") || ctrl.name || ctrl.id || "Parameter");
      }

      let value = "";
      if (ctrl instanceof HTMLSelectElement) {
        const opt = ctrl.options[ctrl.selectedIndex];
        value = cleanText(opt?.textContent || ctrl.value);
      } else if (ctrl instanceof HTMLInputElement && ctrl.type === "checkbox") {
        value = ctrl.checked ? "Yes" : "No";
      } else {
        value = cleanText(ctrl.value);
      }

      const { parameter, unit } = splitLabelAndUnit(rawLabel, explicitUnit);
      const group = getGroupHeading(ctrl);
      const dedupeKey = `${group}|${parameter}|${value}`;
      if (parameter && !seenInputKeys.has(dedupeKey)) {
        seenInputKeys.add(dedupeKey);
        inputs.push({ parameter, value: value || "—", unit, group });
      }
    });
  }

  // Capture results & metrics
  const resultScope = Array.from(root.querySelectorAll<HTMLElement>('[data-lq-role="results"]'));
  const resultRoots = resultScope.length > 0 ? resultScope : [root];

  const results: ReportResultRow[] = [];
  const seenResultKeys = new Set<string>();

  const cardSelectors = [
    styles.resultCard,
    styles.metricCard,
    styles.metricBox,
    styles.modifierItem,
    styles.modifierItemHighlight,
  ]
    .filter(Boolean)
    .map((c) => `.${c}`)
    .join(", ");

  for (const rRoot of resultRoots) {
    if (cardSelectors) {
      rRoot.querySelectorAll<HTMLElement>(cardSelectors).forEach((card) => {
        const label = cleanText(
          card.querySelector(`.${styles.metricLabel}, .${styles.modLabel}, span`)?.textContent,
        );
        const value = cleanText(
          card.querySelector(
            `.${styles.metricValue}, .${styles.metricVal}, .${styles.metricValPass}, .${styles.metricValWarn}, .${styles.modVal}, .${styles.modValHighlight}, strong`,
          )?.textContent,
        );
        const badge = cleanText(
          card.querySelector(
            `.${styles.statusPass}, .${styles.statusReview}, .${styles.statusWarn}, .${styles.statusFail}, .${styles.badgePass}, .${styles.badgeWarn}, .${styles.badgeFail}, .${styles.statusBadgePass}, .${styles.statusBadgeFail}`,
          )?.textContent,
        );
        if (label && value && label !== value) {
          const key = `${label}|${value}`;
          if (!seenResultKeys.has(key)) {
            seenResultKeys.add(key);
            results.push({ metric: label, value, status: badge || "Calculated" });
          }
        }
      });
    }

    // Summary banner cards (overall status)
    if (styles.summaryCard) {
      rRoot.querySelectorAll<HTMLElement>(`.${styles.summaryCard}`).forEach((card) => {
        const label = cleanText(card.querySelector(`.${styles.summaryLabel}`)?.textContent);
        const badge = cleanText(
          card.querySelector(
            `.${styles.statusBadgePass}, .${styles.statusBadgeFail}, .${styles.badgePass}, .${styles.badgeWarn}, .${styles.badgeFail}`,
          )?.textContent,
        );
        const detail = cleanText(card.querySelector(`.${styles.summaryDetail}`)?.textContent);
        if (label && (badge || detail)) {
          const key = `${label}|${badge || detail}`;
          if (!seenResultKeys.has(key)) {
            seenResultKeys.add(key);
            results.push({ metric: label, value: detail || badge, status: badge || "Summary" });
          }
        }
      });
    }
  }

  // Capture result tables
  const tables: ReportTableBlock[] = [];
  for (const rRoot of resultRoots) {
    rRoot.querySelectorAll("table").forEach((tbl, tblIdx) => {
      const headerCells = Array.from(tbl.querySelectorAll("thead tr:last-child th, thead tr:first-child th"));
      let headers = headerCells.map((th) => cleanText(th.textContent));
      const bodyRows = Array.from(tbl.querySelectorAll("tbody tr"));
      const rawRows: string[][] = [];

      if (headers.length === 0 && bodyRows.length > 0) {
        // Key-value table without thead (e.g. <tr><th>Label</th><td>Value</td></tr>)
        headers = ["Check / Parameter", "Calculated Value"];
        bodyRows.forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("th, td")).map((c) => cleanText(c.textContent));
          if (cells.length >= 2) rawRows.push([cells[0], cells.slice(1).join(" | ")]);
        });
      } else {
        // Identify radio-only "Select" columns to drop from exported tables
        const dropCols = new Set<number>();
        headers.forEach((h, idx) => {
          if (/^select$/i.test(h)) dropCols.add(idx);
        });
        headers = headers.filter((_, idx) => !dropCols.has(idx));

        bodyRows.forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("th, td"))
            .filter((_, idx) => !dropCols.has(idx))
            .map((c) => cleanText(c.textContent));
          if (cells.some((c) => c.length > 0)) rawRows.push(cells);
        });
      }

      if (headers.length > 0 && rawRows.length > 0) {
        const section = tbl.closest(`.${styles.panel}, .${styles.card}, .${styles.resultPanel}, section`);
        const heading =
          cleanText(
            tbl.closest(`.${styles.tableWrapper}, .${styles.tableResponsive}`)?.previousElementSibling?.textContent,
          ) ||
          cleanText(section?.querySelector("h2, h3, h4")?.textContent) ||
          `Engineering Check Table ${tblIdx + 1}`;
        tables.push({ title: heading, headers, rows: rawRows });
      }
    });
  }

  // Capture calculation trace / formula narrative
  const narrative: string[] = [];
  for (const rRoot of resultRoots) {
    if (styles.formula) {
      rRoot.querySelectorAll(`.${styles.formula}`).forEach((el) => {
        const txt = cleanText(el.textContent);
        if (txt) narrative.push(txt);
      });
    }
    if (styles.compRow) {
      rRoot.querySelectorAll(`.${styles.compRow}`).forEach((el) => {
        const txt = cleanText(el.textContent);
        if (txt) narrative.push(txt);
      });
    }
    rRoot.querySelectorAll("h3, h4").forEach((heading) => {
      const hText = cleanText(heading.textContent);
      if (/trace|formula|basis|method|equilibrium|summary/i.test(hText)) {
        let sib = heading.nextElementSibling;
        while (sib && sib.tagName === "P") {
          const pText = cleanText(sib.textContent);
          if (pText) narrative.push(`${hText}: ${pText}`);
          sib = sib.nextElementSibling;
        }
      }
    });
  }

  // Capture warnings & alerts across full module (never suppress safety notices)
  const warnings: string[] = [];
  const warningSelectors = [
    '[role="alert"]',
    styles.errorAlert ? `.${styles.errorAlert}` : "",
    styles.errorBanner ? `.${styles.errorBanner}` : "",
    styles.warningList ? `.${styles.warningList} li` : "",
    styles.notice ? `.${styles.notice}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  if (warningSelectors) {
    root.querySelectorAll(warningSelectors).forEach((el) => {
      const txt = cleanText(el.textContent);
      if (txt) warnings.push(txt);
    });
  }

  // Capture live calculation SVG figures
  const figures: CapturedFigurePreview[] = [];
  const seenSvgs = new Set<SVGSVGElement>();
  for (const rRoot of resultRoots) {
    rRoot.querySelectorAll<SVGSVGElement>("svg").forEach((svg, idx) => {
      if (seenSvgs.has(svg)) return;
      const vb = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
      const widthPx = vb && vb.length === 4 && vb[2] > 0 ? vb[2] : svg.clientWidth || 600;
      const heightPx = vb && vb.length === 4 && vb[3] > 0 ? vb[3] : svg.clientHeight || 340;
      if (widthPx < 140 || heightPx < 60) return;
      seenSvgs.add(svg);

      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.querySelectorAll("script, foreignObject").forEach((node) => node.remove());
      clone.querySelectorAll("*").forEach((el) => {
        for (const attr of Array.from(el.attributes)) {
          if (/^on/i.test(attr.name) || /^javascript:/i.test(attr.value.trim())) {
            el.removeAttribute(attr.name);
          }
        }
      });
      if (!clone.getAttribute("xmlns")) clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      if (!clone.getAttribute("width")) clone.setAttribute("width", String(Math.round(widthPx)));
      if (!clone.getAttribute("height")) clone.setAttribute("height", String(Math.round(heightPx)));
      // Ensure currentColor resolves cleanly in standalone SVG / canvas rasterization
      if (!clone.getAttribute("color")) clone.setAttribute("color", "#143b47");

      const container = svg.closest(`figure, .${styles.diagramContainer}, .${styles.diagramWrapper}`);
      const title =
        cleanText(svg.querySelector("title")?.textContent) ||
        cleanText(container?.querySelector(`.${styles.diagramTitle}, .${styles.diagramHeading}, h3, h2`)?.textContent) ||
        cleanText(svg.getAttribute("aria-label")) ||
        `Calculation Diagram ${idx + 1}`;
      const caption = cleanText(container?.querySelector("figcaption")?.textContent);

      figures.push({
        title,
        caption,
        svgMarkup: new XMLSerializer().serializeToString(clone),
        widthPx,
        heightPx,
      });
    });
  }

  return { inputs, results, tables, narrative, warnings, figures };
}

async function rasterizeSvgFigure(
  fig: CapturedFigurePreview,
): Promise<{ pngBytes?: Uint8Array; jpegBytes?: Uint8Array; widthPx: number; heightPx: number }> {
  const scale = 2;
  const targetW = Math.min(1200, Math.max(360, Math.round(fig.widthPx * scale)));
  const targetH = Math.min(800, Math.max(180, Math.round(fig.heightPx * scale)));

  return new Promise((resolve) => {
    try {
      const svgBlob = new Blob([fig.svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = async () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve({ widthPx: targetW, heightPx: targetH });
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          URL.revokeObjectURL(url);

          const toBytes = (mime: string, quality?: number) =>
            new Promise<Uint8Array | undefined>((res) => {
              canvas.toBlob(
                async (blob) => {
                  if (!blob) return res(undefined);
                  res(new Uint8Array(await blob.arrayBuffer()));
                },
                mime,
                quality,
              );
            });

          const [pngBytes, jpegBytes] = await Promise.all([
            toBytes("image/png"),
            toBytes("image/jpeg", 0.92),
          ]);
          resolve({ pngBytes, jpegBytes, widthPx: targetW, heightPx: targetH });
        } catch {
          URL.revokeObjectURL(url);
          resolve({ widthPx: targetW, heightPx: targetH });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ widthPx: targetW, heightPx: targetH });
      };
      img.src = url;
    } catch {
      resolve({ widthPx: targetW, heightPx: targetH });
    }
  });
}

function downloadBinaryFile(bytes: Uint8Array, filename: string, mimeType: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    anchor.remove();
  }, 2000);
}

export default function ModuleWorkspaceShell({
  moduleMeta,
  children,
}: {
  moduleMeta: ReportModuleMetadata;
  children: ReactNode;
}) {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [density, setDensity] = useState({ inputCount: 0, groupCount: 0 });
  const [activeTab, setActiveTab] = useState<ActiveTab>("workspace");
  const [snapshot, setSnapshot] = useState<CapturedSnapshot | null>(null);
  const [exportStatus, setExportStatus] = useState<{ kind: "idle" | "pdf" | "docx" | "error"; message: string }>({
    kind: "idle",
    message: "",
  });
  const [projectMeta, setProjectMeta] = useState<ReportProjectMetadata>(() => ({
    projectName: "",
    projectNumber: "",
    client: "",
    preparedBy: "",
    checkedBy: "",
    date: new Date().toISOString().slice(0, 10),
  }));

  const layoutMode = useMemo(
    () =>
      determineWorkspaceTabMode({
        inputCount: density.inputCount,
        groupCount: density.groupCount,
        isMobile,
      }),
    [density.inputCount, density.groupCount, isMobile],
  );

  // Keep activeTab consistent when switching between unified and split layouts
  useEffect(() => {
    if (layoutMode === "split" && activeTab === "workspace") {
      setActiveTab("inputs");
    } else if (layoutMode === "unified" && (activeTab === "inputs" || activeTab === "results")) {
      setActiveTab("workspace");
    }
  }, [layoutMode, activeTab]);

  // Responsive viewport detection (<= 960px uses mobile 3-tab shell like snow.linkoteq.com)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 960px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Classify DOM panels & count inputs whenever module renders or switches sub-modes
  useEffect(() => {
    const root = workspaceRef.current;
    if (!root) return;

    let frame = 0;
    const scan = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!workspaceRef.current) return;
        const measured = classifyWorkspacePanels(workspaceRef.current);
        setDensity((prev) =>
          prev.inputCount === measured.inputCount && prev.groupCount === measured.groupCount
            ? prev
            : measured,
        );
      });
    };

    scan();
    const observer = new MutationObserver(scan);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const refreshReportSnapshot = useCallback(() => {
    if (!workspaceRef.current) return;
    classifyWorkspacePanels(workspaceRef.current);
    setSnapshot(captureDomSnapshot(workspaceRef.current));
  }, []);

  useEffect(() => {
    if (activeTab === "report") {
      refreshReportSnapshot();
    }
  }, [activeTab, refreshReportSnapshot]);

  const previewReport: EngineeringCalculationReportData | null = useMemo(() => {
    if (!snapshot) return null;
    return buildEngineeringCalculationReport({
      moduleMeta,
      project: projectMeta,
      inputs: snapshot.inputs,
      results: snapshot.results,
      tables: snapshot.tables,
      narrative: snapshot.narrative,
      warnings: snapshot.warnings,
      figures: snapshot.figures.map((f) => ({
        title: f.title,
        caption: f.caption,
        widthPx: f.widthPx,
        heightPx: f.heightPx,
      })),
    });
  }, [moduleMeta, projectMeta, snapshot]);

  const buildReportWithFigures = async (): Promise<EngineeringCalculationReportData> => {
    const fresh = workspaceRef.current ? captureDomSnapshot(workspaceRef.current) : snapshot;
    const base = fresh ?? { inputs: [], results: [], tables: [], narrative: [], warnings: [], figures: [] };
    setSnapshot(base);

    const rasterized: ReportFigureBlock[] = [];
    for (const fig of base.figures.slice(0, 3)) {
      const rendered = await rasterizeSvgFigure(fig);
      rasterized.push({
        title: fig.title,
        caption: fig.caption,
        widthPx: rendered.widthPx,
        heightPx: rendered.heightPx,
        pngBytes: rendered.pngBytes,
        jpegBytes: rendered.jpegBytes,
      });
    }

    return buildEngineeringCalculationReport({
      moduleMeta,
      project: projectMeta,
      inputs: base.inputs,
      results: base.results,
      tables: base.tables,
      narrative: base.narrative,
      warnings: base.warnings,
      figures: rasterized,
    });
  };

  const handleDownloadPdf = async () => {
    setExportStatus({ kind: "pdf", message: "Generating PDF calculation report…" });
    try {
      const fullReport = await buildReportWithFigures();
      const bytes = generateCalculationReportPdfBytes(fullReport);
      const safeName = `${moduleMeta.slug.replace(/[^a-zA-Z0-9-]+/g, "-")}-calculation-report.pdf`;
      downloadBinaryFile(bytes, safeName, "application/pdf");
      setExportStatus({ kind: "idle", message: `Downloaded ${safeName}` });
    } catch (err) {
      setExportStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Could not generate PDF report.",
      });
    }
  };

  const handleDownloadDocx = async () => {
    setExportStatus({ kind: "docx", message: "Generating Word (.docx) calculation report…" });
    try {
      const fullReport = await buildReportWithFigures();
      const bytes = generateCalculationReportDocxBytes(fullReport);
      const safeName = `${moduleMeta.slug.replace(/[^a-zA-Z0-9-]+/g, "-")}-calculation-report.docx`;
      downloadBinaryFile(
        bytes,
        safeName,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      );
      setExportStatus({ kind: "idle", message: `Downloaded ${safeName}` });
    } catch (err) {
      setExportStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Could not generate Word (.docx) report.",
      });
    }
  };

  const updateProjectField = (key: keyof ReportProjectMetadata, value: string) => {
    setProjectMeta((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div
      className={styles.workspaceShell}
      data-lq-active-tab={activeTab}
      data-lq-layout-mode={layoutMode}
    >
      {/* Unified snow.linkoteq.com-style Tab Bar */}
      <nav className={styles.toolTabs} aria-label="Module Workspace Views" role="tablist">
        {layoutMode === "unified" ? (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "workspace"}
              className={activeTab === "workspace" ? styles.toolTabActive : styles.toolTab}
              onClick={() => setActiveTab("workspace")}
            >
              Input &amp; Results
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "report"}
              className={activeTab === "report" ? styles.toolTabActive : styles.toolTab}
              onClick={() => setActiveTab("report")}
            >
              Report
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "inputs"}
              className={activeTab === "inputs" ? styles.toolTabActive : styles.toolTab}
              onClick={() => setActiveTab("inputs")}
            >
              Inputs{density.inputCount > 0 ? ` (${density.inputCount})` : ""}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "results"}
              className={activeTab === "results" ? styles.toolTabActive : styles.toolTab}
              onClick={() => setActiveTab("results")}
            >
              Results
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "report"}
              className={activeTab === "report" ? styles.toolTabActive : styles.toolTab}
              onClick={() => setActiveTab("report")}
            >
              Report
            </button>
          </>
        )}
      </nav>

      {/* Live Module Workspace — always mounted to preserve React state across tabs */}
      <div
        ref={workspaceRef}
        className={activeTab === "report" ? styles.workspaceHiddenPane : styles.workspaceLivePane}
      >
        {children}
      </div>

      {/* GPT-1 / GPT-2 / GPT-3 Engineering Calculation Report Tab */}
      {activeTab === "report" && (
        <section className={styles.calcReportPanel} aria-label="Engineering calculation report">
          <div className={styles.calcReportHeader}>
            <div>
              <span className={styles.eyebrow}>ENGINEERING CALCULATION REPORT</span>
              <h2>Report</h2>
            </div>
            <div className={styles.calcReportActions}>
              <button
                type="button"
                className={styles.calcReportPdfBtn}
                disabled={exportStatus.kind === "pdf" || exportStatus.kind === "docx"}
                onClick={handleDownloadPdf}
              >
                {exportStatus.kind === "pdf" ? "Generating PDF…" : "Generate PDF"}
              </button>
              <button
                type="button"
                className={styles.calcReportWordBtn}
                disabled={exportStatus.kind === "pdf" || exportStatus.kind === "docx"}
                onClick={handleDownloadDocx}
              >
                {exportStatus.kind === "docx" ? "Generating Word…" : "Generate Word (.docx)"}
              </button>
            </div>
          </div>

          {exportStatus.message && (
            <p
              className={exportStatus.kind === "error" ? styles.errorBanner : styles.calcReportStatus}
              role="status"
            >
              {exportStatus.message}
            </p>
          )}

          {/* Configurable Project Document-Control Metadata (GPT-1 §5) */}
          <details className={styles.calcReportMetaDrawer}>
            <summary>Document Control &amp; Project Metadata (included in PDF &amp; Word exports)</summary>
            <div className={styles.calcReportMetaGrid}>
              <label className={styles.fieldLabel}>
                <span>Project Name</span>
                <input
                  type="text"
                  className={styles.fieldInput}
                  placeholder="e.g., Commercial Office Expansion"
                  value={projectMeta.projectName}
                  onChange={(e) => updateProjectField("projectName", e.target.value)}
                />
              </label>
              <label className={styles.fieldLabel}>
                <span>Project Number</span>
                <input
                  type="text"
                  className={styles.fieldInput}
                  placeholder="e.g., 2026-STR-042"
                  value={projectMeta.projectNumber}
                  onChange={(e) => updateProjectField("projectNumber", e.target.value)}
                />
              </label>
              <label className={styles.fieldLabel}>
                <span>Client</span>
                <input
                  type="text"
                  className={styles.fieldInput}
                  placeholder="Client organization"
                  value={projectMeta.client}
                  onChange={(e) => updateProjectField("client", e.target.value)}
                />
              </label>
              <label className={styles.fieldLabel}>
                <span>Prepared By</span>
                <input
                  type="text"
                  className={styles.fieldInput}
                  placeholder="Engineer name"
                  value={projectMeta.preparedBy}
                  onChange={(e) => updateProjectField("preparedBy", e.target.value)}
                />
              </label>
              <label className={styles.fieldLabel}>
                <span>Checked / Reviewed By</span>
                <input
                  type="text"
                  className={styles.fieldInput}
                  placeholder="Reviewing PE / P.Eng."
                  value={projectMeta.checkedBy}
                  onChange={(e) => updateProjectField("checkedBy", e.target.value)}
                />
              </label>
              <label className={styles.fieldLabel}>
                <span>Calculation Date</span>
                <input
                  type="date"
                  className={styles.fieldInput}
                  value={projectMeta.date}
                  onChange={(e) => updateProjectField("date", e.target.value)}
                />
              </label>
            </div>
          </details>

          {/* Live GPT-1/2/3 Report Preview Sheet */}
          {previewReport ? (
            <article className={styles.calcReportSheet}>
              <header className={styles.calcDocHeader}>
                <div>
                  <strong>{previewReport.identity.brand}</strong>
                  <span>{previewReport.identity.reportTitle}</span>
                </div>
                <div className={styles.calcDocHeaderRight}>
                  <span>
                    Module: <strong>{previewReport.identity.moduleSlug}</strong>
                  </span>
                  <span>
                    Readiness: <strong>{previewReport.identity.engineeringReadiness}</strong> (
                    {previewReport.identity.lifecycleStatus})
                  </span>
                  <span>
                    Core Schema {previewReport.identity.coreSchemaVersion} · Run{" "}
                    <code>{previewReport.identity.runId}</code>
                  </span>
                </div>
              </header>

              <section className={styles.calcReportSection}>
                <h3>1. Document Control &amp; Project Metadata</h3>
                <div className={styles.tableWrapper}>
                  <table className={styles.calcReportTable}>
                    <tbody>
                      <tr>
                        <th>Project Name</th>
                        <td>{previewReport.project.projectName}</td>
                        <th>Project Number</th>
                        <td>{previewReport.project.projectNumber}</td>
                      </tr>
                      <tr>
                        <th>Client</th>
                        <td>{previewReport.project.client}</td>
                        <th>Date</th>
                        <td>{previewReport.project.date}</td>
                      </tr>
                      <tr>
                        <th>Prepared By</th>
                        <td>{previewReport.project.preparedBy}</td>
                        <th>Checked / Reviewed By</th>
                        <td>{previewReport.project.checkedBy}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section className={styles.calcReportSection}>
                <h3>2. Governing Standard, Unit System &amp; Scope</h3>
                <div className={styles.tableWrapper}>
                  <table className={styles.calcReportTable}>
                    <tbody>
                      <tr>
                        <th>Jurisdiction</th>
                        <td>{previewReport.standard.jurisdiction}</td>
                      </tr>
                      <tr>
                        <th>Governing Code &amp; Edition</th>
                        <td>{previewReport.standard.codeEdition}</td>
                      </tr>
                      <tr>
                        <th>Applicable Clauses</th>
                        <td>{previewReport.standard.clauses}</td>
                      </tr>
                      <tr>
                        <th>Unit System</th>
                        <td>{previewReport.standard.units}</td>
                      </tr>
                      <tr>
                        <th>Supported Scope</th>
                        <td>{previewReport.standard.supportedScope}</td>
                      </tr>
                      <tr>
                        <th>Reference Source</th>
                        <td>{previewReport.standard.sourceReference}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section className={styles.calcReportSection}>
                <h3>3. Input Parameters Summary ({previewReport.inputs.length})</h3>
                {previewReport.inputs.length > 0 ? (
                  <div className={styles.tableWrapper}>
                    <table className={styles.calcReportTable}>
                      <thead>
                        <tr>
                          <th>Parameter / Symbol</th>
                          <th>Entered Value</th>
                          <th>Unit</th>
                          <th>Section / Basis</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewReport.inputs.map((row, idx) => (
                          <tr key={`${row.group}-${row.parameter}-${idx}`}>
                            <td>{row.parameter}</td>
                            <td>{row.value}</td>
                            <td>{row.unit}</td>
                            <td>{row.group}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className={styles.calcReportEmptyNote}>
                    The report inputs will appear here once active module inputs are populated.
                  </p>
                )}
              </section>

              {snapshot && snapshot.figures.length > 0 && (
                <section className={styles.calcReportSection}>
                  <h3>4. Engineering Diagram &amp; Geometry Reference</h3>
                  <div className={styles.calcReportFigures}>
                    {snapshot.figures.slice(0, 3).map((fig, idx) => (
                      <figure key={`${fig.title}-${idx}`} className={styles.calcReportFigure}>
                        <div className={styles.calcReportFigureTitle}>
                          Figure {idx + 1}: {fig.title}
                        </div>
                        <div
                          className={styles.calcReportFigureCanvas}
                          dangerouslySetInnerHTML={{ __html: fig.svgMarkup }}
                        />
                        {fig.caption && <figcaption>{fig.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              <section className={styles.calcReportSection}>
                <h3>5. Calculated Results &amp; Governing Checks</h3>
                {previewReport.results.length > 0 && (
                  <div className={styles.tableWrapper}>
                    <table className={styles.calcReportTable}>
                      <thead>
                        <tr>
                          <th>Calculated Metric / Output</th>
                          <th>Value</th>
                          <th>Status / Basis</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewReport.results.map((r, idx) => (
                          <tr key={`${r.metric}-${idx}`}>
                            <td>{r.metric}</td>
                            <td>{r.value}</td>
                            <td>{r.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {previewReport.tables.map((tbl, tIdx) => (
                  <div key={`${tbl.title}-${tIdx}`} className={styles.calcReportSubTable}>
                    <h4>{tbl.title}</h4>
                    <div className={styles.tableWrapper}>
                      <table className={styles.calcReportTable}>
                        <thead>
                          <tr>
                            {tbl.headers.map((h, hIdx) => (
                              <th key={`${h}-${hIdx}`}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tbl.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}

                {previewReport.results.length === 0 && previewReport.tables.length === 0 && (
                  <p className={styles.calcReportEmptyNote}>
                    The report results will appear here when the current inputs have been calculated.
                  </p>
                )}
              </section>

              <section className={styles.calcReportSection}>
                <h3>6. Calculation Narrative &amp; GPT-1 / GPT-2 / GPT-3 Traceability</h3>
                {previewReport.narrative.length > 0 && (
                  <ul className={styles.calcReportList}>
                    {previewReport.narrative.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
                <ul className={styles.calcReportTraceList}>
                  {previewReport.traceabilityChain.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </section>

              <section className={styles.calcReportSection}>
                <h3>7. Warnings, Assumptions &amp; Limitations</h3>
                {previewReport.warnings.length > 0 && (
                  <div className={styles.warningList}>
                    <p className={styles.warningTitle}>Active Engineering Warnings &amp; Notices</p>
                    <ul>
                      {previewReport.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {previewReport.assumptions.length > 0 && (
                  <>
                    <h4>Engineering Assumptions</h4>
                    <ul className={styles.calcReportList}>
                      {previewReport.assumptions.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
                {previewReport.limitations.length > 0 && (
                  <>
                    <h4>Known Limitations &amp; Scope Boundaries</h4>
                    <ul className={styles.calcReportList}>
                      {previewReport.limitations.map((lim, idx) => (
                        <li key={idx}>{lim}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>

              <footer className={styles.calcReportDisclaimer}>
                <strong>Engineering Responsibility &amp; Verification Statement</strong>
                <p>{previewReport.disclaimer}</p>
              </footer>
            </article>
          ) : (
            <p className={styles.calcReportEmptyNote}>
              The report will appear here when the current inputs have been calculated.
            </p>
          )}
        </section>
      )}

      {/* Clean snow.linkoteq.com / section.linkoteq.com style footer bar */}
      <div className={styles.workspaceFooterBar}>
        <span>
          Calculation Engine: {moduleMeta.slug} · Core v0.6 ({moduleMeta.engineeringReadiness})
        </span>
        <span>Inputs Recalculate Automatically.</span>
      </div>
    </div>
  );
}
