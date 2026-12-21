"use client";

import { FormEvent, useState } from "react";
import {
  calculateSteelBeamProposal,
  DEFAULT_STEEL_BEAM_PROPOSAL_INPUTS,
  type SteelBeamProposalInputs,
} from "@/lib/linkoteq-modules/steel-beam-proposal";
import { normalizeNumericDraft, parseNumericDraftRecord } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

const fields: ReadonlyArray<[keyof SteelBeamProposalInputs, string, string]> = [
  ["spanM", "Simple span L", "m"],
  ["factoredUdlKnPerM", "Factored uniform load", "kN/m"],
  ["serviceUdlKnPerM", "Service uniform load", "kN/m"],
  ["fyMpa", "Yield strength Fy", "MPa"],
  ["resistanceFactor", "Resistance factor ϕ", "—"],
  ["plasticSectionModulusCm3", "Section modulus Zx", "cm³"],
  ["momentOfInertiaCm4", "Moment of inertia Ix", "cm⁴"],
  ["elasticModulusMpa", "Elastic modulus E", "MPa"],
  ["deflectionLimitRatio", "Deflection limit denominator", "L / n"],
];

const fieldKeys = fields.map(([key]) => key);
const toDraft = (src: SteelBeamProposalInputs) =>
  Object.fromEntries(fieldKeys.map((key) => [key, String(src[key])])) as Record<
    keyof SteelBeamProposalInputs,
    string
  >;

const format = (value: number, digits = 2) => value.toLocaleString("en-CA", { maximumFractionDigits: digits });

export default function SteelBeamProposal() {
  const [section, setSection] = useState("W310×60 · review example");
  const [draft, setDraft] = useState(() => toDraft(DEFAULT_STEEL_BEAM_PROPOSAL_INPUTS));
  const [results, setResults] = useState(() => calculateSteelBeamProposal(DEFAULT_STEEL_BEAM_PROPOSAL_INPUTS));
  const [error, setError] = useState("");

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const parsed = parseNumericDraftRecord(draft, fieldKeys) as SteelBeamProposalInputs;
      setResults(calculateSteelBeamProposal(parsed));
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The preview calculation could not be completed.");
    }
  }

  function reset() {
    setSection("W310×60 · review example");
    setDraft(toDraft(DEFAULT_STEEL_BEAM_PROPOSAL_INPUTS));
    setResults(calculateSteelBeamProposal(DEFAULT_STEEL_BEAM_PROPOSAL_INPUTS));
    setError("");
  }

  return <>
    <section className={styles.workspace} aria-label="Steel beam module proposal workspace">
      <form className={styles.panel} onSubmit={run}>
        <h2>Member, load and limit inputs</h2>
        <p className={styles.panelIntro}>Present section properties beside separate strength and service load inputs instead of reproducing the workbook grid.</p>
        <div className={styles.inputGrid}>
          <label><span>Section label</span><input value={section} onChange={(event) => setSection(event.target.value)} /></label>
          {fields.map(([key, label, unit]) => <label key={key}>
            <span>{label} ({unit})</span>
            <input type="number" value={draft[key]} min="0" step="any"
              onChange={(event) => setDraft((current) => ({ ...current, [key]: normalizeNumericDraft(event.target.value) }))} required />
          </label>)}
        </div>
        <div className={styles.actions}>
          <button type="submit">Update results</button>
          <button type="button" onClick={reset}>Reset example</button>
        </div>
        {error && <p role="alert" className={styles.notice}>{error}</p>}
      </form>

      <section className={styles.panel} aria-live="polite">
        <div className={styles.resultsHeader}>
          <div><h2>{section || "Selected section"}</h2><p className={styles.panelIntro}>Keep demand, preview resistance and serviceability visible in one review summary.</p></div>
          <span className={results.preliminaryStatus === "PASS" ? styles.statusPass : styles.statusReview}>{results.preliminaryStatus}</span>
        </div>
        <div className={styles.resultGrid}>
          <div className={styles.resultCard}><span>Maximum factored moment</span><strong>{format(results.maximumMomentKnm)} kN·m</strong></div>
          <div className={styles.resultCard}><span>Maximum factored shear</span><strong>{format(results.maximumShearKn)} kN</strong></div>
          <div className={styles.resultCard}><span>Preview moment resistance</span><strong>{format(results.previewMomentResistanceKnm)} kN·m</strong><span className={results.strengthUtilization <= 1 ? styles.statusPass : styles.statusReview}>{format(results.strengthUtilization * 100, 1)}% used</span></div>
          <div className={styles.resultCard}><span>Immediate service deflection</span><strong>{format(results.immediateDeflectionMm)} mm</strong><span className={results.deflectionUtilization <= 1 ? styles.statusPass : styles.statusReview}>{format(results.deflectionUtilization * 100, 1)}% of {format(results.deflectionLimitMm)} mm</span></div>
        </div>
        <div className={styles.formula}>
          <strong>Visible calculation trace</strong><br />
          Mmax = wᵤL²/8; Vmax = wᵤL/2; preview Mr = ϕFyZx; Δ = 5wₛL⁴/(384EI).
        </div>
      </section>
    </section>
    <p className={styles.notice}><strong>Review boundary.</strong> This proposal intentionally omits section classification, lateral-torsional buckling, local buckling, shear resistance, web checks, load combinations and code-specific interaction equations. PASS applies only to the two displayed preview ratios.</p>
  </>;
}
