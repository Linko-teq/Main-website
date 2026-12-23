import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const pin = fileURLToPath(new URL('source.json', import.meta.url));
const state = JSON.parse(readFileSync(pin, 'utf8'));
const [checkout, revision = state.commit, option] = process.argv.slice(2);
if (!checkout || !/^[a-f0-9]{40}$/.test(revision) || (option && option !== '--apply')) {
  throw Error('Usage: node lib/structural-labeling/integration/sync.mjs ../linkoteq-labeling [full SHA] [--apply]');
}
const source = resolve(checkout);
const git = (cwd, ...args) => execFileSync('git', ['--literal-pathspecs', ...args],
  { cwd, encoding:'utf8', maxBuffer: 16000000 });
const origin = git(source, 'remote', 'get-url', 'origin').trim();
if (!/^(https:\/\/github\.com\/|git@github\.com:)Linko-teq\/linkoteq-labeling(\.git)?$/i.test(origin)) throw Error('Wrong source repository');
const paths = [
  "app/api/structural-labeling/action/route.ts",
  "app/api/structural-labeling/assistant/import-output/route.ts",
  "app/api/structural-labeling/candidates/[id]/assistant/route.ts",
  "app/api/structural-labeling/candidates/[id]/delete/route.ts",
  "app/api/structural-labeling/candidates/[id]/route.ts",
  "app/api/structural-labeling/candidates/route.ts",
  "app/api/structural-labeling/export/[id]/route.ts",
  "app/api/structural-labeling/gpt7-handoffs/preview/route.ts",
  "app/api/structural-labeling/gpt7-handoffs/retry/route.ts",
  "app/api/structural-labeling/gpt7-handoffs/route.ts",
  "app/api/structural-labeling/permissions/route.ts",
  "app/api/structural-labeling/source/[id]/route.ts",
  "app/api/structural-labeling/upload/direct/route.ts",
  "app/api/structural-labeling/upload/route.ts",
  "app/structural-labeling/AnnotationEditor.tsx",
  "app/structural-labeling/EnhancedAnnotationEditor.tsx",
  "app/structural-labeling/Gpt7HandoffRecovery.tsx",
  "app/structural-labeling/Gpt7PreviewSync.tsx",
  "app/structural-labeling/PrivateSourceCanvas.tsx",
  "app/structural-labeling/RotatedAnnotationOverlay.tsx",
  "app/structural-labeling/StructuralLabelingWorkflowGuide.tsx",
  "app/structural-labeling/StructuralLabelingWorkspace.tsx",
  "app/structural-labeling/UploadDrawing.tsx",
  "app/structural-labeling/assistant/Dockerfile",
  "app/structural-labeling/assistant/GITHUB_ACTIONS_SETUP.md",
  "app/structural-labeling/assistant/README.md",
  "app/structural-labeling/assistant/linkoteq/__init__.py",
  "app/structural-labeling/assistant/linkoteq/analyze.py",
  "app/structural-labeling/assistant/linkoteq/framing.py",
  "app/structural-labeling/assistant/linkoteq/geometry.py",
  "app/structural-labeling/assistant/linkoteq/preview.py",
  "app/structural-labeling/assistant/linkoteq/reference.py",
  "app/structural-labeling/assistant/linkoteq/scan.py",
  "app/structural-labeling/assistant/linkoteq/scan_ocr.py",
  "app/structural-labeling/assistant/phase2_adapter.py",
  "app/structural-labeling/assistant/phase2_engine/__init__.py",
  "app/structural-labeling/assistant/phase2_engine/building_levels.py",
  "app/structural-labeling/assistant/phase2_engine/column_section_matching.py",
  "app/structural-labeling/assistant/phase2_engine/cross_drawing.py",
  "app/structural-labeling/assistant/phase2_engine/hybrid_ocr.py",
  "app/structural-labeling/assistant/phase2_engine/shared_engine.py",
  "app/structural-labeling/assistant/phase2_engine/shared_ocr.py",
  "app/structural-labeling/assistant/requirements.txt",
  "app/structural-labeling/assistant/worker.py",
  "app/structural-labeling/client.ts",
  "app/structural-labeling/layout.tsx",
  "app/structural-labeling/page.tsx",
  "app/structural-labeling/regionkit/RegionKitImageDownloadPanel.tsx",
  "app/structural-labeling/regionkit/RegionKitPage.module.css",
  "app/structural-labeling/regionkit/RegionKitWorkspace.tsx",
  "app/structural-labeling/regionkit/StructuralLabelingPermissionAdmin.tsx",
  "app/structural-labeling/regionkit/StructuralLabelingUploadPanel.tsx",
  "app/structural-labeling/regionkit/page.tsx",
  "app/structural-labeling/regionkit/regionkit-image.ts",
  "app/structural-labeling/structural-labeling.css",
  "contracts/gpt7/manual-labeling-intake-validation-rules-v0.1.json",
  "contracts/gpt7/manual-labeling-intake-validation-rules-v0.2.json",
  "lib/structural-labeling/auto-assistant-dispatch.ts",
  "lib/structural-labeling/auto-queue.ts",
  "lib/structural-labeling/automatic-assistant.ts",
  "lib/structural-labeling/contract.ts",
  "lib/structural-labeling/coordinates.ts",
  "lib/structural-labeling/gpt7-export-path.ts",
  "lib/structural-labeling/gpt7-handoff-server.ts",
  "lib/structural-labeling/gpt7-preview-renderer.ts",
  "lib/structural-labeling/gpt7-preview-server.ts",
  "lib/structural-labeling/gpt7.ts",
  "lib/structural-labeling/index.ts",
  "lib/structural-labeling/intake.ts",
  "lib/structural-labeling/pdf-render-server.ts",
  "lib/structural-labeling/permissions.ts",
  "lib/structural-labeling/server.ts",
  "lib/structural-labeling/source-geometry.ts",
  "lib/structural-labeling/upload-config.ts",
  "lib/structural-labeling/validation.ts"
];
const listing = (cwd, ref) => new Map(git(cwd,'ls-tree','-r','-z',ref,'--',...paths)
  .split('\0').filter(Boolean).map(row => {
    const [meta, name] = row.split('\t');
    if (!meta.startsWith('100644 blob ') || !paths.includes(name)) throw Error('Unexpected entry: '+name);
    return [name,meta];
  }));
const baseline = listing(source,state.commit);
const website = listing(root,'HEAD');
const next = listing(source,revision);
for (const path of paths) {
  if (!next.has(path) || !baseline.has(path) || website.get(path)!==baseline.get(path)) throw Error('Missing file or website drift: '+path);
}
git(source,'merge-base','--is-ancestor',state.commit,revision);
if (git(root,'status','--porcelain').trim()) throw Error('Use a clean website checkout');
const branch = git(root,'branch','--show-current').trim();
const changes = paths.filter(path=>baseline.get(path)!==next.get(path));
console.log('Verified',paths.length,'paths. Changes:',changes);
if (!changes.length) process.exit(0);
const patch = git(source,'diff','--binary','--no-renames','--no-ext-diff','--no-textconv',
  '--src-prefix=a/','--dst-prefix=b/',state.commit,revision,'--',...changes);
const apply = (...args) => execFileSync('git',['apply',...args,'-'], {cwd:root,input:patch});
apply('--check');
if (option === '--apply') {
  if (!branch.startsWith('feature/')) throw Error('Use a feature branch');
  apply();
  writeFileSync(pin, JSON.stringify({...state,commit:revision},null,2)+'\n');
  console.log('Review the unstaged diff and run website checks before opening a draft PR.');
}
