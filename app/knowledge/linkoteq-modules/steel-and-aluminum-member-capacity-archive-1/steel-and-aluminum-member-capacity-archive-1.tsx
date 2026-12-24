"use client";

import { useMemo, useState } from "react";
import {
  calculateSteelAluminumMemberCapacity,
  DEFAULT_STEEL_ALUMINUM_INPUT,
  PRESET_SECTIONS,
  MATERIAL_GRADES,
  type SteelAluminumMemberInput,
  type GoverningStandard,
  type StructuralMaterialType,
  type SectionGeometryType,
} from "@/lib/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "depthMm"
  | "flangeWidthMm"
  | "flangeThicknessMm"
  | "webThicknessMm"
  | "yieldStrengthMpa"
  | "ultimateStrengthMpa"
  | "elasticModulusGpa"
  | "shearModulusGpa"
  | "unbracedLengthFlexureM"
  | "effectiveLengthXAxisM"
  | "effectiveLengthYAxisM"
  | "momentGradientOmega2"
  | "factoredAxialCompressionKn"
  | "factoredMomentMajorKnM"
  | "factoredMomentMinorKnM"
  | "factoredShearMajorKn"
  | "factoredShearMinorKn"
  | "serviceMomentMajorKnM"
  | "serviceMomentMinorKnM"
  | "serviceDeflectionSpanLimit";

function toDraft(src: SteelAluminumMemberInput): Record<ScalarKey, string> {
  return {
    depthMm: String(src.depthMm),
    flangeWidthMm: String(src.flangeWidthMm),
    flangeThicknessMm: String(src.flangeThicknessMm),
    webThicknessMm: String(src.webThicknessMm),
    yieldStrengthMpa: String(src.yieldStrengthMpa),
    ultimateStrengthMpa: String(src.ultimateStrengthMpa),
    elasticModulusGpa: String(src.elasticModulusGpa),
    shearModulusGpa: String(src.shearModulusGpa),
    unbracedLengthFlexureM: String(src.unbracedLengthFlexureM),
    effectiveLengthXAxisM: String(src.effectiveLengthXAxisM),
    effectiveLengthYAxisM: String(src.effectiveLengthYAxisM),
    momentGradientOmega2: String(src.momentGradientOmega2),
    factoredAxialCompressionKn: String(src.factoredAxialCompressionKn),
    factoredMomentMajorKnM: String(src.factoredMomentMajorKnM),
    factoredMomentMinorKnM: String(src.factoredMomentMinorKnM),
    factoredShearMajorKn: String(src.factoredShearMajorKn),
    factoredShearMinorKn: String(src.factoredShearMinorKn),
    serviceMomentMajorKnM: String(src.serviceMomentMajorKnM),
    serviceMomentMinorKnM: String(src.serviceMomentMinorKnM),
    serviceDeflectionSpanLimit: String(src.serviceDeflectionSpanLimit),
  };
}

export default function SteelAndAluminumMemberCapacityWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("w310-38-7");
  const [standard, setStandard] = useState<GoverningStandard>("CSA_S16");
  const [materialType, setMaterialType] = useState<StructuralMaterialType>("steel");
  const [materialGrade, setMaterialGrade] = useState<string>("350W");
  const [sectionShape, setSectionShape] = useState<SectionGeometryType>("W_SHAPE");
  const [sectionName, setSectionName] = useState<string>("W310×38.7 (W12×26)");
  const [isWeldedHaz, setIsWeldedHaz] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() => toDraft(DEFAULT_STEEL_ALUMINUM_INPUT));

  function applyPreset(presetId: string) {
    const p = PRESET_SECTIONS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    setMaterialType(p.materialType);
    setSectionShape(p.shape);
    setSectionName(p.name);
    setMaterialGrade(p.defaultGrade);

    // Set matching standard default
    if (p.materialType === "aluminum") {
      setStandard("CSA_S157");
    } else {
      setStandard("CSA_S16");
    }

    // Lookup grade properties
    const grade = MATERIAL_GRADES.find((g) => g.grade === p.defaultGrade) ?? MATERIAL_GRADES[0];

    setDrafts((prev) => ({
      ...prev,
      depthMm: String(p.depthMm),
      flangeWidthMm: String(p.flangeWidthMm),
      flangeThicknessMm: String(p.flangeThicknessMm),
      webThicknessMm: String(p.webThicknessMm),
      yieldStrengthMpa: String(grade.yieldStrengthMpa),
      ultimateStrengthMpa: String(grade.ultimateStrengthMpa),
      elasticModulusGpa: String(grade.elasticModulusGpa),
      shearModulusGpa: String(grade.shearModulusGpa),
    }));
  }

  function handleGradeChange(gradeName: string) {
    setMaterialGrade(gradeName);
    const g = MATERIAL_GRADES.find((x) => x.grade === gradeName);
    if (!g) return;
    setMaterialType(g.materialType);
    if (g.materialType === "aluminum") {
      setStandard("CSA_S157");
    }
    setDrafts((prev) => ({
      ...prev,
      yieldStrengthMpa: String(g.yieldStrengthMpa),
      ultimateStrengthMpa: String(g.ultimateStrengthMpa),
      elasticModulusGpa: String(g.elasticModulusGpa),
      shearModulusGpa: String(g.shearModulusGpa),
    }));
  }

  function handleScalarChange(key: ScalarKey, rawVal: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  }

  const computed = useMemo(() => {
    const depthMm = parseFloat(drafts.depthMm);
    const flangeWidthMm = parseFloat(drafts.flangeWidthMm);
    const flangeThicknessMm = parseFloat(drafts.flangeThicknessMm);
    const webThicknessMm = parseFloat(drafts.webThicknessMm);

    const yieldStrengthMpa = parseFloat(drafts.yieldStrengthMpa);
    const ultimateStrengthMpa = parseFloat(drafts.ultimateStrengthMpa);
    const elasticModulusGpa = parseFloat(drafts.elasticModulusGpa);
    const shearModulusGpa = parseFloat(drafts.shearModulusGpa);

    const unbracedLengthFlexureM = parseFloat(drafts.unbracedLengthFlexureM);
    const effectiveLengthXAxisM = parseFloat(drafts.effectiveLengthXAxisM);
    const effectiveLengthYAxisM = parseFloat(drafts.effectiveLengthYAxisM);
    const momentGradientOmega2 = parseFloat(drafts.momentGradientOmega2);

    const factoredAxialCompressionKn = parseFloat(drafts.factoredAxialCompressionKn);
    const factoredMomentMajorKnM = parseFloat(drafts.factoredMomentMajorKnM);
    const factoredMomentMinorKnM = parseFloat(drafts.factoredMomentMinorKnM);
    const factoredShearMajorKn = parseFloat(drafts.factoredShearMajorKn);
    const factoredShearMinorKn = parseFloat(drafts.factoredShearMinorKn);

    const serviceMomentMajorKnM = parseFloat(drafts.serviceMomentMajorKnM);
    const serviceMomentMinorKnM = parseFloat(drafts.serviceMomentMinorKnM);
    const serviceDeflectionSpanLimit = parseFloat(drafts.serviceDeflectionSpanLimit);

    if (
      isNaN(depthMm) ||
      isNaN(flangeWidthMm) ||
      isNaN(flangeThicknessMm) ||
      isNaN(webThicknessMm) ||
      isNaN(yieldStrengthMpa) ||
      isNaN(elasticModulusGpa) ||
      isNaN(unbracedLengthFlexureM) ||
      isNaN(effectiveLengthXAxisM) ||
      isNaN(effectiveLengthYAxisM)
    ) {
      return null;
    }

    const input: SteelAluminumMemberInput = {
      standard,
      materialType,
      materialGrade,
      sectionShape,
      sectionName,
      depthMm,
      flangeWidthMm,
      flangeThicknessMm,
      webThicknessMm,
      yieldStrengthMpa,
      ultimateStrengthMpa: isNaN(ultimateStrengthMpa) ? yieldStrengthMpa * 1.3 : ultimateStrengthMpa,
      elasticModulusGpa,
      shearModulusGpa: isNaN(shearModulusGpa) ? elasticModulusGpa * 0.385 : shearModulusGpa,
      isWeldedHaz,
      unbracedLengthFlexureM,
      effectiveLengthXAxisM,
      effectiveLengthYAxisM,
      momentGradientOmega2: isNaN(momentGradientOmega2) ? 1.0 : momentGradientOmega2,
      factoredAxialCompressionKn: isNaN(factoredAxialCompressionKn) ? 0 : factoredAxialCompressionKn,
      factoredMomentMajorKnM: isNaN(factoredMomentMajorKnM) ? 0 : factoredMomentMajorKnM,
      factoredMomentMinorKnM: isNaN(factoredMomentMinorKnM) ? 0 : factoredMomentMinorKnM,
      factoredShearMajorKn: isNaN(factoredShearMajorKn) ? 0 : factoredShearMajorKn,
      factoredShearMinorKn: isNaN(factoredShearMinorKn) ? 0 : factoredShearMinorKn,
      serviceMomentMajorKnM: isNaN(serviceMomentMajorKnM) ? 0 : serviceMomentMajorKnM,
      serviceMomentMinorKnM: isNaN(serviceMomentMinorKnM) ? 0 : serviceMomentMinorKnM,
      serviceDeflectionSpanLimit: isNaN(serviceDeflectionSpanLimit) ? 360 : serviceDeflectionSpanLimit,
    };

    return calculateSteelAluminumMemberCapacity(input);
  }, [
    drafts,
    standard,
    materialType,
    materialGrade,
    sectionShape,
    sectionName,
    isWeldedHaz,
  ]);

  return (
    <div className={styles.container}>
      {/* Preset Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Section Presets:</span>
        <select
          className={styles.select}
          value={selectedPresetId}
          onChange={(e) => applyPreset(e.target.value)}
          aria-label="Select section preset"
        >
          {PRESET_SECTIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.materialType === "steel" ? "Steel" : "Aluminum"})
            </option>
          ))}
        </select>
      </div>

      <p className={styles.notice}>
        Calculates section classification, lateral-torsional buckling (LTB) flexural resistance, column axial resistance,
        shear, and combined interaction ratios for steel and aluminum structural members per CSA S16, AISC 360, and CSA S157.
      </p>

      {/* Two-Column Workspace Layout */}
      <div className={styles.twoColumn}>
        {/* Left Column: Design Inputs */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Inputs &amp; Cross Section</h2>

          {/* Governing Standard & Material */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Specification &amp; Material Grade</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="gov-std">
                  Governing Standard
                </label>
                <select
                  id="gov-std"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as GoverningStandard)}
                >
                  <option value="CSA_S16">CSA S16:19 (Canada Steel)</option>
                  <option value="AISC_360">AISC 360-22 (US Steel)</option>
                  <option value="CSA_S157">CSA S157:17 / AA ADM (Aluminum)</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="mat-grade">
                  Material Grade
                </label>
                <select
                  id="mat-grade"
                  className={styles.select}
                  value={materialGrade}
                  onChange={(e) => handleGradeChange(e.target.value)}
                >
                  {MATERIAL_GRADES.map((g) => (
                    <option key={g.grade} value={g.grade}>
                      {g.grade} ({g.materialType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="sec-shape">
                  Geometry Shape
                </label>
                <select
                  id="sec-shape"
                  className={styles.select}
                  value={sectionShape}
                  onChange={(e) => setSectionShape(e.target.value as SectionGeometryType)}
                >
                  <option value="W_SHAPE">Wide-Flange / I-Beam</option>
                  <option value="HSS_RECT">Rectangular / Square Tube</option>
                  <option value="CHANNEL">Channel (C-Shape)</option>
                  <option value="ROUND_HSS">Round HSS / Pipe</option>
                </select>
              </div>

              {materialType === "aluminum" && (
                <div>
                  <label className={styles.fieldLabel} htmlFor="welded-haz">
                    Welded Joint HAZ
                  </label>
                  <select
                    id="welded-haz"
                    className={styles.select}
                    value={isWeldedHaz ? "yes" : "no"}
                    onChange={(e) => setIsWeldedHaz(e.target.value === "yes")}
                  >
                    <option value="no">Unwelded Base Material</option>
                    <option value="yes">Welded HAZ Active (CSA S157 Table 3)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Section Geometry Dimensions */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Cross-Section Dimensions (mm)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="depth-mm">
                  Overall Depth d (mm)
                </label>
                <input
                  id="depth-mm"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.depthMm}
                  onChange={(e) => handleScalarChange("depthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="bf-mm">
                  Flange Width bf (mm)
                </label>
                <input
                  id="bf-mm"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.flangeWidthMm}
                  onChange={(e) => handleScalarChange("flangeWidthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="tf-mm">
                  Flange Thickness tf (mm)
                </label>
                <input
                  id="tf-mm"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  value={drafts.flangeThicknessMm}
                  onChange={(e) => handleScalarChange("flangeThicknessMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="tw-mm">
                  Web Thickness tw (mm)
                </label>
                <input
                  id="tw-mm"
                  className={styles.input}
                  type="number"
                  step="0.1"
                  value={drafts.webThicknessMm}
                  onChange={(e) => handleScalarChange("webThicknessMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Material Strengths */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Material Properties (MPa / GPa)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="fy-mpa">
                  Yield Strength Fy (MPa)
                </label>
                <input
                  id="fy-mpa"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.yieldStrengthMpa}
                  onChange={(e) => handleScalarChange("yieldStrengthMpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="fu-mpa">
                  Tensile Strength Fu (MPa)
                </label>
                <input
                  id="fu-mpa"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.ultimateStrengthMpa}
                  onChange={(e) => handleScalarChange("ultimateStrengthMpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="e-gpa">
                  Elastic Modulus E (GPa)
                </label>
                <input
                  id="e-gpa"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.elasticModulusGpa}
                  onChange={(e) => handleScalarChange("elasticModulusGpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="g-gpa">
                  Shear Modulus G (GPa)
                </label>
                <input
                  id="g-gpa"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.shearModulusGpa}
                  onChange={(e) => handleScalarChange("shearModulusGpa", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Member Boundary Conditions */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Unbraced Lengths &amp; Stability Factors</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="lb-m">
                  Flexural Unbraced Lb (m)
                </label>
                <input
                  id="lb-m"
                  className={styles.input}
                  type="number"
                  step="0.25"
                  value={drafts.unbracedLengthFlexureM}
                  onChange={(e) => handleScalarChange("unbracedLengthFlexureM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="kx-lx-m">
                  Column Kx·Lx (m)
                </label>
                <input
                  id="kx-lx-m"
                  className={styles.input}
                  type="number"
                  step="0.25"
                  value={drafts.effectiveLengthXAxisM}
                  onChange={(e) => handleScalarChange("effectiveLengthXAxisM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="ky-ly-m">
                  Column Ky·Ly (m)
                </label>
                <input
                  id="ky-ly-m"
                  className={styles.input}
                  type="number"
                  step="0.25"
                  value={drafts.effectiveLengthYAxisM}
                  onChange={(e) => handleScalarChange("effectiveLengthYAxisM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="omega2">
                  Moment Gradient ω2 / Cb
                </label>
                <input
                  id="omega2"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  value={drafts.momentGradientOmega2}
                  onChange={(e) => handleScalarChange("momentGradientOmega2", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Factored Loads (ULS) */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Factored Design Actions (ULS)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="cf-kn">
                  Axial Compression Cf (kN)
                </label>
                <input
                  id="cf-kn"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.factoredAxialCompressionKn}
                  onChange={(e) => handleScalarChange("factoredAxialCompressionKn", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="mfx-knm">
                  Major Moment Mfx (kN·m)
                </label>
                <input
                  id="mfx-knm"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.factoredMomentMajorKnM}
                  onChange={(e) => handleScalarChange("factoredMomentMajorKnM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="mfy-knm">
                  Minor Moment Mfy (kN·m)
                </label>
                <input
                  id="mfy-knm"
                  className={styles.input}
                  type="number"
                  step="1"
                  value={drafts.factoredMomentMinorKnM}
                  onChange={(e) => handleScalarChange("factoredMomentMinorKnM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="vfx-kn">
                  Major Shear Vfx (kN)
                </label>
                <input
                  id="vfx-kn"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.factoredShearMajorKn}
                  onChange={(e) => handleScalarChange("factoredShearMajorKn", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Service Loads (SLS) */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Service Loads &amp; Deflection Limits (SLS)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="msx-knm">
                  Service Moment Msx (kN·m)
                </label>
                <input
                  id="msx-knm"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.serviceMomentMajorKnM}
                  onChange={(e) => handleScalarChange("serviceMomentMajorKnM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="defl-limit">
                  Deflection Limit (L / n)
                </label>
                <input
                  id="defl-limit"
                  className={styles.input}
                  type="number"
                  step="20"
                  value={drafts.serviceDeflectionSpanLimit}
                  onChange={(e) => handleScalarChange("serviceDeflectionSpanLimit", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Results & Diagrams */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Capacity Results &amp; Verification Checks</h2>

          {!computed ? (
            <div className={styles.errorBanner}>
              Please enter valid numerical inputs across geometry, material properties, and design loads.
            </div>
          ) : (
            <>
              {/* Overall Status Banner */}
              <div
                className={computed.isAcceptable ? styles.badgePass : styles.badgeWarn}
                style={{ padding: "12px 16px", borderRadius: "8px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <div>
                  <strong>
                    {computed.isAcceptable ? "✓ DESIGN ADEQUATE" : "⚠ DESIGN DEFICIENT / OVERLOAD"}
                  </strong>
                  <div style={{ fontSize: "12px", marginTop: "2px" }}>
                    Governing D/C Ratio = {computed.governingDemandCapacityRatio.toFixed(2)} (Limit 1.00)
                  </div>
                </div>
                <div style={{ fontSize: "13px", fontWeight: "bold" }}>
                  {computed.classification.overallClass}
                </div>
              </div>

              {/* KPI Metrics Grid */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Major Flexure Mrx</div>
                  <div className={styles.metricValue}>{computed.factoredMomentResistanceMajorKnM.toFixed(1)} kN·m</div>
                  <div className={styles.metricSub}>Mfx/Mrx = {(computed.ratioFlexureMajor * 100).toFixed(0)}%</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Minor Flexure Mry</div>
                  <div className={styles.metricValue}>{computed.factoredMomentResistanceMinorKnM.toFixed(1)} kN·m</div>
                  <div className={styles.metricSub}>Mfy/Mry = {(computed.ratioFlexureMinor * 100).toFixed(0)}%</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Axial Resistance Cr</div>
                  <div className={styles.metricValue}>{computed.factoredAxialResistanceKn.toFixed(0)} kN</div>
                  <div className={styles.metricSub}>KL/r = {computed.governingSlendernessRatio.toFixed(1)}</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Major Shear Vrx</div>
                  <div className={styles.metricValue}>{computed.factoredShearResistanceMajorKn.toFixed(0)} kN</div>
                  <div className={styles.metricSub}>Vfx/Vrx = {(computed.ratioShearMajor * 100).toFixed(0)}%</div>
                </div>
              </div>

              {/* Dynamic SVG Engineering Diagram */}
              <div className={styles.diagramContainer}>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 540 220"
                  role="img"
                  aria-label="Cross-section diagram and utilization gauge"
                >
                  <rect width="540" height="220" fill="#0b1329" rx="6" />

                  {/* Left: Cross section visualization */}
                  {sectionShape === "W_SHAPE" || sectionShape === "CHANNEL" ? (
                    <g transform="translate(100, 30)">
                      {/* Top flange */}
                      <rect x="-45" y="0" width="90" height="14" fill="#38bdf8" fillOpacity="0.8" rx="2" />
                      {/* Web */}
                      <rect x="-5" y="14" width="10" height="120" fill="#38bdf8" fillOpacity="0.8" />
                      {/* Bottom flange */}
                      <rect x="-45" y="134" width="90" height="14" fill="#38bdf8" fillOpacity="0.8" rx="2" />
                      {/* Dimension labels */}
                      <text x="0" y="80" fill="#f8fafc" fontSize="10" textAnchor="middle" fontWeight="bold">
                        {computed.properties.weightKgPerM.toFixed(1)} kg/m
                      </text>
                    </g>
                  ) : (
                    <g transform="translate(100, 30)">
                      {/* Tube */}
                      <rect x="-40" y="0" width="80" height="148" rx="4" fill="#a78bfa" fillOpacity="0.8" />
                      <rect x="-32" y="8" width="64" height="132" rx="3" fill="#0b1329" />
                      {isWeldedHaz && (
                        <rect x="-40" y="0" width="80" height="14" fill="#f59e0b" fillOpacity="0.9" />
                      )}
                      <text x="0" y="80" fill="#f8fafc" fontSize="10" textAnchor="middle" fontWeight="bold">
                        {computed.properties.weightKgPerM.toFixed(1)} kg/m
                      </text>
                    </g>
                  )}

                  {/* Right: Utilization Bars */}
                  <g transform="translate(230, 35)">
                    {/* Stability Bar */}
                    <text x="0" y="12" fill="#94a3b8" fontSize="11" fontWeight="bold">Overall Stability D/C</text>
                    <rect x="0" y="20" width="260" height="12" rx="4" fill="#1e293b" />
                    <rect
                      x="0"
                      y="20"
                      width={Math.min(260, 260 * computed.ratioOverallStability)}
                      height="12"
                      rx="4"
                      fill={computed.ratioOverallStability <= 1 ? "#10b981" : "#ef4444"}
                    />
                    <text x="270" y="31" fill="#f8fafc" fontSize="11" fontWeight="bold">
                      {(computed.ratioOverallStability * 100).toFixed(0)}%
                    </text>

                    {/* Major Flexure Bar */}
                    <text x="0" y="55" fill="#94a3b8" fontSize="11" fontWeight="bold">Major Flexure Mfx / Mrx</text>
                    <rect x="0" y="63" width="260" height="12" rx="4" fill="#1e293b" />
                    <rect
                      x="0"
                      y="63"
                      width={Math.min(260, 260 * computed.ratioFlexureMajor)}
                      height="12"
                      rx="4"
                      fill={computed.ratioFlexureMajor <= 1 ? "#38bdf8" : "#ef4444"}
                    />
                    <text x="270" y="74" fill="#f8fafc" fontSize="11" fontWeight="bold">
                      {(computed.ratioFlexureMajor * 100).toFixed(0)}%
                    </text>

                    {/* Axial Bar */}
                    <text x="0" y="98" fill="#94a3b8" fontSize="11" fontWeight="bold">Axial Compression Cf / Cr</text>
                    <rect x="0" y="106" width="260" height="12" rx="4" fill="#1e293b" />
                    <rect
                      x="0"
                      y="106"
                      width={Math.min(260, 260 * computed.ratioAxial)}
                      height="12"
                      rx="4"
                      fill={computed.ratioAxial <= 1 ? "#a78bfa" : "#ef4444"}
                    />
                    <text x="270" y="117" fill="#f8fafc" fontSize="11" fontWeight="bold">
                      {(computed.ratioAxial * 100).toFixed(0)}%
                    </text>

                    {/* Service Deflection Bar */}
                    <text x="0" y="141" fill="#94a3b8" fontSize="11" fontWeight="bold">
                      Deflection: {computed.serviceDeflectionMajorMm.toFixed(1)} mm (Limit {computed.allowableDeflectionMm.toFixed(1)} mm)
                    </text>
                    <rect x="0" y="149" width="260" height="12" rx="4" fill="#1e293b" />
                    <rect
                      x="0"
                      y="149"
                      width={Math.min(260, 260 * (computed.serviceDeflectionMajorMm / Math.max(0.1, computed.allowableDeflectionMm)))}
                      height="12"
                      rx="4"
                      fill={computed.isDeflectionAcceptable ? "#10b981" : "#f59e0b"}
                    />
                    <text x="270" y="160" fill="#f8fafc" fontSize="11" fontWeight="bold">
                      {computed.isDeflectionAcceptable ? "PASS" : "EXCEED"}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Analytical Summary Table */}
              <div className={styles.tableResponsive}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Verification Parameter</th>
                      <th>Symbol</th>
                      <th>Calculated Value</th>
                      <th>Design Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Section Classification</td>
                      <td>Class</td>
                      <td>{computed.classification.overallClass}</td>
                      <td>{computed.classification.overallClass.includes("Class 4") ? "Slender" : "Compact / Non-compact"}</td>
                    </tr>
                    <tr>
                      <td>Plastic Moment (Major)</td>
                      <td>Mpx</td>
                      <td>{computed.plasticMomentMajorKnM.toFixed(1)} kN·m</td>
                      <td>Full Plastic Capacity</td>
                    </tr>
                    <tr>
                      <td>Factored Major Flexure</td>
                      <td>Mrx</td>
                      <td>{computed.factoredMomentResistanceMajorKnM.toFixed(1)} kN·m</td>
                      <td>{computed.ratioFlexureMajor <= 1.0 ? "PASS" : "OVERLOAD"}</td>
                    </tr>
                    <tr>
                      <td>Factored Minor Flexure</td>
                      <td>Mry</td>
                      <td>{computed.factoredMomentResistanceMinorKnM.toFixed(1)} kN·m</td>
                      <td>{computed.ratioFlexureMinor <= 1.0 ? "PASS" : "OVERLOAD"}</td>
                    </tr>
                    <tr>
                      <td>Factored Axial Compression</td>
                      <td>Cr</td>
                      <td>{computed.factoredAxialResistanceKn.toFixed(0)} kN</td>
                      <td>{computed.ratioAxial <= 1.0 ? "PASS" : "OVERLOAD"}</td>
                    </tr>
                    <tr>
                      <td>Major Shear Resistance</td>
                      <td>Vrx</td>
                      <td>{computed.factoredShearResistanceMajorKn.toFixed(0)} kN</td>
                      <td>{computed.ratioShearMajor <= 1.0 ? "PASS" : "OVERLOAD"}</td>
                    </tr>
                    <tr>
                      <td>Overall Stability Ratio</td>
                      <td>IR_stab</td>
                      <td>{computed.ratioOverallStability.toFixed(2)}</td>
                      <td>{computed.ratioOverallStability <= 1.0 ? "PASS (≤ 1.00)" : "FAIL (&gt; 1.00)"}</td>
                    </tr>
                    <tr>
                      <td>Cross-Section Strength</td>
                      <td>IR_cross</td>
                      <td>{computed.ratioCrossSectionStrength.toFixed(2)}</td>
                      <td>{computed.ratioCrossSectionStrength <= 1.0 ? "PASS (≤ 1.00)" : "FAIL (&gt; 1.00)"}</td>
                    </tr>
                    <tr>
                      <td>Service Deflection</td>
                      <td>Δ_major</td>
                      <td>{computed.serviceDeflectionMajorMm.toFixed(1)} mm</td>
                      <td>{computed.isDeflectionAcceptable ? `PASS (≤ ${computed.allowableDeflectionMm.toFixed(1)} mm)` : "DEFLECTION EXCEEDED"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Engineering Warnings & Notes */}
              {computed.warnings.length > 0 && (
                <div className={styles.notice} style={{ borderColor: "#f59e0b", color: "#fef3c7" }}>
                  <strong>Engineering Warnings:</strong>
                  <ul style={{ margin: "6px 0 0 16px", padding: 0 }}>
                    {computed.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
