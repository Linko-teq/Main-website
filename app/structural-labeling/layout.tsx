import type { Metadata } from "next";
import "./structural-labeling.css";

export const metadata: Metadata = {
  title: "Structural Labeling Studio | Linkoteq",
  description: "Internal structural drawing labeling workspace restricted to authorized accounts.",
  robots: { index: false, follow: false },
};

export default function StructuralLabelingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="structural-labeling-shell">{children}</div>;
}
