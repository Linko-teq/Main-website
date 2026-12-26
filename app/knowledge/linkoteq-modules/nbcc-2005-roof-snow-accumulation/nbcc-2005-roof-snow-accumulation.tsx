"use client";

import { useMemo, useState } from "react";
import {
  calculateNbccRoofSnowAccumulation,
  NBCC_ROOF_SNOW_ACCUMULATION_PRESETS,
  type NbccGableRoofType,
  type NbccImportanceCategory,
  type NbccLimitState,
  type NbccRoofAccumulationGeometry,
  type NbccRoofSnowAccumulationInput,
  type NbccRoofSnowAccumulationOutput,
  type NbccRoofSurfaceType,
} from "@/lib/linkoteq-modules/nbcc-2005-roof-snow-accumulation";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "groundSnowSsKpa"
  | "associatedRainSrKpa"
  | "snowDensityGammaKnM3"
  | "windExposureFactorCw"
  | "roofWidthWM"
  | "roofLengthLM"
  | "leftSpanB1Over2M"
  | "leftSlopeAlpha1Deg"
  | "rightSpanB2Over2M"
  | "rightSlopeAlpha2Deg"
  | "gableRoofSlopeAlphaDeg"
  | "stepHeightHM"
  | "parapetHeightHpM"
  | "upperRoofWidthWM"
  | "upperRoofLengthLM"
  | "obstructionHeightHM"
  | "obstructionWidthBM";

function toDraft(src: NbccRoofSnowAccumulationInput): Record<ScalarDraftKey, string> {
  return {
    groundSnowSsKpa: String(src.groundSnowSsKpa),
    associatedRainSrKpa: String(src.associatedRainSrKpa),
    snowDensityGammaKnM3: String(src.snowDensityGammaKnM3 ?? 3.0),
    windExposureFactorCw: String(src.windExposureFactorCw ?? 1.0),
    roofWidthWM: String(src.roofWidthWM),
    roofLengthLM: String(src.roofLengthLM),
    leftSpanB1Over2M: String(src.leftSpanB1Over2M ?? 10.0),
    leftSlopeAlpha1Deg: String(src.leftSlopeAlpha1Deg ?? 25.0),
    rightSpanB2Over2M: String(src.rightSpanB2Over2M ?? 6.0),
    rightSlopeAlpha2Deg: String(src.rightSlopeAlpha2Deg ?? 50.0),
    gableRoofSlopeAlphaDeg: String(src.gableRoofSlopeAlphaDeg ?? 18.0),
    stepHeightHM: String(src.stepHeightHM ?? 0.9),
    parapetHeightHpM: String(src.parapetHeightHpM ?? 0.0),
    upperRoofWidthWM: String(src.upperRoofWidthWM ?? 65.0),
    upperRoofLengthLM: String(src.upperRoofLengthLM ?? 207.7),
    obstructionHeightHM: String(src.obstructionHeightHM ?? 2.9),
    obstructionWidthBM: String(src.obstructionWidthBM ?? 10.0),
  };
}

export default function NbccRoofSnowAccumulationWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-valley");
  const [geometry, setGeometry] = useState<NbccRoofAccumulationGeometry>("ValleyAreas");
  const [importanceCategory, setImportanceCategory] = useState<NbccImportanceCategory>("Normal");
  const [limitState, setLimitState] = useState<NbccLimitState>("ULS");
  const [roofSurface, setRoofSurface] = useState<NbccRoofSurfaceType>("Standard");
  const [gableRoofType, setGableRoofType] = useState<NbccGableRoofType>("Gable");
  const [upperSlopesTowardLower, setUpperSlopesTowardLower] = useState<boolean>(false);

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(NBCC_ROOF_SNOW_ACCUMULATION_PRESETS["workbook-benchmark-valley"].input),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = NBCC_ROOF_SNOW_ACCUMULATION_PRESETS[presetKey];
    if (!p) return;
    setGeometry(p.input.geometry);
    setImportanceCategory(p.input.importanceCategory);
    setLimitState(p.input.limitState ?? "ULS");
    setRoofSurface(p.input.roofSurface ?? "Standard");
    if (p.input.gableRoofType) setGableRoofType(p.input.gableRoofType);
    setUpperSlopesTowardLower(p.input.upperRoofSlopesTowardLower ?? false);
    setDrafts(toDraft(p.input));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    const val = normalizeNumericDraft(raw);
    setDrafts((prev) => ({ ...prev, [key]: val }));
    setSelectedPresetId("custom");
  };

  const parsedInput: NbccRoofSnowAccumulationInput | null = useMemo(() => {
    const ss = parseFloat(drafts.groundSnowSsKpa);
    const sr = parseFloat(drafts.associatedRainSrKpa);
    const gamma = parseFloat(drafts.snowDensityGammaKnM3);
    const cw = parseFloat(drafts.windExposureFactorCw);
    const w = parseFloat(drafts.roofWidthWM);
    const l = parseFloat(drafts.roofLengthLM);

    if (
      isNaN(ss) ||
      isNaN(sr) ||
      isNaN(gamma) ||
      isNaN(cw) ||
      isNaN(w) ||
      isNaN(l) ||
      ss < 0 ||
      sr < 0 ||
      gamma <= 0 ||
      cw <= 0 ||
      w <= 0 ||
      l <= 0
    ) {
      return null;
    }

    const b1_2 = parseFloat(drafts.leftSpanB1Over2M);
    const a1 = parseFloat(drafts.leftSlopeAlpha1Deg);
    const b2_2 = parseFloat(drafts.rightSpanB2Over2M);
    const a2 = parseFloat(drafts.rightSlopeAlpha2Deg);
    const gableSlope = parseFloat(drafts.gableRoofSlopeAlphaDeg);
    const stepH = parseFloat(drafts.stepHeightHM);
    const stepHp = parseFloat(drafts.parapetHeightHpM);
    const upperW = parseFloat(drafts.upperRoofWidthWM);
    const upperL = parseFloat(drafts.upperRoofLengthLM);
    const obsH = parseFloat(drafts.obstructionHeightHM);
    const obsB = parseFloat(drafts.obstructionWidthBM);

    return {
      geometry,
      importanceCategory,
      limitState,
      groundSnowSsKpa: ss,
      associatedRainSrKpa: sr,
      snowDensityGammaKnM3: gamma,
      windExposureFactorCw: cw,
      roofSurface,
      roofWidthWM: w,
      roofLengthLM: l,
      leftSpanB1Over2M: isNaN(b1_2) ? 10.0 : b1_2,
      leftSlopeAlpha1Deg: isNaN(a1) ? 25.0 : a1,
      rightSpanB2Over2M: isNaN(b2_2) ? 6.0 : b2_2,
      rightSlopeAlpha2Deg: isNaN(a2) ? 50.0 : a2,
      gableRoofType,
      gableRoofSlopeAlphaDeg: isNaN(gableSlope) ? 18.0 : gableSlope,
      stepHeightHM: isNaN(stepH) ? 0.9 : stepH,
      parapetHeightHpM: isNaN(stepHp) ? 0.0 : stepHp,
      upperRoofWidthWM: isNaN(upperW) ? 65.0 : upperW,
      upperRoofLengthLM: isNaN(upperL) ? 207.7 : upperL,
      upperRoofSlopesTowardLower: upperSlopesTowardLower,
      obstructionHeightHM: isNaN(obsH) ? 2.9 : obsH,
      obstructionWidthBM: isNaN(obsB) ? 10.0 : obsB,
    };
  }, [geometry, importanceCategory, limitState, roofSurface, gableRoofType, upperSlopesTowardLower, drafts]);

  const output: NbccRoofSnowAccumulationOutput | null = useMemo(() => {
    if (!parsedInput) return null;
    try {
      return calculateNbccRoofSnowAccumulation(parsedInput);
    } catch {
      return null;
    }
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Preset Scenarios:</span>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark-valley"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark-valley")}
        >
          Valley Areas (Workbook Parity)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark-gable"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark-gable")}
        >
          Gable Roof (Unbalanced Drift)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark-lower-roof"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark-lower-roof")}
        >
          Multi-Level Lower Roof Drift
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark-obstruction"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark-obstruction")}
        >
          Rooftop Obstruction / Parapet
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
                <label className={styles.fieldLabel} htmlFor="geometry-select">
                  Roof Geometry Scenario
                </label>
                <select
                  id="geometry-select"
                  className={styles.select}
                  value={geometry}
                  onChange={(e) => {
                    setGeometry(e.target.value as NbccRoofAccumulationGeometry);
                    setSelectedPresetId("custom");
                  }}
                >
                  <option value="ValleyAreas">Valley Areas (Commentary G, Fig G-4)</option>
                  <option value="GableFlatShed">Gable, Flat &amp; Shed Roofs (Fig G-1/G-2)</option>
                  <option value="LowerRoofDrift">Lower Levels of Adjacent Roofs (Fig G-5)</option>
                  <option value="RooftopObstructions">Rooftop Obstructions &amp; Parapets (Fig G-8)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="importance-select">
                  Importance Category (Table 4.1.6.2.-A)
                </label>
                <select
                  id="importance-select"
                  className={styles.select}
                  value={importanceCategory}
                  onChange={(e) => {
                    setImportanceCategory(e.target.value as NbccImportanceCategory);
                    setSelectedPresetId("custom");
                  }}
                >
                  <option value="Low">Low (ULS Is=0.80, SLS Is=0.90)</option>
                  <option value="Normal">Normal (ULS Is=1.00, SLS Is=0.90)</option>
                  <option value="High">High (ULS Is=1.15, SLS Is=0.90)</option>
                  <option value="Post-Disaster">Post-Disaster (ULS Is=1.25, SLS Is=0.90)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="limit-state-select">
                  Limit State for Review
                </label>
                <select
                  id="limit-state-select"
                  className={styles.select}
                  value={limitState}
                  onChange={(e) => {
                    setLimitState(e.target.value as NbccLimitState);
                    setSelectedPresetId("custom");
                  }}
                >
                  <option value="ULS">ULS — Ultimate Limit State</option>
                  <option value="SLS">SLS — Serviceability Limit State</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="surface-select">
                  Roof Surface Traction
                </label>
                <select
                  id="surface-select"
                  className={styles.select}
                  value={roofSurface}
                  onChange={(e) => {
                    setRoofSurface(e.target.value as NbccRoofSurfaceType);
                    setSelectedPresetId("custom");
                  }}
                >
                  <option value="Standard">Standard / Non-Slippery Surface</option>
                  <option value="Slippery">Unobstructed Slippery Surface (Glass/Metal)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="ss-input">
                  1-in-50 Ground Snow Ss (kPa)
                </label>
                <input
                  id="ss-input"
                  type="number"
                  step="0.1"
                  min="0"
                  className={styles.input}
                  value={drafts.groundSnowSsKpa}
                  onChange={(e) => updateDraft("groundSnowSsKpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="sr-input">
                  1-in-50 Associated Rain Sr (kPa)
                </label>
                <input
                  id="sr-input"
                  type="number"
                  step="0.05"
                  min="0"
                  className={styles.input}
                  value={drafts.associatedRainSrKpa}
                  onChange={(e) => updateDraft("associatedRainSrKpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="gamma-input">
                  Snow Unit Weight γs (kN/m³)
                </label>
                <input
                  id="gamma-input"
                  type="number"
                  step="0.1"
                  min="1"
                  className={styles.input}
                  value={drafts.snowDensityGammaKnM3}
                  onChange={(e) => updateDraft("snowDensityGammaKnM3", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="cw-input">
                  Wind Exposure Factor Cw
                </label>
                <input
                  id="cw-input"
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="1.0"
                  className={styles.input}
                  value={drafts.windExposureFactorCw}
                  onChange={(e) => updateDraft("windExposureFactorCw", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Building Plan Dimensions */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Building Plan Scale &amp; Characteristic Length</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="w-input">
                  Shorter Plan Dimension w (m)
                </label>
                <input
                  id="w-input"
                  type="number"
                  step="0.5"
                  min="1"
                  className={styles.input}
                  value={drafts.roofWidthWM}
                  onChange={(e) => updateDraft("roofWidthWM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="l-input">
                  Longer Plan Dimension l (m)
                </label>
                <input
                  id="l-input"
                  type="number"
                  step="0.5"
                  min="1"
                  className={styles.input}
                  value={drafts.roofLengthLM}
                  onChange={(e) => updateDraft("roofLengthLM", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Geometry Specific Inputs */}
          {geometry === "ValleyAreas" && (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Valley Area Multi-Span Geometry (Fig G-4)</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="b1-input">
                    Left Span b1/2 (m)
                  </label>
                  <input
                    id="b1-input"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.leftSpanB1Over2M}
                    onChange={(e) => updateDraft("leftSpanB1Over2M", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="a1-input">
                    Left Roof Slope α1 (deg)
                  </label>
                  <input
                    id="a1-input"
                    type="number"
                    step="1"
                    min="0"
                    max="90"
                    className={styles.input}
                    value={drafts.leftSlopeAlpha1Deg}
                    onChange={(e) => updateDraft("leftSlopeAlpha1Deg", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="b2-input">
                    Right Span b2/2 (m)
                  </label>
                  <input
                    id="b2-input"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.rightSpanB2Over2M}
                    onChange={(e) => updateDraft("rightSpanB2Over2M", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="a2-input">
                    Right Roof Slope α2 (deg)
                  </label>
                  <input
                    id="a2-input"
                    type="number"
                    step="1"
                    min="0"
                    max="90"
                    className={styles.input}
                    value={drafts.rightSlopeAlpha2Deg}
                    onChange={(e) => updateDraft("rightSlopeAlpha2Deg", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {geometry === "GableFlatShed" && (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Gable, Flat &amp; Shed Parameters (Fig G-1/G-2)</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="roof-type-select">
                    Roof Configuration
                  </label>
                  <select
                    id="roof-type-select"
                    className={styles.select}
                    value={gableRoofType}
                    onChange={(e) => setGableRoofType(e.target.value as NbccGableRoofType)}
                  >
                    <option value="Gable">Gable Roof (Dual Slope)</option>
                    <option value="Shed">Shed Roof (Single Slope)</option>
                    <option value="Flat">Flat Roof (Slope ≤ 15°)</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="gable-slope-input">
                    Roof Slope α (deg)
                  </label>
                  <input
                    id="gable-slope-input"
                    type="number"
                    step="1"
                    min="0"
                    max="90"
                    className={styles.input}
                    value={drafts.gableRoofSlopeAlphaDeg}
                    onChange={(e) => updateDraft("gableRoofSlopeAlphaDeg", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {geometry === "LowerRoofDrift" && (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Stepped Multi-Level Roof Geometry (Fig G-5)</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="step-h-input">
                    Elevation Difference h (m)
                  </label>
                  <input
                    id="step-h-input"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className={styles.input}
                    value={drafts.stepHeightHM}
                    onChange={(e) => updateDraft("stepHeightHM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="step-hp-input">
                    Lower Roof Parapet hp (m)
                  </label>
                  <input
                    id="step-hp-input"
                    type="number"
                    step="0.1"
                    min="0"
                    className={styles.input}
                    value={drafts.parapetHeightHpM}
                    onChange={(e) => updateDraft("parapetHeightHpM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="upper-w-input">
                    Upper Roof Width wu (m)
                  </label>
                  <input
                    id="upper-w-input"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.upperRoofWidthWM}
                    onChange={(e) => updateDraft("upperRoofWidthWM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="upper-l-input">
                    Upper Roof Length lu (m)
                  </label>
                  <input
                    id="upper-l-input"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.upperRoofLengthLM}
                    onChange={(e) => updateDraft("upperRoofLengthLM", e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: "0.75rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "#cbd5e1", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={upperSlopesTowardLower}
                    onChange={(e) => setUpperSlopesTowardLower(e.target.checked)}
                  />
                  <span>Upper roof slopes toward lower roof (add 50% sliding snow per Comm. G.41)</span>
                </label>
              </div>
            </div>
          )}

          {geometry === "RooftopObstructions" && (
            <div className={styles.groupBlock}>
              <h3 className={styles.groupTitle}>3. Obstruction &amp; Parapet Dimensions (Fig G-8)</h3>
              <div className={styles.inputGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obs-h-input">
                    Obstruction Height h (m)
                  </label>
                  <input
                    id="obs-h-input"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className={styles.input}
                    value={drafts.obstructionHeightHM}
                    onChange={(e) => updateDraft("obstructionHeightHM", e.target.value)}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="obs-b-input">
                    Obstruction Width b (m)
                  </label>
                  <input
                    id="obs-b-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    className={styles.input}
                    value={drafts.obstructionWidthBM}
                    onChange={(e) => updateDraft("obstructionWidthBM", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Engineering Results & Diagrams */}
        <div className={styles.panel}>
          <div className={styles.resultsHeader}>
            <h2 className={styles.panelTitle}>Specified Snow Accumulation Analysis</h2>
            {output && (
              <span
                className={
                  output.status === "PASS"
                    ? styles.statusBadgePass
                    : styles.statusWarn
                }
              >
                {output.status === "PASS" ? "Verified Parity" : "Engineering Review"}
              </span>
            )}
          </div>

          {!output ? (
            <div className={styles.notice}>
              Enter valid physical dimensions and positive snow loads to compute specified accumulation.
            </div>
          ) : (
            <>
              {/* Summary KPIs */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Peak Specified Load ({limitState})</span>
                  <div className={styles.metricValue}>
                    {(limitState === "ULS" ? output.governingPeakUlsKpa : output.governingPeakSlsKpa).toFixed(2)}
                    <span className={styles.metricUnit}>kPa</span>
                  </div>
                  <span className={styles.metricSub}>
                    Governing peak accumulation at step/ridge/obstruction
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Uniform Base Load ({limitState})</span>
                  <div className={styles.metricValue}>
                    {(limitState === "ULS" ? output.governingUniformUlsKpa : output.governingUniformSlsKpa).toFixed(2)}
                    <span className={styles.metricUnit}>kPa</span>
                  </div>
                  <span className={styles.metricSub}>
                    Basic specified uniform snow S = Is[Ss(CbCwCs) + Sr]
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Basic Snow Factor Cb</span>
                  <div className={styles.metricValue}>
                    {output.basicSnowFactorCb.toFixed(3)}
                  </div>
                  <span className={styles.metricSub}>
                    lc = {output.characteristicLengthLcM.toFixed(1)}m {output.characteristicLengthLcM > 70 ? "(Large Roof Scale)" : "(Standard Roof)"}
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Importance Factor Is</span>
                  <div className={styles.metricValue}>
                    {(limitState === "ULS" ? output.importanceFactorIsUls : output.importanceFactorIsSls).toFixed(2)}
                  </div>
                  <span className={styles.metricSub}>
                    {output.importanceCategory} category ({limitState})
                  </span>
                </div>
              </div>

              {/* Dynamic SVG Engineering Diagram */}
              <div className={styles.diagramContainer}>
                <svg
                  viewBox="0 0 540 220"
                  className={styles.diagramSvg}
                  aria-label="NBCC 2005 Snow Accumulation Distribution Diagram"
                >
                  <defs>
                    <linearGradient id="snowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#0284c7" stopOpacity="0.35" />
                    </linearGradient>
                    <linearGradient id="roofSlabGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="100%" stopColor="#1e293b" />
                    </linearGradient>
                  </defs>

                  {/* Valley Area Diagram */}
                  {geometry === "ValleyAreas" && (
                    <g transform="translate(20, 20)">
                      {/* V-shaped Valley Roof Deck */}
                      <polyline points="20,50 250,140 480,30" fill="none" stroke="#64748b" strokeWidth="4" />
                      <polyline points="20,56 250,146 480,36" fill="none" stroke="#475569" strokeWidth="2" />

                      {/* Snow Accumulation in Valley */}
                      <polygon points="20,50 250,140 480,30 480,10 250,60 20,30" fill="url(#snowGrad)" opacity="0.8" />

                      {/* Valley Centerline */}
                      <line x1="250" y1="20" x2="250" y2="170" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,3" />
                      <text x="210" y="195" fill="#f59e0b" fontSize="11" fontWeight="700">Valley Axis</text>

                      {/* Left and Right Slopes */}
                      <text x="70" y="125" fill="#94a3b8" fontSize="10">Left: α1={output.valleyDetails?.leftSlopeDeg}°</text>
                      <text x="330" y="115" fill="#94a3b8" fontSize="10">Right: α2={output.valleyDetails?.rightSlopeDeg}°</text>

                      {/* Peak Load Indicator */}
                      <text x="200" y="45" fill="#ef4444" fontSize="11" fontWeight="700">
                        Peak = {output.governingPeakUlsKpa.toFixed(2)} kPa
                      </text>
                    </g>
                  )}

                  {/* Gable Roof Diagram */}
                  {geometry === "GableFlatShed" && (
                    <g transform="translate(20, 20)">
                      {/* Gable Ridge */}
                      <polyline points="20,130 250,40 480,130" fill="none" stroke="#64748b" strokeWidth="4" />
                      {/* Snow Layer */}
                      {output.gableDetails?.isCase2Applicable ? (
                        <>
                          {/* Unbalanced snow: shallow windward, deep leeward */}
                          <polygon points="20,130 250,40 250,25 20,120" fill="url(#snowGrad)" opacity="0.4" />
                          <polygon points="250,40 480,130 480,95 250,15" fill="url(#snowGrad)" opacity="0.85" />
                          <text x="70" y="155" fill="#94a3b8" fontSize="10">Windward (Ca=0.25)</text>
                          <text x="310" y="155" fill="#38bdf8" fontSize="10">Leeward (Ca=1.25)</text>
                        </>
                      ) : (
                        <>
                          <polygon points="20,130 250,40 480,130 480,105 250,15 20,105" fill="url(#snowGrad)" opacity="0.7" />
                          <text x="200" y="160" fill="#94a3b8" fontSize="10">Uniform Snow Load (Case I)</text>
                        </>
                      )}
                      <line x1="250" y1="15" x2="250" y2="150" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,3" />
                      <text x="235" y="175" fill="#f59e0b" fontSize="11" fontWeight="700">Ridge</text>
                    </g>
                  )}

                  {/* Stepped Roof Diagram */}
                  {geometry === "LowerRoofDrift" && (
                    <g transform="translate(20, 20)">
                      {/* High Roof */}
                      <rect x="0" y="30" width="130" height="15" fill="url(#roofSlabGrad)" stroke="#64748b" strokeWidth="1" />
                      {/* Step Wall */}
                      <line x1="130" y1="30" x2="130" y2="120" stroke="#64748b" strokeWidth="2.5" />
                      {/* Low Roof */}
                      <rect x="130" y="120" width="360" height="15" fill="url(#roofSlabGrad)" stroke="#64748b" strokeWidth="1" />

                      {/* Drift Wedge */}
                      <polygon points="130,55 130,120 310,120 130,55" fill="url(#snowGrad)" />
                      {/* Uniform Snow Base on Lower Roof */}
                      <rect x="130" y="105" width="360" height="15" fill="url(#snowGrad)" opacity="0.45" />

                      {/* Drift Labels */}
                      <text x="140" y="50" fill="#ef4444" fontSize="11" fontWeight="700">
                        S(0) = {output.governingPeakUlsKpa.toFixed(2)} kPa
                      </text>
                      <line x1="130" y1="145" x2="310" y2="145" stroke="#38bdf8" strokeWidth="1.5" />
                      <text x="175" y="165" fill="#38bdf8" fontSize="10" fontWeight="600">
                        xd = {output.lowerRoofDetails?.driftLengthXdM.toFixed(2)}m
                      </text>
                      <text x="340" y="95" fill="#94a3b8" fontSize="10">
                        UDL = {output.lowerRoofDetails?.uniformDistributedLoadUdlKpa.toFixed(2)} kPa
                      </text>
                    </g>
                  )}

                  {/* Obstruction Diagram */}
                  {geometry === "RooftopObstructions" && (
                    <g transform="translate(20, 20)">
                      {/* Main Roof Deck */}
                      <rect x="0" y="120" width="490" height="15" fill="url(#roofSlabGrad)" stroke="#64748b" strokeWidth="1" />
                      {/* Rooftop Unit / Parapet */}
                      <rect x="190" y="45" width="90" height="75" fill="url(#roofSlabGrad)" stroke="#64748b" strokeWidth="2" />
                      <text x="205" y="85" fill="#94a3b8" fontSize="11" fontWeight="600">Obstruction</text>

                      {/* Aerodynamic Drift Wedges on Both Sides */}
                      <polygon points="190,75 190,120 100,120 190,75" fill="url(#snowGrad)" />
                      <polygon points="280,75 280,120 390,120 280,75" fill="url(#snowGrad)" />
                      {/* Uniform Layer */}
                      <rect x="0" y="105" width="490" height="15" fill="url(#snowGrad)" opacity="0.4" />

                      <text x="290" y="65" fill="#ef4444" fontSize="11" fontWeight="700">
                        S(0) = {output.governingPeakUlsKpa.toFixed(2)} kPa
                      </text>
                      <line x1="280" y1="145" x2="390" y2="145" stroke="#38bdf8" strokeWidth="1.5" />
                      <text x="305" y="165" fill="#38bdf8" fontSize="10" fontWeight="600">
                        xd = {output.obstructionDetails?.driftLengthXdM.toFixed(1)}m
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Tabular Snow Distribution Rows */}
              <div className={styles.tableWrapper}>
                <h4 className={styles.cardTitle}>Specified Snow Load Distribution Summary</h4>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Load Case</th>
                      <th>Zone / Condition</th>
                      <th>Slope α</th>
                      <th>Cs</th>
                      <th>Ca</th>
                      <th>ULS (kPa)</th>
                      <th>SLS (kPa)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {output.loadRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className={styles.tdBold}>{row.loadCase}</td>
                        <td>{row.zoneDescription}</td>
                        <td>{row.slopeDeg.toFixed(1)}°</td>
                        <td>{row.cs.toFixed(2)}</td>
                        <td className={styles.tdBold}>{row.ca.toFixed(2)}</td>
                        <td className={styles.tdBold}>{row.totalUlsKpa.toFixed(2)}</td>
                        <td>{row.totalSlsKpa.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Traceability Callout */}
              <div className={styles.comparisonCallout}>
                <h4 className={styles.cardTitle}>Canadian Code Traceability &amp; Verification</h4>
                <p className={styles.tableSub}>
                  Governing clauses: <strong>NBCC 2005 Subsection 4.1.6</strong>, Table 4.1.6.2.-A, and{" "}
                  <strong>User&apos;s Guide Commentary G</strong> (Figures G-1, G-2, G-4, G-5, G-8). Parity verified
                  against <code>From Joseph/Accumulated snow load2 9m.xls</code>.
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
