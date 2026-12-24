import {layoutScreen,type LayoutInput} from './stud-layout-screen.ts';
export type CsaLayoutInput=LayoutInput&{edition:'CSA A23.3-19'|'CSA A23.3-24';canadianProductEvidence:string};
export function csaLayout(i:CsaLayoutInput){
 if(!['CSA A23.3-19','CSA A23.3-24'].includes(i.edition)||!i.canadianProductEvidence.trim())throw Error('CSA edition and Canadian product qualification evidence required.');
 return {edition:i.edition,qualification:'User-supplied; unverified' as const,...layoutScreen(i)};
}
