"use client";

import { useMemo, useState } from "react";
import {
  calculateConcreteCorbelDesignAndDetailing,
  CORBEL_PRESETS,
  type ConcreteCorbelInput,
  type ConcreteCorbelOutput,
  type CorbelAnalysisMethod,
  type CorbelCodeStandard,
  type CorbelPresetKey,
  type CorbelSurfaceCondition,
} from "@/lib/linkoteq-modules/concrete-corbel-design-and-detailing";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "totalDepthMm"
  | "outerDepthMm"
  | "widthMm"
  | "shearSpanMm"
  | "clearCoverMm"
  | "concreteStrengthMpa"
  | "concreteLambda"
  | "rebarYieldStrengthMpa"
  | "tieYieldStrengthMpa"
  | "factoredShearKn"
  | "factoredTensionKn"
  | "bearingPlateWidthMm"
  | "bearingPlateLengthMm"
  | "outerEdgeDistanceMm"
  | "primaryBarDiameterMm"
  | "primaryBarCount"
  | "tieBarDiameterMm"
  | "tieCount"
  | "weldedCrossBarDiameterMm"
  | "columnEmbedmentDepthMm";

function toDraft(src: ConcreteCorbelInput): Record<ScalarDraftKey, string> {
  return {
    totalDepthMm: String(src.totalDepthMm),
    outerDepthMm: String(src.outerDepthMm),
    widthMm: String(src.widthMm),
    shearSpanMm: String(src.shearSpanMm),
    clearCoverMm: String(src.clearCoverMm),
    concreteStrengthMpa: String(src.concreteStrengthMpa),
    concreteLambda: String(src.concreteLambda),
    rebarYieldStrengthMpa: String(src.rebarYieldStrengthMpa),
    tieYieldStrengthMpa: String(src.tieYieldStrengthMpa),
    factoredShearKn: String(src.factoredShearKn),
    factoredTensionKn: String(src.factoredTensionKn),
    bearingPlateWidthMm: String(src.bearingPlateWidthMm),
    bearingPlateLengthMm: String(src.bearingPlateLengthMm),
    outerEdgeDistanceMm: String(src.outerEdgeDistanceMm),
    primaryBarDiameterMm: String(src.primaryBarDiameterMm),
    primaryBarCount: String(src.primaryBarCount),
    tieBarDiameterMm: String(src.tieBarDiameterMm),
    tieCount: String(src.tieCount),
    weldedCrossBarDiameterMm: String(src.weldedCrossBarDiameterMm),
    columnEmbedmentDepthMm: String(src.columnEmbedmentDepthMm),
  };
}

export default function ConcreteCorbelDesignAndDetailingWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<CorbelPresetKey>("precast-girder-bracket");
  const [standard, setStandard] = useState<CorbelCodeStandard>("ACI_318_19");
  const [analysisMethod, setAnalysisMethod] = useState<CorbelAnalysisMethod>("unified-dual-check");
  const [surfaceCondition, setSurfaceCondition] = useState<CorbelSurfaceCondition>("monolithic");
  const [enforceMinTension, setEnforceMinTension] = useState<boolean>(true);
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(CORBEL_PRESETS["precast-girder-bracket"]),
  );

  const handlePresetSelect = (presetKey: CorbelPresetKey) => {
    setSelectedPresetId(presetKey);
    const p = CORBEL_PRESETS[presetKey];
    setStandard(p.standard);
    setAnalysisMethod(p.analysisMethod);
    setSurfaceCondition(p.surfaceCondition);
    setEnforceMinTension(p.enforceMinTension);
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, rawVal: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  };

  const parsedInput = useMemo<ConcreteCorbelInput | null>(() => {
    const parse = (k: ScalarDraftKey) => Number.parseFloat(drafts[k]);
    const h = parse("totalDepthMm");
    const h1 = parse("outerDepthMm");
    const bw = parse("widthMm");
    const av = parse("shearSpanMm");
    const cc = parse("clearCoverMm");
    const fc = parse("concreteStrengthMpa");
    const lambda = parse("concreteLambda");
    const fy = parse("rebarYieldStrengthMpa");
    const fyt = parse("tieYieldStrengthMpa");
    const Vu = parse("factoredShearKn");
    const Nuc = parse("factoredTensionKn");
    const Wp = parse("bearingPlateWidthMm");
    const Lp = parse("bearingPlateLengthMm");
    const cEnd = parse("outerEdgeDistanceMm");
    const db = parse("primaryBarDiameterMm");
    const nb = Math.max(1, Math.round(parse("primaryBarCount")));
    const dbTie = parse("tieBarDiameterMm");
    const nh = Math.max(1, Math.round(parse("tieCount")));
    const dCross = parse("weldedCrossBarDiameterMm");
    const lEmbed = parse("columnEmbedmentDepthMm");

    if (
      !Number.isFinite(h) ||
      !Number.isFinite(h1) ||
      !Number.isFinite(bw) ||
      !Number.isFinite(av) ||
      !Number.isFinite(cc) ||
      !Number.isFinite(fc) ||
      !Number.isFinite(fy) ||
      !Number.isFinite(Vu) ||
      h <= 0 ||
      bw <= 0 ||
      fc <= 0 ||
      fy <= 0 ||
      Vu <= 0
    ) {
      return null;
    }

    return {
      standard,
      analysisMethod,
      totalDepthMm: h,
      outerDepthMm: h1,
      widthMm: bw,
      shearSpanMm: av,
      clearCoverMm: cc,
      concreteStrengthMpa: fc,
      concreteLambda: Number.isFinite(lambda) && lambda > 0 ? lambda : 1.0,
      rebarYieldStrengthMpa: fy,
      tieYieldStrengthMpa: fyt,
      factoredShearKn: Vu,
      factoredTensionKn: Number.isFinite(Nuc) ? Nuc : 0,
      enforceMinTension,
      surfaceCondition,
      bearingPlateWidthMm: Wp,
      bearingPlateLengthMm: Lp,
      outerEdgeDistanceMm: cEnd,
      primaryBarDiameterMm: db,
      primaryBarCount: nb,
      tieBarDiameterMm: dbTie,
      tieCount: nh,
      weldedCrossBarDiameterMm: dCross,
      columnEmbedmentDepthMm: lEmbed,
    };
  }, [drafts, standard, analysisMethod, surfaceCondition, enforceMinTension]);

  const output = useMemo<ConcreteCorbelOutput | null>(() => {
    if (!parsedInput) return null;
    return calculateConcreteCorbelDesignAndDetailing(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset Selector Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks &amp; Design Presets:</span>
        {(
          [
            ["precast-girder-bracket", "Precast Girder Bracket (ACI 318-19)"],
            ["crane-runway-corbel", "Crane Runway Corbel (CSA A23.3:19)"],
            ["parking-structure-corbel", "Parking Structure Corbel (ACI 318-19)"],
            ["heavy-transfer-corbel", "Heavy Transfer Corbel (High Capacity)"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={selectedPresetId === key ? styles.ratioPass : styles.select}
            onClick={() => handlePresetSelect(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Parameter Inputs */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design &amp; Detailing Parameters</h2>

          {/* Governing Standard & Analysis Mode */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Code Standard &amp; Interface</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="standard-select">
                  Design Standard
                </label>
                <select
                  id="standard-select"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as CorbelCodeStandard)}
                >
                  <option value="ACI_318_19">ACI 318-19 (US / Metric SI)</option>
                  <option value="CSA_A23_3_19">CSA A23.3:19 (Canada SI)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="method-select">
                  Verification Method
                </label>
                <select
                  id="method-select"
                  className={styles.select}
                  value={analysisMethod}
                  onChange={(e) => setAnalysisMethod(e.target.value as CorbelAnalysisMethod)}
                >
                  <option value="unified-dual-check">Dual Check (Shear-Friction &amp; STM)</option>
                  <option value="shear-friction">Direct Shear-Friction Only</option>
                  <option value="strut-and-tie">Strut-and-Tie Method (STM)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="surface-select">
                  Shear Interface
                </label>
                <select
                  id="surface-select"
                  className={styles.select}
                  value={surfaceCondition}
                  onChange={(e) => setSurfaceCondition(e.target.value as CorbelSurfaceCondition)}
                >
                  <option value="monolithic">Monolithic Cast Concrete (μ = 1.4·λ)</option>
                  <option value="roughened">Roughened to 5 mm (μ = 1.0·λ)</option>
                  <option value="not-roughened">Not Intentionally Roughened (μ = 0.6·λ)</option>
                  <option value="steel-anchored">Anchored to As-Rolled Steel (μ = 1.0·λ)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Corbel Dimensions & Shear Span */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Geometry &amp; Shear Span</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="total-depth-input">
                  Corbel Total Depth h (mm)
                </label>
                <input
                  id="total-depth-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.totalDepthMm}
                  onChange={(e) => updateDraft("totalDepthMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="outer-depth-input">
                  Outer Edge Depth h1 (mm)
                </label>
                <input
                  id="outer-depth-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.outerDepthMm}
                  onChange={(e) => updateDraft("outerDepthMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="width-input">
                  Corbel Width bw (mm)
                </label>
                <input
                  id="width-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.widthMm}
                  onChange={(e) => updateDraft("widthMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="shear-span-input">
                  Shear Span av (mm)
                </label>
                <input
                  id="shear-span-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.shearSpanMm}
                  onChange={(e) => updateDraft("shearSpanMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="clear-cover-input">
                  Clear Cover cc (mm)
                </label>
                <input
                  id="clear-cover-input"
                  className={styles.input}
                  type="number"
                  step="2"
                  value={drafts.clearCoverMm}
                  onChange={(e) => updateDraft("clearCoverMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Material Strengths */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>3. Material Strengths</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="fc-input">
                  Concrete Strength f&apos;c (MPa)
                </label>
                <input
                  id="fc-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.concreteStrengthMpa}
                  onChange={(e) => updateDraft("concreteStrengthMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="fy-input">
                  Rebar Yield fy (MPa)
                </label>
                <input
                  id="fy-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.rebarYieldStrengthMpa}
                  onChange={(e) => updateDraft("rebarYieldStrengthMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="fyt-input">
                  Tie Yield fyt (MPa)
                </label>
                <input
                  id="fyt-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.tieYieldStrengthMpa}
                  onChange={(e) => updateDraft("tieYieldStrengthMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="lambda-input">
                  Density Factor λ
                </label>
                <input
                  id="lambda-input"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  value={drafts.concreteLambda}
                  onChange={(e) => updateDraft("concreteLambda", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Factored Loads */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>4. Factored Loads</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="vu-input">
                  Vertical Shear Vu (kN)
                </label>
                <input
                  id="vu-input"
                  className={styles.input}
                  type="number"
                  step="25"
                  value={drafts.factoredShearKn}
                  onChange={(e) => updateDraft("factoredShearKn", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="nuc-input">
                  Horizontal Tension Nuc (kN)
                </label>
                <input
                  id="nuc-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.factoredTensionKn}
                  onChange={(e) => updateDraft("factoredTensionKn", e.target.value)}
                />
              </div>
            </div>

            <label className={styles.fieldLabel} style={{ marginTop: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                checked={enforceMinTension}
                onChange={(e) => setEnforceMinTension(e.target.checked)}
              />
              Enforce Code Minimum Tension (Nuc ≥ 0.2·Vu)
            </label>
          </div>

          {/* Bearing Plate & Detailing */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>5. Bearing Plate &amp; Detailing</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="plate-w-input">
                  Plate Width Wp (mm)
                </label>
                <input
                  id="plate-w-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.bearingPlateWidthMm}
                  onChange={(e) => updateDraft("bearingPlateWidthMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="plate-l-input">
                  Plate Length Lp (mm)
                </label>
                <input
                  id="plate-l-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.bearingPlateLengthMm}
                  onChange={(e) => updateDraft("bearingPlateLengthMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="edge-dist-input">
                  Outer Edge Dist. (mm)
                </label>
                <input
                  id="edge-dist-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.outerEdgeDistanceMm}
                  onChange={(e) => updateDraft("outerEdgeDistanceMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bar-dia-input">
                  Primary Bar Dia. db (mm)
                </label>
                <input
                  id="bar-dia-input"
                  className={styles.input}
                  type="number"
                  step="2"
                  value={drafts.primaryBarDiameterMm}
                  onChange={(e) => updateDraft("primaryBarDiameterMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bar-count-input">
                  Primary Bar Count nb
                </label>
                <input
                  id="bar-count-input"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.primaryBarCount}
                  onChange={(e) => updateDraft("primaryBarCount", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="tie-dia-input">
                  Tie Bar Dia. db,tie (mm)
                </label>
                <input
                  id="tie-dia-input"
                  className={styles.input}
                  type="number"
                  step="2"
                  value={drafts.tieBarDiameterMm}
                  onChange={(e) => updateDraft("tieBarDiameterMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="tie-count-input">
                  Closed Tie Count nh
                </label>
                <input
                  id="tie-count-input"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.tieCount}
                  onChange={(e) => updateDraft("tieCount", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="cross-bar-input">
                  Welded Cross Bar (mm)
                </label>
                <input
                  id="cross-bar-input"
                  className={styles.input}
                  type="number"
                  step="2"
                  value={drafts.weldedCrossBarDiameterMm}
                  onChange={(e) => updateDraft("weldedCrossBarDiameterMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="embed-input">
                  Col. Embedment (mm)
                </label>
                <input
                  id="embed-input"
                  className={styles.input}
                  type="number"
                  step="25"
                  value={drafts.columnEmbedmentDepthMm}
                  onChange={(e) => updateDraft("columnEmbedmentDepthMm", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization & Results */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Calculation Results &amp; Verification</h2>

          {output ? (
            <>
              {/* Dynamic Diagram */}
              <div className={styles.diagramWrapper}>
                <span className={styles.diagramTitle}>
                  Interactive Corbel Elevation &amp; Strut-and-Tie Model (θ = {output.strutAngleDeg.toFixed(1)}°)
                </span>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 520 280"
                  role="img"
                  aria-label="Corbel elevation and STM diagram"
                >
                  {/* Column */}
                  <rect x="20" y="20" width="80" height="240" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                  <text x="35" y="140" fill="#64748b" fontSize="11" fontWeight="600">COL</text>

                  {/* Corbel Profile */}
                  <path
                    d="M 100 45 L 340 45 L 340 145 L 240 225 L 100 225 Z"
                    fill="#0f172a"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />

                  {/* Bearing Plate */}
                  <rect x="200" y="37" width="90" height="8" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />
                  <text x="210" y="32" fill="#f59e0b" fontSize="10" fontWeight="700">BEARING</text>

                  {/* Applied Loads */}
                  <line x1="245" y1="5" x2="245" y2="35" stroke="#ef4444" strokeWidth="2.5" />
                  <polygon points="245,35 241,27 249,27" fill="#ef4444" />
                  <text x="252" y="20" fill="#ef4444" fontSize="11" fontWeight="700">Vu</text>

                  <line x1="290" y1="41" x2="330" y2="41" stroke="#f59e0b" strokeWidth="2" />
                  <polygon points="330,41 323,38 323,44" fill="#f59e0b" />
                  <text x="305" y="32" fill="#f59e0b" fontSize="10" fontWeight="700">Nuc</text>

                  {/* STM Compression Strut */}
                  <line
                    x1="245"
                    y1="65"
                    x2="105"
                    y2="210"
                    stroke="#ef4444"
                    strokeWidth="3"
                    strokeDasharray="4,4"
                  />
                  <text x="175" y="150" fill="#f87171" fontSize="10" fontWeight="700">STRUT C</text>

                  {/* STM Tension Tie / Primary Rebar Asc */}
                  <line x1="30" y1="65" x2="330" y2="65" stroke="#38bdf8" strokeWidth="3" />
                  {/* Outer Welded Cross Bar */}
                  <circle cx="330" cy="65" r="5" fill="#10b981" stroke="#059669" strokeWidth="1.5" />
                  <text x="35" y="60" fill="#38bdf8" fontSize="10" fontWeight="600">Asc &amp; Tie T</text>

                  {/* Closed Ties in Upper 2/3 d */}
                  <g stroke="#f59e0b" strokeWidth="1.5" fill="none">
                    <rect x="105" y="85" width="225" height="12" rx="2" />
                    <rect x="105" y="110" width="215" height="12" rx="2" />
                    <rect x="105" y="135" width="195" height="12" rx="2" />
                    <rect x="105" y="160" width="165" height="12" rx="2" />
                  </g>
                  <text x="110" y="190" fill="#f59e0b" fontSize="10" fontWeight="600">Closed Ties Ah (upper 2/3·d)</text>

                  {/* STM Nodes */}
                  <circle cx="245" cy="65" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
                  <circle cx="105" cy="210" r="7" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
                </svg>
              </div>

              {/* Status & Key Metrics Grid */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Overall Status</div>
                  <div className={output.overallStatus === "PASS" ? styles.metricValPass : styles.metricValWarn}>
                    {output.overallStatus}
                  </div>
                  <div className={styles.metricSub}>
                    {output.overallStatus === "PASS" ? "All Checks Satisfied" : "Check Warnings"}
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Shear D/C (φ·Vn,max)</div>
                  <div className={output.shearCapacityUtilization <= 1.0 ? styles.metricValPass : styles.metricValWarn}>
                    {(output.shearCapacityUtilization * 100).toFixed(0)}%
                  </div>
                  <div className={styles.metricSub}>
                    Limit: {output.factoredMaxShearResistanceKn.toFixed(1)} kN
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Primary Rebar Asc</div>
                  <div className={output.primaryReinforcementSatisfied ? styles.metricValPass : styles.metricValWarn}>
                    {output.providedPrimaryReinforcementAreaMm2.toFixed(0)} mm²
                  </div>
                  <div className={styles.metricSub}>
                    Req: {output.governingPrimaryReinforcementAreaMm2.toFixed(0)} mm² ({output.primaryBarCount}×#{output.primaryBarDiameterMm} mm)
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Horizontal Ties Ah</div>
                  <div className={output.horizontalTieSatisfied ? styles.metricValPass : styles.metricValWarn}>
                    {output.providedHorizontalTieAreaMm2.toFixed(0)} mm²
                  </div>
                  <div className={styles.metricSub}>
                    Req: {output.requiredHorizontalTieAreaMm2.toFixed(0)} mm² ({output.tieCount} closed pairs)
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Bearing Plate D/C</div>
                  <div className={output.bearingSatisfied ? styles.metricValPass : styles.metricValWarn}>
                    {(output.bearingUtilization * 100).toFixed(0)}%
                  </div>
                  <div className={styles.metricSub}>
                    Capacity: {output.factoredBearingResistanceKn.toFixed(1)} kN
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>STM Strut Force C</div>
                  <div className={output.strutSatisfied ? styles.metricValPass : styles.metricValWarn}>
                    {output.strutForceDemandKn.toFixed(1)} kN
                  </div>
                  <div className={styles.metricSub}>
                    θ = {output.strutAngleDeg.toFixed(1)}° · D/C = {(output.strutUtilization * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              {/* Code Compliance & Detail Table */}
              <div className={styles.groupBlock} style={{ marginTop: "1rem" }}>
                <h3 className={styles.groupTitle}>Detailed Code Limit Checks &amp; Detailing Schedule</h3>
                <div className={styles.tableWrapper}>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Design Item / Code Clause</th>
                        <th>Required / Demand</th>
                        <th>Provided / Capacity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.tdBold}>Shear Span Ratio (av / d)</td>
                        <td>av/d = {output.shearSpanToDepthRatio.toFixed(2)}</td>
                        <td className={styles.tdMuted}>Limit ≤ 1.0 (d = {output.effectiveDepthMm.toFixed(0)} mm)</td>
                        <td className={output.isCorbelGeometryValid ? styles.badgePass : styles.badgeFail}>
                          {output.isCorbelGeometryValid ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Outer Edge Depth (h1)</td>
                        <td>h1 = {output.outerDepthMm ?? 0} mm</td>
                        <td className={styles.tdMuted}>Limit ≥ 0.5·d ({(0.5 * output.effectiveDepthMm).toFixed(0)} mm)</td>
                        <td className={output.isOuterDepthValid ? styles.badgePass : styles.badgeFail}>
                          {output.isOuterDepthValid ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Shear-Friction Steel (Avf)</td>
                        <td>{output.requiredShearFrictionAreaMm2.toFixed(0)} mm²</td>
                        <td className={styles.tdMuted}>Vu / (φ·fy·μ), μ = {output.frictionCoefficientMu.toFixed(2)}</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Flexural Demand (Mu) &amp; Steel (Af)</td>
                        <td>Mu = {output.factoredMomentKnM.toFixed(1)} kN·m</td>
                        <td className={styles.tdMuted}>Af = {output.requiredFlexuralAreaMm2.toFixed(0)} mm² (a = {output.stressBlockDepthAMm.toFixed(1)} mm)</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Direct Tension Steel (An)</td>
                        <td>{output.requiredTensionAreaMm2.toFixed(0)} mm²</td>
                        <td className={styles.tdMuted}>Nuc,eff = {output.effectiveTensionDemandKn.toFixed(1)} kN</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Primary Tension Rebar (Asc)</td>
                        <td>Req: {output.governingPrimaryReinforcementAreaMm2.toFixed(0)} mm²</td>
                        <td className={styles.tdMuted}>Prov: {output.providedPrimaryReinforcementAreaMm2.toFixed(0)} mm² ({output.primaryBarCount}×#{output.primaryBarDiameterMm} mm)</td>
                        <td className={output.primaryReinforcementSatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.primaryReinforcementSatisfied ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Closed Horizontal Ties (Ah)</td>
                        <td>Req: {output.requiredHorizontalTieAreaMm2.toFixed(0)} mm²</td>
                        <td className={styles.tdMuted}>Prov: {output.providedHorizontalTieAreaMm2.toFixed(0)} mm² in upper {output.tieDistributionZoneHeightMm.toFixed(0)} mm</td>
                        <td className={output.horizontalTieSatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.horizontalTieSatisfied ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Outer Welded Cross Bar</td>
                        <td>d_cross = {output.outerAnchorageSatisfied ? "≥ db" : "< db"}</td>
                        <td className={styles.tdMuted}>Welded cross bar diameter for outer anchorage</td>
                        <td className={output.outerAnchorageSatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.outerAnchorageSatisfied ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Column Embedment (ld)</td>
                        <td>Req ld = {output.requiredDevelopmentLengthMm} mm</td>
                        <td className={styles.tdMuted}>Available column embedment depth</td>
                        <td className={output.columnEmbedmentSatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.columnEmbedmentSatisfied ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Traceability Narrative */}
              <div className={styles.notice} style={{ marginTop: "1rem" }}>
                <strong>Calculation Traceability:</strong>
                <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                  {output.narrative.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>

              {/* Warnings */}
              {output.warnings.length > 0 && (
                <div className={styles.errorAlert} style={{ marginTop: "0.75rem" }}>
                  <strong>Engineering Alerts:</strong>
                  <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                    {output.warnings.map((warn, idx) => (
                      <li key={idx}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className={styles.errorAlert}>
              Invalid geometric, material, or load parameters. Please verify positive values and depth inputs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
