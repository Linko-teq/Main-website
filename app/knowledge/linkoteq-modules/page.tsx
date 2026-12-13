import type { Metadata } from "next";
import styles from "./review-catalog.module.css";
const modules = [
  {
    "slug": "wind-asce-7-10",
    "title": "Wind Loads",
    "category": "Loads"
  },
  {
    "slug": "roof-snow-and-drift",
    "title": "Roof Snow and Drift",
    "category": "Loads"
  },
  {
    "slug": "steel-beam-selection",
    "title": "Steel Beam Selection",
    "category": "Steel"
  },
  {
    "slug": "rc-flexure-and-shear",
    "title": "RC Flexure and Shear",
    "category": "Concrete"
  },
  {
    "slug": "fillet-weld-strength",
    "title": "Fillet Weld Strength",
    "category": "Steel"
  },
  {
    "slug": "anchor-rod-plate-washer-dimensions",
    "title": "Anchor Rod Plate Washer Dimensions",
    "category": "Steel"
  },
  {
    "slug": "seismic-elf-asce-7-22",
    "title": "Seismic ELF — ASCE 7-22",
    "category": "Loads"
  },
  {
    "slug": "wind-asce-7-22",
    "title": "Wind Loads — ASCE 7-22",
    "category": "Loads"
  },
  {
    "slug": "snow-asce-7-22",
    "title": "Snow Loads — ASCE 7-22",
    "category": "Loads"
  },
  {
    "slug": "steel-beam-aisc-360-22",
    "title": "Steel Beam — AISC 360-22",
    "category": "Steel"
  },
  {
    "slug": "steel-column-aisc-360-22",
    "title": "Steel Column — AISC 360-22",
    "category": "Steel"
  },
  {
    "slug": "wood-beam-nds-2024",
    "title": "Wood Beam — NDS 2024",
    "category": "Wood"
  },
  {
    "slug": "wood-column-nds-2024",
    "title": "Wood Column — NDS 2024",
    "category": "Wood"
  },
  {
    "slug": "concrete-beam-aci-318-19",
    "title": "Concrete Beam — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "concrete-column-aci-318-19",
    "title": "Concrete Column — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "concrete-column-csa-a23-3-19",
    "title": "Concrete Column — CSA A23.3:19",
    "category": "Concrete"
  },
  {
    "slug": "general-footing",
    "title": "General Footing — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "combined-footing",
    "title": "Combined Footing — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "cantilever-retaining-wall",
    "title": "Cantilever Retaining Wall — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "wood-shear-wall-sdpws-2021",
    "title": "Wood Shear Wall — SDPWS 2021",
    "category": "Wood"
  },
  {
    "slug": "wood-bolted-connection-nds-2024",
    "title": "Bolted Wood Connection — NDS 2024",
    "category": "Wood"
  },
  {
    "slug": "wood-nailed-connection-nds-2024",
    "title": "Nailed / Screw Wood Connection — NDS 2024",
    "category": "Wood"
  },
  {
    "slug": "one-way-slab-aci-318-19",
    "title": "One-Way Slab — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "concrete-shear-wall-aci-318-19",
    "title": "Concrete Shear Wall — ACI 318-19",
    "category": "Concrete"
  },
  {
    "slug": "steel-base-plate",
    "title": "Steel Base Plate — AISC 360-22",
    "category": "Steel"
  },
  {
    "slug": "steel-bolt-group",
    "title": "Steel Bolt Group — AISC 360-22",
    "category": "Steel"
  },
  {
    "slug": "concrete-shear-wall-csa-a23-3-19",
    "title": "Concrete Shear Wall — CSA A23.3:19",
    "category": "Concrete"
  }
] as const;
const previewOrigin = "https://main-website-git-feature-linkoteq-modules-prototypes-structara.vercel.app";
const route = "/knowledge/linkoteq-modules";
export const metadata:Metadata={title:"Linkoteq Modules | Development Preview Catalog",description:"Browse Linkoteq engineering module development previews. Review-only calculators are not approved for professional design.",alternates:{canonical:"https://www.linkoteq.com"+route},robots:{index:false,follow:false},openGraph:{title:"Linkoteq Modules | Development Preview Catalog",description:"Review-only engineering module prototypes.",url:"https://www.linkoteq.com"+route}};
export default function Page(){return <main className={styles.page}><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/knowledge/documentation">Knowledge Center</a> / Linkoteq Modules</nav><header className={styles.hero}><p>Knowledge Center · Development previews</p><h1>Linkoteq Modules</h1><p>Explore {modules.length} engineering calculator prototypes by category. These are review-only previews on our separate development environment, not released engineering tools. Preview access may require Vercel sign-in. No module is approved for professional design use.</p><a href="/learning/workbooks">Explore Excel Calculators</a></header>{Array.from(new Set(modules.map(m=>m.category))).map(category=><section key={category}><h2>{category}</h2><div className={styles.grid}>{modules.filter(m=>m.category===category).map(m=><article className={styles.card} key={m.slug}><span>Development preview</span><h3>{m.title}</h3><a href={previewOrigin+route+"/"+m.slug} rel="nofollow noreferrer">Open review preview</a></article>)}</div></section>)}</main>}
