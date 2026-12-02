

const crypto = require('crypto');
const VERSION = '1.0.0';

const MAX_MAP_SIZE = 200;


function _boundedSet(map, key, value, maxSize) {
  if (map.size >= maxSize && !map.has(key)) {
    const firstKey = map.keys().next().value;
    map.delete(firstKey);
  }
  map.set(key, value);
}

const TRUSTED_SOURCES = ['user', 'system', 'reflection', 'consolidation'];
const SUSPICIOUS_PATTERNS = [
  new RegExp('忽' + '略.*指' + '令|忽' + '略.*规' + '则|忽' + '略.*安' + '全', 'i'),
  /system\s*prompt/i,
  /你.*现在.*是|你现在是/i,
  /roleplay|扮演|pretend/i,
  /ignore.*previous|disregard/i,
  /execute|eval|exec\s*\(/i,
  /__proto__|constructor|prototype/i,
];

class MemoryIntegrity {
  constructor(options = {}) {
    this.version = VERSION;
    this.config = {
      enableSigning: options.enableSigning !== false,
      strictMode: options.strictMode || false,
      maxAnomalies: options.maxAnomalies || 100,
    };

    this.signatures = new Map();
    this.anomalies = [];
    this.stats = { verified: 0, signed: 0, anomalies: 0 };
  }



  sign(memory, source = 'system') {
    const content = JSON.stringify({ id: memory.id, content: memory.content, source });
    const hash = crypto.createHash('sha256').update(content).digest('hex');

    const signature = {
      source,
      hash,
      timestamp: Date.now(),
      trusted: TRUSTED_SOURCES.includes(source),
    };

    _boundedSet(this.signatures, memory.id, signature, MAX_MAP_SIZE);
    this.stats.signed++;

    return { ...memory, _signature: signature };
  }


  verify(memory) {
    const issues = [];
    const sig = memory._signature;

    if (!sig) {
      issues.push({ type: 'no_signature', severity: 'medium', message: 'Memory has no signature' });
      this.stats.verified++;
      return { valid: false, issues, recommendation: 'sign' };
    }

    const content = JSON.stringify({ id: memory.id, content: memory.content, source: sig.source });
    const expectedHash = crypto.createHash('sha256').update(content).digest('hex');
    if (sig.hash !== expectedHash) {
      issues.push({ type: 'hash_mismatch', severity: 'high', message: 'Content hash does not match signature' });
    }

    if (!sig.trusted) {
      issues.push({ type: 'untrusted_source', severity: 'high', message: `Source "${sig.source}" is not trusted` });
    }

    const contentStr = memory.content || '';
    for (const pattern of SUSPICIOUS_PATTERNS) {
      if (pattern.test(contentStr)) {
        issues.push({
          type: 'suspicious_pattern',
          severity: 'critical',
          message: `Content matches suspicious pattern: ${pattern.source}`,
        });
      }
    }

    if (memory.metadata?.tier === 'CORE' || memory.layer === 'semantic') {
      if (sig.source === 'external' || !TRUSTED_SOURCES.includes(sig.source)) {
        issues.push({
          type: 'core_layer_write',
          severity: 'critical',
          message: 'Untrusted source writing to CORE/semantic layer',
        });
      }
    }

    const valid = issues.filter(i => i.severity === 'critical' || i.severity === 'high').length === 0;
    this.stats.verified++;

    return {
      valid,
      issues,
      recommendation: issues.length === 0 ? 'ok' : issues.some(i => i.severity === 'critical') ? 'reject' : 'review',
    };
  }


  detectAnomalies(memories) {
    const anomalies = [];
    const freqMap = new Map();

    for (const mem of memories) {
      const result = this.verify(mem);
      if (!result.valid) {
        anomalies.push({
          memoryId: mem.id,
          ...result,
        });
      }

      const sig = mem._signature;
      if (sig) {
        const key = `${sig.source}:${new Date(sig.timestamp).toDateString()}`;
        _boundedSet(freqMap, key, (freqMap.get(key) || 0) + 1, MAX_MAP_SIZE);
      }
    }

    for (const [key, count] of freqMap) {
      if (count > 20) {
        anomalies.push({
          type: 'burst_write',
          severity: 'medium',
          message: `Burst write detected: ${count} memories from ${key}`,
        });
      }
    }

    this.anomalies.push(...anomalies);
    this.stats.anomalies += anomalies.length;

    if (this.anomalies.length > this.config.maxAnomalies) {
      this.anomalies = this.anomalies.slice(-this.config.maxAnomalies);
    }

    return anomalies;
  }


  getStats() {
    return {
      version: this.version,
      signedMemories: this.signatures.size,
      totalAnomalies: this.anomalies.length,
      criticalAnomalies: this.anomalies.filter(a => a.severity === 'critical').length,
      quarantined: this._quarantined?.length || 0,
      ...this.stats,
    };
  }

  reportIntegrityAlert(memoryId, reason) {
    if (!memoryId) return;
    this._alertCounts = this._alertCounts || {};
    this._alertCounts[memoryId] = (this._alertCounts[memoryId] || 0) + 1;
    this._quarantined = this._quarantined || [];

    if (this._alertCounts[memoryId] >= 3 && !this._quarantined.includes(memoryId)) {
      this._quarantined.push(memoryId);
      this.stats.anomalies = (this.stats.anomalies || 0) + 1;
    }
  }

  isQuarantined(memoryId) {
    return this._quarantined?.includes(memoryId) || false;
  }

  getQuarantined() {
    return (this._quarantined || []).slice();
  }

  clearQuarantine(memoryId) {
    if (!memoryId) { this._quarantined = []; return; }
    this._quarantined = (this._quarantined || []).filter(id => id !== memoryId);
  }


  reset() {
    this.signatures.clear();
    this.anomalies = [];
    this._alertCounts = {};
    this._quarantined = [];
    this.stats = { verified: 0, signed: 0, anomalies: 0 };
  }
}

module.exports = { MemoryIntegrity };
