"use client";

import { useMemo, useState } from "react";
import {
  calculateLiveLoadsOnBuriedStructures,
  DEFAULT_LIVE_LOADS_INPUTS,
  LIVE_LOAD_PRESETS,
  type DynamicLoadMode,
  type LiveLoadsOnBuriedStructuresInput,
  type LiveLoadStandard,
} from "@/lib/linkoteq-modules/live-loads-on-buried-structures";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "wheelLoadKn"
  | "tireWidthM"
  | "tireLengthM"
  | "transverseWheelSpacingM"
  | "longitudinalAxleSpacingM"
  | "depthOfFillM"
  | "distributionSlopeFactor"
  | "soilUnitWeightKnM3"
  | "lateralEarthPressureCoeff"
  | "customDynamicLoadPercent"
  | "structureSpanM";

function toDraft(src: LiveLoadsOnBuriedStructuresInput): Record<ScalarKey, string> {
  return {
    wheelLoadKn: String(src.wheelLoadKn),
    tireWidthM: String(src.tireWidthM),
    tireLengthM: String(src.tireLengthM),
    transverseWheelSpacingM: String(src.transverseWheelSpacingM),
    longitudinalAxleSpacingM: String(src.longitudinalAxleSpacingM),
    depthOfFillM: String(src.depthOfFillM),
    distributionSlopeFactor: String(src.distributionSlopeFactor),
    soilUnitWeightKnM3: String(src.soilUnitWeightKnM3),
    lateralEarthPressureCoeff: String(src.lateralEarthPressureCoeff),
    customDynamicLoadPercent: String(src.customDynamicLoadPercent ?? 33),
    structureSpanM: String(src.structureSpanM ?? 3.0),
  };
}

export default function LiveLoadsOnBuriedStructuresWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("aashto-hl93-truck");
  const [standard, setStandard] = useState<LiveLoadStandard>("AASHTO_LRFD_9TH");
  const [dynamicMode, setDynamicMode] = useState<DynamicLoadMode>("AASHTO");
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() =>
    toDraft(DEFAULT_LIVE_LOADS_INPUTS),
  );

  function applyPreset(presetId: string) {
    const p = LIVE_LOAD_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    setStandard(p.inputs.standard);
    setDynamicMode(p.inputs.dynamicLoadMode);
    setDrafts(toDraft(p.inputs));
  }

  function handleScalarChange(key: ScalarKey, rawVal: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  }

  const computed = useMemo(() => {
    const pLoad = parseFloat(drafts.wheelLoadKn) || 0;
    const w0 = parseFloat(drafts.tireWidthM) || 0;
    const l0 = parseFloat(drafts.tireLengthM) || 0;
    const sx = parseFloat(drafts.transverseWheelSpacingM) || 0;
    const sy = parseFloat(drafts.longitudinalAxleSpacingM) || 0;
    const h = parseFloat(drafts.depthOfFillM) || 0;
    const k = parseFloat(drafts.distributionSlopeFactor) || 0;
    const gamma = parseFloat(drafts.soilUnitWeightKnM3) || 0;
    const koeff = parseFloat(drafts.lateralEarthPressureCoeff) || 0;
    const customIm = parseFloat(drafts.customDynamicLoadPercent) || 0;
    const span = parseFloat(drafts.structureSpanM) || 3.0;

    if (pLoad <= 0 || w0 <= 0 || l0 <= 0 || sx <= 0 || sy <= 0 || h <= 0 || k <= 0 || gamma <= 0) {
      return {
        result: null,
        error: "All dimensional, load, and fill inputs must be finite positive numbers.",
      };
    }

    const payload: LiveLoadsOnBuriedStructuresInput = {
      standard,
      wheelLoadKn: pLoad,
      tireWidthM: w0,
      tireLengthM: l0,
      transverseWheelSpacingM: sx,
      longitudinalAxleSpacingM: sy,
      depthOfFillM: h,
      distributionSlopeFactor: k,
      soilUnitWeightKnM3: gamma,
      lateralEarthPressureCoeff: Math.max(0, koeff),
      dynamicLoadMode: dynamicMode,
      customDynamicLoadPercent: customIm,
      structureSpanM: span,
    };

    try {
      const res = calculateLiveLoadsOnBuriedStructures(payload);
      return { result: res, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Calculation failed.";
      return { result: null, error: msg };
    }
  }, [drafts, standard, dynamicMode]);

  const res = computed.result;

  return (
    <div className={styles.container}>
      {/* Preset Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Vehicle Presets:</span>
        {LIVE_LOAD_PRESETS.map((p) => {
          const isActive = selectedPresetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className={isActive ? styles.presetBtnActive : styles.presetBtn}
              onClick={() => applyPreset(p.id)}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Interactive Workspace */}
      <div className={styles.twoColumn}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>1. Loading &amp; Soil Fill Parameters</h2>

          {/* Standards & Dynamic Mode */}
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-standard-select">
                Governing Standard
              </label>
              <select
                id="ll-standard-select"
                className={styles.select}
                value={standard}
                onChange={(e) => setStandard(e.target.value as LiveLoadStandard)}
              >
                <option value="AASHTO_LRFD_9TH">AASHTO LRFD Bridge Design (9th Ed.)</option>
                <option value="CSA_S6_19">CSA S6:19 (Canadian Highway Bridge Code)</option>
                <option value="CLASSICAL_GEOTECHNICAL">Classical 2:1 Geotechnical Pyramidal Spread</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-dynamic-mode-select">
                Dynamic Load Allowance (Impact)
              </label>
              <select
                id="ll-dynamic-mode-select"
                className={styles.select}
                value={dynamicMode}
                onChange={(e) => setDynamicMode(e.target.value as DynamicLoadMode)}
              >
                <option value="AASHTO">AASHTO LRFD (33% to 0% at 2.44m)</option>
                <option value="CSA">CSA S6:19 (40% to 10% min)</option>
                <option value="CUSTOM">Custom Percentage</option>
                <option value="NONE">None (Static Unimpacted)</option>
              </select>
            </div>
          </div>

          {dynamicMode === "CUSTOM" && (
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="ll-custom-im">
                  Custom Impact Factor (%)
                </label>
                <input
                  id="ll-custom-im"
                  type="number"
                  step="1"
                  className={styles.input}
                  value={drafts.customDynamicLoadPercent}
                  onChange={(e) => handleScalarChange("customDynamicLoadPercent", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Vehicle Wheel Loads and Geometry */}
          <h3 className={styles.groupTitle}>Surface Wheel Load &amp; Tire Contact Patch</h3>
          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-wheel-load">
                Wheel Design Load P (kN)
              </label>
              <input
                id="ll-wheel-load"
                type="number"
                step="0.5"
                className={styles.input}
                value={drafts.wheelLoadKn}
                onChange={(e) => handleScalarChange("wheelLoadKn", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-tire-width">
                Tire Patch Width w₀ (m)
              </label>
              <input
                id="ll-tire-width"
                type="number"
                step="0.01"
                className={styles.input}
                value={drafts.tireWidthM}
                onChange={(e) => handleScalarChange("tireWidthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-tire-length">
                Tire Patch Length l₀ (m)
              </label>
              <input
                id="ll-tire-length"
                type="number"
                step="0.01"
                className={styles.input}
                value={drafts.tireLengthM}
                onChange={(e) => handleScalarChange("tireLengthM", e.target.value)}
              />
            </div>
          </div>

          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-trans-spacing">
                Transverse Wheel Spacing Sₓ (m)
              </label>
              <input
                id="ll-trans-spacing"
                type="number"
                step="0.05"
                className={styles.input}
                value={drafts.transverseWheelSpacingM}
                onChange={(e) => handleScalarChange("transverseWheelSpacingM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-long-spacing">
                Longitudinal Axle Spacing S_y (m)
              </label>
              <input
                id="ll-long-spacing"
                type="number"
                step="0.05"
                className={styles.input}
                value={drafts.longitudinalAxleSpacingM}
                onChange={(e) => handleScalarChange("longitudinalAxleSpacingM", e.target.value)}
              />
            </div>
          </div>

          {/* Soil Fill & Earth Pressure Parameters */}
          <h3 className={styles.groupTitle}>Earth Backfill &amp; Structure Depth</h3>
          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-depth-fill">
                Fill Depth over Crown H (m)
              </label>
              <input
                id="ll-depth-fill"
                type="number"
                step="0.05"
                className={styles.input}
                value={drafts.depthOfFillM}
                onChange={(e) => handleScalarChange("depthOfFillM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-slope-factor">
                Distribution Slope Factor k
              </label>
              <input
                id="ll-slope-factor"
                type="number"
                step="0.05"
                className={styles.input}
                value={drafts.distributionSlopeFactor}
                onChange={(e) => handleScalarChange("distributionSlopeFactor", e.target.value)}
              />
            </div>
          </div>

          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-soil-weight">
                Soil Unit Weight γ (kN/m³)
              </label>
              <input
                id="ll-soil-weight"
                type="number"
                step="0.5"
                className={styles.input}
                value={drafts.soilUnitWeightKnM3}
                onChange={(e) => handleScalarChange("soilUnitWeightKnM3", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-lateral-k">
                Lateral Pressure Coeff K
              </label>
              <input
                id="ll-lateral-k"
                type="number"
                step="0.05"
                className={styles.input}
                value={drafts.lateralEarthPressureCoeff}
                onChange={(e) => handleScalarChange("lateralEarthPressureCoeff", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="ll-span-m">
                Culvert Clear Span S (m)
              </label>
              <input
                id="ll-span-m"
                type="number"
                step="0.1"
                className={styles.input}
                value={drafts.structureSpanM}
                onChange={(e) => handleScalarChange("structureSpanM", e.target.value)}
              />
            </div>
          </div>

          {computed.error && (
            <div className={styles.errorAlert}>
              <strong>Input Validation Warning:</strong> {computed.error}
            </div>
          )}

          {res && res.warnings.length > 0 && (
            <div className={styles.notice}>
              {res.warnings.map((w, idx) => (
                <p key={idx}>
                  <strong>Note:</strong> {w}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Dynamic SVG Engineering Diagram */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>2. Dynamic Load Spread Diagram</h2>
          <div className={styles.diagramContainer}>
            {res ? (
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 600 340"
                role="img"
                aria-label="Dynamic live load dispersion diagram through fill"
              >
                {/* Surface Road Grade */}
                <rect x="20" y="30" width="560" height="8" fill="#334155" stroke="#475569" strokeWidth="1" />
                <line x1="20" y1="30" x2="580" y2="30" stroke="#94a3b8" strokeWidth="1.5" />

                {/* Road surface annotation */}
                <text x="30" y="24" fontSize="11" fill="#94a3b8" fontFamily="system-ui, sans-serif">
                  Roadway Surface (El. 0.00)
                </text>

                {/* Left Wheel */}
                <rect x="180" y="16" width="28" height="14" rx="2" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                <path d="M 194 4 L 194 16" stroke="#38bdf8" strokeWidth="1.5" />
                <polygon points="194,16 191,10 197,10" fill="#38bdf8" />

                {/* Right Wheel */}
                <rect x="360" y="16" width="28" height="14" rx="2" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                <path d="M 374 4 L 374 16" stroke="#38bdf8" strokeWidth="1.5" />
                <polygon points="374,16 371,10 377,10" fill="#38bdf8" />

                {/* Axle Spacing Annotation Sx */}
                <line x1="194" y1="8" x2="374" y2="8" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,2" />
                <text x="284" y="6" textAnchor="middle" fontSize="10" fill="#f59e0b" fontFamily="system-ui, sans-serif">
                  Sₓ = {drafts.transverseWheelSpacingM}m
                </text>

                {/* Earth Fill Shading */}
                <rect x="20" y="38" width="560" height="180" fill="#451a03" fillOpacity="0.15" stroke="#78350f" strokeWidth="1" />

                {/* Left Dispersion Cone */}
                <polygon
                  points="180,38 208,38 270,218 118,218"
                  fill="#0284c7"
                  fillOpacity="0.20"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  strokeDasharray="4,2"
                />

                {/* Right Dispersion Cone */}
                <polygon
                  points="360,38 388,38 450,218 298,218"
                  fill="#0284c7"
                  fillOpacity="0.20"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  strokeDasharray="4,2"
                />

                {/* Overlap Indicator if merged */}
                {res.dual.isOverlapped && (
                  <polygon
                    points="270,218 298,218 284,170"
                    fill="#f59e0b"
                    fillOpacity="0.45"
                    stroke="#f59e0b"
                    strokeWidth="1"
                  />
                )}

                {/* Buried Box Culvert / Structure */}
                {/* Top Slab */}
                <rect x="80" y="218" width="410" height="20" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Left Wall */}
                <rect x="80" y="238" width="20" height="70" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Right Wall */}
                <rect x="470" y="238" width="20" height="70" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Bottom Invert Slab */}
                <rect x="80" y="308" width="410" height="20" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Structure Opening */}
                <rect x="100" y="238" width="370" height="70" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />

                {/* Depth H Dimension Line */}
                <line x1="530" y1="30" x2="530" y2="218" stroke="#38bdf8" strokeWidth="1.5" />
                <polygon points="530,30 527,37 533,37" fill="#38bdf8" />
                <polygon points="530,218 527,211 533,211" fill="#38bdf8" />
                <text x="545" y="128" fontSize="12" fontWeight="700" fill="#38bdf8" fontFamily="system-ui, sans-serif">
                  H = {res.depthOfFillM}m
                </text>

                {/* Spread Footprint Dimensions Annotation */}
                <text x="285" y="232" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc" fontFamily="system-ui, sans-serif">
                  Crown Slab (Depth {res.depthOfFillM}m)
                </text>
                <text x="285" y="278" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b" fontFamily="system-ui, sans-serif">
                  Culvert Span S = {drafts.structureSpanM}m
                </text>

                {/* Overlap Status Badge on Diagram */}
                <text x="285" y="210" textAnchor="middle" fontSize="11" fontWeight="700" fill={res.dual.isOverlapped ? "#f59e0b" : "#10b981"} fontFamily="system-ui, sans-serif">
                  {res.dual.isOverlapped ? "Transverse Overlap Merged" : "Independent Separate Patches"}
                </text>
              </svg>
            ) : (
              <div className={styles.notice}>Awaiting valid parameters to generate diagram.</div>
            )}
          </div>

          {/* Quick Metrics KPI Bar */}
          {res && (
            <div className={styles.metricsGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Dynamic Allowance (IM)</span>
                <span className={styles.metricValue}>+{res.dynamicLoadAllowancePercent.toFixed(1)}%</span>
                <span className={styles.metricSub}>Factored P = {res.factoredWheelLoadKn} kN</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Governing Live Pressure</span>
                <span className={styles.metricValue}>{res.governingLiveLoadPressureKpa.toFixed(2)} kPa</span>
                <span className={styles.metricSub}>{res.governingArrangement.replace(/_/g, " ")}</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Soil Dead Load (γ·H)</span>
                <span className={styles.metricValue}>{res.soilDeadLoadPressureKpa.toFixed(2)} kPa</span>
                <span className={styles.metricSub}>{res.liveLoadRatioPercent.toFixed(1)}% Live Load Fraction</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Total Crown Pressure</span>
                <span className={styles.metricValue}>{res.totalVerticalPressureKpa.toFixed(2)} kPa</span>
                <span className={styles.metricSub}>Lateral Surcharge {res.lateralLiveLoadSurchargeKpa.toFixed(2)} kPa</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Section: 3 Load Arrangements Breakdown */}
      {res && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>3. Footprint Spread &amp; Pressure Comparison Across Arrangements</h2>
          <div className={styles.tableResponsive}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>Arrangement</th>
                  <th>Wheels</th>
                  <th>Total Factored Load</th>
                  <th>Effective Dimensions (W × L)</th>
                  <th>Overlap Condition</th>
                  <th>Footprint Area</th>
                  <th>Vertical Pressure</th>
                  <th>Analytical Benchmark</th>
                </tr>
              </thead>
              <tbody>
                {/* Arrangement 1: Single Wheel */}
                <tr>
                  <td>
                    <strong>1. Single Wheel</strong>
                  </td>
                  <td>1</td>
                  <td>{res.single.appliedLoadKn.toFixed(1)} kN</td>
                  <td>
                    {res.single.spreadWidthM.toFixed(3)}m × {res.single.spreadLengthM.toFixed(3)}m
                  </td>
                  <td>
                    <span className={styles.badgePass}>Single Patch</span>
                  </td>
                  <td>{res.single.footprintAreaM2.toFixed(3)} m²</td>
                  <td>
                    <strong>{res.single.verticalPressureKpa.toFixed(2)} kPa</strong>
                  </td>
                  <td>Boussinesq: {res.single.boussinesqCenterlinePressureKpa.toFixed(2)} kPa</td>
                </tr>

                {/* Arrangement 2: Dual Wheels (Axle) */}
                <tr>
                  <td>
                    <strong>2. Dual Wheels (Axle)</strong>
                  </td>
                  <td>2</td>
                  <td>{res.dual.appliedLoadKn.toFixed(1)} kN</td>
                  <td>
                    {res.dual.effectiveSpreadWidthM.toFixed(3)}m × {res.dual.effectiveSpreadLengthM.toFixed(3)}m
                  </td>
                  <td>
                    <span className={res.dual.isOverlapped ? styles.badgeWarn : styles.badgePass}>
                      {res.dual.isOverlapped ? "Transverse Overlap" : `Clear Gap ${res.dual.transverseClearGapM.toFixed(2)}m`}
                    </span>
                  </td>
                  <td>{res.dual.footprintAreaM2.toFixed(3)} m²</td>
                  <td>
                    <strong>{res.dual.verticalPressureKpa.toFixed(2)} kPa</strong>
                  </td>
                  <td>Crit. Depth: {res.transverseOverlapDepthM.toFixed(2)}m</td>
                </tr>

                {/* Arrangement 3: Four Wheels (Tandem) */}
                <tr>
                  <td>
                    <strong>3. Four-Load (Tandem)</strong>
                  </td>
                  <td>4</td>
                  <td>{res.fourLoad.appliedLoadKn.toFixed(1)} kN</td>
                  <td>
                    {res.fourLoad.effectiveSpreadWidthM.toFixed(3)}m × {res.fourLoad.effectiveSpreadLengthM.toFixed(3)}m
                  </td>
                  <td>
                    <span
                      className={
                        res.fourLoad.isTransverseOverlapped && res.fourLoad.isLongitudinalOverlapped
                          ? styles.badgeWarn
                          : styles.badgePass
                      }
                    >
                      {res.fourLoad.isTransverseOverlapped && res.fourLoad.isLongitudinalOverlapped
                        ? "Biaxial 2D Overlap"
                        : res.fourLoad.isTransverseOverlapped
                        ? "Transverse Only"
                        : res.fourLoad.isLongitudinalOverlapped
                        ? "Longitudinal Only"
                        : "Separate Patches"}
                    </span>
                  </td>
                  <td>{res.fourLoad.footprintAreaM2.toFixed(3)} m²</td>
                  <td>
                    <strong>{res.fourLoad.verticalPressureKpa.toFixed(2)} kPa</strong>
                  </td>
                  <td>Long. Crit: {res.longitudinalOverlapDepthM.toFixed(2)}m</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Depth Attenuation Sweep Table */}
      {res && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>4. Depth Attenuation Profile &amp; Soil Overburden Interaction</h2>
          <div className={styles.tableResponsive}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>Depth H (m)</th>
                  <th>Dynamic (IM %)</th>
                  <th>Single (kPa)</th>
                  <th>Dual Axle (kPa)</th>
                  <th>Tandem (kPa)</th>
                  <th>Governing Live (kPa)</th>
                  <th>Soil Dead Load (kPa)</th>
                  <th>Total Vertical (kPa)</th>
                  <th>Live / Total Ratio</th>
                  <th>Overlap Status</th>
                </tr>
              </thead>
              <tbody>
                {res.depthSweep.map((step) => {
                  const isCurrentDepth = Math.abs(step.depthM - res.depthOfFillM) < 0.05;
                  return (
                    <tr key={step.depthM} style={isCurrentDepth ? { background: "rgba(56, 189, 248, 0.08)" } : undefined}>
                      <td>
                        <strong>{step.depthM.toFixed(2)}m</strong> {isCurrentDepth && "(Current)"}
                      </td>
                      <td>+{step.dynamicLoadAllowancePercent.toFixed(1)}%</td>
                      <td>{step.singlePressureKpa.toFixed(2)}</td>
                      <td>{step.dualPressureKpa.toFixed(2)}</td>
                      <td>{step.fourLoadPressureKpa.toFixed(2)}</td>
                      <td>
                        <strong>{step.governingLivePressureKpa.toFixed(2)}</strong>
                      </td>
                      <td>{step.soilDeadLoadPressureKpa.toFixed(2)}</td>
                      <td>
                        <strong>{step.totalVerticalPressureKpa.toFixed(2)}</strong>
                      </td>
                      <td>
                        <span className={step.liveLoadRatioPercent > 30 ? styles.badgeWarn : styles.badgePass}>
                          {step.liveLoadRatioPercent.toFixed(1)}%
                        </span>
                      </td>
                      <td>
                        {step.isTransverseOverlapped && step.isLongitudinalOverlapped
                          ? "Biaxial Overlap"
                          : step.isTransverseOverlapped
                          ? "Transverse Overlap"
                          : "Separate"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Engineering Scope and Limitations Safeguards Card */}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>5. Engineering Scope, Assumptions &amp; Normative Safeguards</h2>
        <div className={styles.notice}>
          <p>
            <strong>Normative Reference:</strong> Wheel load dispersion formulations conform to AASHTO LRFD Bridge Design
            Specifications (9th Edition 2020 §3.6.1.2.5, §3.6.1.2.6, §3.6.2.2), CSA S6:19 (Clauses 3.8.3.2, 3.8.4.5, 3.8.7),
            and classical 2:1 geotechnical pyramidal distribution.
          </p>
          <p>
            <strong>Shallow Cover Limitation (H &lt; 0.60 m):</strong> AASHTO §3.6.1.2.6 specifies that for fill depths under
            0.60 m (2.0 ft), wheel loads are transmitted directly into the top slab via concrete slab strip width provisions
            rather than pure earth dispersion.
          </p>
          <p>
            <strong>Engineering Responsibility:</strong> This interactive calculator is an engineering scheme design tool for
            preliminary sizing and load estimation. All final buried structure designs, precast culverts, and foundation plans
            must be verified and sealed by a licensed Professional Engineer.
          </p>
        </div>
      </div>
    </div>
  );
}
