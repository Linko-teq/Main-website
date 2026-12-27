"use client";

import { useMemo, useState } from "react";
import {
  calculateNbc2005WindUplift,
  NBC_2005_WIND_UPLIFT_BENCHMARKS,
  type ImportanceCategory,
  type LimitState,
  type TerrainType,
  type InternalPressureCategory,
  type Nbc2005WindUpliftInput,
  type Nbc2005WindUpliftResult,
} from "@/lib/linkoteq-modules/nbc-2005-wind-uplift-june-archive";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "referenceVelocityPressureQKPa"
  | "buildingWidthBM"
  | "buildingLengthLM"
  | "buildingHeightHM"
  | "roofSlopeDeg"
  | "roughTerrainExtentKm"
  | "claddingAreaFieldM2"
  | "claddingAreaEdgeM2"
  | "claddingAreaCornerM2";

function toDraft(src: Nbc2005WindUpliftInput): Record<ScalarDraftKey, string> {
  return {
    referenceVelocityPressureQKPa: String(src.referenceVelocityPressureQKPa),
    buildingWidthBM: String(src.buildingWidthBM),
    buildingLengthLM: String(src.buildingLengthLM),
    buildingHeightHM: String(src.buildingHeightHM),
    roofSlopeDeg: String(src.roofSlopeDeg),
    roughTerrainExtentKm: String(src.roughTerrainExtentKm ?? 0.1),
    claddingAreaFieldM2: String(src.claddingAreaFieldM2),
    claddingAreaEdgeM2: String(src.claddingAreaEdgeM2),
    claddingAreaCornerM2: String(src.claddingAreaCornerM2),
  };
}

export default function Nbc2005WindUpliftWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>("BM1");

  const [importanceCategory, setImportanceCategory] = useState<ImportanceCategory>("Post-disaster");
  const [limitState, setLimitState] = useState<LimitState>("ULS");
  const [terrain, setTerrain] = useState<TerrainType>("Open");
  const [internalCategory, setInternalCategory] = useState<InternalPressureCategory>(1);
  const [hasParapetOver1M, setHasParapetOver1M] = useState<boolean>(false);

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(NBC_2005_WIND_UPLIFT_BENCHMARKS[0].input),
  );

  const applyBenchmark = (bmId: string) => {
    const bm = NBC_2005_WIND_UPLIFT_BENCHMARKS.find((b) => b.benchmarkId === bmId);
    if (!bm) return;
    setSelectedBenchmarkId(bmId);
    setImportanceCategory(bm.input.importanceCategory);
    setLimitState(bm.input.limitState);
    setTerrain(bm.input.terrain);
    setInternalCategory(bm.input.internalCategory);
    setHasParapetOver1M(Boolean(bm.input.hasParapetOver1M));
    setDrafts(toDraft(bm.input));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: Nbc2005WindUpliftInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };
    const parseNonNeg = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v >= 0 ? v : fallback;
    };

    return {
      referenceVelocityPressureQKPa: parse("referenceVelocityPressureQKPa", 0.48),
      importanceCategory,
      limitState,
      terrain,
      roughTerrainExtentKm: parse("roughTerrainExtentKm", 0.1),
      buildingWidthBM: parse("buildingWidthBM", 71.08),
      buildingLengthLM: parse("buildingLengthLM", 95.465),
      buildingHeightHM: parse("buildingHeightHM", 7.2),
      roofSlopeDeg: parseNonNeg("roofSlopeDeg", 0.0),
      internalCategory,
      claddingAreaFieldM2: parse("claddingAreaFieldM2", 185.12),
      claddingAreaEdgeM2: parse("claddingAreaEdgeM2", 33.28),
      claddingAreaCornerM2: parse("claddingAreaCornerM2", 2.56),
      hasParapetOver1M,
    };
  }, [drafts, importanceCategory, limitState, terrain, internalCategory, hasParapetOver1M]);

  const output: { result: Nbc2005WindUpliftResult | null; error: string | null } = useMemo(() => {
    try {
      return { result: calculateNbc2005WindUplift(calculationInput), error: null };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : String(err) };
    }
  }, [calculationInput]);

  const res = output.result;

  return (
    <div className={styles.workspace}>
      {/* Benchmark Presets Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Workbook Verification Benchmarks:</span>
        {NBC_2005_WIND_UPLIFT_BENCHMARKS.map((bm) => (
          <button
            key={bm.benchmarkId}
            type="button"
            className={
              selectedBenchmarkId === bm.benchmarkId ? styles.presetButtonActive : styles.presetButton
            }
            onClick={() => applyBenchmark(bm.benchmarkId)}
          >
            {bm.benchmarkId}: {bm.name}
          </button>
        ))}
      </div>

      <div className={styles.container}>
        {/* Left Inputs Panel */}
        <div className={styles.inputPanel}>
          {/* Section 1: Code Controls & Velocity Pressure */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>1. Reference Velocity Pressure &amp; Code Controls</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="qPressure">
                  Velocity Pressure q (kPa)
                </label>
                <input
                  id="qPressure"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.referenceVelocityPressureQKPa}
                  onChange={(e) => updateDraft("referenceVelocityPressureQKPa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="importanceCat">
                  Importance Category
                </label>
                <select
                  id="importanceCat"
                  className={styles.select}
                  value={importanceCategory}
                  onChange={(e) => setImportanceCategory(e.target.value as ImportanceCategory)}
                >
                  <option value="Low">Low (Iw = 0.80 ULS)</option>
                  <option value="Normal">Normal (Iw = 1.00 ULS)</option>
                  <option value="High">High (Iw = 1.15 ULS)</option>
                  <option value="Post-disaster">Post-disaster (Iw = 1.25 ULS)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="limitStateSelect">
                  Limit State
                </label>
                <select
                  id="limitStateSelect"
                  className={styles.select}
                  value={limitState}
                  onChange={(e) => setLimitState(e.target.value as LimitState)}
                >
                  <option value="ULS">ULS (Ultimate Limit State)</option>
                  <option value="SLS">SLS (Serviceability Limit State)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="terrainSelect">
                  Terrain Exposure (Sentence 4.1.7.1.5)
                </label>
                <select
                  id="terrainSelect"
                  className={styles.select}
                  value={terrain}
                  onChange={(e) => setTerrain(e.target.value as TerrainType)}
                >
                  <option value="Open">Open Terrain (Ceo)</option>
                  <option value="Rough">Rough Terrain (Cer)</option>
                  <option value="Mixed">Mixed Terrain (Cei)</option>
                </select>
              </div>

              {terrain === "Mixed" && (
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="roughExtent">
                    Rough Fetch Extent (km)
                  </label>
                  <input
                    id="roughExtent"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.roughTerrainExtentKm}
                    onChange={(e) => updateDraft("roughTerrainExtentKm", e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Building Dimensions & Roof Geometry */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>2. Building Geometry &amp; Roof Slope</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="widthB">
                  Building Width B (m)
                </label>
                <input
                  id="widthB"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.buildingWidthBM}
                  onChange={(e) => updateDraft("buildingWidthBM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="lengthL">
                  Building Length L (m)
                </label>
                <input
                  id="lengthL"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.buildingLengthLM}
                  onChange={(e) => updateDraft("buildingLengthLM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="heightH">
                  Eave Height H (m)
                </label>
                <input
                  id="heightH"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.buildingHeightHM}
                  onChange={(e) => updateDraft("buildingHeightHM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="slopeDeg">
                  Roof Slope &alpha; (degrees)
                </label>
                <input
                  id="slopeDeg"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.roofSlopeDeg}
                  onChange={(e) => updateDraft("roofSlopeDeg", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Internal Pressure Category */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>3. Internal Pressure Category (Commentary I)</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="internalCatSelect">
                  Openings &amp; Leakage Category
                </label>
                <select
                  id="internalCatSelect"
                  className={styles.select}
                  value={internalCategory}
                  onChange={(e) => setInternalCategory(parseInt(e.target.value, 10) as InternalPressureCategory)}
                >
                  <option value="1">Category 1: Small uniform openings &lt; 0.1% (Cpi = 0.0 or -0.15)</option>
                  <option value="2">Category 2: Standard industrial closed doors (Cpi = -0.45 to +0.30)</option>
                  <option value="3">Category 3: Significant open bays / unsealed (Cpi = &plusmn;0.70)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  <input
                    type="checkbox"
                    checked={hasParapetOver1M}
                    onChange={(e) => setHasParapetOver1M(e.target.checked)}
                  />{" "}
                  Perimeter Parapet Height &ge; 1.0 m (Note 7 Reduction)
                </label>
              </div>
            </div>
          </div>

          {/* Section 4: Cladding Tributary Areas */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>4. Cladding Tributary Areas (m&sup2;)</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="areaField">
                  Zone 1 Interior Area (m&sup2;)
                </label>
                <input
                  id="areaField"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.claddingAreaFieldM2}
                  onChange={(e) => updateDraft("claddingAreaFieldM2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="areaEdge">
                  Zone 2 Edge Area (m&sup2;)
                </label>
                <input
                  id="areaEdge"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.claddingAreaEdgeM2}
                  onChange={(e) => updateDraft("claddingAreaEdgeM2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="areaCorner">
                  Zone 3 Corner Area (m&sup2;)
                </label>
                <input
                  id="areaCorner"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.claddingAreaCornerM2}
                  onChange={(e) => updateDraft("claddingAreaCornerM2", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Dynamic Interactive SVG Diagram */}
          <div className={styles.diagramContainer}>
            <h2 className={styles.diagramTitle}>
              Dynamic Structural Profile &amp; Wind Pressure Vector Schematic
            </h2>
            <svg
              className={styles.diagramSvg}
              viewBox="0 0 600 280"
              role="img"
              aria-label="Building wind pressure distribution diagram"
            >
              <rect width="600" height="280" fill="#0f172a" rx="8" />

              {/* Ground */}
              <line x1="40" y1="230" x2="560" y2="230" stroke="#475569" strokeWidth="2" />

              {/* Building Elevation Outline */}
              <rect
                x="160"
                y="110"
                width="280"
                height="120"
                fill="#0284c7"
                fillOpacity="0.25"
                stroke="#38bdf8"
                strokeWidth="2"
              />

              {/* Wind Vector */}
              <line x1="60" y1="160" x2="130" y2="160" stroke="#22d3ee" strokeWidth="3" />
              <polygon points="138,160 126,155 126,165" fill="#22d3ee" />
              <text x="60" y="145" fill="#22d3ee" fontSize="11" fontWeight="700">
                Wind Direction
              </text>

              {/* Dimensions */}
              <text x="300" y="250" fill="#94a3b8" fontSize="10" textAnchor="middle">
                Width B = {calculationInput.buildingWidthBM.toFixed(1)} m
              </text>
              <text x="120" y="175" fill="#94a3b8" fontSize="10" textAnchor="middle">
                H = {calculationInput.buildingHeightHM.toFixed(1)} m
              </text>

              {res && (
                <>
                  {/* Windward Wall Pressure */}
                  <line x1="135" y1="180" x2="158" y2="180" stroke="#10b981" strokeWidth="2.5" />
                  <polygon points="158,180 148,176 148,184" fill="#10b981" />
                  <text x="65" y="185" fill="#10b981" fontSize="10" fontWeight="600">
                    +{res.primary.caseA.windwardWallEndZone.pressureKPa.toFixed(2)} kPa
                  </text>

                  {/* Roof Windward End Suction */}
                  <line x1="180" y1="108" x2="180" y2="65" stroke="#ef4444" strokeWidth="2.5" />
                  <polygon points="180,57 176,67 184,67" fill="#ef4444" />
                  <text x="180" y="48" fill="#ef4444" fontSize="10" fontWeight="700" textAnchor="middle">
                    {res.primary.caseA.roofWindwardEdgeEndZone.pressureKPa.toFixed(2)} kPa (Edge)
                  </text>

                  {/* Roof Interior Suction */}
                  <line x1="300" y1="108" x2="300" y2="75" stroke="#f59e0b" strokeWidth="2.5" />
                  <polygon points="300,67 296,77 304,77" fill="#f59e0b" />
                  <text x="300" y="58" fill="#f59e0b" fontSize="10" fontWeight="700" textAnchor="middle">
                    {res.primary.caseA.roofWindwardInterior.pressureKPa.toFixed(2)} kPa (Int)
                  </text>

                  {/* Leeward Wall Suction */}
                  <line x1="442" y1="170" x2="480" y2="170" stroke="#ef4444" strokeWidth="2.5" />
                  <polygon points="480,170 470,166 470,174" fill="#ef4444" />
                  <text x="488" y="175" fill="#ef4444" fontSize="10" fontWeight="600">
                    {res.primary.caseA.leewardWallEndZone.pressureKPa.toFixed(2)} kPa
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Right Results Panel */}
        <div className={styles.resultPanel}>
          {output.error && (
            <div className={styles.errorAlert}>
              <strong>Calculation Error:</strong> {output.error}
            </div>
          )}

          {res && (
            <>
              {/* Summary Cards */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Aerodynamic &amp; Velocity Pressure Factors</h2>
                <div className={styles.metricGrid}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Base Velocity Pressure</span>
                    <span className={styles.metricVal}>
                      {res.baseVelocityPressureKPa.toFixed(3)} kPa
                    </span>
                    <span className={styles.metricSub}>Iw &times; q &times; Ce</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Exposure Factor Ce</span>
                    <span className={styles.metricVal}>{res.governingExposureCe.toFixed(3)}</span>
                    <span className={styles.metricSub}>Terrain: {calculationInput.terrain}</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Importance Factor Iw</span>
                    <span className={styles.metricVal}>{res.importanceFactorIw.toFixed(2)}</span>
                    <span className={styles.metricSub}>
                      {calculationInput.importanceCategory} ({calculationInput.limitState})
                    </span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>End Zone Width y</span>
                    <span className={styles.metricVal}>{res.primary.endZoneWidthYM.toFixed(2)} m</span>
                    <span className={styles.metricSub}>Scale z = {res.primary.dimensionZM.toFixed(2)} m</span>
                  </div>
                </div>
              </div>

              {/* Primary Structural Actions Table */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>
                  Primary Structural Actions (NBC 2005 Figure I-7)
                </h2>
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Building Surface / Zone</th>
                        <th>Case A: Perpendicular Wind</th>
                        <th>Case B: Parallel Wind</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Windward Wall (End Zone)</td>
                        <td>
                          <strong>{res.primary.caseA.windwardWallEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.windwardWallEndZone.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong>{res.primary.caseB.windwardWallEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.windwardWallEndZone.cpCg.toFixed(2)})
                        </td>
                      </tr>
                      <tr>
                        <td>Windward Wall (Interior)</td>
                        <td>
                          <strong>{res.primary.caseA.windwardWallInterior.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.windwardWallInterior.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong>{res.primary.caseB.windwardWallInterior.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.windwardWallInterior.cpCg.toFixed(2)})
                        </td>
                      </tr>
                      <tr>
                        <td>Leeward Wall (End Zone)</td>
                        <td>
                          <strong>{res.primary.caseA.leewardWallEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.leewardWallEndZone.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong>{res.primary.caseB.leewardWallEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.leewardWallEndZone.cpCg.toFixed(2)})
                        </td>
                      </tr>
                      <tr>
                        <td>Roof Windward / Corner Zone</td>
                        <td>
                          <strong className={styles.tdBold}>{res.primary.caseA.roofWindwardEdgeEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.roofWindwardEdgeEndZone.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong className={styles.tdBold}>{res.primary.caseB.roofCornerZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.roofCornerZone.cpCg.toFixed(2)})
                        </td>
                      </tr>
                      <tr>
                        <td>Roof Interior Field Zone</td>
                        <td>
                          <strong>{res.primary.caseA.roofWindwardInterior.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.roofWindwardInterior.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong>{res.primary.caseB.roofInteriorMid.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.roofInteriorMid.cpCg.toFixed(2)})
                        </td>
                      </tr>
                      <tr>
                        <td>Roof Leeward / Side Edge Zone</td>
                        <td>
                          <strong>{res.primary.caseA.roofLeewardRidgeEndZone.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseA.roofLeewardRidgeEndZone.cpCg.toFixed(2)})
                        </td>
                        <td>
                          <strong>{res.primary.caseB.roofEdgeSide.pressureKPa.toFixed(2)} kPa</strong> (CpCg={res.primary.caseB.roofEdgeSide.cpCg.toFixed(2)})
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Cladding & Secondary Roof Uplift Table */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>
                  Cladding &amp; Secondary Roof Uplift (NBC 2005 Figure I-9)
                </h2>
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Cladding Roof Zone</th>
                        <th>Tributary Area</th>
                        <th>External CpCg</th>
                        <th>Net Specified Uplift</th>
                        <th>Net Downward</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Zone 1: Interior / Field</strong></td>
                        <td>{res.cladding.zone1Field.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone1Field.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.badgePass}>
                            {res.cladding.zone1Field.netUpliftPressureKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone1Field.netDownwardPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 2: Edge / Perimeter</strong></td>
                        <td>{res.cladding.zone2Edge.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone2Edge.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.badgeWarn}>
                            {res.cladding.zone2Edge.netUpliftPressureKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone2Edge.netDownwardPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 3: Roof Corner</strong></td>
                        <td>{res.cladding.zone3Corner.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone3Corner.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.statusBadgeFail}>
                            {res.cladding.zone3Corner.netUpliftPressureKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone3Corner.netDownwardPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 3o: Overhang Corner</strong></td>
                        <td>{res.cladding.zone3oOverhangCorner.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone3oOverhangCorner.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.statusBadgeFail}>
                            {res.cladding.zone3oOverhangCorner.netUpliftPressureKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone3oOverhangCorner.netDownwardPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Advisories & Compliance Disclosures */}
              {res.advisories.length > 0 && (
                <div className={styles.card}>
                  <h2 className={styles.cardTitle}>Engineering Scope &amp; Application Advisories</h2>
                  <ul className={styles.tableSub}>
                    {res.advisories.map((adv, idx) => (
                      <li key={idx}>{adv}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
