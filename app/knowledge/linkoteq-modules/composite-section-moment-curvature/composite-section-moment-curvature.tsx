"use client";

import { useMemo, useState } from "react";
import {
  calculateCompositeSectionMomentCurvature,
  COMPOSITE_SECTION_PRESETS,
  DEFAULT_COMPOSITE_INPUTS,
  type CompositeSectionMomentCurvatureInput,
  type CompositeStandard,
  type ConcreteConstitutiveModel,
} from "@/lib/linkoteq-modules/composite-section-moment-curvature";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "flangeWidthMm"
  | "flangeThicknessMm"
  | "webWidthMm"
  | "totalDepthMm"
  | "slabConcreteStrengthMpa"
  | "girderConcreteStrengthMpa"
  | "tensionRebarAreaMm2"
  | "tensionRebarDepthMm"
  | "compressionRebarAreaMm2"
  | "compressionRebarDepthMm"
  | "rebarYieldStrengthMpa"
  | "rebarModulusMpa"
  | "rebarHardeningRatio"
  | "tendonAreaMm2"
  | "tendonDepthMm"
  | "tendonUltimateStrengthMpa"
  | "tendonEffectivePrestressMpa"
  | "tendonModulusMpa"
  | "axialLoadKn";

function toDraft(src: CompositeSectionMomentCurvatureInput): Record<ScalarKey, string> {
  return {
    flangeWidthMm: String(src.flangeWidthMm),
    flangeThicknessMm: String(src.flangeThicknessMm),
    webWidthMm: String(src.webWidthMm),
    totalDepthMm: String(src.totalDepthMm),
    slabConcreteStrengthMpa: String(src.slabConcreteStrengthMpa),
    girderConcreteStrengthMpa: String(src.girderConcreteStrengthMpa),
    tensionRebarAreaMm2: String(src.tensionRebarAreaMm2),
    tensionRebarDepthMm: String(src.tensionRebarDepthMm),
    compressionRebarAreaMm2: String(src.compressionRebarAreaMm2),
    compressionRebarDepthMm: String(src.compressionRebarDepthMm),
    rebarYieldStrengthMpa: String(src.rebarYieldStrengthMpa),
    rebarModulusMpa: String(src.rebarModulusMpa),
    rebarHardeningRatio: String(src.rebarHardeningRatio ?? 0.01),
    tendonAreaMm2: String(src.tendonAreaMm2),
    tendonDepthMm: String(src.tendonDepthMm),
    tendonUltimateStrengthMpa: String(src.tendonUltimateStrengthMpa),
    tendonEffectivePrestressMpa: String(src.tendonEffectivePrestressMpa),
    tendonModulusMpa: String(src.tendonModulusMpa),
    axialLoadKn: String(src.axialLoadKn ?? 0),
  };
}

export default function CompositeSectionMomentCurvatureWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("precast-composite-bridge-girder");
  const [standard, setStandard] = useState<CompositeStandard>("ACI_318_19");
  const [concreteModel, setConcreteModel] = useState<ConcreteConstitutiveModel>("HOGNESTAD");
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() =>
    toDraft(DEFAULT_COMPOSITE_INPUTS),
  );

  function applyPreset(presetId: string) {
    const p = COMPOSITE_SECTION_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    setStandard(p.inputs.standard);
    setConcreteModel(p.inputs.concreteModel);
    setDrafts(toDraft(p.inputs));
  }

  function handleScalarChange(key: ScalarKey, rawVal: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  }

  const computed = useMemo(() => {
    const bf = parseFloat(drafts.flangeWidthMm) || 0;
    const hf = parseFloat(drafts.flangeThicknessMm) || 0;
    const bw = parseFloat(drafts.webWidthMm) || 0;
    const h = parseFloat(drafts.totalDepthMm) || 0;
    const fcSlab = parseFloat(drafts.slabConcreteStrengthMpa) || 0;
    const fcGirder = parseFloat(drafts.girderConcreteStrengthMpa) || 0;
    const As = parseFloat(drafts.tensionRebarAreaMm2) || 0;
    const ds = parseFloat(drafts.tensionRebarDepthMm) || 0;
    const AsPrime = parseFloat(drafts.compressionRebarAreaMm2) || 0;
    const dsPrime = parseFloat(drafts.compressionRebarDepthMm) || 0;
    const fy = parseFloat(drafts.rebarYieldStrengthMpa) || 0;
    const Es = parseFloat(drafts.rebarModulusMpa) || 0;
    const hardening = parseFloat(drafts.rebarHardeningRatio) || 0.01;
    const Ap = parseFloat(drafts.tendonAreaMm2) || 0;
    const dp = parseFloat(drafts.tendonDepthMm) || 0;
    const fpu = parseFloat(drafts.tendonUltimateStrengthMpa) || 0;
    const fpe = parseFloat(drafts.tendonEffectivePrestressMpa) || 0;
    const Ep = parseFloat(drafts.tendonModulusMpa) || 0;
    const P = parseFloat(drafts.axialLoadKn) || 0;

    if (bf <= 0 || hf <= 0 || bw <= 0 || h <= 0) {
      return {
        result: null,
        error: "All geometric dimensions (bf, hf, bw, h) must be strictly positive numbers.",
      };
    }
    if (hf > h) {
      return {
        result: null,
        error: "Flange thickness hf cannot exceed total depth h.",
      };
    }
    if (bw > bf) {
      return {
        result: null,
        error: "Web width bw cannot exceed flange width bf.",
      };
    }
    if (As === 0 && Ap === 0) {
      return {
        result: null,
        error: "Section must include either mild tension reinforcement (As > 0) or prestress tendons (Ap > 0).",
      };
    }

    const payload: CompositeSectionMomentCurvatureInput = {
      standard,
      concreteModel,
      flangeWidthMm: bf,
      flangeThicknessMm: hf,
      webWidthMm: bw,
      totalDepthMm: h,
      slabConcreteStrengthMpa: fcSlab,
      girderConcreteStrengthMpa: fcGirder,
      tensionRebarAreaMm2: As,
      tensionRebarDepthMm: ds,
      compressionRebarAreaMm2: AsPrime,
      compressionRebarDepthMm: dsPrime,
      rebarYieldStrengthMpa: fy,
      rebarModulusMpa: Es,
      rebarHardeningRatio: hardening,
      tendonAreaMm2: Ap,
      tendonDepthMm: dp,
      tendonUltimateStrengthMpa: fpu,
      tendonEffectivePrestressMpa: fpe,
      tendonModulusMpa: Ep,
      axialLoadKn: P,
      fiberLayers: 100,
      curvatureSteps: 40,
    };

    try {
      const res = calculateCompositeSectionMomentCurvature(payload);
      return { result: res, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation failed.",
      };
    }
  }, [drafts, standard, concreteModel]);

  const res = computed.result;

  // Dynamic SVG Curve path & coordinates
  const svgCurveData = useMemo(() => {
    if (!res || res.curve.length < 2) return null;
    const maxPhi = Math.max(...res.curve.map((p) => p.curvatureRadM), 0.01);
    const maxM = Math.max(...res.curve.map((p) => p.momentKnM), 10);

    const padX = 50;
    const padY = 30;
    const plotW = 460;
    const plotH = 220;

    const toSvgX = (phi: number) => padX + (phi / maxPhi) * plotW;
    const toSvgY = (m: number) => padY + plotH - (m / maxM) * plotH;

    const points = res.curve.map((pt) => `${toSvgX(pt.curvatureRadM).toFixed(1)},${toSvgY(pt.momentKnM).toFixed(1)}`);
    const pathD = `M ${points.join(" L ")}`;

    const crackingCoords = {
      x: toSvgX(res.milestones.cracking.curvatureRadM),
      y: toSvgY(res.milestones.cracking.momentKnM),
    };
    const yieldCoords = res.milestones.yield
      ? {
          x: toSvgX(res.milestones.yield.curvatureRadM),
          y: toSvgY(res.milestones.yield.momentKnM),
        }
      : null;
    const peakCoords = {
      x: toSvgX(res.milestones.peakNominal.curvatureRadM),
      y: toSvgY(res.milestones.peakNominal.momentKnM),
    };
    const ultCoords = {
      x: toSvgX(res.milestones.ultimate.curvatureRadM),
      y: toSvgY(res.milestones.ultimate.momentKnM),
    };

    return {
      maxPhi,
      maxM,
      pathD,
      crackingCoords,
      yieldCoords,
      peakCoords,
      ultCoords,
      padX,
      padY,
      plotW,
      plotH,
    };
  }, [res]);

  return (
    <div className={styles.container}>
      {/* Preset Selector */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Presets:</span>
        {COMPOSITE_SECTION_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`${styles.presetBtn} ${selectedPresetId === preset.id ? styles.presetBtnActive : ""}`}
            onClick={() => applyPreset(preset.id)}
          >
            {preset.name}
          </button>
        ))}
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Parameter Inputs */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Section Geometry &amp; Materials</h2>

          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Governing Code &amp; Constitutive Model</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="standardSelect">Design Standard</label>
                <select
                  id="standardSelect"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as CompositeStandard)}
                >
                  <option value="ACI_318_19">ACI 318-19 (US / Metric)</option>
                  <option value="CSA_A23_3_19">CSA A23.3:19 (Canada)</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="modelSelect">Concrete Model</label>
                <select
                  id="modelSelect"
                  className={styles.select}
                  value={concreteModel}
                  onChange={(e) => setConcreteModel(e.target.value as ConcreteConstitutiveModel)}
                >
                  <option value="HOGNESTAD">Modified Hognestad Parabola</option>
                  <option value="POPOVICS">Popovics Model (High-Strength)</option>
                </select>
              </div>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Composite Cross-Section Dimensions</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="flangeWidth">Flange / Slab Width bf (mm)</label>
                <input
                  id="flangeWidth"
                  type="number"
                  className={styles.input}
                  value={drafts.flangeWidthMm}
                  onChange={(e) => handleScalarChange("flangeWidthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="flangeThickness">Slab Thickness hf (mm)</label>
                <input
                  id="flangeThickness"
                  type="number"
                  className={styles.input}
                  value={drafts.flangeThicknessMm}
                  onChange={(e) => handleScalarChange("flangeThicknessMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="webWidth">Web / Stem Width bw (mm)</label>
                <input
                  id="webWidth"
                  type="number"
                  className={styles.input}
                  value={drafts.webWidthMm}
                  onChange={(e) => handleScalarChange("webWidthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="totalDepth">Total Composite Depth h (mm)</label>
                <input
                  id="totalDepth"
                  type="number"
                  className={styles.input}
                  value={drafts.totalDepthMm}
                  onChange={(e) => handleScalarChange("totalDepthMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Concrete Compressive Strengths</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="slabStrength">Topping Slab f&apos;c,slab (MPa)</label>
                <input
                  id="slabStrength"
                  type="number"
                  className={styles.input}
                  value={drafts.slabConcreteStrengthMpa}
                  onChange={(e) => handleScalarChange("slabConcreteStrengthMpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="girderStrength">Girder / Stem f&apos;c,girder (MPa)</label>
                <input
                  id="girderStrength"
                  type="number"
                  className={styles.input}
                  value={drafts.girderConcreteStrengthMpa}
                  onChange={(e) => handleScalarChange("girderConcreteStrengthMpa", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Mild Reinforcement (Rebar)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="tensionArea">Tension Steel Area As (mm²)</label>
                <input
                  id="tensionArea"
                  type="number"
                  className={styles.input}
                  value={drafts.tensionRebarAreaMm2}
                  onChange={(e) => handleScalarChange("tensionRebarAreaMm2", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="tensionDepth">Tension Steel Depth ds (mm)</label>
                <input
                  id="tensionDepth"
                  type="number"
                  className={styles.input}
                  value={drafts.tensionRebarDepthMm}
                  onChange={(e) => handleScalarChange("tensionRebarDepthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="compArea">Compression Rebar A&apos;s (mm²)</label>
                <input
                  id="compArea"
                  type="number"
                  className={styles.input}
                  value={drafts.compressionRebarAreaMm2}
                  onChange={(e) => handleScalarChange("compressionRebarAreaMm2", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="compDepth">Compression Depth d&apos;s (mm)</label>
                <input
                  id="compDepth"
                  type="number"
                  className={styles.input}
                  value={drafts.compressionRebarDepthMm}
                  onChange={(e) => handleScalarChange("compressionRebarDepthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="yieldStrength">Rebar Yield fy (MPa)</label>
                <input
                  id="yieldStrength"
                  type="number"
                  className={styles.input}
                  value={drafts.rebarYieldStrengthMpa}
                  onChange={(e) => handleScalarChange("rebarYieldStrengthMpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="axialLoad">Axial Force P (kN, comp +)</label>
                <input
                  id="axialLoad"
                  type="number"
                  className={styles.input}
                  value={drafts.axialLoadKn}
                  onChange={(e) => handleScalarChange("axialLoadKn", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Prestressing Tendons (Strands)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="tendonArea">Tendon Area Ap (mm²)</label>
                <input
                  id="tendonArea"
                  type="number"
                  className={styles.input}
                  value={drafts.tendonAreaMm2}
                  onChange={(e) => handleScalarChange("tendonAreaMm2", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="tendonDepth">Tendon Depth dp (mm)</label>
                <input
                  id="tendonDepth"
                  type="number"
                  className={styles.input}
                  value={drafts.tendonDepthMm}
                  onChange={(e) => handleScalarChange("tendonDepthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="effectivePrestress">Effective Prestress fpe (MPa)</label>
                <input
                  id="effectivePrestress"
                  type="number"
                  className={styles.input}
                  value={drafts.tendonEffectivePrestressMpa}
                  onChange={(e) => handleScalarChange("tendonEffectivePrestressMpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="ultimatePrestress">Ultimate Strength fpu (MPa)</label>
                <input
                  id="ultimatePrestress"
                  type="number"
                  className={styles.input}
                  value={drafts.tendonUltimateStrengthMpa}
                  onChange={(e) => handleScalarChange("tendonUltimateStrengthMpa", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG & Calculated Results */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Moment–Curvature (M–&phi;) Response</h2>

          {computed.error && <div className={styles.errorAlert}>{computed.error}</div>}

          {res && svgCurveData && (
            <>
              {/* Dynamic SVG Plot */}
              <div className={styles.diagramContainer}>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 550 280"
                  role="img"
                  aria-label="Dynamic Moment-Curvature Curve and Milestones"
                >
                  {/* Background grid */}
                  <rect x="0" y="0" width="550" height="280" fill="#0f172a" rx="8" />

                  {/* Grid Lines */}
                  <line x1="50" y1="250" x2="510" y2="250" stroke="#334155" strokeWidth="1.5" />
                  <line x1="50" y1="250" x2="50" y2="30" stroke="#334155" strokeWidth="1.5" />
                  <line x1="50" y1="177" x2="510" y2="177" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="50" y1="103" x2="510" y2="103" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />

                  {/* Axis Labels */}
                  <text x="280" y="272" fill="#94a3b8" fontSize="11" textAnchor="middle" fontFamily="sans-serif">
                    Curvature &phi; (rad/m)
                  </text>
                  <text
                    x="-140"
                    y="18"
                    fill="#94a3b8"
                    fontSize="11"
                    textAnchor="middle"
                    fontFamily="sans-serif"
                    transform="rotate(-90)"
                  >
                    Bending Moment M (kN&middot;m)
                  </text>

                  {/* Moment-Curvature Curve Path */}
                  <path
                    d={svgCurveData.pathD}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Cracking Marker */}
                  <circle
                    cx={svgCurveData.crackingCoords.x}
                    cy={svgCurveData.crackingCoords.y}
                    r="4.5"
                    fill="#0ea5e9"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgCurveData.crackingCoords.x + 8}
                    y={svgCurveData.crackingCoords.y - 6}
                    fill="#38bdf8"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    Mcr
                  </text>

                  {/* Yield Marker */}
                  {svgCurveData.yieldCoords && (
                    <>
                      <circle
                        cx={svgCurveData.yieldCoords.x}
                        cy={svgCurveData.yieldCoords.y}
                        r="4.5"
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={svgCurveData.yieldCoords.x + 8}
                        y={svgCurveData.yieldCoords.y - 6}
                        fill="#f59e0b"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        My
                      </text>
                    </>
                  )}

                  {/* Peak Nominal Marker */}
                  <circle
                    cx={svgCurveData.peakCoords.x}
                    cy={svgCurveData.peakCoords.y}
                    r="5"
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgCurveData.peakCoords.x - 10}
                    y={svgCurveData.peakCoords.y - 8}
                    fill="#10b981"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    Mn
                  </text>

                  {/* Ultimate Marker */}
                  <circle
                    cx={svgCurveData.ultCoords.x}
                    cy={svgCurveData.ultCoords.y}
                    r="5"
                    fill="#f43f5e"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgCurveData.ultCoords.x - 14}
                    y={svgCurveData.ultCoords.y + 16}
                    fill="#f43f5e"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    Mu
                  </text>
                </svg>
              </div>

              {/* KPI Summary Strip */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Cracking Moment Mcr</div>
                  <div className={styles.metricValue}>{res.milestones.cracking.momentKnM} kN&middot;m</div>
                  <div className={styles.metricSub}>&phi;cr = {res.milestones.cracking.curvatureRadM} rad/m</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Steel Yield Moment My</div>
                  <div className={styles.metricValue}>
                    {res.milestones.yield ? `${res.milestones.yield.momentKnM} kN·m` : "No Yield"}
                  </div>
                  <div className={styles.metricSub}>
                    {res.milestones.yield ? `&phi;y = ${res.milestones.yield.curvatureRadM} rad/m` : "Over-reinforced"}
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Nominal Peak Mn</div>
                  <div className={styles.metricValue}>{res.milestones.peakNominal.momentKnM} kN&middot;m</div>
                  <div className={styles.metricSub}>c = {res.milestones.peakNominal.neutralAxisDepthMm} mm</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Curvature Ductility &mu;&phi;</div>
                  <div className={styles.metricValue}>
                    {res.curvatureDuctility}
                    <span
                      className={res.isDuctileSection ? styles.badgePass : styles.badgeWarn}
                      style={{ marginLeft: "8px", fontSize: "0.75rem" }}
                    >
                      {res.ductilityClassification.replace("_", " ")}
                    </span>
                  </div>
                  <div className={styles.metricSub}>&phi;u = {res.milestones.ultimate.curvatureRadM} rad/m</div>
                </div>
              </div>

              {/* Transformed Properties Table */}
              <div className={styles.tableResponsive}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Value</th>
                      <th>Property</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Gross Area Ag</td>
                      <td>{res.properties.grossAreaMm2.toLocaleString()} mm²</td>
                      <td>Centroid from Top yt</td>
                      <td>{res.properties.grossCentroidFromTopMm} mm</td>
                    </tr>
                    <tr>
                      <td>Gross Inertia Ig</td>
                      <td>{res.properties.grossMomentOfInertiaMm4.toExponential(3)} mm⁴</td>
                      <td>Modular Ratio n (Slab/Girder)</td>
                      <td>{res.properties.modularRatio}</td>
                    </tr>
                    <tr>
                      <td>Slab Modulus Ec,slab</td>
                      <td>{res.properties.slabModulusEcMpa.toLocaleString()} MPa</td>
                      <td>Girder Modulus Ec,girder</td>
                      <td>{res.properties.girderModulusEcMpa.toLocaleString()} MPa</td>
                    </tr>
                    <tr>
                      <td>Girder Rupture Modulus fr</td>
                      <td>{res.properties.girderRuptureModulusMpa} MPa</td>
                      <td>Bottom Section Modulus Sbot</td>
                      <td>{res.properties.bottomSectionModulusMm3.toLocaleString()} mm³</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Calculation Curve Table (Sampled 6 Rows) */}
              <div className={styles.tableResponsive} style={{ marginTop: "16px" }}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>&phi; (rad/m)</th>
                      <th>Moment (kN&middot;m)</th>
                      <th>c (mm)</th>
                      <th>&epsilon;top</th>
                      <th>&epsilon;s</th>
                      <th>Tendon (MPa)</th>
                      <th>Secant EI (kN&middot;m²)</th>
                      <th>State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {res.curve
                      .filter((_, idx) => idx % Math.max(1, Math.floor(res.curve.length / 7)) === 0 || idx === res.curve.length - 1)
                      .slice(0, 8)
                      .map((pt, idx) => (
                        <tr key={idx}>
                          <td>{pt.curvatureRadM.toFixed(4)}</td>
                          <td><strong>{pt.momentKnM}</strong></td>
                          <td>{pt.neutralAxisDepthMm}</td>
                          <td>{pt.topConcreteStrain.toFixed(5)}</td>
                          <td>{pt.tensionSteelStrain.toFixed(5)}</td>
                          <td>{pt.tendonStressMpa > 0 ? pt.tendonStressMpa : "—"}</td>
                          <td>{pt.secantEIKnM2.toLocaleString()}</td>
                          <td>
                            {pt.isYielded ? "Plastic / Post-Yield" : pt.isCracked ? "Cracked Elastic" : "Uncracked"}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Warnings and Notes */}
              {res.warnings.length > 0 && (
                <div className={styles.notice} style={{ marginTop: "16px" }}>
                  <strong>Engineering Notices:</strong>
                  <ul style={{ margin: "4px 0 0 16px" }}>
                    {res.warnings.map((w, idx) => (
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
