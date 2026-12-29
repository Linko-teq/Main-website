import {mkdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {homedir} from "node:os";
const file=new URL("sidecar.json",import.meta.url);
const data=await readFile(file,"utf8");
if(JSON.parse(data).builtin!=="schedule")throw Error("Invalid schedule");
const dir=join(homedir(),".gemini/config/sidecars/linkoteq-platform-role5-gpt11");
await mkdir(dir,{recursive:true,mode:0o700});
const target=join(dir,"sidecar.json");
try{await writeFile(target,data,{flag:"wx",mode:0o600})}
catch(e){if(e.code!=="EEXIST" || await readFile(target,"utf8")!==data)throw e}
console.log("Schedule staged. Verify workspace, duplicate schedules and enable in Antigravity Automations.");
