

class FormulaBridge {
  constructor(options = {}) {
    this._cache = new Map();
    this._resultCache = new Map();
    this._resultCacheTTL = options.resultCacheTTL || 5000;
    this.defaultMemoryStrength = options.defaultMemoryStrength ?? 86400000;
    this._hf = options.hf || null;
  }

  _cached(key, fn) {
    const now = Date.now();
    const hit = this._resultCache.get(key);
    if (hit && (now - hit.ts) < this._resultCacheTTL) return hit.value;
    const val = fn();
    this._resultCache.set(key, { value: val, ts: now });
    if (this._resultCache.size > 500) {
      const oldest = [...this._resultCache.entries()].sort((a,b)=>a[1].ts-b[1].ts)[0][0];
      this._resultCache.delete(oldest);
    }
    return val;
  }


  searchFromCorpus(query, limit = 3) {
    try {
      if (this._hf && this._hf.formula && typeof this._hf.formula.search === 'function') {
        const results = this._hf.formula.search(query);
        if (results && results.success && Array.isArray(results.results)) {
          return results.results.slice(0, limit).map(r => ({
            id: r.id,
            name: r.name,
            formula: r.formula,
            category: r.category,
          }));
        }
      }
    } catch (_) { /* 桥接失败不阻断 */ }
    return [];
  }


  calculateCorpus(formulaId, params = {}) {
    try {
      if (this._hf && this._hf.formula) {
        if (typeof this._hf.formula.calculate === 'function') {
          const result = this._hf.formula.calculate(formulaId, params);
          if (result && result.success !== false && result.result) {
            const val = result.result?.result?.value ?? result.result?.value;
            if (val !== undefined) {
              return { success: true, formulaId, result: { value: val } };
            }
          }
        }
        if (this._hf.formula.engine && typeof this._hf.formula.engine.calculate === 'function') {
          const result = this._hf.formula.engine.calculate(formulaId, params);
          if (result && !result.error) {
            const val = result.result?.value ?? result.value;
            if (val !== undefined) {
              return { success: true, formulaId, result: { value: val } };
            }
          }
        }
      }
    } catch (_) { /* 非关键 */ }
    return null;
  }


  ebbinghausRetention(ageMs, strengthMs = this.defaultMemoryStrength) {
    if (!(ageMs >= 0) || !(strengthMs > 0)) return 1;
    try {
      if (this._hf && this._hf.formula && typeof this._hf.formula.calculate === 'function') {
        const r = this._hf.formula.calculate('ebbinghaus_forgetting_curve', { t: ageMs, S: strengthMs });
        if (r && r.result && typeof r.result.value === 'number') return r.result.value;
      }
    } catch (_) { /* 公式库故障不影响运行时 */ }
    return Math.exp(-ageMs / strengthMs);
  }


  memoryStrengthFromFrequency(frequency, baseMs = this.defaultMemoryStrength, capMs = 30 * 86400000) {
    const f = Math.max(0, frequency || 0);
    const S = baseMs * (1 + Math.log(f + 1));
    return Math.min(capMs, S);
  }


  shannonEntropy(probabilities) {
    const ps = (probabilities || []).filter(p => p > 0);
    const sum = ps.reduce((a, b) => a + b, 0);
    if (sum <= 0 || ps.length === 0) return 0;
    let H = 0;
    for (const p of ps) {
      const pi = p / sum;
      H -= pi * Math.log2(pi);
    }
    return H;
  }


  expectedUtility(outcomes) {
    if (!Array.isArray(outcomes) || outcomes.length === 0) return 0;
    return outcomes.reduce((acc, o) => acc + (o.prob || 0) * (o.utility || 0), 0);
  }


  bayesUpdate(pBgivenA, pA, pB) {
    if (!(pB > 0)) return 0;
    return (pBgivenA * pA) / pB;
  }



   actrBaseLevel(accessIntervals, d = 0.5) {
     if (!Array.isArray(accessIntervals) || accessIntervals.length === 0) return 0;
     let sum = 0;
     for (const t of accessIntervals) {
       const tt = Math.max(t, 1e-6);
       sum += Math.pow(tt, -d);
     }
     return Math.log(sum);
   }


   actrActivation(baseLevel, spreading = 0, partial = 0, oscillator = 0) {
     return baseLevel + spreading + partial - oscillator;
   }


   actrNoise(activations, tau = 0.5) {
     if (!Array.isArray(activations) || activations.length === 0) return [];
     const t = Math.max(tau, 1e-6);
     const exps = activations.map(a => Math.exp(a / t));
     const sum = exps.reduce((s, x) => s + x, 0) || 1e-12;
     return exps.map(x => x / sum);
   }


   yerkesDodson(arousal, a = 1, b = 1, c = 0) {
     return -a * arousal * arousal + b * arousal + c;
   }


   softmaxPolicy(qValues, tau = 1) {
     if (!Array.isArray(qValues) || qValues.length === 0) return [];
     const t = Math.max(tau, 1e-6);
     const exps = qValues.map(q => Math.exp(q / t));
     const sum = exps.reduce((s, x) => s + x, 0) || 1e-12;
     return exps.map(x => x / sum);
   }


   metacognitiveConfidence(probs) {
     if (!Array.isArray(probs) || probs.length === 0) return 0;
     const mean = probs.reduce((s, x) => s + x, 0) / probs.length;
     const varc = probs.reduce((s, x) => s + (x - mean) ** 2, 0) / probs.length;
     return Math.max(0, Math.min(1, 1 - varc));
   }


   weightedAverage(values, weights) {
     if (!Array.isArray(values) || values.length === 0) return 0;
     const w = weights && weights.length === values.length ? weights : values.map(() => 1);
     const sw = w.reduce((s, x) => s + x, 0) || 1e-12;
     const sv = values.reduce((s, v, i) => s + v * w[i], 0);
     return sv / sw;
   }


   irtRasch(theta, b) {
     return 1 / (1 + Math.exp(-(theta - b)));
   }


   irt2PL(theta, a, b) {
     return 1 / (1 + Math.exp(-a * (theta - b)));
   }


   irt3PL(theta, a, b, c = 0) {
     return c + (1 - c) / (1 + Math.exp(-a * (theta - b)));
   }


   irt4PL(theta, a, b, c, d) {
     return d + (c - d) / (1 + Math.exp(-a * (theta - b)));
   }

  logLoss(predicted, actual, eps = 1e-15) {
    const p = Math.min(1 - eps, Math.max(eps, predicted));
    const y = actual ? 1 : 0;
    return -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
  }


  crossEntropy(p, q) {
    if (!Array.isArray(p) || !Array.isArray(q) || p.length !== q.length || p.length === 0) return 0;
    let H = 0;
    for (let i = 0; i < p.length; i++) {
      const pi = p[i];
      const qi = Math.min(1 - 1e-15, Math.max(1e-15, q[i]));
      if (pi > 0) H -= pi * Math.log(qi);
    }
    return H;
  }


  klDivergence(p, q) {
    if (!Array.isArray(p) || !Array.isArray(q) || p.length !== q.length || p.length === 0) return 0;
    let kl = 0;
    for (let i = 0; i < p.length; i++) {
      const pi = p[i];
      const qi = Math.min(1 - 1e-15, Math.max(1e-15, q[i]));
      if (pi > 0) kl += pi * Math.log(pi / qi);
    }
    return kl;
  }



  prospectValue(x, o = {}) {
    const alpha = o.alpha ?? 0.88, beta = o.beta ?? 0.88, lambda = o.lambda ?? 2.25;
    if (x >= 0) return Math.pow(Math.max(0, x), alpha);
    return -lambda * Math.pow(Math.max(0, -x), beta);
  }


  prospectWeight(p, gamma = 0.61) {
    if (p <= 0) return 0; if (p >= 1) return 1;
    const a = Math.pow(p, gamma), b = Math.pow(1 - p, gamma);
    return a / Math.pow(a + b, 1 / gamma);
  }


  subjectiveUtility(probs, utils) {
    if (!Array.isArray(probs) || !Array.isArray(utils) || probs.length !== utils.length) return 0;
    return probs.reduce((s, p, i) => s + p * (utils[i] || 0), 0);
  }


  bayesFactor(pEgivenH1, pEgivenH0) {
    if (!(pEgivenH0 > 0)) return Infinity;
    return pEgivenH1 / pEgivenH0;
  }


  posteriorOdds(priorProb, bf) {
    const priorOdds = priorProb / Math.max(1e-15, 1 - priorProb);
    return priorOdds * bf;
  }


  predictiveCodingFreeEnergy(s, mu, sigma = 1) {
    const eps = s - mu;
    const v = Math.max(1e-9, sigma * sigma);
    return 0.5 * (eps * eps / v + Math.log(2 * Math.PI * v));
  }


  activeInferenceEFE(qDist) {
    if (!Array.isArray(qDist) || qDist.length === 0) return 0;
    const s = qDist.reduce((a, b) => a + b, 0) || 1;
    let efe = 0;
    for (const q of qDist) {
      const p = q / s;
      if (p > 0) efe -= p * Math.log(p);
    }
    return efe;
  }


  precisionWeight(sigma) {
    const v = Math.max(1e-9, sigma * sigma);
    return 1 / v;
  }


  gwtAccessibility(weights, gwSignal, noise = 0) {
    if (!Array.isArray(weights)) return [];
    return weights.map(w => w * (gwSignal || 1) + (Math.random() - 0.5) * noise);
  }


  gwtWinner(activations) {
    if (!Array.isArray(activations) || activations.length === 0) return -1;
    let best = 0;
    for (let i = 1; i < activations.length; i++) if (activations[i] > activations[best]) best = i;
    return best;
  }


  iitPhi(miWhole, miParts) {
    const sum = Array.isArray(miParts) ? miParts.reduce((a, b) => a + b, 0) : (miParts || 0);
    return Math.max(0, miWhole - sum);
  }


  clarionACS(clValues, tau = 0.1) {
    if (!Array.isArray(clValues) || clValues.length === 0) return [];
    const exps = clValues.map(v => Math.exp(v / tau));
    const sum = exps.reduce((a, b) => a + b, 0) || 1e-12;
    return exps.map(e => e / sum);
  }


  actrNoise(activations, tau = 0.5) {
    if (!Array.isArray(activations) || activations.length === 0) return [];
    const exps = activations.map(a => Math.exp(a / tau));
    const sum = exps.reduce((a, b) => a + b, 0) || 1e-12;
    return exps.map(e => e / sum);
  }


  experienceReplay(buffer, batchSize = 32) {
    if (!Array.isArray(buffer) || buffer.length === 0) return [];
    const n = Math.min(batchSize, buffer.length);
    const out = [];
    for (let i = 0; i < n; i++) out.push(buffer[Math.floor(Math.random() * buffer.length)]);
    return out;
  }


  cognitiveDissonance(beliefs, actions, weights) {
    const n = Math.min(beliefs.length, actions.length);
    let d = 0;
    for (let i = 0; i < n; i++) {
      const w = weights ? (weights[i] || 1) : 1;
      d += w * Math.pow((beliefs[i] || 0) - (actions[i] || 0), 2);
    }
    return d;
  }


  socialInfluence(state, weights, lambda = 0.1) {
    if (!Array.isArray(state) || !Array.isArray(weights)) return state;
    return state.map((xi, i) => {
      let inf = 0;
      for (let j = 0; j < state.length; j++) if (j !== i) inf += (weights[i] && weights[i][j] || 0) * (state[j] - xi);
      return xi + lambda * inf;
    });
  }


  vygotskyZPD(independent, withHelp) {
    return [Math.min(independent, withHelp), Math.max(independent, withHelp)];
  }


  irtInformation(theta, a, b, c = 0, d = 1) {
    const p = c + (d - c) / (1 + Math.exp(-a * (theta - b)));
    return a * a * p * (1 - p);
  }


  irtSEM(theta, a, b, c = 0, d = 1) {
    const info = this.irtInformation(theta, a, b, c, d);
    return info > 0 ? 1 / Math.sqrt(info) : Infinity;
  }


  semFitRMSEA(chi2, df, N) {
    if (!(df > 0) || !(N > 0)) return 0;
    return Math.sqrt(Math.max((chi2 / df - 1) / (N - 1), 0));
  }


  semFitSRMR(residuals) {
    if (!Array.isArray(residuals) || residuals.length === 0) return 0;
    const s = residuals.reduce((a, r) => a + r * r, 0);
    return Math.sqrt(s / residuals.length);
  }


  factorCovariance(factorCov) {
    if (!Array.isArray(factorCov)) return 0;
    return factorCov;
  }



  informationValue(priorEU, posteriorEU) {
    return Math.max(0, (posteriorEU || 0) - (priorEU || 0));
  }


  bayesConfirmation(pHgivenE, pH) {
    return (pHgivenE || 0) - (pH || 0);
  }


  popperCorroboration(pEgivenH, pEgivenNotH) {
    return (pEgivenH || 0) - (pEgivenNotH || 0);
  }


  oddsRatio(priorProb, bf) {
    const oH = (priorProb || 0) / Math.max(1e-15, 1 - (priorProb || 0));
    return oH * (bf || 1);
  }


  regretTheory(probs, utils, bestUtil) {
    if (!Array.isArray(probs) || !Array.isArray(utils)) return 0;
    const best = bestUtil !== undefined ? bestUtil : Math.max(...utils);
    return probs.reduce((s, p, i) => s + p * ((utils[i] || 0) - best), 0);
  }


  minimax(payoffRows) {
    if (!Array.isArray(payoffRows)) return 0;
    const rowMins = payoffRows.map(row => Math.min(...row));
    return Math.max(...rowMins);
  }


  shapleyValue(players, characteristicFn) {
    const n = players.length;
    if (n === 0) return [];
    const fact = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
    const idxSubsets = (exclude) => {
      const rest = players.filter((_, i) => i !== exclude);
      const out = [];
      const m = rest.length;
      for (let mask = 0; mask < (1 << m); mask++) {
        const S = [];
        for (let j = 0; j < m; j++) if (mask & (1 << j)) S.push(rest[j]);
        const w = fact(S.length) * fact(n - S.length - 1) / fact(n);
        const vS = characteristicFn(S);
        const vSplus = characteristicFn([...S, players[exclude]]);
        out.push(w * (vSplus - vS));
      }
      return out.reduce((a, b) => a + b, 0);
    };
    return players.map((_, i) => +idxSubsets(i).toFixed(4));
  }


  emotionBlend(emotions, weights) {
    const n = Math.min(emotions.length, weights.length);
    let s = weights.slice(0, n).reduce((a, b) => a + b, 0) || 1;
    let e = 0;
    for (let i = 0; i < n; i++) e += (weights[i] / s) * (emotions[i] || 0);
    return e;
  }


  yerkesDodsonEquation(arousal, aOpt, a = 0.5, b = 1) {
    return -a * Math.pow(arousal - aOpt, 2) + b;
  }


  yerkesDodsonOptimal(a, b, c) {
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const r = (-b + Math.sqrt(disc)) / (2 * a);
    return isFinite(r) ? r : null;
  }


  flowChannel(challenge, skill, maxBits = 4) {
    if (!(skill > 0)) return 0;
    return 1 - Math.abs(Math.log2(challenge / skill)) / maxBits;
  }


  flowOptimal(skill, ratio = 1.1) {
    return skill * ratio;
  }


  padPleasure(posWords, negWords, w1 = 1, w2 = 1, baseline = 0) {
    return w1 * posWords - w2 * negWords + baseline;
  }


  actrExpectedGain(probs, utils) {
    if (!Array.isArray(probs) || !Array.isArray(utils)) return 0;
    return probs.reduce((s, p, i) => s + p * (utils[i] || 0), 0);
  }


  soarQLearning(q, alpha, reward, gamma, nextMaxQ) {
    return q + alpha * (reward + gamma * nextMaxQ - q);
  }


  actorCritic(reward, gamma, vNext, vCurrent) {
    return reward + gamma * vNext - vCurrent;
  }


  homophily(eWithin, eRandom, eTotal) {
    const denom = eTotal - eRandom;
    if (denom === 0) return 0;
    return (eWithin - eRandom) / denom;
  }


  bystanderEffect(p, n) {
    return 1 - Math.pow(1 - p, n);
  }


  cronbachAlpha(k, sumVarItem, varTotal) {
    if (!(k > 1) || !(varTotal > 0)) return 0;
    return (k / (k - 1)) * (1 - sumVarItem / varTotal);
  }


  cohensD(m1, m2, pooledSd) {
    if (!(pooledSd > 0)) return 0;
    return (m1 - m2) / pooledSd;
  }


  phq9Score(items) { return Array.isArray(items) ? items.reduce((a, b) => a + (b || 0), 0) : 0; }
  gad7Score(items) { return Array.isArray(items) ? items.reduce((a, b) => a + (b || 0), 0) : 0; }


  actrDeclarativeMemory(baseLevel, noiseWeights, probabilities) {
    let s = baseLevel;
    for (let i = 0; i < noiseWeights.length; i++) s -= noiseWeights[i] * Math.log(Math.max(1e-15, probabilities[i] || 1e-15));
    return s;
  }


  neuralFiringRate(weights, inputs, bias = 0) {
    if (!Array.isArray(weights) || !Array.isArray(inputs)) return 0;
    let z = bias;
    for (let i = 0; i < weights.length; i++) z += weights[i] * (inputs[i] || 0);
    return 1 / (1 + Math.exp(-z));
  }



  irt4pl(theta, a, b, c = 0, d = 1) {
    return d + (c - d) / (1 + Math.exp(-a * (theta - b)));
  }


  irtTestInformation(theta, items) {
    if (!Array.isArray(items)) return 0;
    let s = 0;
    for (const it of items) {
      const p = this.irt2pl ? this.irt2pl(theta, it.a, it.b, it.c, it.d) : this.irt4pl(theta, it.a, it.b, it.c, it.d);
      s += (it.a || 1) ** 2 * p * (1 - p);
    }
    return +s.toFixed(4);
  }


  pcaVarianceContribution(variances, k) {
    if (!Array.isArray(variances) || variances.length === 0) return 0;
    const total = variances.reduce((a, b) => a + b, 0);
    if (total === 0) return 0;
    const sorted = [...variances].sort((x, y) => y - x);
    const top = sorted.slice(0, k || 1).reduce((a, b) => a + b, 0);
    return +(top / total).toFixed(4);
  }


  kmoTest(corrSqSum, partialCorrSqSum) {
    const denom = corrSqSum + partialCorrSqSum;
    if (denom === 0) return 0;
    return +(corrSqSum / denom).toFixed(4);
  }


  bartlettTest(n, p, detR) {
    if (!(detR > 0)) return 0;
    const chi2 = -(n - 1 - (2 * p + 5) / 6) * Math.log(detR);
    return +chi2.toFixed(4);
  }


  carnapConfirmation(pHgivenE, pH) {
    return (pHgivenE || 0) - (pH || 0);
  }


  matchingPenniesEquilibrium() {
    return 0.5;
  }


  brainNetworkModularity(internalEdges, totalWeight, communityCount) {
    if (totalWeight === 0) return 0;
    const expected = totalWeight / Math.max(1, communityCount);
    return +((internalEdges - expected) / totalWeight).toFixed(4);
  }



  ddmDecisionTime(x0, t0, a, z, s = 1) {
    if (Math.abs(a) < 1e-8) {
      return t0 + (z * z - x0 * x0) / (s * s);
    }
    const zt = z / a, at = (a / s) * (a / s), x0t = x0 / a;
    const e1 = zt * Math.tanh(zt * at);
    const num = 2 * zt * (1 - Math.exp(-2 * x0t * at));
    const den = Math.exp(2 * zt * at) - Math.exp(-2 * zt * at);
    const e2 = (num / den) - x0t;
    return zt * (e1 + e2) + t0;
  }


  ddmErrorRate(x0, t0, a, z, s = 1) {
    if (Math.abs(a) < 1e-8) {
      return (z - x0) / (2 * z);
    }
    const zt = z / a, at = (a / s) * (a / s), x0t = x0 / a;
    const term1 = 1 / (1 + Math.exp(2 * zt * at));
    const num = 1 - Math.exp(-2 * x0 * at);
    const den = Math.exp(2 * zt * at) - Math.exp(-2 * zt * at);
    return term1 - num / den;
  }


  sdtDPrime(hitRate, falseAlarmRate) {
    const z = (p) => {
      if (p <= 0) p = 1e-10; if (p >= 1) p = 1 - 1e-10;
      const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
      const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
      const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400524446245106e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
      const d = [-7.784695709041462e-03, 8.933146131619509e-01, 3.957506918542107e+00, 1.955837635732678e+00, 4.944515011942083e+00, 1.0];
      let q, r;
      if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
      else if (p <= 0.97575) { q = p - 0.5; r = q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
      else { q = Math.sqrt(-2 * Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    };
    return z(hitRate) - z(falseAlarmRate);
  }


  sdtBeta(hitRate, falseAlarmRate) {
    const d = this.sdtDPrime(hitRate, falseAlarmRate);
    const z = (p) => { if (p<=0) p=1e-10; if (p>=1) p=1-1e-10; const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00]; const b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01]; const c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400524446245106e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00]; const d2=[-7.784695709041462e-03,8.933146131619509e-01,3.957506918542107e+00,1.955837635732678e+00,4.944515011942083e+00,1.0]; let q,r; if(p<0.02425){q=Math.sqrt(-2*Math.log(p));return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d2[0]*q+d2[1])*q+d2[2])*q+d2[3])*q+1);}else if(p<=0.97575){q=p-0.5;r=q*q;return(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);}else{q=Math.sqrt(-2*Math.log(1-p));return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d2[0]*q+d2[1])*q+d2[2])*q+d2[3])*q+1);} };
    const zH = z(hitRate), zF = z(falseAlarmRate);
    return Math.exp(-(d / 2) * (zH + zF));
  }


  sdtAPrime(hitRate, falseAlarmRate) {
    const H = hitRate, F = falseAlarmRate;
    if (H === 1 && F === 0) return 1;
    const denom = 4 * Math.max(H, F) - 4 * H * F;
    if (denom === 0) return 0.5;
    const num = (H - F) * (H - F) + Math.abs(H - F);
    return 0.5 + (H >= F ? 1 : -1) * (num / denom);
  }


  activeInferenceInfoGain(qx, A) {
    if (!Array.isArray(qx) || !Array.isArray(A)) return 0;
    const EPS = 1e-16;
    const nObs = A.length, nStates = A[0] ? A[0].length : 0;
    if (nStates === 0) return 0;
    let expLikEntropy = 0;
    const qo = new Array(nObs).fill(0);
    for (let x = 0; x < nStates; x++) {
      let h = 0;
      for (let o = 0; o < nObs; o++) {
        const po = Math.max(A[o][x], EPS);
        h += -po * Math.log(po);
        qo[o] += qx[x] * po;
      }
      expLikEntropy += qx[x] * h;
    }
    let hqo = 0;
    for (let o = 0; o < nObs; o++) hqo += -qo[o] * Math.log(Math.max(qo[o], EPS));
    return +(expLikEntropy - hqo).toFixed(4);
  }


  criticalitySusceptibility(K) {
    if (!(K > 0)) return 0;
    return Math.pow(K, -1.5);
  }


  maxcalPsi(observed, mu, sigma) {
    if (!Array.isArray(observed) || !Array.isArray(mu) || !Array.isArray(sigma)) return 0;
    const n = Math.min(observed.length, mu.length, sigma.length);
    if (n === 0) return 0;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const s = sigma[i];
      if (!(s > 0)) continue;
      const d = observed[i] - mu[i];
      sum += (d * d) / (s * s);
    }
    return 0.5 * sum;
  }


  emotionStability(T) {
    if (!Array.isArray(T) || T.length === 0 || !Array.isArray(T[0])) return 0;
    const N = T.length;
    for (let i = 0; i < N; i++) {
      if (!Array.isArray(T[i]) || T[i].length !== N) return 0;
    }
    if (N === 1) return 0;

    const A = Array.from({ length: N }, () => new Array(N).fill(0));
    const deg = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const a = (T[i][j] + T[j][i]) / 2;
        A[i][j] = a;
        deg[i] += a;
      }
    }
    const L = Array.from({ length: N }, (_, i) =>
      Array.from({ length: N }, (_, j) => (i === j ? deg[i] : 0) - A[i][j])
    );

    if (N <= 4) {
      const matVec = (M, v) => {
        const w = new Array(N).fill(0);
        for (let i = 0; i < N; i++)
          for (let j = 0; j < N; j++) w[i] += M[i][j] * v[j];
        return w;
      };
      const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
      const powerIter = (M, vec, iters = 200) => {
        let v = vec.slice();
        for (let iter = 0; iter < iters; iter++) {
          const w = matVec(M, v);
          const n = norm(w);
          if (n < 1e-14) break;
          v = w.map(x => x / n);
        }
        const w = matVec(M, v);
        const lam = w.reduce((s, wi, i) => s + v[i] * wi, 0);
        return { lam, vec: v };
      };

      const v0 = new Array(N).fill(1 / Math.sqrt(N));
      const { lam: lamN } = powerIter(L, v0);

      const shift = 0.001;
      const Ls = L.map((row, i) => row.map((v, j) => (i === j ? v - shift : v)));

      const solve = (M, b) => {
        const n = M.length;
        const aug = M.map((row, i) => [...row, b[i]]);
        for (let col = 0; col < n; col++) {
          let pivot = col;
          for (let row = col + 1; row < n; row++)
            if (Math.abs(aug[row][col]) > Math.abs(aug[pivot][col])) pivot = row;
          if (Math.abs(aug[pivot][col]) < 1e-14) continue;
          [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
          for (let row = col + 1; row < n; row++) {
            const f = aug[row][col] / aug[col][col];
            for (let j = col; j <= n; j++) aug[row][j] -= f * aug[col][j];
          }
        }
        const x = new Array(n).fill(0);
        for (let i = n - 1; i >= 0; i--) {
          let s = aug[i][n];
          for (let j = i + 1; j < n; j++) s -= aug[i][j] * x[j];
          x[i] = Math.abs(aug[i][i]) > 1e-14 ? s / aug[i][i] : 0;
        }
        return x;
      };

      let v = new Array(N).fill(0).map(() => Math.random() - 0.5);
      const onesNorm = 1 / Math.sqrt(N);
      const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
      const ones = new Array(N).fill(onesNorm);
      const proj = dot(v, ones);
      v = v.map((x, i) => x - proj * ones[i]);
      const nv = norm(v);
      if (nv < 1e-12) v = new Array(N).fill(0).map((_, i) => i === 0 ? 1 : 0);
      else v = v.map(x => x / nv);

      for (let iter = 0; iter < 50; iter++) {
        const x = solve(Ls, v);
        const p = dot(x, ones);
        const y = x.map((xi, i) => xi - p * ones[i]);
        const ny = norm(y);
        if (ny < 1e-14) break;
        v = y.map(xi => xi / ny);
      }
      const w = matVec(L, v);
      const lam2 = w.reduce((s, wi, i) => s + v[i] * wi, 0);
      return Math.max(0, +lam2.toFixed(6));
    }

    const v0 = new Array(N).fill(1 / Math.sqrt(N));
    let v = new Array(N).fill(0).map(() => Math.random() - 0.5);
    const ones = new Array(N).fill(1 / Math.sqrt(N));
    const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
    const proj = dot(v, ones);
    v = v.map((x, i) => x - proj * ones[i]);
    const nv = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    if (nv < 1e-12) return 0;
    v = v.map(x => x / nv);
    for (let iter = 0; iter < 200; iter++) {
      const w = new Array(N).fill(0);
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) w[i] += L[i][j] * v[j];
      const p = dot(w, ones);
      const y = w.map((x, i) => x - p * ones[i]);
      const ny = Math.sqrt(y.reduce((s, x) => s + x * x, 0));
      if (ny < 1e-14) break;
      v = y.map(x => x / ny);
    }
    const w = new Array(N).fill(0);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) w[i] += L[i][j] * v[j];
    const lam2 = w.reduce((s, wi, i) => s + v[i] * wi, 0);
    return Math.max(0, +lam2.toFixed(6));
  }



  emotionTransitionMatrix(emotionSequence, K = null, alpha = 1) {
    if (!Array.isArray(emotionSequence) || emotionSequence.length < 2) {
      return { T: [], spectralGap: 0, inertia: 0, volatility: 0, labels: [] };
    }
    const labelSet = [...new Set(emotionSequence)];
    const labels = labelSet.sort();
    const k = K || labels.length;
    if (k === 0) return { T: [], spectralGap: 0, inertia: 0, volatility: 0, labels: [] };

    const idx = {};
    labels.forEach((l, i) => { idx[l] = i; });

    const count = Array.from({ length: k }, () => new Array(k).fill(0));
    const rowCount = new Array(k).fill(0);
    for (let t = 0; t < emotionSequence.length - 1; t++) {
      const from = idx[emotionSequence[t]];
      const to = idx[emotionSequence[t + 1]];
      if (from !== undefined && to !== undefined) {
        count[from][to]++;
        rowCount[from]++;
      }
    }

    const T = Array.from({ length: k }, (_, i) => {
      const denom = rowCount[i] + k * alpha;
      return Array.from({ length: k }, (_, j) => (count[i][j] + alpha) / denom);
    });

    const spectralGap = this.emotionStability(T);

    let inertia = 0;
    for (let i = 0; i < k; i++) inertia += T[i][i];
    inertia /= k;

    const volatility = 1 - inertia;

    return { T, spectralGap, inertia: +inertia.toFixed(4), volatility: +volatility.toFixed(4), labels };
  }


  dirichletConfidence(evidenceCounts, priorStrength = 1, tau = 0.5) {
    if (!Array.isArray(evidenceCounts) || evidenceCounts.length === 0) {
      return { alpha: [], precision: 0, entropy: Infinity, confidence: 0, shouldStop: false };
    }
    const K = evidenceCounts.length;
    const alpha = evidenceCounts.map(c => Math.max(0, c) + priorStrength);
    const alpha0 = alpha.reduce((s, a) => s + a, 0);
    const precision = alpha0;

    const probs = alpha.map(a => a / alpha0);
    let H = 0;
    for (const p of probs) {
      if (p > 1e-16) H -= p * Math.log(p);
    }
    H += (K - 1) / (2 * alpha0);

    const Hmax = Math.log(K);
    const confidence = Hmax > 0 ? Math.max(0, Math.min(1, 1 - H / Hmax)) : 0;
    const shouldStop = H < tau;

    return {
      alpha,
      precision: +precision.toFixed(4),
      entropy: +H.toFixed(4),
      confidence: +confidence.toFixed(4),
      shouldStop
    };
  }


  eiWorkingMemory(baseCapacity, eRatio, iRatio, stressLevel = 0) {
    if (!(iRatio > 0)) iRatio = 1;
    const ei = eRatio / iRatio;
    const stressPenalty = Math.max(0, Math.min(0.5, stressLevel || 0));
    const rawCapacity = baseCapacity / (1 + ei);
    const capacity = rawCapacity * (1 - stressPenalty);
    return {
      capacity: +capacity.toFixed(2),
      eiRatio: +ei.toFixed(4),
      reduction: +((1 - capacity / baseCapacity) * 100).toFixed(1),
      stressPenalty: +stressPenalty.toFixed(2)
    };
  }


  motivationalBias(priorOdds, evidenceLR, alpha = 1, beta = 0) {
    const logPrior = Math.log(Math.max(1e-15, priorOdds));
    const logLR = Math.log(Math.max(1e-15, evidenceLR));
    const logPosterior = alpha * logLR + beta + logPrior;
    const posteriorOdds = Math.exp(logPosterior);
    const posteriorProb = posteriorOdds / (1 + posteriorOdds);

    let biasDirection = 'neutral';
    if (beta > 0.1) biasDirection = 'want_bias';
    else if (beta < -0.1) biasDirection = 'avoid_bias';
    else if (alpha < 0.5) biasDirection = 'evidence_insensitive';
    else if (alpha > 1.5) biasDirection = 'evidence_sensitive';

    return {
      posteriorOdds: +posteriorOdds.toFixed(4),
      posteriorProb: +posteriorProb.toFixed(4),
      biasDirection,
      biasMagnitude: +Math.abs(beta).toFixed(4)
    };
  }


  adaptiveLearningRate(initialRate = 0.5, updateCount = 0, decayBeta = 0.1) {
    const t = Math.max(0, updateCount || 0);
    const alpha0 = Math.max(0.01, Math.min(1.0, initialRate));
    const beta = Math.max(0.01, Math.min(1.0, decayBeta));
    const lr = alpha0 / (1 + beta * Math.sqrt(t));
    return +lr.toFixed(6);
  }


  sequentialAttentionWeight(position = 0, lambda = 0.3) {
    const i = Math.max(0, position || 0);
    const lam = Math.max(0.01, Math.min(2.0, lambda));
    return +Math.exp(-lam * i).toFixed(6);
  }


  weightedAccuracy(decisions = [], lambda = 0.3) {
    if (!decisions || decisions.length === 0) {
      return { accuracy: 1.0, weightedAccuracy: 1.0, totalWeight: 0, recentBias: 0 };
    }
    const n = decisions.length;
    let totalWeight = 0;
    let weightedCorrect = 0;
    let rawCorrect = 0;

    for (let i = 0; i < n; i++) {
      const position = n - 1 - i;
      const w = this.sequentialAttentionWeight(position, lambda);
      totalWeight += w;
      if (decisions[i].correct) {
        weightedCorrect += w;
        rawCorrect++;
      }
    }

    const accuracy = n > 0 ? rawCorrect / n : 1.0;
    const weightedAcc = totalWeight > 0 ? weightedCorrect / totalWeight : accuracy;
    const recentBias = weightedAcc - accuracy;

    return {
      accuracy: +accuracy.toFixed(4),
      weightedAccuracy: +weightedAcc.toFixed(4),
      totalWeight: +totalWeight.toFixed(4),
      recentBias: +recentBias.toFixed(4)
    };
  }



  rescorlaWagner(alpha, beta, lambda, sumV) {
    const a = Math.max(0, Math.min(1, alpha || 0));
    const b = Math.max(0, Math.min(1, beta || 0));
    const predictionError = (lambda || 0) - (sumV || 0);
    const deltaV = a * b * predictionError;
    return { deltaV: +deltaV.toFixed(6), newSumV: +(sumV + deltaV).toFixed(6), predictionError: +predictionError.toFixed(6) };
  }


  stdpUpdate(deltaT, aPlus = 0.01, aMinus = 0.012, tauPlus = 20, tauMinus = 20, currentWeight = 0.5) {
    let deltaW = 0, isLTP = false, isLTD = false;
    if (deltaT > 0) { deltaW = aPlus * Math.exp(-deltaT / tauPlus); isLTP = true; }
    else if (deltaT < 0) { deltaW = -aMinus * Math.exp(deltaT / tauMinus); isLTD = true; }
    const newWeight = Math.max(0, Math.min(1, currentWeight + deltaW));
    return { deltaW: +deltaW.toFixed(6), newWeight: +newWeight.toFixed(4), isLTP, isLTD };
  }


  hickLaw(n, a = 0.2, b = 0.15) {
    const nn = Math.max(1, Math.floor(n || 1));
    const bits = Math.log2(nn + 1);
    const rt = a + b * bits;
    return { reactionTime: +rt.toFixed(4), informationBits: +bits.toFixed(2), n: nn };
  }


  fittsLaw(distance, width, a = 0.05, b = 0.1) {
    const d = Math.max(0, distance || 0);
    const w = Math.max(0.001, width || 0.001);
    const id = Math.log2(2 * d / w);
    const mt = a + b * id;
    return { movementTime: +mt.toFixed(4), difficultyIndex: +id.toFixed(2), distance: d, width: w };
  }


  weberFechner(intensity, k = 1.0, i0 = 1.0) {
    const I = Math.max(0, intensity || 0);
    const perceived = k * Math.log(I / i0 + 1);
    const jnd = (intensity || 0) * 0.02;
    return { perceivedIntensity: +perceived.toFixed(4), jnd: +jnd.toFixed(6), intensity: I };
  }


  qUpdate(oldQ, reward, maxNextQ, alpha = 0.1, gamma = 0.95) {
    const tdError = (reward || 0) + gamma * (maxNextQ || 0) - (oldQ || 0);
    const newQ = (oldQ || 0) + alpha * tdError;
    return { oldQ: +oldQ.toFixed(4), newQ: +newQ.toFixed(4), tdError: +tdError.toFixed(4) };
  }



  sMeasure(a, b, options = {}) {
    const epsilon = options.epsilon || 1e-9;
    const weights = options.weights || null;
    const setA = new Set(a || []);
    const setB = new Set(b || []);
    if (setA.size === 0 && setB.size === 0) return 0;

    if (weights) {
      let wIntersection = 0;
      let wUnion = 0;
      const allElements = new Set([...setA, ...setB]);
      for (const el of allElements) {
        const w = weights[el] || 1;
        const inA = setA.has(el);
        const inB = setB.has(el);
        if (inA && inB) wIntersection += w;
        if (inA || inB) wUnion += w;
      }
      return wUnion > epsilon ? wIntersection / (wUnion + epsilon) : 0;
    }

    const intersection = [...setA].filter(x => setB.has(x)).length;
    const union = setA.size + setB.size - intersection;
    return union > epsilon ? intersection / (union + epsilon) : 0;
  }


  freeEnergyHeuristics(priorEntropy, posteriorEntropy, accuracy, temperature = 1) {
    const dH = posteriorEntropy - priorEntropy;
    const F = accuracy - temperature * dH;
    let optimalTemperature = temperature;
    if (Math.abs(dH) > 1e-9) {
      optimalTemperature = accuracy / dH;
    }
    optimalTemperature = Math.max(0.1, Math.min(10, optimalTemperature));
    const entropyReduction = -dH;
    let interpretation;
    if (F > 0.8) interpretation = 'excellent_update';
    else if (F > 0.5) interpretation = 'good_update';
    else if (F > 0.2) interpretation = 'moderate_update';
    else if (F > 0) interpretation = 'weak_update';
    else interpretation = 'negative_free_energy';

    return {
      freeEnergy: +F.toFixed(6),
      optimalTemperature: +optimalTemperature.toFixed(4),
      entropyReduction: +entropyReduction.toFixed(6),
      interpretation
    };
  }


  ginzburgLandau(orderParam = 1, temperature = 0, criticalTemp = 1) {
    if (!(criticalTemp > 0)) criticalTemp = 1;
    const t = temperature / criticalTemp;
    const reducedTemp = t;
    const psi = orderParam * Math.sqrt(Math.max(0, 1 - t));
    let phase;
    if (t < 0.9) phase = 'ordered';
    else if (t < 0.99) phase = 'near_critical';
    else if (t < 1.0) phase = 'critical';
    else phase = 'disordered';
    const isCritical = t >= 0.9 && t < 1.1;

    return {
      orderParameter: +psi.toFixed(6),
      phase,
      reducedTemp: +reducedTemp.toFixed(6),
      isCritical
    };
  }
}


let _instance = null;
function getFormulaBridge(options) {
  if (!_instance) _instance = new FormulaBridge(options);
  return _instance;
}


function injectHfToBridge(hf) {
  const bridge = getFormulaBridge();
  bridge._hf = bridge._hf || hf;
  return bridge;
}

module.exports = { FormulaBridge, getFormulaBridge, injectHfToBridge };
