

'use strict';

const { discriminate } = require('./index.js');
const pipelineModule = require('./pipeline.js');
const { detectPedagogicalContent } = require('./pedagogy.js');
const { buildTrace, summarizeTrace } = require('./discrimination-trace.js');
const { normalize } = require('./text-normalizer.js');

function _pedagogyMode(text) {
  return detectPedagogicalContent(text) ? 'pedagogical' : undefined;
}

function _normInfo(text) {
  try {
    const n = normalize(text);
    return (n.normalized && n.normalized !== text)
      ? { normalized: n.normalized, applied: n.applied }
      : { normalized: null, applied: [] };
  } catch (_) { return { normalized: null, applied: [] }; }
}


function _withTrace(result, text) {
  if (!result || typeof result !== 'object') return result;
  try {
    const n = _normInfo(text);
    result.trace = buildTrace(result, n);
    result.traceSummary = summarizeTrace(result.trace);
  } catch (_) { /* 防御性: trace 失败不阻断判定 */ }
  return result;
}

function gate(text, evidence = []) {
  const r = discriminate(text, evidence, _pedagogyMode(text));
  return _withTrace(r, text);
}

function check(text) {
  const result = discriminate(text, [], _pedagogyMode(text));
  const n = _normInfo(text);
  return {
    action: result.gate.action,
    reason: result.gate.reason,
    score: result.overallScore,
    traceSummary: summarizeTrace(buildTrace(result, n)),
  };
}

function pipeline(text, evidence) {
  if (typeof text === 'object' && text !== null) {
    return pipelineModule.runPipeline({ input: text.input || text.text || '', mode: text.mode || 'input' });
  }
  const result = discriminate(text, evidence, _pedagogyMode(text));
  if (result.gate.action === 'block') {
    return _withTrace({ ...result, error: 'gate_blocked', message: `输出被拦截: ${result.gate.reason}` }, text);
  }
  if (result.gate.action === 'rewrite') {
    return _withTrace({ ...result, warning: `需改写: ${result.gate.reason}` }, text);
  }
  return _withTrace(result, text);
}

const { runPipeline, checkInput, checkDraft, checkOutput } = pipelineModule;

module.exports = { gate, check, pipeline, runPipeline, discriminate, checkInput, checkDraft, checkOutput };
