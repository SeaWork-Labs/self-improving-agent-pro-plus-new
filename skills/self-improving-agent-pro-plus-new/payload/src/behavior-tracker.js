

const fs = require('fs');
const path = require('path');

const MAX_GOALS = 100;
const MAX_RECORDS_PER_GOAL = 10000;
const STALE_DAYS = 90;
const DATA_VERSION = 2;

const DATA_DIR = path.join(__dirname, '..', 'data');
const resolvedDataDir = path.resolve(DATA_DIR);

if (!resolvedDataDir.startsWith(path.resolve(__dirname, '..'))) {
  throw new Error('[BehaviorTracker] Invalid data directory path (path escape detected)');
}

const DATA_FILE = path.join(resolvedDataDir, 'behavior-tracker.json');

try {
  if (!fs.existsSync(resolvedDataDir)) {
    fs.mkdirSync(resolvedDataDir, { recursive: true });
  }
} catch (e) {
  console.error('[BehaviorTracker] Failed to create data directory:', e.message);
}

function _sanitize(str, maxLen = 200) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .slice(0, maxLen);
}

function _validateGoalInput(input) {
  const errors = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Input must be an object'] };
  }
  if (!input.name || typeof input.name !== 'string' || input.name.trim().length === 0) {
    errors.push('Goal name is required and must be a non-empty string');
  }
  if (input.name && input.name.length > 100) {
    errors.push('Goal name must be 100 characters or fewer');
  }
  if (input.description && typeof input.description !== 'string') {
    errors.push('Description must be a string');
  }
  if (input.description && input.description.length > 1000) {
    errors.push('Description must be 1000 characters or fewer');
  }
  if (input.targetDays !== undefined) {
    const days = Number(input.targetDays);
    if (!Number.isInteger(days) || days < 1 || days > 3650) {
      errors.push('targetDays must be an integer between 1 and 3650');
    }
  }
  return { valid: errors.length === 0, errors };
}

const GOAL_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
  DISCARDED: 'discarded',
  STALE: 'stale'
};

const behaviorTracker = {
  data: { version: DATA_VERSION, goals: [] },

  load() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.goals)) {
          this.data = parsed;
          this.data.goals.forEach(g => {
            if (!g.status) g.status = GOAL_STATUS.ACTIVE;
            if (!g.createdAt) g.createdAt = new Date().toISOString();
          });
        } else {
          console.warn('[BehaviorTracker] Corrupted data structure, resetting');
          this.data = { version: DATA_VERSION, goals: [] };
        }
      }
    } catch (e) {
      console.warn('[BehaviorTracker] Load failed (corrupted file?):', e.message);
      this._tryRecovery();
    }
    this._maintenance();
    return this;
  },

  _tryRecovery() {
    const backupFile = DATA_FILE + '.bak';
    try {
      if (fs.existsSync(backupFile)) {
        const raw = fs.readFileSync(backupFile, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.goals)) {
          this.data = parsed;
          console.error('[BehaviorTracker] Recovered from backup');
          fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2));
          return;
        }
      }
    } catch (e) {
      console.warn('[BehaviorTracker] Backup recovery failed:', e.message);
    }
    this.data = { version: DATA_VERSION, goals: [] };
    console.warn('[BehaviorTracker] Data reset due to unrecoverable corruption');
  },

  save() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        fs.copyFileSync(DATA_FILE, DATA_FILE + '.bak');
      }
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2));
    } catch (e) {
      console.warn('[BehaviorTracker] save failed:', e.message);
    }
    return this;
  },

  _maintenance() {
    const now = Date.now();
    let changed = false;

    this.data.goals.forEach(g => {
      if (g.status === GOAL_STATUS.ACTIVE && g.streak >= g.targetDays) {
        g.status = GOAL_STATUS.COMPLETED;
        g.completedAt = new Date().toISOString();
        changed = true;
      }
    });

    this.data.goals.forEach(g => {
      if (g.status === GOAL_STATUS.ACTIVE) {
        const lastActivity = g.records.length > 0
          ? new Date(g.records[g.records.length - 1].timestamp).getTime()
          : new Date(g.createdAt).getTime();
        if ((now - lastActivity) > STALE_DAYS * 24 * 60 * 60 * 1000) {
          g.status = GOAL_STATUS.STALE;
          g.staleSince = new Date().toISOString();
          changed = true;
        }
      }
    });

    if (this.data.goals.length > MAX_GOALS) {
      this.data.goals.sort((a, b) => {
        const aTime = a.records.length > 0 ? new Date(a.records[a.records.length - 1].timestamp).getTime() : 0;
        const bTime = b.records.length > 0 ? new Date(b.records[b.records.length - 1].timestamp).getTime() : 0;
        return bTime - aTime;
      });
      const removed = this.data.goals.splice(MAX_GOALS);
      removed.forEach(r => {
        console.error(`[BehaviorTracker] Pruned stale goal: ${r.name || r.id}`);
      });
      changed = true;
    }

    if (changed) this.save();
  },

  _uuid() { return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`; },

  createGoal({ name, description, targetDays = 30, category = '' }) {
    const validation = _validateGoalInput({ name, description, targetDays });
    if (!validation.valid) {
      return { ok: false, errors: validation.errors };
    }

    if (this.data.goals.length >= MAX_GOALS) {
      return { ok: false, errors: ['Maximum goal limit reached (' + MAX_GOALS + ')'] };
    }

    const goal = {
      id: this._uuid(),
      name: _sanitize(name, 100),
      description: _sanitize(description || '', 1000),
      category: _sanitize(category, 50),
      targetDays: Math.max(1, Math.min(3650, Number(targetDays) || 30)),
      status: GOAL_STATUS.ACTIVE,
      createdAt: new Date().toISOString(),
      records: [],
      streak: 0,
      longestStreak: 0,
      milestones: [],
      totalSuccesses: 0,
      totalFailures: 0
    };
    this.data.goals.push(goal);
    this.save();
    return { ok: true, goal };
  },

  record(goalId, { type, note = '', context = '' }) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return { ok: false, error: 'Goal not found' };
    if (goal.status !== GOAL_STATUS.ACTIVE) {
      return { ok: false, error: `Goal is ${goal.status}, cannot record` };
    }

    const validTypes = ['success', 'failure', 'skip', 'checkin'];
    if (!validTypes.includes(type)) {
      return { ok: false, error: `Invalid type '${type}'. Must be one of: ${validTypes.join(', ')}` };
    }

    if (goal.records.length >= MAX_RECORDS_PER_GOAL) {
      return { ok: false, error: 'Maximum records reached for this goal' };
    }

    const record = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      type,
      note: _sanitize(note, 500),
      context: _sanitize(context, 200),
      timestamp: new Date().toISOString()
    };
    goal.records.push(record);

    if (type === 'success') {
      goal.streak++;
      goal.longestStreak = Math.max(goal.longestStreak, goal.streak);
      goal.totalSuccesses = (goal.totalSuccesses || 0) + 1;
      [3, 7, 14, 21, 30, 60, 90, 100, 180, 365].forEach(day => {
        if (goal.streak === day && !goal.milestones.includes(day)) {
          goal.milestones.push(day);
        }
      });
    } else if (type === 'failure') {
      goal.streak = 0;
      goal.totalFailures = (goal.totalFailures || 0) + 1;
    }

    if (goal.streak >= goal.targetDays && goal.status === GOAL_STATUS.ACTIVE) {
      goal.status = GOAL_STATUS.COMPLETED;
      goal.completedAt = new Date().toISOString();
    }

    this.save();
    return { ok: true, record, streak: goal.streak, status: goal.status };
  },

  deleteGoal(goalId, hard = false) {
    const idx = this.data.goals.findIndex(g => g.id === goalId);
    if (idx === -1) return { ok: false, error: 'Goal not found' };

    if (hard) {
      this.data.goals.splice(idx, 1);
    } else {
      this.data.goals[idx].status = GOAL_STATUS.DISCARDED;
      this.data.goals[idx].discardedAt = new Date().toISOString();
    }
    this.save();
    return { ok: true };
  },

  reviveGoal(goalId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return { ok: false, error: 'Goal not found' };
    if (goal.status === GOAL_STATUS.ACTIVE || goal.status === GOAL_STATUS.COMPLETED) {
      return { ok: false, error: `Goal is already ${goal.status}` };
    }
    goal.status = GOAL_STATUS.ACTIVE;
    goal.streak = 0;
    goal.revivedAt = new Date().toISOString();
    this.save();
    return { ok: true, goal };
  },

  getProgress(goalId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return null;

    const now = Date.now();
    const created = new Date(goal.createdAt).getTime();
    const elapsedDays = Math.max(1, Math.round((now - created) / (24 * 60 * 60 * 1000)));

    return {
      id: goal.id,
      name: goal.name,
      category: goal.category || '',
      status: goal.status,
      streak: goal.streak,
      longestStreak: goal.longestStreak,
      targetDays: goal.targetDays,
      totalRecords: goal.records.length,
      totalSuccesses: goal.totalSuccesses || 0,
      totalFailures: goal.totalFailures || 0,
      successRate: goal.records.length > 0
        ? Math.round(((goal.totalSuccesses || 0) / goal.records.length) * 100)
        : 0,
      milestones: goal.milestones,
      elapsedDays,
      progress: goal.status === GOAL_STATUS.COMPLETED
        ? '100% (completed)'
        : `${Math.min(100, Math.round((goal.streak / goal.targetDays) * 100))}%`,
      createdAt: goal.createdAt,
      completedAt: goal.completedAt || null
    };
  },

  queryGoals({ status, category, name, sortBy = 'createdAt', limit = 20, offset = 0 } = {}) {
    let filtered = [...this.data.goals];

    if (status) {
      const statuses = Array.isArray(status) ? status : [status];
      filtered = filtered.filter(g => statuses.includes(g.status));
    }

    if (category) {
      filtered = filtered.filter(g => g.category === category);
    }

    if (name) {
      const keyword = name.toLowerCase();
      filtered = filtered.filter(g => g.name.toLowerCase().includes(keyword));
    }

    const sortMap = {
      createdAt: (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      streak: (a, b) => b.streak - a.streak,
      progress: (a, b) => (b.streak / Math.max(1, b.targetDays)) - (a.streak / Math.max(1, a.targetDays)),
      name: (a, b) => a.name.localeCompare(b.name),
      lastActivity: (a, b) => {
        const aTime = a.records.length > 0 ? new Date(a.records[a.records.length - 1].timestamp).getTime() : 0;
        const bTime = b.records.length > 0 ? new Date(b.records[b.records.length - 1].timestamp).getTime() : 0;
        return bTime - aTime;
      }
    };
    const sorter = sortMap[sortBy] || sortMap.createdAt;
    filtered.sort(sorter);

    const total = filtered.length;
    const page = filtered.slice(offset, offset + limit);

    return {
      total,
      limit,
      offset,
      returned: page.length,
      goals: page.map(g => this.getProgress(g.id))
    };
  },

  getStats() {
    const goals = this.data.goals;
    const active = goals.filter(g => g.status === GOAL_STATUS.ACTIVE);
    const completed = goals.filter(g => g.status === GOAL_STATUS.COMPLETED);
    const archived = goals.filter(g => g.status === GOAL_STATUS.ARCHIVED || g.status === GOAL_STATUS.STALE);
    const discarded = goals.filter(g => g.status === GOAL_STATUS.DISCARDED);

    const allRecords = goals.reduce((sum, g) => sum + g.records.length, 0);
    const allSuccesses = goals.reduce((sum, g) => sum + (g.totalSuccesses || 0), 0);
    const allFailures = goals.reduce((sum, g) => sum + (g.totalFailures || 0), 0);

    const categories = {};
    goals.forEach(g => {
      if (g.category) {
        if (!categories[g.category]) categories[g.category] = { total: 0, active: 0, completed: 0 };
        categories[g.category].total++;
        if (g.status === GOAL_STATUS.ACTIVE) categories[g.category].active++;
        if (g.status === GOAL_STATUS.COMPLETED) categories[g.category].completed++;
      }
    });

    const avgStreak = active.length > 0
      ? Math.round(active.reduce((sum, g) => sum + g.streak, 0) / active.length)
      : 0;

    return {
      totalGoals: goals.length,
      active: active.length,
      completed: completed.length,
      archived: archived.length,
      discarded: discarded.length,
      totalRecords: allRecords,
      totalSuccesses: allSuccesses,
      totalFailures: allFailures,
      overallSuccessRate: allRecords > 0 ? Math.round((allSuccesses / allRecords) * 100) : 0,
      averageActiveStreak: avgStreak,
      categories: Object.keys(categories).length > 0 ? categories : undefined
    };
  },

  formatProgress(goalId) {
    const p = this.getProgress(goalId);
    if (!p) return '目标不存在';

    const statusEmoji = {
      active: '🔥',
      completed: '✅',
      archived: '📦',
      discarded: '🗑️',
      stale: '💤'
    };

    const lines = [
      `${statusEmoji[p.status] || ''} ${p.name}`,
      `状态: ${p.status} | 类别: ${p.category || '未分类'}`,
      `当前连续: 🔥 ${p.streak}天`,
      `最长连续: ${p.longestStreak}天`,
      `目标: ${p.targetDays}天 | 进度: ${p.progress}`,
      `成功率: ${p.successRate}% (${p.totalSuccesses}成功/${p.totalFailures}失败)`,
      `总记录: ${p.totalRecords}次`,
      `已过: ${p.elapsedDays}天`,
    ];
    if (p.milestones.length > 0) {
      lines.push(`里程碑: ${p.milestones.join(', ')}天 🏆`);
    }
    if (p.completedAt) {
      lines.push(`完成于: ${new Date(p.completedAt).toLocaleDateString()}`);
    }
    return lines.join('\n');
  },

  formatStats() {
    const s = this.getStats();
    const lines = [
      '📊 行为追踪统计',
      '═══════════════════════════',
      `总目标: ${s.totalGoals}`,
      `活跃: 🔥 ${s.active} | 已完成: ✅ ${s.completed}`,
      `归档: 📦 ${s.archived} | 已放弃: 🗑️ ${s.discarded}`,
      `总记录: ${s.totalRecords}次`,
      `总成功: ${s.totalSuccesses}次 | 总失败: ${s.totalFailures}次`,
      `综合成功率: ${s.overallSuccessRate}%`,
      `平均活跃连续: ${s.averageActiveStreak}天`,
    ];
    if (s.categories) {
      lines.push('');
      lines.push('分类分布:');
      Object.entries(s.categories).forEach(([cat, data]) => {
        lines.push(`  ${cat}: ${data.total}总 (${data.active}活跃/${data.completed}完成)`);
      });
    }
    return lines.join('\n');
  },

  importLegacy(data) {
    if (!data || !Array.isArray(data.goals)) {
      return { ok: false, error: 'Invalid legacy data format' };
    }
    let imported = 0;
    data.goals.forEach(g => {
      if (!g.id || !g.name) return;
      if (this.data.goals.find(existing => existing.id === g.id)) return;
      if (!g.status) g.status = GOAL_STATUS.ACTIVE;
      if (!g.createdAt) g.createdAt = new Date().toISOString();
      if (g.totalSuccesses === undefined) g.totalSuccesses = 0;
      if (g.totalFailures === undefined) g.totalFailures = 0;
      this.data.goals.push(g);
      imported++;
    });
    if (imported > 0) this.save();
    return { ok: true, imported };
  }
};

behaviorTracker.load();
module.exports = { behaviorTracker, GOAL_STATUS };
