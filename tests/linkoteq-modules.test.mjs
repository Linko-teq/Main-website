import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Knowledge Center navigation exposes Linkoteq Modules", async () => {
  const [sharedHeader, reactHeader] = await Promise.all([
    read("public/design-system/linkoteq-header-v1.js"),
    read("app/components/site-header.tsx"),
  ]);
  for (const source of [sharedHeader, reactHeader]) {
    assert.match(source, /Linkoteq Modules/);
    assert.match(source, /knowledge\/linkoteq-modules/);
  }
});

test("classified module hub is explicitly non-approved and non-indexable", async () => {
  const page = await read("app/knowledge/linkoteq-modules/page.tsx");
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /Development Preview/);
  assert.match(page, /VALIDATED/);
  assert.match(page, /BETA/);
  assert.match(page, /INCOMPLETE/);
  assert.match(page, /not approved|No module in this collection is approved/i);
});

test("wind proposal page preserves review-only disclosures", async () => {
  const [page, workspace] = await Promise.all([
    read("app/knowledge/linkoteq-modules/wind-asce-7-10/page.tsx"),
    read("app/knowledge/linkoteq-modules/wind-asce-7-10/wind-proposal.tsx"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /Formula preview/);
  assert.match(workspace, /not an engineering result/);
});

test("snow proposal page remains a non-indexed formula preview", async () => {
  const [page, workspace] = await Promise.all([
    read("app/knowledge/linkoteq-modules/roof-snow-and-drift/page.tsx"),
    read("app/knowledge/linkoteq-modules/roof-snow-and-drift/snow-proposal.tsx"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /Specified roof snow load/);
  assert.match(workspace, /Geometry-derived drift factors/);
});

test("steel beam proposal separates its limited preview from complete design", async () => {
  const [page, workspace] = await Promise.all([
    read("app/knowledge/linkoteq-modules/steel-beam-selection/page.tsx"),
    read("app/knowledge/linkoteq-modules/steel-beam-selection/steel-beam-proposal.tsx"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /Maximum factored moment/);
  assert.match(workspace, /omits section classification/);
});

test("RC beam proposal does not imply a verified design standard", async () => {
  const [page, workspace] = await Promise.all([
    read("app/knowledge/linkoteq-modules/rc-flexure-and-shear/page.tsx"),
    read("app/knowledge/linkoteq-modules/rc-flexure-and-shear/rc-beam-proposal.tsx"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /generic formula preview/);
  assert.match(workspace, /not assigned to an approved CSA, ACI or Eurocode profile/);
});

test("fillet weld preview has catalog entry, historical basis and no engineering verdict", async () => {
  const [page, workspace, catalog] = await Promise.all([
    read("app/knowledge/linkoteq-modules/fillet-weld-strength/page.tsx"),
    read("app/knowledge/linkoteq-modules/fillet-weld-strength/fillet-weld-proposal.tsx"),
    read("lib/linkoteq-modules/catalog.ts"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /Formula preview/);
  assert.match(workspace, /Not approved for professional engineering use/);
  assert.match(workspace, /S16-09/);
  assert.match(catalog, /slug: "fillet-weld-strength"/);
});

test("anchor washer preview discloses unverified code edition and has a catalog entry", async () => {
  const [page, workspace, catalog] = await Promise.all([
    read("app/knowledge/linkoteq-modules/anchor-rod-plate-washer-dimensions/page.tsx"),
    read("app/knowledge/linkoteq-modules/anchor-rod-plate-washer-dimensions/anchor-washer-proposal.tsx"),
    read("lib/linkoteq-modules/catalog.ts"),
  ]);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(workspace, /Formula preview/);
  assert.match(workspace, /Not approved for professional engineering use/);
  assert.match(workspace, /Code edition not identified/);
  assert.match(catalog, /slug: "anchor-rod-plate-washer-dimensions"/);
});

test("seismic ELF has a live original SVG, identity and non-indexed route", async () => {
  const [page, workspace, catalog, identity, internalVerification] = await Promise.all([
    read("app/knowledge/linkoteq-modules/seismic-elf-asce-7-22/page.tsx"),read("app/knowledge/linkoteq-modules/seismic-elf-asce-7-22/seismic-elf-proposal.tsx"),
    read("lib/linkoteq-modules/catalog.ts"),read("app/knowledge/linkoteq-modules/module-identity.tsx"),
    read("app/knowledge/linkoteq-modules/internal-verification.tsx"),
  ]);
  assert.match(page,/robots: \{ index: false, follow: false \}/);
  assert.match(page,/ModuleIdentity/);
  assert.match(workspace,/<svg/);
  assert.match(workspace,/Not approved for professional engineering use/);
  assert.match(catalog,/slug: "seismic-elf-asce-7-22"/);
  assert.match(identity,/InternalIdentityVerification/);
  assert.match(internalVerification,/Test Evidence/);
});

test("wind 7-22 remains a separate noindex wall preview with identity and SVG", async()=>{const [page,ui,cat]=await Promise.all([read("app/knowledge/linkoteq-modules/wind-asce-7-22/page.tsx"),read("app/knowledge/linkoteq-modules/wind-asce-7-22/wind-722-proposal.tsx"),read("lib/linkoteq-modules/catalog.ts")]);assert.match(page,/robots: \{ index: false, follow: false \}/);assert.match(page,/ModuleIdentity/);assert.match(ui,/<svg/);assert.match(ui,/Not approved for professional engineering use/);assert.match(cat,/slug: "wind-asce-7-22"/);assert.match(cat,/slug: "wind-asce-7-10"/);});

test("snow 7-22 has its own non-indexed route, identity and diagram",async()=>{const [page,ui,cat]=await Promise.all([read("app/knowledge/linkoteq-modules/snow-asce-7-22/page.tsx"),read("app/knowledge/linkoteq-modules/snow-asce-7-22/snow-722-proposal.tsx"),read("lib/linkoteq-modules/catalog.ts")]);assert.match(page,/robots: \{ index: false, follow: false \}/);assert.match(page,/ModuleIdentity/);assert.match(ui,/<svg/);assert.match(ui,/Not approved for professional engineering use/);assert.match(cat,/slug: "snow-asce-7-22"/);assert.match(cat,/slug: "roof-snow-and-drift"/);});

test("wood beam exposes four material families, evidence status and an original parameter SVG",async()=>{const [page,ui,cat,contract]=await Promise.all([read("app/knowledge/linkoteq-modules/wood-beam-nds-2024/page.tsx"),read("app/knowledge/linkoteq-modules/wood-beam-nds-2024/beam.tsx"),read("lib/linkoteq-modules/catalog.ts"),read("docs/learning/linkoteq-modules/wood-beam-nds-2024.md")]);assert.match(page,/robots: \{ index: false, follow: false \}/);assert.match(page,/ModuleIdentity/);for(const material of [/Sawn Lumber/,/Glulam/,/LVL/,/PSL/])assert.match(ui,material);assert.match(ui,/Manufacturer Product/);assert.match(ui,/PRELIMINARY \/ UNVERIFIED/);assert.match(ui,/<svg/);assert.match(ui,/compression edge/);assert.match(ui,/Not approved for professional engineering use/);assert.match(cat,/13\/13 local Node tests passed/);assert.match(contract,/lesser of CL and CV/);});
