export const FT_TO_M = 0.3048;
export const PSF_TO_KPA = 0.04788025898033584;
export const PCF_TO_KN_M3 = PSF_TO_KPA / FT_TO_M;
export type Snow722Inputs = { groundKpa: number; ce: number; ct: number; w2: number; upperM: number; lowerM: number; stepM: number };
export const DEFAULT_SNOW_722: Snow722Inputs = { groundKpa: 30 * PSF_TO_KPA, ce: 1, ct: 1.14, w2: 0.55, upperM: 100 * FT_TO_M, lowerM: 40 * FT_TO_M, stepM: 10 * FT_TO_M };

// Flat roof step geometry arithmetic, based on structural-calculations (MIT).
// Empirical source drift equations use psf, pcf and ft; convert at their boundary.
export function calculateSnow722Proposal(i: Snow722Inputs) {
  const {groundKpa, ce, ct, w2, upperM, lowerM, stepM} = i;
  if (!Object.values(i).every(Number.isFinite)) throw Error("All inputs must be finite.");
  if (groundKpa < 0 || ce <= 0 || ct <= 0 || w2 < 0 || upperM <= 0 || lowerM <= 0 || stepM <= 0) throw Error("pg and W2 must be nonnegative; Ce, Ct and roof dimensions must be positive.");
  const pgPsf = groundKpa / PSF_TO_KPA;
  const flatKpa = 0.7 * ce * ct * groundKpa;
  const densityPcf = Math.min(0.13 * pgPsf + 14, 30);
  const densityKnM3 = densityPcf * PCF_TO_KN_M3;
  const balancedDepthM = flatKpa / densityKnM3;
  const clearanceM = stepM - balancedDepthM;
  const clearanceRatio = balancedDepthM > 0 ? clearanceM / balancedDepthM : null;
  function drift(fetchM: number, ratio: number, slope: number) {
    const fullM = 1.5 * Math.sqrt(pgPsf ** 0.74 * (fetchM / FT_TO_M) ** 0.70 * w2 ** 1.7 / densityPcf) * FT_TO_M * ratio;
    const heightM = Math.min(fullM, Math.max(0, clearanceM));
    const truncated = clearanceM > 0 && fullM > clearanceM;
    const widthM = heightM === 0 ? 0 : truncated ? Math.min(slope * fullM ** 2 / clearanceM, 2 * slope * clearanceM) : slope * heightM;
    const peakKpa = densityKnM3 * heightM;
    const endKpa = widthM > 0 ? peakKpa * Math.max(0, 1 - lowerM / widthM) : 0;
    const profile = Array.from({length: 11}, (_, n) => {const xM=lowerM*n/10; return {xM, loadKpa: flatKpa + (widthM > 0 ? peakKpa * Math.max(0, 1-xM/widthM) : 0)};});
    const vals = [fullM, heightM, widthM, peakKpa, endKpa, ...profile.flatMap(p=>[p.xM,p.loadKpa])];
    if (!vals.every(v=>Number.isFinite(v)&&v>=0)) throw Error("Drift geometry exceeds the finite numeric range.");
    return {fullM,heightM,widthM,peakKpa,endKpa,totalPeakKpa:flatKpa+peakKpa,truncated,profile};
  }
  const leeward=drift(upperM,1,4), windward=drift(lowerM,0.75,8);
  if (![pgPsf,flatKpa,densityKnM3,balancedDepthM,clearanceM,leeward.totalPeakKpa,windward.totalPeakKpa].every(Number.isFinite) || (clearanceRatio !== null && !Number.isFinite(clearanceRatio))) throw Error("Result exceeds finite numeric range.");
  return {flatKpa,densityKnM3,balancedDepthM,clearanceM,clearanceRatio,leeward,windward};
}
