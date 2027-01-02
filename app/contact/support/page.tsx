import type { Metadata } from "next";

const supportTitle = "Support Center | Linkoteq";
const supportDescription = "Linkoteq technical support and contact resources for structural engineering calculators, workbooks, and platform access.";
const supportCanonical = "https://www.linkoteq.com/contact/support";

export const metadata: Metadata = {
  title: supportTitle,
  description: supportDescription,
  alternates: { canonical: supportCanonical },
  robots: { index: false, follow: true },
  openGraph: { type: "website", siteName: "Linkoteq", title: supportTitle, description: supportDescription, url: supportCanonical },
  twitter: { card: "summary", title: supportTitle, description: supportDescription },
};

export default function SupportPage(){return <main style={{minHeight:'100vh',padding:'96px 6vw',background:'#f5f8fb',color:'#071525'}}><h1>Support</h1><p>The Linkoteq support center is being prepared.</p><p><a href="/contact">Back to Contact</a></p></main>}