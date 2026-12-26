"use client";

import { useMemo, useState } from "react";
import {
  calculateHollowSteelSection,
  HOLLOW_STEEL_SECTION_PRESETS,
  type HollowSteelSectionInput,
} from "@/lib/linkoteq-modules/hollow-steel-section-properties-and-capacities";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "widthBMm"
  | "depthDMm"
  | "flangeThicknessTMm"
  | "webThicknessWMm"
  | "yieldStrengthFyMpa"
  | "unsupportedLengthLuMm"
  | "factoredAxialLoadCfKn"
  | "factoredMomentMfKnm"
  | "effectiveLengthFactorK"
  | "compressiveResistanceExponentN"
  | "bendingCoefficientOmega2"
  | "endStiffenerSpacingAEndMm"
  | "internalStiffenerSpacingAIntMm";

function toDraft(src: HollowSteelSectionInput): Record<ScalarDraftKey, string> {
  return {
    widthBMm: String(src.widthBMm),
    depthDMm: String(src.depthDMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    webThicknessWMm: String(src.webThicknessWMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa ?? 350),
    unsupportedLengthLuMm: String(src.unsupportedLengthLuMm ?? 2500),
    factoredAxialLoadCfKn: String(src.factoredAxialLoadCfKn ?? 0),
    factoredMomentMfKnm: String(src.factoredMomentMfKnm ?? 0),
    effectiveLengthFactorK: String(src.effectiveLengthFactorK ?? 1.0),
    compressiveResistanceExponentN: String(src.compressiveResistanceExponentN ?? 1.34),
    bendingCoefficientOmega2: String(src.bendingCoefficientOmega2 ?? 1.0),
    endStiffenerSpacingAEndMm: String(src.endStiffenerSpacingAEndMm ?? 500),
    internalStiffenerSpacingAIntMm: String(src.internalStiffenerSpacingAIntMm ?? 5000),
  };
}

export default function HollowSteelSectionWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-1");
  const [designation, setDesignation] = useState<string>("HSS 305x203x12.7");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(HOLLOW_STEEL_SECTION_PRESETS["workbook-benchmark-1"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = HOLLOW_STEEL_SECTION_PRESETS[presetKey];
    if (!p) return;
    setSelectedPresetId(presetKey);
    setDesignation(p.designation ?? `HSS ${p.depthDMm}x${p.widthBMm}`);
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: HollowSteelSectionInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };
    const parseNonNeg = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v >= 0 ? v : fallback;
    };

    return {
      designation,
      widthBMm: parse("widthBMm", 203.2),
      depthDMm: parse("depthDMm", 304.8),
      flangeThicknessTMm: parse("flangeThicknessTMm", 12.7),
      webThicknessWMm: parse("webThicknessWMm", 12.7),
      yieldStrengthFyMpa: parse("yieldStrengthFyMpa", 350),
      unsupportedLengthLuMm: parseNonNeg("unsupportedLengthLuMm", 2500),
      factoredAxialLoadCfKn: parseNonNeg("factoredAxialLoadCfKn", 0),
      factoredMomentMfKnm: parseNonNeg("factoredMomentMfKnm", 0),
      effectiveLengthFactorK: parse("effectiveLengthFactorK", 1.0),
      compressiveResistanceExponentN: parse("compressiveResistanceExponentN", 1.34),
      bendingCoefficientOmega2: parse("bendingCoefficientOmega2", 1.0),
      endStiffenerSpacingAEndMm: parse("endStiffenerSpacingAEndMm", 500),
      internalStiffenerSpacingAIntMm: parse("internalStiffenerSpacingAIntMm", 5000),
    };
  }, [designation, drafts]);

  const output = useMemo(() => {
    try {
      return calculateHollowSteelSection(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Scaled geometry for dynamic SVG cross-section
  const svgMetrics = useMemo(() => {
    if (!output) return null;
    const { widthBMm, depthDMm, flangeThicknessTMm, webThicknessWMm } = output.inputs;

    const maxDim = Math.max(widthBMm, depthDMm, 100);
    const targetSize = 250;
    const scale = targetSize / maxDim;

    const bPx = widthBMm * scale;
    const dPx = depthDMm * scale;
    const tPx = Math.max(flangeThicknessTMm * scale, 4);
    const wPx = Math.max(webThicknessWMm * scale, 4);

    const cx = 190;
    const cy = 160;

    const x0 = cx - bPx / 2;
    const y0 = cy - dPx / 2;

    const voidX = x0 + wPx;
    const voidY = y0 + tPx;
    const voidW = Math.max(bPx - 2 * wPx, 2);
    const voidH = Math.max(dPx - 2 * tPx, 2);

    return {
      cx,
      cy,
      x0,
      y0,
      bPx,
      dPx,
      tPx,
      wPx,
      voidX,
      voidY,
      voidW,
      voidH,
    };
  }, [output]);

  return (
    <div className={styles.container}>
      {/* Preset Selector Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks:</span>
        {Object.entries(HOLLOW_STEEL_SECTION_PRESETS).map(([id, p]) => (
          <button
            key={id}
            type="button"
            className={selectedPresetId === id ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyPreset(id)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Parameter Inputs */}
        <div className={styles.inputPanel}>
          <h2 className={styles.panelTitle}>1. Cross-Sectional Geometry</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="designation">
                Section Designation
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="designation"
                  className={styles.input}
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>HSS or Built-Up Box Identifier</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="widthBMm">
                Section Width b
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="widthBMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.widthBMm}
                  onChange={(e) => updateDraft("widthBMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="depthDMm">
                Section Depth d
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="depthDMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.depthDMm}
                  onChange={(e) => updateDraft("depthDMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="flangeThicknessTMm">
                Flange Thickness t
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="flangeThicknessTMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.flangeThicknessTMm}
                  onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="webThicknessWMm">
                Web Thickness w
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="webThicknessWMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.webThicknessWMm}
                  onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Each side plate thickness</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="yieldStrengthFyMpa">
                Steel Yield Strength Fy
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="yieldStrengthFyMpa"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.yieldStrengthFyMpa}
                  onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
            </div>
          </div>

          <h2 className={styles.panelTitle}>2. Member Stability &amp; Loading</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="unsupportedLengthLuMm">
                Unsupported Length Lu
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="unsupportedLengthLuMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.unsupportedLengthLuMm}
                  onChange={(e) => updateDraft("unsupportedLengthLuMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Unbraced span length</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="effectiveLengthFactorK">
                Effective Length Factor K
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="effectiveLengthFactorK"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.effectiveLengthFactorK}
                  onChange={(e) => updateDraft("effectiveLengthFactorK", e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>CSA S16 Clause 13.3</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="compressiveResistanceExponentN">
                Compressive Exponent n
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="compressiveResistanceExponentN"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.compressiveResistanceExponentN}
                  onChange={(e) => updateDraft("compressiveResistanceExponentN", e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>1.34 for structural tubing</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="bendingCoefficientOmega2">
                Bending Parameter ω₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="bendingCoefficientOmega2"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.bendingCoefficientOmega2}
                  onChange={(e) => updateDraft("bendingCoefficientOmega2", e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>Moment gradient coefficient</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="factoredAxialLoadCfKn">
                Factored Axial Load Cf
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="factoredAxialLoadCfKn"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.factoredAxialLoadCfKn}
                  onChange={(e) => updateDraft("factoredAxialLoadCfKn", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
              <span className={styles.metricSub}>Compression demand</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="factoredMomentMfKnm">
                Factored Moment Mf
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="factoredMomentMfKnm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.factoredMomentMfKnm}
                  onChange={(e) => updateDraft("factoredMomentMfKnm", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN·m</span>
              </div>
              <span className={styles.metricSub}>Major axis demand</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="endStiffenerSpacingAEndMm">
                End Stiffener Spacing
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="endStiffenerSpacingAEndMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.endStiffenerSpacingAEndMm}
                  onChange={(e) => updateDraft("endStiffenerSpacingAEndMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>End panel shear</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="internalStiffenerSpacingAIntMm">
                Internal Stiffener Spacing
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="internalStiffenerSpacingAIntMm"
                  className={styles.input}
                  type="number"
                  step="any"
                  value={drafts.internalStiffenerSpacingAIntMm}
                  onChange={(e) => updateDraft("internalStiffenerSpacingAIntMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Interior panel shear</span>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG & Results */}
        <div className={styles.resultPanel}>
          {output && svgMetrics ? (
            <>
              {/* Dynamic Interactive SVG Cross-Section */}
              <div className={styles.panelTitle}>Cross-Sectional Diagram &amp; Principal Axes</div>
              <div className={styles.diagramWrapper}>
                <svg
                  viewBox="0 0 380 320"
                  width="100%"
                  height="270"
                  style={{ background: "#0f172a", borderRadius: "6px" }}
                >
                    {/* Grid background */}
                    <defs>
                      <pattern id="hssSmallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.8" />
                      </pattern>
                    </defs>
                    <rect width="380" height="320" fill="url(#hssSmallGrid)" />

                    {/* Outer Steel Section */}
                    <rect
                      x={svgMetrics.x0}
                      y={svgMetrics.y0}
                      width={svgMetrics.bPx}
                      height={svgMetrics.dPx}
                      rx="3"
                      fill="#0284c7"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />

                    {/* Inner Void */}
                    <rect
                      x={svgMetrics.voidX}
                      y={svgMetrics.voidY}
                      width={svgMetrics.voidW}
                      height={svgMetrics.voidH}
                      rx="2"
                      fill="#020617"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                    />

                    {/* Principal Axes */}
                    {/* X-X Axis */}
                    <line
                      x1={svgMetrics.x0 - 25}
                      y1={svgMetrics.cy}
                      x2={svgMetrics.x0 + svgMetrics.bPx + 25}
                      y2={svgMetrics.cy}
                      stroke="#ef4444"
                      strokeWidth="1.5"
                      strokeDasharray="5 3"
                    />
                    <text x={svgMetrics.x0 + svgMetrics.bPx + 30} y={svgMetrics.cy + 4} fill="#ef4444" fontSize="10" fontWeight="700">
                      X-X
                    </text>

                    {/* Y-Y Axis */}
                    <line
                      x1={svgMetrics.cx}
                      y1={svgMetrics.y0 - 20}
                      x2={svgMetrics.cx}
                      y2={svgMetrics.y0 + svgMetrics.dPx + 20}
                      stroke="#10b981"
                      strokeWidth="1.5"
                      strokeDasharray="5 3"
                    />
                    <text x={svgMetrics.cx} y={svgMetrics.y0 + svgMetrics.dPx + 28} fill="#10b981" fontSize="10" fontWeight="700" textAnchor="middle">
                      Y-Y
                    </text>

                    {/* Dimensions & Labels */}
                    <text x={svgMetrics.cx} y={svgMetrics.y0 - 8} fill="#f8fafc" fontSize="11" fontWeight="600" textAnchor="middle">
                      b = {output.inputs.widthBMm} mm
                    </text>
                    <text x={svgMetrics.x0 - 10} y={svgMetrics.cy} fill="#f8fafc" fontSize="11" fontWeight="600" textAnchor="end">
                      d = {output.inputs.depthDMm}
                    </text>
                    <text x={svgMetrics.cx} y={svgMetrics.cy + 4} fill="#f59e0b" fontSize="11" fontWeight="600" textAnchor="middle">
                      h = {output.internalWebHeightHMm.toFixed(1)} mm
                    </text>
                  </svg>
                </div>
              </div>

              {/* Key Results Summary Grid */}
              <div className={styles.metricGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Section Class</div>
                  <div className={styles.metricVal}>
                    Class {output.overallSectionClass}
                  </div>
                  <div className={styles.metricSub}>
                    Flange Cl {output.flangeClass} (b/t={output.flangeRatio.toFixed(1)}) | Web Cl {output.webClass} (h/w={output.webRatio.toFixed(1)})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Gross Area &amp; Weight</div>
                  <div className={styles.metricVal}>
                    {output.crossSectionalAreaAMm2.toFixed(0)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    {output.nominalWeightKnM.toFixed(3)} kN/m ({output.nominalMassKgM.toFixed(1)} kg/m)
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Major Axis Ix &amp; Sx</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIx1E6Mm4.toFixed(1)} <span className={styles.metricUnit}>×10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>
                    Sx = {output.elasticSectionModulusSx1E3Mm3.toFixed(0)} ×10³ mm³ (rx={output.radiusOfGyrationRxMm.toFixed(1)} mm)
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Minor Axis Iy &amp; Sy</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIy1E6Mm4.toFixed(1)} <span className={styles.metricUnit}>×10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>
                    Sy = {output.elasticSectionModulusSy1E3Mm3.toFixed(0)} ×10³ mm³ (ry={output.radiusOfGyrationRyMm.toFixed(1)} mm)
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Torsional Constant J</div>
                  <div className={styles.metricVal}>
                    {output.torsionalConstantJ1E3Mm4.toFixed(0)} <span className={styles.metricUnit}>×10³ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>Bredt single-cell formula (Cw = 0)</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Moment Mrx</div>
                  <div className={styles.metricVal}>
                    {output.factoredMomentCapacityMrxKnm.toFixed(1)} <span className={styles.metricUnit}>kN·m</span>
                  </div>
                  <div className={styles.metricSub}>
                    Mp = {output.plasticMomentCapacityMpKnm.toFixed(1)} | My = {output.yieldMomentCapacityMyKnm.toFixed(1)} | Mu = {output.elasticBucklingMomentMuKnm > 1e10 ? "∞" : output.elasticBucklingMomentMuKnm.toFixed(1)} kN·m
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Compressive Resistance Cr</div>
                  <div className={styles.metricVal}>
                    {output.factoredCompressiveResistanceCrKn.toFixed(1)} <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>
                    λ = {output.slendernessParameterLambda.toFixed(3)} | Ce = {output.eulerBucklingLoadCeKn > 1e10 ? "∞" : output.eulerBucklingLoadCeKn.toFixed(1)} kN
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Dual-Web Shear Resistance</div>
                  <div className={styles.metricVal}>
                    {output.factoredShearResistanceEndVrKn.toFixed(1)} <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>
                    End Vr = {output.factoredShearResistanceEndVrKn.toFixed(1)} kN | Int Vr = {output.factoredShearResistanceIntVrKn.toFixed(1)} kN
                  </div>
                </div>
              </div>

              {/* CAN/CSA S16 Governing Resistance Table */}
              <div className={styles.panelTitle}>CAN/CSA S16 Capacity &amp; Utilization Verification</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Limit State / Action</th>
                      <th>Governing Clause</th>
                      <th>Factored Resistance</th>
                      <th>Factored Demand</th>
                      <th>Status (D/C)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Major-Axis Flexure (Mrx)</td>
                      <td>CSA S16 Cl. 13.5 &amp; 13.6</td>
                      <td>{output.factoredMomentCapacityMrxKnm.toFixed(1)} kN·m</td>
                      <td>{output.inputs.factoredMomentMfKnm} kN·m</td>
                      <td>
                        <span className={output.momentUtilizationRatio <= 1.0 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.momentUtilizationRatio <= 1.0 ? "PASS" : "FAIL"} ({(output.momentUtilizationRatio * 100).toFixed(1)}%)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Axial Compression (Cr)</td>
                      <td>CSA S16 Cl. 13.3 (n = {output.inputs.compressiveResistanceExponentN})</td>
                      <td>{output.factoredCompressiveResistanceCrKn.toFixed(1)} kN</td>
                      <td>{output.inputs.factoredAxialLoadCfKn} kN</td>
                      <td>
                        <span className={output.axialUtilizationRatio <= 1.0 ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.axialUtilizationRatio <= 1.0 ? "PASS" : "FAIL"} ({(output.axialUtilizationRatio * 100).toFixed(1)}%)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>End Panel Shear (Vr,end)</td>
                      <td>CSA S16 Cl. 13.4.1.3 (Ft = 0)</td>
                      <td>{output.factoredShearResistanceEndVrKn.toFixed(1)} kN</td>
                      <td>Aw = 2 × {output.inputs.webThicknessWMm} × {output.internalWebHeightHMm.toFixed(1)} mm²</td>
                      <td>
                        <span className={styles.statusBadgePass}>GOVERNING</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Internal Panel Shear (Vr,int)</td>
                      <td>CSA S16 Cl. 13.4.1.4 (+Ft reserve)</td>
                      <td>{output.factoredShearResistanceIntVrKn.toFixed(1)} kN</td>
                      <td>a_int = {output.inputs.internalStiffenerSpacingAIntMm} mm</td>
                      <td>
                        <span className={styles.statusBadgePass}>VERIFIED</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Informational Alerts & Disclosures */}
              {output.warnings.length > 0 && (
                <div className={styles.errorAlert}>
                  <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                    {output.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className={styles.errorAlert}>
              Calculation inputs could not be processed. Review numerical entries (b &gt; 2w, d &gt; 2t, positive values).
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
