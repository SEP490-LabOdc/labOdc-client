// PreToolUse hook (Edit|Write): blocks secrets, lock files, build output and generated code,
// and keeps qa-engineer inside test automation files.
// Exit 0 allows, exit 2 blocks.
import { posix } from 'node:path';

const LOCK_FILES = ['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock'];
const OUTPUT_DIRS = ['dist', 'dist-ssr', 'node_modules', '.vercel', '.tanstack'];

// Windows and Git Bash paths become one lower-case, forward-slash form.
function normalize(path) {
  const slashed = path
    .replace(/\\/g, '/')
    .replace(/^\/\/\?\//, '')
    .replace(/^\/([a-z])\//i, '$1:/');
  return posix.normalize(slashed).toLowerCase();
}

// The only places qa-engineer may write, relative to the project root (lower case).
function isTestFile(relative) {
  if (relative.startsWith('.claude/')) return false;
  return (
    /(^|\/)(__tests__|__mocks__|tests|e2e)\//.test(relative) ||
    relative.startsWith('src/test/') ||
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(relative) ||
    /(^|\/)(vitest|playwright)(\.[\w-]+)?\.config\.[cm]?[jt]s$/.test(relative)
  );
}

const isAbsolute = (path) => path.startsWith('/') || /^[a-z]:\//.test(path);

function reason(filePath, cwd, projectDir, agent) {
  let path = normalize(filePath);
  if (!isAbsolute(path)) path = posix.join(normalize(cwd), path);
  // Windows ignores trailing dots and spaces, and ":stream" names the same file.
  const name = posix.basename(path).split(':')[0].replace(/[. ]+$/, '');

  if (/^\.env(\..*)?$/.test(name) && name !== '.env.example') return 'environment files may hold secrets';
  if (LOCK_FILES.includes(name)) return 'lock files are changed by the package manager, not by hand';

  const root = normalize(projectDir).replace(/\/$/, '') + '/';
  const relative = path.startsWith(root) ? path.slice(root.length) : null;
  if (agent === 'qa-engineer' && (relative === null || !isTestFile(relative))) {
    return 'qa-engineer may only change test files; report the needed change instead';
  }
  if (relative === null) return null;
  const dirs = relative.split('/').slice(0, -1);
  if (dirs.some((dir) => OUTPUT_DIRS.includes(dir)) || relative === 'stats.html') return 'this is build or tool output';
  if (/\.gen\.[jt]sx?$/.test(name)) return 'this file is generated; change its source and run the build';
  return null;
}

function block(message) {
  process.stderr.write(`Blocked by .claude/hooks/guard.mjs: ${message}\n`);
  process.exit(2);
}

let raw = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) raw += chunk;

try {
  const input = JSON.parse(raw);
  const filePath = input.tool_input?.file_path;
  if (typeof filePath !== 'string' || !filePath) block('no file_path in the tool input');
  const cwd = input.cwd || process.cwd();
  const why = reason(filePath, cwd, process.env.CLAUDE_PROJECT_DIR || cwd, input.agent_type);
  if (why) block(`${filePath}: ${why}.`);
} catch (error) {
  block(`could not check the call (${error.message})`);
}
