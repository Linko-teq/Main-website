import {momentConnection,type MomentInput} from './steel-moment-connection.ts';
export type MomentScreenInput={beamBf:number;beamTf:number;beamTw:number;beamWebH:number;beamFy:number;beamFu:number;beamNetFlange:number;beamNetWeb:number;weldXu:number;flangeLeg:number;flangeLength:number;webLeg:number;webLength:number;weldPathVerified:boolean;columnD:number;columnTf:number;columnTw:number;columnK:number;columnFy:number;columnEndDistance:number;loadedLength:number;columnT:number;columnC:number;columnPathVerified:boolean;panelAxial:number;panelPy:number;panelDemand:number;panelVerified:boolean;stripWidth:number;stripLever:number;stripVerified:boolean};
export const momentScreenDefault:MomentScreenInput={beamBf:200,beamTf:16,beamTw:10,beamWebH:380,beamFy:345,beamFu:450,beamNetFlange:0,beamNetWeb:0,weldXu:490,flangeLeg:8,flangeLength:400,webLeg:6,webLength:760,weldPathVerified:false,columnD:350,columnTf:20,columnTw:12,columnK:32,columnFy:345,columnEndDistance:400,loadedLength:16,columnT:0,columnC:0,columnPathVerified:false,panelAxial:0,panelPy:0,panelDemand:0,panelVerified:false,stripWidth:0,stripLever:0,stripVerified:false};
export function momentScreen(i:MomentInput,d:MomentScreenInput){
 const r=momentConnection(i);
 const pos=[d.beamBf,d.beamTf,d.beamTw,d.beamWebH,d.beamFy,d.beamFu,d.weldXu,d.flangeLeg,d.flangeLength,d.webLeg,d.webLength,d.columnD,d.columnTf,d.columnTw,d.columnK,d.columnFy,d.loadedLength];
 const nonneg=[d.beamNetFlange,d.beamNetWeb,d.columnEndDistance,d.columnT,d.columnC,d.panelAxial,d.panelPy,d.panelDemand,d.stripWidth,d.stripLever];
 if(![...pos,...nonneg].every(Number.isFinite)||pos.some(x=>x<=0)||nonneg.some(x=>x<0)||d.beamFu<d.beamFy||d.beamNetFlange>d.beamBf*d.beamTf||d.beamNetWeb>d.beamTw*d.beamWebH||d.columnD<=2*d.columnK||d.columnK<d.columnTf||d.columnTw>=d.columnD||d.beamTw>=d.beamBf||[d.weldPathVerified,d.columnPathVerified,d.panelVerified,d.stripVerified].some(x=>typeof x!=='boolean'))throw Error('Invalid section, material or review inputs.');
 const check=(name:string,demand:number|null,R:number|null,unit:string,note:string)=>{if(demand!==null&&!Number.isFinite(demand)||R!==null&&(!Number.isFinite(R)||R<=0))throw Error('Nonfinite or nonpositive screen.');const ratio=demand!==null&&R!==null?demand/R:null;if(ratio!==null&&!Number.isFinite(ratio))throw Error('Nonfinite ratio.');return {name,demand,resistance:R,unit,ratio,exceeded:ratio!==null&&ratio>1,note};};
 const Af=d.beamBf*d.beamTf,Aw=d.beamTw*d.beamWebH,ft=r.flangeTension,fc=r.flangeCompression,abs=Math.max(ft,fc),V=Math.abs(i.V);
 const checks=[check('Beam flange gross tension yielding',ft,.9*d.beamFy*Af/1000,'kN','Isolated flange force model.'),check('Beam flange net tension rupture',ft,d.beamNetFlange>0?.75*d.beamFu*d.beamNetFlange/1000:null,'kN','Effective net area including shear lag entered externally.'),check('Beam flange compression yield ceiling',fc,.9*d.beamFy*Af/1000,'kN','Upper bound only; local/member buckling NOT checked.'),check('Beam web shear yield ceiling',V,.6*d.beamFy*Aw/1000,'kN','Upper bound only; shear buckling and applicable factors NOT checked.'),check('Beam web net shear rupture',V,d.beamNetWeb>0?.75*.6*d.beamFu*d.beamNetWeb/1000:null,'kN','Externally established net shear area.')];
 // Uniform effective fillets only, no directional increase or eccentric distribution.
 const weldR=(leg:number,L:number)=>.75*.6*d.weldXu*leg/Math.SQRT2*L/1000;
 const weldOK=d.weldPathVerified&&d.flangeLength>=4*d.flangeLeg&&d.webLength>=4*d.webLeg;
 checks.push(check('Flange fillet weld uniform-force screen',abs,weldOK?weldR(d.flangeLeg,d.flangeLength):null,'kN','Each flange, effective total length; no CJP, eccentricity or base-metal clearance.'),check('Web fillet weld uniform-force screen',V,weldOK?weldR(d.webLeg,d.webLength):null,'kN','Effective total length; separate base-metal checks required.'));
 const colT=d.columnPathVerified?d.columnT:null,colC=d.columnPathVerified?d.columnC:null;
 const flangeEnd=d.columnEndDistance<10*d.columnTf?.5:1,webEnd=d.columnEndDistance<=d.columnD;
 const colFlange=.9*6.25*d.columnFy*d.columnTf**2*flangeEnd/1000,colWeb=(webEnd?2.5:5)*d.columnK+d.loadedLength,webYield=d.columnFy*d.columnTw*colWeb/1000;
 checks.push(check('Column flange local bending candidate',colT,d.columnPathVerified?colFlange:null,'kN','AISC J10.1 candidate; tension concentrated force and end effect only.'),check('Column web local yielding — tension',colT,d.columnPathVerified?webYield:null,'kN','AISC J10.2 candidate; loaded length and end distance verified externally.'),check('Column web local yielding — compression',colC,d.columnPathVerified?webYield:null,'kN','Web crippling, buckling and sidesway NOT checked.'));
 const panelOK=d.panelVerified&&d.panelPy>0&&d.panelAxial<=.4*d.panelPy;
 const panelR=panelOK?.9*.6*d.columnFy*d.columnD*d.columnTw/1000:null;
 const panelRequiredTw=panelOK?d.panelDemand*1000/(.9*.6*d.columnFy*d.columnD):null;
 checks.push(check('Panel-zone shear yielding candidate',d.panelVerified?d.panelDemand:null,panelR,'kN','Low axial load only; no panel deformation contribution or doubler credit. Verify AISC applicability.'));
 let stripRequiredT:number|null=null;
 if(i.mode==='end-plate'){
  const rows=r.boltRows?.rows??[],valid=d.stripVerified&&d.stripWidth>0&&d.stripLever>0&&rows.length>0;
  const demand=valid?Math.max(...rows.map(b=>b.tension))*i.perRow*d.stripLever/1000:null;
  const R=valid?.9*i.plateFy*d.stripWidth*i.plateT**2/6/1e6:null;
  // kN*m: kN times mm /1000. Section modulus times MPa = N*mm /1e6.
  stripRequiredT=demand!==null?Math.sqrt(demand*1e6*6/(.9*i.plateFy*d.stripWidth)):null;
  checks.push(check('End-plate elastic strip bending screen',demand,R,'kN·m','External effective row width and cantilever lever; not yield-line, contact or prying design.'));
 }
 return {checks,panelRequiredTw,stripRequiredT,exceeded:checks.some(x=>x.exceeded),unresolved:checks.some(x=>x.ratio===null),status:'REVIEW PENDING — NOT APPROVED'};
}
