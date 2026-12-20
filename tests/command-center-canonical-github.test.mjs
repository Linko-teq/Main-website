import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Guard active integration paths against regressions to the pre-migration GitHub owner.
// Historical documentation and pinned commit evidence are intentionally out of scope.
const activeGithubClients = [
  'lib/seo/server.ts',
  'scripts/news-connection-check.mjs',
  'lib/structural-labeling/auto-assistant-dispatch.ts',
];
for (const path of activeGithubClients) {
  test(`GitHub integration uses canonical organization: ${path}`, () => {
    const content = readFileSync(path, 'utf8');
    assert.ok(content.includes('https://api.github.com/repos/Linko-teq/Main-website'), `${path} must use canonical owner`);
    assert.ok(!content.includes('https://api.github.com/repos/dehghoon/Main-website'), `${path} still references migrated owner`);
  });
}
