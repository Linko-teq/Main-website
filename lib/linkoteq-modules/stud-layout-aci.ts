import {layoutScreen,type LayoutInput} from './stud-layout-screen.ts';
export type AciLayoutInput=LayoutInput&{edition:'ACI 318-19';usProductEvidence:string};
export function aciLayout(i:AciLayoutInput){
 if(i.edition!=='ACI 318-19'||!i.usProductEvidence.trim())throw Error('ACI edition and US product qualification evidence required.');
 return {edition:i.edition,qualification:'User-supplied; unverified' as const,...layoutScreen(i)};
}
