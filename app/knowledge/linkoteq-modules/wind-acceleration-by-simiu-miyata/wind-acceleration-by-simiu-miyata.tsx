"use client";

import { useMemo, useState } from "react";
import {
  calculateWindAcceleration,
  WIND_ACCELERATION_BENCHMARKS,
  SURFACE_ROUGHNESS_PRESETS,
  type WindAccelerationInput,
} from "@/lib/linkoteq-modules/wind-acceleration-by-simiu-miyata";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "referenceWindSpeedV10Ms"
  | "windwardPressureCoeffCw"
  | "leewardPressureCoeffCl"
  | "surfaceRoughnessZoM"
  | "buildingWidthBM"
  | "buildingLengthLM"
  | "buildingHeightHM"
  | "frequencyDir1N1Hz"
  | "frequencyDir2N2Hz"
  | "frequencyTorsionNtHz"
  | "dampingRatioDir1Xi1"
  | "dampingRatioDir2Xi2"
  | "dampingRatioTorsionXiT"
  | "buildingDensityRhoBKgM3"
  | "airDensityRhoAKgM3";

function toDraft(src: WindAccelerationInput): Record<ScalarDraftKey, string> {
  return {
    referenceWindSpeedV10Ms: String(src.referenceWindSpeedV10Ms),
    windwardPressureCoeffCw: String(src.windwardPressureCoeffCw),
    leewardPressureCoeffCl: String(src.leewardPressureCoeffCl),
    surfaceRoughnessZoM: String(src.surfaceRoughnessZoM),
    buildingWidthBM: String(src.buildingWidthBM),
    buildingLengthLM: String(src.buildingLengthLM),
    buildingHeightHM: String(src.buildingHeightHM),
    frequencyDir1N1Hz: String(src.frequencyDir1N1Hz),
    frequencyDir2N2Hz: String(src.frequencyDir2N2Hz),
    frequencyTorsionNtHz: String(src.frequencyTorsionNtHz),
    dampingRatioDir1Xi1: String(src.dampingRatioDir1Xi1),
    dampingRatioDir2Xi2: String(src.dampingRatioDir2Xi2),
    dampingRatioTorsionXiT: String(src.dampingRatioTorsionXiT),
    buildingDensityRhoBKgM3: String(src.buildingDensityRhoBKgM3),
    airDensityRhoAKgM3: String(src.airDensityRhoAKgM3),
  };
}

export default function WindAccelerationWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>("BM1");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("open");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(WIND_ACCELERATION_BENCHMARKS[0].input),
  );

  const applyBenchmark = (bmId: string) => {
    const bm = WIND_ACCELERATION_BENCHMARKS.find((b) => b.benchmarkId === bmId);
    if (!bm) return;
    setSelectedBenchmarkId(bmId);
    setDrafts(toDraft(bm.input));
    const matchingPreset = SURFACE_ROUGHNESS_PRESETS.find(
      (p) => Math.abs(p.zoM - bm.input.surfaceRoughnessZoM) < 1e-6,
    );
    if (matchingPreset) setSelectedPresetId(matchingPreset.id);
  };

  const handleRoughnessPresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = SURFACE_ROUGHNESS_PRESETS.find((item) => item.id === presetId);
    if (p) {
      setDrafts((prev) => ({
        ...prev,
        surfaceRoughnessZoM: String(p.zoM),
      }));
    }
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: WindAccelerationInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };

    return {
      referenceWindSpeedV10Ms: parse("referenceWindSpeedV10Ms", 24.6),
      windwardPressureCoeffCw: parse("windwardPressureCoeffCw", 0.8),
      leewardPressureCoeffCl: parse("leewardPressureCoeffCl", 0.5),
      surfaceRoughnessZoM: parse("surfaceRoughnessZoM", 0.02),
      buildingWidthBM: parse("buildingWidthBM", 40.0),
      buildingLengthLM: parse("buildingLengthLM", 60.0),
      buildingHeightHM: parse("buildingHeightHM", 240.0),
      frequencyDir1N1Hz: parse("frequencyDir1N1Hz", 0.25),
      frequencyDir2N2Hz: parse("frequencyDir2N2Hz", 0.20),
      frequencyTorsionNtHz: parse("frequencyTorsionNtHz", 0.30),
      dampingRatioDir1Xi1: parse("dampingRatioDir1Xi1", 0.02),
      dampingRatioDir2Xi2: parse("dampingRatioDir2Xi2", 0.02),
      dampingRatioTorsionXiT: parse("dampingRatioTorsionXiT", 0.02),
      buildingDensityRhoBKgM3: parse("buildingDensityRhoBKgM3", 250.0),
      airDensityRhoAKgM3: parse("airDensityRhoAKgM3", 1.25),
    };
  }, [drafts]);

  const output = useMemo(() => {
    try {
      return { data: calculateWindAcceleration(calculationInput), error: null };
    } catch (err) {
      return { data: null, error: (err as Error).message };
    }
  }, [calculationInput]);

  const res = output.data;

  return (
    <div className={styles.workspace}>
      {/* Benchmark Presets Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Workbook Benchmarks:</span>
        {WIND_ACCELERATION_BENCHMARKS.map((bm) => (
          <button
            key={bm.benchmarkId}
            type="button"
            className={selectedBenchmarkId === bm.benchmarkId ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyBenchmark(bm.benchmarkId)}
          >
            {bm.benchmarkId}: {bm.name}
          </button>
        ))}
      </div>

      <div className={styles.container}>
        {/* Left Inputs Panel */}
        <div className={styles.inputPanel}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>1. Wind &amp; Terrain Profile (Simiu &amp; Miyata 2006)</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="windSpeed">
                  Ref 10-Yr Wind Speed V(10) (m/s)
                </label>
                <input
                  id="windSpeed"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.referenceWindSpeedV10Ms}
                  onChange={(e) => updateDraft("referenceWindSpeedV10Ms", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="roughnessPreset">
                  Terrain Category (zo)
                </label>
                <select
                  id="roughnessPreset"
                  className={styles.select}
                  value={selectedPresetId}
                  onChange={(e) => handleRoughnessPresetChange(e.target.value)}
                >
                  {SURFACE_ROUGHNESS_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.zoM} m)
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="surfaceRoughness">
                  Surface Roughness zo (m)
                </label>
                <input
                  id="surfaceRoughness"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.surfaceRoughnessZoM}
                  onChange={(e) => updateDraft("surfaceRoughnessZoM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="airDensity">
                  Air Density &rho;a (kg/m&sup3;)
                </label>
                <input
                  id="airDensity"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.airDensityRhoAKgM3}
                  onChange={(e) => updateDraft("airDensityRhoAKgM3", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="coeffCw">
                  Windward Pressure Coeff Cw
                </label>
                <input
                  id="coeffCw"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.windwardPressureCoeffCw}
                  onChange={(e) => updateDraft("windwardPressureCoeffCw", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="coeffCl">
                  Leeward Pressure Coeff Cl
                </label>
                <input
                  id="coeffCl"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.leewardPressureCoeffCl}
                  onChange={(e) => updateDraft("leewardPressureCoeffCl", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>2. High-Rise Building Geometry &amp; Mass</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="widthB">
                  Plan Width Direction 1 B (m)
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
                  Plan Length Direction 2 L (m)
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
                  Total Building Height H (m)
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
                <label className={styles.fieldLabel} htmlFor="densityRhoB">
                  Building Bulk Density &rho;b (kg/m&sup3;)
                </label>
                <input
                  id="densityRhoB"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.buildingDensityRhoBKgM3}
                  onChange={(e) => updateDraft("buildingDensityRhoBKgM3", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>3. Dynamic Modes &amp; Structural Damping</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="freqN1">
                  Natural Frequency Dir 1 n1 (Hz)
                </label>
                <input
                  id="freqN1"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.frequencyDir1N1Hz}
                  onChange={(e) => updateDraft("frequencyDir1N1Hz", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="freqN2">
                  Natural Frequency Dir 2 n2 (Hz)
                </label>
                <input
                  id="freqN2"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.frequencyDir2N2Hz}
                  onChange={(e) => updateDraft("frequencyDir2N2Hz", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="freqNt">
                  Torsional Frequency nT (Hz)
                </label>
                <input
                  id="freqNt"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.frequencyTorsionNtHz}
                  onChange={(e) => updateDraft("frequencyTorsionNtHz", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="dampingXi1">
                  Damping Ratio Dir 1 &xi;1
                </label>
                <input
                  id="dampingXi1"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.dampingRatioDir1Xi1}
                  onChange={(e) => updateDraft("dampingRatioDir1Xi1", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="dampingXi2">
                  Damping Ratio Dir 2 &xi;2
                </label>
                <input
                  id="dampingXi2"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.dampingRatioDir2Xi2}
                  onChange={(e) => updateDraft("dampingRatioDir2Xi2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="dampingXiT">
                  Damping Ratio Torsion &xi;T
                </label>
                <input
                  id="dampingXiT"
                  type="text"
                  className={styles.fieldInput}
                  value={drafts.dampingRatioTorsionXiT}
                  onChange={(e) => updateDraft("dampingRatioTorsionXiT", e.target.value)}
                />
              </div>
            </div>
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
              {/* Summary Metrics Cards */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Aerodynamic &amp; Boundary Layer Properties</h2>
                <div className={styles.metricGrid}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Roof Wind Speed V(H)</span>
                    <span className={styles.metricVal}>{res.meanWindSpeedRoofVHMs.toFixed(2)} m/s</span>
                    <span className={styles.metricSub}>{(res.meanWindSpeedRoofVHMs * 3.6).toFixed(1)} km/h</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Friction Velocity u*</span>
                    <span className={styles.metricVal}>{res.frictionVelocityUAstMs.toFixed(3)} m/s</span>
                    <span className={styles.metricSub}>Log factor Q = {res.profileFactorQ.toFixed(2)}</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Fundamental Modal Mass</span>
                    <span className={styles.metricVal}>{(res.modalMassM1Kg / 1e6).toFixed(2)} &times;10&sup6; kg</span>
                    <span className={styles.metricSub}>Floor area = {res.floorPlanAreaM2.toFixed(0)} m&sup2;</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Total Drag Coeff CD</span>
                    <span className={styles.metricVal}>{res.dragCoeffCd.toFixed(2)}</span>
                    <span className={styles.metricSub}>Cw = {calculationInput.windwardPressureCoeffCw}, Cl = {calculationInput.leewardPressureCoeffCl}</span>
                  </div>
                </div>
              </div>

              {/* Directional Acceleration Table */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Directional Accelerations &amp; Occupant Comfort</h2>
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Response Component</th>
                        <th>Direction 1 (B = {calculationInput.buildingWidthBM} m)</th>
                        <th>Direction 2 (L = {calculationInput.buildingLengthLM} m)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Along-Wind Acceleration a1</td>
                        <td><strong>{res.direction1.alongWindAccMilliG.toFixed(2)} milli-g</strong> ({res.direction1.alongWindAccZMs2.toFixed(4)} m/s&sup2;)</td>
                        <td><strong>{res.direction2.alongWindAccMilliG.toFixed(2)} milli-g</strong> ({res.direction2.alongWindAccZMs2.toFixed(4)} m/s&sup2;)</td>
                      </tr>
                      <tr>
                        <td>Across-Wind Acceleration a2 (Vortex Shedding)</td>
                        <td><strong className={styles.tdBold}>{res.direction1.acrossWindPeakAccMilliG.toFixed(2)} milli-g</strong> (disp: {(res.direction1.acrossWindPeakDispM * 1000).toFixed(1)} mm)</td>
                        <td><strong className={styles.tdBold}>{res.direction2.acrossWindPeakAccMilliG.toFixed(2)} milli-g</strong> (disp: {(res.direction2.acrossWindPeakDispM * 1000).toFixed(1)} mm)</td>
                      </tr>
                      <tr>
                        <td>Corner Torsion Translation Component a3</td>
                        <td><strong>{res.direction1.cornerTorsionalAccMilliG.toFixed(2)} milli-g</strong></td>
                        <td><strong>{res.direction2.cornerTorsionalAccMilliG.toFixed(2)} milli-g</strong></td>
                      </tr>
                      <tr>
                        <td><strong>Combined Across + Torsion (0.80 Coincidence)</strong></td>
                        <td>
                          <span className={res.direction1.residentialComfortStatus === "PASS" ? styles.badgePass : styles.badgeWarn}>
                            {res.direction1.combinedAcrossAndTorsionMilliG.toFixed(2)} milli-g ({res.direction1.residentialComfortStatus})
                          </span>
                        </td>
                        <td>
                          <span className={res.direction2.residentialComfortStatus === "PASS" ? styles.badgePass : styles.badgeWarn}>
                            {res.direction2.combinedAcrossAndTorsionMilliG.toFixed(2)} milli-g ({res.direction2.residentialComfortStatus})
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>Combined Along + Torsion (0.80 Coincidence)</td>
                        <td>{res.direction1.combinedAlongAndTorsionMilliG.toFixed(2)} milli-g</td>
                        <td>{res.direction2.combinedAlongAndTorsionMilliG.toFixed(2)} milli-g</td>
                      </tr>
                      <tr>
                        <td>Commercial Comfort Guideline (20&ndash;30 milli-g)</td>
                        <td><span className={styles.badgePass}>{res.direction1.commercialComfortStatus}</span></td>
                        <td><span className={styles.badgePass}>{res.direction2.commercialComfortStatus}</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Torsional Performance Card */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Torsional Response &amp; Rotational Velocity</h2>
                <div className={styles.metricGrid}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>RMS Torque Trms</span>
                    <span className={styles.metricVal}>{res.torsion.rmsTorsionalMomentKnm.toFixed(0)} kN&middot;m</span>
                    <span className={styles.metricSub}>Ltor = {res.torsion.torsionalReferenceLengthM.toFixed(1)} m, rm = {res.torsion.radiusOfGyrationM.toFixed(1)} m</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Roof Torsional Acc aT</span>
                    <span className={styles.metricVal}>{res.torsion.peakTorsionalAccMilliRadS2.toFixed(2)} milli-rad/s&sup2;</span>
                    <span className={styles.metricSub}>{res.torsion.peakTorsionalAccRadS2.toFixed(6)} rad/s&sup2;</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>10-Yr Torsional Velocity Vt</span>
                    <span className={res.torsion.torsionalVelocity10YrCheck === "PASS" ? styles.metricValPass : styles.metricValWarn}>
                      {res.torsion.torsionalVelocity10YrMilliRadS.toFixed(2)} milli-rad/s
                    </span>
                    <span className={styles.metricSub}>Limit: &le; 3.0 ({res.torsion.torsionalVelocity10YrCheck})</span>
                  </div>

                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>1-Yr Torsional Velocity Vt</span>
                    <span className={res.torsion.torsionalVelocity1YrCheck === "PASS" ? styles.metricValPass : styles.metricValWarn}>
                      {res.torsion.torsionalVelocity1YrMilliRadS.toFixed(2)} milli-rad/s
                    </span>
                    <span className={styles.metricSub}>Limit: &le; 1.5 ({res.torsion.torsionalVelocity1YrCheck})</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Interactive SVG Elevation Diagram */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Dynamic Tower Response &amp; Aerodynamic Visualization</h2>
                <div className={styles.diagramWrapper}>
                  <svg className={styles.diagramSvg} viewBox="0 0 700 320" width="100%" height="auto">
                    <defs>
                      <linearGradient id="twrGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#38bdf8" />
                        <stop offset="100%" stop-color="#0284c7" />
                      </linearGradient>
                    </defs>

                    {/* Ground line */}
                    <line x1="20" y1="280" x2="680" y2="280" stroke="#475569" stroke-width="2" />
                    <text x="30" y="300" fill="#94a3b8" fontSize="10">Ground (z=0) &middot; zo = {calculationInput.surfaceRoughnessZoM} m</text>

                    {/* Wind Profile Curve */}
                    <path d="M 60 280 Q 90 200, 160 60" fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeDasharray="5,3" />
                    <text x="60" y="45" fill="#06b6d4" fontSize="10" fontWeight="bold">V(H) = {res.meanWindSpeedRoofVHMs.toFixed(1)} m/s</text>

                    {/* High-Rise Tower */}
                    <rect x="200" y="50" width="80" height="230" rx="3" fill="url(#twrGrad)" stroke="#0369a1" strokeWidth="1.5" />
                    <line x1="200" y1="96" x2="280" y2="96" stroke="#0284c7" strokeWidth="1" opacity="0.6" />
                    <line x1="200" y1="142" x2="280" y2="142" stroke="#0284c7" strokeWidth="1" opacity="0.6" />
                    <line x1="200" y1="188" x2="280" y2="188" stroke="#0284c7" strokeWidth="1" opacity="0.6" />
                    <line x1="200" y1="234" x2="280" y2="234" stroke="#0284c7" strokeWidth="1" opacity="0.6" />

                    {/* Building Height Callout */}
                    <text x="210" y="170" fill="#ffffff" fontSize="11" fontWeight="bold">H = {calculationInput.buildingHeightHM}m</text>

                    {/* Across-Wind Vortices */}
                    <circle cx="330" cy="80" r="12" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                    <circle cx="360" cy="115" r="14" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                    <circle cx="335" cy="150" r="13" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3,2" />
                    <text x="320" y="50" fill="#f59e0b" fontSize="10" fontWeight="bold">Vortex Shedding: a2 = {res.direction1.acrossWindPeakAccMilliG.toFixed(1)} milli-g</text>

                    {/* Floor Plan & Torsion Box */}
                    <rect x="440" y="70" width="220" height="180" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                    <text x="455" y="95" fill="#38bdf8" fontSize="11" fontWeight="bold">Roof Torsion &amp; Corner Acceleration</text>
                    <rect x="480" y="115" width="120" height="80" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                    <circle cx="540" cy="155" r="3" fill="#ec4899" />
                    <path d="M 525 140 A 20 20 0 1 1 555 170" fill="none" stroke="#ec4899" strokeWidth="2" />
                    <text x="548" y="148" fill="#f472b6" fontSize="9">Trms</text>
                    <text x="455" y="218" fill="#f8fafc" fontSize="10">Corner a3 = {res.direction1.cornerTorsionalAccMilliG.toFixed(2)} milli-g</text>
                    <text x="455" y="235" fill="#10b981" fontSize="10" fontWeight="bold">Max Comb = {res.direction2.combinedAcrossAndTorsionMilliG.toFixed(2)} milli-g</text>
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
