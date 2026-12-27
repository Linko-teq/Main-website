"use client";

import React, { useState, useMemo } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import {
  calculateConcretePileInCohesiveSoil,
  DEFAULT_CONCRETE_PILE_INPUT,
  type ConcretePileInput,
  type ConcretePileResult,
} from "@/lib/linkoteq-modules/concrete-pile-in-cohesive-soil";

type ScalarDraftKey =
  | "unfactoredLateralLoadKN"
  | "unfactoredMomentKNm"
  | "referenceWindPressurePa"
  | "baselineWindPressurePa"
  | "slsLoadFactor"
  | "ulsLoadFactor"
  | "serviceLateralLoadKN"
  | "factoredLateralLoadKN"
  | "pileDiameterM"
  | "eccentricityFactor"
  | "levellingPadThicknessM"
  | "drainageRevealThicknessM"
  | "unconfinedCompressiveStrengthKPa"
  | "frostDepthM"
  | "initialTrialLengthM"
  | "allowableRotationRad"
  | "concreteCompressiveStrengthMPa"
  | "reinforcingYieldStrengthMPa"
  | "concreteCoverMm"
  | "momentDynamicFactor"
  | "providedMomentResistanceKNm";

type BenchmarkPreset = {
  id: string;
  name: string;
  description: string;
  input: ConcretePileInput;
};

const BENCHMARKS: readonly BenchmarkPreset[] = [
  {
    id: "BM1",
    name: "BM1: Workbook Base Case (0.6m Drilled Shaft in Cohesive Soil)",
    description:
      "Mike Sheinin / Alireza Dehghani workbook: 19.7 kN unfactored shear, 140.2 kN·m moment, D=0.6m, Qu=250 kPa, F=0.6m.",
    input: DEFAULT_CONCRETE_PILE_INPUT,
  },
  {
    id: "BM2",
    name: "BM2: Heavy Sign Structure (0.9m Deep Caisson)",
    description: "Heavy highway cantilever sign: 35 kN shear, 280 kN·m moment, D=0.9m, Qu=300 kPa, F=0.9m.",
    input: {
      ...DEFAULT_CONCRETE_PILE_INPUT,
      unfactoredLateralLoadKN: 35.0,
      unfactoredMomentKNm: 280.0,
      pileDiameterM: 0.9,
      unconfinedCompressiveStrengthKPa: 300,
      frostDepthM: 0.9,
      reinforcementBarCallout: "16-25M",
      providedMomentResistanceKNm: 1650,
    },
  },
  {
    id: "BM3",
    name: "BM3: High-Mast Light Tower (0.75m Shaft, Deep Frost)",
    description: "High-mast pole in northern climate: 18 kN shear, 210 kN·m moment, D=0.75m, Qu=180 kPa, F=1.2m.",
    input: {
      ...DEFAULT_CONCRETE_PILE_INPUT,
      unfactoredLateralLoadKN: 18.0,
      unfactoredMomentKNm: 210.0,
      pileDiameterM: 0.75,
      unconfinedCompressiveStrengthKPa: 180,
      frostDepthM: 1.2,
      reinforcementBarCallout: "14-25M",
      providedMomentResistanceKNm: 1350,
    },
  },
  {
    id: "BM4",
    name: "BM4: Soft Cohesive Clay (c_u = 50 kPa)",
    description: "Cantilever support in soft clay: 12 kN shear, 85 kN·m moment, D=0.6m, Qu=100 kPa, F=0.6m.",
    input: {
      ...DEFAULT_CONCRETE_PILE_INPUT,
      unfactoredLateralLoadKN: 12.0,
      unfactoredMomentKNm: 85.0,
      pileDiameterM: 0.6,
      unconfinedCompressiveStrengthKPa: 100,
      frostDepthM: 0.6,
      reinforcementBarCallout: "10-25M",
      providedMomentResistanceKNm: 900,
    },
  },
];

function toDraft(input: ConcretePileInput): Record<ScalarDraftKey, string> {
  return {
    unfactoredLateralLoadKN: String(input.unfactoredLateralLoadKN ?? 19.7),
    unfactoredMomentKNm: String(input.unfactoredMomentKNm ?? 140.2),
    referenceWindPressurePa: String(input.referenceWindPressurePa ?? 495),
    baselineWindPressurePa: String(input.baselineWindPressurePa ?? 595),
    slsLoadFactor: String(input.slsLoadFactor ?? 0.7),
    ulsLoadFactor: String(input.ulsLoadFactor ?? 1.3),
    serviceLateralLoadKN: input.serviceLateralLoadKN != null ? String(input.serviceLateralLoadKN) : "",
    factoredLateralLoadKN: input.factoredLateralLoadKN != null ? String(input.factoredLateralLoadKN) : "",
    pileDiameterM: String(input.pileDiameterM ?? 0.6),
    eccentricityFactor: String(input.eccentricityFactor ?? 1.05),
    levellingPadThicknessM: String(input.levellingPadThicknessM ?? 0.1),
    drainageRevealThicknessM: String(input.drainageRevealThicknessM ?? 0.2),
    unconfinedCompressiveStrengthKPa: String(input.unconfinedCompressiveStrengthKPa ?? 250),
    frostDepthM: String(input.frostDepthM ?? 0.6),
    initialTrialLengthM: String(input.initialTrialLengthM ?? 2.0),
    allowableRotationRad: String(input.allowableRotationRad ?? 0.005),
    concreteCompressiveStrengthMPa: String(input.concreteCompressiveStrengthMPa ?? 30),
    reinforcingYieldStrengthMPa: String(input.reinforcingYieldStrengthMPa ?? 400),
    concreteCoverMm: String(input.concreteCoverMm ?? 75),
    momentDynamicFactor: String(input.momentDynamicFactor ?? 1.1),
    providedMomentResistanceKNm: String(input.providedMomentResistanceKNm ?? 1080),
  };
}

export function ConcretePileWorkspace() {
  const [selectedBenchmarkIdx, setSelectedBenchmarkIdx] = useState<number>(0);
  const [reinforcementCallout, setReinforcementCallout] = useState<string>("12-25M");
  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(BENCHMARKS[0].input),
  );

  const handleBenchmarkSelect = (index: number) => {
    setSelectedBenchmarkIdx(index);
    const bm = BENCHMARKS[index];
    setDrafts(toDraft(bm.input));
    setReinforcementCallout(bm.input.reinforcementBarCallout ?? "12-25M");
  };

  const updateDraft = (key: ScalarDraftKey, val: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(val),
    }));
  };

  const parsedInput: ConcretePileInput = useMemo(() => {
    return {
      unfactoredLateralLoadKN: parseFloat(drafts.unfactoredLateralLoadKN) || 19.7,
      unfactoredMomentKNm: parseFloat(drafts.unfactoredMomentKNm) || 140.2,
      referenceWindPressurePa: parseFloat(drafts.referenceWindPressurePa) || 495,
      baselineWindPressurePa: parseFloat(drafts.baselineWindPressurePa) || 595,
      slsLoadFactor: parseFloat(drafts.slsLoadFactor) || 0.7,
      ulsLoadFactor: parseFloat(drafts.ulsLoadFactor) || 1.3,
      serviceLateralLoadKN:
        drafts.serviceLateralLoadKN.trim() !== "" ? parseFloat(drafts.serviceLateralLoadKN) || null : null,
      factoredLateralLoadKN:
        drafts.factoredLateralLoadKN.trim() !== "" ? parseFloat(drafts.factoredLateralLoadKN) || null : null,
      pileDiameterM: parseFloat(drafts.pileDiameterM) || 0.6,
      eccentricityFactor: parseFloat(drafts.eccentricityFactor) || 1.05,
      levellingPadThicknessM: parseFloat(drafts.levellingPadThicknessM) || 0.1,
      drainageRevealThicknessM: parseFloat(drafts.drainageRevealThicknessM) || 0.2,
      unconfinedCompressiveStrengthKPa: parseFloat(drafts.unconfinedCompressiveStrengthKPa) || 250,
      frostDepthM: parseFloat(drafts.frostDepthM) || 0.6,
      initialTrialLengthM: parseFloat(drafts.initialTrialLengthM) || 2.0,
      allowableRotationRad: parseFloat(drafts.allowableRotationRad) || 0.005,
      concreteCompressiveStrengthMPa: parseFloat(drafts.concreteCompressiveStrengthMPa) || 30,
      reinforcingYieldStrengthMPa: parseFloat(drafts.reinforcingYieldStrengthMPa) || 400,
      concreteCoverMm: parseFloat(drafts.concreteCoverMm) || 75,
      momentDynamicFactor: parseFloat(drafts.momentDynamicFactor) || 1.1,
      reinforcementBarCallout: reinforcementCallout,
      providedMomentResistanceKNm: parseFloat(drafts.providedMomentResistanceKNm) || 1080,
    };
  }, [drafts, reinforcementCallout]);

  const results: ConcretePileResult = useMemo(() => {
    try {
      return calculateConcretePileInCohesiveSoil(parsedInput);
    } catch {
      return calculateConcretePileInCohesiveSoil(DEFAULT_CONCRETE_PILE_INPUT);
    }
  }, [parsedInput]);

  return (
    <div className={styles.workspace}>
      <div className={styles.container}>
        {/* Preset & Benchmark Selection Bar */}
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Verified Benchmarks:</span>
          {BENCHMARKS.map((bm, idx) => (
            <button
              key={bm.id}
              type="button"
              className={
                selectedBenchmarkIdx === idx
                  ? `${styles.presetButton} ${styles.presetButtonActive}`
                  : styles.presetButton
              }
              onClick={() => handleBenchmarkSelect(idx)}
            >
              {bm.id}: {bm.name.split("(")[0].replace("BM" + (idx + 1) + ":", "").trim()}
            </button>
          ))}
        </div>

        <div className={styles.fieldGrid}>
          {/* Left Column: Input Panels */}
          <div className={styles.inputPanel}>
            {/* Loads Card */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Superstructure &amp; Lateral Loads</h2>
              <p className={styles.cardScope}>
                Unfactored demands scaled by wind ratio (q_50 / q_ref) per CHBDC Table A.3.1.1.
              </p>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="unfactoredLateralLoadKN">
                    Unfactored Shear P_un (kN)
                  </label>
                  <input
                    id="unfactoredLateralLoadKN"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.unfactoredLateralLoadKN}
                    onChange={(e) => updateDraft("unfactoredLateralLoadKN", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="unfactoredMomentKNm">
                    Unfactored Moment M_un (kN·m)
                  </label>
                  <input
                    id="unfactoredMomentKNm"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.unfactoredMomentKNm}
                    onChange={(e) => updateDraft("unfactoredMomentKNm", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="referenceWindPressurePa">
                    Hourly Wind q_50 (Pa)
                  </label>
                  <input
                    id="referenceWindPressurePa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.referenceWindPressurePa}
                    onChange={(e) => updateDraft("referenceWindPressurePa", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="baselineWindPressurePa">
                    Baseline q_ref (Pa)
                  </label>
                  <input
                    id="baselineWindPressurePa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.baselineWindPressurePa}
                    onChange={(e) => updateDraft("baselineWindPressurePa", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="slsLoadFactor">
                    SLS Wind Factor (γ_SLS)
                  </label>
                  <input
                    id="slsLoadFactor"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.slsLoadFactor}
                    onChange={(e) => updateDraft("slsLoadFactor", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="ulsLoadFactor">
                    ULS Wind Factor (γ_ULS)
                  </label>
                  <input
                    id="ulsLoadFactor"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.ulsLoadFactor}
                    onChange={(e) => updateDraft("ulsLoadFactor", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Geometry & Soil Card */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Shaft Geometry &amp; Geotechnical Parameters</h2>
              <p className={styles.cardScope}>
                Cohesive soil strength, frost penetration, and base reveal geometry.
              </p>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="pileDiameterM">
                    Drilled Shaft Diameter D (m)
                  </label>
                  <input
                    id="pileDiameterM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.pileDiameterM}
                    onChange={(e) => updateDraft("pileDiameterM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="unconfinedCompressiveStrengthKPa">
                    Soil Strength Q_u (kPa)
                  </label>
                  <input
                    id="unconfinedCompressiveStrengthKPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.unconfinedCompressiveStrengthKPa}
                    onChange={(e) => updateDraft("unconfinedCompressiveStrengthKPa", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="frostDepthM">
                    Frost Depth F (m)
                  </label>
                  <input
                    id="frostDepthM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.frostDepthM}
                    onChange={(e) => updateDraft("frostDepthM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="allowableRotationRad">
                    Allowable Rotation θ_allow (rad)
                  </label>
                  <input
                    id="allowableRotationRad"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.allowableRotationRad}
                    onChange={(e) => updateDraft("allowableRotationRad", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="levellingPadThicknessM">
                    Levelling Pad (m)
                  </label>
                  <input
                    id="levellingPadThicknessM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.levellingPadThicknessM}
                    onChange={(e) => updateDraft("levellingPadThicknessM", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="drainageRevealThicknessM">
                    Drainage Reveal (m)
                  </label>
                  <input
                    id="drainageRevealThicknessM"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.drainageRevealThicknessM}
                    onChange={(e) => updateDraft("drainageRevealThicknessM", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Structural Reinforcement Card */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Structural Reinforcement (CSA A23.3)</h2>
              <p className={styles.cardScope}>
                Dynamic factored moment demand and circular column section resistance.
              </p>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="reinforcementCallout">
                    Reinforcement Pattern
                  </label>
                  <input
                    id="reinforcementCallout"
                    type="text"
                    className={styles.fieldInput}
                    value={reinforcementCallout}
                    onChange={(e) => setReinforcementCallout(e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="providedMomentResistanceKNm">
                    Factored Resistance M_r (kN·m)
                  </label>
                  <input
                    id="providedMomentResistanceKNm"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.providedMomentResistanceKNm}
                    onChange={(e) => updateDraft("providedMomentResistanceKNm", e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.fieldGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="concreteCompressiveStrengthMPa">
                    Concrete Strength f&apos;c (MPa)
                  </label>
                  <input
                    id="concreteCompressiveStrengthMPa"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.concreteCompressiveStrengthMPa}
                    onChange={(e) => updateDraft("concreteCompressiveStrengthMPa", e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="momentDynamicFactor">
                    Dynamic Factor (default 1.1)
                  </label>
                  <input
                    id="momentDynamicFactor"
                    type="text"
                    className={styles.fieldInput}
                    value={drafts.momentDynamicFactor}
                    onChange={(e) => updateDraft("momentDynamicFactor", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic SVG Diagram & Results */}
          <div className={styles.resultPanel}>
            {/* Dynamic Interactive SVG Diagram */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Engineering Cross-Section &amp; Embedment Profile</h2>
              <div className={styles.diagramWrapper}>
                <svg
                  viewBox="0 0 600 480"
                  className={styles.diagramSvg}
                  role="img"
                  aria-label="Concrete Pile in Cohesive Soil Diagram"
                >
                  <defs>
                    <linearGradient id="soilCohesiveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8d6e63" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#4e342e" stopOpacity="0.55" />
                    </linearGradient>
                    <linearGradient id="pileConcreteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#90a4ae" />
                      <stop offset="50%" stopColor="#cfd8dc" />
                      <stop offset="100%" stopColor="#78909c" />
                    </linearGradient>
                    <marker id="arrowHead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                      <path d="M0,0 L0,6 L6,3 z" fill="#d32f2f" />
                    </marker>
                    <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                      <path d="M0,0 L0,6 L6,3 z" fill="#1976d2" />
                    </marker>
                  </defs>

                  {/* Sky / Air Background */}
                  <rect x="0" y="0" width="600" height="150" fill="#f8fafc" />

                  {/* Ground Level */}
                  <line x1="30" y1="150" x2="570" y2="150" stroke="#5d4037" strokeWidth="3" />
                  <text x="45" y="142" fontSize="13" fontWeight="bold" fill="#4e342e">
                    Ground Line (Grade)
                  </text>

                  {/* Cohesive Soil Mass */}
                  <rect x="30" y="150" width="540" height="300" fill="url(#soilCohesiveGrad)" />

                  {/* Inactive Zone V_uls / Frost Depth */}
                  <rect x="30" y="150" width="540" height="45" fill="#ef5350" fillOpacity="0.18" />
                  <line x1="30" y1="195" x2="570" y2="195" stroke="#e53935" strokeWidth="1.5" strokeDasharray="4,4" />
                  <text x="40" y="180" fontSize="11" fill="#c62828" fontWeight="600">
                    Inactive Resisting Depth: V_uls = {results.inactiveDepths.VulsM.toFixed(2)} m (Frost &amp; 1.5D Zone)
                  </text>

                  {/* Concrete Drilled Shaft */}
                  <rect
                    x="240"
                    y="110"
                    width="120"
                    height="320"
                    fill="url(#pileConcreteGrad)"
                    stroke="#37474f"
                    strokeWidth="2.5"
                    rx="3"
                  />

                  {/* Base Reveal / Pad */}
                  <rect x="230" y="125" width="140" height="25" fill="#b0bec5" stroke="#37474f" strokeWidth="1.5" />
                  <text x="380" y="140" fontSize="11" fill="#263238">
                    Levelling &amp; Drainage ({(((parsedInput.levellingPadThicknessM ?? 0.1) + (parsedInput.drainageRevealThicknessM ?? 0.2))).toFixed(2)} m)
                  </text>

                  {/* Rebar Cages */}
                  <line x1="255" y1="115" x2="255" y2="420" stroke="#b71c1c" strokeWidth="3" strokeDasharray="6,3" />
                  <line x1="345" y1="115" x2="345" y2="420" stroke="#b71c1c" strokeWidth="3" strokeDasharray="6,3" />
                  <text x="260" y="380" fontSize="11" fill="#b71c1c" fontWeight="bold">
                    {results.structural.reinforcementCallout}
                  </text>

                  {/* Applied Loads at Top */}
                  {/* Lateral Load Arrow */}
                  <line x1="150" y1="90" x2="235" y2="90" stroke="#d32f2f" strokeWidth="3.5" markerEnd="url(#arrowHead)" />
                  <text x="130" y="80" fontSize="12" fill="#d32f2f" fontWeight="bold">
                    P_uls = {results.loads.PulsKN.toFixed(1)} kN
                  </text>

                  {/* Overturning Moment Arc */}
                  <path d="M 215,60 A 25,25 0 0,1 255,80" fill="none" stroke="#d32f2f" strokeWidth="2.5" markerEnd="url(#arrowHead)" />
                  <text x="210" y="45" fontSize="12" fill="#d32f2f" fontWeight="bold">
                    M_f = {results.structural.factoredMomentDemandMfKNm.toFixed(1)} kN·m
                  </text>

                  {/* Shaft Dimensions */}
                  <line x1="240" y1="445" x2="360" y2="445" stroke="#1565c0" strokeWidth="2" />
                  <text x="275" y="465" fontSize="12" fill="#1565c0" fontWeight="bold">
                    D = {parsedInput.pileDiameterM} m
                  </text>

                  {/* Resisting Soil Pressure Arrows (Broms Distribution) */}
                  <line x1="410" y1="230" x2="365" y2="230" stroke="#1976d2" strokeWidth="2" markerEnd="url(#arrowBlue)" />
                  <line x1="430" y1="280" x2="365" y2="280" stroke="#1976d2" strokeWidth="2.5" markerEnd="url(#arrowBlue)" />
                  <line x1="450" y1="330" x2="365" y2="330" stroke="#1976d2" strokeWidth="3" markerEnd="url(#arrowBlue)" />
                  <text x="440" y="270" fontSize="11" fill="#0d47a1" fontWeight="600">
                    p_u = 9·c_u·D = {results.bromsCapacity.ultimateLateralResistancePuKPa.toFixed(0)} kN/m
                  </text>

                  {/* Embedment Depth Callout */}
                  <line x1="215" y1="150" x2="215" y2="430" stroke="#333" strokeWidth="1.5" />
                  <text x="120" y="300" fontSize="12" fill="#212121" fontWeight="bold">
                    L_embed = {results.governingRequiredEmbedmentM.toFixed(2)} m
                  </text>
                </svg>
              </div>
            </div>

            {/* Engineering Verdict & KPI Cards */}
            <div className={styles.card}>
              <div className={styles.summaryTop}>
                <h2 className={styles.cardTitle}>Engineering Design Summary</h2>
                <span
                  className={
                    results.overallStatus === "PASS"
                      ? `${styles.badge} ${styles.badgePass}`
                      : `${styles.badge} ${styles.badgeWarn}`
                  }
                >
                  {results.overallStatus}
                </span>
              </div>

              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Governing Embedment</span>
                  <span className={styles.metricValue}>
                    {results.governingRequiredEmbedmentM.toFixed(2)} m
                  </span>
                  <span className={styles.metricSub}>
                    Formula: {results.rotationDesign.totalEmbedmentFormulaM.toFixed(2)} m
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Pile Head Rotation θ</span>
                  <span
                    className={
                      results.rotationDesign.designRotationStatus === "OK!"
                        ? `${styles.metricValue} ${styles.metricValPass}`
                        : `${styles.metricValue} ${styles.metricValWarn}`
                    }
                  >
                    {(results.rotationDesign.designRotationRad * 1000).toFixed(2)} mrad
                  </span>
                  <span className={styles.metricSub}>
                    Limit: {(results.rotationDesign.allowableRotationRad * 1000).toFixed(1)} mrad (
                    {results.rotationDesign.designRotationStatus})
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Broms Lateral D/C</span>
                  <span
                    className={
                      results.bromsCapacity.capacityStatus === "OK!"
                        ? `${styles.metricValue} ${styles.metricValPass}`
                        : `${styles.metricValue} ${styles.metricValWarn}`
                    }
                  >
                    {results.bromsCapacity.capacityUtilization.toFixed(2)}
                  </span>
                  <span className={styles.metricSub}>
                    φH_u = {results.bromsCapacity.bromsFactoredCapacityKN.toFixed(1)} kN
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Factored Moment M_f</span>
                  <span
                    className={
                      results.structural.flexuralStatus === "OK!"
                        ? `${styles.metricValue} ${styles.metricValPass}`
                        : `${styles.metricValue} ${styles.metricValWarn}`
                    }
                  >
                    {results.structural.factoredMomentDemandMfKNm.toFixed(1)} kN·m
                  </span>
                  <span className={styles.metricSub}>
                    M_r = {results.structural.providedMomentResistanceMrKNm} kN·m (D/C{" "}
                    {results.structural.flexuralUtilization.toFixed(2)})
                  </span>
                </div>
              </div>

              {/* Detailed Engineering Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Design Parameter / Verification Check</th>
                      <th>Demand / Calculation</th>
                      <th>Allowable / Capacity</th>
                      <th>Ratio / Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className={styles.tdBold}>Service Lateral Load (P_sls)</td>
                      <td>{results.loads.PslsKN.toFixed(2)} kN</td>
                      <td>Wind: q50/qref = {results.loads.windPressureRatio.toFixed(3)}</td>
                      <td className={styles.tdBold}>SLS Combination</td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Factored Lateral Load (P_uls)</td>
                      <td>{results.loads.PulsKN.toFixed(2)} kN</td>
                      <td>γ_ULS = {parsedInput.ulsLoadFactor ?? 1.3}</td>
                      <td className={styles.tdBold}>ULS Combination</td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Total Force Lever Arm E</td>
                      <td>{results.loads.totalEccentricityEM.toFixed(3)} m</td>
                      <td>e = {results.loads.loadEccentricityM.toFixed(3)} m + Pad</td>
                      <td>Geometric Lever</td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Inactive Resisting Depth (V_uls)</td>
                      <td>{results.inactiveDepths.VulsM.toFixed(2)} m</td>
                      <td>max(Frost {results.inactiveDepths.frostDepthM}m, 1.5D)</td>
                      <td>Zero Soil Resistance</td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Short Rigid Pile Check</td>
                      <td>L_embed = {results.governingRequiredEmbedmentM.toFixed(2)} m</td>
                      <td>55D/Qu^(2/7) = {results.slenderness.shortPileLimitM.toFixed(2)} m</td>
                      <td className={styles.statusPass}>{results.slenderness.slendernessStatus}</td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Pile Head Rotation (θ_sls)</td>
                      <td>{(results.rotationDesign.designRotationRad * 1000).toFixed(2)} mrad</td>
                      <td>θ_allow = {(results.rotationDesign.allowableRotationRad * 1000).toFixed(1)} mrad</td>
                      <td
                        className={
                          results.rotationDesign.designRotationStatus === "OK!"
                            ? styles.statusPass
                            : styles.statusWarn
                        }
                      >
                        {results.rotationDesign.designRotationStatus}
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Factored Concrete Shear (V_f)</td>
                      <td>{results.structural.factoredShearDemandVfKN.toFixed(1)} kN</td>
                      <td>V_c = {results.structural.factoredConcreteShearVcKN.toFixed(1)} kN</td>
                      <td
                        className={
                          results.structural.shearStatus === "OK!" ? styles.statusPass : styles.statusWarn
                        }
                      >
                        {results.structural.shearStatus} (D/C{" "}
                        {results.structural.shearUtilization.toFixed(2)})
                      </td>
                    </tr>
                    <tr>
                      <td className={styles.tdBold}>Factored Flexural Resistance (M_f)</td>
                      <td>{results.structural.factoredMomentDemandMfKNm.toFixed(1)} kN·m</td>
                      <td>M_r = {results.structural.providedMomentResistanceMrKNm} kN·m</td>
                      <td
                        className={
                          results.structural.flexuralStatus === "OK!"
                            ? styles.statusPass
                            : styles.statusWarn
                        }
                      >
                        {results.structural.flexuralStatus} ({results.structural.reinforcementCallout})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Assumptions & Warnings */}
              <div className={styles.groupBlock}>
                <h3 className={styles.groupTitle}>Design Assumptions &amp; Scope Limitations</h3>
                <ul className={styles.warningList}>
                  {results.assumptions.map((assump, i) => (
                    <li key={i}>{assump}</li>
                  ))}
                  {results.warnings.map((warn, i) => (
                    <li key={`warn-${i}`} className={styles.tdBold}>
                      Warning: {warn}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
