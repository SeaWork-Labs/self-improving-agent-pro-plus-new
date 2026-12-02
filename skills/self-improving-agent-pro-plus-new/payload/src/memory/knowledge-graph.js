

const path = require('path');
const fs = require('../utils/safe-fs');
const { LRUCache } = require('../utils/lru-cache.js');

class KnowledgeGraph {

  constructor(dataDir = null) {
    this.dataDir = dataDir;

    this._triples = new LRUCache(5000);

    this._subjectIndex = new LRUCache(2000);
    this._predicateIndex = new LRUCache(2000);
    this._objectIndex = new LRUCache(2000);

    this._stats = {
      triplesAdded: 0,
      queriesExecuted: 0,
      saves: 0,
      loads: 0,
    };

    this._bornAt = Date.now();
  }


  _makeKey(subject, predicate, object) {
    return `${subject.toLowerCase()}|${predicate.toLowerCase()}|${object.toLowerCase()}`;
  }

  _addToIndex(index, entity, key) {
    if (!index.has(entity)) {
      index.set(entity, new Set());
    }
    index.get(entity).add(key);
  }

  _take(arr, n) {
    return arr.slice(0, n);
  }


  addEdge(subject, predicate, object, confidence = 0.5) {
    if (!subject || !predicate || !object) {
      throw new Error(
        `addEdge: subject/predicate/object 都不能为空 ` +
        `(received: subject=${JSON.stringify(subject)}, ` +
        `predicate=${JSON.stringify(predicate)}, ` +
        `object=${JSON.stringify(object)})`
      );
    }

    const key = this._makeKey(subject, predicate, object);
    const now = Date.now();
    const clampedConfidence = Math.max(0, Math.min(1, confidence));

    if (this._triples.has(key)) {
      const existing = this._triples.get(key);
      existing.confidence = clampedConfidence;
      existing.updatedAt = now;
      existing.accessedAt = now;
      return existing;
    }

    const triple = {
      subject,
      predicate,
      object,
      confidence: clampedConfidence,
      createdAt: now,
      updatedAt: now,
      accessedAt: now,
    };

    this._triples.set(key, triple);
    this._stats.triplesAdded++;

    this._addToIndex(this._subjectIndex, subject, key);
    this._addToIndex(this._predicateIndex, predicate, key);
    this._addToIndex(this._objectIndex, object, key);

    return triple;
  }


  query(options = {}) {
    const {
      subject,
      predicate,
      object,
      fuzzy = true,
      limit = 100,
      sortByConfidence = false,
    } = options;

    this._stats.queriesExecuted++;

    if (!subject && !predicate && !object) {
      return this._take(
        sortByConfidence
          ? Array.from(this._triples.values()).sort((a, b) => b.confidence - a.confidence)
          : Array.from(this._triples.values()),
        limit
      );
    }

    if (!fuzzy) {
      const candidates = this._getCandidatesExact(subject, predicate, object);
      const results = candidates.map(key => this._triples.get(key));
      return this._take(
        sortByConfidence ? results.sort((a, b) => b.confidence - a.confidence) : results,
        limit
      );
    }

    const results = [];
    for (const triple of this._triples.values()) {
      if (subject && !triple.subject.toLowerCase().includes(subject.toLowerCase())) continue;
      if (predicate && !triple.predicate.toLowerCase().includes(predicate.toLowerCase())) continue;
      if (object && !triple.object.toLowerCase().includes(object.toLowerCase())) continue;
      results.push(triple);
    }

    return this._take(
      sortByConfidence ? results.sort((a, b) => b.confidence - a.confidence) : results,
      limit
    );
  }

  _getCandidatesExact(subject, predicate, object) {
    let candidates = null;

    if (subject) {
      const keys = this._subjectIndex.get(subject);
      if (keys) candidates = new Set(keys);
      else return [];
    }
    if (predicate) {
      const keys = this._predicateIndex.get(predicate);
      if (!keys) return [];
      if (candidates === null) {
        candidates = new Set(keys);
      } else {
        candidates = new Set([...candidates].filter(k => keys.has(k)));
      }
      if (candidates.size === 0) return [];
    }
    if (object) {
      const keys = this._objectIndex.get(object);
      if (!keys) return [];
      if (candidates === null) {
        candidates = new Set(keys);
      } else {
        candidates = new Set([...candidates].filter(k => keys.has(k)));
      }
    }

    return candidates ? Array.from(candidates) : [];
  }


  getRelated(entity, depth = 1, visited = new Set()) {
    if (depth <= 0 || visited.has(entity.toLowerCase())) return [];
    visited.add(entity.toLowerCase());

    const direct = this.query({ subject: entity, fuzzy: false });
    const reverse = this.query({ object: entity, fuzzy: false });
    const results = [...direct, ...reverse];

    if (depth > 1) {
      const seen = new Set();
      const allEntities = new Set();
      results.forEach(t => {
        allEntities.add(t.subject);
        allEntities.add(t.object);
      });
      allEntities.delete(entity);
      for (const e of allEntities) {
        if (!seen.has(e.toLowerCase())) {
          seen.add(e.toLowerCase());
          const deeper = this.getRelated(e, depth - 1, visited);
          results.push(...deeper);
        }
      }
    }

    return results;
  }


  getStats() {
    return {
      ...this._stats,
      uniqueSubjects: this._subjectIndex.size,
      uniquePredicates: this._predicateIndex.size,
      uniqueObjects: this._objectIndex.size,
      uptime: Date.now() - this._bornAt,
    };
  }


  clear() {
    this._triples.clear();
    this._subjectIndex.clear();
    this._predicateIndex.clear();
    this._objectIndex.clear();
    this._stats = { triplesAdded: 0, queriesExecuted: 0, saves: 0, loads: 0 };
    this._bornAt = Date.now();
  }


  save(filePath) {
    const savePath = filePath || (this.dataDir ? path.join(this.dataDir, 'knowledge-graph.json') : null);
    if (!savePath) throw new Error('save: 未指定 filePath 且 dataDir 未设置');
    const dir = path.dirname(savePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const data = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      stats: this._stats,
      triples: Array.from(this._triples.values()),
    };
    const tmp = savePath + '.tmp.' + Date.now();
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, savePath);
    this._stats.saves++;
    return { path: savePath, count: this._triples.size };
  }


  load(filePath) {
    const loadPath = filePath || (this.dataDir ? path.join(this.dataDir, 'knowledge-graph.json') : null);
    if (!loadPath) throw new Error('load: 未指定 filePath 且 dataDir 未设置');
    if (!fs.existsSync(loadPath)) return { loaded: false, count: 0 };

    const raw = fs.readFileSync(loadPath, 'utf8');
    const data = JSON.parse(raw);
    if (!data.triples || !Array.isArray(data.triples)) {
      throw new Error('load: 无效的知识图谱数据格式');
    }

    this.clear();
    for (const triple of data.triples) {
      this.addEdge(triple.subject, triple.predicate, triple.object, triple.confidence);
    }
    this._stats.loads = (this._stats.loads || 0) + 1;
    return { loaded: true, count: this._triples.size };
  }


  searchEntities(name) {
    const lower = name.toLowerCase();
    const entities = new Set();
    for (const key of this._triples.keys()) {
      const parts = key.split('|');
      if (parts[0].includes(lower)) entities.add(parts[0]);
      if (parts[2].includes(lower)) entities.add(parts[2]);
    }
    return Array.from(entities);
  }


  findPath(from, to, maxDepth = 4) {
    if (!from || !to || from.toLowerCase() === to.toLowerCase()) return [];

    const target = to.toLowerCase();
    const results = [];
    const queue = [[{ entity: from, depth: 0, triples: [] }]];
    const visited = new Set([from.toLowerCase()]);

    while (queue.length > 0) {
      const path = queue.shift();
      const last = path[path.length - 1];

      if (last.depth >= maxDepth) continue;

      const related = this.query({ subject: last.entity, fuzzy: false });
      for (const t of related) {
        const nextEntity = t.object;
        const nextLower = nextEntity.toLowerCase();
        if (nextLower === target) {
          results.push([...path, {
            entity: nextEntity,
            depth: last.depth + 1,
            triples: [...last.triples, t],
          }]);
          continue;
        }
        if (!visited.has(nextLower) && last.depth + 1 < maxDepth) {
          visited.add(nextLower);
          queue.push([...path, {
            entity: nextEntity,
            depth: last.depth + 1,
            triples: [...last.triples, t],
          }]);
        }
      }
    }

    return results;
  }
}

module.exports = { KnowledgeGraph };
