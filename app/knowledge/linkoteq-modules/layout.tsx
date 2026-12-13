import {notFound} from "next/navigation";
import type {ReactNode} from "react";
// These engineering proposals are not released products. Keep production dark.
export const dynamic = "force-dynamic";
export default function ModulePreviewLayout({children}:{children:ReactNode}){
  if(process.env.VERCEL_ENV==="production"||(!process.env.VERCEL_ENV&&process.env.NODE_ENV==="production"))notFound();
  return children;
}
