#!/usr/bin/env node

'use strict';







const fs = require('../utils/safe-fs');

const path = require('path');

const os = require('os');






const DEFAULTS = {


  rootPath: null,

  dataDir: null,




  silent: false,

  logLevel: 'info',

  sessionId: null,




  memory: {

    decayEnabled: true,

    decayRate: 0.01,

    maxCoreSize: 1000,

    maxLearnedSize: 5000,

    maxEphemeralSize: 100,

  },




  cognition: {

    confidenceThreshold: 0.7,

    maxThoughtChainDepth: 5,

    cognitiveLoadLimit: 0.8,

  },




  mcp: {

    port: 8099,

    host: '127.0.0.1',

    corsOrigins: ['http://localhost'],

    sessionMaxAge: 1800000,

    rateLimitWindow: 60000,

    rateLimitMax: 100,

  },






  selfHealing: {

    enabled: true,

    learningRate: 0.1,

    epsilon: 0.2,

    reflectionEnabled: true,

  },




  upgrade: {

    autoCheck: true,

    channel: 'stable',

  },




  features: {

    innerMonologue: false,

    dreamEngine: true,

    theoryOfMind: true,


    codeExecution: false,

    networkAccess: false,

    searchEnabled: true,

  },

};






class HeartFlowConfig {

  constructor() {

    this._values = {};

    this._sources = [];

    this._projectRoot = null;

    this._loaded = false;

  }





  load(projectRoot) {

    if (this._loaded) return this;

    this._projectRoot = projectRoot;

    this._values = { ...DEFAULTS };




    this._mergeFile(path.join(projectRoot, 'config.json'), 'project');




    const userConfigPath = path.join(os.homedir(), '.heartflow', 'config.json');

    this._mergeFile(userConfigPath, 'user');




    this._mergeEnv();



    this._loaded = true;

    return this;

  }





  get(key, fallback) {

    if (!key) return this._values;

    const parts = key.split('.');

    let val = this._values;

    for (const p of parts) {

      if (val && typeof val === 'object' && p in val) {

        val = val[p];

      } else {

        return fallback;

      }

    }

    return val !== undefined ? val : fallback;

  }





  set(key, value) {

    const parts = key.split('.');

    let obj = this._values;

    for (let i = 0; i < parts.length - 1; i++) {

      const p = parts[i];

      if (!(p in obj) || typeof obj[p] !== 'object') obj[p] = {};

      obj = obj[p];

    }

    obj[parts[parts.length - 1]] = value;

  }





  toEngineConfig() {

    const cfg = {

      rootPath: this._values.rootPath || this._projectRoot,

      dataDir: this._values.dataDir || path.join(this._projectRoot, 'data'),

      silent: this._values.silent,

      sessionId: this._values.sessionId,

    };




    if (this._values.features) {

      cfg.features = { ...this._values.features };

    }



    return cfg;

  }





  toMCPConfig() {

    return {

      port: this._values.mcp?.port || DEFAULTS.mcp.port,

      host: this._values.mcp?.host || DEFAULTS.mcp.host,

      corsOrigins: this._values.mcp?.corsOrigins || DEFAULTS.mcp.corsOrigins,

      sessionMaxAge: this._values.mcp?.sessionMaxAge || DEFAULTS.mcp.sessionMaxAge,

      rateLimitWindow: this._values.mcp?.rateLimitWindow || DEFAULTS.mcp.rateLimitWindow,

      rateLimitMax: this._values.mcp?.rateLimitMax || DEFAULTS.mcp.rateLimitMax,

    };

  }





  saveUserConfig(overrides = {}) {

    const userDir = path.join(os.homedir(), '.heartflow');

    fs.mkdirSync(userDir, { recursive: true });



    const userConfigPath = path.join(userDir, 'config.json');

    let existing = {};

    try { existing = JSON.parse(fs.readFileSync(userConfigPath, 'utf-8')); } catch (e) {

      console.warn("[Core]", "操作失败:", e.message);

    }




    const expanded = {};

    for (const [key, value] of Object.entries(overrides)) {

      if (key.includes('.')) {

        const parts = key.split('.');

        let target = expanded;

        for (let i = 0; i < parts.length - 1; i++) {

          if (!(parts[i] in target)) target[parts[i]] = {};

          target = target[parts[i]];

        }

        target[parts[parts.length - 1]] = value;

      } else {

        expanded[key] = value;

      }

    }



    const merged = this._deepMerge({ ...existing }, expanded);

    fs.writeFileSync(userConfigPath, JSON.stringify(merged, null, 2) + '\n');

    this._mergeFile(userConfigPath, 'user');

    return merged;

  }





  summary() {

    return {

      version: this.get('version', 'unknown'),

      rootPath: this._projectRoot,

      mcp: this.toMCPConfig(),

      features: { ...this._values.features },

      dataDir: this.get('dataDir', path.join(this._projectRoot, 'data')),

      sources: this._sources,

    };

  }






  _mergeFile(filePath, source) {

    try {

      if (!fs.existsSync(filePath)) return;

      const raw = fs.readFileSync(filePath, 'utf-8');

      const parsed = JSON.parse(raw);

      this._deepMerge(this._values, parsed);

      this._sources.push({ file: filePath, source });

    } catch (e) { /* 跳过无效配置文件，但记录警告 */ console.warn('[Config] 合并配置文件失败:', e.message); }


  }



  _mergeEnv() {

    const envMap = {

      HEARTFLOW_LOG_LEVEL: ['logLevel'],

      HEARTFLOW_DATA_DIR: ['dataDir'],

      HEARTFLOW_MCP_PORT: ['mcp', 'port'],

      HEARTFLOW_MCP_HOST: ['mcp', 'host'],

      HEARTFLOW_SILENT: ['silent'],

    };



    for (const [envKey, configPath] of Object.entries(envMap)) {

      const val = process.env[envKey];

      if (val === undefined) continue;



      let parsed;

      if (val === 'true') parsed = true;

      else if (val === 'false') parsed = false;

      else if (/^\d+$/.test(val)) parsed = parseInt(val, 10);

      else parsed = val;



      this._setNested(this._values, configPath, parsed);

      this._sources.push({ env: envKey, source: 'environment' });

    }

  }



  _setNested(obj, path, value) {

    let current = obj;

    for (let i = 0; i < path.length - 1; i++) {

      const key = path[i];

      if (!(key in current)) current[key] = {};

      current = current[key];

    }

    current[path[path.length - 1]] = value;

  }



  _deepMerge(target, source) {

    for (const key of Object.keys(source)) {


      if (key === '__proto__' || key === 'prototype' || key === 'constructor') continue;

      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {

        if (!(key in target) || typeof target[key] !== 'object') target[key] = {};

        this._deepMerge(target[key], source[key]);

      } else {

        target[key] = source[key];

      }

    }

    return target;

  }

}







const config = new HeartFlowConfig();





function load(projectRoot) {

  return config.load(projectRoot);

}





function getInstance() {

  return config;

}



module.exports = {

  HeartFlowConfig,

  load,

  getInstance,

  DEFAULTS,

};
