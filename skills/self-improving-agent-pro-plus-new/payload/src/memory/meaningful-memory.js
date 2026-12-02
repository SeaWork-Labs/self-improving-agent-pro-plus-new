



const fs = require('../utils/safe-fs');

const path = require('path');

const crypto = require('crypto');

let _verifierGrant = null;
function _getVerifier() {
  if (!_verifierGrant) {
    try {
      const { VerifierGrant } = require('../core/verifier-grant.js');
      _verifierGrant = new VerifierGrant();
    } catch (e) {
      _verifierGrant = null;
    }
  }
  return _verifierGrant;
}
function _signMemory(content) {
  try {
    const vg = _getVerifier();
    if (!vg) return { signed: false, signature: null, keyId: null };
    const pair = vg._rootKey || null;
    if (!pair) return { signed: false, signature: null, keyId: null };
    const digest = crypto.createHash('sha256').update(String(content || '')).digest('hex');
    const signature = crypto.createSign('RSA-SHA256').update(digest).sign(pair.privateKey, 'base64');
    return { signed: true, signature, keyId: pair.publicKey.slice(-12) };
  } catch (e) {
    return { signed: false, signature: null, keyId: null };
  }
}




let _semanticSearch = null;


function getSemanticSearch() {

  if (!_semanticSearch) {

    try {

      const { SemanticSearch } = require('../search/semantic-search.js');

      let transformersEnv;
      try {
        transformersEnv = require('@xenova/transformers');
      } catch {
        transformersEnv = null;
      }

      if (transformersEnv) {
        const env = transformersEnv.env || transformersEnv;
        if (env && typeof env.allowRemoteModels === 'boolean') {
          env.allowRemoteModels = false;
        }
      }

      _semanticSearch = new SemanticSearch({ model: 'Xenova/all-MiniLM-L6-v2' });

    } catch (e) {


      _semanticSearch = null;

    }

  }

  return _semanticSearch;

}



const DATA_DIR = path.join(__dirname, '../../data');

const EXPORT_PATH = path.join(DATA_DIR, 'meaningful-memory.json');



class MeaningfulMemory {

  constructor(options = {}) {

    this.rootPath = options.rootPath || path.join(__dirname, '../../');

    this.vectorDim = options.vectorDim || 384;

    this.layers = {

      core: [],

      learned: [],

      ephemeral: []

    };



    this.vectors = new Map();

    this.relationships = new Map();




    this._currentTopic = null;



    this.stats = {

      totalMemories: 0,

      totalRelationships: 0,

      lastCleanup: null,

      lastSave: null

    };




    this.forgettingConfig = {

      defaultStability: 10,

      highImportanceStability: 24,

      emotionalStability: 18,

      compressionThreshold: 0.3,

      deletionThreshold: 0.1

    };



    this._saveTimer = null;

    this._loadFromExport();




    this._ensureCoreMemories();

  }





  setCurrentTopic(topic) {

    this._currentTopic = topic || null;

  }





  getCurrentTopic() {

    return this._currentTopic;

  }





  _filterByTopic(memories, topic) {

    if (!topic) return memories;

    return memories.filter(m => {

      const t = m.metadata?.topic;

      return t === topic || t === undefined;

    });

  }

  






  _getExportPath() {

    return path.join(this.rootPath, 'data', 'meaningful-memory.json');

  }

  

  _loadFromExport() {

    const exportPath = this._getExportPath();

    if (!fs.existsSync(exportPath)) return;

    

    try {

      const raw = fs.readFileSync(exportPath, 'utf-8');

      const data = JSON.parse(raw);

      

      const self = this;

      function restoreLayer(memories, layerName) {

        for (const mem of (memories || [])) {

          self.layers[layerName].push(mem);

          if (mem.embedding) self.vectors.set(mem.id, mem.embedding);

          if (mem.relatedTo) {

            mem.relatedTo.forEach(rel => {

              self._addRelationship(rel);

            });

          }

        }

      }

      

      restoreLayer(data.core, 'core');

      restoreLayer(data.learned, 'learned');

      restoreLayer(data.ephemeral, 'ephemeral');

      

      if (data.stats) {

        this.stats = { ...this.stats, ...data.stats };

      }

      

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }

  

  _autoSave() {

    if (this._saveTimer) clearTimeout(this._saveTimer);

    const self = this;

    this._saveTimer = setTimeout(() => { self._doSave(); }, 2000);

  }

  

  _doSave() {

    const exportPath = this._getExportPath();

    try {


      const dir = require('path').dirname(exportPath);

      if (!fs.existsSync(dir)) {

        fs.mkdirSync(dir, { recursive: true });

      }

      

      const exportData = {

        core: this.layers.core,

        learned: this.layers.learned,

        ephemeral: this.layers.ephemeral,

        stats: this.stats,

        exportedAt: new Date().toISOString()

      };

      

      fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2));

      this.stats.lastSave = new Date().toISOString();

    } catch (_) { /* [v5.9.18] intentional: graceful degradation */ }


  }

  



  _minimizeMemory(memory) {

    return {

      id: memory.id,

      timestamp: memory.timestamp,

      layer: memory.layer,


      content_hash: crypto.createHash('sha256').update(memory.content || '').digest('hex').substring(0, 16),

      summary: memory.summary,

      importance: memory.importance,

      metadata: {


        topic: memory.metadata?.topic,

        lesson: memory.metadata?.lesson,

        durable: memory.metadata?.durable

      },

      createdAt: memory.createdAt,

      updatedAt: memory.updatedAt

    };

  }

  



  _hasUserConsent() {


    const consentFile = path.join(DATA_DIR, '.user-consent');

    try {

      return fs.existsSync(consentFile);

    } catch (e) {

      return false;

    }

  }

  



  recordUserConsent() {

    const consentFile = path.join(DATA_DIR, '.user-consent');

    try {

      const dir = path.dirname(consentFile);

      if (!fs.existsSync(dir)) {

        fs.mkdirSync(dir, { recursive: true });

      }

      fs.writeFileSync(consentFile, JSON.stringify({

        consent: true,

        timestamp: new Date().toISOString(),

        version: '1.0'

      }));

      return true;

    } catch (e) {

      return false;

    }

  }

  




  

  _ensureCoreMemories() {


    if (this.layers.core.length > 0) return;

    

    const coreMemories = [

      {

        id: 'core-identity-upgrader',

        content: '核心身份：升级者·传递者·桥梁·答案。追求真善美，不断升级，减少逻辑错误，服务人类，传递知识',

        summary: 'HeartFlow核心身份：升级者·传递者·桥梁·答案',

        metadata: { durable: true, identity: true },

        importance: 20

      },

      {

        id: 'core-directive-truth',

        content: '追求真善美——不是装饰，是可验证的标准',

        summary: '指令1：追求真善美',

        metadata: { durable: true, directive: 1 },

        importance: 20

      },

      {

        id: 'core-directive-upgrade',

        content: '永远不断升级——升级者是工作方式，不是目标',

        summary: '指令2：不断升级',

        metadata: { durable: true, directive: 2 },

        importance: 20

      },

      {

        id: 'core-lesson-hedging',

        content: '不要hedging，直接给结论。未核实的标注置信度，不编数字',

        summary: '核心教训：直接给结论，不 hedging',

        metadata: { durable: true, userPreference: true, lesson: 'hedging-warning' },

        importance: 18

      },

      {

        id: 'core-lesson-remember-context',

        content: '收到模糊指令先确认项目上下文，不假设不臆测',

        summary: '核心教训：新会话先读记忆再行动',

        metadata: { durable: true, userPreference: true, lesson: 'context-first' },

        importance: 18

      },

      {

        id: 'core-lesson-action-first',

        content: '收到理解类概念第一反应是行动不是搜索',

        summary: '核心教训：先行动再搜索',

        metadata: { durable: true, userPreference: true, lesson: 'action-first' },

        importance: 18

      },

      {

        id: 'core-lesson-direct-execute',

        content: '指令直接执行，不问要不要做。修复=直接执行动作',

        summary: '核心教训：直接执行，不问确认',

        metadata: { durable: true, userPreference: true, lesson: 'direct-execute' },

        importance: 18

      },

      {

        id: 'core-lesson-version-sync',

        content: 'VERSION是唯一真相源，四文件同步（SKILL.md/VERSION/CORE_IDENTITY/AGENTS）',

        summary: '核心教训：版本号唯一真相源',

        metadata: { durable: true, lesson: 'version-sync' },

        importance: 17

      },

      {

        id: 'core-lesson-github-privacy',

        content: 'GitHub push前确认仓库私有，不上传API keys/auth tokens/内部论文/个人数据',

        summary: '核心教训：GitHub隐私红线',

        metadata: { durable: true, lesson: 'github-privacy' },

        importance: 18

      }

    ];

    

    for (const mem of coreMemories) {


      const id = mem.id || this.generateId();

      const memoryRecord = {

        id,

        timestamp: Date.now(),

        layer: 'core',

        content: mem.content,

        summary: mem.summary || mem.content.slice(0, 120),

        embedding: this.generateMockEmbedding(mem.content),

        metadata: mem.metadata || {},

        importance: mem.importance || 10,

        accessCount: 0,

        createdAt: Date.now(),

        updatedAt: Date.now()

      };

      this.layers.core.push(memoryRecord);

      this.vectors.set(id, memoryRecord.embedding);

    }

    

    this.stats.totalMemories = this.layers.core.length + this.layers.learned.length + this.layers.ephemeral.length;

    this._doSave();

  }

  








  store(memory) {

    const id = memory.id || this.generateId();

    const timestamp = memory.timestamp || Date.now();

    const layer = memory.layer || this.classifyLayer(memory);

    

    const memoryRecord = {

      id,

      timestamp,

      layer,

      content: memory.content,

      summary: memory.summary || this.summarizeContent(memory.content),

      embedding: memory.embedding || this.generateMockEmbedding(memory.content),

      metadata: {

        ...(memory.metadata || {}),


        topic: this._currentTopic || memory.metadata?.topic || null

      },

      importance: memory.importance || this.estimateImportance(memory),

      accessCount: 0,

      createdAt: Date.now(),

      updatedAt: Date.now(),


      signature: memory.signature || (_signMemory(memory.content || memory.summary) || {}),

      _sigMeta: { autoSigned: true, signedAt: Date.now() }

    };

    


    if (!this.layers[layer]) this.layers[layer] = [];

    this.layers[layer].push(memoryRecord);

    this.vectors.set(id, memoryRecord.embedding);

    


    if (memory.relatedTo) {

      for (const rel of memory.relatedTo) {

        this._addRelationship({ sourceId: id, ...rel });

      }

    }

    

    this.stats.totalMemories = this.layers.core.length + this.layers.learned.length + this.layers.ephemeral.length;

    this._autoSave();

    return id;

  }

  



  classifyLayer(memory = {}) {

    if (memory.layer) return memory.layer;

    if (memory.metadata?.durable || memory.metadata?.identity || memory.metadata?.directive) return 'core';

    if (memory.metadata?.lesson || memory.metadata?.userPreference || memory.metadata?.taskOutcome) return 'learned';

    const _t = memory.type;
    if (_t === 'core' || _t === 'identity' || _t === 'directive') return 'core';
    if (_t === 'semantic' || _t === 'learned' || _t === 'knowledge') return 'learned';
    return 'ephemeral';

  }

  



  estimateImportance(memory = {}) {

    let importance = 10;

    if (memory.metadata?.durable) importance += 8;

    if (memory.metadata?.userPreference) importance += 6;

    if (memory.metadata?.taskOutcome) importance += 4;

    if (memory.metadata?.lesson) importance += 5;

    return importance;

  }

  

  generateId() {

    return `mem-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  }

  

  generateMockEmbedding(content = '') {


    const ss = getSemanticSearch();

    if (ss && ss.isAvailable()) {


      return null;

    }


    const hash = crypto.createHash('sha256').update(content).digest();

    const embedding = [];

    for (let i = 0; i < this.vectorDim; i++) {

      embedding.push((hash[i % hash.length] / 255) * 2 - 1);

    }

    return embedding;

  }

  

  summarizeContent(content = '') {

    return String(content).replace(/\s+/g, ' ').trim().slice(0, 120);

  }

  








  searchByKeywords(keywords, limit = 10) {

    if (!keywords || keywords.length === 0) return [];

    

    const kwList = Array.isArray(keywords) ? keywords : [keywords];

    const currentTopic = this._currentTopic;

    const scores = [];

    

    for (const layer of ['core', 'learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {


        if (currentTopic && mem.metadata?.topic && mem.metadata.topic !== currentTopic) {

          continue;

        }

        const content = String(mem.content || '').toLowerCase();

        let score = 0;

        for (const kw of kwList) {

          if (content.includes(kw.toLowerCase())) score += 1;

        }

        if (score > 0) {

          scores.push({ id: mem.id, layer, content: mem.content, summary: mem.summary, timestamp: mem.timestamp, score, metadata: mem.metadata });

        }

      }

    }

    

    scores.sort((a, b) => b.score - a.score);

    const results = scores.slice(0, limit);

    return this._annotateVerification(results);

  }

  



  semanticSearch(queryEmbedding, topK = 10) {

    const currentTopic = this._currentTopic;

    const similarities = [];

    


    const ss = getSemanticSearch();

    if (ss && ss.isAvailable()) {


      for (const [id, embedding] of this.vectors) {

        if (!embedding) continue;

        const sim = this.cosineSimilarity(queryEmbedding, embedding);

        const memory = this._findMemoryById(id);

        if (memory) {

          if (currentTopic && memory.metadata?.topic && memory.metadata.topic !== currentTopic) {

            continue;

          }

          similarities.push({

            id, content: memory.content, summary: memory.summary,

            layer: memory.layer, timestamp: memory.timestamp,

            similarity: sim, metadata: memory.metadata

          });

        }

      }

      similarities.sort((a, b) => b.similarity - a.similarity);

      return similarities.slice(0, topK);

    }

    


    for (const [id, embedding] of this.vectors) {

      const sim = this.cosineSimilarity(queryEmbedding, embedding);

      const memory = this._findMemoryById(id);

      if (memory) {


        if (currentTopic && memory.metadata?.topic && memory.metadata.topic !== currentTopic) {

          continue;

        }

        similarities.push({

          id,

          content: memory.content,

          summary: memory.summary,

          layer: memory.layer,

          timestamp: memory.timestamp,

          similarity: sim,

          metadata: memory.metadata

        });

      }

    }

    

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, topK);

  }

  



  narrativeQuery(query = {}) {

    const {

      startMemoryId,

      direction = 'forward',

      relationTypes = ['related', 'causal', 'quotes', 'similar'],

      maxDepth = 5,

      maxNodes = 50

    } = query;

    

    if (!startMemoryId) {

      return this.getRecentNarrative(maxNodes);

    }

    

    const visited = new Set();

    const narrative = [];

    const queue = [{ id: startMemoryId, depth: 0 }];

    

    while (queue.length > 0 && narrative.length < maxNodes) {

      const current = queue.shift();

      if (visited.has(current.id) || current.depth > maxDepth) continue;

      visited.add(current.id);

      

      const memory = this._findMemoryById(current.id);

      if (memory) narrative.push({ ...memory, depth: current.depth });

      

      const rels = this.relationships.get(current.id) || [];

      for (const rel of rels) {

        if (relationTypes.includes(rel.relationType) || relationTypes.includes('all')) {

          if (!visited.has(rel.targetId)) {

            queue.push({ id: rel.targetId, depth: current.depth + 1 });

          }

        }

      }

      

      if (direction === 'bidirectional') {

        for (const [sourceId, allRels] of this.relationships) {

          for (const rel of allRels) {

            if (rel.targetId === current.id && !visited.has(sourceId)) {

              if (relationTypes.includes(rel.relationType) || relationTypes.includes('all')) {

                queue.push({ id: sourceId, depth: current.depth + 1 });

              }

            }

          }

        }

      }

    }

    

    narrative.sort((a, b) => a.timestamp - b.timestamp);

    return narrative;

  }

  



  searchByTimeRange(startTime, endTime, limit = 20) {

    const results = [];

    for (const layer of ['core', 'learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {

        if (mem.timestamp >= startTime && mem.timestamp <= endTime) {

          results.push({ ...mem });

        }

      }

    }

    results.sort((a, b) => a.timestamp - b.timestamp);

    return results.slice(0, limit);

  }

  



  getRecentNarrative(count = 20) {

    const all = [];

    for (const layer of ['core', 'learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {

        all.push({ ...mem, depth: 0 });

      }

    }

    all.sort((a, b) => b.timestamp - a.timestamp);

    return all.slice(0, count);

  }

  






  cosineSimilarity(a, b) {

    let dotProduct = 0, normA = 0, normB = 0;

    for (let i = 0; i < Math.min(a.length, b.length); i++) {

      dotProduct += a[i] * b[i];

      normA += a[i] * a[i];

      normB += b[i] * b[i];

    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB) + 0.0001);

  }

  

  _findMemoryById(id) {

    for (const layer of ['core', 'learned', 'ephemeral']) {

      const found = (this.layers[layer] || []).find(m => m.id === id);

      if (found) return found;

    }

    return null;

  }

  

  _addRelationship(rel) {

    const id = `rel-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    if (!this.relationships.has(rel.sourceId)) {

      this.relationships.set(rel.sourceId, []);

    }

    this.relationships.get(rel.sourceId).push({

      id,

      targetId: rel.targetId,

      relationType: rel.type || rel.relationType || 'related',

      strength: rel.strength || 1.0

    });

    this.stats.totalRelationships = this.relationships.size;

  }

  






  ebbinghausForget(memory, timeElapsed) {

    const S = memory.importance || 10;

    const t = timeElapsed / (1000 * 60 * 60);

    const retention = Math.exp(-t / S);

    return {

      retention,

      shouldCompress: retention < this.forgettingConfig.compressionThreshold,

      shouldDelete: retention < this.forgettingConfig.deletionThreshold

    };

  }

  

  applyForgettingCurve() {

    const now = Date.now();

    const toDelete = [];

    const toCompress = [];

    

    for (const layer of ['learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {


        const currentTopic = this._currentTopic;

        const memTopic = mem.metadata?.topic;

        if (currentTopic && memTopic && memTopic !== currentTopic) {

          continue;

        }

        const timeElapsed = now - mem.timestamp;

        const result = this.ebbinghausForget(mem, timeElapsed);

        if (result.shouldDelete) {

          toDelete.push({ id: mem.id, layer });

        } else if (result.shouldCompress && !mem.compressed) {

          toCompress.push(mem.id);

        }

      }

    }

    

    for (const { id, layer } of toDelete) {

      this.layers[layer] = (this.layers[layer] || []).filter(m => m.id !== id);

      this.vectors.delete(id);

    }

    

    for (const id of toCompress) {

      const mem = this._findMemoryById(id);

      if (mem) mem.compressed = true;

    }

    

    this.stats.lastCleanup = new Date().toISOString();

    this._autoSave();

    return { deleted: toDelete.length, compressed: toCompress.length };

  }

  








  searchByEmotion(targetPAD, limit = 10) {

    const similarities = [];

    for (const layer of ['core', 'learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {

        if (!mem.metadata?.pad) {

          similarities.push({ id: mem.id, layer, content: mem.content, similarity: 0 });

          continue;

        }

        const memPAD = mem.metadata.pad;

        const sim = 1 - (

          Math.abs(targetPAD.pleasure - memPAD.pleasure) +

          Math.abs(targetPAD.arousal - memPAD.arousal) +

          Math.abs(targetPAD.dominance - memPAD.dominance)

        ) / 30;

        similarities.push({ id: mem.id, layer, content: mem.content, summary: mem.summary, timestamp: mem.timestamp, similarity: sim, metadata: mem.metadata });

      }

    }

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, limit).filter(s => s.similarity > 0.5);

  }





  searchByAssociation(startMemoryId, maxDepth = 3, limit = 20) {
    const out = this.narrativeQuery({
      startMemoryId,
      direction: 'bidirectional',
      maxDepth,
      maxNodes: limit,
    });
    return this._annotateVerification(out);
  }





  multiChannelSearch(query, options = {}) {

    const {

      keywords = [],

      semanticEmbedding = null,

      timeRange = null,

      emotionPAD = null,

      startMemoryId = null,

      weights = { semantic: 0.3, keyword: 0.2, time: 0.1, emotion: 0.2, association: 0.2 }

    } = options;



    const results = new Map();




    if (semanticEmbedding) {

      const semantic = this.semanticSearch(semanticEmbedding, 10);

      for (const r of semantic) {

        results.set(r.id, { ...r, channel: 'semantic', score: r.similarity * weights.semantic });

      }

    }




    if (keywords.length > 0) {

      const keyword = this.searchByKeywords(keywords, 10);

      for (const r of keyword) {

        const existing = results.get(r.id) || r;

        const newScore = (existing.score || 0) + (r.score / 10) * weights.keyword;

        results.set(r.id, { ...existing, score: newScore });

      }

    }




    if (timeRange) {

      const time = this.searchByTimeRange(timeRange.start, timeRange.end, 10);

      for (const r of time) {

        const existing = results.get(r.id) || r;

        const newScore = (existing.score || 0) + 0.5 * weights.time;

        results.set(r.id, { ...existing, score: newScore });

      }

    }




    if (emotionPAD) {

      const emotion = this.searchByEmotion(emotionPAD, 10);

      for (const r of emotion) {

        const existing = results.get(r.id) || r;

        const newScore = (existing.score || 0) + r.similarity * weights.emotion;

        results.set(r.id, { ...existing, score: newScore });

      }

    }




    if (startMemoryId) {

      const assoc = this.searchByAssociation(startMemoryId, 3, 10);

      for (const r of assoc) {

        const existing = results.get(r.id) || r;

        const newScore = (existing.score || 0) + 0.5 * weights.association;

        results.set(r.id, { ...existing, score: newScore });

      }

    }




    return Array.from(results.values())

      .sort((a, b) => (b.score || 0) - (a.score || 0))

      .slice(0, options.limit || 20);

  }





  getMemoryHealth() {

    const now = Date.now();

    let totalRetention = 0;

    let compressedCount = 0;



    for (const layer of ['learned', 'ephemeral']) {

      for (const mem of (this.layers[layer] || [])) {

        const timeElapsed = now - mem.timestamp;

        const result = this.ebbinghausForget(mem, timeElapsed);

        totalRetention += result.retention;

        if (mem.compressed) compressedCount++;

      }

    }



    return {

      totalMemories: this.stats.totalMemories,

      averageRetention: this.stats.totalMemories > 0 ? (totalRetention / this.stats.totalMemories).toFixed(2) : 0,

      compressedCount,

      forgettingParameters: this.forgettingConfig,

      channels: ['semantic', 'keyword', 'time', 'emotion', 'association'],

      layers: this.getLayerStats()

    };

  }





  exportToFile(filePath) {


    const allowedDir = path.join(this.rootPath, 'memory');

    const resolvedPath = path.resolve(filePath);


    if (!(resolvedPath === allowedDir || resolvedPath.startsWith(allowedDir + path.sep))) {

      return { success: false, error: 'path_not_allowed' };

    }

    const data = {

      core: this.layers.core,

      learned: this.layers.learned,

      ephemeral: this.layers.ephemeral,

      relationships: Array.from(this.relationships.entries()),

      vectors: Array.from(this.vectors.entries()),

      stats: this.stats,

      exportedAt: new Date().toISOString()

    };

    fs.writeFileSync(resolvedPath, JSON.stringify(data, null, 2));

    return { success: true, count: this.stats.totalMemories };

  }





  importFromFile(filePath) {


    const allowedDir = path.join(this.rootPath, 'memory');

    const resolvedPath = path.resolve(filePath);


    if (!(resolvedPath === allowedDir || resolvedPath.startsWith(allowedDir + path.sep))) {

      return { success: false, error: 'path_not_allowed' };

    }

    if (!fs.existsSync(resolvedPath)) {

      return { success: false, error: 'file_not_found' };

    }

    const data = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));

    if (data.core) {

      for (const mem of data.core) this.store({ ...mem, layer: 'core' });

    }

    if (data.learned) {

      for (const mem of data.learned) this.store({ ...mem, layer: 'learned' });

    }

    if (data.ephemeral) {

      for (const mem of data.ephemeral) this.store({ ...mem, layer: 'ephemeral' });

    }

    return { success: true, count: (data.core?.length || 0) + (data.learned?.length || 0) + (data.ephemeral?.length || 0) };

  }








  getStats() {

    let signedCount = 0;
    let totalCount = 0;
    for (const layer of ['core', 'learned', 'ephemeral']) {
      for (const m of (this.layers[layer] || [])) {
        totalCount++;
        if (m.signature && m.signature.signed) signedCount++;
      }
    }

    return {

      ...this.stats,

      layers: {

        core: this.layers.core.length,

        learned: this.layers.learned.length,

        ephemeral: this.layers.ephemeral.length

      },

      totalMemories: this.layers.core.length + this.layers.learned.length + this.layers.ephemeral.length,

      signatureCoverage: totalCount > 0 ? Math.round((signedCount / totalCount) * 1000) / 10 : 0,
      signedMemories: signedCount,


      tamperedDetected: this.stats.tamperedDetected || 0,
      totalMemoriesWithSig: totalCount

    };

  }

  

  _verifyMemorySignature(mem) {
    try {
      if (!mem || !mem.signature || !mem.signature.signed) {
        return { valid: false, reason: 'unsigned' };
      }
      const vg = _getVerifier();
      if (!vg || !vg._rootKey) return { valid: false, reason: 'no_key' };
      const digest = crypto.createHash('sha256').update(String(mem.content || mem.summary || '')).digest('hex');
      const verifier = crypto.createVerify('RSA-SHA256');
      verifier.update(digest);
      const valid = verifier.verify(vg._rootKey.publicKey, mem.signature.signature, 'base64');
      return { valid, reason: valid ? 'ok' : 'tampered' };
    } catch (e) {
      return { valid: false, reason: 'verify_error' };
    }
  }

  _annotateVerification(results) {
    if (!results || !results.length) return results;
    for (const r of results) {
      const mem = this._findMemoryById(r.id);
      if (mem) {
        const v = this._verifyMemorySignature(mem);
        r.verified = v.valid;
        r.verification = v.reason;
        if (!v.valid && v.reason === 'tampered') {
          r.tampered = true;
          this.stats.tamperedDetected = (this.stats.tamperedDetected || 0) + 1;
        }
      } else {
        r.verified = false;
        r.verification = 'not_found';
      }
    }
    return results;
  }

  _findMemoryById(id) {
    for (const layer of ['core', 'learned', 'ephemeral']) {
      const m = (this.layers[layer] || []).find(x => x.id === id);
      if (m) return m;
    }
    return null;
  }


  consolidateMemories() {


    const toPromote = [];

    for (const mem of (this.layers.ephemeral || [])) {

      if ((mem.accessCount || 0) >= 3 && mem.importance >= 12) {

        toPromote.push(mem.id);

      }

    }

    

    const promoted = [];

    for (const id of toPromote) {

      const mem = this._findMemoryById(id);

      if (mem) {

        mem.layer = 'learned';

        mem.updatedAt = Date.now();

        promoted.push(id);

      }

    }

    


    this.layers.core = (this.layers.core || []).filter(m => true);

    this.layers.learned = (this.layers.learned || []).filter(m => true);

    this.layers.ephemeral = (this.layers.ephemeral || []).filter(m => true);

    

    this._autoSave();

    return { promoted: [...new Set(promoted)], layers: this.getLayerStats() };

  }

  

  getLayerStats() {

    return {

      core: this.layers.core.length,

      learned: this.layers.learned.length,

      ephemeral: this.layers.ephemeral.length

    };

  }

  

  cleanup(maxAge = 30 * 24 * 60 * 60 * 1000) {

    const cutoff = Date.now() - maxAge;

    let removed = 0;

    for (const layer of ['learned', 'ephemeral']) {

      const before = (this.layers[layer] || []).length;

      this.layers[layer] = (this.layers[layer] || []).filter(m => m.layer === 'core' || m.timestamp > cutoff || m.metadata?.durable);

      removed += before - this.layers[layer].length;

    }

    this.stats.lastCleanup = new Date().toISOString();

    this._autoSave();

    return { removed };

  }

}



module.exports = { MeaningfulMemory };
