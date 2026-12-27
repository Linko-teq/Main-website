"use client";

import { useMemo, useState } from "react";
import {
  calculateRoofSnowDrifts,
  ROOF_SNOW_DRIFT_BENCHMARKS,
  type DriftCalculationMode,
  type ImportanceCategory,
  type RoofSnowDriftInput,
} from "@/lib/linkoteq-modules/roof-snow-drifts-at-canopies-and-equipment";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "groundSnowLoadSsKpa"
  | "associatedRainLoadSrKpa"
  | "snowDensityGammaKnM3"
  | "windExposureCw"
  | "roofSlopeAlphaDeg"
  | "obstructionHeightHM"
  | "obstructionWidthBM"
  | "roofShorterDimensionWM"
  | "roofLongerDimensionLM"
  | "stepHeightHM"
  | "upperRoofParapetHeightHpM"
  | "upperRoofShorterDimensionWM"
  | "upperRoofLongerDimensionLM"
  | "lowerRoofShorterDimensionWM"
  | "lowerRoofLongerDimensionLM"
  | "upperRoofSlopeAlphaDeg"
  | "basicSnowLoadFactorCb"
  | "evaluationDistanceXM";

interface SvgDiagramView {
  isObstruction: boolean;
  groundY: number;
  roofX: number;
  roofW: number;
  driftW: number;
  obsX: number;
  obsY: number;
  obsW: number;
  obsH: number;
  upperRoofY: number;
  wallX: number;
  stepH: number;
}

function toDraft(src: RoofSnowDriftInput): Record<ScalarDraftKey, string> {
  return {
    groundSnowLoadSsKpa: String(src.groundSnowLoadSsKpa),
    associatedRainLoadSrKpa: String(src.associatedRainLoadSrKpa),
    snowDensityGammaKnM3: String(src.snowDensityGammaKnM3 ?? 3.0),
    windExposureCw: String(src.windExposureCw ?? 1.0),
    roofSlopeAlphaDeg: String(src.roofSlopeAlphaDeg ?? 0.0),
    obstructionHeightHM: String(src.obstructionHeightHM ?? 0.86),
    obstructionWidthBM: String(src.obstructionWidthBM ?? 1.65),
    roofShorterDimensionWM: String(src.roofShorterDimensionWM ?? 42.0),
    roofLongerDimensionLM: String(src.roofLongerDimensionLM ?? 146.0),
    stepHeightHM: String(src.stepHeightHM ?? 2.9),
    upperRoofParapetHeightHpM: String(src.upperRoofParapetHeightHpM ?? 0.0),
    upperRoofShorterDimensionWM: String(src.upperRoofShorterDimensionWM ?? 40.0),
    upperRoofLongerDimensionLM: String(src.upperRoofLongerDimensionLM ?? 128.0),
    lowerRoofShorterDimensionWM: String(src.lowerRoofShorterDimensionWM ?? 2.4),
    lowerRoofLongerDimensionLM: String(src.lowerRoofLongerDimensionLM ?? 5.0),
    upperRoofSlopeAlphaDeg: String(src.upperRoofSlopeAlphaDeg ?? 0.0),
    basicSnowLoadFactorCb: src.basicSnowLoadFactorCb !== undefined ? String(src.basicSnowLoadFactorCb) : "",
    evaluationDistanceXM: String(src.evaluationDistanceXM ?? 0.5),
  };
}

export default function RoofSnowDriftsWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>("BM2");
  const [mode, setMode] = useState<DriftCalculationMode>("LOWER_LEVEL_CANOPY");
  const [importanceCategory, setImportanceCategory] = useState<ImportanceCategory>("Normal");
  const [isSlippery, setIsSlippery] = useState<boolean>(false);
  const [designation, setDesignation] = useState<string>("Canada Post Upper Roof to Canopy (BM2)");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(ROOF_SNOW_DRIFT_BENCHMARKS[1].input),
  );

  const applyBenchmark = (bmId: string) => {
    const bm = ROOF_SNOW_DRIFT_BENCHMARKS.find((b) => b.benchmarkId === bmId);
    if (!bm) return;
    setSelectedBenchmarkId(bmId);
    setMode(bm.input.mode);
    setImportanceCategory(bm.input.importanceCategory ?? "Normal");
    setIsSlippery(Boolean(bm.input.isSlippery));
    setDesignation(bm.input.designation ?? `Benchmark ${bmId}`);
    setDrafts(toDraft(bm.input));
  };

  const updateDraft = (key: ScalarDraftKey, val: string) => {
    setDrafts((prev) => ({ ...prev, [key]: normalizeNumericDraft(val) }));
  };

  const calculationInput = useMemo<RoofSnowDriftInput>(() => {
    const parse = (k: ScalarDraftKey, def: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : def;
    };
    const cbRaw = parseFloat(drafts.basicSnowLoadFactorCb);

    return {
      mode,
      designation,
      importanceCategory,
      isSlippery,
      groundSnowLoadSsKpa: parse("groundSnowLoadSsKpa", 0.9),
      associatedRainLoadSrKpa: parse("associatedRainLoadSrKpa", 0.4),
      snowDensityGammaKnM3: parse("snowDensityGammaKnM3", 3.0),
      windExposureCw: parse("windExposureCw", 1.0),
      roofSlopeAlphaDeg: parse("roofSlopeAlphaDeg", 0.0),
      basicSnowLoadFactorCb: Number.isFinite(cbRaw) && cbRaw > 0 ? cbRaw : undefined,
      obstructionHeightHM: parse("obstructionHeightHM", 0.86),
      obstructionWidthBM: parse("obstructionWidthBM", 1.65),
      roofShorterDimensionWM: parse("roofShorterDimensionWM", 42.0),
      roofLongerDimensionLM: parse("roofLongerDimensionLM", 146.0),
      stepHeightHM: parse("stepHeightHM", 2.9),
      upperRoofParapetHeightHpM: parse("upperRoofParapetHeightHpM", 0.0),
      upperRoofShorterDimensionWM: parse("upperRoofShorterDimensionWM", 40.0),
      upperRoofLongerDimensionLM: parse("upperRoofLongerDimensionLM", 128.0),
      lowerRoofShorterDimensionWM: parse("lowerRoofShorterDimensionWM", 2.4),
      lowerRoofLongerDimensionLM: parse("lowerRoofLongerDimensionLM", 5.0),
      upperRoofSlopeAlphaDeg: parse("upperRoofSlopeAlphaDeg", 0.0),
      evaluationDistanceXM: parse("evaluationDistanceXM", 0.5),
    };
  }, [mode, drafts, designation, importanceCategory, isSlippery]);

  const output = useMemo(() => {
    try {
      return { data: calculateRoofSnowDrifts(calculationInput), error: null };
    } catch (err) {
      return { data: null, error: (err as Error).message };
    }
  }, [calculationInput]);

  const result = output.data;

  // Compute dynamic SVG parameters
  const svgView: SvgDiagramView | null = useMemo(() => {
    if (!result) return null;
    const isObstruction = result.mode === "OBSTRUCTION";
    const h = result.heightHM;
    const xd = result.driftLengthXdM > 0 ? result.driftLengthXdM : 3.0;

    // Viewport: 400 x 240
    const groundY = 190;
    const roofX = 20;
    const roofW = 360;

    if (isObstruction) {
      const obsW = Math.max(20, Math.min(60, (result.obstructionWidthBM ?? 1.65) * 20));
      const obsH = Math.max(30, Math.min(100, h * 50));
      const obsX = 140;
      const obsY = groundY - obsH;
      const driftW = Math.max(40, Math.min(160, xd * 20));

      return {
        isObstruction: true,
        groundY,
        obsX,
        obsY,
        obsW,
        obsH,
        upperRoofY: 0,
        wallX: 0,
        stepH: 0,
        driftW,
        roofX,
        roofW,
      };
    } else {
      const stepH = Math.max(30, Math.min(110, h * 30));
      const upperRoofY = groundY - stepH;
      const wallX = 120;
      const driftW = Math.max(50, Math.min(190, xd * 22));

      return {
        isObstruction: false,
        groundY,
        obsX: 0,
        obsY: 0,
        obsW: 0,
        obsH: 0,
        upperRoofY,
        wallX,
        stepH,
        driftW,
        roofX,
        roofW,
      };
    }
  }, [result]);

  return (
    <div className={styles.container}>
      {/* 1. Presets / Benchmarks Bar */}
      <div className={styles.card}>
        <div className={styles.presetLabel}>VERIFIED WORKBOOK BENCHMARKS (snow drifting at canopy.xls)</div>
        <div className={styles.presetBar}>
          {ROOF_SNOW_DRIFT_BENCHMARKS.map((bm) => (
            <button
              key={bm.benchmarkId}
              type="button"
              className={selectedBenchmarkId === bm.benchmarkId ? styles.presetBtnActive : styles.presetBtn}
              onClick={() => applyBenchmark(bm.benchmarkId)}
            >
              {bm.benchmarkId}: {bm.description}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Calculation Mode & Global Parameters */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>1. Calculation Mode &amp; Environmental Loading</h2>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="driftModeSelect">
              Calculation Mode
            </label>
            <select
              id="driftModeSelect"
              className={styles.input}
              value={mode}
              onChange={(e) => setMode(e.target.value as DriftCalculationMode)}
            >
              <option value="LOWER_LEVEL_CANOPY">Canopy / Multi-Level Roof Step (Fig H-4 / G.38)</option>
              <option value="OBSTRUCTION">Roof Obstruction / Parapet / Equipment (Fig H-6 / G.42)</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="importanceSelect">
              Importance Category (NBCC Table 4.1.6.2)
            </label>
            <select
              id="importanceSelect"
              className={styles.input}
              value={importanceCategory}
              onChange={(e) => setImportanceCategory(e.target.value as ImportanceCategory)}
            >
              <option value="Normal">Normal (Is = 1.0 ULS, 0.9 SLS)</option>
              <option value="Low">Low (Is = 0.8 ULS, 0.9 SLS)</option>
              <option value="High">High (Is = 1.15 ULS, 0.9 SLS)</option>
              <option value="Post-Disaster">Post-Disaster (Is = 1.25 ULS, 0.9 SLS)</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="groundSnowInput">
              Ground Snow Load Ss (kPa)
            </label>
            <input
              id="groundSnowInput"
              type="text"
              className={styles.input}
              value={drafts.groundSnowLoadSsKpa}
              onChange={(e) => updateDraft("groundSnowLoadSsKpa", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="rainLoadInput">
              Associated Rain Load Sr (kPa)
            </label>
            <input
              id="rainLoadInput"
              type="text"
              className={styles.input}
              value={drafts.associatedRainLoadSrKpa}
              onChange={(e) => updateDraft("associatedRainLoadSrKpa", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="snowDensityInput">
              Snow Density γ (kN/m³)
            </label>
            <input
              id="snowDensityInput"
              type="text"
              className={styles.input}
              value={drafts.snowDensityGammaKnM3}
              onChange={(e) => updateDraft("snowDensityGammaKnM3", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="windExposureInput">
              Wind Exposure Factor Cw
            </label>
            <input
              id="windExposureInput"
              type="text"
              className={styles.input}
              value={drafts.windExposureCw}
              onChange={(e) => updateDraft("windExposureCw", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="roofSlopeInput">
              Lower Roof Slope α (deg)
            </label>
            <input
              id="roofSlopeInput"
              type="text"
              className={styles.input}
              value={drafts.roofSlopeAlphaDeg}
              onChange={(e) => updateDraft("roofSlopeAlphaDeg", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="cbOverrideInput">
              Basic Snow Load Factor Cb Override (Optional)
            </label>
            <input
              id="cbOverrideInput"
              type="text"
              className={styles.input}
              placeholder="Auto-calculated from lc"
              value={drafts.basicSnowLoadFactorCb}
              onChange={(e) => updateDraft("basicSnowLoadFactorCb", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="evalXInput">
              Evaluation Distance x from Step/Obstruction (m)
            </label>
            <input
              id="evalXInput"
              type="text"
              className={styles.input}
              value={drafts.evaluationDistanceXM}
              onChange={(e) => updateDraft("evaluationDistanceXM", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 3. Geometry Parameters By Mode */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>
          2. {mode === "OBSTRUCTION" ? "Obstruction Dimensions" : "Multi-Level Roof & Canopy Geometry"}
        </h2>
        <div className={styles.fieldGrid}>
          {mode === "OBSTRUCTION" ? (
            <>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="obsHeightInput">
                  Obstruction Height h (m)
                </label>
                <input
                  id="obsHeightInput"
                  type="text"
                  className={styles.input}
                  value={drafts.obstructionHeightHM}
                  onChange={(e) => updateDraft("obstructionHeightHM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="obsWidthInput">
                  Obstruction Width b (m)
                </label>
                <input
                  id="obsWidthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.obstructionWidthBM}
                  onChange={(e) => updateDraft("obstructionWidthBM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="roofWidthInput">
                  Roof Shorter Dimension w (m)
                </label>
                <input
                  id="roofWidthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.roofShorterDimensionWM}
                  onChange={(e) => updateDraft("roofShorterDimensionWM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="roofLengthInput">
                  Roof Longer Dimension l (m)
                </label>
                <input
                  id="roofLengthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.roofLongerDimensionLM}
                  onChange={(e) => updateDraft("roofLongerDimensionLM", e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="stepHeightInput">
                  Step Height h (m)
                </label>
                <input
                  id="stepHeightInput"
                  type="text"
                  className={styles.input}
                  value={drafts.stepHeightHM}
                  onChange={(e) => updateDraft("stepHeightHM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="upperParapetInput">
                  Upper Roof Parapet Height hp (m)
                </label>
                <input
                  id="upperParapetInput"
                  type="text"
                  className={styles.input}
                  value={drafts.upperRoofParapetHeightHpM}
                  onChange={(e) => updateDraft("upperRoofParapetHeightHpM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="upperWidthInput">
                  Upper Roof Shorter Dim w (m)
                </label>
                <input
                  id="upperWidthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.upperRoofShorterDimensionWM}
                  onChange={(e) => updateDraft("upperRoofShorterDimensionWM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="upperLengthInput">
                  Upper Roof Longer Dim l (m)
                </label>
                <input
                  id="upperLengthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.upperRoofLongerDimensionLM}
                  onChange={(e) => updateDraft("upperRoofLongerDimensionLM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="lowerWidthInput">
                  Lower Roof Shorter Dim w (m)
                </label>
                <input
                  id="lowerWidthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.lowerRoofShorterDimensionWM}
                  onChange={(e) => updateDraft("lowerRoofShorterDimensionWM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="lowerLengthInput">
                  Lower Roof Longer Dim l (m)
                </label>
                <input
                  id="lowerLengthInput"
                  type="text"
                  className={styles.input}
                  value={drafts.lowerRoofLongerDimensionLM}
                  onChange={(e) => updateDraft("lowerRoofLongerDimensionLM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="upperSlopeInput">
                  Upper Roof Slope αu (deg)
                </label>
                <input
                  id="upperSlopeInput"
                  type="text"
                  className={styles.input}
                  value={drafts.upperRoofSlopeAlphaDeg}
                  onChange={(e) => updateDraft("upperRoofSlopeAlphaDeg", e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {output.error && (
        <div className={styles.card}>
          <div className={styles.statusFail}>Calculation Error: {output.error}</div>
        </div>
      )}

      {result && svgView && (
        <>
          {/* 4. Dynamic Interactive SVG Diagram */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>3. Dynamic Snow Drift Profile &amp; Geometry</h2>
            <div className={styles.diagramWrapper}>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 400 240"
                width="100%"
                height="240"
                aria-label="Roof Snow Drift Cross-Section Profile"
              >
                {/* Background */}
                <rect width="400" height="240" fill="#0f172a" rx="6" />

                {svgView.isObstruction ? (
                  <>
                    {/* Continuous roof deck */}
                    <rect x={svgView.roofX} y={svgView.groundY} width={svgView.roofW} height="12" fill="#334155" />

                    {/* Obstruction block */}
                    <rect
                      x={svgView.obsX}
                      y={svgView.obsY}
                      width={svgView.obsW}
                      height={svgView.obsH}
                      fill="#1e293b"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                    <text
                      x={svgView.obsX + svgView.obsW / 2}
                      y={svgView.obsY + svgView.obsH / 2 + 4}
                      fill="#38bdf8"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      Unit
                    </text>

                    {/* Snow Profile (Uniform base + Triangular drift) */}
                    {/* Leeward drift to right */}
                    <polygon
                      points={`${svgView.obsX + svgView.obsW},${svgView.groundY} ${svgView.obsX + svgView.obsW},${svgView.obsY + 8} ${svgView.obsX + svgView.obsW + svgView.driftW},${svgView.groundY - 18} ${svgView.roofX + svgView.roofW},${svgView.groundY - 18} ${svgView.roofX + svgView.roofW},${svgView.groundY}`}
                      fill="#38bdf8"
                      fillOpacity="0.25"
                      stroke="#0284c7"
                    />
                    <polygon
                      points={`${svgView.obsX + svgView.obsW},${svgView.groundY - 18} ${svgView.obsX + svgView.obsW},${svgView.obsY + 8} ${svgView.obsX + svgView.obsW + svgView.driftW},${svgView.groundY - 18}`}
                      fill="#0284c7"
                      fillOpacity="0.35"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                    />

                    {/* Peak load indicator */}
                    <text
                      x={svgView.obsX + svgView.obsW + 6}
                      y={svgView.obsY - 4}
                      fill="#f8fafc"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      Peak S={result.peakSnowLoadUlsKpa.toFixed(2)} kPa
                    </text>

                    {/* Drift length label */}
                    <line
                      x1={svgView.obsX + svgView.obsW}
                      y1={svgView.groundY + 18}
                      x2={svgView.obsX + svgView.obsW + svgView.driftW}
                      y2={svgView.groundY + 18}
                      stroke="#38bdf8"
                      strokeWidth="1"
                    />
                    <text
                      x={svgView.obsX + svgView.obsW + svgView.driftW / 2}
                      y={svgView.groundY + 30}
                      fill="#38bdf8"
                      fontSize="9"
                      textAnchor="middle"
                    >
                      xd = {result.driftLengthXdM.toFixed(2)} m
                    </text>
                  </>
                ) : (
                  <>
                    {/* Upper roof deck */}
                    <rect x="20" y={svgView.upperRoofY} width={svgView.wallX - 20} height="12" fill="#334155" />
                    {/* Step wall */}
                    <rect x={svgView.wallX - 10} y={svgView.upperRoofY} width="10" height={svgView.stepH + 12} fill="#1e293b" stroke="#64748b" />
                    {/* Lower roof deck / canopy */}
                    <rect x={svgView.wallX} y={svgView.groundY} width={svgView.roofX + svgView.roofW - svgView.wallX} height="12" fill="#334155" />

                    {/* Snow on lower roof */}
                    <polygon
                      points={`${svgView.wallX},${svgView.groundY} ${svgView.wallX},${svgView.upperRoofY + 10} ${svgView.wallX + svgView.driftW},${svgView.groundY - 18} ${svgView.roofX + svgView.roofW},${svgView.groundY - 18} ${svgView.roofX + svgView.roofW},${svgView.groundY}`}
                      fill="#38bdf8"
                      fillOpacity="0.25"
                      stroke="#0284c7"
                    />
                    <polygon
                      points={`${svgView.wallX},${svgView.groundY - 18} ${svgView.wallX},${svgView.upperRoofY + 10} ${svgView.wallX + svgView.driftW},${svgView.groundY - 18}`}
                      fill="#0284c7"
                      fillOpacity="0.35"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                    />

                    {/* Dimension lines */}
                    <line x1={svgView.wallX - 25} y1={svgView.upperRoofY} x2={svgView.wallX - 25} y2={svgView.groundY} stroke="#f59e0b" strokeWidth="1" />
                    <text x={svgView.wallX - 30} y={svgView.upperRoofY + svgView.stepH / 2} fill="#f59e0b" fontSize="9" textAnchor="end">
                      h={result.heightHM.toFixed(2)}m
                    </text>

                    <line x1={svgView.wallX} y1={svgView.groundY + 18} x2={svgView.wallX + svgView.driftW} y2={svgView.groundY + 18} stroke="#38bdf8" strokeWidth="1" />
                    <text x={svgView.wallX + svgView.driftW / 2} y={svgView.groundY + 30} fill="#38bdf8" fontSize="9" textAnchor="middle">
                      xd = {result.driftLengthXdM.toFixed(2)} m
                    </text>

                    {/* Peak load text */}
                    <text x={svgView.wallX + 8} y={svgView.upperRoofY + 4} fill="#f8fafc" fontSize="9" fontWeight="bold">
                      Peak S={result.peakSnowLoadUlsKpa.toFixed(2)} kPa
                    </text>
                  </>
                )}
              </svg>
            </div>
          </div>

          {/* 5. Key Metrics Summary Grid */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>4. Governing Engineering Output Summary</h2>
            <div className={styles.metricGrid}>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Peak Load at Step / Obstruction (ULS)</div>
                <div className={styles.metricValue}>{result.peakSnowLoadUlsKpa.toFixed(3)} kPa</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Peak Load at Step / Obstruction (SLS)</div>
                <div className={styles.metricValue}>{result.peakSnowLoadSlsKpa.toFixed(3)} kPa</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Uniform Base Snow Load (ULS)</div>
                <div className={styles.metricValue}>{result.uniformSnowLoadUlsKpa.toFixed(3)} kPa</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Additional Snow Load (ASL Surcharge)</div>
                <div className={styles.metricValue}>{result.additionalSnowLoadAslKpa.toFixed(3)} kPa</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Drift Extent Length (xd)</div>
                <div className={styles.metricValue}>{result.driftLengthXdM.toFixed(2)} m</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Peak Accumulation Factor Ca(0)</div>
                <div className={styles.metricValue}>{result.peakAccumulationFactorCa0.toFixed(4)}</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Load at Distance x = {result.evaluationDistanceXM} m (ULS)</div>
                <div className={styles.metricValue}>{result.snowLoadAtXUlsKpa.toFixed(3)} kPa</div>
              </div>

              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Clearance h&apos; / Aerodynamic Shadow 10h&apos;</div>
                <div className={styles.metricValue}>
                  {result.clearanceHeightHPrimeM.toFixed(2)} m / {result.aerodynamicShadowTenHPrimeM.toFixed(2)} m
                </div>
              </div>
            </div>
          </div>

          {/* 6. Detailed Engineering Results Table */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>5. Complete Code Parameters &amp; Calculation Breakdown</h2>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Parameter Description</th>
                    <th>Symbol</th>
                    <th>Value</th>
                    <th>Unit</th>
                    <th>NBCC 2005 Basis / Formula</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Drift Applicability Status</td>
                    <td>—</td>
                    <td>{result.driftApplicable ? "APPLICABLE" : "EXEMPT"}</td>
                    <td>—</td>
                    <td>{result.driftApplicabilityReason}</td>
                  </tr>
                  <tr>
                    <td>Specified Ground Snow Load</td>
                    <td>Ss</td>
                    <td>{result.groundSnowLoadSsKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Appendix C 1-in-50 year ground snow</td>
                  </tr>
                  <tr>
                    <td>Specified Rain Load</td>
                    <td>Sr</td>
                    <td>{result.associatedRainLoadSrKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Appendix C 1-in-50 year rain (capped by basic snow)</td>
                  </tr>
                  <tr>
                    <td>Snow Density / Unit Weight</td>
                    <td>γ</td>
                    <td>{result.snowDensityGammaKnM3.toFixed(2)}</td>
                    <td>kN/m³</td>
                    <td>Commentary G Para 34 density assumption</td>
                  </tr>
                  <tr>
                    <td>Basic Roof Snow Load Factor</td>
                    <td>Cb</td>
                    <td>{result.basicSnowLoadFactorCb.toFixed(4)}</td>
                    <td>—</td>
                    <td>Cl. 4.1.6.2.(2): Cb = 1 - (30/lc)² for lc &gt; 70m</td>
                  </tr>
                  <tr>
                    <td>Wind Exposure Factor</td>
                    <td>Cw</td>
                    <td>{result.windExposureCw.toFixed(2)}</td>
                    <td>—</td>
                    <td>Cl. 4.1.6.2.(3) wind exposure factor</td>
                  </tr>
                  <tr>
                    <td>Slope Factor</td>
                    <td>Cs</td>
                    <td>{result.slopeFactorCs.toFixed(2)}</td>
                    <td>—</td>
                    <td>Cl. 4.1.6.2.(3) / Comm G slope reduction</td>
                  </tr>
                  <tr>
                    <td>Characteristic Roof Length</td>
                    <td>lc</td>
                    <td>{result.characteristicLengthLcM.toFixed(3)}</td>
                    <td>m</td>
                    <td>lc = 2w - w²/l</td>
                  </tr>
                  {result.mode === "LOWER_LEVEL_CANOPY" && (
                    <>
                      <tr>
                        <td>Upper Roof Characteristic Length</td>
                        <td>lcu</td>
                        <td>{result.upperRoofCharacteristicLengthLcuM?.toFixed(3)}</td>
                        <td>m</td>
                        <td>lcu = 2wu - wu²/lu</td>
                      </tr>
                      <tr>
                        <td>Upper Roof Supply Factor</td>
                        <td>F</td>
                        <td>{result.upperRoofSupplyFactorF?.toFixed(3)}</td>
                        <td>—</td>
                        <td>F = 0.35·√[γ·lcu/Ss - 6(γ·hp/Ss)²] + Cb (2 to 5)</td>
                      </tr>
                      <tr>
                        <td>Ca(0) Step Capacity Limit</td>
                        <td>γh / (Cb·Ss)</td>
                        <td>{result.ca0CapacityLimit?.toFixed(4)}</td>
                        <td>—</td>
                        <td>Step height accumulation capacity</td>
                      </tr>
                      <tr>
                        <td>Ca(0) Upper Supply Limit</td>
                        <td>F / Cb</td>
                        <td>{result.ca0SupplyLimit?.toFixed(4)}</td>
                        <td>—</td>
                        <td>Upper roof drift feed supply</td>
                      </tr>
                    </>
                  )}
                  <tr>
                    <td>Governing Peak Ca(0)</td>
                    <td>Ca(0)</td>
                    <td>{result.peakAccumulationFactorCa0.toFixed(4)}</td>
                    <td>—</td>
                    <td>Peak accumulation factor at step/obstruction</td>
                  </tr>
                  <tr>
                    <td>Governing Drift Extent</td>
                    <td>xd</td>
                    <td>{result.driftLengthXdM.toFixed(3)}</td>
                    <td>m</td>
                    <td>{result.mode === "OBSTRUCTION" ? "xd = 2h (3m to 9m)" : "xd = min(xd1, xd2)"}</td>
                  </tr>
                  <tr>
                    <td>Clearance Above Uniform Snow</td>
                    <td>h&apos;</td>
                    <td>{result.clearanceHeightHPrimeM.toFixed(3)}</td>
                    <td>m</td>
                    <td>h&apos; = h - (Cb·Cw·Ss / γ)</td>
                  </tr>
                  <tr>
                    <td>Aerodynamic Shadow Extent</td>
                    <td>10h&apos;</td>
                    <td>{result.aerodynamicShadowTenHPrimeM.toFixed(3)}</td>
                    <td>m</td>
                    <td>Downwind shadow zone 10h&apos;</td>
                  </tr>
                  <tr>
                    <td>Uniform Snow Load (ULS)</td>
                    <td>Su,ULS</td>
                    <td>{result.uniformSnowLoadUlsKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Is·[Ss·(Cb·Cw·Cs) + Sr]</td>
                  </tr>
                  <tr>
                    <td>Peak Drift Load (ULS)</td>
                    <td>S(0),ULS</td>
                    <td>{result.peakSnowLoadUlsKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Is·[Ss·(Cb·Cw·Cs·Ca(0)) + Sr]</td>
                  </tr>
                  <tr>
                    <td>Additional Snow Load Surcharge</td>
                    <td>ASL</td>
                    <td>{result.additionalSnowLoadAslKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Peak ULS Load - Uniform ULS Load</td>
                  </tr>
                  <tr>
                    <td>Evaluated Accumulation at x = {result.evaluationDistanceXM} m</td>
                    <td>Ca(x)</td>
                    <td>{result.accumulationFactorAtX.toFixed(4)}</td>
                    <td>—</td>
                    <td>Linear interpolation: Ca(0) - (Ca(0)-1)(x/xd)</td>
                  </tr>
                  <tr>
                    <td>Evaluated Snow Load at x (ULS)</td>
                    <td>S(x),ULS</td>
                    <td>{result.snowLoadAtXUlsKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>Is·[Ss·(Cb·Cw·Cs·Ca(x)) + Sr]</td>
                  </tr>
                  <tr>
                    <td>Evaluated Snow Load at x (SLS)</td>
                    <td>S(x),SLS</td>
                    <td>{result.snowLoadAtXSlsKpa.toFixed(3)}</td>
                    <td>kPa</td>
                    <td>0.9·[Ss·(Cb·Cw·Cs·Ca(x)) + Sr]</td>
                  </tr>
                  <tr>
                    <td>Sliding Snow Evaluation</td>
                    <td>—</td>
                    <td>{result.slidingSnowApplicable ? "APPLIES" : "NOT APPLICABLE"}</td>
                    <td>—</td>
                    <td>{result.slidingSnowNote}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
