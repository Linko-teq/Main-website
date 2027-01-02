import type { Metadata } from "next";
import type { ReactNode } from "react";

const title = "Sign In & Tool Access | Linkoteq";
const description = "Sign in to your Linkoteq workspace or request access to structural engineering calculators.";
const canonical = "https://www.linkoteq.com/customer-login";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  robots: { index: false, follow: true },
  openGraph: { title, description, url: canonical },
  twitter: { card: "summary", title, description },
};

export default function CustomerLoginLayout({ children }: { children: ReactNode }) {
  return children;
}
