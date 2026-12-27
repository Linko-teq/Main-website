"use client";

import { useMemo, useState } from "react";
import {
  calculatePlatedISection,
  PLATED_I_SECTION_BENCHMARKS,
  type PlatedISectionInput,
  type SectionType,
} from "@/lib/linkoteq-modules/plated-i-section-properties-and-flexural-capacity";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "flangeWidthBMm"
  | "totalDepthDMm"
  | "flangeThicknessTMm"
  | "webThicknessWMm"
  | "baseBeamAreaAsMm2"
  | "baseBeamIx10e6Mm4"
  | "baseBeamSx10e3Mm3"
  | "baseBeamZx10e3Mm3"
  | "baseBeamIy10e6Mm4"
  | "baseBeamSy10e3Mm3"
  | "baseBeamZy10e3Mm3"
  | "beamYieldStrengthFyMpa"
  | "reinfPlateWidthB1Mm"
  | "reinfPlateThicknessT1Mm"
  | "edgeDistanceMm"
  | "plateYieldStrengthFyMpa"
  | "filletWeldSizeDMm"
  | "unsupportedLengthLuMm"
  | "bendingCoefficientOmega2"
  | "factoredShearVfKn"
  | "factoredMomentMfKnm"
  | "endStiffenerSpacingMm"
  | "internalStiffenerSpacingMm";

function toDraft(src: PlatedISectionInput): Record<ScalarDraftKey, string> {
  return {
    flangeWidthBMm: String(src.flangeWidthBMm),
    totalDepthDMm: String(src.totalDepthDMm),
    flangeThicknessTMm: String(src.flangeThicknessTMm),
    webThicknessWMm: String(src.webThicknessWMm),
    baseBeamAreaAsMm2: String(src.baseBeamAreaAsMm2 ?? ""),
    baseBeamIx10e6Mm4: String(src.baseBeamIx10e6Mm4 ?? ""),
    baseBeamSx10e3Mm3: String(src.baseBeamSx10e3Mm3 ?? ""),
    baseBeamZx10e3Mm3: String(src.baseBeamZx10e3Mm3 ?? ""),
    baseBeamIy10e6Mm4: String(src.baseBeamIy10e6Mm4 ?? ""),
    baseBeamSy10e3Mm3: String(src.baseBeamSy10e3Mm3 ?? ""),
    baseBeamZy10e3Mm3: String(src.baseBeamZy10e3Mm3 ?? ""),
    beamYieldStrengthFyMpa: String(src.beamYieldStrengthFyMpa ?? 350),
    reinfPlateWidthB1Mm: String(src.reinfPlateWidthB1Mm),
    reinfPlateThicknessT1Mm: String(src.reinfPlateThicknessT1Mm),
    edgeDistanceMm: String(src.edgeDistanceMm ?? ""),
    plateYieldStrengthFyMpa: String(src.plateYieldStrengthFyMpa ?? 300),
    filletWeldSizeDMm: String(src.filletWeldSizeDMm ?? 6),
    unsupportedLengthLuMm: String(src.unsupportedLengthLuMm ?? 0),
    bendingCoefficientOmega2: String(src.bendingCoefficientOmega2 ?? 1.0),
    factoredShearVfKn: String(src.factoredShearVfKn ?? 0),
    factoredMomentMfKnm: String(src.factoredMomentMfKnm ?? 0),
    endStiffenerSpacingMm: String(src.endStiffenerSpacingMm ?? 999999),
    internalStiffenerSpacingMm: String(src.internalStiffenerSpacingMm ?? 999999),
  };
}

export default function PlatedISectionWorkspace() {
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>("BM1");
  const [baseBeamDesignation, setBaseBeamDesignation] = useState<string>("W610X341");
  const [sectionType, setSectionType] = useState<SectionType>("Rolled");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(PLATED_I_SECTION_BENCHMARKS[0].input),
  );

  const applyBenchmark = (bmId: string) => {
    const bm = PLATED_I_SECTION_BENCHMARKS.find((b) => b.benchmarkId === bmId);
    if (!bm) return;
    setSelectedBenchmarkId(bmId);
    setBaseBeamDesignation(bm.input.baseBeamDesignation ?? "Custom I-Beam");
    setSectionType(bm.input.sectionType ?? "Rolled");
    setDrafts(toDraft(bm.input));
  };

  const updateDraft = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: PlatedISectionInput = useMemo(() => {
    const parse = (k: ScalarDraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : fallback;
    };
    const parseOptional = (k: ScalarDraftKey) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) && v > 0 ? v : undefined;
    };

    return {
      baseBeamDesignation,
      flangeWidthBMm: parse("flangeWidthBMm", 333),
      totalDepthDMm: parse("totalDepthDMm", 661),
      flangeThicknessTMm: parse("flangeThicknessTMm", 43.9),
      webThicknessWMm: parse("webThicknessWMm", 24.4),
      baseBeamAreaAsMm2: parseOptional("baseBeamAreaAsMm2"),
      baseBeamIx10e6Mm4: parseOptional("baseBeamIx10e6Mm4"),
      baseBeamSx10e3Mm3: parseOptional("baseBeamSx10e3Mm3"),
      baseBeamZx10e3Mm3: parseOptional("baseBeamZx10e3Mm3"),
      baseBeamIy10e6Mm4: parseOptional("baseBeamIy10e6Mm4"),
      baseBeamSy10e3Mm3: parseOptional("baseBeamSy10e3Mm3"),
      baseBeamZy10e3Mm3: parseOptional("baseBeamZy10e3Mm3"),
      sectionType,
      beamYieldStrengthFyMpa: parse("beamYieldStrengthFyMpa", 350),
      reinfPlateWidthB1Mm: parse("reinfPlateWidthB1Mm", 80),
      reinfPlateThicknessT1Mm: parse("reinfPlateThicknessT1Mm", 30),
      edgeDistanceMm: parseOptional("edgeDistanceMm"),
      plateYieldStrengthFyMpa: parse("plateYieldStrengthFyMpa", 350),
      filletWeldSizeDMm: parse("filletWeldSizeDMm", 6),
      unsupportedLengthLuMm: parseFloat(drafts.unsupportedLengthLuMm) || 0,
      bendingCoefficientOmega2: parse("bendingCoefficientOmega2", 1.0),
      factoredShearVfKn: parseFloat(drafts.factoredShearVfKn) || 0,
      factoredMomentMfKnm: parseFloat(drafts.factoredMomentMfKnm) || 0,
      endStiffenerSpacingMm: parse("endStiffenerSpacingMm", 999999),
      internalStiffenerSpacingMm: parse("internalStiffenerSpacingMm", 999999),
    };
  }, [drafts, baseBeamDesignation, sectionType]);

  const output = useMemo(() => {
    try {
      return { data: calculatePlatedISection(calculationInput), error: null };
    } catch (err) {
      return { data: null, error: (err as Error).message };
    }
  }, [calculationInput]);

  return (
    <div className={styles.workspace}>
      {/* Benchmark Presets Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Workbook Benchmarks:</span>
        {PLATED_I_SECTION_BENCHMARKS.map((bm) => (
          <button
            key={bm.benchmarkId}
            type="button"
            className={selectedBenchmarkId === bm.benchmarkId ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyBenchmark(bm.benchmarkId)}
          >
            {bm.benchmarkId}: {bm.designation}
          </button>
        ))}
      </div>

      <div className={styles.container}>
        {/* Left Inputs Panel */}
        <div className={styles.inputPanel}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>1. Base I-Beam Dimensions (CAN/CSA S16)</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Beam Designation</label>
                <input
                  type="text"
                  className={styles.input}
                  value={baseBeamDesignation}
                  onChange={(e) => setBaseBeamDesignation(e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Section Type</label>
                <select
                  className={styles.select}
                  value={sectionType}
                  onChange={(e) => setSectionType(e.target.value as SectionType)}
                >
                  <option value="Rolled">Rolled (Aw = w·d)</option>
                  <option value="Girder">Fabricated Girder (Aw = w·h)</option>
                </select>
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Flange Width b (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.flangeWidthBMm}
                  onChange={(e) => updateDraft("flangeWidthBMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Total Depth d (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.totalDepthDMm}
                  onChange={(e) => updateDraft("totalDepthDMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Flange Thickness t (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.flangeThicknessTMm}
                  onChange={(e) => updateDraft("flangeThicknessTMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Web Thickness w (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.webThicknessWMm}
                  onChange={(e) => updateDraft("webThicknessWMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Beam Yield Strength Fyb (MPa)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.beamYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("beamYieldStrengthFyMpa", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Handbook Area As (mm²)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.baseBeamAreaAsMm2}
                  placeholder="Auto from geometry"
                  onChange={(e) => updateDraft("baseBeamAreaAsMm2", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Handbook Ixb (10⁶ mm⁴)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.baseBeamIx10e6Mm4}
                  placeholder="Auto from geometry"
                  onChange={(e) => updateDraft("baseBeamIx10e6Mm4", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Handbook Zxb (10³ mm³)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.baseBeamZx10e3Mm3}
                  placeholder="Auto from geometry"
                  onChange={(e) => updateDraft("baseBeamZx10e3Mm3", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>2. Four Internal Reinforcing Plates</h2>
            <p className={styles.cardSubtitle}>
              Two plates affixed inside the top flange and two inside the bottom flange (symmetrical about X &amp; Y).
            </p>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Plate Width b1 (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.reinfPlateWidthB1Mm}
                  onChange={(e) => updateDraft("reinfPlateWidthB1Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Plate Thickness t1 (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.reinfPlateThicknessT1Mm}
                  onChange={(e) => updateDraft("reinfPlateThicknessT1Mm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Edge Dist. to Flange Tip (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.edgeDistanceMm}
                  placeholder="Default: flush against web"
                  onChange={(e) => updateDraft("edgeDistanceMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Plate Yield Strength Fyp (MPa)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.plateYieldStrengthFyMpa}
                  onChange={(e) => updateDraft("plateYieldStrengthFyMpa", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>3. Unbraced Length, Demands &amp; Welds</h2>
            <div className={styles.fieldGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Unbraced Length Lu (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.unsupportedLengthLuMm}
                  onChange={(e) => updateDraft("unsupportedLengthLuMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Bending Coeff. omega2</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.bendingCoefficientOmega2}
                  onChange={(e) => updateDraft("bendingCoefficientOmega2", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Fillet Weld Size D (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.filletWeldSizeDMm}
                  onChange={(e) => updateDraft("filletWeldSizeDMm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Factored Shear Demand Vf (kN)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.factoredShearVfKn}
                  onChange={(e) => updateDraft("factoredShearVfKn", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Factored Moment Demand Mf (kNm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.factoredMomentMfKnm}
                  onChange={(e) => updateDraft("factoredMomentMfKnm", e.target.value)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>End Panel Stiffener a (mm)</label>
                <input
                  type="text"
                  className={styles.input}
                  value={drafts.endStiffenerSpacingMm}
                  onChange={(e) => updateDraft("endStiffenerSpacingMm", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Output Panel & Interactive Diagrams */}
        <div className={styles.resultPanel}>
          {output.error && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle} style={{ color: "#ef4444" }}>
                Input Validation Error
              </h3>
              <p>{output.error}</p>
            </div>
          )}

          {output.data && (
            <>
              {/* Dynamic Interactive SVG Cross-Section */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Composite Cross-Section Schematic</h2>
                <div className={styles.diagramContainer}>
                  <svg className={styles.diagramSvg} viewBox="0 0 500 360" role="img" aria-label="Plated I-Section Diagram">
                    {/* Background canvas */}
                    <rect width="500" height="360" fill="#0f172a" rx="6" />

                    {/* Dimensions & scale mapping: fit within 360x260 box */}
                    {(() => {
                      const maxDim = Math.max(output.data.inputs.totalDepthDMm, output.data.inputs.flangeWidthBMm);
                      const scale = 220 / maxDim;
                      const cx = 250;
                      const cy = 180;

                      const bScaled = output.data.inputs.flangeWidthBMm * scale;
                      const dScaled = output.data.inputs.totalDepthDMm * scale;
                      const tScaled = Math.max(6, output.data.inputs.flangeThicknessTMm * scale);
                      const wScaled = Math.max(5, output.data.inputs.webThicknessWMm * scale);
                      const b1Scaled = output.data.inputs.reinfPlateWidthB1Mm * scale;
                      const t1Scaled = Math.max(5, output.data.inputs.reinfPlateThicknessT1Mm * scale);
                      const edgeScaled = output.data.plates.actualEdgeDistanceMm * scale;

                      // Top flange
                      const tfY = cy - dScaled / 2;
                      const tfX = cx - bScaled / 2;
                      // Bottom flange
                      const bfY = cy + dScaled / 2 - tScaled;

                      // Web
                      const webX = cx - wScaled / 2;
                      const webY = tfY + tScaled;
                      const webH = dScaled - 2 * tScaled;

                      // Plates top:
                      const pTopY = tfY + tScaled;
                      const pTopLeftX = cx - bScaled / 2 + edgeScaled;
                      const pTopRightX = cx + bScaled / 2 - edgeScaled - b1Scaled;

                      // Plates bottom:
                      const pBtmY = bfY - t1Scaled;
                      const pBtmLeftX = pTopLeftX;
                      const pBtmRightX = pTopRightX;

                      return (
                        <g>
                          {/* Centroidal Neutral Axis */}
                          <line x1="40" y1={cy} x2="460" y2={cy} stroke="#22c55e" strokeWidth="1.5" strokeDasharray="5,4" />
                          <text x="50" y={cy - 6} fill="#22c55e" fontSize="10" fontWeight="700">
                            CNA &amp; PNA: d/2 = {(output.data.inputs.totalDepthDMm / 2).toFixed(1)} mm
                          </text>

                          {/* Base I-Beam: Top Flange */}
                          <rect x={tfX} y={tfY} width={bScaled} height={tScaled} fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                          {/* Base I-Beam: Web */}
                          <rect x={webX} y={webY} width={wScaled} height={webH} fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                          {/* Base I-Beam: Bottom Flange */}
                          <rect x={tfX} y={bfY} width={bScaled} height={tScaled} fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />

                          {/* Four Internal Reinforcing Plates (Amber) */}
                          <rect x={pTopLeftX} y={pTopY} width={b1Scaled} height={t1Scaled} fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />
                          <rect x={pTopRightX} y={pTopY} width={b1Scaled} height={t1Scaled} fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />
                          <rect x={pBtmLeftX} y={pBtmY} width={b1Scaled} height={t1Scaled} fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />
                          <rect x={pBtmRightX} y={pBtmY} width={b1Scaled} height={t1Scaled} fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />

                          {/* Weld Triangles (Red) */}
                          <polygon points={`${pTopLeftX},${pTopY} ${pTopLeftX - 6},${pTopY} ${pTopLeftX},${pTopY + 6}`} fill="#ef4444" />
                          <polygon points={`${pTopLeftX + b1Scaled},${pTopY} ${pTopLeftX + b1Scaled + 6},${pTopY} ${pTopLeftX + b1Scaled},${pTopY + 6}`} fill="#ef4444" />
                          <polygon points={`${pTopRightX},${pTopY} ${pTopRightX - 6},${pTopY} ${pTopRightX},${pTopY + 6}`} fill="#ef4444" />
                          <polygon points={`${pTopRightX + b1Scaled},${pTopY} ${pTopRightX + b1Scaled + 6},${pTopY} ${pTopRightX + b1Scaled},${pTopY + 6}`} fill="#ef4444" />

                          <polygon points={`${pBtmLeftX},${pBtmY + t1Scaled} ${pBtmLeftX - 6},${pBtmY + t1Scaled} ${pBtmLeftX},${pBtmY + t1Scaled - 6}`} fill="#ef4444" />
                          <polygon points={`${pBtmLeftX + b1Scaled},${pBtmY + t1Scaled} ${pBtmLeftX + b1Scaled + 6},${pBtmY + t1Scaled} ${pBtmLeftX + b1Scaled},${pBtmY + t1Scaled - 6}`} fill="#ef4444" />
                          <polygon points={`${pBtmRightX},${pBtmY + t1Scaled} ${pBtmRightX - 6},${pBtmY + t1Scaled} ${pBtmRightX},${pBtmY + t1Scaled - 6}`} fill="#ef4444" />
                          <polygon points={`${pBtmRightX + b1Scaled},${pBtmY + t1Scaled} ${pBtmRightX + b1Scaled + 6},${pBtmY + t1Scaled} ${pBtmRightX + b1Scaled},${pBtmY + t1Scaled - 6}`} fill="#ef4444" />

                          {/* Dimension labels */}
                          <text x={cx} y={tfY - 8} fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="600">
                            b = {output.data.inputs.flangeWidthBMm} mm
                          </text>
                          <text x={tfX - 10} y={cy} fill="#94a3b8" fontSize="10" textAnchor="end" fontWeight="600">
                            d = {output.data.inputs.totalDepthDMm} mm
                          </text>
                          <text x={cx} y={bfY + tScaled + 16} fill="#f59e0b" fontSize="10" textAnchor="middle" fontWeight="600">
                            4x Internal Plates: {output.data.inputs.reinfPlateWidthB1Mm} × {output.data.inputs.reinfPlateThicknessT1Mm} mm
                          </text>
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              </div>

              {/* Governing Flexural Resistance Banner */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Factored Moment Resistance (CAN/CSA S16)</h2>
                <div className={styles.metricsGrid}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Factored Resistance Mrx</span>
                    <span className={styles.metricValue}>
                      {output.data.capacities.factoredMomentResistanceMrxKnm.toFixed(1)} kNm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Governing State</span>
                    <span className={styles.badge}>{output.data.capacities.governingMomentState}</span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Plastic Moment Mp</span>
                    <span className={styles.metricValue}>
                      {output.data.capacities.plasticMomentMpKnm.toFixed(1)} kNm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Yield Moment My</span>
                    <span className={styles.metricValue}>
                      {output.data.capacities.yieldMomentMyKnm.toFixed(1)} kNm
                    </span>
                  </div>
                  {output.data.capacities.elasticBucklingMomentMuKnm !== null && (
                    <div className={styles.metricCard}>
                      <span className={styles.metricLabel}>Elastic Buckling Mu</span>
                      <span className={styles.metricValue}>
                        {output.data.capacities.elasticBucklingMomentMuKnm.toFixed(1)} kNm
                      </span>
                    </div>
                  )}
                  {output.data.capacities.momentUtilizationRatio !== null && (
                    <div className={styles.metricCard}>
                      <span className={styles.metricLabel}>Moment Utilization (Mf/Mrx)</span>
                      <span className={styles.metricValue}>
                        {(output.data.capacities.momentUtilizationRatio * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Composite Cross-Sectional Properties Table */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Composite Cross-Sectional Properties</h2>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Base Beam</th>
                      <th>Plated Composite</th>
                      <th>Increase (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Total Area A (mm²)</td>
                      <td>{output.data.baseBeam.areaAsMm2.toFixed(1)}</td>
                      <td>{output.data.crossSection.totalAreaAtotMm2.toFixed(1)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.totalAreaAtotMm2 - output.data.baseBeam.areaAsMm2) /
                            output.data.baseBeam.areaAsMm2) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Total Depth Dtot (mm)</td>
                      <td>{output.data.inputs.totalDepthDMm.toFixed(1)}</td>
                      <td>{output.data.crossSection.totalDepthDtotMm.toFixed(1)}</td>
                      <td>0.0% (Headroom Preserved)</td>
                    </tr>
                    <tr>
                      <td>Major Moment of Inertia Ix (10⁶ mm⁴)</td>
                      <td>{output.data.baseBeam.momentOfInertiaIxb10e6Mm4.toFixed(2)}</td>
                      <td>{output.data.crossSection.momentOfInertiaIx10e6Mm4.toFixed(2)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.momentOfInertiaIx10e6Mm4 -
                            output.data.baseBeam.momentOfInertiaIxb10e6Mm4) /
                            output.data.baseBeam.momentOfInertiaIxb10e6Mm4) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Major Elastic Modulus Sx (10³ mm³)</td>
                      <td>{output.data.baseBeam.elasticModulusSxb10e3Mm3.toFixed(1)}</td>
                      <td>{output.data.crossSection.elasticModulusSx10e3Mm3.toFixed(1)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.elasticModulusSx10e3Mm3 -
                            output.data.baseBeam.elasticModulusSxb10e3Mm3) /
                            output.data.baseBeam.elasticModulusSxb10e3Mm3) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Major Plastic Modulus Zx (10³ mm³)</td>
                      <td>{output.data.baseBeam.plasticModulusZxb10e3Mm3.toFixed(1)}</td>
                      <td>{output.data.crossSection.plasticModulusZx10e3Mm3.toFixed(1)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.plasticModulusZx10e3Mm3 -
                            output.data.baseBeam.plasticModulusZxb10e3Mm3) /
                            output.data.baseBeam.plasticModulusZxb10e3Mm3) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Minor Moment of Inertia Iy (10⁶ mm⁴)</td>
                      <td>{output.data.baseBeam.momentOfInertiaIyb10e6Mm4.toFixed(2)}</td>
                      <td>{output.data.crossSection.momentOfInertiaIy10e6Mm4.toFixed(2)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.momentOfInertiaIy10e6Mm4 -
                            output.data.baseBeam.momentOfInertiaIyb10e6Mm4) /
                            output.data.baseBeam.momentOfInertiaIyb10e6Mm4) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Minor Plastic Modulus Zy (10³ mm³)</td>
                      <td>{output.data.baseBeam.plasticModulusZyb10e3Mm3.toFixed(1)}</td>
                      <td>{output.data.crossSection.plasticModulusZy10e3Mm3.toFixed(1)}</td>
                      <td>
                        +
                        {(
                          ((output.data.crossSection.plasticModulusZy10e3Mm3 -
                            output.data.baseBeam.plasticModulusZyb10e3Mm3) /
                            output.data.baseBeam.plasticModulusZyb10e3Mm3) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>Torsional Constant J (10³ mm⁴)</td>
                      <td>—</td>
                      <td>{output.data.crossSection.torsionalConstantJ10e3Mm4.toFixed(1)}</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td>Warping Constant Cw (10⁹ mm⁶)</td>
                      <td>—</td>
                      <td>{output.data.crossSection.warpingConstantCw10e9Mm6.toFixed(1)}</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td>Section Classification (Clause 11)</td>
                      <td>Class {output.data.baseBeam.sectionClass}</td>
                      <td>Class {output.data.baseBeam.sectionClass}</td>
                      <td>Flange: Cl {output.data.baseBeam.flangeClass}, Web: Cl {output.data.baseBeam.webClass}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Interface Shear Flow and Fillet Weld Detailing */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Interface Shear Flow &amp; Weld Detailing</h2>
                <div className={styles.metricsGrid}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Longitudinal Shear Flow q</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.longitudinalShearFlowQKnPerMm.toFixed(4)} kN/mm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Weld Unit Capacity vr</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.filletWeldUnitResistanceVrKnPerMm.toFixed(3)} kN/mm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Stitch Weld @ 300 mm Pitch</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.intermittentStitchWeld300Mm} mm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>End Dev. Weld Length Lend</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.endDevelopmentWeldMm} mm
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Plate Tensile Capacity Tr</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.plateTensileCapacityTrKn.toFixed(1)} kN
                    </span>
                  </div>
                  <div className={styles.metricCard}>
                    <span className={styles.metricLabel}>Web Shear Resistance Vr</span>
                    <span className={styles.metricValue}>
                      {output.data.shearAndWelds.governingShearResistanceVrKn.toFixed(1)} kN
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes and Warnings */}
              {(output.data.warnings.length > 0 || output.data.notes.length > 0) && (
                <div className={styles.card}>
                  <h2 className={styles.cardTitle}>Engineering Notes &amp; Guidance</h2>
                  {output.data.warnings.length > 0 && (
                    <ul className={styles.warningList}>
                      {output.data.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  )}
                  {output.data.notes.length > 0 && (
                    <ul className={styles.warningList} style={{ color: "#94a3b8" }}>
                      {output.data.notes.map((n, idx) => (
                        <li key={idx}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
