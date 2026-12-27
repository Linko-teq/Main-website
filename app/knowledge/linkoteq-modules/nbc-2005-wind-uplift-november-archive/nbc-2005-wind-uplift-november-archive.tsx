"use client";

import { useMemo, useState } from "react";
import {
  calculateNbc2005WindUpliftNovember,
  NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS,
  type ImportanceCategory,
  type LimitState,
  type TerrainType,
  type InternalPressureCategory,
  type Nbc2005WindUpliftNovemberInput,
  type Nbc2005WindUpliftNovemberResult,
} from "@/lib/linkoteq-modules/nbc-2005-wind-uplift-november-archive";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "referenceVelocityPressureQKPa"
  | "buildingWidthBM"
  | "buildingLengthLM"
  | "buildingHeightHM"
  | "roofSlopeDeg"
  | "roughTerrainExtentKm"
  | "exteriorOpeningsAreaM2"
  | "envelopeFlexibilityM3PerN"
  | "claddingAreaFieldM2"
  | "claddingAreaEdgeM2"
  | "claddingAreaCornerM2"
  | "upperRoofHeightH1M"
  | "lowerRoofLengthBM";

function toDraft(src: Nbc2005WindUpliftNovemberInput): Record<ScalarDraftKey, string> {
  return {
    referenceVelocityPressureQKPa: String(src.referenceVelocityPressureQKPa),
    buildingWidthBM: String(src.buildingWidthBM),
    buildingLengthLM: String(src.buildingLengthLM),
    buildingHeightHM: String(src.buildingHeightHM),
    roofSlopeDeg: String(src.roofSlopeDeg),
    roughTerrainExtentKm: String(src.roughTerrainExtentKm ?? 0.1),
    exteriorOpeningsAreaM2: String(src.exteriorOpeningsAreaM2 ?? 1.0),
    envelopeFlexibilityM3PerN: String(src.envelopeFlexibilityM3PerN ?? 0.00005),
    claddingAreaFieldM2: String(src.claddingAreaFieldM2),
    claddingAreaEdgeM2: String(src.claddingAreaEdgeM2),
    claddingAreaCornerM2: String(src.claddingAreaCornerM2),
    upperRoofHeightH1M: String(src.upperRoofHeightH1M ?? 3.5),
    lowerRoofLengthBM: String(src.lowerRoofLengthBM ?? 5.25),
  };
}

export default function Nbc2005WindUpliftNovemberWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<number>(0);

  const [importanceCategory, setImportanceCategory] = useState<ImportanceCategory>("Normal");
  const [limitState, setLimitState] = useState<LimitState>("ULS");
  const [terrain, setTerrain] = useState<TerrainType>("Open");
  const [internalCategory, setInternalCategory] = useState<InternalPressureCategory>(2);
  const [hasParapetOver1M, setHasParapetOver1M] = useState<boolean>(false);
  const [isSteppedRoof, setIsSteppedRoof] = useState<boolean>(false);

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[0].input),
  );

  const applyBenchmark = (idx: number) => {
    const bm = NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS[idx];
    if (!bm) return;
    setSelectedBenchmarkId(idx);
    setImportanceCategory(bm.input.importanceCategory);
    setLimitState(bm.input.limitState);
    setTerrain(bm.input.terrain);
    setInternalCategory(bm.input.internalCategory);
    setHasParapetOver1M(Boolean(bm.input.hasParapetOver1M));
    setIsSteppedRoof(Boolean(bm.input.isSteppedRoof));
    setDrafts(toDraft(bm.input));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: Nbc2005WindUpliftNovemberInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };
    const parseNonNeg = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v >= 0 ? v : fallback;
    };

    return {
      referenceVelocityPressureQKPa: parse("referenceVelocityPressureQKPa", 0.52),
      importanceCategory,
      limitState,
      terrain,
      roughTerrainExtentKm: parse("roughTerrainExtentKm", 0.1),
      buildingWidthBM: parse("buildingWidthBM", 66.0),
      buildingLengthLM: parse("buildingLengthLM", 128.0),
      buildingHeightHM: parse("buildingHeightHM", 5.6),
      roofSlopeDeg: parseNonNeg("roofSlopeDeg", 0.0),
      internalCategory,
      exteriorOpeningsAreaM2: parse("exteriorOpeningsAreaM2", 1.0),
      envelopeFlexibilityM3PerN: parse("envelopeFlexibilityM3PerN", 0.00005),
      claddingAreaFieldM2: parse("claddingAreaFieldM2", 3725.7792),
      claddingAreaEdgeM2: parse("claddingAreaEdgeM2", 323.9808),
      claddingAreaCornerM2: parse("claddingAreaCornerM2", 6.9696),
      hasParapetOver1M,
      isSteppedRoof,
      upperRoofHeightH1M: isSteppedRoof ? parse("upperRoofHeightH1M", 3.5) : undefined,
      lowerRoofLengthBM: isSteppedRoof ? parse("lowerRoofLengthBM", 5.25) : undefined,
    };
  }, [
    drafts,
    importanceCategory,
    limitState,
    terrain,
    internalCategory,
    hasParapetOver1M,
    isSteppedRoof,
  ]);

  const output: { result?: Nbc2005WindUpliftNovemberResult; error?: string } = useMemo(() => {
    try {
      return { result: calculateNbc2005WindUpliftNovember(calculationInput) };
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  }, [calculationInput]);

  const res = output.result;

  return (
    <div className={styles.workspace}>
      {/* Benchmark Presets Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Workbook Verification Benchmarks:</span>
        {NBC_2005_WIND_UPLIFT_NOVEMBER_BENCHMARKS.map((bm, idx) => (
          <button
            key={idx}
            type="button"
            className={selectedBenchmarkId === idx ? styles.presetButtonActive : styles.presetButton}
            onClick={() => applyBenchmark(idx)}
          >
            {idx === 0 ? "BM1: RBC Nov 10 Baseline" : idx === 1 ? "BM2: Open Shed Cat 3" : "BM3: Mixed SLS Gabled"}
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
                  <option value="Low">Low (0.80 ULS)</option>
                  <option value="Normal">Normal (1.00 ULS)</option>
                  <option value="High">High (1.15 ULS)</option>
                  <option value="Post-disaster">Post-disaster (1.25 ULS)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="limitState">
                  Limit State
                </label>
                <select
                  id="limitState"
                  className={styles.select}
                  value={limitState}
                  onChange={(e) => setLimitState(e.target.value as LimitState)}
                >
                  <option value="ULS">Ultimate Limit State (ULS)</option>
                  <option value="SLS">Serviceability Limit State (SLS - 0.75)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="terrainType">
                  Terrain Exposure
                </label>
                <select
                  id="terrainType"
                  className={styles.select}
                  value={terrain}
                  onChange={(e) => setTerrain(e.target.value as TerrainType)}
                >
                  <option value="Open">Open Terrain</option>
                  <option value="Rough">Rough Terrain</option>
                  <option value="Mixed">Mixed Terrain</option>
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

          {/* Section 3: Internal Pressure & Cavity Dynamics */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>3. Internal Cavity Dynamics (Sentence 22)</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="internalCat">
                  Internal Pressure Category
                </label>
                <select
                  id="internalCat"
                  className={styles.select}
                  value={internalCategory}
                  onChange={(e) => setInternalCategory(Number(e.target.value) as InternalPressureCategory)}
                >
                  <option value="1">Category 1: Nominally sealed (Cpi = -0.15 to 0.00)</option>
                  <option value="2">Category 2: Standard industrial/commercial (Cpi = -0.45 to +0.30)</option>
                  <option value="3">Category 3: Significant open bays / unsealed (Cpi = &plusmn;0.70)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="openingsA">
                  Exterior Openings Area A (m&sup2;)
                </label>
                <input
                  id="openingsA"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.exteriorOpeningsAreaM2}
                  onChange={(e) => updateDraft("exteriorOpeningsAreaM2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="envFlexibility">
                  Envelope Flexibility &delta; (m&sup3;/N)
                </label>
                <input
                  id="envFlexibility"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.envelopeFlexibilityM3PerN}
                  onChange={(e) => updateDraft("envelopeFlexibilityM3PerN", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Cladding Tributary Areas & Stepped Roof */}
          <div className={styles.groupBlock}>
            <h2 className={styles.groupTitle}>4. Cladding Areas (m&sup2;) &amp; Step Geometry</h2>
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

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  <input
                    type="checkbox"
                    checked={isSteppedRoof}
                    onChange={(e) => setIsSteppedRoof(e.target.checked)}
                  />{" "}
                  Stepped Roof Evaluation (Figure I-10)
                </label>
              </div>

              {isSteppedRoof && (
                <>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="stepH1">
                      Step Height h1 (m)
                    </label>
                    <input
                      id="stepH1"
                      type="text"
                      className={styles.fieldInput}
                      value={drafts.upperRoofHeightH1M}
                      onChange={(e) => updateDraft("upperRoofHeightH1M", e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="lowerB">
                      Lower Roof Length b (m)
                    </label>
                    <input
                      id="lowerB"
                      type="text"
                      className={styles.fieldInput}
                      value={drafts.lowerRoofLengthBM}
                      onChange={(e) => updateDraft("lowerRoofLengthBM", e.target.value)}
                    />
                  </div>
                </>
              )}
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
                Width B = {calculationInput.buildingWidthBM.toFixed(1)} m &middot; Length L = {calculationInput.buildingLengthLM.toFixed(1)} m
              </text>
              <text x="125" y="170" fill="#94a3b8" fontSize="10" textAnchor="middle">
                H = {calculationInput.buildingHeightHM.toFixed(1)} m
              </text>

              {res && (
                <>
                  {/* Windward Wall Vector */}
                  <line x1="120" y1="180" x2="158" y2="180" stroke="#10b981" strokeWidth="2" />
                  <polygon points="158,180 148,176 148,184" fill="#10b981" />
                  <text x="50" y="185" fill="#10b981" fontSize="10" fontWeight="600">
                    +{res.primary.caseA.windwardWallEndZone.pressureKPa.toFixed(2)} kPa
                  </text>

                  {/* Roof End Suction Vector */}
                  <line x1="200" y1="108" x2="200" y2="60" stroke="#f43f5e" strokeWidth="2" />
                  <polygon points="200,52 196,62 204,62" fill="#f43f5e" />
                  <text x="200" y="45" fill="#f43f5e" fontSize="10" fontWeight="600" textAnchor="middle">
                    {res.primary.caseA.roofWindwardEdgeEndZone.pressureKPa.toFixed(2)} kPa
                  </text>

                  {/* Roof Ridge Suction Vector */}
                  <line x1="400" y1="108" x2="400" y2="70" stroke="#f43f5e" strokeWidth="1.5" />
                  <polygon points="400,62 397,71 403,71" fill="#f43f5e" />
                  <text x="400" y="55" fill="#f43f5e" fontSize="10" fontWeight="600" textAnchor="middle">
                    {res.primary.caseA.roofLeewardRidgeEndZone.pressureKPa.toFixed(2)} kPa
                  </text>

                  {/* Leeward Wall Suction Vector */}
                  <line x1="442" y1="170" x2="480" y2="170" stroke="#ef4444" strokeWidth="2" />
                  <polygon points="480,170 470,166 470,174" fill="#ef4444" />
                  <text x="488" y="175" fill="#ef4444" fontSize="10" fontWeight="600">
                    {res.primary.caseA.leewardWallEndZone.pressureKPa.toFixed(2)} kPa
                  </text>

                  {/* Internal Cavity annotation */}
                  <text x="300" y="165" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle">
                    Cat {internalCategory} Internal: {res.internalPressureKPaMin.toFixed(2)} to +{res.internalPressureKPaMax.toFixed(2)} kPa
                  </text>
                  <text x="300" y="185" fill="#94a3b8" fontSize="9" textAnchor="middle">
                    Vo = {res.cavityDynamics.internalVolumeVoM3.toLocaleString()} m³ &middot; &tau; = {res.cavityDynamics.responseParameterTau.toFixed(2)}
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
                    <span className={styles.metricVal}>
                      {res.governingExposureCe.toFixed(3)}
                    </span>
                    <span className={styles.metricSub}>{terrain} Terrain</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Internal Pressure pi</span>
                    <span className={styles.metricVal}>
                      {res.internalPressureKPaMin.toFixed(2)} to +{res.internalPressureKPaMax.toFixed(2)}
                    </span>
                    <span className={styles.metricSub}>kPa (Category {internalCategory})</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Cavity Response &tau;</span>
                    <span className={styles.metricVal}>
                      {res.cavityDynamics.responseParameterTau.toFixed(2)}
                    </span>
                    <span className={styles.metricSub}>Cgi = {res.internalGustFactorCgi.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Primary Structural Actions Table (Figure I-7) */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Primary Structural Actions (NBC 2005 Figure I-7)</h2>
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Building Surface Zone</th>
                        <th>Load Case A (Perpendicular)</th>
                        <th>Load Case B (Parallel)</th>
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
                        <td>Windward Wall (Interior Zone)</td>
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
                            {res.cladding.zone1Field.netUpliftMaxSuctionKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone1Field.netDownwardMaxPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 2: Edge / Perimeter</strong></td>
                        <td>{res.cladding.zone2Edge.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone2Edge.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.badgeWarn}>
                            {res.cladding.zone2Edge.netUpliftMaxSuctionKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone2Edge.netDownwardMaxPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 3: Roof Corner</strong></td>
                        <td>{res.cladding.zone3Corner.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone3Corner.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.statusBadgeFail}>
                            {res.cladding.zone3Corner.netUpliftMaxSuctionKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone3Corner.netDownwardMaxPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                      <tr>
                        <td><strong>Zone 3o: Overhang Corner</strong></td>
                        <td>{res.cladding.zone3oOverhangCorner.tributaryAreaM2.toFixed(1)} m&sup2;</td>
                        <td>{res.cladding.zone3oOverhangCorner.externalCpCgUplift.toFixed(3)}</td>
                        <td>
                          <span className={styles.statusBadgeFail}>
                            {res.cladding.zone3oOverhangCorner.netUpliftMaxSuctionKPa.toFixed(2)} kPa
                          </span>
                        </td>
                        <td>+{res.cladding.zone3oOverhangCorner.netDownwardMaxPressureKPa.toFixed(2)} kPa</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Stepped Roof Card (if active) */}
              {res.steppedRoof && (
                <div className={styles.card}>
                  <h2 className={styles.cardTitle}>Stepped Roof Evaluation (NBC 2005 Figure I-10)</h2>
                  <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                      <tbody>
                        <tr>
                          <td><strong>Step Height h1:</strong></td>
                          <td>{res.steppedRoof.stepHeightH1M.toFixed(2)} m</td>
                        </tr>
                        <tr>
                          <td><strong>Lower Roof Reflection Distance b:</strong></td>
                          <td>{res.steppedRoof.lowerRoofLengthBM.toFixed(2)} m (capped at {res.steppedRoof.maximumInfluenceDistanceM.toFixed(2)} m)</td>
                        </tr>
                        <tr>
                          <td><strong>Provisions Applied:</strong></td>
                          <td>Positive wall pressure coefficients apply over distance b on the lower level.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  {res.steppedRoof.notes.length > 0 && (
                    <ul className={styles.tableSub}>
                      {res.steppedRoof.notes.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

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
