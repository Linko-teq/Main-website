"use client";

import { useMemo, useState } from "react";
import {
  calculateTypicalStructuralLoads,
  PRESET_ASSEMBLIES,
  TYPICAL_STRUCTURAL_LOAD_CATALOG,
  TYPICAL_STRUCTURAL_LOADS_BENCHMARKS,
  type PresetAssemblyId,
  type TypicalLoadsTakeoffInput,
  type TypicalLoadsTakeoffResult,
} from "@/lib/linkoteq-modules/typical-structural-design-loads-reference";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "toppingThicknessMm"
  | "specifiedLiveLoadKPa"
  | "specifiedSnowLoadKPa"
  | "specifiedRainLoadKPa"
  | "tributaryWidthM"
  | "tributaryLengthM";

function toDraft(src: TypicalLoadsTakeoffInput): Record<ScalarDraftKey, string> {
  return {
    toppingThicknessMm: String(src.toppingThicknessMm ?? 0),
    specifiedLiveLoadKPa: String(src.specifiedLiveLoadKPa ?? 0),
    specifiedSnowLoadKPa: String(src.specifiedSnowLoadKPa ?? 0),
    specifiedRainLoadKPa: String(src.specifiedRainLoadKPa ?? 0),
    tributaryWidthM: String(src.tributaryWidthM ?? 1.0),
    tributaryLengthM: String(src.tributaryLengthM ?? 1.0),
  };
}

export default function TypicalLoadsWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<number>(0);
  const [selectedPresetId, setSelectedPresetId] = useState<PresetAssemblyId | "custom">(
    "roof-composition-1",
  );
  const [toppingType, setToppingType] = useState<"normal" | "semi-low" | "low" | "none">("none");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[0].input),
  );

  const handleBenchmarkSelect = (index: number) => {
    setSelectedBenchmarkId(index);
    const bm = TYPICAL_STRUCTURAL_LOADS_BENCHMARKS[index];
    setSelectedPresetId(bm.input.selectedPresetId ?? "custom");
    if (bm.input.toppingType) {
      setToppingType(bm.input.toppingType);
    } else {
      setToppingType("none");
    }
    setDrafts(toDraft(bm.input));
  };

  const handlePresetSelect = (presetId: PresetAssemblyId | "custom") => {
    setSelectedPresetId(presetId);
    if (presetId === "suspended-office-floor-composite") {
      setToppingType("normal");
      setDrafts((prev) => ({
        ...prev,
        toppingThicknessMm: "50",
        specifiedLiveLoadKPa: "3.36",
      }));
    } else {
      setToppingType("none");
      setDrafts((prev) => ({
        ...prev,
        toppingThicknessMm: "0",
      }));
    }
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const parsedInput = useMemo<TypicalLoadsTakeoffInput>(() => {
    return {
      selectedPresetId,
      toppingType,
      toppingThicknessMm: Number(drafts.toppingThicknessMm) || 0,
      specifiedLiveLoadKPa: Number(drafts.specifiedLiveLoadKPa) || 0,
      specifiedSnowLoadKPa: Number(drafts.specifiedSnowLoadKPa) || 0,
      specifiedRainLoadKPa: Number(drafts.specifiedRainLoadKPa) || 0,
      tributaryWidthM: Number(drafts.tributaryWidthM) || 1.0,
      tributaryLengthM: Number(drafts.tributaryLengthM) || 1.0,
    };
  }, [selectedPresetId, toppingType, drafts]);

  const result = useMemo<TypicalLoadsTakeoffResult>(() => {
    return calculateTypicalStructuralLoads(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.workspace}>
      <div className={styles.container}>
        {/* Preset & Benchmark Selection Bar */}
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Verified Benchmarks:</span>
          {TYPICAL_STRUCTURAL_LOADS_BENCHMARKS.map((bm, idx) => (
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
              <h2 className={styles.cardTitle}>Assembly Selection &amp; Parameters</h2>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="presetSelect">
                  Standard Assembly Preset (OBC / CPCA / OCBA)
                </label>
                <select
                  id="presetSelect"
                  className={styles.select}
                  value={selectedPresetId}
                  onChange={(e) =>
                    handlePresetSelect(e.target.value as PresetAssemblyId | "custom")
                  }
                >
                  <option value="roof-composition-1">
                    Typical Roof (1): Built-Up Bituminous + Gravel (0.471 kPa / 9.81 psf)
                  </option>
                  <option value="roof-composition-2">
                    Typical Roof (2): Ballasted Single-Ply EPDM (0.698 kPa / 14.54 psf)
                  </option>
                  <option value="suspended-office-floor-composite">
                    Suspended Floor: Composite Slab + 50mm Topping + Partitions (4.690 kPa DL)
                  </option>
                  <option value="cavity-wall-1">
                    Cavity Wall (1): 90mm Veneer + 75mm Cavity + 190mm CMU (3.542 kPa)
                  </option>
                  <option value="cavity-wall-2">
                    Cavity Wall (2): 90mm Veneer + 75mm Cavity + 240mm CMU (3.994 kPa)
                  </option>
                </select>
              </div>

              {/* Topping adjustments */}
              <div className={styles.groupBlock}>
                <h3 className={styles.groupTitle}>Concrete Topping Layer (if applicable)</h3>
                <div className={styles.fieldGrid}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="toppingTypeSelect">
                      Topping Density Type
                    </label>
                    <select
                      id="toppingTypeSelect"
                      className={styles.select}
                      value={toppingType}
                      onChange={(e) =>
                        setToppingType(e.target.value as "normal" | "semi-low" | "low" | "none")
                      }
                    >
                      <option value="none">None (Bare slab / roof)</option>
                      <option value="normal">Normal Density (24 kN/m³, 0.24 kPa/10mm)</option>
                      <option value="semi-low">Semi-Low Density (0.19 kPa/10mm)</option>
                      <option value="low">Low Density Cellular (0.15 kPa/10mm)</option>
                    </select>
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="toppingThicknessInput">
                      Topping Thickness (mm)
                    </label>
                    <input
                      id="toppingThicknessInput"
                      className={styles.fieldInput}
                      type="text"
                      value={drafts.toppingThicknessMm}
                      onChange={(e) => updateDraft("toppingThicknessMm", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Variable Loads */}
              <div className={styles.groupBlock}>
                <h3 className={styles.groupTitle}>Variable Specified Loads (Part 4)</h3>
                <div className={styles.fieldGrid}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="liveLoadInput">
                      Specified Live Load L (kPa)
                    </label>
                    <input
                      id="liveLoadInput"
                      className={styles.fieldInput}
                      type="text"
                      value={drafts.specifiedLiveLoadKPa}
                      onChange={(e) => updateDraft("specifiedLiveLoadKPa", e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="snowLoadInput">
                      Specified Snow Load S (kPa)
                    </label>
                    <input
                      id="snowLoadInput"
                      className={styles.fieldInput}
                      type="text"
                      value={drafts.specifiedSnowLoadKPa}
                      onChange={(e) => updateDraft("specifiedSnowLoadKPa", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Member Tributary Dimensions */}
              <div className={styles.groupBlock}>
                <h3 className={styles.groupTitle}>Member Tributary Dimensions</h3>
                <div className={styles.fieldGrid}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="tribWidthInput">
                      Tributary Width s (m) [for Beams / Joists / Walls]
                    </label>
                    <input
                      id="tribWidthInput"
                      className={styles.fieldInput}
                      type="text"
                      value={drafts.tributaryWidthM}
                      onChange={(e) => updateDraft("tributaryWidthM", e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel} htmlFor="tribLengthInput">
                      Tributary Span Length L (m) [for Columns / Footings]
                    </label>
                    <input
                      id="tribLengthInput"
                      className={styles.fieldInput}
                      type="text"
                      value={drafts.tributaryLengthM}
                      onChange={(e) => updateDraft("tributaryLengthM", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnostics */}
            {result.diagnostics.length > 0 && (
              <div className={styles.errorAlert}>
                <strong>Diagnostic Notice:</strong>
                <ul>
                  {result.diagnostics.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Results & Interactive SVG */}
          <div className={styles.resultPanel}>
            {/* Key Action Summary Cards */}
            <div className={styles.metricGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Total Assembly Dead Load (D)</span>
                <span className={styles.metricVal}>{result.totalDeadLoadKPa.toFixed(4)} kPa</span>
                <span className={styles.metricSub}>{result.totalDeadLoadPsf.toFixed(2)} psf</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Specified Variable Load</span>
                <span className={styles.metricVal}>
                  {result.totalLiveLoadKPa > 0
                    ? `L = ${result.totalLiveLoadKPa.toFixed(2)} kPa`
                    : `S = ${result.snowLoadKPa.toFixed(2)} kPa`}
                </span>
                <span className={styles.metricSub}>
                  {result.totalLiveLoadKPa > 0
                    ? `${result.totalLiveLoadPsf.toFixed(1)} psf`
                    : `${(result.snowLoadKPa / 0.048).toFixed(1)} psf`}
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Governing ULS Factored Pressure</span>
                <span className={styles.metricVal}>
                  {result.combinations.governingUlsKPa.toFixed(4)} kPa
                </span>
                <span className={styles.metricSub}>
                  Comb: {result.combinations.governingCombinationName}
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Governing Member Line Load</span>
                <span className={styles.metricVal}>
                  {result.governingFactoredLineLoadKNPerM.toFixed(3)} kN/m
                </span>
                <span className={styles.metricSub}>
                  {(result.governingFactoredLineLoadKNPerM * 68.522).toFixed(1)} plf (s ={" "}
                  {result.tributaryWidthM}m)
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Governing Column Point Load</span>
                <span className={styles.metricVal}>
                  {result.governingFactoredPointLoadKN.toFixed(2)} kN
                </span>
                <span className={styles.metricSub}>
                  {(result.governingFactoredPointLoadKN * 0.2248).toFixed(1)} kips (At ={" "}
                  {result.tributaryAreaM2}m²)
                </span>
              </div>
            </div>

            {/* Dynamic Interactive SVG Cross-Section Diagram */}
            <div className={styles.diagramContainer}>
              <h2 className={styles.diagramTitle}>
                Dynamic Assembly Cross-Section &amp; Load Vectors
              </h2>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 600 240"
                role="img"
                aria-label="Assembly cross section diagram"
              >
                <rect width="600" height="240" fill="#0f172a" rx="8" />

                {/* Substrate / Steel Deck line */}
                <rect x="40" y="160" width="520" height="12" fill="#334155" rx="2" />
                <text x="50" y="186" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="10">
                  Substrate: Steel Deck / Concrete Plank Support
                </text>

                {/* Layer bars based on actual computed layers */}
                {result.layers.map((layer, idx) => {
                  const y = 140 - idx * 24;
                  if (y < 40) return null;
                  return (
                    <g key={layer.id}>
                      <rect
                        x="40"
                        y={y}
                        width="300"
                        height="20"
                        fill={idx % 2 === 0 ? "#0284c7" : "#0d9488"}
                        rx="3"
                        opacity="0.85"
                      />
                      <text
                        x="50"
                        y={y + 14}
                        fill="#f8fafc"
                        font-family="system-ui, sans-serif"
                        font-size="10"
                        font-weight="600"
                      >
                        {layer.name.length > 35 ? `${layer.name.slice(0, 32)}...` : layer.name}
                      </text>
                      <text
                        x="350"
                        y={y + 14}
                        fill="#38bdf8"
                        font-family="system-ui, sans-serif"
                        font-size="10"
                      >
                        {layer.kPa.toFixed(3)} kPa ({layer.percentageOfDeadLoad}%)
                      </text>
                    </g>
                  );
                })}

                {/* Load vectors arrow at top */}
                <line x1="480" y1="20" x2="480" y2="70" stroke="#f59e0b" strokeWidth="3" />
                <polygon points="480,78 474,68 486,68" fill="#f59e0b" />
                <text x="495" y="45" fill="#f59e0b" font-family="system-ui, sans-serif" font-size="10" font-weight="700">
                  ULS {result.combinations.governingUlsKPa.toFixed(2)} kPa
                </text>
                <text x="495" y="60" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="9">
                  w = {result.governingFactoredLineLoadKNPerM.toFixed(1)} kN/m
                </text>
              </svg>
            </div>

            {/* Multi-Layer Takeoff Table */}
            <div className={styles.tableWrapper}>
              <h3 className={styles.cardTitle}>Detailed Layer Takeoff Breakdown</h3>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Component Layer</th>
                    <th>Specification / Source</th>
                    <th>Unit Weight (psf)</th>
                    <th>Unit Weight (kPa)</th>
                    <th>Share (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.layers.map((l) => (
                    <tr key={l.id}>
                      <td className={styles.tdBold}>{l.name}</td>
                      <td>{l.source}</td>
                      <td>{l.psf.toFixed(2)}</td>
                      <td>{l.kPa.toFixed(4)}</td>
                      <td>{l.percentageOfDeadLoad}%</td>
                    </tr>
                  ))}
                  <tr>
                    <td className={styles.tdBold}>Total Assembly Dead Load (D)</td>
                    <td>—</td>
                    <td className={styles.tdBold}>{result.totalDeadLoadPsf.toFixed(2)}</td>
                    <td className={styles.tdBold}>{result.totalDeadLoadKPa.toFixed(4)}</td>
                    <td className={styles.tdBold}>100.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Factored Combinations Table */}
            <div className={styles.tableWrapper}>
              <h3 className={styles.cardTitle}>NBCC / OBC Part 4 Limit States Load Combinations</h3>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Limit State Case</th>
                    <th>Governing Formula</th>
                    <th>Total Area Pressure (kPa)</th>
                    <th>Line Load w (kN/m)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>ULS Case 1</td>
                    <td>1.4 D</td>
                    <td>{result.combinations.ulsComb1_14D_kPa.toFixed(4)}</td>
                    <td>{(result.combinations.ulsComb1_14D_kPa * result.tributaryWidthM).toFixed(3)}</td>
                    <td>
                      {result.combinations.governingCombinationName === "1.4D" ? (
                        <span className={styles.badgePass}>GOVERNS</span>
                      ) : (
                        <span className={styles.tableSub}>Standard</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>ULS Case 2</td>
                    <td>1.25 D + 1.5 L</td>
                    <td>{result.combinations.ulsComb2_125D_15L_kPa.toFixed(4)}</td>
                    <td>{(result.combinations.ulsComb2_125D_15L_kPa * result.tributaryWidthM).toFixed(3)}</td>
                    <td>
                      {result.combinations.governingCombinationName === "1.25D + 1.5L" ? (
                        <span className={styles.badgePass}>GOVERNS</span>
                      ) : (
                        <span className={styles.tableSub}>Standard</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>ULS Case 3</td>
                    <td>1.25 D + 1.5 S + 0.5 L</td>
                    <td>{result.combinations.ulsComb3_125D_15S_kPa.toFixed(4)}</td>
                    <td>{(result.combinations.ulsComb3_125D_15S_kPa * result.tributaryWidthM).toFixed(3)}</td>
                    <td>
                      {result.combinations.governingCombinationName === "1.25D + 1.5S + 0.5L" ? (
                        <span className={styles.badgePass}>GOVERNS</span>
                      ) : (
                        <span className={styles.tableSub}>Standard</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>ULS Case 4</td>
                    <td>1.25 D + 1.5 L + 0.5 S</td>
                    <td>{result.combinations.ulsComb4_125D_15L_05S_kPa.toFixed(4)}</td>
                    <td>{(result.combinations.ulsComb4_125D_15L_05S_kPa * result.tributaryWidthM).toFixed(3)}</td>
                    <td>
                      {result.combinations.governingCombinationName === "1.25D + 1.5L + 0.5S" ? (
                        <span className={styles.badgePass}>GOVERNS</span>
                      ) : (
                        <span className={styles.tableSub}>Standard</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>SLS Deflection</td>
                    <td>1.0 D + 1.0 (L or S)</td>
                    <td>
                      {Math.max(
                        result.combinations.slsComb_10D_10L_kPa,
                        result.combinations.slsComb_10D_10S_kPa,
                      ).toFixed(4)}
                    </td>
                    <td>
                      {(
                        Math.max(
                          result.combinations.slsComb_10D_10L_kPa,
                          result.combinations.slsComb_10D_10S_kPa,
                        ) * result.tributaryWidthM
                      ).toFixed(3)}
                    </td>
                    <td>
                      <span className={styles.tableSub}>Serviceability</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
