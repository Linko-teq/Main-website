"use client";

import { useMemo, useState } from "react";
import {
  calculateSteelPlateCompression,
  END_RESTRAINT_VALUES,
  STEEL_GRADE_PRESETS,
  STEEL_PLATE_PRESETS,
  type AiscDesignMethod,
  type EndRestraintPreset,
  type PlateEdgeSupportType,
  type StandardSteelGrade,
  type SteelPlateCompressionInput,
  type SteelStandard,
} from "@/lib/linkoteq-modules/steel-plate-compression";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "widthMm"
  | "thicknessMm"
  | "yieldStrengthFyMpa"
  | "elasticModulusEMpa"
  | "lengthXAxisMm"
  | "effectiveLengthFactorKx"
  | "lengthYAxisMm"
  | "effectiveLengthFactorKy"
  | "factoredLoadDemandKn";

function toDraft(src: SteelPlateCompressionInput): Record<ScalarDraftKey, string> {
  return {
    widthMm: String(src.widthMm),
    thicknessMm: String(src.thicknessMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa),
    elasticModulusEMpa: String(src.elasticModulusEMpa),
    lengthXAxisMm: String(src.lengthXAxisMm),
    effectiveLengthFactorKx: String(src.effectiveLengthFactorKx),
    lengthYAxisMm: String(src.lengthYAxisMm),
    effectiveLengthFactorKy: String(src.effectiveLengthFactorKy),
    factoredLoadDemandKn: String(src.factoredLoadDemandKn),
  };
}

export default function SteelPlateCompressionWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("gusset-plate-csa");
  const [standard, setStandard] = useState<SteelStandard>("CSA_S16");
  const [aiscMethod, setAiscMethod] = useState<AiscDesignMethod>("LRFD");
  const [steelGrade, setSteelGrade] = useState<StandardSteelGrade>("CSA_350W");
  const [edgeSupportType, setEdgeSupportType] = useState<PlateEdgeSupportType>("stiffened");
  const [endRestraintX, setEndRestraintX] = useState<EndRestraintPreset>("fixed-fixed");
  const [endRestraintY, setEndRestraintY] = useState<EndRestraintPreset>("pinned-pinned");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(STEEL_PLATE_PRESETS["gusset-plate-csa"]),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = STEEL_PLATE_PRESETS[presetKey];
    if (!p) return;
    setStandard(p.standard);
    setAiscMethod(p.aiscMethod ?? "LRFD");
    setSteelGrade(p.steelGrade);
    setEdgeSupportType(p.edgeSupportType);
    setDrafts(toDraft(p));
  };

  const handleGradeSelect = (gradeKey: StandardSteelGrade) => {
    setSteelGrade(gradeKey);
    const preset = STEEL_GRADE_PRESETS[gradeKey];
    if (preset && gradeKey !== "CUSTOM") {
      setDrafts((prev) => ({
        ...prev,
        yieldStrengthFyMpa: String(preset.fyMpa),
      }));
    }
  };

  const handleRestraintXSelect = (presetKey: EndRestraintPreset) => {
    setEndRestraintX(presetKey);
    const val = END_RESTRAINT_VALUES[presetKey];
    if (val && presetKey !== "custom") {
      setDrafts((prev) => ({
        ...prev,
        effectiveLengthFactorKx: String(val.kRecommended),
      }));
    }
  };

  const handleRestraintYSelect = (presetKey: EndRestraintPreset) => {
    setEndRestraintY(presetKey);
    const val = END_RESTRAINT_VALUES[presetKey];
    if (val && presetKey !== "custom") {
      setDrafts((prev) => ({
        ...prev,
        effectiveLengthFactorKy: String(val.kRecommended),
      }));
    }
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    const normalized = normalizeNumericDraft(raw);
    setDrafts((prev) => ({ ...prev, [key]: normalized }));
  };

  const parsedInput = useMemo<SteelPlateCompressionInput | null>(() => {
    const b = Number.parseFloat(drafts.widthMm);
    const t = Number.parseFloat(drafts.thicknessMm);
    const Fy = Number.parseFloat(drafts.yieldStrengthFyMpa);
    const E = Number.parseFloat(drafts.elasticModulusEMpa);
    const Lx = Number.parseFloat(drafts.lengthXAxisMm);
    const Kx = Number.parseFloat(drafts.effectiveLengthFactorKx);
    const Ly = Number.parseFloat(drafts.lengthYAxisMm);
    const Ky = Number.parseFloat(drafts.effectiveLengthFactorKy);
    const demandKn = Number.parseFloat(drafts.factoredLoadDemandKn);

    if (
      !Number.isFinite(b) || b <= 0 ||
      !Number.isFinite(t) || t <= 0 ||
      !Number.isFinite(Fy) || Fy <= 0 ||
      !Number.isFinite(E) || E <= 0 ||
      !Number.isFinite(Lx) || Lx <= 0 ||
      !Number.isFinite(Kx) || Kx <= 0 ||
      !Number.isFinite(Ly) || Ly <= 0 ||
      !Number.isFinite(Ky) || Ky <= 0 ||
      !Number.isFinite(demandKn) || demandKn < 0
    ) {
      return null;
    }

    return {
      standard,
      aiscMethod,
      steelGrade,
      yieldStrengthFyMpa: Fy,
      elasticModulusEMpa: E,
      widthMm: b,
      thicknessMm: t,
      lengthXAxisMm: Lx,
      effectiveLengthFactorKx: Kx,
      lengthYAxisMm: Ly,
      effectiveLengthFactorKy: Ky,
      edgeSupportType,
      factoredLoadDemandKn: demandKn,
    };
  }, [drafts, standard, aiscMethod, steelGrade, edgeSupportType]);

  const output = useMemo(() => {
    if (!parsedInput) return null;
    return calculateSteelPlateCompression(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset selection bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Steel Plate Presets:</span>
        <button
          type="button"
          className={
            selectedPresetId === "gusset-plate-csa"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("gusset-plate-csa")}
        >
          Gusset Plate (CSA 350W)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "column-base-stiffener-aisc"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("column-base-stiffener-aisc")}
        >
          Base Stiffener (AISC A36)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "hanger-strut-slender-csa"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("hanger-strut-slender-csa")}
        >
          Hanger Strut (CSA 350W)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "cover-plate-flange-aisc"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("cover-plate-flange-aisc")}
        >
          Cover Plate (AISC Gr 50)
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Standard &amp; Parameters</h2>

          {/* Section 1: Standard & Steel Material */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Standard &amp; Steel Grade</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="standard-select">
                  Design Standard
                </label>
                <select
                  id="standard-select"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as SteelStandard)}
                >
                  <option value="CSA_S16">CSA S16:19 (Canada - Limit States Design)</option>
                  <option value="AISC_360">AISC 360-22 (United States)</option>
                </select>
              </div>

              {standard === "AISC_360" && (
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="aisc-method-select">
                    Design Method
                  </label>
                  <select
                    id="aisc-method-select"
                    className={styles.select}
                    value={aiscMethod}
                    onChange={(e) => setAiscMethod(e.target.value as AiscDesignMethod)}
                  >
                    <option value="LRFD">LRFD (φ = 0.90)</option>
                    <option value="ASD">ASD (Ω = 1.67)</option>
                  </select>
                </div>
              )}

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="steel-grade-select">
                  Steel Specification Grade
                </label>
                <select
                  id="steel-grade-select"
                  className={styles.select}
                  value={steelGrade}
                  onChange={(e) => handleGradeSelect(e.target.value as StandardSteelGrade)}
                >
                  {Object.entries(STEEL_GRADE_PRESETS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="yield-strength-input">
                  Yield Strength Fy (MPa)
                </label>
                <input
                  id="yield-strength-input"
                  type="number"
                  className={styles.input}
                  value={drafts.yieldStrengthFyMpa}
                  onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
                  min="50"
                  max="1200"
                  step="5"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="elastic-modulus-input">
                  Elastic Modulus E (MPa)
                </label>
                <input
                  id="elastic-modulus-input"
                  type="number"
                  className={styles.input}
                  value={drafts.elasticModulusEMpa}
                  onChange={(e) => updateDraft("elasticModulusEMpa", e.target.value)}
                  min="150000"
                  max="250000"
                  step="1000"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Plate Cross-Section Geometry */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Cross Section Geometry</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="width-input">
                  Plate Width b (mm)
                </label>
                <input
                  id="width-input"
                  type="number"
                  className={styles.input}
                  value={drafts.widthMm}
                  onChange={(e) => updateDraft("widthMm", e.target.value)}
                  min="10"
                  max="3000"
                  step="5"
                />
                <span style={{ fontSize: "0.75rem", color: "var(--color-muted, #64748b)" }}>Strong-axis dimension (in-plane)</span>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="thickness-input">
                  Plate Thickness t (mm)
                </label>
                <input
                  id="thickness-input"
                  type="number"
                  className={styles.input}
                  value={drafts.thicknessMm}
                  onChange={(e) => updateDraft("thicknessMm", e.target.value)}
                  min="2"
                  max="200"
                  step="1"
                />
                <span style={{ fontSize: "0.75rem", color: "var(--color-muted, #64748b)" }}>Weak-axis dimension (out-of-plane)</span>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="edge-support-select">
                  Plate Edge Support (Local Buckling)
                </label>
                <select
                  id="edge-support-select"
                  className={styles.select}
                  value={edgeSupportType}
                  onChange={(e) => setEdgeSupportType(e.target.value as PlateEdgeSupportType)}
                >
                  <option value="stiffened">Stiffened Element (Both Edges Supported)</option>
                  <option value="unstiffened">Unstiffened Element (One Edge Supported / Projecting)</option>
                  <option value="solid-bar-unsupported">Solid Flat Bar / Column (Edges Unsupported)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Unbraced Lengths & Restraints */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>3. Unbraced Lengths &amp; Restraints</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="restraint-x-select">
                  Strong-Axis End Restraint (x-axis)
                </label>
                <select
                  id="restraint-x-select"
                  className={styles.select}
                  value={endRestraintX}
                  onChange={(e) => handleRestraintXSelect(e.target.value as EndRestraintPreset)}
                >
                  {Object.entries(END_RESTRAINT_VALUES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} (K = {v.kRecommended})
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="length-x-input">
                  Unbraced Length Lx (mm)
                </label>
                <input
                  id="length-x-input"
                  type="number"
                  className={styles.input}
                  value={drafts.lengthXAxisMm}
                  onChange={(e) => updateDraft("lengthXAxisMm", e.target.value)}
                  min="50"
                  max="20000"
                  step="50"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="kx-input">
                  Effective Length Factor Kx
                </label>
                <input
                  id="kx-input"
                  type="number"
                  className={styles.input}
                  value={drafts.effectiveLengthFactorKx}
                  onChange={(e) => updateDraft("effectiveLengthFactorKx", e.target.value)}
                  min="0.2"
                  max="5.0"
                  step="0.05"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="restraint-y-select">
                  Weak-Axis End Restraint (y-axis)
                </label>
                <select
                  id="restraint-y-select"
                  className={styles.select}
                  value={endRestraintY}
                  onChange={(e) => handleRestraintYSelect(e.target.value as EndRestraintPreset)}
                >
                  {Object.entries(END_RESTRAINT_VALUES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} (K = {v.kRecommended})
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="length-y-input">
                  Unbraced Length Ly (mm)
                </label>
                <input
                  id="length-y-input"
                  type="number"
                  className={styles.input}
                  value={drafts.lengthYAxisMm}
                  onChange={(e) => updateDraft("lengthYAxisMm", e.target.value)}
                  min="50"
                  max="20000"
                  step="50"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="ky-input">
                  Effective Length Factor Ky
                </label>
                <input
                  id="ky-input"
                  type="number"
                  className={styles.input}
                  value={drafts.effectiveLengthFactorKy}
                  onChange={(e) => updateDraft("effectiveLengthFactorKy", e.target.value)}
                  min="0.2"
                  max="5.0"
                  step="0.05"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Design Load Demand */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>4. Axial Compressive Load Demand</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="demand-input">
                  {standard === "CSA_S16"
                    ? "Factored Compressive Load Cf (kN)"
                    : aiscMethod === "LRFD"
                      ? "Factored Compressive Load Pu (kN)"
                      : "Service Compressive Load Pa (kN)"}
                </label>
                <input
                  id="demand-input"
                  type="number"
                  className={styles.input}
                  value={drafts.factoredLoadDemandKn}
                  onChange={(e) => updateDraft("factoredLoadDemandKn", e.target.value)}
                  min="0"
                  max="50000"
                  step="10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Results & Interactive Diagram */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Engineering Calculation Results</h2>

          {output ? (
            <>
              {/* Summary KPIs */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>
                    {output.standard === "CSA_S16"
                      ? "Factored Resistance Cr"
                      : output.aiscMethod === "LRFD"
                        ? "Design Strength φPn"
                        : "Allowable Strength Pn/Ω"}
                  </span>
                  <span className={styles.metricValPass}>
                    {output.capacityKn.toFixed(1)} kN
                  </span>
                  <span className={styles.metricSub}>
                    Critical stress: {output.capacity.criticalBucklingStressFcrMpa.toFixed(1)} MPa
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Governing Slenderness KL/r</span>
                  <span
                    className={
                      output.slenderness.slendernessPassed
                        ? styles.metricValPass
                        : styles.metricValWarn
                    }
                  >
                    {output.slenderness.governingSlenderness.toFixed(1)}
                  </span>
                  <span className={styles.metricSub}>
                    Limit: 200 ({output.slenderness.governingAxis} axis)
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Demand / Capacity (D/C)</span>
                  <span
                    className={
                      output.utilizationRatio <= 1.0
                        ? styles.metricValPass
                        : styles.metricValWarn
                    }
                  >
                    {output.utilizationRatio.toFixed(2)}
                  </span>
                  <span className={styles.metricSub}>
                    Demand: {output.demandKn.toFixed(1)} kN
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Design Status</span>
                  <span
                    className={
                      output.status === "PASS"
                        ? styles.badgePass
                        : styles.badgeFail
                    }
                    style={{ fontSize: "1.1rem", marginTop: "0.25rem" }}
                  >
                    {output.status}
                  </span>
                  <span className={styles.metricSub}>
                    {output.status === "PASS"
                      ? "All code limits satisfied"
                      : "Overstressed / Slender"}
                  </span>
                </div>
              </div>

              {/* Dynamic Interactive SVG Engineering Diagram */}
              <div style={{ marginTop: "1.25rem" }}>
                <h3 className={styles.groupTitle}>Plate Elevation &amp; Buckling Mode</h3>
                <div
                  style={{
                    background: "var(--color-surface, #ffffff)",
                    border: "1px solid var(--color-border, #e2e8f0)",
                    borderRadius: "8px",
                    padding: "1rem",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    viewBox="0 0 540 260"
                    width="100%"
                    height="240"
                    aria-label="Steel plate compression elevation and cross section diagram"
                    style={{ maxHeight: "240px" }}
                  >
                    <defs>
                      <marker
                        id="arrow-down"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#c53030" />
                      </marker>
                      <marker
                        id="arrow-up"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#c53030" />
                      </marker>
                    </defs>

                    {/* Background Grid Accent */}
                    <rect x="0" y="0" width="540" height="260" fill="#f8fafc" rx="6" />

                    {/* Column 1: Elevation & Buckling Curve */}
                    <g transform="translate(60, 20)">
                      <text x="60" y="16" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">
                        Elevation View (Ly = {output.section.thicknessMm} mm thick)
                      </text>

                      {/* Top Pin / Support */}
                      <polygon points="50,30 70,30 60,42" fill="#64748b" />
                      <line x1="40" y1="30" x2="80" y2="30" stroke="#475569" strokeWidth="2" />

                      {/* Compression Load Arrow Top */}
                      <line
                        x1="60"
                        y1="10"
                        x2="60"
                        y2="28"
                        stroke="#c53030"
                        strokeWidth="3"
                        markerEnd="url(#arrow-down)"
                      />

                      {/* Plate Straight Outline (dashed reference) */}
                      <line x1="60" y1="42" x2="60" y2="188" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />

                      {/* Buckled Deflection Curve (Weak Axis) */}
                      <path
                        d="M 60 42 Q 88 115 60 188"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="3.5"
                      />

                      {/* Bottom Pin / Support */}
                      <polygon points="50,200 70,200 60,188" fill="#64748b" />
                      <line x1="40" y1="200" x2="80" y2="200" stroke="#475569" strokeWidth="2" />

                      {/* Reaction Load Arrow Bottom */}
                      <line
                        x1="60"
                        y1="220"
                        x2="60"
                        y2="202"
                        stroke="#c53030"
                        strokeWidth="3"
                        markerEnd="url(#arrow-up)"
                      />

                      <text x="96" y="120" fontSize="11" fill="#1d4ed8" fontWeight="600">
                        Δmax (KL/r = {output.slenderness.governingSlenderness.toFixed(1)})
                      </text>
                    </g>

                    {/* Column 2: Cross Section (b x t) */}
                    <g transform="translate(280, 25)">
                      <text x="110" y="16" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">
                        Cross Section (b × t)
                      </text>

                      {/* Steel Plate Rectangle */}
                      <rect
                        x="30"
                        y="40"
                        width="160"
                        height="32"
                        fill="#93c5fd"
                        stroke="#1d4ed8"
                        strokeWidth="2"
                        rx="2"
                      />

                      {/* Centroid / Axes */}
                      <line x1="20" y1="56" x2="200" y2="56" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" />
                      <line x1="110" y1="30" x2="110" y2="82" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 3" />

                      <text x="206" y="60" fontSize="10" fill="#dc2626" fontWeight="bold">x (Strong)</text>
                      <text x="110" y="96" fontSize="10" fill="#059669" fontWeight="bold" textAnchor="middle">y (Weak)</text>

                      {/* Dimension Width b */}
                      <line x1="30" y1="110" x2="190" y2="110" stroke="#64748b" strokeWidth="1" />
                      <line x1="30" y1="105" x2="30" y2="115" stroke="#64748b" strokeWidth="1" />
                      <line x1="190" y1="105" x2="190" y2="115" stroke="#64748b" strokeWidth="1" />
                      <text x="110" y="124" fontSize="11" textAnchor="middle" fill="#334155">
                        b = {output.section.widthMm} mm
                      </text>

                      {/* Dimension Thickness t */}
                      <line x1="10" y1="40" x2="10" y2="72" stroke="#64748b" strokeWidth="1" />
                      <line x1="5" y1="40" x2="15" y2="40" stroke="#64748b" strokeWidth="1" />
                      <line x1="5" y1="72" x2="15" y2="72" stroke="#64748b" strokeWidth="1" />
                      <text x="6" y="90" fontSize="10" fill="#334155" textAnchor="middle">
                        t={output.section.thicknessMm}
                      </text>

                      {/* Section Summary Box */}
                      <rect x="20" y="140" width="180" height="56" fill="#ffffff" stroke="#e2e8f0" rx="4" />
                      <text x="30" y="158" fontSize="10" fill="#475569">
                        Area Ag: {output.section.areaMm2} mm²
                      </text>
                      <text x="30" y="172" fontSize="10" fill="#475569">
                        rx = {output.section.radiusOfGyrationXMm.toFixed(1)} mm | ry = {output.section.radiusOfGyrationYMm.toFixed(1)} mm
                      </text>
                      <text x="30" y="186" fontSize="10" fill="#475569">
                        Weight: {output.section.weightKgPerM.toFixed(2)} kg/m
                      </text>
                    </g>
                  </svg>
                </div>
              </div>

              {/* Governing Verification Table */}
              <div style={{ marginTop: "1.25rem" }}>
                <h3 className={styles.groupTitle}>Governing Design Checks</h3>
                <div className={styles.tableWrapper}>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Design Check</th>
                        <th>Calculated Value</th>
                        <th>Code Limit / Target</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.tdBold}>Governing Code Standard</td>
                        <td>{output.standard === "CSA_S16" ? "CSA S16:19 Cl. 13.3.1" : `AISC 360-22 ${output.aiscMethod}`}</td>
                        <td className={styles.tdMuted}>φ = 0.90</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Gross Cross-Section Area Ag</td>
                        <td>{output.section.areaMm2} mm²</td>
                        <td className={styles.tdMuted}>b × t = {output.section.widthMm} × {output.section.thicknessMm} mm</td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Radius of Gyration (Weak ry)</td>
                        <td>{output.section.radiusOfGyrationYMm.toFixed(2)} mm</td>
                        <td className={styles.tdMuted}>t / √12</td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Radius of Gyration (Strong rx)</td>
                        <td>{output.section.radiusOfGyrationXMm.toFixed(2)} mm</td>
                        <td className={styles.tdMuted}>b / √12</td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Weak-Axis Slenderness (KL/ry)</td>
                        <td>{output.slenderness.slendernessY.toFixed(1)}</td>
                        <td className={styles.tdMuted}>Ky · Ly / ry</td>
                        <td className={output.slenderness.slendernessY <= 200 ? styles.badgePass : styles.badgeFail}>
                          {output.slenderness.slendernessY <= 200 ? "PASS" : "EXCEEDS 200"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Strong-Axis Slenderness (KL/rx)</td>
                        <td>{output.slenderness.slendernessX.toFixed(1)}</td>
                        <td className={styles.tdMuted}>Kx · Lx / rx</td>
                        <td className={output.slenderness.slendernessX <= 200 ? styles.badgePass : styles.badgeFail}>
                          {output.slenderness.slendernessX <= 200 ? "PASS" : "EXCEEDS 200"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Governing Euler Stress Fe</td>
                        <td>{output.capacity.eulerBucklingStressFeMpa.toFixed(1)} MPa</td>
                        <td className={styles.tdMuted}>π²E / (KL/r)²</td>
                        <td className={styles.badgePass}>Computed</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Width-to-Thickness Ratio (b/t)</td>
                        <td>{output.localBuckling.widthToThicknessRatio.toFixed(1)}</td>
                        <td className={styles.tdMuted}>Limit ≤ {output.localBuckling.slendernessLimit.toFixed(1)}</td>
                        <td className={!output.localBuckling.isSlender ? styles.badgePass : styles.badgeFail}>
                          {!output.localBuckling.isSlender ? "NON-SLENDER" : `SLENDER (Q=${output.localBuckling.reductionFactorQ.toFixed(3)})`}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Critical Buckling Stress Fcr</td>
                        <td>{output.capacity.criticalBucklingStressFcrMpa.toFixed(1)} MPa</td>
                        <td className={styles.tdMuted}>Mode: {output.capacity.governingFailureMode}</td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Axial Compressive Resistance</td>
                        <td className={styles.tdBold}>{output.capacityKn.toFixed(1)} kN</td>
                        <td className={styles.tdMuted}>Demand: {output.demandKn.toFixed(1)} kN</td>
                        <td className={output.status === "PASS" ? styles.badgePass : styles.badgeFail}>
                          {output.status}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Traceability Narrative */}
              <div className={styles.notice} style={{ marginTop: "1rem" }}>
                <strong>Calculation Traceability:</strong>
                <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                  {output.narrative.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>

              {/* Warnings & Alerts */}
              {output.warnings.length > 0 && (
                <div className={styles.errorAlert} style={{ marginTop: "0.75rem" }}>
                  <strong>Engineering Alerts:</strong>
                  <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                    {output.warnings.map((warn, idx) => (
                      <li key={idx}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className={styles.errorAlert}>
              Invalid plate geometric or material inputs. Please ensure positive dimensions and strengths.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
