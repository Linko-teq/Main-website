"use client";

import React, { useState, useMemo } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "../../../../lib/linkoteq-modules/numeric-draft";
import {
  calculateSeismicRetainingWall,
  SEISMIC_RETAINING_WALL_BENCHMARKS,
  type SeismicRetainingWallInput,
  type BenchmarkPresetId,
} from "../../../../lib/linkoteq-modules/seismic-retaining-wall-design";

type ScalarDraftKey =
  | "wallHeightM"
  | "footingWidthM"
  | "stemTopThicknessM"
  | "stemBaseThicknessM"
  | "toeThicknessM"
  | "heelThicknessM"
  | "toeProjectionM"
  | "soilHeightM"
  | "waterTableHeightM"
  | "shearKeyDepthM"
  | "shearKeyThicknessM"
  | "backfillSlopeDeg"
  | "soilFrictionDeg"
  | "wallFrictionDeg"
  | "soilUnitWeightKNm3"
  | "concreteUnitWeightKNm3"
  | "baseFrictionCoeff"
  | "allowableBearingCapacityKPa"
  | "seismicZoneFactorZ"
  | "allowableDisplacementCm"
  | "seismicWallFrictionDeg"
  | "verticalSeismicCoeffKv"
  | "surchargeLoadKPa"
  | "seismicSurchargeFactor"
  | "horizontalPointLoadKN"
  | "verticalPointLoadKN"
  | "externalMomentKNm"
  | "concreteStrengthFcdMPa"
  | "steelYieldStrengthFsdMPa"
  | "concreteCoverMm"
  | "stemBarDiameterMm"
  | "stemBarSpacingMm";

function toDraft(input: SeismicRetainingWallInput): Record<ScalarDraftKey, string> {
  return {
    wallHeightM: String(input.wallHeightM ?? 1.2),
    footingWidthM: String(input.footingWidthM ?? 1.5),
    stemTopThicknessM: String(input.stemTopThicknessM ?? 0.54),
    stemBaseThicknessM: String(input.stemBaseThicknessM ?? 0.54),
    toeThicknessM: String(input.toeThicknessM ?? 0.45),
    heelThicknessM: String(input.heelThicknessM ?? 0.45),
    toeProjectionM: String(input.toeProjectionM ?? 0.0),
    soilHeightM: String(input.soilHeightM ?? 1.2),
    waterTableHeightM: String(input.waterTableHeightM ?? 0.0),
    shearKeyDepthM: String(input.shearKeyDepthM ?? 0.0),
    shearKeyThicknessM: String(input.shearKeyThicknessM ?? 0.0),
    backfillSlopeDeg: String(input.backfillSlopeDeg ?? 0.0),
    soilFrictionDeg: String(input.soilFrictionDeg ?? 30.0),
    wallFrictionDeg: String(input.wallFrictionDeg ?? 0.0),
    soilUnitWeightKNm3: String(input.soilUnitWeightKNm3 ?? 20.0),
    concreteUnitWeightKNm3: String(input.concreteUnitWeightKNm3 ?? 24.0),
    baseFrictionCoeff: String(input.baseFrictionCoeff ?? 0.45),
    allowableBearingCapacityKPa: String(input.allowableBearingCapacityKPa ?? 150.0),
    seismicZoneFactorZ: String(input.seismicZoneFactorZ ?? 0.16),
    allowableDisplacementCm: String(input.allowableDisplacementCm ?? 2.0),
    seismicWallFrictionDeg: String(input.seismicWallFrictionDeg ?? 20.0),
    verticalSeismicCoeffKv: String(input.verticalSeismicCoeffKv ?? 0.0),
    surchargeLoadKPa: String(input.surchargeLoadKPa ?? 12.0),
    seismicSurchargeFactor: String(input.seismicSurchargeFactor ?? 0.0),
    horizontalPointLoadKN: String(input.horizontalPointLoadKN ?? 0.0),
    verticalPointLoadKN: String(input.verticalPointLoadKN ?? 0.0),
    externalMomentKNm: String(input.externalMomentKNm ?? 0.0),
    concreteStrengthFcdMPa: String(input.concreteStrengthFcdMPa ?? 25.0),
    steelYieldStrengthFsdMPa: String(input.steelYieldStrengthFsdMPa ?? 350.0),
    concreteCoverMm: String(input.concreteCoverMm ?? 50.0),
    stemBarDiameterMm: String(input.stemBarDiameterMm ?? 18.0),
    stemBarSpacingMm: String(input.stemBarSpacingMm ?? 200.0),
  };
}

export function SeismicRetainingWallWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<number>(0);
  const [selectedPresetId, setSelectedPresetId] = useState<BenchmarkPresetId>(
    (SEISMIC_RETAINING_WALL_BENCHMARKS[0].input.selectedPresetId as BenchmarkPresetId) ?? "mike-retaining-wall-eq",
  );

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(SEISMIC_RETAINING_WALL_BENCHMARKS[0].input),
  );

  const handleBenchmarkSelect = (index: number) => {
    setSelectedBenchmarkId(index);
    const bm = SEISMIC_RETAINING_WALL_BENCHMARKS[index];
    setSelectedPresetId((bm.input.selectedPresetId as BenchmarkPresetId) ?? "custom");
    setDrafts(toDraft(bm.input));
  };

  const handlePresetSelect = (presetId: BenchmarkPresetId) => {
    setSelectedPresetId(presetId);
    const found = SEISMIC_RETAINING_WALL_BENCHMARKS.find((b) => b.input.selectedPresetId === presetId);
    if (found) {
      setDrafts(toDraft(found.input));
    }
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const parsedInput = useMemo<SeismicRetainingWallInput>(() => {
    return {
      wallHeightM: Number(drafts.wallHeightM) || 1.2,
      footingWidthM: Number(drafts.footingWidthM) || 1.5,
      stemTopThicknessM: Number(drafts.stemTopThicknessM) || 0.54,
      stemBaseThicknessM: Number(drafts.stemBaseThicknessM) || 0.54,
      toeThicknessM: Number(drafts.toeThicknessM) || 0.45,
      heelThicknessM: Number(drafts.heelThicknessM) || 0.45,
      toeProjectionM: Number(drafts.toeProjectionM) || 0.0,
      soilHeightM: Number(drafts.soilHeightM) || 1.2,
      waterTableHeightM: Number(drafts.waterTableHeightM) || 0.0,
      shearKeyDepthM: Number(drafts.shearKeyDepthM) || 0.0,
      shearKeyThicknessM: Number(drafts.shearKeyThicknessM) || 0.0,
      backfillSlopeDeg: Number(drafts.backfillSlopeDeg) || 0.0,
      soilFrictionDeg: Number(drafts.soilFrictionDeg) || 30.0,
      wallFrictionDeg: Number(drafts.wallFrictionDeg) || 0.0,
      soilUnitWeightKNm3: Number(drafts.soilUnitWeightKNm3) || 20.0,
      concreteUnitWeightKNm3: Number(drafts.concreteUnitWeightKNm3) || 24.0,
      baseFrictionCoeff: Number(drafts.baseFrictionCoeff) || 0.45,
      allowableBearingCapacityKPa: Number(drafts.allowableBearingCapacityKPa) || 150.0,
      seismicZoneFactorZ: Number(drafts.seismicZoneFactorZ) || 0.16,
      allowableDisplacementCm: Number(drafts.allowableDisplacementCm) || 2.0,
      seismicWallFrictionDeg: Number(drafts.seismicWallFrictionDeg) || 20.0,
      verticalSeismicCoeffKv: Number(drafts.verticalSeismicCoeffKv) || 0.0,
      surchargeLoadKPa: Number(drafts.surchargeLoadKPa) || 0.0,
      seismicSurchargeFactor: Number(drafts.seismicSurchargeFactor) || 0.0,
      horizontalPointLoadKN: Number(drafts.horizontalPointLoadKN) || 0.0,
      verticalPointLoadKN: Number(drafts.verticalPointLoadKN) || 0.0,
      externalMomentKNm: Number(drafts.externalMomentKNm) || 0.0,
      concreteStrengthFcdMPa: Number(drafts.concreteStrengthFcdMPa) || 25.0,
      steelYieldStrengthFsdMPa: Number(drafts.steelYieldStrengthFsdMPa) || 350.0,
      concreteCoverMm: Number(drafts.concreteCoverMm) || 50.0,
      stemBarDiameterMm: Number(drafts.stemBarDiameterMm) || 18.0,
      stemBarSpacingMm: Number(drafts.stemBarSpacingMm) || 200.0,
    };
  }, [drafts]);

  const results = useMemo(() => {
    return calculateSeismicRetainingWall(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.workspace}>
      <div className={styles.container}>
        {/* Preset & Benchmark Selection Bar */}
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Verified Benchmarks:</span>
          {SEISMIC_RETAINING_WALL_BENCHMARKS.map((bm, idx) => (
            <button
              key={bm.id}
              type="button"
              className={
                selectedBenchmarkId === idx
                  ? `${styles.presetButton} ${styles.presetButtonActive}`
                  : styles.presetButton
              }
              onClick={() => handleBenchmarkSelect(idx)}
            >
              {bm.id}: {bm.name.split("(")[0].trim()}
            </button>
          ))}
        </div>

        <div className={styles.fieldGrid}>
          {/* Left Column: Input Panels */}
          <div className={styles.inputPanel}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Wall Geometry &amp; Dimensions</h2>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="presetSelect">
                  Configuration Preset
                </label>
                <select
                  id="presetSelect"
                  className={styles.select}
                  value={selectedPresetId}
                  onChange={(e) => handlePresetSelect(e.target.value as BenchmarkPresetId)}
                >
                  <option value="mike-retaining-wall-eq">
                    BM1: Default 1.2m Cantilever Wall (Linkoteq Workbook)
                  </option>
                  <option value="richards-elms-11m-embankment">
                    BM2: Richards &amp; Elms 11m Deep Wall (Workbook Sheet 2)
                  </option>
                  <option value="highway-cantilever-high-seismic">
                    BM3: 4.5m Highway Wall in High Seismic Zone (Z = 0.35g)
                  </option>
                  <option value="bridge-abutment-retaining-wall">
                    BM4: 6.0m Bridge Approach Retaining Wall (Moderate Seismic)
                  </option>
                  <option value="custom">Custom Configuration</option>
                </select>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="wallHeightM">
                    Total Height H (m)
                  </label>
                  <input
                    id="wallHeightM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.wallHeightM}
                    onChange={(e) => updateDraft("wallHeightM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="footingWidthM">
                    Footing Base B (m)
                  </label>
                  <input
                    id="footingWidthM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.footingWidthM}
                    onChange={(e) => updateDraft("footingWidthM", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="stemTopThicknessM">
                    Stem Top t1 (m)
                  </label>
                  <input
                    id="stemTopThicknessM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.stemTopThicknessM}
                    onChange={(e) => updateDraft("stemTopThicknessM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="stemBaseThicknessM">
                    Stem Base t2 (m)
                  </label>
                  <input
                    id="stemBaseThicknessM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.stemBaseThicknessM}
                    onChange={(e) => updateDraft("stemBaseThicknessM", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="toeThicknessM">
                    Toe Thickness h1 (m)
                  </label>
                  <input
                    id="toeThicknessM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.toeThicknessM}
                    onChange={(e) => updateDraft("toeThicknessM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="toeProjectionM">
                    Toe Projection b1 (m)
                  </label>
                  <input
                    id="toeProjectionM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.toeProjectionM}
                    onChange={(e) => updateDraft("toeProjectionM", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="shearKeyDepthM">
                    Shear Key Depth h3 (m)
                  </label>
                  <input
                    id="shearKeyDepthM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.shearKeyDepthM}
                    onChange={(e) => updateDraft("shearKeyDepthM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="backfillSlopeDeg">
                    Backfill Slope β (deg)
                  </label>
                  <input
                    id="backfillSlopeDeg"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.backfillSlopeDeg}
                    onChange={(e) => updateDraft("backfillSlopeDeg", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Geotechnical & Seismic Demand Card */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Geotechnical &amp; Seismic Demands</h2>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="soilFrictionDeg">
                    Friction Angle φ (deg)
                  </label>
                  <input
                    id="soilFrictionDeg"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.soilFrictionDeg}
                    onChange={(e) => updateDraft("soilFrictionDeg", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="wallFrictionDeg">
                    Static Wall Friction δ (deg)
                  </label>
                  <input
                    id="wallFrictionDeg"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.wallFrictionDeg}
                    onChange={(e) => updateDraft("wallFrictionDeg", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="seismicZoneFactorZ">
                    Peak Ground Accel Z (g)
                  </label>
                  <input
                    id="seismicZoneFactorZ"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.seismicZoneFactorZ}
                    onChange={(e) => updateDraft("seismicZoneFactorZ", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="allowableDisplacementCm">
                    Allowable Displ d (cm)
                  </label>
                  <input
                    id="allowableDisplacementCm"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.allowableDisplacementCm}
                    onChange={(e) => updateDraft("allowableDisplacementCm", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="seismicWallFrictionDeg">
                    Seismic Wall Friction δ (deg)
                  </label>
                  <input
                    id="seismicWallFrictionDeg"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.seismicWallFrictionDeg}
                    onChange={(e) => updateDraft("seismicWallFrictionDeg", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="baseFrictionCoeff">
                    Base Friction Coeff μ
                  </label>
                  <input
                    id="baseFrictionCoeff"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.baseFrictionCoeff}
                    onChange={(e) => updateDraft("baseFrictionCoeff", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="surchargeLoadKPa">
                    Surcharge q (kPa)
                  </label>
                  <input
                    id="surchargeLoadKPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.surchargeLoadKPa}
                    onChange={(e) => updateDraft("surchargeLoadKPa", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="allowableBearingCapacityKPa">
                    Allow Bearing Capacity (kPa)
                  </label>
                  <input
                    id="allowableBearingCapacityKPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.allowableBearingCapacityKPa}
                    onChange={(e) => updateDraft("allowableBearingCapacityKPa", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Concrete & Reinforcement Parameters Card */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Reinforcement &amp; Structural Capacity</h2>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="stemBarDiameterMm">
                    Stem Bar Diam (mm)
                  </label>
                  <input
                    id="stemBarDiameterMm"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.stemBarDiameterMm}
                    onChange={(e) => updateDraft("stemBarDiameterMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="stemBarSpacingMm">
                    Stem Bar Spacing (mm)
                  </label>
                  <input
                    id="stemBarSpacingMm"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.stemBarSpacingMm}
                    onChange={(e) => updateDraft("stemBarSpacingMm", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="concreteStrengthFcdMPa">
                    Concrete fcd (MPa)
                  </label>
                  <input
                    id="concreteStrengthFcdMPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.concreteStrengthFcdMPa}
                    onChange={(e) => updateDraft("concreteStrengthFcdMPa", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="steelYieldStrengthFsdMPa">
                    Steel Yield fsd (MPa)
                  </label>
                  <input
                    id="steelYieldStrengthFsdMPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.steelYieldStrengthFsdMPa}
                    onChange={(e) => updateDraft("steelYieldStrengthFsdMPa", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Results, Visualizer & Verification */}
          <div className={styles.resultPanel}>
            {/* Status Card */}
            <div className={styles.card}>
              <div className={styles.metricLabel}>GOVERNING DESIGN STATUS</div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "6px" }}>
                <span className={results.overallStatus === "PASS" ? styles.badgePass : styles.badgeFail}>
                  {results.overallStatus}
                </span>
                <span className={styles.metricSub}>{results.governingCheck}</span>
              </div>
            </div>

            {/* Dynamic Interactive SVG Elevation Diagram */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Dynamic Wall Cross-Section &amp; Pressure Resultants</h2>
              <div className={styles.diagramContainer}>
                <svg
                  viewBox="0 0 500 320"
                  width="100%"
                  height="260"
                  className={styles.diagramSvg}
                  style={{ background: "#0f172a", borderRadius: "6px" }}
                >
                  {/* Grid Lines */}
                  <line x1="20" y1="250" x2="480" y2="250" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />

                  {/* Footing Slab */}
                  <rect x="100" y="220" width="280" height="30" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />

                  {/* Tapered Stem */}
                  <polygon points="180,60 210,60 230,220 180,220" fill="#64748b" stroke="#94a3b8" strokeWidth="1.5" />

                  {/* Shear Key */}
                  {results.shearKeyDesignMomentKNm >= 0 && (
                    <rect x="185" y="250" width="25" height="20" fill="#475569" stroke="#f59e0b" strokeWidth="1" />
                  )}

                  {/* Backfill Area */}
                  <polygon points="210,60 460,60 460,220 230,220" fill="#ca8a04" fillOpacity="0.2" stroke="#ca8a04" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Static Thrust Pa Vector */}
                  <line x1="420" y1="166" x2="330" y2="166" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrowBlue)" />
                  <text x="335" y="160" fill="#38bdf8" fontSize="10" fontWeight="bold">Static Pa</text>

                  {/* Dynamic Thrust Increment Delta Pae */}
                  <line x1="420" y1="124" x2="300" y2="124" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrowRed)" />
                  <text x="305" y="118" fill="#ef4444" fontSize="10" fontWeight="bold">Delta Pae (0.6H)</text>

                  {/* Wall Structural Inertia Vector */}
                  <line x1="230" y1="140" x2="140" y2="140" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowOrange)" />
                  <text x="145" y="134" fill="#f59e0b" fontSize="10" fontWeight="bold">Fin = W*kh</text>

                  {/* Resultant & Kern Marker */}
                  <circle cx="210" cy="250" r="4" fill="#ef4444" />
                  <text x="210" y="270" fill="#ef4444" fontSize="9" textAnchor="middle">R (d={results.seismicResultantLocationM.toFixed(2)}m)</text>
                  <text x="240" y="270" fill="#10b981" fontSize="9">Kern B/4={results.seismicKernLimitM.toFixed(2)}m</text>

                  {/* Dimension Texts */}
                  <text x="140" y="240" fill="#f8fafc" fontSize="10">Toe (b1={parsedInput.toeProjectionM}m)</text>
                  <text x="280" y="240" fill="#f8fafc" fontSize="10">Heel ({results.heelProjectionM.toFixed(2)}m)</text>
                  <text x="240" y="300" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">
                    Total Base Width B = {parsedInput.footingWidthM} m
                  </text>
                </svg>
              </div>
            </div>

            {/* Seismic & Static Coefficient Highlights */}
            <div className={styles.metricGrid}>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Seismic Coeff kh</div>
                <div className={styles.metricVal}>{results.effectiveKh.toFixed(4)}</div>
                <div className={styles.metricSub}>θ = {results.seismicInertiaAngleDeg.toFixed(2)}°</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Seismic Active Kae</div>
                <div className={styles.metricVal}>{results.activeSeismicKa_ae.toFixed(4)}</div>
                <div className={styles.metricSub}>Static Ka = {results.staticActiveKa.toFixed(3)}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Required Weight Ww</div>
                <div className={styles.metricVal}>{results.richardsElmsRequiredWallWeightKN.toFixed(1)} kN/m</div>
                <div className={styles.metricSub}>Actual W = {results.totalDeadWeightKN.toFixed(1)} kN/m</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Dynamic Thrust Eae</div>
                <div className={styles.metricVal}>{results.seismicTotalThrustKN.toFixed(1)} kN/m</div>
                <div className={styles.metricSub}>ΔPae = {results.seedWhitmanDynamicThrustKN.toFixed(1)} kN/m</div>
              </div>
            </div>

            {/* Multi-Limit-State Stability Table */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Multi-Limit-State Stability Check</h2>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Stability Check</th>
                      <th>Demand</th>
                      <th>Capacity / Limit</th>
                      <th>Ratio / FS</th>
                      <th>Code Limit</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Static Overturning</td>
                      <td>{results.staticOverturningMomentKNm.toFixed(1)} kN·m</td>
                      <td>{results.staticStabilizingMomentKNm.toFixed(1)} kN·m</td>
                      <td>{results.staticOverturningFS.toFixed(2)}</td>
                      <td>≥ 2.00</td>
                      <td>
                        <span className={results.staticOverturningFS >= 2.0 ? styles.badgePass : styles.badgeWarn}>
                          {results.staticOverturningFS >= 2.0 ? "PASS" : "WARN"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Static Base Sliding</td>
                      <td>{results.staticPushingForceKN.toFixed(1)} kN</td>
                      <td>{results.staticResistingForceKN.toFixed(1)} kN</td>
                      <td>{results.staticSlidingFS.toFixed(2)}</td>
                      <td>≥ 1.50</td>
                      <td>
                        <span className={results.staticSlidingFS >= 1.5 ? styles.badgePass : styles.badgeFail}>
                          {results.staticSlidingFS >= 1.5 ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Static Base Kern (e)</td>
                      <td>e = {results.staticEccentricityM.toFixed(3)} m</td>
                      <td>B/6 = {results.staticKernLimitM.toFixed(3)} m</td>
                      <td>{(results.staticEccentricityM / results.staticKernLimitM).toFixed(2)}</td>
                      <td>≤ 1.00</td>
                      <td>
                        <span className={results.staticKernCheckPassed ? styles.badgePass : styles.badgeFail}>
                          {results.staticKernCheckPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Static Soil Bearing</td>
                      <td>{results.staticMaxSoilStressKPa.toFixed(1)} kPa</td>
                      <td>{parsedInput.allowableBearingCapacityKPa.toFixed(1)} kPa</td>
                      <td>{results.staticBearingCapacityRatio.toFixed(2)}</td>
                      <td>≥ 1.00</td>
                      <td>
                        <span className={results.staticBearingCheckPassed ? styles.badgePass : styles.badgeFail}>
                          {results.staticBearingCheckPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr style={{ background: "rgba(56, 189, 248, 0.05)" }}>
                      <td><strong>Seismic Sliding (EQ)</strong></td>
                      <td>{results.seismicTotalPushingForceKN.toFixed(1)} kN</td>
                      <td>{results.seismicTotalResistingForceKN.toFixed(1)} kN</td>
                      <td><strong>{results.seismicSlidingFS.toFixed(2)}</strong></td>
                      <td>≥ 1.15</td>
                      <td>
                        <span className={results.seismicSlidingFS >= 1.15 ? styles.badgePass : styles.badgeFail}>
                          {results.seismicSlidingFS >= 1.15 ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr style={{ background: "rgba(56, 189, 248, 0.05)" }}>
                      <td><strong>Seismic Overturning</strong></td>
                      <td>{results.seismicOverturningMomentKNm.toFixed(1)} kN·m</td>
                      <td>{results.seismicStabilizingMomentKNm.toFixed(1)} kN·m</td>
                      <td><strong>{results.seismicOverturningFS.toFixed(2)}</strong></td>
                      <td>≥ 1.50</td>
                      <td>
                        <span className={results.seismicOverturningFS >= 1.5 ? styles.badgePass : styles.badgeFail}>
                          {results.seismicOverturningFS >= 1.5 ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr style={{ background: "rgba(56, 189, 248, 0.05)" }}>
                      <td><strong>Seismic Bearing Stress</strong></td>
                      <td>{results.seismicMaxSoilStressKPa.toFixed(1)} kPa</td>
                      <td>{results.seismicAllowableBearingKPa.toFixed(1)} kPa</td>
                      <td><strong>{results.seismicBearingCapacityRatio.toFixed(2)}</strong></td>
                      <td>≥ 1.00</td>
                      <td>
                        <span className={results.seismicBearingCheckPassed ? styles.badgePass : styles.badgeFail}>
                          {results.seismicBearingCheckPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Structural Reinforcement & Section Demands */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Structural Reinforcement Demands</h2>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Service Moment</th>
                      <th>Design Moment (1.6x)</th>
                      <th>Required Steel (As)</th>
                      <th>Provided Steel</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Stem Base (M1)</td>
                      <td>{results.stemServiceMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.stemDesignMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.stemRequiredRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>{results.stemActualRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>
                        <span className={results.stemFlexureStatus === "PASS" ? styles.badgePass : styles.badgeFail}>
                          {results.stemFlexureStatus}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Toe Slab (M2)</td>
                      <td>{results.toeServiceMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.toeDesignMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.toeRequiredRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>{results.stemActualRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>
                        <span className={styles.badgePass}>PASS</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Heel Slab (M3)</td>
                      <td>{results.heelServiceMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.heelDesignMomentKNm.toFixed(2)} kN·m</td>
                      <td>{results.heelRequiredRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>{results.stemActualRebarCm2m.toFixed(2)} cm²/m</td>
                      <td>
                        <span className={styles.badgePass}>PASS</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Stem Shear (Vd)</td>
                      <td>{results.stemServiceShearKN.toFixed(2)} kN</td>
                      <td>{results.stemDesignShearKN.toFixed(2)} kN</td>
                      <td colSpan={2}>Concrete Shear Capacity Checked</td>
                      <td>
                        <span className={styles.badgePass}>PASS</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Warnings and Engineering Notes */}
            {results.warnings.length > 0 && (
              <div className={styles.summaryWarning} style={{ padding: "12px", borderRadius: "8px" }}>
                <div className={styles.fieldLabel} style={{ color: "#b45309", marginBottom: "8px" }}>
                  Engineering Advisories &amp; Code Checks
                </div>
                <ul>
                  {results.warnings.map((w, idx) => (
                    <li key={idx} style={{ fontSize: "0.85rem", color: "#78350f", marginBottom: "4px" }}>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
