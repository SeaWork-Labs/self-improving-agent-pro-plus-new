

const DEFAULT_OPTIONS = {
  pragmaticWeight: 0.6,
  epistemicWeight: 0.4,
  riskTolerance: 0.3,
  minConfidence: 0.1,
};

class ActiveInference {
  constructor(options = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this._history = [];
  }


  decide(candidates, context = {}) {
    if (!candidates || candidates.length === 0) return null;
    if (candidates.length === 1) return { selected: candidates[0], scores: candidates, autoSelect: true };

    const { pragmaticWeight, epistemicWeight, riskTolerance, minConfidence } = this.options;

    const timePressure = context.timePressure || 0.5;
    const adjustedEpistemic = epistemicWeight * (1 - timePressure * 0.5);

    const scored = candidates.map(c => {
      const pragmatic = (c.pragmaticScore || 0.5) * pragmaticWeight;
      const epistemic = (c.novelty || c.uncertainty || 0.3) * adjustedEpistemic;

      const efe = -1 * (pragmatic + epistemic);
      const score = +(pragmatic + epistemic).toFixed(4);

      return {
        ...c,
        pragmaticValue: +pragmatic.toFixed(3),
        epistemicValue: +epistemic.toFixed(3),
        expectedFreeEnergy: +efe.toFixed(4),
        score,
      };
    });

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    const second = scored[1];

    const needsMoreEvidence = 
      best.score < minConfidence ||
      (best.pragmaticScore || 0) < riskTolerance ||
      (second && second.score > best.score * 0.8);

    this._history.push({
      selected: best.label,
      candidates: scored.length,
      needsMoreEvidence,
      timestamp: Date.now(),
    });
    if (this._history.length > 100) this._history.shift();

    return {
      selected: best,
      scores: scored,
      needsMoreEvidence,
      exploitation: best.pragmaticValue,
      exploration: best.epistemicValue,
      confidenceMargin: second ? +(best.score - second.score).toFixed(4) : 1,
      activeInference: {
        regime: needsMoreEvidence ? 'explore' : (best.pragmaticValue > 0.7 ? 'exploit' : 'balanced'),
      },
    };
  }


  getStats() {
    if (this._history.length === 0) return null;
    const total = this._history.length;
    const explored = this._history.filter(h => h.needsMoreEvidence).length;
    return {
      totalDecisions: total,
      explorationRate: +(explored / total).toFixed(3),
      recentCandidates: this._history.slice(-10).map(h => h.candidates),
    };
  }
}

module.exports = { ActiveInference, DEFAULT_OPTIONS };