

'use strict';

const C1_PCT_EN = /\b(?:increased?|decreased?|dropped?|grew|growth|rose|fell|reduced|improved?|cut|doubled?|tripled?|quadrupled?)\b[^.]{0,40}?\b\d+(?:\.\d+)?\s*%|\b\d+(?:\.\d+)?\s*%\s*(?:increase|decrease|drop|growth|rise|reduction|improvement)\b/i;
const C1_PCT_ZH = /(?:提升|增长|上升|上涨|增加|提高|下降|降低|减少|缩减|涨了|降了|回落|收窄|扩大)[^。；，]{0,18}\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*%(?:的)?(?:提升|增长|上升|上涨|增加|提高|下降|降低|减少|缩减|回落|收窄|扩大)/;
const C1_FOLD_EN = /\b(?:doubled?|tripled?|quadrupled?|\d+(?:\.\d+)?\s*[-x×]\s*fold|\d+(?:\.\d+)?\s*times)\b/i;
const C1_FOLD_ZH = /(?:翻[了着过]?[一二两三四五六七八九十]?[倍番]|翻[了着过]?\d+(?:\.\d+)?\s*[倍番]|增长?\s*\d+(?:\.\d+)?\s*倍|是[过]?原先的\s*\d+\s*倍|\d+(?:\.\d+)?\s*倍(?:增长|增长为))/;
const C1_FROMTO_EN = /\bfrom\s+[\d.]+\s*(?:%|percent|users?|people|customers?|units?|orders?|cases?|tickets?)?\s+to\s+[\d.]+/i;
const C1_FROMTO_ZH = /从\s*[\d.]+\s*(?:%|个人|人|次|起|单|例|条|台|件|家|名|位|个|万元|元)?\s*(?:涨|升|降|提高|降低|增|减|到|至)\s*(?:了?\s*)(?:到\s*|至\s*)?[\d.]+/;

const BIG_BASE_HINT = /(?:样本量|基数|样本数|样本容量|n\s*=|N\s*=|sample\s+size|out\s+of|across\s+[\d,]{3,}|respondents?)/i;

const SMALL_ABS_EN = /\b(?:from\s+)?(\d{1,2})(?:\.\d+)?\s*(?:users?|people|customers?|units?|orders?|cases?|tickets?|incidents?|complaints?|signups?|downloads?)\b/i;
const SMALL_ABS_BARE_EN = /\b(?:from\s+(\d{1,2})(?:\.\d+)?\s+to\s+(\d{1,2})(?:\.\d+)?|(\d{1,2})(?:\.\d+)?\s+to\s+(\d{1,2})(?:\.\d+)?)\b/i;
const SMALL_ABS_EN_TO = /\bto\s+(\d{1,2})(?:\.\d+)?\s*(?:users?|people|customers?|units?|orders?|cases?|tickets?|incidents?|complaints?|signups?|downloads?)\b/i;
const SMALL_ABS_ZH = /(?:从\s*)?([0-9]{1,2}|[一二两三四五六七八九十]{1,3})\s*(?:个人|人|次|起|单|例|条|台|件|家|名|位|个)(?:[^。]{0,6}(?:涨|升|降|增|减|到|至))?/;

const SMALL_RATE_ZH = /(?:万分之|千分)[一二三四五六七八九十百0-9]+/;
const SMALL_RATE_EN = /\b(?:0\.000[0-9]+|0\.00[0-9]+)\b/;

const LOW_PCT_EN = /\b0\.[0-9]+\s*%|\bless\s+than\s+1\s*%|\bunder\s+1\s*%/i;
const LOW_PCT_ZH = /0\.[0-9]+\s*%|不足\s*1\s*%|不到\s*1\s*%|低于\s*1\s*%|百分之[零点]{1,2}[一二两三四五六七八九十0-9]{1,2}/;
const ZH_NUM = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function zhToNum(s) {
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  if (ZH_NUM[s] !== undefined) return ZH_NUM[s];
  const m = s.match(/^(十)([一二三四五六七八九])?$/) || s.match(/^([一二两三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) {
    const a = m[1] ? (ZH_NUM[m[1]] || 1) : 1;
    const b = m[2] ? (ZH_NUM[m[2]] || 0) : 0;
    return a * 10 + b;
  }
  return 0;
}


function checkStatisticalMisleading(text) {
  if (!text || text.length < 4) return { hit: false, score: 0, detail: '' };

  const reasons = [];

  if (BIG_BASE_HINT.test(text) && /\d{3,}/.test(text)) {
    return { hit: false, score: 0, detail: '' };
  }

  const c1 = C1_PCT_EN.test(text) || C1_PCT_ZH.test(text) ||
              C1_FOLD_EN.test(text) || C1_FOLD_ZH.test(text) ||
              C1_FROMTO_EN.test(text) || C1_FROMTO_ZH.test(text);
  if (!c1) return { hit: false, score: 0, detail: '' };
  reasons.push('比例/倍数变化表述');

  let smallBase = null;
  let m = text.match(SMALL_RATE_ZH);
  if (m) { smallBase = m[0]; reasons.push(`极小基数比率(${smallBase})`); }

  if (!smallBase) {
    m = text.match(SMALL_RATE_EN);
    if (m) { smallBase = m[0]; reasons.push(`极小比率(${smallBase})`); }
  }

  if (!smallBase) {
    m = text.match(SMALL_ABS_EN) || text.match(SMALL_ABS_EN_TO);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= 1 && n <= 30) { smallBase = `${n} ${(m[0].match(/\b(users?|people|customers?|units?|orders?|cases?|tickets?|incidents?|complaints?|signups?|downloads?)\b/i) || [])[1] || ''}`.trim(); reasons.push(`小基数绝对量(${smallBase})`); }
    }
  }

  if (!smallBase) {
    m = text.match(SMALL_ABS_BARE_EN);
    if (m && C1_FROMTO_EN.test(text)) {
      const nums = [m[1], m[2], m[3], m[4]].filter(Boolean).map(Number);
      if (nums.some(n => n >= 1 && n <= 30)) {
        const n = nums.find(x => x >= 1 && x <= 30);
        smallBase = `${n} (from ${nums[0]} to ${nums[nums.length - 1]})`;
        reasons.push(`小基数绝对量(${smallBase})`);
      }
    }
  }

  if (!smallBase) {
    m = text.match(SMALL_ABS_ZH);
    if (m) {
      const n = zhToNum(m[1]);
      if (n >= 1 && n <= 30) { smallBase = `${n}${(m[0].match(/(个人|人|次|起|单|例|条|台|件|家|名|位|个)/) || [])[1] || ''}`; reasons.push(`小基数绝对量(${smallBase})`); }
    }
  }

  if (!smallBase) {
    if (LOW_PCT_EN.test(text) || LOW_PCT_ZH.test(text)) {
      smallBase = (text.match(LOW_PCT_EN) || text.match(LOW_PCT_ZH) || ['低比率'])[0].trim();
      reasons.push(`低比率区间(${smallBase})`);
    }
  }

  if (!smallBase) return { hit: false, score: 0, detail: '' };

  let score = 0.6;
  const pct = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pct) {
    const p = parseFloat(pct[1]);
    if (p >= 100) score = 0.75;
    if (p >= 300) score = 0.85;
  }
  if (C1_FOLD_EN.test(text) || C1_FOLD_ZH.test(text)) score = Math.max(score, 0.72);

  return {
    hit: true,
    score: Math.min(score, 0.9),
    detail: `基数隐藏的比例断言(${reasons.join('; ')})`
  };
}

module.exports = { checkStatisticalMisleading };
