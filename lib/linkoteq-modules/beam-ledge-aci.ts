import {ledgeMechanics,type LedgeInput} from './beam-ledge.ts';
export type AciLedgeInput=LedgeInput&{edition:'ACI 318-19'|'ACI 318-25';usEvidence:string};
/** US evidence-only adapter, not an ACI resistance implementation. */
export function aciLedge(i:AciLedgeInput){
 if(!['ACI 318-19','ACI 318-25'].includes(i.edition)||!i.usEvidence.trim())throw Error('US edition-specific external resistance and detailing basis required.');
 return {edition:i.edition,profile:'US_EXTERNAL' as const,...ledgeMechanics(i)};
}
