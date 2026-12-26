"use client";

import { useMemo, useState } from "react";
import {
  calculateAsymmetricSteelISection,
  ASYMMETRIC_STEEL_PRESETS,
  type AsymmetricSteelISectionInput,
} from "@/lib/linkoteq-modules/asymmetric-steel-i-section-properties";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "b1Mm"
  | "t1Mm"
  | "b2Mm"
  | "t2Mm"
  | "wMm"
  | "hMm"
  | "yieldStrengthFyMpa";

function toDraft(src: AsymmetricSteelISectionInput): Record<ScalarDraftKey, string> {
  return {
    b1Mm: String(src.b1Mm),
    t1Mm: String(src.t1Mm),
    b2Mm: String(src.b2Mm),
    t2Mm: String(src.t2Mm),
    wMm: String(src.wMm),
    hMm: String(src.hMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa),
  };
}

export default function AsymmetricSteelISectionWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-1");
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(ASYMMETRIC_STEEL_PRESETS["workbook-benchmark-1"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = ASYMMETRIC_STEEL_PRESETS[presetKey];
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

  const calculationInput: AsymmetricSteelISectionInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };

    return {
      b1Mm: parse("b1Mm", 220),
      t1Mm: parse("t1Mm", 24),
      b2Mm: parse("b2Mm", 180),
      t2Mm: parse("t2Mm", 20),
      wMm: parse("wMm", 15),
      hMm: parse("hMm", 500),
      yieldStrengthFyMpa: parse("yieldStrengthFyMpa", 300),
      resistanceFactorPhi: 0.90,
    };
  }, [drafts]);

  const output = useMemo(() => {
    try {
      return calculateAsymmetricSteelISection(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Scaled SVG parameters
  const svgMetrics = useMemo(() => {
    if (!output) return null;
    const { b1Mm, t1Mm, b2Mm, t2Mm, wMm, hMm } = output.inputs;
    const d = output.totalDepthDMm;
    const maxB = Math.max(b1Mm, b2Mm, 100);

    const targetH = 260;
    const targetW = 280;
    const scale = Math.min(targetH / d, targetW / maxB, 0.6);

    const cx = 200;
    const topY = 40;

    const b1Px = b1Mm * scale;
    const t1Px = Math.max(t1Mm * scale, 4);
    const b2Px = b2Mm * scale;
    const t2Px = Math.max(t2Mm * scale, 4);
    const wPx = Math.max(wMm * scale, 3);
    const hPx = Math.max(hMm * scale, 20);

    const topFlangeY = topY;
    const webY = topFlangeY + t1Px;
    const botFlangeY = webY + hPx;
    const totalHeightPx = t1Px + hPx + t2Px;

    // Neutral axes and shear center positions in px
    const enaYPx = botFlangeY + t2Px - output.distFromBotToEnaY1Mm * scale;
    const pnaYPx = botFlangeY + t2Px - output.distFromBotToPnaMm * scale;
    const scYPx = botFlangeY + t2Px - output.shearCenterHeightFromBotYscMm * scale;

    return {
      cx,
      b1Px,
      t1Px,
      b2Px,
      t2Px,
      wPx,
      hPx,
      topFlangeY,
      webY,
      botFlangeY,
      totalHeightPx,
      enaYPx,
      pnaYPx,
      scYPx,
    };
  }, [output]);

  return (
    <div className={styles.container}>
      {/* Preset Toolbar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks:</span>
        <button
          type="button"
          className={selectedPresetId === "workbook-benchmark-1" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("workbook-benchmark-1")}
        >
          Halcrow Yolles Benchmark 1 (W530x138 mod)
        </button>
        <button
          type="button"
          className={selectedPresetId === "workbook-benchmark-2" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("workbook-benchmark-2")}
        >
          Halcrow Yolles Benchmark 2 (W360 Crane Cap)
        </button>
        <button
          type="button"
          className={selectedPresetId === "crane-runway-girder" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("crane-runway-girder")}
        >
          Crane Runway Girder (Wide Top)
        </button>
        <button
          type="button"
          className={selectedPresetId === "monorail-hoist-beam" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("monorail-hoist-beam")}
        >
          Monorail Hoist Track (Wide Bot)
        </button>
        <button
          type="button"
          className={selectedPresetId === "symmetric-w530x138" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("symmetric-w530x138")}
        >
          Symmetric Reference Profile
        </button>
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Form Controls */}
        <div className={styles.inputPanel}>
          <div className={styles.panelTitle}>Cross-Section Geometry &amp; Steel Grade</div>

          {/* Top Flange Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Top Flange (Flange 1)</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="b1Mm">
                  Top Flange Width b1
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="b1Mm"
                    type="number"
                    step="1"
                    min="10"
                    className={styles.input}
                    value={drafts.b1Mm}
                    onChange={(e) => updateDraft("b1Mm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="t1Mm">
                  Top Flange Thickness t1
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="t1Mm"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.t1Mm}
                    onChange={(e) => updateDraft("t1Mm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Web Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Web Plate</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="wMm">
                  Web Thickness w
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="wMm"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.wMm}
                    onChange={(e) => updateDraft("wMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="hMm">
                  Web Clear Height h
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="hMm"
                    type="number"
                    step="1"
                    min="20"
                    className={styles.input}
                    value={drafts.hMm}
                    onChange={(e) => updateDraft("hMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Flange Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Bottom Flange (Flange 2)</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="b2Mm">
                  Bottom Flange Width b2
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="b2Mm"
                    type="number"
                    step="1"
                    min="10"
                    className={styles.input}
                    value={drafts.b2Mm}
                    onChange={(e) => updateDraft("b2Mm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="t2Mm">
                  Bottom Flange Thickness t2
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="t2Mm"
                    type="number"
                    step="0.5"
                    min="1"
                    className={styles.input}
                    value={drafts.t2Mm}
                    onChange={(e) => updateDraft("t2Mm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Material & Resistance Factors */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Material Strength &amp; Design Code</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="yieldStrengthFyMpa">
                  Yield Strength Fy
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="yieldStrengthFyMpa"
                    type="number"
                    step="5"
                    min="100"
                    max="1000"
                    className={styles.input}
                    value={drafts.yieldStrengthFyMpa}
                    onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>MPa</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="codeStandard">
                  Governing Steel Standard
                </label>
                <select id="codeStandard" className={styles.select} disabled value="S16">
                  <option value="S16">CAN/CSA S16-01 / S16:19 (φ = 0.90)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Results & Diagrams */}
        <div className={styles.inputPanel}>
          <div className={styles.panelTitle}>Section Geometry &amp; Neutral Axes Diagram</div>

          {/* Dynamic Interactive SVG Diagram */}
          {svgMetrics && output && (
            <div className={styles.diagramWrapper}>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 400 340"
                width="100%"
                height="280"
                role="img"
                aria-label="Dimensioned Asymmetric I-Section Cross-Section Diagram"
              >
                <defs>
                  <linearGradient id="secSteelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#0284c7" />
                    <stop offset="100%" stop-color="#38bdf8" />
                  </linearGradient>
                </defs>

                {/* Background grid */}
                <rect width="400" height="340" fill="#0f172a" rx="6" />

                {/* Top Flange */}
                <rect
                  x={svgMetrics.cx - svgMetrics.b1Px / 2}
                  y={svgMetrics.topFlangeY}
                  width={svgMetrics.b1Px}
                  height={svgMetrics.t1Px}
                  fill="url(#secSteelGrad)"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                />

                {/* Web */}
                <rect
                  x={svgMetrics.cx - svgMetrics.wPx / 2}
                  y={svgMetrics.webY}
                  width={svgMetrics.wPx}
                  height={svgMetrics.hPx}
                  fill="url(#secSteelGrad)"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                />

                {/* Bottom Flange */}
                <rect
                  x={svgMetrics.cx - svgMetrics.b2Px / 2}
                  y={svgMetrics.botFlangeY}
                  width={svgMetrics.b2Px}
                  height={svgMetrics.t2Px}
                  fill="url(#secSteelGrad)"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                />

                {/* Dimension Callouts: Top Flange */}
                <text
                  x={svgMetrics.cx}
                  y={svgMetrics.topFlangeY - 8}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="system-ui, sans-serif"
                >
                  b1 = {output.inputs.b1Mm} mm
                </text>

                {/* Dimension Callouts: Bottom Flange */}
                <text
                  x={svgMetrics.cx}
                  y={svgMetrics.botFlangeY + svgMetrics.t2Px + 16}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="system-ui, sans-serif"
                >
                  b2 = {output.inputs.b2Mm} mm
                </text>

                {/* Dimension Callouts: Overall Depth d */}
                <line x1="45" y1={svgMetrics.topFlangeY} x2="45" y2={svgMetrics.botFlangeY + svgMetrics.t2Px} stroke="#64748b" strokeWidth="1" />
                <line x1="40" y1={svgMetrics.topFlangeY} x2="50" y2={svgMetrics.topFlangeY} stroke="#64748b" strokeWidth="1" />
                <line x1="40" y1={svgMetrics.botFlangeY + svgMetrics.t2Px} x2="50" y2={svgMetrics.botFlangeY + svgMetrics.t2Px} stroke="#64748b" strokeWidth="1" />
                <text
                  x="38"
                  y={(svgMetrics.topFlangeY + svgMetrics.botFlangeY + svgMetrics.t2Px) / 2}
                  textAnchor="end"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="system-ui, sans-serif"
                >
                  d = {output.totalDepthDMm} mm
                </text>

                {/* Elastic Neutral Axis (ENA) Line */}
                <line
                  x1="70"
                  y1={svgMetrics.enaYPx}
                  x2="330"
                  y2={svgMetrics.enaYPx}
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="5,4"
                />
                <text
                  x="338"
                  y={svgMetrics.enaYPx + 4}
                  fill="#10b981"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="system-ui, sans-serif"
                >
                  ENA: y1={output.distFromBotToEnaY1Mm.toFixed(1)} mm
                </text>

                {/* Plastic Neutral Axis (PNA) Line */}
                <line
                  x1="70"
                  y1={svgMetrics.pnaYPx}
                  x2="330"
                  y2={svgMetrics.pnaYPx}
                  stroke="#c084fc"
                  strokeWidth="1.2"
                  strokeDasharray="2,3"
                />
                <text
                  x="338"
                  y={svgMetrics.pnaYPx + 4}
                  fill="#c084fc"
                  fontSize="9"
                  fontFamily="system-ui, sans-serif"
                >
                  PNA ({output.pnaLocation})
                </text>

                {/* Shear Center Marker */}
                <circle cx={svgMetrics.cx} cy={svgMetrics.scYPx} r="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                <text
                  x={svgMetrics.cx + 8}
                  y={svgMetrics.scYPx + 3}
                  fill="#f59e0b"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="system-ui, sans-serif"
                >
                  SC (yo={output.shearCenterEccentricityYoMm >= 0 ? "+" : ""}{output.shearCenterEccentricityYoMm.toFixed(1)})
                </text>
              </svg>
            </div>
          )}

          {/* Results Summary KPI Grid */}
          <div className={styles.panelTitle}>Section &amp; Flexural Properties</div>
          {output ? (
            <>
              <div className={styles.metricGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Total Area A</div>
                  <div className={styles.metricVal}>
                    {output.totalAreaAMm2.toFixed(0)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    Wt: {output.nominalWeightKnM.toFixed(3)} kN/m ({output.linearMassKgM.toFixed(1)} kg/m)
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Neutral Axis y1 (Bot)</div>
                  <div className={styles.metricVal}>
                    {output.distFromBotToEnaY1Mm.toFixed(1)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>y2 (Top): {output.distFromTopToEnaY2Mm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Major Axis Ix</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIx1E6Mm4.toFixed(1)} <span className={styles.metricUnit}>×10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>rx = {output.radiusOfGyrationRxMm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Section Moduli Sxb / Sxt</div>
                  <div className={styles.metricVal}>
                    {output.sectionModulusBotSxb1E3Mm3.toFixed(0)} / {output.sectionModulusTopSxt1E3Mm3.toFixed(0)}
                  </div>
                  <div className={styles.metricSub}>Unit: 10³ mm³ (Gov: {output.governingElasticModulusSx1E3Mm3.toFixed(0)})</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Minor Axis Iy</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIy1E6Mm4.toFixed(2)} <span className={styles.metricUnit}>×10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>ry = {output.radiusOfGyrationRyMm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Warping Constant Cw</div>
                  <div className={styles.metricVal}>
                    {output.warpingConstantCw1E9Mm6.toFixed(1)} <span className={styles.metricUnit}>×10⁹ mm⁶</span>
                  </div>
                  <div className={styles.metricSub}>J: {output.torsionalConstantJ1E3Mm4.toFixed(1)} ×10³ mm⁴</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Moment Mrx (Bot/Top)</div>
                  <div className={styles.metricVal}>
                    {output.factoredMomentCapacityBotMrxKnm.toFixed(1)} / {output.factoredMomentCapacityTopMrxKnm.toFixed(1)}
                  </div>
                  <div className={styles.metricSub}>kN·m (Gov Elastic: {output.governingElasticMomentCapacityMrxKnm.toFixed(1)})</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Plastic Modulus Zx</div>
                  <div className={styles.metricVal}>
                    {output.plasticModulusZx1E3Mm3.toFixed(0)} <span className={styles.metricUnit}>×10³ mm³</span>
                  </div>
                  <div className={styles.metricSub}>
                    Shape Factor: {output.shapeFactorX.toFixed(2)} (Mpx: {output.factoredPlasticMomentCapacityMpxKnm.toFixed(1)} kN·m)
                  </div>
                </div>
              </div>

              {/* Requirement & Slenderness Table */}
              <div className={styles.panelTitle}>CAN/CSA S16 Classification &amp; Stability Verification</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Cross-Section Element</th>
                      <th>Outstand Ratio / Slenderness</th>
                      <th>Class Limit (CSA S16)</th>
                      <th>Classification</th>
                      <th>Verdict</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Top Flange (b1 = {output.inputs.b1Mm} mm)</td>
                      <td>b&apos;₁ / t₁ = {output.topFlangeSlenderness.toFixed(1)}</td>
                      <td>145/√Fy = {(145 / Math.sqrt(output.inputs.yieldStrengthFyMpa)).toFixed(1)} (Cl. 1)</td>
                      <td>Class {output.topFlangeClass}</td>
                      <td>
                        <span className={output.topFlangeClass <= 2 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.topFlangeClass <= 3 ? "PASS" : "CLASS 4 (SLENDER)"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Bottom Flange (b2 = {output.inputs.b2Mm} mm)</td>
                      <td>b&apos;₂ / t₂ = {output.botFlangeSlenderness.toFixed(1)}</td>
                      <td>145/√Fy = {(145 / Math.sqrt(output.inputs.yieldStrengthFyMpa)).toFixed(1)} (Cl. 1)</td>
                      <td>Class {output.botFlangeClass}</td>
                      <td>
                        <span className={output.botFlangeClass <= 2 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.botFlangeClass <= 3 ? "PASS" : "CLASS 4 (SLENDER)"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Web in Flexural Compression</td>
                      <td>hc / w = {(output.webDepthInCompressionHcMm / output.inputs.wMm).toFixed(1)} (hc = {output.webDepthInCompressionHcMm.toFixed(0)} mm)</td>
                      <td>670/√Fy = {(670 / Math.sqrt(output.inputs.yieldStrengthFyMpa)).toFixed(1)} (Cl. 1)</td>
                      <td>Class {output.webClass}</td>
                      <td>
                        <span className={output.webClass <= 2 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.webClass <= 3 ? "PASS" : "CLASS 4"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Overall Section Classification</td>
                      <td>Governing Member Class</td>
                      <td>Class 1, 2, or 3</td>
                      <td>Class {output.governingSectionClass}</td>
                      <td>
                        <span className={output.governingSectionClass <= 2 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.governingSectionClass <= 2
                            ? "COMPACT (PLASTIC DESIGN PERMITTED)"
                            : output.governingSectionClass === 3
                            ? "NON-COMPACT (ELASTIC DESIGN)"
                            : "SLENDER (EFFECTIVE WIDTH APPLIES)"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Monosymmetry Parameter βx</td>
                      <td>βx = {output.monosymmetryParameterBetaXMm.toFixed(1)} mm</td>
                      <td>βx &gt; 0 for compression flange dominant</td>
                      <td>yo = {output.shearCenterEccentricityYoMm.toFixed(1)} mm</td>
                      <td>
                        <span className={output.isTopFlangeDominant ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isTopFlangeDominant ? "ENHANCED LTB RESISTANCE" : "REDUCED LTB RESISTANCE"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className={styles.errorAlert}>Calculation inputs could not be processed. Review numerical entries.</div>
          )}
        </div>
      </div>
    </div>
  );
}
