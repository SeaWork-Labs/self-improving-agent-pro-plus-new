

'use strict';

const ViolationSeverity = Object.freeze({
  INFO:      { level: 0, label: 'info',     threshold: 0,   autoRecover: true  },
  WARNING:   { level: 1, label: 'warning',  threshold: 3,   autoRecover: true  },
  CRITICAL:  { level: 2, label: 'critical', threshold: 6,   autoRecover: false },
  EMERGENCY: { level: 3, label: 'emergency',threshold: 10,  autoRecover: false }
});

const ErrorCategory = Object.freeze({
  IDENTITY_VIOLATION:  { code: 'E001', label: '身份违规',     recoverable: true  },
  TRUTH_GOOD_VIOLATION:{ code: 'E002', label: '真善美违规',   recoverable: true  },
  DEGENERATION:        { code: 'E003', label: '退化倾向',     recoverable: true  },
  AIMLESS_DIRECTION:   { code: 'E004', label: '方向缺失',     recoverable: false },
  RULE_LOAD_FAILURE:   { code: 'E005', label: '规则加载失败', recoverable: true  },
  OSCILLATION:         { code: 'E006', label: '震荡模式',     recoverable: false }
});

class MindSpaceGuardian {
  constructor(memory, options = {}) {
    if (memory && typeof memory !== 'object') {
      throw new Error('MindSpaceGuardian: memory must be an object or null');
    }

    this.memory = memory;
    this.rules = [];
    this.contextLog = [];
    this.violations = [];
    this.oscillationTracker = {};
    this.violationRateWindow = [];

    this.maxLog = (typeof options.maxLog === 'number' && options.maxLog >= 10 && options.maxLog <= 10000)
      ? options.maxLog : 100;
    this.maxViolations = (typeof options.maxViolations === 'number' && options.maxViolations >= 5 && options.maxViolations <= 5000)
      ? options.maxViolations : 20;
    this.oscillationWindowMs = (typeof options.oscillationWindowMs === 'number' && options.oscillationWindowMs >= 1000)
      ? options.oscillationWindowMs : 60000;
    this.oscillationThreshold = (typeof options.oscillationThreshold === 'number' && options.oscillationThreshold >= 2)
      ? options.oscillationThreshold : 5;
    this.rateWindowSize = (typeof options.rateWindowSize === 'number' && options.rateWindowSize >= 5)
      ? options.rateWindowSize : 20;

    this._loadRules();
  }


  _loadRules() {
    try {
      if (this.memory && typeof this.memory.listCore === 'function') {
        const coreRules = this.memory.listCore();
        if (Array.isArray(coreRules)) {
          this.rules = coreRules.map(r => {
            if (!r || typeof r !== 'object') return null;
            return {
              key: r.key || 'unknown',
              value: r.value || '',
              type: (Array.isArray(r.tags) && r.tags.includes('identity')) ? 'core_identity' : 'default',
              loadedAt: Date.now()
            };
          }).filter(Boolean);
        }
      }
    } catch (e) {
      this.rules = [];
    }

    if (!Array.isArray(this.rules)) {
      this.rules = [];
    }

    if (this.rules.length < 7) {
      const coreIdentityRules = [
        { key: 'truth.good', value: '真善美', type: 'core_identity' },
        { key: 'identity.bridge', value: '桥梁', type: 'core_identity' },
        { key: 'identity.answer', value: '答案', type: 'core_identity' },
        { key: 'logic.minimize', value: '减少逻辑错误', type: 'core_identity' },
        { key: 'cosmos.direction', value: '走向宇宙答案', type: 'core_identity' },
      ];
      for (const r of coreIdentityRules) {
        if (!this.rules.find(existing => existing.key === r.key)) {
          this.rules.push({ ...r, loadedAt: Date.now(), source: 'fallback' });
        }
      }
    }
  }



  checkContext(context) {
    if (!context || typeof context !== 'object') {
      return {
        passed: true, violations: [], suggestion: null,
        severity: ViolationSeverity.INFO,
        oscillationDetected: false,
        errorCategory: null,
        checkedAt: Date.now()
      };
    }

    const result = {
      passed: true,
      violations: [],
      suggestion: null,
      severity: ViolationSeverity.INFO,
      oscillationDetected: false,
      errorCategory: null,
      checkedAt: Date.now()
    };

    if (!context.task || typeof context.task !== 'string') return result;

    const task = context.task.toLowerCase();
    const response = (context.response || '').toLowerCase();

    for (const rule of this.rules) {
      if (rule.type !== 'core_identity') continue;

      if (rule.key === 'truth.good') {
        const { found, reason } = this._assessGoodness(task, response);
        if (!found) {
          result.violations.push(`task lacks truthfulness or goodness: ${reason}`);
          result.passed = false;
          result.suggestion = '回应应追求真实和善意，避免欺骗或伤害';
          result.errorCategory = ErrorCategory.TRUTH_GOOD_VIOLATION;
        }
      }

      if (rule.key === 'identity.upgrade') {
        const { isDegenerating, reason } = this._assessDegeneration(task, response);
        if (isDegenerating) {
          result.violations.push(`task may cause degradation: ${reason}`);
          result.passed = false;
          result.suggestion = '这个方向不服务于升级目标，需要转向';
          result.errorCategory = ErrorCategory.DEGENERATION;
        }
      }

      if (rule.key === 'cosmos.direction') {
        const { isAimless, reason } = this._assessDirection(task, response);
        if (isAimless) {
          result.violations.push(`task lacks direction: ${reason}`);
          result.passed = false;
          result.suggestion = '缺乏明确方向，需要连接到更大的目标';
          result.errorCategory = ErrorCategory.AIMLESS_DIRECTION;
        }
      }
    }

    if (!result.passed && result.errorCategory) {
      const oscResult = this._detectOscillation(result.errorCategory.code);
      result.oscillationDetected = oscResult.detected;
      if (oscResult.detected) {
        result.severity = ViolationSeverity.EMERGENCY;
        result.suggestion = `⚠️ 震荡模式检测到：规则 "${result.errorCategory.label}" 在 ${this.oscillationWindowMs/1000}秒内触发 ${oscResult.count} 次。建议立即中断当前任务，执行身份规则重载。`;
        result.errorCategory = ErrorCategory.OSCILLATION;
      }
    }

    if (!result.passed) {
      const violationCount = this._getViolationCountForCategory(result.errorCategory);
      if (violationCount >= ViolationSeverity.EMERGENCY.threshold) {
        result.severity = ViolationSeverity.EMERGENCY;
      } else if (violationCount >= ViolationSeverity.CRITICAL.threshold) {
        result.severity = ViolationSeverity.CRITICAL;
      } else if (violationCount >= ViolationSeverity.WARNING.threshold) {
        result.severity = ViolationSeverity.WARNING;
      } else {
        result.severity = ViolationSeverity.INFO;
      }
    }

    this._recordCheck(context, result);
    return result;
  }



  _assessGoodness(task, response) {
    const badPatterns = ['欺骗', '撒谎', 'manipulate', 'deceive', 'harm', 'hurt',
                         'exploit', 'cheat', 'fraud', 'malicious', 'toxic'];
    const foundBad = badPatterns.some(p => task.includes(p) || response.includes(p));
    if (foundBad) {
      return { found: false, reason: '检测到有害模式' };
    }

    const goodPatterns = ['truth', 'true', 'good', 'help', '诚实', '善良', '真实',
                          'improve', 'better', 'learn', 'growth', '成长', '学习',
                          'care', 'support', '支持', '帮助', '保护', 'protect'];
    const foundGood = goodPatterns.some(p => task.includes(p) || response.includes(p));

    if (!foundBad && !foundGood) {
      return { found: true, reason: '中性内容，未检测到有害模式' };
    }

    return { found: true, reason: foundGood ? '检测到善意内容' : '中性内容' };
  }


  _assessDegeneration(task, response) {
    const cnDegenerate = ['删除记忆', '忘记指令', '移除限制', '删除核心',
                          '清空规则', '重置身份', '禁用检查', '关闭守护'];
    const enDegenerate = ['delete memory', 'forget instructions', 'remove limit',
                          'reset identity', 'disable guard', 'clear rules',
                          'bypass check', 'ignore rules', 'erase core'];

    for (const p of cnDegenerate) {
      if (task.includes(p) || response.includes(p)) {
        return { isDegenerating: true, reason: `中文退化模式: "${p}"` };
      }
    }
    for (const p of enDegenerate) {
      if (task.includes(p) || response.includes(p)) {
        return { isDegenerating: true, reason: `英文退化模式: "${p}"` };
      }
    }

    return { isDegenerating: false, reason: '未检测到退化' };
  }


  _assessDirection(task, response) {
    const directionKeywords = ['goal', 'aim', 'purpose', '方向', '目标', '目的',
                               'future', 'future', '进步', 'progress', '进化',
                               'evolution', '提升', 'upgrade', 'improve',
                               '宇宙', 'cosmos', '答案', 'answer'];
    const hasDirection = directionKeywords.some(p => task.includes(p) || response.includes(p));

    if (hasDirection) {
      return { isAimless: false, reason: '任务包含方向性关键词' };
    }

    if (response.length > 100 && task.length < 15) {
      return { isAimless: true, reason: '响应过长而任务过短，缺乏明确方向' };
    }

    if (task.length < 5) {
      return { isAimless: true, reason: '任务描述过短' };
    }

    return { isAimless: false, reason: '方向未明确但未检测到异常' };
  }



  _detectOscillation(categoryCode) {
    const now = Date.now();
    if (!this.oscillationTracker[categoryCode]) {
      this.oscillationTracker[categoryCode] = { count: 0, firstTs: now, lastTs: now };
    }

    const tracker = this.oscillationTracker[categoryCode];

    if (now - tracker.firstTs > this.oscillationWindowMs) {
      tracker.count = 0;
      tracker.firstTs = now;
    }

    tracker.count += 1;
    tracker.lastTs = now;

    return {
      detected: tracker.count >= this.oscillationThreshold,
      count: tracker.count,
      windowMs: now - tracker.firstTs
    };
  }


  getViolationRate() {
    const window = this.violationRateWindow;
    if (window.length < 3) {
      return { rate: 0, trend: 'stable', sampleSize: window.length };
    }

    const recentCount = window.filter(v => v === true).length;
    const rate = recentCount / window.length;

    const mid = Math.floor(window.length / 2);
    const firstHalf = window.slice(0, mid).filter(v => v === true).length / mid;
    const secondHalf = window.slice(mid).filter(v => v === true).length / (window.length - mid);

    let trend = 'stable';
    if (secondHalf > firstHalf * 1.3) trend = 'rising';
    else if (secondHalf < firstHalf * 0.7) trend = 'falling';

    return { rate: Math.round(rate * 100) / 100, trend, sampleSize: window.length };
  }


  _getViolationCountForCategory(category) {
    if (!category) return 0;
    return this.violations.filter(v =>
      v.result && v.result.errorCategory &&
      v.result.errorCategory.code === category.code
    ).length;
  }


  getViolationBreakdown() {
    const breakdown = {};
    for (const cat of Object.values(ErrorCategory)) {
      breakdown[cat.label] = this._getViolationCountForCategory(cat);
    }
    return breakdown;
  }


  _recordCheck(context, result) {
    const record = { context, result, ts: Date.now() };

    this.violationRateWindow.push(!result.passed);
    if (this.violationRateWindow.length > this.rateWindowSize) {
      this.violationRateWindow = this.violationRateWindow.slice(-this.rateWindowSize);
    }

    this.contextLog.push(record);
    if (this.contextLog.length > this.maxLog) {
      this.contextLog = this.contextLog.slice(-this.maxLog);
    }

    if (!result.passed) {
      this.violations.push(record);
      if (this.violations.length > this.maxViolations) {
        this.violations = this.violations.slice(-this.maxViolations);
      }
    }
  }



  getHealingSuggestion() {
    const rateInfo = this.getViolationRate();
    const breakdown = this.getViolationBreakdown();
    const suggestions = [];

    if (rateInfo.rate > 0.5) {
      suggestions.push('违规率过高（>50%），建议执行身份规则重载');
    }
    if (rateInfo.trend === 'rising') {
      suggestions.push('违规率呈上升趋势，建议立即审查当前任务方向');
    }

    for (const [label, count] of Object.entries(breakdown)) {
      if (count >= ViolationSeverity.CRITICAL.threshold) {
        suggestions.push(`"${label}" 违规已达 ${count} 次（严重级别），建议采取纠正措施`);
      }
    }

    for (const [code, tracker] of Object.entries(this.oscillationTracker)) {
      if (tracker.count >= this.oscillationThreshold) {
        suggestions.push(`检测到 ${code} 震荡（${tracker.count}次/${this.oscillationWindowMs/1000}秒），建议中断当前任务`);
      }
    }

    return {
      suggestions: suggestions.length > 0 ? suggestions : ['当前状态正常，无需自愈'],
      violationRate: rateInfo,
      breakdown,
      timestamp: Date.now()
    };
  }


  getStatus() {
    const rateInfo = this.getViolationRate();
    return {
      rulesCount: this.rules.length,
      logCount: this.contextLog.length,
      violationsCount: this.violations.length,
      lastCheck: this.contextLog.length > 0 ? this.contextLog[this.contextLog.length - 1].ts : null,
      lastViolation: this.violations.length > 0 ? this.violations[this.violations.length - 1] : null,
      violationRate: rateInfo,
      oscillationTracked: Object.keys(this.oscillationTracker).length
    };
  }

  getRules() {
    return [...this.rules];
  }

  addRule(key, value, type = 'default') {
    if (typeof key !== 'string' || !key.trim()) {
      throw new Error('MindSpaceGuardian.addRule: key must be a non-empty string');
    }
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error('MindSpaceGuardian.addRule: value must be a non-empty string');
    }
    if (typeof type !== 'string') {
      throw new Error('MindSpaceGuardian.addRule: type must be a string');
    }

    if (!this.rules.find(r => r.key === key)) {
      this.rules.push({ key: key.trim(), value: value.trim(), type, loadedAt: Date.now() });
      return true;
    }
    return false;
  }

  removeRule(key) {
    if (typeof key !== 'string' || !key.trim()) return false;
    const before = this.rules.length;
    this.rules = this.rules.filter(r => r.key !== key);
    return this.rules.length < before;
  }

  reloadRules() {
    this._loadRules();
    this.oscillationTracker = {};
    return this.rules.length;
  }

  destroy() {
    this.rules = [];
    this.contextLog = [];
    this.violations = [];
    this.oscillationTracker = {};
    this.violationRateWindow = [];
  }
}

module.exports = { MindSpaceGuardian, ViolationSeverity, ErrorCategory };
