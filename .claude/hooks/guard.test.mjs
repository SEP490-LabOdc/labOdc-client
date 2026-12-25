// Run: node --test .claude/hooks/guard.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const guard = fileURLToPath(new URL('./guard.mjs', import.meta.url));

function run(filePath, projectDir = '/repo', raw, agent) {
  return spawnSync(process.execPath, [guard], {
    input: raw ?? JSON.stringify({ cwd: projectDir, agent_type: agent, tool_input: { file_path: filePath } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
    encoding: 'utf8',
  });
}

const win = 'C:\\Users\\me\\labOdc-client';

const blocked = [
  ['/repo/.env'],
  ['/repo/.env.development'],
  ['/repo/sub/.env.local'],
  ['.env'],
  ['/repo/package-lock.json'],
  ['/repo/dist/index.html'],
  ['/repo/dist-ssr/a.js'],
  ['/repo/node_modules/react/index.js'],
  ['/repo/.vercel/output/config.json'],
  ['/repo/.tanstack/tmp/x'],
  ['/repo/stats.html'],
  ['/repo/src/routeTree.gen.ts'],
  ['/repo/src/../dist/x.js'],
  [`${win}\\.ENV`, win],
  [`${win}\\Package-Lock.JSON`, win],
  [`${win}\\Dist\\index.html`, win],
  [`${win}\\src\\routeTree.gen.ts`, win],
  ['c:/users/ME/labodc-client/dist/a.js', win],
  ['/c/Users/me/labOdc-client/dist/a.js', win],
  [`${win}\\.env.`, win],
  [`${win}\\.env::$DATA`, win],
  ['src\\routeTree.gen.ts', win],
];

const allowed = [
  ['/repo/.env.example'],
  ['/repo/src/main.tsx'],
  ['/repo/src/features/distribution/page.tsx'],
  ['/repo/src/environment.ts'],
  ['/repo/package.json'],
  ['/repo/CLAUDE.md'],
  ['/tmp/dist/notes.txt'],
  [`${win}\\src\\const.ts`, win],
  [`${win}\\.env.example`, win],
];

for (const [path, dir] of blocked) {
  test(`blocks ${path}`, () => {
    const result = run(path, dir);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Blocked by/);
  });
}

for (const [path, dir] of allowed) {
  test(`allows ${path}`, () => {
    assert.equal(run(path, dir).status, 0);
  });
}

const qaAllowed = [
  ['/repo/src/features/wallet/withdraw.test.tsx'],
  ['/repo/src/features/auth/__tests__/sign-in.ts'],
  ['/repo/src/test/setup.ts'],
  ['/repo/tests/helpers/api-mock.ts'],
  ['/repo/e2e/deposit.spec.ts'],
  ['/repo/vitest.config.ts'],
  ['/repo/playwright.config.ts'],
  [`${win}\\src\\Features\\a.Test.TSX`, win],
];

const qaBlocked = [
  ['/repo/src/features/wallet/index.tsx'],
  ['/repo/src/features/contest/page.tsx'],
  ['/repo/package.json'],
  ['/repo/vite.config.ts'],
  ['/repo/CLAUDE.md'],
  ['/repo/.claude/hooks/guard.test.mjs'],
  ['/repo/tests/../src/main.tsx'],
  ['/repo/tests/.env'],
  ['/tmp/outside.test.ts'],
  [`${win}\\src\\main.tsx`, win],
];

for (const [path, dir] of qaAllowed) {
  test(`qa-engineer may write ${path}`, () => {
    assert.equal(run(path, dir, undefined, 'qa-engineer').status, 0);
  });
}

for (const [path, dir] of qaBlocked) {
  test(`qa-engineer may not write ${path}`, () => {
    assert.equal(run(path, dir, undefined, 'qa-engineer').status, 2);
  });
}

test('other agents may still change application code', () => {
  assert.equal(run('/repo/src/main.tsx', '/repo', undefined, 'frontend-dev').status, 0);
});

test('blocks input it cannot read', () => {
  assert.equal(run('', '/repo', 'not json').status, 2);
});

test('blocks input without a file path', () => {
  assert.equal(run('', '/repo', '{"tool_input":{}}').status, 2);
});
