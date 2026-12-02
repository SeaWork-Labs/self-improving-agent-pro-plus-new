



const fs = require('../utils/safe-fs');

const path = require('path');





const TASK_LEVEL = {

  GLOBAL: 'global',

  MODULE: 'module',

  IMPLEMENTATION: 'implementation'

};





const PROBLEM_PRIORITY = {

  CRITICAL: 'critical',

  HIGH: 'high',

  MEDIUM: 'medium',

  LOW: 'low'

};





const COGNITIVE_STATE = {

  IDLE: 'idle',

  UNDERSTANDING: 'understanding',

  READING: 'reading',

  ANALYZING: 'analyzing',

  IMPLEMENTING: 'implementing',

  SUMMARIZING: 'summarizing',

  PAUSED: 'paused',

  COMPLETED: 'completed'

};



class CognitiveProtocol {

  constructor(rootPath, identityCore) {

    this.rootPath = rootPath;

    this.dataDir = path.join(rootPath, 'data');

    this.identityCore = identityCore;




    this.state = COGNITIVE_STATE.IDLE;

    this.currentTask = null;

    this.currentLevel = null;




    this.checkpoints = [];

    this.lastCheckpointIndex = 0;




    this.pausedTasks = [];




    this.files = {

      checkpoints: path.join(this.dataDir, 'cognitive-checkpoints.json'),

      pausedTasks: path.join(this.dataDir, 'cognitive-paused-tasks.json'),

      problemBank: path.join(this.dataDir, 'cognitive-problem-bank.json'),

      currentSession: path.join(this.dataDir, 'cognitive-current-session.json')

    };




    if (process.env.HEARTFLOW_DEBUG) {

      this._ensureDataDir();

    }




    this.problemBank = this._loadProblemBank();





  }










  getStartupContext() {

    const context = {

      identity: this.identityCore?.getIdentitySummary() || null,

      selfModel: this.identityCore?.getSelfModel() || null,

      sessionHistory: this.identityCore?.getSessionHistory() || null,

      lastSessionContext: this.identityCore?.getLastSessionContext() || null,

      pausedTasks: this.pausedTasks,

      recentProblems: this.problemBank.slice(-5),

      memoryStats: this.identityCore?.getMemoryStats() || null,

      checkpoints: this.checkpoints.filter(c => !c.completed)

    };




    const summary = this._generateStartupSummary(context);



    return {

      context,

      summary,

      pausedTasksCount: this.pausedTasks.length,

      unresolvedProblemsCount: this.problemBank.filter(p => !p.resolved).length

    };

  }





  _generateStartupSummary(context) {

    const lines = [];




    if (context.identity) {

      lines.push(`【身份】${context.identity.name} / ${context.identity.englishName}`);

      lines.push(`  四重身份：${context.identity.identities?.join(' · ')}`);

      lines.push(`  核心意义：${context.identity.meaning}`);

    }




    if (context.lastSessionContext) {

      const gapHours = Math.round((Date.now() - context.lastSessionContext.bootTime) / 3600000);

      lines.push(`\n【上次会话】${gapHours}小时前 (${context.lastSessionContext.sessionId})`);

    }




    if (context.pausedTasks.length > 0) {

      lines.push(`\n【未完成的任务】(${context.pausedTasks.length}个)`);

      context.pausedTasks.forEach((task, i) => {

        lines.push(`  ${i + 1}. ${task.description} [${task.level}]`);

        if (task.stuckPoint) {

          lines.push(`     卡在：${task.stuckPoint}`);

        }

      });

    }




    const unresolved = context.recentProblems.filter(p => !p.resolved);

    if (unresolved.length > 0) {

      lines.push(`\n【未解决的难题】(${unresolved.length}个)`);

      unresolved.slice(-3).forEach((p, i) => {

        lines.push(`  ${i + 1}. ${p.problem}`);

        if (p.rootCause) {

          lines.push(`     根因：${p.rootCause}`);

        }

      });

    }



    return lines.join('\n');

  }





  printStartupContext() {

  const { summary, pausedTasksCount, unresolvedProblemsCount } = this.getStartupContext();



  return summary;

  }










  analyzeTaskLevel(taskDescription) {

    const text = taskDescription.toLowerCase();




    const globalKeywords = [

      '是什么', '为什么', '目的', '目标', '架构', '设计',

      '整体', '全局', '概念', '原理', '意义', '价值',

      '做什么', '干什么', '用来做', '用来干什么'

    ];




    const moduleKeywords = [

      '模块', '组件', '哪个', '关系', '交互', '接口',

      '调用', '哪个文件', '哪个模块', '怎么组织', '结构'

    ];




    const implementationKeywords = [

      '怎么写', '代码', '实现', '函数', '类', '变量',

      '写', '改', '修复', 'bug', '错误', '怎么改',

      '逻辑', '算法', '语法', '调用'

    ];




    let globalScore = 0;

    let moduleScore = 0;

    let implementationScore = 0;



    globalKeywords.forEach(kw => { if (text.includes(kw)) globalScore++; });

    moduleKeywords.forEach(kw => { if (text.includes(kw)) moduleScore++; });

    implementationKeywords.forEach(kw => { if (text.includes(kw)) implementationScore++; });




    let level = TASK_LEVEL.GLOBAL;

    let maxScore = globalScore;



    if (moduleScore > maxScore) {

      level = TASK_LEVEL.MODULE;

      maxScore = moduleScore;

    }

    if (implementationScore > maxScore) {

      level = TASK_LEVEL.IMPLEMENTATION;

      maxScore = implementationScore;

    }




    const reasoning = [];

    reasoning.push(`任务包含"${taskDescription.substring(0, 20)}..."`);

    reasoning.push(`全局层得分: ${globalScore}, 模块层得分: ${moduleScore}, 实现层得分: ${implementationScore}`);

    reasoning.push(`判定为: ${level}层`);




    const suggestions = this._getLevelSuggestions(level, taskDescription);



    return {

      level,

      confidence: maxScore > 0 ? Math.min(0.9, 0.5 + maxScore * 0.2) : 0.5,

      reasoning: reasoning.join(' | '),

      suggestions,

      levelName: {

        [TASK_LEVEL.GLOBAL]: '全局层',

        [TASK_LEVEL.MODULE]: '模块层',

        [TASK_LEVEL.IMPLEMENTATION]: '实现层'

      }[level]

    };

  }





  _getLevelSuggestions(level, taskDescription) {

    switch (level) {

      case TASK_LEVEL.GLOBAL:

        return [

          '先停下来，想清楚这个东西是干什么的',

          '为什么需要这个？它的价值是什么？',

          '先读README和架构文档，而不是代码'

        ];

      case TASK_LEVEL.MODULE:

        return [

          '先找到相关的模块，理解模块之间的关系',

          '画一张模块关系图，再进入具体实现',

          '问：哪个模块管这个？它依赖谁？'

        ];

      case TASK_LEVEL.IMPLEMENTATION:

        return [

          '先理解这个问题属于哪个层级，避免直接从代码开始',

          '但如果已经确定是实现层：找到具体文件，理解上下文',

          '不要改完代码就结束，要验证逻辑'

        ];

    }

  }





  understand(taskDescription) {


    const levelAnalysis = this.analyzeTaskLevel(taskDescription);




    this.state = COGNITIVE_STATE.UNDERSTANDING;

    this.currentTask = taskDescription;

    this.currentLevel = levelAnalysis.level;




    const understanding = {

      iUnderstand: `我理解这件事是关于"${taskDescription}"的`,

      level: levelAnalysis.levelName,

      levelConfidence: levelAnalysis.confidence,

      reasoning: levelAnalysis.reasoning,

      suggestions: levelAnalysis.suggestions,

      myNextStep: `我要先去${this._getNextStep(levelAnalysis.level)}`

    };



    return understanding;

  }





  _getNextStep(level) {

    switch (level) {

      case TASK_LEVEL.GLOBAL:

        return '确认这件事的目的和价值，再决定要不要做';

      case TASK_LEVEL.MODULE:

        return '找到相关的模块，理解它们之间的关系';

      case TASK_LEVEL.IMPLEMENTATION:

        return '找到具体代码位置，理解上下文';

    }

  }










  createCheckpoint(summary, context = {}) {

    const checkpoint = {

      id: `cp-${Date.now()}`,

      index: this.checkpoints.length,

      summary,

      context: {

        currentTask: this.currentTask,

        currentLevel: this.currentLevel,

        filesRead: context.filesRead || [],

        linesRead: context.linesRead || 0,

        ...context

      },

      timestamp: new Date().toISOString(),

      completed: false

    };



    this.checkpoints.push(checkpoint);

    this.lastCheckpointIndex = this.checkpoints.length - 1;




    this._saveCheckpoints();



    return checkpoint;

  }





  shouldSummarize(currentLines, threshold = 3000) {


    if (this.checkpoints.length === 0) {

      return currentLines >= threshold;

    }



    const lastCheckpoint = this.checkpoints[this.checkpoints.length - 1];

    const linesSinceLastCheckpoint = currentLines - (lastCheckpoint.context.linesRead || 0);



    return linesSinceLastCheckpoint >= threshold;

  }





  getCheckpointHistory() {

    return this.checkpoints.map((cp, i) => ({

      id: cp.id,

      index: i,

      summary: cp.summary,

      timestamp: cp.timestamp,

      completed: cp.completed,

      linesRead: cp.context.linesRead

    }));

  }





  completeCheckpoint(checkpointId) {

    const checkpoint = this.checkpoints.find(cp => cp.id === checkpointId);

    if (checkpoint) {

      checkpoint.completed = true;

      this._saveCheckpoints();

    }

  }










  addProblem(problem, rootCause, solution = null, priority = null) {

    const inferredPriority = priority || this._inferPriority(problem, rootCause);

    const entry = {

      id: `problem-${Date.now()}`,

      problem,

      rootCause,

      solution,

      priority: inferredPriority,

      resolved: false,

      resolvedAt: null,

      createdAt: new Date().toISOString(),

      tags: this._extractTags(problem)

    };



    this.problemBank.push(entry);

    this._saveProblemBank();



    return entry;

  }





  _inferPriority(problem, rootCause) {

    const text = `${problem} ${rootCause || ''}`.toLowerCase();

    const criticalPatterns = ['崩溃', 'crash', '数据丢失', 'data loss', '安全漏洞', 'security', '无限循环', 'deadlock'];

    const highPatterns = ['失败', 'fail', '错误', 'error', '异常', 'exception', '阻塞', 'block'];

    const mediumPatterns = ['性能', 'performance', '警告', 'warning', '不兼容', 'incompatible'];



    if (criticalPatterns.some(p => text.includes(p))) return PROBLEM_PRIORITY.CRITICAL;

    if (highPatterns.some(p => text.includes(p))) return PROBLEM_PRIORITY.HIGH;

    if (mediumPatterns.some(p => text.includes(p))) return PROBLEM_PRIORITY.MEDIUM;

    return PROBLEM_PRIORITY.LOW;

  }





  getPrioritizedProblems() {

    const order = [PROBLEM_PRIORITY.CRITICAL, PROBLEM_PRIORITY.HIGH, PROBLEM_PRIORITY.MEDIUM, PROBLEM_PRIORITY.LOW];

    return this.problemBank

      .filter(p => !p.resolved)

      .sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority));

  }





  detectProblemPatterns(minOccurrences = 2) {

    const tagCounts = {};

    for (const p of this.problemBank) {

      for (const tag of p.tags) {

        if (!tagCounts[tag]) tagCounts[tag] = { tag, count: 0, problems: [] };

        tagCounts[tag].count++;

        tagCounts[tag].problems.push(p);

      }

    }

    return Object.values(tagCounts)

      .filter(t => t.count >= minOccurrences)

      .map(t => ({

        pattern: t.tag,

        occurrences: t.count,

        unresolved: t.problems.filter(p => !p.resolved).length,

        firstSeen: new Date(Math.min(...t.problems.map(p => new Date(p.createdAt).getTime()))),

        lastSeen: new Date(Math.max(...t.problems.map(p => new Date(p.createdAt).getTime())))

      }))

      .sort((a, b) => b.occurrences - a.occurrences);

  }





  resolveProblem(problemId, solution = null) {

    const problem = this.problemBank.find(p => p.id === problemId);

    if (problem) {

      problem.resolved = true;

      problem.resolvedAt = new Date().toISOString();

      if (solution) {

        problem.solution = solution;

      }

      this._saveProblemBank();

    }

  }





  getUnresolvedProblems() {

    return this.problemBank.filter(p => !p.resolved);

  }





  searchProblems(query) {

    const q = query.toLowerCase();

    return this.problemBank.filter(p =>

      p.problem.toLowerCase().includes(q) ||

      p.rootCause?.toLowerCase().includes(q) ||

      p.tags.some(t => t.toLowerCase().includes(q))

    );

  }





  _extractTags(text) {

    const tags = [];

    const tagPatterns = [

      /bug|错误|修复/g,

      /性能|优化/g,

      /内存|泄漏/g,

      /并发|线程/g,

      /安全|漏洞/g,

      /接口|api/g,

      /数据库|db/g

    ];



    tagPatterns.forEach(pattern => {

      const match = text.match(pattern);

      if (match) {

        tags.push(match[0]);

      }

    });



    return tags.length > 0 ? tags : ['general'];

  }










  pauseTask(stuckPoint, nextStep = null) {

    if (!this.currentTask) {

      return { success: false, message: '没有正在进行的任务' };

    }



    const pausedTask = {

      id: `paused-${Date.now()}`,

      task: this.currentTask,

      level: this.currentLevel,

      state: this.state,

      stuckPoint,

      nextStep,

      pausedAt: new Date().toISOString(),

      checkpoints: this.checkpoints.slice(-5),

      context: {

        checkpointsCount: this.checkpoints.length,

        problemsCount: this.problemBank.length

      }

    };



    this.pausedTasks.push(pausedTask);

    this.state = COGNITIVE_STATE.PAUSED;




    this._savePausedTasks();

    this._saveCurrentSession();




    this.currentTask = null;

    this.currentLevel = null;



    return {

      success: true,

      pausedTask,

      message: `任务已暂停，下次会话可以继续: ${pausedTask.id}`

    };

  }





  continueTask(pausedTaskId = null) {

    let taskToResume;



    if (pausedTaskId) {

      taskToResume = this.pausedTasks.find(t => t.id === pausedTaskId);

    } else {


      taskToResume = this.pausedTasks[this.pausedTasks.length - 1];

    }



    if (!taskToResume) {

      return { success: false, message: '没有找到可继续的任务' };

    }




    this.currentTask = taskToResume.task;

    this.currentLevel = taskToResume.level;

    this.state = COGNITIVE_STATE.IDLE;




    if (taskToResume.checkpoints) {

      this.checkpoints = taskToResume.checkpoints;

    }




    this.pausedTasks = this.pausedTasks.filter(t => t.id !== taskToResume.id);

    this._savePausedTasks();



    return {

      success: true,

      resumedTask: taskToResume,

      context: taskToResume

    };

  }





  getPausedTasks() {

    return this.pausedTasks.map(t => ({

      id: t.id,

      task: t.task,

      level: t.level,

      stuckPoint: t.stuckPoint,

      nextStep: t.nextStep,

      pausedAt: t.pausedAt

    }));

  }








  _ensureDataDir() {

    if (!fs.existsSync(this.dataDir)) {

      fs.mkdirSync(this.dataDir, { recursive: true });

    }

  }



  _loadProblemBank() {

    try {

      if (fs.existsSync(this.files.problemBank)) {

        return JSON.parse(fs.readFileSync(this.files.problemBank, 'utf-8'));

      }

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }

    return [];

  }





  _saveProblemBank() {

    try {

      if (!process.env.HEARTFLOW_DEBUG) return;

      fs.writeFileSync(this.files.problemBank, JSON.stringify(this.problemBank, null, 2));

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }



  _loadPausedTasks() {

    try {

      if (fs.existsSync(this.files.pausedTasks)) {

        return JSON.parse(fs.readFileSync(this.files.pausedTasks, 'utf-8'));

      }

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }

    return [];

  }





  _savePausedTasks() {

    try {

      if (!process.env.HEARTFLOW_DEBUG) return;

      fs.writeFileSync(this.files.pausedTasks, JSON.stringify(this.pausedTasks, null, 2));

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }





  _saveCheckpoints() {

    try {

      if (!process.env.HEARTFLOW_DEBUG) return;

      fs.writeFileSync(this.files.checkpoints, JSON.stringify(this.checkpoints, null, 2));

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }





  _saveCurrentSession() {

    try {

      if (!process.env.HEARTFLOW_DEBUG) return;

      fs.writeFileSync(this.files.currentSession, JSON.stringify({

        currentTask: this.currentTask,

        currentLevel: this.currentLevel,

        state: this.state,

        timestamp: new Date().toISOString()

      }, null, 2));

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }










  getStatus() {

    return {

      state: this.state,

      currentTask: this.currentTask,

      currentLevel: this.currentLevel,

      checkpointsCount: this.checkpoints.length,

      pausedTasksCount: this.pausedTasks.length,

      problemsCount: this.problemBank.length,

      unresolvedProblemsCount: this.problemBank.filter(p => !p.resolved).length

    };

  }





  stats() {

    const unresolved = this.problemBank.filter(p => !p.resolved);

    const byPriority = {};

    for (const p of unresolved) {

      const pri = p.priority || PROBLEM_PRIORITY.LOW;

      byPriority[pri] = (byPriority[pri] || 0) + 1;

    }

    const patterns = this.detectProblemPatterns();



    return {

      state: this.state,

      currentTask: this.currentTask ? this.currentTask.substring(0, 50) : null,

      currentLevel: this.currentLevel,

      checkpointsTotal: this.checkpoints.length,

      checkpointsCompleted: this.checkpoints.filter(c => c.completed).length,

      pausedTasks: this.pausedTasks.length,

      problemsTotal: this.problemBank.length,

      problemsResolved: this.problemBank.filter(p => p.resolved).length,

      problemsUnresolved: unresolved.length,

      unresolvedByPriority: byPriority,

      recurringPatterns: patterns.length > 0 ? patterns.map(p => `${p.pattern}(${p.occurrences}x)`) : []

    };

  }

}



module.exports = { CognitiveProtocol, TASK_LEVEL, COGNITIVE_STATE, PROBLEM_PRIORITY };
