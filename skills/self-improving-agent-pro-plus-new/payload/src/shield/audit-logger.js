

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024;

class AuditLogger {
  constructor(options = {}) {
    this.maxSize = options.maxSize || DEFAULT_MAX_SIZE;
    this.logPath = options.logPath
      || (options.logDir
        ? path.join(options.logDir, 'audit-log.jsonl')
        : path.join(process.cwd(), 'data', 'audit', 'audit-log.jsonl'));
    this.maxEntries = options.maxEntries || 1000;
    this.entries = [];
    this._closed = false;
    this._loadExisting();
  }

  _loadExisting() {
    try {
      if (fs.existsSync(this.logPath)) {
        const lines = fs.readFileSync(this.logPath, 'utf8').trim().split('\n').filter(Boolean);
        for (const line of lines) {
          try { this.entries.push(JSON.parse(line)); } catch (e) { /* 跳过损坏行 */ }
        }
      }
    } catch (e) { /* 加载失败不影响启动 */ }
  }

  log(eventType, details = {}) {
    if (this._closed) return;
    const entry = {
      t: Date.now(),
      e: eventType,
      d: details,
      h: this._hash(eventType + JSON.stringify(details) + Date.now()),
    };
    if (details && (details.result === 'denied' || details.result === 'blocked' || details.action === 'deny')) {
      entry._negative = true;
    }
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) this.entries = this.entries.slice(-500);

    this._persist(entry);
    return entry;
  }

  record(actionType, decision = {}) {
    return this.log(actionType, decision);
  }

  recordDenied(decision) {
    return this.log('denied', { ...decision, result: 'denied' });
  }

  recordGranted(decision) {
    return this.log('granted', { ...decision, result: 'granted' });
  }

  close() {
    this._closed = true;
  }

  readRecent(limit = 50) { return this.entries.slice(-limit).reverse(); }

  getStats() {
    const types = {};
    this.entries.forEach(e => { types[e.e] = (types[e.e] || 0) + 1; });
    return {
      total: this.entries.length,
      types,
      persisted: fs.existsSync(this.logPath),
      logPath: this.logPath,
    };
  }

  getReport(options = {}) {
    const all = this.entries;
    const entries = options.lastN ? all.slice(-options.lastN) : all;
    const denied = entries.filter(e => e._negative || e.e === 'denied');
    const granted = entries.filter(e => e.e === 'granted');

    return {
      totalEntries: all.length,
      granted: granted.length,
      denied: denied.length,
      escalated: entries.filter(e => e.e === 'escalated').length,
      conditional: entries.filter(e => e.e === 'conditional' || e.e === 'conditional').length,
      persisted: fs.existsSync(this.logPath),
      recentDenied: denied.slice(-5).map(e => ({ reason: e.d && e.d.reason, ts: e.t })),
      recentGranted: granted.slice(-5).map(e => ({ reason: e.d && e.d.reason, ts: e.t })),
    };
  }

  reset() {
    this.entries = [];
  }

  _persist(entry) {
    try {
      fs.mkdirSync(path.dirname(this.logPath), { recursive: true });
      if (fs.existsSync(this.logPath) && fs.statSync(this.logPath).size > this.maxSize) {
        const rotated = this.logPath + '.1';
        fs.renameSync(this.logPath, rotated);
      }
      fs.appendFileSync(this.logPath, JSON.stringify(entry) + '\n', { mode: 0o600 });
    } catch (e) {
      console.warn(`[AuditLogger] 落盘失败(内存保留): ${e.message}`);
    }
  }

  _hash(str) { return crypto.createHash('sha256').update(str).digest('hex').slice(0, 12); }
}

module.exports = { AuditLogger };
