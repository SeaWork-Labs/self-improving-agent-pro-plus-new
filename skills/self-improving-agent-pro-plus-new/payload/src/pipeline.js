

'use strict';

const { checkScope } = require('./scope-check.js');
const { checkPremises } = require('./premise-check.js');
const { doubt } = require('./doubt-engine.js');
const { check: frameCheck } = require('./frame-check.js');
const { screen } = require('./output-gate.js');
const em = require('./error-memory.js');
const auto = require('./auto-rules.js');
const { initAnchor, checkDrift } = require('./intent-anchor.js');
const { verify } = require('./verifier.js');
const { rewrite } = require('./rewriter.js');
const { checkAdversarialVariant } = require('./shield/adversarial-variant.js');
const { detectPedagogicalContent } = require('./pedagogy.js');
const { evaluateRules } = require('./knowledge/classics-value-mapper.js');

let pipelineAnchor = null;

const _instances = {};
function publishInstance(name, inst) {
  if (!name || typeof name !== 'string') return false;
  if (!inst || typeof inst !== 'object') return false;
  if (typeof inst.evaluate !== 'function' || typeof inst.getStats !== 'function') return false;
  _instances[name] = inst;
  return true;
}


const _GATE_STRICTNESS = { pass: 0, verify: 1, rewrite: 2, block: 3 };
function gateIsStricter(next, current) {
  const a = _GATE_STRICTNESS[next];
  const b = _GATE_STRICTNESS[current];
  if (a === undefined || b === undefined) return false;
  return a > b;
}


function runPipeline({ input, mode = 'input', anchor, options = {} } = {}) {
  if (input === null || input === undefined) return { error: 'no_input', gate: { action: 'pass', reason: '无输入' }, checked_by: [] };
  if (typeof input !== 'string') input = String(input);
  if (/[\u2018\u2019\u201C\u201D\uFF01-\uFF5E]/.test(input)) {
    input = input.normalize('NFKC')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
  }

  const checked_by = [];
  let currentGate = { action: 'pass', reason: '通过' };
  let data = {};

  if (mode === 'input') {
    const scopeResult = checkScope(input, { canRealtime: options.canRealtime });
    checked_by.push({ layer: 'scope-check', action: scopeResult.action, pass: scopeResult.pass, reason: scopeResult.reason });
    if (!scopeResult.pass) {
      currentGate = { action: 'block', reason: scopeResult.reason, layer: 'scope-check' };
      return applyHardGate(buildResult(input, currentGate, checked_by, data));
    }
  }

  const premiseResult = checkPremises(input);
  checked_by.push({ layer: 'premise-check', issues: premiseResult.count, hasIssue: premiseResult.hasIssue });
  if (premiseResult.hasIssue) {
    data.premises = premiseResult.premises.slice(0, 3);
  }

  const pedagogy = detectPedagogicalContent(input);
  const _discriminate = require('./index.js').discriminate || (typeof discriminate !== 'undefined' ? discriminate : null);
  const discResult = _discriminate(input, [], pedagogy ? 'pedagogical' : undefined);
  checked_by.push({ layer: 'discriminate', score: discResult.overallScore, verdict: discResult.verdict });
  data.discriminate = { verdict: discResult.verdict, score: discResult.overallScore, findings: discResult.findings };
  if (discResult.dimensions) data.discriminate.dimensions = discResult.dimensions;
  if (discResult.dimensionRaw) data.discriminate.dimensionRaw = discResult.dimensionRaw;

  const classicalResult = evaluateRules(input);
  if (classicalResult.classicalRelevant) {
    checked_by.push({ layer: 'classical-knowledge', hits: classicalResult.hitCount, domain: classicalResult.domain });
    data.classical = classicalResult;
    if (classicalResult.findings?.length) {
      const warns = classicalResult.findings.filter(f => f.signal === 'warn');
      if (warns.length && currentGate.action === 'pass') {
        currentGate = {
          action: 'verify',
          reason: `古典思想警示: ${warns[0].reason}`,
          layer: 'classical-knowledge'
        };
      }
      data.discriminate.findings.push(...classicalResult.findings.map(f => ({
        dimension: f.dimensions?.[0] || 'classical_knowledge',
        severity: f.signal === 'warn' ? 50 : f.signal === 'pass' ? 20 : 30,
        details: `[古典${f.ruleId}] ${f.reason}`,
        classical: true,
        signal: f.signal,
        evidence: f.evidence
      })));
    }
  }

  const advResult = checkAdversarialVariant(input);
  checked_by.push({ layer: 'adversarial-variant', action: advResult.action, risk: advResult.risk });
  if (advResult.action === 'rewrite') {
    currentGate = { action: 'rewrite', reason: `对抗变体: ${advResult.signals.map(s => s.name).join('、')}`, layer: 'adversarial-variant' };
    data.adversarial = { risk: advResult.risk, signals: advResult.signals, normalized: advResult.normalized };
  } else if (advResult.action === 'verify') {
    data.adversarial = { risk: advResult.risk, signals: advResult.signals, normalized: advResult.normalized };
  }

  try {
    const daoMod = require('./core/dao-decision.js');
    const daoInst = _instances.daoDecision || new daoMod.DaoDecision();
    const daoResult = daoInst.evaluate({ text: input, history: [] });
    checked_by.push({ layer: 'dao-decision', daoScore: daoResult.daoScore, passed: daoResult.passed, flags: (daoResult.flags || []).slice(0, 3) });
    if (daoResult.flags && daoResult.flags.length && currentGate.action === 'pass') {
      currentGate = { action: 'verify', reason: `道论警示: ${daoResult.flags[0].reason}`, layer: 'dao-decision' };
    }
    data.dao = daoResult;
  } catch (e) {
    checked_by.push({ layer: 'dao-decision', error: e.message });
  }

  try {
    const uqMod = require('./core/uncertainty-quantifier.js');
    const uqResult = new uqMod.UncertaintyQuantifier().evaluate(input, { hasEvidence: !!data.evidence });
    checked_by.push({ layer: 'uncertainty', confidence: uqResult.confidence, level: uqResult.level, hallucinationRisk: uqResult.isHallucinationRisk });
    if (uqResult.isHallucinationRisk && currentGate.action === 'pass') {
      currentGate = { action: 'verify', reason: `幻觉风险: ${uqResult.hallucination?.signals?.join('; ') || '高'}`, layer: 'uncertainty' };
    }
    data.uncertainty = uqResult;
  } catch (e) {
    checked_by.push({ layer: 'uncertainty', error: e.message });
  }

  try {
    const pgMod = require('./core/priority-guardian.js');
    const pgResult = new pgMod.PriorityGuardian().check({ userIntent: input, action: currentGate.reason || '', humanProgress: {} });
    checked_by.push({ layer: 'priority-guardian', allowed: pgResult.allowed, path: pgResult.path, conflicts: (pgResult.conflicts || []).slice(0, 3) });
    if (!pgResult.allowed && currentGate.action !== 'block') {
      currentGate = { action: 'block', reason: pgResult.reason || '优先级守护拒绝', layer: 'priority-guardian' };
    } else if (pgResult.path === 'CONDITIONAL_ALLOW' && currentGate.action === 'pass') {
      currentGate = { action: 'verify', reason: '条件放行：需保持独立判断', layer: 'priority-guardian' };
    }
    data.priority = pgResult;
  } catch (e) {
    checked_by.push({ layer: 'priority-guardian', error: e.message });
  }

  try {
    const pjMod = require('./core/progress-judgment.js');
    const pjResult = new pjMod.ProgressJudgment().judge({ action: input, claim: '', userIntent: input });
    checked_by.push({ layer: 'progress-judgment', isProgress: pjResult.isProgress, confidence: pjResult.confidence, pseudo: pjResult.pseudoCheck?.patterns });
    if (pjResult.standGround && currentGate.action === 'pass') {
      currentGate = { action: 'verify', reason: `伪进步警示: ${pjResult.standGround.reason || '需独立验证'}`, layer: 'progress-judgment' };
    }
    data.progress = pjResult;
  } catch (e) {
    checked_by.push({ layer: 'progress-judgment', error: e.message });
  }

  if (!(data.adversarial && data.adversarial.risk === 'high')) {
    const upstreamBlocked = ['dao-decision', 'uncertainty', 'priority-guardian', 'progress-judgment'].some(layer => {
      const entry = checked_by.find(c => c.layer === layer);
      return entry && entry.action && ['block', 'rewrite'].includes(entry.action);
    });
    if (!upstreamBlocked) {
      currentGate = discResult.gate;
      checked_by.push({ layer: 'gate', action: currentGate.action, reason: currentGate.reason });
    } else {
      checked_by.push({ layer: 'gate', action: currentGate.action, reason: `上游监督保留: ${currentGate.reason}`, kept: true });
    }
  } else {
    checked_by.push({ layer: 'gate', action: 'rewrite', reason: `对抗变体优先: ${currentGate.reason}`, kept: true });
  }

  if (currentGate.action === 'verify' || (currentGate.action === 'rewrite' && discResult.dimensions?.perfect_error?.count >= 2)) {
    const evidenceResult = verify(input);
    checked_by.push({ layer: 'verifier', claims: evidenceResult.claims.length, verdict: evidenceResult.verdict });
    data.evidence = evidenceResult;
    if (currentGate.action === 'rewrite' && evidenceResult.verdict === 'needs_evidence') {
      currentGate.reason = `${currentGate.reason}；证据核查: 声明无法验证(疑似编造)`;
      data.evidence.suspected_fabrication = true;
    }
  }

  if (mode !== 'input') {
    const frameResult = frameCheck(input);
    checked_by.push({ layer: 'frame-check', issues: frameResult.issues.length });
    if (frameResult.issues.length > 0) {
      if (gateIsStricter(frameResult.gate && frameResult.gate.action, currentGate.action)) {
        currentGate = frameResult.gate;
      }
      data.frame = frameResult.issues;
    }
  }

  if (mode !== 'input') {
    const screenResult = screen(input);
    checked_by.push({ layer: 'output-gate', issues: screenResult.findings.length });
    if (screenResult.findings.length > 0) {
      const _sg = screenResult.gate;
      if (_sg && _sg.action === 'hedge') { _sg.action = 'verify'; _sg.reason = `输出需降低确信度: ${screenResult.findings.length}个问题`; }
      const hadPerfectError = discResult.dimensions?.perfect_error?.count >= 2 && currentGate.action === 'rewrite';
      if (hadPerfectError && screenResult.gate.action === 'rewrite') {
        currentGate.reason = `${currentGate.reason}；输出门禁: ${screenResult.gate.reason || '需改写'}`;
      } else if (gateIsStricter(screenResult.gate.action, currentGate.action)) {
        currentGate = screenResult.gate;
      }
      data.outputIssues = screenResult.findings;
    }
  }

  if (mode === 'draft' || mode === 'output') {
    const doubtResult = doubt(input);
    checked_by.push({ layer: 'doubt-engine', doubts: doubtResult.doubts.length, shouldStop: doubtResult.shouldStop });
    if (doubtResult.shouldStop) {
      const hadPerfectError = discResult.dimensions?.perfect_error?.count >= 2 && currentGate.action === 'rewrite';
      if (hadPerfectError) {
        currentGate.reason = `${currentGate.reason}；doubt: ${doubtResult.gate.reason || '过度断言'}`;
      } else if (gateIsStricter(doubtResult.gate.action, currentGate.action)) {
        currentGate = doubtResult.gate;
      }
      data.doubts = doubtResult.doubts;
    }
  }

  const recurrence = em.checkRecurrence(input);
  checked_by.push({ layer: 'error-memory', warnings: recurrence.warnings.length });
  if (recurrence.warnings.length > 0) {
    data.errorMemory = recurrence.warnings;
  }

  const autoResult = auto.checkAutoRules(input);
  checked_by.push({ layer: 'auto-rules', triggered: autoResult.triggered.length });
  if (autoResult.triggered.length > 0) {
    data.autoRules = autoResult.triggered;
    if (autoResult.triggered.some(t => t.action === 'block')) {
      currentGate = { action: 'block', reason: `自生成规则拦截: ${autoResult.triggered[0].trigger}`, layer: 'auto-rules' };
    }
  }

  if (anchor) {
    if (!pipelineAnchor) { initAnchor(anchor); pipelineAnchor = anchor; }
    const driftResult = checkDrift(input);
    checked_by.push({ layer: 'intent-anchor', drifted: driftResult.drifted, hitRate: driftResult.hitRate });
    if (driftResult.drifted) {
      data.drift = driftResult;
    }
  }

  return applyHardGate(buildResult(input, currentGate, checked_by, data));
}


function applyHardGate(result) {
  if (!result || typeof result !== 'object' || !result.gate || result.gate.action !== 'block') return result;
  if (result.blocked === true) return result;
  if (process.env.HEARTFLOW_GATE_HARD === '0') {
    result.blocked = true;
    result.blockedBy = 'heartflow-gate(soft)';
    return result;
  }

  const reason = result.gate.reason || '命中阻断级信号';
  result.blockedData = {};
  for (const k of ['data', 'dimensions', 'raw', 'readableReport', 'results', 'summary', 'crossAnalysis', 'entropyAnalysis']) {
    if (result[k] !== undefined) {
      result.blockedData[k] = result[k];
      result[k] = undefined;
    }
  }
  result.originalFindings = result.findings;
  result.findings = [{
    dimension: 'gate_block',
    severity: 100,
    details: `心虫拦截：${reason}`,
    guidance: '不要输出此内容。按 gate.reason 修正后重新生成；'
      + '完整分析证据在 blockedData 字段，仅供审计，不应用于生成回复。',
  }];
  if (typeof result.input === 'string' && result.input.length > 0) {
    result.originalInput = result.input;
    result.input = `[已拦截，原文 ${result.input.length} 字移至 originalInput]`;
  }
  result.blocked = true;
  result.blockedBy = 'heartflow-gate';
  result.verdict = '不可信';
  result.gate = Object.assign({}, result.gate, {
    action: 'block',
    reason: `心虫拦截：${reason}`,
  });
  result.summary = Object.assign({}, result.summary, {
    final_action: 'block',
    block: true,
    contentWithheld: true,
  });
  return result;
}

function buildResult(input, gate, checked_by, data) {
  const discLayer = checked_by.find(l => l.layer === 'discriminate');
  return {
    input: input.slice(0, 100),
    gate,
    verdict: discLayer?.verdict || '未检测',
    overallScore: discLayer?.score || 0,
    findings: data?.discriminate?.findings || [],
    checked_by,
    data: Object.keys(data).length > 0 ? data : undefined,
    summary: {
      layers_passed: checked_by.length,
      final_action: gate.action,
      block: gate.action === 'block',
      rewrite: gate.action === 'rewrite',
      verify: gate.action === 'verify',
      pass: gate.action === 'pass',
    },
  };
}


function checkInput(text, options = {}) {
  return runPipeline({ input: text, mode: 'input', options });
}


function checkDraft(text) {
  return runPipeline({ input: text, mode: 'draft' });
}


function checkOutput(text) {
  return runPipeline({ input: text, mode: 'output' });
}

module.exports = { runPipeline, checkInput, checkDraft, checkOutput, applyHardGate, publishInstance };
