

const path = require('path');

const COHERENCE_THRESHOLD = 0.3;

const LayerStatus = {
  SUCCESS: 'success',
  DEGRADED: 'degraded',
  FAILED: 'failed',
  SKIPPED: 'skipped'
};

class InputValidation {
  constructor(input) {
    this.raw = input;
    this.isValid = true;
    this.normalized = input;
    this.issues = [];
    this._validate();
  }

  _validate() {
    if (!this.raw || typeof this.raw !== 'string') {
      this.isValid = false;
      this.issues.push({ type: 'invalid_type', message: '输入必须是字符串' });
      return;
    }
    const trimmed = this.raw.trim();
    if (trimmed.length === 0) {
      this.isValid = false;
      this.issues.push({ type: 'empty_input', message: '输入为空' });
      return;
    }
    if (trimmed.length < 2) {
      this.issues.push({ type: 'too_short', message: `输入过短(${trimmed.length}字符)，联想效果可能不佳` });
    }
    if (trimmed.length > 10000) {
      this.issues.push({ type: 'too_long', message: `输入过长(${trimmed.length}字符)，将截断至10000字符` });
      this.normalized = trimmed.slice(0, 10000);
    } else {
      this.normalized = trimmed;
    }
  }

  getStatus() {
    if (!this.isValid) return 'invalid';
    if (this.issues.length > 0) return 'warning';
    return 'clean';
  }
}

class CoherenceChecker {

  static checkLexicalChunkCoherence(l1Result, l2Result) {
    if (!l1Result || !l2Result) return { coherent: false, score: 0, issues: ['缺少层结果'] };
    const issues = [];
    const l1Words = (l1Result.words || []).map(w => w.toLowerCase());
    const l2Chunks = (l2Result.chunks || []).map(c => (c.text || '').toLowerCase());

    if (l1Words.length === 0 && l2Chunks.length > 0) {
      issues.push('L1无词汇但L2检测到语块，可能不一致');
    }

    for (const chunk of l2Chunks) {
      const chunkChars = chunk.split('');
      const allCharsInL1 = chunkChars.every(c => l1Words.some(w => w.includes(c)));
      if (!allCharsInL1 && chunkChars.length > 1) {
        issues.push(`L2语块"${chunk}"的部分字符不在L1词汇中`);
      }
    }

    const score = issues.length === 0 ? 1.0 : Math.max(0, 1.0 - issues.length * 0.2);
    return { coherent: score >= COHERENCE_THRESHOLD, score, issues };
  }


  static checkNarrativeChunkCoherence(l2Result, l3Result) {
    if (!l2Result || !l3Result) return { coherent: false, score: 0, issues: ['缺少层结果'] };
    const issues = [];
    const l2Text = (l2Result.originalText || '').toLowerCase();

    const matchedName = l3Result.matchedPrototype?.name || '';
    if (matchedName && l2Text.length > 0) {
      const nameParts = matchedName.toLowerCase().split(/[\s_]+/);
      const overlap = nameParts.filter(p => l2Text.includes(p));
      if (overlap.length === 0 && nameParts.length > 1) {
        issues.push(`L3叙事"${matchedName}"与输入文本无直接词汇重叠`);
      }
    }

    const score = issues.length === 0 ? 1.0 : 0.5;
    return { coherent: score >= COHERENCE_THRESHOLD, score, issues };
  }


  static checkThoughtVectorCoherence(l4Result) {
    if (!l4Result || !l4Result.thoughtVector) {
      return { coherent: false, score: 0, issues: ['缺少L4思想向量'] };
    }
    const issues = [];
    const tv = l4Result.thoughtVector;

    if (tv.emotion) {
      const { pleasure, arousal, dominance } = tv.emotion;
      if (typeof pleasure === 'number' && (pleasure < -1 || pleasure > 1)) {
        issues.push(`情感pleasure值${pleasure}超出[-1,1]范围`);
      }
      if (typeof arousal === 'number' && (arousal < -1 || arousal > 1)) {
        issues.push(`情感arousal值${arousal}超出[-1,1]范围`);
      }
      if (typeof dominance === 'number' && (dominance < -1 || dominance > 1)) {
        issues.push(`情感dominance值${dominance}超出[-1,1]范围`);
      }
    }

    if (tv.activatedConcepts && tv.activatedConcepts.length > 0) {
      const invalidConcepts = tv.activatedConcepts.filter(c => !c || (typeof c === 'object' && !c.name));
      if (invalidConcepts.length > 0) {
        issues.push(`${invalidConcepts.length}个激活概念格式无效`);
      }
    }

    const score = issues.length === 0 ? 1.0 : Math.max(0.3, 1.0 - issues.length * 0.15);
    return { coherent: score >= COHERENCE_THRESHOLD, score, issues };
  }


  static runAllChecks(layers) {
    const results = {};
    const allIssues = [];

    if (layers.L1 && layers.L2) {
      results.lexicalChunk = this.checkLexicalChunkCoherence(layers.L1, layers.L2);
      allIssues.push(...results.lexicalChunk.issues.map(i => `[L1↔L2] ${i}`));
    }
    if (layers.L2 && layers.L3) {
      results.narrativeChunk = this.checkNarrativeChunkCoherence(layers.L2, layers.L3);
      allIssues.push(...results.narrativeChunk.issues.map(i => `[L2↔L3] ${i}`));
    }
    if (layers.L4) {
      results.thoughtVector = this.checkThoughtVectorCoherence(layers.L4);
      allIssues.push(...results.thoughtVector.issues.map(i => `[L4] ${i}`));
    }

    const totalChecks = Object.keys(results).length;
    const coherentCount = Object.values(results).filter(r => r.coherent).length;
    const overallScore = totalChecks > 0 ? coherentCount / totalChecks : 1.0;

    return {
      overallCoherent: overallScore >= COHERENCE_THRESHOLD,
      overallScore,
      detail: results,
      allIssues
    };
  }
}

class ProcessingMetrics {
  constructor() {
    this.layerTimes = {};
    this.layerStatuses = {};
    this.startTime = 0;
    this.totalTime = 0;
    this.coherenceScore = 1.0;
    this.confidenceScore = 1.0;
  }

  start() {
    this.startTime = Date.now();
  }

  recordLayer(layerName, startTime, status = LayerStatus.SUCCESS) {
    const elapsed = Date.now() - startTime;
    this.layerTimes[layerName] = elapsed;
    this.layerStatuses[layerName] = status;
  }

  setCoherence(score) {
    this.coherenceScore = score;
  }

  getSummary() {
    this.totalTime = Date.now() - this.startTime;

    const totalLayerTime = Object.values(this.layerTimes).reduce((a, b) => a + b, 0);
    const failedLayers = Object.entries(this.layerStatuses)
      .filter(([_, s]) => s === LayerStatus.FAILED)
      .map(([name]) => name);
    const degradedLayers = Object.entries(this.layerStatuses)
      .filter(([_, s]) => s === LayerStatus.DEGRADED)
      .map(([name]) => name);

    return {
      totalTime: this.totalTime,
      layerBreakdown: { ...this.layerTimes },
      layerStatuses: { ...this.layerStatuses },
      failedLayers,
      degradedLayers,
      coherenceScore: this.coherenceScore,
      overhead: this.totalTime - totalLayerTime,
      qualityScore: Math.round(
        (this.coherenceScore * 0.4 +
         (failedLayers.length === 0 ? 0.3 : 0) +
         (degradedLayers.length === 0 ? 0.15 : 0.05) +
         (totalLayerTime > 0 ? Math.min(0.15, 5 / totalLayerTime * 0.15) : 0)) * 100
      ) / 100
    };
  }
}

class AssociativeEngine {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    const { LexicalAssociator } = require('./associative-engine/lexical-associator');
    const { ChunkDetector } = require('./associative-engine/chunk-detector');
    const { NarrativeRetriever } = require('./associative-engine/narrative-retriever');
    const { SemanticConverger } = require('./associative-engine/semantic-converger');
    const { WordByWordGenerator } = require('./associative-engine/word-by-word-generator');

    this.lexicalAssociator = new LexicalAssociator(projectRoot);
    this.chunkDetector = new ChunkDetector(projectRoot);
    this.narrativeRetriever = new NarrativeRetriever(projectRoot);
    this.semanticConverger = new SemanticConverger();
    this.wordByWordGenerator = new WordByWordGenerator(projectRoot);
    
    this.lastProcessing = null;
    this.processingLog = [];
    this.metricsHistory = [];
    this.totalProcessed = 0;
    this.successfulProcessed = 0;
  }


  _preprocessInput(input) {
    const validation = new InputValidation(input);
    if (!validation.isValid) {
      return {
        normalized: '',
        validation,
        status: 'invalid'
      };
    }
    return {
      normalized: validation.normalized,
      validation,
      status: validation.getStatus()
    };
  }


  async _safeExecuteLayer(layerName, fn, fallbackResult) {
    const start = Date.now();
    try {
      const result = await fn();
      this.metrics.recordLayer(layerName, start, LayerStatus.SUCCESS);
      return { result, status: LayerStatus.SUCCESS, error: null };
    } catch (e) {
      this.metrics.recordLayer(layerName, start, LayerStatus.FAILED);
      return {
        result: fallbackResult,
        status: LayerStatus.FAILED,
        error: e.message
      };
    }
  }


  async _runParallelLayers(normalizedInput) {
    const l1Start = Date.now();
    const l2Start = Date.now();

    const [l1Result, l2Result] = await Promise.all([
      this._safeExecuteLayer('L1', () => 
        Promise.resolve(this.lexicalAssociator.associateSequence(normalizedInput))
      , { words: [], allAssociations: [], timestamp: new Date().toISOString() }),
      this._safeExecuteLayer('L2', () =>
        Promise.resolve(this.chunkDetector.detectChunks(normalizedInput))
      , { originalText: normalizedInput, chunks: [], tokenCount: 0, timestamp: new Date().toISOString() })
    ]);

    return { l1Result, l2Result };
  }


  _buildDegradedResponse(layers, coherence) {
    const hasL1 = layers.L1 && layers.L1Status !== LayerStatus.FAILED;
    const hasL5 = layers.L5 && layers.L5Status !== LayerStatus.FAILED;

    if (!hasL1 && !hasL5) {
      return {
        response: '我暂时无法理解你的意思，请换一种方式表达。',
        internal: {
          degraded: true,
          reason: 'L1和L5层均失败，无法完成处理',
          layers: layers
        },
        processingTime: this.metrics.totalTime
      };
    }

    if (hasL5) {
      return {
        response: layers.L5.response || '(思考中...)',
        internal: {
          degraded: true,
          reason: '部分层处理失败，结果可能不完整',
          failedLayers: this.metrics.getSummary().failedLayers,
          coherence: coherence,
          layers: layers
        },
        processingTime: this.metrics.totalTime
      };
    }

    return {
      response: `关于"${layers.L1?.words?.slice(0, 3)?.join(' ') || ''}"...`,
      internal: {
        degraded: true,
        reason: '仅有部分层完成处理',
        layers: layers
      },
      processingTime: this.metrics.totalTime
    };
  }


  async process(userInput, userModel = {}) {
    this.metrics = new ProcessingMetrics();
    this.metrics.start();
    const processingStart = Date.now();
    this.totalProcessed++;
    
    const trace = {
      timestamp: new Date().toISOString(),
      userInput,
      layers: {},
      validation: null,
      coherence: null,
      degraded: false
    };

    try {
      const preprocess = this._preprocessInput(userInput);
      trace.validation = {
        issues: preprocess.validation.issues,
        status: preprocess.status
      };

      if (preprocess.status === 'invalid') {
        this.successfulProcessed++;
        const response = preprocess.validation.issues[0]?.message === '输入为空'
          ? '请说些什么，我在这里倾听。'
          : '请提供有效的文字输入。';
        return {
          response,
          internal: {
            validationError: true,
            issues: preprocess.validation.issues,
            inputStatus: preprocess.status
          },
          processingTime: Date.now() - processingStart
        };
      }

      const normalizedInput = preprocess.normalized;

      const { l1Result, l2Result } = await this._runParallelLayers(normalizedInput);
      trace.layers.L1 = l1Result.result;
      trace.layers.L2 = l2Result.result;
      trace.layers.L1Status = l1Result.status;
      trace.layers.L2Status = l2Result.status;

      const semanticInput = {
        associations: trace.layers.L1.allAssociations || [],
        coreConcepts: (trace.layers.L1.allAssociations || []).map(a => a.word).filter((w, i, arr) => arr.indexOf(w) === i)
      };
      const l3Result = await this._safeExecuteLayer('L3', () =>
        Promise.resolve(this.narrativeRetriever.matchNarrative(semanticInput, trace.layers.L2.chunks))
      , { matchedPrototype: null, confidence: 0, alternativeMatches: [] });
      trace.layers.L3 = l3Result.result;
      trace.layers.L3Status = l3Result.status;

      const l4Result = await this._safeExecuteLayer('L4', () =>
        Promise.resolve(this.semanticConverger.converge(
          trace.layers.L1, trace.layers.L2, trace.layers.L3
        ))
      , {
        thoughtVector: { emotion: { pleasure: 0, arousal: 0, dominance: 0 }, activatedConcepts: [], activatedIdioms: [] },
        understoodIntent: 'unknown',
        matchedNarrative: null
      });
      trace.layers.L4 = l4Result.result;
      trace.layers.L4Status = l4Result.status;

      const coherence = CoherenceChecker.runAllChecks({
        L1: trace.layers.L1,
        L2: trace.layers.L2,
        L3: trace.layers.L3,
        L4: trace.layers.L4
      });
      trace.coherence = coherence;
      this.metrics.setCoherence(coherence.overallScore);

      const l5Result = await this._safeExecuteLayer('L5', () =>
        this.wordByWordGenerator.generateResponse(
          trace.layers.L4.thoughtVector,
          userModel,
          200,
          trace.layers.L4.matchedNarrativeDetail || null
        )
      , { response: '我在思考...', wordCount: 0, trace: [] });
      trace.layers.L5 = l5Result.result;
      trace.layers.L5Status = l5Result.status;

      trace.totalTime = Date.now() - processingStart;
      this.lastProcessing = trace;
      this.processingLog.push(trace);
      
      if (this.processingLog.length > 20) {
        this.processingLog.shift();
      }

      if (this.lastProcessing) {
        delete this.lastProcessing.userInput;
      }
      for (const entry of this.processingLog) {
        delete entry.userInput;
      }

      const summary = this.metrics.getSummary();
      const isDegraded = summary.failedLayers.length > 0 || summary.degradedLayers.length > 0;
      trace.degraded = isDegraded;

      if (isDegraded) {
        this.metricsHistory.push(summary);
        if (this.metricsHistory.length > 50) this.metricsHistory.shift();
        return this._buildDegradedResponse(trace.layers, coherence);
      }

      this.successfulProcessed++;
      this.metricsHistory.push(summary);
      if (this.metricsHistory.length > 50) this.metricsHistory.shift();

      return {
        response: trace.layers.L5.response,
        internal: {
          layers: trace.layers,
          thoughtLog: this.semanticConverger.generateThoughtLog(trace.layers.L4),
          wordTrace: trace.layers.L5.trace,
          coherence: {
            score: coherence.overallScore,
            issues: coherence.allIssues
          },
          metrics: summary
        },
        processingTime: trace.totalTime
      };
      
    } catch (e) {
      this.totalProcessed++;
      return {
        response: '我正在思考如何回应你...',
        internal: { error: e.message, degraded: true },
        processingTime: Date.now() - processingStart
      };
    }
  }


  processL1(userInput) {
    return this.lexicalAssociator.associateSequence(userInput);
  }


  processL2(userInput) {
    return this.chunkDetector.detectChunks(userInput);
  }


  processL3(semanticVector, chunks) {
    return this.narrativeRetriever.matchNarrative(semanticVector, chunks);
  }


  processL4(associations, chunks, narrative) {
    return this.semanticConverger.converge(associations, chunks, narrative);
  }


  async processL5(thoughtVector, userModel, narrative = null) {
    return this.wordByWordGenerator.generateResponse(thoughtVector, userModel, 200, narrative);
  }


  getFullTrace() {
    if (!this.lastProcessing) {
      return { status: 'no_processing', message: '无最近处理记录' };
    }
    
    const t = this.lastProcessing;
    
    return {
      timestamp: t.timestamp,
      validation: t.validation ? {
        issues: t.validation.issues,
        status: t.validation.status
      } : null,
      degraded: t.degraded,
      coherence: t.coherence ? {
        overallScore: t.coherence.overallScore,
        overallCoherent: t.coherence.overallCoherent,
        issueCount: t.coherence.allIssues.length,
        issues: t.coherence.allIssues.slice(0, 10)
      } : null,
      L1_associations: {
        wordCount: t.layers.L1.words?.length || 0,
        sample: t.layers.L1.allAssociations?.slice(0, 5) || [],
        status: t.layers.L1Status
      },
      L2_chunks: {
        detected: t.layers.L2.chunks?.length || 0,
        items: t.layers.L2.chunks || [],
        status: t.layers.L2Status
      },
      L3_narrative: {
        matched: t.layers.L3.matchedPrototype?.name || '无匹配',
        confidence: t.layers.L3.confidence,
        alternatives: t.layers.L3.alternativeMatches,
        status: t.layers.L3Status
      },
      L4_convergence: {
        coreConcepts: t.layers.L4.thoughtVector?.activatedConcepts?.slice(0, 5) || [],
        idioms: t.layers.L4.activatedIdioms || [],
        matchedStory: t.layers.L4.matchedNarrative,
        understoodIntent: t.layers.L4.understoodIntent ? '[已脱敏]' : null,
        emotionVector: null,
        status: t.layers.L4Status
      },
      L5_generation: {
        response: '[已脱敏]',
        wordCount: t.layers.L5.wordCount,
        trace: [],
        status: t.layers.L5Status
      },
      processingTime: t.totalTime
    };
  }


  getLastProcessing() {
    if (!this.processingLog || this.processingLog.length === 0) {
      return [];
    }
    return this.processingLog.slice(-3).map(entry => ({
      timestamp: entry.timestamp,
      validation: entry.validation,
      degraded: entry.degraded,
      coherence: entry.coherence ? {
        overallScore: entry.coherence.overallScore,
        overallCoherent: entry.coherence.overallCoherent,
        issueCount: entry.coherence.allIssues.length,
        issues: entry.coherence.allIssues.slice(0, 10)
      } : null,
      L1_associations: {
        wordCount: entry.layers.L1.words?.length || 0,
        sample: entry.layers.L1.allAssociations?.slice(0, 5) || [],
        status: entry.layers.L1Status
      },
      L2_chunks: {
        detected: entry.layers.L2.chunks?.length || 0,
        items: entry.layers.L2.chunks || [],
        status: entry.layers.L2Status
      },
      L3_narrative: {
        matched: entry.layers.L3.matchedPrototype?.name || '无匹配',
        confidence: entry.layers.L3.confidence,
        alternatives: entry.layers.L3.alternativeMatches,
        status: entry.layers.L3Status
      },
      L4_convergence: {
        coreConcepts: entry.layers.L4.thoughtVector?.activatedConcepts?.slice(0, 5) || [],
        idioms: entry.layers.L4.activatedIdioms || [],
        matchedStory: entry.layers.L4.matchedNarrative,
        understoodIntent: entry.layers.L4.understoodIntent ? '[已脱敏]' : null,
        emotionVector: null,
        status: entry.layers.L4Status
      },
      L5_generation: {
        response: '[已脱敏]',
        wordCount: entry.layers.L5.wordCount,
        trace: [],
        status: entry.layers.L5Status
      },
      processingTime: entry.totalTime
    }));
  }


  getProcessingLog() {
    return this.processingLog.slice(-10).map(entry => ({
      timestamp: entry.timestamp,
      validation: entry.validation,
      degraded: entry.degraded,
      processingTime: entry.totalTime,
      L1Status: entry.layers.L1Status,
      L2Status: entry.layers.L2Status,
      L3Status: entry.layers.L3Status,
      L4Status: entry.layers.L4Status,
      L5Status: entry.layers.L5Status
    }));
  }


  getStats() {
    const total = this.totalProcessed || 0;
    return {
      totalProcessed: total,
      successfulProcessed: this.successfulProcessed,
      successRate: total > 0 ? Math.round(this.successfulProcessed / total * 100) / 100 : 0,
      metricsHistoryCount: this.metricsHistory.length,
      lastProcessingTime: this.lastProcessing?.totalTime || 0,
      averageProcessingTime: this.metricsHistory.length > 0
        ? Math.round(this.metricsHistory.reduce((s, m) => s + m.totalTime, 0) / this.metricsHistory.length)
        : 0,
      averageQualityScore: this.metricsHistory.length > 0
        ? Math.round(this.metricsHistory.reduce((s, m) => s + m.qualityScore, 0) / this.metricsHistory.length * 100) / 100
        : 0
    };
  }


  resetStats() {
    this.totalProcessed = 0;
    this.successfulProcessed = 0;
    this.metricsHistory = [];
    this.processingLog = [];
    this.lastProcessing = null;
  }
}

module.exports = { AssociativeEngine, LayerStatus, InputValidation, CoherenceChecker, ProcessingMetrics };
