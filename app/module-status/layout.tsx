import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Module Request Status | Linkoteq",
  description: "Private status tracking page for submitted Linkoteq module requests.",
  robots: { index: false, follow: false },
};

export default function ModuleStatusLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
