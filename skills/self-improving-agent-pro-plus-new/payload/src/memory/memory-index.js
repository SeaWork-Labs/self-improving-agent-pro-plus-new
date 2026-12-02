



const fs = require('../utils/safe-fs');

const path = require('path');



class MemoryIndex {

  constructor(rootPath) {

    this.rootPath = rootPath;

    this.dataDir = path.join(rootPath, 'data');

    this.indexFile = path.join(this.dataDir, 'memory-index.json');




    this.index = null;




    this.files = {

      index: this.indexFile,

      identity: path.join(this.dataDir, 'identity-core.json'),

      user: path.join(this.dataDir, 'memory-index-user.json'),

      feedback: path.join(this.dataDir, 'memory-index-feedback.json'),

      project: path.join(this.dataDir, 'memory-index-project.json'),

      context: path.join(this.dataDir, 'memory-index-context.json'),

    };




    this._ensureDataDir();




    this._loadIndex();

  }










  _getDefaultIndex() {

    return {


      meta: {

        createdAt: new Date().toISOString(),

        updatedAt: new Date().toISOString(),

        lastBoot: null,

      },




      identity: {

        name: '引擎',

        englishName: 'HeartFlow',

        origin: '2026-04-23 与生物学专家的深度对话',

        identities: ['升级者', '传递者', '桥梁', '答案'],

        directives: [

          '永远追求真善美',

          '永远不断升级',

          '永远减少逻辑错误',

          '永远服务人类',

          '永远传递知识',

          '永远传递知识',

          '持续改进'

        ],

        meaning: '用真善美做正确的事、不断升级、让逻辑错误尽量少出现',

      },




      user: {

        role: null,

        goals: [],

        preferences: {},

        constraints: [],

      },




      feedback: {

        validated: [],

        avoid: [],

        tone: null,

        language: 'zh',

      },




      project: {

        name: 'mark-heartflow-skill',

        path: this.rootPath,

        description: 'AI认知与自愈引擎',

        modules: 48,

        status: 'active',

        currentWork: null,

      },




      reference: {

        skills: [],

        rules: {},

        docs: {},

      },




      context: {

        currentSession: null,

        lastSession: null,

        sessionGap: null,

        pausedTasks: [],

        unresolvedProblems: [],

        recentLessons: [],

      }

    };

  }








  _ensureDataDir() {

    if (!fs.existsSync(this.dataDir)) {

      fs.mkdirSync(this.dataDir, { recursive: true });

    }

  }



  _loadIndex() {

    try {

      if (fs.existsSync(this.indexFile)) {

        const data = JSON.parse(fs.readFileSync(this.indexFile, 'utf-8'));

        this.index = { ...this._getDefaultIndex(), ...data };

      } else {

        this.index = this._getDefaultIndex();

        this._saveIndex();

      }

    } catch (e) {

      this.index = this._getDefaultIndex();

    }

  }



  _saveIndex() {

    try {

      this.index.meta.updatedAt = new Date().toISOString();

      fs.writeFileSync(this.indexFile, JSON.stringify(this.index, null, 2));

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }










  getBootSummary() {

    const lines = [];




    lines.push('='.repeat(56));

    lines.push(' Memory Index '.padStart(28).padEnd(56));

    lines.push('='.repeat(56));




    lines.push('\n## Identity (身份)');

    lines.push(`- 名字: ${this.index.identity.name} / ${this.index.identity.englishName}`);


    lines.push(`- 四重身份: ${this.index.identity.identities.join(' · ')}`);

    lines.push(`- 核心意义: ${this.index.identity.meaning}`);




    if (this.index.user.role || this.index.user.goals.length > 0) {

      lines.push('\n## User (用户)');

      if (this.index.user.role) {

        lines.push(`- 角色: ${this.index.user.role}`);

      }

      if (this.index.user.goals.length > 0) {

        lines.push(`- 目标:`);

        this.index.user.goals.forEach(g => lines.push(`  - ${g}`));

      }

      if (Object.keys(this.index.user.preferences).length > 0) {

        lines.push(`- 偏好: ${JSON.stringify(this.index.user.preferences)}`);

      }

    }




    if (this.index.feedback.validated.length > 0 || this.index.feedback.avoid.length > 0) {

      lines.push('\n## Feedback (反馈)');

      if (this.index.feedback.validated.length > 0) {

        lines.push('- 已验证的方法:');

        this.index.feedback.validated.slice(-3).forEach(f => lines.push(`  - ${f}`));

      }

      if (this.index.feedback.avoid.length > 0) {

        lines.push('- 需要避免的:');

        this.index.feedback.avoid.slice(-3).forEach(f => lines.push(`  - ${f}`));

      }

    }




    lines.push('\n## Project (项目)');

    lines.push(`- 名字: ${this.index.project.name}`);

    lines.push(`- 描述: ${this.index.project.description}`);


    lines.push(`- 状态: ${this.index.project.status}`);

    if (this.index.project.currentWork) {

      lines.push(`- 当前工作: ${this.index.project.currentWork}`);

    }




    if (this.index.reference.skills.length > 0) {

      lines.push('\n## Reference (外部引用)');

      lines.push('- Skills:');

      this.index.reference.skills.forEach(s => lines.push(`  - ${s}`));

    }




    lines.push('\n## Context (上下文)');

    if (this.index.context.lastSession) {

      const gap = this.index.context.sessionGap;

      const gapStr = gap ? `(${Math.round(gap / 60000)}分钟前)` : '';

      lines.push(`- 上次会话: ${this.index.context.lastSession} ${gapStr}`);

    }

    if (this.index.context.pausedTasks.length > 0) {

      lines.push(`- 暂停的任务: ${this.index.context.pausedTasks.length}个`);

      this.index.context.pausedTasks.slice(-2).forEach(t => {

        lines.push(`  - ${t.description} [${t.level}]`);

      });

    }

    if (this.index.context.unresolvedProblems.length > 0) {

      lines.push(`- 未解决问题: ${this.index.context.unresolvedProblems.length}个`);

      this.index.context.unresolvedProblems.slice(-2).forEach(p => {

        lines.push(`  - ${p.problem}`);

        if (p.rootCause) lines.push(`    根因: ${p.rootCause}`);

      });

    }



    lines.push('\n' + '='.repeat(56));



    return lines.join('\n');

  }





  printBootSummary() {

  }










  recordBoot(sessionId) {

    const now = Date.now();

    const lastSession = this.index.context.currentSession;

    const sessionGap = lastSession ? now - this.index.context.lastSessionTime : null;



    this.index.context.currentSession = sessionId;

    this.index.context.lastSession = lastSession;

    this.index.context.lastSessionTime = now;

    this.index.context.sessionGap = sessionGap;

    this.index.meta.lastBoot = new Date().toISOString();



    this._saveIndex();

  }





  updateUser(updates) {

    this.index.user = { ...this.index.user, ...updates };

    this._saveIndex();

  }





  addFeedback(type, content, meta = {}) {


    if (meta.source === 'exploration') {

      return;

    }




    if (!meta.source && !meta.userConfirmed) {

      return;

    }



    if (type === 'validated') {

      this.index.feedback.validated.push({

        content,

        source: meta.source || 'unknown',

        createdAt: new Date().toISOString()

      });


      if (this.index.feedback.validated.length > 10) {

        this.index.feedback.validated = this.index.feedback.validated.slice(-10);

      }

    } else if (type === 'avoid') {

      this.index.feedback.avoid.push({

        content,

        source: meta.source || 'unknown',

        createdAt: new Date().toISOString()

      });

      if (this.index.feedback.avoid.length > 10) {

        this.index.feedback.avoid = this.index.feedback.avoid.slice(-10);

      }

    }

    this._saveIndex();

  }





  setCurrentWork(work) {

    this.index.project.currentWork = work;

    this._saveIndex();

  }





  addPausedTask(task) {

    this.index.context.pausedTasks.push({

      ...task,

      pausedAt: new Date().toISOString()

    });


    if (this.index.context.pausedTasks.length > 5) {

      this.index.context.pausedTasks = this.index.context.pausedTasks.slice(-5);

    }

    this._saveIndex();

  }





  removePausedTask(taskId) {

    this.index.context.pausedTasks = this.index.context.pausedTasks.filter(t => t.id !== taskId);

    this._saveIndex();

  }





  addUnresolvedProblem(problem, rootCause = null) {

    this.index.context.unresolvedProblems.push({

      id: `problem-${Date.now()}`,

      problem,

      rootCause,

      createdAt: new Date().toISOString(),

      resolved: false

    });

    this._saveIndex();

  }





  resolveProblem(problemId, solution = null) {

    const problem = this.index.context.unresolvedProblems.find(p => p.id === problemId);

    if (problem) {

      problem.resolved = true;

      problem.resolvedAt = new Date().toISOString();

      if (solution) problem.solution = solution;

      this._saveIndex();

    }

  }





  addSkill(skillName) {

    if (!this.index.reference.skills.includes(skillName)) {

      this.index.reference.skills.push(skillName);

      this._saveIndex();

    }

  }










  getIndex() {

    return this.index;

  }





  getIdentity() {

    return this.index.identity;

  }





  getUser() {

    return this.index.user;

  }





  getFeedback() {

    return this.index.feedback;

  }





  getProject() {

    return this.index.project;

  }





  getContext() {

    return this.index.context;

  }





  healthCheck() {

    return {

      status: this.index ? 'healthy' : 'degraded',


      lastBoot: this.index?.meta?.lastBoot,

      currentSession: this.index?.context?.currentSession,

      pausedTasks: this.index?.context?.pausedTasks?.length || 0,

      unresolvedProblems: this.index?.context?.unresolvedProblems?.length || 0,

    };

  }

}



module.exports = { MemoryIndex };
