export const nextSteps:Record<string,string[]>={
 received:["reviewing","approved","rejected"],reviewing:["approved","rejected"],
 queued:["in_progress","rejected"],in_progress:["validation","rejected"],
 validation:["ready","in_progress","rejected"],ready:["released","in_progress","rejected"]
};
export const labels:Record<string,string>={received:"Received",reviewing:"Under review",approved:"Approved",queued:"Approved · GPT10 queue P1",in_progress:"In progress",validation:"Validation",ready:"Release queue · awaiting owner approval",closed:"Closed",released:"Released",rejected:"Rejected"};
export function deadline(start:string){
 return Date.parse(start)+48*60*60*1000;
}
export function queueFor(status:string){
 switch(status){
  case "received":case "reviewing":return "Review";
  case "queued":return "GPT10 P1";
  case "in_progress":case "validation":return "Development";
  case "ready":return "Release queue";
  default:return "History";
 }
}
export function verifiedRelease(html:string,path:string){
 if(!validPath(path)||/noindex|development preview|not validated for design|preview only/i.test(html))return false;
 const head=html.split("</head>")[0];
 return (head.match(/<link\b[^>]+>/gi)||[]).some(tag=>/\brel=["']canonical["']/i.test(tag)&&
  tag.match(/\bhref=["']([^"']+)["']/i)?.[1]==="https://www.linkoteq.com"+path);
}
export function validPath(path:string){return /^\/knowledge\/linkoteq-modules\/[a-z0-9-]+$/.test(path)}
