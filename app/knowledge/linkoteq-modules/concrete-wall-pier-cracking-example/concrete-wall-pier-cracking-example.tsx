"use client";

import { useMemo, useState } from "react";
import {
  calculateWallPierCracking,
  evaluateWallPierSchedule,
  validateWallPierInput,
  type WallPierInput,
  type WallPierOutput,
} from "@/lib/linkoteq-modules/concrete-wall-pier-cracking-example";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

interface PresetRecord {
  id: string;
  name: string;
  description: string;
  input: WallPierInput;
}

const PRESETS: PresetRecord[] = [
  {
    id: "bm1-45th-lc1",
    name: "Benchmark 1 (45TH Storey LC 1 — Flexure Dominant)",
    description: "45TH floor, Lw = 1300 mm, h = 400 mm, P = -746 kN, M = 17,930 kN·m. Low axial / severe bending yielding Ie/Ig = 0.2700.",
    input: {
      storey: "45TH",
      pierId: "202",
      loadCase: "1",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: -746,
      bendingMomentM_knm: 17930,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm2-17th-lc4",
    name: "Benchmark 2 (17TH Storey LC 4 — Minimal Axial)",
    description: "17TH floor, Lw = 5600 mm, h = 500 mm, P = -1 kN, M = 35,380 kN·m. Extreme eccentricity e/Lw = 6317.9 yielding Ie/Ig = 0.2761.",
    input: {
      storey: "17TH",
      pierId: "202",
      loadCase: "4",
      wallLengthLw_mm: 5600,
      wallThicknessH_mm: 500,
      concreteStrengthFc_mpa: 50,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: -1,
      bendingMomentM_knm: 35380,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm3-17th-lc5",
    name: "Benchmark 3 (17TH Storey LC 5 — Heavy Compression)",
    description: "17TH floor, Lw = 5600 mm, h = 500 mm, P = -7460 kN, M = 17,930 kN·m. High axial load suppresses cracking, retaining Ie/Ig = 0.9171.",
    input: {
      storey: "17TH",
      pierId: "202",
      loadCase: "5",
      wallLengthLw_mm: 5600,
      wallThicknessH_mm: 500,
      concreteStrengthFc_mpa: 50,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: -7460,
      bendingMomentM_knm: 17930,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm4-17th-lc10",
    name: "Benchmark 4 (17TH Storey LC 10 — Intermediate)",
    description: "17TH floor, Lw = 5600 mm, h = 500 mm, P = -1645.7 kN, M = 18,270 kN·m. Moderate eccentricity e/Lw = 1.982 yielding Ie/Ig = 0.4136.",
    input: {
      storey: "17TH",
      pierId: "202",
      loadCase: "10",
      wallLengthLw_mm: 5600,
      wallThicknessH_mm: 500,
      concreteStrengthFc_mpa: 50,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: -1645.66,
      bendingMomentM_knm: 18270,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm5-45th-lc2",
    name: "Benchmark 5 (45TH Storey LC 2 — Uncracked Gross)",
    description: "45TH floor, Lw = 1300 mm, h = 400 mm, P = -51.5 kN, M = 35.0 kN·m. Low flexural demand below cracking threshold, Ie/Ig = 1.0000.",
    input: {
      storey: "45TH",
      pierId: "202",
      loadCase: "2",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: -51.46,
      bendingMomentM_knm: 35.03,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm6-45th-lc6",
    name: "Benchmark 6 (45TH Storey LC 6 — Net Tension)",
    description: "45TH floor, P = +23 kN net tension, M = 8.26 kN·m. Curvature & MCFT tension softening govern: Ie/Ig = 0.1573, Ae/Ag = 0.5325.",
    input: {
      storey: "45TH",
      pierId: "202",
      loadCase: "6",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 400,
      concreteStrengthFc_mpa: 40,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: 23,
      bendingMomentM_knm: 8.26,
      curvaturePhi_microRadMm: 0.025,
    },
  },
  {
    id: "bm7-20th-lc8",
    name: "Benchmark 7 (20TH Storey LC 8 — High Net Tension)",
    description: "20TH floor, Lw = 1300 mm, h = 500 mm, P = +314.8 kN net tension, M = -34.5 kN·m. Pronounced axial softening: Ae/Ag = 0.2642.",
    input: {
      storey: "20TH",
      pierId: "202",
      loadCase: "8",
      wallLengthLw_mm: 1300,
      wallThicknessH_mm: 500,
      concreteStrengthFc_mpa: 50,
      concreteDensityGammaC_kgM3: 2350,
      axialLoadP_kn: 314.77,
      bendingMomentM_knm: -34.5,
      curvaturePhi_microRadMm: 0.02,
    },
  },
];

type DraftKey =
  | "storey"
  | "pierId"
  | "loadCase"
  | "wallLengthLw_mm"
  | "wallThicknessH_mm"
  | "concreteStrengthFc_mpa"
  | "concreteDensityGammaC_kgM3"
  | "axialLoadP_kn"
  | "bendingMomentM_knm"
  | "curvaturePhi_microRadMm";

function toDraft(src: WallPierInput): Record<DraftKey, string> {
  return {
    storey: src.storey ?? "45TH",
    pierId: String(src.pierId ?? "202"),
    loadCase: String(src.loadCase ?? "1"),
    wallLengthLw_mm: String(src.wallLengthLw_mm),
    wallThicknessH_mm: String(src.wallThicknessH_mm),
    concreteStrengthFc_mpa: String(src.concreteStrengthFc_mpa),
    concreteDensityGammaC_kgM3: String(src.concreteDensityGammaC_kgM3 ?? 2350),
    axialLoadP_kn: String(src.axialLoadP_kn),
    bendingMomentM_knm: String(src.bendingMomentM_knm),
    curvaturePhi_microRadMm: String(src.curvaturePhi_microRadMm ?? 0.025),
  };
}

export default function ConcreteWallPierCrackingWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("bm1-45th-lc1");
  const [drafts, setDrafts] = useState<Record<DraftKey, string>>(() => toDraft(PRESETS[0].input));

  const applyPreset = (preset: PresetRecord) => {
    setSelectedPresetId(preset.id);
    setDrafts(toDraft(preset.input));
  };

  const updateDraft = (key: DraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: key === "storey" || key === "pierId" || key === "loadCase" ? raw : normalizeNumericDraft(raw),
    }));
  };

  const calculationInput: WallPierInput = useMemo(() => {
    const parse = (k: DraftKey, fallback: number) => {
      const v = parseFloat(drafts[k]);
      return Number.isFinite(v) ? v : fallback;
    };

    return {
      storey: drafts.storey.trim() || "45TH",
      pierId: drafts.pierId.trim() || "202",
      loadCase: drafts.loadCase.trim() || "1",
      wallLengthLw_mm: Math.max(100, parse("wallLengthLw_mm", 1300)),
      wallThicknessH_mm: Math.max(50, parse("wallThicknessH_mm", 400)),
      concreteStrengthFc_mpa: Math.max(15, Math.min(120, parse("concreteStrengthFc_mpa", 40))),
      concreteDensityGammaC_kgM3: Math.max(1800, Math.min(2600, parse("concreteDensityGammaC_kgM3", 2350))),
      axialLoadP_kn: parse("axialLoadP_kn", -746),
      bendingMomentM_knm: parse("bendingMomentM_knm", 17930),
      curvaturePhi_microRadMm: Math.max(0.0001, parse("curvaturePhi_microRadMm", 0.025)),
    };
  }, [drafts]);

  const validation = useMemo(() => validateWallPierInput(calculationInput), [calculationInput]);
  const result: WallPierOutput = useMemo(() => calculateWallPierCracking(calculationInput), [calculationInput]);

  const scheduleResults = useMemo(() => {
    return evaluateWallPierSchedule(PRESETS.map((p) => p.input));
  }, []);

  const isNetTension = result.isNetTension;
  const isUncracked = result.crackingClassification === "Uncracked (Ie = Ig)";

  return (
    <div className={styles.container}>
      {/* Preset Selector Bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Yolles ETABS Benchmarks:</span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={selectedPresetId === p.id ? styles.presetBtnActive : styles.presetBtn}
            onClick={() => applyPreset(p)}
          >
            {p.name.replace(/\s*\(.*\)/, "")}
          </button>
        ))}
      </div>

      {/* Validation alert banner if errors present */}
      {!validation.valid && (
        <div className={styles.errorAlert} role="alert">
          <strong>Input Validation Error:</strong>{" "}
          {validation.errors.map((e) => `${String(e.field)}: ${e.message}`).join("; ")}
        </div>
      )}

      {/* Top Metric Cards */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Flexural Modifier m22</span>
          <span className={isUncracked ? styles.metricValPass : styles.metricValWarn}>
            {result.effectiveMomentOfInertiaRatio.toFixed(4)}
          </span>
          <span className={styles.metricSub}>
            Ie / Ig ({result.stiffnessReductionPercent.toFixed(1)}% reduction)
          </span>
        </div>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Axial Modifier f22</span>
          <span className={result.effectiveAreaRatio === 1 ? styles.metricValPass : styles.metricValWarn}>
            {result.effectiveAreaRatio.toFixed(4)}
          </span>
          <span className={styles.metricSub}>
            Ae / Ag ({isNetTension ? "MCFT softened" : "Uncracked axial"})
          </span>
        </div>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Cracking State</span>
          <span className={isUncracked ? styles.statusBadgePass : styles.statusBadgeFail}>
            {result.crackingClassification.replace(/\s*\(.*\)/, "")}
          </span>
          <span className={styles.metricSub}>
            {isNetTension ? "P > 0 (Tension)" : isUncracked ? "term1/2 > 1.0" : "Eqn 3.3 Governing"}
          </span>
        </div>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Eccentricity Ratio</span>
          <span className={styles.metricVal}>
            {result.eccentricityRatio > 999 ? ">999" : result.eccentricityRatio.toFixed(3)}
          </span>
          <span className={styles.metricSub}>
            e = {Math.abs(result.eccentricity_mm).toFixed(0)} mm (e / Lw)
          </span>
        </div>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Gross Section (Ag / Ig)</span>
          <span className={styles.metricVal}>
            {(result.grossAreaAg_mm2 / 1e6).toFixed(3)}{" "}
            <span className={styles.metricUnit}>m²</span>
          </span>
          <span className={styles.metricSub}>
            Ig = {(result.grossMomentOfInertiaIg_mm4 / 1e9).toFixed(2)} × 10⁹ mm⁴
          </span>
        </div>

        <div className={styles.metricBox}>
          <span className={styles.metricLabel}>Cracking Moment Mcr</span>
          <span className={styles.metricVal}>
            {result.crackingMomentMcr_knm.toFixed(1)}{" "}
            <span className={styles.metricUnit}>kN·m</span>
          </span>
          <span className={styles.metricSub}>
            fcr = {result.modulusOfRuptureFcr_mpa.toFixed(2)} MPa | Ec = {result.modulusOfElasticityEc_mpa.toFixed(0)} MPa
          </span>
        </div>
      </div>

      {/* Two Column Layout: Interactive Inputs (left) and Visual Mechanics & Results (right) */}
      <div className={styles.twoColumn}>
        {/* Left Column: Input Form Panels */}
        <div className={styles.inputPanel}>
          <h2 className={styles.panelTitle}>1. Pier Identification &amp; Geometry</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="storey">Storey Level</label>
              <div className={styles.fieldRow}>
                <input
                  id="storey"
                  className={styles.input}
                  type="text"
                  value={drafts.storey}
                  onChange={(e) => updateDraft("storey", e.target.value)}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="pierId">Pier Identifier</label>
              <div className={styles.fieldRow}>
                <input
                  id="pierId"
                  className={styles.input}
                  type="text"
                  value={drafts.pierId}
                  onChange={(e) => updateDraft("pierId", e.target.value)}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="wallLengthLw_mm">Wall Length Lw</label>
              <div className={styles.fieldRow}>
                <input
                  id="wallLengthLw_mm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.wallLengthLw_mm}
                  onChange={(e) => updateDraft("wallLengthLw_mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="wallThicknessH_mm">Wall Thickness h</label>
              <div className={styles.fieldRow}>
                <input
                  id="wallThicknessH_mm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.wallThicknessH_mm}
                  onChange={(e) => updateDraft("wallThicknessH_mm", e.target.value)}
                />
                <span className={styles.fieldUnit}>mm</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="concreteStrengthFc_mpa">Concrete f&apos;c</label>
              <div className={styles.fieldRow}>
                <input
                  id="concreteStrengthFc_mpa"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.concreteStrengthFc_mpa}
                  onChange={(e) => updateDraft("concreteStrengthFc_mpa", e.target.value)}
                />
                <span className={styles.fieldUnit}>MPa</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="concreteDensityGammaC_kgM3">Concrete Density γc</label>
              <div className={styles.fieldRow}>
                <input
                  id="concreteDensityGammaC_kgM3"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.concreteDensityGammaC_kgM3}
                  onChange={(e) => updateDraft("concreteDensityGammaC_kgM3", e.target.value)}
                />
                <span className={styles.fieldUnit}>kg/m³</span>
              </div>
            </div>
          </div>

          <h2 className={styles.panelTitle}>2. Loading Demands (ETABS Shell Forces)</h2>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="loadCase">Load Combination / Case</label>
              <div className={styles.fieldRow}>
                <input
                  id="loadCase"
                  className={styles.input}
                  type="text"
                  value={drafts.loadCase}
                  onChange={(e) => updateDraft("loadCase", e.target.value)}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="axialLoadP_kn">
                Axial Force P (- Comp / + Ten)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="axialLoadP_kn"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.axialLoadP_kn}
                  onChange={(e) => updateDraft("axialLoadP_kn", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="bendingMomentM_knm">
                In-Plane Overturning Moment M
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="bendingMomentM_knm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.bendingMomentM_knm}
                  onChange={(e) => updateDraft("bendingMomentM_knm", e.target.value)}
                />
                <span className={styles.fieldUnit}>kN·m</span>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="curvaturePhi_microRadMm">
                Curvature Demand φ (Tension)
              </label>
              <div className={styles.fieldRow}>
                <input
                  id="curvaturePhi_microRadMm"
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={drafts.curvaturePhi_microRadMm}
                  onChange={(e) => updateDraft("curvaturePhi_microRadMm", e.target.value)}
                />
                <span className={styles.fieldUnit}>10⁻⁶ rad/mm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visual Mechanics, Tables & ETABS Assignment Guide */}
        <div>
          {/* Dynamic SVG Schematic */}
          <div className={styles.diagramWrapper}>
            <svg
              className={styles.diagramSvg}
              viewBox="0 0 600 360"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Dynamic Wall Pier Mechanics Diagram"
            >
              <rect width="600" height="360" fill="#0f172a" rx="8" />

              {/* Title & Level Header */}
              <text x="30" y="32" fill="#38bdf8" fontSize="12" fontWeight="700">
                STOREY {calculationInput.storey} — PIER {calculationInput.pierId} (LC {calculationInput.loadCase})
              </text>
              <text x="30" y="50" fill="#94a3b8" fontSize="10">
                Lw = {calculationInput.wallLengthLw_mm} mm × h = {calculationInput.wallThicknessH_mm} mm | f&apos;c = {calculationInput.concreteStrengthFc_mpa} MPa
              </text>

              {/* Top slab boundary */}
              <line x1="30" y1="70" x2="570" y2="70" stroke="#475569" strokeWidth="2" strokeDasharray="4,4" />
              <text x="480" y="65" fill="#64748b" fontSize="9">TOP LEVEL</text>

              {/* Bottom slab boundary */}
              <line x1="30" y1="260" x2="570" y2="260" stroke="#475569" strokeWidth="2" strokeDasharray="4,4" />
              <text x="480" y="275" fill="#64748b" fontSize="9">BASE LEVEL</text>

              {/* Pier Body */}
              <rect x="140" y="70" width="320" height="190" fill="#1e293b" stroke="#64748b" strokeWidth="2" />

              {/* Tension side cracks (if cracked) */}
              {!isUncracked && (
                <g>
                  <line x1="140" y1="100" x2="220" y2="102" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                  <line x1="140" y1="130" x2="240" y2="128" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                  <line x1="140" y1="160" x2="250" y2="162" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                  <line x1="140" y1="190" x2="245" y2="188" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                  <line x1="140" y1="220" x2="215" y2="222" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                  <text x="148" y="246" fill="#f87171" fontSize="9" fontWeight="600">
                    {isNetTension ? "Tension Cracks" : "Flexural Cracks"}
                  </text>
                </g>
              )}

              {/* Neutral axis line and compression toe (if in compression) */}
              {!isNetTension && (
                <g>
                  {/* Dynamic neutral axis position approx */}
                  <line x1="330" y1="70" x2="330" y2="260" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                  <text x="336" y="110" fill="#38bdf8" fontSize="9" fontWeight="600">N.A.</text>

                  {/* Compression toe */}
                  <rect x="330" y="70" width="130" height="190" fill="#0284c7" fillOpacity="0.15" />
                  <text x="360" y="246" fill="#38bdf8" fontSize="9" fontWeight="600">Compression Toe</text>
                </g>
              )}

              {/* Loading demand vectors at top */}
              {/* Axial force arrow */}
              {isNetTension ? (
                <g>
                  <line x1="300" y1="70" x2="300" y2="25" stroke="#f87171" strokeWidth="3" markerEnd="url(#arrowUp)" />
                  <polygon points="300,18 295,30 305,30" fill="#f87171" />
                  <text x="312" y="40" fill="#f87171" fontSize="10" fontWeight="700">
                    P = +{calculationInput.axialLoadP_kn} kN (Tension)
                  </text>
                </g>
              ) : (
                <g>
                  <line x1="300" y1="25" x2="300" y2="70" stroke="#fbbf24" strokeWidth="3" />
                  <polygon points="300,74 295,62 305,62" fill="#fbbf24" />
                  <text x="312" y="40" fill="#fbbf24" fontSize="10" fontWeight="700">
                    P = {calculationInput.axialLoadP_kn} kN (Compression)
                  </text>
                </g>
              )}

              {/* Moment arc */}
              <text x="80" y="60" fill="#38bdf8" fontSize="10" fontWeight="700">
                |M| = {Math.abs(calculationInput.bendingMomentM_knm)} kN·m
              </text>

              {/* Bottom results banner inside diagram */}
              <rect x="30" y="295" width="540" height="50" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="1" />
              <text x="45" y="316" fill="#94a3b8" fontSize="9">CRACKED IN-PLANE STIFFNESS RESULT:</text>
              <text x="45" y="333" fill="#34d399" fontSize="11" fontWeight="700">
                Ie / Ig = {result.effectiveMomentOfInertiaRatio.toFixed(4)} (m22) · Ae / Ag = {result.effectiveAreaRatio.toFixed(4)} (f22)
              </text>
              <text x="380" y="325" fill="#fde047" fontSize="10" fontWeight="600">
                {result.crackingClassification}
              </text>
            </svg>
          </div>

          {/* Verification and ETABS Assignment Table */}
          <div className={styles.tableWrapper}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>ETABS Property Modifier</th>
                  <th>Internal Action / Direction</th>
                  <th>Assigned Value</th>
                  <th>Standard Reference</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>m22 (Major Bending)</strong>
                    <br />
                    <small>In-plane overturning flexure</small>
                  </td>
                  <td>Overturning stiffness about weak-axis plate coordinate</td>
                  <td>
                    <strong>{result.etabsModifiers.m22.toFixed(4)}</strong> ({result.stiffnessReductionPercent.toFixed(1)}% reduction)
                  </td>
                  <td>CAN/CSA-A23.3 Eqn 3.3</td>
                </tr>
                <tr>
                  <td>
                    <strong>f22 (Vertical Membrane)</strong>
                    <br />
                    <small>Axial tension / compression</small>
                  </td>
                  <td>Vertical gravity &amp; overturning axial elongation</td>
                  <td>
                    <strong>{result.etabsModifiers.f22.toFixed(4)}</strong>
                  </td>
                  <td>{isNetTension ? "MCFT / Vecchio-Collins Softening" : "Uncracked Gross (1.000)"}</td>
                </tr>
                <tr>
                  <td>
                    <strong>f12 (Membrane Shear)</strong>
                    <br />
                    <small>In-plane horizontal shear</small>
                  </td>
                  <td>Story shear transfer across wall web</td>
                  <td>
                    <strong>{result.etabsModifiers.f12.toFixed(4)}</strong>
                  </td>
                  <td>Tied to effective axial area Ae/Ag</td>
                </tr>
                <tr>
                  <td>
                    <strong>m11 / m12 (Out-of-Plane)</strong>
                    <br />
                    <small>Transverse bending &amp; twisting</small>
                  </td>
                  <td>Out-of-plane wall slab action</td>
                  <td>
                    <strong>{result.etabsModifiers.m11.toFixed(2)}</strong>
                  </td>
                  <td>CSA A23.3 standard recommendation (0.25)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Multi-Load Case Schedule Table */}
          <div className={styles.tableWrapper}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>Storey / Pier / Case</th>
                  <th>P (kN)</th>
                  <th>M (kN·m)</th>
                  <th>e / Lw</th>
                  <th>Ie / Ig (m22)</th>
                  <th>Ae / Ag (f22)</th>
                  <th>Classification</th>
                </tr>
              </thead>
              <tbody>
                {scheduleResults.results.map((r) => {
                  const isCurrent =
                    r.storey === calculationInput.storey &&
                    r.pierId === calculationInput.pierId &&
                    r.loadCase === calculationInput.loadCase;
                  return (
                    <tr key={`${r.storey}-${r.pierId}-${r.loadCase}`} style={isCurrent ? { background: "rgb(2 132 199 / 10%)" } : undefined}>
                      <td>
                        <strong>{r.storey}</strong> / P{r.pierId} / LC {r.loadCase}
                        {isCurrent && <small> (Active)</small>}
                      </td>
                      <td>{r.axialLoadP_kn.toFixed(1)}</td>
                      <td>{r.appliedMomentMa_knm.toFixed(1)}</td>
                      <td>{r.eccentricityRatio > 999 ? ">999" : r.eccentricityRatio.toFixed(3)}</td>
                      <td>
                        <strong>{r.effectiveMomentOfInertiaRatio.toFixed(4)}</strong>
                      </td>
                      <td>{r.effectiveAreaRatio.toFixed(4)}</td>
                      <td>{r.crackingClassification.replace(/\s*\(.*\)/, "")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
