"use client";

import { useMemo, useState } from "react";
import {
  calculateNbccSnowLoads,
  NBCC_SNOW_PRESETS,
  type NbccAnalysisMode,
  type NbccImportanceCategory,
  type NbccLimitState,
  type NbccRoofSurfaceType,
  type NbccSnowInput,
  type NbccSnowOutput,
} from "@/lib/linkoteq-modules/nbcc-2005-basic-snow-and-drift";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "groundSnowSsKpa"
  | "associatedRainSrKpa"
  | "snowDensityGammaKnM3"
  | "windExposureFactorCw"
  | "roofSlopeAlphaDeg"
  | "upperRoofLengthLM"
  | "stepWidthWM"
  | "stepHeightHM"
  | "lowerRoofLengthDM"
  | "parapetHeightHpM"
  | "obstructionHeightHM"
  | "obstructionWidthBM"
  | "obstructionRoofWidthWM"
  | "obstructionRoofLengthLM";

function toDraft(src: NbccSnowInput): Record<ScalarDraftKey, string> {
  return {
    groundSnowSsKpa: String(src.groundSnowSsKpa),
    associatedRainSrKpa: String(src.associatedRainSrKpa),
    snowDensityGammaKnM3: String(src.snowDensityGammaKnM3 ?? 3.0),
    windExposureFactorCw: String(src.windExposureFactorCw ?? 1.0),
    roofSlopeAlphaDeg: String(src.roofSlopeAlphaDeg ?? 0),
    upperRoofLengthLM: String(src.upperRoofLengthLM),
    stepWidthWM: String(src.stepWidthWM),
    stepHeightHM: String(src.stepHeightHM),
    lowerRoofLengthDM: String(src.lowerRoofLengthDM),
    parapetHeightHpM: String(src.parapetHeightHpM ?? 0),
    obstructionHeightHM: String(src.obstructionHeightHM ?? 3.5),
    obstructionWidthBM: String(src.obstructionWidthBM ?? 6.0),
    obstructionRoofWidthWM: String(src.obstructionRoofWidthWM ?? 16.0),
    obstructionRoofLengthLM: String(src.obstructionRoofLengthLM ?? 51.0),
  };
}

export default function NbccSnowWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark");
  const [analysisMode, setAnalysisMode] = useState<NbccAnalysisMode>("MultiLevelDrift");
  const [importanceCategory, setImportanceCategory] = useState<NbccImportanceCategory>("Normal");
  const [limitState, setLimitState] = useState<NbccLimitState>("ULS");
  const [roofSurface, setRoofSurface] = useState<NbccRoofSurfaceType>("Standard");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(NBCC_SNOW_PRESETS["workbook-benchmark"].input),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = NBCC_SNOW_PRESETS[presetKey];
    if (!p) return;
    setAnalysisMode(p.input.analysisMode);
    setImportanceCategory(p.input.importanceCategory);
    setLimitState(p.input.limitState ?? "ULS");
    setRoofSurface(p.input.roofSurface ?? "Standard");
    setDrafts(toDraft(p.input));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    const val = normalizeNumericDraft(raw);
    setDrafts((prev) => ({ ...prev, [key]: val }));
    setSelectedPresetId("custom");
  };

  const parsedInput: NbccSnowInput | null = useMemo(() => {
    const ss = parseFloat(drafts.groundSnowSsKpa);
    const sr = parseFloat(drafts.associatedRainSrKpa);
    const gamma = parseFloat(drafts.snowDensityGammaKnM3);
    const cw = parseFloat(drafts.windExposureFactorCw);
    const alpha = parseFloat(drafts.roofSlopeAlphaDeg);
    const L = parseFloat(drafts.upperRoofLengthLM);
    const w = parseFloat(drafts.stepWidthWM);
    const h = parseFloat(drafts.stepHeightHM);
    const d = parseFloat(drafts.lowerRoofLengthDM);
    const hp = parseFloat(drafts.parapetHeightHpM);
    const obsH = parseFloat(drafts.obstructionHeightHM);
    const obsB = parseFloat(drafts.obstructionWidthBM);
    const obsW = parseFloat(drafts.obstructionRoofWidthWM);
    const obsL = parseFloat(drafts.obstructionRoofLengthLM);

    if (
      isNaN(ss) ||
      isNaN(sr) ||
      isNaN(gamma) ||
      isNaN(cw) ||
      isNaN(alpha) ||
      ss < 0 ||
      sr < 0 ||
      gamma <= 0
    ) {
      return null;
    }

    if (analysisMode === "MultiLevelDrift") {
      if (isNaN(L) || isNaN(w) || isNaN(h) || isNaN(d) || L <= 0 || w <= 0 || h <= 0 || d <= 0) {
        return null;
      }
    } else if (analysisMode === "ObstructionDrift") {
      if (isNaN(obsH) || isNaN(obsB) || isNaN(obsW) || isNaN(obsL) || obsH <= 0 || obsB <= 0 || obsW <= 0 || obsL <= 0) {
        return null;
      }
    }

    return {
      analysisMode,
      importanceCategory,
      limitState,
      groundSnowSsKpa: ss,
      associatedRainSrKpa: sr,
      snowDensityGammaKnM3: gamma,
      windExposureFactorCw: cw,
      roofSurface,
      roofSlopeAlphaDeg: alpha,
      upperRoofLengthLM: isNaN(L) ? 20 : L,
      stepWidthWM: isNaN(w) ? 10 : w,
      stepHeightHM: isNaN(h) ? 2.5 : h,
      lowerRoofLengthDM: isNaN(d) ? 20 : d,
      parapetHeightHpM: isNaN(hp) ? 0 : hp,
      obstructionHeightHM: obsH,
      obstructionWidthBM: obsB,
      obstructionRoofWidthWM: obsW,
      obstructionRoofLengthLM: obsL,
    };
  }, [analysisMode, importanceCategory, limitState, roofSurface, drafts]);

  const output: NbccSnowOutput | null = useMemo(() => {
    if (!parsedInput) return null;
    try {
      return calculateNbccSnowLoads(parsedInput);
    } catch {
      return null;
    }
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset selection bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Preset Scenarios:</span>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark")}
        >
          Workbook Benchmark (Lower Roof Drift)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "obstruction-benchmark"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("obstruction-benchmark")}
        >
          Obstruction Drift (Commentary G.42)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "canadian-high-snow"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("canadian-high-snow")}
        >
          Canadian Heavy Snow (Parapet)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "large-flat-roof"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("large-flat-roof")}
        >
          Large Commercial Roof (lc &gt; 70m)
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Standard &amp; Parameters</h2>

          {/* Section 1: Standard & Environment */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Code Edition &amp; Site Climate</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="analysis-mode-select">
                  Snow Analysis Mode
                </label>
                <select
                  id="analysis-mode-select"
                  className={styles.select}
                  value={analysisMode}
                  onChange={(e) => setAnalysisMode(e.target.value as NbccAnalysisMode)}
                >
                  <option value="MultiLevelDrift">Multi-Level Stepped Roof Drift (Comm. G.38)</option>
                  <option value="ObstructionDrift">Rooftop Obstruction Drift (Comm. G.42)</option>
                  <option value="UniformOnly">Uniform Snow Load Only (Art. 4.1.6.2)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="importance-select">
                  Importance Category
                </label>
                <select
                  id="importance-select"
                  className={styles.select}
                  value={importanceCategory}
                  onChange={(e) => setImportanceCategory(e.target.value as NbccImportanceCategory)}
                >
                  <option value="Low">Low Importance (Is = 0.80)</option>
                  <option value="Normal">Normal Importance (Is = 1.00)</option>
                  <option value="High">High Importance (Is = 1.15)</option>
                  <option value="Post-Disaster">Post-Disaster (Is = 1.25)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="limit-state-select">
                  Limit State
                </label>
                <select
                  id="limit-state-select"
                  className={styles.select}
                  value={limitState}
                  onChange={(e) => setLimitState(e.target.value as NbccLimitState)}
                >
                  <option value="ULS">Ultimate Limit States (ULS)</option>
                  <option value="SLS">Serviceability Limit States (SLS)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="ss-input">
                  Ground Snow Ss (kPa)
                </label>
                <input
                  id="ss-input"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={drafts.groundSnowSsKpa}
                  onChange={(e) => updateDraft("groundSnowSsKpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="sr-input">
                  Associated Rain Sr (kPa)
                </label>
                <input
                  id="sr-input"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  min="0"
                  max="2"
                  value={drafts.associatedRainSrKpa}
                  onChange={(e) => updateDraft("associatedRainSrKpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="gamma-input">
                  Snow Density γs (kN/m³)
                </label>
                <input
                  id="gamma-input"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  min="1.5"
                  max="5.0"
                  value={drafts.snowDensityGammaKnM3}
                  onChange={(e) => updateDraft("snowDensityGammaKnM3", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Wind Exposure & Roof Pitch */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Wind Exposure &amp; Roof Pitch</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="cw-input">
                  Wind Exposure Factor Cw
                </label>
                <input
                  id="cw-input"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="1.0"
                  value={drafts.windExposureFactorCw}
                  onChange={(e) => updateDraft("windExposureFactorCw", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="surface-select">
                  Roof Surface Traction
                </label>
                <select
                  id="surface-select"
                  className={styles.select}
                  value={roofSurface}
                  onChange={(e) => setRoofSurface(e.target.value as NbccRoofSurfaceType)}
                >
                  <option value="Standard">Standard (Non-Slippery, α ≤ 30°)</option>
                  <option value="Slippery">Slippery (Glass / Metal, α ≤ 15°)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="slope-input">
                  Roof Slope α (degrees)
                </label>
                <input
                  id="slope-input"
                  className={styles.input}
                  type="number"
                  step="1"
                  min="0"
                  max="85"
                  value={drafts.roofSlopeAlphaDeg}
                  onChange={(e) => updateDraft("roofSlopeAlphaDeg", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Multi-Level Geometry or Obstruction Geometry */}
          {analysisMode === "MultiLevelDrift" ? (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Multi-Level Stepped Roof Geometry</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="l-input">
                    Upper Roof Length L (m)
                  </label>
                  <input
                    id="l-input"
                    className={styles.input}
                    type="number"
                    step="0.5"
                    min="1"
                    max="500"
                    value={drafts.upperRoofLengthLM}
                    onChange={(e) => updateDraft("upperRoofLengthLM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="w-input">
                    Step Width w (m)
                  </label>
                  <input
                    id="w-input"
                    className={styles.input}
                    type="number"
                    step="0.5"
                    min="1"
                    max="200"
                    value={drafts.stepWidthWM}
                    onChange={(e) => updateDraft("stepWidthWM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="h-input">
                    Step Elevation h (m)
                  </label>
                  <input
                    id="h-input"
                    className={styles.input}
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="50"
                    value={drafts.stepHeightHM}
                    onChange={(e) => updateDraft("stepHeightHM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="d-input">
                    Lower Roof Length d (m)
                  </label>
                  <input
                    id="d-input"
                    className={styles.input}
                    type="number"
                    step="0.5"
                    min="1"
                    max="500"
                    value={drafts.lowerRoofLengthDM}
                    onChange={(e) => updateDraft("lowerRoofLengthDM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="hp-input">
                    Lower Parapet hp (m)
                  </label>
                  <input
                    id="hp-input"
                    className={styles.input}
                    type="number"
                    step="0.05"
                    min="0"
                    max="5"
                    value={drafts.parapetHeightHpM}
                    onChange={(e) => updateDraft("parapetHeightHpM", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : analysisMode === "ObstructionDrift" ? (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Rooftop Obstruction Geometry</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obsh-input">
                    Obstruction Height h (m)
                  </label>
                  <input
                    id="obsh-input"
                    className={styles.input}
                    type="number"
                    step="0.1"
                    min="0.2"
                    max="20"
                    value={drafts.obstructionHeightHM}
                    onChange={(e) => updateDraft("obstructionHeightHM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obsb-input">
                    Obstruction Width b (m)
                  </label>
                  <input
                    id="obsb-input"
                    className={styles.input}
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="50"
                    value={drafts.obstructionWidthBM}
                    onChange={(e) => updateDraft("obstructionWidthBM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obsw-input">
                    Roof Tributary Width w (m)
                  </label>
                  <input
                    id="obsw-input"
                    className={styles.input}
                    type="number"
                    step="1"
                    min="2"
                    max="200"
                    value={drafts.obstructionRoofWidthWM}
                    onChange={(e) => updateDraft("obstructionRoofWidthWM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obsl-input">
                    Roof Length L (m)
                  </label>
                  <input
                    id="obsl-input"
                    className={styles.input}
                    type="number"
                    step="1"
                    min="5"
                    max="500"
                    value={drafts.obstructionRoofLengthLM}
                    onChange={(e) => updateDraft("obstructionRoofLengthLM", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Column: Results & Interactive SVG */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Engineering Results &amp; Checks</h2>

          {!output ? (
            <div className={styles.calcReportEmptyNote}>
              <p>Please enter valid positive dimensions and parameters to calculate snow loads.</p>
            </div>
          ) : (
            <>
              {/* Summary Status Header */}
              <div
                className={
                  output.status === "PASS"
                    ? styles.summarySuccess
                    : output.status === "REVIEW"
                    ? styles.summaryWarning
                    : styles.summaryDanger
                }
              >
                <div className={styles.summaryTop}>
                  <span
                    className={
                      output.status === "PASS"
                        ? styles.statusBadgePass
                        : output.status === "REVIEW"
                        ? styles.statusWarn
                        : styles.statusBadgeFail
                    }
                  >
                    {output.status === "PASS"
                      ? "PASS · Code Evaluated"
                      : output.status === "REVIEW"
                      ? "REVIEW · High Load"
                      : "FAIL · Overloaded"}
                  </span>
                  <span className={styles.summaryDetail}>
                    Peak Load: <strong>{output.governingPeakLoadKpa.toFixed(2)} kPa</strong>
                  </span>
                </div>
                <p className={styles.modDesc}>{output.summaryText}</p>
              </div>

              {/* KPI Metrics Cards */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Peak Specified Load S(0)</span>
                  <span className={styles.metricValue}>
                    {output.governingPeakLoadKpa.toFixed(2)}
                  </span>
                  <span className={styles.metricUnit}>kPa (at step / face)</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Basic Uniform Load S</span>
                  <span className={styles.metricValue}>
                    {output.governingUniformLoadKpa.toFixed(2)}
                  </span>
                  <span className={styles.metricUnit}>kPa (away from drift)</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Drift Length xd</span>
                  <span className={styles.metricValue}>
                    {output.multiLevel
                      ? output.multiLevel.driftLengthXdM.toFixed(2)
                      : output.obstruction
                      ? output.obstruction.driftLengthXdM.toFixed(2)
                      : "—"}
                  </span>
                  <span className={styles.metricUnit}>meters (surcharge zone)</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Peak Accumulation Ca(0)</span>
                  <span className={styles.metricValue}>
                    {output.multiLevel
                      ? output.multiLevel.governingCa0.toFixed(2)
                      : output.obstruction
                      ? output.obstruction.governingCa0.toFixed(2)
                      : "1.00"}
                  </span>
                  <span className={styles.metricUnit}>shape multiplier</span>
                </div>
              </div>

              {/* Dynamic Interactive SVG Engineering Diagram */}
              <div className={styles.diagramWrapper}>
                <h4 className={styles.diagramTitle}>
                  {analysisMode === "MultiLevelDrift"
                    ? "Multi-Level Stepped Roof Snow Profile (Commentary G.38)"
                    : analysisMode === "ObstructionDrift"
                    ? "Rooftop Obstruction Snow Surcharge (Commentary G.42)"
                    : "Uniform Roof Snow Load Profile"}
                </h4>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 540 220"
                  role="img"
                  aria-label="Interactive snow and drift load distribution profile"
                >
                  <defs>
                    <linearGradient id="liveSnowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/>
                      <stop offset="100%" stop-color="#0284c7" stop-opacity="0.4"/>
                    </linearGradient>
                    <linearGradient id="liveSlabGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#475569"/>
                      <stop offset="100%" stop-color="#1e293b"/>
                    </linearGradient>
                  </defs>

                  <rect width="540" height="220" fill="#0f172a" rx="6"/>

                  {analysisMode === "MultiLevelDrift" ? (
                    <g transform="translate(20, 20)">
                      {/* Upper Roof */}
                      <rect x="0" y="40" width="120" height="12" fill="url(#liveSlabGrad)" stroke="#64748b" stroke-width="1"/>
                      {/* Step Wall */}
                      <rect x="110" y="40" width="10" height="90" fill="url(#liveSlabGrad)" stroke="#64748b" stroke-width="1"/>
                      {/* Lower Roof */}
                      <rect x="110" y="120" width="370" height="12" fill="url(#liveSlabGrad)" stroke="#64748b" stroke-width="1"/>

                      {/* Upper Snow */}
                      <rect x="0" y="25" width="120" height="15" fill="url(#liveSnowGrad)" opacity="0.6"/>

                      {/* Lower Drift Triangle */}
                      <polygon points="120,60 120,120 280,120 120,60" fill="url(#liveSnowGrad)"/>
                      {/* Lower Uniform Snow */}
                      <rect x="120" y="105" width="360" height="15" fill="url(#liveSnowGrad)" opacity="0.5"/>

                      {/* Step Height h */}
                      <line x1="95" y1="40" x2="95" y2="120" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2"/>
                      <text x="50" y="85" fill="#f59e0b" font-size="10" font-weight="600">
                        h = {parsedInput?.stepHeightHM}m
                      </text>

                      {/* Peak S(0) Indicator */}
                      <line x1="120" y1="45" x2="120" y2="60" stroke="#ef4444" stroke-width="2"/>
                      <text x="125" y="55" fill="#ef4444" font-size="10" font-weight="700">
                        S(0) = {output.governingPeakLoadKpa.toFixed(2)} kPa
                      </text>

                      {/* Drift length xd */}
                      <line x1="120" y1="145" x2="280" y2="145" stroke="#38bdf8" stroke-width="1.5"/>
                      <text x="160" y="160" fill="#38bdf8" font-size="10" font-weight="600">
                        xd = {output.multiLevel?.driftLengthXdM.toFixed(2)}m
                      </text>

                      {/* Uniform S Indicator */}
                      <text x="320" y="95" fill="#94a3b8" font-size="10">
                        Uniform S = {output.governingUniformLoadKpa.toFixed(2)} kPa
                      </text>
                    </g>
                  ) : (
                    <g transform="translate(20, 20)">
                      {/* Roof Slab */}
                      <rect x="0" y="120" width="490" height="12" fill="url(#liveSlabGrad)" stroke="#64748b" stroke-width="1"/>
                      {/* Rooftop Unit */}
                      <rect x="200" y="50" width="80" height="70" fill="url(#liveSlabGrad)" stroke="#64748b" stroke-width="1.5"/>
                      <text x="215" y="90" fill="#94a3b8" font-size="10" font-weight="600">RTU / Unit</text>

                      {/* Surcharges on both sides */}
                      <polygon points="200,80 200,120 120,120 200,80" fill="url(#liveSnowGrad)"/>
                      <polygon points="280,80 280,120 380,120 280,80" fill="url(#liveSnowGrad)"/>
                      <rect x="0" y="105" width="490" height="15" fill="url(#liveSnowGrad)" opacity="0.4"/>

                      {/* Drift length */}
                      <line x1="280" y1="145" x2="380" y2="145" stroke="#38bdf8" stroke-width="1.5"/>
                      <text x="295" y="160" fill="#38bdf8" font-size="10" font-weight="600">
                        xd = 2h = {output.obstruction ? output.obstruction.driftLengthXdM.toFixed(1) : 7.0}m
                      </text>

                      {/* Peak load indicator */}
                      <text x="285" y="70" fill="#ef4444" font-size="10" font-weight="700">
                        S(0) = {output.governingPeakLoadKpa.toFixed(2)} kPa
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Profile Table */}
              {output.multiLevel && (
                <div className={styles.tableWrapper}>
                  <h4 className={styles.cardTitle}>Lower Roof Snow Load Distribution Profile</h4>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Distance x (m)</th>
                        <th>Shape Factor Ca</th>
                        <th>Specified Load S(x) (kPa)</th>
                        <th>Condition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {output.multiLevel.profilePoints.map((pt, idx) => (
                        <tr key={idx}>
                          <td className={styles.tdBold}>{pt.distanceXM.toFixed(2)}</td>
                          <td>{pt.accumulationFactorCa.toFixed(2)}</td>
                          <td className={styles.tdBold}>{pt.snowLoadKpa.toFixed(2)}</td>
                          <td>
                            {idx === 0
                              ? "Peak Drift Face (x=0)"
                              : pt.distanceXM <= output.multiLevel!.driftLengthXdM
                              ? "Linear Drift Surcharge"
                              : "Basic Uniform Snow"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Traceability Callout */}
              <div className={styles.comparisonCallout}>
                <h4 className={styles.cardTitle}>Canadian Code Traceability</h4>
                <p className={styles.tableSub}>
                  Governing clauses: <strong>NBCC 2005 Article 4.1.6.2</strong>, Table 4.1.6.2.-A, and{" "}
                  <strong>Structural Commentaries (Part 4) Commentary G</strong>. Parity verified against Brendan{" "}
                  <code>Snow Loads.xlsx</code> benchmarks.
                </p>
                {output.warnings.length > 0 && (
                  <ul className={styles.warningList}>
                    {output.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
