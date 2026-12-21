"use client";

import { useMemo, useState } from "react";
import {
  calculateFootingSoilStressSlidingAndUplift,
  DEFAULT_FOOTING_INPUTS,
  FOOTING_PRESETS,
  type FootingSoilStressSlidingAndUpliftInput,
  type FootingStandard,
} from "@/lib/linkoteq-modules/footing-soil-stress-sliding-and-uplift";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "footingLengthM"
  | "footingWidthM"
  | "footingThicknessMm"
  | "soilEmbedmentDepthM"
  | "pierLengthMm"
  | "pierWidthMm"
  | "pierHeightAboveGradeMm"
  | "soilAllowableBearingKpa"
  | "soilFactoredBearingKpa"
  | "soilUnitWeightKnM3"
  | "surchargeKpa"
  | "concreteUnitWeightKnM3"
  | "baseFrictionCoefficient"
  | "baseAdhesionKpa"
  | "passivePressureCoeff"
  | "concreteStrengthMpa"
  | "rebarYieldMpa"
  | "concreteCoverMm"
  | "rebarDiameterMm"
  | "axialServiceLoadKn"
  | "axialFactoredLoadKn"
  | "shearServiceXKn"
  | "shearFactoredXKn"
  | "shearServiceYKn"
  | "shearFactoredYKn"
  | "momentServiceXKnM"
  | "momentFactoredXKnM"
  | "momentServiceYKnM"
  | "momentFactoredYKnM";

function toDraft(src: FootingSoilStressSlidingAndUpliftInput): Record<ScalarKey, string> {
  return {
    footingLengthM: String(src.footingLengthM),
    footingWidthM: String(src.footingWidthM),
    footingThicknessMm: String(src.footingThicknessMm),
    soilEmbedmentDepthM: String(src.soilEmbedmentDepthM),
    pierLengthMm: String(src.pierLengthMm),
    pierWidthMm: String(src.pierWidthMm),
    pierHeightAboveGradeMm: String(src.pierHeightAboveGradeMm),
    soilAllowableBearingKpa: String(src.soilAllowableBearingKpa),
    soilFactoredBearingKpa: String(src.soilFactoredBearingKpa),
    soilUnitWeightKnM3: String(src.soilUnitWeightKnM3),
    surchargeKpa: String(src.surchargeKpa),
    concreteUnitWeightKnM3: String(src.concreteUnitWeightKnM3),
    baseFrictionCoefficient: String(src.baseFrictionCoefficient),
    baseAdhesionKpa: String(src.baseAdhesionKpa),
    passivePressureCoeff: String(src.passivePressureCoeff),
    concreteStrengthMpa: String(src.concreteStrengthMpa),
    rebarYieldMpa: String(src.rebarYieldMpa),
    concreteCoverMm: String(src.concreteCoverMm),
    rebarDiameterMm: String(src.rebarDiameterMm),
    axialServiceLoadKn: String(src.axialServiceLoadKn),
    axialFactoredLoadKn: String(src.axialFactoredLoadKn),
    shearServiceXKn: String(src.shearServiceXKn),
    shearFactoredXKn: String(src.shearFactoredXKn),
    shearServiceYKn: String(src.shearServiceYKn),
    shearFactoredYKn: String(src.shearFactoredYKn),
    momentServiceXKnM: String(src.momentServiceXKnM),
    momentFactoredXKnM: String(src.momentFactoredXKnM),
    momentServiceYKnM: String(src.momentServiceYKnM),
    momentFactoredYKnM: String(src.momentFactoredYKnM),
  };
}

export default function FootingSoilStressSlidingAndUpliftWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("standard-concentric-spread-footing");
  const [standard, setStandard] = useState<FootingStandard>("ACI_318_19");
  const [includePassive, setIncludePassive] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() => toDraft(DEFAULT_FOOTING_INPUTS));

  function applyPreset(presetId: string) {
    const p = FOOTING_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    setStandard(p.inputs.standard);
    setIncludePassive(p.inputs.includePassiveResistance);
    setDrafts(toDraft(p.inputs));
  }

  function handleScalarChange(key: ScalarKey, rawVal: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(rawVal),
    }));
  }

  const computed = useMemo(() => {
    const L = parseFloat(drafts.footingLengthM);
    const B = parseFloat(drafts.footingWidthM);
    const H = parseFloat(drafts.footingThicknessMm);
    const Df = parseFloat(drafts.soilEmbedmentDepthM);
    const cx = parseFloat(drafts.pierLengthMm);
    const cy = parseFloat(drafts.pierWidthMm);
    const hpExt = parseFloat(drafts.pierHeightAboveGradeMm);

    const qa = parseFloat(drafts.soilAllowableBearingKpa);
    const qf = parseFloat(drafts.soilFactoredBearingKpa);
    const gammaSoil = parseFloat(drafts.soilUnitWeightKnM3);
    const qsurch = parseFloat(drafts.surchargeKpa);
    const gammaC = parseFloat(drafts.concreteUnitWeightKnM3);
    const mu = parseFloat(drafts.baseFrictionCoefficient);
    const ca = parseFloat(drafts.baseAdhesionKpa);
    const Kp = parseFloat(drafts.passivePressureCoeff);

    const fc = parseFloat(drafts.concreteStrengthMpa);
    const fy = parseFloat(drafts.rebarYieldMpa);
    const cover = parseFloat(drafts.concreteCoverMm);
    const db = parseFloat(drafts.rebarDiameterMm);

    const P_serv = parseFloat(drafts.axialServiceLoadKn);
    const P_u = parseFloat(drafts.axialFactoredLoadKn);
    const Hx_serv = parseFloat(drafts.shearServiceXKn);
    const Hx_u = parseFloat(drafts.shearFactoredXKn);
    const Hy_serv = parseFloat(drafts.shearServiceYKn);
    const Hy_u = parseFloat(drafts.shearFactoredYKn);
    const Mx_serv = parseFloat(drafts.momentServiceXKnM);
    const Mx_u = parseFloat(drafts.momentFactoredXKnM);
    const My_serv = parseFloat(drafts.momentServiceYKnM);
    const My_u = parseFloat(drafts.momentFactoredYKnM);

    const allNumbers = [
      L, B, H, Df, cx, cy, hpExt, qa, qf, gammaSoil, qsurch, gammaC, mu, ca, Kp, fc, fy, cover, db,
      P_serv, P_u, Hx_serv, Hx_u, Hy_serv, Hy_u, Mx_serv, Mx_u, My_serv, My_u,
    ];

    if (allNumbers.some((v) => Number.isNaN(v))) {
      return { result: null, error: "Please enter valid numeric values for all parameters." };
    }

    const payload: FootingSoilStressSlidingAndUpliftInput = {
      standard,
      footingLengthM: L,
      footingWidthM: B,
      footingThicknessMm: H,
      soilEmbedmentDepthM: Df,
      pierLengthMm: cx,
      pierWidthMm: cy,
      pierHeightAboveGradeMm: hpExt,
      soilAllowableBearingKpa: qa,
      soilFactoredBearingKpa: qf,
      soilUnitWeightKnM3: gammaSoil,
      surchargeKpa: qsurch,
      concreteUnitWeightKnM3: gammaC,
      baseFrictionCoefficient: mu,
      baseAdhesionKpa: ca,
      passivePressureCoeff: Kp,
      includePassiveResistance: includePassive,
      concreteStrengthMpa: fc,
      rebarYieldMpa: fy,
      concreteCoverMm: cover,
      rebarDiameterMm: db,
      axialServiceLoadKn: P_serv,
      axialFactoredLoadKn: P_u,
      shearServiceXKn: Hx_serv,
      shearFactoredXKn: Hx_u,
      shearServiceYKn: Hy_serv,
      shearFactoredYKn: Hy_u,
      momentServiceXKnM: Mx_serv,
      momentFactoredXKnM: Mx_u,
      momentServiceYKnM: My_serv,
      momentFactoredYKnM: My_u,
    };

    try {
      const res = calculateFootingSoilStressSlidingAndUplift(payload);
      return { result: res, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation failed.",
      };
    }
  }, [drafts, standard, includePassive]);

  const res = computed.result;

  return (
    <div className={styles.container}>
      {/* Preset selector bar */}
      <div className={styles.presetBar} style={{ marginBottom: "16px" }}>
        <span className={styles.presetLabel}>Engineering Presets:</span>
        <select
          id="presetSelect"
          className={styles.select}
          value={selectedPresetId}
          onChange={(e) => applyPreset(e.target.value)}
        >
          {FOOTING_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.twoColumn}>
        {/* Left Column: Input Panels */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Footing Design Parameters</h2>
          {/* Design Standard & Configuration */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Design Standard &amp; Configuration</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="standardSelect">Governing Standard</label>
                <select
                  id="standardSelect"
                  className={styles.select}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value as FootingStandard)}
                >
                  <option value="ACI_318_19">ACI 318-19 / IBC 2024</option>
                  <option value="CSA_A23_3_19">CSA A23.3:19 / CFEM</option>
                  <option value="IBC_ASCE7">IBC 2021 / ASCE 7-22</option>
                </select>
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="passiveToggle">Passive Resistance</label>
                <select
                  id="passiveToggle"
                  className={styles.select}
                  value={includePassive ? "yes" : "no"}
                  onChange={(e) => setIncludePassive(e.target.value === "yes")}
                >
                  <option value="no">Neglect Passive Pressure (Conservative)</option>
                  <option value="yes">Include Front Face Passive Soil Wedge</option>
                </select>
              </div>
            </div>
          </div>

          {/* Footing & Pier Geometry */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Footing &amp; Pier Geometry</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="footingLength">Footing Length L (m)</label>
                <input
                  id="footingLength"
                  type="number"
                  className={styles.input}
                  value={drafts.footingLengthM}
                  onChange={(e) => handleScalarChange("footingLengthM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="footingWidth">Footing Width B (m)</label>
                <input
                  id="footingWidth"
                  type="number"
                  className={styles.input}
                  value={drafts.footingWidthM}
                  onChange={(e) => handleScalarChange("footingWidthM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="footingThickness">Footing Thickness H (mm)</label>
                <input
                  id="footingThickness"
                  type="number"
                  className={styles.input}
                  value={drafts.footingThicknessMm}
                  onChange={(e) => handleScalarChange("footingThicknessMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="soilEmbedment">Total Embedment Df (m)</label>
                <input
                  id="soilEmbedment"
                  type="number"
                  className={styles.input}
                  value={drafts.soilEmbedmentDepthM}
                  onChange={(e) => handleScalarChange("soilEmbedmentDepthM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="pierLength">Pier Length cx (mm)</label>
                <input
                  id="pierLength"
                  type="number"
                  className={styles.input}
                  value={drafts.pierLengthMm}
                  onChange={(e) => handleScalarChange("pierLengthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="pierWidth">Pier Width cy (mm)</label>
                <input
                  id="pierWidth"
                  type="number"
                  className={styles.input}
                  value={drafts.pierWidthMm}
                  onChange={(e) => handleScalarChange("pierWidthMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="pierHeightAbove">Pier Extension above Grade (mm)</label>
                <input
                  id="pierHeightAbove"
                  type="number"
                  className={styles.input}
                  value={drafts.pierHeightAboveGradeMm}
                  onChange={(e) => handleScalarChange("pierHeightAboveGradeMm", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="concreteCover">Concrete Cover (mm)</label>
                <input
                  id="concreteCover"
                  type="number"
                  className={styles.input}
                  value={drafts.concreteCoverMm}
                  onChange={(e) => handleScalarChange("concreteCoverMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Soil & Geotechnical Parameters */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Soil &amp; Base Parameters</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="qa">Allowable Soil Bearing qa (kPa)</label>
                <input
                  id="qa"
                  type="number"
                  className={styles.input}
                  value={drafts.soilAllowableBearingKpa}
                  onChange={(e) => handleScalarChange("soilAllowableBearingKpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="qf">Factored Soil Bearing qf (kPa)</label>
                <input
                  id="qf"
                  type="number"
                  className={styles.input}
                  value={drafts.soilFactoredBearingKpa}
                  onChange={(e) => handleScalarChange("soilFactoredBearingKpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="mu">Base Friction Coeff &mu;</label>
                <input
                  id="mu"
                  type="number"
                  className={styles.input}
                  value={drafts.baseFrictionCoefficient}
                  onChange={(e) => handleScalarChange("baseFrictionCoefficient", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="gammaSoil">Soil Density &gamma; (kN/m³)</label>
                <input
                  id="gammaSoil"
                  type="number"
                  className={styles.input}
                  value={drafts.soilUnitWeightKnM3}
                  onChange={(e) => handleScalarChange("soilUnitWeightKnM3", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="qsurch">Surcharge qsurch (kPa)</label>
                <input
                  id="qsurch"
                  type="number"
                  className={styles.input}
                  value={drafts.surchargeKpa}
                  onChange={(e) => handleScalarChange("surchargeKpa", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="kp">Passive Coeff Kp</label>
                <input
                  id="kp"
                  type="number"
                  className={styles.input}
                  value={drafts.passivePressureCoeff}
                  onChange={(e) => handleScalarChange("passivePressureCoeff", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Applied Design Actions */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Applied Column / Pier Actions</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="pServ">Service Axial P (kN, comp +)</label>
                <input
                  id="pServ"
                  type="number"
                  className={styles.input}
                  value={drafts.axialServiceLoadKn}
                  onChange={(e) => handleScalarChange("axialServiceLoadKn", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="pFact">Factored Axial Pu (kN)</label>
                <input
                  id="pFact"
                  type="number"
                  className={styles.input}
                  value={drafts.axialFactoredLoadKn}
                  onChange={(e) => handleScalarChange("axialFactoredLoadKn", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="hxServ">Service Shear Hx (kN)</label>
                <input
                  id="hxServ"
                  type="number"
                  className={styles.input}
                  value={drafts.shearServiceXKn}
                  onChange={(e) => handleScalarChange("shearServiceXKn", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="hxFact">Factored Shear Hx,u (kN)</label>
                <input
                  id="hxFact"
                  type="number"
                  className={styles.input}
                  value={drafts.shearFactoredXKn}
                  onChange={(e) => handleScalarChange("shearFactoredXKn", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="myServ">Service Moment My (kN·m)</label>
                <input
                  id="myServ"
                  type="number"
                  className={styles.input}
                  value={drafts.momentServiceYKnM}
                  onChange={(e) => handleScalarChange("momentServiceYKnM", e.target.value)}
                />
              </div>

              <div>
                <label className={styles.fieldLabel} htmlFor="myFact">Factored Moment My,u (kN·m)</label>
                <input
                  id="myFact"
                  type="number"
                  className={styles.input}
                  value={drafts.momentFactoredYKnM}
                  onChange={(e) => handleScalarChange("momentFactoredYKnM", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic SVG Diagram & Results */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Stability Results &amp; Verification</h2>
          {computed.error ? (
            <div className={styles.errorBanner}>{computed.error}</div>
          ) : !res ? null : (
            <>
              {/* Dynamic Soil Pressure & Footing Diagram */}
              <div className={styles.diagramContainer}>
                <svg
                  viewBox="0 0 520 280"
                  className={styles.diagramSvg}
                  role="img"
                  aria-label="Interactive Footing Soil Pressure Diagram"
                >
                  <rect width="520" height="280" fill="#0f172a" rx="8" />

                  {/* Ground Line */}
                  <line x1="20" y1="60" x2="500" y2="60" stroke="#78350f" strokeWidth="2" strokeDasharray="6,4" />
                  <text x="440" y="52" fill="#d97706" fontSize="10" fontFamily="sans-serif">Grade</text>

                  {/* Overburden Soil Blocks */}
                  <rect x="70" y="60" width="130" height="80" fill="#78350f" fillOpacity="0.18" stroke="#78350f" strokeWidth="1" strokeOpacity="0.4" />
                  <rect x="320" y="60" width="130" height="80" fill="#78350f" fillOpacity="0.18" stroke="#78350f" strokeWidth="1" strokeOpacity="0.4" />
                  <text x="95" y="105" fill="#b45309" fontSize="10" fontFamily="sans-serif">Soil Ws</text>
                  <text x="345" y="105" fill="#b45309" fontSize="10" fontFamily="sans-serif">Soil Ws</text>

                  {/* Pier */}
                  <rect x="200" y="35" width="120" height="105" rx="2" fill="#0284c7" fillOpacity="0.45" stroke="#38bdf8" strokeWidth="2" />
                  <text x="245" y="92" fill="#ffffff" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Pier</text>

                  {/* Force Arrows */}
                  <line x1="260" y1="5" x2="260" y2="30" stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrowHead)" />
                  <text x="268" y="20" fill="#ef4444" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
                    P = {res.actionsAtBase.rvServiceKn} kN
                  </text>

                  <line x1="160" y1="35" x2="195" y2="35" stroke="#f59e0b" strokeWidth="3" />
                  <text x="135" y="30" fill="#f59e0b" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                    H = {res.sliding.drivingShearServKn} kN
                  </text>

                  {/* Footing Slab */}
                  <rect x="70" y="140" width="380" height="45" rx="2" fill="#0369a1" fillOpacity="0.35" stroke="#0284c7" strokeWidth="2" />
                  <text x="210" y="167" fill="#bae6fd" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
                    Footing {drafts.footingLengthM}m &times; {drafts.footingWidthM}m
                  </text>

                  {/* Kern Lines */}
                  <line x1="196" y1="185" x2="196" y2="195" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="2,2" />
                  <line x1="324" y1="185" x2="324" y2="195" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="2,2" />
                  <text x="235" y="200" fill="#94a3b8" fontSize="9" fontFamily="sans-serif">Kern (L/6)</text>

                  {/* Base Friction Arrow */}
                  <line x1="140" y1="190" x2="95" y2="190" stroke="#10b981" strokeWidth="3" />
                  <text x="75" y="202" fill="#10b981" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
                    R_fric = {res.sliding.frictionResistanceServKn} kN
                  </text>

                  {/* Soil Bearing Pressure Polygon */}
                  <polygon
                    points={
                      res.actionsAtBase.insideKern
                        ? "70,210 450,210 450,255 70,230"
                        : "160,210 450,210 450,265"
                    }
                    fill="#3b82f6"
                    fillOpacity="0.6"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                  />

                  {/* Pressure Labels */}
                  <text x="65" y="245" fill="#f59e0b" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                    q_min: {res.bearing.qMinServKpa} kPa
                  </text>
                  <text x="390" y="270" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                    q_max: {res.bearing.qMaxServKpa} kPa
                  </text>
                </svg>
              </div>

              {/* KPI Summary Cards */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Max Soil Bearing q_max</div>
                  <div className={styles.metricValue}>
                    {res.bearing.qMaxServKpa} kPa
                    <span
                      className={res.bearing.passedBearingServ ? styles.badgePass : styles.badgeWarn}
                      style={{ marginLeft: "8px", fontSize: "0.75rem" }}
                    >
                      D/C = {res.bearing.bearingRatioServ}
                    </span>
                  </div>
                  <div className={styles.metricSub}>Limit qa = {res.bearing.allowableBearingKpa} kPa (SLS)</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Base Sliding Factor FS_slide</div>
                  <div className={styles.metricValue}>
                    {res.sliding.slidingFSServ}
                    <span
                      className={res.sliding.passedSliding ? styles.badgePass : styles.badgeWarn}
                      style={{ marginLeft: "8px", fontSize: "0.75rem" }}
                    >
                      {res.sliding.passedSliding ? "PASS (≥ 1.5)" : "FAIL (< 1.5)"}
                    </span>
                  </div>
                  <div className={styles.metricSub}>
                    R = {res.sliding.totalSlidingResistanceServKn} kN vs H = {res.sliding.drivingShearServKn} kN
                  </div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Overturning Factor FS_ot</div>
                  <div className={styles.metricValue}>
                    {res.overturning.overturningFSServ}
                    <span
                      className={res.overturning.passedOverturning ? styles.badgePass : styles.badgeWarn}
                      style={{ marginLeft: "8px", fontSize: "0.75rem" }}
                    >
                      {res.overturning.passedOverturning ? "PASS (≥ 1.5)" : "FAIL (< 1.5)"}
                    </span>
                  </div>
                  <div className={styles.metricSub}>M_res = {res.overturning.resistingMomentServKnM} kN·m</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Uplift / Ballast Status</div>
                  <div className={styles.metricValue}>
                    {res.uplift.isTensionApplied ? `FS = ${res.uplift.upliftFSServ}` : "Compression"}
                    <span
                      className={res.uplift.passedUplift ? styles.badgePass : styles.badgeWarn}
                      style={{ marginLeft: "8px", fontSize: "0.75rem" }}
                    >
                      {res.uplift.passedUplift ? "PASS" : "UPLIFT FAIL"}
                    </span>
                  </div>
                  <div className={styles.metricSub}>
                    {res.uplift.isTensionApplied
                      ? `Ballast = ${res.uplift.resistingDeadWeightKn} kN`
                      : "Net gravity stable"}
                  </div>
                </div>
              </div>

              {/* Governing Stability & Engineering Checks Table */}
              <div className={styles.tableResponsive} style={{ marginTop: "16px" }}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Check Description</th>
                      <th>Demand</th>
                      <th>Capacity</th>
                      <th>D/C Ratio</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {res.checks.map((chk, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>{chk.checkName}</strong>
                          <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{chk.notes}</div>
                        </td>
                        <td>{chk.demand} {chk.unit}</td>
                        <td>{chk.capacity} {chk.unit}</td>
                        <td>{chk.ratio.toFixed(2)}</td>
                        <td>
                          <span className={chk.passed ? styles.badgePass : styles.badgeWarn}>
                            {chk.passed ? "PASS" : "FAIL"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Base Actions & Dead Weights Breakdown Table */}
              <div className={styles.tableResponsive} style={{ marginTop: "16px" }}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Value</th>
                      <th>Parameter</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Net Vertical Rv (SLS)</td>
                      <td>{res.actionsAtBase.rvServiceKn} kN</td>
                      <td>Base Resultant Shear H</td>
                      <td>{res.actionsAtBase.shearResultantServKn} kN</td>
                    </tr>
                    <tr>
                      <td>Base Moment My,base</td>
                      <td>{res.actionsAtBase.momentBaseYServKnM} kN·m</td>
                      <td>Base Moment Mx,base</td>
                      <td>{res.actionsAtBase.momentBaseXServKnM} kN·m</td>
                    </tr>
                    <tr>
                      <td>Eccentricity ex (L/6 = {res.actionsAtBase.kernLimitXM}m)</td>
                      <td>{res.actionsAtBase.eccentricityXServM} m</td>
                      <td>Eccentricity ey (B/6 = {res.actionsAtBase.kernLimitYM}m)</td>
                      <td>{res.actionsAtBase.eccentricityYServM} m</td>
                    </tr>
                    <tr>
                      <td>Contact Area Ratio</td>
                      <td>{(res.actionsAtBase.effectiveContactRatio * 100).toFixed(1)}%</td>
                      <td>Contact Status</td>
                      <td>{res.actionsAtBase.contactStatus.replace(/_/g, " ")}</td>
                    </tr>
                    <tr>
                      <td>Footing Slab Self-Weight</td>
                      <td>{res.geometry.footingWeightKn} kN</td>
                      <td>Soil Overburden Weight</td>
                      <td>{res.geometry.soilOverburdenWeightKn} kN</td>
                    </tr>
                    <tr>
                      <td>Pier Self-Weight</td>
                      <td>{res.geometry.pierWeightKn} kN</td>
                      <td>Total Service Dead Ballast</td>
                      <td>{res.geometry.totalDeadWeightServKn} kN</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Engineering Warnings and Notices */}
              {res.warnings.length > 0 && (
                <div className={styles.notice} style={{ marginTop: "16px" }}>
                  <strong>Engineering Notices:</strong>
                  <ul style={{ margin: "4px 0 0 16px" }}>
                    {res.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
