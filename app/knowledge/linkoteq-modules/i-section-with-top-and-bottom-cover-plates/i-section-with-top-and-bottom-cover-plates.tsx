"use client";

import { useMemo, useState } from "react";
import {
  calculateISectionWithCoverPlates,
  I_SECTION_WITH_COVER_PLATES_PRESETS,
  type ISectionWithCoverPlatesInput,
  type SectionType,
  type WebStiffening,
} from "@/lib/linkoteq-modules/i-section-with-top-and-bottom-cover-plates";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "flangeWidthBMm"
  | "flangeThicknessTMm"
  | "totalDepthDMm"
  | "webThicknessWMm"
  | "baseBeamAreaAsMm2"
  | "baseBeamIx10e6Mm4"
  | "baseBeamSx10e3Mm3"
  | "baseBeamZx10e3Mm3"
  | "baseBeamIy10e6Mm4"
  | "baseBeamSy10e3Mm3"
  | "baseBeamZy10e3Mm3"
  | "beamYieldStrengthFyMpa"
  | "topPlateWidthB1Mm"
  | "topPlateThicknessT1Mm"
  | "bottomPlateWidthB2Mm"
  | "bottomPlateThicknessT2Mm"
  | "plateYieldStrengthFyMpa"
  | "filletWeldSizeDMm"
  | "unsupportedLengthLuMm"
  | "bendingCoefficientOmega2"
  | "factoredShearVfKn"
  | "factoredMomentMfKnm"
  | "stiffenerSpacingAMm";

function toDraft(src: ISectionWithCoverPlatesInput): Record<ScalarDraftKey, string> {
  return {
    flangeWidthBMm: String(src.flangeWidthBMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    totalDepthDMm: String(src.totalDepthDMm),
    webThicknessWMm: String(src.webThicknessWMm),
    baseBeamAreaAsMm2: String(src.baseBeamAreaAsMm2 ?? ""),
    baseBeamIx10e6Mm4: String(src.baseBeamIx10e6Mm4 ?? ""),
    baseBeamSx10e3Mm3: String(src.baseBeamSx10e3Mm3 ?? ""),
    baseBeamZx10e3Mm3: String(src.baseBeamZx10e3Mm3 ?? ""),
    baseBeamIy10e6Mm4: String(src.baseBeamIy10e6Mm4 ?? ""),
    baseBeamSy10e3Mm3: String(src.baseBeamSy10e3Mm3 ?? ""),
    baseBeamZy10e3Mm3: String(src.baseBeamZy10e3Mm3 ?? ""),
    beamYieldStrengthFyMpa: String(src.beamYieldStrengthFyMpa ?? 350),
    topPlateWidthB1Mm: String(src.topPlateWidthB1Mm ?? 0),
    topPlateThicknessT1Mm: String(src.topPlateThicknessT1Mm ?? 0),
    bottomPlateWidthB2Mm: String(src.bottomPlateWidthB2Mm ?? 0),
    bottomPlateThicknessT2Mm: String(src.bottomPlateThicknessT2Mm ?? 0),
    plateYieldStrengthFyMpa: String(src.plateYieldStrengthFyMpa ?? 300),
    filletWeldSizeDMm: String(src.filletWeldSizeDMm ?? 6),
    unsupportedLengthLuMm: String(src.unsupportedLengthLuMm ?? 0),
    bendingCoefficientOmega2: String(src.bendingCoefficientOmega2 ?? 1.0),
    factoredShearVfKn: String(src.factoredShearVfKn ?? 0),
    factoredMomentMfKnm: String(src.factoredMomentMfKnm ?? 0),
    stiffenerSpacingAMm: String(src.stiffenerSpacingAMm ?? 0),
  };
}

export default function ISectionWithCoverPlatesWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-1");
  const [baseBeamDesignation, setBaseBeamDesignation] = useState<string>("W200x27");
  const [sectionType, setSectionType] = useState<SectionType>("Rolled");
  const [webStiffening, setWebStiffening] = useState<WebStiffening>("Unstiffened");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(I_SECTION_WITH_COVER_PLATES_PRESETS["workbook-benchmark-1"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = I_SECTION_WITH_COVER_PLATES_PRESETS[presetKey];
    if (!p) return;
    setSelectedPresetId(presetKey);
    setBaseBeamDesignation(p.baseBeamDesignation ?? "W200x27");
    setSectionType(p.sectionType ?? "Rolled");
    setWebStiffening(p.webStiffening ?? "Unstiffened");
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: ISectionWithCoverPlatesInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };
    const parseOptional = (k: ScalarDraftKey) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : undefined;
    };

    return {
      baseBeamDesignation,
      flangeWidthBMm: parse("flangeWidthBMm", 133),
      flangeThicknessTMm: parse("flangeThicknessTMm", 8.4),
      totalDepthDMm: parse("totalDepthDMm", 207),
      webThicknessWMm: parse("webThicknessWMm", 5.8),
      baseBeamAreaAsMm2: parseOptional("baseBeamAreaAsMm2"),
      baseBeamIx10e6Mm4: parseOptional("baseBeamIx10e6Mm4"),
      baseBeamSx10e3Mm3: parseOptional("baseBeamSx10e3Mm3"),
      baseBeamZx10e3Mm3: parseOptional("baseBeamZx10e3Mm3"),
      baseBeamIy10e6Mm4: parseOptional("baseBeamIy10e6Mm4"),
      baseBeamSy10e3Mm3: parseOptional("baseBeamSy10e3Mm3"),
      baseBeamZy10e3Mm3: parseOptional("baseBeamZy10e3Mm3"),
      sectionType,
      beamYieldStrengthFyMpa: parse("beamYieldStrengthFyMpa", 350),

      topPlateWidthB1Mm: parseFloat(drafts.topPlateWidthB1Mm) >= 0 ? parseFloat(drafts.topPlateWidthB1Mm) : 0,
      topPlateThicknessT1Mm: parseFloat(drafts.topPlateThicknessT1Mm) >= 0 ? parseFloat(drafts.topPlateThicknessT1Mm) : 0,
      bottomPlateWidthB2Mm: parseFloat(drafts.bottomPlateWidthB2Mm) >= 0 ? parseFloat(drafts.bottomPlateWidthB2Mm) : 0,
      bottomPlateThicknessT2Mm: parseFloat(drafts.bottomPlateThicknessT2Mm) >= 0 ? parseFloat(drafts.bottomPlateThicknessT2Mm) : 0,
      plateYieldStrengthFyMpa: parse("plateYieldStrengthFyMpa", 300),

      filletWeldSizeDMm: parse("filletWeldSizeDMm", 6),
      unsupportedLengthLuMm: parseFloat(drafts.unsupportedLengthLuMm) >= 0 ? parseFloat(drafts.unsupportedLengthLuMm) : 0,
      bendingCoefficientOmega2: parse("bendingCoefficientOmega2", 1.0),
      factoredShearVfKn: parseFloat(drafts.factoredShearVfKn) >= 0 ? parseFloat(drafts.factoredShearVfKn) : 0,
      factoredMomentMfKnm: parseFloat(drafts.factoredMomentMfKnm) >= 0 ? parseFloat(drafts.factoredMomentMfKnm) : 0,
      webStiffening,
      stiffenerSpacingAMm: parseOptional("stiffenerSpacingAMm"),
    };
  }, [baseBeamDesignation, drafts, sectionType, webStiffening]);

  const output = useMemo(() => {
    try {
      return calculateISectionWithCoverPlates(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Scaled dynamic SVG metrics
  const svg = useMemo(() => {
    if (!output) return null;
    const { flangeWidthBMm, totalDepthDMm, flangeThicknessTMm, webThicknessWMm, topPlateWidthB1Mm, topPlateThicknessT1Mm, bottomPlateWidthB2Mm, bottomPlateThicknessT2Mm } = output.inputs;
    const totalD = output.crossSection.totalDepthDtotMm;
    const maxB = Math.max(flangeWidthBMm, topPlateWidthB1Mm, bottomPlateWidthB2Mm, 120);

    const svgH = 340;
    const svgW = 380;
    const scale = Math.min(240 / totalD, 240 / maxB);

    const cx = svgW / 2;
    const topY = 40;

    const topPtH = topPlateThicknessT1Mm * scale;
    const topPtW = topPlateWidthB1Mm * scale;

    const bFlangeW = flangeWidthBMm * scale;
    const bFlangeT = flangeThicknessTMm * scale;
    const bWebT = Math.max(webThicknessWMm * scale, 3);
    const bWebH = (totalDepthDMm - 2 * flangeThicknessTMm) * scale;

    const btmPtH = bottomPlateThicknessT2Mm * scale;
    const btmPtW = bottomPlateWidthB2Mm * scale;

    // Y positions
    const topPlateY = topY;
    const beamTopY = topPlateY + topPtH;
    const webTopY = beamTopY + bFlangeT;
    const beamBtmY = webTopY + bWebH;
    const btmPlateY = beamBtmY + bFlangeT;

    const cnaY = btmPlateY + btmPtH - output.crossSection.neutralAxisY1Mm * scale;
    const pnaY = btmPlateY + btmPtH - output.crossSection.plasticNeutralAxisYP1Mm * scale;

    return {
      svgW,
      svgH,
      cx,
      topPlateY,
      topPtH,
      topPtW,
      beamTopY,
      bFlangeW,
      bFlangeT,
      bWebT,
      bWebH,
      webTopY,
      beamBtmY,
      btmPlateY,
      btmPtH,
      btmPtW,
      cnaY,
      pnaY,
    };
  }, [output]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
          <span className={styles.badge}>CAN/CSA S16-01 / S16:19</span>
          <span className={styles.badge}>Limit States Design</span>
          <span className={styles.badge}>Halcrow Yolles Lineage</span>
          <span className={styles.badge}>Metric Engineering Units</span>
        </div>
        <h1 className={styles.cardTitle}>I-Section with Top &amp; Bottom Cover Plates</h1>
        <p className={styles.cardSubtitle}>
          Compute cross-sectional geometric constants, parallel axis inertias, CSA S16 section slenderness classifications, multi-material plastic moment resistance <code>M<sub>rx</sub></code>, lateral-torsional buckling under unsupported spans, web shear capacity, interface horizontal shear flows <code>q</code>, and intermittent stitch weld schedules.
        </p>
      </div>

      {/* Preset Selector */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Verified Benchmarks:</span>
        {Object.entries(I_SECTION_WITH_COVER_PLATES_PRESETS).map(([key, p]) => (
          <button
            key={key}
            type="button"
            className={selectedPresetId === key ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyPreset(key)}
          >
            {p.baseBeamDesignation} ({((p.topPlateWidthB1Mm ?? 0) > 0 && (p.topPlateThicknessT1Mm ?? 0) > 0) ? `${p.topPlateWidthB1Mm}x${p.topPlateThicknessT1Mm}` : "No Top"} / {p.bottomPlateWidthB2Mm ?? 0}x{p.bottomPlateThicknessT2Mm ?? 0})
          </button>
        ))}
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Parameter Inputs */}
        <div className={styles.inputPanel}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>1. Base I-Beam Parameters</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Designation</label>
                <input
                  type="text"
                  className={styles.input}
                  value={baseBeamDesignation}
                  onChange={(e) => setBaseBeamDesignation(e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Section Type</label>
                <select
                  className={styles.select}
                  value={sectionType}
                  onChange={(e) => setSectionType(e.target.value as SectionType)}
                >
                  <option value="Rolled">Rolled Wide Flange (W / S / M)</option>
                  <option value="Welded">Welded Plate Girder (WWF / WRF)</option>
                </select>
              </div>
            </div>

            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Flange Width b (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.flangeWidthBMm}
                  onChange={(e) => updateDraft("flangeWidthBMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Total Depth d (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.totalDepthDMm}
                  onChange={(e) => updateDraft("totalDepthDMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Flange Thickness t (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.flangeThicknessTMm}
                  onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Web Thickness w (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.webThicknessWMm}
                  onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Yield Strength F<sub>yb</sub> (MPa)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.beamYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("beamYieldStrengthFyMpa", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Tabulated Area A<sub>s</sub> (mm²)</label>
                <input
                  type="text"
                  className={styles.input}
                  placeholder="Optional handbook As"
                  value={drafts.baseBeamAreaAsMm2}
                  onChange={(e) => updateDraft("baseBeamAreaAsMm2", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>2. Top &amp; Bottom Cover Plates</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Top Plate Width b₁ (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.topPlateWidthB1Mm}
                  onChange={(e) => updateDraft("topPlateWidthB1Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Top Plate Thickness t₁ (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.topPlateThicknessT1Mm}
                  onChange={(e) => updateDraft("topPlateThicknessT1Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Bottom Plate Width b₂ (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.bottomPlateWidthB2Mm}
                  onChange={(e) => updateDraft("bottomPlateWidthB2Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Bottom Plate Thickness t₂ (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.bottomPlateThicknessT2Mm}
                  onChange={(e) => updateDraft("bottomPlateThicknessT2Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Plate Yield Strength F<sub>yp</sub> (MPa)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.plateYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("plateYieldStrengthFyMpa", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Fillet Weld Size D (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.filletWeldSizeDMm}
                  onChange={(e) => updateDraft("filletWeldSizeDMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>3. Member Span &amp; Demands</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Unsupported Span L<sub>u</sub> (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  placeholder="0 for braced beam"
                  value={drafts.unsupportedLengthLuMm}
                  onChange={(e) => updateDraft("unsupportedLengthLuMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Bending Coeff ω₂ (Cl. 13.6)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.bendingCoefficientOmega2}
                  onChange={(e) => updateDraft("bendingCoefficientOmega2", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Factored Shear Demand V<sub>f</sub> (kN)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.factoredShearVfKn}
                  onChange={(e) => updateDraft("factoredShearVfKn", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Factored Moment M<sub>f</sub> (kN·m)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.factoredMomentMfKnm}
                  onChange={(e) => updateDraft("factoredMomentMfKnm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Web Stiffening</label>
                <select
                  className={styles.select}
                  value={webStiffening}
                  onChange={(e) => setWebStiffening(e.target.value as WebStiffening)}
                >
                  <option value="Unstiffened">Unstiffened Web</option>
                  <option value="Stiffened">Stiffened Web Panel</option>
                </select>
              </div>
              {webStiffening === "Stiffened" && (
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Stiffener Spacing a (mm)</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={drafts.stiffenerSpacingAMm}
                    onChange={(e) => updateDraft("stiffenerSpacingAMm", e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Diagram & Results */}
        <div className={styles.resultPanel}>
          {/* Dynamic SVG Diagram */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Built-Up Section Cross-Section Diagram</h2>
            {svg && output ? (
              <div className={styles.diagramContainer}>
                <svg
                  viewBox={`0 0 ${svg.svgW} ${svg.svgH}`}
                  className={styles.diagramSvg}
                  role="img"
                  aria-label="Built-up I-section with top and bottom cover plates diagram"
                >
                  {/* Top Cover Plate */}
                  {svg.topPtH > 0 && svg.topPtW > 0 && (
                    <rect
                      x={svg.cx - svg.topPtW / 2}
                      y={svg.topPlateY}
                      width={svg.topPtW}
                      height={svg.topPtH}
                      rx={1}
                      fill="#f59e0b"
                      stroke="#b45309"
                      strokeWidth={1.5}
                    />
                  )}

                  {/* Top Welds */}
                  {svg.topPtH > 0 && svg.topPtW > 0 && (
                    <>
                      <polygon
                        points={`${svg.cx - svg.topPtW / 2},${svg.beamTopY} ${svg.cx - svg.topPtW / 2 - 5},${svg.beamTopY} ${svg.cx - svg.topPtW / 2},${svg.beamTopY - 5}`}
                        fill="#ef4444"
                      />
                      <polygon
                        points={`${svg.cx + svg.topPtW / 2},${svg.beamTopY} ${svg.cx + svg.topPtW / 2 + 5},${svg.beamTopY} ${svg.cx + svg.topPtW / 2},${svg.beamTopY - 5}`}
                        fill="#ef4444"
                      />
                    </>
                  )}

                  {/* Base Beam: Top Flange */}
                  <rect
                    x={svg.cx - svg.bFlangeW / 2}
                    y={svg.beamTopY}
                    width={svg.bFlangeW}
                    height={svg.bFlangeT}
                    rx={1}
                    fill="#38bdf8"
                    stroke="#0284c7"
                    strokeWidth={1.5}
                  />

                  {/* Base Beam: Web */}
                  <rect
                    x={svg.cx - svg.bWebT / 2}
                    y={svg.webTopY}
                    width={svg.bWebT}
                    height={svg.bWebH}
                    fill="#38bdf8"
                    stroke="#0284c7"
                    strokeWidth={1.5}
                  />

                  {/* Base Beam: Bottom Flange */}
                  <rect
                    x={svg.cx - svg.bFlangeW / 2}
                    y={svg.beamBtmY}
                    width={svg.bFlangeW}
                    height={svg.bFlangeT}
                    rx={1}
                    fill="#38bdf8"
                    stroke="#0284c7"
                    strokeWidth={1.5}
                  />

                  {/* Bottom Welds */}
                  {svg.btmPtH > 0 && svg.btmPtW > 0 && (
                    <>
                      <polygon
                        points={`${svg.cx - svg.btmPtW / 2},${svg.btmPlateY} ${svg.cx - svg.btmPtW / 2 - 5},${svg.btmPlateY} ${svg.cx - svg.btmPtW / 2},${svg.btmPlateY + 5}`}
                        fill="#ef4444"
                      />
                      <polygon
                        points={`${svg.cx + svg.btmPtW / 2},${svg.btmPlateY} ${svg.cx + svg.btmPtW / 2 + 5},${svg.btmPlateY} ${svg.cx + svg.btmPtW / 2},${svg.btmPlateY + 5}`}
                        fill="#ef4444"
                      />
                    </>
                  )}

                  {/* Bottom Cover Plate */}
                  {svg.btmPtH > 0 && svg.btmPtW > 0 && (
                    <rect
                      x={svg.cx - svg.btmPtW / 2}
                      y={svg.btmPlateY}
                      width={svg.btmPtW}
                      height={svg.btmPtH}
                      rx={1}
                      fill="#f59e0b"
                      stroke="#b45309"
                      strokeWidth={1.5}
                    />
                  )}

                  {/* Centroidal Neutral Axis (CNA) */}
                  <line
                    x1={svg.cx - 160}
                    y1={svg.cnaY}
                    x2={svg.cx + 160}
                    y2={svg.cnaY}
                    stroke="#10b981"
                    strokeWidth={1.5}
                    strokeDasharray="5,3"
                  />
                  <text
                    x={svg.cx + 165}
                    y={svg.cnaY + 4}
                    fill="#10b981"
                    fontSize={10}
                    fontFamily="monospace"
                  >
                    CNA Y₁={output.crossSection.neutralAxisY1Mm.toFixed(1)}mm
                  </text>

                  {/* Plastic Neutral Axis (PNA) */}
                  <line
                    x1={svg.cx - 160}
                    y1={svg.pnaY}
                    x2={svg.cx + 160}
                    y2={svg.pnaY}
                    stroke="#8b5cf6"
                    strokeWidth={1.5}
                    strokeDasharray="3,3"
                  />
                  <text
                    x={svg.cx - 170}
                    y={svg.pnaY + 4}
                    fill="#8b5cf6"
                    fontSize={10}
                    textAnchor="end"
                    fontFamily="monospace"
                  >
                    PNA YP₁={output.crossSection.plasticNeutralAxisYP1Mm.toFixed(1)}mm
                  </text>
                </svg>
                <div style={{ display: "flex", gap: "12px", justifyContent: "center", fontSize: "0.8rem", marginTop: "8px", flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: 10, height: 10, backgroundColor: "#38bdf8", borderRadius: 2 }} />
                    Base I-Beam
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: 10, height: 10, backgroundColor: "#f59e0b", borderRadius: 2 }} />
                    Cover Plates
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: 10, height: 10, backgroundColor: "#ef4444", borderRadius: 2 }} />
                    Fillet Welds
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: 10, height: 10, backgroundColor: "#10b981", borderRadius: 2 }} />
                    Elastic CNA
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: 10, height: 10, backgroundColor: "#8b5cf6", borderRadius: 2 }} />
                    Plastic PNA
                  </span>
                </div>
              </div>
            ) : (
              <p style={{ color: "#ef4444", fontSize: "0.9rem" }}>Invalid section geometry</p>
            )}
          </div>

          {/* Governing Capacities Summary */}
          {output && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Factored Capacities (CAN/CSA S16)</h2>
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Section Class</span>
                  <span className={styles.metricValue}>Class {output.baseBeam.sectionClass}</span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Factored Moment M<sub>rx</sub></span>
                  <span className={styles.metricValue}>
                    {output.capacities.factoredMomentResistanceMrxKnm.toFixed(2)} kN·m
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Plastic Moment M<sub>p</sub></span>
                  <span className={styles.metricValue}>
                    {output.capacities.plasticMomentMpKnm.toFixed(2)} kN·m
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Yield Moment M<sub>y</sub></span>
                  <span className={styles.metricValue}>
                    {output.capacities.yieldMomentMyKnm.toFixed(2)} kN·m
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>End Shear Resistance V<sub>r,end</sub></span>
                  <span className={styles.metricValue}>
                    {output.capacities.factoredShearResistanceEndVrEndKn.toFixed(2)} kN
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Internal Shear V<sub>r,int</sub></span>
                  <span className={styles.metricValue}>
                    {output.capacities.factoredShearResistanceInternalVrIntKn.toFixed(2)} kN
                  </span>
                </div>
              </div>
              {output.capacities.momentUtilizationRatio !== null && (
                <div style={{ marginTop: "12px", display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <span>Flexural Utilization (M<sub>f</sub> / M<sub>rx</sub>):</span>
                  <strong style={{ color: output.capacities.momentUtilizationRatio <= 1.0 ? "#10b981" : "#ef4444" }}>
                    {(output.capacities.momentUtilizationRatio * 100).toFixed(1)}%
                  </strong>
                </div>
              )}
            </div>
          )}

          {/* Cross-Sectional Geometric Constants */}
          {output && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Composite Section Geometric Constants</h2>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Symbol</th>
                    <th>Value</th>
                    <th>Units</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Total Cross-Sectional Area</td>
                    <td>A<sub>tot</sub></td>
                    <td>{output.crossSection.totalAreaAtotMm2.toLocaleString()}</td>
                    <td>mm²</td>
                  </tr>
                  <tr>
                    <td>Nominal Linear Mass</td>
                    <td>m</td>
                    <td>{output.crossSection.nominalMassKgPerM.toFixed(2)}</td>
                    <td>kg/m</td>
                  </tr>
                  <tr>
                    <td>Total Depth</td>
                    <td>D<sub>tot</sub></td>
                    <td>{output.crossSection.totalDepthDtotMm.toFixed(1)}</td>
                    <td>mm</td>
                  </tr>
                  <tr>
                    <td>Centroidal Neutral Axis from Bottom</td>
                    <td>Y₁</td>
                    <td>{output.crossSection.neutralAxisY1Mm.toFixed(2)}</td>
                    <td>mm</td>
                  </tr>
                  <tr>
                    <td>Centroidal Neutral Axis from Top</td>
                    <td>Y₂</td>
                    <td>{output.crossSection.neutralAxisY2Mm.toFixed(2)}</td>
                    <td>mm</td>
                  </tr>
                  <tr>
                    <td>Major Axis Moment of Inertia</td>
                    <td>I<sub>x</sub></td>
                    <td>{output.crossSection.momentOfInertiaIx10e6Mm4.toFixed(2)}</td>
                    <td>10⁶ mm⁴</td>
                  </tr>
                  <tr>
                    <td>Bottom Elastic Section Modulus</td>
                    <td>S<sub>x1</sub></td>
                    <td>{output.crossSection.bottomElasticModulusSx110e3Mm3.toFixed(1)}</td>
                    <td>10³ mm³</td>
                  </tr>
                  <tr>
                    <td>Top Elastic Section Modulus</td>
                    <td>S<sub>x2</sub></td>
                    <td>{output.crossSection.topElasticModulusSx210e3Mm3.toFixed(1)}</td>
                    <td>10³ mm³</td>
                  </tr>
                  <tr>
                    <td>Plastic Neutral Axis from Bottom</td>
                    <td>YP₁</td>
                    <td>{output.crossSection.plasticNeutralAxisYP1Mm.toFixed(2)}</td>
                    <td>mm</td>
                  </tr>
                  <tr>
                    <td>Major Axis Plastic Section Modulus</td>
                    <td>Z<sub>x</sub></td>
                    <td>{output.crossSection.plasticModulusZx10e3Mm3.toFixed(2)}</td>
                    <td>10³ mm³</td>
                  </tr>
                  <tr>
                    <td>Minor Axis Moment of Inertia</td>
                    <td>I<sub>y</sub></td>
                    <td>{output.crossSection.momentOfInertiaIy10e6Mm4.toFixed(2)}</td>
                    <td>10⁶ mm⁴</td>
                  </tr>
                  <tr>
                    <td>Torsional St. Venant Constant</td>
                    <td>J</td>
                    <td>{output.crossSection.torsionalConstantJ10e3Mm4.toFixed(2)}</td>
                    <td>10³ mm⁴</td>
                  </tr>
                  <tr>
                    <td>Warping Constant</td>
                    <td>C<sub>w</sub></td>
                    <td>{output.crossSection.warpingConstantCw10e9Mm6.toFixed(2)}</td>
                    <td>10⁹ mm⁶</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Interface Shear Flow & Weld Detailing */}
          {output && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Interface Shear Flow &amp; Weld Schedules</h2>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Detailing Item</th>
                    <th>Top Plate</th>
                    <th>Bottom Plate</th>
                    <th>Units</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>First Moment of Area Q</td>
                    <td>{output.welds.topFirstMomentQtopMm3.toLocaleString()}</td>
                    <td>{output.welds.bottomFirstMomentQbtmMm3.toLocaleString()}</td>
                    <td>mm³</td>
                  </tr>
                  <tr>
                    <td>Horizontal Shear Flow q</td>
                    <td>{output.welds.topShearFlowQKnPerMm.toFixed(3)}</td>
                    <td>{output.welds.bottomShearFlowQKnPerMm.toFixed(3)}</td>
                    <td>kN/mm</td>
                  </tr>
                  <tr>
                    <td>Unit Weld Shear Resistance v<sub>r</sub></td>
                    <td>{output.welds.weldResistanceVrKnPerMm.toFixed(3)}</td>
                    <td>{output.welds.weldResistanceVrKnPerMm.toFixed(3)}</td>
                    <td>kN/mm</td>
                  </tr>
                  <tr>
                    <td>End Development Length L<sub>end</sub></td>
                    <td>{output.welds.topEndWeldLengthLendTopMm}</td>
                    <td>{output.welds.bottomEndWeldLengthLendBtmMm}</td>
                    <td>mm</td>
                  </tr>
                  <tr>
                    <td>Intermittent Stitch Weld L<sub>weld,300</sub></td>
                    <td>{output.welds.topStitchWeldLengthL300TopMm}</td>
                    <td>{output.welds.bottomStitchWeldLengthL300BtmMm}</td>
                    <td>mm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Engineering Notes */}
          {output && output.notes.length > 0 && (
            <div className={styles.card}>
              <h3 className={styles.cardSubtitle}>Engineering Implementation Notes</h3>
              <ul className={styles.warningList}>
                {output.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
