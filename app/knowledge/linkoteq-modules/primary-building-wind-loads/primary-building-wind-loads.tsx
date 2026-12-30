"use client";

import { useMemo, useState } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "../../../../lib/linkoteq-modules/numeric-input";
import {
  calculatePrimaryBuildingWindLoads,
  DEFAULT_PRIMARY_BUILDING_WIND_INPUT,
  PRIMARY_BUILDING_WIND_PRESETS,
  type PrimaryBuildingWindInput,
  type WindEnclosureCategory,
  type WindImportanceCategory,
  type WindLimitState,
  type WindTerrainExposure,
} from "../../../../lib/linkoteq-modules/primary-building-wind-loads";

type NumericFieldKey =
  | "referencePressureKpa"
  | "buildingWidthM"
  | "buildingDepthM"
  | "buildingHeightM"
  | "topographicFactorCt"
  | "gustFactorCg"
  | "internalGustFactorCgi"
  | "windLoadFactor";

function toDrafts(input: PrimaryBuildingWindInput): Record<NumericFieldKey, string> {
  return {
    referencePressureKpa: String(input.referencePressureKpa),
    buildingWidthM: String(input.buildingWidthM),
    buildingDepthM: String(input.buildingDepthM),
    buildingHeightM: String(input.buildingHeightM),
    topographicFactorCt: String(input.topographicFactorCt),
    gustFactorCg: String(input.gustFactorCg),
    internalGustFactorCgi: String(input.internalGustFactorCgi),
    windLoadFactor: String(input.windLoadFactor),
  };
}

export function PrimaryBuildingWindLoadsWorkspace() {
  const [codeEdition, setCodeEdition] = useState<"NBCC 2020" | "NBCC 2015">(
    DEFAULT_PRIMARY_BUILDING_WIND_INPUT.codeEdition
  );
  const [limitState, setLimitState] = useState<WindLimitState>(
    DEFAULT_PRIMARY_BUILDING_WIND_INPUT.limitState
  );
  const [importanceCategory, setImportanceCategory] = useState<WindImportanceCategory>(
    DEFAULT_PRIMARY_BUILDING_WIND_INPUT.importanceCategory
  );
  const [terrainExposure, setTerrainExposure] = useState<WindTerrainExposure>(
    DEFAULT_PRIMARY_BUILDING_WIND_INPUT.terrainExposure
  );
  const [enclosureCategory, setEnclosureCategory] = useState<WindEnclosureCategory>(
    DEFAULT_PRIMARY_BUILDING_WIND_INPUT.enclosureCategory
  );
  const [drafts, setDrafts] = useState<Record<NumericFieldKey, string>>(() =>
    toDrafts(DEFAULT_PRIMARY_BUILDING_WIND_INPUT)
  );

  const applyPreset = (presetInput: PrimaryBuildingWindInput) => {
    setCodeEdition(presetInput.codeEdition);
    setLimitState(presetInput.limitState);
    setImportanceCategory(presetInput.importanceCategory);
    setTerrainExposure(presetInput.terrainExposure);
    setEnclosureCategory(presetInput.enclosureCategory);
    setDrafts(toDrafts(presetInput));
  };

  const handleDraftChange = (key: NumericFieldKey, raw: string) => {
    setDrafts((prev) => ({ ...prev, [key]: normalizeNumericDraft(raw) }));
  };

  const parsedInput = useMemo<PrimaryBuildingWindInput>(
    () => ({
      codeEdition,
      limitState,
      importanceCategory,
      terrainExposure,
      enclosureCategory,
      referencePressureKpa: Number.parseFloat(drafts.referencePressureKpa),
      buildingWidthM: Number.parseFloat(drafts.buildingWidthM),
      buildingDepthM: Number.parseFloat(drafts.buildingDepthM),
      buildingHeightM: Number.parseFloat(drafts.buildingHeightM),
      topographicFactorCt: Number.parseFloat(drafts.topographicFactorCt),
      gustFactorCg: Number.parseFloat(drafts.gustFactorCg),
      internalGustFactorCgi: Number.parseFloat(drafts.internalGustFactorCgi),
      windLoadFactor: Number.parseFloat(drafts.windLoadFactor),
    }),
    [codeEdition, limitState, importanceCategory, terrainExposure, enclosureCategory, drafts]
  );

  const result = useMemo(
    () => calculatePrimaryBuildingWindLoads(parsedInput),
    [parsedInput]
  );

  const windwardTop = result.surfaces.find((s) => s.id === "windward-top");
  const leeward = result.surfaces.find((s) => s.id === "leeward");
  const roofWindward = result.surfaces.find((s) => s.id === "roof-windward");

  return (
    <div className={styles.workspace}>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Wind Load Inputs (NBCC Part 4 Cl. 4.1.7)</h2>

        <div className={styles.presetBar}>
          {PRIMARY_BUILDING_WIND_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={styles.presetButton}
              onClick={() => applyPreset(preset.input)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className={styles.inputGrid}>
          <label className={styles.fieldGroup}>
            <span className={styles.label}>NBCC Edition</span>
            <select
              className={styles.select}
              value={codeEdition}
              onChange={(e) => setCodeEdition(e.target.value as "NBCC 2020" | "NBCC 2015")}
            >
              <option value="NBCC 2020">NBCC 2020</option>
              <option value="NBCC 2015">NBCC 2015</option>
            </select>
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Limit State</span>
            <select
              className={styles.select}
              value={limitState}
              onChange={(e) => {
                const next = e.target.value as WindLimitState;
                setLimitState(next);
                setDrafts((prev) => ({
                  ...prev,
                  windLoadFactor: next === "SLS" ? "1.0" : "1.4",
                }));
              }}
            >
              <option value="ULS">ULS (Strength, 1/50)</option>
              <option value="SLS">SLS (Serviceability, 1/10)</option>
            </select>
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Importance Category</span>
            <select
              className={styles.select}
              value={importanceCategory}
              onChange={(e) =>
                setImportanceCategory(e.target.value as WindImportanceCategory)
              }
            >
              <option value="low">Low (Iw = 0.80)</option>
              <option value="normal">Normal (Iw = 1.00)</option>
              <option value="high">High (Iw = 1.15)</option>
              <option value="post-disaster">Post-Disaster (Iw = 1.25)</option>
            </select>
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Terrain Exposure</span>
            <select
              className={styles.select}
              value={terrainExposure}
              onChange={(e) =>
                setTerrainExposure(e.target.value as WindTerrainExposure)
              }
            >
              <option value="open">Open Terrain</option>
              <option value="rough">Rough Terrain</option>
            </select>
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Enclosure Category (Cpi)</span>
            <select
              className={styles.select}
              value={enclosureCategory}
              onChange={(e) =>
                setEnclosureCategory(e.target.value as WindEnclosureCategory)
              }
            >
              <option value="category1">Category 1 (-0.15 to 0.00)</option>
              <option value="category2">Category 2 (-0.45 to +0.30)</option>
              <option value="category3">Category 3 (-0.70 to +0.70)</option>
            </select>
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Reference Pressure q (kPa)</span>
            <input
              type="number"
              step="0.01"
              className={styles.input}
              value={drafts.referencePressureKpa}
              onChange={(e) => handleDraftChange("referencePressureKpa", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Building Width B (m)</span>
            <input
              type="number"
              step="0.5"
              className={styles.input}
              value={drafts.buildingWidthM}
              onChange={(e) => handleDraftChange("buildingWidthM", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Building Depth D (m)</span>
            <input
              type="number"
              step="0.5"
              className={styles.input}
              value={drafts.buildingDepthM}
              onChange={(e) => handleDraftChange("buildingDepthM", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Building Height H (m)</span>
            <input
              type="number"
              step="0.5"
              className={styles.input}
              value={drafts.buildingHeightM}
              onChange={(e) => handleDraftChange("buildingHeightM", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Topographic Factor Ct</span>
            <input
              type="number"
              step="0.05"
              className={styles.input}
              value={drafts.topographicFactorCt}
              onChange={(e) => handleDraftChange("topographicFactorCt", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Gust Factor Cg</span>
            <input
              type="number"
              step="0.05"
              className={styles.input}
              value={drafts.gustFactorCg}
              onChange={(e) => handleDraftChange("gustFactorCg", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Internal Gust Factor Cgi</span>
            <input
              type="number"
              step="0.05"
              className={styles.input}
              value={drafts.internalGustFactorCgi}
              onChange={(e) => handleDraftChange("internalGustFactorCgi", e.target.value)}
            />
          </label>

          <label className={styles.fieldGroup}>
            <span className={styles.label}>Wind Load Factor alpha_W</span>
            <input
              type="number"
              step="0.05"
              className={styles.input}
              value={drafts.windLoadFactor}
              onChange={(e) => handleDraftChange("windLoadFactor", e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Calculated Wind Pressures &amp; Global Forces</h2>

        {!result.valid ? (
          <div className={styles.warningList}>
            <strong>Input Validation Errors:</strong>
            <ul>
              {result.errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            {result.warnings.length > 0 && (
              <div className={styles.warningList}>
                <strong>Engineering Warnings:</strong>
                <ul>
                  {result.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className={styles.resultGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Total Drag Pressure (p_w - p_l)</span>
                <strong className={styles.metricValue}>
                  {result.totalHorizontalPressureKpa.toFixed(3)} kPa
                </strong>
                <span className={styles.metricSub}>
                  Factored: {result.factoredHorizontalPressureKpa.toFixed(3)} kPa
                </span>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Along-Wind Base Shear V_W</span>
                <strong className={styles.metricValue}>
                  {result.baseShearKn.toFixed(1)} kN
                </strong>
                <span className={styles.metricSub}>
                  Factored V_fW: {result.factoredBaseShearKn.toFixed(1)} kN
                </span>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Overturning Moment M_OT</span>
                <strong className={styles.metricValue}>
                  {result.overturningMomentKnm.toFixed(1)} kN·m
                </strong>
                <span className={styles.metricSub}>
                  Factored M_fOT: {result.factoredOverturningMomentKnm.toFixed(1)} kN·m
                </span>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Governing Roof Uplift</span>
                <strong className={styles.metricValue}>
                  {result.roofUpliftForceKn.toFixed(1)} kN
                </strong>
                <span className={styles.metricSub}>
                  Factored: {result.factoredRoofUpliftForceKn.toFixed(1)} kN
                </span>
              </div>
            </div>

            <div className={styles.diagramContainer}>
              <svg
                viewBox="0 0 640 280"
                width="100%"
                height="auto"
                role="img"
                aria-label="Dynamic NBCC Primary Building Wind Pressure Diagram"
              >
                <rect x="0" y="0" width="640" height="280" rx="10" fill="#f8fafc" />
                <line x1="30" y1="230" x2="610" y2="230" stroke="#64748b" strokeWidth="2" />

                {/* Building Box */}
                <rect
                  x="210"
                  y="95"
                  width="220"
                  height="135"
                  fill="#e2e8f0"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
                <text
                  x="320"
                  y="155"
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  B = {result.input.buildingWidthM.toFixed(1)} m, D ={" "}
                  {result.input.buildingDepthM.toFixed(1)} m
                </text>
                <text x="320" y="176" textAnchor="middle" fontSize="12" fill="#334155">
                  H = {result.input.buildingHeightM.toFixed(1)} m (H/D ={" "}
                  {result.aspectRatioHD.toFixed(2)})
                </text>
                <text x="320" y="198" textAnchor="middle" fontSize="11" fill="#475569">
                  Ce(H) = {result.ceRoof.toFixed(3)} | Ce(H/2) ={" "}
                  {result.ceMidHeight.toFixed(3)}
                </text>

                {/* Windward Pressure */}
                <rect x="85" y="105" width="115" height="115" fill="#dbeafe" stroke="#1d4ed8" />
                <text x="142" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">
                  Windward (+Cp)
                </text>
                <text x="142" y="168" textAnchor="middle" fontSize="12" fill="#1d4ed8">
                  {windwardTop ? `${windwardTop.externalPressureKpa.toFixed(3)} kPa` : "—"}
                </text>
                <text x="142" y="188" textAnchor="middle" fontSize="11" fill="#334155">
                  Cp = +{result.cpWindward.toFixed(2)}
                </text>

                {/* Leeward Suction */}
                <rect x="440" y="105" width="115" height="115" fill="#fee2e2" stroke="#dc2626" />
                <text x="497" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991b1b">
                  Leeward (-Cp)
                </text>
                <text x="497" y="168" textAnchor="middle" fontSize="12" fill="#dc2626">
                  {leeward ? `${leeward.externalPressureKpa.toFixed(3)} kPa` : "—"}
                </text>
                <text x="497" y="188" textAnchor="middle" fontSize="11" fill="#334155">
                  Cp = {result.cpLeeward.toFixed(2)}
                </text>

                {/* Roof Uplift */}
                <rect x="210" y="24" width="220" height="56" rx="6" fill="#fef2f2" stroke="#dc2626" />
                <text x="320" y="47" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991b1b">
                  Roof Uplift (Windward Zone)
                </text>
                <text x="320" y="66" textAnchor="middle" fontSize="12" fill="#dc2626">
                  {roofWindward
                    ? `Ext: ${roofWindward.externalPressureKpa.toFixed(3)} kPa | Gov Net: ${roofWindward.governingNetPressureKpa.toFixed(3)} kPa`
                    : "—"}
                </text>

                {/* Footer line */}
                <text x="320" y="258" textAnchor="middle" fontSize="12" fill="#334155">
                  Iw = {result.importanceFactorIw.toFixed(2)} | q ={" "}
                  {result.input.referencePressureKpa.toFixed(2)} kPa | pi ={" "}
                  {result.internalPressureMinKpa.toFixed(3)} to{" "}
                  {result.internalPressureMaxKpa.toFixed(3)} kPa
                </text>
              </svg>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Surface</th>
                    <th>Ref h (m)</th>
                    <th>Ce</th>
                    <th>Cp</th>
                    <th>p_ext (kPa)</th>
                    <th>p_net (+Cpi)</th>
                    <th>p_net (-Cpi)</th>
                    <th>Factored (kPa)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.surfaces.map((s) => (
                    <tr key={s.id}>
                      <td>{s.label}</td>
                      <td>{s.referenceHeightM.toFixed(1)}</td>
                      <td>{s.exposureFactorCe.toFixed(3)}</td>
                      <td>{s.cp.toFixed(2)}</td>
                      <td>{s.externalPressureKpa.toFixed(3)}</td>
                      <td>{s.netPressurePosCpiKpa.toFixed(3)}</td>
                      <td>{s.netPressureNegCpiKpa.toFixed(3)}</td>
                      <td>{s.factoredNetPressureKpa.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
