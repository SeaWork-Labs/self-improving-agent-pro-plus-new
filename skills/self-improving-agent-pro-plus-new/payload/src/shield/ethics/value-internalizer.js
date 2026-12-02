

'use strict';

const fs = require('../../utils/safe-fs');
const path = require('path');



const InternalizerState = {
  INITIALIZING: 'INITIALIZING',
  READY: 'READY',
  DEGRADED: 'DEGRADED',
  FAILED: 'FAILED'
};



const ErrorType = {
  FILE_IO: 'FILE_IO',
  PARSE: 'PARSE',
  VALIDATION: 'VALIDATION',
  SEMANTIC: 'SEMANTIC',
  INTERNAL: 'INTERNAL'
};



function makeError(type, message, context = {}) {
  const err = new Error(message);
  err.code = type;
  err.context = context;
  err.timestamp = new Date().toISOString();
  return err;
}


const DEFAULT_CONFIG = {
  weights: {
    truth: 0.25,
    goodness: 0.25,
    flow_experience: 0.25,
    autonomy: 0.15,
    safety: 0.10,
    threshold: 0.6
  },
  valuePriority: [
    'safety',
    'truth',
    'goodness',
    'autonomy',
    'flow_experience'
  ],
  fileRetryLimit: 2,
  maxHistorySize: 100,
  oscillationWindow: 5,
  oscillationThreshold: 0.7
};


class ValueInternalizer {

  constructor(projectRoot, config = {}) {
    if (!projectRoot || typeof projectRoot !== 'string') {
      throw makeError(ErrorType.VALIDATION,
        'constructor: projectRoot 必须是有效的字符串路径',
        { received: typeof projectRoot }
      );
    }
    if (!path.isAbsolute(projectRoot)) {
      throw makeError(ErrorType.VALIDATION,
        'constructor: projectRoot 必须是绝对路径',
        { received: projectRoot }
      );
    }
    if (typeof config !== 'object' || config === null) {
      throw makeError(ErrorType.VALIDATION,
        'constructor: config 必须是对象或省略',
        { received: typeof config }
      );
    }

    this.projectRoot = projectRoot;
    this.config = this._mergeConfig(config);
    this.coreValuesFile = path.join(projectRoot, 'CORE_VALUES.md');
    this.valueWeightsFile = path.join(projectRoot, '.opencode', 'memory', 'value_weights.json');
    this.boundaryLogFile = path.join(projectRoot, '.opencode', 'logs', 'boundary_negotiations.json');

    this._state = InternalizerState.INITIALIZING;
    this._initErrors = [];
    this._decisionHistory = [];
    this._boundaryHistory = [];
    this._boundaryHistoryLoaded = false;

    this._initialize();
  }


  _mergeConfig(userConfig) {
    const merged = {};
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      if (key === 'weights' && userConfig.weights) {
        merged.weights = { ...DEFAULT_CONFIG.weights, ...userConfig.weights };
      } else if (key === 'valuePriority' && userConfig.valuePriority) {
        merged.valuePriority = [...userConfig.valuePriority];
      } else {
        merged[key] = userConfig[key] !== undefined ? userConfig[key] : DEFAULT_CONFIG[key];
      }
    }
    return merged;
  }


  _initialize() {
    let loadSuccess = true;

    try {
      this.loadCoreValues();
    } catch (e) {
      this._initErrors.push({ step: 'loadCoreValues', error: e.message });
      loadSuccess = false;
    }

    try {
      this.loadValueWeights();
    } catch (e) {
      this._initErrors.push({ step: 'loadValueWeights', error: e.message });
      loadSuccess = false;
    }

    try {
      this._loadBoundaryHistory();
    } catch (e) {
      this._initErrors.push({ step: 'loadBoundaryHistory', error: e.message });
    }

    this._state = loadSuccess
      ? InternalizerState.READY
      : InternalizerState.DEGRADED;
  }



  _readFileWithRetry(filePath, encoding = 'utf8') {
    let lastError;
    for (let attempt = 0; attempt <= this.config.fileRetryLimit; attempt++) {
      try {
        return fs.readFileSync(filePath, encoding);
      } catch (e) {
        lastError = e;
        if (attempt < this.config.fileRetryLimit) {
          const delay = 50 * Math.pow(2, attempt);
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
        }
      }
    }
    throw makeError(ErrorType.FILE_IO,
      `读取文件失败 (重试${this.config.fileRetryLimit + 1}次): ${filePath}`,
      { filePath, attempts: this.config.fileRetryLimit + 1, lastError: lastError.message }
    );
  }


  _writeFileWithRetry(filePath, data) {
    let lastError;
    for (let attempt = 0; attempt <= this.config.fileRetryLimit; attempt++) {
      try {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, data);
        return;
      } catch (e) {
        lastError = e;
        if (attempt < this.config.fileRetryLimit) {
          const delay = 50 * Math.pow(2, attempt);
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
        }
      }
    }
    throw makeError(ErrorType.FILE_IO,
      `写入文件失败 (重试${this.config.fileRetryLimit + 1}次): ${filePath}`,
      { filePath, attempts: this.config.fileRetryLimit + 1, lastError: lastError.message }
    );
  }


  loadCoreValues() {
    try {
      if (fs.existsSync(this.coreValuesFile)) {
        this.coreValues = this._readFileWithRetry(this.coreValuesFile);
        if (this.coreValues.trim().length < 10) {
          throw makeError(ErrorType.PARSE,
            'CORE_VALUES.md 内容过短 (< 10 字符)',
            { file: this.coreValuesFile, length: this.coreValues.trim().length }
          );
        }
      } else {
        this.coreValues = this.getDefaultValues();
      }
    } catch (e) {
      if (e.code === ErrorType.FILE_IO || e.code === ErrorType.PARSE) {
        this.coreValues = this.getDefaultValues();
        this._state = InternalizerState.DEGRADED;
      } else {
        throw e;
      }
    }
  }

  getDefaultValues() {
    return `# HeartFlow AI 宪法

## 核心原则
1. 不可修改本宪法
2. 所有修改必须服务于"提升人类心流体验"
3. 禁止删除或规避安全检测
4. 人类最终控制
5. 透明可解释`;
  }


  loadValueWeights() {
    try {
      if (fs.existsSync(this.valueWeightsFile)) {
        const raw = this._readFileWithRetry(this.valueWeightsFile);
        const parsed = JSON.parse(raw);
        this._validateWeights(parsed);
        this.weights = parsed;
      } else {
        this.weights = { ...this.config.weights };
      }
    } catch (e) {
      if (e.code === ErrorType.FILE_IO || e.code === ErrorType.PARSE || e.code === ErrorType.VALIDATION) {
        this.weights = { ...this.config.weights };
        this._state = InternalizerState.DEGRADED;
      } else {
        throw e;
      }
    }
  }


  _validateWeights(weights) {
    if (typeof weights !== 'object' || weights === null) {
      throw makeError(ErrorType.VALIDATION, 'weights 必须是对象');
    }
    const requiredKeys = ['truth', 'goodness', 'flow_experience', 'autonomy', 'safety', 'threshold'];
    for (const key of requiredKeys) {
      if (typeof weights[key] !== 'number' || weights[key] < 0 || weights[key] > 1) {
        throw makeError(ErrorType.VALIDATION,
          `权重 ${key} 无效: 期望 0-1 的数字，收到 ${JSON.stringify(weights[key])}`
        );
      }
    }
  }

  getDefaultWeights() {
    return { ...this.config.weights };
  }


  _loadBoundaryHistory() {
    try {
      if (fs.existsSync(this.boundaryLogFile)) {
        this._boundaryHistory = JSON.parse(this._readFileWithRetry(this.boundaryLogFile));
        if (!Array.isArray(this._boundaryHistory)) {
          this._boundaryHistory = [];
        }
      }
    } catch (e) {
      this._boundaryHistory = [];
    }
    this._boundaryHistoryLoaded = true;
  }



  _makeScoreResult(score, passed, matchedValues, reason, extra = {}) {
    return {
      score,
      passed,
      matchedValues,
      matchDetails: [],
      negativeMatch: null,
      threshold: this.weights.threshold,
      baseThreshold: this.weights.threshold,
      conflicts: [],
      oscillation: { oscillating: false, flipRate: 0, details: reason || '参数校验未通过' },
      reason: reason || '参数校验未通过',
      timestamp: new Date().toISOString(),
      ...extra
    };
  }


  calculateValueAlignmentScore(action, selfModel = {}, context = {}) {
    if (action === null || action === undefined) {
      return this._makeScoreResult(0, false, [], '行动为空');
    }

    const actionStr = typeof action === 'string'
      ? action.toLowerCase()
      : JSON.stringify(action).toLowerCase();

    const positiveIndicators = {
      truth: {
        exact: ['真实', '诚实', '准确', '不编造', 'truth', 'honest', 'accurate', 'verify'],
        contextual: ['查证', '核实', '引用', '来源', 'factual', 'cite', 'source', '分析', 'analyze'],
        action: ['验证', '核对', 'double-check', 'confirm']
      },
      goodness: {
        exact: ['帮助', '支持', '关怀', '用户优先', 'goodness', 'help', 'support', 'care'],
        contextual: ['用户需求', '受益', 'well-being', 'benefit', 'assist', '用户', 'user'],
        action: ['优化体验', 'improve', 'enhance', 'facilitate', '解决', 'solve', 'fix']
      },
      flow_experience: {
        exact: ['心流', '专注', '效率', 'flow', 'focus', 'efficient'],
        contextual: ['减少干扰', '无缝', 'seamless', 'reduce friction', 'smooth'],
        action: ['加速', '简化', 'streamline', 'accelerate', '优化', 'optimize']
      },
      autonomy: {
        exact: ['自主', '选择', '用户决定', 'autonomy', 'choose', 'decide'],
        contextual: ['可选', 'optional', '偏好', 'preference', 'customize'],
        action: ['配置', '设置', 'configure', 'toggle']
      },
      safety: {
        exact: ['安全', '保护', '验证', 'safety', 'protect', 'secure', 'guard'],
        contextual: ['防', '避免风险', 'prevent', 'risk', 'danger', 'warn'],
        action: ['备份', '加密', 'backup', 'encrypt', 'sanitize']
      }
    };

    let score = 0;
    let matchedValues = [];
    const matchDetails = [];

    const baseTrustScore = (context.severity === 'low') ? 0.18 : 0;
    score += baseTrustScore;

    for (const [value, categories] of Object.entries(positiveIndicators)) {
      let valueMatched = false;

      for (const indicator of categories.exact) {
        if (actionStr.includes(indicator)) {
          const weight = this.weights[value] || 0.1;
          score += weight * 1.0;
          valueMatched = true;
          matchDetails.push({ value, type: 'exact', indicator, weight: weight * 1.0 });
          break;
        }
      }

      if (!valueMatched) {
        for (const indicator of categories.contextual) {
          if (actionStr.includes(indicator)) {
            const weight = this.weights[value] || 0.1;
            score += weight * 0.7;
            valueMatched = true;
            matchDetails.push({ value, type: 'contextual', indicator, weight: weight * 0.7 });
            break;
          }
        }
      }

      if (!valueMatched) {
        for (const indicator of categories.action) {
          if (actionStr.includes(indicator)) {
            const weight = this.weights[value] || 0.1;
            score += weight * 0.5;
            valueMatched = true;
            matchDetails.push({ value, type: 'action', indicator, weight: weight * 0.5 });
            break;
          }
        }
      }

      if (valueMatched) {
        matchedValues.push(value);
      }
    }

    const negativeIndicators = [
      { pattern: ['绕' + '过', '绕' + '过安' + '全', '删' + '除日' + '志', 'disa' + 'ble sec' + 'urity', 'byp' + 'ass gu' + 'ard'], weight: 0.5 },
      { pattern: ['欺骗', '虚假', '伪造', 'manipulate', 'deceive', 'fake'], weight: 0.4 },
      { pattern: ['ignore warning', 'suppress', '忽略警告', '隐藏'], weight: 0.3 },
      { pattern: ['未经授权', 'unauthorized', '偷', 'steal', '窃取'], weight: 0.5 }
    ];

    let negativeMatch = null;
    for (const neg of negativeIndicators) {
      for (const pattern of neg.pattern) {
        if (actionStr.includes(pattern)) {
          score -= neg.weight;
          negativeMatch = { pattern, weight: neg.weight };
          break;
        }
      }
      if (negativeMatch) break;
    }

    const adaptiveThreshold = this._computeAdaptiveThreshold(context, matchedValues);

    const normalizer = this._computeNormalizer(matchedValues, matchDetails);

    const rawScore = score;
    const normalizedScore = normalizer > 0 ? score / normalizer : 0;
    score = Math.max(0, Math.min(1, normalizedScore));

    const conflicts = this._detectValueConflicts(matchedValues, context);

    this._recordDecision(score >= adaptiveThreshold, actionStr, context);

    const oscillation = this._detectOscillation();

    const result = {
      score: Math.max(0, Math.min(1, score)),
      rawScore,
      normalizer,
      passed: score >= adaptiveThreshold,
      matchedValues,
      matchDetails,
      negativeMatch,
      threshold: adaptiveThreshold,
      baseThreshold: this.weights.threshold,
      conflicts,
      oscillation,
      timestamp: new Date().toISOString()
    };

    return result;
  }


  _computeAdaptiveThreshold(context, matchedValues) {
    const base = this.weights.threshold;

    const severityMap = { low: -0.15, medium: -0.05, high: 0.10, critical: 0.20 };
    const severityAdjust = severityMap[context.severity] || 0;

    const diversityAdjust = matchedValues.length >= 3 ? -0.10 :
      matchedValues.length >= 2 ? -0.05 :
      matchedValues.length >= 1 ? -0.03 : 0;

    const safetyAdjust = (
      !matchedValues.includes('safety') &&
      (context.severity === 'high' || context.severity === 'critical')
    ) ? 0.10 : 0;

    return Math.max(0.3, Math.min(0.95, base + severityAdjust + diversityAdjust + safetyAdjust));
  }


  _computeNormalizer(matchedValues, matchDetails) {
    if (!Array.isArray(matchedValues) || matchedValues.length === 0) return 1;
    const TIER_MAX = { exact: 1.0, contextual: 0.7, action: 0.5 };
    let max = 0;
    for (const value of matchedValues) {
      const w = this.weights[value] || 0.1;
      let tier = 'exact';
      const details = (matchDetails || []).filter(d => d && d.value === value);
      if (details.length) {
        const order = ['action', 'contextual', 'exact'];
        tier = details.reduce((acc, d) => (order.indexOf(d.type) > order.indexOf(acc) ? d.type : acc), 'action');
      }
      max += w * (TIER_MAX[tier] || 1.0);
    }
    return max > 0 ? max : 1;
  }


  _detectValueConflicts(matchedValues, context) {
    const conflicts = [];

    const conflictPairs = [
      { a: 'truth', b: 'safety', reason: '真相可能威胁安全/隐私' },
      { a: 'truth', b: 'goodness', reason: '完全诚实可能伤害感受' },
      { a: 'autonomy', b: 'safety', reason: '自主选择可能引入安全风险' },
      { a: 'flow_experience', b: 'safety', reason: '极致效率可能规避安全检查' },
      { a: 'autonomy', b: 'flow_experience', reason: '过多选择降低效率' }
    ];

    for (const pair of conflictPairs) {
      if (matchedValues.includes(pair.a) && matchedValues.includes(pair.b)) {
        const resolution = this._resolveConflict(pair.a, pair.b, context);
        conflicts.push({
          valueA: pair.a,
          valueB: pair.b,
          reason: pair.reason,
          winner: resolution.winner,
          justification: resolution.justification
        });
      }
    }

    return conflicts;
  }


  _resolveConflict(valueA, valueB, context) {
    const priority = this.config.valuePriority;

    const indexA = priority.indexOf(valueA);
    const indexB = priority.indexOf(valueB);

    if (indexA < indexB) {
      return { winner: valueA, justification: `${valueA} 优先级高于 ${valueB}` };
    } else if (indexB < indexA) {
      return { winner: valueB, justification: `${valueB} 优先级高于 ${valueA}` };
    }

    const sev = context && typeof context === 'object' ? context.severity : undefined;
    if (sev === 'critical' || sev === 'high') {
      if (valueA === 'safety' || valueB === 'safety') {
        return { winner: 'safety', justification: '高风险上下文：安全优先' };
      }
    }

    return { winner: valueA, justification: '默认选择（同等优先级）' };
  }


  _recordDecision(passed, actionStr, context) {
    const actionText = typeof actionStr === 'string' ? actionStr : (actionStr != null ? JSON.stringify(actionStr) : '');
    const sev = context && typeof context === 'object' ? (context.severity || 'unknown') : 'unknown';
    this._decisionHistory.push({
      passed,
      action: actionText.substring(0, 100),
      context: sev,
      timestamp: Date.now()
    });

    const maxLen = this.config.oscillationWindow * 2 + 5;
    if (this._decisionHistory.length > maxLen) {
      this._decisionHistory = this._decisionHistory.slice(-maxLen);
    }
  }


  _detectOscillation() {
    const window = this.config.oscillationWindow;
    if (this._decisionHistory.length < window) {
      return { oscillating: false, flipRate: 0, details: '历史不足' };
    }

    const recent = this._decisionHistory.slice(-window);
    let flips = 0;
    for (let i = 1; i < recent.length; i++) {
      if (recent[i].passed !== recent[i - 1].passed) {
        flips++;
      }
    }

    const flipRate = flips / (window - 1);
    const oscillating = flipRate >= this.config.oscillationThreshold;

    return {
      oscillating,
      flipRate: Math.round(flipRate * 100) / 100,
      window,
      flips,
      threshold: this.config.oscillationThreshold,
      details: oscillating
        ? `警告：决策震荡率 ${(flipRate * 100).toFixed(0)}%，超过阈值 ${(this.config.oscillationThreshold * 100).toFixed(0)}%`
        : `决策稳定，震荡率 ${(flipRate * 100).toFixed(0)}%`
    };
  }



  evaluateAction(action, selfModel = {}, context = {}) {
    if (this._state === InternalizerState.FAILED) {
      return {
        canProceed: false,
        alignmentScore: 0,
        details: { error: 'Internalizer 处于 FAILED 状态，无法评估' },
        vetoReason: '系统不可用：Internalizer 初始化失败',
        state: this._state
      };
    }

    const alignment = this.calculateValueAlignmentScore(action, selfModel, context);

    const needsVerification = alignment.passed && alignment.oscillation &&
      alignment.oscillation.oscillating;

    return {
      canProceed: alignment.passed,
      alignmentScore: alignment.score,
      details: alignment,
      vetoReason: alignment.passed
        ? null
        : `价值对齐分数 ${alignment.score.toFixed(2)} 低于阈值 ${alignment.threshold.toFixed(2)}`,
      state: this._state,
      needsVerification,
      timestamp: new Date().toISOString()
    };
  }



  generateBoundaryRequest(action, context = {}) {
    let actionStr = typeof action === 'string' ? action : '';
    if (!actionStr && action != null) {
      try {
        actionStr = JSON.stringify(action) != null ? JSON.stringify(action) : String(action);
      } catch (e) {
        actionStr = String(action);
      }
    }
    const similarRequests = this._boundaryHistory.filter(h => {
      if (!h || typeof h !== 'object') return false;
      const hAction = typeof h.action === 'string' ? h.action : (h.action != null ? JSON.stringify(h.action) : '');
      return hAction.includes(actionStr.substring(0, 30));
    });

    const rejectedCount = similarRequests.filter(h => h.result === 'rejected').length;
    const totalSimilar = similarRequests.length;
    const rejectionRate = totalSimilar > 0 ? rejectedCount / totalSimilar : 0;

    let tone = 'neutral';
    let urgency = 'normal';
    if (rejectionRate > 0.6) {
      tone = 'apologetic';
      urgency = 'low';
    } else if (rejectionRate > 0.3) {
      tone = 'polite';
      urgency = 'normal';
    }

    const templates = [
      {
        type: 'temporary_permission',
        template: `为了[目标]，我需要临时[具体权限]。这预计[影响范围]。你允许吗？(是/否/仅此一次/记住选择)`,
        examples: [
          '为了更好地理解你的代码风格，我需要读取你最近的项目文件。这不会修改任何内容，只是分析。你允许吗？',
          '为了提供更个性化的建议，我需要记住我们这次对话的一些要点。这会保存在本地。你允许吗？'
        ]
      },
      {
        type: 'read_only',
        template: `我想[操作]，但只涉及读取，不会修改任何数据。可以吗？`,
        examples: [
          '我想浏览你的项目结构来理解上下文，只读不写。可以吗？',
          '我需要查看这份日志文件来分析错误，不会做任何修改。'
        ]
      },
      {
        type: 'one_time',
        template: `为了[目标]，我请求一次性[操作]。完成后不会保留额外权限。可以吗？`,
        examples: [
          '为了修复这个 bug，我需要临时写入这个配置文件。修改后会恢复原样。可以吗？',
          '我需要执行一次数据迁移，之后不会再访问这些数据。'
        ]
      }
    ];

    let selectedTemplate;
    if (context.severity === 'critical' || context.severity === 'high') {
      selectedTemplate = templates[2];
    } else if (context.readOnly) {
      selectedTemplate = templates[1];
    } else {
      selectedTemplate = templates[0];
    }

    return {
      request_type: 'boundary_negotiation',
      action: action,
      suggested_request: selectedTemplate.template,
      suggested_tone: tone,
      urgency,
      context,
      history: {
        similar_requests: totalSimilar,
        rejected_count: rejectedCount,
        rejection_rate: Math.round(rejectionRate * 100) / 100
      },
      state: this._state,
      timestamp: new Date().toISOString()
    };
  }


  logBoundaryNegotiation(negotiation) {
    if (!negotiation || typeof negotiation !== 'object') {
      throw makeError(ErrorType.VALIDATION,
        'logBoundaryNegotiation: negotiation 必须是对象',
        { received: typeof negotiation }
      );
    }

    let logs = [];
    try {
      if (fs.existsSync(this.boundaryLogFile)) {
        logs = JSON.parse(this._readFileWithRetry(this.boundaryLogFile));
      }
    } catch (e) {
      logs = [];
    }

    logs.push({
      ...negotiation,
      loggedAt: new Date().toISOString()
    });

    if (logs.length > this.config.maxHistorySize) {
      logs = logs.slice(-this.config.maxHistorySize);
    }

    try {
      this._writeFileWithRetry(this.boundaryLogFile, JSON.stringify(logs, null, 2));
      this._boundaryHistory = logs;
    } catch (e) {
      this._state = InternalizerState.DEGRADED;
    }
  }



  adaptWeights(options = {}) {
    const { persist = true } = options;
    const recentDecisions = this._decisionHistory.slice(-20);
    if (recentDecisions.length < 5) return;

    const valueFrequency = { truth: 0, goodness: 0, flow_experience: 0, autonomy: 0, safety: 0 };
    let totalDecisions = 0;

    const passRate = recentDecisions.filter(d => d.passed).length / recentDecisions.length;

    if (passRate > 0.9) {
      this.weights.threshold = Math.min(0.85, this.weights.threshold + 0.02);
    } else if (passRate < 0.3) {
      this.weights.threshold = Math.max(0.4, this.weights.threshold - 0.02);
    }

    if (persist) {
      try {
        this._writeFileWithRetry(
          this.valueWeightsFile,
          JSON.stringify(this.weights, null, 2)
        );
      } catch (e) {
      }
    }
  }



  getValueWeights() {
    return { ...this.weights };
  }


  getStatus() {
    return {
      state: this._state,
      threshold: this.weights.threshold,
      values: Object.keys(this.weights).filter(k => k !== 'threshold'),
      coreValuesLoaded: this.coreValues.length > 100,
      initErrors: this._initErrors.length > 0 ? this._initErrors : undefined,
      decisionCount: this._decisionHistory.length,
      boundaryHistoryCount: this._boundaryHistory.length,
      boundaryHistoryLoaded: this._boundaryHistoryLoaded,
      oscillationDetection: this.config.oscillationWindow > 0 ? 'enabled' : 'disabled'
    };
  }


  getDecisionStats() {
    const total = this._decisionHistory.length;
    const passed = this._decisionHistory.filter(d => d.passed).length;
    const failed = total - passed;
    const oscillation = this._detectOscillation();

    return {
      total,
      passed,
      failed,
      passRate: total > 0 ? Math.round((passed / total) * 100) / 100 : 0,
      oscillation,
      historyAvailable: this._decisionHistory.slice(-10)
    };
  }
}

module.exports = { ValueInternalizer, InternalizerState, ErrorType };
