import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Guard active integration paths against regressions to the pre-migration GitHub owner.
// Historical documentation and pinned commit evidence are intentionally out of scope.
const activeGithubClients = [
  'lib/seo/server.ts',
  'lib/news/server.ts',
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

test('News image allowlist accepts canonical repository and preserves legacy asset URLs', () => {
  const content = readFileSync('lib/news-feed.ts', 'utf8');
  assert.ok(content.includes('/Linko-teq/Main-website/main/public/marketing/'));
  assert.ok(content.includes('/dehghoon/Main-website/main/public/marketing/'));
});

test('tool citations use transferred repos with immutable revisions',()=>{
  const source=readFileSync('lib/tool-discovery.ts','utf8');
  for(const repo of ['Snow-Calculator','steel-verification']){
    assert.ok(source.includes('https://github.com/Linko-teq/'+repo+'/blob/'));
  }
  assert.doesNotMatch(source,/github\.com\/dehghoon\//i);
});
