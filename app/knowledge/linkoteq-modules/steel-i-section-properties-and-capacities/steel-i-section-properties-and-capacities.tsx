"use client";

import { useMemo, useState } from "react";
import {
  calculateSteelISection,
  STANDARD_STEEL_I_SECTIONS,
  type SteelISectionInput,
  type SteelSectionType,
} from "@/lib/linkoteq-modules/steel-i-section-properties-and-capacities";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "flangeWidthBMm"
  | "flangeThicknessTMm"
  | "totalDepthDMm"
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

function toDraft(src: SteelISectionInput): Record<ScalarDraftKey, string> {
  const isGirder = src.sectionType === "G";
  return {
    flangeWidthBMm: String(src.flangeWidthBMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    totalDepthDMm: String(src.totalDepthDMm),
    webThicknessWMm: String(src.webThicknessWMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa ?? 350),
    unsupportedLengthLuMm: String(src.unsupportedLengthLuMm ?? 5000),
    factoredAxialLoadCfKn: String(src.factoredAxialLoadCfKn ?? 0),
    factoredMomentMfKnm: String(src.factoredMomentMfKnm ?? 0),
    effectiveLengthFactorK: String(src.effectiveLengthFactorK ?? 1.0),
    compressiveResistanceExponentN: String(src.compressiveResistanceExponentN ?? (isGirder ? 2.24 : 1.34)),
    bendingCoefficientOmega2: String(src.bendingCoefficientOmega2 ?? 1.0),
    endStiffenerSpacingAEndMm: String(src.endStiffenerSpacingAEndMm ?? 500),
    internalStiffenerSpacingAIntMm: String(src.internalStiffenerSpacingAIntMm ?? 5000),
  };
}

export default function SteelISectionWorkspace() {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [designation, setDesignation] = useState<string>("W310x129");
  const [sectionType, setSectionType] = useState<SteelSectionType>("R");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(STANDARD_STEEL_I_SECTIONS[0]),
  );

  const applyPreset = (idx: number) => {
    const p = STANDARD_STEEL_I_SECTIONS[idx];
    if (!p) return;
    setSelectedPresetIdx(idx);
    setDesignation(p.designation ?? `I-Sect ${p.totalDepthDMm}x${p.flangeWidthBMm}`);
    setSectionType(p.sectionType ?? "R");
    setDrafts(toDraft(p));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: SteelISectionInput = useMemo(() => {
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
      flangeWidthBMm: parse("flangeWidthBMm", 308.0),
      flangeThicknessTMm: parse("flangeThicknessTMm", 20.6),
      totalDepthDMm: parse("totalDepthDMm", 318.0),
      webThicknessWMm: parse("webThicknessWMm", 13.1),
      sectionType,
      yieldStrengthFyMpa: parse("yieldStrengthFyMpa", 300),
      unsupportedLengthLuMm: parseNonNeg("unsupportedLengthLuMm", 5000),
      factoredAxialLoadCfKn: parseNonNeg("factoredAxialLoadCfKn", 0),
      factoredMomentMfKnm: parseNonNeg("factoredMomentMfKnm", 0),
      effectiveLengthFactorK: parse("effectiveLengthFactorK", 1.0),
      compressiveResistanceExponentN: parse("compressiveResistanceExponentN", sectionType === "G" ? 2.24 : 1.34),
      bendingCoefficientOmega2: parse("bendingCoefficientOmega2", 1.0),
      endStiffenerSpacingAEndMm: parse("endStiffenerSpacingAEndMm", 500),
      internalStiffenerSpacingAIntMm: parse("internalStiffenerSpacingAIntMm", 5000),
    };
  }, [designation, sectionType, drafts]);

  const output = useMemo(() => {
    try {
      return calculateSteelISection(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Dynamic SVG scaling for I-section cross-section
  const svgMetrics = useMemo(() => {
    if (!output) return null;
    const { flangeWidthBMm, totalDepthDMm, flangeThicknessTMm, webThicknessWMm } = output.inputs;

    const maxDim = Math.max(flangeWidthBMm, totalDepthDMm, 100);
    const targetSize = 250;
    const scale = targetSize / maxDim;

    const bPx = flangeWidthBMm * scale;
    const dPx = totalDepthDMm * scale;
    const tPx = Math.max(flangeThicknessTMm * scale, 4);
    const wPx = Math.max(webThicknessWMm * scale, 4);

    const cx = 190;
    const cy = 160;

    const topFlangeX = cx - bPx / 2;
    const topFlangeY = cy - dPx / 2;

    const webX = cx - wPx / 2;
    const webY = topFlangeY + tPx;
    const webH = Math.max(dPx - 2 * tPx, 2);

    const botFlangeX = topFlangeX;
    const botFlangeY = topFlangeY + dPx - tPx;

    return {
      cx,
      cy,
      bPx,
      dPx,
      tPx,
      wPx,
      topFlangeX,
      topFlangeY,
      webX,
      webY,
      webH,
      botFlangeX,
      botFlangeY,
    };
  }, [output]);

  return (
    <div className={styles.container}>
      {/* Preset Selector Toolbar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks:</span>
        {STANDARD_STEEL_I_SECTIONS.map((p, idx) => (
          <button
            key={p.designation}
            type="button"
            className={selectedPresetIdx === idx ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyPreset(idx)}
          >
            {p.designation}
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
              <span className={styles.metricSub}>Hot-rolled or welded shape identifier</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="sectionType">
                Section Fabrication Type
              </label>
              <div className={styles.fieldRow}>
                <select
                  id="sectionType"
                  className={styles.select}
                  value={sectionType}
                  onChange={(e) => {
                    const st = e.target.value as SteelSectionType;
                    setSectionType(st);
                    updateDraft("compressiveResistanceExponentN", st === "G" ? "2.24" : "1.34");
                  }}
                >
                  <option value="R">R — Hot-Rolled Section (n = 1.34)</option>
                  <option value="G">G — Welded Plate Girder (n = 2.24)</option>
                </select>
              </div>
              <span className={styles.metricSub}>Affects shear area Aw and CSA S16 column factor n</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="flangeWidthBMm">
                Flange Width b
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="flangeWidthBMm"
                  className={styles.input}
                  type="number"
                  step="1"
                  min="10"
                  value={drafts.flangeWidthBMm}
                  onChange={(e) => updateDraft("flangeWidthBMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Top &amp; bottom width</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="totalDepthDMm">
                Total Section Depth d
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="totalDepthDMm"
                  className={styles.input}
                  type="number"
                  step="1"
                  min="20"
                  value={drafts.totalDepthDMm}
                  onChange={(e) => updateDraft("totalDepthDMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Overall profile depth</span>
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
                  step="0.5"
                  min="2"
                  value={drafts.flangeThicknessTMm}
                  onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Top &amp; bottom flange thickness</span>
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
                  step="0.5"
                  min="1"
                  value={drafts.webThicknessWMm}
                  onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Center vertical web thickness</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="yieldStrengthFyMpa">
                Yield Strength Fy
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="yieldStrengthFyMpa"
                  className={styles.input}
                  type="number"
                  step="5"
                  min="100"
                  value={drafts.yieldStrengthFyMpa}
                  onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
              <span className={styles.metricSub}>CSA G40.21 (300W or 350W)</span>
            </div>
          </div>

          <h2 className={styles.panelTitle}>2. Member Length, Demands &amp; Stiffeners</h2>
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
                  step="250"
                  min="0"
                  value={drafts.unsupportedLengthLuMm}
                  onChange={(e) => updateDraft("unsupportedLengthLuMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Lateral unbraced length</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="factoredAxialLoadCfKn">
                Factored Axial Compression Cf
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="factoredAxialLoadCfKn"
                  className={styles.input}
                  type="number"
                  step="50"
                  min="0"
                  value={drafts.factoredAxialLoadCfKn}
                  onChange={(e) => updateDraft("factoredAxialLoadCfKn", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
              <span className={styles.metricSub}>ULS factored axial load</span>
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
                  step="25"
                  min="0"
                  value={drafts.factoredMomentMfKnm}
                  onChange={(e) => updateDraft("factoredMomentMfKnm", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN·m</span>
              </div>
              <span className={styles.metricSub}>Major-axis bending moment</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="bendingCoefficientOmega2">
                Moment Gradient ω₂
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="bendingCoefficientOmega2"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="2.5"
                  value={drafts.bendingCoefficientOmega2}
                  onChange={(e) => updateDraft("bendingCoefficientOmega2", e.target.value)}
                />
              </div>
              <span className={styles.metricSub}>CSA S16 Cl. 13.6 (1.0 default)</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="endStiffenerSpacingAEndMm">
                End Stiffener Spacing a_end
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="endStiffenerSpacingAEndMm"
                  className={styles.input}
                  type="number"
                  step="100"
                  min="50"
                  value={drafts.endStiffenerSpacingAEndMm}
                  onChange={(e) => updateDraft("endStiffenerSpacingAEndMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>End panel shear spacing</span>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="internalStiffenerSpacingAIntMm">
                Internal Stiffener Spacing a_int
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="internalStiffenerSpacingAIntMm"
                  className={styles.input}
                  type="number"
                  step="250"
                  min="100"
                  value={drafts.internalStiffenerSpacingAIntMm}
                  onChange={(e) => updateDraft("internalStiffenerSpacingAIntMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
              <span className={styles.metricSub}>Internal panel tension field spacing</span>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG & Engineering Results */}
        <div className={styles.resultPanel}>
          {/* Dynamic SVG Schematic */}
          <div className={styles.diagramContainer}>
            <h3 className={styles.diagramTitle}>Cross-Section Geometry &amp; Stress Axes</h3>
            {svgMetrics && (
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 380 320"
                width="100%"
                height="280"
                role="img"
                aria-label="Dynamic steel I-section diagram"
              >
                {/* Background grid */}
                <rect x="0" y="0" width="380" height="320" fill="#0f172a" rx="6" />

                {/* Major X-X neutral axis */}
                <line
                  x1="30"
                  y1={svgMetrics.cy}
                  x2="350"
                  y2={svgMetrics.cy}
                  stroke="#475569"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x="355" y={svgMetrics.cy + 4} fill="#94a3b8" fontSize="10" fontFamily="sans-serif">
                  X-X
                </text>

                {/* Minor Y-Y neutral axis */}
                <line
                  x1={svgMetrics.cx}
                  y1="20"
                  x2={svgMetrics.cx}
                  y2="300"
                  stroke="#475569"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x={svgMetrics.cx - 8} y="15" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">
                  Y-Y
                </text>

                {/* Top Flange */}
                <rect
                  x={svgMetrics.topFlangeX}
                  y={svgMetrics.topFlangeY}
                  width={svgMetrics.bPx}
                  height={svgMetrics.tPx}
                  fill="#38bdf8"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                  rx="1"
                />

                {/* Web */}
                <rect
                  x={svgMetrics.webX}
                  y={svgMetrics.webY}
                  width={svgMetrics.wPx}
                  height={svgMetrics.webH}
                  fill="#0ea5e9"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />

                {/* Bottom Flange */}
                <rect
                  x={svgMetrics.botFlangeX}
                  y={svgMetrics.botFlangeY}
                  width={svgMetrics.bPx}
                  height={svgMetrics.tPx}
                  fill="#38bdf8"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                  rx="1"
                />

                {/* Dimension callouts */}
                <text
                  x={svgMetrics.cx}
                  y={Math.max(svgMetrics.topFlangeY - 8, 20)}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  b = {output?.inputs.flangeWidthBMm} mm
                </text>
                <text
                  x={Math.max(svgMetrics.topFlangeX - 10, 15)}
                  y={svgMetrics.cy}
                  textAnchor="end"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  d = {output?.inputs.totalDepthDMm} mm
                </text>
              </svg>
            )}
          </div>

          {output ? (
            <>
              {/* Key Results Summary Grid */}
              <div className={styles.metricGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Section Classification (CAN/CSA S16)</div>
                  <div className={styles.metricVal}>
                    Class {output.overallSectionClass}
                  </div>
                  <div className={styles.metricSub}>
                    Flange Cl {output.flangeClass} (b/2t = {output.flangeRatio.toFixed(2)}) | Web Cl {output.webClass} (h/w = {output.webRatio.toFixed(1)})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Gross Area &amp; Weight</div>
                  <div className={styles.metricVal}>
                    {output.crossSectionalAreaAMm2.toFixed(1)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    Weight = {output.nominalWeightKnM.toFixed(3)} kN/m
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Major Axis Ix &amp; Sx</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIx1E6Mm4.toFixed(2)} <span className={styles.metricUnit}>× 10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>
                    Sx = {output.elasticSectionModulusSx1E3Mm3.toFixed(1)} × 10³ mm³ | Zx = {output.plasticSectionModulusZx1E3Mm3.toFixed(1)} × 10³ mm³
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Minor Axis Iy &amp; Sy</div>
                  <div className={styles.metricVal}>
                    {output.momentOfInertiaIy1E6Mm4.toFixed(2)} <span className={styles.metricUnit}>× 10⁶ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>
                    ry = {output.radiusOfGyrationRyMm.toFixed(1)} mm | rx = {output.radiusOfGyrationRxMm.toFixed(1)} mm
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Torsion J &amp; Warping Cw</div>
                  <div className={styles.metricVal}>
                    {output.torsionalConstantJ1E3Mm4.toFixed(1)} <span className={styles.metricUnit}>× 10³ mm⁴</span>
                  </div>
                  <div className={styles.metricSub}>
                    Cw = {output.warpingConstantCw1E9Mm6.toFixed(1)} × 10⁹ mm⁶
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Moment Resistance Mrx</div>
                  <div className={styles.metricVal}>
                    {output.factoredMomentResistanceMrxKnm.toFixed(1)} <span className={styles.metricUnit}>kN·m</span>
                  </div>
                  <div className={styles.metricSub}>
                    Mp = {output.plasticMomentMpKnm.toFixed(1)} | My = {output.yieldMomentMyKnm.toFixed(1)} | Mu = {output.elasticLtbMomentMuKnm > 1e10 ? "∞" : output.elasticLtbMomentMuKnm.toFixed(1)} kN·m
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Compressive Resistance Cr</div>
                  <div className={styles.metricVal}>
                    {output.factoredCompressiveResistanceCrKn.toFixed(1)} <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>
                    λ = {output.columnSlendernessLambda.toFixed(3)} | Ce = {output.eulerBucklingCeKn.toFixed(1)} kN
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Factored Shear Resistance Vr</div>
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
                      <td>{output.factoredMomentResistanceMrxKnm.toFixed(1)} kN·m</td>
                      <td>{output.inputs.factoredMomentMfKnm.toFixed(1)} kN·m</td>
                      <td>
                        {output.inputs.factoredMomentMfKnm > 0 ? (
                          <span
                            className={
                              output.momentUtilizationRatio <= 1.0
                                ? styles.statusBadgePass
                                : styles.statusBadgeFail
                            }
                          >
                            {(output.momentUtilizationRatio * 100).toFixed(1)}%{" "}
                            {output.momentUtilizationRatio <= 1.0 ? "PASS" : "EXCEEDED"}
                          </span>
                        ) : (
                          <span className={styles.metricSub}>No Demand</span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>Axial Compression (Cr)</td>
                      <td>CSA S16 Cl. 13.3.1</td>
                      <td>{output.factoredCompressiveResistanceCrKn.toFixed(1)} kN</td>
                      <td>{output.inputs.factoredAxialLoadCfKn.toFixed(1)} kN</td>
                      <td>
                        {output.inputs.factoredAxialLoadCfKn > 0 ? (
                          <span
                            className={
                              output.axialUtilizationRatio <= 1.0
                                ? styles.statusBadgePass
                                : styles.statusBadgeFail
                            }
                          >
                            {(output.axialUtilizationRatio * 100).toFixed(1)}%{" "}
                            {output.axialUtilizationRatio <= 1.0 ? "PASS" : "EXCEEDED"}
                          </span>
                        ) : (
                          <span className={styles.metricSub}>No Demand</span>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td>End Panel Shear (Vr,end)</td>
                      <td>CSA S16 Cl. 13.4.1</td>
                      <td>{output.factoredShearResistanceEndVrKn.toFixed(1)} kN</td>
                      <td>—</td>
                      <td>
                        <span className={styles.statusBadgePass}>CAPACITY</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Internal Panel Shear (Vr,int)</td>
                      <td>CSA S16 Cl. 13.4.1 / 13.4.2</td>
                      <td>{output.factoredShearResistanceIntVrKn.toFixed(1)} kN</td>
                      <td>—</td>
                      <td>
                        <span className={styles.statusBadgePass}>CAPACITY</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className={styles.errorAlert}>
              <p>Invalid section geometry. Please review section dimensions (b, d, t, w) and steel yield strength.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
