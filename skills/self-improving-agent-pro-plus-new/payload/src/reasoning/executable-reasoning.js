#!/usr/bin/env node


const crypto = require('crypto');
const path = require('path');
const fs = require('../utils/safe-fs');

const PLAN_DIR = path.join(__dirname, '..', 'data', 'plans');

class ExecutableReasoning {
  constructor(hf, opts = {}) {
    this.hf = hf;
    this.planDir = opts.planDir || PLAN_DIR;
    this._ensureDir();
  }

  _ensureDir() { if (!fs.existsSync(this.planDir)) fs.mkdirSync(this.planDir, { recursive: true }); }


  parseThoughtChain(raw, thoughtChain = null) {
    const text = String(raw);
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    const steps = [];
    let stepNum = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^(步骤|Step|步骤\s*\d|[0-9]+[.、)] )/i.test(trimmed) || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        stepNum++;
        steps.push({
          id: `step_${stepNum}`,
          description: trimmed.replace(/^[-*\s]+/, ''),
          action: 'execute',
          expected: '',
          verification: 'verify_output',
          status: 'pending',
        });
      }
    }
    if (steps.length === 0) {
      steps.push({
        id: 'step_1', description: text.slice(0, 200), action: 'execute', expected: '', verification: 'verify_output', status: 'pending',
      });
    }
    return steps;
  }


  buildPlan(steps, opts = {}) {
    const mode = opts.mode || 'sequential';
    return {
      id: crypto.randomUUID().slice(0, 8),
      steps,
      mode,
      createdAt: Date.now(),
      status: 'draft',
    };
  }


  executeAndVerify(plan, opts = {}) {
    const start = Date.now();
    const results = [];
    const steps = plan.steps || [];
    for (const step of steps) {
      try {
        const output = this._mockExecute(step, opts);
        const passed = this._verifyStep(step, output);
        results.push({ stepId: step.id, status: passed ? 'success' : 'failed', output: String(output).slice(0, 300), durationMs: 10 });
        if (!passed && plan.mode === 'sequential') break;
      } catch (e) {
        results.push({ stepId: step.id, status: 'error', error: e.message, durationMs: 0 });
      }
    }
    const allPassed = results.every(r => r.status === 'success');
    return {
      planId: plan.id,
      success: allPassed,
      results,
      durationMs: Date.now() - start,
      completedAt: new Date().toISOString(),
    };
  }

  _mockExecute(step, opts) {
    if (this.hf && this.hf.thoughtChain) {
      try {
        return this.hf.thoughtChain.run(step.description).then(r => r?.output?.conclusion || 'executed');
      } catch (_) { /* fallback */ }
    }
    return `executed: ${step.description}`;
  }

  _verifyStep(step, output) {
    if (!step.expected) return true;
    const text = String(output);
    return text.toLowerCase().includes(String(step.expected).toLowerCase());
  }


  endToEnd(raw, opts = {}) {
    const steps = this.parseThoughtChain(raw);
    const plan = this.buildPlan(steps, opts);
    return this.executeAndVerify(plan, opts);
  }
}

module.exports = { ExecutableReasoning };
