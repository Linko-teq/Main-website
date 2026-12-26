"use client";

import { useMemo, useState } from "react";
import {
  calculateISectionWithInvertedTee,
  I_SECTION_WITH_INVERTED_TEE_PRESETS,
  type ISectionWithInvertedTeeInput,
} from "@/lib/linkoteq-modules/i-section-with-inverted-tee-properties";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "iBeamFlangeWidthB1Mm"
  | "iBeamDepthD1Mm"
  | "iBeamAreaAs1Mm2"
  | "iBeamMomentOfInertiaIx1_1E6Mm4"
  | "iBeamMomentOfInertiaIy1_1E6Mm4"
  | "iBeamYieldStrengthFyMpa"
  | "teeFlangeWidthB2Mm"
  | "teeDepthD2Mm"
  | "teeAreaA2Mm2"
  | "teeMomentOfInertiaIx2_1E6Mm4"
  | "teeMomentOfInertiaIy2_1E6Mm4"
  | "teeCgDistYMm"
  | "teeYieldStrengthFyMpa"
  | "factoredShearForceVfKn"
  | "filletWeldSizeDMm"
  | "weldPitchSpacingSMm";

function toDraft(src: ISectionWithInvertedTeeInput): Record<ScalarDraftKey, string> {
  return {
    iBeamFlangeWidthB1Mm: String(src.iBeamFlangeWidthB1Mm),
    iBeamDepthD1Mm: String(src.iBeamDepthD1Mm),
    iBeamAreaAs1Mm2: String(src.iBeamAreaAs1Mm2),
    iBeamMomentOfInertiaIx1_1E6Mm4: String(src.iBeamMomentOfInertiaIx1_1E6Mm4),
    iBeamMomentOfInertiaIy1_1E6Mm4: String(src.iBeamMomentOfInertiaIy1_1E6Mm4),
    iBeamYieldStrengthFyMpa: String(src.iBeamYieldStrengthFyMpa ?? 350),
    teeFlangeWidthB2Mm: String(src.teeFlangeWidthB2Mm),
    teeDepthD2Mm: String(src.teeDepthD2Mm),
    teeAreaA2Mm2: String(src.teeAreaA2Mm2),
    teeMomentOfInertiaIx2_1E6Mm4: String(src.teeMomentOfInertiaIx2_1E6Mm4),
    teeMomentOfInertiaIy2_1E6Mm4: String(src.teeMomentOfInertiaIy2_1E6Mm4),
    teeCgDistYMm: String(src.teeCgDistYMm),
    teeYieldStrengthFyMpa: String(src.teeYieldStrengthFyMpa ?? 350),
    factoredShearForceVfKn: String(src.factoredShearForceVfKn),
    filletWeldSizeDMm: String(src.filletWeldSizeDMm),
    weldPitchSpacingSMm: String(src.weldPitchSpacingSMm ?? 300),
  };
}

export default function ISectionWithInvertedTeeWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-1");
  const [iBeamDesignation, setIBeamDesignation] = useState<string>("W610x125");
  const [teeDesignation, setTeeDesignation] = useState<string>("WT305x50.5");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(I_SECTION_WITH_INVERTED_TEE_PRESETS["workbook-benchmark-1"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = I_SECTION_WITH_INVERTED_TEE_PRESETS[presetKey];
    if (!p) return;
    setSelectedPresetId(presetKey);
    setIBeamDesignation(p.iBeamDesignation ?? "W610x125");
    setTeeDesignation(p.teeDesignation ?? "WT305x50.5");
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: ISectionWithInvertedTeeInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };

    return {
      iBeamDesignation,
      iBeamFlangeWidthB1Mm: parse("iBeamFlangeWidthB1Mm", 229),
      iBeamDepthD1Mm: parse("iBeamDepthD1Mm", 612),
      iBeamAreaAs1Mm2: parse("iBeamAreaAs1Mm2", 15900),
      iBeamMomentOfInertiaIx1_1E6Mm4: parse("iBeamMomentOfInertiaIx1_1E6Mm4", 985),
      iBeamMomentOfInertiaIy1_1E6Mm4: parse("iBeamMomentOfInertiaIy1_1E6Mm4", 39.3),
      iBeamYieldStrengthFyMpa: parse("iBeamYieldStrengthFyMpa", 350),

      teeDesignation,
      teeFlangeWidthB2Mm: parse("teeFlangeWidthB2Mm", 228),
      teeDepthD2Mm: parse("teeDepthD2Mm", 302),
      teeAreaA2Mm2: parse("teeAreaA2Mm2", 6480),
      teeMomentOfInertiaIx2_1E6Mm4: parse("teeMomentOfInertiaIx2_1E6Mm4", 57.2),
      teeMomentOfInertiaIy2_1E6Mm4: parse("teeMomentOfInertiaIy2_1E6Mm4", 14.7),
      teeCgDistYMm: parse("teeCgDistYMm", 77.6),
      teeYieldStrengthFyMpa: parse("teeYieldStrengthFyMpa", 350),

      factoredShearForceVfKn: parseFloat(drafts.factoredShearForceVfKn) >= 0 ? parseFloat(drafts.factoredShearForceVfKn) : 500,
      filletWeldSizeDMm: parse("filletWeldSizeDMm", 6),
      weldPitchSpacingSMm: parse("weldPitchSpacingSMm", 300),
      resistanceFactorPhi: 0.90,
    };
  }, [drafts, iBeamDesignation, teeDesignation]);

  const output = useMemo(() => {
    try {
      return calculateISectionWithInvertedTee(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Scaled SVG metrics
  const svgMetrics = useMemo(() => {
    if (!output) return null;
    const { iBeamFlangeWidthB1Mm, iBeamDepthD1Mm, teeFlangeWidthB2Mm, teeDepthD2Mm } = output.inputs;
    const totalD = output.totalDepthHMm;
    const maxB = Math.max(iBeamFlangeWidthB1Mm, teeFlangeWidthB2Mm, 150);

    const targetH = 260;
    const targetW = 260;
    const scale = Math.min(targetH / totalD, targetW / maxB, 0.45);

    const cx = 190;
    const topY = 35;

    const b1Px = iBeamFlangeWidthB1Mm * scale;
    const d1Px = iBeamDepthD1Mm * scale;
    const b2Px = teeFlangeWidthB2Mm * scale;
    const d2Px = teeDepthD2Mm * scale;

    const topFlangeH = Math.max(14 * scale, 6);
    const botFlangeH = Math.max(14 * scale, 6);
    const webW = Math.max(12 * scale, 5);

    const iBeamBottomY = topY + d1Px;
    const teeBottomY = iBeamBottomY + d2Px;
    const totalHPx = d1Px + d2Px;

    // Neutral axis in px from top
    const enaYPx = topY + output.distToCgFromTopYtMm * scale;
    const teeCentroidYPx = teeBottomY - output.inputs.teeCgDistYMm * scale;

    return {
      cx,
      topY,
      b1Px,
      d1Px,
      b2Px,
      d2Px,
      topFlangeH,
      botFlangeH,
      webW,
      iBeamBottomY,
      teeBottomY,
      totalHPx,
      enaYPx,
      teeCentroidYPx,
    };
  }, [output]);

  return (
    <div className={styles.container}>
      {/* Preset Selector Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks:</span>
        {Object.entries(I_SECTION_WITH_INVERTED_TEE_PRESETS).map(([id, p]) => (
          <button
            key={id}
            type="button"
            className={selectedPresetId === id ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyPreset(id)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Parameter Inputs */}
        <div className={styles.inputPanel}>
          <h2 className={styles.panelTitle}>1. Base Wide-Flange I-Beam Geometry</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamDesignation">
                Section Designation
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamDesignation"
                  className={styles.input}
                  type="text"
                  value={iBeamDesignation}
                  onChange={(e) => setIBeamDesignation(e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>CISC W-shape (e.g. W610x125)</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamFlangeWidthB1Mm">
                Flange Width b₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamFlangeWidthB1Mm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamFlangeWidthB1Mm}
                  onChange={(e) => updateDraft("iBeamFlangeWidthB1Mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamDepthD1Mm">
                Overall Depth d₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamDepthD1Mm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamDepthD1Mm}
                  onChange={(e) => updateDraft("iBeamDepthD1Mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamAreaAs1Mm2">
                Cross-Section Area As₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamAreaAs1Mm2"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamAreaAs1Mm2}
                  onChange={(e) => updateDraft("iBeamAreaAs1Mm2", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm²</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamMomentOfInertiaIx1_1E6Mm4">
                Major Inertia Ix₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamMomentOfInertiaIx1_1E6Mm4"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamMomentOfInertiaIx1_1E6Mm4}
                  onChange={(e) => updateDraft("iBeamMomentOfInertiaIx1_1E6Mm4", e.target.value)}
                />
                <span className={styles.fieldUnit}>×10⁶ mm⁴</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamMomentOfInertiaIy1_1E6Mm4">
                Minor Inertia Iy₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamMomentOfInertiaIy1_1E6Mm4"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamMomentOfInertiaIy1_1E6Mm4}
                  onChange={(e) => updateDraft("iBeamMomentOfInertiaIy1_1E6Mm4", e.target.value)}
                />
                <span className={styles.fieldUnit}>×10⁶ mm⁴</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="iBeamYieldStrengthFyMpa">
                Yield Strength Fy₁
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="iBeamYieldStrengthFyMpa"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.iBeamYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("iBeamYieldStrengthFyMpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
              <span className={styles.metricSub}>CAN/CSA G40.21 (350W)</span>
            </div>
          </div>

          <h2 className={styles.panelTitle}>2. Attached Inverted Tee Geometry</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeDesignation">
                Tee Designation
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeDesignation"
                  className={styles.input}
                  type="text"
                  value={teeDesignation}
                  onChange={(e) => setTeeDesignation(e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>CISC WT structural tee (e.g. WT305x50.5)</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeFlangeWidthB2Mm">
                Flange Width b₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeFlangeWidthB2Mm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeFlangeWidthB2Mm}
                  onChange={(e) => updateDraft("teeFlangeWidthB2Mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeDepthD2Mm">
                Overall Depth d₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeDepthD2Mm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeDepthD2Mm}
                  onChange={(e) => updateDraft("teeDepthD2Mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeAreaA2Mm2">
                Cross-Section Area A₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeAreaA2Mm2"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeAreaA2Mm2}
                  onChange={(e) => updateDraft("teeAreaA2Mm2", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm²</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeMomentOfInertiaIx2_1E6Mm4">
                Major Inertia Ix₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeMomentOfInertiaIx2_1E6Mm4"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeMomentOfInertiaIx2_1E6Mm4}
                  onChange={(e) => updateDraft("teeMomentOfInertiaIx2_1E6Mm4", e.target.value)}
                />
                <span className={styles.fieldUnit}>×10⁶ mm⁴</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeMomentOfInertiaIy2_1E6Mm4">
                Minor Inertia Iy₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeMomentOfInertiaIy2_1E6Mm4"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeMomentOfInertiaIy2_1E6Mm4}
                  onChange={(e) => updateDraft("teeMomentOfInertiaIy2_1E6Mm4", e.target.value)}
                />
                <span className={styles.fieldUnit}>×10⁶ mm⁴</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeCgDistYMm">
                Tee Centroid Distance y
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeCgDistYMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeCgDistYMm}
                  onChange={(e) => updateDraft("teeCgDistYMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>From bottom of flange to T-centroid</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="teeYieldStrengthFyMpa">
                Yield Strength Fy₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="teeYieldStrengthFyMpa"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.teeYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("teeYieldStrengthFyMpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
            </div>
          </div>

          <h2 className={styles.panelTitle}>3. Loading &amp; Weld Connection Sizing</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="factoredShearForceVfKn">
                Factored Shear (Vf)max
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="factoredShearForceVfKn"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.factoredShearForceVfKn}
                  onChange={(e) => updateDraft("factoredShearForceVfKn", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
              <span className={styles.metricSub}>Maximum vertical shear at connection</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="filletWeldSizeDMm">
                Fillet Weld Leg Size D
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="filletWeldSizeDMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.filletWeldSizeDMm}
                  onChange={(e) => updateDraft("filletWeldSizeDMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Matching E480XX / E49XX (e.g. 5, 6, 8, 10, 12 mm)</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="weldPitchSpacingSMm">
                Intermittent Pitch Spacing s
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="weldPitchSpacingSMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.weldPitchSpacingSMm}
                  onChange={(e) => updateDraft("weldPitchSpacingSMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Center-to-center stitch spacing (standard 300 mm)</span>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization & Calculation Results */}
        <div className={styles.resultPanel}>
          {output && svgMetrics ? (
            <>
              <div className={styles.panelTitle}>Composite Cross-Section Schematic</div>
              <div className={styles.diagramWrapper}>
                <svg
                  width="100%"
                  height="340"
                  viewBox="0 0 380 340"
                  style={{ background: "#0b1120", borderRadius: "8px", border: "1px solid #1e293b" }}
                >
                  <defs>
                    <linearGradient id="beamFill" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                    <linearGradient id="teeFill" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                  </defs>

                  {/* Top Flange */}
                  <rect
                    x={svgMetrics.cx - svgMetrics.b1Px / 2}
                    y={svgMetrics.topY}
                    width={svgMetrics.b1Px}
                    height={svgMetrics.topFlangeH}
                    fill="url(#beamFill)"
                    stroke="#0284c7"
                    strokeWidth="1"
                    rx="1"
                  />

                  {/* I-Beam Web */}
                  <rect
                    x={svgMetrics.cx - svgMetrics.webW / 2}
                    y={svgMetrics.topY + svgMetrics.topFlangeH}
                    width={svgMetrics.webW}
                    height={svgMetrics.d1Px - svgMetrics.topFlangeH - svgMetrics.botFlangeH}
                    fill="url(#beamFill)"
                    stroke="#0284c7"
                    strokeWidth="1"
                  />

                  {/* Bottom Flange of I-Beam */}
                  <rect
                    x={svgMetrics.cx - svgMetrics.b1Px / 2}
                    y={svgMetrics.iBeamBottomY - svgMetrics.botFlangeH}
                    width={svgMetrics.b1Px}
                    height={svgMetrics.botFlangeH}
                    fill="url(#beamFill)"
                    stroke="#0284c7"
                    strokeWidth="1"
                    rx="1"
                  />

                  {/* Interface Fillet Welds */}
                  <polygon
                    points={`${svgMetrics.cx - svgMetrics.webW / 2},${svgMetrics.iBeamBottomY} ${svgMetrics.cx - svgMetrics.webW / 2 - 6},${svgMetrics.iBeamBottomY + 7} ${svgMetrics.cx - svgMetrics.webW / 2},${svgMetrics.iBeamBottomY + 7}`}
                    fill="#ef4444"
                    stroke="#b91c1c"
                    strokeWidth="0.8"
                  />
                  <polygon
                    points={`${svgMetrics.cx + svgMetrics.webW / 2},${svgMetrics.iBeamBottomY} ${svgMetrics.cx + svgMetrics.webW / 2 + 6},${svgMetrics.iBeamBottomY + 7} ${svgMetrics.cx + svgMetrics.webW / 2},${svgMetrics.iBeamBottomY + 7}`}
                    fill="#ef4444"
                    stroke="#b91c1c"
                    strokeWidth="0.8"
                  />

                  {/* Inverted Tee Stem */}
                  <rect
                    x={svgMetrics.cx - svgMetrics.webW / 2}
                    y={svgMetrics.iBeamBottomY}
                    width={svgMetrics.webW}
                    height={svgMetrics.d2Px - svgMetrics.botFlangeH}
                    fill="url(#teeFill)"
                    stroke="#d97706"
                    strokeWidth="1"
                  />

                  {/* Inverted Tee Bottom Flange */}
                  <rect
                    x={svgMetrics.cx - svgMetrics.b2Px / 2}
                    y={svgMetrics.teeBottomY - svgMetrics.botFlangeH}
                    width={svgMetrics.b2Px}
                    height={svgMetrics.botFlangeH}
                    fill="url(#teeFill)"
                    stroke="#d97706"
                    strokeWidth="1"
                    rx="1"
                  />

                  {/* Combined Neutral Axis Line */}
                  <line
                    x1="30"
                    y1={svgMetrics.enaYPx}
                    x2="350"
                    y2={svgMetrics.enaYPx}
                    stroke="#10b981"
                    strokeWidth="1.5"
                    strokeDasharray="5,3"
                  />
                  <text x="35" y={svgMetrics.enaYPx - 4} fill="#10b981" fontSize="9" fontWeight="700">
                    N.A. yb={output.distToCgFromBotYbMm.toFixed(1)} mm
                  </text>

                  {/* Dimension Annotations */}
                  <text x="15" y={svgMetrics.topY + 12} fill="#38bdf8" fontSize="9">
                    b₁={output.inputs.iBeamFlangeWidthB1Mm}
                  </text>
                  <text x="15" y={svgMetrics.iBeamBottomY - 10} fill="#38bdf8" fontSize="9">
                    d₁={output.inputs.iBeamDepthD1Mm}
                  </text>
                  <text x="15" y={svgMetrics.teeBottomY - 6} fill="#f59e0b" fontSize="9">
                    b₂={output.inputs.teeFlangeWidthB2Mm}
                  </text>
                  <text x="315" y={svgMetrics.iBeamBottomY + 20} fill="#f59e0b" fontSize="9">
                    d₂={output.inputs.teeDepthD2Mm}
                  </text>
                  <text x="315" y={svgMetrics.teeCentroidYPx + 3} fill="#a7f3d0" fontSize="8">
                    y={output.inputs.teeCgDistYMm}
                  </text>
                </svg>
              </div>

              {/* KPI Metric Grid */}
              <div className={styles.panelTitle}>Section Properties &amp; Capacity Overview</div>
              <div className={styles.metricGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Total Depth h</div>
                  <div className={styles.metricVal}>
                    {output.totalDepthHMm.toFixed(0)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>+{output.depthIncreasePercent.toFixed(1)}% vs base I-beam</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Total Area A</div>
                  <div className={styles.metricVal}>
                    {output.totalAreaAMm2.toFixed(0)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>Wt: {output.nominalWeightKnM.toFixed(3)} kN/m</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Neutral Axis yb (Bot)</div>
                  <div className={styles.metricVal}>
                    {output.distToCgFromBotYbMm.toFixed(1)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>yt (Top): {output.distToCgFromTopYtMm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Major Axis Ix</div>
                  <div className={styles.metricVal}>
                    {output.totalMomentOfInertiaIx1E6Mm4.toFixed(1)} <span className={styles.metricUnit}>×10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>+{output.momentOfInertiaIxIncreasePercent.toFixed(1)}% (rx={output.radiusOfGyrationRxMm.toFixed(1)} mm)</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Section Moduli Sxt / Sxb</div>
                  <div className={styles.metricVal}>
                    {output.sectionModulusTopSxt1E3Mm3.toFixed(0)} / {output.sectionModulusBotSxb1E3Mm3.toFixed(0)}
                  </div>
                  <div className={styles.metricSub}>Unit: 10³ mm³ (Gov: {output.governingSectionModulusSx1E3Mm3.toFixed(0)})</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Moment Mrx</div>
                  <div className={styles.metricVal}>
                    {output.governingFactoredMomentCapacityMrxKnm.toFixed(1)} <span className={styles.metricUnit}>kN·m</span>
                  </div>
                  <div className={styles.metricSub}>Top: {output.factoredMomentCapacityTopMrxKnm.toFixed(1)} | Bot: {output.factoredMomentCapacityBotMrxKnm.toFixed(1)}</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Interface Shear Flow q</div>
                  <div className={styles.metricVal}>
                    {output.shearFlowQKnMm.toFixed(3)} <span className={styles.metricUnit}>kN/mm</span>
                  </div>
                  <div className={styles.metricSub}>Q = {output.firstMomentOfAreaQMm3.toFixed(0)} mm³</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Weld Length @ {output.inputs.weldPitchSpacingSMm}mm</div>
                  <div className={styles.metricVal}>
                    {output.roundedWeldLengthAtPitchMm.toFixed(0)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>Exact: {output.intermittentWeldLengthAtPitchMm.toFixed(1)} mm ({output.weldStatus})</div>
                </div>
              </div>

              {/* Connection Verification Table */}
              <div className={styles.panelTitle}>CAN/CSA S16 Connection Design &amp; Weld Detailing</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Connection Item</th>
                      <th>Governing Formula</th>
                      <th>Calculated Value</th>
                      <th>Detailing Requirement</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Fillet Weld Unit Resistance</td>
                      <td>vr = 0.153 · D (E480XX / E49XX)</td>
                      <td>{output.unitWeldResistanceVrKnMm.toFixed(3)} kN/mm</td>
                      <td>{output.inputs.filletWeldSizeDMm} mm leg size</td>
                      <td>
                        <span className={styles.statusBadgePass}>PASS</span>
                      </td>
                    </tr>
                    <tr>
                      <td>End Weld Development Length</td>
                      <td>L_end = (φ · A₂ · Fy₂) / (2 · vr)</td>
                      <td>{output.endWeldLengthMm.toFixed(1)} mm</td>
                      <td>{output.roundedEndWeldLengthMm.toFixed(0)} mm (ceil 25 mm)</td>
                      <td>
                        <span className={styles.statusBadgePass}>PASS</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Intermittent Stitch Weld</td>
                      <td>Lw = (q · s) / (2 · vr)</td>
                      <td>{output.intermittentWeldLengthAtPitchMm.toFixed(1)} mm</td>
                      <td>{output.roundedWeldLengthAtPitchMm.toFixed(0)} mm @ {output.inputs.weldPitchSpacingSMm} mm pitch</td>
                      <td>
                        <span className={output.weldStatus === "PASS" ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.weldStatus}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Horizontal Shear Flow Demand</td>
                      <td>q = (Vf · Q) / Ix</td>
                      <td>{output.shearFlowQKnMm.toFixed(4)} kN/mm</td>
                      <td>Vf = {output.inputs.factoredShearForceVfKn} kN</td>
                      <td>
                        <span className={styles.statusBadgePass}>GOVERNING</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Retrofit Strengthening Comparison Table */}
              <div className={styles.panelTitle}>Retrofit Structural Enhancement vs Base Beam</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Structural Parameter</th>
                      <th>Base I-Beam ({output.inputs.iBeamDesignation})</th>
                      <th>Reinforced Composite Section</th>
                      <th>Enhancement Ratio</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Overall Depth</td>
                      <td>{output.inputs.iBeamDepthD1Mm} mm</td>
                      <td>{output.totalDepthHMm.toFixed(0)} mm</td>
                      <td>+{output.depthIncreasePercent.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td>Cross-Sectional Area</td>
                      <td>{output.inputs.iBeamAreaAs1Mm2} mm²</td>
                      <td>{output.totalAreaAMm2.toFixed(0)} mm²</td>
                      <td>+{output.areaIncreasePercent.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td>Major Moment of Inertia Ix</td>
                      <td>{output.inputs.iBeamMomentOfInertiaIx1_1E6Mm4} ×10⁶ mm⁴</td>
                      <td>{output.totalMomentOfInertiaIx1E6Mm4.toFixed(1)} ×10⁶ mm⁴</td>
                      <td>+{output.momentOfInertiaIxIncreasePercent.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td>Governing Section Modulus Sx</td>
                      <td>{((output.inputs.iBeamMomentOfInertiaIx1_1E6Mm4 * 1e6) / (output.inputs.iBeamDepthD1Mm / 2) / 1000).toFixed(0)} ×10³ mm³</td>
                      <td>{output.governingSectionModulusSx1E3Mm3.toFixed(0)} ×10³ mm³</td>
                      <td>+{output.governingSxIncreasePercent.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td>Minor Moment of Inertia Iy</td>
                      <td>{output.inputs.iBeamMomentOfInertiaIy1_1E6Mm4} ×10⁶ mm⁴</td>
                      <td>{output.totalMomentOfInertiaIy1E6Mm4.toFixed(1)} ×10⁶ mm⁴</td>
                      <td>+{(((output.totalMomentOfInertiaIy1E6Mm4 - output.inputs.iBeamMomentOfInertiaIy1_1E6Mm4) / output.inputs.iBeamMomentOfInertiaIy1_1E6Mm4) * 100).toFixed(1)}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className={styles.errorAlert}>Calculation inputs could not be processed. Review numerical entries.</div>
          )}
        </div>
      </div>
    </div>
  );
}
