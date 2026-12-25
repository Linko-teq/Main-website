"use client";

import { useMemo, useState } from "react";
import {
  ANGLE_PRESETS,
  calculateEqualLegAngleBending,
  EQUAL_LEG_ANGLE_PRESETS,
  STEEL_GRADE_PRESETS,
  type AiscDesignMethod,
  type EqualLegAngleInput,
  type StandardAnglePreset,
  type StandardSteelGrade,
  type SteelStandard,
} from "@/lib/linkoteq-modules/equal-leg-angle-bending";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "legWidthBMm"
  | "thicknessTMm"
  | "unbracedLengthLuMm"
  | "yieldStrengthFyMpa"
  | "elasticModulusEMpa"
  | "momentModificationFactorCb"
  | "resistanceFactorPhi"
  | "factoredMomentDemandMfKnM"
  | "factoredShearDemandVfKn"
  | "serviceUniformLoadKnM";

function toDraft(src: EqualLegAngleInput): Record<ScalarDraftKey, string> {
  return {
    legWidthBMm: String(src.legWidthBMm),
    thicknessTMm: String(src.thicknessTMm),
    unbracedLengthLuMm: String(src.unbracedLengthLuMm),
    yieldStrengthFyMpa: String(src.yieldStrengthFyMpa),
    elasticModulusEMpa: String(src.elasticModulusEMpa),
    momentModificationFactorCb: String(src.momentModificationFactorCb),
    resistanceFactorPhi: String(src.resistanceFactorPhi),
    factoredMomentDemandMfKnM: String(src.factoredMomentDemandMfKnM ?? 12.0),
    factoredShearDemandVfKn: String(src.factoredShearDemandVfKn ?? 85.0),
    serviceUniformLoadKnM: String(src.serviceUniformLoadKnM ?? 1.5),
  };
}

export default function EqualLegAngleBendingWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark");
  const [selectedAngleSize, setSelectedAngleSize] = useState<StandardAnglePreset>("L127x127x7.9");
  const [standard, setStandard] = useState<SteelStandard>("AISC_360");
  const [aiscMethod, setAiscMethod] = useState<AiscDesignMethod>("LRFD");
  const [steelGrade, setSteelGrade] = useState<StandardSteelGrade>("CSA_300W");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(EQUAL_LEG_ANGLE_PRESETS["workbook-benchmark"]),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = EQUAL_LEG_ANGLE_PRESETS[presetKey];
    if (!p) return;
    setStandard(p.standard);
    setAiscMethod(p.aiscMethod ?? "LRFD");
    setSteelGrade(p.steelGrade);
    setDrafts(toDraft(p));

    const match = (Object.keys(ANGLE_PRESETS) as StandardAnglePreset[]).find(
      (k) =>
        k !== "CUSTOM" &&
        ANGLE_PRESETS[k].bMm === p.legWidthBMm &&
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
        legWidthBMm: String(p.bMm),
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

  const parsedInput = useMemo<EqualLegAngleInput | null>(() => {
    const b = Number.parseFloat(drafts.legWidthBMm);
    const t = Number.parseFloat(drafts.thicknessTMm);
    const lu = Number.parseFloat(drafts.unbracedLengthLuMm);
    const fy = Number.parseFloat(drafts.yieldStrengthFyMpa);
    const e = Number.parseFloat(drafts.elasticModulusEMpa);
    const cb = Number.parseFloat(drafts.momentModificationFactorCb);
    const phi = Number.parseFloat(drafts.resistanceFactorPhi);
    const mf = Number.parseFloat(drafts.factoredMomentDemandMfKnM);
    const vf = Number.parseFloat(drafts.factoredShearDemandVfKn);
    const w = Number.parseFloat(drafts.serviceUniformLoadKnM);

    if (
      !Number.isFinite(b) || b <= 0 ||
      !Number.isFinite(t) || t <= 0 || t >= b ||
      !Number.isFinite(lu) || lu <= 0 ||
      !Number.isFinite(fy) || fy <= 0 ||
      !Number.isFinite(e) || e <= 0 ||
      !Number.isFinite(cb) || cb <= 0 ||
      !Number.isFinite(phi) || phi <= 0 ||
      !Number.isFinite(mf) || mf < 0 ||
      !Number.isFinite(vf) || vf < 0 ||
      !Number.isFinite(w) || w < 0
    ) {
      return null;
    }

    return {
      standard,
      aiscMethod,
      steelGrade,
      yieldStrengthFyMpa: fy,
      elasticModulusEMpa: e,
      legWidthBMm: b,
      thicknessTMm: t,
      unbracedLengthLuMm: lu,
      momentModificationFactorCb: cb,
      resistanceFactorPhi: phi,
      factoredMomentDemandMfKnM: mf,
      factoredShearDemandVfKn: vf,
      serviceUniformLoadKnM: w,
    };
  }, [drafts, standard, aiscMethod, steelGrade]);

  const output = useMemo(() => {
    if (!parsedInput) return null;
    return calculateEqualLegAngleBending(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset selection bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Preset Scenarios:</span>
        <button
          type="button"
          className={
            selectedPresetId === "workbook-benchmark"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("workbook-benchmark")}
        >
          Workbook Benchmark (L127x127x7.9)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "csa-s16-equal-angle"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("csa-s16-equal-angle")}
        >
          CSA S16 Canadian (L102x102x7.9)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "aisc-heavy-angle"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("aisc-heavy-angle")}
        >
          AISC Heavy (L152x152x12.7)
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Standard &amp; Parameters</h2>

          {/* Section 1: Standard & Material */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Code Specification &amp; Material</h3>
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
                  <option value="AISC_360">AISC 360-10/16/22 Section F10 (United States)</option>
                  <option value="CSA_S16">CSA S16:19 Clause 13.5 (Canada)</option>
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
                <label className={styles.fieldLabel} htmlFor="fy-input">
                  Yield Strength Fy (MPa)
                </label>
                <input
                  id="fy-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  min="100"
                  max="1000"
                  value={drafts.yieldStrengthFyMpa}
                  onChange={(e) => updateDraft("yieldStrengthFyMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="e-input">
                  Elastic Modulus E (MPa)
                </label>
                <input
                  id="e-input"
                  className={styles.input}
                  type="number"
                  step="5000"
                  min="100000"
                  max="300000"
                  value={drafts.elasticModulusEMpa}
                  onChange={(e) => updateDraft("elasticModulusEMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="phi-input">
                  Resistance Factor φs
                </label>
                <input
                  id="phi-input"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  min="0.5"
                  max="1.0"
                  value={drafts.resistanceFactorPhi}
                  onChange={(e) => updateDraft("resistanceFactorPhi", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Equal Angle Cross Section */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Equal-Leg Angle Cross Section</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="angle-size-select">
                  Standard Angle Preset
                </label>
                <select
                  id="angle-size-select"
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
                <label className={styles.fieldLabel} htmlFor="b-input">
                  Leg Width b (mm)
                </label>
                <input
                  id="b-input"
                  className={styles.input}
                  type="number"
                  step="1"
                  min="20"
                  max="500"
                  value={drafts.legWidthBMm}
                  onChange={(e) => {
                    setSelectedAngleSize("CUSTOM");
                    updateDraft("legWidthBMm", e.target.value);
                  }}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="t-input">
                  Leg Thickness t (mm)
                </label>
                <input
                  id="t-input"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  min="2"
                  max="50"
                  value={drafts.thicknessTMm}
                  onChange={(e) => {
                    setSelectedAngleSize("CUSTOM");
                    updateDraft("thicknessTMm", e.target.value);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Span & Bracing */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>3. Span Length &amp; Lateral Bracing</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="lu-input">
                  Unbraced Length Lu (mm)
                </label>
                <input
                  id="lu-input"
                  className={styles.input}
                  type="number"
                  step="100"
                  min="100"
                  max="15000"
                  value={drafts.unbracedLengthLuMm}
                  onChange={(e) => updateDraft("unbracedLengthLuMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="cb-input">
                  Moment Mod. Factor Cb
                </label>
                <input
                  id="cb-input"
                  className={styles.input}
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="3.0"
                  value={drafts.momentModificationFactorCb}
                  onChange={(e) => updateDraft("momentModificationFactorCb", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Design Actions & Service Demands */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>4. Applied Actions &amp; Demands</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="mf-input">
                  Factored Moment Mf (kN·m)
                </label>
                <input
                  id="mf-input"
                  className={styles.input}
                  type="number"
                  step="0.5"
                  min="0"
                  max="1000"
                  value={drafts.factoredMomentDemandMfKnM}
                  onChange={(e) => updateDraft("factoredMomentDemandMfKnM", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="vf-input">
                  Factored Shear Vf (kN)
                </label>
                <input
                  id="vf-input"
                  className={styles.input}
                  type="number"
                  step="1.0"
                  min="0"
                  max="2000"
                  value={drafts.factoredShearDemandVfKn}
                  onChange={(e) => updateDraft("factoredShearDemandVfKn", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="w-input">
                  Service Uniform Load w (kN/m)
                </label>
                <input
                  id="w-input"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={drafts.serviceUniformLoadKnM}
                  onChange={(e) => updateDraft("serviceUniformLoadKnM", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Results & Interactive SVG */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Engineering Results &amp; Checks</h2>

          {!output ? (
            <div className={styles.calcReportEmptyNote}>
              <p>Please enter valid positive dimensions and parameters to calculate capacity.</p>
            </div>
          ) : (
            <>
              {/* Summary Status Header */}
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
                    {output.status === "PASS"
                      ? "PASS · Code Satisfied"
                      : output.status === "REVIEW"
                      ? "REVIEW · High Utilization"
                      : "FAIL · Overstressed"}
                  </span>
                  <span className={styles.summaryDetail}>
                    Governing D/C: <strong>{output.governingUtilizationRatio.toFixed(2)}</strong>{" "}
                    ({output.governingCheck})
                  </span>
                </div>
                <p className={styles.modDesc}>{output.summaryText}</p>
              </div>

              {/* KPI Metrics Cards */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Flexural Resistance Mr</span>
                  <span className={styles.metricValue}>
                    {output.flexure.designFlexuralResistanceMrKnM.toFixed(2)}
                  </span>
                  <span className={styles.metricUnit}>kN·m ({output.flexure.governingFlexuralLimitState})</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Shear Resistance Vr</span>
                  <span className={styles.metricValue}>
                    {output.shear.designShearResistanceVrKn.toFixed(1)}
                  </span>
                  <span className={styles.metricUnit}>kN ({output.shear.shearBucklingRegime})</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Leg Slenderness b/t</span>
                  <span className={styles.metricValue}>
                    {output.section.legSlendernessRatio.toFixed(2)}
                  </span>
                  <span className={styles.metricUnit}>
                    {output.classification.aiscClassification} / {output.classification.csaClassification}
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Midspan Deflection Δ</span>
                  <span className={styles.metricValue}>
                    {output.deflection.deflectionDeltaMm.toFixed(2)}
                  </span>
                  <span className={styles.metricUnit}>
                    mm (Limit: {output.deflection.deflectionLimitMm.toFixed(1)} mm)
                  </span>
                </div>
              </div>

              {/* Interactive Cross Section Diagram */}
              <div className={styles.diagramWrapper}>
                <h3 className={styles.diagramTitle}>Angle Cross-Section &amp; Principal Axes</h3>
                <svg
                  viewBox="0 0 360 270"
                  className={styles.diagramSvg}
                  role="img"
                  aria-label="Equal-Leg Angle Cross Section and Principal Axes"
                >
                  <rect width="360" height="270" fill="#0f172a" rx="6" />

                  {/* Angle geometry centered */}
                  <g transform="translate(60, 40)">
                    {/* Vertical Leg: width=22, height=140 */}
                    <rect
                      x="30"
                      y="20"
                      width="22"
                      height="140"
                      fill="#3b82f6"
                      stroke="#1d4ed8"
                      strokeWidth="2"
                    />
                    {/* Horizontal Leg: width=140, height=22 */}
                    <rect
                      x="30"
                      y="138"
                      width="140"
                      height="22"
                      fill="#3b82f6"
                      stroke="#1d4ed8"
                      strokeWidth="2"
                    />

                    {/* Centroid Red Dot */}
                    <circle cx="68" cy="122" r="5" fill="#ef4444" />

                    {/* Geometric axes x-x and y-y */}
                    <line x1="10" y1="122" x2="200" y2="122" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" />
                    <line x1="68" y1="5" x2="68" y2="175" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" />

                    {/* Major principal axis w (inclined at 45 deg) */}
                    <line x1="15" y1="175" x2="145" y2="45" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 2" />

                    {/* Minor principal axis z (inclined at 135 deg) */}
                    <line x1="15" y1="69" x2="145" y2="199" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 2" />

                    {/* Labels */}
                    <text x="205" y="126" fill="#ef4444" fontSize="10" fontFamily="sans-serif">x</text>
                    <text x="68" y="0" fill="#ef4444" fontSize="10" fontFamily="sans-serif" textAnchor="middle">y</text>
                    <text x="148" y="42" fill="#10b981" fontSize="10" fontFamily="sans-serif">w (major)</text>
                    <text x="148" y="208" fill="#f59e0b" fontSize="10" fontFamily="sans-serif">z (minor)</text>

                    {/* Dimensions */}
                    <text x="100" y="175" fill="#94a3b8" fontSize="10" fontFamily="sans-serif" textAnchor="middle">
                      b = {output.section.legWidthBMm} mm
                    </text>
                    <text x="12" y="90" fill="#94a3b8" fontSize="10" fontFamily="sans-serif" textAnchor="middle">
                      b
                    </text>
                    <text x="41" y="10" fill="#94a3b8" fontSize="9" fontFamily="sans-serif" textAnchor="middle">
                      t = {output.section.thicknessTMm}
                    </text>
                  </g>

                  {/* Bottom Legend */}
                  <text x="20" y="250" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">
                    A = {output.section.areaAgMm2} mm² · ry = {output.section.radiusOfGyrationRyMm} mm · Sy = {output.section.sectionModulusSyMm3} mm³
                  </text>
                </svg>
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
                      <td className={styles.tdBold}>
                        Flexural Resistance Mr
                        <div className={styles.tableSub}>
                          Governed by {output.flexure.governingFlexuralLimitState}
                        </div>
                      </td>
                      <td>{output.flexure.momentDemandMfKnM.toFixed(2)} kN·m</td>
                      <td>{output.flexure.designFlexuralResistanceMrKnM.toFixed(2)} kN·m</td>
                      <td>{output.flexure.flexuralUtilizationRatio.toFixed(2)}</td>
                      <td>
                        <span
                          className={
                            output.flexure.flexuralPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.flexure.flexuralPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Leg Web Shear Vr
                        <div className={styles.tableSub}>
                          {output.shear.shearBucklingRegime} (Aw = {output.shear.shearAreaAwMm2} mm²)
                        </div>
                      </td>
                      <td>{output.shear.shearDemandVfKn.toFixed(1)} kN</td>
                      <td>{output.shear.designShearResistanceVrKn.toFixed(1)} kN</td>
                      <td>{output.shear.shearUtilizationRatio.toFixed(2)}</td>
                      <td>
                        <span
                          className={
                            output.shear.shearPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.shear.shearPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Section Slenderness (b/t)
                        <div className={styles.tableSub}>
                          λp = {output.classification.aiscCompactLimit.toFixed(1)}, λr = {output.classification.aiscNonCompactLimit.toFixed(1)}
                        </div>
                      </td>
                      <td>b/t = {output.section.legSlendernessRatio.toFixed(2)}</td>
                      <td>{output.classification.aiscClassification}</td>
                      <td>
                        {(
                          output.section.legSlendernessRatio /
                          output.classification.aiscNonCompactLimit
                        ).toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={
                            output.classification.aiscClassification !== "Slender"
                              ? styles.statusBadgePass
                              : styles.statusWarn
                          }
                        >
                          {output.classification.aiscClassification}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Service Deflection (Δs)
                        <div className={styles.tableSub}>
                          Span Lu / 360 limit under w = {output.deflection.serviceLoadKnM.toFixed(1)} kN/m
                        </div>
                      </td>
                      <td>{output.deflection.deflectionDeltaMm.toFixed(2)} mm</td>
                      <td>{output.deflection.deflectionLimitMm.toFixed(1)} mm</td>
                      <td>{output.deflection.deflectionUtilizationRatio.toFixed(2)}</td>
                      <td>
                        <span
                          className={
                            output.deflection.deflectionPassed ? styles.statusBadgePass : styles.statusBadgeFail
                          }
                        >
                          {output.deflection.deflectionPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Code Comparison Callout */}
              <div className={styles.comparisonCallout}>
                <h4 className={styles.cardTitle}>AISC 360-22 Section F10 &amp; CSA S16:19 Compliance Traceability</h4>
                <ul className={styles.warningList}>
                  <li>
                    <strong>Yielding (AISC F10-1):</strong> Nominal capacity Mn ≤ 1.5 My = 1.5 × {output.flexure.yieldMomentMyKnM.toFixed(2)} = {output.flexure.nominalYieldMomentMnKnM.toFixed(2)} kN·m.
                  </li>
                  <li>
                    <strong>Lateral-Torsional Buckling (F10-2/3):</strong> Elastic moment Me = {output.flexure.elasticLtbMomentMeKnM.toFixed(2)} kN·m; Mn,LTB = {output.flexure.ltbMomentMnKnM.toFixed(2)} kN·m.
                  </li>
                  <li>
                    <strong>Leg Local Buckling (F10-6/7):</strong> Section classified as <strong>{output.classification.aiscClassification}</strong> (AISC) and <strong>{output.classification.csaClassification}</strong> (CSA S16 Table 2); Mn,LLB = {output.flexure.llbMomentMnKnM.toFixed(2)} kN·m.
                  </li>
                  <li>
                    <strong>Web Shear (Chapter G):</strong> Depth-to-thickness h/w = {output.shear.depthToThicknessRatio.toFixed(1)}; critical stress Fs = {output.shear.shearCriticalStressFsMpa.toFixed(1)} MPa (Vr = {output.shear.designShearResistanceVrKn.toFixed(1)} kN).
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
