import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Employee Access Requests | Linkoteq",
  description: "Internal Linkoteq owner administration page for employee access requests.",
  robots: { index: false, follow: false },
};

export default function OwnerAccessRequestsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
