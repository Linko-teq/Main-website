export type ElfStory = { heightM: number; weightKn: number };
export type ElfInputs = {
  sds: number; sd1: number; s1: number; tlS: number; periodS: number;
  r: number; ie: number; stories: ElfStory[];
};
export const KIP_TO_KN = 4.4482216152605;
export const FT_TO_M = 0.3048;
export const DEFAULT_ELF_INPUTS: ElfInputs = {
  sds: 1.58, sd1: 1.10, s1: 0.72, tlS: 8, periodS: 0.2, r: 6.5, ie: 1,
  stories: [{heightM: 10 * FT_TO_M, weightKn: 50 * KIP_TO_KN}, {heightM: 10 * FT_TO_M, weightKn: 31.1 * KIP_TO_KN}],
};

// Limited ASCE 7-22 ELF arithmetic referenced to structural-calculations (MIT).
// T and system factors must be supplied independently; no period/eligibility table is copied.
export function calculateElfProposal(input: ElfInputs) {
  const {sds, sd1, s1, tlS, periodS, r, ie, stories} = input;
  if (![sds, sd1, s1, tlS, periodS, r, ie].every(Number.isFinite)) throw new Error("All seismic parameters must be finite numbers.");
  if (sds <= 0 || sd1 <= 0 || s1 < 0 || tlS <= 0 || periodS <= 0 || r <= 0 || ie <= 0) throw new Error("SDS, SD1, TL, T, R and Ie must be positive; S1 cannot be negative.");
  if (stories.length < 1 || stories.length > 20) throw new Error("Enter between 1 and 20 stories.");
  if (stories.some(s => !Number.isFinite(s.heightM) || !Number.isFinite(s.weightKn) || s.heightM <= 0 || s.weightKn <= 0)) throw new Error("Each story height and effective weight must be finite and positive.");
  const ri = r / ie;
  const csShort = sds / ri;
  const csUpper = periodS <= tlS ? sd1 / (periodS * ri) : sd1 * tlS / (periodS ** 2 * ri);
  const csLower = Math.max(0.044 * sds * ie, 0.01, s1 >= 0.6 ? 0.5 * s1 / ri : 0);
  const cs = Math.max(Math.min(csShort, csUpper), csLower);
  const k = Math.max(1, Math.min(2, 1 + (periodS - 0.5) / 2));
  const totalWeightKn = stories.reduce((sum, story) => sum + story.weightKn, 0);
  const baseShearKn = cs * totalWeightKn;
  let height = 0;
  const levels = stories.map((story, i) => ({level: i + 1, hxM: height += story.heightM, weightKn: story.weightKn}));
  const terms = levels.map(l => l.weightKn * l.hxM ** k);
  const denominator = terms.reduce((a, b) => a + b, 0);
  if (!Number.isFinite(denominator) || denominator <= 0) throw new Error("Distribution denominator must be finite and positive.");
  const forces = terms.map(t => baseShearKn * (t / denominator));
  const results = levels.map((l, i) => ({...l, cvx: terms[i] / denominator, forceKn: forces[i],
    shearKn: forces.slice(i).reduce((a, b) => a + b, 0),
    overturningKnm: levels.slice(i).reduce((sum, upper, j) => sum + forces[i + j] * (upper.hxM - (i ? levels[i - 1].hxM : 0)), 0)}));
  const baseMomentKnm = results[0].overturningKnm;
  const scalars = [ri, csShort, csUpper, csLower, cs, k, totalWeightKn, baseShearKn, baseMomentKnm];
  if (scalars.some(v => !Number.isFinite(v) || v <= 0) || results.some(l => Object.values(l).some(v => !Number.isFinite(v) || v <= 0))) throw new Error("The result is outside the positive finite numeric range.");
  return {csShort, csUpper, csLower, cs, k, totalWeightKn, baseShearKn, baseMomentKnm, levels: results};
}
