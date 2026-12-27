"use client";

import { useMemo, useState } from "react";
import {
  calculateSteelTeeProperties,
  STEEL_TEE_BENCHMARKS,
  type SteelTeeInput,
} from "@/lib/linkoteq-modules/steel-tee-section-properties";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "flangeWidthBMm"
  | "flangeThicknessTMm"
  | "totalDepthDMm"
  | "webThicknessWMm"
  | "yieldStrengthFyMpa";

function toDraft(src: SteelTeeInput): Record<ScalarDraftKey, string> {
  return {
    flangeWidthBMm: String(src.flangeWidthBMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    totalDepthDMm: String(src.totalDepthDMm),
    webThicknessWMm: String(src.webThicknessWMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa ?? 300),
  };
}

export default function SteelTeeSectionPropertiesWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>("BM1");
  const [designation, setDesignation] = useState<string>("T 120x8 / 440x5 (BM1)");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(STEEL_TEE_BENCHMARKS[0].input),
  );

  const applyBenchmark = (bmId: string) => {
    const bm = STEEL_TEE_BENCHMARKS.find((b) => b.benchmarkId === bmId);
    if (!bm) return;
    setSelectedBenchmarkId(bmId);
    setDesignation(bm.input.designation ?? `Benchmark ${bmId}`);
    setDrafts(toDraft(bm.input));
  };

  const updateDraft = (key: ScalarDraftKey, val: string) => {
    setDrafts((prev) => ({ ...prev, [key]: normalizeNumericDraft(val) }));
  };

  const calculationInput = useMemo<SteelTeeInput>(() => {
    const parse = (k: ScalarDraftKey, def: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : def;
    };
    return {
      designation,
      flangeWidthBMm: parse("flangeWidthBMm", 120),
      flangeThicknessTMm: parse("flangeThicknessTMm", 8),
      totalDepthDMm: parse("totalDepthDMm", 440),
      webThicknessWMm: parse("webThicknessWMm", 5),
      yieldStrengthFyMpa: parse("yieldStrengthFyMpa", 300),
    };
  }, [drafts, designation]);

  const output = useMemo(() => {
    try {
      return { data: calculateSteelTeeProperties(calculationInput), error: null };
    } catch (err) {
      return { data: null, error: (err as Error).message };
    }
  }, [calculationInput]);

  const result = output.data;

  // Compute dynamic SVG parameters
  const svgView = useMemo(() => {
    if (!result) return null;
    const { flangeWidthBMm: b, flangeThicknessTMm: t, totalDepthDMm: d, webThicknessWMm: w } = result;
    const maxDim = Math.max(b, d);
    const scale = 240 / (maxDim > 0 ? maxDim : 1);
    const drawB = Math.max(b * scale, 20);
    const drawT = Math.max(t * scale, 6);
    const drawD = Math.max(d * scale, 30);
    const drawW = Math.max(w * scale, 4);

    const centerX = 200;
    const topY = 40;
    const flangeX = centerX - drawB / 2;
    const flangeY = topY;
    const stemX = centerX - drawW / 2;
    const stemY = topY + drawT;
    const stemH = drawD - drawT;
    const bottomY = topY + drawD;

    // ENA distance from bottom
    const enaY = bottomY - result.elasticNeutralAxisYMm * scale;
    // PNA distance from bottom
    const pnaY = bottomY - result.plasticNeutralAxisXPrimeMm * scale;

    return {
      flangeX,
      flangeY,
      drawB,
      drawT,
      stemX,
      stemY,
      drawW,
      stemH,
      bottomY,
      centerX,
      enaY,
      pnaY,
      b,
      t,
      d,
      w,
    };
  }, [result]);

  return (
    <div className={styles.container}>
      {/* Benchmark Presets Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Workbook Benchmarks:</span>
        {STEEL_TEE_BENCHMARKS.map((bm) => (
          <button
            key={bm.benchmarkId}
            type="button"
            className={selectedBenchmarkId === bm.benchmarkId ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyBenchmark(bm.benchmarkId)}
          >
            {bm.benchmarkId}: {bm.mark}
          </button>
        ))}
      </div>

      {/* Main Inputs & Configuration */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>1. Tee Cross-Section Dimensions &amp; Material</h2>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="designationInput">
              Section Mark / Designation
            </label>
            <input
              id="designationInput"
              type="text"
              className={styles.input}
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="yieldStrengthInput">
              Steel Yield Strength Fy (MPa)
            </label>
            <input
              id="yieldStrengthInput"
              type="text"
              className={styles.input}
              value={drafts.yieldStrengthFyMpa}
              onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="flangeWidthInput">
              Flange Width b (mm)
            </label>
            <input
              id="flangeWidthInput"
              type="text"
              className={styles.input}
              value={drafts.flangeWidthBMm}
              onChange={(e) => updateDraft("flangeWidthBMm", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="flangeThicknessInput">
              Flange Thickness t (mm)
            </label>
            <input
              id="flangeThicknessInput"
              type="text"
              className={styles.input}
              value={drafts.flangeThicknessTMm}
              onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="totalDepthInput">
              Total Depth d (mm)
            </label>
            <input
              id="totalDepthInput"
              type="text"
              className={styles.input}
              value={drafts.totalDepthDMm}
              onChange={(e) => updateDraft("totalDepthDMm", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel} htmlFor="webThicknessInput">
              Stem / Web Thickness w (mm)
            </label>
            <input
              id="webThicknessInput"
              type="text"
              className={styles.input}
              value={drafts.webThicknessWMm}
              onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
            />
          </div>
        </div>
      </div>

      {output.error && (
        <div className={styles.card}>
          <div className={styles.statusFail}>Calculation Error: {output.error}</div>
        </div>
      )}

      {result && svgView && (
        <>
          {/* Dynamic Interactive SVG Diagram */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>2. Dynamic Cross-Section &amp; Neutral Axes</h2>
            <div className={styles.diagramWrapper}>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 400 320"
                width="100%"
                height="320"
                aria-label="Steel Tee Section Cross-Section Schematic"
              >
                {/* Background Grid */}
                <rect width="400" height="320" fill="#0f172a" rx="6" />

                {/* Flange plate */}
                <rect
                  x={svgView.flangeX}
                  y={svgView.flangeY}
                  width={svgView.drawB}
                  height={svgView.drawT}
                  fill="#0284c7"
                  fillOpacity="0.35"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />

                {/* Stem plate */}
                <rect
                  x={svgView.stemX}
                  y={svgView.stemY}
                  width={svgView.drawW}
                  height={svgView.stemH}
                  fill="#0284c7"
                  fillOpacity="0.35"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />

                {/* Elastic Neutral Axis (ENA) */}
                <line
                  x1={Math.max(svgView.flangeX - 25, 20)}
                  y1={svgView.enaY}
                  x2={Math.min(svgView.flangeX + svgView.drawB + 25, 380)}
                  y2={svgView.enaY}
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="5,3"
                />
                <text
                  x={Math.min(svgView.flangeX + svgView.drawB + 30, 385)}
                  y={svgView.enaY + 4}
                  fill="#f59e0b"
                  fontSize="10"
                  fontWeight="700"
                >
                  ENA y={result.elasticNeutralAxisYMm.toFixed(1)}
                </text>

                {/* Plastic Neutral Axis (PNA) */}
                <line
                  x1={Math.max(svgView.flangeX - 25, 20)}
                  y1={svgView.pnaY}
                  x2={Math.min(svgView.flangeX + svgView.drawB + 25, 380)}
                  y2={svgView.pnaY}
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="3,3"
                />
                <text
                  x={Math.max(svgView.flangeX - 30, 10)}
                  y={svgView.pnaY + 4}
                  fill="#10b981"
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="end"
                >
                  PNA x&apos;={result.plasticNeutralAxisXPrimeMm.toFixed(1)}
                </text>

                {/* Dimension annotations */}
                <text
                  x={svgView.centerX}
                  y={svgView.flangeY - 10}
                  fill="#94a3b8"
                  fontSize="11"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  b = {svgView.b} mm
                </text>
                <text
                  x={svgView.flangeX + svgView.drawB + 15}
                  y={svgView.flangeY + svgView.drawT / 2 + 4}
                  fill="#94a3b8"
                  fontSize="10"
                >
                  t = {svgView.t} mm
                </text>
                <text
                  x={svgView.stemX + svgView.drawW + 8}
                  y={svgView.stemY + svgView.stemH / 2}
                  fill="#94a3b8"
                  fontSize="10"
                >
                  d - t = {result.dMinusTMm.toFixed(1)} mm
                </text>
                <text
                  x={svgView.centerX}
                  y={svgView.bottomY + 16}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="middle"
                >
                  w = {svgView.w} mm · Total d = {svgView.d} mm
                </text>
              </svg>
            </div>
          </div>

          {/* Key Engineering KPIs */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>3. Key Cross-Sectional KPIs</h2>
            <div className={styles.metricGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Cross-Section Area (A)</span>
                <span className={styles.metricValue}>{result.areaMm2.toLocaleString()} mm²</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Nominal Linear Weight</span>
                <span className={styles.metricValue}>
                  {result.linearWeightKnM.toFixed(4)} kN/m ({result.linearWeightKgM.toFixed(2)} kg/m)
                </span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>CAN/CSA S16 Classification</span>
                <span className={styles.metricValue}>Class {result.governingClass}</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Plastic Modulus (Zx)</span>
                <span className={styles.metricValue}>{result.plasticSectionModulusZx10e3Mm3.toFixed(2)} × 10³ mm³</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Factored Flexural Resistance (Mrx)</span>
                <span className={styles.metricValue}>{result.factoredFlexuralResistanceMrxKnm.toFixed(2)} kN·m</span>
              </div>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>Warping Constant (Cw)</span>
                <span className={styles.metricValue}>{result.warpingConstantCw10e6Mm6.toFixed(3)} × 10⁶ mm⁶</span>
              </div>
            </div>
          </div>

          {/* Detailed Property Tables */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>4. Elastic, Plastic &amp; Torsional Properties Table</h2>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Property Name</th>
                    <th>Symbol</th>
                    <th>Calculated Value</th>
                    <th>Unit</th>
                    <th>Description &amp; Governing Formulation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Elastic Neutral Axis</td>
                    <td>y</td>
                    <td>{result.elasticNeutralAxisYMm.toFixed(4)}</td>
                    <td>mm</td>
                    <td>Distance from bottom tip of stem to elastic centroid</td>
                  </tr>
                  <tr>
                    <td>Top Fiber Distance</td>
                    <td>y_top</td>
                    <td>{result.distanceYTopMm.toFixed(4)}</td>
                    <td>mm</td>
                    <td>Distance from neutral axis to outer face of flange (d - y)</td>
                  </tr>
                  <tr>
                    <td>Major Moment of Inertia</td>
                    <td>Ix</td>
                    <td>{result.momentOfInertiaIx10e6Mm4.toFixed(4)}</td>
                    <td>10⁶ mm⁴</td>
                    <td>Parallel axis inertia about horizontal centroidal axis</td>
                  </tr>
                  <tr>
                    <td>Top Section Modulus</td>
                    <td>Sxt</td>
                    <td>{result.sectionModulusSxt10e3Mm3.toFixed(4)}</td>
                    <td>10³ mm³</td>
                    <td>Elastic section modulus at top flange fiber (Ix / y_top)</td>
                  </tr>
                  <tr>
                    <td>Bottom Section Modulus</td>
                    <td>Sxb</td>
                    <td>{result.sectionModulusSxb10e3Mm3.toFixed(4)}</td>
                    <td>10³ mm³</td>
                    <td>Elastic section modulus at bottom stem tip (Ix / y)</td>
                  </tr>
                  <tr>
                    <td>Major Radius of Gyration</td>
                    <td>rx</td>
                    <td>{result.radiusOfGyrationRxMm.toFixed(2)}</td>
                    <td>mm</td>
                    <td>√(Ix / A)</td>
                  </tr>
                  <tr>
                    <td>Plastic Neutral Axis</td>
                    <td>x&apos;</td>
                    <td>{result.plasticNeutralAxisXPrimeMm.toFixed(4)}</td>
                    <td>mm</td>
                    <td>Equal area neutral axis from bottom of stem ({result.pnaLocation})</td>
                  </tr>
                  <tr>
                    <td>Major Plastic Modulus</td>
                    <td>Zx</td>
                    <td>{result.plasticSectionModulusZx10e3Mm3.toFixed(4)}</td>
                    <td>10³ mm³</td>
                    <td>First moment of area about plastic neutral axis</td>
                  </tr>
                  <tr>
                    <td>Minor Moment of Inertia</td>
                    <td>Iy</td>
                    <td>{result.momentOfInertiaIy10e6Mm4.toFixed(4)}</td>
                    <td>10⁶ mm⁴</td>
                    <td>Inertia about vertical stem centerline of symmetry</td>
                  </tr>
                  <tr>
                    <td>Minor Section Modulus</td>
                    <td>Sy</td>
                    <td>{result.sectionModulusSy10e3Mm3.toFixed(4)}</td>
                    <td>10³ mm³</td>
                    <td>Elastic section modulus about minor axis (2 · Iy / b)</td>
                  </tr>
                  <tr>
                    <td>Minor Radius of Gyration</td>
                    <td>ry</td>
                    <td>{result.radiusOfGyrationRyMm.toFixed(2)}</td>
                    <td>mm</td>
                    <td>√(Iy / A)</td>
                  </tr>
                  <tr>
                    <td>Minor Plastic Modulus</td>
                    <td>Zy</td>
                    <td>{result.plasticSectionModulusZy10e3Mm3.toFixed(4)}</td>
                    <td>10³ mm³</td>
                    <td>t·b²/4 + (d-t)·w²/4</td>
                  </tr>
                  <tr>
                    <td>Torsional Constant</td>
                    <td>J</td>
                    <td>{result.torsionalConstantJ10e3Mm4.toFixed(4)}</td>
                    <td>10³ mm⁴</td>
                    <td>St. Venant torsional constant for open thin-walled tee</td>
                  </tr>
                  <tr>
                    <td>Warping Constant</td>
                    <td>Cw</td>
                    <td>{result.warpingConstantCw10e6Mm6.toFixed(4)}</td>
                    <td>10⁶ mm⁶</td>
                    <td>Halcrow Yolles open thin-walled warping constant</td>
                  </tr>
                  <tr>
                    <td>Flange Slenderness</td>
                    <td>bel / t</td>
                    <td>{result.flangeWidthToThicknessRatio.toFixed(2)}</td>
                    <td>—</td>
                    <td>
                      Class {result.flangeClass} (Limit: Cl 1 ≤ {result.flangeClass1Limit.toFixed(1)}, Cl 2 ≤{" "}
                      {result.flangeClass2Limit.toFixed(1)}, Cl 3 ≤ {result.flangeClass3Limit.toFixed(1)})
                    </td>
                  </tr>
                  <tr>
                    <td>Stem Slenderness</td>
                    <td>(d - t) / w</td>
                    <td>{result.stemDepthToThicknessRatio.toFixed(2)}</td>
                    <td>—</td>
                    <td>
                      Class {result.stemClass} (Limit: Cl 1 ≤ {result.stemClass1Limit.toFixed(1)}, Cl 2 ≤{" "}
                      {result.stemClass2Limit.toFixed(1)}, Cl 3 ≤ {result.stemClass3Limit.toFixed(1)})
                    </td>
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
