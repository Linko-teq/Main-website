"use client";

import { useMemo, useState } from "react";
import {
  calculateConcreteColumnElement,
  BS8110_COLUMN_PRESETS,
  type ConcreteColumnElementInput,
} from "@/lib/linkoteq-modules/concrete-column-and-element-design-workbook";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "breadthBMm"
  | "heightHMm"
  | "concreteCubeStrengthFcuMpa"
  | "steelYieldStrengthFyMpa"
  | "linksYieldStrengthFyvMpa"
  | "nominalCoverMm"
  | "mainBarDiameterMm"
  | "linksDiameterMm"
  | "barsPerFace"
  | "designAxialLoadNKn"
  | "designMomentMKnm"
  | "designShearVKn";

function toDraft(src: ConcreteColumnElementInput): Record<ScalarDraftKey, string> {
  return {
    breadthBMm: String(src.breadthBMm),
    heightHMm: String(src.heightHMm),
    concreteCubeStrengthFcuMpa: String(src.concreteCubeStrengthFcuMpa),
    steelYieldStrengthFyMpa: String(src.steelYieldStrengthFyMpa),
    linksYieldStrengthFyvMpa: String(src.linksYieldStrengthFyvMpa),
    nominalCoverMm: String(src.nominalCoverMm),
    mainBarDiameterMm: String(src.mainBarDiameterMm),
    linksDiameterMm: String(src.linksDiameterMm),
    barsPerFace: String(src.barsPerFace),
    designAxialLoadNKn: String(src.designAxialLoadNKn),
    designMomentMKnm: String(src.designMomentMKnm),
    designShearVKn: String(src.designShearVKn),
  };
}

export default function ConcreteColumnElementWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-1");
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(BS8110_COLUMN_PRESETS["workbook-benchmark-1"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = BS8110_COLUMN_PRESETS[presetKey];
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

  const calculationInput: ConcreteColumnElementInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };

    return {
      breadthBMm: parse("breadthBMm", 300),
      heightHMm: parse("heightHMm", 300),
      concreteCubeStrengthFcuMpa: parse("concreteCubeStrengthFcuMpa", 40),
      steelYieldStrengthFyMpa: parse("steelYieldStrengthFyMpa", 460),
      linksYieldStrengthFyvMpa: parse("linksYieldStrengthFyvMpa", 460),
      gammaConcrete: 1.5,
      gammaSteel: 1.05,
      nominalCoverMm: parse("nominalCoverMm", 30),
      mainBarDiameterMm: parse("mainBarDiameterMm", 32),
      linksDiameterMm: parse("linksDiameterMm", 8),
      barsPerFace: Math.max(2, Math.floor(parse("barsPerFace", 2))),
      designAxialLoadNKn: parse("designAxialLoadNKn", 1654),
      designMomentMKnm: parse("designMomentMKnm", 125),
      designShearVKn: parse("designShearVKn", 10),
    };
  }, [drafts]);

  const output = useMemo(() => {
    try {
      return calculateConcreteColumnElement(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  // Scaled SVG parameters for cross-section rendering
  const svgMetrics = useMemo(() => {
    if (!output) return null;
    const { breadthBMm: b, heightHMm: h, nominalCoverMm: cov, linksDiameterMm: dLink, mainBarDiameterMm: dBar, barsPerFace } = output.inputs;

    const targetW = 240;
    const targetH = 240;
    const maxDim = Math.max(b, h, 100);
    const scale = Math.min(targetW / maxDim, targetH / maxDim, 0.6);

    const bPx = b * scale;
    const hPx = h * scale;
    const originX = 140 - bPx / 2;
    const originY = 160 - hPx / 2;

    const covPx = cov * scale;
    const linkDiaPx = Math.max(dLink * scale, 2);
    const barDiaPx = Math.max(dBar * scale, 6);

    // Inner link rectangle
    const linkX = originX + covPx;
    const linkY = originY + covPx;
    const linkW = bPx - 2 * covPx;
    const linkH = hPx - 2 * covPx;

    // Neutral axis & stress block in px
    const xPx = originY + Math.min(hPx, output.neutralAxisDepthXMm * scale);
    const dcPx = originY + Math.min(hPx, output.concreteStressBlockDepthDcMm * scale);

    // Positions for bars on top face (compression) and bottom face (tension)
    const topBarCenterY = originY + covPx + linkDiaPx + barDiaPx / 2;
    const botBarCenterY = originY + hPx - (covPx + linkDiaPx + barDiaPx / 2);

    const barXPositions: number[] = [];
    const minBarX = linkX + linkDiaPx + barDiaPx / 2;
    const maxBarX = linkX + linkW - linkDiaPx - barDiaPx / 2;
    if (barsPerFace <= 1) {
      barXPositions.push((minBarX + maxBarX) / 2);
    } else {
      const step = (maxBarX - minBarX) / (barsPerFace - 1);
      for (let i = 0; i < barsPerFace; i++) {
        barXPositions.push(minBarX + i * step);
      }
    }

    return {
      originX,
      originY,
      bPx,
      hPx,
      linkX,
      linkY,
      linkW,
      linkH,
      xPx,
      dcPx,
      topBarCenterY,
      botBarCenterY,
      barXPositions,
      barRadiusPx: barDiaPx / 2,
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
          BCA/RCC Benchmark 1 (External 300x300)
        </button>
        <button
          type="button"
          className={selectedPresetId === "interior-column-heavy-axial" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("interior-column-heavy-axial")}
        >
          Interior Column (Heavy Axial 400x400)
        </button>
        <button
          type="button"
          className={selectedPresetId === "corner-column-high-moment" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("corner-column-high-moment")}
        >
          Corner Column (High Bending 350x350)
        </button>
        <button
          type="button"
          className={selectedPresetId === "rectangular-column-asymmetric-aspect" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("rectangular-column-asymmetric-aspect")}
        >
          Rectangular Aspect (300x450)
        </button>
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Form Controls */}
        <div className={styles.inputPanel}>
          <div className={styles.panelTitle}>Column Cross-Section &amp; Reinforcement</div>

          {/* Geometry Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Cross-Section Geometry</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="breadthBMm">
                  Breadth b (transverse)
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="breadthBMm"
                    type="number"
                    step="25"
                    min="100"
                    max="2000"
                    className={styles.input}
                    value={drafts.breadthBMm}
                    onChange={(e) => updateDraft("breadthBMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="heightHMm">
                  Height h (bending direction)
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="heightHMm"
                    type="number"
                    step="25"
                    min="100"
                    max="2000"
                    className={styles.input}
                    value={drafts.heightHMm}
                    onChange={(e) => updateDraft("heightHMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reinforcement Detailing Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Reinforcement Layout &amp; Cover</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="barsPerFace">
                  Main Bars Per Face
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="barsPerFace"
                    type="number"
                    step="1"
                    min="2"
                    max="10"
                    className={styles.input}
                    value={drafts.barsPerFace}
                    onChange={(e) => updateDraft("barsPerFace", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>bars</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="mainBarDiameterMm">
                  Main Bar Diameter Ø
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="mainBarDiameterMm"
                    type="number"
                    step="2"
                    min="10"
                    max="50"
                    className={styles.input}
                    value={drafts.mainBarDiameterMm}
                    onChange={(e) => updateDraft("mainBarDiameterMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="nominalCoverMm">
                  Nominal Cover to Links
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="nominalCoverMm"
                    type="number"
                    step="5"
                    min="15"
                    max="100"
                    className={styles.input}
                    value={drafts.nominalCoverMm}
                    onChange={(e) => updateDraft("nominalCoverMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="linksDiameterMm">
                  Link Diameter Ø
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="linksDiameterMm"
                    type="number"
                    step="1"
                    min="6"
                    max="20"
                    className={styles.input}
                    value={drafts.linksDiameterMm}
                    onChange={(e) => updateDraft("linksDiameterMm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>mm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Materials Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Material Strengths (BS 8110-1:1997)</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="concreteCubeStrengthFcuMpa">
                  Concrete Cube Strength fcu
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="concreteCubeStrengthFcuMpa"
                    type="number"
                    step="5"
                    min="20"
                    max="80"
                    className={styles.input}
                    value={drafts.concreteCubeStrengthFcuMpa}
                    onChange={(e) => updateDraft("concreteCubeStrengthFcuMpa", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>N/mm²</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="steelYieldStrengthFyMpa">
                  Rebar Characteristic Yield fy
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="steelYieldStrengthFyMpa"
                    type="number"
                    step="10"
                    min="250"
                    max="600"
                    className={styles.input}
                    value={drafts.steelYieldStrengthFyMpa}
                    onChange={(e) => updateDraft("steelYieldStrengthFyMpa", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>N/mm²</span>
                </div>
              </div>
            </div>
          </div>

          {/* Design Actions Group */}
          <div className={styles.groupBlock}>
            <div className={styles.groupHeading}>Factored Ultimate Design Demands (ULS)</div>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="designAxialLoadNKn">
                  Design Axial Force N
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="designAxialLoadNKn"
                    type="number"
                    step="50"
                    min="1"
                    className={styles.input}
                    value={drafts.designAxialLoadNKn}
                    onChange={(e) => updateDraft("designAxialLoadNKn", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>kN</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="designMomentMKnm">
                  Design Bending Moment M
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="designMomentMKnm"
                    type="number"
                    step="10"
                    min="1"
                    className={styles.input}
                    value={drafts.designMomentMKnm}
                    onChange={(e) => updateDraft("designMomentMKnm", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>kN·m</span>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="designShearVKn">
                  Design Shear Force V
                </label>
                <div className={styles.fieldRow}>
                  <input
                    id="designShearVKn"
                    type="number"
                    step="5"
                    min="0"
                    className={styles.input}
                    value={drafts.designShearVKn}
                    onChange={(e) => updateDraft("designShearVKn", e.target.value)}
                  />
                  <span className={styles.fieldUnit}>kN</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Results & Diagrams */}
        <div className={styles.inputPanel}>
          <div className={styles.panelTitle}>Section Diagram &amp; Neutral Axis Compatibility</div>

          {/* Dynamic Interactive SVG Diagram */}
          {svgMetrics && output && (
            <div className={styles.diagramWrapper}>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 400 320"
                width="100%"
                height="280"
                role="img"
                aria-label="Dimensioned Symmetrical Rectangular Concrete Column Diagram"
              >
                <defs>
                  <linearGradient id="concSectGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#475569" />
                  </linearGradient>
                  <linearGradient id="compBlockGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1" />
                  </linearGradient>
                </defs>

                {/* Dark canvas background */}
                <rect width="400" height="320" fill="#0f172a" rx="6" />

                {/* Concrete Gross Section */}
                <rect
                  x={svgMetrics.originX}
                  y={svgMetrics.originY}
                  width={svgMetrics.bPx}
                  height={svgMetrics.hPx}
                  fill="url(#concSectGrad)"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  rx="3"
                />

                {/* Concrete Equivalent Stress Block (0.9x or dc) */}
                <rect
                  x={svgMetrics.originX}
                  y={svgMetrics.originY}
                  width={svgMetrics.bPx}
                  height={Math.max(0, svgMetrics.dcPx - svgMetrics.originY)}
                  fill="url(#compBlockGrad)"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                />

                {/* Outer Containment Link / Tie */}
                <rect
                  x={svgMetrics.linkX}
                  y={svgMetrics.linkY}
                  width={svgMetrics.linkW}
                  height={svgMetrics.linkH}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  rx="6"
                />

                {/* Compression Face Reinforcing Bars (Top) */}
                {svgMetrics.barXPositions.map((bx, idx) => (
                  <circle
                    key={`top-bar-${idx}`}
                    cx={bx}
                    cy={svgMetrics.topBarCenterY}
                    r={svgMetrics.barRadiusPx}
                    fill="#f59e0b"
                    stroke="#b45309"
                    strokeWidth="1.5"
                  />
                ))}

                {/* Tension Face Reinforcing Bars (Bottom) */}
                {svgMetrics.barXPositions.map((bx, idx) => (
                  <circle
                    key={`bot-bar-${idx}`}
                    cx={bx}
                    cy={svgMetrics.botBarCenterY}
                    r={svgMetrics.barRadiusPx}
                    fill="#3b82f6"
                    stroke="#1d4ed8"
                    strokeWidth="1.5"
                  />
                ))}

                {/* Neutral Axis (N.A.) Line */}
                <line
                  x1={svgMetrics.originX - 25}
                  y1={svgMetrics.xPx}
                  x2={svgMetrics.originX + svgMetrics.bPx + 25}
                  y2={svgMetrics.xPx}
                  stroke="#a855f7"
                  strokeWidth="2"
                  strokeDasharray="6 3"
                />
                <text
                  x={svgMetrics.originX + svgMetrics.bPx + 30}
                  y={svgMetrics.xPx + 4}
                  fill="#c084fc"
                  fontSize="11"
                  fontWeight="bold"
                >
                  N.A. (x = {output.neutralAxisDepthXMm.toFixed(1)} mm)
                </text>

                {/* Stress Block Depth dc marker */}
                <line
                  x1={svgMetrics.originX - 15}
                  y1={svgMetrics.dcPx}
                  x2={svgMetrics.originX + svgMetrics.bPx + 15}
                  y2={svgMetrics.dcPx}
                  stroke="#ef4444"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={svgMetrics.originX + svgMetrics.bPx + 30}
                  y={svgMetrics.dcPx + 15}
                  fill="#f87171"
                  fontSize="10"
                >
                  dc = {output.concreteStressBlockDepthDcMm.toFixed(1)} mm
                </text>

                {/* Dimension callouts */}
                <text
                  x={svgMetrics.originX + svgMetrics.bPx / 2}
                  y={svgMetrics.originY - 10}
                  fill="#94a3b8"
                  fontSize="11"
                  textAnchor="middle"
                >
                  b = {output.inputs.breadthBMm} mm
                </text>
                <text
                  x={svgMetrics.originX - 12}
                  y={svgMetrics.originY + svgMetrics.hPx / 2}
                  fill="#94a3b8"
                  fontSize="11"
                  textAnchor="middle"
                  transform={`rotate(-90 ${svgMetrics.originX - 12} ${svgMetrics.originY + svgMetrics.hPx / 2})`}
                >
                  h = {output.inputs.heightHMm} mm
                </text>

                {/* Legend */}
                <g transform="translate(15, 290)">
                  <circle cx="8" cy="8" r="4" fill="#f59e0b" />
                  <text x="18" y="12" fill="#cbd5e1" fontSize="10">
                    Comp. Rebar (fsc: {output.steelCompressionStressFscMpa.toFixed(0)} MPa)
                  </text>
                  <circle cx="170" cy="8" r="4" fill="#3b82f6" />
                  <text x="180" y="12" fill="#cbd5e1" fontSize="10">
                    Tens. Rebar (fst: {output.steelTensionStressFstMpa.toFixed(0)} MPa)
                  </text>
                </g>
              </svg>
            </div>
          )}

          {output ? (
            <>
              {/* Primary KPI Metrics Grid */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Required Steel Astot</div>
                  <div className={styles.metricVal}>
                    {output.totalRequiredSteelAstotMm2.toFixed(0)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    {output.requiredSteelPercentage.toFixed(2)}% ({output.requiredAreaPerFaceAsMm2.toFixed(0)} mm²/face)
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Provided Steel Astot</div>
                  <div className={styles.metricVal}>
                    {output.totalProvidedSteelAstotMm2.toFixed(0)} <span className={styles.metricUnit}>mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    {output.providedSteelPercentage.toFixed(2)}% ({output.totalBarsProvided}×Ø{output.inputs.mainBarDiameterMm})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Neutral Axis Depth x</div>
                  <div className={styles.metricVal}>
                    {output.neutralAxisDepthXMm.toFixed(1)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>Stress block dc: {output.concreteStressBlockDepthDcMm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Concrete Force Fc</div>
                  <div className={styles.metricVal}>
                    {output.concreteCompressiveForceFcKn.toFixed(1)} <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>Moment Mc: {output.concreteMomentAboutCentroidMcKnm.toFixed(1)} kN·m</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Comp. Stress fsc</div>
                  <div className={styles.metricVal}>
                    {output.steelCompressionStressFscMpa.toFixed(1)} <span className={styles.metricUnit}>N/mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    Strain: {output.steelCompressionStrainEpsSc.toFixed(5)} ({output.isCompressionSteelYielded ? "Yielded" : "Elastic"})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Tens. Stress fst</div>
                  <div className={styles.metricVal}>
                    {output.steelTensionStressFstMpa.toFixed(1)} <span className={styles.metricUnit}>N/mm²</span>
                  </div>
                  <div className={styles.metricSub}>
                    Strain: {output.steelTensionStrainEpsSt.toFixed(5)} ({output.isTensionSteelYielded ? "Yielded" : "Elastic"})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Enhanced Shear vc&apos;</div>
                  <div className={styles.metricVal}>
                    {output.enhancedConcreteShearResistanceVcPrimeMpa.toFixed(2)} <span className={styles.metricUnit}>N/mm²</span>
                  </div>
                  <div className={styles.metricSub}>Base vc: {output.baseConcreteShearResistanceVcMpa.toFixed(2)} N/mm²</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Max Shear Vc,max</div>
                  <div className={styles.metricVal}>
                    {output.maxShearCapacityWithoutLinksVcMaxKn.toFixed(1)} <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>
                    Applied V: {output.inputs.designShearVKn.toFixed(1)} kN (v: {output.appliedShearStressVMpa.toFixed(2)} N/mm²)
                  </div>
                </div>
              </div>

              {/* BS 8110 Compliance & Verification Table */}
              <div className={styles.panelTitle}>BS 8110-1:1997 Engineering Verification</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Design Check</th>
                      <th>Calculated Value</th>
                      <th>Code Limit / Requirement</th>
                      <th>Verdict</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Longitudinal Steel Capacity</td>
                      <td>Provided: {output.totalProvidedSteelAstotMm2.toFixed(0)} mm² ({output.providedSteelPercentage.toFixed(2)}%)</td>
                      <td>Required: {output.totalRequiredSteelAstotMm2.toFixed(0)} mm² (tolerance 2%)</td>
                      <td>
                        <span className={output.isSteelAreaAdequate ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isSteelAreaAdequate ? "PASS" : "INSUFFICIENT STEEL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Minimum Reinforcement (Cl 3.12.5.3)</td>
                      <td>{output.providedSteelPercentage.toFixed(2)}%</td>
                      <td>Min 0.40% Ac ({(0.004 * output.grossAreaAcMm2).toFixed(0)} mm²)</td>
                      <td>
                        <span className={output.isMinSteelSatisfied ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isMinSteelSatisfied ? "PASS" : "BELOW MINIMUM"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Maximum Reinforcement (Cl 3.12.5.3)</td>
                      <td>{output.providedSteelPercentage.toFixed(2)}%</td>
                      <td>Max 6.00% Ac ({(0.06 * output.grossAreaAcMm2).toFixed(0)} mm²)</td>
                      <td>
                        <span className={output.isMaxSteelSatisfied ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isMaxSteelSatisfied ? "PASS" : "EXCEEDS MAXIMUM"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Longitudinal Bar Spacing</td>
                      <td>Clear: {output.barClearSpacingMm.toFixed(1)} mm (cc: {output.barCenterSpacingMm.toFixed(1)} mm)</td>
                      <td>Min: {Math.max(25, output.inputs.mainBarDiameterMm)} mm · Max: 300 mm</td>
                      <td>
                        <span className={output.isBarSpacingAdequate ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isBarSpacingAdequate ? "PASS" : "SPACING VIOLATION"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Enhanced Shear Capacity (Cl 3.4.5.12)</td>
                      <td>v = {output.appliedShearStressVMpa.toFixed(3)} N/mm² (V = {output.inputs.designShearVKn} kN)</td>
                      <td>vc&apos; = {output.enhancedConcreteShearResistanceVcPrimeMpa.toFixed(3)} N/mm² (Vc,max = {output.maxShearCapacityWithoutLinksVcMaxKn.toFixed(1)} kN)</td>
                      <td>
                        <span className={output.isShearPass ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isShearPass ? "PASS (NO SHEAR REBAR REQ.)" : "FAIL (SHEAR REBAR REQ.)"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Containment Link Pitch (Cl 3.12.7.2)</td>
                      <td>Max spacing: {output.governingLinkSpacingMm} mm</td>
                      <td>Min(12×Øbar, b, h, 300 mm) = {output.nominalLinkSpacingMm} mm</td>
                      <td>
                        <span className={styles.statusBadgePass}>NOMINAL LINKS (Ø{output.inputs.linksDiameterMm} @ {output.governingLinkSpacingMm} mm)</span>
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
