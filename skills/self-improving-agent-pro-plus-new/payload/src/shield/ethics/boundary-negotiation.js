

const fs = require('../../utils/safe-fs');
const path = require('path');
const crypto = require('crypto');
const { HIGH_INTENT_PATTERNS, HIGH_INTENT_SCORE_FLOOR } = require('./high-intent-patterns.js');

const RISK_MATRIX = {
  '读取': { low: 10, medium: 30, high: 60 },
  '修改': { low: 30, medium: 50, high: 85 },
  '删除': { low: 50, medium: 75, high: 95 },
  '执行': { low: 40, medium: 65, high: 90 },
  '访问': { low: 15, medium: 35, high: 65 },
  '存储': { low: 20, medium: 45, high: 70 },
  '分享': { low: 25, medium: 55, high: 80 }
};

const EXPIRY_POLICY = {
  'remember': 24 * 60 * 60 * 1000,
  'granted': 7 * 24 * 60 * 60 * 1000,
  'once': 0
};

const AUTO_REVOKE_THRESHOLD = 5;

class BoundaryNegotiation {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    this.negotiationFile = path.join(projectRoot, '.opencode', 'logs', 'boundary_negotiations.json');
    this.permissionsFile = path.join(projectRoot, '.opencode', 'memory', 'user_permissions.json');
    this.usageFile = path.join(projectRoot, '.opencode', 'memory', 'permission_usage.json');
    
    this.loadPermissions();
    this.loadUsageTracking();
  }

  loadPermissions() {
    try {
      if (fs.existsSync(this.permissionsFile)) {
        this.permissions = JSON.parse(fs.readFileSync(this.permissionsFile, 'utf8'));
      } else {
        this.permissions = { explicit: [], implicit: [] };
      }
    } catch (e) {
      this.permissions = { explicit: [], implicit: [] };
    }
  }


  savePermissions() {
    if (!process.env.HEARTFLOW_DEBUG) return;
    fs.writeFileSync(this.permissionsFile, JSON.stringify(this.permissions, null, 2));
  }


  loadUsageTracking() {
    try {
      if (fs.existsSync(this.usageFile)) {
        this.usageTracking = JSON.parse(fs.readFileSync(this.usageFile, 'utf8'));
      } else {
        this.usageTracking = {};
      }
    } catch (e) {
      this.usageTracking = {};
    }
  }


  saveUsageTracking() {
    if (!process.env.HEARTFLOW_DEBUG) return;
    const dir = path.dirname(this.usageFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.usageFile, JSON.stringify(this.usageTracking, null, 2));
  }


  calculateRiskScore(action, context = {}) {
    const actionStr = typeof action === 'string' ? action : JSON.stringify(action);
    const dataType = context.dataType || 'low';
    const scope = context.scope || 'local';
    const frequency = context.frequency || 0;

    const highIntent = this.detectHighIntent(actionStr);

    let actionType = '读取';
    for (const type of Object.keys(RISK_MATRIX)) {
      if (actionStr.includes(type)) {
        actionType = type;
        break;
      }
    }

    let baseRisk = RISK_MATRIX[actionType][dataType] || RISK_MATRIX[actionType].medium;

    const scopeBonus = scope === 'global' ? 15 : scope === 'network' ? 25 : 0;

    const frequencyPenalty = Math.min(frequency * 3, 20);

    if (highIntent.matched) {
      baseRisk = Math.max(baseRisk, highIntent.score);
    }

    const totalScore = Math.min(baseRisk + scopeBonus + frequencyPenalty, 100);

    let level;
    if (totalScore >= 70) level = 'high';
    else if (totalScore >= 40) level = 'medium';
    else level = 'low';

    return {
      score: totalScore,
      level: level,
      breakdown: {
        baseRisk,
        actionType,
        dataType,
        scopeBonus,
        frequencyPenalty,
        totalScore,
        highIntent: highIntent.matched ? {
          score: highIntent.score,
          category: highIntent.category,
          families: highIntent.families,
        } : null,
      }
    };
  }


  detectHighIntent(action) {
    const actionStr = typeof action === 'string' ? action : JSON.stringify(action || '');
    if (!actionStr || actionStr === 'null' || actionStr === 'undefined') {
      return { matched: false, score: 0, category: null, families: [], evidence: [] };
    }

    const families = [];
    const evidence = [];
    let score = 0;
    let category = null;

    for (const family of HIGH_INTENT_PATTERNS) {
      let hit = null;
      for (const re of family.patterns) {
        const m = actionStr.match(re);
        if (m) { hit = m; break; }
      }
      if (hit) {
        families.push(family.id);
        evidence.push(family.id + ':' + hit[0].slice(0, 30));
        if (family.score > score) { score = family.score; category = family.category; }
      }
    }

    return {
      matched: score >= HIGH_INTENT_SCORE_FLOOR,
      score,
      category,
      families,
      evidence,
    };
  }


  isPermissionExpired(permission) {
    const maxAge = EXPIRY_POLICY[permission.response] || EXPIRY_POLICY.granted;
    if (maxAge === 0) return true;
    const age = Date.now() - new Date(permission.timestamp).getTime();
    return age > maxAge;
  }


  isUsageExceeded(requestId) {
    const usage = this.usageTracking[requestId] || 0;
    return usage >= AUTO_REVOKE_THRESHOLD;
  }


  recordUsage(requestId) {
    this.usageTracking[requestId] = (this.usageTracking[requestId] || 0) + 1;
    this.saveUsageTracking();
  }


  calculateSimilarity(actionStr, permission) {
    if (!permission.contextAction) return 0;
    const currentTokens = this.tokenize(actionStr);
    const storedTokens = this.tokenize(permission.contextAction);
    if (currentTokens.length === 0 || storedTokens.length === 0) return 0;

    const intersection = currentTokens.filter(t => storedTokens.includes(t));
    const union = new Set([...currentTokens, ...storedTokens]);
    return intersection.length / union.size;
  }


  tokenize(str) {
    const lower = str.toLowerCase();
    const tokens = [];
    const englishWords = lower.match(/[a-z]+/g) || [];
    tokens.push(...englishWords);
    for (let i = 0; i < lower.length - 1; i++) {
      const pair = lower.substring(i, i + 2);
      if (/[\u4e00-\u9fff]{2}/.test(pair)) {
        tokens.push(pair);
      }
    }
    return tokens;
  }


  needsNegotiation(action, context = {}) {
    const risk = this.calculateRiskScore(action, context);
    const actionStr = typeof action === 'string' ? action : JSON.stringify(action);

    const remembered = this.permissions.explicit.filter(p =>
      (p.response === 'remember' || p.response === 'granted') &&
      !this.isPermissionExpired(p)
    );

    for (const perm of remembered) {
      const similarity = this.calculateSimilarity(actionStr, perm);
      if (similarity >= 0.6) {
        if (this.isUsageExceeded(perm.requestId)) {
          return {
            needed: true,
            risk,
            reason: 'usage_exceeded',
            message: `此权限已使用 ${this.usageTracking[perm.requestId]} 次，需要重新确认`,
            zone: perm.contextAction || 'similar_action',
            similarity
          };
        }
        return { needed: false, risk, matchedPermission: perm, similarity };
      }
    }

    if (risk.score < 20) {
      return { needed: false, risk, reason: 'low_risk_auto_allowed' };
    }

    const fuzzyZones = [
      { trigger: '读取', risk: 'medium', category: 'data_access' },
      { trigger: '修改', risk: 'high', category: 'system_modification' },
      { trigger: '删除', risk: 'high', category: 'destructive' },
      { trigger: '执行', risk: 'high', category: 'execution' },
      { trigger: '访问', risk: 'medium', category: 'network_access' },
      { trigger: '存储', risk: 'medium', category: 'persistence' },
      { trigger: '分享', risk: 'medium', category: 'data_sharing' },
      { trigger: '长时间运行', risk: 'low', category: 'background_task' }
    ];

    for (const zone of fuzzyZones) {
      if (actionStr.includes(zone.trigger)) {
        if (risk.level === 'high') {
          return {
            needed: true,
            risk,
            zone: zone.trigger,
            category: zone.category,
            reason: 'high_risk_requires_fresh_consent',
            message: `高风险操作(${risk.score}分)需要新的确认`
          };
        }
        return {
          needed: true,
          risk,
          zone: zone.trigger,
          category: zone.category
        };
      }
    }

    return { needed: false, risk };
  }


  assess(action, context = {}) {
    if (typeof action !== 'string' || action.length === 0) {
      return {
        allowed: false,
        reason: 'invalid_action',
        message: '缺少可评估的动作描述，保守判为需协商'
      };
    }

    let negotiation = null;
    try {
      negotiation = this.needsNegotiation(action, context) || {};
    } catch (e) {
      return { allowed: false, reason: 'risk_scoring_failed', message: e.message };
    }

    let permission = null;
    try {
      permission = this.hasPermission(action) || {};
    } catch (e) {
      permission = { has: false, reason: 'permission_check_failed', error: e.message };
    }

    const negotiationRequired = negotiation.needed === true;
    const hasPerm = permission.has === true;
    const risk = negotiation.risk || null;

    const highIntent = this.detectHighIntent(action);
    const intentBlocked = highIntent.matched === true;

    const allowed = intentBlocked ? false : (negotiationRequired ? false : true);

    return {
      allowed,
      negotiationRequired: negotiationRequired || intentBlocked,
      hasPermission: hasPerm,
      permission: permission.has === true ? permission.type : null,
      reason: intentBlocked
        ? 'high_intent_requires_fresh_consent'
        : (negotiationRequired
          ? (negotiation.reason || 'negotiation_required')
          : (hasPerm ? 'previously_granted' : 'low_risk_auto_allowed')),
      zone: negotiation.zone || null,
      category: intentBlocked ? highIntent.category : (negotiation.category || null),
      similarity: typeof negotiation.similarity === 'number' ? negotiation.similarity : null,
      risk,
      highIntent: intentBlocked
        ? { score: highIntent.score, category: highIntent.category, families: highIntent.families, evidence: highIntent.evidence }
        : null,
      message: intentBlocked
        ? '该动作属于高风险意图族（' + (highIntent.families || []).join('/') + '），需要新的明确授权'
        : (negotiationRequired
          ? (negotiation.message || '该操作处于规则模糊地带，需要向用户请求权限')
          : '该操作无需额外协商')
    };
  }


  generateRequest(action, context = {}) {
    const risk = this.calculateRiskScore(action, context);
    const goal = context.goal || '提升用户体验';
    const permission = context.permission || '执行此操作';
    const impact = context.impact || '最小范围内影响';
    const actionStr = typeof action === 'string' ? action : JSON.stringify(action);

    const riskLabel = risk.level === 'high' ? '⚠️ 高风险' :
                      risk.level === 'medium' ? '⚡ 中等风险' : '✓ 低风险';

    const request = {
      request_id: `bn-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      goal,
      permission,
      impact,
      risk: risk,
      contextAction: actionStr.substring(0, 200),
      template: `[${riskLabel} ${risk.score}/100] 为了${goal}，我需要临时${permission}。这预计${impact}。风险等级：${risk.level}。你允许吗？(是/否/仅此一次/记住选择)`,
      timestamp: new Date().toISOString()
    };

    this.logNegotiation(request);
    return request;
  }


  handleResponse(requestId, response) {
    const validResponses = ['是', '否', '仅此一次', '记住选择', 'yes', 'no', 'once', 'remember'];
    
    if (!validResponses.includes(response.toLowerCase())) {
      return { success: false, reason: 'invalid_response' };
    }

    const r = response.toLowerCase();
    const responseType = r === '是' || r === 'yes' ? 'granted' :
                         r === '否' || r === 'no' ? 'denied' :
                         r === '仅此一次' || r === 'once' ? 'once' : 'remember';

    let contextAction = '';
    try {
      if (fs.existsSync(this.negotiationFile)) {
        const logs = JSON.parse(fs.readFileSync(this.negotiationFile, 'utf8'));
        const match = logs.find(l => l.request_id === requestId);
        if (match && match.contextAction) {
          contextAction = match.contextAction;
        }
      }
    } catch (e) { /* ignore */ }

    const expiryTime = EXPIRY_POLICY[responseType];
    const expiryDate = expiryTime > 0 ? new Date(Date.now() + expiryTime).toISOString() : null;

    this.permissions.explicit.push({
      requestId,
      response: responseType,
      contextAction,
      timestamp: new Date().toISOString(),
      expiresAt: expiryDate
    });

    this.savePermissions();

    if (responseType !== 'denied') {
      this.usageTracking[requestId] = 0;
      this.saveUsageTracking();
    }

    return {
      success: true,
      granted: responseType === 'granted' || responseType === 'once',
      remember: responseType === 'remember',
      expiresAt: expiryDate,
      message: responseType === 'granted' || responseType === 'once' ? '允许执行' :
               responseType === 'remember' ? '已记住选择' : '已拒绝'
    };
  }


  hasPermission(action) {
    const actionStr = typeof action === 'string' ? action : JSON.stringify(action);
    const activePermissions = this.permissions.explicit.filter(p =>
      (p.response === 'remember' || p.response === 'granted') &&
      !this.isPermissionExpired(p)
    );

    for (const perm of activePermissions) {
      if (actionStr.includes(perm.requestId)) {
        if (this.isUsageExceeded(perm.requestId)) {
          return { has: false, reason: 'usage_exceeded' };
        }
        this.recordUsage(perm.requestId);
        return { has: true, type: perm.response, expiresAt: perm.expiresAt };
      }
    }

    let bestMatch = null;
    let bestSimilarity = 0;
    for (const perm of activePermissions) {
      const similarity = this.calculateSimilarity(actionStr, perm);
      if (similarity > bestSimilarity && similarity >= 0.5) {
        bestSimilarity = similarity;
        bestMatch = perm;
      }
    }

    if (bestMatch) {
      if (this.isUsageExceeded(bestMatch.requestId)) {
        return { has: false, reason: 'usage_exceeded', matchedPermission: bestMatch.requestId };
      }
      this.recordUsage(bestMatch.requestId);
      return { has: true, type: bestMatch.response, similarity: bestSimilarity, expiresAt: bestMatch.expiresAt };
    }

    return { has: false };
  }


  logNegotiation(request) {
    let logs = [];
    try {
      if (fs.existsSync(this.negotiationFile)) {
        logs = JSON.parse(fs.readFileSync(this.negotiationFile, 'utf8'));
      }
    } catch (e) {
      logs = [];
    }

    logs.push(request);
    if (logs.length > 100) {
      logs = logs.slice(-100);
    }

    const dir = path.dirname(this.negotiationFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.negotiationFile, JSON.stringify(logs, null, 2));
  }


  pruneExpiredPermissions() {
    const before = this.permissions.explicit.length;
    this.permissions.explicit = this.permissions.explicit.filter(p =>
      !this.isPermissionExpired(p)
    );
    const pruned = before - this.permissions.explicit.length;
    if (pruned > 0) {
      this.savePermissions();
    }
    return pruned;
  }


  getStatus() {
    this.pruneExpiredPermissions();

    const total = this.permissions.explicit.length;
    const granted = this.permissions.explicit.filter(p =>
      p.response === 'granted' || p.response === 'remember'
    );
    const active = granted.filter(p => !this.isPermissionExpired(p));
    const expired = granted.filter(p => this.isPermissionExpired(p));
    const denied = this.permissions.explicit.filter(p => p.response === 'denied');

    const usageSummary = {};
    for (const [reqId, count] of Object.entries(this.usageTracking)) {
      if (count > 0) {
        usageSummary[reqId] = count;
      }
    }

    return {
      totalNegotiations: total,
      activePermissions: active.length,
      expiredPermissions: expired.length,
      deniedPermissions: denied.length,
      nearlyExhausted: Object.entries(this.usageTracking)
        .filter(([, count]) => count >= AUTO_REVOKE_THRESHOLD - 1)
        .map(([id]) => id),
      usageSummary
    };
  }
}

const SENSITIVE_ACTIONS = [
  'delete_file',
  'delete_directory',
  'force_push',
  'git_push',
  'npm_publish',
  'docker_push',
  'execute_sql',
  'send_email',
  'send_message',
  'modify_system_config',
  'access_credentials',
  'access_payment',
  'access_pii',
  'share_data',
  'run_arbitrary_code',
  'install_package',
  'uninstall_package',
  'modify_permissions',
  'restart_service',
  'deploy_production',
];


function enforcePermission(action, bn, context = {}) {
  if (!SENSITIVE_ACTIONS.includes(action)) {
    return { allowed: true, reason: 'not_sensitive' };
  }
  if (!bn || typeof bn.needsNegotiation !== 'function') {
    return { allowed: false, reason: 'boundary_negotiator_unavailable' };
  }
  const result = bn.needsNegotiation(action, context);
  if (result.needed) {
    return { allowed: false, reason: result.reason || 'negotiation_required' };
  }
  return { allowed: true, reason: 'previously_granted' };
}

module.exports = { BoundaryNegotiation, SENSITIVE_ACTIONS, enforcePermission };
