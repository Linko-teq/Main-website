/**
 * LINKOTEQ — Autonomous Module Factory
 * Live Loads on Buried Structures Calculation Engine
 *
 * Evaluates live load distribution through earth fills onto buried structures
 * (box culverts, pipes, vaults, arches, and tunnels) per AASHTO LRFD Bridge Design
 * Specifications (9th Edition, 2020 §3.6.1.2.5, §3.6.1.2.6, §3.6.2.2),
 * CSA S6:19 (Canadian Highway Bridge Design Code Cl. 3.8.3.2, 3.8.4.5), and
 * classical 2:1 geotechnical pyramidal spread and Boussinesq elastic half-space theory.
 *
 * Features:
 * - Single wheel patch, side-by-side dual wheels (axle), and four-load (tandem) arrangements.
 * - Dynamic Load Allowance / Impact calculation with depth attenuation.
 * - Exact 2D spatial overlap detection in transverse (x) and longitudinal (y) axes.
 * - Soil dead load overburden and lateral earth pressure surcharge evaluation.
 * - Depth sweep analysis profile across selectable fill depths.
 * - Standard vehicle presets: AASHTO HL-93 Truck, AASHTO HL-93 Tandem, CSA CL-625, and Classical 2:1.
 */

export type LiveLoadStandard = "AASHTO_LRFD_9TH" | "CSA_S6_19" | "CLASSICAL_GEOTECHNICAL";
export type DynamicLoadMode = "AASHTO" | "CSA" | "CUSTOM" | "NONE";
export type GoverningArrangement = "SINGLE" | "SIDE_BY_SIDE" | "FOUR_LOAD";

export interface LiveLoadsOnBuriedStructuresInput {
  standard: LiveLoadStandard;

  /** Single design wheel load P [kN] (e.g. 72.5 kN for HL-93 drive wheel, 145 kN axle) */
  wheelLoadKn: number;

  /** Surface tire contact patch transverse width w0 [m] (e.g. 0.51 m for AASHTO, 0.60 m for CSA) */
  tireWidthM: number;

  /** Surface tire contact patch longitudinal length l0 [m] (e.g. 0.25 m) */
  tireLengthM: number;

  /** Transverse center-to-center spacing Sx between wheels on an axle [m] (e.g. 1.80 m) */
  transverseWheelSpacingM: number;

  /** Longitudinal center-to-center spacing Sy between tandem axles [m] (e.g. 1.20 m for tandem, 4.30 m for truck) */
  longitudinalAxleSpacingM: number;

  /** Depth of earth fill over structure crown H [m] (e.g. 0.3 to 5.0 m) */
  depthOfFillM: number;

  /** Soil distribution slope factor (spread increase per unit depth) (e.g. 1.15 for AASHTO select granular fill, 1.00 for other soil / 2:1 method) */
  distributionSlopeFactor: number;

  /** Unit weight of backfill soil gamma [kN/m³] (e.g. 19.0 kN/m³) */
  soilUnitWeightKnM3: number;

  /** Lateral earth pressure coefficient K (at-rest K0 or active Ka, e.g. 0.50) */
  lateralEarthPressureCoeff: number;

  /** Dynamic Load Allowance (Impact) mode */
  dynamicLoadMode: DynamicLoadMode;

  /** Custom Dynamic Load Allowance percentage (e.g. 33%) if mode === "CUSTOM" */
  customDynamicLoadPercent?: number;

  /** Clear span of buried structure S [m] (optional context) */
  structureSpanM?: number;
}

export interface SingleWheelArrangementResult {
  wheelCount: 1;
  appliedLoadKn: number;
  spreadWidthM: number;
  spreadLengthM: number;
  footprintAreaM2: number;
  verticalPressureKpa: number;
  boussinesqCenterlinePressureKpa: number;
}

export interface DualWheelArrangementResult {
  wheelCount: 2;
  appliedLoadKn: number;
  singleSpreadWidthM: number;
  transverseClearGapM: number;
  isOverlapped: boolean;
  effectiveSpreadWidthM: number;
  effectiveSpreadLengthM: number;
  footprintAreaM2: number;
  verticalPressureKpa: number;
}

export interface FourLoadArrangementResult {
  wheelCount: 4;
  appliedLoadKn: number;
  singleSpreadWidthM: number;
  singleSpreadLengthM: number;
  transverseClearGapM: number;
  longitudinalClearGapM: number;
  isTransverseOverlapped: boolean;
  isLongitudinalOverlapped: boolean;
  effectiveSpreadWidthM: number;
  effectiveSpreadLengthM: number;
  footprintAreaM2: number;
  verticalPressureKpa: number;
}

export interface DepthSweepStep {
  depthM: number;
  dynamicLoadAllowancePercent: number;
  singlePressureKpa: number;
  dualPressureKpa: number;
  fourLoadPressureKpa: number;
  governingLivePressureKpa: number;
  soilDeadLoadPressureKpa: number;
  totalVerticalPressureKpa: number;
  isTransverseOverlapped: boolean;
  isLongitudinalOverlapped: boolean;
  liveLoadRatioPercent: number;
}

export interface LiveLoadsOnBuriedStructuresResult {
  standard: LiveLoadStandard;
  depthOfFillM: number;
  dynamicLoadAllowancePercent: number;
  factoredWheelLoadKn: number;

  // Arrangement 1: Single Wheel
  single: SingleWheelArrangementResult;

  // Arrangement 2: Side-by-Side Dual Wheels (Axle)
  dual: DualWheelArrangementResult;

  // Arrangement 3: Four Wheels (Tandem Axle)
  fourLoad: FourLoadArrangementResult;

  // Soil overburden & combined stresses
  soilDeadLoadPressureKpa: number;
  governingArrangement: GoverningArrangement;
  governingLiveLoadPressureKpa: number;
  totalVerticalPressureKpa: number;
  liveLoadRatioPercent: number;

  // Lateral earth pressure surcharge
  lateralSoilPressureKpa: number;
  lateralLiveLoadSurchargeKpa: number;
  lateralTotalPressureKpa: number;

  // Critical transition depths
  transverseOverlapDepthM: number;
  longitudinalOverlapDepthM: number;
  liveLoadInsignificanceDepthM: number | null; // depth where LL < 10% of soil dead load

  // Depth sweep profile
  depthSweep: DepthSweepStep[];

  // Validation
  warnings: string[];
}

export const DEFAULT_LIVE_LOADS_INPUTS: LiveLoadsOnBuriedStructuresInput = {
  standard: "AASHTO_LRFD_9TH",
  wheelLoadKn: 72.5,
  tireWidthM: 0.51,
  tireLengthM: 0.25,
  transverseWheelSpacingM: 1.80,
  longitudinalAxleSpacingM: 4.30,
  depthOfFillM: 1.20,
  distributionSlopeFactor: 1.15,
  soilUnitWeightKnM3: 19.0,
  lateralEarthPressureCoeff: 0.50,
  dynamicLoadMode: "AASHTO",
  customDynamicLoadPercent: 33,
  structureSpanM: 3.0,
};

export interface LiveLoadPreset {
  id: string;
  label: string;
  description: string;
  inputs: LiveLoadsOnBuriedStructuresInput;
}

export const LIVE_LOAD_PRESETS: LiveLoadPreset[] = [
  {
    id: "aashto-hl93-truck",
    label: "AASHTO HL-93 Design Truck (145 kN Axle)",
    description: "Standard US highway drive axle (72.5 kN wheels spaced 1.80m transversely, 4.30m axle spacing) through select granular backfill.",
    inputs: {
      standard: "AASHTO_LRFD_9TH",
      wheelLoadKn: 72.5,
      tireWidthM: 0.51,
      tireLengthM: 0.25,
      transverseWheelSpacingM: 1.80,
      longitudinalAxleSpacingM: 4.30,
      depthOfFillM: 1.20,
      distributionSlopeFactor: 1.15,
      soilUnitWeightKnM3: 19.0,
      lateralEarthPressureCoeff: 0.50,
      dynamicLoadMode: "AASHTO",
      customDynamicLoadPercent: 33,
      structureSpanM: 3.0,
    },
  },
  {
    id: "aashto-hl93-tandem",
    label: "AASHTO HL-93 Design Tandem (Two 110 kN Axles)",
    description: "Dual 110 kN axles spaced 1.20m longitudinally (55 kN per wheel) creating prominent 4-wheel merged pressure bulbs at intermediate depths.",
    inputs: {
      standard: "AASHTO_LRFD_9TH",
      wheelLoadKn: 55.0,
      tireWidthM: 0.51,
      tireLengthM: 0.25,
      transverseWheelSpacingM: 1.80,
      longitudinalAxleSpacingM: 1.20,
      depthOfFillM: 1.20,
      distributionSlopeFactor: 1.15,
      soilUnitWeightKnM3: 19.0,
      lateralEarthPressureCoeff: 0.50,
      dynamicLoadMode: "AASHTO",
      customDynamicLoadPercent: 33,
      structureSpanM: 3.0,
    },
  },
  {
    id: "csa-cl625-tandem",
    label: "CSA S6:19 CL-625 Truck Tandem (175 kN Axle)",
    description: "Canadian heavy highway tandem axle (87.5 kN wheels spaced 1.80m transversely, 1.20m axle spacing, 0.60m tire width) with CSA DLA.",
    inputs: {
      standard: "CSA_S6_19",
      wheelLoadKn: 87.5,
      tireWidthM: 0.60,
      tireLengthM: 0.25,
      transverseWheelSpacingM: 1.80,
      longitudinalAxleSpacingM: 1.20,
      depthOfFillM: 1.20,
      distributionSlopeFactor: 1.15,
      soilUnitWeightKnM3: 19.0,
      lateralEarthPressureCoeff: 0.50,
      dynamicLoadMode: "CSA",
      customDynamicLoadPercent: 40,
      structureSpanM: 3.0,
    },
  },
  {
    id: "classical-2to1-spread",
    label: "Classical 2:1 Pyramidal Spread (Geotechnical Baseline)",
    description: "Conventional 1 horizontal to 2 vertical slope (1.00 spread factor) with unimpacted static service load.",
    inputs: {
      standard: "CLASSICAL_GEOTECHNICAL",
      wheelLoadKn: 72.5,
      tireWidthM: 0.50,
      tireLengthM: 0.25,
      transverseWheelSpacingM: 1.80,
      longitudinalAxleSpacingM: 1.80,
      depthOfFillM: 1.50,
      distributionSlopeFactor: 1.00,
      soilUnitWeightKnM3: 19.0,
      lateralEarthPressureCoeff: 0.50,
      dynamicLoadMode: "NONE",
      customDynamicLoadPercent: 0,
      structureSpanM: 3.0,
    },
  },
];

/**
 * Calculates Dynamic Load Allowance (IM) percentage based on governing code and fill depth H.
 */
export function calculateDynamicLoadAllowancePercent(
  mode: DynamicLoadMode,
  depthOfFillM: number,
  customPercent = 33,
): number {
  if (mode === "NONE") return 0;
  if (mode === "CUSTOM") return Math.max(0, customPercent);

  if (mode === "AASHTO") {
    // AASHTO LRFD 9th Edition §3.6.2.2:
    // IM = 33% * (1.0 - 0.125 * D_E_ft) >= 0%
    // In SI units (H in meters, where 1m ≈ 3.281 ft):
    // IM = 33% * (1.0 - 0.410 * H_meters) >= 0% (reaches 0% at H >= 2.44 m / 8.0 ft)
    const im = 33.0 * (1.0 - 0.410 * Math.max(0, depthOfFillM));
    return Math.max(0, Math.round(im * 10) / 10);
  }

  if (mode === "CSA") {
    // CSA S6:19 Clause 3.8.4.5.3:
    // DLA for buried structures decreases from 40% (0.40) to minimum 10% (0.10)
    // DLA = 40% * (1.0 - 0.410 * H_meters) >= 10%
    const dla = 40.0 * (1.0 - 0.410 * Math.max(0, depthOfFillM));
    return Math.max(10.0, Math.round(dla * 10) / 10);
  }

  return 0;
}

/**
 * Validates inputs and returns a list of human-readable warnings or throws on fatal errors.
 */
export function validateLiveLoadsInputs(inputs: LiveLoadsOnBuriedStructuresInput): string[] {
  const warnings: string[] = [];

  if (inputs.wheelLoadKn <= 0) {
    throw new Error("Wheel load must be strictly positive (> 0 kN).");
  }
  if (inputs.tireWidthM <= 0 || inputs.tireLengthM <= 0) {
    throw new Error("Tire contact patch dimensions (width and length) must be strictly positive (> 0 m).");
  }
  if (inputs.transverseWheelSpacingM <= 0) {
    throw new Error("Transverse wheel spacing must be strictly positive (> 0 m).");
  }
  if (inputs.longitudinalAxleSpacingM <= 0) {
    throw new Error("Longitudinal axle spacing must be strictly positive (> 0 m).");
  }
  if (inputs.depthOfFillM <= 0) {
    throw new Error("Depth of earth fill must be strictly positive (> 0 m).");
  }
  if (inputs.distributionSlopeFactor <= 0) {
    throw new Error("Soil distribution slope factor must be strictly positive (> 0).");
  }
  if (inputs.soilUnitWeightKnM3 <= 0) {
    throw new Error("Soil unit weight must be strictly positive (> 0 kN/m³).");
  }
  if (inputs.lateralEarthPressureCoeff < 0) {
    throw new Error("Lateral earth pressure coefficient K cannot be negative (>= 0).");
  }

  if (inputs.depthOfFillM < 0.6) {
    warnings.push(
      "Shallow earth cover (H < 0.60 m / 2.0 ft): AASHTO §3.6.1.2.6 specifies that for fill depths under 0.60 m, wheel loads should be distributed through pavement/top slab flexural strip rules rather than pure earth spread.",
    );
  }
  if (inputs.distributionSlopeFactor > 2.0) {
    warnings.push("High soil distribution slope factor (> 2.00): Verify geotechnical compaction and backfill specification.");
  }
  if (inputs.lateralEarthPressureCoeff > 1.0) {
    warnings.push("Lateral earth pressure coefficient K > 1.00: Typically K0 ranges from 0.40 to 0.70 for backfill.");
  }

  return warnings;
}

/**
 * Evaluates live load spread, overlap, and pressures for a given depth H.
 */
export function calculateLiveLoadsAtDepth(
  inputs: LiveLoadsOnBuriedStructuresInput,
  depthM: number,
): {
  single: SingleWheelArrangementResult;
  dual: DualWheelArrangementResult;
  fourLoad: FourLoadArrangementResult;
  dynamicLoadPercent: number;
} {
  const dynamicLoadPercent = calculateDynamicLoadAllowancePercent(
    inputs.dynamicLoadMode,
    depthM,
    inputs.customDynamicLoadPercent,
  );
  const impactMultiplier = 1.0 + dynamicLoadPercent / 100.0;
  const factoredWheelLoadKn = inputs.wheelLoadKn * impactMultiplier;

  // Single wheel spread dimensions
  const spreadWidth1 = inputs.tireWidthM + inputs.distributionSlopeFactor * depthM;
  const spreadLength1 = inputs.tireLengthM + inputs.distributionSlopeFactor * depthM;
  const area1 = spreadWidth1 * spreadLength1;
  const pressure1 = factoredWheelLoadKn / area1;

  // Boussinesq elastic half-space peak centerline stress: sigma_z = 3P / (2 * pi * H^2)
  const boussinesq = (3 * factoredWheelLoadKn) / (2 * Math.PI * depthM * depthM);

  const single: SingleWheelArrangementResult = {
    wheelCount: 1,
    appliedLoadKn: factoredWheelLoadKn,
    spreadWidthM: spreadWidth1,
    spreadLengthM: spreadLength1,
    footprintAreaM2: area1,
    verticalPressureKpa: pressure1,
    boussinesqCenterlinePressureKpa: boussinesq,
  };

  // Dual wheels (Side-by-side on axle)
  const dualLoadKn = 2 * factoredWheelLoadKn;
  const transverseClearGap = inputs.transverseWheelSpacingM - spreadWidth1;
  const isTransverseOverlapped = transverseClearGap < 0;

  let effectiveSpreadWidthDual: number;
  let footprintAreaDual: number;

  if (isTransverseOverlapped) {
    // Merged footprint
    effectiveSpreadWidthDual = inputs.transverseWheelSpacingM + spreadWidth1;
    footprintAreaDual = effectiveSpreadWidthDual * spreadLength1;
  } else {
    // Separate footprints
    effectiveSpreadWidthDual = 2 * spreadWidth1;
    footprintAreaDual = 2 * area1;
  }
  const pressureDual = dualLoadKn / footprintAreaDual;

  const dual: DualWheelArrangementResult = {
    wheelCount: 2,
    appliedLoadKn: dualLoadKn,
    singleSpreadWidthM: spreadWidth1,
    transverseClearGapM: Math.max(0, transverseClearGap),
    isOverlapped: isTransverseOverlapped,
    effectiveSpreadWidthM: effectiveSpreadWidthDual,
    effectiveSpreadLengthM: spreadLength1,
    footprintAreaM2: footprintAreaDual,
    verticalPressureKpa: pressureDual,
  };

  // Four-load arrangement (Tandem axle, 4 wheels)
  const fourLoadKn = 4 * factoredWheelLoadKn;
  const longitudinalClearGap = inputs.longitudinalAxleSpacingM - spreadLength1;
  const isLongitudinalOverlapped = longitudinalClearGap < 0;

  let effectiveWidthFour: number;
  let effectiveLengthFour: number;
  let footprintAreaFour: number;

  if (isTransverseOverlapped && isLongitudinalOverlapped) {
    // Merged 2D rectangular footprint
    effectiveWidthFour = inputs.transverseWheelSpacingM + spreadWidth1;
    effectiveLengthFour = inputs.longitudinalAxleSpacingM + spreadLength1;
    footprintAreaFour = effectiveWidthFour * effectiveLengthFour;
  } else if (isTransverseOverlapped && !isLongitudinalOverlapped) {
    // Merged transversely into two separate longitudinal strips
    effectiveWidthFour = inputs.transverseWheelSpacingM + spreadWidth1;
    effectiveLengthFour = 2 * spreadLength1;
    footprintAreaFour = 2 * effectiveWidthFour * spreadLength1;
  } else if (!isTransverseOverlapped && isLongitudinalOverlapped) {
    // Merged longitudinally into two separate transverse strips
    effectiveWidthFour = 2 * spreadWidth1;
    effectiveLengthFour = inputs.longitudinalAxleSpacingM + spreadLength1;
    footprintAreaFour = 2 * spreadWidth1 * effectiveLengthFour;
  } else {
    // Four completely separate patches
    effectiveWidthFour = 2 * spreadWidth1;
    effectiveLengthFour = 2 * spreadLength1;
    footprintAreaFour = 4 * area1;
  }
  const pressureFour = fourLoadKn / footprintAreaFour;

  const fourLoad: FourLoadArrangementResult = {
    wheelCount: 4,
    appliedLoadKn: fourLoadKn,
    singleSpreadWidthM: spreadWidth1,
    singleSpreadLengthM: spreadLength1,
    transverseClearGapM: Math.max(0, transverseClearGap),
    longitudinalClearGapM: Math.max(0, longitudinalClearGap),
    isTransverseOverlapped,
    isLongitudinalOverlapped,
    effectiveSpreadWidthM: effectiveWidthFour,
    effectiveSpreadLengthM: effectiveLengthFour,
    footprintAreaM2: footprintAreaFour,
    verticalPressureKpa: pressureFour,
  };

  return { single, dual, fourLoad, dynamicLoadPercent };
}

/**
 * Main Pure Engine calculation function for Live Loads on Buried Structures.
 */
export function calculateLiveLoadsOnBuriedStructures(
  inputs: LiveLoadsOnBuriedStructuresInput,
): LiveLoadsOnBuriedStructuresResult {
  const warnings = validateLiveLoadsInputs(inputs);

  const { single, dual, fourLoad, dynamicLoadPercent } = calculateLiveLoadsAtDepth(
    inputs,
    inputs.depthOfFillM,
  );

  const factoredWheelLoadKn = single.appliedLoadKn;

  // Determine governing live load arrangement and pressure
  let governingArrangement: GoverningArrangement = "SINGLE";
  let maxLivePressure = single.verticalPressureKpa;

  if (dual.verticalPressureKpa > maxLivePressure) {
    governingArrangement = "SIDE_BY_SIDE";
    maxLivePressure = dual.verticalPressureKpa;
  }
  if (fourLoad.verticalPressureKpa > maxLivePressure) {
    governingArrangement = "FOUR_LOAD";
    maxLivePressure = fourLoad.verticalPressureKpa;
  }

  // Soil overburden dead load
  const soilDeadLoadPressure = inputs.soilUnitWeightKnM3 * inputs.depthOfFillM;
  const totalVerticalPressure = soilDeadLoadPressure + maxLivePressure;
  const liveLoadRatioPercent = (maxLivePressure / totalVerticalPressure) * 100;

  // Lateral earth pressure surcharge
  const lateralSoilPressure = inputs.lateralEarthPressureCoeff * soilDeadLoadPressure;
  const lateralLiveLoadSurcharge = inputs.lateralEarthPressureCoeff * maxLivePressure;
  const lateralTotalPressure = lateralSoilPressure + lateralLiveLoadSurcharge;

  // Critical transition depths
  // Transverse overlap: W1 > Sx => w0 + k * H > Sx => H > (Sx - w0) / k
  const transverseOverlapDepthM = Math.max(
    0,
    (inputs.transverseWheelSpacingM - inputs.tireWidthM) / inputs.distributionSlopeFactor,
  );
  // Longitudinal overlap: L1 > Sy => l0 + k * H > Sy => H > (Sy - l0) / k
  const longitudinalOverlapDepthM = Math.max(
    0,
    (inputs.longitudinalAxleSpacingM - inputs.tireLengthM) / inputs.distributionSlopeFactor,
  );

  // Depth sweep generation (from H = 0.3m to 4.0m in 0.25m steps)
  const depthSweep: DepthSweepStep[] = [];
  const sweepDepths = [
    0.3, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.5, 4.0, 5.0,
  ];

  let liveLoadInsignificanceDepthM: number | null = null;

  for (const d of sweepDepths) {
    const sweepCalc = calculateLiveLoadsAtDepth(inputs, d);
    const sweepGovLive = Math.max(
      sweepCalc.single.verticalPressureKpa,
      sweepCalc.dual.verticalPressureKpa,
      sweepCalc.fourLoad.verticalPressureKpa,
    );
    const sweepSoil = inputs.soilUnitWeightKnM3 * d;
    const sweepTotal = sweepSoil + sweepGovLive;
    const sweepRatio = (sweepGovLive / sweepTotal) * 100;

    if (sweepRatio < 10.0 && liveLoadInsignificanceDepthM === null) {
      liveLoadInsignificanceDepthM = d;
    }

    depthSweep.push({
      depthM: d,
      dynamicLoadAllowancePercent: sweepCalc.dynamicLoadPercent,
      singlePressureKpa: Math.round(sweepCalc.single.verticalPressureKpa * 100) / 100,
      dualPressureKpa: Math.round(sweepCalc.dual.verticalPressureKpa * 100) / 100,
      fourLoadPressureKpa: Math.round(sweepCalc.fourLoad.verticalPressureKpa * 100) / 100,
      governingLivePressureKpa: Math.round(sweepGovLive * 100) / 100,
      soilDeadLoadPressureKpa: Math.round(sweepSoil * 100) / 100,
      totalVerticalPressureKpa: Math.round(sweepTotal * 100) / 100,
      isTransverseOverlapped: sweepCalc.dual.isOverlapped,
      isLongitudinalOverlapped: sweepCalc.fourLoad.isLongitudinalOverlapped,
      liveLoadRatioPercent: Math.round(sweepRatio * 10) / 10,
    });
  }

  return {
    standard: inputs.standard,
    depthOfFillM: inputs.depthOfFillM,
    dynamicLoadAllowancePercent: dynamicLoadPercent,
    factoredWheelLoadKn: Math.round(factoredWheelLoadKn * 100) / 100,

    single: {
      wheelCount: 1,
      appliedLoadKn: Math.round(single.appliedLoadKn * 100) / 100,
      spreadWidthM: Math.round(single.spreadWidthM * 1000) / 1000,
      spreadLengthM: Math.round(single.spreadLengthM * 1000) / 1000,
      footprintAreaM2: Math.round(single.footprintAreaM2 * 1000) / 1000,
      verticalPressureKpa: Math.round(single.verticalPressureKpa * 100) / 100,
      boussinesqCenterlinePressureKpa: Math.round(single.boussinesqCenterlinePressureKpa * 100) / 100,
    },

    dual: {
      wheelCount: 2,
      appliedLoadKn: Math.round(dual.appliedLoadKn * 100) / 100,
      singleSpreadWidthM: Math.round(dual.singleSpreadWidthM * 1000) / 1000,
      transverseClearGapM: Math.round(dual.transverseClearGapM * 1000) / 1000,
      isOverlapped: dual.isOverlapped,
      effectiveSpreadWidthM: Math.round(dual.effectiveSpreadWidthM * 1000) / 1000,
      effectiveSpreadLengthM: Math.round(dual.effectiveSpreadLengthM * 1000) / 1000,
      footprintAreaM2: Math.round(dual.footprintAreaM2 * 1000) / 1000,
      verticalPressureKpa: Math.round(dual.verticalPressureKpa * 100) / 100,
    },

    fourLoad: {
      wheelCount: 4,
      appliedLoadKn: Math.round(fourLoad.appliedLoadKn * 100) / 100,
      singleSpreadWidthM: Math.round(fourLoad.singleSpreadWidthM * 1000) / 1000,
      singleSpreadLengthM: Math.round(fourLoad.singleSpreadLengthM * 1000) / 1000,
      transverseClearGapM: Math.round(fourLoad.transverseClearGapM * 1000) / 1000,
      longitudinalClearGapM: Math.round(fourLoad.longitudinalClearGapM * 1000) / 1000,
      isTransverseOverlapped: fourLoad.isTransverseOverlapped,
      isLongitudinalOverlapped: fourLoad.isLongitudinalOverlapped,
      effectiveSpreadWidthM: Math.round(fourLoad.effectiveSpreadWidthM * 1000) / 1000,
      effectiveSpreadLengthM: Math.round(fourLoad.effectiveSpreadLengthM * 1000) / 1000,
      footprintAreaM2: Math.round(fourLoad.footprintAreaM2 * 1000) / 1000,
      verticalPressureKpa: Math.round(fourLoad.verticalPressureKpa * 100) / 100,
    },

    soilDeadLoadPressureKpa: Math.round(soilDeadLoadPressure * 100) / 100,
    governingArrangement,
    governingLiveLoadPressureKpa: Math.round(maxLivePressure * 100) / 100,
    totalVerticalPressureKpa: Math.round(totalVerticalPressure * 100) / 100,
    liveLoadRatioPercent: Math.round(liveLoadRatioPercent * 10) / 10,

    lateralSoilPressureKpa: Math.round(lateralSoilPressure * 100) / 100,
    lateralLiveLoadSurchargeKpa: Math.round(lateralLiveLoadSurcharge * 100) / 100,
    lateralTotalPressureKpa: Math.round(lateralTotalPressure * 100) / 100,

    transverseOverlapDepthM: Math.round(transverseOverlapDepthM * 1000) / 1000,
    longitudinalOverlapDepthM: Math.round(longitudinalOverlapDepthM * 1000) / 1000,
    liveLoadInsignificanceDepthM,

    depthSweep,
    warnings,
  };
}
