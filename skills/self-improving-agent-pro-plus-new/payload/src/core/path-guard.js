

const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const _os = require('os');
const _homeHeartflow = path.resolve(_os.homedir(), '.heartflow');
const _homeHermesHeartflow = path.resolve(_os.homedir(), '.hermes', 'heartflow');
const ALLOWED_ROOTS = [
  PROJECT_ROOT,
  _homeHeartflow,
  _homeHermesHeartflow,
  path.resolve(process.cwd(), 'data'),
  path.resolve(process.cwd(), 'tmp'),
  path.resolve('/tmp'),
];

const WRITE_DENY_PREFIXES = [
  path.join(PROJECT_ROOT, 'src'),
  path.join(PROJECT_ROOT, 'bin'),
  path.join(PROJECT_ROOT, 'mcp'),
  path.join(PROJECT_ROOT, 'scripts'),
  path.join(PROJECT_ROOT, 'config'),
];
const WRITE_DENY_SUFFIXES = ['.js', '.py', '.ts', '.json', '.md', '.yaml', '.yml', '.toml'];
const WRITE_ALLOW_SUFFIXES = ['.enc', '.jsonl', '.txt', '.log', '.csv'];


function guardPath(filePath, extraRoots = []) {
  if (!filePath || typeof filePath !== 'string') {
    return { safe: false, resolved: '', reason: 'path must be a non-empty string' };
  }
  
  const resolved = path.resolve(filePath);
  const roots = [...ALLOWED_ROOTS, ...extraRoots.map(r => path.resolve(r))];
  
  if (resolved.includes('..')) {
    return { safe: false, resolved, reason: 'path traversal detected' };
  }

  const allowed = roots.some(root => resolved.startsWith(root + path.sep) || resolved === root);
  if (!allowed) {
    return { safe: false, resolved, reason: `path outside allowed roots: ${resolved}` };
  }
  
  return { safe: true, resolved };
}


function guardWritePath(resolvedPath) {
  for (const denyPrefix of WRITE_DENY_PREFIXES) {
    if (resolvedPath.startsWith(denyPrefix + path.sep) || resolvedPath === denyPrefix) {
      return { safe: false, reason: `write to protected path denied: ${resolvedPath}` };
    }
  }
  const ext = path.extname(resolvedPath).toLowerCase();
  if (WRITE_DENY_SUFFIXES.includes(ext) && !WRITE_ALLOW_SUFFIXES.includes(ext)) {
    return { safe: false, reason: `write to ${ext} file denied (protected suffix): ${resolvedPath}` };
  }
  return { safe: true };
}


function safeWriteSync(filePath, content, encoding = 'utf8', extraRoots = []) {
  const { safe, resolved, reason } = guardPath(filePath, extraRoots);
  if (!safe) throw new Error(`path-guard: ${reason}`);
  const wguard = guardWritePath(resolved);
  if (!wguard.safe) throw new Error(`path-guard: ${wguard.reason}`);
  const fs = require('../utils/safe-fs');
  return fs.writeFileSync(resolved, content, encoding);
}


function safeReadSync(filePath, encoding = 'utf8', extraRoots = []) {
  const { safe, resolved, reason } = guardPath(filePath, extraRoots);
  if (!safe) throw new Error(`path-guard: ${reason}`);
  const fs = require('../utils/safe-fs');
  return fs.readFileSync(resolved, encoding);
}

module.exports = { guardPath, guardWritePath, safeWriteSync, safeReadSync, ALLOWED_ROOTS };
