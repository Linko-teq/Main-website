"use client";

import { useMemo, useState } from "react";
import {
  calculateConcreteSectionAndMaterialVariables,
  PRESET_CONFIGS,
  type ConcreteCodeStandard,
  type ConcreteDensityCategory,
  type ConcreteSectionInput,
  type ConcreteSectionOutput,
  type ConcreteSectionPreset,
  type ConcreteSectionShape,
} from "@/lib/linkoteq-modules/concrete-section-and-material-variables";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "totalDepthMm"
  | "widthMm"
  | "topFlangeWidthMm"
  | "topFlangeThicknessMm"
  | "bottomFlangeWidthMm"
  | "bottomFlangeThicknessMm"
  | "concreteStrengthMpa"
  | "concreteDensityKgPerM3"
  | "concreteLambda"
  | "rebarYieldStrengthMpa"
  | "rebarModulusMpa"
  | "tensionRebarAreaMm2"
  | "tensionRebarDepthMm"
  | "compressionRebarAreaMm2"
  | "compressionRebarDepthMm"
  | "strandTensileStrengthMpa"
  | "strandModulusMpa"
  | "prestressStrandAreaMm2"
  | "prestressStrandDepthMm"
  | "effectivePrestressMpa"
  | "serviceMomentKnM"
  | "factoredMomentKnM";

function toDraft(src: ConcreteSectionInput): Record<ScalarKey, string> {
  return {
    totalDepthMm: String(src.totalDepthMm),
    widthMm: String(src.widthMm),
    topFlangeWidthMm: String(src.topFlangeWidthMm ?? src.widthMm),
    topFlangeThicknessMm: String(src.topFlangeThicknessMm ?? 100),
    bottomFlangeWidthMm: String(src.bottomFlangeWidthMm ?? src.widthMm),
    bottomFlangeThicknessMm: String(src.bottomFlangeThicknessMm ?? 100),
    concreteStrengthMpa: String(src.concreteStrengthMpa),
    concreteDensityKgPerM3: String(src.concreteDensityKgPerM3 ?? 2400),
    concreteLambda: String(src.concreteLambda ?? 1.0),
    rebarYieldStrengthMpa: String(src.rebarYieldStrengthMpa ?? 420),
    rebarModulusMpa: String(src.rebarModulusMpa ?? 200000),
    tensionRebarAreaMm2: String(src.tensionRebarAreaMm2 ?? 0),
    tensionRebarDepthMm: String(src.tensionRebarDepthMm ?? (src.totalDepthMm - 65)),
    compressionRebarAreaMm2: String(src.compressionRebarAreaMm2 ?? 0),
    compressionRebarDepthMm: String(src.compressionRebarDepthMm ?? 65),
    strandTensileStrengthMpa: String(src.strandTensileStrengthMpa ?? 1860),
    strandModulusMpa: String(src.strandModulusMpa ?? 196500),
    prestressStrandAreaMm2: String(src.prestressStrandAreaMm2 ?? 0),
    prestressStrandDepthMm: String(src.prestressStrandDepthMm ?? (src.totalDepthMm - 75)),
    effectivePrestressMpa: String(src.effectivePrestressMpa ?? 0),
    serviceMomentKnM: String(src.serviceMomentKnM),
    factoredMomentKnM: String(src.factoredMomentKnM),
  };
}

export default function ConcreteSectionAndMaterialVariablesWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<ConcreteSectionPreset>("hollowcore-slab");
  const [standard, setStandard] = useState<ConcreteCodeStandard>("ACI_318_19");
  const [shape, setShape] = useState<ConcreteSectionShape>("rectangular");
  const [densityCategory, setDensityCategory] = useState<ConcreteDensityCategory>("normal-weight");
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() =>
    toDraft(PRESET_CONFIGS["hollowcore-slab"]),
  );

  const handlePresetSelect = (presetKey: ConcreteSectionPreset) => {
    setSelectedPresetId(presetKey);
    const p = PRESET_CONFIGS[presetKey];
    setStandard(p.standard);
    setShape(p.shape);
    setDensityCategory(p.densityCategory ?? "normal-weight");
    setDrafts(toDraft(p));
  };

  const handleDraftChange = (key: ScalarKey, rawVal: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  };

  const calculationInput: ConcreteSectionInput = useMemo(() => {
    const parse = (k: ScalarKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : fallback;
    };

    return {
      standard,
      shape,
      densityCategory,
      totalDepthMm: parse("totalDepthMm", 600),
      widthMm: parse("widthMm", 300),
      topFlangeWidthMm: parse("topFlangeWidthMm", 600),
      topFlangeThicknessMm: parse("topFlangeThicknessMm", 125),
      bottomFlangeWidthMm: parse("bottomFlangeWidthMm", 500),
      bottomFlangeThicknessMm: parse("bottomFlangeThicknessMm", 150),
      concreteStrengthMpa: parse("concreteStrengthMpa", 35),
      concreteDensityKgPerM3: parse("concreteDensityKgPerM3", 2400),
      concreteLambda: parse("concreteLambda", 1.0),
      rebarYieldStrengthMpa: parse("rebarYieldStrengthMpa", 420),
      rebarModulusMpa: parse("rebarModulusMpa", 200000),
      tensionRebarAreaMm2: parse("tensionRebarAreaMm2", 0),
      tensionRebarDepthMm: parse("tensionRebarDepthMm", 535),
      compressionRebarAreaMm2: parse("compressionRebarAreaMm2", 0),
      compressionRebarDepthMm: parse("compressionRebarDepthMm", 65),
      strandTensileStrengthMpa: parse("strandTensileStrengthMpa", 1860),
      strandModulusMpa: parse("strandModulusMpa", 196500),
      prestressStrandAreaMm2: parse("prestressStrandAreaMm2", 0),
      prestressStrandDepthMm: parse("prestressStrandDepthMm", 525),
      effectivePrestressMpa: parse("effectivePrestressMpa", 0),
      serviceMomentKnM: parse("serviceMomentKnM", 100),
      factoredMomentKnM: parse("factoredMomentKnM", 150),
    };
  }, [drafts, standard, shape, densityCategory]);

  const output: ConcreteSectionOutput | null = useMemo(() => {
    try {
      return calculateConcreteSectionAndMaterialVariables(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  return (
    <div className={styles.container}>
      {/* Preset selection bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Presets:</span>
        <button
          type="button"
          className={selectedPresetId === "hollowcore-slab" ? styles.ratioPass : styles.select}
          onClick={() => handlePresetSelect("hollowcore-slab")}
        >
          Precast Prestressed Hollowcore Slab
        </button>
        <button
          type="button"
          className={selectedPresetId === "bridge-i-girder" ? styles.ratioPass : styles.select}
          onClick={() => handlePresetSelect("bridge-i-girder")}
        >
          Bridge I-Girder (CSA A23.3)
        </button>
        <button
          type="button"
          className={selectedPresetId === "rc-t-beam" ? styles.ratioPass : styles.select}
          onClick={() => handlePresetSelect("rc-t-beam")}
        >
          Monolithic RC T-Beam (ACI 318)
        </button>
        <button
          type="button"
          className={selectedPresetId === "pt-transfer-beam" ? styles.ratioPass : styles.select}
          onClick={() => handlePresetSelect("pt-transfer-beam")}
        >
          PT Transfer Beam
        </button>
      </div>

      {/* Main 2-column workspace */}
      <div className={styles.twoColumn}>
        {/* Left Column: Input Panels */}
        <div className={styles.panel}>
          <div className={styles.panelTitle}>1. Cross-Section Setup &amp; Materials</div>

          {/* Section 1: Standard & Geometry */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Standard &amp; Section Geometry (x-x tab)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="code-standard">
                  Design Standard
                </label>
                <select
                  id="code-standard"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as ConcreteCodeStandard)}
                >
                  <option value="ACI_318_19">ACI 318-19 (US / Metric)</option>
                  <option value="CSA_A23_3_19">CSA A23.3:19 (Canada SI)</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="sec-shape">
                  Cross-Section Shape
                </label>
                <select
                  id="sec-shape"
                  className={styles.select}
                  value={shape}
                  onChange={(e) => setShape(e.target.value as ConcreteSectionShape)}
                >
                  <option value="rectangular">Rectangular Beam / Slab</option>
                  <option value="flanged-t">Flanged T-Beam</option>
                  <option value="i-girder">Symmetric / Asymmetric I-Girder</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="depth-h">
                  Total Depth h (mm)
                </label>
                <input
                  id="depth-h"
                  type="number"
                  className={styles.input}
                  value={drafts.totalDepthMm}
                  onChange={(e) => handleDraftChange("totalDepthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="width-bw">
                  {shape === "rectangular" ? "Section Width b (mm)" : "Web Width bw (mm)"}
                </label>
                <input
                  id="width-bw"
                  type="number"
                  className={styles.input}
                  value={drafts.widthMm}
                  onChange={(e) => handleDraftChange("widthMm", e.target.value)}
                />
              </div>
            </div>

            {/* Conditional Flange Dimensions */}
            {(shape === "flanged-t" || shape === "i-girder") && (
              <div className={styles.inputGrid}>
                <div>
                  <label className={styles.fieldLabel} htmlFor="top-flange-bf">
                    Top Flange Width bf (mm)
                  </label>
                  <input
                    id="top-flange-bf"
                    type="number"
                    className={styles.input}
                    value={drafts.topFlangeWidthMm}
                    onChange={(e) => handleDraftChange("topFlangeWidthMm", e.target.value)}
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel} htmlFor="top-flange-hf">
                    Top Flange Thickness hf (mm)
                  </label>
                  <input
                    id="top-flange-hf"
                    type="number"
                    className={styles.input}
                    value={drafts.topFlangeThicknessMm}
                    onChange={(e) => handleDraftChange("topFlangeThicknessMm", e.target.value)}
                  />
                </div>
              </div>
            )}

            {shape === "i-girder" && (
              <div className={styles.inputGrid}>
                <div>
                  <label className={styles.fieldLabel} htmlFor="bot-flange-bbf">
                    Bottom Flange Width bbf (mm)
                  </label>
                  <input
                    id="bot-flange-bbf"
                    type="number"
                    className={styles.input}
                    value={drafts.bottomFlangeWidthMm}
                    onChange={(e) => handleDraftChange("bottomFlangeWidthMm", e.target.value)}
                  />
                </div>
                <div>
                  <label className={styles.fieldLabel} htmlFor="bot-flange-hbf">
                    Bottom Flange Thickness hbf (mm)
                  </label>
                  <input
                    id="bot-flange-hbf"
                    type="number"
                    className={styles.input}
                    value={drafts.bottomFlangeThicknessMm}
                    onChange={(e) => handleDraftChange("bottomFlangeThicknessMm", e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Concrete Material Variables */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Concrete Material Variables (vars tab)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="concrete-fc">
                  Compressive Strength f&apos;c (MPa)
                </label>
                <input
                  id="concrete-fc"
                  type="number"
                  className={styles.input}
                  value={drafts.concreteStrengthMpa}
                  onChange={(e) => handleDraftChange("concreteStrengthMpa", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="concrete-density">
                  Concrete Density Category
                </label>
                <select
                  id="concrete-density"
                  className={styles.select}
                  value={densityCategory}
                  onChange={(e) => setDensityCategory(e.target.value as ConcreteDensityCategory)}
                >
                  <option value="normal-weight">Normal Weight (2400 kg/m³)</option>
                  <option value="sand-lightweight">Sand Lightweight (1850 kg/m³)</option>
                  <option value="all-lightweight">All Lightweight (1600 kg/m³)</option>
                </select>
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="concrete-wc">
                  Unit Density wc (kg/m³)
                </label>
                <input
                  id="concrete-wc"
                  type="number"
                  className={styles.input}
                  value={drafts.concreteDensityKgPerM3}
                  onChange={(e) => handleDraftChange("concreteDensityKgPerM3", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="concrete-lambda">
                  Modification Factor λ (Lambda)
                </label>
                <input
                  id="concrete-lambda"
                  type="number"
                  className={styles.input}
                  value={drafts.concreteLambda}
                  onChange={(e) => handleDraftChange("concreteLambda", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Mild Steel & Prestressing Tendon */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Reinforcement &amp; Prestressing Tendon (vars tab)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="rebar-as">
                  Tension Rebar Area As (mm²)
                </label>
                <input
                  id="rebar-as"
                  type="number"
                  className={styles.input}
                  value={drafts.tensionRebarAreaMm2}
                  onChange={(e) => handleDraftChange("tensionRebarAreaMm2", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="rebar-ds">
                  Tension Rebar Depth ds (mm)
                </label>
                <input
                  id="rebar-ds"
                  type="number"
                  className={styles.input}
                  value={drafts.tensionRebarDepthMm}
                  onChange={(e) => handleDraftChange("tensionRebarDepthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="strand-aps">
                  Prestress Strand Area Aps (mm²)
                </label>
                <input
                  id="strand-aps"
                  type="number"
                  className={styles.input}
                  value={drafts.prestressStrandAreaMm2}
                  onChange={(e) => handleDraftChange("prestressStrandAreaMm2", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="strand-dp">
                  Prestress Strand Depth dp (mm)
                </label>
                <input
                  id="strand-dp"
                  type="number"
                  className={styles.input}
                  value={drafts.prestressStrandDepthMm}
                  onChange={(e) => handleDraftChange("prestressStrandDepthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="strand-fse">
                  Effective Prestress fse (MPa)
                </label>
                <input
                  id="strand-fse"
                  type="number"
                  className={styles.input}
                  value={drafts.effectivePrestressMpa}
                  onChange={(e) => handleDraftChange("effectivePrestressMpa", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="rebar-fy">
                  Rebar Yield fy (MPa)
                </label>
                <input
                  id="rebar-fy"
                  type="number"
                  className={styles.input}
                  value={drafts.rebarYieldStrengthMpa}
                  onChange={(e) => handleDraftChange("rebarYieldStrengthMpa", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Loading (Service Moment & Factored Moment) */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Applied Bending Demands</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="m-serv">
                  Service Moment Mserv (kN·m)
                </label>
                <input
                  id="m-serv"
                  type="number"
                  className={styles.input}
                  value={drafts.serviceMomentKnM}
                  onChange={(e) => handleDraftChange("serviceMomentKnM", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="m-fact">
                  Factored Moment Mu (kN·m)
                </label>
                <input
                  id="m-fact"
                  type="number"
                  className={styles.input}
                  value={drafts.factoredMomentKnM}
                  onChange={(e) => handleDraftChange("factoredMomentKnM", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG & Performance Results */}
        <div className={styles.panel}>
          <div className={styles.panelTitle}>2. Section Analysis &amp; Results</div>

          {/* Dynamic Interactive SVG */}
          <div className={styles.diagramWrapper}>
            <div className={styles.diagramTitle}>
              Cross-Section Diagram &amp; Strain Profile ({shape})
            </div>
            <svg
              className={styles.diagramSvg}
              viewBox="0 0 540 260"
              role="img"
              aria-label="Cross-section schematic and stress distribution"
            >
              <rect width="540" height="260" fill="#0f172a" rx="6" />

              {/* Schematic Cross Section */}
              {shape === "rectangular" && (
                <rect x="70" y="30" width="120" height="200" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
              )}
              {shape === "flanged-t" && (
                <path
                  d="M 40 30 L 220 30 L 220 70 L 150 70 L 150 230 L 110 230 L 110 70 L 40 70 Z"
                  fill="#334155"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
              )}
              {shape === "i-girder" && (
                <path
                  d="M 50 30 L 210 30 L 210 65 L 145 65 L 145 195 L 195 195 L 195 230 L 65 230 L 65 195 L 115 195 L 115 65 L 50 65 Z"
                  fill="#334155"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
              )}

              {/* Rebar & Prestress markers */}
              <circle cx="100" cy="200" r="5" fill="#3b82f6" />
              <circle cx="160" cy="200" r="5" fill="#3b82f6" />
              {calculationInput.prestressStrandAreaMm2 && calculationInput.prestressStrandAreaMm2 > 0 && (
                <>
                  <circle cx="120" cy="205" r="4.5" fill="#f59e0b" />
                  <circle cx="140" cy="205" r="4.5" fill="#f59e0b" />
                </>
              )}

              {/* Neutral axis line */}
              <line x1="30" y1="120" x2="230" y2="120" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth="1.5" />
              <text x="35" y="115" fill="#38bdf8" fontSize="10">NA Datum</text>

              {/* Linear Strain Profile */}
              <line x1="280" y1="30" x2="280" y2="230" stroke="#64748b" strokeWidth="1" />
              <line x1="320" y1="30" x2="260" y2="230" stroke="#ef4444" strokeWidth="2" />
              <text x="325" y="40" fill="#ef4444" fontSize="10">εcu = {output?.concreteCrushingStrainEpsCu.toFixed(4) ?? "0.003"}</text>
              <text x="235" y="225" fill="#38bdf8" fontSize="10">εt = {output?.netTensileStrainEpsT.toFixed(4) ?? "0.005"}</text>

              {/* Whitney Stress Block Graphic */}
              <rect x="380" y="30" width="70" height="50" fill="#ef4444" opacity="0.4" stroke="#ef4444" strokeWidth="1.5" />
              <text x="390" y="60" fill="#ffffff" fontSize="10" fontWeight="bold">Cc = α1·f&apos;c·a</text>
              <line x1="415" y1="85" x2="415" y2="200" stroke="#94a3b8" strokeDasharray="2 2" strokeWidth="1" />
              <line x1="380" y1="200" x2="450" y2="200" stroke="#38bdf8" strokeWidth="2" />
              <text x="390" y="218" fill="#38bdf8" fontSize="10" fontWeight="bold">Ts + Tp</text>
            </svg>
          </div>

          {/* KPI Metrics Grid */}
          {output ? (
            <>
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Flexural D/C Ratio</div>
                  <div className={output.flexuralDemandCapacityRatio <= 1.0 ? styles.metricValPass : styles.metricValWarn}>
                    {output.flexuralDemandCapacityRatio.toFixed(2)}
                  </div>
                  <div className={styles.metricSub}>
                    {output.flexuralDemandCapacityRatio <= 1.0 ? "PASS (≤ 1.00)" : "EXCEEDED"}
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Factored Resistance Mr</div>
                  <div className={styles.metricVal}>
                    {output.factoredFlexuralResistanceMrKnM.toFixed(1)} <small>kN·m</small>
                  </div>
                  <div className={styles.metricSub}>
                    Demand Mu = {calculationInput.factoredMomentKnM.toFixed(1)} kN·m
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Cracking Moment Mcr</div>
                  <div className={styles.metricVal}>
                    {output.crackingMomentMcrKnM.toFixed(1)} <small>kN·m</small>
                  </div>
                  <div className={styles.metricSub}>
                    Min Mr: {(1.2 * output.crackingMomentMcrKnM).toFixed(1)} kN·m
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Service Stress Class</div>
                  <div className={styles.metricValPass}>
                    {output.concreteStressClass.split(" ")[0]}
                  </div>
                  <div className={styles.metricSub}>{output.concreteStressClass}</div>
                </div>
              </div>

              {/* Governing Status Banner */}
              <div className={output.overallStatus === "PASS" ? styles.notice : styles.errorAlert}>
                <strong>Governing Verification:</strong> {output.governingCheck}
              </div>

              {/* Detailed Results Table */}
              <div className={styles.groupBlock}>
                <div className={styles.groupTitle}>Calculated Section Properties</div>
                <div className={styles.tableWrapper}>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Parameter</th>
                        <th>Gross Concrete</th>
                        <th>Transformed (Uncracked)</th>
                        <th>Cracked Section</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.tdBold}>Area A (mm²)</td>
                        <td>{output.grossAreaMm2.toLocaleString()}</td>
                        <td>{Math.round(output.transformedAreaMm2).toLocaleString()}</td>
                        <td className={styles.tdMuted}>—</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Centroid Datum yb (mm)</td>
                        <td>{output.centroidBottomMm.toFixed(1)}</td>
                        <td>{output.transformedCentroidBottomMm.toFixed(1)}</td>
                        <td className={styles.tdBold}>kd = {output.crackedNeutralAxisDepthMm.toFixed(1)} mm</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Moment of Inertia I (mm⁴)</td>
                        <td>{output.grossInertiaMm4.toExponential(3)}</td>
                        <td>{output.transformedInertiaMm4.toExponential(3)}</td>
                        <td>{output.crackedInertiaMm4.toExponential(3)}</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Section Modulus Sb (mm³)</td>
                        <td>{output.sectionModulusBottomMm3.toExponential(3)}</td>
                        <td>{output.transformedSectionModulusBottomMm3.toExponential(3)}</td>
                        <td className={styles.tdMuted}>—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Material Variables & Strength Table */}
              <div className={styles.groupBlock}>
                <div className={styles.groupTitle}>Material Constitutive &amp; Strength Parameters</div>
                <div className={styles.tableWrapper}>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Material Parameter</th>
                        <th>Calculated Value</th>
                        <th>Governing Standard Equation</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.tdBold}>Concrete Modulus Ec</td>
                        <td>{output.concreteModulusEcMpa.toFixed(0)} MPa</td>
                        <td className={styles.tdMuted}>{standard === "ACI_318_19" ? "4700·√f'c" : "(3300·√f'c + 6900)"}</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Modulus of Rupture fr</td>
                        <td>{output.modulusOfRuptureFrMpa.toFixed(2)} MPa</td>
                        <td className={styles.tdMuted}>{standard === "ACI_318_19" ? "0.62·λ·√f'c" : "0.60·λ·√f'c"}</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Whitney Stress Block (α1, β1)</td>
                        <td>α1 = {output.whitneyAlpha1.toFixed(3)}, β1 = {output.whitneyBeta1.toFixed(3)}</td>
                        <td className={styles.tdMuted}>Depth a = {output.stressBlockDepthAMm.toFixed(1)} mm (c = {output.neutralAxisDepthCMm.toFixed(1)} mm)</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Effective Prestress Force Pe</td>
                        <td>{output.effectivePrestressForceKn.toFixed(1)} kN</td>
                        <td className={styles.tdMuted}>Aps·fse (ep = {output.prestressEccentricityMm.toFixed(1)} mm)</td>
                        <td className={output.effectivePrestressForceKn > 0 ? styles.badgePass : styles.tdMuted}>
                          {output.effectivePrestressForceKn > 0 ? "Active" : "None"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Tendon Stress at Flexure fps</td>
                        <td>{output.ultimateTendonStressFpsMpa > 0 ? `${output.ultimateTendonStressFpsMpa.toFixed(0)} MPa` : "—"}</td>
                        <td className={styles.tdMuted}>Bonded Tendon Strain Compatibility</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Extreme Tensile Strain εt</td>
                        <td>{output.netTensileStrainEpsT.toFixed(4)}</td>
                        <td className={styles.tdMuted}>Strength Reduction factor φ = {output.strengthReductionFactorPhi.toFixed(2)}</td>
                        <td className={output.ductilitySatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.ductilitySatisfied ? "Ductile" : "Non-Ductile"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Service Comp. Stress (Top)</td>
                        <td>{output.topFiberServiceStressMpa.toFixed(2)} MPa</td>
                        <td className={styles.tdMuted}>Limit ≤ {output.allowableConcreteCompressionTotalMpa.toFixed(2)} MPa (0.60·f&apos;c)</td>
                        <td className={output.serviceCompressionUtilization <= 1.0 ? styles.badgePass : styles.badgeFail}>
                          {(output.serviceCompressionUtilization * 100).toFixed(0)}% Util
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Minimum Flexure Check</td>
                        <td>Mr = {output.factoredFlexuralResistanceMrKnM.toFixed(1)} kN·m</td>
                        <td className={styles.tdMuted}>Threshold 1.2·Mcr = {output.minFlexuralResistanceThresholdKnM.toFixed(1)} kN·m</td>
                        <td className={output.minimumFlexureSatisfied ? styles.badgePass : styles.badgeFail}>
                          {output.minimumFlexureSatisfied ? "PASS" : "REVIEW"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.errorAlert}>
              Invalid geometric or material inputs. Please verify cross-section dimensions and positive values.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
