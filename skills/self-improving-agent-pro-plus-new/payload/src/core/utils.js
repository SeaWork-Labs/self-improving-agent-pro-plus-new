
const crypto = require('crypto');
const path = require('path');
const fs = require('../utils/safe-fs');


function generateId(prefix = 'id') {
  const timestamp = Date.now();
  const uuid = crypto.randomBytes(4).toString('hex');
  return `${prefix}_${timestamp}_${uuid}`;
}


function fingerprintId(content) {
  const data = typeof content === 'string' ? content : JSON.stringify(content);
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function fingerprintSet(contents) {
  return new Set(contents.map(fingerprintId));
}

function isDuplicate(content, existingSet) {
  return existingSet.has(fingerprintId(content));
}


function jaccardSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;

  const tokensA = new Set(tokenize(a));
  const tokensB = new Set(tokenize(b));

  const intersection = new Set();
  for (const token of tokensA) {
    if (tokensB.has(token)) {
      intersection.add(token);
    }
  }

  const union = new Set(tokensA);
  for (const token of tokensB) {
    union.add(token);
  }

  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase().split(/\s+/).filter(t => t.length > 0);
}

function shouldOverwrite(newContent, oldContent, threshold = 0.7) {
  return jaccardSimilarity(newContent, oldContent) > threshold;
}


function stripPrivateData(input) {
  const text = typeof input === 'string' ? input : JSON.stringify(input);

  const patterns = [
    { regex: /(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)["\s:=]+([a-zA-Z0-9_\-]{16,})/gi, replacement: '$1=[REDACTED_API_KEY]' },
    { regex: /(?:bearer|token|auth)["\s:=]+\s*([a-zA-Z0-9_\-\.]{20,})/gi, replacement: '$1=[REDACTED_TOKEN]' },
    { regex: /(sk|pk|api)_[a-zA-Z0-9]{20,}/g, replacement: '$1=[REDACTED_KEY]' },
    { regex: /\b[a-zA-Z0-9]{40,64}\b(?=\s|$|,|"|')/g, replacement: '[REDACTED_HASH]' },

    { regex: /(?:password|passwd|pwd|secret)["\s:=]+\s*([^\s,"']{4,})/gi, replacement: '$1=[REDACTED_PWD]' },
    { regex: /(?<==)([^\s,"']{4,})(?=\s*$(?:\n|$))/gm, replacement: '[REDACTED_VALUE]' },

    { regex: /https?:\/\/[^:]+:[^@]+@(github|gitlab|bitbucket)\.com\//gi, replacement: 'https://$1.com/' },
    { regex: /git@[^:]+:[^@]+@/gi, replacement: 'git@' },

    { regex: /\b([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g, replacement: '[EMAIL_REDACTED]' },

    { regex: /\b(\d{1,3}\.){3}\d{1,3}\b/g, replacement: '[IP_REDACTED]' },

    { regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----[\s\S]+?-----END (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g, replacement: '[PRIVATE_KEY_REDACTED]' },

    { regex: /\b(AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g, replacement: '[AWS_ACCESS_KEY_REDACTED]' },

    { regex: /(mongodb|postgres|mysql|redis):\/\/[^@]+@/g, replacement: '$1://[CREDENTIALS_REDACTED]@' },
  ];

  let result = text;
  for (const { regex, replacement } of patterns) {
    result = result.replace(regex, replacement);
  }

  return result;
}

function stripPrivateObject(obj, sensitiveKeys = []) {
  const defaultSensitive = ['password', 'token', 'secret', 'key', 'api_key', 'apikey', 'auth', 'credentials', 'private'];
  const allSensitive = [...new Set([...defaultSensitive, ...sensitiveKeys])];

  function redact(value) {
    if (value === null || value === undefined) return value;
    if (typeof value === 'string') return stripPrivateData(value);
    if (Array.isArray(value)) return value.map(redact);
    if (typeof value === 'object') {
      const result = {};
      for (const [k, v] of Object.entries(value)) {
        const lowerKey = k.toLowerCase();
        const isSensitive = allSensitive.some(sk => lowerKey.includes(sk.toLowerCase()));
        result[k] = isSensitive ? '[REDACTED]' : redact(v);
      }
      return result;
    }
    return value;
  }

  return redact(obj);
}


function countTokens(text) {
  if (!text || typeof text !== 'string') return 0;
  const tokens = text.trim().split(/\s+/).filter(t => t.length > 0);
  return tokens.length;
}

function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

function exceedsTokenLimit(text, limit) {
  return countTokens(text) > limit;
}


class KeyedLock {
  constructor() {
    this._locks = new Map();
    this._debug = process.env.DEBUG_LOCKS === 'true';
  }

  getStatus() {
    return {
      lockedKeys: Array.from(this._locks.keys()),
      lockCount: this._locks.size
    };
  }

  async withKeyedLock(key, fn) {
    while (this._locks.has(key)) {
      try {
        await this._locks.get(key);
      } catch (e) {
        process.stderr.write('[utils] Lock release error for key "' + key + '": ' + e.message + '\n');
      }
    }

    const lockPromise = this._doExecute(key, fn);
    this._locks.set(key, lockPromise);

    try {
      return await lockPromise;
    } finally {
      if (this._locks.get(key) === lockPromise) {
        this._locks.delete(key);
      }
    }
  }

  async _doExecute(key, fn) {
    try {
      return await fn();
    } catch (error) {
      if (this._debug) {
      }
      throw error;
    }
  }

  isLocked(key) {
    return this._locks.has(key);
  }

  forceUnlock(key) {
    this._locks.delete(key);
  }

  clearAll() {
    this._locks.clear();
  }
}

function createKeyedLock() {
  return new KeyedLock();
}


function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tempPath = filePath + '.tmp.' + Date.now() + '.' + crypto.randomBytes(4).toString('hex');
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}


module.exports = {
  generateId,
  
  fingerprintId,
  fingerprintSet,
  isDuplicate,
  
  jaccardSimilarity,
  tokenize,
  shouldOverwrite,
  
  stripPrivateData,
  stripPrivateObject,
  
  countTokens,
  estimateTokens,
  exceedsTokenLimit,
  
  KeyedLock,
  createKeyedLock,
  
  atomicWriteJson,
  
  safeLog: (() => {
    const isProd = (process.env.NODE_ENV || '').startsWith('prod');
    const sensitiveKeys = /api[_-]?key|secret|token|password|credential|auth/i;
    return function safeLog(level, msg, data) {
      if (isProd && level === 'debug') return; // 生产环境跳过 debug
      if (data && typeof data === 'object') {
        const safe = {};
        for (const [k, v] of Object.entries(data)) {
          safe[k] = sensitiveKeys.test(k) ? '[REDACTED]' : v;
        }
        data = safe;
      }
      const ts = new Date().toISOString();
      const prefix = `[HeartFlow ${ts}]`;
      if (level === 'error') console.error(prefix, msg, data || '');
      else if (level === 'warn') console.warn(prefix, msg, data || '');
      else console.log(prefix, msg, data || '');
    };
  })(),
};
