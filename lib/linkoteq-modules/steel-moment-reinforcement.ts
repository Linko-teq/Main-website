import {momentConnection,type MomentInput} from './steel-moment-connection.ts';
import {momentScreen,type MomentScreenInput} from './steel-moment-screen.ts';
export type ReinforcementInput={E:number;cripplingReviewed:boolean;opposedReviewed:boolean;opposedDemand:number;clearWebHeight:number;continuityReviewed:boolean;continuityWidth:number;continuityT:number;continuityFy:number;doublerReviewed:boolean;doublerT:number;doublerFy:number;doublerEfficiency:number;pryingReviewed:boolean;rootWidth:number;boltWidth:number;rootLever:number;toeLever:number};
export const reinforcementDefault:ReinforcementInput={E:200000,cripplingReviewed:false,opposedReviewed:false,opposedDemand:0,clearWebHeight:0,continuityReviewed:false,continuityWidth:0,continuityT:0,continuityFy:345,doublerReviewed:false,doublerT:0,doublerFy:345,doublerEfficiency:0,pryingReviewed:false,rootWidth:0,boltWidth:0,rootLever:0,toeLever:0};
export function momentReinforcement(i:MomentInput,s:MomentScreenInput,d:ReinforcementInput){
 const r=momentConnection(i),screen=momentScreen(i,s);
 const flags=[d.cripplingReviewed,d.opposedReviewed,d.continuityReviewed,d.doublerReviewed,d.pryingReviewed];
 if(flags.some(v=>typeof v!=='boolean')||Object.values(d).some(v=>typeof v==='number'&&!Number.isFinite(v))||d.E<=0||d.continuityFy<=0||d.doublerFy<=0||[d.opposedDemand,d.clearWebHeight,d.continuityWidth,d.continuityT,d.doublerT,d.doublerEfficiency,d.rootWidth,d.boltWidth,d.rootLever,d.toeLever].some(v=>v<0)||d.doublerEfficiency>1||d.clearWebHeight>s.columnD||d.boltWidth>d.rootWidth)throw Error('Invalid reinforcement or prying screen inputs.');
 const check=(name:string,demand:number|null,R:number|null,unit:string,note:string)=>{if(demand!==null&&(!Number.isFinite(demand)||demand<0)||R!==null&&(!Number.isFinite(R)||R<0))throw Error('Nonfinite screen.');const ratio=demand!==null&&R!==null&&R>0?demand/R:null;return {name,demand,resistance:R,unit,ratio,exceeded:demand!==null&&R!==null&&demand>R,note};};
 const {columnD:D,columnTf:tf,columnTw:tw,columnFy:Fy,columnEndDistance:e,loadedLength:lb}=s;
 const interior=e>=D/2,nd=lb/D,f=(tw/tf)**1.5;
 const crippling=d.cripplingReviewed&&s.columnPathVerified&&lb<=D? .75*(interior?.8:.4)*tw**2*(1+(interior||nd<=.2?3*nd:4*nd-.2)*f)*Math.sqrt(d.E*Fy*tf/tw)/1000:null;
 const buckling=d.opposedReviewed&&s.columnPathVerified&&d.clearWebHeight>0?.9*24*tw**3*Math.sqrt(d.E*Fy)/d.clearWebHeight*(interior?1:.5)/1000:null;
 const checks=[check('Column web crippling candidate',s.columnPathVerified?s.columnC:null,crippling,'kN','Concentrated compression; candidate J10.3 end branches. Not a sidesway check.'),check('Column web compression buckling candidate',d.opposedReviewed?d.opposedDemand:null,buckling,'kN','Opposing compression forces only; independently verified clear web height and end distance.')];
 const flange=screen.checks[7].resistance,web=screen.checks[8].resistance;
 const tensionDeficit=flange!==null&&web!==null?Math.max(0,s.columnT-Math.min(flange,web)):null;
 const compressionDeficit=web!==null&&crippling!==null?Math.max(0,s.columnC-Math.min(web,crippling)):null;
 // Only an isolated gross-yield area screen for an independently established reinforcement force path.
 const deficit=d.continuityReviewed&&tensionDeficit!==null&&compressionDeficit!==null?Math.max(tensionDeficit,compressionDeficit):null;
 const continuityRequiredArea=deficit===null?null:deficit*1000/(.9*d.continuityFy),continuityRequiredT=continuityRequiredArea!==null&&d.continuityWidth>0?continuityRequiredArea/d.continuityWidth:null;
 const continuityR=d.continuityReviewed&&d.continuityWidth>0&&d.continuityT>0?.9*d.continuityFy*d.continuityWidth*d.continuityT/1000:null;
 checks.push(check('Continuity plate gross yield area screen',deficit,continuityR,'kN','Combined effective width of plates in verified force path; does not check compression buckling, welds, transfer or detailing. Opposed buckling not credited.'));
 const panel=screen.checks[10].resistance;
 const panelDeficit=d.doublerReviewed&&panel!==null?Math.max(0,s.panelDemand-panel):null;
 const doublerRequiredT=panelDeficit!==null&&d.doublerEfficiency>0?panelDeficit*1000/(.9*.6*d.doublerFy*D*d.doublerEfficiency):null;
 const doublerR=d.doublerReviewed&&d.doublerEfficiency>0&&d.doublerT>0?.9*.6*d.doublerFy*D*d.doublerT*d.doublerEfficiency/1000:null;
 checks.push(check('Doubler plate incremental shear yield screen',panelDeficit,doublerR,'kN','Total effective added thickness; no automatic weld/load transfer, stability or detailing check.'));
 // Static equilibrium feasibility, not a prying prediction. Per-bolt strip has root moment Ta-Qb and bolt-line moment Qb.
 const ready=i.mode==='end-plate'&&d.pryingReviewed&&d.rootWidth>0&&d.boltWidth>0&&d.rootLever>0&&d.toeLever>0&&r.boltRows?.status==='candidate-equilibrium';
 const prying=ready?r.boltRows!.rows.filter(b=>b.primary>0).map(b=>{
  const root=.9*i.plateFy*d.rootWidth*i.plateT**2/6/1000,bolt=.9*i.plateFy*d.boltWidth*i.plateT**2/6/1000;
  const minQ=Math.max(0,(b.primary*d.rootLever-root)/d.toeLever),maxQ=Math.min((b.primary*d.rootLever+root)/d.toeLever,bolt/d.toeLever,b.Rt-b.primary);
  return {y:b.y,primary:b.primary,minQ,maxQ,feasible:minQ<=maxQ,enteredQ:i.prying,enteredWithin:i.prying>=minQ&&i.prying<=maxQ,rootMoment:root,boltMoment:bolt};
 }):null;
 if(prying?.some(b=>![b.minQ,b.maxQ,b.rootMoment,b.boltMoment].every(Number.isFinite)))throw Error('Nonfinite prying screen.');
 return {checks,tensionDeficit,compressionDeficit,continuityRequiredArea,continuityRequiredT,doublerRequiredT,prying,exceeded:checks.some(c=>c.exceeded)||!!prying?.some(b=>!b.feasible||!b.enteredWithin),unresolved:checks.some(c=>c.ratio===null)||(i.mode==='end-plate'&&prying===null),status:'REVIEW PENDING — NOT APPROVED'};
}
