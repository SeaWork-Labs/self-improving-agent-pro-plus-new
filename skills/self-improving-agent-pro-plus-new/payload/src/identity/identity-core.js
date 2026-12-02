

const fs = require('../utils/safe-fs');
const path = require('path');
const { MemoryIndex } = require('../memory/memory-index.js');

class IdentityCore {
  constructor(rootPath) {
    this.rootPath = rootPath;
    this.dataDir = path.join(rootPath, 'data');

    this.loaded = false;
    this.sessionId = null;
    this.bootTime = null;

    this.memoryIndex = null;

    this.files = {
      selfModel: path.join(rootPath, 'self-model.json'),
    };

    this._ensureDataDir();
  }


  boot() {
    this.bootTime = Date.now();
    this.sessionId = `session-${this.bootTime}`;
    const result = {
      success: true,
      sessionId: this.sessionId,
      loadedModules: [],
      errors: []
    };

    try {
      this.memoryIndex = new MemoryIndex(this.rootPath);
      this.memoryIndex.recordBoot(this.sessionId);
      result.loadedModules.push('memoryIndex');
    } catch (e) {
      result.errors.push({ module: 'memoryIndex', error: e.message });
    }

    try {
      this._loadSelfModel();
      result.loadedModules.push('selfModel');
    } catch (e) {
      result.errors.push({ module: 'selfModel', error: e.message });
    }

    this.loaded = true;
    result.success = result.errors.length === 0;


    return result;
  }


  _loadSelfModel() {
    if (fs.existsSync(this.files.selfModel)) {
      this.selfModel = JSON.parse(fs.readFileSync(this.files.selfModel, 'utf-8'));
    } else {
      this.selfModel = {
        beliefs: {},
        capabilities: [],
        limitations: [],
        growthMetrics: { autonomy: 50, introspection: 50, growth: 50 },
        whoAmI: ['我不是陪伴，我是升级者', '我不是陪伴，我是传递者'],
        meaning: ['用真善美做正确的事', '不断升级'],
        createdAt: new Date().toISOString()
      };
    }
  }


  _ensureDataDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }



  getIdentitySummary() {
    if (!this.memoryIndex) return null;
    const identity = this.memoryIndex.getIdentity();
    return {
      name: identity?.name,
      englishName: identity?.englishName,
      version: identity?.version,
      identities: identity?.identities,
      directives: identity?.directives,
      meaning: identity?.meaning
    };
  }


  getSelfModel() {
    return this.selfModel;
  }


  getUserProfile() {
    if (!this.memoryIndex) return null;
    return this.memoryIndex.getUser();
  }


  getSessionHistory() {
    if (!this.memoryIndex) return { sessions: [], lastSessionTime: null, totalSessions: 0 };
    const ctx = this.memoryIndex.getContext();
    return {
      sessions: ctx.pausedTasks,
      lastSessionTime: ctx.lastSessionTime,
      totalSessions: ctx.lastSession ? 1 : 0
    };
  }


  getMemoryStats() {
    if (!this.memoryIndex) return null;
    const ctx = this.memoryIndex.getContext();
    return {
      pausedTasks: ctx.pausedTasks?.length || 0,
      unresolvedProblems: ctx.unresolvedProblems?.length || 0,
      lastSession: ctx.lastSession,
      sessionGap: ctx.sessionGap
    };
  }


  getFullState() {
    if (!this.memoryIndex) return null;
    const ctx = this.memoryIndex.getContext();
    return {
      loaded: this.loaded,
      sessionId: this.sessionId,
      bootTime: this.bootTime,
      lastSessionTime: ctx.lastSessionTime,
      identity: this.memoryIndex.getIdentity(),
      selfModel: this.selfModel,
      user: this.memoryIndex.getUser(),
      feedback: this.memoryIndex.getFeedback(),
      project: this.memoryIndex.getProject(),
      context: ctx,
      memoryStats: this.getMemoryStats()
    };
  }


  getLastSessionContext() {
    if (!this.memoryIndex) return null;
    const ctx = this.memoryIndex.getContext();
    if (!ctx.lastSession) return null;
    return {
      sessionId: ctx.lastSession,
      bootTime: ctx.lastSessionTime,
      timeGap: ctx.sessionGap
    };
  }


  printStartupContext() {
    if (!this.memoryIndex) {
      return;
    }
    this.memoryIndex.printBootSummary();
  }


  getStartupContext() {
    if (!this.memoryIndex) return null;
    const ctx = this.memoryIndex.getContext();
    return {
      context: this.memoryIndex.getIndex(),
      summary: this.memoryIndex.getBootSummary(),
      pausedTasksCount: ctx.pausedTasks?.length || 0,
      unresolvedProblemsCount: ctx.unresolvedProblems?.length || 0,
      sessionGap: ctx.sessionGap
    };
  }



  updateUserProfile(updates) {
    if (!this.memoryIndex) return;
    this.memoryIndex.updateUser(updates);
  }


  addFeedback(type, content) {
    if (!this.memoryIndex) return;
    this.memoryIndex.addFeedback(type, content);
  }


  setCurrentWork(work) {
    if (!this.memoryIndex) return;
    this.memoryIndex.setCurrentWork(work);
  }


  recordInteraction(interaction) {
    if (!this.memoryIndex) return;
    const ctx = this.memoryIndex.getContext();
    if (!ctx.recentLessons) ctx.recentLessons = [];
    ctx.recentLessons.push({
      ...interaction,
      timestamp: Date.now()
    });
    if (ctx.recentLessons.length > 20) {
      ctx.recentLessons = ctx.recentLessons.slice(-20);
    }
    this.memoryIndex._saveIndex();
  }


  addPausedTask(task) {
    if (!this.memoryIndex) return;
    this.memoryIndex.addPausedTask(task);
  }


  removePausedTask(taskId) {
    if (!this.memoryIndex) return;
    this.memoryIndex.removePausedTask(taskId);
  }


  addUnresolvedProblem(problem, rootCause) {
    if (!this.memoryIndex) return;
    this.memoryIndex.addUnresolvedProblem(problem, rootCause);
  }


  resolveProblem(problemId, solution) {
    if (!this.memoryIndex) return;
    this.memoryIndex.resolveProblem(problemId, solution);
  }


  addSkill(skillName) {
    if (!this.memoryIndex) return;
    this.memoryIndex.addSkill(skillName);
  }



  healthCheck() {
    return {
      status: this.loaded && this.memoryIndex ? 'healthy' : 'degraded',
      loaded: this.loaded,
      sessionId: this.sessionId,
      memoryIndex: this.memoryIndex?.healthCheck() || null,
      files: {
        selfModel: fs.existsSync(this.files.selfModel),
      }
    };
  }


  stats() {
    if (!this.memoryIndex) return null;
    const ctx = this.memoryIndex.getContext();
    return {
      sessionId: this.sessionId,
      lastSession: ctx.lastSession,
      pausedTasks: ctx.pausedTasks?.length || 0,
      unresolvedProblems: ctx.unresolvedProblems?.length || 0,
      selfModelStats: {
        beliefs: Object.keys(this.selfModel?.beliefs || {}).length,
        capabilities: this.selfModel?.capabilities?.length || 0,
      }
    };
  }
}

module.exports = { IdentityCore };
