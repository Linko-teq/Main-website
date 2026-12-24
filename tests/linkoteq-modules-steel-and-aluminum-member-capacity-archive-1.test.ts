import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSectionGeometricProperties,
  classifySection,
  calculateSteelAluminumMemberCapacity,
  DEFAULT_STEEL_ALUMINUM_INPUT,
  PRESET_SECTIONS,
  MATERIAL_GRADES,
  type SteelAluminumMemberInput,
} from "../lib/linkoteq-modules/steel-and-aluminum-member-capacity-archive-1.ts";

test("geometric property calculation: W310x38.7 section matches analytical standards", () => {
  // W310x38.7: d=310mm, bf=165mm, tf=9.7mm, tw=5.8mm
  const props = calculateSectionGeometricProperties(
    "W_SHAPE",
    310,
    165,
    9.7,
    5.8,
    "steel",
  );

  // hw = 310 - 2 * 9.7 = 290.6 mm
  // A = 2 * 165 * 9.7 + 290.6 * 5.8 = 3201 + 1685.48 = 4886.48 mm2 (~4900 mm2)
  assert.ok(props.areaMm2 > 4800 && props.areaMm2 < 5000, `Area was ${props.areaMm2}`);
  // Weight ~ 38.7 kg/m
  assert.ok(props.weightKgPerM > 37 && props.weightKgPerM < 40, `Weight was ${props.weightKgPerM}`);

  // Ix should be ~ 84.8e6 to 86e6 mm4
  assert.ok(props.momentOfInertiaXMm4 > 80e6 && props.momentOfInertiaXMm4 < 90e6, `Ix was ${props.momentOfInertiaXMm4}`);
  // Iy should be ~ 7.2e6 to 7.6e6 mm4
  assert.ok(props.momentOfInertiaYMm4 > 7.0e6 && props.momentOfInertiaYMm4 < 8.0e6, `Iy was ${props.momentOfInertiaYMm4}`);

  // Zx should be > Sx (shape factor ~ 1.10 - 1.15)
  assert.ok(props.plasticSectionModulusXMm3 > props.elasticSectionModulusXMm3);
  const shapeFactor = props.plasticSectionModulusXMm3 / props.elasticSectionModulusXMm3;
  assert.ok(shapeFactor > 1.08 && shapeFactor < 1.20, `Shape factor was ${shapeFactor}`);

  // Slenderness ratios
  // b / t = (165 / 2) / 9.7 = 8.505
  assert.ok(Math.abs(props.flangeSlendernessRatio - 8.505) < 0.05);
  // h / w = 290.6 / 5.8 = 50.10
  assert.ok(Math.abs(props.webSlendernessRatio - 50.10) < 0.1);
});

test("section classification: CSA S16:19 flange and web limits for 350W steel", () => {
  // Fy = 350 MPa, E = 200 GPa
  // Flange limits: 145 / sqrt(350) = 7.75 (Class 1), 170 / sqrt(350) = 9.09 (Class 2), 200 / sqrt(350) = 10.69 (Class 3)
  // Web limits: 1100 / sqrt(350) = 58.8 (Class 1), 1700 / sqrt(350) = 90.9 (Class 2)

  // Compact flange (b/t = 8.505 -> Class 2) and web (h/w = 50.10 -> Class 1) -> Overall Class 2
  const classW310 = classifySection("CSA_S16", "steel", "W_SHAPE", 8.505, 50.10, 350, 200);
  assert.equal(classW310.flangeClass, "Class 2 (Compact)");
  assert.equal(classW310.webClass, "Class 1 (Plastic)");
  assert.equal(classW310.overallClass, "Class 2 (Compact)");

  // Very stocky flange b/t = 6.0 -> Class 1
  const classStocky = classifySection("CSA_S16", "steel", "W_SHAPE", 6.0, 45.0, 350, 200);
  assert.equal(classStocky.flangeClass, "Class 1 (Plastic)");
  assert.equal(classStocky.overallClass, "Class 1 (Plastic)");

  // Slender flange b/t = 15.0 -> Class 4
  const classSlender = classifySection("CSA_S16", "steel", "W_SHAPE", 15.0, 50.0, 350, 200);
  assert.equal(classSlender.flangeClass, "Class 4 (Slender)");
  assert.equal(classSlender.overallClass, "Class 4 (Slender)");
});

test("flexural capacity: lateral-torsional buckling (LTB) under unbraced length Lb", () => {
  // Fully braced (Lb = 0.5m): Mrx reaches plastic moment phi * Mp
  const bracedInput: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    unbracedLengthFlexureM: 0.5,
    momentGradientOmega2: 1.0,
  };
  const resBraced = calculateSteelAluminumMemberCapacity(bracedInput);
  const expectedMrxMax = 0.90 * resBraced.plasticMomentMajorKnM;
  assert.ok(Math.abs(resBraced.factoredMomentResistanceMajorKnM - expectedMrxMax) < 0.1,
    `Braced Mrx ${resBraced.factoredMomentResistanceMajorKnM} != phi*Mp ${expectedMrxMax}`);

  // Long unbraced length (Lb = 6.0m): LTB reduces flexural capacity below phi * Mp
  const unbracedInput: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    unbracedLengthFlexureM: 6.0,
    momentGradientOmega2: 1.0,
  };
  const resUnbraced = calculateSteelAluminumMemberCapacity(unbracedInput);
  assert.ok(resUnbraced.elasticBucklingMomentMuKnM < resBraced.elasticBucklingMomentMuKnM);
  assert.ok(resUnbraced.factoredMomentResistanceMajorKnM < expectedMrxMax,
    `Unbraced Mrx ${resUnbraced.factoredMomentResistanceMajorKnM} should be < ${expectedMrxMax}`);
  assert.ok(resUnbraced.factoredMomentResistanceMajorKnM > 0);
});

test("axial compression resistance: column curve slenderness verification", () => {
  // Short column: Ly = 1.0m
  const shortCol: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    effectiveLengthXAxisM: 1.0,
    effectiveLengthYAxisM: 1.0,
  };
  const resShort = calculateSteelAluminumMemberCapacity(shortCol);

  // Slender column: Ly = 5.0m
  const slenderCol: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    effectiveLengthXAxisM: 5.0,
    effectiveLengthYAxisM: 5.0,
  };
  const resSlender = calculateSteelAluminumMemberCapacity(slenderCol);

  assert.ok(resSlender.governingSlendernessRatio > resShort.governingSlendernessRatio);
  assert.ok(resSlender.factoredAxialResistanceKn < resShort.factoredAxialResistanceKn);
  // Short column capacity approaches squash load phi * A * Fy
  const squashLoad = (0.90 * resShort.properties.areaMm2 * 350) / 1e3;
  assert.ok(resShort.factoredAxialResistanceKn > 0.85 * squashLoad);
});

test("aluminum member capacity: unwelded 6061-T6 vs welded HAZ reduction", () => {
  const unweldedAlum: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    standard: "CSA_S157",
    materialType: "aluminum",
    materialGrade: "6061-T6 Extruded",
    sectionShape: "HSS_RECT",
    sectionName: "Alum Tube 150×75×5.0",
    depthMm: 150,
    flangeWidthMm: 75,
    flangeThicknessMm: 5.0,
    webThicknessMm: 5.0,
    yieldStrengthMpa: 240,
    ultimateStrengthMpa: 260,
    elasticModulusGpa: 70,
    shearModulusGpa: 26,
    isWeldedHaz: false,
    factoredMomentMajorKnM: 15,
    factoredAxialCompressionKn: 40,
  };
  const resUnwelded = calculateSteelAluminumMemberCapacity(unweldedAlum);

  const weldedAlum: SteelAluminumMemberInput = {
    ...unweldedAlum,
    isWeldedHaz: true,
  };
  const resWelded = calculateSteelAluminumMemberCapacity(weldedAlum);

  // HAZ reduces yield strength from 240 to 110 MPa (~54% reduction)
  assert.ok(resWelded.plasticMomentMajorKnM < resUnwelded.plasticMomentMajorKnM * 0.55);
  assert.ok(resWelded.factoredMomentResistanceMajorKnM < resUnwelded.factoredMomentResistanceMajorKnM * 0.55);
  assert.ok(resWelded.factoredAxialResistanceKn < resUnwelded.factoredAxialResistanceKn * 0.85);
  assert.ok(resWelded.notes.some((n) => n.includes("Welded Aluminum HAZ active")));
});

test("closed box / HSS tube: LTB does not govern flexural capacity", () => {
  const hssInput: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    sectionShape: "HSS_RECT",
    sectionName: "HSS 152×152×6.4",
    depthMm: 152,
    flangeWidthMm: 152,
    flangeThicknessMm: 6.35,
    webThicknessMm: 6.35,
    unbracedLengthFlexureM: 6.0, // High unbraced length
  };
  const resHss = calculateSteelAluminumMemberCapacity(hssInput);

  // For closed tubes, LTB does not penalize Mrx
  const expectedMrx = 0.90 * resHss.plasticMomentMajorKnM;
  assert.ok(Math.abs(resHss.factoredMomentResistanceMajorKnM - expectedMrx) < 0.1,
    `HSS Mrx ${resHss.factoredMomentResistanceMajorKnM} != ${expectedMrx}`);
});

test("interaction checks and governing D/C ratio", () => {
  // Safe loading: D/C <= 1.0
  const safeRes = calculateSteelAluminumMemberCapacity(DEFAULT_STEEL_ALUMINUM_INPUT);
  assert.ok(safeRes.governingDemandCapacityRatio <= 1.0);
  assert.equal(safeRes.isAcceptable, true);

  // Heavy overload: D/C > 1.0
  const overloadInput: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    factoredMomentMajorKnM: 250, // exceeds Mrx (~170 kN·m)
    factoredAxialCompressionKn: 600,
  };
  const overloadRes = calculateSteelAluminumMemberCapacity(overloadInput);
  assert.ok(overloadRes.governingDemandCapacityRatio > 1.0);
  assert.equal(overloadRes.isAcceptable, false);
  assert.ok(overloadRes.warnings.some((w) => w.includes("exceeds")));
});

test("serviceability deflection check under service moment", () => {
  const res = calculateSteelAluminumMemberCapacity(DEFAULT_STEEL_ALUMINUM_INPUT);
  assert.ok(res.serviceDeflectionMajorMm > 0);
  assert.ok(res.allowableDeflectionMm > 0);
  assert.equal(res.isDeflectionAcceptable, true);

  // Excessive deflection test
  const heavyDeflInput: SteelAluminumMemberInput = {
    ...DEFAULT_STEEL_ALUMINUM_INPUT,
    unbracedLengthFlexureM: 10.0,
    effectiveLengthXAxisM: 10.0,
    effectiveLengthYAxisM: 10.0,
    serviceMomentMajorKnM: 180,
  };
  const heavyDeflRes = calculateSteelAluminumMemberCapacity(heavyDeflInput);
  assert.ok(heavyDeflRes.serviceDeflectionMajorMm > heavyDeflRes.allowableDeflectionMm);
  assert.equal(heavyDeflRes.isDeflectionAcceptable, false);
  assert.ok(heavyDeflRes.warnings.some((w) => w.includes("Service deflection")));
});
