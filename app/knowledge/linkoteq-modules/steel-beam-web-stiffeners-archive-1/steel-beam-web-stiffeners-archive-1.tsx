"use client";

import { useMemo, useState } from "react";
import {
  calculateSteelBeamWebStiffeners,
  CISC_BEAM_CATALOG,
  STIFFENER_BENCHMARK_PRESETS,
  type StandardBeamSection,
  type SteelBeamWebStiffenerInput,
  type SteelBeamWebStiffenerOutput,
  type StiffenerArrangement,
  type StiffenerLocation,
} from "@/lib/linkoteq-modules/steel-beam-web-stiffeners-archive-1";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "depthDMm"
  | "flangeWidthBMm"
  | "flangeThicknessTfMm"
  | "webThicknessWMm"
  | "bearingLengthNMm"
  | "factoredReactionRfKn"
  | "beamYieldStrengthFyMpa"
  | "stiffenerYieldStrengthFyMpa"
  | "elasticModulusEMpa"
  | "stiffenerThicknessTMm"
  | "stiffenerWidthBMm"
  | "cornerClipMm"
  | "effectiveLengthFactorK";

function toDraft(src: SteelBeamWebStiffenerInput): Record<ScalarDraftKey, string> {
  const bStiff = src.stiffenerWidthBMm ?? (src.flangeWidthBMm - src.webThicknessWMm) / 2;
  return {
    depthDMm: String(src.depthDMm),
    flangeWidthBMm: String(src.flangeWidthBMm),
    flangeThicknessTfMm: String(src.flangeThicknessTfMm),
    webThicknessWMm: String(src.webThicknessWMm),
    bearingLengthNMm: String(src.bearingLengthNMm),
    factoredReactionRfKn: String(src.factoredReactionRfKn),
    beamYieldStrengthFyMpa: String(src.beamYieldStrengthFyMpa),
    stiffenerYieldStrengthFyMpa: String(src.stiffenerYieldStrengthFyMpa),
    elasticModulusEMpa: String(src.elasticModulusEMpa),
    stiffenerThicknessTMm: String(src.stiffenerThicknessTMm),
    stiffenerWidthBMm: String(bStiff.toFixed(1)),
    cornerClipMm: String(src.cornerClipMm ?? 20.0),
    effectiveLengthFactorK: String(src.effectiveLengthFactorK ?? 1.0),
  };
}

export default function SteelBeamWebStiffenersWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("workbook-benchmark-intermediate");
  const [selectedSection, setSelectedSection] = useState<StandardBeamSection>("W610x195");
  const [location, setLocation] = useState<StiffenerLocation>("INTERMEDIATE");
  const [stiffenerArrangement, setStiffenerArrangement] = useState<StiffenerArrangement>("PAIR");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(STIFFENER_BENCHMARK_PRESETS["workbook-benchmark-intermediate"]),
  );

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetId(presetKey);
    const p = STIFFENER_BENCHMARK_PRESETS[presetKey];
    if (!p) return;
    setSelectedSection(p.beamSection);
    setLocation(p.location);
    setStiffenerArrangement(p.stiffenerArrangement);
    setDrafts(toDraft(p));
  };

  const handleSectionSelect = (sectionKey: StandardBeamSection) => {
    setSelectedSection(sectionKey);
    if (sectionKey !== "CUSTOM") {
      const sec = CISC_BEAM_CATALOG[sectionKey];
      if (sec) {
        const defaultBStiff = (sec.flangeWidthBMm - sec.webThicknessWMm) / 2;
        setDrafts((prev) => ({
          ...prev,
          depthDMm: String(sec.depthDMm),
          flangeWidthBMm: String(sec.flangeWidthBMm),
          flangeThicknessTfMm: String(sec.flangeThicknessTfMm),
          webThicknessWMm: String(sec.webThicknessWMm),
          stiffenerWidthBMm: String(defaultBStiff.toFixed(1)),
        }));
      }
    }
  };

  const handleDraftChange = (field: ScalarDraftKey, rawValue: string) => {
    setDrafts((prev) => ({
      ...prev,
      [field]: normalizeNumericDraft(rawValue),
    }));
  };

  const calculationResult: { output?: SteelBeamWebStiffenerOutput; error?: string } = useMemo(() => {
    try {
      const depthD = parseFloat(drafts.depthDMm);
      const flangeWidthB = parseFloat(drafts.flangeWidthBMm);
      const flangeThicknessTf = parseFloat(drafts.flangeThicknessTfMm);
      const webThicknessW = parseFloat(drafts.webThicknessWMm);
      const bearingLengthN = parseFloat(drafts.bearingLengthNMm);
      const factoredReactionRf = parseFloat(drafts.factoredReactionRfKn);
      const beamYieldStrengthFy = parseFloat(drafts.beamYieldStrengthFyMpa);
      const stiffenerYieldStrengthFy = parseFloat(drafts.stiffenerYieldStrengthFyMpa);
      const elasticModulusE = parseFloat(drafts.elasticModulusEMpa);
      const stiffenerThicknessT = parseFloat(drafts.stiffenerThicknessTMm);
      const stiffenerWidthB = parseFloat(drafts.stiffenerWidthBMm);
      const cornerClip = parseFloat(drafts.cornerClipMm);
      const effectiveLengthFactorK = parseFloat(drafts.effectiveLengthFactorK);

      const input: SteelBeamWebStiffenerInput = {
        beamSection: selectedSection,
        depthDMm: depthD,
        flangeWidthBMm: flangeWidthB,
        flangeThicknessTfMm: flangeThicknessTf,
        webThicknessWMm: webThicknessW,
        location,
        bearingLengthNMm: bearingLengthN,
        factoredReactionRfKn: factoredReactionRf,
        beamYieldStrengthFyMpa: beamYieldStrengthFy,
        stiffenerYieldStrengthFyMpa: stiffenerYieldStrengthFy,
        elasticModulusEMpa: elasticModulusE,
        stiffenerArrangement,
        stiffenerThicknessTMm: stiffenerThicknessT,
        stiffenerWidthBMm: stiffenerWidthB,
        cornerClipMm: cornerClip,
        effectiveLengthFactorK,
      };

      const out = calculateSteelBeamWebStiffeners(input);
      return { output: out };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : "Calculation error" };
    }
  }, [drafts, selectedSection, location, stiffenerArrangement]);

  const output = calculationResult.output;

  return (
    <div className={styles.container}>
      <div className={styles.workspace}>
        {/* Left Column: Interactive Inputs & Controls */}
        <div className={styles.panel}>
          <h2>Parameters &amp; Section Geometry</h2>
          <p className={styles.panelIntro}>
            Evaluates wide-flange beam web crippling and full-depth transverse bearing stiffener design
            in accordance with <strong>CSA S16:19 Clauses 14.3.2, 14.4 &amp; 13.3.1</strong>.
          </p>

          {/* Benchmark Preset Selector */}
          <div className={styles.inputGrid}>
            <label>
              Analysis Preset
              <select
                value={selectedPresetId}
                onChange={(e) => handlePresetSelect(e.target.value)}
              >
                <option value="workbook-benchmark-intermediate">
                  Brendan Workbook Parity: W610x195 Intermediate Stiffener (350W)
                </option>
                <option value="workbook-benchmark-end">
                  Brendan Workbook Parity: W610x195 End Stiffener (350W)
                </option>
                <option value="deep-girder-w1000x222">
                  Deep Girder: W1000x222 Heavy Reaction (Intermediate)
                </option>
                <option value="compact-floor-beam-w310x38.7">
                  Floor Beam: W310x38.7 End Support Reaction
                </option>
              </select>
            </label>

            <label>
              CISC Standard W-Shape
              <select
                value={selectedSection}
                onChange={(e) => handleSectionSelect(e.target.value as StandardBeamSection)}
              >
                <option value="W610x195">W610x195 (d=622, b=327, tf=24.4, w=15.4)</option>
                <option value="W1000x222">W1000x222 (d=970, b=300, tf=21.1, w=16.0)</option>
                <option value="W1000x249">W1000x249 (d=980, b=300, tf=26.0, w=16.5)</option>
                <option value="W610x125">W610x125 (d=612, b=229, tf=19.6, w=11.9)</option>
                <option value="W460x106">W460x106 (d=469, b=194, tf=20.6, w=12.6)</option>
                <option value="W410x85">W410x85 (d=417, b=181, tf=18.2, w=10.9)</option>
                <option value="W360x79">W360x79 (d=359, b=254, tf=14.9, w=9.4)</option>
                <option value="W310x107">W310x107 (d=311, b=306, tf=17.0, w=10.9)</option>
                <option value="W310x79">W310x79 (d=306, b=254, tf=14.6, w=8.8)</option>
                <option value="W310x38.7">W310x38.7 (d=310, b=165, tf=9.7, w=5.8)</option>
                <option value="W250x49.1">W250x49.1 (d=253, b=158, tf=11.0, w=7.4)</option>
                <option value="W200x35.9">W200x35.9 (d=201, b=165, tf=10.2, w=6.2)</option>
                <option value="CUSTOM">Custom Dimensions (Manual Input)</option>
              </select>
            </label>
          </div>

          <h3>Support Location &amp; Applied Loading</h3>
          <div className={styles.inputGrid}>
            <label>
              Stiffener Location
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as StiffenerLocation)}
              >
                <option value="INTERMEDIATE">Intermediate (Interior Reaction, Cl 14.3.2)</option>
                <option value="END">End Support (End Reaction, Cl 14.3.2)</option>
              </select>
            </label>

            <label>
              Stiffener Arrangement
              <select
                value={stiffenerArrangement}
                onChange={(e) => setStiffenerArrangement(e.target.value as StiffenerArrangement)}
              >
                <option value="PAIR">Pair of Plates (Both sides of web)</option>
                <option value="SINGLE">Single Plate (One side of web)</option>
              </select>
            </label>

            <label>
              Bearing Length N (mm)
              <input
                type="number"
                step="5"
                min="10"
                value={drafts.bearingLengthNMm}
                onChange={(e) => handleDraftChange("bearingLengthNMm", e.target.value)}
              />
            </label>

            <label>
              Factored Reaction Rf (kN)
              <input
                type="number"
                step="50"
                min="0"
                value={drafts.factoredReactionRfKn}
                onChange={(e) => handleDraftChange("factoredReactionRfKn", e.target.value)}
              />
            </label>
          </div>

          <h3>Beam Cross-Section Dimensions (mm)</h3>
          <div className={styles.inputGrid}>
            <label>
              Beam Depth d (mm)
              <input
                type="number"
                step="1"
                min="50"
                value={drafts.depthDMm}
                onChange={(e) => handleDraftChange("depthDMm", e.target.value)}
              />
            </label>

            <label>
              Flange Width b (mm)
              <input
                type="number"
                step="1"
                min="20"
                value={drafts.flangeWidthBMm}
                onChange={(e) => handleDraftChange("flangeWidthBMm", e.target.value)}
              />
            </label>

            <label>
              Flange Thickness tf (mm)
              <input
                type="number"
                step="0.5"
                min="2"
                value={drafts.flangeThicknessTfMm}
                onChange={(e) => handleDraftChange("flangeThicknessTfMm", e.target.value)}
              />
            </label>

            <label>
              Web Thickness w (mm)
              <input
                type="number"
                step="0.1"
                min="2"
                value={drafts.webThicknessWMm}
                onChange={(e) => handleDraftChange("webThicknessWMm", e.target.value)}
              />
            </label>
          </div>

          <h3>Stiffener Plate &amp; Material Properties</h3>
          <div className={styles.inputGrid}>
            <label>
              Stiffener Thickness t (mm)
              <input
                type="number"
                step="1"
                min="2"
                value={drafts.stiffenerThicknessTMm}
                onChange={(e) => handleDraftChange("stiffenerThicknessTMm", e.target.value)}
              />
            </label>

            <label>
              Projecting Width b_stiff (mm)
              <input
                type="number"
                step="1"
                min="10"
                value={drafts.stiffenerWidthBMm}
                onChange={(e) => handleDraftChange("stiffenerWidthBMm", e.target.value)}
              />
            </label>

            <label>
              Beam Yield Fy (MPa)
              <input
                type="number"
                step="10"
                min="200"
                value={drafts.beamYieldStrengthFyMpa}
                onChange={(e) => handleDraftChange("beamYieldStrengthFyMpa", e.target.value)}
              />
            </label>

            <label>
              Stiffener Yield Fys (MPa)
              <input
                type="number"
                step="10"
                min="200"
                value={drafts.stiffenerYieldStrengthFyMpa}
                onChange={(e) => handleDraftChange("stiffenerYieldStrengthFyMpa", e.target.value)}
              />
            </label>

            <label>
              Corner Clip c (mm)
              <input
                type="number"
                step="5"
                min="0"
                value={drafts.cornerClipMm}
                onChange={(e) => handleDraftChange("cornerClipMm", e.target.value)}
              />
            </label>

            <label>
              Effective Length Factor k
              <select
                value={drafts.effectiveLengthFactorK}
                onChange={(e) => handleDraftChange("effectiveLengthFactorK", e.target.value)}
              >
                <option value="1">1.0 (Standard pin-ended column)</option>
                <option value="0.75">0.75 (Flanges restrained against rotation)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Right Column: Engineering Results & Live Diagrams */}
        <div className={styles.panel}>
          <h2>Engineering Calculations &amp; Capacity Checks</h2>

          {calculationResult.error && (
            <div className={styles.statusWarn}>
              <strong>Input Validation Warning:</strong> {calculationResult.error}
            </div>
          )}

          {output && (
            <>
              {/* Dynamic Interactive SVG Calculation Diagram */}
              <div className={styles.diagramSvg}>
                <svg
                  viewBox="0 0 560 300"
                  width="100%"
                  height="auto"
                  role="img"
                  aria-label="Steel beam web stiffener interactive cross-section diagram"
                >
                  <rect width="560" height="300" fill="#0f172a" rx="6" />

                  {/* Top Flange */}
                  <rect x="180" y="30" width="200" height="16" rx="2" fill="#475569" stroke="#64748b" stroke-width="1.5" />
                  {/* Web */}
                  <rect x="272" y="46" width="16" height="180" fill="#334155" stroke="#475569" stroke-width="1.5" />
                  {/* Bottom Flange */}
                  <rect x="180" y="226" width="200" height="16" rx="2" fill="#475569" stroke="#64748b" stroke-width="1.5" />

                  {/* Stiffener Left */}
                  <rect
                    x="184"
                    y="46"
                    width="88"
                    height="180"
                    fill="#f59e0b"
                    fillOpacity="0.85"
                    stroke="#b45309"
                    strokeWidth="1.5"
                  />
                  {/* Stiffener Right */}
                  {stiffenerArrangement === "PAIR" && (
                    <rect
                      x="288"
                      y="46"
                      width="88"
                      height="180"
                      fill="#f59e0b"
                      fillOpacity="0.85"
                      stroke="#b45309"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Bearing Plate */}
                  <rect x="210" y="246" width="140" height="14" rx="2" fill="#0284c7" stroke="#38bdf8" stroke-width="1" />
                  {/* Reaction Arrow */}
                  <line x1="280" y1="295" x2="280" y2="264" stroke="#38bdf8" strokeWidth="2.5" />
                  <polygon points="280,260 275,270 285,270" fill="#38bdf8" />
                  <text x="290" y="285" fill="#38bdf8" fontSize="11" fontWeight="700">
                    Rf = {output.input.factoredReactionRfKn.toFixed(0)} kN
                  </text>

                  {/* Dimension Annotations */}
                  <text x="280" y="20" fill="#94a3b8" fontSize="11" textAnchor="middle">
                    Flange Width b = {output.input.flangeWidthBMm.toFixed(0)} mm
                  </text>
                  <text x="395" y="136" fill="#f59e0b" fontSize="11">
                    Clear h = {output.stiffenerGeometry.clearWebDepthHMm.toFixed(1)} mm
                  </text>
                  <text x="120" y="136" fill="#f59e0b" fontSize="11" textAnchor="end">
                    b_stiff = {output.stiffenerGeometry.projectingWidthBStiffMm.toFixed(1)} mm
                  </text>
                  <text x="280" y="136" fill="#f8fafc" fontSize="10" textAnchor="middle" fontWeight="700">
                    t = {output.stiffenerGeometry.stiffenerThicknessTMm.toFixed(0)} mm
                  </text>

                  {/* Capacity Status Badge inside SVG */}
                  <rect
                    x="420"
                    y="15"
                    width="125"
                    height="32"
                    rx="4"
                    fill={output.overallPassed ? "#065f46" : "#991b1b"}
                  />
                  <text x="482" y="35" fill="#f8fafc" fontSize="12" fontWeight="700" textAnchor="middle">
                    STATUS: {output.summaryStatus}
                  </text>
                </svg>
              </div>

              {/* KPI Summary Cards */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Web Crippling Br</span>
                  <span className={styles.metricValue}>
                    {output.webCrippling.webCripplingResistanceBrKn.toFixed(1)} kN
                  </span>
                  <small>
                    Demand: {(output.webCrippling.cripplingUtilizationRatio * 100).toFixed(1)}% (
                    {output.webCrippling.stiffenerRequired ? "Stiffeners Req." : "Web Adequate"})
                  </small>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Stiffener Column Cr</span>
                  <span className={styles.metricValue}>
                    {output.column.compressiveResistanceCrKn.toFixed(1)} kN
                  </span>
                  <small>
                    Ratio: {(output.column.columnUtilizationRatio * 100).toFixed(1)}% (
                    {output.column.columnCapacityPassed ? "PASS" : "FAIL"})
                  </small>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Plate b/t Ratio</span>
                  <span className={styles.metricValue}>
                    {output.stiffenerGeometry.widthToThicknessRatio.toFixed(1)}
                  </span>
                  <small>
                    Limit: {output.stiffenerGeometry.slendernessLimit.toFixed(1)} (
                    {output.stiffenerGeometry.stiffenerPlatePassed ? "Compact" : "Slender"})
                  </small>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Effective Web Strip y</span>
                  <span className={styles.metricValue}>
                    {output.column.effectiveWebWidthYMm.toFixed(1)} mm
                  </span>
                  <small>
                    Column Area: {output.column.totalColumnAreaAMm2.toFixed(0)} mm²
                  </small>
                </div>
              </div>

              {/* Detailed Limit State Checks Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Design Limit State (CSA S16:19)</th>
                      <th>Applied Demand</th>
                      <th>Factored Resistance</th>
                      <th>Utilization</th>
                      <th>Verdict</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className={styles.tdBold}>
                        Web Crippling (Cl 14.3.2)
                        <div className={styles.tableSub}>
                          {output.webCrippling.location} Support · {output.webCrippling.governingLimitState}
                        </div>
                      </td>
                      <td>Rf = {output.input.factoredReactionRfKn.toFixed(1)} kN</td>
                      <td>Br = {output.webCrippling.webCripplingResistanceBrKn.toFixed(1)} kN</td>
                      <td>{(output.webCrippling.cripplingUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.webCrippling.stiffenerRequired
                              ? styles.statusWarn
                              : styles.statusBadgePass
                          }
                        >
                          {output.webCrippling.stiffenerRequired ? "STIFFENERS REQ." : "WEB OK"}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Plate Width-to-Thickness (Cl 14.4.2)
                        <div className={styles.tableSub}>
                          b_stiff / t ≤ 200 / √Fys · t_min = {output.stiffenerGeometry.minThicknessForSlendernessTminMm.toFixed(1)} mm
                        </div>
                      </td>
                      <td>b/t = {output.stiffenerGeometry.widthToThicknessRatio.toFixed(1)}</td>
                      <td>Limit = {output.stiffenerGeometry.slendernessLimit.toFixed(1)}</td>
                      <td>
                        {(
                          output.stiffenerGeometry.widthToThicknessRatio /
                          output.stiffenerGeometry.slendernessLimit
                        ).toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={
                            output.stiffenerGeometry.stiffenerPlatePassed
                              ? styles.statusBadgePass
                              : styles.statusBadgeFail
                          }
                        >
                          {output.stiffenerGeometry.stiffenerPlatePassed ? "COMPACT" : "SLENDER"}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Stiffener Axial Column (Cl 13.3.1)
                        <div className={styles.tableSub}>
                          kL/r = {output.column.slendernessRatioKLr.toFixed(1)} · Fe = {output.column.eulerBucklingStressFeMpa.toFixed(1)} MPa · λ = {output.column.slendernessParameterLambda.toFixed(3)}
                        </div>
                      </td>
                      <td>Rf = {output.input.factoredReactionRfKn.toFixed(1)} kN</td>
                      <td>Cr = {output.column.compressiveResistanceCrKn.toFixed(1)} kN</td>
                      <td>{(output.column.columnUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.column.columnCapacityPassed
                              ? styles.statusBadgePass
                              : styles.statusBadgeFail
                          }
                        >
                          {output.column.columnCapacityPassed ? "PASS" : "FAIL"}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className={styles.tdBold}>
                        Stiffener Contact Bearing (Cl 14.4.1)
                        <div className={styles.tableSub}>
                          A_contact = {output.contactBearing.contactAreaMm2.toFixed(0)} mm² (corner clip {output.input.cornerClipMm ?? 20} mm)
                        </div>
                      </td>
                      <td>Rf = {output.input.factoredReactionRfKn.toFixed(1)} kN</td>
                      <td>Br_contact = {output.contactBearing.bearingResistanceBrContactKn.toFixed(1)} kN</td>
                      <td>{(output.contactBearing.contactUtilizationRatio * 100).toFixed(1)}%</td>
                      <td>
                        <span
                          className={
                            output.contactBearing.contactPassed
                              ? styles.statusBadgePass
                              : styles.statusWarn
                          }
                        >
                          {output.contactBearing.contactPassed ? "PASS" : "WELD SIZING REQ."}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Engineering Traceability & Recommendations Callout */}
              <div className={styles.comparisonCallout}>
                <h4 className={styles.cardTitle}>CSA S16:19 Code Compliance &amp; Engineering Recommendations</h4>
                <ul className={styles.warningList}>
                  {output.recommendations.map((rec, idx) => (
                    <li key={`rec-${idx}`}>{rec}</li>
                  ))}
                  {output.designWarnings.map((warn, idx) => (
                    <li key={`warn-${idx}`}>
                      <strong>Warning:</strong> {warn}
                    </li>
                  ))}
                  <li>
                    <strong>Cross-Section Inertia:</strong> Governing axis: {output.column.governingAxis} (Ix = {(output.column.momentOfInertiaIxMm4 / 1e6).toFixed(2)} × 10⁶ mm⁴, Iy = {(output.column.momentOfInertiaIyMm4 / 1e6).toFixed(2)} × 10⁶ mm⁴, r_min = {output.column.radiusOfGyrationRminMm.toFixed(2)} mm).
                  </li>
                  <li>
                    <strong>Axial Resistance Formula:</strong> Cr = 0.90 × {output.column.totalColumnAreaAMm2.toFixed(0)} mm² × {output.input.stiffenerYieldStrengthFyMpa} MPa × (1 + {output.column.slendernessParameterLambda.toFixed(3)}²·⁶⁸)⁻⁰·⁷⁴⁶ = {output.column.compressiveResistanceCrKn.toFixed(1)} kN.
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
