"use client";

import React, { useState, useMemo } from "react";
import styles from "../modules.module.css";
import { normalizeNumericDraft } from "@/lib/linkoteq-modules/numeric-input";
import {
  calculateBuildingGravityLoads,
  DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
  STANDARD_WORKBOOK_ZONES,
  STANDARD_WORKBOOK_FRAMING,
  STANDARD_WORKBOOK_COLUMNS,
  type BuildingZoneLevel,
  type FramingMemberInput,
  type ColumnTakedownInput,
  type BuildingGravityLoadsInput,
  type BuildingGravityLoadsResult,
} from "@/lib/linkoteq-modules/building-gravity-loads-by-zone";

type BenchmarkPreset = {
  id: string;
  name: string;
  description: string;
  input: BuildingGravityLoadsInput;
};

const BENCHMARKS: readonly BenchmarkPreset[] = [
  {
    id: "BM1",
    name: "BM1: Bus Garage & Heavy SOG (LL=12.0 kPa)",
    description: "Workbook baseline for heavy transit bus turning apron slab-on-grade (12.0 kPa LL) and insulated steel roof with solar preheat (2.4 kPa DL, 1.44 kPa SL).",
    input: DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
  },
  {
    id: "BM2",
    name: "BM2: Maintenance Step & High Snow Drift (SL=4.14 kPa)",
    description: "Step roof condition adjacent to high bay with localized snow drift pileup (4.14 kPa SL) on open-web steel joists.",
    input: {
      ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
      zones: STANDARD_WORKBOOK_ZONES.filter((z) => z.zone.includes("Maintenance")),
      framingMembers: STANDARD_WORKBOOK_FRAMING.filter((f) => f.zone.includes("Maintenance")),
    },
  },
  {
    id: "BM3",
    name: "BM3: Bus Drive Aisle Long-Span Joists (L=33m)",
    description: "Covered transit drive aisle with 33m span joists carrying tributary widths of 9.75m and 18.75m under factored snow and live combinations.",
    input: {
      ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
      zones: STANDARD_WORKBOOK_ZONES.filter((z) => z.zone === "Bus Drive Aisle"),
      framingMembers: STANDARD_WORKBOOK_FRAMING.filter((f) => f.zone === "Bus Drive Aisle"),
    },
  },
  {
    id: "BM4",
    name: "BM4: Administration Office & Extensive Green Roof",
    description: "Multi-story office zone comparing composite suspended floor decks (4.81 kPa DL, 2.4 kPa LL) against heavy green roof media (7.46 kPa DL).",
    input: {
      ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
      zones: STANDARD_WORKBOOK_ZONES.filter((z) => z.zone === "Office"),
    },
  },
  {
    id: "BM5",
    name: "BM5: Column Takedown Demands (Columns A-7, A-9, D-10)",
    description: "Axial gravity takedown across edge, interior, and roof-step columns including 15% framing self-weight factor and rooftop mechanical point load.",
    input: DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
  },
];

export function BuildingGravityLoadsWorkspace() {
  const [activeBenchmark, setActiveBenchmark] = useState<string>("BM1");
  const [activeTab, setActiveTab] = useState<"zones" | "framing" | "columns">("zones");

  // Zone Drafts
  const [selectedZoneIndex, setSelectedZoneIndex] = useState<number>(0);
  const [zoneDrafts, setZoneDrafts] = useState<Record<string, string>>({
    deadLoadKpa: String(STANDARD_WORKBOOK_ZONES[0].deadLoadKpa),
    liveLoadKpa: String(STANDARD_WORKBOOK_ZONES[0].liveLoadKpa),
    snowLoadKpa: String(STANDARD_WORKBOOK_ZONES[0].snowLoadKpa),
  });

  // Framing Drafts
  const [selectedFramingIndex, setSelectedFramingIndex] = useState<number>(0);
  const [framingDrafts, setFramingDrafts] = useState<Record<string, string>>({
    spanM: String(STANDARD_WORKBOOK_FRAMING[0].spanM),
    tributaryWidthM: String(STANDARD_WORKBOOK_FRAMING[0].tributaryWidthM),
    deadLoadKpa: String(STANDARD_WORKBOOK_FRAMING[0].deadLoadKpa),
    liveLoadKpa: String(STANDARD_WORKBOOK_FRAMING[0].liveLoadKpa),
    snowLoadKpa: String(STANDARD_WORKBOOK_FRAMING[0].snowLoadKpa),
  });

  // Column Drafts
  const [selectedColumnIndex, setSelectedColumnIndex] = useState<number>(0);
  const [columnDrafts, setColumnDrafts] = useState<Record<string, string>>({
    leftWidthM: String(STANDARD_WORKBOOK_COLUMNS[0].leftWidthM),
    rightWidthM: String(STANDARD_WORKBOOK_COLUMNS[0].rightWidthM),
    topLengthM: String(STANDARD_WORKBOOK_COLUMNS[0].topLengthM),
    bottomLengthM: String(STANDARD_WORKBOOK_COLUMNS[0].bottomLengthM),
    deadLoadKpa: String(STANDARD_WORKBOOK_COLUMNS[0].deadLoadKpa),
    liveLoadKpa: String(STANDARD_WORKBOOK_COLUMNS[0].liveLoadKpa),
    snowLoadKpa: String(STANDARD_WORKBOOK_COLUMNS[0].snowLoadKpa),
    mechanicalPointLoadKn: String(STANDARD_WORKBOOK_COLUMNS[0].mechanicalPointLoadKn ?? 0),
  });

  const handleZoneDraftChange = (field: string, raw: string) => {
    setZoneDrafts((prev) => ({
      ...prev,
      [field]: normalizeNumericDraft(raw),
    }));
  };

  const handleFramingDraftChange = (field: string, raw: string) => {
    setFramingDrafts((prev) => ({
      ...prev,
      [field]: normalizeNumericDraft(raw),
    }));
  };

  const handleColumnDraftChange = (field: string, raw: string) => {
    setColumnDrafts((prev) => ({
      ...prev,
      [field]: normalizeNumericDraft(raw),
    }));
  };

  const applyBenchmark = (bm: BenchmarkPreset) => {
    setActiveBenchmark(bm.id);
    const z0 = bm.input.zones[0] || STANDARD_WORKBOOK_ZONES[0];
    setSelectedZoneIndex(0);
    setZoneDrafts({
      deadLoadKpa: String(z0.deadLoadKpa),
      liveLoadKpa: String(z0.liveLoadKpa),
      snowLoadKpa: String(z0.snowLoadKpa),
    });

    const f0 = bm.input.framingMembers[0] || STANDARD_WORKBOOK_FRAMING[0];
    setSelectedFramingIndex(0);
    setFramingDrafts({
      spanM: String(f0.spanM),
      tributaryWidthM: String(f0.tributaryWidthM),
      deadLoadKpa: String(f0.deadLoadKpa),
      liveLoadKpa: String(f0.liveLoadKpa),
      snowLoadKpa: String(f0.snowLoadKpa),
    });

    const c0 = bm.input.columns[0] || STANDARD_WORKBOOK_COLUMNS[0];
    setSelectedColumnIndex(0);
    setColumnDrafts({
      leftWidthM: String(c0.leftWidthM),
      rightWidthM: String(c0.rightWidthM),
      topLengthM: String(c0.topLengthM),
      bottomLengthM: String(c0.bottomLengthM),
      deadLoadKpa: String(c0.deadLoadKpa),
      liveLoadKpa: String(c0.liveLoadKpa),
      snowLoadKpa: String(c0.snowLoadKpa),
      mechanicalPointLoadKn: String(c0.mechanicalPointLoadKn ?? 0),
    });
  };

  // Build reactive input
  const currentInput: BuildingGravityLoadsInput = useMemo(() => {
    const currentBm = BENCHMARKS.find((b) => b.id === activeBenchmark) || BENCHMARKS[0];
    const baseZones = [...currentBm.input.zones];
    if (baseZones[selectedZoneIndex]) {
      baseZones[selectedZoneIndex] = {
        ...baseZones[selectedZoneIndex],
        deadLoadKpa: parseFloat(zoneDrafts.deadLoadKpa) || 0,
        liveLoadKpa: parseFloat(zoneDrafts.liveLoadKpa) || 0,
        snowLoadKpa: parseFloat(zoneDrafts.snowLoadKpa) || 0,
      };
    }

    const baseFraming = [...currentBm.input.framingMembers];
    if (baseFraming[selectedFramingIndex]) {
      baseFraming[selectedFramingIndex] = {
        ...baseFraming[selectedFramingIndex],
        spanM: parseFloat(framingDrafts.spanM) || 1,
        tributaryWidthM: parseFloat(framingDrafts.tributaryWidthM) || 1,
        deadLoadKpa: parseFloat(framingDrafts.deadLoadKpa) || 0,
        liveLoadKpa: parseFloat(framingDrafts.liveLoadKpa) || 0,
        snowLoadKpa: parseFloat(framingDrafts.snowLoadKpa) || 0,
      };
    }

    const baseColumns = [...currentBm.input.columns];
    if (baseColumns[selectedColumnIndex]) {
      baseColumns[selectedColumnIndex] = {
        ...baseColumns[selectedColumnIndex],
        leftWidthM: parseFloat(columnDrafts.leftWidthM) || 0,
        rightWidthM: parseFloat(columnDrafts.rightWidthM) || 0,
        topLengthM: parseFloat(columnDrafts.topLengthM) || 0,
        bottomLengthM: parseFloat(columnDrafts.bottomLengthM) || 0,
        deadLoadKpa: parseFloat(columnDrafts.deadLoadKpa) || 0,
        liveLoadKpa: parseFloat(columnDrafts.liveLoadKpa) || 0,
        snowLoadKpa: parseFloat(columnDrafts.snowLoadKpa) || 0,
        mechanicalPointLoadKn: parseFloat(columnDrafts.mechanicalPointLoadKn) || 0,
      };
    }

    return {
      zones: baseZones,
      framingMembers: baseFraming,
      columns: baseColumns,
      importanceCategory: "Normal",
    };
  }, [
    activeBenchmark,
    selectedZoneIndex,
    zoneDrafts,
    selectedFramingIndex,
    framingDrafts,
    selectedColumnIndex,
    columnDrafts,
  ]);

  const calculation = useMemo<{ result: BuildingGravityLoadsResult | null; error: string | null }>(() => {
    try {
      const res = calculateBuildingGravityLoads(currentInput);
      return { result: res, error: null };
    } catch (err: unknown) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Calculation error",
      };
    }
  }, [currentInput]);

  const results = calculation.result;

  return (
    <div className={styles.container}>
      {/* Benchmark Presets Bar */}
      <div className={styles.card}>
        <div className={styles.summaryTop}>
          <h2 className={styles.cardTitle}>Workbook Verification Benchmarks &amp; Presets</h2>
          <span className={styles.badge}>NBCC 2015/2020 Part 4 · CSA S16</span>
        </div>
        <p className={styles.panelIntro}>
          Select a verified benchmark from the Linkoteq private engineering workbook{" "}
          <code>Structural Loading and Calculations(shatha).xlsm</code> to evaluate building zones, framing lines, and column takedowns.
        </p>
        <div className={styles.presetBar}>
          {BENCHMARKS.map((bm) => (
            <button
              key={bm.id}
              type="button"
              className={activeBenchmark === bm.id ? styles.presetButtonActive : styles.presetButton}
              onClick={() => applyBenchmark(bm)}
            >
              <span className={styles.presetLabel}>{bm.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Selector */}
      <div className={styles.presetBar}>
        <button
          type="button"
          className={activeTab === "zones" ? styles.presetButtonActive : styles.presetButton}
          onClick={() => setActiveTab("zones")}
        >
          <span className={styles.presetLabel}>1. Building Zones &amp; Pressures ({currentInput.zones.length})</span>
        </button>
        <button
          type="button"
          className={activeTab === "framing" ? styles.presetButtonActive : styles.presetButton}
          onClick={() => setActiveTab("framing")}
        >
          <span className={styles.presetLabel}>2. Framing Member Line Loads ({currentInput.framingMembers.length})</span>
        </button>
        <button
          type="button"
          className={activeTab === "columns" ? styles.presetButtonActive : styles.presetButton}
          onClick={() => setActiveTab("columns")}
        >
          <span className={styles.presetLabel}>3. Column Gravity Takedowns ({currentInput.columns.length})</span>
        </button>
      </div>

      {/* TAB 1: BUILDING ZONES */}
      {activeTab === "zones" && (
        <div className={styles.card}>
          <div className={styles.summaryTop}>
            <h3 className={styles.cardTitle}>Zone Surface Load Buildup &amp; Limit States</h3>
            <span className={styles.badgePass}>NBCC 4.1.3 Combinations</span>
          </div>

          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Select Zone to Edit</label>
              <select
                className={styles.select}
                value={selectedZoneIndex}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setSelectedZoneIndex(idx);
                  const z = currentInput.zones[idx];
                  if (z) {
                    setZoneDrafts({
                      deadLoadKpa: String(z.deadLoadKpa),
                      liveLoadKpa: String(z.liveLoadKpa),
                      snowLoadKpa: String(z.snowLoadKpa),
                    });
                  }
                }}
              >
                {currentInput.zones.map((z, idx) => (
                  <option key={`${z.zone}-${z.level}-${idx}`} value={idx}>
                    {z.zone} — {z.level}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Dead Load (D) [kPa]</label>
              <input
                type="number"
                step="0.05"
                min="0"
                className={styles.input}
                value={zoneDrafts.deadLoadKpa}
                onChange={(e) => handleZoneDraftChange("deadLoadKpa", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Live Load (L) [kPa]</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className={styles.input}
                value={zoneDrafts.liveLoadKpa}
                onChange={(e) => handleZoneDraftChange("liveLoadKpa", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Snow Load (S) [kPa]</label>
              <input
                type="number"
                step="0.05"
                min="0"
                className={styles.input}
                value={zoneDrafts.snowLoadKpa}
                onChange={(e) => handleZoneDraftChange("snowLoadKpa", e.target.value)}
              />
            </div>
          </div>

          {/* Zones Summary Table */}
          {results && (
            <div className={styles.tableWrapper}>
              <table className={styles.moduleTable}>
                <thead>
                  <tr>
                    <th>Building Zone</th>
                    <th>Level / Condition</th>
                    <th>Dead (kPa)</th>
                    <th>Live (kPa)</th>
                    <th>Snow (kPa)</th>
                    <th>Peak Factored (kPa)</th>
                    <th>Governing NBCC Combination</th>
                  </tr>
                </thead>
                <tbody>
                  {results.summaryTable.map((row, idx) => (
                    <tr key={`${row.zone}-${row.level}-${idx}`}>
                      <td>
                        <strong>{row.zone}</strong>
                        {row.occupancyDescription && (
                          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                            {row.occupancyDescription}
                          </div>
                        )}
                      </td>
                      <td>{row.level}</td>
                      <td>{row.deadLoadKpa.toFixed(2)}</td>
                      <td>{row.liveLoadKpa.toFixed(2)}</td>
                      <td>{row.snowLoadKpa > 0 ? row.snowLoadKpa.toFixed(2) : "—"}</td>
                      <td>
                        <strong>{row.peakFactoredPressureKpa.toFixed(2)}</strong>
                      </td>
                      <td>
                        <span className={styles.badge}>{row.governingCombination}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FRAMING MEMBER LINE LOADS */}
      {activeTab === "framing" && (
        <div className={styles.card}>
          <div className={styles.summaryTop}>
            <h3 className={styles.cardTitle}>Framing Member Mechanics &amp; Line Loads</h3>
            <span className={styles.badgePass}>CSA S16 Tributary Distribution</span>
          </div>

          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Select Framing Member</label>
              <select
                className={styles.select}
                value={selectedFramingIndex}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setSelectedFramingIndex(idx);
                  const f = currentInput.framingMembers[idx];
                  if (f) {
                    setFramingDrafts({
                      spanM: String(f.spanM),
                      tributaryWidthM: String(f.tributaryWidthM),
                      deadLoadKpa: String(f.deadLoadKpa),
                      liveLoadKpa: String(f.liveLoadKpa),
                      snowLoadKpa: String(f.snowLoadKpa),
                    });
                  }
                }}
              >
                {currentInput.framingMembers.map((f, idx) => (
                  <option key={`${f.id}-${idx}`} value={idx}>
                    {f.label} ({f.zone})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Span (L) [m]</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                className={styles.input}
                value={framingDrafts.spanM}
                onChange={(e) => handleFramingDraftChange("spanM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Tributary Width [m]</label>
              <input
                type="number"
                step="0.25"
                min="0.1"
                className={styles.input}
                value={framingDrafts.tributaryWidthM}
                onChange={(e) => handleFramingDraftChange("tributaryWidthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>DL (kPa)</label>
              <input
                type="number"
                step="0.1"
                className={styles.input}
                value={framingDrafts.deadLoadKpa}
                onChange={(e) => handleFramingDraftChange("deadLoadKpa", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>LL (kPa)</label>
              <input
                type="number"
                step="0.1"
                className={styles.input}
                value={framingDrafts.liveLoadKpa}
                onChange={(e) => handleFramingDraftChange("liveLoadKpa", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>SL (kPa)</label>
              <input
                type="number"
                step="0.1"
                className={styles.input}
                value={framingDrafts.snowLoadKpa}
                onChange={(e) => handleFramingDraftChange("snowLoadKpa", e.target.value)}
              />
            </div>
          </div>

          {/* Framing Results Table */}
          {results && (
            <div className={styles.tableWrapper}>
              <table className={styles.moduleTable}>
                <thead>
                  <tr>
                    <th>Member ID &amp; Grids</th>
                    <th>Span (m)</th>
                    <th>Trib (m)</th>
                    <th>wD (kN/m)</th>
                    <th>wL (kN/m)</th>
                    <th>wS (kN/m)</th>
                    <th>Factored wf (kN/m)</th>
                    <th>End Shear Vf (kN)</th>
                    <th>Moment Mf (kN·m)</th>
                  </tr>
                </thead>
                <tbody>
                  {results.framingResults.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.label}</strong>
                      </td>
                      <td>{row.spanM.toFixed(1)}</td>
                      <td>{row.tributaryWidthM.toFixed(2)}</td>
                      <td>{row.unfactoredDeadLineLoadKnm.toFixed(2)}</td>
                      <td>{row.unfactoredLiveLineLoadKnm.toFixed(2)}</td>
                      <td>{row.unfactoredSnowLineLoadKnm.toFixed(2)}</td>
                      <td>
                        <strong>{row.factoredLineLoadKnm.toFixed(2)}</strong>
                      </td>
                      <td>{row.maxShearReactionKn.toFixed(1)}</td>
                      <td>{row.maxBendingMomentKnm.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COLUMN GRAVITY TAKEDOWNS */}
      {activeTab === "columns" && (
        <div className={styles.card}>
          <div className={styles.summaryTop}>
            <h3 className={styles.cardTitle}>Column Gravity Axial Load Takedowns</h3>
            <span className={styles.badgePass}>15% Framing Self-Weight Factored</span>
          </div>

          <div className={styles.inputGrid}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Select Column</label>
              <select
                className={styles.select}
                value={selectedColumnIndex}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setSelectedColumnIndex(idx);
                  const c = currentInput.columns[idx];
                  if (c) {
                    setColumnDrafts({
                      leftWidthM: String(c.leftWidthM),
                      rightWidthM: String(c.rightWidthM),
                      topLengthM: String(c.topLengthM),
                      bottomLengthM: String(c.bottomLengthM),
                      deadLoadKpa: String(c.deadLoadKpa),
                      liveLoadKpa: String(c.liveLoadKpa),
                      snowLoadKpa: String(c.snowLoadKpa),
                      mechanicalPointLoadKn: String(c.mechanicalPointLoadKn ?? 0),
                    });
                  }
                }}
              >
                {currentInput.columns.map((c, idx) => (
                  <option key={`${c.id}-${idx}`} value={idx}>
                    {c.columnRef} ({c.zone})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Left Width (m)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className={styles.input}
                value={columnDrafts.leftWidthM}
                onChange={(e) => handleColumnDraftChange("leftWidthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Right Width (m)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className={styles.input}
                value={columnDrafts.rightWidthM}
                onChange={(e) => handleColumnDraftChange("rightWidthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Top Length (m)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className={styles.input}
                value={columnDrafts.topLengthM}
                onChange={(e) => handleColumnDraftChange("topLengthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Bottom Length (m)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className={styles.input}
                value={columnDrafts.bottomLengthM}
                onChange={(e) => handleColumnDraftChange("bottomLengthM", e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Mech Point Load [kN]</label>
              <input
                type="number"
                step="5"
                min="0"
                className={styles.input}
                value={columnDrafts.mechanicalPointLoadKn}
                onChange={(e) => handleColumnDraftChange("mechanicalPointLoadKn", e.target.value)}
              />
            </div>
          </div>

          {/* Column Results Table */}
          {results && (
            <div className={styles.tableWrapper}>
              <table className={styles.moduleTable}>
                <thead>
                  <tr>
                    <th>Column Reference</th>
                    <th>Tributary Area (m²)</th>
                    <th>Dead Load PD (kN)</th>
                    <th>Live Load PL (kN)</th>
                    <th>Snow Load PS (kN)</th>
                    <th>Factored Axial Pf (kN)</th>
                    <th>Factored Axial (kips)</th>
                    <th>Governing Combination</th>
                  </tr>
                </thead>
                <tbody>
                  {results.columnResults.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.columnRef}</strong>
                      </td>
                      <td>{row.tributaryAreaM2.toFixed(1)}</td>
                      <td>{row.unfactoredDeadLoadKn.toFixed(1)}</td>
                      <td>{row.unfactoredLiveLoadKn.toFixed(1)}</td>
                      <td>
                        {row.unfactoredSnowLoadKn.toFixed(1)}
                        {row.mechanicalLoadKn > 0 && (
                          <span style={{ fontSize: "0.75rem", color: "#38bdf8", marginLeft: "4px" }}>
                            (+{row.mechanicalLoadKn}kN M&amp;E)
                          </span>
                        )}
                      </td>
                      <td>
                        <strong>{row.factoredAxialDemandKn.toFixed(1)}</strong>
                      </td>
                      <td>{row.factoredAxialDemandKips.toFixed(1)}</td>
                      <td>
                        <span className={styles.badge}>{row.governingCombination}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Warnings & Advisories */}
      {results && results.warnings.length > 0 && (
        <div className={styles.card}>
          <div className={styles.summaryTop}>
            <h4 className={styles.cardTitle}>Engineering Advisories &amp; Scope Checks</h4>
            <span className={styles.statusWarn}>Notice</span>
          </div>
          <div className={styles.notice}>
            <ul>
              {results.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
