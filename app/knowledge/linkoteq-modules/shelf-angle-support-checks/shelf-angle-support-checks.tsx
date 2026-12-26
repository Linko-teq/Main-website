"use client";

import { useMemo, useState } from "react";
import {
  ANGLE_PRESETS,
  calculateShelfAngleSupport,
  SHELF_ANGLE_PRESETS,
  STEEL_GRADE_PRESETS,
  type AiscDesignMethod,
  type ShelfAngleInput,
  type SpanSupportCondition,
  type StandardAnglePreset,
  type StandardSteelGrade,
  type SteelStandard,
} from "@/lib/linkoteq-modules/shelf-angle-support-checks";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "verticalLegDepthDMm"
  | "horizontalLegWidthBMm"
  | "thicknessTMm"
  | "spanLengthLMm"
  | "yieldStrengthFyMpa"
  | "elasticModulusEMpa"
  | "wallHeightM"
  | "brickThicknessMm"
  | "brickDensityKnM3"
  | "superimposedDeadLoadKnM"
  | "liveLoadKnM"
  | "brickBearingWidthMm"
  | "cavityStandoffMm"
  | "bracketBoltSpacingMm"
  | "numberOfBoltsPerBracket";

function toDraft(src: ShelfAngleInput): Record<ScalarDraftKey, string> {
  return {
    verticalLegDepthDMm: String(src.verticalLegDepthDMm),
    horizontalLegWidthBMm: String(src.horizontalLegWidthBMm),
    thicknessTMm: String(src.thicknessTMm),
    spanLengthLMm: String(src.spanLengthLMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa),
    elasticModulusEMpa: String(src.elasticModulusEMpa),
    wallHeightM: String(src.wallHeightM),
    brickThicknessMm: String(src.brickThicknessMm),
    brickDensityKnM3: String(src.brickDensityKnM3),
    superimposedDeadLoadKnM: String(src.superimposedDeadLoadKnM),
    liveLoadKnM: String(src.liveLoadKnM),
    brickBearingWidthMm: String(src.brickBearingWidthMm),
    cavityStandoffMm: String(src.cavityStandoffMm),
    bracketBoltSpacingMm: String(src.bracketBoltSpacingMm),
    numberOfBoltsPerBracket: String(src.numberOfBoltsPerBracket),
  };
}

export default function ShelfAngleSupportChecksWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("csa-standard-shelf");
  const [selectedAngleSize, setSelectedAngleSize] = useState<StandardAnglePreset>("L127x89x9.5");
  const [standard, setStandard] = useState<SteelStandard>("CSA_S16");
  const [aiscMethod, setAiscMethod] = useState<AiscDesignMethod>("LRFD");
  const [steelGrade, setSteelGrade] = useState<StandardSteelGrade>("CSA_300W");
  const [supportCondition, setSupportCondition] = useState<SpanSupportCondition>("simple-span");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(SHELF_ANGLE_PRESETS["csa-standard-shelf"]),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = SHELF_ANGLE_PRESETS[presetKey];
    if (!p) return;
    setStandard(p.standard);
    setAiscMethod(p.aiscMethod ?? "LRFD");
    setSteelGrade(p.steelGrade);
    setSupportCondition(p.supportCondition);
    setDrafts(toDraft(p));

    // Match angle size preset
    const match = (Object.keys(ANGLE_PRESETS) as StandardAnglePreset[]).find(
      (k) =>
        k !== "CUSTOM" &&
        ANGLE_PRESETS[k].dMm === p.verticalLegDepthDMm &&
        ANGLE_PRESETS[k].bMm === p.horizontalLegWidthBMm &&
        ANGLE_PRESETS[k].tMm === p.thicknessTMm,
    );
    setSelectedAngleSize(match ?? "CUSTOM");
  };

  const handleAngleSizeSelect = (angleKey: StandardAnglePreset) => {
    setSelectedAngleSize(angleKey);
    const p = ANGLE_PRESETS[angleKey];
    if (p && angleKey !== "CUSTOM") {
      setDrafts((prev) => ({
        ...prev,
        verticalLegDepthDMm: String(p.dMm),
        horizontalLegWidthBMm: String(p.bMm),
        thicknessTMm: String(p.tMm),
      }));
    }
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

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    const normalized = normalizeNumericDraft(raw);
    setDrafts((prev) => ({ ...prev, [key]: normalized }));
  };

  const parsedInput = useMemo<ShelfAngleInput | null>(() => {
    const d = Number.parseFloat(drafts.verticalLegDepthDMm);
    const b = Number.parseFloat(drafts.horizontalLegWidthBMm);
    const t = Number.parseFloat(drafts.thicknessTMm);
    const l = Number.parseFloat(drafts.spanLengthLMm);
    const fy = Number.parseFloat(drafts.yieldStrengthFyMpa);
    const e = Number.parseFloat(drafts.elasticModulusEMpa);
    const hw = Number.parseFloat(drafts.wallHeightM);
    const tb = Number.parseFloat(drafts.brickThicknessMm);
    const gam = Number.parseFloat(drafts.brickDensityKnM3);
    const sdl = Number.parseFloat(drafts.superimposedDeadLoadKnM);
    const ll = Number.parseFloat(drafts.liveLoadKnM);
    const bb = Number.parseFloat(drafts.brickBearingWidthMm);
    const cstand = Number.parseFloat(drafts.cavityStandoffMm);
    const bpitch = Number.parseFloat(drafts.bracketBoltSpacingMm);
    const nbolts = Number.parseFloat(drafts.numberOfBoltsPerBracket);

    if (
      !Number.isFinite(d) || d <= 0 ||
      !Number.isFinite(b) || b <= 0 ||
      !Number.isFinite(t) || t <= 0 || t >= d || t >= b ||
      !Number.isFinite(l) || l <= 0 ||
      !Number.isFinite(fy) || fy <= 0 ||
      !Number.isFinite(e) || e <= 0 ||
      !Number.isFinite(hw) || hw <= 0 ||
      !Number.isFinite(tb) || tb <= 0 ||
      !Number.isFinite(gam) || gam <= 0 ||
      !Number.isFinite(sdl) || sdl < 0 ||
      !Number.isFinite(ll) || ll < 0 ||
      !Number.isFinite(bb) || bb <= 0 ||
      !Number.isFinite(cstand) || cstand < 0 ||
      !Number.isFinite(bpitch) || bpitch <= 0 ||
      !Number.isFinite(nbolts) || nbolts < 1
    ) {
      return null;
    }

    return {
      standard,
      aiscMethod,
      steelGrade,
      yieldStrengthFyMpa: fy,
      elasticModulusEMpa: e,
      verticalLegDepthDMm: d,
      horizontalLegWidthBMm: b,
      thicknessTMm: t,
      spanLengthLMm: l,
      supportCondition,
      wallHeightM: hw,
      brickThicknessMm: tb,
      brickDensityKnM3: gam,
      superimposedDeadLoadKnM: sdl,
      liveLoadKnM: ll,
      brickBearingWidthMm: bb,
      cavityStandoffMm: cstand,
      bracketBoltSpacingMm: bpitch,
      numberOfBoltsPerBracket: nbolts,
    };
  }, [drafts, standard, aiscMethod, steelGrade, supportCondition]);

  const output = useMemo(() => {
    if (!parsedInput) return null;
    return calculateShelfAngleSupport(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset selection bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Shelf Angle Presets:</span>
        <button
          type="button"
          className={
            selectedPresetId === "csa-standard-shelf"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("csa-standard-shelf")}
        >
          CSA Standard (L127x89x9.5)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "csa-heavy-shelf"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("csa-heavy-shelf")}
        >
          CSA Heavy (L152x102x12.7)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "aisc-standard-shelf"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("aisc-standard-shelf")}
        >
          AISC Standard (L6x4x3/8)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "csa-long-span-relief"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("csa-long-span-relief")}
        >
          CSA Long Span (L178x102x12.7)
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Standard &amp; Parameters</h2>

          {/* Section 1: Standard & Material */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Code &amp; Material</h3>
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
                  <option value="CSA_S16">CSA S16:19 &amp; CSA S304:14 (Canada)</option>
                  <option value="AISC_360">AISC 360-22 &amp; TMS 402-22 (United States)</option>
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
                  min="150"
                  max="700"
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

          {/* Section 2: Angle Cross Section */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Angle Cross-Section</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="angle-preset-select">
                  Standard Angle Preset
                </label>
                <select
                  id="angle-preset-select"
                  className={styles.select}
                  value={selectedAngleSize}
                  onChange={(e) => handleAngleSizeSelect(e.target.value as StandardAnglePreset)}
                >
                  {Object.entries(ANGLE_PRESETS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="vert-leg-input">
                  Vertical Leg Depth d (mm)
                </label>
                <input
                  id="vert-leg-input"
                  type="number"
                  className={styles.input}
                  value={drafts.verticalLegDepthDMm}
                  onChange={(e) => updateDraft("verticalLegDepthDMm", e.target.value)}
                  min="50"
                  max="400"
                  step="1"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="horiz-leg-input">
                  Horizontal Leg Width b (mm)
                </label>
                <input
                  id="horiz-leg-input"
                  type="number"
                  className={styles.input}
                  value={drafts.horizontalLegWidthBMm}
                  onChange={(e) => updateDraft("horizontalLegWidthBMm", e.target.value)}
                  min="50"
                  max="400"
                  step="1"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="thickness-input">
                  Angle Thickness t (mm)
                </label>
                <input
                  id="thickness-input"
                  type="number"
                  className={styles.input}
                  value={drafts.thicknessTMm}
                  onChange={(e) => updateDraft("thicknessTMm", e.target.value)}
                  min="4"
                  max="50"
                  step="0.5"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Span & Boundary Conditions */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>3. Span &amp; Support Condition</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="span-input">
                  Span Between Brackets L (mm)
                </label>
                <input
                  id="span-input"
                  type="number"
                  className={styles.input}
                  value={drafts.spanLengthLMm}
                  onChange={(e) => updateDraft("spanLengthLMm", e.target.value)}
                  min="500"
                  max="6000"
                  step="50"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="support-condition-select">
                  Span Support Condition
                </label>
                <select
                  id="support-condition-select"
                  className={styles.select}
                  value={supportCondition}
                  onChange={(e) => setSupportCondition(e.target.value as SpanSupportCondition)}
                >
                  <option value="simple-span">Simple Span (Single / End Span, M = wL²/8)</option>
                  <option value="continuous-span">Continuous Span (Interior Span, M = wL²/10)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="standoff-input">
                  Cavity Standoff Distance (mm)
                </label>
                <input
                  id="standoff-input"
                  type="number"
                  className={styles.input}
                  value={drafts.cavityStandoffMm}
                  onChange={(e) => updateDraft("cavityStandoffMm", e.target.value)}
                  min="0"
                  max="200"
                  step="5"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Brick Masonry Loading */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>4. Brick Veneer Loading</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="wall-height-input">
                  Supported Wall Height Hw (m)
                </label>
                <input
                  id="wall-height-input"
                  type="number"
                  className={styles.input}
                  value={drafts.wallHeightM}
                  onChange={(e) => updateDraft("wallHeightM", e.target.value)}
                  min="0.5"
                  max="20"
                  step="0.1"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="brick-thick-input">
                  Brick Veneer Thickness (mm)
                </label>
                <input
                  id="brick-thick-input"
                  type="number"
                  className={styles.input}
                  value={drafts.brickThicknessMm}
                  onChange={(e) => updateDraft("brickThicknessMm", e.target.value)}
                  min="50"
                  max="200"
                  step="1"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="density-input">
                  Masonry Density γ (kN/m³)
                </label>
                <input
                  id="density-input"
                  type="number"
                  className={styles.input}
                  value={drafts.brickDensityKnM3}
                  onChange={(e) => updateDraft("brickDensityKnM3", e.target.value)}
                  min="12"
                  max="28"
                  step="0.5"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bearing-w-input">
                  Brick Bearing Width on Leg (mm)
                </label>
                <input
                  id="bearing-w-input"
                  type="number"
                  className={styles.input}
                  value={drafts.brickBearingWidthMm}
                  onChange={(e) => updateDraft("brickBearingWidthMm", e.target.value)}
                  min="30"
                  max="150"
                  step="1"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="sdl-input">
                  Superimposed Dead Load (kN/m)
                </label>
                <input
                  id="sdl-input"
                  type="number"
                  className={styles.input}
                  value={drafts.superimposedDeadLoadKnM}
                  onChange={(e) => updateDraft("superimposedDeadLoadKnM", e.target.value)}
                  min="0"
                  max="10"
                  step="0.05"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="live-load-input">
                  Live / Transient Load (kN/m)
                </label>
                <input
                  id="live-load-input"
                  type="number"
                  className={styles.input}
                  value={drafts.liveLoadKnM}
                  onChange={(e) => updateDraft("liveLoadKnM", e.target.value)}
                  min="0"
                  max="10"
                  step="0.05"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Results & Visualizations */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Results &amp; Verification</h2>

          {output ? (
            <>
              {/* Overall Status Banner */}
              <div
                className={
                  output.status === "PASS"
                    ? styles.summarySuccess
                    : output.status === "REVIEW"
                    ? styles.summaryWarning
                    : styles.summaryDanger
                }
              >
                <div className={styles.summaryTop}>
                  <span
                    className={
                      output.status === "PASS"
                        ? styles.statusBadgePass
                        : output.status === "REVIEW"
                        ? styles.statusWarn
                        : styles.statusBadgeFail
                    }
                  >
                    {output.status === "PASS" ? "VERIFIED SATISFACTORY" : output.status === "REVIEW" ? "ENGINEERING REVIEW" : "LIMIT EXCEEDED"}
                  </span>
                  <span className={styles.summaryDetail}>
                    Governing: {output.capacity.governingCheck} (D/C = {(output.capacity.governingUtilizationRatio * 100).toFixed(1)}%)
                  </span>
                </div>
                <p className={styles.modDesc}>{output.summaryText}</p>
              </div>

              {/* Dynamic Engineering Diagram */}
              <div className={styles.diagramWrapper}>
                <h3 className={styles.diagramTitle}>Angle Section &amp; Bearing Schematic</h3>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 360 220"
                  width="100%"
                  height="220"
                  role="img"
                  aria-label="Shelf angle cross section schematic"
                >
                  <defs>
                    <pattern id="brickDiag" width="16" height="8" patternUnits="userSpaceOnUse">
                      <rect width="16" height="8" fill="#ef4444" opacity="0.8"/>
                      <line x1="0" y1="0" x2="16" y2="0" stroke="#b91c1c" stroke-width="1"/>
                      <line x1="8" y1="0" x2="8" y2="8" stroke="#b91c1c" stroke-width="1"/>
                    </pattern>
                  </defs>
                  <rect width="360" height="220" fill="#0f172a" rx="6"/>

                  {/* Backup Wall / Slab */}
                  <rect x="25" y="20" width="30" height="180" fill="#334155" stroke="#475569" stroke-width="1"/>
                  <text x="40" y="115" fill="#94a3b8" font-size="10" text-anchor="middle">SLAB</text>

                  {/* Standoff & Angle */}
                  <g transform="translate(55, 30)">
                    {/* Standoff Bracket */}
                    <rect x="0" y="60" width="25" height="40" fill="#475569" stroke="#64748b" stroke-width="1"/>
                    <circle cx="12" cy="70" r="2.5" fill="#f8fafc"/>
                    <circle cx="12" cy="90" r="2.5" fill="#f8fafc"/>

                    {/* Shelf Angle L d x b x t */}
                    <rect x="25" y="10" width="10" height="130" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.5"/>
                    <rect x="25" y="130" width="85" height="10" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.5"/>

                    {/* Brick Veneer */}
                    <rect x="42" y="5" width="62" height="125" fill="url(#brickDiag)" stroke="#991b1b" stroke-width="1"/>
                    <text x="73" y="65" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle">BRICK</text>

                    {/* Centroid Marker */}
                    <circle
                      cx={25 + output.section.centroidXBarMm * 0.4}
                      cy={140 - output.section.centroidYBarMm * 0.4}
                      r="3.5"
                      fill="#10b981"
                    />

                    {/* Load arrow */}
                    <line x1="73" y1="-5" x2="73" y2="10" stroke="#f59e0b" stroke-width="2"/>
                    <polygon points="70,10 76,10 73,15" fill="#f59e0b"/>
                  </g>

                  {/* Dimensions Annotations */}
                  <text x="210" y="45" fill="#38bdf8" font-size="11" font-weight="bold">
                    L{output.section.verticalLegDepthDMm} × {output.section.horizontalLegWidthBMm} × {output.section.thicknessTMm} mm
                  </text>
                  <text x="210" y="68" fill="#94a3b8" font-size="10">
                    Area: {output.section.areaAgMm2.toFixed(0)} mm²
                  </text>
                  <text x="210" y="88" fill="#94a3b8" font-size="10">
                    Ix: {(output.section.momentOfInertiaIxMm4 / 1e6).toFixed(2)} × 10⁶ mm⁴
                  </text>
                  <text x="210" y="108" fill="#94a3b8" font-size="10">
                    Sx: {(output.section.governingSectionModulusSxMm3 / 1e3).toFixed(1)} × 10³ mm³
                  </text>
                  <text x="210" y="128" fill="#94a3b8" font-size="10">
                    Centroid ȳ: {output.section.centroidYBarMm.toFixed(1)} mm
                  </text>
                  <text x="210" y="148" fill="#10b981" font-size="10">
                    CSA: {output.classification.csaSectionClass}
                  </text>
                  <text x="210" y="168" fill="#38bdf8" font-size="10">
                    AISC: {output.classification.aiscClassification}
                  </text>
                </svg>
              </div>

              {/* KPI Metrics Grid */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Longitudinal Moment Demand Mf</div>
                  <div className={styles.metricValue}>
                    {output.loading.factoredMomentDemandMfKnM.toFixed(2)}{" "}
                    <span className={styles.metricUnit}>kN·m</span>
                  </div>
                  <div className={styles.metricSub}>
                    Resistance: {output.capacity.factoredMomentResistanceMrKnM.toFixed(2)} kN·m
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Vertical Shear Demand Vf</div>
                  <div className={styles.metricValue}>
                    {output.loading.factoredShearDemandVfKn.toFixed(1)}{" "}
                    <span className={styles.metricUnit}>kN</span>
                  </div>
                  <div className={styles.metricSub}>
                    Resistance Vr: {output.capacity.factoredShearResistanceVrKn.toFixed(1)} kN
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Masonry Deflection Δs</div>
                  <div
                    className={
                      output.capacity.deflectionPassed ? styles.metricValPass : styles.metricValWarn
                    }
                  >
                    {output.capacity.serviceDeflectionDeltaSMm.toFixed(2)}{" "}
                    <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>
                    Limit: {output.capacity.governingDeflectionLimitMm.toFixed(2)} mm (min L/600, 3.2mm)
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Toe Cantilever Bending Mf,toe</div>
                  <div className={styles.metricValue}>
                    {output.loading.transverseFactoredMomentMfToeKnMPerM.toFixed(2)}{" "}
                    <span className={styles.metricUnit}>kN·m/m</span>
                  </div>
                  <div className={styles.metricSub}>
                    Capacity: {output.capacity.transverseMomentResistanceMrToeKnMPerM.toFixed(2)} kN·m/m
                  </div>
                </div>
              </div>

              {/* Design Verification Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Engineering Check</th>
                      <th>Demand</th>
                      <th>Capacity / Limit</th>
                      <th>D/C Ratio</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className={styles.tdBold}>Longitudinal Flexure</td>
                      <td>{output.loading.factoredMomentDemandMfKnM.toFixed(2)} kN·m</td>
                      <td>{output.capacity.factoredMomentResistanceMrKnM.toFixed(2)} kN·m</td>
                      <td>{(output.capacity.flexuralUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.capacity.flexuralPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.capacity.flexuralPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Vertical Leg Shear</td>
                      <td>{output.loading.factoredShearDemandVfKn.toFixed(1)} kN</td>
                      <td>{output.capacity.factoredShearResistanceVrKn.toFixed(1)} kN</td>
                      <td>{(output.capacity.shearUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.capacity.shearPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.capacity.shearPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Transverse Toe Bending</td>
                      <td>{output.loading.transverseFactoredMomentMfToeKnMPerM.toFixed(2)} kN·m/m</td>
                      <td>{output.capacity.transverseMomentResistanceMrToeKnMPerM.toFixed(2)} kN·m/m</td>
                      <td>{(output.capacity.transverseUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.capacity.transversePassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.capacity.transversePassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Masonry Vertical Deflection</td>
                      <td>{output.capacity.serviceDeflectionDeltaSMm.toFixed(2)} mm</td>
                      <td>{output.capacity.governingDeflectionLimitMm.toFixed(2)} mm (L/600 or 3.2mm)</td>
                      <td>{(output.capacity.deflectionUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.capacity.deflectionPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.capacity.deflectionPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Horizontal Leg Tip Deflection</td>
                      <td>{output.capacity.legTipDeflectionMm.toFixed(3)} mm</td>
                      <td>{output.capacity.legTipDeflectionLimitMm.toFixed(1)} mm (1/16 in)</td>
                      <td>
                        {(
                          (output.capacity.legTipDeflectionMm / output.capacity.legTipDeflectionLimitMm) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                      <td>
                        <span
                          className={
                            output.capacity.legTipDeflectionPassed
                              ? styles.statusBadgePass
                              : styles.statusBadgeFail
                          }
                        >
                          {output.capacity.legTipDeflectionPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Support Connection Demand Callout */}
              <div className={styles.comparisonCallout}>
                <h4 className={styles.cardTitle}>Support Bracket &amp; Anchor Bolt Demands</h4>
                <div className={styles.inputGrid}>
                  <div>
                    <span className={styles.modLabel}>Factored Vertical Reaction Rf:</span>{" "}
                    <strong>{output.capacity.factoredSupportReactionRfKn.toFixed(1)} kN</strong>
                  </div>
                  <div>
                    <span className={styles.modLabel}>Overturning Moment:</span>{" "}
                    <strong>{output.capacity.bracketOverturningMomentMfKnM.toFixed(2)} kN·m</strong>
                  </div>
                  <div>
                    <span className={styles.modLabel}>Bolt Tension Demand (Tf):</span>{" "}
                    <strong>{output.capacity.bracketBoltTensionDemandKn.toFixed(1)} kN</strong>
                  </div>
                  <div>
                    <span className={styles.modLabel}>Bolt Shear Demand (Vf):</span>{" "}
                    <strong>{output.capacity.bracketBoltShearDemandKn.toFixed(1)} kN</strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.errorAlert} role="alert">
              <h3 className={styles.warningTitle}>Invalid Input Geometry or Load</h3>
              <p>
                Please verify that angle dimensions satisfy d &gt; t and b &gt; t, span L &gt; 0, material
                properties Fy &gt; 0, and supported wall height &gt; 0.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
