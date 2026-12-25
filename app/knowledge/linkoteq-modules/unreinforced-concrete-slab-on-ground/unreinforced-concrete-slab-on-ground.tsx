"use client";

import { useMemo, useState } from "react";
import {
  calculateUnreinforcedSlabOnGround,
  UNREINFORCED_SLAB_PRESETS,
  type UnreinforcedSlabInput,
  type UnreinforcedSlabPreset,
  type JointTransferCondition,
  type SubgradeSoilCategory,
} from "@/lib/linkoteq-modules/unreinforced-concrete-slab-on-ground";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import styles from "../modules.module.css";

type ScalarKey =
  | "slabThicknessMm"
  | "concreteStrengthMpa"
  | "subgradeModulusMpaPerM"
  | "wheelLoadKn"
  | "wheelContactWidthMm"
  | "wheelContactLengthMm"
  | "postLoadKn"
  | "basePlateWidthMm"
  | "basePlateLengthMm"
  | "uniformAisleLoadKpa"
  | "aisleWidthMm"
  | "jointSpacingLengthM"
  | "jointSpacingWidthM"
  | "providedSawcutDepthMm"
  | "allowableSoilBearingKpa"
  | "shrinkageStrain";

function toDraft(src: UnreinforcedSlabInput): Record<ScalarKey, string> {
  return {
    slabThicknessMm: String(src.slabThicknessMm),
    concreteStrengthMpa: String(src.concreteStrengthMpa),
    subgradeModulusMpaPerM: String(src.subgradeModulusMpaPerM),
    wheelLoadKn: String(src.wheelLoadKn),
    wheelContactWidthMm: String(src.wheelContactWidthMm),
    wheelContactLengthMm: String(src.wheelContactLengthMm),
    postLoadKn: String(src.postLoadKn),
    basePlateWidthMm: String(src.basePlateWidthMm),
    basePlateLengthMm: String(src.basePlateLengthMm),
    uniformAisleLoadKpa: String(src.uniformAisleLoadKpa),
    aisleWidthMm: String(src.aisleWidthMm),
    jointSpacingLengthM: String(src.jointSpacingLengthM),
    jointSpacingWidthM: String(src.jointSpacingWidthM),
    providedSawcutDepthMm: String(src.providedSawcutDepthMm),
    allowableSoilBearingKpa: String(src.allowableSoilBearingKpa ?? 150),
    shrinkageStrain: String(src.shrinkageStrain ?? 0.0004),
  };
}

export default function UnreinforcedConcreteSlabWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<UnreinforcedSlabPreset>("commercial-retail");
  const [jointCondition, setJointCondition] = useState<JointTransferCondition>("unreinforced-sawcut");
  const [subgradeCategory, setSubgradeCategory] = useState<SubgradeSoilCategory>("well-graded-gravel");
  const [drafts, setDrafts] = useState<Record<ScalarKey, string>>(() =>
    toDraft(UNREINFORCED_SLAB_PRESETS["commercial-retail"]),
  );

  function applyPreset(presetId: UnreinforcedSlabPreset) {
    const p = UNREINFORCED_SLAB_PRESETS[presetId];
    if (!p) return;
    setSelectedPresetId(presetId);
    setJointCondition(p.jointCondition ?? "unreinforced-sawcut");
    setSubgradeCategory(p.subgradeCategory ?? "well-graded-gravel");
    setDrafts(toDraft(p));
  }

  function handleDraftChange(key: ScalarKey, val: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: normalizeNumericDraft(val),
    }));
  }

  const results = useMemo(() => {
    const slabThicknessMm = parseFloat(drafts.slabThicknessMm);
    const concreteStrengthMpa = parseFloat(drafts.concreteStrengthMpa);
    const subgradeModulusMpaPerM = parseFloat(drafts.subgradeModulusMpaPerM);
    const wheelLoadKn = parseFloat(drafts.wheelLoadKn);
    const wheelContactWidthMm = parseFloat(drafts.wheelContactWidthMm);
    const wheelContactLengthMm = parseFloat(drafts.wheelContactLengthMm);
    const postLoadKn = parseFloat(drafts.postLoadKn);
    const basePlateWidthMm = parseFloat(drafts.basePlateWidthMm);
    const basePlateLengthMm = parseFloat(drafts.basePlateLengthMm);
    const uniformAisleLoadKpa = parseFloat(drafts.uniformAisleLoadKpa);
    const aisleWidthMm = parseFloat(drafts.aisleWidthMm);
    const jointSpacingLengthM = parseFloat(drafts.jointSpacingLengthM);
    const jointSpacingWidthM = parseFloat(drafts.jointSpacingWidthM);
    const providedSawcutDepthMm = parseFloat(drafts.providedSawcutDepthMm);
    const allowableSoilBearingKpa = parseFloat(drafts.allowableSoilBearingKpa);
    const shrinkageStrain = parseFloat(drafts.shrinkageStrain);

    const input: UnreinforcedSlabInput = {
      slabThicknessMm: isNaN(slabThicknessMm) ? 175 : slabThicknessMm,
      concreteStrengthMpa: isNaN(concreteStrengthMpa) ? 30 : concreteStrengthMpa,
      subgradeModulusMpaPerM: isNaN(subgradeModulusMpaPerM) ? 40 : subgradeModulusMpaPerM,
      subgradeCategory,
      poissonRatio: 0.15,
      concreteDensityKnPerM3: 23.5,
      safetyFactorWheel: 1.7,
      safetyFactorPost: 1.5,
      safetyFactorUniform: 1.5,
      wheelLoadKn: isNaN(wheelLoadKn) ? 24 : wheelLoadKn,
      wheelContactWidthMm: isNaN(wheelContactWidthMm) ? 180 : wheelContactWidthMm,
      wheelContactLengthMm: isNaN(wheelContactLengthMm) ? 220 : wheelContactLengthMm,
      jointCondition,
      postLoadKn: isNaN(postLoadKn) ? 40 : postLoadKn,
      basePlateWidthMm: isNaN(basePlateWidthMm) ? 180 : basePlateWidthMm,
      basePlateLengthMm: isNaN(basePlateLengthMm) ? 180 : basePlateLengthMm,
      uniformAisleLoadKpa: isNaN(uniformAisleLoadKpa) ? 20 : uniformAisleLoadKpa,
      aisleWidthMm: isNaN(aisleWidthMm) ? 2400 : aisleWidthMm,
      allowableSoilBearingKpa: isNaN(allowableSoilBearingKpa) ? 150 : allowableSoilBearingKpa,
      jointSpacingLengthM: isNaN(jointSpacingLengthM) ? 3.5 : jointSpacingLengthM,
      jointSpacingWidthM: isNaN(jointSpacingWidthM) ? 3.5 : jointSpacingWidthM,
      providedSawcutDepthMm: isNaN(providedSawcutDepthMm) ? 45 : providedSawcutDepthMm,
      shrinkageStrain: isNaN(shrinkageStrain) ? 0.00038 : shrinkageStrain,
      subgradeRestraintFactor: 0.65,
    };

    try {
      return calculateUnreinforcedSlabOnGround(input);
    } catch {
      return null;
    }
  }, [drafts, jointCondition, subgradeCategory]);

  return (
    <div className={styles.container}>
      {/* Preset Selector */}
      <div className={styles.presetBar}>
        <span className={styles.presetLabel}>Design Presets:</span>
        <select
          className={styles.select}
          value={selectedPresetId}
          onChange={(e) => applyPreset(e.target.value as UnreinforcedSlabPreset)}
          aria-label="Select unreinforced slab preset"
        >
          <option value="light-warehouse">Light Warehouse (h = 150 mm, P = 14 kN)</option>
          <option value="commercial-retail">Commercial Retail (h = 175 mm, P = 24 kN)</option>
          <option value="industrial-storage">Industrial Storage (h = 225 mm, P = 38 kN)</option>
        </select>
      </div>

      <p className={styles.notice}>
        Calculates unreinforced plain concrete slab-on-ground flexural tension under Westergaard wheel loads, warehouse
        rack post punching shear, contraction sawcut joint spacing (30h limit), and subgrade bearing contact pressure per
        ACI 360R-06 and ACI 318-19.
      </p>

      {/* Two Column Layout */}
      <div className={styles.twoColumn}>
        {/* Left Column: Design Inputs */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Design Inputs &amp; Subgrade</h2>

          {/* Section 1: Concrete & Subgrade */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Concrete &amp; Subgrade Properties</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="slab-thick">
                  Slab Thickness h (mm)
                </label>
                <input
                  id="slab-thick"
                  type="number"
                  className={styles.input}
                  value={drafts.slabThicknessMm}
                  onChange={(e) => handleDraftChange("slabThicknessMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="concrete-fc">
                  Concrete Strength f&apos;c (MPa)
                </label>
                <input
                  id="concrete-fc"
                  type="number"
                  className={styles.input}
                  value={drafts.concreteStrengthMpa}
                  onChange={(e) => handleDraftChange("concreteStrengthMpa", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="subgrade-k">
                  Subgrade Modulus k (MPa/m)
                </label>
                <input
                  id="subgrade-k"
                  type="number"
                  className={styles.input}
                  value={drafts.subgradeModulusMpaPerM}
                  onChange={(e) => handleDraftChange("subgradeModulusMpaPerM", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="subgrade-cat">
                  Subgrade Category
                </label>
                <select
                  id="subgrade-cat"
                  className={styles.select}
                  value={subgradeCategory}
                  onChange={(e) => setSubgradeCategory(e.target.value as SubgradeSoilCategory)}
                >
                  <option value="fine-grained-clay">Fine-Grained Clay (k ≈ 20-30 MPa/m)</option>
                  <option value="silty-sand">Silty Sand (k ≈ 30-45 MPa/m)</option>
                  <option value="well-graded-gravel">Well-Graded Gravel (k ≈ 40-60 MPa/m)</option>
                  <option value="crushed-stone-base">Crushed Stone Subbase (k ≈ 55-80 MPa/m)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Concentrated Wheel Loading */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Concentrated Wheel Loading (Forklift / Vehicle)</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="wheel-p">
                  Wheel Load P_wheel (kN)
                </label>
                <input
                  id="wheel-p"
                  type="number"
                  className={styles.input}
                  value={drafts.wheelLoadKn}
                  onChange={(e) => handleDraftChange("wheelLoadKn", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="wheel-w">
                  Tire Footprint Width (mm)
                </label>
                <input
                  id="wheel-w"
                  type="number"
                  className={styles.input}
                  value={drafts.wheelContactWidthMm}
                  onChange={(e) => handleDraftChange("wheelContactWidthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="wheel-l">
                  Tire Footprint Length (mm)
                </label>
                <input
                  id="wheel-l"
                  type="number"
                  className={styles.input}
                  value={drafts.wheelContactLengthMm}
                  onChange={(e) => handleDraftChange("wheelContactLengthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="joint-cond">
                  Joint Edge Condition
                </label>
                <select
                  id="joint-cond"
                  className={styles.select}
                  value={jointCondition}
                  onChange={(e) => setJointCondition(e.target.value as JointTransferCondition)}
                >
                  <option value="unreinforced-sawcut">Unreinforced Sawcut (Aggregate Interlock)</option>
                  <option value="doweled">Doweled Joint (25% Load Transfer)</option>
                  <option value="isolation-free-edge">Free Isolation Edge (0% Transfer)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Rack Post & Aisle Loading */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Rack Post &amp; Uniform Aisle Storage</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="post-p">
                  Post Load P_post (kN)
                </label>
                <input
                  id="post-p"
                  type="number"
                  className={styles.input}
                  value={drafts.postLoadKn}
                  onChange={(e) => handleDraftChange("postLoadKn", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="base-w">
                  Base Plate Width Bp (mm)
                </label>
                <input
                  id="base-w"
                  type="number"
                  className={styles.input}
                  value={drafts.basePlateWidthMm}
                  onChange={(e) => handleDraftChange("basePlateWidthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="aisle-q">
                  Aisle Storage Load q (kPa)
                </label>
                <input
                  id="aisle-q"
                  type="number"
                  className={styles.input}
                  value={drafts.uniformAisleLoadKpa}
                  onChange={(e) => handleDraftChange("uniformAisleLoadKpa", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="aisle-w">
                  Clear Aisle Width (mm)
                </label>
                <input
                  id="aisle-w"
                  type="number"
                  className={styles.input}
                  value={drafts.aisleWidthMm}
                  onChange={(e) => handleDraftChange("aisleWidthMm", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Joint Spacing & Sawcut Detailing */}
          <div className={styles.fieldGroup}>
            <div className={styles.groupTitle}>Contraction Joint Layout &amp; Sawcut Depth</div>
            <div className={styles.inputGrid}>
              <div>
                <label className={styles.fieldLabel} htmlFor="joint-l">
                  Panel Length L (m)
                </label>
                <input
                  id="joint-l"
                  type="number"
                  className={styles.input}
                  value={drafts.jointSpacingLengthM}
                  onChange={(e) => handleDraftChange("jointSpacingLengthM", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="joint-w">
                  Panel Width W (m)
                </label>
                <input
                  id="joint-w"
                  type="number"
                  className={styles.input}
                  value={drafts.jointSpacingWidthM}
                  onChange={(e) => handleDraftChange("jointSpacingWidthM", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="sawcut-d">
                  Sawcut Depth (mm)
                </label>
                <input
                  id="sawcut-d"
                  type="number"
                  className={styles.input}
                  value={drafts.providedSawcutDepthMm}
                  onChange={(e) => handleDraftChange("providedSawcutDepthMm", e.target.value)}
                />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="soil-qa">
                  Allowable Bearing qa (kPa)
                </label>
                <input
                  id="soil-qa"
                  type="number"
                  className={styles.input}
                  value={drafts.allowableSoilBearingKpa}
                  onChange={(e) => handleDraftChange("allowableSoilBearingKpa", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Engineering Results & Checks */}
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Engineering Results &amp; Checks</h2>

          {results ? (
            <>
              {/* KPI Summary Cards */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Max Utilization D/C</div>
                  <div
                    className={
                      results.overallStatus === "PASS" ? styles.metricValPass : styles.metricValWarn
                    }
                  >
                    {results.maxUtilizationRatio.toFixed(2)}
                  </div>
                  <div className={styles.metricSub}>Overall: {results.overallStatus}</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Modulus of Rupture fr</div>
                  <div className={styles.metricVal}>{results.modulusOfRuptureFrMpa.toFixed(2)} MPa</div>
                  <div className={styles.metricSub}>fr = 0.62 sqrt(f&apos;c)</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Stiffness Radius ℓ</div>
                  <div className={styles.metricVal}>{results.radiusRelativeStiffnessEllMm.toFixed(0)} mm</div>
                  <div className={styles.metricSub}>Westergaard foundation radius</div>
                </div>

                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Peak Aisle Moment</div>
                  <div className={styles.metricVal}>
                    {results.peakAisleNegativeMomentKnMPerM.toFixed(2)} kN·m/m
                  </div>
                  <div className={styles.metricSub}>Top surface tension</div>
                </div>
              </div>

              {/* Dynamic Engineering Diagram */}
              <div className={styles.diagramWrapper}>
                <div className={styles.diagramTitle}>Slab on Ground Cross Section &amp; Loading Profile</div>
                <svg
                  className={styles.diagramSvg}
                  viewBox="0 0 500 160"
                  width="100%"
                  height="160"
                  aria-label="Interactive unreinforced slab diagram"
                >
                  <rect width="500" height="160" fill="#0f172a" rx="4" />

                  {/* Concrete Slab Layer */}
                  <rect x="20" y="45" width="460" height="50" fill="#64748b" stroke="#94a3b8" strokeWidth="1.5" />
                  <text x="35" y="75" fill="#f8fafc" fontSize="11" fontWeight="600">
                    Plain Concrete Slab (h = {drafts.slabThicknessMm} mm)
                  </text>

                  {/* Subgrade Layer */}
                  <rect x="20" y="95" width="460" height="40" fill="#451a03" stroke="#78350f" strokeWidth="1" />
                  <text x="35" y="120" fill="#fde68a" fontSize="10">
                    Winkler Elastic Subgrade (k = {drafts.subgradeModulusMpaPerM} MPa/m)
                  </text>

                  {/* Concentrated Load Marker */}
                  <line x1="180" y1="15" x2="180" y2="45" stroke="#38bdf8" strokeWidth="3" />
                  <polygon points="175,38 185,38 180,45" fill="#38bdf8" />
                  <text x="180" y="12" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">
                    P_wheel = {drafts.wheelLoadKn} kN
                  </text>

                  {/* Contraction Sawcut Joint */}
                  <line x1="340" y1="45" x2="340" y2="65" stroke="#ef4444" strokeWidth="2.5" />
                  <polygon points="337,45 343,45 340,68" fill="#ef4444" />
                  <text x="340" y="38" fill="#f87171" fontSize="9" fontWeight="700" textAnchor="middle">
                    Joint (d = {drafts.providedSawcutDepthMm} mm)
                  </text>
                </svg>
              </div>

              {/* Limit State Checks Table */}
              <div className={styles.tableWrapper}>
                <table className={styles.moduleTable}>
                  <thead>
                    <tr>
                      <th>Limit State Check</th>
                      <th>Clause / Standard</th>
                      <th>Demand</th>
                      <th>Capacity</th>
                      <th>D/C Ratio</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.checks.map((check) => (
                      <tr key={check.name}>
                        <td className={styles.tdBold}>{check.name}</td>
                        <td className={styles.tdMuted}>{check.governingClause}</td>
                        <td>
                          {check.demand} {check.unit}
                        </td>
                        <td>
                          {check.capacity} {check.unit}
                        </td>
                        <td className={check.utilization <= 1.0 ? styles.ratioPass : styles.ratioFail}>
                          {check.utilization.toFixed(2)}
                        </td>
                        <td>
                          <span
                            className={
                              check.status === "PASS" ? styles.badgePass : styles.badgeFail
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

              {/* Engineering Recommendations */}
              <div className={styles.groupBlock}>
                <div className={styles.groupTitle}>Engineering Recommendations &amp; Detailing Notes</div>
                <ul className={styles.warningList}>
                  {results.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className={styles.errorAlert}>
              Invalid input parameters. Please check that slab thickness, concrete strength, and subgrade reaction
              modulus are within allowable engineering ranges.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
