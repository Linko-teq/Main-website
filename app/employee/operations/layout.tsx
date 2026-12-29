import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Employee Operations | Linkoteq",
  description: "Internal Linkoteq employee operations workspace.",
  robots: { index: false, follow: false },
};

export default function EmployeeOperationsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
