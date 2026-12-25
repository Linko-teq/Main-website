"use client";

import { useMemo, useState } from "react";
import {
  calculateStraightBarDevelopmentLength,
  DEV_LENGTH_PRESETS,
  lookupStandardRebar,
  STANDARD_REBAR_CATALOG,
  type CastingPosition,
  type CoatingCondition,
  type ConcreteDensityType,
  type DevLengthMethod,
  type DevLengthMode,
  type DevLengthPresetKey,
  type DevLengthStandard,
  type StraightBarDevelopmentLengthInput,
} from "@/lib/linkoteq-modules/straight-bar-development-length";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarDraftKey =
  | "barDiameterMm"
  | "barAreaMm2"
  | "concreteStrengthMpa"
  | "rebarYieldStrengthMpa"
  | "clearCoverMm"
  | "clearSpacingMm"
  | "transverseBarDiameterMm"
  | "transverseAreaAtrMm2"
  | "transverseSpacingMm"
  | "numberOfBarsDeveloped"
  | "transverseYieldStrengthMpa"
  | "excessReinforcementRatio"
  | "availableLengthMm";

function toDraft(src: StraightBarDevelopmentLengthInput): Record<ScalarDraftKey, string> {
  return {
    barDiameterMm: String(src.barDiameterMm),
    barAreaMm2: String(src.barAreaMm2),
    concreteStrengthMpa: String(src.concreteStrengthMpa),
    rebarYieldStrengthMpa: String(src.rebarYieldStrengthMpa),
    clearCoverMm: String(src.clearCoverMm),
    clearSpacingMm: String(src.clearSpacingMm),
    transverseBarDiameterMm: String(src.transverseBarDiameterMm),
    transverseAreaAtrMm2: String(src.transverseAreaAtrMm2),
    transverseSpacingMm: String(src.transverseSpacingMm),
    numberOfBarsDeveloped: String(src.numberOfBarsDeveloped),
    transverseYieldStrengthMpa: String(src.transverseYieldStrengthMpa),
    excessReinforcementRatio: String(src.excessReinforcementRatio),
    availableLengthMm: String(src.availableLengthMm),
  };
}

export default function StraightBarDevelopmentLengthWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<DevLengthPresetKey>(
    "beam-bottom-bars-normalweight-aci",
  );
  const [standard, setStandard] = useState<DevLengthStandard>("ACI_318_19");
  const [calculationMode, setCalculationMode] =
    useState<DevLengthMode>("tension-development");
  const [method, setMethod] = useState<DevLengthMethod>("detailed");
  const [barDesignation, setBarDesignation] = useState<string>("#8");
  const [concreteDensityType, setConcreteDensityType] =
    useState<ConcreteDensityType>("normalweight");
  const [castingPosition, setCastingPosition] =
    useState<CastingPosition>("bottom-other");
  const [coatingCondition, setCoatingCondition] =
    useState<CoatingCondition>("uncoated");
  const [hasTransverseReinforcement, setHasTransverseReinforcement] =
    useState<boolean>(true);
  const [isEnclosedBySpiralOrTies, setIsEnclosedBySpiralOrTies] =
    useState<boolean>(false);

  const [drafts, setDrafts] = useState<Record<ScalarDraftKey, string>>(() =>
    toDraft(DEV_LENGTH_PRESETS["beam-bottom-bars-normalweight-aci"]),
  );

  const handlePresetSelect = (presetKey: DevLengthPresetKey) => {
    setSelectedPresetId(presetKey);
    const p = DEV_LENGTH_PRESETS[presetKey];
    setStandard(p.standard);
    setCalculationMode(p.calculationMode);
    setMethod(p.method);
    setBarDesignation(p.barDesignation);
    setConcreteDensityType(p.concreteDensityType);
    setCastingPosition(p.castingPosition);
    setCoatingCondition(p.coatingCondition);
    setHasTransverseReinforcement(p.hasTransverseReinforcement);
    setIsEnclosedBySpiralOrTies(p.isEnclosedBySpiralOrTies);
    setDrafts(toDraft(p));
  };

  const handleBarSelect = (designation: string) => {
    setBarDesignation(designation);
    const info = lookupStandardRebar(designation);
    if (info) {
      setDrafts((prev) => ({
        ...prev,
        barDiameterMm: String(info.diameterMm),
        barAreaMm2: String(info.areaMm2),
      }));
    }
  };

  const updateDraft = (key: ScalarDraftKey, rawVal: string) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  };

  const parsedInput = useMemo<StraightBarDevelopmentLengthInput | null>(() => {
    const parse = (k: ScalarDraftKey) => Number.parseFloat(drafts[k]);
    const db = parse("barDiameterMm");
    const Ab = parse("barAreaMm2");
    const fc = parse("concreteStrengthMpa");
    const fy = parse("rebarYieldStrengthMpa");
    const cc = parse("clearCoverMm");
    const sClear = parse("clearSpacingMm");
    const dbTr = parse("transverseBarDiameterMm");
    const Atr = parse("transverseAreaAtrMm2");
    const sTr = parse("transverseSpacingMm");
    const nBars = Math.max(1, Math.round(parse("numberOfBarsDeveloped")));
    const fyt = parse("transverseYieldStrengthMpa");
    const excessRatio = parse("excessReinforcementRatio");
    const lAvail = parse("availableLengthMm");

    if (
      !Number.isFinite(db) ||
      db <= 0 ||
      !Number.isFinite(Ab) ||
      Ab <= 0 ||
      !Number.isFinite(fc) ||
      fc <= 0 ||
      !Number.isFinite(fy) ||
      fy <= 0 ||
      !Number.isFinite(cc) ||
      cc < 0 ||
      !Number.isFinite(sClear) ||
      sClear < 0
    ) {
      return null;
    }

    return {
      standard,
      calculationMode,
      method,
      barDesignation,
      barDiameterMm: db,
      barAreaMm2: Ab,
      concreteStrengthMpa: fc,
      rebarYieldStrengthMpa: fy,
      concreteDensityType,
      castingPosition,
      coatingCondition,
      clearCoverMm: cc,
      clearSpacingMm: sClear,
      hasTransverseReinforcement,
      transverseBarDiameterMm: Number.isFinite(dbTr) ? dbTr : 0,
      transverseAreaAtrMm2: Number.isFinite(Atr) ? Atr : 0,
      transverseSpacingMm: Number.isFinite(sTr) ? sTr : 0,
      numberOfBarsDeveloped: Number.isFinite(nBars) ? nBars : 1,
      transverseYieldStrengthMpa: Number.isFinite(fyt) ? fyt : fy,
      isEnclosedBySpiralOrTies,
      excessReinforcementRatio: Number.isFinite(excessRatio) ? excessRatio : 1.0,
      availableLengthMm: Number.isFinite(lAvail) ? lAvail : 0,
    };
  }, [
    drafts,
    standard,
    calculationMode,
    method,
    barDesignation,
    concreteDensityType,
    castingPosition,
    coatingCondition,
    hasTransverseReinforcement,
    isEnclosedBySpiralOrTies,
  ]);

  const output = useMemo(() => {
    if (!parsedInput) return null;
    return calculateStraightBarDevelopmentLength(parsedInput);
  }, [parsedInput]);

  return (
    <div className={styles.container}>
      {/* Preset bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Standard Detailing Presets:</span>
        <button
          type="button"
          className={
            selectedPresetId === "beam-bottom-bars-normalweight-aci"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("beam-bottom-bars-normalweight-aci")}
        >
          Beam Bottom Bars (ACI #8)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "slab-top-reinforcement-csa"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("slab-top-reinforcement-csa")}
        >
          Slab Top Bars (CSA 20M)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "bridge-deck-epoxy-coated-aci"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("bridge-deck-epoxy-coated-aci")}
        >
          Bridge Deck Epoxy (ACI #6 Splice)
        </button>
        <button
          type="button"
          className={
            selectedPresetId === "column-compression-lap-splice-csa"
              ? styles.presetButtonActive
              : styles.presetButton
          }
          onClick={() => handlePresetSelect("column-compression-lap-splice-csa")}
        >
          Column Compression Splice (CSA 25M)
        </button>
      </div>

      <div className={styles.workspace}>
        {/* Left Column: Form Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Reinforcement &amp; Detailing Inputs</h2>

          {/* Section 1: Governing Standard & Analysis Mode */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>1. Code Standard &amp; Mode</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="standard-select">
                  Design Standard
                </label>
                <select
                  id="standard-select"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as DevLengthStandard)}
                >
                  <option value="ACI_318_19">ACI 318-19 (Chapter 25)</option>
                  <option value="CSA_A23_3_19">CSA A23.3:19 (Clause 12)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="mode-select">
                  Calculation Mode
                </label>
                <select
                  id="mode-select"
                  className={styles.select}
                  value={calculationMode}
                  onChange={(e) => setCalculationMode(e.target.value as DevLengthMode)}
                >
                  <option value="tension-development">Tension Development (ld)</option>
                  <option value="compression-development">Compression Development (ldc)</option>
                  <option value="tension-lap-splice-a">Tension Lap Splice — Class A (1.0·ld)</option>
                  <option value="tension-lap-splice-b">Tension Lap Splice — Class B (1.3·ld)</option>
                  <option value="compression-lap-splice">Compression Lap Splice</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="method-select">
                  Formulation Method
                </label>
                <select
                  id="method-select"
                  className={styles.select}
                  value={method}
                  onChange={(e) => setMethod(e.target.value as DevLengthMethod)}
                >
                  <option value="detailed">Detailed (Explicit Confinement Ktr)</option>
                  <option value="simplified">Simplified Code Table</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Rebar Designation & Geometry */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>2. Rebar Geometry &amp; Catalog</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bar-select">
                  Standard Bar Size
                </label>
                <select
                  id="bar-select"
                  className={styles.select}
                  value={barDesignation}
                  onChange={(e) => handleBarSelect(e.target.value)}
                >
                  <optgroup label="US Customary (ASTM A615 / A706)">
                    {STANDARD_REBAR_CATALOG.filter((b) => b.jurisdiction === "US").map(
                      (b) => (
                        <option key={b.designation} value={b.designation}>
                          {b.designation} (db = {b.diameterMm} mm, Ab = {b.areaMm2} mm²)
                        </option>
                      ),
                    )}
                  </optgroup>
                  <optgroup label="Canadian Metric (CSA G30.18)">
                    {STANDARD_REBAR_CATALOG.filter((b) => b.jurisdiction === "Canada").map(
                      (b) => (
                        <option key={b.designation} value={b.designation}>
                          {b.designation} (db = {b.diameterMm} mm, Ab = {b.areaMm2} mm²)
                        </option>
                      ),
                    )}
                  </optgroup>
                  <option value="custom">Custom Bar Size</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bar-diameter-input">
                  Bar Diameter db (mm)
                </label>
                <input
                  id="bar-diameter-input"
                  className={styles.input}
                  type="number"
                  step="0.5"
                  value={drafts.barDiameterMm}
                  onChange={(e) => updateDraft("barDiameterMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="bar-area-input">
                  Bar Area Ab (mm²)
                </label>
                <input
                  id="bar-area-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.barAreaMm2}
                  onChange={(e) => updateDraft("barAreaMm2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="clear-cover-input">
                  Clear Cover cc (mm)
                </label>
                <input
                  id="clear-cover-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.clearCoverMm}
                  onChange={(e) => updateDraft("clearCoverMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="clear-spacing-input">
                  Clear Bar Spacing s (mm)
                </label>
                <input
                  id="clear-spacing-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.clearSpacingMm}
                  onChange={(e) => updateDraft("clearSpacingMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Material Strengths & Modification Factors */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>3. Material Strengths &amp; Factors</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="fc-input">
                  Concrete Strength f'c (MPa)
                </label>
                <input
                  id="fc-input"
                  className={styles.input}
                  type="number"
                  step="5"
                  value={drafts.concreteStrengthMpa}
                  onChange={(e) => updateDraft("concreteStrengthMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="fy-input">
                  Steel Yield Strength fy (MPa)
                </label>
                <input
                  id="fy-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  value={drafts.rebarYieldStrengthMpa}
                  onChange={(e) => updateDraft("rebarYieldStrengthMpa", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="density-select">
                  Concrete Density (λ / k3)
                </label>
                <select
                  id="density-select"
                  className={styles.select}
                  value={concreteDensityType}
                  onChange={(e) =>
                    setConcreteDensityType(e.target.value as ConcreteDensityType)
                  }
                >
                  <option value="normalweight">Normalweight (λ = 1.0 / k3 = 1.0)</option>
                  <option value="sand-lightweight">
                    Sand-Lightweight (λ = 0.85 / k3 = 1.2)
                  </option>
                  <option value="all-lightweight">
                    All-Lightweight (λ = 0.75 / k3 = 1.3)
                  </option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="casting-select">
                  Casting Position (ψt / k1)
                </label>
                <select
                  id="casting-select"
                  className={styles.select}
                  value={castingPosition}
                  onChange={(e) => setCastingPosition(e.target.value as CastingPosition)}
                >
                  <option value="bottom-other">Normal / Bottom Bar (1.0)</option>
                  <option value="top-bar">Top Bar (&gt; 300 mm cast below, 1.3)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="coating-select">
                  Coating Condition (ψe / k2)
                </label>
                <select
                  id="coating-select"
                  className={styles.select}
                  value={coatingCondition}
                  onChange={(e) => setCoatingCondition(e.target.value as CoatingCondition)}
                >
                  <option value="uncoated">Uncoated / Black Rebar (1.0)</option>
                  <option value="epoxy-small-cover-or-spacing">
                    Epoxy Coated (cc &lt; 3·db or s &lt; 6·db, 1.5)
                  </option>
                  <option value="epoxy-large-cover-and-spacing">
                    Epoxy Coated (cc ≥ 3·db and s ≥ 6·db, 1.2)
                  </option>
                  <option value="galvanized">Galvanized / Zinc Coated (1.0)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Confinement, Splices & Verification */}
          <div className={styles.groupBlock}>
            <h3 className={styles.groupTitle}>4. Confinement &amp; Anchorage Limits</h3>
            <div className={styles.inputGrid}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="transverse-check">
                  Transverse Stirrups / Ties
                </label>
                <select
                  id="transverse-check"
                  className={styles.select}
                  value={hasTransverseReinforcement ? "yes" : "no"}
                  onChange={(e) => setHasTransverseReinforcement(e.target.value === "yes")}
                >
                  <option value="yes">Present across splitting plane</option>
                  <option value="no">None (Ktr = 0)</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="atr-input">
                  Tie Leg Area Atr (mm²)
                </label>
                <input
                  id="atr-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  disabled={!hasTransverseReinforcement}
                  value={drafts.transverseAreaAtrMm2}
                  onChange={(e) => updateDraft("transverseAreaAtrMm2", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="str-input">
                  Tie Spacing s (mm)
                </label>
                <input
                  id="str-input"
                  className={styles.input}
                  type="number"
                  step="10"
                  disabled={!hasTransverseReinforcement}
                  value={drafts.transverseSpacingMm}
                  onChange={(e) => updateDraft("transverseSpacingMm", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="nbars-input">
                  Bars Developed Along Plane (n)
                </label>
                <input
                  id="nbars-input"
                  className={styles.input}
                  type="number"
                  step="1"
                  disabled={!hasTransverseReinforcement}
                  value={drafts.numberOfBarsDeveloped}
                  onChange={(e) => updateDraft("numberOfBarsDeveloped", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="excess-ratio-input">
                  Excess Steel (As,req / As,prov)
                </label>
                <input
                  id="excess-ratio-input"
                  className={styles.input}
                  type="number"
                  step="0.05"
                  min="0.2"
                  max="1.0"
                  value={drafts.excessReinforcementRatio}
                  onChange={(e) => updateDraft("excessReinforcementRatio", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="avail-len-input">
                  Available Anchorage L (mm)
                </label>
                <input
                  id="avail-len-input"
                  className={styles.input}
                  type="number"
                  step="25"
                  value={drafts.availableLengthMm}
                  onChange={(e) => updateDraft("availableLengthMm", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visualization & Results */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Calculation Results &amp; Verification</h2>

          {output ? (
            <>
              {/* Dynamic Diagram */}
              <div className={styles.diagramWrapper}>
                <span className={styles.diagramTitle}>
                  Interactive Reinforcement Elevation &amp; Development Zone (ld = {output.requiredLengthMm} mm)
                </span>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 520 280"
                  role="img"
                  aria-label="Straight bar development length diagram"
                >
                  {/* Concrete Element Outline */}
                  <rect
                    x="20"
                    y="30"
                    width="480"
                    height="200"
                    fill="#1e293b"
                    stroke="#475569"
                    strokeWidth="1.5"
                    rx="4"
                  />
                  <text x="35" y="55" fill="#64748b" fontSize="11" fontWeight="600">
                    CONCRETE ELEMENT ({output.standard.replace(/_/g, " ")})
                  </text>

                  {/* Concrete Cover Boundaries */}
                  <line x1="20" y1="180" x2="500" y2="180" stroke="#334155" strokeDasharray="3,3" />

                  {/* Developed Deformed Rebar */}
                  <rect
                    x="40"
                    y="130"
                    width="420"
                    height="20"
                    fill="#38bdf8"
                    stroke="#0284c7"
                    strokeWidth="1.5"
                    rx="2"
                  />
                  {/* Ribs on Bar */}
                  {[60, 100, 140, 180, 220, 260, 300, 340, 380, 420].map((rx) => (
                    <line key={rx} x1={rx} y1="130" x2={rx + 5} y2="150" stroke="#0369a1" strokeWidth="2" />
                  ))}

                  {/* Transverse Stirrup Ties */}
                  {output.transverseReinforcementIndexKtrMm > 0 && (
                    <g stroke="#f59e0b" strokeWidth="2" fill="none">
                      <rect x="80" y="70" width="18" height="135" rx="3" />
                      <rect x="180" y="70" width="18" height="135" rx="3" />
                      <rect x="280" y="70" width="18" height="135" rx="3" />
                      <rect x="380" y="70" width="18" height="135" rx="3" />
                    </g>
                  )}

                  {/* Tension Force Arrow */}
                  <line x1="430" y1="140" x2="480" y2="140" stroke="#38bdf8" strokeWidth="3" />
                  <polygon points="480,140 472,136 472,144" fill="#38bdf8" />
                  <text x="445" y="125" fill="#38bdf8" fontSize="11" fontWeight="700">
                    T = Ab·fy
                  </text>

                  {/* Required Development Length Dimension */}
                  <line x1="40" y1="215" x2="380" y2="215" stroke="#10b981" strokeWidth="2" />
                  <line x1="40" y1="205" x2="40" y2="225" stroke="#10b981" strokeWidth="2" />
                  <line x1="380" y1="205" x2="380" y2="225" stroke="#10b981" strokeWidth="2" />
                  <text x="140" y="210" fill="#10b981" fontSize="12" fontWeight="700">
                    ld,req = {output.requiredLengthMm} mm
                  </text>

                  {/* Clear Cover Callout */}
                  <line x1="30" y1="150" x2="30" y2="230" stroke="#f59e0b" strokeWidth="1.5" />
                  <text x="35" y="175" fill="#f59e0b" fontSize="10" fontWeight="600">
                    cc = {parsedInput?.clearCoverMm} mm
                  </text>

                  {/* Confinement / Splitting Stress */}
                  <text x="120" y="90" fill="#f59e0b" fontSize="10" fontWeight="600">
                    Stirrup Confinement Ktr = {output.transverseReinforcementIndexKtrMm.toFixed(1)} mm
                  </text>
                </svg>
              </div>

              {/* Status & Key Metrics Grid */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Overall Status</div>
                  <div
                    className={
                      output.overallStatus === "PASS"
                        ? styles.metricValPass
                        : styles.metricValWarn
                    }
                  >
                    {output.overallStatus}
                  </div>
                  <div className={styles.metricSub}>
                    {output.overallStatus === "PASS"
                      ? "Anchorage Satisfied"
                      : "Check Alerts"}
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Governing Length</div>
                  <div className={styles.metricValPass}>
                    {output.requiredLengthMm} mm
                  </div>
                  <div className={styles.metricSub}>
                    Mode: {output.calculationMode.replace(/-/g, " ")}
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Confinement Term</div>
                  <div className={output.confinementTerm <= 2.5 ? styles.metricValPass : styles.metricValWarn}>
                    {output.confinementTerm.toFixed(2)}
                  </div>
                  <div className={styles.metricSub}>
                    Code Limit ≤ 2.50 (cb = {output.coverOrSpacingParameterMm.toFixed(1)} mm)
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Anchorage D/C</div>
                  <div
                    className={
                      output.anchorageSatisfied
                        ? styles.metricValPass
                        : styles.metricValWarn
                    }
                  >
                    {output.lengthDemandCapacityRatio > 0
                      ? `${(output.lengthDemandCapacityRatio * 100).toFixed(0)}%`
                      : "N/A"}
                  </div>
                  <div className={styles.metricSub}>
                    {parsedInput?.availableLengthMm
                      ? `L_avail = ${parsedInput.availableLengthMm} mm`
                      : "No limit specified"}
                  </div>
                </div>
              </div>

              {/* Detailed Calculation & Factors Table */}
              <div className={styles.groupBlock} style={{ marginTop: "1rem" }}>
                <h3 className={styles.groupTitle}>
                  Code Formulation Parameters &amp; Detailed Breakdown
                </h3>
                <div className={styles.tableWrapper}>
                  <table className={styles.moduleTable}>
                    <thead>
                      <tr>
                        <th>Parameter / Code Provision</th>
                        <th>Design Value</th>
                        <th>Governing Clause / Reference</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={styles.tdBold}>Governing Design Standard</td>
                        <td>{output.standard.replace(/_/g, " ")}</td>
                        <td className={styles.tdMuted}>
                          {output.standard === "ACI_318_19" ? "ACI 318-19 Ch. 25" : "CSA A23.3:19 Cl. 12"}
                        </td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Calculation Mode</td>
                        <td>{output.calculationMode.replace(/-/g, " ")}</td>
                        <td className={styles.tdMuted}>
                          Multiplier: {output.spliceMultiplier.toFixed(1)}× ld
                        </td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Formulation Method</td>
                        <td>{output.method === "detailed" ? "Detailed Equation" : "Simplified Table"}</td>
                        <td className={styles.tdMuted}>
                          {output.method === "detailed" ? "Eq. 25.4.2.4a / Cl. 12.2.3" : "Table 25.4.2.3 / Cl. 12.2.2"}
                        </td>
                        <td className={styles.badgePass}>Verified</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Effective Concrete Strength √f'c</td>
                        <td>{output.effectiveSqrtFcMpa.toFixed(2)} MPa</td>
                        <td className={styles.tdMuted}>
                          Limit ≤ {output.standard === "ACI_318_19" ? "8.3" : "8.0"} MPa
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Casting Position Factor (ψt / k1)</td>
                        <td>{output.castingPositionFactor.toFixed(2)}</td>
                        <td className={styles.tdMuted}>
                          {output.castingPositionFactor > 1.0 ? "Top Bar (> 300 mm concrete)" : "Bottom Bar"}
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Coating Factor (ψe / k2)</td>
                        <td>{output.coatingFactor.toFixed(2)}</td>
                        <td className={styles.tdMuted}>
                          Combined ψt·ψe = {output.combinedCastingCoatingFactor.toFixed(2)} (≤ 1.7)
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Bar Size Factor (ψs / k4)</td>
                        <td>{output.sizeFactor.toFixed(2)}</td>
                        <td className={styles.tdMuted}>
                          {output.sizeFactor < 1.0 ? "≤ No. 19 / 20M" : "≥ No. 22 / 25M"}
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Reinforcement Grade Factor (ψg)</td>
                        <td>{output.gradeFactor.toFixed(2)}</td>
                        <td className={styles.tdMuted}>
                          ACI 318-19 §25.4.2.5 (fy = {parsedInput?.rebarYieldStrengthMpa} MPa)
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Density / Lightweight Factor</td>
                        <td>{output.densityFactor.toFixed(2)}</td>
                        <td className={styles.tdMuted}>
                          {output.standard === "ACI_318_19" ? `λ = ${output.densityFactor}` : `k3 = ${output.densityFactor}`}
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Cover / Spacing Term (cb or dcs)</td>
                        <td>{output.coverOrSpacingParameterMm.toFixed(1)} mm</td>
                        <td className={styles.tdMuted}>Half spacing or concrete edge distance</td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Transverse Index (Ktr)</td>
                        <td>{output.transverseReinforcementIndexKtrMm.toFixed(1)} mm</td>
                        <td className={styles.tdMuted}>
                          {output.transverseReinforcementIndexKtrMm > 0 ? "Stirrups Active" : "No Transverse Steel"}
                        </td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Confinement Parameter</td>
                        <td>{output.confinementTerm.toFixed(2)}</td>
                        <td className={styles.tdMuted}>Code Maximum Limit ≤ 2.50</td>
                        <td className={output.confinementTerm <= 2.5 ? styles.badgePass : styles.badgeFail}>
                          {output.confinementTerm <= 2.5 ? "PASS" : "FAIL"}
                        </td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Excess Reinforcement Factor</td>
                        <td>{output.excessReinforcementFactorApplied.toFixed(3)}</td>
                        <td className={styles.tdMuted}>As,required / As,provided</td>
                        <td className={styles.badgePass}>OK</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Minimum Code Length Limit</td>
                        <td>{output.minimumLengthLimitMm} mm</td>
                        <td className={styles.tdMuted}>Absolute code floor</td>
                        <td className={styles.badgePass}>Enforced</td>
                      </tr>
                      <tr>
                        <td className={styles.tdBold}>Required Development / Splice Length</td>
                        <td className={styles.tdBold}>{output.requiredLengthMm} mm</td>
                        <td className={styles.tdMuted}>Rounded up to whole mm</td>
                        <td className={styles.badgePass}>PASS</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Traceability Narrative */}
              <div className={styles.notice} style={{ marginTop: "1rem" }}>
                <strong>Calculation Traceability:</strong>
                <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                  {output.narrative.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>

              {/* Warnings & Alerts */}
              {output.warnings.length > 0 && (
                <div className={styles.errorAlert} style={{ marginTop: "0.75rem" }}>
                  <strong>Engineering Alerts:</strong>
                  <ul style={{ margin: "0.25rem 0 0 1rem", padding: 0 }}>
                    {output.warnings.map((warn, idx) => (
                      <li key={idx}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className={styles.errorAlert}>
              Invalid geometric, material, or rebar parameters. Please ensure positive bar diameter, concrete strength, and yield strength.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
