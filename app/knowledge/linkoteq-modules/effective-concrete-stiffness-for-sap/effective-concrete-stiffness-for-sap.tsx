"use client";

import { useMemo, useState } from "react";
import {
  calculateEffectiveStiffness,
  EFFECTIVE_STIFFNESS_PRESETS,
  type EffectiveInertiaMethod,
  type EffectiveStiffnessInput,
  type EffectiveStiffnessOutput,
  type EffectiveStiffnessPreset,
  type MemberType,
  type StandardCode,
} from "@/lib/linkoteq-modules/effective-concrete-stiffness-for-sap";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type NumericKey =
  | "b"
  | "h"
  | "fc"
  | "fy"
  | "Es"
  | "lambda"
  | "As"
  | "d"
  | "AsPrime"
  | "dPrime"
  | "Ma"
  | "P";

const NUMERIC_KEYS: readonly NumericKey[] = [
  "b",
  "h",
  "fc",
  "fy",
  "Es",
  "lambda",
  "As",
  "d",
  "AsPrime",
  "dPrime",
  "Ma",
  "P",
];

function toDraft(src: EffectiveStiffnessInput): Record<NumericKey, string> {
  return {
    b: String(src.b),
    h: String(src.h),
    fc: String(src.fc),
    fy: String(src.fy),
    Es: String(src.Es ?? 200000),
    lambda: String(src.lambda ?? 1.0),
    As: String(src.As),
    d: String(src.d),
    AsPrime: String(src.AsPrime ?? 0),
    dPrime: String(src.dPrime ?? 60),
    Ma: String(src.Ma),
    P: String(src.P ?? 0),
  };
}

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "1. Cross-Section Geometry & Concrete Materials",
    fields: [
      ["b", "Width b", "mm"],
      ["h", "Total depth h", "mm"],
      ["fc", "Concrete compressive strength f'c", "MPa"],
      ["lambda", "Density factor λ (1.0 = normal)", "—"],
    ],
  },
  {
    title: "2. Reinforcing Steel Detailing",
    fields: [
      ["As", "Tension steel area As", "mm²"],
      ["d", "Effective depth d to As", "mm"],
      ["AsPrime", "Compression steel area As'", "mm²"],
      ["dPrime", "Depth d' to As'", "mm"],
      ["fy", "Steel yield strength fy", "MPa"],
      ["Es", "Steel modulus Es", "MPa"],
    ],
  },
  {
    title: "3. Service Demand Loads",
    fields: [
      ["Ma", "Applied service moment Ma", "kN·m"],
      ["P", "Axial force P (+ compression, - tension)", "kN"],
    ],
  },
];

export default function EffectiveConcreteStiffnessWorkspace() {
  const [activePreset, setActivePreset] = useState<EffectiveStiffnessPreset | "custom">("typical-beam");
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(EFFECTIVE_STIFFNESS_PRESETS["typical-beam"]),
  );
  const [standard, setStandard] = useState<StandardCode>(
    EFFECTIVE_STIFFNESS_PRESETS["typical-beam"].standard ?? "ACI-318-19",
  );
  const [memberType, setMemberType] = useState<MemberType>(
    EFFECTIVE_STIFFNESS_PRESETS["typical-beam"].memberType ?? "beam",
  );
  const [method, setMethod] = useState<EffectiveInertiaMethod>(
    EFFECTIVE_STIFFNESS_PRESETS["typical-beam"].method ?? "bischoff",
  );

  const handlePresetChange = (preset: EffectiveStiffnessPreset) => {
    const src = EFFECTIVE_STIFFNESS_PRESETS[preset];
    setActivePreset(preset);
    setDraft(toDraft(src));
    setStandard(src.standard ?? "ACI-318-19");
    setMemberType(src.memberType ?? "beam");
    setMethod(src.method ?? "bischoff");
  };

  const handleDraftChange = (key: NumericKey, raw: string) => {
    setActivePreset("custom");
    setDraft((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(raw),
    }));
  };

  const evaluation: { inputs: EffectiveStiffnessInput; output: EffectiveStiffnessOutput } | { error: string } =
    useMemo(() => {
      try {
        const nums = {} as Record<NumericKey, number>;
        for (const k of NUMERIC_KEYS) {
          const trimmed = draft[k].trim();
          if (!trimmed || trimmed === "-" || trimmed === "." || trimmed === "-.") {
            return { error: "Enter valid numeric values for all fields." };
          }
          const parsed = Number(trimmed);
          if (!Number.isFinite(parsed)) {
            return { error: `Invalid numeric value for ${k}.` };
          }
          nums[k] = parsed;
        }
        const parsedInputs: EffectiveStiffnessInput = {
          ...nums,
          standard,
          memberType,
          method,
        };
        return { inputs: parsedInputs, output: calculateEffectiveStiffness(parsedInputs) };
      } catch (err: unknown) {
        return { error: err instanceof Error ? err.message : "Calculation failed" };
      }
    }, [draft, standard, memberType, method]);

  const output = "error" in evaluation ? evaluation : evaluation.output;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.presetBar}>
          <span className={styles.presetLabel}>Engineering Benchmarks:</span>
          {(Object.keys(EFFECTIVE_STIFFNESS_PRESETS) as EffectiveStiffnessPreset[]).map(
            (p) => (
              <button
                key={p}
                type="button"
                className={activePreset === p ? styles.presetButtonActive : styles.presetButton}
                onClick={() => handlePresetChange(p)}
              >
                {p === "typical-beam"
                  ? "Typical RC Beam"
                  : p === "interior-column"
                  ? "Interior Column"
                  : "Transfer Girder"}
              </button>
            ),
          )}
        </div>
      </header>

      <div className={styles.twoColumn}>
        {/* Left Column: Form Controls */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Input Parameters &amp; Analysis Setup</h2>

          <div className={styles.controlGroup}>
            <label className={styles.label}>
              Governing Design Standard
              <select
                className={styles.select}
                value={standard}
                onChange={(e) => {
                  setActivePreset("custom");
                  setStandard(e.target.value as StandardCode);
                }}
              >
                <option value="ACI-318-19">ACI 318-19 (US / General)</option>
                <option value="CSA-A23.3-19">CSA A23.3:19 (Canada)</option>
              </select>
            </label>

            <label className={styles.label}>
              Structural Member Type
              <select
                className={styles.select}
                value={memberType}
                onChange={(e) => {
                  setActivePreset("custom");
                  setMemberType(e.target.value as MemberType);
                }}
              >
                <option value="beam">Beam (Table: 0.35 Ig)</option>
                <option value="column">Column (Table: 0.70 Ig / alpha_c)</option>
                <option value="wall">Shear Wall (0.70 uncracked / 0.35 cracked)</option>
                <option value="slab">Flat Plate / Slab (0.25 / 0.20 Ig)</option>
              </select>
            </label>

            <label className={styles.label}>
              Effective Inertia Formulation
              <select
                className={styles.select}
                value={method}
                onChange={(e) => {
                  setActivePreset("custom");
                  setMethod(e.target.value as EffectiveInertiaMethod);
                }}
              >
                <option value="bischoff">Bischoff Formula (ACI 318-19 §24.2.3.5 / CSA A23.3-19)</option>
                <option value="branson">Branson Formula (Traditional ACI (Mcr/Ma)³)</option>
              </select>
            </label>
          </div>

          {NUMERIC_GROUPS.map((group) => (
            <div key={group.title} className={styles.groupBlock}>
              <h3 className={styles.groupHeading}>{group.title}</h3>
              <div className={styles.fieldGrid}>
                {group.fields.map(([k, label, unit]) => (
                  <div key={k} className={styles.fieldRow}>
                    <label className={styles.fieldLabel} htmlFor={`input-${k}`}>
                      <span>{label}</span>
                      {unit !== "—" && <span className={styles.fieldUnit}>[{unit}]</span>}
                    </label>
                    <input
                      id={`input-${k}`}
                      type="number"
                      className={styles.input}
                      value={draft[k]}
                      onChange={(e) => handleDraftChange(k, e.target.value)}
                      step="any"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Right Column: Visualization & Outputs */}
        <div className={styles.rightColumn}>
          {/* Dynamic SVG Cross-Section Diagram */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Elastic Cracked Section Mechanics Diagram</h2>
            {"error" in evaluation ? (
              <div className={styles.errorAlert}>Error: {evaluation.error}</div>
            ) : (
              <DynamicSectionSvg input={evaluation.inputs} output={evaluation.output} />
            )}
          </section>

          {"error" in output ? null : (
            <>
              {/* Primary SAP2000 Modifiers Box */}
              <section className={styles.cardHighlight}>
                <h2 className={styles.cardTitleHighlight}>
                  CSI SAP2000 / ETABS Frame Property Modifiers
                </h2>
                <p className={styles.cardSubtitle}>
                  Ready for direct assignment into SAP2000 <em>Frame Section Property Modification Factors</em> dialog.
                </p>

                <div className={styles.modifiersGrid}>
                  <div className={styles.modifierItem}>
                    <span className={styles.modLabel}>Cross-section Area (f11)</span>
                    <strong className={styles.modVal}>{output.sapModifiers.f11_axial.toFixed(3)}</strong>
                    <span className={styles.modDesc}>Axial stiffness</span>
                  </div>
                  <div className={styles.modifierItemHighlight}>
                    <span className={styles.modLabel}>Moment of Inertia I33 (f33)</span>
                    <strong className={styles.modValHighlight}>{output.sapModifiers.f33_inertia_I33.toFixed(4)}</strong>
                    <span className={styles.modDesc}>Major flexure (Ie/Ig)</span>
                  </div>
                  <div className={styles.modifierItem}>
                    <span className={styles.modLabel}>Moment of Inertia I22 (f22)</span>
                    <strong className={styles.modVal}>{output.sapModifiers.f22_inertia_I22.toFixed(3)}</strong>
                    <span className={styles.modDesc}>Minor flexure</span>
                  </div>
                  <div className={styles.modifierItem}>
                    <span className={styles.modLabel}>Torsional Constant J (f22)</span>
                    <strong className={styles.modVal}>{output.sapModifiers.f22_torsion_J.toFixed(3)}</strong>
                    <span className={styles.modDesc}>Cracked torsion</span>
                  </div>
                  <div className={styles.modifierItem}>
                    <span className={styles.modLabel}>Shear Area A2 &amp; A3 (f12, f13)</span>
                    <strong className={styles.modVal}>{output.sapModifiers.f12_shear2.toFixed(3)}</strong>
                    <span className={styles.modDesc}>Shear web area</span>
                  </div>
                  <div className={styles.modifierItem}>
                    <span className={styles.modLabel}>Mass &amp; Weight Modifiers</span>
                    <strong className={styles.modVal}>1.000 / 1.000</strong>
                    <span className={styles.modDesc}>Dead &amp; seismic mass</span>
                  </div>
                </div>

                <div className={styles.comparisonCallout}>
                  <div className={styles.compRow}>
                    <span>Rigorous Analysis Effective Ratio (Ie / Ig):</span>
                    <strong>{(output.effectiveStiffnessRatio_Ie_over_Ig * 100).toFixed(1)}%</strong>
                  </div>
                  <div className={styles.compRow}>
                    <span>Prescriptive Code Table Factor ({output.prescriptiveCodeNote}):</span>
                    <strong>{(output.codePrescriptiveRatio * 100).toFixed(1)}%</strong>
                  </div>
                </div>
              </section>

              {/* Analytical Quantities Summary */}
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Section Stiffness &amp; Cracking Properties</h2>
                <div className={styles.metricsGrid}>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Cracking State</span>
                    <strong className={output.isCracked ? styles.metricValWarn : styles.metricValPass}>
                      {output.isCracked ? "CRACKED (Ma > Mcr)" : "UNCRACKED (Ma ≤ Mcr)"}
                    </strong>
                    <span className={styles.metricSub}>Mcr = {output.Mcr.toFixed(1)} kN·m</span>
                  </div>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Neutral Axis Depth (c)</span>
                    <strong className={styles.metricVal}>
                      {output.crackedNeutralAxis_c.toFixed(1)} mm
                    </strong>
                    <span className={styles.metricSub}>k = c/d = {output.crackedDepthRatio_k.toFixed(3)}</span>
                  </div>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Cracked Inertia (Icr)</span>
                    <strong className={styles.metricVal}>
                      {(output.Icr / 1e6).toFixed(1)} ×10⁶ mm⁴
                    </strong>
                    <span className={styles.metricSub}>Icr / Ig = {(output.Icr / output.Ig).toFixed(3)}</span>
                  </div>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Gross Inertia (Ig)</span>
                    <strong className={styles.metricVal}>
                      {(output.Ig / 1e6).toFixed(1)} ×10⁶ mm⁴
                    </strong>
                    <span className={styles.metricSub}>Ag = {(output.Ag / 1e3).toFixed(1)} ×10³ mm²</span>
                  </div>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Bischoff Effective (Ie)</span>
                    <strong className={styles.metricVal}>
                      {(output.Ie_bischoff / 1e6).toFixed(1)} ×10⁶ mm⁴
                    </strong>
                    <span className={styles.metricSub}>Ratio: {(output.Ie_bischoff / output.Ig).toFixed(3)}</span>
                  </div>
                  <div className={styles.metricBox}>
                    <span className={styles.metricLabel}>Branson Effective (Ie)</span>
                    <strong className={styles.metricVal}>
                      {(output.Ie_branson / 1e6).toFixed(1)} ×10⁶ mm⁴
                    </strong>
                    <span className={styles.metricSub}>Ratio: {(output.Ie_branson / output.Ig).toFixed(3)}</span>
                  </div>
                </div>
              </section>

              {/* Verification & Compliance Checks Table */}
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Engineering Safeguards &amp; Stress Checks</h2>
                <div className={styles.tableResponsive}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Engineering Check</th>
                        <th>Demand</th>
                        <th>Capacity / Limit</th>
                        <th>UR / Ratio</th>
                        <th>Units</th>
                        <th>Status</th>
                        <th>Analytical Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {output.checks.map((chk, idx) => (
                        <tr key={idx}>
                          <td className={styles.tdBold}>{chk.name}</td>
                          <td>{chk.demand}</td>
                          <td>{chk.capacity}</td>
                          <td>
                            <span
                              className={
                                chk.status === "PASS"
                                  ? styles.badgePass
                                  : chk.status === "WARN"
                                  ? styles.badgeWarn
                                  : styles.badgeFail
                              }
                            >
                              {chk.ratio.toFixed(2)}
                            </span>
                          </td>
                          <td>{chk.units}</td>
                          <td>
                            <span
                              className={
                                chk.status === "PASS"
                                  ? styles.statusPass
                                  : chk.status === "WARN"
                                  ? styles.statusWarn
                                  : styles.statusFail
                              }
                            >
                              {chk.status}
                            </span>
                          </td>
                          <td className={styles.tdMuted}>{chk.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function DynamicSectionSvg({
  input,
  output,
}: {
  input: EffectiveStiffnessInput;
  output: EffectiveStiffnessOutput;
}) {
  const { b, h, d } = input;
  const dPrime = input.dPrime ?? 60;
  const c = output.crackedNeutralAxis_c;
  const isCracked = output.isCracked;

  // Scale section to fit SVG viewport 400x240
  const maxDim = Math.max(b, h);
  const scale = 180 / maxDim;
  const svgW = b * scale;
  const svgH = h * scale;
  const offsetX = (220 - svgW) / 2;
  const offsetY = 30;

  const scaledC = c * scale;
  const scaledD = d * scale;
  const scaledDPrime = dPrime * scale;

  return (
    <svg
      viewBox="0 0 490 260"
      className={styles.diagramSvg}
      role="img"
      aria-label="Cross-section diagram illustrating elastic cracked neutral axis and strain distribution"
    >
      <defs>
        <pattern id="diagHatch" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2" stroke="#48646c" strokeWidth="0.8" opacity="0.3" />
        </pattern>
      </defs>

      {/* Concrete Section Background */}
      <rect
        x={offsetX}
        y={offsetY}
        width={svgW}
        height={svgH}
        fill="#eef3f5"
        stroke="#48646c"
        strokeWidth="2"
        rx="2"
      />

      {/* Concrete Compression Zone */}
      <rect
        x={offsetX}
        y={offsetY}
        width={svgW}
        height={scaledC}
        fill="#1b6e7f"
        opacity="0.25"
      />

      {/* Neutral Axis Line */}
      <line
        x1={offsetX - 15}
        y1={offsetY + scaledC}
        x2={offsetX + svgW + 20}
        y2={offsetY + scaledC}
        stroke="#144d5a"
        strokeWidth="2"
        strokeDasharray="5 3"
      />
      <text
        x={offsetX + svgW + 25}
        y={offsetY + scaledC + 4}
        fontFamily="monospace"
        fontSize="10"
        fontWeight="bold"
        fill="#144d5a"
      >
        N.A. c={c.toFixed(0)}mm
      </text>

      {/* Tension Cracks if Cracked */}
      {isCracked && (
        <g stroke="#b44d38" strokeWidth="1.5" opacity="0.85">
          <path d={`M${offsetX + svgW * 0.25} ${offsetY + svgH} L${offsetX + svgW * 0.28} ${offsetY + scaledC}`} />
          <path d={`M${offsetX + svgW * 0.50} ${offsetY + svgH} L${offsetX + svgW * 0.48} ${offsetY + scaledC}`} />
          <path d={`M${offsetX + svgW * 0.75} ${offsetY + svgH} L${offsetX + svgW * 0.72} ${offsetY + scaledC}`} />
        </g>
      )}

      {/* Rebars */}
      {/* Compression Steel */}
      <circle
        cx={offsetX + svgW * 0.25}
        cy={offsetY + scaledDPrime}
        r="5"
        fill="#b44d38"
        stroke="#742b1b"
        strokeWidth="1.2"
      />
      <circle
        cx={offsetX + svgW * 0.75}
        cy={offsetY + scaledDPrime}
        r="5"
        fill="#b44d38"
        stroke="#742b1b"
        strokeWidth="1.2"
      />

      {/* Tension Steel */}
      <circle
        cx={offsetX + svgW * 0.2}
        cy={offsetY + scaledD}
        r="6.5"
        fill="#b44d38"
        stroke="#742b1b"
        strokeWidth="1.5"
      />
      <circle
        cx={offsetX + svgW * 0.5}
        cy={offsetY + scaledD}
        r="6.5"
        fill="#b44d38"
        stroke="#742b1b"
        strokeWidth="1.5"
      />
      <circle
        cx={offsetX + svgW * 0.8}
        cy={offsetY + scaledD}
        r="6.5"
        fill="#b44d38"
        stroke="#742b1b"
        strokeWidth="1.5"
      />

      {/* Dimensions: b and h */}
      <text
        x={offsetX + svgW / 2}
        y={offsetY - 8}
        textAnchor="middle"
        fontFamily="sans-serif"
        fontSize="11"
        fontWeight="bold"
        fill="#1b6e7f"
      >
        b = {b} mm
      </text>
      <text
        x={offsetX - 10}
        y={offsetY + svgH / 2}
        textAnchor="end"
        fontFamily="sans-serif"
        fontSize="11"
        fontWeight="bold"
        fill="#1b6e7f"
      >
        h = {h} mm
      </text>

      {/* Right Side: Strain Distribution Profile */}
      <g transform="translate(335, 30)">
        <text x="0" y="-6" fontFamily="sans-serif" fontSize="11" fontWeight="bold" fill="#143b47">
          Strain Profile
        </text>
        <line x1="40" y1="0" x2="40" y2={svgH} stroke="#8ba1a7" strokeWidth="1.5" />
        <line x1="30" y1={scaledC} x2="90" y2={scaledC} stroke="#144d5a" strokeWidth="1.5" strokeDasharray="3 2" />

        <polygon points={`40,0 70,0 40,${scaledC}`} fill="#1b6e7f" opacity="0.3" />
        <polygon points={`40,${scaledC} 15,${scaledD} 40,${scaledD}`} fill="#b44d38" opacity="0.3" />
        <line x1="70" y1="0" x2="15" y2={scaledD} stroke="#143b47" strokeWidth="2" />

        <text x="75" y="10" fontFamily="monospace" fontSize="9.5" fill="#1b6e7f">
          εc = {((output.serviceConcreteStress / output.Ec) * 1e3).toFixed(2)}‰
        </text>
        <text x="10" y={scaledD + 16} fontFamily="monospace" fontSize="9.5" fill="#b44d38">
          εs = {((output.serviceSteelStress / output.Es) * 1e3).toFixed(2)}‰
        </text>
      </g>
    </svg>
  );
}
