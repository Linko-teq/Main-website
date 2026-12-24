import {ledgeMechanics,type LedgeInput} from './beam-ledge.ts';
export type CsaLedgeInput=LedgeInput&{edition:'CSA A23.3-19'|'CSA A23.3-24';canadianEvidence:string};
/** Canadian evidence-only adapter; no ACI default or code coefficient. */
export function csaLedge(i:CsaLedgeInput){
 if(!['CSA A23.3-19','CSA A23.3-24'].includes(i.edition)||!i.canadianEvidence.trim())throw Error('Canadian edition-specific external resistance and detailing basis required.');
 return {edition:i.edition,profile:'CANADA_EXTERNAL' as const,...ledgeMechanics(i)};
}
