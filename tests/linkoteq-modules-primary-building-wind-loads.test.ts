import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePrimaryBuildingWindLoads,
  computeExposureFactorCe,
  computeExternalPressureCoefficients,
  DEFAULT_PRIMARY_BUILDING_WIND_INPUT,
  PRIMARY_BUILDING_WIND_PRESETS,
  type PrimaryBuildingWindInput,
} from "../lib/linkoteq-modules/primary-building-wind-loads.ts";

const approx = (actual: number, expected: number, tol = 1e-4, msg?: string) => {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ?? "Mismatch"}: expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`
  );
};

describe("Primary Building Wind Loads (NBCC 2015 / NBCC 2020 Cl. 4.1.7)", () => {
  it("BM1: Low-Rise Warehouse (Open Terrain, ULS) matches hand-verified NBCC static procedure", () => {
    const res = calculatePrimaryBuildingWindLoads(DEFAULT_PRIMARY_BUILDING_WIND_INPUT);
    assert.equal(res.valid, true);
    assert.equal(res.staticProcedureEligible, true);
    approx(res.importanceFactorIw, 1.0, 1e-6);
    approx(res.aspectRatioHD, 8 / 20, 1e-6); // 0.40

    // Open terrain: H=8m -> (8/10)^0.2 = 0.956352 -> >= 0.9; H/2=4m -> (4/10)^0.2 = 0.83255 -> clamped to 0.9
    approx(res.ceRoof, Math.pow(0.8, 0.2), 1e-5, "Ce at roof");
    approx(res.ceMidHeight, 0.9, 1e-6, "Ce at mid-height clamped to 0.9");

    // Aspect ratio H/D = 0.40 -> t = (0.40 - 0.25)/0.75 = 0.20
    // Cp_w = 0.6 + 0.2*0.2 = 0.64; Cp_l = -0.3 - 0.2*0.2 = -0.34
    approx(res.cpWindward, 0.64, 1e-6, "Cp windward");
    approx(res.cpLeeward, -0.34, 1e-6, "Cp leeward");
    approx(res.cpRoofWindward, -1.0, 1e-6);
    approx(res.cpRoofInterior, -0.5, 1e-6);

    // Internal pressures (Category 2: Cpi = -0.45 to +0.30, Ce(H/2) = 0.9, Cgi = 2.0, q = 0.45)
    approx(res.internalPressureMinKpa, 1.0 * 0.45 * 0.9 * 1.0 * 2.0 * -0.45, 1e-5);
    approx(res.internalPressureMaxKpa, 1.0 * 0.45 * 0.9 * 1.0 * 2.0 * 0.3, 1e-5);

    const pWindwardTop = 1.0 * 0.45 * res.ceRoof * 1.0 * 2.0 * 0.64;
    const pLeeward = 1.0 * 0.45 * 0.9 * 1.0 * 2.0 * -0.34;
    const pTotal = pWindwardTop - pLeeward;
    approx(res.totalHorizontalPressureKpa, pTotal, 1e-5, "Total horizontal pressure");
    approx(res.baseShearKn, pTotal * 30 * 8, 1e-3, "Unfactored base shear");
    approx(res.factoredBaseShearKn, pTotal * 30 * 8 * 1.4, 1e-3, "Factored base shear");
    approx(res.overturningMomentKnm, pTotal * 30 * 8 * 4, 1e-2, "Overturning moment");
  });

  it("BM2: Medium-Rise Office (Rough Terrain, ULS) verifies rough terrain Ce and H/D >= 1.0 caps", () => {
    const preset = PRIMARY_BUILDING_WIND_PRESETS[1].input;
    const res = calculatePrimaryBuildingWindLoads(preset);
    assert.equal(res.valid, true);
    assert.equal(res.staticProcedureEligible, true);

    // H/D = 24/18 = 1.333 >= 1.0 -> Cp_w = 0.8, Cp_l = -0.5, Cp_roof_int = -0.7
    approx(res.cpWindward, 0.8, 1e-6);
    approx(res.cpLeeward, -0.5, 1e-6);
    approx(res.cpRoofInterior, -0.7, 1e-6);

    // Rough terrain: H=24m -> 0.7*(24/12)^0.3 = 0.7*2^0.3 = 0.861798; H/2=12m -> 0.7*(12/12)^0.3 = 0.7
    approx(res.ceRoof, 0.7 * Math.pow(2, 0.3), 1e-5);
    approx(res.ceMidHeight, 0.7, 1e-6);

    const pW = 1.0 * 0.5 * res.ceRoof * 1.0 * 2.0 * 0.8;
    const pL = 1.0 * 0.5 * 0.7 * 1.0 * 2.0 * -0.5;
    approx(res.totalHorizontalPressureKpa, pW - pL, 1e-5);
    approx(res.factoredBaseShearKn, (pW - pL) * 24 * 24 * 1.4, 1e-2);
  });

  it("BM3: Post-Disaster Facility verifies Iw = 1.25 scaling", () => {
    const preset = PRIMARY_BUILDING_WIND_PRESETS[2].input;
    const res = calculatePrimaryBuildingWindLoads(preset);
    assert.equal(res.valid, true);
    approx(res.importanceFactorIw, 1.25, 1e-6);
    assert.equal(res.surfaces.length, 6);
    const roofWin = res.surfaces.find((s) => s.id === "roof-windward");
    assert.ok(roofWin);
    const expectedExt = 1.25 * 0.55 * res.ceRoof * 1.0 * 2.0 * -1.0;
    approx(roofWin.externalPressureKpa, expectedExt, 1e-5);
  });

  it("BM4: SLS mode enforces Iw = 0.75 and unfactored load factor 1.0", () => {
    const slsInput: PrimaryBuildingWindInput = {
      ...DEFAULT_PRIMARY_BUILDING_WIND_INPUT,
      limitState: "SLS",
      importanceCategory: "post-disaster",
      referencePressureKpa: 0.35,
      windLoadFactor: 1.0,
    };
    const res = calculatePrimaryBuildingWindLoads(slsInput);
    assert.equal(res.valid, true);
    approx(res.importanceFactorIw, 0.75, 1e-6);
    approx(res.baseShearKn, res.factoredBaseShearKn, 1e-6);
  });

  it("BM5: Exposure factor Ce helper enforces NBCC Cl. 4.1.7.3(5) minimum floors", () => {
    approx(computeExposureFactorCe(3, "open"), 0.9, 1e-6);
    approx(computeExposureFactorCe(10, "open"), 1.0, 1e-6);
    approx(computeExposureFactorCe(40, "open"), Math.pow(4, 0.2), 1e-5);
    approx(computeExposureFactorCe(5, "rough"), 0.7, 1e-6);
    approx(computeExposureFactorCe(12, "rough"), 0.7, 1e-6);
    approx(computeExposureFactorCe(36, "rough"), 0.7 * Math.pow(3, 0.3), 1e-5);
  });

  it("BM6: External pressure coefficient interpolation across H/D bounds", () => {
    const low = computeExternalPressureCoefficients(0.2);
    approx(low.cpWindward, 0.6, 1e-6);
    approx(low.cpLeeward, -0.3, 1e-6);
    approx(low.cpRoofInterior, -0.5, 1e-6);

    const mid = computeExternalPressureCoefficients(0.625);
    approx(mid.cpWindward, 0.7, 1e-6);
    approx(mid.cpLeeward, -0.4, 1e-6);
    approx(mid.cpRoofInterior, -0.7, 1e-6);

    const high = computeExternalPressureCoefficients(1.5);
    approx(high.cpWindward, 0.8, 1e-6);
    approx(high.cpLeeward, -0.5, 1e-6);
  });

  it("BM7: Tall or slender buildings trigger NBCC Cl. 4.1.7.2 Dynamic Procedure warning", () => {
    const tallInput: PrimaryBuildingWindInput = {
      ...DEFAULT_PRIMARY_BUILDING_WIND_INPUT,
      buildingHeightM: 75,
      buildingWidthM: 25,
      buildingDepthM: 25,
    };
    const res = calculatePrimaryBuildingWindLoads(tallInput);
    assert.equal(res.valid, true);
    assert.equal(res.staticProcedureEligible, false);
    assert.ok(res.warnings.some((w) => w.includes("Dynamic Procedure")));
  });

  it("BM8: Strict input boundary validation rejects invalid or non-finite parameters", () => {
    const badInput: PrimaryBuildingWindInput = {
      ...DEFAULT_PRIMARY_BUILDING_WIND_INPUT,
      referencePressureKpa: -0.2,
      buildingHeightM: 0,
      topographicFactorCt: 0.8,
    };
    const res = calculatePrimaryBuildingWindLoads(badInput);
    assert.equal(res.valid, false);
    assert.ok(res.errors.length >= 3);
    assert.equal(res.surfaces.length, 0);
  });
});
