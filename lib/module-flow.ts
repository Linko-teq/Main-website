export const nextSteps:Record<string,string[]>={
 received:["reviewing","approved","rejected"],reviewing:["approved","rejected"],
 queued:["in_progress","rejected"],in_progress:["validation","rejected"],
 validation:["ready","in_progress","rejected"],ready:["released","in_progress","rejected"]
};
export const labels:Record<string,string>={received:"Received",reviewing:"Under review",approved:"Approved",queued:"Approved · GPT10 queue P1",in_progress:"In progress",validation:"Validation",ready:"Ready for owner approval",released:"Released",rejected:"Rejected"};
export function deadline(start:string){
 const date=new Date(start);
 const hour=(d:Date)=>Number(new Intl.DateTimeFormat("en-GB",{timeZone:"America/Toronto",hour:"2-digit",hourCycle:"h23"}).format(d));
 const day=(d:Date)=>new Intl.DateTimeFormat("en-US",{timeZone:"America/Toronto",weekday:"short"}).format(d);
 const h=hour(date);
 for(let n=0;n<2;){
  date.setUTCDate(date.getUTCDate()+1);
  if(!["Sat","Sun"].includes(day(date))) n++;
 }
 date.setUTCHours(date.getUTCHours()+((h-hour(date)+36)%24-12));
 return date.getTime();
}
export function validPath(path:string){return /^\/knowledge\/linkoteq-modules\/[a-z0-9-]+$/.test(path)}
