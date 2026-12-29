"use client";

import React, { useState, useMemo } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import {
  calculateSteelBeamColumn,
  CISC_SECTIONS_SUBSET,
  type SteelBeamColumnInput,
  type SteelBeamColumnResult,
  type SteelSectionType,
  type CISCSectionRecord,
} from "@/lib/linkoteq-modules/csa-s16-01-steel-beam-column-design";

type ScalarDraftKey =
  | "yieldStrengthMPa"
  | "elasticModulusMPa"
  | "shearModulusMPa"
  | "compressionParameterN"
  | "phi"
  | "depthMm"
  | "widthMm"
  | "flangeThicknessMm"
  | "webThicknessMm"
  | "areaMm2"
  | "Ix10e6Mm4"
  | "Sx10e3Mm3"
  | "rxMm"
  | "Zx10e3Mm3"
  | "Iy10e6Mm4"
  | "Sy10e3Mm3"
  | "ryMm"
  | "Zy10e3Mm3"
  | "J10e3Mm4"
  | "Cw10e9Mm6"
  | "unbracedLengthXM"
  | "unbracedLengthYM"
  | "effectiveLengthFactorKx"
  | "effectiveLengthFactorKy"
  | "omega1X"
  | "omega1Y"
  | "omega2X"
  | "omega2Y"
  | "factoredAxialForceKN"
  | "factoredMomentXKNm"
  | "factoredMomentYKNm";

type BenchmarkPreset = {
  id: string;
  name: string;
  description: string;
  sectionName: string;
  sectionType: SteelSectionType;
  Cf: number;
  Mfx: number;
  Mfy: number;
  Lx: number;
  Ly: number;
  kx: number;
  ky: number;
  omega1x: number;
  omega1y: number;
  omega2x: number;
  omega2y: number;
  bracedX: boolean;
  bracedY: boolean;
  capAtPhiMp: boolean;
};

const BENCHMARKS: readonly BenchmarkPreset[] = [
  {
    id: "BM1",
    name: "BM1: Workbook Base Case (W360x990 Column-Beam, Mfx=264.8 kN·m)",
    description: "Historical workbook benchmark: W360x990 (heavy column section), Lx=Ly=2.032m, Cf=0 kN, Mfx=264.8 kN·m.",
    sectionName: "W360x990",
    sectionType: "W",
    Cf: 0.0,
    Mfx: 264.8,
    Mfy: 0.0,
    Lx: 2.032,
    Ly: 2.032,
    kx: 1.0,
    ky: 1.0,
    omega1x: 1.0,
    omega1y: 1.0,
    omega2x: 1.0,
    omega2y: 1.0,
    bracedX: true,
    bracedY: true,
    capAtPhiMp: false,
  },
  {
    id: "BM2",
    name: "BM2: High Axial Compression + Strong Bending (Cf=12000 kN, Mfx=500 kN·m)",
    description: "Multi-storey building gravity/lateral column: heavy axial compression with combined primary strong-axis moment.",
    sectionName: "W360x990",
    sectionType: "W",
    Cf: 12000.0,
    Mfx: 500.0,
    Mfy: 100.0,
    Lx: 3.5,
    Ly: 3.5,
    kx: 1.0,
    ky: 1.0,
    omega1x: 1.0,
    omega1y: 1.0,
    omega2x: 1.0,
    omega2y: 1.0,
    bracedX: true,
    bracedY: true,
    capAtPhiMp: false,
  },
  {
    id: "BM3",
    name: "BM3: Medium Wide-Flange Column (W310x97, Biaxial Bending)",
    description: "Standard industrial building column (W310x97) under 1500 kN compression and biaxial moments (Mfx=120, Mfy=35 kN·m).",
    sectionName: "W310x97",
    sectionType: "W",
    Cf: 1500.0,
    Mfx: 120.0,
    Mfy: 35.0,
    Lx: 4.0,
    Ly: 4.0,
    kx: 1.0,
    ky: 1.0,
    omega1x: 1.0,
    omega1y: 1.0,
    omega2x: 1.0,
    omega2y: 1.0,
    bracedX: true,
    bracedY: true,
    capAtPhiMp: true,
  },
  {
    id: "BM4",
    name: "BM4: Hollow Structural Section Column (HSS203x203x13)",
    description: "Torsionally stiff tubular column (Class 1 HSS203x203x13) under axial load Cf=1200 kN and lateral wind moment.",
    sectionName: "HSS203x203x13",
    sectionType: "HSS_RECT",
    Cf: 1200.0,
    Mfx: 65.0,
    Mfy: 40.0,
    Lx: 3.6,
    Ly: 3.6,
    kx: 1.0,
    ky: 1.0,
    omega1x: 1.0,
    omega1y: 1.0,
    omega2x: 1.0,
    omega2y: 1.0,
    bracedX: true,
    bracedY: true,
    capAtPhiMp: true,
  },
];

export function SteelBeamColumnWorkspace() {
  const [selectedBenchmark, setSelectedBenchmark] = useState<string>("BM1");
  const [selectedSectionName, setSelectedSectionName] = useState<string>("W360x990");
  const [sectionType, setSectionType] = useState<SteelSectionType>("W");

  const [bracedX, setBracedX] = useState<boolean>(true);
  const [bracedY, setBracedY] = useState<boolean>(true);
  const [capAtPhiMp, setCapAtPhiMp] = useState<boolean>(false);

  // Initial draft states initialized from Benchmark 1 (W360x990)
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>({
    yieldStrengthMPa: "350",
    elasticModulusMPa: "200000",
    shearModulusMPa: "77000",
    compressionParameterN: "1.34",
    phi: "0.9",
    depthMm: "550.0",
    widthMm: "448.0",
    flangeThicknessMm: "115.0",
    webThicknessMm: "71.9",
    areaMm2: "126000",
    Ix10e6Mm4: "5190",
    Sx10e3Mm3: "18900",
    rxMm: "203",
    Zx10e3Mm3: "24300",
    Iy10e6Mm4: "1730",
    Sy10e3Mm3: "7740",
    ryMm: "117",
    Zy10e3Mm3: "12000",
    J10e3Mm4: "469000",
    Cw10e9Mm6: "82000",
    unbracedLengthXM: "2.032",
    unbracedLengthYM: "2.032",
    effectiveLengthFactorKx: "1.0",
    effectiveLengthFactorKy: "1.0",
    omega1X: "1.0",
    omega1Y: "1.0",
    omega2X: "1.0",
    omega2Y: "1.0",
    factoredAxialForceKN: "0.0",
    factoredMomentXKNm: "264.8",
    factoredMomentYKNm: "0.0",
  });

  const updateDraft = (key: ScalarDraftKey, val: string) => {
    setDrafts((prev) => ({ ...prev, [key]: normalizeNumericDraft(val) }));
  };

  const handleSelectSection = (name: string) => {
    setSelectedSectionName(name);
    const sec = CISC_SECTIONS_SUBSET.find((s) => s.name === name);
    if (sec) {
      setSectionType(sec.type);
      setDrafts((prev) => ({
        ...prev,
        depthMm: String(sec.d),
        widthMm: String(sec.b),
        flangeThicknessMm: String(sec.t),
        webThicknessMm: String(sec.w),
        areaMm2: String(sec.A),
        Ix10e6Mm4: String(sec.Ix),
        Sx10e3Mm3: String(sec.Sx),
        rxMm: String(sec.rx),
        Zx10e3Mm3: String(sec.Zx),
        Iy10e6Mm4: String(sec.Iy),
        Sy10e3Mm3: String(sec.Sy),
        ryMm: String(sec.ry),
        Zy10e3Mm3: String(sec.Zy),
        J10e3Mm4: String(sec.J),
        Cw10e9Mm6: String(sec.Cw),
      }));
    }
  };

  const handleSelectBenchmark = (bmId: string) => {
    setSelectedBenchmark(bmId);
    const bm = BENCHMARKS.find((b) => b.id === bmId);
    if (!bm) return;

    handleSelectSection(bm.sectionName);
    setBracedX(bm.bracedX);
    setBracedY(bm.bracedY);
    setCapAtPhiMp(bm.capAtPhiMp);

    setDrafts((prev) => ({
      ...prev,
      unbracedLengthXM: String(bm.Lx),
      unbracedLengthYM: String(bm.Ly),
      effectiveLengthFactorKx: String(bm.kx),
      effectiveLengthFactorKy: String(bm.ky),
      omega1X: String(bm.omega1x),
      omega1Y: String(bm.omega1y),
      omega2X: String(bm.omega2x),
      omega2Y: String(bm.omega2y),
      factoredAxialForceKN: String(bm.Cf),
      factoredMomentXKNm: String(bm.Mfx),
      factoredMomentYKNm: String(bm.Mfy),
    }));
  };

  const parsedInput = useMemo<SteelBeamColumnInput>(() => {
    return {
      sectionName: selectedSectionName,
      sectionType,
      yieldStrengthMPa: parseFloat(drafts.yieldStrengthMPa) || 350,
      elasticModulusMPa: parseFloat(drafts.elasticModulusMPa) || 200000,
      shearModulusMPa: parseFloat(drafts.shearModulusMPa) || 77000,
      compressionParameterN: parseFloat(drafts.compressionParameterN) || 1.34,
      phi: parseFloat(drafts.phi) || 0.90,
      depthMm: parseFloat(drafts.depthMm) || 550,
      widthMm: parseFloat(drafts.widthMm) || 448,
      flangeThicknessMm: parseFloat(drafts.flangeThicknessMm) || 115,
      webThicknessMm: parseFloat(drafts.webThicknessMm) || 71.9,
      areaMm2: parseFloat(drafts.areaMm2) || 126000,
      Ix10e6Mm4: parseFloat(drafts.Ix10e6Mm4) || 5190,
      Sx10e3Mm3: parseFloat(drafts.Sx10e3Mm3) || 18900,
      rxMm: parseFloat(drafts.rxMm) || 203,
      Zx10e3Mm3: parseFloat(drafts.Zx10e3Mm3) || 24300,
      Iy10e6Mm4: parseFloat(drafts.Iy10e6Mm4) || 1730,
      Sy10e3Mm3: parseFloat(drafts.Sy10e3Mm3) || 7740,
      ryMm: parseFloat(drafts.ryMm) || 117,
      Zy10e3Mm3: parseFloat(drafts.Zy10e3Mm3) || 12000,
      J10e3Mm4: parseFloat(drafts.J10e3Mm4) || 469000,
      Cw10e9Mm6: parseFloat(drafts.Cw10e9Mm6) || 82000,
      unbracedLengthXM: parseFloat(drafts.unbracedLengthXM) || 2.032,
      unbracedLengthYM: parseFloat(drafts.unbracedLengthYM) || 2.032,
      effectiveLengthFactorKx: parseFloat(drafts.effectiveLengthFactorKx) || 1.0,
      effectiveLengthFactorKy: parseFloat(drafts.effectiveLengthFactorKy) || 1.0,
      omega1X: parseFloat(drafts.omega1X) || 1.0,
      omega1Y: parseFloat(drafts.omega1Y) || 1.0,
      omega2X: parseFloat(drafts.omega2X) || 1.0,
      omega2Y: parseFloat(drafts.omega2Y) || 1.0,
      bracedX,
      bracedY,
      factoredAxialForceKN: parseFloat(drafts.factoredAxialForceKN) || 0.0,
      factoredMomentXKNm: parseFloat(drafts.factoredMomentXKNm) || 0.0,
      factoredMomentYKNm: parseFloat(drafts.factoredMomentYKNm) || 0.0,
      capAtPhiMp,
    };
  }, [drafts, selectedSectionName, sectionType, bracedX, bracedY, capAtPhiMp]);

  const results = useMemo<SteelBeamColumnResult>(() => {
    return calculateSteelBeamColumn(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Benchmark Presets Selector */}
      <div className={styles.card}>
        <div className={styles.summaryTop}>
          <h2 className={styles.cardTitle}>Verified Engineering Benchmarks &amp; Presets</h2>
          <span className={`${styles.badge} ${styles.badgePass}`}>CSA S16-01 Active</span>
        </div>
        <p className={styles.panelIntro}>
          Select a verified benchmark from the Canadian structural engineering workbook or choose from standard CISC rolled sections.
        </p>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Benchmark Preset</label>
            <select
              className={styles.select}
              value={selectedBenchmark}
              onChange={(e) => handleSelectBenchmark(e.target.value)}
            >
              {BENCHMARKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>CISC Section Preset</label>
            <select
              className={styles.select}
              value={selectedSectionName}
              onChange={(e) => handleSelectSection(e.target.value)}
            >
              {CISC_SECTIONS_SUBSET.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.type})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Input Panels */}
      <div className={styles.panel}>
        <h2 className={styles.cardTitle}>1. Material &amp; Factored Demand Inputs</h2>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Yield Strength Fy (MPa)</label>
            <input
              type="number"
              className={styles.input}
              value={drafts.yieldStrengthMPa}
              onChange={(e) => updateDraft("yieldStrengthMPa", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Elastic Modulus E (MPa)</label>
            <input
              type="number"
              className={styles.input}
              value={drafts.elasticModulusMPa}
              onChange={(e) => updateDraft("elasticModulusMPa", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Resistance Factor &phi;</label>
            <input
              type="number"
              className={styles.input}
              step="0.01"
              value={drafts.phi}
              onChange={(e) => updateDraft("phi", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Column Curve Parameter n</label>
            <input
              type="number"
              className={styles.input}
              step="0.01"
              value={drafts.compressionParameterN}
              onChange={(e) => updateDraft("compressionParameterN", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Factored Axial Force Cf (kN)</label>
            <input
              type="number"
              className={styles.input}
              value={drafts.factoredAxialForceKN}
              onChange={(e) => updateDraft("factoredAxialForceKN", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Factored Moment Mfx (kN·m)</label>
            <input
              type="number"
              className={styles.input}
              value={drafts.factoredMomentXKNm}
              onChange={(e) => updateDraft("factoredMomentXKNm", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Factored Moment Mfy (kN·m)</label>
            <input
              type="number"
              className={styles.input}
              value={drafts.factoredMomentYKNm}
              onChange={(e) => updateDraft("factoredMomentYKNm", e.target.value)}
            />
          </div>
        </div>

        <h2 className={styles.cardTitle} style={{ marginTop: "1.5rem" }}>
          2. Unbraced Spans &amp; Restraint Factors (Clause 13.6 &amp; 13.8)
        </h2>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Strong Axis Unbraced Lx (m)</label>
            <input
              type="number"
              className={styles.input}
              step="0.01"
              value={drafts.unbracedLengthXM}
              onChange={(e) => updateDraft("unbracedLengthXM", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Weak Axis Unbraced Ly (m)</label>
            <input
              type="number"
              className={styles.input}
              step="0.01"
              value={drafts.unbracedLengthYM}
              onChange={(e) => updateDraft("unbracedLengthYM", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Effective Length kx</label>
            <input
              type="number"
              className={styles.input}
              step="0.05"
              value={drafts.effectiveLengthFactorKx}
              onChange={(e) => updateDraft("effectiveLengthFactorKx", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Effective Length ky</label>
            <input
              type="number"
              className={styles.input}
              step="0.05"
              value={drafts.effectiveLengthFactorKy}
              onChange={(e) => updateDraft("effectiveLengthFactorKy", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Moment Factor &omega;1x</label>
            <input
              type="number"
              className={styles.input}
              step="0.05"
              value={drafts.omega1X}
              onChange={(e) => updateDraft("omega1X", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Moment Factor &omega;1y</label>
            <input
              type="number"
              className={styles.input}
              step="0.05"
              value={drafts.omega1Y}
              onChange={(e) => updateDraft("omega1Y", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>LTB Gradient &omega;2x</label>
            <input
              type="number"
              className={styles.input}
              step="0.05"
              value={drafts.omega2X}
              onChange={(e) => updateDraft("omega2X", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Normative &phi;Mp Cap (Cl. 13.6)</label>
            <select
              className={styles.select}
              value={capAtPhiMp ? "true" : "false"}
              onChange={(e) => setCapAtPhiMp(e.target.value === "true")}
            >
              <option value="false">Historical Workbook (Raw S16 Formula)</option>
              <option value="true">Strict CSA S16-01 (Capped at &phi;Mp)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dynamic Interactive SVG Engineering Diagram */}
      <div className={styles.card}>
        <div className={styles.summaryTop}>
          <h2 className={styles.cardTitle}>Dynamic Engineering Cross-Section &amp; Load Visualization</h2>
          <span
            className={
              results.verdict === "PASS"
                ? `${styles.badge} ${styles.badgePass}`
                : `${styles.badge} ${styles.badgeFail}`
            }
          >
            {results.classDescription}
          </span>
        </div>

        <div className={styles.moduleDiagram}>
          <svg viewBox="0 0 800 380" style={{ width: "100%", height: "auto" }}>
            <defs>
              <marker
                id="steelArrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#d32f2f" />
              </marker>
              <marker
                id="blueArrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1565c0" />
              </marker>
              <linearGradient id="steelFlangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#455a64" />
                <stop offset="100%" stopColor="#263238" />
              </linearGradient>
            </defs>

            {/* Background Panel */}
            <rect x="10" y="10" width="780" height="360" rx="8" fill="#f8fafc" stroke="#cfd8dc" strokeWidth="1.5" />

            {/* I-Beam Elevation & Cross-Section (Left Side) */}
            {/* Top Flange */}
            <rect x="80" y="60" width="160" height="35" rx="2" fill="url(#steelFlangeGrad)" stroke="#1a252c" strokeWidth="2" />
            {/* Web */}
            <rect x="145" y="95" width="30" height="150" fill="url(#steelFlangeGrad)" stroke="#1a252c" strokeWidth="2" />
            {/* Bottom Flange */}
            <rect x="80" y="245" width="160" height="35" rx="2" fill="url(#steelFlangeGrad)" stroke="#1a252c" strokeWidth="2" />

            {/* Dimension Lines */}
            {/* Width b */}
            <line x1="80" y1="45" x2="240" y2="45" stroke="#1565c0" strokeWidth="1.5" />
            <line x1="80" y1="40" x2="80" y2="55" stroke="#1565c0" strokeWidth="1.5" />
            <line x1="240" y1="40" x2="240" y2="55" stroke="#1565c0" strokeWidth="1.5" />
            <text x="135" y="38" fontSize="12" fill="#1565c0" fontWeight="bold">
              b = {parsedInput.widthMm} mm
            </text>

            {/* Depth d */}
            <line x1="55" y1="60" x2="55" y2="280" stroke="#1565c0" strokeWidth="1.5" />
            <line x1="50" y1="60" x2="65" y2="60" stroke="#1565c0" strokeWidth="1.5" />
            <line x1="50" y1="280" x2="65" y2="280" stroke="#1565c0" strokeWidth="1.5" />
            <text x="60" y="175" fontSize="12" fill="#1565c0" fontWeight="bold" transform="rotate(-90 60,175)">
              d = {parsedInput.depthMm} mm
            </text>

            {/* Flange thickness t & web w callouts */}
            <text x="250" y="82" fontSize="11" fill="#37474f">
              t = {parsedInput.flangeThicknessMm} mm
            </text>
            <text x="185" y="175" fontSize="11" fill="#37474f">
              w = {parsedInput.webThicknessMm} mm
            </text>

            {/* Centerline Axes */}
            <line x1="160" y1="25" x2="160" y2="310" stroke="#78909c" strokeWidth="1" strokeDasharray="5,4" />
            <line x1="35" y1="170" x2="285" y2="170" stroke="#78909c" strokeWidth="1" strokeDasharray="5,4" />
            <text x="165" y="325" fontSize="11" fill="#546e7a" fontWeight="bold">Y - Y</text>
            <text x="290" y="174" fontSize="11" fill="#546e7a" fontWeight="bold">X - X</text>

            {/* Applied Force Vector Overlay */}
            {/* Axial compression Cf */}
            <line x1="160" y1="10" x2="160" y2="52" stroke="#d32f2f" strokeWidth="3" markerEnd="url(#steelArrow)" />
            <text x="170" y="22" fontSize="12" fill="#d32f2f" fontWeight="bold">
              Cf = {parsedInput.factoredAxialForceKN.toFixed(1)} kN
            </text>

            {/* Strong-axis Moment Arc Mfx */}
            <path d="M 120,130 A 40,40 0 0,0 200,130" fill="none" stroke="#d32f2f" strokeWidth="2.5" markerEnd="url(#steelArrow)" />
            <text x="130" y="115" fontSize="11" fill="#d32f2f" fontWeight="bold">
              Mfx = {parsedInput.factoredMomentXKNm.toFixed(1)} kN·m
            </text>

            {/* Right Side: Interaction Diagram & Engineering Gauge */}
            <rect x="340" y="35" width="430" height="310" rx="6" fill="#ffffff" stroke="#e0e0e0" strokeWidth="1" />
            <text x="360" y="65" fontSize="14" fill="#1e293b" fontWeight="bold">
              CSA S16-01 Interaction Utilization (UR)
            </text>

            {/* Utilization Gauge Bars */}
            {/* Ratio A: Axial */}
            <text x="360" y="100" fontSize="12" fill="#334155" fontWeight="600">
              Ratio A: Axial Compression (Cf / Cr)
            </text>
            <rect x="360" y="110" width="300" height="16" rx="4" fill="#e2e8f0" />
            <rect
              x="360"
              y="110"
              width={Math.min(results.ratioA_compressionOnly * 300, 300)}
              height="16"
              rx="4"
              fill={results.ratioA_compressionOnly <= 1.0 ? "#16a34a" : "#dc2626"}
            />
            <text x="670" y="123" fontSize="12" fill="#0f172a" fontWeight="bold">
              {results.ratioA_compressionOnly.toFixed(3)}
            </text>

            {/* Ratio B: Cross Section */}
            <text x="360" y="150" fontSize="12" fill="#334155" fontWeight="600">
              Ratio B: Cross-Section Strength (Cl. 13.8.2)
            </text>
            <rect x="360" y="160" width="300" height="16" rx="4" fill="#e2e8f0" />
            <rect
              x="360"
              y="160"
              width={Math.min(results.ratioB_crossSectionStrength * 300, 300)}
              height="16"
              rx="4"
              fill={results.ratioB_crossSectionStrength <= 1.0 ? "#16a34a" : "#dc2626"}
            />
            <text x="670" y="173" fontSize="12" fill="#0f172a" fontWeight="bold">
              {results.ratioB_crossSectionStrength.toFixed(3)}
            </text>

            {/* Ratio C: Stability */}
            <text x="360" y="200" fontSize="12" fill="#334155" fontWeight="600">
              Ratio C: Overall Member Stability (Cl. 13.8.3)
            </text>
            <rect x="360" y="210" width="300" height="16" rx="4" fill="#e2e8f0" />
            <rect
              x="360"
              y="210"
              width={Math.min(results.ratioC_memberStability * 300, 300)}
              height="16"
              rx="4"
              fill={results.ratioC_memberStability <= 1.0 ? "#16a34a" : "#dc2626"}
            />
            <text x="670" y="223" fontSize="12" fill="#0f172a" fontWeight="bold">
              {results.ratioC_memberStability.toFixed(3)}
            </text>

            {/* Ratio D: Bending Only */}
            <text x="360" y="250" fontSize="12" fill="#334155" fontWeight="600">
              Ratio D: Pure Bending Interaction
            </text>
            <rect x="360" y="260" width="300" height="16" rx="4" fill="#e2e8f0" />
            <rect
              x="360"
              y="260"
              width={Math.min(results.ratioD_bendingOnly * 300, 300)}
              height="16"
              rx="4"
              fill={results.ratioD_bendingOnly <= 1.0 ? "#16a34a" : "#dc2626"}
            />
            <text x="670" y="273" fontSize="12" fill="#0f172a" fontWeight="bold">
              {results.ratioD_bendingOnly.toFixed(3)}
            </text>

            {/* Governing Verdict Banner */}
            <line x1="360" y1="295" x2="750" y2="295" stroke="#e2e8f0" strokeWidth="1" />
            <text x="360" y="325" fontSize="13" fill="#0f172a" fontWeight="bold">
              Governing Check: {results.governingCheck} &rarr; UR = {results.governingRatio.toFixed(3)}
            </text>
          </svg>
        </div>
      </div>

      {/* Engineering Design Summary Cards */}
      <div className={styles.card}>
        <div className={styles.summaryTop}>
          <h2 className={styles.cardTitle}>3. Engineering Capacity &amp; Stability Summary</h2>
          <span
            className={
              results.verdict === "PASS"
                ? `${styles.badge} ${styles.badgePass}`
                : `${styles.badge} ${styles.badgeFail}`
            }
          >
            {results.verdict} (Governing UR: {results.governingRatio.toFixed(3)})
          </span>
        </div>

        <div className={styles.resultGrid}>
          <div className={styles.resultCard}>
            <label className={styles.label}>Factored Compressive Cr</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.factoredCompressionCrKN.toFixed(1)} kN
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Crx={results.factoredCompressionCrxKN.toFixed(0)}, Cry={results.factoredCompressionCryKN.toFixed(0)} kN
            </span>
          </div>

          <div className={styles.resultCard}>
            <label className={styles.label}>Cross-Section Cr (Cross)</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.crossSectionCompressionCrKN.toFixed(1)} kN
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              &phi;·A·Fy (at &lambda;=0)
            </span>
          </div>

          <div className={styles.resultCard}>
            <label className={styles.label}>Factored Flexural Mrx</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.factoredMomentMrxKNm.toFixed(1)} kN·m
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Mpx={results.plasticMomentMpxKNm.toFixed(0)} kN·m | Mux={results.elasticBucklingMuxKNm.toFixed(0)} kN·m
            </span>
          </div>

          <div className={styles.resultCard}>
            <label className={styles.label}>Factored Flexural Mry</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.factoredMomentMryKNm.toFixed(1)} kN·m
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Mpy={results.plasticMomentMpyKNm.toFixed(0)} kN·m | Muy={results.elasticBucklingMuyKNm.toFixed(0)} kN·m
            </span>
          </div>

          <div className={styles.resultCard}>
            <label className={styles.label}>Governing Slenderness (KL/r)</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.governingSlenderness.toFixed(1)}
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              (KL/r)x={results.slendernessX.toFixed(1)}, (KL/r)y={results.slendernessY.toFixed(1)}
            </span>
          </div>

          <div className={styles.resultCard}>
            <label className={styles.label}>Euler Buckling Cex / Cey</label>
            <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>
              {results.eulerBucklingCexKN.toFixed(0)} / {results.eulerBucklingCeyKN.toFixed(0)} kN
            </div>
            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
              U1x={results.magnificationU1xStab.toFixed(2)}, U1y={results.magnificationU1yStab.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Normative Reference Table */}
      <div className={styles.panel}>
        <h2 className={styles.cardTitle}>4. Detailed CSA S16-01 Interaction Checks (Clause 13.8)</h2>
        <div className={styles.moduleTable}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Clause</th>
                <th>Check Description</th>
                <th>Interaction Formulation</th>
                <th>Capacity / Limit</th>
                <th>Demand Ratio</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>13.3.1</strong></td>
                <td>Axial Compression Only</td>
                <td>Ratio A = Cf / Cr</td>
                <td>Cr = {results.factoredCompressionCrKN.toFixed(1)} kN</td>
                <td>{results.ratioA_compressionOnly.toFixed(4)}</td>
                <td>
                  <span className={results.ratioA_compressionOnly <= 1.0 ? styles.badgePass : styles.badgeFail}>
                    {results.ratioA_compressionOnly <= 1.0 ? "PASS" : "FAIL"}
                  </span>
                </td>
              </tr>
              <tr>
                <td><strong>13.8.2</strong></td>
                <td>Cross-Section Strength</td>
                <td>Ratio B = Cf/Cr_cross + 0.85·U1x·Mfx/Mrx + &beta;·U1y·Mfy/Mry</td>
                <td>Cr_cross = {results.crossSectionCompressionCrKN.toFixed(1)} kN, &beta; = {results.betaCross.toFixed(2)}</td>
                <td>{results.ratioB_crossSectionStrength.toFixed(4)}</td>
                <td>
                  <span className={results.ratioB_crossSectionStrength <= 1.0 ? styles.badgePass : styles.badgeFail}>
                    {results.ratioB_crossSectionStrength <= 1.0 ? "PASS" : "FAIL"}
                  </span>
                </td>
              </tr>
              <tr>
                <td><strong>13.8.3</strong></td>
                <td>Overall Member Stability</td>
                <td>Ratio C = Cf/Cr + 0.85·U1x·Mfx/Mrx + &beta;·U1y·Mfy/Mry</td>
                <td>Cr = {results.factoredCompressionCrKN.toFixed(1)} kN, &beta; = {results.betaStab.toFixed(3)}</td>
                <td>{results.ratioC_memberStability.toFixed(4)}</td>
                <td>
                  <span className={results.ratioC_memberStability <= 1.0 ? styles.badgePass : styles.badgeFail}>
                    {results.ratioC_memberStability <= 1.0 ? "PASS" : "FAIL"}
                  </span>
                </td>
              </tr>
              <tr>
                <td><strong>13.8.1</strong></td>
                <td>Pure Bending Interaction</td>
                <td>Ratio D = Mfx / Mrx + Mfy / Mry</td>
                <td>Mrx = {results.factoredMomentMrxKNm.toFixed(1)} kN·m, Mry = {results.factoredMomentMryKNm.toFixed(1)} kN·m</td>
                <td>{results.ratioD_bendingOnly.toFixed(4)}</td>
                <td>
                  <span className={results.ratioD_bendingOnly <= 1.0 ? styles.badgePass : styles.badgeFail}>
                    {results.ratioD_bendingOnly <= 1.0 ? "PASS" : "FAIL"}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {results.warnings.length > 0 && (
          <div className={`${styles.notice} ${styles.statusWarn}`} style={{ marginTop: "1rem" }}>
            <strong>Engineering Disclosures:</strong>
            <ul>
              {results.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
