import type { Metadata } from "next";

const aboutTitle = "About Linkoteq | Structural Engineering Software & AI Workflows";
const aboutDescription = "Learn about Linkoteq's mission to build connected structural engineering software, AI-assisted workflows, and reusable digital calculation tools.";
const aboutCanonical = "https://www.linkoteq.com/about";

export const metadata: Metadata = {
  title: aboutTitle,
  description: aboutDescription,
  alternates: { canonical: aboutCanonical },
  openGraph: { type: "website", siteName: "Linkoteq", title: aboutTitle, description: aboutDescription, url: aboutCanonical },
  twitter: { card: "summary", title: aboutTitle, description: aboutDescription },
};

const aboutSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${aboutCanonical}#webpage`,
      name: aboutTitle,
      description: aboutDescription,
      url: aboutCanonical,
      isPartOf: { "@type": "WebSite", name: "Linkoteq", url: "https://www.linkoteq.com" },
      mainEntity: {
        "@type": "Organization",
        name: "Linkoteq",
        legalName: "Linkoteq Technology Inc.",
        email: "admin@linkoteq.com",
        url: "https://www.linkoteq.com",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.linkoteq.com/" },
        { "@type": "ListItem", position: 2, name: "About", item: aboutCanonical },
      ],
    },
  ],
}).replace(/</g, "\\u003c");

export default function AboutPage(){return <main style={{minHeight:'100vh',padding:'96px 6vw',background:'#f5f8fb',color:'#071525'}}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: aboutSchema }} /><h1>About Linkoteq</h1><p>Linkoteq is building connected engineering software, AI-enabled workflows, and reusable digital engineering tools.</p><p><a href="/">Back to Home</a></p></main>}