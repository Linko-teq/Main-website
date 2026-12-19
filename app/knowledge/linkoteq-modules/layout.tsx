import type { Metadata } from "next";
import type { ReactNode } from "react";

// Keep all unapproved engineering module routes non-indexable by policy while
// serving stable same-origin routes independent of expired Vercel previews.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LinkoteqModulesLayout({ children }: { children: ReactNode }) {
  return children;
}
