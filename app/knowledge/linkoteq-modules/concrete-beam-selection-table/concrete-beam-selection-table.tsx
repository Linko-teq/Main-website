"use client";

import { useMemo, useState } from "react";
import {
  calculateConcreteBeamSelectionTable,
  DEFAULT_CONCRETE_BEAM_CANDIDATES,
  DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS,
  type ConcreteBeamCandidateInput,
  type ConcreteBeamCandidateResult,
  type ConcreteBeamSelectionTableInputs,
  type ConcreteStandard,
} from "@/lib/linkoteq-modules/concrete-beam-selection-table";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "fcMpa"
  | "fyMpa"
  | "fytMpa"
  | "coverMm"
  | "barDiameterMm"
  | "stirrupDiameterMm"
  | "aggregateSizeMm"
  | "superimposedDeadLoadKpa"
  | "liveLoadKpa"
  | "concreteDensityKnM3"
  | "deflectionLimitRatio";

const SCALAR_KEYS: readonly ScalarKey[] = [
  "fcMpa",
  "fyMpa",
  "fytMpa",
  "coverMm",
  "barDiameterMm",
  "stirrupDiameterMm",
  "aggregateSizeMm",
  "superimposedDeadLoadKpa",
  "liveLoadKpa",
  "concreteDensityKnM3",
  "deflectionLimitRatio",
];

function toScalarDraft(src: ConcreteBeamSelectionTableInputs): Record<ScalarKey, string> {
  return {
    fcMpa: String(src.fcMpa),
    fyMpa: String(src.fyMpa),
    fytMpa: String(src.fytMpa),
    coverMm: String(src.coverMm),
    barDiameterMm: String(src.barDiameterMm),
    stirrupDiameterMm: String(src.stirrupDiameterMm),
    aggregateSizeMm: String(src.aggregateSizeMm),
    superimposedDeadLoadKpa: String(src.superimposedDeadLoadKpa),
    liveLoadKpa: String(src.liveLoadKpa),
    concreteDensityKnM3: String(src.concreteDensityKnM3),
    deflectionLimitRatio: String(src.deflectionLimitRatio),
  };
}

interface PresetOption {
  id: string;
  name: string;
  standard: ConcreteStandard;
  scalars: Record<ScalarKey, string>;
  candidates: ConcreteBeamCandidateInput[];
}

const PRESETS: Record<string, PresetOption> = {
  "csa-commercial": {
    id: "csa-commercial",
    name: "Commercial Office (CSA A23.3)",
    standard: "CSA_A23_3_19",
    scalars: toScalarDraft(DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS),
    candidates: DEFAULT_CONCRETE_BEAM_CANDIDATES,
  },
  "aci-retail": {
    id: "aci-retail",
    name: "Heavy Retail / Storage (ACI 318)",
    standard: "ACI_318_19",
    scalars: {
      fcMpa: "35",
      fyMpa: "420",
      fytMpa: "420",
      coverMm: "40",
      barDiameterMm: "25",
      stirrupDiameterMm: "10",
      aggregateSizeMm: "20",
      superimposedDeadLoadKpa: "2.5",
      liveLoadKpa: "4.8",
      concreteDensityKnM3: "24.0",
      deflectionLimitRatio: "360",
    },
    candidates: [
      { id: "R1", label: "Retail Span 5.0m × Trib 4.0m (350×550)", spanM: 5.0, tributaryWidthM: 4.0, beamWidthMm: 350, beamDepthMm: 550 },
      { id: "R2", label: "Retail Span 6.0m × Trib 4.5m (400×650)", spanM: 6.0, tributaryWidthM: 4.5, beamWidthMm: 400, beamDepthMm: 650 },
      { id: "R3", label: "Retail Span 7.0m × Trib 5.0m (450×750)", spanM: 7.0, tributaryWidthM: 5.0, beamWidthMm: 450, beamDepthMm: 750 },
      { id: "R4", label: "Retail Span 8.0m × Trib 6.0m (500×850)", spanM: 8.0, tributaryWidthM: 6.0, beamWidthMm: 500, beamDepthMm: 850 },
    ],
  },
  "csa-residential": {
    id: "csa-residential",
    name: "Residential Corridor (CSA A23.3)",
    standard: "CSA_A23_3_19",
    scalars: {
      fcMpa: "25",
      fyMpa: "400",
      fytMpa: "400",
      coverMm: "30",
      barDiameterMm: "20",
      stirrupDiameterMm: "10",
      aggregateSizeMm: "20",
      superimposedDeadLoadKpa: "1.2",
      liveLoadKpa: "1.9",
      concreteDensityKnM3: "24.0",
      deflectionLimitRatio: "480",
    },
    candidates: [
      { id: "Res1", label: "Res Span 3.5m × Trib 2.5m (250×400)", spanM: 3.5, tributaryWidthM: 2.5, beamWidthMm: 250, beamDepthMm: 400 },
      { id: "Res2", label: "Res Span 4.5m × Trib 3.0m (300×450)", spanM: 4.5, tributaryWidthM: 3.0, beamWidthMm: 300, beamDepthMm: 450 },
      { id: "Res3", label: "Res Span 5.5m × Trib 3.5m (300×500)", spanM: 5.5, tributaryWidthM: 3.5, beamWidthMm: 300, beamDepthMm: 500 },
      { id: "Res4", label: "Res Span 6.5m × Trib 4.0m (350×600)", spanM: 6.5, tributaryWidthM: 4.0, beamWidthMm: 350, beamDepthMm: 600 },
    ],
  },
};

export default function ConcreteBeamSelectionTableWorkspace() {
  const [activePreset, setActivePreset] = useState<string>("csa-commercial");
  const [standard, setStandard] = useState<ConcreteStandard>("CSA_A23_3_19");
  const [scalars, setScalars] = useState<Record<ScalarKey, string>>(() =>
    toScalarDraft(DEFAULT_CONCRETE_BEAM_SELECTION_TABLE_INPUTS)
  );
  const [candidates, setCandidates] = useState<ConcreteBeamCandidateInput[]>(DEFAULT_CONCRETE_BEAM_CANDIDATES);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("B3");

  const applyPreset = (presetKey: string) => {
    const p = PRESETS[presetKey];
    if (!p) return;
    setActivePreset(presetKey);
    setStandard(p.standard);
    setScalars({ ...p.scalars });
    setCandidates([...p.candidates]);
    setSelectedCandidateId(p.candidates[0]?.id ?? "");
  };

  const handleScalarChange = (key: ScalarKey, val: string) => {
    setScalars((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(val),
    }));
    setActivePreset("custom");
  };

  const calculationResult = useMemo(() => {
    const parsedScalars: Partial<Record<ScalarKey, number>> = {};
    for (const key of SCALAR_KEYS) {
      const num = parseFloat(scalars[key]);
      if (!Number.isFinite(num)) {
        return { error: `Field ${key} must be a valid number.`, output: null };
      }
      parsedScalars[key] = num;
    }

    const payload: ConcreteBeamSelectionTableInputs = {
      standard,
      fcMpa: parsedScalars.fcMpa!,
      fyMpa: parsedScalars.fyMpa!,
      fytMpa: parsedScalars.fytMpa!,
      coverMm: parsedScalars.coverMm!,
      barDiameterMm: parsedScalars.barDiameterMm!,
      stirrupDiameterMm: parsedScalars.stirrupDiameterMm!,
      aggregateSizeMm: parsedScalars.aggregateSizeMm!,
      superimposedDeadLoadKpa: parsedScalars.superimposedDeadLoadKpa!,
      liveLoadKpa: parsedScalars.liveLoadKpa!,
      concreteDensityKnM3: parsedScalars.concreteDensityKnM3!,
      deflectionLimitRatio: parsedScalars.deflectionLimitRatio!,
      candidates,
    };

    try {
      const res = calculateConcreteBeamSelectionTable(payload);
      return { error: null, output: res };
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : "Calculation failed.",
        output: null,
      };
    }
  }, [standard, scalars, candidates]);

  const selectedResult: ConcreteBeamCandidateResult | undefined = useMemo(() => {
    if (!calculationResult.output) return undefined;
    return (
      calculationResult.output.results.find((r) => r.id === selectedCandidateId) ??
      calculationResult.output.results[0]
    );
  }, [calculationResult.output, selectedCandidateId]);

  return (
    <div className={styles.container}>
      {/* Preset bar */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Engineering Scheme Presets:</span>
        {Object.entries(PRESETS).map(([key, p]) => (
          <button
            key={key}
            type="button"
            className={activePreset === key ? styles.presetButtonActive : styles.presetButton}
            onClick={() => applyPreset(key)}
          >
            {p.name}
          </button>
        ))}
      </div>

      {calculationResult.error && (
        <div className={styles.errorAlert}>
          <strong>Configuration Error:</strong> {calculationResult.error}
        </div>
      )}

      {/* Two column layout: Materials/Loads on left, Active Beam Diagram on right */}
      <div className={styles.twoColumn}>
        {/* Left Column: Material and Loading Controls */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>1. Materials &amp; Design Criteria</h2>
          <p className={styles.panelIntro}>
            Set code standard, material strengths, bar diameters, and superimposed floor loads.
          </p>

          <div className={styles.fieldGrid}>
            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="standardSelect">
                Governing Standard
              </label>
              <select
                id="standardSelect"
                className={styles.fieldInput}
                value={standard}
                onChange={(e) => {
                  setStandard(e.target.value as ConcreteStandard);
                  setActivePreset("custom");
                }}
              >
                <option value="CSA_A23_3_19">CSA A23.3:19 (Canada / Metric SI)</option>
                <option value="ACI_318_19">ACI 318-19 (US / Metric SI)</option>
              </select>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="fcMpa">
                Concrete Compressive Strength (f&apos;c)
              </label>
              <input
                id="fcMpa"
                type="number"
                step="5"
                min="20"
                max="80"
                className={styles.fieldInput}
                value={scalars.fcMpa}
                onChange={(e) => handleScalarChange("fcMpa", e.target.value)}
              />
              <span className={styles.fieldUnit}>MPa</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="fyMpa">
                Longitudinal Rebar Yield (fy)
              </label>
              <input
                id="fyMpa"
                type="number"
                step="20"
                min="300"
                max="600"
                className={styles.fieldInput}
                value={scalars.fyMpa}
                onChange={(e) => handleScalarChange("fyMpa", e.target.value)}
              />
              <span className={styles.fieldUnit}>MPa</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="coverMm">
                Clear Cover to Stirrups
              </label>
              <input
                id="coverMm"
                type="number"
                step="5"
                min="20"
                max="80"
                className={styles.fieldInput}
                value={scalars.coverMm}
                onChange={(e) => handleScalarChange("coverMm", e.target.value)}
              />
              <span className={styles.fieldUnit}>mm</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="barDiameterMm">
                Tension Bar Diameter (db)
              </label>
              <input
                id="barDiameterMm"
                type="number"
                step="5"
                min="10"
                max="45"
                className={styles.fieldInput}
                value={scalars.barDiameterMm}
                onChange={(e) => handleScalarChange("barDiameterMm", e.target.value)}
              />
              <span className={styles.fieldUnit}>mm</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="stirrupDiameterMm">
                Stirrup Diameter (ds)
              </label>
              <input
                id="stirrupDiameterMm"
                type="number"
                step="2"
                min="6"
                max="20"
                className={styles.fieldInput}
                value={scalars.stirrupDiameterMm}
                onChange={(e) => handleScalarChange("stirrupDiameterMm", e.target.value)}
              />
              <span className={styles.fieldUnit}>mm</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="superimposedDeadLoadKpa">
                Superimposed Dead Load (SDL)
              </label>
              <input
                id="superimposedDeadLoadKpa"
                type="number"
                step="0.5"
                min="0"
                max="50"
                className={styles.fieldInput}
                value={scalars.superimposedDeadLoadKpa}
                onChange={(e) => handleScalarChange("superimposedDeadLoadKpa", e.target.value)}
              />
              <span className={styles.fieldUnit}>kPa</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="liveLoadKpa">
                Floor Live Load (LL)
              </label>
              <input
                id="liveLoadKpa"
                type="number"
                step="0.5"
                min="0"
                max="50"
                className={styles.fieldInput}
                value={scalars.liveLoadKpa}
                onChange={(e) => handleScalarChange("liveLoadKpa", e.target.value)}
              />
              <span className={styles.fieldUnit}>kPa</span>
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.fieldLabel} htmlFor="deflectionLimitRatio">
                Live Load Deflection Limit (L/Δ)
              </label>
              <input
                id="deflectionLimitRatio"
                type="number"
                step="60"
                min="180"
                max="1000"
                className={styles.fieldInput}
                value={scalars.deflectionLimitRatio}
                onChange={(e) => handleScalarChange("deflectionLimitRatio", e.target.value)}
              />
              <span className={styles.fieldUnit}>—</span>
            </div>
          </div>
        </div>

        {/* Right Column: Selected Candidate Detailed Elevation & Section Diagram */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>
            2. Selected Member Visualization — {selectedResult?.id ?? "None"}
          </h2>
          <p className={styles.panelIntro}>
            Dynamic structural elevation and cross-section with stress block and stirrup layout.
          </p>

          {selectedResult ? (
            <div className={styles.diagramWrapper}>
              <svg
                className={styles.diagramSvg}
                viewBox="0 0 540 320"
                width="100%"
                height="auto"
                aria-label="Concrete beam elevation and section diagram"
              >
                {/* Elevation View (Top Half) */}
                <g transform="translate(20, 20)">
                  <text x="0" y="14" fill="#94a3b8" fontSize="12" fontWeight="700">
                    BEAM ELEVATION — Span L = {selectedResult.spanM.toFixed(1)} m (Trib W = {selectedResult.tributaryWidthM.toFixed(1)} m)
                  </text>
                  {/* Supports */}
                  <polygon points="40,90 30,110 50,110" fill="#64748b" />
                  <polygon points="460,90 450,110 470,110" fill="#64748b" />
                  {/* Beam Outline */}
                  <rect x="40" y="55" width="420" height="35" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" rx="2" />
                  {/* Tributary UDL Arrows */}
                  <line x1="40" y1="40" x2="460" y2="40" stroke="#38bdf8" strokeWidth="2" />
                  {[80, 140, 200, 260, 320, 380, 440].map((x) => (
                    <polygon key={x} points={`${x},54 ${x - 4},46 ${x + 4},46`} fill="#38bdf8" />
                  ))}
                  <text x="250" y="32" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="600">
                    Factored UDL wu = {selectedResult.factoredLoadKnPerM.toFixed(1)} kN/m
                  </text>
                  <text x="250" y="80" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">
                    Mu = {selectedResult.factoredMomentKnm.toFixed(1)} kN·m | Vu = {selectedResult.factoredShearSupportKn.toFixed(1)} kN
                  </text>
                </g>

                {/* Section View (Bottom Half) */}
                <g transform="translate(180, 150)">
                  <text x="-140" y="24" fill="#94a3b8" fontSize="12" fontWeight="700">
                    CROSS SECTION ({selectedResult.beamWidthMm} × {selectedResult.beamDepthMm} mm)
                  </text>
                  {/* Concrete Core */}
                  <rect x="0" y="10" width="120" height="150" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" rx="4" />
                  {/* Compression Block a */}
                  <rect
                    x="0"
                    y="10"
                    width="120"
                    height={Math.min(140, (selectedResult.compressionBlockDepthMm / selectedResult.beamDepthMm) * 150)}
                    fill="#ef4444"
                    opacity="0.3"
                  />
                  {/* Stirrups Tie */}
                  <rect x="12" y="22" width="96" height="126" fill="none" stroke="#f59e0b" strokeWidth="2" rx="4" />
                  {/* Top Hanger Bars */}
                  <circle cx="24" cy="34" r="5" fill="#64748b" />
                  <circle cx="96" cy="34" r="5" fill="#64748b" />
                  {/* Main Bottom Tension Bars */}
                  {Array.from({ length: selectedResult.numberOfBars }).map((_, i) => {
                    const cx =
                      selectedResult.numberOfBars === 1
                        ? 60
                        : 24 + i * (72 / (selectedResult.numberOfBars - 1));
                    return <circle key={i} cx={cx} cy="136" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />;
                  })}

                  {/* Section Metric Callouts */}
                  <g transform="translate(145, 20)">
                    <text x="0" y="15" fill="#f8fafc" fontSize="12" fontWeight="600">
                      Tension Rebar: {selectedResult.numberOfBars}-#{selectedResult.barDiameterMm} (As = {selectedResult.providedSteelAreaMm2.toFixed(0)} mm²)
                    </text>
                    <text x="0" y="35" fill={selectedResult.fitsInSingleLayer ? "#10b981" : "#ef4444"} fontSize="11">
                      Clear Spacing: {selectedResult.clearBarSpacingMm.toFixed(1)} mm {selectedResult.fitsInSingleLayer ? "✓ Fit" : "✗ Overcrowded"}
                    </text>
                    <text x="0" y="55" fill="#38bdf8" fontSize="11">
                      Moment Resistance: Mr = {selectedResult.factoredMomentResistanceKnm.toFixed(1)} kN·m (D/C = {selectedResult.flexuralUtilizationRatio.toFixed(2)})
                    </text>
                    <text x="0" y="75" fill="#f59e0b" fontSize="11">
                      Stirrups: 2-Leg #{selectedResult.stirrupDiameterMm} @ {selectedResult.designatedStirrupSpacingMm} mm c/c
                    </text>
                    <text x="0" y="95" fill="#a855f7" fontSize="11">
                      Live Load Deflection: {selectedResult.serviceLiveLoadDeflectionMm.toFixed(1)} mm (Limit = {selectedResult.deflectionLimitMm.toFixed(1)} mm)
                    </text>
                    <text x="0" y="115" fill={selectedResult.status === "PASS" ? "#10b981" : "#ef4444"} fontSize="12" fontWeight="700">
                      Overall Status: {selectedResult.status}
                    </text>
                  </g>
                </g>
              </svg>
            </div>
          ) : (
            <div className={styles.notice}>Select a candidate below to view detail.</div>
          )}
        </div>
      </div>

      {/* Full Width Selection Table */}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>3. Multi-Span Candidate Selection Table</h2>
        <p className={styles.panelIntro}>
          Comparison of spans, tributary widths, factored strength demands, reinforcement detailing, and governing status.
        </p>

        {calculationResult.output && (
          <>
            <div className={styles.summaryCard}>
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Total Candidates</span>
                  <span className={styles.metricValue}>{calculationResult.output.totalCandidates}</span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Passing Sections</span>
                  <span className={styles.metricValue}>{calculationResult.output.passCount}</span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Code Formulation</span>
                  <span className={styles.metricValue}>{standard.replace(/_/g, " ")}</span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Concrete Modulus (Ec)</span>
                  <span className={styles.metricValue}>{calculationResult.output.elasticModulusConcreteMpa.toFixed(0)} MPa</span>
                </div>
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.moduleTable}>
                <thead>
                  <tr>
                    <th>Select</th>
                    <th>ID &amp; Description</th>
                    <th>Span × Trib</th>
                    <th>Size (b×h)</th>
                    <th>Factored Mu</th>
                    <th>Required As</th>
                    <th>Selected Rebar</th>
                    <th>Flexure D/C</th>
                    <th>Stirrups</th>
                    <th>Deflection</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {calculationResult.output.results.map((r) => {
                    const isSelected = r.id === selectedCandidateId;
                    const isPass = r.status === "PASS";
                    return (
                      <tr
                        key={r.id}
                        style={{
                          backgroundColor: isSelected ? "rgba(56, 189, 248, 0.12)" : undefined,
                          cursor: "pointer",
                        }}
                        onClick={() => setSelectedCandidateId(r.id)}
                      >
                        <td>
                          <input
                            type="radio"
                            name="candidateSelect"
                            checked={isSelected}
                            onChange={() => setSelectedCandidateId(r.id)}
                          />
                        </td>
                        <td>
                          <strong>{r.id}</strong>: {r.label}
                        </td>
                        <td>
                          {r.spanM.toFixed(1)}m × {r.tributaryWidthM.toFixed(1)}m
                        </td>
                        <td>
                          {r.beamWidthMm} × {r.beamDepthMm} mm
                        </td>
                        <td>{r.factoredMomentKnm.toFixed(1)} kN·m</td>
                        <td>{r.designSteelAreaMm2.toFixed(0)} mm²</td>
                        <td>
                          {r.numberOfBars}-#{r.barDiameterMm} ({r.providedSteelAreaMm2.toFixed(0)} mm²)
                        </td>
                        <td>
                          <span className={r.flexuralUtilizationRatio <= 1.0 ? styles.badgePass : styles.badgeFail}>
                            {r.flexuralUtilizationRatio.toFixed(2)}
                          </span>
                        </td>
                        <td>2L-#{scalars.stirrupDiameterMm} @ {r.designatedStirrupSpacingMm}mm</td>
                        <td>
                          {r.serviceLiveLoadDeflectionMm.toFixed(1)}mm / {r.deflectionLimitMm.toFixed(1)}mm
                        </td>
                        <td>
                          <span className={isPass ? styles.badgePass : styles.badgeFail}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Engineering Safeguards Card */}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>4. Engineering Scope, Limitations &amp; Normative Safeguards</h2>
        <div className={styles.notice}>
          <p>
            <strong>Normative Reference:</strong> Calculations conform to Whitney equivalent rectangular stress block
            mechanics per ACI 318-19 Chapter 22 / CSA A23.3:19 Clause 10, and effective moment of inertia formulations
            per ACI 318-19 §24.2.3.5 / CSA A23.3:19 Clause 9.8.2.3 (Bischoff equation).
          </p>
          <p>
            <strong>Design Scope:</strong> Singly reinforced rectangular cast-in-place concrete beams under uniform
            gravity loading and simple span support conditions. Flanged T-beam effective overhanging flanges, continuous
            negative moment redistribution, and dynamic torsion are not included.
          </p>
          <p>
            <strong>Engineering Preview Notice:</strong> This interactive selection table is provided as a design preview
            tool for structural layout and member sizing estimation. Calculations must be verified and sealed by a licensed
            Professional Engineer before fabrication or construction.
          </p>
        </div>
      </div>
    </div>
  );
}
