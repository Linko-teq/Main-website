"use client";

import { useMemo, useState } from "react";
import {
  calculateSlabOnGrade,
  SLAB_ON_GRADE_PRESETS,
  type RebarSize,
  type SlabOnGradeInput,
  type SlabOnGradeOutput,
  type SlabOnGradePreset,
} from "@/lib/linkoteq-modules/slab-on-grade";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type NumericKey =
  | "slabThickness"
  | "fc"
  | "subgradeModulus_k"
  | "poissonRatio"
  | "concreteDensity"
  | "safetyFactorWheel"
  | "safetyFactorPost"
  | "safetyFactorUniform"
  | "wheelLoad"
  | "wheelContactWidth"
  | "wheelContactLength"
  | "jointLoadTransfer"
  | "postLoad"
  | "basePlateWidth"
  | "basePlateLength"
  | "uniformLoad"
  | "aisleWidth"
  | "wallLineLoad"
  | "allowableSoilBearing"
  | "jointSpacing"
  | "subgradeFrictionCoeff"
  | "rebarYieldStrength"
  | "rebarSpacing";

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "Slab Section & Subgrade Properties",
    fields: [
      ["slabThickness", "Slab thickness h", "mm"],
      ["fc", "Concrete strength f'c", "MPa"],
      ["subgradeModulus_k", "Subgrade reaction modulus k", "MPa/m"],
      ["poissonRatio", "Concrete Poisson's ratio ν", "—"],
      ["concreteDensity", "Concrete unit weight γ_c", "kN/m³"],
    ],
  },
  {
    title: "Concentrated Wheel & Axle Loading",
    fields: [
      ["wheelLoad", "Wheel concentrated load P_wheel", "kN"],
      ["wheelContactWidth", "Tire contact width b_w", "mm"],
      ["wheelContactLength", "Tire contact length L_w", "mm"],
      ["jointLoadTransfer", "Joint load transfer efficiency η", "—"],
      ["safetyFactorWheel", "Safety factor for wheels (FS)", "—"],
    ],
  },
  {
    title: "Warehouse Rack Post & Punching Shear",
    fields: [
      ["postLoad", "Rack post concentrated load P_post", "kN"],
      ["basePlateWidth", "Base plate width B_p", "mm"],
      ["basePlateLength", "Base plate length L_p", "mm"],
      ["safetyFactorPost", "Safety factor for posts (FS)", "—"],
    ],
  },
  {
    title: "Storage Bays, Aisles & Partition Loading",
    fields: [
      ["uniformLoad", "Bay uniform storage load q", "kPa"],
      ["aisleWidth", "Storage aisle width W_aisle", "mm"],
      ["wallLineLoad", "Partition wall line load P_wall", "kN/m"],
      ["safetyFactorUniform", "Safety factor for uniform (FS)", "—"],
    ],
  },
  {
    title: "Joints, Subgrade Drag & Crack Control",
    fields: [
      ["jointSpacing", "Contraction joint spacing L_joint", "m"],
      ["subgradeFrictionCoeff", "Subgrade friction coefficient μ", "—"],
      ["allowableSoilBearing", "Allowable soil bearing q_allow", "kPa"],
      ["rebarYieldStrength", "Steel yield strength f_y", "MPa"],
      ["rebarSpacing", "Rebar spacing s", "mm"],
    ],
  },
];

function toDraft(src: SlabOnGradeInput): Record<NumericKey, string> {
  return {
    slabThickness: String(src.slabThickness),
    fc: String(src.fc),
    subgradeModulus_k: String(src.subgradeModulus_k),
    poissonRatio: String(src.poissonRatio ?? 0.15),
    concreteDensity: String(src.concreteDensity ?? 24.0),
    safetyFactorWheel: String(src.safetyFactorWheel ?? 1.70),
    safetyFactorPost: String(src.safetyFactorPost ?? 1.50),
    safetyFactorUniform: String(src.safetyFactorUniform ?? 1.50),
    wheelLoad: String(src.wheelLoad),
    wheelContactWidth: String(src.wheelContactWidth),
    wheelContactLength: String(src.wheelContactLength),
    jointLoadTransfer: String(src.jointLoadTransfer ?? 0.25),
    postLoad: String(src.postLoad),
    basePlateWidth: String(src.basePlateWidth),
    basePlateLength: String(src.basePlateLength),
    uniformLoad: String(src.uniformLoad),
    aisleWidth: String(src.aisleWidth),
    wallLineLoad: String(src.wallLineLoad),
    allowableSoilBearing: String(src.allowableSoilBearing ?? 150),
    jointSpacing: String(src.jointSpacing),
    subgradeFrictionCoeff: String(src.subgradeFrictionCoeff ?? 1.5),
    rebarYieldStrength: String(src.rebarYieldStrength ?? 400),
    rebarSpacing: String(src.rebarSpacing ?? 300),
  };
}

const fmt = (value: number, digits = 2) =>
  value.toLocaleString("en-CA", { maximumFractionDigits: digits });

export default function SlabOnGradeWorkspace() {
  const [activePreset, setActivePreset] = useState<SlabOnGradePreset | "custom">("heavy-industrial");
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(SLAB_ON_GRADE_PRESETS["heavy-industrial"]),
  );
  const [rebarSize, setRebarSize] = useState<RebarSize>("10M");

  const parsedInput = useMemo<SlabOnGradeInput | null>(() => {
    const num = (k: NumericKey) => {
      const v = Number.parseFloat(draft[k]);
      return Number.isFinite(v) ? v : NaN;
    };

    const parsed: SlabOnGradeInput = {
      slabThickness: num("slabThickness"),
      fc: num("fc"),
      subgradeModulus_k: num("subgradeModulus_k"),
      poissonRatio: num("poissonRatio"),
      concreteDensity: num("concreteDensity"),
      safetyFactorWheel: num("safetyFactorWheel"),
      safetyFactorPost: num("safetyFactorPost"),
      safetyFactorUniform: num("safetyFactorUniform"),
      wheelLoad: num("wheelLoad"),
      wheelContactWidth: num("wheelContactWidth"),
      wheelContactLength: num("wheelContactLength"),
      jointLoadTransfer: num("jointLoadTransfer"),
      postLoad: num("postLoad"),
      basePlateWidth: num("basePlateWidth"),
      basePlateLength: num("basePlateLength"),
      uniformLoad: num("uniformLoad"),
      aisleWidth: num("aisleWidth"),
      wallLineLoad: num("wallLineLoad"),
      allowableSoilBearing: num("allowableSoilBearing"),
      jointSpacing: num("jointSpacing"),
      subgradeFrictionCoeff: num("subgradeFrictionCoeff"),
      rebarYieldStrength: num("rebarYieldStrength"),
      rebarSize,
      rebarSpacing: num("rebarSpacing"),
    };

    return Object.values(parsed).some((v) => typeof v === "number" && Number.isNaN(v))
      ? null
      : parsed;
  }, [draft, rebarSize]);

  const { result, error } = useMemo<{
    result: SlabOnGradeOutput | null;
    error: string | null;
  }>(() => {
    if (!parsedInput) {
      return { result: null, error: "Please enter valid numeric values for all engineering inputs." };
    }
    try {
      const out = calculateSlabOnGrade(parsedInput);
      return { result: out, error: null };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : String(err) };
    }
  }, [parsedInput]);

  const handlePresetChange = (presetKey: SlabOnGradePreset) => {
    setActivePreset(presetKey);
    const p = SLAB_ON_GRADE_PRESETS[presetKey];
    setDraft(toDraft(p));
    if (p.rebarSize) setRebarSize(p.rebarSize);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 className={styles.headerTitle}>Slab-on-Grade Analysis Workspace</h2>
          <p className={styles.headerSubtitle}>
            Elastic Westergaard &amp; Hetenyi foundation analysis for industrial concrete floors per
            ACI 360R-10 and Portland Cement Association (PCA) methods.
          </p>
        </div>

        {/* Preset Selector Buttons */}
        <div className={styles.presetGroup}>
          <span className={styles.presetLabel}>Engineering Presets:</span>
          <button
            type="button"
            className={`${styles.presetBtn} ${
              activePreset === "heavy-industrial" ? styles.presetBtnActive : ""
            }`}
            onClick={() => handlePresetChange("heavy-industrial")}
          >
            Heavy Industrial
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${
              activePreset === "light-commercial" ? styles.presetBtnActive : ""
            }`}
            onClick={() => handlePresetChange("light-commercial")}
          >
            Light Commercial
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${
              activePreset === "logistics-terminal" ? styles.presetBtnActive : ""
            }`}
            onClick={() => handlePresetChange("logistics-terminal")}
          >
            Logistics Terminal
          </button>
        </div>
      </header>

      <div className={styles.grid}>
        {/* Input Controls Panel */}
        <section className={styles.inputPanel}>
          <h3 className={styles.panelTitle}>Design Inputs &amp; Load Cases</h3>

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
            <h4 className={styles.groupTitle}>Reinforcement Configuration</h4>
            <div className={styles.fieldGrid}>
              <label className={styles.fieldLabel}>
                <span className={styles.labelText}>Crack-control rebar / mesh</span>
                <select
                  className={styles.fieldInput}
                  value={rebarSize}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setRebarSize(e.target.value as RebarSize);
                  }}
                >
                  <option value="10M">10M (100 mm²)</option>
                  <option value="15M">15M (200 mm²)</option>
                  <option value="20M">20M (300 mm²)</option>
                  <option value="#3">#3 (71 mm²)</option>
                  <option value="#4">#4 (129 mm²)</option>
                  <option value="#5">#5 (200 mm²)</option>
                  <option value="WWF-6x6-W2.9">WWF 6×6 W2.9/W2.9 (61 mm²/m)</option>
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
                  result.overallStatus === "PASS"
                    ? styles.summarySuccess
                    : result.overallStatus === "REVIEW"
                    ? styles.summaryWarning
                    : styles.summaryDanger
                }`}
              >
                <div className={styles.summaryTop}>
                  <span className={styles.summaryLabel}>Governing Limit State Verification</span>
                  <span
                    className={
                      result.overallStatus === "PASS"
                        ? styles.statusBadgePass
                        : styles.statusBadgeFail
                    }
                  >
                    {result.overallStatus}
                  </span>
                </div>
                <p className={styles.summaryDetail}>
                  {result.overallStatus === "PASS"
                    ? `All Westergaard wheel stresses, rack post punching shears, aisle flexure, and subgrade drag reinforcement satisfy ACI 360R-10 safety criteria. Max UR = ${fmt(
                        result.maxUtilizationRatio,
                        3,
                      )}.`
                    : result.overallStatus === "REVIEW"
                    ? `One or more checks approach or slightly exceed nominal limits (Max UR = ${fmt(
                        result.maxUtilizationRatio,
                        3,
                      )}). Review warnings and joint detailing.`
                    : `Capacity exceeded on governing load case (Max UR = ${fmt(
                        result.maxUtilizationRatio,
                        3,
                      )}). Increase slab thickness or improve subbase compaction.`}
                </p>
              </div>

              {/* Key Output Metrics Grid */}
              <div className={styles.metricGrid}>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Radius of Rel. Stiffness (ℓ)</span>
                  <span className={styles.metricValue}>
                    {fmt(result.radiusRelativeStiffness_ell, 0)}{" "}
                    <span className={styles.metricUnit}>mm</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Modulus of Rupture (fr)</span>
                  <span className={styles.metricValue}>
                    {fmt(result.fr, 2)} <span className={styles.metricUnit}>MPa</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Wheel Interior Stress</span>
                  <span className={styles.metricValue}>
                    {fmt(result.wheelStressInterior, 2)}{" "}
                    <span className={styles.metricUnit}>MPa</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Wheel Doweled Edge Stress</span>
                  <span className={styles.metricValue}>
                    {fmt(result.wheelStressEdgeDoweled, 2)}{" "}
                    <span className={styles.metricUnit}>MPa</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Post Punching Shear</span>
                  <span className={styles.metricValue}>
                    {fmt(result.postPunchingShearStress, 2)}{" "}
                    <span className={styles.metricUnit}>MPa</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Subgrade Contact Pressure</span>
                  <span className={styles.metricValue}>
                    {fmt(result.wheelSubgradeSoilPressure, 1)}{" "}
                    <span className={styles.metricUnit}>kPa</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Subgrade Drag As (Req/Prov)</span>
                  <span className={styles.metricValue}>
                    {fmt(result.requiredRebarArea_As, 0)} / {fmt(result.providedRebarArea_As, 0)}{" "}
                    <span className={styles.metricUnit}>mm²/m</span>
                  </span>
                </div>
                <div className={styles.metricCard}>
                  <span className={styles.metricLabel}>Recommended Joint Spacing</span>
                  <span className={styles.metricValue}>
                    ≤ {fmt(result.maxRecommendedJointSpacing, 1)}{" "}
                    <span className={styles.metricUnit}>m</span>
                  </span>
                </div>
              </div>

              {/* Dynamic Engineering SVG Diagram */}
              <div className={styles.diagramWrapper}>
                <h4 className={styles.diagramTitle}>
                  Dynamic Slab Cross-Section &amp; Load Equilibrium Diagram
                </h4>
                <svg
                  viewBox="0 0 760 300"
                  className={styles.diagramSvg}
                  aria-label="Cross-section diagram of concrete slab on ground on elastic subgrade with wheel and rack post loads"
                >
                  <defs>
                    <pattern id="subgradePattern" width="16" height="16" patternUnits="userSpaceOnUse">
                      <path d="M0 16 L16 0 M0 8 L8 0 M8 16 L16 8" stroke="#d5e1e5" strokeWidth="1" />
                    </pattern>
                    <linearGradient id="slabGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#eef4f6" />
                      <stop offset="100%" stopColor="#d1dde1" />
                    </linearGradient>
                  </defs>

                  {/* Subgrade Soil Base */}
                  <rect x="30" y="170" width="700" height="110" fill="url(#subgradePattern)" />
                  <line x1="30" y1="170" x2="730" y2="170" stroke="#7a979f" strokeWidth="2" strokeDasharray="4 2" />

                  {/* Subgrade spring indicators */}
                  {[80, 160, 240, 320, 400, 480, 560, 640].map((sx) => (
                    <g key={sx} transform={`translate(${sx}, 170)`}>
                      <path
                        d="M0 0 L5 6 L-5 14 L5 22 L-5 30 L0 36"
                        fill="none"
                        stroke="#8ba4ac"
                        strokeWidth="1.5"
                      />
                      <circle cx="0" cy="38" r="2" fill="#8ba4ac" />
                    </g>
                  ))}
                  <text x="680" y="215" fontSize="11" fill="#527079" fontWeight="600">
                    k = {draft.subgradeModulus_k} MPa/m
                  </text>

                  {/* Concrete Slab Panel (Left) */}
                  <rect
                    x="50"
                    y="100"
                    width="310"
                    height="70"
                    fill="url(#slabGrad)"
                    stroke="#143b47"
                    strokeWidth="2"
                  />
                  {/* Concrete Slab Panel (Right) */}
                  <rect
                    x="364"
                    y="100"
                    width="346"
                    height="70"
                    fill="url(#slabGrad)"
                    stroke="#143b47"
                    strokeWidth="2"
                  />

                  {/* Contraction Sawcut Joint */}
                  <polygon points="360,100 364,100 362,120" fill="#b44d38" />
                  <line x1="362" y1="120" x2="362" y2="170" stroke="#b44d38" strokeWidth="1.5" strokeDasharray="3 3" />
                  <text x="362" y="90" fontSize="10" textAnchor="middle" fill="#b44d38" fontWeight="700">
                    Sawcut Joint (d = {fmt(result.recommendedSawcutDepth, 0)} mm)
                  </text>

                  {/* Steel Dowel Bar across Joint */}
                  <rect x="320" y="132" width="84" height="6" fill="#18756a" rx="2" />
                  <text x="362" y="148" fontSize="9" textAnchor="middle" fill="#18756a" fontWeight="600">
                    Dowel Bar (η = {fmt(parsedInput?.jointLoadTransfer ?? 0.25, 2)})
                  </text>

                  {/* Rebar Mesh in Slab */}
                  <line x1="60" y1="124" x2="350" y2="124" stroke="#527079" strokeWidth="1.5" strokeDasharray="6 4" />
                  <line x1="375" y1="124" x2="700" y2="124" stroke="#527079" strokeWidth="1.5" strokeDasharray="6 4" />
                  <text x="620" y="118" fontSize="9" fill="#527079" fontWeight="600">
                    {rebarSize} @ {draft.rebarSpacing} mm
                  </text>

                  {/* Wheel Load Vector & Footprint (Left Panel) */}
                  <g transform="translate(180, 0)">
                    {/* Wheel footprint */}
                    <rect x="-24" y="96" width="48" height="4" fill="#d95d39" />
                    {/* Arrow stem */}
                    <line x1="0" y1="35" x2="0" y2="92" stroke="#d95d39" strokeWidth="4" />
                    {/* Arrow head */}
                    <polygon points="0,96 -7,82 7,82" fill="#d95d39" />
                    <text x="0" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#d95d39">
                      P_wheel = {draft.wheelLoad} kN
                    </text>
                    <text x="0" y="112" textAnchor="middle" fontSize="9" fill="#143b47">
                      bw={draft.wheelContactWidth} mm
                    </text>
                  </g>

                  {/* Rack Post Vector & Base Plate (Right Panel) */}
                  <g transform="translate(540, 0)">
                    {/* Upright column */}
                    <rect x="-10" y="45" width="20" height="50" fill="#143b47" />
                    {/* Base plate */}
                    <rect x="-25" y="95" width="50" height="5" fill="#18756a" />
                    {/* Downward vector */}
                    <line x1="0" y1="20" x2="0" y2="42" stroke="#143b47" strokeWidth="3" />
                    <polygon points="0,44 -5,35 5,35" fill="#143b47" />
                    <text x="0" y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill="#143b47">
                      P_post = {draft.postLoad} kN
                    </text>
                    <text x="0" y="112" textAnchor="middle" fontSize="9" fill="#18756a">
                      Bp={draft.basePlateWidth} mm
                    </text>
                  </g>

                  {/* Thickness Dimension Line (Far Left) */}
                  <line x1="38" y1="100" x2="38" y2="170" stroke="#143b47" strokeWidth="1.2" />
                  <line x1="33" y1="100" x2="43" y2="100" stroke="#143b47" strokeWidth="1.2" />
                  <line x1="33" y1="170" x2="43" y2="170" stroke="#143b47" strokeWidth="1.2" />
                  <text
                    x="25"
                    y="138"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#143b47"
                    transform="rotate(-90 25 138)"
                  >
                    h = {draft.slabThickness} mm
                  </text>

                  {/* Relative Stiffness Dimension Callout */}
                  <line x1="180" y1="245" x2={180 + Math.min(result.radiusRelativeStiffness_ell / 5, 200)} y2="245" stroke="#18756a" strokeWidth="1.5" />
                  <circle cx="180" cy="245" r="3" fill="#18756a" />
                  <circle cx={180 + Math.min(result.radiusRelativeStiffness_ell / 5, 200)} cy="245" r="3" fill="#18756a" />
                  <text x={180 + Math.min(result.radiusRelativeStiffness_ell / 10, 100)} y="260" textAnchor="middle" fontSize="10" fontWeight="600" fill="#18756a">
                    ℓ = {fmt(result.radiusRelativeStiffness_ell, 0)} mm
                  </text>
                </svg>
              </div>

              {/* Detailed Engineering Limit State Checks Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.checkTable}>
                  <thead>
                    <tr>
                      <th>Limit State / Load Case</th>
                      <th>Demand</th>
                      <th>Allowable / Capacity</th>
                      <th>Ratio (UR)</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.checks.map((check) => (
                      <tr key={check.name}>
                        <td>
                          <strong>{check.name}</strong>
                          <div className={styles.tableSub}>{check.note}</div>
                        </td>
                        <td>
                          {fmt(check.demand, 2)} {check.unit}
                        </td>
                        <td>
                          {fmt(check.capacity, 2)} {check.unit}
                        </td>
                        <td
                          className={
                            check.status === "PASS"
                              ? styles.ratioPass
                              : check.status === "REVIEW"
                              ? styles.ratioReview
                              : styles.ratioFail
                          }
                        >
                          {fmt(check.utilizationRatio, 3)}
                        </td>
                        <td>
                          <span
                            className={
                              check.status === "PASS"
                                ? styles.statusBadgePass
                                : styles.statusBadgeFail
                            }
                          >
                            {check.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Warnings Banner if applicable */}
              {result.warnings.length > 0 && (
                <div className={styles.warningList}>
                  <h4 className={styles.warningTitle}>Engineering Notes &amp; Recommendations:</h4>
                  <ul>
                    {result.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
