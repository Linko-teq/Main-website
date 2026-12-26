"use client";

import { useMemo, useState } from "react";
import {
  calculateSpreadFooting,
  SPREAD_FOOTING_PRESETS,
  type SpreadFootingInput,
  type SpreadFootingOutput,
} from "@/lib/linkoteq-modules/spread-footing-design-template";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "depthSoilAbovePierA_m"
  | "depthSoilAboveFootingB_m"
  | "footingThicknessC_m"
  | "footingWidthE_m"
  | "footingLengthF_m"
  | "pierDimensionGx_m"
  | "pierDimensionHy_m"
  | "pierOffsetLeftI_m"
  | "pierOffsetRightJ_m"
  | "grossAllowableSoilPressureKpa"
  | "soilDensityKnM3"
  | "concreteStrengthFcMpa"
  | "concreteDensityKnM3"
  | "barSize"
  | "clearCoverMm"
  | "maxAggregateSizeMm"
  | "deadLoadP_kN"
  | "liveLoadP_kN"
  | "earthquakeP_kN"
  | "earthquakeMx_kNm"
  | "earthquakeMy_kNm";

function toDraft(src: SpreadFootingInput): Record<ScalarDraftKey, string> {
  return {
    depthSoilAbovePierA_m: String(src.dimensions.depthSoilAbovePierA_m),
    depthSoilAboveFootingB_m: String(src.dimensions.depthSoilAboveFootingB_m),
    footingThicknessC_m: String(src.dimensions.footingThicknessC_m),
    footingWidthE_m: String(src.dimensions.footingWidthE_m),
    footingLengthF_m: String(src.dimensions.footingLengthF_m),
    pierDimensionGx_m: String(src.dimensions.pierDimensionGx_m),
    pierDimensionHy_m: String(src.dimensions.pierDimensionHy_m),
    pierOffsetLeftI_m: String(src.dimensions.pierOffsetLeftI_m),
    pierOffsetRightJ_m: String(src.dimensions.pierOffsetRightJ_m),
    grossAllowableSoilPressureKpa: String(src.properties.grossAllowableSoilPressureKpa),
    soilDensityKnM3: String(src.properties.soilDensityKnM3),
    concreteStrengthFcMpa: String(src.properties.concreteStrengthFcMpa),
    concreteDensityKnM3: String(src.properties.concreteDensityKnM3),
    barSize: String(src.properties.barSize),
    clearCoverMm: String(src.properties.clearCoverMm),
    maxAggregateSizeMm: String(src.properties.maxAggregateSizeMm),
    deadLoadP_kN: String(src.loading.deadLoadP_kN),
    liveLoadP_kN: String(src.loading.liveLoadP_kN),
    earthquakeP_kN: String(src.loading.earthquakeP_kN ?? 0),
    earthquakeMx_kNm: String(src.loading.earthquakeMx_kNm),
    earthquakeMy_kNm: String(src.loading.earthquakeMy_kNm),
  };
}

export default function SpreadFootingWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("federal-judicial-court-sheet2");
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(SPREAD_FOOTING_PRESETS["federal-judicial-court-sheet2"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = SPREAD_FOOTING_PRESETS[presetKey];
    if (!p) return;
    setSelectedPresetId(presetKey);
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: SpreadFootingInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : fallback;
    };

    return {
      foundationName: drafts.depthSoilAbovePierA_m ? "Custom Spread Footing" : undefined,
      dimensions: {
        depthSoilAbovePierA_m: Math.max(0, parse("depthSoilAbovePierA_m", 0.3)),
        depthSoilAboveFootingB_m: Math.max(0, parse("depthSoilAboveFootingB_m", 0.5)),
        footingThicknessC_m: Math.max(0.1, parse("footingThicknessC_m", 0.6)),
        footingWidthE_m: Math.max(0.5, parse("footingWidthE_m", 4.0)),
        footingLengthF_m: Math.max(0.5, parse("footingLengthF_m", 6.0)),
        pierDimensionGx_m: Math.max(0.2, parse("pierDimensionGx_m", 1.0)),
        pierDimensionHy_m: Math.max(0.2, parse("pierDimensionHy_m", 0.75)),
        pierOffsetLeftI_m: Math.max(0.1, parse("pierOffsetLeftI_m", 2.0)),
        pierOffsetRightJ_m: Math.max(0.1, parse("pierOffsetRightJ_m", 4.0)),
      },
      properties: {
        grossAllowableSoilPressureKpa: Math.max(10, parse("grossAllowableSoilPressureKpa", 150)),
        soilDensityKnM3: Math.max(1, parse("soilDensityKnM3", 20)),
        concreteStrengthFcMpa: Math.max(15, parse("concreteStrengthFcMpa", 30)),
        concreteDensityKnM3: Math.max(1, parse("concreteDensityKnM3", 24)),
        barSize: Math.floor(parse("barSize", 20)),
        clearCoverMm: Math.max(20, parse("clearCoverMm", 75)),
        maxAggregateSizeMm: Math.max(10, parse("maxAggregateSizeMm", 40)),
      },
      loading: {
        deadLoadP_kN: parse("deadLoadP_kN", 1000),
        liveLoadP_kN: parse("liveLoadP_kN", 200),
        earthquakeP_kN: parse("earthquakeP_kN", 0),
        earthquakeMx_kNm: parse("earthquakeMx_kNm", -500),
        earthquakeMy_kNm: parse("earthquakeMy_kNm", 100),
      },
    };
  }, [drafts]);

  const result: SpreadFootingOutput = useMemo(
    () => calculateSpreadFooting(calculationInput),
    [calculationInput],
  );

  return (
    <div className={styles.container}>
      {/* Preset selector bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks &amp; Presets:</span>
        <button
          type="button"
          className={selectedPresetId === "federal-judicial-court-sheet2" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("federal-judicial-court-sheet2")}
        >
          Federal Judicial Court/02111 (Sheet 2)
        </button>
        <button
          type="button"
          className={selectedPresetId === "workbook-benchmark-sheet1" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("workbook-benchmark-sheet1")}
        >
          Spread Footing Benchmark 1 (Sheet 1)
        </button>
        <button
          type="button"
          className={selectedPresetId === "concentric-residential-commercial" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("concentric-residential-commercial")}
        >
          Concentric Pad Footing
        </button>
      </div>

      {/* Warnings & alerts */}
      {result.geometryWarning && (
        <div className={styles.errorAlert}>
          <strong>Geometry Warning:</strong> {result.geometryWarning}
        </div>
      )}
      {result.coverWarning && (
        <div className={styles.errorAlert}>
          <strong>Durability Alert:</strong> {result.coverWarning}
        </div>
      )}

      {/* Top summary metric cards */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Overall Evaluation</span>
          <span className={result.overallStatus === "PASS" ? styles.statusBadgePass : styles.statusBadgeFail}>
            {result.overallStatus}
          </span>
          <span className={styles.metricSub}>CSA A23.3 &amp; NBCC ULS / SLS</span>
        </div>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Footing Area &amp; Depth</span>
          <span className={styles.metricVal}>
            {result.footingAreaM2.toFixed(2)} <span className={styles.metricUnit}>m²</span>
          </span>
          <span className={styles.metricSub}>d = {result.effectiveDepthDMm.toFixed(1)} mm</span>
        </div>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>LC1 Bearing Pressure</span>
          <span className={styles.metricVal}>
            {result.loadCase1EdgePressuresKpa.edge1.toFixed(1)} <span className={styles.metricUnit}>kPa</span>
          </span>
          <span className={styles.metricSub}>Limit: {result.loadCase1AllowableLimitKpa.toFixed(1)} kPa</span>
        </div>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Two-Way Punching Shear</span>
          <span className={styles.metricVal}>
            {result.twoWayPunchingShear.factoredShearDemandVfKn.toFixed(0)} / {result.twoWayPunchingShear.shearCapacityVrKn.toFixed(0)}{" "}
            <span className={styles.metricUnit}>kN</span>
          </span>
          <span className={styles.metricSub}>
            b₀ = {result.twoWayPunchingShear.criticalPerimeterB0Mm.toFixed(0)} mm
          </span>
        </div>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Longitudinal Rebar (X)</span>
          <span className={styles.metricVal}>
            {result.flexureXDirection.barsCount} × {result.flexureXDirection.barDesignation}
          </span>
          <span className={styles.metricSub}>@ {result.flexureXDirection.spacingMm} mm c/c</span>
        </div>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Longitudinal Rebar (Y)</span>
          <span className={styles.metricVal}>
            {result.flexureYDirection.barsCount} × {result.flexureYDirection.barDesignation}
          </span>
          <span className={styles.metricSub}>@ {result.flexureYDirection.spacingMm} mm c/c</span>
        </div>
      </div>

      {/* Two-column layout: Inputs on left, Diagram & Detailed Checks on right */}
      <div className={styles.twoColumn}>
        {/* Left Column: Interactive Input Panels */}
        <div className={styles.inputPanel}>
          <h2 className={styles.panelTitle}>1. Geometry &amp; Dimensions (m)</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="depthSoilAbovePierA_m">
                Soil Above Pier a (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="depthSoilAbovePierA_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.depthSoilAbovePierA_m}
                  onChange={(e) => updateDraft("depthSoilAbovePierA_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="depthSoilAboveFootingB_m">
                Soil Above Slab b (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="depthSoilAboveFootingB_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.depthSoilAboveFootingB_m}
                  onChange={(e) => updateDraft("depthSoilAboveFootingB_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="footingThicknessC_m">
                Thickness c = h_f (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="footingThicknessC_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.footingThicknessC_m}
                  onChange={(e) => updateDraft("footingThicknessC_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="footingLengthF_m">
                Length f (X-axis, m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="footingLengthF_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.footingLengthF_m}
                  onChange={(e) => updateDraft("footingLengthF_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="footingWidthE_m">
                Width e (Y-axis, m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="footingWidthE_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.footingWidthE_m}
                  onChange={(e) => updateDraft("footingWidthE_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="pierDimensionGx_m">
                Pier Width gx (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="pierDimensionGx_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.pierDimensionGx_m}
                  onChange={(e) => updateDraft("pierDimensionGx_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="pierDimensionHy_m">
                Pier Depth hy (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="pierDimensionHy_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.pierDimensionHy_m}
                  onChange={(e) => updateDraft("pierDimensionHy_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="pierOffsetLeftI_m">
                Left Offset i (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="pierOffsetLeftI_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.pierOffsetLeftI_m}
                  onChange={(e) => updateDraft("pierOffsetLeftI_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="pierOffsetRightJ_m">
                Right Offset j (m)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="pierOffsetRightJ_m"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.pierOffsetRightJ_m}
                  onChange={(e) => updateDraft("pierOffsetRightJ_m", e.target.value)}
                />
                <span className={styles.fieldUnit}>m</span>
              </div>
            </div>
          </div>

          <h2 className={styles.panelTitle}>2. Geotechnical &amp; Material Properties</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="grossAllowableSoilPressureKpa">
                Allowable Soil q_allow
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="grossAllowableSoilPressureKpa"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.grossAllowableSoilPressureKpa}
                  onChange={(e) => updateDraft("grossAllowableSoilPressureKpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>kPa</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="soilDensityKnM3">
                Soil Density γ_soil
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="soilDensityKnM3"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.soilDensityKnM3}
                  onChange={(e) => updateDraft("soilDensityKnM3", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN/m³</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="concreteStrengthFcMpa">
                Concrete Strength f&apos;c
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="concreteStrengthFcMpa"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.concreteStrengthFcMpa}
                  onChange={(e) => updateDraft("concreteStrengthFcMpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="barSize">
                Canadian Bar Size
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="barSize"
                  className={styles.input}
                  type="text"
                  inputMode="numeric"
                  value={drafts.barSize}
                  onChange={(e) => updateDraft("barSize", e.target.value)}
                />
                <span className={styles.fieldUnit}>No. (10–35)</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="clearCoverMm">
                Clear Bottom Cover
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="clearCoverMm"
                  className={styles.input}
                  type="text"
                  inputMode="numeric"
                  value={drafts.clearCoverMm}
                  onChange={(e) => updateDraft("clearCoverMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="maxAggregateSizeMm">
                Max Aggregate Size
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="maxAggregateSizeMm"
                  className={styles.input}
                  type="text"
                  inputMode="numeric"
                  value={drafts.maxAggregateSizeMm}
                  onChange={(e) => updateDraft("maxAggregateSizeMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>
          </div>

          <h2 className={styles.panelTitle}>3. Specified Unfactored Loading</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="deadLoadP_kN">
                Dead Load P_DL (kN)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="deadLoadP_kN"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.deadLoadP_kN}
                  onChange={(e) => updateDraft("deadLoadP_kN", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="liveLoadP_kN">
                Live Load P_LL (kN)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="liveLoadP_kN"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.liveLoadP_kN}
                  onChange={(e) => updateDraft("liveLoadP_kN", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="earthquakeMx_kNm">
                Seismic Moment Mx
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="earthquakeMx_kNm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.earthquakeMx_kNm}
                  onChange={(e) => updateDraft("earthquakeMx_kNm", e.target.value)}
                />
                <span className={styles.fieldUnit}>kNm</span>
              </div>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="earthquakeMy_kNm">
                Seismic Moment My
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="earthquakeMy_kNm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.earthquakeMy_kNm}
                  onChange={(e) => updateDraft("earthquakeMy_kNm", e.target.value)}
                />
                <span className={styles.fieldUnit}>kNm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG Diagram & Detailed Verification Tables */}
        <div>
          {/* Dynamic SVG Schematic */}
          <div className={styles.diagramWrapper}>
            <svg
              className={styles.diagramSvg}
              viewBox="0 0 600 360"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Dynamic Footing Schematic Diagram"
            >
              <rect width="600" height="360" fill="#0f172a" rx="6" />
              {/* Soil zone */}
              <rect x="50" y="80" width="500" height="90" fill="#713f12" fillOpacity="0.2" stroke="#ca8a04" strokeDasharray="3,3" />
              <line x1="40" y1="80" x2="560" y2="80" stroke="#eab308" strokeWidth="2" />
              <text x="60" y="100" fill="#fde047" fontSize="10" fontWeight="700">Soil Overburden q_over = {result.overburdenPressureKpa.toFixed(1)} kPa</text>

              {/* Footing slab */}
              <rect x="50" y="170" width="500" height="90" rx="3" fill="#334155" stroke="#64748b" strokeWidth="2" />
              <text x="65" y="210" fill="#f8fafc" fontSize="12" fontWeight="700">
                Footing {calculationInput.dimensions.footingLengthF_m}m (X) × {calculationInput.dimensions.footingWidthE_m}m (Y) × {calculationInput.dimensions.footingThicknessC_m}m
              </text>
              <text x="65" y="230" fill="#94a3b8" fontSize="10">
                Af = {result.footingAreaM2.toFixed(1)} m² | Effective d = {result.effectiveDepthDMm.toFixed(1)} mm
              </text>

              {/* Pier */}
              <rect x="220" y="40" width="90" height="130" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="230" y="110" fill="#f8fafc" fontSize="10" fontWeight="700">
                Pier ({calculationInput.dimensions.pierDimensionGx_m}×{calculationInput.dimensions.pierDimensionHy_m}m)
              </text>

              {/* Rebar line */}
              <line x1="65" y1="245" x2="535" y2="245" stroke="#38bdf8" strokeWidth="3" />
              <text x="65" y="240" fill="#38bdf8" fontSize="9" fontWeight="700">
                Rebar Mesh: {result.flexureXDirection.barsCount} No. {calculationInput.properties.barSize} @ {result.flexureXDirection.spacingMm}mm
              </text>

              {/* Soil pressure distribution at bottom */}
              <polygon points="50,285 550,285 550,335 50,305" fill="#0284c7" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="60" y="325" fill="#e0f2fe" fontSize="10" fontWeight="700">Edge 2: {result.loadCase2EdgePressuresKpa.edge2.toFixed(1)} kPa</text>
              <text x="430" y="325" fill="#e0f2fe" fontSize="10" fontWeight="700">Edge 1: {result.loadCase2EdgePressuresKpa.edge1.toFixed(1)} kPa</text>
            </svg>
          </div>

          {/* Verification Table */}
          <div className={styles.tableWrapper}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>Limit State &amp; Verification Action</th>
                  <th>Design Demand</th>
                  <th>Resistance / Limit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>LC1 Soil Bearing (1.25DL+1.5LL)</strong>
                    <br />
                    <small>Factored net pressure + factored overburden</small>
                  </td>
                  <td>{result.loadCase1EdgePressuresKpa.edge1.toFixed(1)} kPa</td>
                  <td>{result.loadCase1AllowableLimitKpa.toFixed(1)} kPa</td>
                  <td>
                    <span className={result.loadCase1EdgePressuresKpa.isPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.loadCase1EdgePressuresKpa.isPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>LC2 Seismic Edge Pressures (1.0DL+1.0E)</strong>
                    <br />
                    <small>Max edge pressure under biaxial earthquake</small>
                  </td>
                  <td>
                    {Math.max(
                      result.loadCase2EdgePressuresKpa.edge1,
                      result.loadCase2EdgePressuresKpa.edge2,
                      result.loadCase2EdgePressuresKpa.edge3,
                      result.loadCase2EdgePressuresKpa.edge4,
                    ).toFixed(1)}{" "}
                    kPa
                  </td>
                  <td>{calculationInput.properties.grossAllowableSoilPressureKpa} kPa</td>
                  <td>
                    <span className={result.loadCase2EdgePressuresKpa.isPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.loadCase2EdgePressuresKpa.isPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Overturning Stability (LC2 &amp; LC3)</strong>
                    <br />
                    <small>Governing factor of safety against overturning</small>
                  </td>
                  <td>FOS = {result.overturningFosLoadCase2.edge2?.toFixed(2) ?? "N/A"}</td>
                  <td>FOS ≥ 2.0</td>
                  <td>
                    <span className={result.overturningFosLoadCase2.isPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.overturningFosLoadCase2.isPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>One-Way Shear (Beam Action)</strong>
                    <br />
                    <small>Critical section at distance d from pier face</small>
                  </td>
                  <td>Vf = {result.oneWayShear.sectionYRight.factoredShearVfKn.toFixed(0)} kN</td>
                  <td>Vc = {result.oneWayShear.sectionYRight.concreteResistanceVcKn.toFixed(0)} kN</td>
                  <td>
                    <span className={result.oneWayShear.sectionYRight.isPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.oneWayShear.sectionYRight.isPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Two-Way Punching Shear</strong>
                    <br />
                    <small>Critical perimeter b₀ at d/2 per Cl. 13.4.4</small>
                  </td>
                  <td>Vf = {result.twoWayPunchingShear.factoredShearDemandVfKn.toFixed(0)} kN</td>
                  <td>Vr = {result.twoWayPunchingShear.shearCapacityVrKn.toFixed(0)} kN</td>
                  <td>
                    <span className={result.twoWayPunchingShear.isPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.twoWayPunchingShear.isPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Punching with Moment Transfer</strong>
                    <br />
                    <small>Polar moment Jc and fraction γ_v per Cl. 13.4.5</small>
                  </td>
                  <td>Vf,comb = {result.punchingWithMomentTransfer.loadCase3ShearDemandVfKn.toFixed(0)} kN</td>
                  <td>Vr = {result.twoWayPunchingShear.shearCapacityVrKn.toFixed(0)} kN</td>
                  <td>
                    <span className={result.punchingWithMomentTransfer.loadCase3IsPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.punchingWithMomentTransfer.loadCase3IsPass ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Flexural Reinforcement Detailing</strong>
                    <br />
                    <small>Bar spacing limits (1.4db ≤ s ≤ 500 mm)</small>
                  </td>
                  <td>
                    X: {result.flexureXDirection.spacingMm} mm | Y: {result.flexureYDirection.spacingMm} mm
                  </td>
                  <td>Max 500 mm</td>
                  <td>
                    <span className={result.flexureXDirection.isSpacingOk ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {result.flexureXDirection.isSpacingOk ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Rebar Anchorage &amp; Development</strong>
                    <br />
                    <small>Tension ld = {result.developmentLength.tensionLdMm} mm vs available length</small>
                  </td>
                  <td>Avail Right: {result.developmentLength.availableLengthRightMm} mm</td>
                  <td>ld = {result.developmentLength.tensionLdMm} mm</td>
                  <td>
                    <span className={!result.developmentLength.isHookingRequiredXRight ? styles.statusBadgePass : styles.statusBadgeFail}>
                      {!result.developmentLength.isHookingRequiredXRight ? "NO HOOKS REQ." : "HOOKS REQ."}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
