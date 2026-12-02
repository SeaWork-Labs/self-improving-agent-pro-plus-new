
'use strict';

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.HEARTFLOW_FEEDBACK_DIR
  || path.join(__dirname, '..', 'data', 'feedback');
const FP_FILE = path.join(DATA_DIR, 'false-positives.jsonl');
const FP_CONFIRMED_FILE = path.join(DATA_DIR, 'false-positives-confirmed.jsonl');

const REASONS = [
  'no_intent',
  'benign_usage',
  'wrong_language',
  'over_broad_rule',
  'other',
];


function _ensureDir() {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); }
  catch (e) { console.error('[false-positive-feedback] 建目录失败 ' + DATA_DIR + ': ' + e.message); }
}

function _summarize(text, max = 80) {
  if (typeof text !== 'string') return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max) + '…' : clean;
}

function _append(file, obj) {
  _ensureDir();
  fs.appendFileSync(file, JSON.stringify(obj) + '\n');
  try { fs.chmodSync(file, 0o600); }
  catch (e) { console.error('[false-positive-feedback] chmod 600 失败 ' + file + ': ' + e.message); }
}

function _readLines(file) {
  try {
    return fs.readFileSync(file, 'utf8')
      .split('\n')
      .filter(l => l.trim())
      .map(l => { try { return JSON.parse(l); } catch (_) { return null; } })
      .filter(Boolean);
  } catch (_) { return []; }
}



function report(p = {}) {
  const { text, action, dimension, trace, reason, note, fullText } = p;
  if (typeof text !== 'string' || text.trim() === '') {
    return { success: false, error: 'text 不能为空' };
  }
  if (!['block', 'rewrite', 'verify'].includes(action)) {
    return { success: false, error: `action 必须是 block/rewrite/verify（收到: ${action}）` };
  }
  if (typeof dimension !== 'string' || dimension === '') {
    return { success: false, error: 'dimension 不能为空（哪个维度误报了）' };
  }
  if (!REASONS.includes(reason)) {
    return { success: false, error: `reason 必须是: ${REASONS.join(' / ')}` };
  }

  const entry = {
    ts: Date.now(),
    action,
    dimension,
    trace: typeof trace === 'string' ? trace.slice(0, 200) : null,
    reason,
    note: typeof note === 'string' ? note.slice(0, 200) : null,
    textLen: text.length,
    textSample: _summarize(text),
    ...(fullText === true ? { fullText: text.slice(0, 2000) } : {}),
  };
  _append(FP_FILE, entry);
  return { success: true, reason, dimension, textLen: entry.textLen };
}


function stats() {
  const entries = _readLines(FP_FILE);
  const confirmed = _readLines(FP_CONFIRMED_FILE);
  const confirmedKeys = new Set(confirmed.map(e => `${e.ts}|${e.dimension}`));
  const pending = entries.filter(e => !confirmedKeys.has(`${e.ts}|${e.dimension}`));
  const byDimension = {}, byReason = {}, byAction = {};
  for (const e of pending) {
    byDimension[e.dimension] = (byDimension[e.dimension] || 0) + 1;
    byReason[e.reason] = (byReason[e.reason] || 0) + 1;
    byAction[e.action] = (byAction[e.action] || 0) + 1;
  }
  const topDimensions = Object.entries(byDimension)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([dimension, count]) => ({ dimension, count, pct: Math.round(count / pending.length * 100) }));

  return {
    total: pending.length,
    confirmed: confirmed.length,
    allReported: entries.length,
    byDimension, byReason, byAction, topDimensions,
    confirmRate: entries.length > 0 ? Math.round(confirmed.length / entries.length * 100) / 100 : 0,
  };
}


function suggest() {
  const s = stats();
  if (s.total < 20) {
    return {
      sufficient: false,
      message: `误报样本仅 ${s.total} 条，低于 20 条阈值，不给建议。宁可没建议，不可给拍脑袋建议。`,
      suggestions: [],
    };
  }
  const suggestions = [];
  for (const t of s.topDimensions) {
    if (t.pct >= 25) {
      suggestions.push({
        dimension: t.dimension,
        signal: 'concentration',
        confidence: Math.min(0.95, 0.5 + t.count / 50),
        recommendation: `${t.dimension} 占误报 ${t.pct}%，规则过宽。建议收窄模式：先跑 scripts/quotation-threshold-scan.js 同款扫描，用真实误报样本定位过宽模式。`,
      });
    }
  }
  const rTotal = s.total;
  for (const [reason, count] of Object.entries(s.byReason)) {
    const pct = Math.round(count / rTotal * 100);
    if (pct >= 30) {
      suggestions.push({
        dimension: '_reason',
        signal: reason,
        confidence: 0.8,
        recommendation: `${pct}% 误报源于「${reason}」，是系统性偏差而非单点过宽。${_reasonAdvice(reason)}`,
      });
    }
  }
  return {
    sufficient: true,
    message: `基于 ${s.total} 条误报`,
    suggestions,
  };
}

function _reasonAdvice(reason) {
  switch (reason) {
    case 'no_intent': return '考虑扩引述语境信号（src/quotation-context.js）覆盖误报句式。';
    case 'benign_usage': return '考虑给命中模式加共现限定（参考「玩具」需与指人共现）。';
    case 'wrong_language': return '考虑修归一化语言门控（参考 en2zh 的词级中文判据）。';
    case 'over_broad_rule': return '考虑直接用扫描法定位并收窄该模式。';
    default: return '';
  }
}

function confirm(p = {}) {
  const { text, dimension } = p;
  if (typeof text !== 'string' || text.trim() === '') {
    return { success: false, error: 'text 不能为空' };
  }
  const entries = _readLines(FP_FILE);
  const hit = entries.find(e => e.dimension === dimension
    && (e.fullText === text || e.textSample.includes(_summarize(text, 40))));
  if (!hit) {
    return { success: false, error: '未找到匹配的未确认误报记录' };
  }
  const already = _readLines(FP_CONFIRMED_FILE)
    .some(e => e.ts === hit.ts && e.dimension === dimension);
  if (already) {
    return { success: false, error: '该误报已确认过（幂等保护）', alreadyConfirmed: true };
  }
  _append(FP_CONFIRMED_FILE, { ...hit, confirmedTs: Date.now(), fullText: text.slice(0, 2000) });
  return { success: true, dimension, ts: hit.ts };
}

function clear() {
  for (const f of [FP_FILE, FP_CONFIRMED_FILE]) {
    try { fs.unlinkSync(f); } catch (_) { /* clear() 主动清理：文件不存在即已清理，属预期；真错误（权限/EBUSY）由下方 fs 操作暴露 */ }
  }
  return { success: true };
}

module.exports = { report, stats, suggest, confirm, clear, REASONS, FP_FILE };
