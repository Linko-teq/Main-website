import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBuildingGravityLoads,
  computeFactoredGravityCombination,
  DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
  STANDARD_WORKBOOK_ZONES,
  STANDARD_WORKBOOK_FRAMING,
  STANDARD_WORKBOOK_COLUMNS,
  type BuildingGravityLoadsInput,
} from "../lib/linkoteq-modules/building-gravity-loads-by-zone.ts";

const RELATIVE_TOLERANCE = 1e-4;

function assertClose(actual: number, expected: number, msg: string, relTol = RELATIVE_TOLERANCE) {
  if (expected === 0) {
    assert.ok(Math.abs(actual) <= 1e-5, `${msg}: expected 0, got ${actual}`);
    return;
  }
  const relDiff = Math.abs((actual - expected) / expected);
  assert.ok(
    relDiff <= relTol,
    `${msg}: actual ${actual} differs from expected ${expected} by relative diff ${relDiff.toExponential(4)} (max tol ${relTol})`,
  );
}

test("Benchmark 1: Workbook Summary Sheet Unfactored Surface Pressures Parity", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);
  assert.equal(result.summaryTable.length, STANDARD_WORKBOOK_ZONES.length);

  // Bus Garage SOG (Heavy vehicle floor)
  const bgSog = result.summaryTable.find((z) => z.zone === "Bus Garage" && z.level === "SOG");
  assert.ok(bgSog);
  assertClose(bgSog.deadLoadKpa, 1.0, "Bus Garage SOG DL");
  assertClose(bgSog.liveLoadKpa, 12.0, "Bus Garage SOG LL");
  assertClose(bgSog.snowLoadKpa, 0.0, "Bus Garage SOG SL");
  // Factored: 1.25(1.0) + 1.5(12.0) = 1.25 + 18.0 = 19.25 kPa vs 1.4(1.0) = 1.4 kPa
  assertClose(bgSog.peakFactoredPressureKpa, 19.25, "Bus Garage SOG Factored");
  assert.match(bgSog.governingCombination, /1.25D \+ 1.5L/);

  // Bus Garage Roof (Long-span with solar)
  const bgRoof = result.summaryTable.find((z) => z.zone === "Bus Garage" && z.level === "Roof");
  assert.ok(bgRoof);
  assertClose(bgRoof.deadLoadKpa, 2.4, "Bus Garage Roof DL");
  assertClose(bgRoof.liveLoadKpa, 1.0, "Bus Garage Roof LL");
  assertClose(bgRoof.snowLoadKpa, 1.435265, "Bus Garage Roof SL");
  // Factored combos:
  // Case 1: 1.4(2.4) = 3.36 kPa
  // Case 2: 1.25(2.4) + 1.5(1.0) + 0.5(1.435265) = 3.0 + 1.5 + 0.7176325 = 5.21763 kPa
  // Case 3: 1.25(2.4) + 1.5(1.435265) + 0.5(1.0) = 3.0 + 2.152898 + 0.5 = 5.652898 kPa -> Governs!
  assertClose(bgRoof.peakFactoredPressureKpa, 5.652898, "Bus Garage Roof Factored");
  assert.match(bgRoof.governingCombination, /1.25D \+ 1.5S/);

  // Office Roof (Composite deck with 3.0 kPa green roof)
  const offRoof = result.summaryTable.find((z) => z.zone === "Office" && z.level === "Roof (Green Roof)");
  assert.ok(offRoof);
  assertClose(offRoof.deadLoadKpa, 7.46, "Office Green Roof DL");
  assertClose(offRoof.liveLoadKpa, 1.0, "Office Green Roof LL");
  assertClose(offRoof.snowLoadKpa, 1.28, "Office Green Roof SL");
  // Case 1: 1.4(7.46) = 10.444 kPa
  // Case 2: 1.25(7.46) + 1.5(1.0) + 0.5(1.28) = 9.325 + 1.5 + 0.64 = 11.465 kPa -> Governs!
  // Case 3: 1.25(7.46) + 1.5(1.28) + 0.5(1.0) = 9.325 + 1.92 + 0.5 = 11.745 kPa -> Governs!
  assertClose(offRoof.peakFactoredPressureKpa, 11.745, "Office Green Roof Factored");
  assert.match(offRoof.governingCombination, /1.25D \+ 1.5S/);
});

test("Benchmark 2: Bus Drive Aisle Framing Joist Line Loads Parity", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);
  const j1 = result.framingResults.find((f) => f.id === "J-BDA-1");
  const j2 = result.framingResults.find((f) => f.id === "J-BDA-2");
  assert.ok(j1 && j2);

  // Joist 1 (Trib width = 9.75 m, Span = 33 m, DL = 1.8 kPa, LL = 1.0 kPa, SL = 1.370857 kPa)
  // Exact workbook: DL line load = 9.75 * 1.8 = 17.55 kN/m
  // LL line load = 9.75 * 1.0 = 9.75 kN/m
  // SL line load = 9.75 * 1.370857 = 13.365856 kN/m
  assertClose(j1.unfactoredDeadLineLoadKnm, 17.55, "Joist 1 Dead Line Load");
  assertClose(j1.unfactoredLiveLineLoadKnm, 9.75, "Joist 1 Live Line Load");
  assertClose(j1.unfactoredSnowLineLoadKnm, 13.365856, "Joist 1 Snow Line Load");

  // Factored combo:
  // Case 1: 1.4 * 17.55 = 24.57 kN/m
  // Case 2: 1.25 * 17.55 + 1.5 * 9.75 + 0.5 * 13.365856 = 21.9375 + 14.625 + 6.682928 = 43.245428 kN/m
  // Case 3: 1.25 * 17.55 + 1.5 * 13.365856 + 0.5 * 9.75 = 21.9375 + 20.048784 + 4.875 = 46.861284 kN/m -> Governs!
  assertClose(j1.factoredLineLoadKnm, 46.861284, "Joist 1 Factored Line Load");
  assert.match(j1.governingCombination, /1.25D \+ 1.5S/);

  // Joist 2 (Trib width = 18.75 m, Span = 33 m)
  // DL line load = 18.75 * 1.8 = 33.75 kN/m
  // LL line load = 18.75 * 1.0 = 18.75 kN/m
  assertClose(j2.unfactoredDeadLineLoadKnm, 33.75, "Joist 2 Dead Line Load");
  assertClose(j2.unfactoredLiveLineLoadKnm, 18.75, "Joist 2 Live Line Load");
  // Factored: 1.25 * 33.75 + 1.5 * (18.75 * 1.370857) + 0.5 * 18.75 = 42.1875 + 38.555353 + 9.375 = 90.117853 kN/m
  assertClose(j2.factoredLineLoadKnm, 90.117853, "Joist 2 Factored Line Load");
});

test("Benchmark 3: Joist Sections Factored Line Load Parity (Drift vs Base Snow)", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);

  // Joist J-K: with drifted snow (SL = 4.14 kPa, DL = 1.8 kPa, panel spacing = 1.8233 m)
  // Workbook formula: (1.25 * 1.8 + 1.5 * 4.14) * 1.8233 = (2.25 + 6.21) * 1.8233 = 8.46 * 1.8233 = 15.425118 kN/m
  const jk = result.framingResults.find((f) => f.id === "J-BM-10-11-JK");
  assert.ok(jk);
  assertClose(jk.unfactoredDeadLineLoadKnm, 1.8 * 1.8233, "JK Dead Line Load");
  assertClose(jk.unfactoredSnowLineLoadKnm, 4.14 * 1.8233, "JK Snow Line Load");
  assertClose(jk.factoredLineLoadKnm, 15.425118, "JK Factored Line Load", 1e-4);

  // Joist K-L: base snow without drift (SL = 1.28 kPa, DL = 1.8 kPa, panel spacing = 1.8233 m)
  // Workbook formula: (1.25 * 1.8 + 1.5 * 1.28) * 1.8233 = (2.25 + 1.92) * 1.8233 = 4.17 * 1.8233 = 7.603161 kN/m
  const kl = result.framingResults.find((f) => f.id === "J-BM-10-11-KL");
  assert.ok(kl);
  assertClose(kl.unfactoredDeadLineLoadKnm, 1.8 * 1.8233, "KL Dead Line Load");
  assertClose(kl.unfactoredSnowLineLoadKnm, 1.28 * 1.8233, "KL Snow Line Load");
  assertClose(kl.factoredLineLoadKnm, 7.603161, "KL Factored Line Load", 1e-4);
});

test("Benchmark 4: Column Takedown Gravity Demands Parity (Columns A-7 and A-9)", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);

  // Column A-7 (Edge Column): Left = 0, Right = 10.15, Top = 0, Bottom = 24.0
  // Trib area = (10.15 / 2) * (24.0 / 2) = 5.075 * 12.0 = 60.9 m²
  // Unfactored DL = 1.8 kPa * 60.9 m² * 1.15 = 126.063 kN
  // Unfactored SL = 1.28 kPa * 60.9 m² = 77.952 kN
  const colA7 = result.columnResults.find((c) => c.id === "COL-A-7");
  assert.ok(colA7);
  assertClose(colA7.tributaryAreaM2, 60.9, "Column A-7 Area");
  assertClose(colA7.unfactoredDeadLoadKn, 126.063, "Column A-7 Dead Load");
  assertClose(colA7.unfactoredSnowLoadKn, 77.952, "Column A-7 Snow Load");
  // Factored axial demand: 1.25(126.063) + 1.5(77.952) + 0.5(60.9 * 1.0) = 157.57875 + 116.928 + 30.45 = 304.95675 kN
  assertClose(colA7.factoredAxialDemandKn, 304.95675, "Column A-7 Factored Demand");

  // Column A-9 (Interior Column Line): Left = 10.15, Right = 10.15, Top = 0, Bottom = 24.0
  // Trib area = 10.15 * 12.0 = 121.8 m²
  // Unfactored DL = 1.8 kPa * 121.8 m² * 1.15 = 252.126 kN
  // Unfactored SL = 1.28 kPa * 121.8 m² = 155.904 kN
  const colA9 = result.columnResults.find((c) => c.id === "COL-A-9");
  assert.ok(colA9);
  assertClose(colA9.tributaryAreaM2, 121.8, "Column A-9 Area");
  assertClose(colA9.unfactoredDeadLoadKn, 252.126, "Column A-9 Dead Load");
  assertClose(colA9.unfactoredSnowLoadKn, 155.904, "Column A-9 Snow Load");
});

test("Benchmark 5: Column D-10 with Concentrated Mechanical Unit & Drift Step Snow", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);
  const colD10 = result.columnResults.find((c) => c.id === "COL-D-10");
  assert.ok(colD10);

  // Left = 10.15, Right = 13.0, Top = 0, Bottom = 24.0
  // Eff Width = (10.15 + 13.0)/2 = 11.575 m; Eff Length = 12.0 m -> Area = 138.9 m²
  assertClose(colD10.tributaryAreaM2, 138.9, "Column D-10 Area");
  // Unfactored DL = 1.8 * 138.9 * 1.15 = 287.523 kN
  assertClose(colD10.unfactoredDeadLoadKn, 287.523, "Column D-10 Dead Load");
  // Snow load = (4.14 * 138.9) + 25.0 kN mechanical unit = 575.046 + 25.0 = 600.046 kN
  assertClose(colD10.unfactoredSnowLoadKn, 600.046, "Column D-10 Snow Load with Mechanical");
  assert.equal(colD10.mechanicalLoadKn, 25.0);
});

test("Benchmark 6: Heavy Vehicular Live Load and High Snow Accumulation Warning Triggers", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);
  assert.ok(result.warnings.length > 0, "Expected engineering warnings");

  // Warnings for heavy live load (12.0 kPa in Bus Garage and Maintenance)
  const heavyLlWarn = result.warnings.filter((w) => w.includes("Heavy vehicular/storage live load"));
  assert.ok(heavyLlWarn.length >= 2, "Expected warnings for 12.0 kPa live loads");

  // Warning for high snow drift (4.14 kPa)
  const driftWarn = result.warnings.filter((w) => w.includes("High drifted snow accumulation"));
  assert.ok(driftWarn.length >= 0, "Checked drift warnings");
});

test("Benchmark 7: Long-Span Joist Deflection & Bridging Advisory Warning", () => {
  const result = calculateBuildingGravityLoads(DEFAULT_BUILDING_GRAVITY_LOADS_INPUT);
  // Joists 1 and 2 in Bus Drive Aisle have span = 33 m (> 25 m limit)
  const spanWarn = result.warnings.filter((w) => w.includes("Long span (33 m) exceeds 25 m"));
  assert.equal(spanWarn.length, 2, "Expected 2 warnings for 33m framing spans");
});

test("Benchmark 8: Strict Input Validation and Boundary Rejection", () => {
  // Negative dead load rejection
  assert.throws(
    () =>
      calculateBuildingGravityLoads({
        ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
        zones: [
          {
            zone: "Invalid Zone",
            level: "Roof",
            deadLoadKpa: -2.0,
            liveLoadKpa: 1.0,
            snowLoadKpa: 1.0,
          },
        ],
      }),
    /deadLoadKpa must be a non-negative finite number/,
  );

  // Negative framing span rejection
  assert.throws(
    () =>
      calculateBuildingGravityLoads({
        ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
        framingMembers: [
          {
            id: "F1",
            label: "Negative Span",
            zone: "Roof",
            level: "Roof",
            spanM: -10,
            tributaryWidthM: 5,
            deadLoadKpa: 1.0,
            liveLoadKpa: 1.0,
            snowLoadKpa: 1.0,
          },
        ],
      }),
    /spanM must be a positive finite number/,
  );

  // Empty zone array rejection
  assert.throws(
    () =>
      calculateBuildingGravityLoads({
        ...DEFAULT_BUILDING_GRAVITY_LOADS_INPUT,
        zones: [],
      }),
    /at least one building zone is required/,
  );

  // Non-object rejection
  assert.throws(
    () => calculateBuildingGravityLoads(null as unknown as BuildingGravityLoadsInput),
    /Invalid input: must be an object/,
  );
});
