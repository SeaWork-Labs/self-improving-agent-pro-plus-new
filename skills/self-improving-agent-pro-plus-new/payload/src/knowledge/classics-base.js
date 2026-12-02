

const fs = require('fs');
const path = require('path');
const os = require('os');

function _exists(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch (_) {
    return false;
  }
}

function _candidates() {
  const list = [];

  if (process.env.DAIZHIGEV20_PATH) list.push(process.env.DAIZHIGEV20_PATH);
  if (process.env.CLASSICS_BASE) list.push(process.env.CLASSICS_BASE);

  list.push(path.join(__dirname, '..', '..', '..', '..', 'daizhigev20'));

  const bases = [process.env.HERMES_HOME, os.homedir(), '/root', '/home/claude-bot'];
  for (const b of bases) {
    if (!b) continue;
    list.push(path.join(b, 'skills', 'daizhigev20'));
    list.push(path.join(b, '.hermes', 'skills', 'daizhigev20'));
    list.push(path.join(b, '.stepcode', 'agent', 'skills', 'daizhigev20'));
    const parent = path.dirname(b);
    if (parent && parent !== '/' && parent !== b) {
      list.push(path.join(parent, 'hermes8', 'skills', 'daizhigev20'));
    }
  }

  list.push('/usr/local/share/hermes/skills/daizhigev20');
  list.push('/opt/hermes/skills/daizhigev20');

  return [...new Set(list.filter(Boolean))];
}

let _resolved;

function resolveClassicsBase() {
  if (_resolved !== undefined) return _resolved;
  for (const candidate of _candidates()) {
    if (_exists(candidate)) {
      _resolved = candidate;
      return _resolved;
    }
  }
  _resolved = null;
  return null;
}

const CLASSICS_BASE = resolveClassicsBase();
const SCRIPT = CLASSICS_BASE ? path.join(CLASSICS_BASE, 'scripts', 'search_guji.sh') : null;

module.exports = {
  CLASSICS_BASE,
  SCRIPT,
  resolveClassicsBase,
  isAvailable: () => resolveClassicsBase() !== null,
};
