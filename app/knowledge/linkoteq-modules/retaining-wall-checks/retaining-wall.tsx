"use client";

import { useMemo, useState } from "react";
import {
  calculateRetainingWallChecks,
  RETAINING_WALL_PRESET_COL6,
  RETAINING_WALL_PRESET_COL7,
  RETAINING_WALL_PRESET_COL9,
  RETAINING_WALL_PRESET_PILE,
  type FoundationSupportMode,
  type RetainingWallChecksInput,
} from "@/lib/linkoteq-modules/retaining-wall-checks";
import styles from "../modules.module.css";

type NumericKey = Exclude<keyof RetainingWallChecksInput, "supportMode">;

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "Wall & footing geometry (m)",
    fields: [
      ["height", "Total wall height H", "m"],
      ["backfillDepth", "Backfill depth on toe side D", "m"],
      ["baseWidth", "Footing base width B", "m"],
      ["stemThickness", "Stem thickness tw", "m"],
      ["baseThickness", "Base slab thickness tb", "m"],
      ["toeWidth", "Front toe width (outside tail)", "m"],
    ],
  },
  {
    title: "Soil & geotechnical parameters",
    fields: [
      ["allowableBearingPressure", "Allowable bearing pressure qa", "kPa"],
      ["activePressureCoeff", "Active pressure coefficient Ka", "—"],
      ["passivePressureCoeff", "Passive pressure coefficient Kp", "—"],
      ["frictionCoeff", "Base friction coefficient μ", "—"],
      ["soilUnitWeight", "Soil unit weight γ_soil", "kN/m³"],
      ["surcharge", "Surface ground surcharge q", "kPa"],
    ],
  },
  {
    title: "Groundwater & soil moisture levels",
    fields: [
      ["retainingWaterHead", "Retaining side water head hw_ret", "m"],
      ["backfillWaterHead", "Backfill side water head hw_back", "m"],
      ["retainingMoisture", "Retaining side moisture fraction", "—"],
      ["backfillMoisture", "Backfill side moisture fraction", "—"],
    ],
  },
];

const PILE_FIELDS: [NumericKey, string, string][] = [
  ["pileSpacing", "Longitudinal pile spacing s_p", "m"],
  ["pileLeverArm", "Pile lever arm (pile row spacing)", "m"],
  ["pileBearingCapacity", "Allowable pile compression capacity", "kN/pile"],
  ["pileUpliftCapacity", "Allowable pile uplift/tension capacity", "kN/pile"],
];

function toDraft(src: RetainingWallChecksInput): Record<NumericKey, string> {
  return {
    height: String(src.height),
    backfillDepth: String(src.backfillDepth),
    baseWidth: String(src.baseWidth),
    stemThickness: String(src.stemThickness),
    baseThickness: String(src.baseThickness),
    toeWidth: String(src.toeWidth),
    allowableBearingPressure: String(src.allowableBearingPressure),
    activePressureCoeff: String(src.activePressureCoeff),
    passivePressureCoeff: String(src.passivePressureCoeff),
    frictionCoeff: String(src.frictionCoeff),
    soilUnitWeight: String(src.soilUnitWeight),
    retainingWaterHead: String(src.retainingWaterHead),
    backfillWaterHead: String(src.backfillWaterHead),
    retainingMoisture: String(src.retainingMoisture),
    backfillMoisture: String(src.backfillMoisture),
    surcharge: String(src.surcharge),
    concreteUnitWeight: String(src.concreteUnitWeight ?? 24.0),
    frictionFactor: String(src.frictionFactor ?? 0.9),
    pileBearingCapacity: String(src.pileBearingCapacity ?? 150.0),
    pileUpliftCapacity: String(src.pileUpliftCapacity ?? 100.0),
    pileLeverArm: String(src.pileLeverArm ?? 1.0166),
    pileSpacing: String(src.pileSpacing ?? 0.6096),
  };
}

const fmt = (value: number, digits = 2) =>
  value.toLocaleString("en-CA", { maximumFractionDigits: digits });

export default function RetainingWallChecksWorkspace() {
  const [supportMode, setSupportMode] = useState<FoundationSupportMode>("spread_footing");
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(RETAINING_WALL_PRESET_COL6),
  );
  const [activePreset, setActivePreset] = useState<"COL6" | "COL7" | "COL9" | "PILE" | "custom">("COL6");

  const loadPreset = (preset: "COL6" | "COL7" | "COL9" | "PILE") => {
    let src = RETAINING_WALL_PRESET_COL6;
    if (preset === "COL7") src = RETAINING_WALL_PRESET_COL7;
    if (preset === "COL9") src = RETAINING_WALL_PRESET_COL9;
    if (preset === "PILE") {
      src = RETAINING_WALL_PRESET_PILE;
      setSupportMode("pile_supported");
    } else {
      setSupportMode("spread_footing");
    }

    setDraft(toDraft(src));
    setActivePreset(preset);
  };

  const handleFieldChange = (key: NumericKey, val: string) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
    setActivePreset("custom");
  };

  const evaluation = useMemo(() => {
    try {
      const parsed: RetainingWallChecksInput = {
        supportMode,
        height: Number(draft.height),
        backfillDepth: Number(draft.backfillDepth),
        baseWidth: Number(draft.baseWidth),
        stemThickness: Number(draft.stemThickness),
        baseThickness: Number(draft.baseThickness),
        toeWidth: Number(draft.toeWidth),
        allowableBearingPressure: Number(draft.allowableBearingPressure),
        activePressureCoeff: Number(draft.activePressureCoeff),
        passivePressureCoeff: Number(draft.passivePressureCoeff),
        frictionCoeff: Number(draft.frictionCoeff),
        soilUnitWeight: Number(draft.soilUnitWeight),
        retainingWaterHead: Number(draft.retainingWaterHead),
        backfillWaterHead: Number(draft.backfillWaterHead),
        retainingMoisture: Number(draft.retainingMoisture),
        backfillMoisture: Number(draft.backfillMoisture),
        surcharge: Number(draft.surcharge),
        concreteUnitWeight: Number(draft.concreteUnitWeight),
        frictionFactor: Number(draft.frictionFactor),
        pileBearingCapacity: Number(draft.pileBearingCapacity),
        pileUpliftCapacity: Number(draft.pileUpliftCapacity),
        pileLeverArm: Number(draft.pileLeverArm),
        pileSpacing: Number(draft.pileSpacing),
      };

      const result = calculateRetainingWallChecks(parsed);
      return { result, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation failed.",
      };
    }
  }, [draft, supportMode]);

  const { result, error } = evaluation;

  // Dynamic schematic geometry scaling for SVG diagrams
  const diagram = useMemo(() => {
    if (!result) return null;
    const H = Math.max(0.5, Number(draft.height) || 6.0);
    const B = Math.max(0.5, Number(draft.baseWidth) || 3.0);
    const tw = Math.max(0.1, Number(draft.stemThickness) || 0.4);
    const tb = Math.max(0.1, Number(draft.baseThickness) || 0.5);
    const toe = Math.max(0, Number(draft.toeWidth) || 0.6);
    const D = Math.max(0, Number(draft.backfillDepth) || 1.0);

    // Canvas 360 x 280
    const scale = 220 / Math.max(H, B * 1.2);
    const baseW = B * scale;
    const baseT = tb * scale;
    const stemT = tw * scale;
    const stemH = (H - tb) * scale;
    const toeW = toe * scale;
    const heelW = result.heelWidth * scale;
    const backfillD = D * scale;

    const baseLeft = 180 - baseW / 2;
    const baseTop = 240 - baseT;
    const stemLeft = baseLeft + toeW;
    const stemTop = baseTop - stemH;

    return {
      H,
      B,
      tw,
      tb,
      toe,
      D,
      baseLeft,
      baseTop,
      baseW,
      baseT,
      stemLeft,
      stemTop,
      stemT,
      stemH,
      toeW,
      heelW,
      heelWidth: result.heelWidth,
      backfillD,
    };
  }, [result, draft]);

  return (
    <div className={styles.workspace}>
      <header className={styles.workspaceHeader}>
        <div>
          <span className={styles.badge}>BETA ENGINEERING PREVIEW</span>
          <h2 className={styles.workspaceTitle}>Retaining Wall Stability Checks</h2>
          <p className={styles.workspaceSubtitle}>
            Geotechnical stability analysis for cantilever and gravity retaining walls on spread footings or pile bents.
          </p>
        </div>
        <div className={styles.presetGroup}>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "COL6" ? styles.activePreset : ""}`}
            onClick={() => loadPreset("COL6")}
          >
            Baseline Surcharge (Col 6)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "COL7" ? styles.activePreset : ""}`}
            onClick={() => loadPreset("COL7")}
          >
            Submerged 11m Head (Col 7)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "COL9" ? styles.activePreset : ""}`}
            onClick={() => loadPreset("COL9")}
          >
            Zero Surcharge (Col 9)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "PILE" ? styles.activePreset : ""}`}
            onClick={() => loadPreset("PILE")}
          >
            Pile-Supported Bent
          </button>
        </div>
      </header>

      {/* Support Mode Selector */}
      <div className={styles.sectionHeader}>
        <label className={styles.fieldLabel} style={{ marginRight: 16 }}>
          Foundation support mode:
        </label>
        <button
          type="button"
          className={`${styles.presetBtn} ${supportMode === "spread_footing" ? styles.activePreset : ""}`}
          onClick={() => {
            setSupportMode("spread_footing");
            setActivePreset("custom");
          }}
        >
          Spread Footing
        </button>
        <button
          type="button"
          style={{ marginLeft: 8 }}
          className={`${styles.presetBtn} ${supportMode === "pile_supported" ? styles.activePreset : ""}`}
          onClick={() => {
            setSupportMode("pile_supported");
            setActivePreset("custom");
          }}
        >
          Pile-Supported Bent
        </button>
      </div>

      <div className={styles.twoColumnGrid}>
        {/* Left Column: Input Form Groups */}
        <div className={styles.formColumn}>
          {NUMERIC_GROUPS.map((group) => (
            <div key={group.title} className={styles.card}>
              <h3 className={styles.cardTitle}>{group.title}</h3>
              <div className={styles.fieldGrid}>
                {group.fields.map(([key, label, unit]) => (
                  <div key={key} className={styles.field}>
                    <label htmlFor={key} className={styles.fieldLabel}>
                      {label} {unit !== "—" && <span className={styles.unit}>({unit})</span>}
                    </label>
                    <input
                      id={key}
                      type="number"
                      step="any"
                      className={styles.input}
                      value={draft[key]}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}

          {supportMode === "pile_supported" && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Pile bent foundation parameters</h3>
              <div className={styles.fieldGrid}>
                {PILE_FIELDS.map(([key, label, unit]) => (
                  <div key={key} className={styles.field}>
                    <label htmlFor={key} className={styles.fieldLabel}>
                      {label} {unit !== "—" && <span className={styles.unit}>({unit})</span>}
                    </label>
                    <input
                      id={key}
                      type="number"
                      step="any"
                      className={styles.input}
                      value={draft[key]}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Dynamic SVG Diagram & Results */}
        <div className={styles.diagramColumn}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Parametric Wall Cross-Section &amp; Pressure Diagram</h3>
            {diagram ? (
              <svg
                viewBox="0 0 360 280"
                className={styles.diagramSvg}
                style={{ width: "100%", height: 260, background: "#f8fafb", borderRadius: 8 }}
              >
                {/* Backfill soil stratum */}
                <rect
                  x={diagram.stemLeft + diagram.stemT}
                  y={diagram.stemTop}
                  width={350 - (diagram.stemLeft + diagram.stemT)}
                  height={240 - diagram.stemTop}
                  fill="#eeddc5"
                  opacity={0.65}
                />
                {/* Surcharge strip */}
                {Number(draft.surcharge) > 0 && (
                  <rect
                    x={diagram.stemLeft + diagram.stemT}
                    y={diagram.stemTop - 12}
                    width={350 - (diagram.stemLeft + diagram.stemT)}
                    height={10}
                    fill="#e76f51"
                    opacity={0.3}
                  />
                )}
                {/* Passive toe soil */}
                {diagram.backfillD > 0 && (
                  <rect
                    x={10}
                    y={240 - diagram.backfillD}
                    width={diagram.stemLeft - 10}
                    height={diagram.backfillD}
                    fill="#d6c6b2"
                    opacity={0.6}
                  />
                )}

                {/* Footing Base Slab */}
                <rect
                  x={diagram.baseLeft}
                  y={diagram.baseTop}
                  width={diagram.baseW}
                  height={diagram.baseT}
                  fill="#94a3b8"
                  stroke="#475569"
                  strokeWidth="1.5"
                />

                {/* Wall Stem */}
                <rect
                  x={diagram.stemLeft}
                  y={diagram.stemTop}
                  width={diagram.stemT}
                  height={diagram.stemH}
                  fill="#cbd5e1"
                  stroke="#475569"
                  strokeWidth="1.5"
                />

                {/* Active Earth Pressure Triangle */}
                <polygon
                  points={`${diagram.stemLeft + diagram.stemT},${diagram.stemTop} ${diagram.stemLeft + diagram.stemT},${diagram.baseTop} ${diagram.stemLeft + diagram.stemT + 35},${diagram.baseTop}`}
                  fill="#f87171"
                  opacity={0.4}
                  stroke="#ef4444"
                  strokeWidth="1.2"
                />

                {/* Bearing Pressure Trapezoid underneath base */}
                {result && result.totalVerticalReaction > 0 && (
                  <polygon
                    points={`${diagram.baseLeft},${diagram.baseTop + diagram.baseT} ${diagram.baseLeft + diagram.baseW},${diagram.baseTop + diagram.baseT} ${diagram.baseLeft + diagram.baseW},${diagram.baseTop + diagram.baseT + 12} ${diagram.baseLeft},${diagram.baseTop + diagram.baseT + 22}`}
                    fill="#fb923c"
                    opacity={0.4}
                    stroke="#f97316"
                    strokeWidth="1.2"
                  />
                )}

                {/* Annotations */}
                <text x="12" y="20" fontSize="10" fontWeight="bold" fill="#475569">
                  H = {fmt(diagram.H, 2)} m
                </text>
                <text x="12" y="34" fontSize="10" fill="#64748b">
                  B = {fmt(diagram.B, 2)} m (Toe: {fmt(diagram.toe, 2)}m, Heel: {fmt(diagram.heelWidth, 2)}m)
                </text>
                <text x="12" y="48" fontSize="10" fill="#64748b">
                  tw = {fmt(diagram.tw, 2)} m, tb = {fmt(diagram.tb, 2)} m
                </text>
              </svg>
            ) : (
              <p className={styles.errorText}>Diagram unavailable.</p>
            )}
          </div>

          {error && <div className={styles.errorBanner}>{error}</div>}

          {result && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Stability Verification &amp; Limit States</h3>

              <div className={styles.statusChipsGrid} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginBottom: 16 }}>
                <div className={`${styles.statusChip} ${result.overturningPass ? styles.chipPass : styles.chipExceeded}`}>
                  <span className={styles.chipLabel}>Overturning FS</span>
                  <strong className={styles.chipValue}>{fmt(result.overturningSafetyFactor, 3)}</strong>
                  <span className={styles.chipTarget}>target ≥ 1.5</span>
                </div>
                <div className={`${styles.statusChip} ${result.bearingPass ? styles.chipPass : styles.chipExceeded}`}>
                  <span className={styles.chipLabel}>Bearing Ratio</span>
                  <strong className={styles.chipValue}>{fmt(result.bearingUtilizationRatio, 3)}</strong>
                  <span className={styles.chipTarget}>qmax ≤ qa</span>
                </div>
                <div className={`${styles.statusChip} ${result.slidingPass ? styles.chipPass : styles.chipExceeded}`}>
                  <span className={styles.chipLabel}>Sliding FS (pass)</span>
                  <strong className={styles.chipValue}>{fmt(result.slidingPassiveSafetyFactor, 3)}</strong>
                  <span className={styles.chipTarget}>target ≥ 1.5</span>
                </div>
                {result.pileCalculations && (
                  <div className={`${styles.statusChip} ${result.pileCalculations.pilePass ? styles.chipPass : styles.chipExceeded}`}>
                    <span className={styles.chipLabel}>Pile Gov. FS</span>
                    <strong className={styles.chipValue}>{fmt(result.pileCalculations.governingPileSafetyFactor, 2)}</strong>
                    <span className={styles.chipTarget}>bearing &amp; uplift</span>
                  </div>
                )}
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.resultsTable}>
                  <thead>
                    <tr>
                      <th>Check / Limit State</th>
                      <th>Demand / Calculated</th>
                      <th>Capacity / Allowable</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Overturning moment equilibrium</td>
                      <td>Mot = {fmt(result.overturningMoment, 2)} kN·m/m</td>
                      <td>Mr = {fmt(Math.abs(result.resistingMoment), 2)} kN·m/m</td>
                      <td>
                        <span className={result.overturningPass ? styles.passText : styles.failText}>
                          {result.overturningPass ? "OK" : "EXCEEDED"} (FS {fmt(result.overturningSafetyFactor, 3)})
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Maximum toe soil pressure</td>
                      <td>qmax = {fmt(result.maxBearingPressure, 2)} kPa</td>
                      <td>qa = {fmt(Number(draft.allowableBearingPressure), 1)} kPa</td>
                      <td>
                        <span className={result.bearingPass ? styles.passText : styles.failText}>
                          {result.bearingPass ? "OK" : "EXCEEDED"} ({fmt(result.bearingUtilizationRatio * 100, 1)}%)
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Minimum heel soil pressure</td>
                      <td>qmin = {fmt(result.minBearingPressure, 2)} kPa</td>
                      <td>0.0 kPa (tension cutoff)</td>
                      <td>
                        <span className={result.minBearingPressure >= 0 ? styles.passText : styles.failText}>
                          {result.minBearingPressure >= 0 ? "OK" : "UPLIFT DETACHED"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Sliding vs active resistance</td>
                      <td>P_drive = {fmt(result.drivingLateralForce, 2)} kN/m</td>
                      <td>F + P2a = {fmt(Math.abs(result.frictionResistance + result.P2a), 2)} kN/m</td>
                      <td>
                        <span className={result.slidingActiveSafetyFactor >= 1.0 ? styles.passText : styles.failText}>
                          FS = {fmt(result.slidingActiveSafetyFactor, 3)}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Sliding vs passive resistance</td>
                      <td>P_drive = {fmt(result.drivingLateralForce, 2)} kN/m</td>
                      <td>F + P2p = {fmt(Math.abs(result.frictionResistance + result.P2p), 2)} kN/m</td>
                      <td>
                        <span className={result.slidingPass ? styles.passText : styles.failText}>
                          {result.slidingPass ? "OK" : "EXCEEDED"} (FS {fmt(result.slidingPassiveSafetyFactor, 3)})
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Passive capacity utilization</td>
                      <td>{fmt(result.passivePressureUtilization * 100, 2)}%</td>
                      <td>100.0%</td>
                      <td>
                        <span className={result.passivePressureUtilization <= 1.0 ? styles.passText : styles.failText}>
                          {result.passivePressureUtilization <= 1.0 ? "OK" : "OVERUTILIZED"}
                        </span>
                      </td>
                    </tr>
                    {result.pileCalculations && (
                      <>
                        <tr>
                          <td>Compression pile reaction (R1)</td>
                          <td>R1 = {fmt(result.pileCalculations.compressionPileReaction, 2)} kN</td>
                          <td>Cap = {fmt(Number(draft.pileBearingCapacity), 1)} kN</td>
                          <td>
                            <span className={result.pileCalculations.compressionPileReaction <= Number(draft.pileBearingCapacity) ? styles.passText : styles.failText}>
                              FS = {fmt(result.pileCalculations.pileBearingSafetyFactor, 2)}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td>Tension / uplift reaction (R2)</td>
                          <td>R2 = {fmt(result.pileCalculations.tensionPileReaction, 2)} kN</td>
                          <td>Cap = {fmt(Number(draft.pileUpliftCapacity), 1)} kN</td>
                          <td>
                            <span className={result.pileCalculations.tensionPileReaction >= -Number(draft.pileUpliftCapacity) ? styles.passText : styles.failText}>
                              {result.pileCalculations.tensionPileReaction >= 0 ? "Compression" : `Uplift FS = ${fmt(result.pileCalculations.pileUpliftSafetyFactor, 2)}`}
                            </span>
                          </td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Force breakdown details */}
              <div style={{ marginTop: 14 }}>
                <details className={styles.detailsToggle}>
                  <summary style={{ cursor: "pointer", fontWeight: "bold", color: "#334155" }}>
                    Discrete Force &amp; Moment Equilibrium Breakdown
                  </summary>
                  <table className={styles.resultsTable} style={{ marginTop: 8 }}>
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>Force (kN/m)</th>
                        <th>Arm about Toe (m)</th>
                        <th>Overturning Moment (kN·m/m)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Q1 (Lateral surcharge)</td>
                        <td>{fmt(result.Q1, 2)}</td>
                        <td>{fmt(result.arm_Q1, 2)}</td>
                        <td>{fmt(result.Q1 * result.arm_Q1, 2)}</td>
                      </tr>
                      <tr>
                        <td>P1 (Active earth pressure)</td>
                        <td>{fmt(result.P1, 2)}</td>
                        <td>{fmt(result.arm_P1, 2)}</td>
                        <td>{fmt(result.P1 * result.arm_P1, 2)}</td>
                      </tr>
                      <tr>
                        <td>W1 (Retaining hydrostatic)</td>
                        <td>{fmt(result.W1, 2)}</td>
                        <td>{fmt(result.arm_W1, 2)}</td>
                        <td>{fmt(result.W1 * result.arm_W1, 2)}</td>
                      </tr>
                      <tr>
                        <td>G1 (Wall stem dead weight)</td>
                        <td>{fmt(result.G1, 2)}</td>
                        <td>{fmt(result.arm_G1, 2)}</td>
                        <td>{fmt(result.G1 * result.arm_G1, 2)}</td>
                      </tr>
                      <tr>
                        <td>G2 (Footing slab dead weight)</td>
                        <td>{fmt(result.G2, 2)}</td>
                        <td>{fmt(result.arm_G2, 2)}</td>
                        <td>{fmt(result.G2 * result.arm_G2, 2)}</td>
                      </tr>
                      <tr>
                        <td>S1 (Soil overburden on heel)</td>
                        <td>{fmt(result.S1, 2)}</td>
                        <td>{fmt(result.arm_S1, 2)}</td>
                        <td>{fmt(result.S1 * result.arm_S1, 2)}</td>
                      </tr>
                      <tr>
                        <td>S2 (Soil overburden on toe)</td>
                        <td>{fmt(result.S2, 2)}</td>
                        <td>{fmt(result.arm_S2, 2)}</td>
                        <td>{fmt(result.S2 * result.arm_S2, 2)}</td>
                      </tr>
                      <tr style={{ fontWeight: "bold", background: "#f8fafc" }}>
                        <td>Total Vertical Load R</td>
                        <td>{fmt(result.totalVerticalReaction, 2)} kN/m</td>
                        <td>cg = {fmt(result.verticalResultantCg, 2)} m</td>
                        <td>M_center = {fmt(result.momentAboutBaseCenter, 2)} kN·m/m</td>
                      </tr>
                    </tbody>
                  </table>
                </details>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
