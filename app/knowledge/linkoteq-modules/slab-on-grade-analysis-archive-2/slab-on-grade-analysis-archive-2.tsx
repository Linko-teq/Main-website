"use client";

import React, { useState, useMemo } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import {
  calculateSlabOnGrade,
  DEFAULT_SLAB_ON_GRADE_INPUT,
  STANDARD_VEHICLE_PRESETS,
  type SlabOnGradeInput,
  type SlabOnGradeResult,
  type ConcentratedLoadLocation,
  type StandardVehiclePreset,
} from "@/lib/linkoteq-modules/slab-on-grade-analysis-archive-2";

type ScalarDraftKey =
  | "slabThicknessIn"
  | "concreteStrengthPsi"
  | "concreteUnitWeightPcf"
  | "reinforcingYieldPsi"
  | "subgradeModulusPci"
  | "factorOfSafetyFlexure"
  | "concentratedLoadLbs"
  | "contactAreaSqIn"
  | "dowelDiameterIn"
  | "dowelSpacingIn"
  | "jointWidthIn"
  | "jointSpacingFt"
  | "tempRangeDegF"
  | "frictionFactor"
  | "wallLoadPlf"
  | "uniformLiveLoadPsf";

type BenchmarkPreset = {
  id: string;
  name: string;
  description: string;
  input: SlabOnGradeInput;
};

const BENCHMARKS: readonly BenchmarkPreset[] = [
  {
    id: "BM1",
    name: "BM1: Base Case (Wheel Load P=12.5 kips, t=8\", k=100 pci)",
    description: "Historical GRDSLAB.xls workbook base benchmark for interior concentrated wheel/post load on 8-inch industrial slab.",
    input: {
      ...DEFAULT_SLAB_ON_GRADE_INPUT,
      slabThicknessIn: 8.0,
      concreteStrengthPsi: 5000.0,
      subgradeModulusPci: 100.0,
      factorOfSafetyFlexure: 2.0,
      concentratedLoadLbs: 12500.0,
      contactAreaSqIn: 114.0,
      loadLocation: "interior",
      dowelDiameterIn: 0.75,
      dowelSpacingIn: 12.0,
      jointWidthIn: 0.25,
      jointSpacingFt: 20.0,
      wallLoadPlf: 800.0,
      uniformLiveLoadPsf: 850.0,
    },
  },
  {
    id: "BM2",
    name: "BM2: Continuous Wall Line Load (P=800 lb/ft, t=8\", k=100 pci)",
    description: "Hetényi elastic foundation wall loading on 8-inch slab verifying allowable center (Pc=1040 lb/ft) and edge (Pe=807 lb/ft) capacities.",
    input: {
      ...DEFAULT_SLAB_ON_GRADE_INPUT,
      slabThicknessIn: 8.0,
      concreteStrengthPsi: 4000.0,
      subgradeModulusPci: 100.0,
      wallLoadPlf: 800.0,
    },
  },
  {
    id: "BM3",
    name: "BM3: Stationary Uniform Live Load (wLL=850 psf, t=6\", k=100 pci)",
    description: "Warehouse aisleway uniform storage loading checking US Army TM 5-809-12 and PCA IS195.01D allowable capacities.",
    input: {
      ...DEFAULT_SLAB_ON_GRADE_INPUT,
      slabThicknessIn: 6.0,
      concreteStrengthPsi: 4000.0,
      subgradeModulusPci: 100.0,
      factorOfSafetyFlexure: 2.0,
      uniformLiveLoadPsf: 850.0,
    },
  },
  {
    id: "BM4",
    name: "BM4: AASHTO H-20 Heavy Vehicle (16-kip wheel, 160 sq.in.)",
    description: "Standard interstate highway truck wheel footprint checking interior slab flexure and punching shear.",
    input: {
      ...DEFAULT_SLAB_ON_GRADE_INPUT,
      slabThicknessIn: 9.0,
      concreteStrengthPsi: 4500.0,
      subgradeModulusPci: 150.0,
      concentratedLoadLbs: 16000.0,
      contactAreaSqIn: 160.0,
      loadLocation: "interior",
    },
  },
  {
    id: "BM5",
    name: "BM5: Corner Wheel Load Condition (P=10 kips, Ac=100 sq.in.)",
    description: "Slab corner load checking severe corner tensile stresses and reduced allowable bearing capacity (2.1*MR).",
    input: {
      ...DEFAULT_SLAB_ON_GRADE_INPUT,
      slabThicknessIn: 8.0,
      concreteStrengthPsi: 4000.0,
      subgradeModulusPci: 100.0,
      concentratedLoadLbs: 10000.0,
      contactAreaSqIn: 100.0,
      loadLocation: "corner",
    },
  },
];

export function SlabOnGradeWorkspace() {
  const [activeBenchmark, setActiveBenchmark] = useState<string>("BM1");
  const [loadLocation, setLoadLocation] = useState<ConcentratedLoadLocation>("interior");

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>({
    slabThicknessIn: "8.0",
    concreteStrengthPsi: "5000",
    concreteUnitWeightPcf: "150",
    reinforcingYieldPsi: "60000",
    subgradeModulusPci: "100",
    factorOfSafetyFlexure: "2.0",
    concentratedLoadLbs: "12500",
    contactAreaSqIn: "114",
    dowelDiameterIn: "0.75",
    dowelSpacingIn: "12",
    jointWidthIn: "0.25",
    jointSpacingFt: "20",
    tempRangeDegF: "50",
    frictionFactor: "1.5",
    wallLoadPlf: "800",
    uniformLiveLoadPsf: "850",
  });

  const handleDraftChange = (key: ScalarDraftKey, raw: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const applyBenchmark = (bm: BenchmarkPreset) => {
    setActiveBenchmark(bm.id);
    setLoadLocation(bm.input.loadLocation);
    setDrafts({
      slabThicknessIn: String(bm.input.slabThicknessIn),
      concreteStrengthPsi: String(bm.input.concreteStrengthPsi),
      concreteUnitWeightPcf: String(bm.input.concreteUnitWeightPcf),
      reinforcingYieldPsi: String(bm.input.reinforcingYieldPsi),
      subgradeModulusPci: String(bm.input.subgradeModulusPci),
      factorOfSafetyFlexure: String(bm.input.factorOfSafetyFlexure),
      concentratedLoadLbs: String(bm.input.concentratedLoadLbs),
      contactAreaSqIn: String(bm.input.contactAreaSqIn),
      dowelDiameterIn: String(bm.input.dowelDiameterIn),
      dowelSpacingIn: String(bm.input.dowelSpacingIn),
      jointWidthIn: String(bm.input.jointWidthIn),
      jointSpacingFt: String(bm.input.jointSpacingFt),
      tempRangeDegF: String(bm.input.tempRangeDegF),
      frictionFactor: String(bm.input.frictionFactor),
      wallLoadPlf: String(bm.input.wallLoadPlf),
      uniformLiveLoadPsf: String(bm.input.uniformLiveLoadPsf),
    });
  };

  const applyVehiclePreset = (preset: StandardVehiclePreset) => {
    setDrafts((prev) => ({
      ...prev,
      concentratedLoadLbs: String(preset.wheelLoadLbs),
      contactAreaSqIn: String(preset.contactAreaSqIn),
    }));
  };

  const parsedInput: SlabOnGradeInput = useMemo(() => {
    return {
      slabThicknessIn: parseFloat(drafts.slabThicknessIn) || DEFAULT_SLAB_ON_GRADE_INPUT.slabThicknessIn,
      concreteStrengthPsi: parseFloat(drafts.concreteStrengthPsi) || DEFAULT_SLAB_ON_GRADE_INPUT.concreteStrengthPsi,
      concreteUnitWeightPcf: parseFloat(drafts.concreteUnitWeightPcf) || DEFAULT_SLAB_ON_GRADE_INPUT.concreteUnitWeightPcf,
      reinforcingYieldPsi: parseFloat(drafts.reinforcingYieldPsi) || DEFAULT_SLAB_ON_GRADE_INPUT.reinforcingYieldPsi,
      subgradeModulusPci: parseFloat(drafts.subgradeModulusPci) || DEFAULT_SLAB_ON_GRADE_INPUT.subgradeModulusPci,
      factorOfSafetyFlexure: parseFloat(drafts.factorOfSafetyFlexure) || DEFAULT_SLAB_ON_GRADE_INPUT.factorOfSafetyFlexure,
      concentratedLoadLbs: parseFloat(drafts.concentratedLoadLbs) || DEFAULT_SLAB_ON_GRADE_INPUT.concentratedLoadLbs,
      contactAreaSqIn: parseFloat(drafts.contactAreaSqIn) || DEFAULT_SLAB_ON_GRADE_INPUT.contactAreaSqIn,
      loadLocation,
      dowelDiameterIn: parseFloat(drafts.dowelDiameterIn) || DEFAULT_SLAB_ON_GRADE_INPUT.dowelDiameterIn,
      dowelSpacingIn: parseFloat(drafts.dowelSpacingIn) || DEFAULT_SLAB_ON_GRADE_INPUT.dowelSpacingIn,
      jointWidthIn: parseFloat(drafts.jointWidthIn) || DEFAULT_SLAB_ON_GRADE_INPUT.jointWidthIn,
      jointSpacingFt: parseFloat(drafts.jointSpacingFt) || DEFAULT_SLAB_ON_GRADE_INPUT.jointSpacingFt,
      tempRangeDegF: parseFloat(drafts.tempRangeDegF) || DEFAULT_SLAB_ON_GRADE_INPUT.tempRangeDegF,
      frictionFactor: parseFloat(drafts.frictionFactor) || DEFAULT_SLAB_ON_GRADE_INPUT.frictionFactor,
      wallLoadPlf: parseFloat(drafts.wallLoadPlf) || DEFAULT_SLAB_ON_GRADE_INPUT.wallLoadPlf,
      uniformLiveLoadPsf: parseFloat(drafts.uniformLiveLoadPsf) || DEFAULT_SLAB_ON_GRADE_INPUT.uniformLiveLoadPsf,
    };
  }, [drafts, loadLocation]);

  const calculation = useMemo<{ result: SlabOnGradeResult | null; error: string | null }>(() => {
    try {
      const res = calculateSlabOnGrade(parsedInput);
      return { result: res, error: null };
    } catch (err: unknown) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation error",
      };
    }
  }, [parsedInput]);

  const results = calculation.result;

  return (
    <div className={styles.container}>
      {/* Benchmark Presets Bar */}
      <div className={styles.card}>
        <div className={styles.summaryTop}>
          <h2 className={styles.cardTitle}>Workbook Verification Benchmarks &amp; Presets</h2>
          <span className={styles.badge}>GRDSLAB.xls Parity</span>
        </div>
        <p className={styles.panelIntro}>
          Select verified benchmark configurations from the historical <code>GRDSLAB.xls</code> concrete slab on grade design workbook to reproduce exact analytical stresses and capacities.
        </p>
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Engineering Benchmarks:</span>
          {BENCHMARKS.map((bm) => (
            <button
              key={bm.id}
              type="button"
              className={activeBenchmark === bm.id ? styles.presetButtonActive : styles.presetButton}
              onClick={() => applyBenchmark(bm)}
            >
              {bm.name}
            </button>
          ))}
        </div>
      </div>

      {/* Input Parameters Section */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Slab Geometry &amp; Geotechnical Parameters</h2>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Slab Thickness t (in.)</label>
            <input
              type="number"
              step="0.25"
              className={styles.input}
              value={drafts.slabThicknessIn}
              onChange={(e) => handleDraftChange("slabThicknessIn", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Concrete Compressive f&apos;c (psi)</label>
            <input
              type="number"
              step="250"
              className={styles.input}
              value={drafts.concreteStrengthPsi}
              onChange={(e) => handleDraftChange("concreteStrengthPsi", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Subgrade Modulus k (pci)</label>
            <input
              type="number"
              step="10"
              className={styles.input}
              value={drafts.subgradeModulusPci}
              onChange={(e) => handleDraftChange("subgradeModulusPci", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Factor of Safety FS (Flexure)</label>
            <input
              type="number"
              step="0.1"
              className={styles.input}
              value={drafts.factorOfSafetyFlexure}
              onChange={(e) => handleDraftChange("factorOfSafetyFlexure", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Concrete Unit Weight wc (pcf)</label>
            <input
              type="number"
              step="1"
              className={styles.input}
              value={drafts.concreteUnitWeightPcf}
              onChange={(e) => handleDraftChange("concreteUnitWeightPcf", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Reinforcing Yield fy (psi)</label>
            <input
              type="number"
              step="5000"
              className={styles.input}
              value={drafts.reinforcingYieldPsi}
              onChange={(e) => handleDraftChange("reinforcingYieldPsi", e.target.value)}
            />
          </div>
        </div>

        <h2 className={styles.cardTitle} style={{ marginTop: "1.5rem" }}>
          Case 1: Concentrated Wheel / Post Load &amp; Vehicle Presets
        </h2>
        <div className={styles.presetBar} style={{ marginBottom: "1rem" }}>
          <span className={styles.presetLabel}>
            Standard Vehicle Footprints:
          </span>
          {STANDARD_VEHICLE_PRESETS.map((vp) => (
            <button
              key={vp.id}
              type="button"
              className={styles.presetButton}
              onClick={() => applyVehiclePreset(vp)}
              title={vp.description}
            >
              {vp.name}
            </button>
          ))}
        </div>

        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Concentrated Wheel Load P (lbs)</label>
            <input
              type="number"
              step="500"
              className={styles.input}
              value={drafts.concentratedLoadLbs}
              onChange={(e) => handleDraftChange("concentratedLoadLbs", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Tire Contact Area Ac (in.²)</label>
            <input
              type="number"
              step="5"
              className={styles.input}
              value={drafts.contactAreaSqIn}
              onChange={(e) => handleDraftChange("contactAreaSqIn", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Load Location Condition</label>
            <select
              className={styles.select}
              value={loadLocation}
              onChange={(e) => setLoadLocation(e.target.value as ConcentratedLoadLocation)}
            >
              <option value="interior">Interior Slab Condition (Westergaard)</option>
              <option value="edge_circular">Free Edge (Circular Area)</option>
              <option value="edge_semicircular">Free Edge (Semi-Circular Area)</option>
              <option value="corner">Slab Corner Condition</option>
            </select>
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Joint Spacing L (ft)</label>
            <input
              type="number"
              step="1"
              className={styles.input}
              value={drafts.jointSpacingFt}
              onChange={(e) => handleDraftChange("jointSpacingFt", e.target.value)}
            />
          </div>
        </div>

        <h2 className={styles.cardTitle} style={{ marginTop: "1.5rem" }}>
          Joint Dowel Bar Load Transfer Details
        </h2>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Dowel Bar Diameter db (in.)</label>
            <input
              type="number"
              step="0.125"
              className={styles.input}
              value={drafts.dowelDiameterIn}
              onChange={(e) => handleDraftChange("dowelDiameterIn", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Dowel Spacing s (in.)</label>
            <input
              type="number"
              step="1"
              className={styles.input}
              value={drafts.dowelSpacingIn}
              onChange={(e) => handleDraftChange("dowelSpacingIn", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Joint Gap Width z (in.)</label>
            <input
              type="number"
              step="0.05"
              className={styles.input}
              value={drafts.jointWidthIn}
              onChange={(e) => handleDraftChange("jointWidthIn", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Subgrade Drag Friction F</label>
            <input
              type="number"
              step="0.1"
              className={styles.input}
              value={drafts.frictionFactor}
              onChange={(e) => handleDraftChange("frictionFactor", e.target.value)}
            />
          </div>
        </div>

        <h2 className={styles.cardTitle} style={{ marginTop: "1.5rem" }}>
          Case 2 &amp; Case 3: Continuous Wall &amp; Uniform Storage Demands
        </h2>
        <div className={styles.inputGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Continuous Wall Line Load (lb/ft)</label>
            <input
              type="number"
              step="50"
              className={styles.input}
              value={drafts.wallLoadPlf}
              onChange={(e) => handleDraftChange("wallLoadPlf", e.target.value)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Stationary Uniform Storage Live Load (psf)</label>
            <input
              type="number"
              step="50"
              className={styles.input}
              value={drafts.uniformLiveLoadPsf}
              onChange={(e) => handleDraftChange("uniformLiveLoadPsf", e.target.value)}
            />
          </div>
        </div>
      </div>

      {calculation.error && (
        <div className={`${styles.notice} ${styles.statusWarn}`}>
          <strong>Input Validation Notice:</strong>
          <p>{calculation.error}</p>
        </div>
      )}

      {/* Dynamic Interactive SVG Engineering Diagram */}
      {results && (
        <div className={styles.card}>
          <div className={styles.summaryTop}>
            <h2 className={styles.cardTitle}>Dynamic Slab-on-Grade Stress &amp; Foundation Profile</h2>
            <span
              className={
                results.overallVerdict === "PASS"
                  ? `${styles.badge} ${styles.badgePass}`
                  : `${styles.badge} ${styles.badgeFail}`
              }
            >
              Governing Ratio: {results.governingRatio.toFixed(3)} [{results.overallVerdict}]
            </span>
          </div>

          <div className={styles.diagramSvg}>
            <svg viewBox="0 0 820 380" style={{ width: "100%", height: "auto" }}>
              <defs>
                <marker
                  id="redArrow"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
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
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
                </marker>
                <linearGradient id="concGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#94a3b8" />
                  <stop offset="40%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
                <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
              </defs>

              {/* Background Plate */}
              <rect x="10" y="10" width="800" height="360" rx="8" fill="#f8fafc" stroke="#cfd8dc" strokeWidth="1.5" />

              {/* Concrete Slab Body */}
              <rect x="40" y="120" width="740" height="90" rx="3" fill="url(#concGrad)" stroke="#334155" strokeWidth="2" />
              <text x="50" y="142" fontSize="12" fill="#ffffff" fontWeight="bold">
                Concrete Slab-on-Grade: t = {parsedInput.slabThicknessIn.toFixed(1)}&quot; (f&apos;c = {parsedInput.concreteStrengthPsi} psi)
              </text>

              {/* Slab Thickness Dimension Callout */}
              <line x1="28" y1="120" x2="28" y2="210" stroke="#0284c7" strokeWidth="1.5" />
              <line x1="22" y1="120" x2="34" y2="120" stroke="#0284c7" strokeWidth="1.5" />
              <line x1="22" y1="210" x2="34" y2="210" stroke="#0284c7" strokeWidth="1.5" />
              <text x="24" y="170" fontSize="11" fill="#0284c7" fontWeight="bold" textAnchor="end">
                {parsedInput.slabThicknessIn}&quot;
              </text>

              {/* Wheel Load Vector */}
              <line x1="240" y1="40" x2="240" y2="114" stroke="#ef4444" strokeWidth="3.5" markerEnd="url(#redArrow)" />
              <rect x="200" y="117" width="80" height="6" fill="#ef4444" />
              <text x="240" y="32" fontSize="12" fill="#ef4444" fontWeight="bold" textAnchor="middle">
                P = {parsedInput.concentratedLoadLbs.toLocaleString()} lbs ({loadLocation})
              </text>
              <text x="240" y="110" fontSize="10" fill="#b91c1c" textAnchor="middle">
                Ac = {parsedInput.contactAreaSqIn} in.² (a = {results.effectiveLoadRadiusAIn.toFixed(2)}&quot;)
              </text>

              {/* Contraction Joint & Dowel Bar */}
              <line x1="530" y1="120" x2="530" y2="210" stroke="#0f172a" strokeWidth="3" strokeDasharray="5 3" />
              <rect x="470" y="160" width="120" height="10" rx="4" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
              <text x="530" y="152" fontSize="11" fill="#0284c7" fontWeight="bold" textAnchor="middle">
                Smooth Dowel: {parsedInput.dowelDiameterIn}&quot; @ {parsedInput.dowelSpacingIn}&quot; o.c.
              </text>
              <text x="530" y="185" fontSize="10" fill="#0369a1" textAnchor="middle">
                Gap z = {parsedInput.jointWidthIn}&quot; | Le = {results.applicableDistanceLeIn.toFixed(1)}&quot;
              </text>

              {/* Subgrade Springs & Soil Representation */}
              <rect x="40" y="210" width="740" height="70" fill="url(#soilGrad)" stroke="#334155" strokeWidth="1" />
              <path
                d="M 60 210 L 65 225 L 55 240 L 65 255 L 60 265 M 120 210 L 125 225 L 115 240 L 125 255 L 120 265 M 180 210 L 185 225 L 175 240 L 185 255 L 180 265 M 240 210 L 245 225 L 235 240 L 245 255 L 240 265 M 300 210 L 305 225 L 295 240 L 305 255 L 300 265 M 360 210 L 365 225 L 355 240 L 365 255 L 360 265 M 420 210 L 425 225 L 415 240 L 425 255 L 420 265 M 480 210 L 485 225 L 475 240 L 485 255 L 480 265 M 540 210 L 545 225 L 535 240 L 545 255 L 540 265 M 600 210 L 605 225 L 595 240 L 605 255 L 600 265 M 660 210 L 665 225 L 655 240 L 665 255 L 660 265 M 720 210 L 725 225 L 715 240 L 725 255 L 720 265"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.5"
              />
              <text x="410" y="295" fontSize="11" fill="#475569" fontWeight="bold" textAnchor="middle">
                Westergaard Soil Reaction: k = {parsedInput.subgradeModulusPci} pci | Relative Stiffness Lr = {results.radiusOfStiffnessLrIn.toFixed(2)}&quot;
              </text>

              {/* Diagnostic Live Badges at Bottom */}
              <rect x="40" y="315" width="230" height="42" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <text x="50" y="332" fontSize="11" fill="#1e293b" fontWeight="bold">
                Flexure: {results.actualFlexuralStressPsi.toFixed(1)} / {results.allowableFlexuralStressPsi.toFixed(1)} psi
              </text>
              <text x="50" y="348" fontSize="10" fill={results.flexuralVerdict === "PASS" ? "#16a34a" : "#dc2626"} fontWeight="bold">
                Ratio: {results.flexuralRatio.toFixed(3)} [{results.flexuralVerdict}]
              </text>

              <rect x="290" y="315" width="230" height="42" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <text x="300" y="332" fontSize="11" fill="#1e293b" fontWeight="bold">
                Punching: {results.actualPunchingShearPsi.toFixed(1)} / {results.allowablePunchingShearPsi.toFixed(1)} psi
              </text>
              <text x="300" y="348" fontSize="10" fill={results.punchingShearVerdict === "PASS" ? "#16a34a" : "#dc2626"} fontWeight="bold">
                Ratio: {results.punchingShearRatio.toFixed(3)} [{results.punchingShearVerdict}]
              </text>

              <rect x="540" y="315" width="240" height="42" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <text x="550" y="332" fontSize="11" fill="#1e293b" fontWeight="bold">
                Dowel Bearing: {results.actualDowelBearingPsi.toFixed(0)} / {results.allowableDowelBearingPsi.toFixed(0)} psi
              </text>
              <text x="550" y="348" fontSize="10" fill={results.dowelBearingVerdict === "PASS" ? "#16a34a" : "#dc2626"} fontWeight="bold">
                Ratio: {results.dowelBearingRatio.toFixed(3)} [{results.dowelBearingVerdict}]
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* Engineering Calculation Results Tables */}
      {results && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Limit-States Evaluation &amp; Compliance Checks</h2>

          <div className={styles.tableWrapper}>
            <table className={styles.moduleTable}>
              <thead>
                <tr>
                  <th>Check / Standard Reference</th>
                  <th>Design Limit State Description</th>
                  <th>Governing Formulation</th>
                  <th>Demand vs. Capacity</th>
                  <th>Utilization Ratio</th>
                  <th>Verdict</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>PCA IS195.01D / Westergaard</strong></td>
                  <td>Concrete Slab Flexural Tension (Interior)</td>
                  <td>fb = [3P(1+m)/(2πt²)]·[ln(Lr/b)+0.6159] ≤ MR/FS</td>
                  <td>{results.actualFlexuralStressPsi.toFixed(1)} psi vs. {results.allowableFlexuralStressPsi.toFixed(1)} psi</td>
                  <td>{results.flexuralRatio.toFixed(4)}</td>
                  <td>
                    <span className={results.flexuralVerdict === "PASS" ? styles.badgePass : styles.badgeFail}>
                      {results.flexuralVerdict}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>ACI 360R-10 §6.3</strong></td>
                  <td>Surface Concrete Bearing Stress</td>
                  <td>fp = P / Ac ≤ 4.2·MR (interior) or 2.1·MR (edge)</td>
                  <td>{results.actualBearingStressPsi.toFixed(1)} psi vs. {results.allowableBearingStressPsi.toFixed(1)} psi</td>
                  <td>{results.bearingRatio.toFixed(4)}</td>
                  <td>
                    <span className={results.bearingVerdict === "PASS" ? styles.badgePass : styles.badgeFail}>
                      {results.bearingVerdict}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>ACI 360R / PCA IS195.01D</strong></td>
                  <td>Two-Way Punching Shear Stress</td>
                  <td>fv = P / [t·(bo + 4t)] ≤ 0.27·MR</td>
                  <td>{results.actualPunchingShearPsi.toFixed(1)} psi vs. {results.allowablePunchingShearPsi.toFixed(1)} psi</td>
                  <td>{results.punchingShearRatio.toFixed(4)}</td>
                  <td>
                    <span className={results.punchingShearVerdict === "PASS" ? styles.badgePass : styles.badgeFail}>
                      {results.punchingShearVerdict}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>ACI 360R-06 §5.3 / Friberg</strong></td>
                  <td>Dowel Concrete Bearing Stress at Joint</td>
                  <td>fd = kc·[Pc(2+βz)/(4β³EbIb)] ≤ (4-db)/3·f&apos;c</td>
                  <td>{results.actualDowelBearingPsi.toFixed(1)} psi vs. {results.allowableDowelBearingPsi.toFixed(1)} psi</td>
                  <td>{results.dowelBearingRatio.toFixed(4)}</td>
                  <td>
                    <span className={results.dowelBearingVerdict === "PASS" ? styles.badgePass : styles.badgeFail}>
                      {results.dowelBearingVerdict}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>ACI 360R Subgrade Drag</strong></td>
                  <td>Shrinkage &amp; Temperature Reinforcing</td>
                  <td>As = F·L·W / (2·fs) (0.75·fy)</td>
                  <td>Required As = {results.requiredAsSqInPerFt.toFixed(4)} in.²/ft (W = {results.slabWeightPsf.toFixed(1)} psf)</td>
                  <td>—</td>
                  <td>
                    <span className={styles.badgePass}>INFO</span>
                  </td>
                </tr>
                <tr>
                  <td><strong>US Army TM 5-809-12 / Hetényi</strong></td>
                  <td>Continuous Wall Load (Center Condition)</td>
                  <td>Pc = 4·Fb·S·λ on elastic subgrade</td>
                  <td>{parsedInput.wallLoadPlf.toFixed(0)} lb/ft vs. {results.allowableWallLoadCenterPlf.toFixed(0)} lb/ft</td>
                  <td>{results.wallLoadRatioCenter.toFixed(4)}</td>
                  <td>
                    <span className={results.wallLoadRatioCenter <= 1.0 ? styles.badgePass : styles.badgeFail}>
                      {results.wallLoadRatioCenter <= 1.0 ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>US Army TM 5-809-12 / Hetényi</strong></td>
                  <td>Continuous Wall Load (Free Edge Condition)</td>
                  <td>Pe = Fb·S·λ / Blx (Blx = 0.3224)</td>
                  <td>{parsedInput.wallLoadPlf.toFixed(0)} lb/ft vs. {results.allowableWallLoadEdgePlf.toFixed(0)} lb/ft</td>
                  <td>{results.wallLoadRatioEdge.toFixed(4)}</td>
                  <td>
                    <span className={results.wallLoadRatioEdge <= 1.0 ? styles.badgePass : styles.badgeFail}>
                      {results.wallLoadRatioEdge <= 1.0 ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>US Army TM 5-809-12 Chap. 15</strong></td>
                  <td>Uniform Live Load Ref 1 (Military Standard)</td>
                  <td>wLL(allow) = 257.876·Fb·√(k·t/Ec)</td>
                  <td>{parsedInput.uniformLiveLoadPsf.toFixed(0)} psf vs. {results.allowableUniformLoadRef1Psf.toFixed(0)} psf</td>
                  <td>{results.uniformLoadRatioRef1.toFixed(4)}</td>
                  <td>
                    <span className={results.uniformLoadRatioRef1 <= 1.0 ? styles.badgePass : styles.badgeFail}>
                      {results.uniformLoadRatioRef1 <= 1.0 ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td><strong>Packard / PCA IS195.01D</strong></td>
                  <td>Uniform Live Load Ref 2 (PCA Floor Slabs)</td>
                  <td>wLL(allow) = 0.123·Fb·√(k·t)</td>
                  <td>{parsedInput.uniformLiveLoadPsf.toFixed(0)} psf vs. {results.allowableUniformLoadRef2Psf.toFixed(0)} psf</td>
                  <td>{results.uniformLoadRatioRef2.toFixed(4)}</td>
                  <td>
                    <span className={results.uniformLoadRatioRef2 <= 1.0 ? styles.badgePass : styles.badgeFail}>
                      {results.uniformLoadRatioRef2 <= 1.0 ? "PASS" : "FAIL"}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {results.warnings.length > 0 && (
            <div className={`${styles.notice} ${styles.statusWarn}`} style={{ marginTop: "1.25rem" }}>
              <strong>Engineering Disclosures &amp; Design Notes:</strong>
              <ul>
                {results.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
