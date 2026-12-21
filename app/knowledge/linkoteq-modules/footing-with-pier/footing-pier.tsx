"use client";

import { useMemo, useState } from "react";
import {
  calculateFootingWithPier,
  FOOTING_WITH_PIER_WORKBOOK_A32MAX,
  FOOTING_WITH_PIER_WORKBOOK_A33MAX,
  FOOTING_WITH_PIER_WORKBOOK_B32MAX,
  type CanadianBarSize,
  type ColumnLocation,
  type FootingWithPierInput,
} from "@/lib/linkoteq-modules/footing-with-pier";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type NumericKey = Exclude<
  keyof FootingWithPierInput,
  "barSizeX" | "barSizeY" | "effectiveDepthBarSize" | "columnLocation"
>;

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "Geotechnical capacities & materials (SI)",
    fields: [
      ["qsf", "Factored soil bearing ULS (qsf)", "kPa"],
      ["qst", "Service soil bearing SLS (qst)", "kPa"],
      ["gammaSoil", "Soil unit weight γ_soil", "kN/m³"],
      ["gammaConcrete", "Concrete unit weight γ_c", "kN/m³"],
      ["fc", "Concrete compressive strength f'c", "MPa"],
      ["fy", "Reinforcement yield strength fy", "MPa"],
      ["lambda", "Density factor λ (1.0 = NW)", "—"],
    ],
  },
  {
    title: "Footing & pier geometry",
    fields: [
      ["D", "Bearing depth from grade D", "mm"],
      ["Fx", "Footing length Fx", "mm"],
      ["Fy", "Footing width Fy", "mm"],
      ["Ft", "Footing slab thickness Ft", "mm"],
      ["Px", "Pier dimension along X (Px)", "mm"],
      ["Py", "Pier dimension along Y (Py)", "mm"],
      ["Poff", "Pier reveal above grade Poff", "mm"],
      ["clearCover", "Clear cover to bottom steel", "mm"],
    ],
  },
  {
    title: "Applied superstructure & surcharge loads",
    fields: [
      ["Lz", "Factored axial load Lz / Pz", "kN"],
      ["Lx", "Factored lateral shear Lx", "kN"],
      ["Ly", "Factored lateral shear Ly", "kN"],
      ["Mx", "Factored applied moment Mx", "kN·m"],
      ["My", "Factored applied moment My", "kN·m"],
      ["w1_ULS", "Ground surcharge w1 (ULS)", "kPa"],
      ["w1_SLS", "Ground surcharge w1 (SLS)", "kPa"],
    ],
  },
  {
    title: "Bottom mat reinforcement spacing",
    fields: [
      ["barSpacingX", "Spacing in X direction (sx)", "mm"],
      ["barSpacingY", "Spacing in Y direction (sy)", "mm"],
    ],
  },
];

function toDraft(src: FootingWithPierInput): Record<NumericKey, string> {
  return {
    qsf: String(src.qsf),
    qst: String(src.qst),
    gammaSoil: String(src.gammaSoil),
    gammaConcrete: String(src.gammaConcrete),
    fc: String(src.fc),
    fy: String(src.fy),
    lambda: String(src.lambda),
    D: String(src.D),
    Fx: String(src.Fx),
    Fy: String(src.Fy),
    Ft: String(src.Ft),
    Px: String(src.Px),
    Py: String(src.Py),
    Poff: String(src.Poff),
    clearCover: String(src.clearCover),
    Lz: String(src.Lz),
    Lx: String(src.Lx),
    Ly: String(src.Ly),
    Mx: String(src.Mx),
    My: String(src.My),
    w1_ULS: String(src.w1_ULS),
    w1_SLS: String(src.w1_SLS),
    deadLoadFactorPier: String(src.deadLoadFactorPier ?? 1.4),
    barSpacingX: String(src.barSpacingX),
    barSpacingY: String(src.barSpacingY),
  };
}

const fmt = (value: number, digits = 2) =>
  value.toLocaleString("en-CA", { maximumFractionDigits: digits });

export default function FootingWithPierWorkspace() {
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(FOOTING_WITH_PIER_WORKBOOK_A32MAX),
  );
  const [barSizeX, setBarSizeX] = useState<CanadianBarSize>(
    FOOTING_WITH_PIER_WORKBOOK_A32MAX.barSizeX,
  );
  const [barSizeY, setBarSizeY] = useState<CanadianBarSize>(
    FOOTING_WITH_PIER_WORKBOOK_A32MAX.barSizeY,
  );
  const [columnLocation, setColumnLocation] = useState<ColumnLocation>("interior");
  const [activePreset, setActivePreset] = useState<"A32MAX" | "A33MAX" | "B32MAX" | "custom">("A32MAX");

  const loadPreset = (preset: "A32MAX" | "A33MAX" | "B32MAX") => {
    let src = FOOTING_WITH_PIER_WORKBOOK_A32MAX;
    if (preset === "A33MAX") src = FOOTING_WITH_PIER_WORKBOOK_A33MAX;
    if (preset === "B32MAX") src = FOOTING_WITH_PIER_WORKBOOK_B32MAX;

    setDraft(toDraft(src));
    setBarSizeX(src.barSizeX);
    setBarSizeY(src.barSizeY);
    setColumnLocation(src.columnLocation ?? "interior");
    setActivePreset(preset);
  };

  const evaluation = useMemo(() => {
    try {
      const missing = NUMERIC_GROUPS.flatMap((g) => g.fields).find(
        ([key]) => !draft[key] || !draft[key].trim(),
      );
      if (missing) {
        throw new Error(`${missing[1]} is required.`);
      }
      const parsed: FootingWithPierInput = {
        qsf: Number(draft.qsf),
        qst: Number(draft.qst),
        gammaSoil: Number(draft.gammaSoil),
        gammaConcrete: Number(draft.gammaConcrete),
        fc: Number(draft.fc),
        fy: Number(draft.fy),
        lambda: Number(draft.lambda),
        D: Number(draft.D),
        Fx: Number(draft.Fx),
        Fy: Number(draft.Fy),
        Ft: Number(draft.Ft),
        Px: Number(draft.Px),
        Py: Number(draft.Py),
        Poff: Number(draft.Poff),
        clearCover: Number(draft.clearCover),
        effectiveDepthBarSize: "30M",
        columnLocation,
        Lz: Number(draft.Lz),
        Lx: Number(draft.Lx),
        Ly: Number(draft.Ly),
        Mx: Number(draft.Mx),
        My: Number(draft.My),
        w1_ULS: Number(draft.w1_ULS),
        w1_SLS: Number(draft.w1_SLS),
        deadLoadFactorPier: Number(draft.deadLoadFactorPier),
        barSizeX,
        barSpacingX: Number(draft.barSpacingX),
        barSizeY,
        barSpacingY: Number(draft.barSpacingY),
      };

      const result = calculateFootingWithPier(parsed);
      return { result, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation failed.",
      };
    }
  }, [draft, barSizeX, barSizeY, columnLocation]);

  const { result, error } = evaluation;

  // Dynamic schematic geometry scaling for SVG diagrams
  const diagram = useMemo(() => {
    if (!result) return null;
    const Fx = Number(draft.Fx) || 3600;
    const Fy = Number(draft.Fy) || 4000;
    const Px = Number(draft.Px) || 866;
    const Py = Number(draft.Py) || 1150;
    const Ft = Number(draft.Ft) || 800;
    const Pl = result.Pl;
    const Poff = Number(draft.Poff) || 350;

    // Plan view dimensions (box 260 x 200)
    const maxDimPlan = Math.max(Fx, Fy);
    const planScale = 180 / maxDimPlan;
    const planFootW = Fx * planScale;
    const planFootH = Fy * planScale;
    const planPierW = Px * planScale;
    const planPierH = Py * planScale;

    // Elevation view dimensions (box 260 x 200)
    const totalH = Ft + Pl + Poff;
    const elevScaleY = 160 / Math.max(totalH, 2000);
    const elevScaleX = 220 / Math.max(Fx, 3000);

    const elevFootW = Fx * elevScaleX;
    const elevFootH = Ft * elevScaleY;
    const elevPierW = Px * elevScaleX;
    const elevPierH = Pl * elevScaleY;
    const elevPoffH = Poff * elevScaleY;

    return {
      planFootW,
      planFootH,
      planPierW,
      planPierH,
      elevFootW,
      elevFootH,
      elevPierW,
      elevPierH,
      elevPoffH,
    };
  }, [result, draft]);

  return (
    <div className={styles.container}>
      <header className={styles.workspaceHeader}>
        <div className={styles.titleRow}>
          <h2>Footing with Pier Workspace</h2>
          <span className={styles.statusValidated}>BETA · PREVIEW</span>
        </div>
        <p className={styles.lede}>
          Isolated reinforced concrete spread footing supporting an integral concrete pier per{" "}
          <strong>CSA A23.3:19 §13.3.4</strong> (two-way punching shear), <strong>CSA A23.3:19 §10</strong>{" "}
          (trapezoidal flexure), and Canadian Geotechnical Limit States (ULS/SLS gross soil bearing).
        </p>

        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Authoritative presets:</span>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "A32MAX" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("A32MAX")}
          >
            Workbook Case A32MAX (3.6×4.0 m)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "A33MAX" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("A33MAX")}
          >
            Workbook Case A33MAX (3.6×3.6 m)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${activePreset === "B32MAX" ? styles.presetBtnActive : ""}`}
            onClick={() => loadPreset("B32MAX")}
          >
            Workbook Case B32MAX (3.3×3.8 m)
          </button>
        </div>
      </header>

      <div className={styles.workspaceGrid}>
        {/* Input Parameters Form */}
        <section className={styles.inputPanel}>
          <h3 className={styles.panelTitle}>Design Inputs &amp; Detailing</h3>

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
            <h4 className={styles.groupTitle}>Bar selection &amp; boundary conditions</h4>
            <div className={styles.fieldGrid}>
              <label className={styles.fieldLabel}>
                <span className={styles.labelText}>Bar size X (Bottom mat)</span>
                <select
                  className={styles.fieldInput}
                  value={barSizeX}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setBarSizeX(e.target.value as CanadianBarSize);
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
                <span className={styles.labelText}>Bar size Y (Bottom mat)</span>
                <select
                  className={styles.fieldInput}
                  value={barSizeY}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setBarSizeY(e.target.value as CanadianBarSize);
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
                <span className={styles.labelText}>Pier location factor</span>
                <select
                  className={styles.fieldInput}
                  value={columnLocation}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setColumnLocation(e.target.value as ColumnLocation);
                  }}
                >
                  <option value="interior">Interior column (αs = 4)</option>
                  <option value="edge">Edge column (αs = 3)</option>
                  <option value="corner">Corner column (αs = 2)</option>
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
                    ? "All geotechnical soil bearing, CSA two-way punching shear, and bottom flexural reinforcement checks satisfied."
                    : "One or more geotechnical or structural checks exceed capacity limit states."}
                </p>
              </div>

              {/* Key Output Metrics Grid */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Factored ULS Soil Pressure</span>
                  <span className={styles.metricValue}>{fmt(result.qTotal_ULS, 1)} kPa</span>
                  <span className={styles.metricSub}>Capacity qsf: {fmt(Number(draft.qsf), 0)} kPa (ratio: {fmt(result.bearingRatio_ULS, 3)})</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Service SLS Soil Pressure</span>
                  <span className={styles.metricValue}>{fmt(result.qTotal_SLS, 1)} kPa</span>
                  <span className={styles.metricSub}>Capacity qst: {fmt(Number(draft.qst), 0)} kPa (ratio: {fmt(result.bearingRatio_SLS, 3)})</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Two-Way Shear Stress vf</span>
                  <span className={styles.metricValue}>{fmt(result.vf, 3)} MPa</span>
                  <span className={styles.metricSub}>Resistance vr: {fmt(result.vr, 3)} MPa (ratio: {fmt(result.punchingRatio, 3)})</span>
                </div>

                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Flexure Steel X (sx={draft.barSpacingX} mm)</span>
                  <span className={styles.metricValue}>{fmt(result.flexureX.AsProv, 0)} mm²/m</span>
                  <span className={styles.metricSub}>Req: {fmt(result.flexureX.AsReq, 0)} mm²/m (ratio: {fmt(result.flexureX.ratio, 3)})</span>
                </div>
              </div>

              {/* Dynamic Parameter SVG Diagram */}
              {diagram && (
                <div className={styles.diagramContainer}>
                  <h4 className={styles.diagramHeading}>
                    Dynamic Geometry &amp; Punching / Trapezoidal Section
                  </h4>
                  <svg
                    viewBox="0 0 540 240"
                    className={styles.moduleDiagram}
                    role="img"
                    aria-label="Dimensioned plan and elevation view of footing with pier showing critical punching perimeter and flexural tributary area"
                  >
                    <title>Footing with Pier dynamic schematic</title>
                    {/* Left: Plan View */}
                    <g transform="translate(30, 25)">
                      <text x="75" y="12" textAnchor="middle" fontSize="12" fontWeight="700" fill="#143b47">
                        Plan View (Fx × Fy)
                      </text>
                      {/* Footing slab */}
                      <rect
                        x={75 - diagram.planFootW / 2}
                        y={105 - diagram.planFootH / 2}
                        width={diagram.planFootW}
                        height={diagram.planFootH}
                        fill="#edf3f4"
                        stroke="#527079"
                        strokeWidth="1.5"
                      />
                      {/* Red trapezoid tributary area X */}
                      <polygon
                        points={`${75 + diagram.planPierW / 2},${105 - diagram.planPierH / 2} ${75 + diagram.planFootW / 2},${105 - diagram.planFootH / 2} ${75 + diagram.planFootW / 2},${105 + diagram.planFootH / 2} ${75 + diagram.planPierW / 2},${105 + diagram.planPierH / 2}`}
                        fill="#fca5a5"
                        fillOpacity="0.4"
                        stroke="#dc2626"
                        strokeWidth="1.2"
                      />
                      {/* Punching perimeter b0 at d/2 */}
                      <rect
                        x={75 - (diagram.planPierW + (result.d * 180 / Math.max(Number(draft.Fx), Number(draft.Fy)))) / 2}
                        y={105 - (diagram.planPierH + (result.d * 180 / Math.max(Number(draft.Fx), Number(draft.Fy)))) / 2}
                        width={diagram.planPierW + (result.d * 180 / Math.max(Number(draft.Fx), Number(draft.Fy)))}
                        height={diagram.planPierH + (result.d * 180 / Math.max(Number(draft.Fx), Number(draft.Fy)))}
                        fill="none"
                        stroke="#b44d38"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                      {/* Pier */}
                      <rect
                        x={75 - diagram.planPierW / 2}
                        y={105 - diagram.planPierH / 2}
                        width={diagram.planPierW}
                        height={diagram.planPierH}
                        fill="#b5c8cb"
                        stroke="#2f4b53"
                        strokeWidth="1.5"
                      />
                      <text x="75" y="109" textAnchor="middle" fontSize="10" fontWeight="700" fill="#143b47">
                        Pier
                      </text>
                      <text x="75" y="195" textAnchor="middle" fontSize="10" fill="#527079">
                        b0 perimeter (dashed red)
                      </text>
                    </g>

                    {/* Right: Elevation View */}
                    <g transform="translate(290, 25)">
                      <text x="110" y="12" textAnchor="middle" fontSize="12" fontWeight="700" fill="#143b47">
                        Elevation View (Ft, Pl, Poff)
                      </text>
                      {/* Ground line */}
                      <line x1="10" y1="65" x2="210" y2="65" stroke="#718b92" strokeWidth="1.5" strokeDasharray="5 3"/>
                      <text x="180" y="60" fontSize="9" fill="#718b92">Grade</text>
                      {/* Pier projecting above footing */}
                      <rect
                        x={110 - diagram.elevPierW / 2}
                        y={65 - diagram.elevPoffH}
                        width={diagram.elevPierW}
                        height={diagram.elevPoffH + diagram.elevPierH}
                        fill="#b5c8cb"
                        stroke="#2f4b53"
                        strokeWidth="1.5"
                      />
                      {/* Footing pad */}
                      <rect
                        x={110 - diagram.elevFootW / 2}
                        y={65 + diagram.elevPierH}
                        width={diagram.elevFootW}
                        height={diagram.elevFootH}
                        fill="#dbe6e8"
                        stroke="#527079"
                        strokeWidth="1.5"
                      />
                      {/* Axial load vector Lz */}
                      <line
                        x1="110"
                        y1="18"
                        x2="110"
                        y2={60 - diagram.elevPoffH}
                        stroke="#b44d38"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`106,${52 - diagram.elevPoffH} 110,${60 - diagram.elevPoffH} 114,${52 - diagram.elevPoffH}`}
                        fill="#b44d38"
                      />
                      <text x="120" y="35" fontSize="11" fontWeight="700" fill="#b44d38">
                        Lz ({fmt(Number(draft.Lz), 0)} kN)
                      </text>

                      {/* Upward soil reaction arrows */}
                      <g stroke="#18756a" strokeWidth="1.2">
                        {[-0.4, -0.2, 0, 0.2, 0.4].map((offset) => (
                          <g key={offset}>
                            <line
                              x1={110 + offset * diagram.elevFootW}
                              y1={65 + diagram.elevPierH + diagram.elevFootH + 20}
                              x2={110 + offset * diagram.elevFootW}
                              y2={65 + diagram.elevPierH + diagram.elevFootH + 2}
                            />
                            <polygon
                              points={`${108 + offset * diagram.elevFootW},${65 + diagram.elevPierH + diagram.elevFootH + 8} ${110 + offset * diagram.elevFootW},${65 + diagram.elevPierH + diagram.elevFootH + 2} ${112 + offset * diagram.elevFootW},${65 + diagram.elevPierH + diagram.elevFootH + 8}`}
                              fill="#18756a"
                            />
                          </g>
                        ))}
                      </g>
                      <text x="110" y={65 + diagram.elevPierH + diagram.elevFootH + 34} textAnchor="middle" fontSize="10" fontWeight="700" fill="#18756a">
                        qTotal,ULS = {fmt(result.qTotal_ULS, 1)} kPa
                      </text>
                    </g>
                  </svg>
                </div>
              )}

              {/* Detailed Engineering Check Rows Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.checkTable}>
                  <thead>
                    <tr>
                      <th>Check</th>
                      <th>Clause</th>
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
