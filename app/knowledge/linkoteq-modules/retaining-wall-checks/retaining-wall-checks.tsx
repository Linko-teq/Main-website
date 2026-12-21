"use client";

import { useMemo, useState } from "react";
import {
  calculateRetainingWall,
  RETAINING_WALL_PRESET_STANDARD,
  RETAINING_WALL_PRESET_SLOPED,
  RETAINING_WALL_PRESET_HIGH_SURCHARGE,
  type CanadianBarSize,
  type RetainingWallInput,
} from "@/lib/linkoteq-modules/retaining-wall-checks";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type NumericKey = Exclude<keyof RetainingWallInput, "barSizeStem" | "includePassive">;

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "Wall & Footing Geometry (SI)",
    fields: [
      ["H_stem", "Stem height above footing H_stem", "mm"],
      ["t_top", "Stem thickness at top t_top", "mm"],
      ["t_base", "Stem thickness at base t_base", "mm"],
      ["B", "Total footing base width B", "mm"],
      ["B_toe", "Toe projection width B_toe", "mm"],
      ["t_footing", "Footing slab thickness t_footing", "mm"],
      ["h_toe_soil", "Soil cover over toe h_toe", "mm"],
    ],
  },
  {
    title: "Backfill & Foundation Soil Properties",
    fields: [
      ["gammaSoil", "Backfill unit weight γ_soil", "kN/m³"],
      ["gammaConcrete", "Concrete unit weight γ_c", "kN/m³"],
      ["phiSoil", "Soil internal friction angle φ", "deg"],
      ["phiBase", "Base-soil friction angle δ/φ_base", "deg"],
      ["betaBackfill", "Backfill slope angle β", "deg"],
      ["cohesionBase", "Base soil cohesion c_base", "kPa"],
    ],
  },
  {
    title: "Applied Surcharge & Superstructure Loads",
    fields: [
      ["q_surcharge", "Uniform backfill surcharge q", "kPa"],
      ["P_vertical", "Stem top vertical line load", "kN/m"],
      ["P_horizontal", "Stem top lateral line load", "kN/m"],
    ],
  },
  {
    title: "Geotechnical Capacities & Safety Factors",
    fields: [
      ["qa", "Allowable soil bearing SLS (qa)", "kPa"],
      ["qrf", "Factored soil bearing ULS (qrf)", "kPa"],
      ["minFS_OT", "Minimum FS Overturning", "—"],
      ["minFS_SL", "Minimum FS Sliding", "—"],
    ],
  },
  {
    title: "Stem Reinforcement & Material Design",
    fields: [
      ["fc", "Concrete compressive strength f'c", "MPa"],
      ["fy", "Steel yield strength fy", "MPa"],
      ["clearCoverStem", "Clear cover on earth face", "mm"],
      ["barSpacingStem", "Vertical bar spacing s", "mm"],
      ["loadFactorULS", "ULS earth load factor α_L", "—"],
    ],
  },
];

function toDraft(src: RetainingWallInput): Record<NumericKey, string> {
  return {
    H_stem: String(src.H_stem),
    t_top: String(src.t_top),
    t_base: String(src.t_base),
    B: String(src.B),
    B_toe: String(src.B_toe),
    t_footing: String(src.t_footing),
    h_toe_soil: String(src.h_toe_soil),
    gammaSoil: String(src.gammaSoil),
    gammaConcrete: String(src.gammaConcrete),
    phiSoil: String(src.phiSoil),
    phiBase: String(src.phiBase),
    betaBackfill: String(src.betaBackfill),
    cohesionBase: String(src.cohesionBase),
    q_surcharge: String(src.q_surcharge),
    P_vertical: String(src.P_vertical),
    P_horizontal: String(src.P_horizontal),
    qa: String(src.qa),
    qrf: String(src.qrf),
    minFS_OT: String(src.minFS_OT ?? 1.5),
    minFS_SL: String(src.minFS_SL ?? 1.5),
    fc: String(src.fc),
    fy: String(src.fy),
    clearCoverStem: String(src.clearCoverStem),
    barSpacingStem: String(src.barSpacingStem),
    loadFactorULS: String(src.loadFactorULS ?? 1.5),
  };
}

const fmt = (value: number, digits = 2) =>
  value.toLocaleString("en-CA", { maximumFractionDigits: digits });

export default function RetainingWallWorkspace() {
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(RETAINING_WALL_PRESET_STANDARD),
  );
  const [barSizeStem, setBarSizeStem] = useState<CanadianBarSize>(
    RETAINING_WALL_PRESET_STANDARD.barSizeStem,
  );
  const [includePassive, setIncludePassive] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<"standard" | "sloped" | "surcharge" | "custom">(
    "standard",
  );

  const loadPreset = (preset: "standard" | "sloped" | "surcharge") => {
    let src = RETAINING_WALL_PRESET_STANDARD;
    if (preset === "sloped") src = RETAINING_WALL_PRESET_SLOPED;
    if (preset === "surcharge") src = RETAINING_WALL_PRESET_HIGH_SURCHARGE;

    setDraft(toDraft(src));
    setBarSizeStem(src.barSizeStem);
    setIncludePassive(Boolean(src.includePassive));
    setActivePreset(preset);
  };

  const parsedInput = useMemo<RetainingWallInput | null>(() => {
    const raw: Partial<RetainingWallInput> = {
      barSizeStem,
      includePassive,
    };

    for (const [key, value] of Object.entries(draft)) {
      const num = Number(value);
      if (!Number.isFinite(num)) return null;
      (raw as Record<string, unknown>)[key] = num;
    }

    return raw as RetainingWallInput;
  }, [draft, barSizeStem, includePassive]);

  const { result, error } = useMemo(() => {
    if (!parsedInput) {
      return { result: null, error: "Please enter valid finite numbers for all input fields." };
    }
    try {
      const res = calculateRetainingWall(parsedInput);
      return { result: res, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Error executing calculation engine.",
      };
    }
  }, [parsedInput]);

  // Diagram scaling computations
  const diagram = useMemo(() => {
    if (!result || !parsedInput) return null;

    const H_total = parsedInput.H_stem + parsedInput.t_footing;
    const B = parsedInput.B;
    const maxDim = Math.max(H_total, B, 3000);

    const scale = 160 / maxDim;
    const wFoot = B * scale;
    const hFoot = parsedInput.t_footing * scale;
    const wToe = parsedInput.B_toe * scale;
    const wStemBase = parsedInput.t_base * scale;
    const wStemTop = parsedInput.t_top * scale;
    const hStem = parsedInput.H_stem * scale;
    const wHeel = (B - parsedInput.B_toe - parsedInput.t_base) * scale;

    const footLeft = 140;
    const footBottom = 200;
    const footTop = footBottom - hFoot;
    const stemLeft = footLeft + wToe;
    const stemBottom = footTop;
    const stemTop = stemBottom - hStem;

    return {
      footLeft,
      footBottom,
      footTop,
      wFoot,
      hFoot,
      wToe,
      wStemBase,
      wStemTop,
      hStem,
      wHeel,
      stemLeft,
      stemBottom,
      stemTop,
    };
  }, [result, parsedInput]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          LINKOTEQ / FOUNDATIONS / CANADIAN &amp; CLASSICAL GEOTECHNICAL PREVIEW
        </span>
        <h2 className={styles.title}>Retaining Wall Stability Checks</h2>
        <p className={styles.description}>
          Rigorous stability, bearing pressure, middle-third kern, and stem structural design checks for
          reinforced concrete cantilever retaining walls supporting granular backfill and uniform surcharge per
          CFEM Limit States, NBCC 2020, and CSA A23.3:19.
        </p>

        {/* Preset Selector Bar */}
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Engineering presets:</span>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "standard" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("standard")}
          >
            Standard Cantilever Wall (3.5 m, Level)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "sloped" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("sloped")}
          >
            Sloped Backfill Wall (4.0 m, β = 12°)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "surcharge" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("surcharge")}
          >
            High Surcharge Commercial (3.0 m, q = 20 kPa)
          </button>
        </div>
      </header>

      <div className={styles.workspaceGrid}>
        {/* Input Parameters Panel */}
        <section className={styles.inputPanel}>
          <h3 className={styles.panelTitle}>Design Inputs &amp; Parameters</h3>

          {NUMERIC_GROUPS.map((group) => (
            <div key={group.title} className={styles.fieldGroup}>
              <h4 className={styles.groupTitle}>{group.title}</h4>
              <div className={styles.fieldGrid}>
                {group.fields.map(([key, label, unit]) => (
                  <label key={key} className={styles.fieldLabel}>
                    <span className={styles.labelText}>
                      {label}
                      <span className={styles.unitTag}>{unit}</span>
                    </span>
                    <input
                      type="number"
                      step="any"
                      className={styles.fieldInput}
                      value={draft[key]}
                      onChange={(e) => {
                        setActivePreset("custom");
                        setDraft((prev) => ({ ...prev, [key]: normalizeNumericDraft(e.target.value) }));
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div className={styles.fieldGroup}>
            <h4 className={styles.groupTitle}>Reinforcement &amp; Boundary Options</h4>
            <div className={styles.fieldGrid}>
              <label className={styles.fieldLabel}>
                <span className={styles.labelText}>Stem vertical bar size</span>
                <select
                  className={styles.fieldInput}
                  value={barSizeStem}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setBarSizeStem(e.target.value as CanadianBarSize);
                  }}
                >
                  <option value="15M">15M (200 mm²)</option>
                  <option value="20M">20M (300 mm²)</option>
                  <option value="25M">25M (500 mm²)</option>
                  <option value="30M">30M (700 mm²)</option>
                  <option value="35M">35M (1000 mm²)</option>
                </select>
              </label>

              <label className={styles.fieldLabel}>
                <span className={styles.labelText}>Toe passive earth pressure</span>
                <select
                  className={styles.fieldInput}
                  value={includePassive ? "yes" : "no"}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setIncludePassive(e.target.value === "yes");
                  }}
                >
                  <option value="no">Neglect toe passive resistance (Conservative)</option>
                  <option value="yes">Include toe passive resistance (Kp)</option>
                </select>
              </label>
            </div>
          </div>
        </section>

        {/* Results & Verification Panel */}
        <section className={styles.resultPanel}>
          <h3 className={styles.panelTitle}>Engineering Results &amp; Checks</h3>

          {error && <div className={styles.errorBanner}>{error}</div>}

          {result && (
            <>
              {/* Primary Status Banner */}
              <div
                className={`${styles.summaryCard} ${
                  result.overallSatisfied ? styles.summarySuccess : styles.summaryWarning
                }`}
              >
                <div className={styles.summaryTop}>
                  <span className={styles.summaryLabel}>Overall Verification Status</span>
                  <span
                    className={
                      result.overallSatisfied ? styles.statusBadgePass : styles.statusBadgeFail
                    }
                  >
                    {result.overallSatisfied ? "PASS" : "REVISE"}
                  </span>
                </div>
                <p className={styles.summaryDetail}>
                  {result.overallSatisfied
                    ? "All overturning stability, sliding safety, middle-third kern contact, soil bearing, and stem structural checks satisfied."
                    : "One or more stability safety factors, soil bearing pressures, or stem structural capacities exceed allowable limits."}
                </p>
              </div>

              {/* Key Output Metrics Grid */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Overturning Safety FS_ot</span>
                  <span className={styles.metricValue}>{fmt(result.FS_OT, 2)}</span>
                  <span className={styles.metricSub}>
                    Min req: {fmt(Number(draft.minFS_OT), 2)} (Ratio: {fmt(result.overturningRatio, 3)})
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Sliding Safety FS_sl</span>
                  <span className={styles.metricValue}>{fmt(result.FS_SL, 2)}</span>
                  <span className={styles.metricSub}>
                    Min req: {fmt(Number(draft.minFS_SL), 2)} (Ratio: {fmt(result.slidingRatio, 3)})
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Service Peak Bearing (SLS)</span>
                  <span className={styles.metricValue}>{fmt(result.q_toe_SLS, 1)} kPa</span>
                  <span className={styles.metricSub}>
                    Capacity qa: {fmt(Number(draft.qa), 0)} kPa (Ratio: {fmt(result.bearingRatio_SLS, 3)})
                  </span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Stem Base Flexure Mf (ULS)</span>
                  <span className={styles.metricValue}>{fmt(result.Mf_stem, 1)} kN·m/m</span>
                  <span className={styles.metricSub}>
                    Capacity Mr: {fmt(result.Mr_stem, 1)} kN·m/m (Ratio: {fmt(result.flexureRatio_stem, 3)})
                  </span>
                </div>
              </div>

              {/* Dynamic Engineering Diagram */}
              {diagram && (
                <div className={styles.diagramContainer}>
                  <h4 className={styles.diagramHeading}>
                    Dynamic Geometry, Lateral Earth Pressure &amp; Soil Reaction
                  </h4>
                  <svg
                    viewBox="0 0 540 250"
                    className={styles.moduleDiagram}
                    role="img"
                    aria-label="Dimensioned cross-section of cantilever retaining wall showing backfill pressure, resultant eccentricity, and base soil reactions"
                  >
                    <title>Retaining Wall dynamic schematic</title>

                    {/* Backfill soil hatched region */}
                    <polygon
                      points={`${diagram.stemLeft + diagram.wStemBase},${diagram.stemBottom} ${diagram.stemLeft + diagram.wStemTop},${diagram.stemTop} 490,${diagram.stemTop - (parsedInput ? Math.tan(((parsedInput.betaBackfill ?? 0) * Math.PI) / 180) * (490 - (diagram.stemLeft + diagram.wStemTop)) : 0)} 490,${diagram.footBottom} ${diagram.footLeft + diagram.wFoot},${diagram.footBottom} ${diagram.footLeft + diagram.wFoot},${diagram.footTop}`}
                      fill="#f4efe6"
                      stroke="#d4be9f"
                      strokeWidth="1.2"
                    />

                    {/* Ground line behind wall */}
                    <line
                      x1={diagram.stemLeft + diagram.wStemTop}
                      y1={diagram.stemTop}
                      x2="510"
                      y2={
                        diagram.stemTop -
                        (parsedInput
                          ? Math.tan(((parsedInput.betaBackfill ?? 0) * Math.PI) / 180) *
                            (510 - (diagram.stemLeft + diagram.wStemTop))
                          : 0)
                      }
                      stroke="#8b7355"
                      strokeWidth="2"
                    />
                    <text
                      x="440"
                      y={diagram.stemTop - 8}
                      fontSize="10"
                      fontWeight="700"
                      fill="#8b7355"
                    >
                      Backfill (φ={draft.phiSoil}°)
                    </text>

                    {/* Soil cover over toe */}
                    <rect
                      x={diagram.footLeft}
                      y={diagram.footTop - (parsedInput?.h_toe_soil ? parsedInput.h_toe_soil * (160 / Math.max(parsedInput.H_stem + parsedInput.t_footing, parsedInput.B, 3000)) : 15)}
                      width={diagram.wToe}
                      height={parsedInput?.h_toe_soil ? parsedInput.h_toe_soil * (160 / Math.max(parsedInput.H_stem + parsedInput.t_footing, parsedInput.B, 3000)) : 15}
                      fill="#e8ded1"
                      stroke="#c4af96"
                      strokeWidth="1"
                    />

                    {/* Concrete Footing Pad */}
                    <rect
                      x={diagram.footLeft}
                      y={diagram.footTop}
                      width={diagram.wFoot}
                      height={diagram.hFoot}
                      fill="#dbe6e8"
                      stroke="#3a5159"
                      strokeWidth="1.8"
                    />

                    {/* Concrete Tapered Stem */}
                    <polygon
                      points={`${diagram.stemLeft},${diagram.stemBottom} ${diagram.stemLeft},${diagram.stemTop} ${diagram.stemLeft + diagram.wStemTop},${diagram.stemTop} ${diagram.stemLeft + diagram.wStemBase},${diagram.stemBottom}`}
                      fill="#b5c8cb"
                      stroke="#2f4b53"
                      strokeWidth="1.8"
                    />

                    {/* Stem label */}
                    <text
                      x={diagram.stemLeft + diagram.wStemTop / 2}
                      y={diagram.stemTop + diagram.hStem / 2}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#143b47"
                    >
                      Stem
                    </text>

                    {/* Active Lateral Thrust Vectors (Red arrows) */}
                    <g stroke="#b44d38" strokeWidth="2">
                      {/* Triangular soil pressure arrow at H/3 */}
                      <line
                        x1={diagram.footLeft + diagram.wFoot + 45}
                        y1={diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3}
                        x2={diagram.footLeft + diagram.wFoot + 4}
                        y2={diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3}
                      />
                      <polygon
                        points={`${diagram.footLeft + diagram.wFoot + 4},${diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3} ${diagram.footLeft + diagram.wFoot + 14},${diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3 - 4} ${diagram.footLeft + diagram.wFoot + 14},${diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3 + 4}`}
                        fill="#b44d38"
                      />
                      <text
                        x={diagram.footLeft + diagram.wFoot + 48}
                        y={diagram.footBottom - (diagram.hStem + diagram.hFoot) / 3 + 4}
                        fontSize="10"
                        fontWeight="700"
                        fill="#b44d38"
                      >
                        Pa ({fmt(result.Fh_total, 1)} kN/m)
                      </text>

                      {/* Surcharge arrows on backfill if q > 0 */}
                      {Number(draft.q_surcharge) > 0 && (
                        <g>
                          <line
                            x1={diagram.stemLeft + diagram.wStemTop + 40}
                            y1={diagram.stemTop - 25}
                            x2={diagram.stemLeft + diagram.wStemTop + 40}
                            y2={diagram.stemTop - 4}
                          />
                          <polygon
                            points={`${diagram.stemLeft + diagram.wStemTop + 40},${diagram.stemTop - 4} ${diagram.stemLeft + diagram.wStemTop + 37},${diagram.stemTop - 12} ${diagram.stemLeft + diagram.wStemTop + 43},${diagram.stemTop - 12}`}
                            fill="#b44d38"
                          />
                          <text
                            x={diagram.stemLeft + diagram.wStemTop + 50}
                            y={diagram.stemTop - 12}
                            fontSize="9"
                            fontWeight="700"
                            fill="#b44d38"
                          >
                            q = {draft.q_surcharge} kPa
                          </text>
                        </g>
                      )}
                    </g>

                    {/* Resultant location x_res & Eccentricity */}
                    <g transform={`translate(${diagram.footLeft}, ${diagram.footBottom})`}>
                      {/* Base center dash */}
                      <line
                        x1={diagram.wFoot / 2}
                        y1="-5"
                        x2={diagram.wFoot / 2}
                        y2="15"
                        stroke="#527079"
                        strokeDasharray="3 2"
                        strokeWidth="1.2"
                      />
                      <text
                        x={diagram.wFoot / 2}
                        y="26"
                        textAnchor="middle"
                        fontSize="9"
                        fill="#527079"
                      >
                        CL
                      </text>

                      {/* Vertical Resultant Vector */}
                      <line
                        x1={(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot}
                        y1="38"
                        x2={(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot}
                        y2="2"
                        stroke="#18756a"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`${(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot},2 ${(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot - 4},10 ${(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot + 4},10`}
                        fill="#18756a"
                      />
                      <text
                        x={(result.x_res / (parsedInput?.B ? parsedInput.B / 1000 : 2.4)) * diagram.wFoot}
                        y="48"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#18756a"
                      >
                        R = {fmt(result.N, 1)} kN/m (e = {fmt(result.eccentricity, 2)} m)
                      </text>
                    </g>

                    {/* Toe pressure and Heel pressure labels */}
                    <text
                      x={diagram.footLeft}
                      y={diagram.footBottom + 16}
                      fontSize="10"
                      fontWeight="700"
                      fill="#143b47"
                    >
                      q_toe = {fmt(result.q_toe_SLS, 1)} kPa
                    </text>
                    <text
                      x={diagram.footLeft + diagram.wFoot}
                      y={diagram.footBottom + 16}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="700"
                      fill="#143b47"
                    >
                      q_heel = {fmt(result.q_heel_SLS, 1)} kPa
                    </text>
                  </svg>
                </div>
              )}

              {/* Detailed Engineering Check Rows Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.checkTable}>
                  <thead>
                    <tr>
                      <th>Check</th>
                      <th>Clause / Standard</th>
                      <th>Demand</th>
                      <th>Capacity</th>
                      <th>Ratio</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.checks.map((check) => (
                      <tr key={check.id}>
                        <td>
                          <strong>{check.label}</strong>
                          <div className={styles.tableSub}>{check.note}</div>
                        </td>
                        <td>{check.clause}</td>
                        <td>
                          {fmt(check.demand, 2)} {check.unit}
                        </td>
                        <td>
                          {fmt(check.capacity, 2)} {check.unit}
                        </td>
                        <td className={check.satisfied ? styles.ratioPass : styles.ratioFail}>
                          {fmt(check.ratio, 3)}
                        </td>
                        <td>
                          <span
                            className={
                              check.satisfied ? styles.statusBadgePass : styles.statusBadgeFail
                            }
                          >
                            {check.satisfied ? "OK" : "REVISE"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
