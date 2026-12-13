export const FT_TO_M = 0.3048;
export const MPH_TO_MS = 0.44704;
export const PSF_TO_KPA = 0.04788025898033584;
export const MIN_Z_M = 15 * FT_TO_M;
export type WindInputs = { speedMs: number; heightM: number; widthM: number; sampleZM: number; alpha: number; zgM: number; kzt: number; ke: number; kd: number; gust: number; cpWind: number; cpLee: number; gcpi: number };
export const DEFAULT_WIND_INPUTS: WindInputs = { speedMs: 100 * MPH_TO_MS, heightM: MIN_Z_M, widthM: 100 * FT_TO_M, sampleZM: MIN_Z_M, alpha: 9.8, zgM: 2460 * FT_TO_M, kzt: 1, ke: 1, kd: 0.85, gust: 0.85, cpWind: 0.8, cpLee: -0.5, gcpi: 0.18 };

// Limited flat-roof rectangular wall profile. No exposure or pressure coefficient tables.
// ASCE 7-22 equation numbers and US coefficient referenced to structural-calculations (MIT).
export function calculateWind722Proposal(i: WindInputs) {
  const {speedMs, heightM: h, widthM: b, sampleZM: z, alpha, zgM, kzt, ke, kd, gust, cpWind, cpLee, gcpi} = i;
  if (!Object.values(i).every(Number.isFinite)) throw new Error("Every input must be finite.");
  if (speedMs <= 0 || h <= 0 || b <= 0 || alpha <= 0 || zgM < MIN_Z_M || h > zgM || z < 0 || z > h || kzt <= 0 || ke <= 0 || kd <= 0 || kd > 1 || gust <= 0 || cpWind <= 0 || cpLee > 0 || gcpi < 0) throw new Error("Use positive speed, dimensions and factors; 0 ≤ z ≤ h ≤ zg, zg ≥ 4.572 m, 0 < Kd ≤ 1, Cp,w > 0, Cp,l ≤ 0 and GCpi ≥ 0.");
  const exponent = 2 / alpha;
  const kz = (v: number) => 2.41 * (Math.max(v, MIN_Z_M) / zgM) ** exponent;
  const qScale = 0.00256 * PSF_TO_KPA * (speedMs / MPH_TO_MS) ** 2 * kzt * ke;
  const q = (v: number) => qScale * kz(v);
  const qh = q(h), qz = q(z), kzSample = kz(z), kh = kz(h);
  const extWind = qz * kd * gust * cpWind;
  const extLee = qh * kd * gust * cpLee;
  const internal = qh * kd * gcpi;
  // Exact wall pressure integral for constant floor and power-law height profile.
  const low = Math.min(h, MIN_Z_M), qLow = q(low);
  const integratedQ = qLow * low + (h > low ? qh * h * (1 - (low / h) ** (exponent + 1)) / (exponent + 1) : 0);
  const integratedQz = qLow * low ** 2 / 2 + (h > low ? qh * h ** 2 * (1 - (low / h) ** (exponent + 2)) / (exponent + 2) : 0);
  const windForceKn = b * kd * gust * cpWind * integratedQ;
  const leeForceKn = -extLee * b * h;
  const wallShearKn = windForceKn + leeForceKn;
  const wallMomentKnm = b * kd * gust * cpWind * integratedQz + leeForceKn * h / 2;
  const profile = Array.from({length: 11}, (_, n) => ({zM: h * n / 10, qKpa: q(h * n / 10)}));
  const result = {kzSample, kh, qh, qz, extWind, extLee, windPlus: extWind - internal, windMinus: extWind + internal, leePlus: extLee - internal, leeMinus: extLee + internal, windForceKn, leeForceKn, wallShearKn, wallMomentKnm, integratedQ, integratedQz};
  if (!Object.values(result).every(Number.isFinite) || qh <= 0 || qz <= 0 || wallShearKn <= 0 || wallMomentKnm <= 0 || !profile.every(p => Number.isFinite(p.qKpa) && p.qKpa > 0)) throw new Error("The calculation exceeds the finite positive numeric range.");
  return {...result, profile};
}
