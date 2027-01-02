import type { Metadata } from "next";
import { PUBLIC_TOOLS, SITE_ORIGIN, toolPreviewPath } from "@/lib/tool-discovery";
import styles from "./tools.module.css";
import {unifiedCatalog} from "@/lib/unified-product-catalog-server";
export const dynamic="force-dynamic";

const title = "Structural Engineering Tools | Linkoteq";
const description = "Explore sample outputs for Snow Load and W-Section and preview the 3D Structural Model, Wind Load and Seismic Load calculators.";
const canonical = `${SITE_ORIGIN}/tools`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { type: "website", siteName: "Linkoteq", title, description, url: canonical, images: [`${SITE_ORIGIN}/tools/snow-load-preview.jpg`] },
  twitter: { card: "summary_large_image", title, description, images: [`${SITE_ORIGIN}/tools/snow-load-preview.jpg`] },
};

export default async function ToolsPage() {
  const catalog=await unifiedCatalog();
  const status=(key:string)=>catalog.products.find(p=>p.id==="tool:"+key)?.lifecycle||"Lifecycle pending verification";
  return (
    <main className={styles.shell}>
      <h1>Structural engineering tools</h1>
      <p>See sample calculations and preview the 3D workspace before creating an account.</p>
      <p>Catalog synchronization: {catalog.synchronization}. Listings do not grant access or verify live tool execution.</p>
      <p>Explore how these tools fit into Linkoteq’s <a href="/knowledge/ai-structural-engineering">AI-assisted structural engineering and calculation automation roadmap</a>.</p>
      <div className={styles.catalog}>
        {PUBLIC_TOOLS.map(tool => (
          <article className={styles.card} key={tool.key}>
            <span className={styles.badge}>{status(tool.key)}{tool.trialDays?` · ${tool.trialDays}-day Trial`:""}</span>
            <h2>{tool.name}</h2>
            <p>{tool.description}</p>
            <a className={styles.back} href={toolPreviewPath(tool)}>
              {tool.trialDays ? `See the ${tool.name} sample` : "Preview the 3D workspace"}
            </a>
          </article>
        ))}
        <article className={styles.card}>
          <span className={styles.badge}>{status("wind_load")}</span>
          <h2>Wind Load Calculator</h2>
          <p>Explore station reference pressures and review wind pressures for a building and its components.</p>
          <a className={styles.back} href="/tools/wind-load">Preview the wind calculator</a>
        </article>
        <article className={styles.card}>
          <span className={styles.badge}>{status("earthquake")}</span>
          <h2>Seismic Load Calculator</h2>
          <p>Review the inputs for base shear and storey force calculations under NBCC 2010 and NBCC 2020.</p>
          <a className={styles.back} href="/tools/seismic">Preview the seismic calculator</a>
        </article>
        <article className={styles.card}>
          <span className={styles.badge}>{status("concrete_beam")}</span>
          <h2>Concrete Beam</h2>
          <p>Limited ACI 318-19 and CSA A23.3 component checks for approved accounts. CSA 2024 flexure remains unavailable; not a complete member approval.</p>
          <a className={styles.back} href="/tools/concrete-beam">View development status</a>
        </article>
        <article className={styles.card}>
          <span className={styles.badge}>{status("wood_design")} · Limited scope</span>
          <h2>Wood Design</h2><p>NDS 2024 component checks for a rectangular sawn-lumber beam. Approved access required.</p>
          <a className={styles.back} href="/tools/wood-design">Open the wood calculator</a>
        </article>
        <article className={styles.card}>
          <span className={styles.badge}>{status("2d_analysis")}</span>
          <h2>2D Structural Analysis</h2>
          <p>Public introduction only. Customer access and solver execution remain unverified; based on GPL-3.0 EduBeam.</p>
          <a className={styles.back} href="/tools/2d-analysis">View 2D Analysis introduction</a>
        </article>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            description,
            url: canonical,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                ...PUBLIC_TOOLS.map((tool, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: tool.name,
                  url: `${SITE_ORIGIN}${toolPreviewPath(tool)}`,
                })),
                { "@type": "ListItem", position: PUBLIC_TOOLS.length + 1, name: "Wind Load Calculator", url: `${SITE_ORIGIN}/tools/wind-load` },
                { "@type": "ListItem", position: PUBLIC_TOOLS.length + 2, name: "Seismic Load Calculator", url: `${SITE_ORIGIN}/tools/seismic` },
                { "@type": "ListItem", position: PUBLIC_TOOLS.length + 3, name: "Concrete Beam", url: `${SITE_ORIGIN}/tools/concrete-beam` },
                { "@type": "ListItem", position: PUBLIC_TOOLS.length + 4, name: "Wood Design", url: `${SITE_ORIGIN}/tools/wood-design` },
                { "@type": "ListItem", position: PUBLIC_TOOLS.length + 5, name: "2D Structural Analysis", url: `${SITE_ORIGIN}/tools/2d-analysis` },
              ],
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
