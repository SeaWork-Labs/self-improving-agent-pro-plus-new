

const fs = require('fs');
const path = require('path');

class DataEraser {
  constructor(rootPath) {
    this.rootPath = rootPath || process.cwd();
    this.dataDir = path.join(this.rootPath, 'data');
    this.logPath = path.join(this.dataDir, 'erasure-log.json');
    this.layerPaths = {
      ephemeral: path.join(this.dataDir, 'memory', 'ephemeral.json'),
      learned: path.join(this.dataDir, 'memory', 'learned.json'),
      core: path.join(this.dataDir, 'memory', 'core.json')
    };
  }

  _readLayer(name) {
    const p = this.layerPaths[name];
    try {
      if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) { /* 损坏则视为空 */ }
    return name === 'ephemeral' ? [] : (name === 'learned' ? [] : {});
  }

  _writeLayer(name, data) {
    const p = this.layerPaths[name];
    try {
      fs.mkdirSync(path.dirname(p), { recursive: true });
      const tmp = p + '.tmp-' + process.pid + '-' + Date.now();
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, p);
      return true;
    } catch (e) { return false; }
  }

  _log(entry) {
    let log = [];
    try { if (fs.existsSync(this.logPath)) log = JSON.parse(fs.readFileSync(this.logPath, 'utf8')); }
    catch (e) { console.warn(`[DataEraser] 读取旧审计日志失败(将新建): ${e.message}`); }
    log.push({ ...entry, timestamp: Date.now() });
    if (log.length > 200) log = log.slice(-200);
    try { fs.writeFileSync(this.logPath, JSON.stringify(log, null, 2)); }
    catch (e) { console.warn(`[DataEraser] 审计日志写入失败，擦除追溯链断裂: ${e.message}`); }
  }


  eraseEphemeral(scope = '*') {
    const layer = this._readLayer('ephemeral');
    const before = Array.isArray(layer) ? layer.length : 0;
    let after = before;
    let ok;
    if (scope === '*') {
      after = 0;
      ok = this._writeLayer('ephemeral', []);
    } else {
      const filtered = layer.filter(m => {
        const s = m.scope || m.session || '';
        return s !== scope;
      });
      after = filtered.length;
      ok = this._writeLayer('ephemeral', filtered);
    }
    if (!ok) {
      this._log({ action: 'eraseEphemeral', scope, erased: 0, error: 'write_failed' });
      return { erased: 0, scope, before, after: before, ok: false, error: 'write_failed' };
    }
    const erased = before - after;
    this._log({ action: 'eraseEphemeral', scope, erased });
    return { erased, scope, before, after, ok: true };
  }


  eraseByTag(tag) {
    const layer = this._readLayer('learned');
    const before = Array.isArray(layer) ? layer.length : 0;
    const filtered = layer.filter(m => {
      const tags = m.tags || (m.tag ? [m.tag] : []);
      return !tags.includes(tag);
    });
    const after = filtered.length;
    const ok = this._writeLayer('learned', filtered);
    if (!ok) {
      this._log({ action: 'eraseByTag', tag, erased: 0, error: 'write_failed' });
      return { erased: 0, tag, before, after: before, ok: false, error: 'write_failed' };
    }
    const erased = before - after;
    this._log({ action: 'eraseByTag', tag, erased });
    return { erased, tag, before, after, ok: true };
  }


  eraseSession(sessionId) {
    return this.eraseEphemeral(`session:${sessionId}`);
  }


  stats() {
    const ep = this._readLayer('ephemeral');
    const ln = this._readLayer('learned');
    return {
      ephemeralCount: Array.isArray(ep) ? ep.length : 0,
      learnedCount: Array.isArray(ln) ? ln.length : 0,
      coreProtected: true,
      note: 'CORE 层不可擦除（身份/规则保护）'
    };
  }
}

module.exports = { DataEraser };