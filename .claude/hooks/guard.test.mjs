// Run: node --test .claude/hooks/guard.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const guard = fileURLToPath(new URL('./guard.mjs', import.meta.url));

function run(filePath, projectDir = '/repo', raw) {
  return spawnSync(process.execPath, [guard], {
    input: raw ?? JSON.stringify({ cwd: projectDir, tool_input: { file_path: filePath } }),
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

test('blocks input it cannot read', () => {
  assert.equal(run('', '/repo', 'not json').status, 2);
});

test('blocks input without a file path', () => {
  assert.equal(run('', '/repo', '{"tool_input":{}}').status, 2);
});
