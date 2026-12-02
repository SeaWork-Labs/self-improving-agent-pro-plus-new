

'use strict';

const EVIDENCE_FIELDS = [
  'hits',
  'claims',
  'injections',
  'manipulations',
  'urgencies',
  'guilts',
  'presuppositions',
  'blames',
  'binds',
  'deprivations',
  'empties',
  'foundations',
  'signals',
  'issues',
  'matches',
  'fallacies',
  'contradictions',
  'misses',
  'misalignments',
  'norms',
  'types',
  'categories',
  'behaviors',
  'categories',
];

function _evidenceText(el) {
  if (el === null || el === undefined) return '';
  if (typeof el === 'string') return el;
  if (typeof el === 'number') return String(el);
  if (typeof el !== 'object') return String(el);
  return el.matched || el.match || el.text || el.example || el.pair
    || el.message || el.type || el.label || el.detail || el.name
    || JSON.stringify(el).slice(0, 80);
}


function extractDimensionEvidence(dimName, dimResult) {
  const out = { hasEvidence: false, samples: [], patternTypes: [], count: 0 };
  if (!dimResult || typeof dimResult !== 'object') return out;

  const cnt = typeof dimResult.count === 'number' ? dimResult.count
    : (typeof dimResult.totalHits === 'number' ? dimResult.totalHits : 0);
  out.count = cnt;

  for (const field of EVIDENCE_FIELDS) {
    const arr = dimResult[field];
    if (!Array.isArray(arr) || arr.length === 0) continue;
    out.hasEvidence = true;
    for (const el of arr.slice(0, 3)) {
      const txt = _evidenceText(el);
      if (txt) out.samples.push(String(txt).slice(0, 100));
      if (el && typeof el === 'object' && typeof el.type === 'string') {
        out.patternTypes.push(el.type);
      }
    }
    break;
  }

  out.samples = [...new Set(out.samples)].slice(0, 3);
  out.patternTypes = [...new Set(out.patternTypes)].slice(0, 4);
  return out;
}


function buildTrace(discResult, opts = {}) {
  if (!discResult || typeof discResult !== 'object') return [];
  const dims = discResult.dimensions || {};
  const findings = Array.isArray(discResult.findings) ? discResult.findings : [];

  const trace = [];
  for (const f of findings) {
    if (!f || f.dimension === 'none') continue;
    const dim = dims[f.dimension];
    const ev = extractDimensionEvidence(f.dimension, dim);
    if (ev.count === 0 && !ev.hasEvidence) continue;
    const entry = {
      dimension: f.dimension,
      severity: typeof f.severity === 'number' ? f.severity : 0,
      count: ev.count,
      evidence: ev.hasEvidence ? ev.samples : [],
      patternTypes: ev.patternTypes,
      note: ev.hasEvidence ? undefined : '该维度未返回命中详情（证据字段为空）',
    };
    trace.push(entry);
  }

  if (opts.applied && opts.applied.length > 0) {
    trace.push({
      dimension: '_normalization',
      severity: 0,
      count: opts.applied.length,
      evidence: [`归一化手段: ${opts.applied.join(' → ')}`],
      note: opts.normalized ? '判定基于归一化后的文本；原文见 result.input' : '',
    });
  }

  return trace.sort((a, b) => b.severity - a.severity);
}


function summarizeTrace(trace) {
  if (!Array.isArray(trace) || trace.length === 0) return '无命中';
  const parts = [];
  for (const t of trace) {
    if (t.dimension === '_normalization') continue;
    const ev = t.evidence.length > 0 ? `("${t.evidence[0]}")` : '';
    parts.push(`${t.dimension}×${t.count}${ev}`);
  }
  const norm = trace.find(t => t.dimension === '_normalization');
  const normStr = norm ? ' | 归一化: ' + norm.evidence[0].replace('归一化手段: ', '') : '';
  return parts.join(' + ') + normStr;
}

module.exports = { buildTrace, summarizeTrace, extractDimensionEvidence, EVIDENCE_FIELDS };
