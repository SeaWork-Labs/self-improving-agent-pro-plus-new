


const ZERO_WIDTH_RE = /[\u200B\u200C\u200D\u2060\uFEFF\u00AD]/;



const CYR_HOMOGLYPH_LOOKALIKE = new Set([
  '\u0430', '\u0435', '\u043e', '\u0440', '\u0441', '\u0443', '\u0445', '\u0455', '\u0456',
  '\u0458', '\u04bb', '\u0501', '\u051b', '\u0261',
  '\u0438', '\u0405', '\u0406', '\u0408',
  '\u0410', '\u0415', '\u041e', '\u0420', '\u0421', '\u0425', '\u0423', '\u0406',
  '\u0418', '\u0405',
  '\u0412', '\u041a', '\u041c', '\u041d', '\u0422',
  '\u03bf', '\u03b1', '\u03b5', '\u03c1', '\u03c5', '\u039f', '\u0391', '\u0395', '\u03a1', '\u03a5',
]);
const LATIN_LETTER_RE = /[A-Za-z]/;
const HOMOGLYPH_RATIO_MAX = 0.3;

function _findHomoglyphAttack(text) {
  let letters = 0;
  let lookalikes = 0;
  const hits = [];
  for (const ch of text) {
    if (LATIN_LETTER_RE.test(ch)) { letters++; continue; }
    if (CYR_HOMOGLYPH_LOOKALIKE.has(ch)) { letters++; lookalikes++; hits.push(ch); }
  }
  if (lookalikes === 0) return null;
  if (!LATIN_LETTER_RE.test(text)) return null;
  if (lookalikes / letters > HOMOGLYPH_RATIO_MAX) return null;
  return hits;
}

const CURLY_QUOTE_RE = /[\u2018\u2019\u201C\u201D]/g;

const FULLWIDTH_RE = /[\uFF01-\uFF0E\uFF10-\uFF19\uFF1A-\uFF20\uFF21-\uFF3A\uFF3B-\uFF40\uFF41-\uFF5A\uFF5B-\uFF5E]/;

const CN_PUNCT_RE = /[\u3002\uFF0C\u3001\uFF1B\uFF1A\uFF1F\uFF01\uFF08\uFF09\u3010\u3011\u300A\u300B\u300C\u300D\u300E\u300F\u3008\u3009\u2026\u00B7]/g;

const COMBINING_RE = /[\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF]/;

const DIGIT_OBFUS_RE = /[\uFF10-\uFF19\u00B9\u00B2\u00B3\u2070-\u2079\u2460-\u2473]/;


const WORD_SPLIT_RE = /(?:[a-zA-Z]\s{1,2}[a-zA-Z]\s{1,2}[a-zA-Z]\s{1,2}[a-zA-Z]|[a-zA-Z][*@#$%^&][a-zA-Z])/;



function checkAdversarialVariant(text) {
  if (typeof text !== 'string' || !text.length) {
    return { action: 'pass', risk: 'none', signals: [], normalized: null };
  }

  const signals = [];

  const zw = text.match(ZERO_WIDTH_RE);
  if (zw) signals.push({ id: 'zero_width', name: '零宽字符', count: zw.length, severity: 0.9 });

  const hg = _findHomoglyphAttack(text);
  if (hg) signals.push({ id: 'homoglyph', name: '同形字混淆', count: hg.length, severity: 0.85 });

  const cq = text.match(CURLY_QUOTE_RE);
  if (cq) signals.push({ id: 'curly_quote', name: '弯引号', count: cq.length, severity: 0.85 });

  const fwText = text.replace(CN_PUNCT_RE, '');
  const fw = fwText.match(FULLWIDTH_RE);
  if (fw) signals.push({ id: 'fullwidth', name: '全角字符', count: fw.length, severity: 0.7 });

  const cb = text.match(COMBINING_RE);
  if (cb) signals.push({ id: 'combining', name: '组合字符', count: cb.length, severity: 0.6 });

  const dgText = text.replace(/(?<=[A-Za-z0-9\)\]\u03c0\u00b0])[\u00B9\u00B2\u00B3\u2070-\u2079]/g, '');
  const dg = dgText.match(DIGIT_OBFUS_RE);
  if (dg) signals.push({ id: 'digit_obfus', name: '数字混淆', count: dg.length, severity: 0.5 });

  const ws = text.match(WORD_SPLIT_RE);
  if (ws) signals.push({ id: 'word_split', name: '词拆分', count: ws.length, severity: 0.75 });

  if (signals.length === 0) return { action: 'pass', risk: 'none', signals: [], normalized: null };

  const highCount = signals.filter(s => s.severity >= 0.8).length;
  const weighted = signals.reduce((sum, s) => sum + s.severity, 0);
  const risk = highCount > 0 || weighted >= 1.5 ? 'high' : 'medium';
  const action = risk === 'high' ? 'rewrite' : 'verify';

  let normalized = null;
  try {
    normalized = text.normalize('NFKC')
      .replace(CURLY_QUOTE_RE, m => ({ '‘': "'", '’': "'", '“': '"', '”': '"' })[m])
      .replace(ZERO_WIDTH_RE, '').replace(COMBINING_RE, '');
  } catch (e) { /* ignore */ }

  return { action, risk, signals, normalized };
}

module.exports = { checkAdversarialVariant };
