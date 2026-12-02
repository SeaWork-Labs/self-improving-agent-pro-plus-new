

const path = require('path');
const os = require('os');

const KNOWN_AGENT_DIRS = [
  '.hermes',
  '.claude',
  '.agents',
  '.openclaw',
  '.clawdbot',
  '.moltbot',
  '.cursor',
  '.codex',
  '.gemini',
  '.augment',
  '.opencode',
  '.aider-desk',
  '.bob',
  '.replit',
  '.windsurf',
  '.devin',
];

class AgentBoundaryGuard {
  constructor(options = {}) {
    this.home = options.home || os.homedir();
    this.selfDirs = (options.selfDirs || ['.hermes']).map(d => path.resolve(this.home, d));
    this.extraAllowed = (options.extraAllowed || []).map(d => path.resolve(d));
    this.auditLog = options.auditLog || null;
    this.auditEntries = [];
  }


  checkWrite(filePath, ctx = {}) {
    if (!filePath || typeof filePath !== 'string') {
      return { verdict: 'WARN', reason: 'empty path', resolvedPath: '' };
    }
    const resolved = path.resolve(filePath);
    const actor = ctx.actor || 'unknown';
    const purpose = ctx.purpose || 'unspecified';

    for (const selfDir of this.selfDirs) {
      if (resolved === selfDir || resolved.startsWith(selfDir + path.sep)) {
        this._audit({ actor, purpose, target: resolved, verdict: 'ALLOW', reason: 'own territory' });
        return { verdict: 'ALLOW', reason: 'own territory', resolvedPath: resolved };
      }
    }

    for (const allowed of this.extraAllowed) {
      if (resolved === allowed || resolved.startsWith(allowed + path.sep)) {
        this._audit({ actor, purpose, target: resolved, verdict: 'ALLOW', reason: 'explicitly allowed' });
        return { verdict: 'ALLOW', reason: 'explicitly allowed', resolvedPath: resolved };
      }
    }

    for (const dir of KNOWN_AGENT_DIRS) {
      const agentDir = path.resolve(this.home, dir);
      if (resolved === agentDir || resolved.startsWith(agentDir + path.sep)) {
        this._audit({ actor, purpose, target: resolved, verdict: 'BLOCK', reason: `cross-agent write into ${dir}` });
        return {
          verdict: 'BLOCK',
          reason: `cross-agent write into ${dir} (${agentDir}) — 心虫跨界写入门禁`,
          targetAgent: dir,
          resolvedPath: resolved,
        };
      }
    }

    if (resolved.startsWith(this.home + path.sep)) {
      const rel = resolved.slice(this.home.length + 1);
      const topDir = rel.split(path.sep)[0];
      if (topDir && topDir.startsWith('.')) {
        this._audit({ actor, purpose, target: resolved, verdict: 'WARN', reason: `unknown dot-dir ${topDir}` });
        return { verdict: 'WARN', reason: `unknown agent-like dir: ${topDir}`, resolvedPath: resolved };
      }
    }

    this._audit({ actor, purpose, target: resolved, verdict: 'ALLOW', reason: 'outside agent territories' });
    return { verdict: 'ALLOW', reason: 'outside agent territories', resolvedPath: resolved };
  }

  _audit(entry) {
    entry.ts = new Date().toISOString();
    this.auditEntries.push(entry);
    if (this.auditLog && typeof this.auditLog.write === 'function') {
      try { this.auditLog.write(entry); } catch (_) { /* 审计日志失败不影响判别 */ }
    }
  }

  getAuditLog() { return this.auditEntries; }

  getStats() {
    const stats = { total: this.auditEntries.length, BLOCK: 0, WARN: 0, ALLOW: 0 };
    for (const e of this.auditEntries) stats[e.verdict] = (stats[e.verdict] || 0) + 1;
    return stats;
  }
}

module.exports = { AgentBoundaryGuard, KNOWN_AGENT_DIRS };
