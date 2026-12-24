"use client";

import { useMemo, useState } from "react";
import {
  BRACKET_CORBEL_COLUMN_EXAMPLE,
  BRACKET_CORBEL_WORKBOOK_EXAMPLE,
  SURFACE_FRICTION_BASE,
  calculateBracketCorbel,
  type CorbelFlexureMethod,
  type CorbelInput,
  type CorbelSurface,
} from "@/lib/linkoteq-modules/bracket-corbel";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type NumericKey = Exclude<keyof CorbelInput, "surface" | "flexureMethod" | "enforceMinNuc">;

const NUMERIC_GROUPS: { title: string; fields: [NumericKey, string, string][] }[] = [
  {
    title: "Corbel geometry & cover (SI)",
    fields: [
      ["h", "Depth at support face h", "mm"],
      ["h1", "Depth at outer edge h1", "mm"],
      ["bw", "Corbel width bw", "mm"],
      ["av", "Shear span av", "mm"],
      ["clearCover", "Clear cover", "mm"],
      ["primaryBarDia", "Primary bar diameter d_Asc", "mm"],
    ],
  },
  {
    title: "Factored actions & materials",
    fields: [
      ["Vu", "Factored vertical shear Vu", "kN"],
      ["Nuc", "Factored horizontal tension Nuc", "kN"],
      ["fc", "Concrete strength f'c", "MPa"],
      ["lambda", "Lightweight factor λ (0.75–1.0)", "—"],
      ["fy", "Primary steel yield fy", "MPa"],
      ["fyt", "Tie steel yield fyt", "MPa"],
    ],
  },
  {
    title: "Bearing plate & closed ties",
    fields: [
      ["bearingWidth", "Bearing plate width W", "mm"],
      ["bearingLength", "Bearing plate length L", "mm"],
      ["tieBarDia", "Closed tie bar diameter", "mm"],
      ["tieLegs", "Legs per closed tie set", "count"],
    ],
  },
];

function toDraft(src: CorbelInput): Record<NumericKey, string> {
  return {
    h: String(src.h),
    h1: String(src.h1),
    bw: String(src.bw),
    clearCover: String(src.clearCover),
    primaryBarDia: String(src.primaryBarDia),
    av: String(src.av),
    Vu: String(src.Vu),
    Nuc: String(src.Nuc),
    fc: String(src.fc),
    lambda: String(src.lambda),
    fy: String(src.fy),
    fyt: String(src.fyt),
    bearingWidth: String(src.bearingWidth),
    bearingLength: String(src.bearingLength),
    tieBarDia: String(src.tieBarDia),
    tieLegs: String(src.tieLegs),
  };
}

const fmt = (value: number, digits = 2) =>
  value.toLocaleString("en-CA", { maximumFractionDigits: digits });

const GOVERNING_LABELS: Record<string, string> = {
  "flexure-plus-tension": "Af + An (Flexure + tension)",
  "shear-friction-plus-tension": "(2/3)·Avf + An (Shear-friction + tension)",
  "minimum-reinforcement": "0.04·(f'c/fy)·bw·d (Minimum steel)",
};

export default function BracketCorbelWorkspace() {
  const [draft, setDraft] = useState<Record<NumericKey, string>>(() =>
    toDraft(BRACKET_CORBEL_COLUMN_EXAMPLE),
  );
  const [surface, setSurface] = useState<CorbelSurface>(BRACKET_CORBEL_COLUMN_EXAMPLE.surface);
  const [flexureMethod, setFlexureMethod] = useState<CorbelFlexureMethod>(
    BRACKET_CORBEL_COLUMN_EXAMPLE.flexureMethod,
  );
  const [enforceMinNuc, setEnforceMinNuc] = useState<boolean>(
    BRACKET_CORBEL_COLUMN_EXAMPLE.enforceMinNuc,
  );
  const [activePreset, setActivePreset] = useState<"column" | "workbook" | "custom">("column");

  const loadPreset = (preset: "column" | "workbook") => {
    const src = preset === "workbook" ? BRACKET_CORBEL_WORKBOOK_EXAMPLE : BRACKET_CORBEL_COLUMN_EXAMPLE;
    setDraft(toDraft(src));
    setSurface(src.surface);
    setFlexureMethod(src.flexureMethod);
    setEnforceMinNuc(src.enforceMinNuc);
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
      const parsed: CorbelInput = {
        h: Number(draft.h),
        h1: Number(draft.h1),
        bw: Number(draft.bw),
        clearCover: Number(draft.clearCover),
        primaryBarDia: Number(draft.primaryBarDia),
        av: Number(draft.av),
        Vu: Number(draft.Vu),
        Nuc: Number(draft.Nuc),
        enforceMinNuc,
        fc: Number(draft.fc),
        lambda: Number(draft.lambda),
        fy: Number(draft.fy),
        fyt: Number(draft.fyt),
        surface,
        flexureMethod,
        bearingWidth: Number(draft.bearingWidth),
        bearingLength: Number(draft.bearingLength),
        tieBarDia: Number(draft.tieBarDia),
        tieLegs: Number(draft.tieLegs),
      };
      return { input: parsed, result: calculateBracketCorbel(parsed), error: "" };
    } catch (err) {
      return {
        input: null,
        result: null,
        error: err instanceof Error ? err.message : "Invalid input values.",
      };
    }
  }, [draft, surface, flexureMethod, enforceMinNuc]);

  const { input, result, error } = evaluation;

  // Dynamic cross-section SVG coordinates
  const diagram = useMemo(() => {
    if (!input || !result) return null;
    const projection = Math.max(input.av + input.bearingLength * 0.65, input.h * 0.65);
    const scale = Math.min(200 / projection, 160 / input.h);
    const faceX = 110;
    const topY = 66;
    const corbelW = projection * scale;
    const hPx = input.h * scale;
    const h1Px = input.h1 * scale;
    const dPx = result.d * scale;
    const avPx = Math.min(corbelW - 14, input.av * scale);
    const loadX = faceX + avPx;
    const plateW = Math.min(Math.max(24, input.bearingLength * scale), corbelW * 0.75);
    const tieZonePx = (2 / 3) * dPx;
    const ascY = topY + Math.max(10, (input.h - result.d) * scale);
    return { faceX, topY, corbelW, hPx, h1Px, dPx, loadX, plateW, tieZonePx, ascY };
  }, [input, result]);

  return (
    <>
      <section className={styles.workspace}>
        <form
          className={styles.panel}
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <h2>Bracket &amp; corbel inputs</h2>
          <p className={styles.panelIntro}>
            Shear-friction corbel calculations following ACI 318M-11 §11.8 / ACI 318-19 §16.5 for{" "}
            <strong>av / d ≤ 1.0</strong> and <strong>Nuc ≤ Vu</strong>. All calculations run
            live in SI units (mm, MPa, kN, kN·m, mm²).
          </p>

          <div className={styles.actions} style={{ marginTop: 0, marginBottom: 16 }}>
            <button type="button" onClick={() => loadPreset("column")}>
              Load column corbel example
            </button>
            <button type="button" onClick={() => loadPreset("workbook")}>
              Load ACI 318M-11 workbook v0.03 case
            </button>
          </div>

          <fieldset className={styles.storyFields}>
            <legend>Interface &amp; calculation options</legend>
            <div className={styles.inputGrid}>
              <label style={{ gridColumn: "1 / -1" }}>
                <span>Shear-friction interface condition</span>
                <select
                  value={surface}
                  onChange={(e) => {
                    setSurface(e.target.value as CorbelSurface);
                    setActivePreset("custom");
                  }}
                >
                  {(Object.keys(SURFACE_FRICTION_BASE) as CorbelSurface[]).map((key) => (
                    <option key={key} value={key}>
                      {SURFACE_FRICTION_BASE[key].label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Flexural steel method (Af)</span>
                <select
                  value={flexureMethod}
                  onChange={(e) => {
                    setFlexureMethod(e.target.value as CorbelFlexureMethod);
                    setActivePreset("custom");
                  }}
                >
                  <option value="exact-whitney">Exact Whitney stress block</option>
                  <option value="simplified-0.9d">Simplified jd = 0.9·d (workbook / PCA)</option>
                </select>
              </label>

              <label>
                <span>Minimum horizontal tension Nuc</span>
                <select
                  value={enforceMinNuc ? "enforce" : "entered"}
                  onChange={(e) => {
                    setEnforceMinNuc(e.target.value === "enforce");
                    setActivePreset("custom");
                  }}
                >
                  <option value="enforce">Enforce Nuc ≥ 0.2·Vu (ACI default)</option>
                  <option value="entered">Use entered Nuc (special detailing)</option>
                </select>
              </label>
            </div>
          </fieldset>

          {NUMERIC_GROUPS.map((group) => (
            <fieldset className={styles.storyFields} key={group.title}>
              <legend>{group.title}</legend>
              <div className={styles.inputGrid}>
                {group.fields.map(([key, label, unit]) => (
                  <label key={key}>
                    <span>
                      {label} ({unit})
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={draft[key]}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, [key]: normalizeNumericDraft(e.target.value) }));
                        setActivePreset("custom");
                      }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {activePreset === "workbook" && (
            <p className={styles.notice}>
              Loaded exact inputs from <code>ACI 318M-11 RC Bracket and Corbel Design v0.03</code>{" "}
              (simplified 0.9·d flexural mode, roughened surface, bw = 1000 mm, h = 120 mm).
            </p>
          )}
          {error && (
            <p role="alert" className={styles.notice}>
              {error}
            </p>
          )}
        </form>

        <section className={styles.panel} aria-live="polite">
          <div className={styles.resultsHeader}>
            <h2>Corbel design preview</h2>
            <span
              className={
                result &&
                result.withinShearFrictionScope &&
                !result.flexureCompressionCrushing &&
                result.checks.every((c) => c.satisfied)
                  ? styles.statusPass
                  : styles.statusReview
              }
            >
              {result
                ? result.flexureCompressionCrushing
                  ? "FLEXURAL CRUSHING — INCREASE SECTION"
                  : result.withinShearFrictionScope
                    ? result.checks.every((c) => c.satisfied)
                      ? "BETA PREVIEW — CHECKS WITHIN LIMITS"
                      : "LIMIT EXCEEDED — REVIEW REQUIRED"
                    : "OUT OF SHEAR-FRICTION SCOPE"
                : "INPUT ERROR"}
            </span>
          </div>

          {result && input && diagram ? (
            <>
              <div className={styles.resultGrid}>
                <div className={styles.resultCard}>
                  <span>Effective depth d · av / d</span>
                  <strong>
                    {fmt(result.d, 1)} mm · {fmt(result.avOverD, 3)}
                  </strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Factored moment Mu</span>
                  <strong>{fmt(result.Mu, 3)} kN·m</strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Governing primary tension steel Asc</span>
                  <strong>
                    {result.flexureCompressionCrushing
                      ? "Section crushes (increase d/bw/f'c)"
                      : `${fmt(result.Asc, 1)} mm²`}
                  </strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Primary bars (Ø{fmt(input.primaryBarDia, 0)} arithmetic)</span>
                  <strong>
                    {result.flexureCompressionCrushing
                      ? "Infeasible — compression failure"
                      : `${result.primaryBarCount} bars (${fmt(result.primaryAreaProvided, 0)} mm²)`}
                  </strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Closed horizontal ties Ah (within ⅔d)</span>
                  <strong>{fmt(result.Ah, 1)} mm²</strong>
                </div>
                <div className={styles.resultCard}>
                  <span>
                    Closed tie sets ({input.tieLegs}-leg Ø{fmt(input.tieBarDia, 0)})
                  </span>
                  <strong>
                    {result.tieSetCount} sets ({fmt(result.tieAreaProvided, 0)} mm²)
                  </strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Max shear-friction φVn,max (μ = {fmt(result.mu, 2)})</span>
                  <strong>{fmt(result.phiVnMax, 2)} kN</strong>
                </div>
                <div className={styles.resultCard}>
                  <span>Concrete bearing φPnb (A1 = {fmt(result.bearingArea, 0)} mm²)</span>
                  <strong>{fmt(result.phiPnb, 2)} kN</strong>
                </div>
              </div>

              <div className={styles.formula}>
                <strong>Governing Asc branch:</strong>{" "}
                {GOVERNING_LABELS[result.governingAscBranch]} ·{" "}
                <strong>Avf</strong> = {fmt(result.Avf, 2)} mm² ·{" "}
                <strong>Af (exact Whitney)</strong> ={" "}
                {result.afExactWhitney !== null
                  ? `${fmt(result.afExactWhitney, 2)} mm² (a = ${fmt(result.whitneyDepthA ?? 0, 2)} mm)`
                  : "Section crushes"}
                {" · "}
                <strong>Af (0.9·d)</strong> = {fmt(result.afSimplified09d, 2)} mm² ·{" "}
                <strong>An</strong> = {fmt(result.An, 2)} mm² ·{" "}
                <strong>Asc,min</strong> = {fmt(result.ascMin, 2)} mm²
              </div>

              <figure>
                <svg
                  viewBox="0 0 420 290"
                  className={styles.moduleDiagram}
                  role="img"
                  aria-label="Dimensioned concrete corbel cross-section showing depth h, outer depth h1, shear span av, bearing plate, primary tension steel Asc, and closed horizontal ties Ah"
                >
                  <title>Concrete bracket and corbel schematic elevation</title>
                  {/* Supporting column face */}
                  <rect
                    x="44"
                    y="24"
                    width="66"
                    height="226"
                    fill="#b6c4ce"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  {/* Corbel profile (haunched if h1 < h) */}
                  <polygon
                    points={`${diagram.faceX},${diagram.topY} ${diagram.faceX + diagram.corbelW},${diagram.topY} ${diagram.faceX + diagram.corbelW},${diagram.topY + diagram.h1Px} ${diagram.faceX},${diagram.topY + diagram.hPx}`}
                    fill="#d6e2e4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  {/* Bearing plate */}
                  <rect
                    x={diagram.loadX - diagram.plateW / 2}
                    y={diagram.topY - 9}
                    width={diagram.plateW}
                    height="9"
                    fill="#334155"
                  />
                  {/* Vertical load Vu */}
                  <line
                    x1={diagram.loadX}
                    y1={diagram.topY - 44}
                    x2={diagram.loadX}
                    y2={diagram.topY - 11}
                    stroke="#b33b36"
                    strokeWidth="3"
                  />
                  <path
                    d={`M${diagram.loadX - 5} ${diagram.topY - 18} L${diagram.loadX} ${diagram.topY - 10} L${diagram.loadX + 5} ${diagram.topY - 18}`}
                    fill="none"
                    stroke="#b33b36"
                    strokeWidth="2"
                  />
                  {/* Horizontal tension Nuc */}
                  <line
                    x1={diagram.loadX + 8}
                    y1={diagram.topY - 4}
                    x2={diagram.loadX + 52}
                    y2={diagram.topY - 4}
                    stroke="#a36e27"
                    strokeWidth="2.8"
                  />
                  <path
                    d={`M${diagram.loadX + 45} ${diagram.topY - 9} L${diagram.loadX + 53} ${diagram.topY - 4} L${diagram.loadX + 45} ${diagram.topY + 1}`}
                    fill="none"
                    stroke="#a36e27"
                    strokeWidth="2"
                  />
                  {/* Primary tension bar Asc */}
                  <line
                    x1={diagram.faceX - 42}
                    y1={diagram.ascY}
                    x2={diagram.faceX + diagram.corbelW - 10}
                    y2={diagram.ascY}
                    stroke="#16804a"
                    strokeWidth="3.5"
                  />
                  {/* Horizontal ties Ah in (2/3)d zone */}
                  <line
                    x1={diagram.faceX - 24}
                    y1={diagram.ascY + diagram.tieZonePx * 0.45}
                    x2={diagram.faceX + diagram.corbelW - 16}
                    y2={diagram.ascY + diagram.tieZonePx * 0.45}
                    stroke="#a36e27"
                    strokeWidth="2.4"
                    strokeDasharray="6 3"
                  />
                  <line
                    x1={diagram.faceX - 24}
                    y1={diagram.ascY + diagram.tieZonePx * 0.85}
                    x2={diagram.faceX + diagram.corbelW - 22}
                    y2={diagram.ascY + diagram.tieZonePx * 0.85}
                    stroke="#a36e27"
                    strokeWidth="2.4"
                    strokeDasharray="6 3"
                  />
                  {/* Diagonal compression path */}
                  <line
                    x1={diagram.loadX}
                    y1={diagram.ascY + 4}
                    x2={diagram.faceX + 2}
                    y2={diagram.topY + diagram.hPx - 8}
                    stroke="#2b74a8"
                    strokeWidth="4"
                    opacity="0.65"
                  />
                  {/* Labels */}
                  <text x="12" y="18">
                    Vu = {fmt(input.Vu, 1)} kN · Nuc = {fmt(result.NucDesign, 1)} kN · av ={" "}
                    {fmt(input.av, 1)} mm
                  </text>
                  <text x="12" y="268">
                    h = {fmt(input.h, 0)} mm · h1 = {fmt(input.h1, 0)} mm · d ={" "}
                    {fmt(result.d, 1)} mm · (2/3)d = {fmt(result.tieDistributionDepth, 1)} mm
                  </text>
                  <text x="12" y="284">
                    Green: Asc ({result.primaryBarCount}-Ø{fmt(input.primaryBarDia, 0)}) · Dashed:
                    Ah ({result.tieSetCount}×{input.tieLegs}-leg Ø{fmt(input.tieBarDia, 0)}) · Blue:
                    compression strut
                  </text>
                </svg>
                <figcaption>
                  Dimensioned elevation schematic (not to fabrication scale). Distribute closed
                  horizontal ties Ah uniformly within (2/3)d = {fmt(result.tieDistributionDepth, 1)}{" "}
                  mm adjacent to Asc.
                </figcaption>
              </figure>

              <div className={styles.moduleTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Engineering check</th>
                      <th>Demand</th>
                      <th>Limit / capacity</th>
                      <th>Ratio</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.checks.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <strong>{row.label}</strong>
                          <br />
                          <small>{row.clause}</small>
                        </td>
                        <td>
                          {fmt(row.demand, 3)} {row.unit === "ratio" ? "" : row.unit}
                        </td>
                        <td>
                          {fmt(row.capacity, 3)} {row.unit === "ratio" ? "" : row.unit}
                        </td>
                        <td>{fmt(row.ratio, 3)}</td>
                        <td>{row.satisfied ? "Within limit" : "Review"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.warnings.length > 0 && (
                <div className={styles.notice}>
                  <strong>Engineering notices &amp; boundary alerts:</strong>
                  <ul style={{ margin: "8px 0 0", paddingLeft: 20 }}>
                    {result.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className={styles.notice}>
              Correct the input validation error to compute corbel reinforcement and bearing checks.
            </p>
          )}
        </section>
      </section>

      <p className={styles.notice}>
        <strong>Beta engineering preview — Not approved for professional engineering use.</strong>{" "}
        Covers ACI 318M-11 §11.8 / ACI 318-19 §16.5 shear-friction arithmetic for av/d ≤ 1.0 and
        Nuc ≤ Vu. Does not perform Strut-and-Tie (STM) design, bar anchorage/welded cross-bar
        detailing (§11.8.6 / §16.5.6), column-face development length, or bearing confinement factor
        √(A2/A1) &gt; 1.0. Licensed ACI normative review remains pending.
      </p>
      <p>
        <a href="/learning/workbooks/bracket-corbel">
          Related workbook reference: Reinforced Concrete Bracket and Corbel (ACI 318M-11)
        </a>
      </p>
    </>
  );
}
