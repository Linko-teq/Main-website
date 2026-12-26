import type { Metadata } from "next";

const aboutTitle = "About Linkoteq | Structural Engineering Software & AI Workflows";
const aboutDescription = "Learn about Linkoteq's mission to build connected structural engineering software, AI-assisted workflows, and reusable digital calculation tools.";
const aboutCanonical = "https://www.linkoteq.com/about";

export const metadata: Metadata = {
  title: aboutTitle,
  description: aboutDescription,
  alternates: { canonical: aboutCanonical },
  openGraph: { title: aboutTitle, description: aboutDescription, url: aboutCanonical },
  twitter: { card: "summary", title: aboutTitle, description: aboutDescription },
};

export default function AboutPage(){return <main style={{minHeight:'100vh',padding:'96px 6vw',background:'#f5f8fb',color:'#071525'}}><h1>About Linkoteq</h1><p>Linkoteq is building connected engineering software, AI-enabled workflows, and reusable digital engineering tools.</p><p><a href="/">Back to Home</a></p></main>}