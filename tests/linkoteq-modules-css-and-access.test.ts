import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildInternalVerificationPayload,
  isValidModuleSlugParam,
  resolveInternalModuleViewer,
} from "../lib/linkoteq-modules/internal-access.ts";
import {
  normalizeNumericDraft,
  parseNumericDraftRecord,
} from "../lib/linkoteq-modules/numeric-input.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

function walk(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

test("every styles.<class> referenced across all module TSX files exists in modules.module.css", () => {
  const cssPath = join(root, "app/knowledge/linkoteq-modules/modules.module.css");
  const css = readFileSync(cssPath, "utf8");
  const definedClasses = new Set([...css.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((m) => m[1]));

  const modulesDir = join(root, "app/knowledge/linkoteq-modules");
  const tsxFiles = walk(modulesDir).filter((file) => /\.tsx?$/.test(file));
  assert.ok(tsxFiles.length >= 40, "Expected at least 40 module source files");

  const missing: string[] = [];
  for (const file of tsxFiles) {
    const src = readFileSync(file, "utf8");
    const used = [...src.matchAll(/styles\.([a-zA-Z0-9_-]+)/g)].map((m) => m[1]);
    for (const cls of new Set(used)) {
      if (!definedClasses.has(cls)) {
        missing.push(`${file.replace(root, "")}: styles.${cls}`);
      }
    }
  }

  assert.deepEqual(
    missing,
    [],
    `Found undefined CSS classes referenced in module components:\n${missing.join("\n")}`,
  );
});

test("shared modules.module.css enforces overflow containment, readable line-height, and responsive tables/SVGs", () => {
  const css = readFileSync(
    join(root, "app/knowledge/linkoteq-modules/modules.module.css"),
    "utf8",
  );
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /table\.moduleTable/);
  assert.match(css, /\.tableWrapper,\s*\.tableResponsive/);
  assert.match(css, /\.diagramSvg/);
  assert.match(css, /\.internalSection/);
});

test("every public application SVG has zero text overlaps and zero box/viewBox overflows", () => {
  const svgDir = join(root, "public/images/linkoteq-modules");
  const svgFiles = readdirSync(svgDir).filter((f) => f.endsWith(".svg"));
  assert.ok(svgFiles.length >= 6, "Expected application SVGs in public/images/linkoteq-modules");

  const issues: string[] = [];
  for (const filename of svgFiles) {
    const src = readFileSync(join(svgDir, filename), "utf8");
    const vbMatch = src.match(/viewBox="([^"]+)"/);
    const [, , vw] = vbMatch ? vbMatch[1].split(/\s+/).map(Number) : [0, 0, 1200, 675];

    const lines = src.split("\n");
    const stack = [{ tx: 0, ty: 0 }];
    const texts: { line: number; x1: number; x2: number; y: number; fs: number; content: string }[] = [];
    const rects: { line: number; x: number; y: number; w: number; h: number }[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const g of line.match(/<g\b[^>]*>/g) ?? []) {
        const tr = g.match(/translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/);
        const top = stack[stack.length - 1];
        if (!g.endsWith("/>")) {
          stack.push({
            tx: top.tx + (tr ? Number(tr[1]) : 0),
            ty: top.ty + (tr && tr[2] ? Number(tr[2]) : 0),
          });
        }
      }
      const top = stack[stack.length - 1];
      for (const m of line.matchAll(/<rect\b([^>]*)\/?>/g)) {
        const attrs = m[1];
        const rx = Number((attrs.match(/\bx="([-\d.]+)"/) ?? [])[1] ?? 0) + top.tx;
        const ry = Number((attrs.match(/\by="([-\d.]+)"/) ?? [])[1] ?? 0) + top.ty;
        const rw = Number((attrs.match(/\bwidth="([-\d.]+)"/) ?? [])[1] ?? 0);
        const rh = Number((attrs.match(/\bheight="([-\d.]+)"/) ?? [])[1] ?? 0);
        if (rw > 0 && rw < vw - 10) {
          rects.push({ line: i + 1, x: rx, y: ry, w: rw, h: rh });
        }
      }
      for (const m of line.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
        const attrs = m[1];
        const content = m[2]
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">");
        const tx = Number((attrs.match(/\bx="([-\d.]+)"/) ?? [])[1] ?? 0) + top.tx;
        const ty = Number((attrs.match(/\by="([-\d.]+)"/) ?? [])[1] ?? 0) + top.ty;
        const fsVal = Number((attrs.match(/font-size="([\d.]+)"/) ?? [])[1] ?? 14);
        const ff = (attrs.match(/font-family="([^"]+)"/) ?? [])[1] ?? "";
        const anchor = (attrs.match(/text-anchor="([^"]+)"/) ?? [])[1] ?? "start";
        const estW = content.length * fsVal * (/mono/i.test(ff) ? 0.62 : 0.56);
        const x1 = anchor === "middle" ? tx - estW / 2 : anchor === "end" ? tx - estW : tx;
        texts.push({ line: i + 1, x1, x2: x1 + estW, y: ty, fs: fsVal, content });
      }
      for (let k = 0; k < (line.match(/<\/g>/g) ?? []).length; k++) {
        if (stack.length > 1) stack.pop();
      }
    }

    for (const t of texts) {
      if (t.x1 < -2 || t.x2 > vw + 2) {
        issues.push(`${filename} L${t.line} VIEWBOX_OVERFLOW: "${t.content}"`);
      }
      const containing = rects.filter(
        (r) => t.x1 >= r.x - 1 && t.x1 <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h + 4,
      );
      if (containing.length) {
        containing.sort((a, b) => a.w * a.h - b.w * b.h);
        const box = containing[0];
        if (t.x2 > box.x + box.w + 4) {
          issues.push(`${filename} L${t.line} BOX_OVERFLOW: "${t.content}"`);
        }
      }
    }

    for (let a = 0; a < texts.length; a++) {
      for (let b = a + 1; b < texts.length; b++) {
        const A = texts[a];
        const B = texts[b];
        if (Math.abs(A.y - B.y) < Math.min(A.fs, B.fs) * 0.75 && A.x1 < B.x2 - 2 && B.x1 < A.x2 - 2) {
          issues.push(`${filename} L${A.line}&L${B.line} OVERLAP: "${A.content}" <> "${B.content}"`);
        }
      }
    }
  }

  assert.deepEqual(issues, [], `SVG text overlap/overflow detected:\n${issues.join("\n")}`);
});

test("public ModuleIdentity and ModuleReadinessBanner do not leak verification methods or commit SHAs in SSR HTML", () => {
  const identitySrc = readFileSync(
    join(root, "app/knowledge/linkoteq-modules/module-identity.tsx"),
    "utf8",
  );
  const readinessSrc = readFileSync(
    join(root, "app/knowledge/linkoteq-modules/module-readiness.tsx"),
    "utf8",
  );
  const internalSrc = readFileSync(
    join(root, "app/knowledge/linkoteq-modules/internal-verification.tsx"),
    "utf8",
  );

  // Public server components must delegate verification/commit rendering to the gated client components
  assert.match(identitySrc, /InternalIdentityVerification/);
  assert.doesNotMatch(identitySrc, /VERCEL_GIT_COMMIT_SHA/);
  assert.doesNotMatch(identitySrc, /engineBlobSha/);
  assert.doesNotMatch(identitySrc, /sourceCommit/);
  assert.doesNotMatch(identitySrc, /Test Evidence/);

  assert.match(readinessSrc, /InternalReadinessVerification/);
  assert.doesNotMatch(readinessSrc, /record\.engineBlobSha/);
  assert.doesNotMatch(readinessSrc, /record\.testEvidence/);

  // Client component fetches from the server-verified endpoint with Bearer token
  assert.match(internalSrc, /\/api\/linkoteq-modules\/verification/);
  assert.match(internalSrc, /Authorization:\s*`Bearer \$\{accessToken\}`/);
});

test("resolveInternalModuleViewer strictly allows owner and active employees and rejects visitors/clients/inactive employees", () => {
  // Anonymous / unconfirmed rejected
  assert.equal(resolveInternalModuleViewer(null), null);
  assert.equal(resolveInternalModuleViewer(undefined), null);
  assert.equal(
    resolveInternalModuleViewer({
      email: "dehghani.pmp@gmail.com",
      emailConfirmedAt: null,
      isOwnerRpc: true,
    }),
    null,
  );

  // Owner allowed
  assert.equal(
    resolveInternalModuleViewer({
      email: "dehghani.pmp@gmail.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
    }),
    "owner",
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "other@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      isOwnerRpc: true,
    }),
    "owner",
  );

  // Active employee allowed via trusted app_metadata, platform permissions, command center grants, or profile role
  assert.equal(
    resolveInternalModuleViewer({
      email: "eng@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      appMetadata: { role: "employee" },
    }),
    "employee",
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "eng@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      platformPermissions: ["engineering_tools_internal"],
    }),
    "employee",
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "eng@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      commandCenterGrants: [{ scope: "operations", resource: "modules", level: 1 }],
    }),
    "employee",
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "eng@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      profileRole: "manager",
    }),
    "employee",
  );

  // Client, member, and inactive_employee strictly rejected
  assert.equal(
    resolveInternalModuleViewer({
      email: "visitor@example.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      appMetadata: { role: "client" },
      platformPermissions: ["something"],
    }),
    null,
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "former@linkoteq.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      appMetadata: { role: "inactive_employee" },
      platformPermissions: ["engineering_tools_internal"],
      profileRole: "admin",
    }),
    null,
  );
  assert.equal(
    resolveInternalModuleViewer({
      email: "regular@example.com",
      emailConfirmedAt: "2026-01-01T00:00:00Z",
      appMetadata: {},
      platformPermissions: [],
      commandCenterGrants: [],
      profileRole: "member",
    }),
    null,
  );
});

test("buildInternalVerificationPayload validates slugs and builds complete internal audit payload", () => {
  assert.equal(isValidModuleSlugParam("slab-on-grade"), true);
  assert.equal(isValidModuleSlugParam("beam-ledge/csa"), true);
  assert.equal(isValidModuleSlugParam("../etc/passwd"), false);
  assert.equal(isValidModuleSlugParam(""), false);
  assert.equal(isValidModuleSlugParam(null), false);

  const payload = buildInternalVerificationPayload(
    "effective-concrete-stiffness-for-sap",
    "owner",
    "b9dae6c1234567890",
  );
  assert.ok(payload);
  assert.equal(payload.role, "owner");
  assert.equal(payload.deployedRevision, "b9dae6c1234567890");
  assert.ok(payload.readiness?.engineBlobSha);
  assert.ok(payload.readiness?.testEvidence);
  assert.ok(payload.identity?.evidence.engineBlobSha);
  assert.ok(payload.identity?.evidence.contractUrl);

  const csaLedge = buildInternalVerificationPayload("beam-ledge/csa", "employee", null);
  assert.ok(csaLedge);
  assert.equal(csaLedge.role, "employee");
  assert.ok(csaLedge.readiness?.engineBlobSha);

  assert.equal(buildInternalVerificationPayload("nonexistent-slug", "owner", null), null);
});

test("normalizeNumericDraft cleanly edits 0 to 100, negatives, decimals, and empty drafts", () => {
  assert.equal(normalizeNumericDraft(""), "");
  assert.equal(normalizeNumericDraft("-"), "-");
  assert.equal(normalizeNumericDraft("0"), "0");
  assert.equal(normalizeNumericDraft("0."), "0.");
  assert.equal(normalizeNumericDraft("0.35"), "0.35");
  assert.equal(normalizeNumericDraft("-0.5"), "-0.5");
  assert.equal(normalizeNumericDraft("01"), "1");
  assert.equal(normalizeNumericDraft("0100"), "100");
  assert.equal(normalizeNumericDraft("000100"), "100");
  assert.equal(normalizeNumericDraft("-050"), "-50");
  assert.equal(normalizeNumericDraft("100"), "100");
  assert.equal(normalizeNumericDraft("100.0"), "100.0");

  assert.deepEqual(parseNumericDraftRecord({ a: "100", b: "-25.5" }, ["a", "b"]), {
    a: 100,
    b: -25.5,
  });
  assert.throws(() => parseNumericDraftRecord({ a: "" }, ["a"]));
  assert.throws(() => parseNumericDraftRecord({ a: "-" }, ["a"]));
});

test("no module <input type=number> coerces onChange directly to Number/parseFloat (prevents 0->0100 editing bug)", () => {
  const modulesDir = join(root, "app/knowledge/linkoteq-modules");
  const tsxFiles = walk(modulesDir).filter((file) => file.endsWith(".tsx"));
  const offenders: string[] = [];

  for (const file of tsxFiles) {
    const src = readFileSync(file, "utf8");
    const inputs = [...src.matchAll(/<input\b[\s\S]*?\/>/g)];
    for (const m of inputs) {
      const tag = m[0];
      if (/type=["']checkbox["']/.test(tag)) continue;
      if (/(Number|parseFloat|parseInt)\s*\(/.test(tag) || /handleNumberChange/.test(tag)) {
        offenders.push(file.replace(root, ""));
        break;
      }
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `Found numeric <input> tags coercing directly to Number/parseFloat onChange (use string draft + normalizeNumericDraft):\n${offenders.join("\n")}`,
  );
});

