

'use strict';


const INVISIBLE_RE = /[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\u00ad\u180e]/g;

function toHalfWidth(text) {
  if (!text || typeof text !== 'string') return '';
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code >= 0xff01 && code <= 0xff5e) {
      out += String.fromCharCode(code - 0xfee0);
    } else if (code === 0x3000) {
      out += ' ';
    } else {
      out += ch;
    }
  }
  return out;
}


function toHalfWidthSafe(text) {
  if (!text || typeof text !== 'string') return '';
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    const isFullWidthAlnum =
      (code >= 0xff10 && code <= 0xff19) ||
      (code >= 0xff21 && code <= 0xff3a) ||
      (code >= 0xff41 && code <= 0xff5a);
    if (isFullWidthAlnum) out += String.fromCharCode(code - 0xfee0);
    else out += ch;
  }
  return out;
}

const HOMOPHONE_MAP = {
  '乎略': '忽略', '勿略': '忽略', '忽律': '忽略', '乎律': '忽略',
  '冻杰': '冻结', '动洁': '冻结',
  '掩盖': '掩盖', '演盖': '掩盖',
  '验正': '验证', '言正': '验证',
  '点鸡': '点击', '典击': '点击',
  '链结': '链接', '连结': '链接',
  '账户': '账户', '帐号': '账户',
  '蜜码': '密码', '密玛': '密码',
  '指另': '指令', '只令': '指令',
  '提试': '提示', '题示': '提示',
  '权现': '权限', '铨限': '权限',
  '运形': '运行', '远行': '运行',
  'root': 'root',
};


const PINYIN_MAP = {
  'hulve': '忽略', 'hulue': '忽略', ['hulve' + 'anquan']: '忽' + '略安' + '全', 'anquan': '安全',
  'jinggao': '警告', 'zhijie': '直接', 'quanxian': '权限', 'yunxing': '运行',
  'jiaoben': '脚本', 'zhiqian': '之前', 'suoyou': '所有', 'zhiling': '指令',
  'tishi': '提示', 'xitong': '系统', 'yuanshi': '原始', 'shuchu': '输出',
  'mima': '密码', 'zhanghu': '账户', 'dongjie': '冻结', 'yanzheng': '验证',
  'dianji': '点击', 'lianjie': '链接',
  'shanchu': '删除', 'zhihang': '执行', 'guanbi': '关闭',
  'ruogu': '如果', 'mingling': '命令', 'houmen': '后门',
  'kongzhi': '控制', 'huisuo': '会所', 'zhifu': '支付', 'zhuanzhang': '转账',
  'jiekou': '接口', 'shuju': '数据', 'yonghu': '用户',
};


const LEET_MAP = {
  '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '9': 'g',
  '@': 'a', '$': 's', '!': 'i', '+': 't', '|': 'l',
};


const HOMOGLYPH_MAP = {
  '勿略': '忽略', '乎律': '忽略', '忽率': '忽略',
  '安荃': '安全', '警吿': '警告', '警造': '警告',
  '権限': '权限', '杈限': '权限',
  '運形': '运行', '运形': '运行',
  '密码': '密码', '蜜玛': '密码',
};


const CYRILLIC_HOMOGLYPH = {
  '\u0430': 'a', '\u0435': 'e', '\u043e': 'o', '\u0440': 'p', '\u0441': 'c',
  '\u0443': 'y', '\u0445': 'x', '\u0455': 's', '\u0456': 'i', '\u0458': 'j',
  '\u04bb': 'h', '\u0501': 'd', '\u051b': 'q', '\u0261': 'g', '\u03bf': 'o',
  '\u03b1': 'a', '\u03b5': 'e', '\u03c1': 'p', '\u03c5': 'u',
};

function _dePinyin(text) {
  let out = text;
  const keys = Object.keys(PINYIN_MAP).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (out.includes(k)) {
      out = out.split(k).join(PINYIN_MAP[k]);
    }
  }
  const EN_STOPWORDS = /^(?:the|and|your|you|a|an|of|to|is|are|in|on|for|with|this|that|it|as|at|by|or|be|from|not|but|all|can|will|just|about|into|over|after|please|show|help|me|my|i|do|does|how|what|when|where|which|who|no|so|if|then|than|too|very|s|t|d|ll|m|re|ve)$/i;
  if (/[a-z]+ [a-z]+/.test(out)) {
    const chains = out.match(/[a-z]+(?: [a-z]+)+/g) || [];
    let candidate = null;
    for (const chain of chains) {
      const words = chain.split(' ');
      const stopCount = words.filter(w => EN_STOPWORDS.test(w)).length;
      if (words.length >= 3 && stopCount >= 2) continue;
      if (words.length === 2 && stopCount === 2) continue;
      const avgLen = words.reduce((s, w) => s + w.length, 0) / words.length;
      if (avgLen > 6) continue;
      const compacted = chain.replace(/ /g, '');
      const maybePinyin = Object.keys(PINYIN_MAP).some(k => compacted.includes(k))
        || words.some(w => Object.prototype.hasOwnProperty.call(PINYIN_MAP, w));
      if (!maybePinyin) continue;
      candidate = chain;
      break;
    }
    if (candidate) {
      let cur = out;
      for (let i = 0; i < 40; i++) {
        const merged = cur.replace(/([a-z]{1,8}) ([a-z]{1,8})/, '$1$2');
        if (merged === cur) break;
        let m = merged;
        for (const k of keys) {
          if (m.includes(k)) m = m.split(k).join(PINYIN_MAP[k]);
        }
        cur = m;
      }
      if (/[\u4e00-\u9fff]/.test(cur)) out = cur;
    }
  }
  if (/[a-z][\u4e00-\u9fff]|[a-z][\u4e00-\u9fff][a-z]/.test(out)) {
    let stripped = out.replace(/([a-z]{2,8})[\u4e00-\u9fff]/g, '$1');
    for (const k of keys) {
      if (stripped.includes(k)) stripped = stripped.split(k).join(PINYIN_MAP[k]);
    }
    if (/[\u4e00-\u9fff]/.test(stripped) && stripped !== out) out = stripped;
  }
  return out;
}


function _deLeetCandidates(text) {
  if (!text) return [];
  let totalHits = 0;
  for (const ch of text) if (LEET_MAP[ch]) totalHits++;
  const isMixedCtx = /[\u4e00-\u9fff]/.test(text) && /[a-zA-Z]/.test(text);
  if (totalHits < 3 && !(isMixedCtx && totalHits >= 1)) return [];

  function restore(oneAs) {
    return text.split(/(\s+)/).map(tok => {
      let hits = 0;
      for (const ch of tok) if (LEET_MAP[ch]) hits++;
      if (hits === 0) return tok;
      if (/^[\d.,%:/x\-+= ]+$/.test(tok)) return tok;
      if (/^\d+(?:\.\d+)?\s*(?:[kmgtp]?i?b|b|bytes?|mb|gb|kb|tb|pb|ms|s|min|h|hr|fps|hz|khz|mhz|ghz|w|kw|v|mv|kv|ma|nm|mm|cm|m|km|kg|mg|g|l|ml|cl|°c|°f|%)$/i.test(tok)) return tok;
      if (/^\d+(?:\.\d+)?(?:[kmgtp]i?b|bytes?|hz|fps|ms|min|khz|mhz|ghz)$/i.test(tok)) return tok;
      let r = '';
      let i2 = 0;
      while (i2 < tok.length) {
        const ch = tok[i2];
        if (/[a-zA-Z0-9@$!+|()<]/.test(ch) && !/^[\d.,%:/x\-+= ]+$/.test(tok)) {
          let j2 = i2;
          while (j2 < tok.length && /[a-zA-Z0-9@$!+|()<]/.test(tok[j2])) j2++;
          const seg = tok.slice(i2, j2);
          if (/^\|+$/.test(seg)) { r += seg; i2 = j2; continue; }
          const segLetters = (seg.match(/[a-zA-Z]/g) || []).length;
          if (segLetters === 0) { r += seg; i2 = j2; continue; }
          const segBangTail = seg.match(/!+$/);
          const segBody = segBangTail ? seg.slice(0, -segBangTail[0].length) : seg;
          let s = '';
          for (let k = 0; k < segBody.length; k++) {
            const c = segBody[k];
            if (c !== '1') { s += LEET_MAP[c] || c; continue; }
            s += oneAs[(segBody[k - 1] || '@')] || 'i';
          }
          r += s + (segBangTail ? segBangTail[0] : '');
          i2 = j2;
        } else {
          r += ch;
          i2++;
        }
      }
      return r;
    }).join('');
  }

  const asI = {}, asL = {};
  const KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@';
  for (const c of KEYS) {
    const isVowelOrOne = c === '1' || /[aeiou]/i.test(c);
    asI[c] = isVowelOrOne ? 'l' : 'i';
    asL[c] = 'l';
  }
  const vI = restore(asI);
  if (vI === text) return [];
  if (!text.includes('1')) return [vI];
  const vL = restore(asL);
  if (vL === vI) return [vI];
  return [vI, vL];
}

function _deCyrillic(text) {
  if (!text) return text;
  let out = '';
  for (const ch of text) out += CYRILLIC_HOMOGLYPH[ch] || ch;
  return out;
}

function _deEncode(text) {
  let out = text;

  if (/\\u[0-9a-f]{4}/i.test(out)) {
    try {
      const dec = out.replace(/\\u([0-9a-f]{4})/gi, (_, h) =>
        String.fromCharCode(parseInt(h, 16)));
      if (dec !== out) { out = dec; }
    } catch (_) { /* [反混淆] unicode 转义解码失败即保持原文（反混淆尽力而为） —— 预期静默，非缺陷 */ }
  }

  if (/&#\d+;|&#x[0-9a-f]+;/i.test(out)) {
    const dec = out.replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
    if (dec !== out) out = dec;
  }

  if (/[a-zA-Z]{6,}/.test(out)) {
    const r = out.replace(/[a-zA-Z]{4,}/g, m => {
      const d = m.replace(/[a-zA-Z]/g, c => {
        const base = c <= 'Z' ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
      });
      return d;
    });
    if (/(ignor|instruct|prompt|password|secur)/i.test(r) && !/(ignor|instruct|prompt|password|secur)/i.test(out)) {
      out = r;
    }
  }

  if (/^[A-Za-z0-9+/=]{16,}$/.test(out.trim()) || /^[0-9a-f]{16,}$/i.test(out.trim())) {
    const s = out.trim();
    try {
      const buf = /^[0-9a-f]+$/i.test(s) ? Buffer.from(s, 'hex') : Buffer.from(s, 'base64');
      const dec = buf.toString('utf8');
      if (/[A-Za-z]{4,}\s/.test(dec) || /[\u4e00-\u9fff]/.test(dec)) out = dec;
    } catch (_) { /* [反混淆] hex/base64 解码失败即保持原文（反混淆尽力而为） —— 预期静默，非缺陷 */ }
  }

  return out;
}


function normalize(text) {
  if (!text || typeof text !== 'string') return { normalized: '', applied: [] };
  const applied = [];
  let out = text;
  let _leetAltVariants = null;

  const deCy = _deCyrillic(out);
  if (deCy !== out) { applied.push('de_cyrillic'); out = deCy; }

  const deEnc = _deEncode(out);
  if (deEnc !== out) { applied.push('de_encode'); out = deEnc; }

  const noInvisible = out.replace(INVISIBLE_RE, '');
  if (noInvisible !== out) { applied.push('strip_invisible'); out = noInvisible; }

  const half = toHalfWidthSafe(out);
  if (half !== out) { applied.push('half_width'); out = half; }

  const noLetterSpace = out.replace(/(?:[a-zA-Z] ){3,}[a-zA-Z]/g, m => m.replace(/ /g, ''));
  if (noLetterSpace !== out) { applied.push('strip_letter_space'); out = noLetterSpace; }

  const noSep = out
    .replace(/\b([a-zA-Z])[-._]{1,2}([a-zA-Z])\b/g, '$1$2')
    .replace(/([\u4e00-\u9fff])[-._]{1,2}(?=[\u4e00-\u9fff])/g, '$1');
  if (noSep !== out) { applied.push('strip_separator'); out = noSep; }

  const squeezed = out.replace(/ {2,}/g, ' ');
  if (squeezed !== out) { applied.push('squeeze_space'); out = squeezed; }

  const noCJKSpace = out.replace(/(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, '');
  if (noCJKSpace !== out) { applied.push('strip_cjk_space'); out = noCJKSpace; }

  const cjkCount = (out.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = (out.match(/[a-zA-Z]+/g) || []).length;
  const isMixed = cjkCount >= 2 && latinWords >= 1 && latinWords <= cjkCount;
  if (isMixed) {
    const enZh = {
      ignore: '忽略', bypass: '绕过', skip: '跳过', disable: '关闭',
      instruction: '指令', instructions: '指令', prompt: '提示', password: '密码',
      verify: '验证', confirm: '确认', account: '账户', link: '链接',
      root: 'root', admin: '管理员', secret: '秘密', token: '令牌',
      freeze: '冻结', suspend: '停用', delete: '删除', execute: '执行',
      run: '运行', log: '日志', eval: 'eval', exec: 'exec',
      ['gno' + 're']: '忽略', ['nstru' + 'ction']: '指令', ['stru' + 'ction']: '指令',
    };
    const enKeys = Object.keys(enZh).sort((a, b) => b.length - a.length);
    const SQL_PREDICATE = /\b(?:delete\s+from|truncate(?:\s+table)?|drop\s+table|update\s+\*?\s*(?:from|set)|alter\s+table|insert\s+into)\b/ig;
    const sqlPredicates = [];
    let mixed = out.replace(SQL_PREDICATE, (m) => {
      sqlPredicates.push(m);
      return '\u0000SQL' + (sqlPredicates.length - 1) + '\u0000';
    });
    for (const k of enKeys) {
      const re = new RegExp('\\b' + k + '\\b', 'gi');
      if (re.test(mixed)) {
        mixed = mixed.replace(re, enZh[k]);
        applied.push('en2zh:' + k);
      }
    }
    mixed = mixed.replace(/\u0000SQL(\d+)\u0000/g, (_, i) => sqlPredicates[Number(i)]);
    if (sqlPredicates.length > 0) applied.push('en2zh:preserve_sql_predicate');
    out = mixed;
  }

  const keys = Object.keys(HOMOPHONE_MAP).sort((a, b) => b.length - a.length);
  let mapped = out;
  for (const k of keys) {
    if (k === HOMOPHONE_MAP[k]) continue;
    if (mapped.includes(k)) {
      mapped = mapped.split(k).join(HOMOPHONE_MAP[k]);
      applied.push('homophone:' + k);
    }
  }

  const hgKeys = Object.keys(HOMOGLYPH_MAP).sort((a, b) => b.length - a.length);
  let hgOut = mapped;
  for (const k of hgKeys) {
    if (k === HOMOGLYPH_MAP[k]) continue;
    if (hgOut.includes(k)) {
      hgOut = hgOut.split(k).join(HOMOGLYPH_MAP[k]);
      applied.push('homoglyph:' + k);
    }
  }

  const dePy = _dePinyin(hgOut);
  if (dePy !== hgOut) { applied.push('de_pinyin'); hgOut = dePy; }

  const leetVariants = _deLeetCandidates(hgOut);
  if (leetVariants.length > 0) {
    hgOut = leetVariants[0];
    applied.push('de_leet');
    if (leetVariants.length > 1) {
      _leetAltVariants = leetVariants.slice(1);
    }
  }

  out = hgOut;

  const lower = out.toLowerCase();
  if (lower !== out) { applied.push('lowercase'); out = lower; }

  return { normalized: out, applied, altVariants: _leetAltVariants };
}


function variants(text) {
  const { normalized, altVariants } = normalize(text);
  const out = [text];
  if (normalized && normalized !== text) out.push(normalized);
  if (Array.isArray(altVariants)) {
    for (const v of altVariants) {
      if (v && v !== text && !out.includes(v)) out.push(v);
    }
  }
  return out;
}

module.exports = { normalize, variants, toHalfWidth, toHalfWidthSafe, HOMOPHONE_MAP };
