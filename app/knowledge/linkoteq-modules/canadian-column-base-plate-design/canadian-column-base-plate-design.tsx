"use client";

import { useMemo, useState } from "react";
import {
  calculateCanadianColumnBasePlateDesign,
  CANADIAN_BASE_PLATE_PRESETS,
  CANADIAN_BASE_PLATE_SECTIONS,
  CANADIAN_PREFERRED_PLATE_THICKNESSES,
  type CanadianColumnBasePlateInput,
  type CanadianColumnLocation,
  type CanadianColumnShape,
  type CanadianSteelGrade,
  type CanadianSupportType,
} from "@/lib/linkoteq-modules/canadian-column-base-plate-design";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "depthDMm"
  | "flangeWidthBMm"
  | "flangeThicknessTMm"
  | "webThicknessWMm"
  | "axialLoadCfKn"
  | "appliedMomentMfKnm"
  | "plateWidthBMm"
  | "plateLengthDMm"
  | "userSpecifiedThicknessTpMm"
  | "concreteStrengthFcMpa"
  | "capWidthCbMm"
  | "capLengthCdMm"
  | "capThicknessMm"
  | "footingWidthFbMm"
  | "footingLengthFdMm"
  | "footingThicknessMm"
  | "concreteCoverMm";

function toDraft(src: CanadianColumnBasePlateInput): Record<ScalarDraftKey, string> {
  return {
    depthDMm: String(src.depthDMm),
    flangeWidthBMm: String(src.flangeWidthBMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    webThicknessWMm: String(src.webThicknessWMm),
    axialLoadCfKn: String(src.axialLoadCfKn),
    appliedMomentMfKnm: String(src.appliedMomentMfKnm),
    plateWidthBMm: String(src.plateWidthBMm),
    plateLengthDMm: String(src.plateLengthDMm),
    userSpecifiedThicknessTpMm: src.userSpecifiedThicknessTpMm ? String(src.userSpecifiedThicknessTpMm) : "",
    concreteStrengthFcMpa: String(src.concreteStrengthFcMpa),
    capWidthCbMm: String(src.capWidthCbMm ?? 800),
    capLengthCdMm: String(src.capLengthCdMm ?? 800),
    capThicknessMm: String(src.capThicknessMm ?? 600),
    footingWidthFbMm: String(src.footingWidthFbMm ?? 2000),
    footingLengthFdMm: String(src.footingLengthFdMm ?? 2000),
    footingThicknessMm: String(src.footingThicknessMm ?? 800),
    concreteCoverMm: String(src.concreteCoverMm ?? 100),
  };
}

export default function CanadianColumnBasePlateWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-cap");
  const [supportType, setSupportType] = useState<CanadianSupportType>("CONCRETE_CAP");
  const [columnShape, setColumnShape] = useState<CanadianColumnShape>("W");
  const [columnDesignation, setColumnDesignation] = useState<string>("W310x129");
  const [steelGrade, setSteelGrade] = useState<CanadianSteelGrade>("300W");
  const [columnLocation, setColumnLocation] = useState<CanadianColumnLocation>("INTERIOR");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(CANADIAN_BASE_PLATE_PRESETS["workbook-benchmark-cap"]),
  );

  const applyPreset = (presetKey: string) => {
    const p = CANADIAN_BASE_PLATE_PRESETS[presetKey];
    if (!p) return;
    setSelectedPresetId(presetKey);
    setSupportType(p.supportType);
    setColumnShape(p.columnShape);
    setColumnDesignation(p.columnDesignation ?? "Custom");
    setSteelGrade(p.steelGrade);
    if (p.columnLocation) setColumnLocation(p.columnLocation);
    setDrafts(toDraft(p));
  };

  const handleSectionSelect = (secKey: string) => {
    setColumnDesignation(secKey);
    const sec = CANADIAN_BASE_PLATE_SECTIONS[secKey];
    if (sec) {
      setColumnShape(sec.shape);
      setDrafts((prev) => ({
        ...prev,
        depthDMm: String(sec.depth),
        flangeWidthBMm: String(sec.width),
        flangeThicknessTMm: String(sec.flangeT),
        webThicknessWMm: String(sec.webW),
      }));
    }
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw, prev[key]),
    }));
  };

  const calculationInput: CanadianColumnBasePlateInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : fallback;
    };
    const userTp = drafts.userSpecifiedThicknessTpMm ? parseFloat(drafts.userSpecifiedThicknessTpMm) : undefined;

    return {
      supportType,
      columnShape,
      columnDesignation,
      depthDMm: parse("depthDMm", 318),
      flangeWidthBMm: parse("flangeWidthBMm", 308),
      flangeThicknessTMm: parse("flangeThicknessTMm", 20.6),
      webThicknessWMm: parse("webThicknessWMm", 13.1),
      axialLoadCfKn: parse("axialLoadCfKn", 3000),
      appliedMomentMfKnm: parse("appliedMomentMfKnm", 200),
      plateWidthBMm: parse("plateWidthBMm", 400),
      plateLengthDMm: parse("plateLengthDMm", 400),
      steelGrade,
      userSpecifiedThicknessTpMm: Number.isFinite(userTp) ? userTp : undefined,
      concreteStrengthFcMpa: parse("concreteStrengthFcMpa", 30),
      capWidthCbMm: parse("capWidthCbMm", 800),
      capLengthCdMm: parse("capLengthCdMm", 800),
      capThicknessMm: parse("capThicknessMm", 600),
      footingWidthFbMm: parse("footingWidthFbMm", 2000),
      footingLengthFdMm: parse("footingLengthFdMm", 2000),
      footingThicknessMm: parse("footingThicknessMm", 800),
      concreteCoverMm: parse("concreteCoverMm", 100),
      columnLocation,
    };
  }, [drafts, supportType, columnShape, columnDesignation, steelGrade, columnLocation]);

  const output = useMemo(() => {
    try {
      return calculateCanadianColumnBasePlateDesign(calculationInput);
    } catch {
      return null;
    }
  }, [calculationInput]);

  return (
    <div className={styles.container}>
      {/* Preset Toolbar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Benchmarks:</span>
        <button
          type="button"
          className={selectedPresetId === "workbook-benchmark-cap" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("workbook-benchmark-cap")}
        >
          Halcrow Yolles Benchmark: Cap (W310x129)
        </button>
        <button
          type="button"
          className={selectedPresetId === "workbook-benchmark-footing" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("workbook-benchmark-footing")}
        >
          Halcrow Yolles Benchmark: Footing (WWF350x212)
        </button>
        <button
          type="button"
          className={selectedPresetId === "square-hss-cap" ? styles.presetBtnActive : styles.presetBtn}
          onClick={() => applyPreset("square-hss-cap")}
        >
          Square HSS Benchmark: 2-Way Box Plate
        </button>
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Form Controls */}
        <div className={styles.inputPanel}>
          <div className={styles.panelTitle}>Design Configuration &amp; Support</div>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="supportType">
                Support Geometry
              </label>
              <select
                id="supportType"
                className={styles.select}
                value={supportType}
                onChange={(e) => setSupportType(e.target.value as CanadianSupportType)}
              >
                <option value="CONCRETE_CAP">Option 1: Base Plate on Concrete Cap (Yolles CF3)</option>
                <option value="FOOTING_OR_SLAB">Option 2: Base Plate on Concrete Footing / Slab</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="columnShape">
                Column Shape Family
              </label>
              <select
                id="columnShape"
                className={styles.select}
                value={columnShape}
                onChange={(e) => setColumnShape(e.target.value as CanadianColumnShape)}
              >
                <option value="W">W — Wide Flange (I-Shape)</option>
                <option value="WWF">WWF — Welded Wide Flange</option>
                <option value="HS_SQUARE">HS — Square Hollow Structural Section</option>
                <option value="HS_RECTANGULAR">HS — Rectangular Hollow Structural Section</option>
                <option value="USER_SPECIFIED_I">User Specified I-Shape</option>
                <option value="USER_SPECIFIED_HSS">User Specified HSS Box</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="standardSection">
                Standard Section Catalog
              </label>
              <select
                id="standardSection"
                className={styles.select}
                value={columnDesignation}
                onChange={(e) => handleSectionSelect(e.target.value)}
              >
                <option value="W310x129">W310x129 (Cap benchmark)</option>
                <option value="W310x97">W310x97</option>
                <option value="W360x134">W360x134</option>
                <option value="WWF350x212">WWF350x212 (Footing benchmark)</option>
                <option value="WWF400x250">WWF400x250</option>
                <option value="HS200x200x13">HS200x200x13</option>
                <option value="HS254x152x9_5">HS254x152x9.5</option>
                <option value="Custom">Custom User Dimensions</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="steelGrade">
                Base Plate Steel Grade
              </label>
              <select
                id="steelGrade"
                className={styles.select}
                value={steelGrade}
                onChange={(e) => setSteelGrade(e.target.value as CanadianSteelGrade)}
              >
                <option value="300W">CSA G40.21 Grade 300W (Fy = 300 / 280 MPa)</option>
                <option value="350W">CSA G40.21 Grade 350W (Fy = 350 / 320 MPa)</option>
              </select>
            </div>
          </div>

          <div className={styles.panelTitle}>Column Cross-Section Geometry (mm)</div>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="depthDMm">
                Depth d
              </label>
              <input
                id="depthDMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.depthDMm}
                onChange={(e) => updateDraft("depthDMm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="flangeWidthBMm">
                Flange Width b
              </label>
              <input
                id="flangeWidthBMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.flangeWidthBMm}
                onChange={(e) => updateDraft("flangeWidthBMm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="flangeThicknessTMm">
                Flange Thickness t
              </label>
              <input
                id="flangeThicknessTMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.flangeThicknessTMm}
                onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="webThicknessWMm">
                Web Thickness w
              </label>
              <input
                id="webThicknessWMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.webThicknessWMm}
                onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
              />
            </div>
          </div>

          <div className={styles.panelTitle}>Factored Loads &amp; Base Plate Geometry</div>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="axialLoadCfKn">
                Axial Compression Cf (kN)
              </label>
              <input
                id="axialLoadCfKn"
                type="number"
                className={styles.fieldInput}
                value={drafts.axialLoadCfKn}
                onChange={(e) => updateDraft("axialLoadCfKn", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="appliedMomentMfKnm">
                Applied Moment Mf (kN-m)
              </label>
              <input
                id="appliedMomentMfKnm"
                type="number"
                className={styles.fieldInput}
                value={drafts.appliedMomentMfKnm}
                onChange={(e) => updateDraft("appliedMomentMfKnm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="plateWidthBMm">
                Plate Width B (mm)
              </label>
              <input
                id="plateWidthBMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.plateWidthBMm}
                onChange={(e) => updateDraft("plateWidthBMm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="plateLengthDMm">
                Plate Length D (mm)
              </label>
              <input
                id="plateLengthDMm"
                type="number"
                className={styles.fieldInput}
                value={drafts.plateLengthDMm}
                onChange={(e) => updateDraft("plateLengthDMm", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="concreteStrengthFcMpa">
                Concrete Strength f&apos;c (MPa)
              </label>
              <input
                id="concreteStrengthFcMpa"
                type="number"
                className={styles.fieldInput}
                value={drafts.concreteStrengthFcMpa}
                onChange={(e) => updateDraft("concreteStrengthFcMpa", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="userSpecifiedThicknessTpMm">
                Specified Plate tp (mm, optional)
              </label>
              <input
                id="userSpecifiedThicknessTpMm"
                type="number"
                placeholder="Auto-calculated"
                className={styles.fieldInput}
                value={drafts.userSpecifiedThicknessTpMm}
                onChange={(e) => updateDraft("userSpecifiedThicknessTpMm", e.target.value)}
              />
            </div>
          </div>

          {/* Support-specific Dimensions */}
          {supportType === "CONCRETE_CAP" ? (
            <>
              <div className={styles.panelTitle}>Concrete Cap Details (mm)</div>
              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="capWidthCbMm">
                    Cap Width CB
                  </label>
                  <input
                    id="capWidthCbMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.capWidthCbMm}
                    onChange={(e) => updateDraft("capWidthCbMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="capLengthCdMm">
                    Cap Length CD
                  </label>
                  <input
                    id="capLengthCdMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.capLengthCdMm}
                    onChange={(e) => updateDraft("capLengthCdMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="capThicknessMm">
                    Cap Thickness h_cap
                  </label>
                  <input
                    id="capThicknessMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.capThicknessMm}
                    onChange={(e) => updateDraft("capThicknessMm", e.target.value)}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={styles.panelTitle}>Footing / Slab &amp; Punching Shear Details</div>
              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="footingWidthFbMm">
                    Footing Width FB (mm)
                  </label>
                  <input
                    id="footingWidthFbMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.footingWidthFbMm}
                    onChange={(e) => updateDraft("footingWidthFbMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="footingLengthFdMm">
                    Footing Length FD (mm)
                  </label>
                  <input
                    id="footingLengthFdMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.footingLengthFdMm}
                    onChange={(e) => updateDraft("footingLengthFdMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="footingThicknessMm">
                    Footing Thickness (mm)
                  </label>
                  <input
                    id="footingThicknessMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.footingThicknessMm}
                    onChange={(e) => updateDraft("footingThicknessMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="concreteCoverMm">
                    Concrete Cover (mm)
                  </label>
                  <input
                    id="concreteCoverMm"
                    type="number"
                    className={styles.fieldInput}
                    value={drafts.concreteCoverMm}
                    onChange={(e) => updateDraft("concreteCoverMm", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="columnLocation">
                    Column Location (αs)
                  </label>
                  <select
                    id="columnLocation"
                    className={styles.select}
                    value={columnLocation}
                    onChange={(e) => setColumnLocation(e.target.value as CanadianColumnLocation)}
                  >
                    <option value="INTERIOR">Interior Column (αs = 4.0)</option>
                    <option value="EDGE">Edge Column (αs = 3.0)</option>
                    <option value="CORNER">Corner Column (αs = 2.0)</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Column: Dynamic Schematic & Engineering Results */}
        <div className={styles.resultPanel}>
          <div className={styles.panelTitle}>Interactive Engineering Schematic</div>
          <div className={styles.diagramWrapper}>
            <svg
              className={styles.diagramSvg}
              viewBox="0 0 500 320"
              width="100%"
              height="260"
              role="img"
              aria-label="Canadian Column Base Plate Interaction Diagram"
            >
              <rect width="500" height="320" fill="#0f172a" rx="6" />

              {/* Concrete boundary */}
              <rect
                x="30"
                y="30"
                width="440"
                height="260"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
                rx="4"
              />

              {/* Punching shear perimeter (if footing) */}
              {supportType === "FOOTING_OR_SLAB" && output?.punchingShear && (
                <rect
                  x="100"
                  y="60"
                  width="300"
                  height="200"
                  fill="#ef4444"
                  fillOpacity="0.08"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                  rx="2"
                />
              )}

              {/* Base plate */}
              <rect
                x="160"
                y="90"
                width="180"
                height="140"
                fill="#d97706"
                fillOpacity="0.25"
                stroke="#f59e0b"
                strokeWidth="2"
                rx="2"
              />

              {/* Steel column profile */}
              {columnShape === "HS_SQUARE" || columnShape === "HS_RECTANGULAR" || columnShape === "USER_SPECIFIED_HSS" ? (
                <rect
                  x="200"
                  y="115"
                  width="100"
                  height="90"
                  fill="#0284c7"
                  fillOpacity="0.4"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  rx="2"
                />
              ) : (
                <g>
                  {/* Flanges */}
                  <rect x="200" y="115" width="100" height="15" fill="#38bdf8" />
                  <rect x="200" y="190" width="100" height="15" fill="#38bdf8" />
                  {/* Web */}
                  <rect x="245" y="130" width="10" height="60" fill="#0284c7" />
                </g>
              )}

              {/* Labels & annotations */}
              <text x="250" y="50" fill="#94a3b8" fontSize="10" textAnchor="middle">
                {supportType === "CONCRETE_CAP" ? "Concrete Cap CB x CD" : "Footing / Slab FB x FD"}
              </text>
              {supportType === "FOOTING_OR_SLAB" && (
                <text x="250" y="76" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="600">
                  Critical Shear Perimeter bo (dc/2)
                </text>
              )}
              <text x="250" y="105" fill="#f59e0b" fontSize="11" textAnchor="middle" fontWeight="700">
                Base Plate: B = {calculationInput.plateWidthBMm} mm, D = {calculationInput.plateLengthDMm} mm
              </text>
              <text x="250" y="270" fill="#38bdf8" fontSize="11" textAnchor="middle">
                Column: {columnDesignation} (d = {calculationInput.depthDMm} mm, b = {calculationInput.flangeWidthBMm} mm)
              </text>
            </svg>
          </div>

          {/* Warnings Banner */}
          {output && output.warnings.length > 0 && (
            <div className={styles.errorAlert}>
              <div className={styles.warningTitle}>Engineering Verification Notices</div>
              <ul className={styles.warningList}>
                {output.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Results Summary KPI Grid */}
          <div className={styles.panelTitle}>Design &amp; Verification Metrics</div>
          {output ? (
            <>
              <div className={styles.metricGrid}>
                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Applied Eccentricity e</div>
                  <div className={styles.metricVal}>
                    {output.eccentricityMm.toFixed(1)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>Limit D/6 = {output.eccentricityLimitMm.toFixed(1)} mm</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Bearing Confinement k</div>
                  <div className={styles.metricVal}>{output.confinementFactorK.toFixed(2)}</div>
                  <div className={styles.metricSub}>Limit: 1.0 ≤ k ≤ 2.0</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Bearing Resistance br</div>
                  <div className={styles.metricVal}>
                    {output.concreteBearingResistanceBrMpa.toFixed(2)} <span className={styles.metricUnit}>MPa</span>
                  </div>
                  <div className={styles.metricSub}>0.85 · φc · f&apos;c · k</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Bearing Stress σ</div>
                  <div className={styles.metricVal}>
                    {output.appliedBearingStressSigmaMpa.toFixed(2)} <span className={styles.metricUnit}>MPa</span>
                  </div>
                  <div className={styles.metricSub}>
                    Util: {(output.bearingUtilization * 100).toFixed(1)}% ({output.isBearingAdequate ? "PASS" : "FAIL"})
                  </div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Governing Flexure tp</div>
                  <div className={styles.metricVal}>
                    {output.governingRequiredThicknessMm.toFixed(1)} <span className={styles.metricUnit}>mm</span>
                  </div>
                  <div className={styles.metricSub}>Governed by: {output.governingFlexureCriterion}</div>
                </div>

                <div className={styles.metricBox}>
                  <div className={styles.metricLabel}>Proposed Base Plate</div>
                  <div className={styles.metricVal}>
                    PL {output.inputs.plateWidthBMm} x {output.inputs.plateLengthDMm} x {output.proposedPlateThicknessMm}
                  </div>
                  <div className={styles.metricSub}>
                    {output.isYieldStrengthReduced ? "Fy reduced (>65 mm)" : `Fy = ${output.yieldStrengthInitialMpa} MPa`}
                  </div>
                </div>
              </div>

              {/* Punching Shear Box if applicable */}
              {output.punchingShear && (
                <div className={styles.metricGrid}>
                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>Punching Perimeter bo</div>
                    <div className={styles.metricVal}>
                      {output.punchingShear.criticalPerimeterBoMm.toFixed(0)} <span className={styles.metricUnit}>mm</span>
                    </div>
                    <div className={styles.metricSub}>dc = {output.punchingShear.effectiveFootingDepthDcMm.toFixed(0)} mm</div>
                  </div>

                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>Shear Resistance vc</div>
                    <div className={styles.metricVal}>
                      {output.punchingShear.concreteShearResistanceVcMpa.toFixed(3)} <span className={styles.metricUnit}>MPa</span>
                    </div>
                    <div className={styles.metricSub}>Clause 13.4.4 minimum</div>
                  </div>

                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>Applied Shear v</div>
                    <div className={styles.metricVal}>
                      {output.punchingShear.totalAppliedShearStressVMpa.toFixed(3)} <span className={styles.metricUnit}>MPa</span>
                    </div>
                    <div className={styles.metricSub}>
                      Util: {(output.punchingShear.punchingUtilization * 100).toFixed(1)}% (
                      {output.punchingShear.isPunchingAdequate ? "PASS" : "FAIL"})
                    </div>
                  </div>
                </div>
              )}

              {/* Verification Summary Check Table */}
              <div className={styles.panelTitle}>Design Requirement Checks</div>
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Check Description</th>
                      <th>Governing Limit</th>
                      <th>Calculated Value</th>
                      <th>Utilization / Ratio</th>
                      <th>Verdict</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Small Eccentricity Scope</td>
                      <td>e ≤ D/6 = {output.eccentricityLimitMm.toFixed(1)} mm</td>
                      <td>e = {output.eccentricityMm.toFixed(1)} mm</td>
                      <td>{(output.eccentricityMm / output.eccentricityLimitMm).toFixed(3)}</td>
                      <td>
                        <span className={output.isSmallEccentricity ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isSmallEccentricity ? "PASS" : "WARN (e > D/6)"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Concrete Bearing Resistance</td>
                      <td>br = {output.concreteBearingResistanceBrMpa.toFixed(2)} MPa</td>
                      <td>σ = {output.appliedBearingStressSigmaMpa.toFixed(2)} MPa</td>
                      <td>{(output.bearingUtilization * 100).toFixed(1)}%</td>
                      <td>
                        <span className={output.isBearingAdequate ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isBearingAdequate ? "ADEQUATE" : "INADEQUATE"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Plate Cantilever Flexure</td>
                      <td>tp,req = {output.governingRequiredThicknessMm.toFixed(1)} mm</td>
                      <td>tp = {output.proposedPlateThicknessMm} mm</td>
                      <td>{(output.governingRequiredThicknessMm / output.proposedPlateThicknessMm).toFixed(3)}</td>
                      <td>
                        <span className={output.isProposedPlateAdequate ? styles.statusBadgePass : styles.statusBadgeFail}>
                          {output.isProposedPlateAdequate ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>
                    {output.punchingShear && (
                      <tr>
                        <td>Two-Way Punching Shear</td>
                        <td>vc = {output.punchingShear.concreteShearResistanceVcMpa.toFixed(3)} MPa</td>
                        <td>v = {output.punchingShear.totalAppliedShearStressVMpa.toFixed(3)} MPa</td>
                        <td>{(output.punchingShear.punchingUtilization * 100).toFixed(1)}%</td>
                        <td>
                          <span
                            className={
                              output.punchingShear.isPunchingAdequate ? styles.statusBadgePass : styles.statusBadgeFail
                            }
                          >
                            {output.punchingShear.isPunchingAdequate ? "ADEQUATE" : "EXCEEDED"}
                          </span>
                        </td>
                      </tr>
                    )}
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
