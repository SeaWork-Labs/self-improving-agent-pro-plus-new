const { REASONING_DEPTH, DUAL_PROCESS, TASK_STRATEGIES } = require('./thought-chain-config.js');

const SUBSTOP = new Set([
  '的', '了', '是', '在', '和', '与', '就', '都', '也', '还', '而', '被', '把', '让',
  '给', '对', '从', '到', '这', '那', '有', '没', '不', '很', '太', '会', '能', '要',
  '一', '个', '们', '我', '你', '他', '她', '它', '上', '下', '中', '后', '前',
  '我们', '你们', '他们', '这个', '那个', '什么', '怎么', '因为', '所以', '但是',
  '如果', '可以', '已经', '还是', '就是', '不是', '没有', '一个', '这些', '那些',
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one',
  'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'its', 'new', 'now', 'old',
  'see', 'two', 'way', 'who', 'boy', 'did', 'she', 'use', 'that', 'with', 'this',
  'have', 'from', 'they', 'will', 'would', 'there', 'their', 'what', 'about', 'which',
]);

class ThoughtChain {
  constructor(hf) {
    this.hf = hf;
    this.context = null;
    this.stages = [];
    this.depth = REASONING_DEPTH.BASIC;
    this.taskStrategy = null;
    this._chainBuilt = false;
  }

  setDepth(depth) {
    this.depth = depth;
    return this;
  }


  async _classifyTask(input) {
    const q = input.toLowerCase();
    let bestType = 'general';
    let bestConfidence = 0.3;
    const matchedPatterns = [];

    const emotionSignals = {
      anger:   ['怒','恨','烦','受不了','受够了','气死了','恼火','火大','tmd','操','生气'],
      sadness: ['难过','伤心','委屈','哭','绝望','悲痛','心碎'],
      fear:    ['怕','恐惧','害怕','担心','不敢','焦虑'],
      joy:     ['开心','快乐','高兴','喜悦','棒','太好了'],
      neutral: ['还行','没事','一般','嗯','哦'],
      pain:    ['痛','疼','痛苦','痛不欲生','煎熬','挣扎'],
      tired:   ['累','疲惫','倦','撑不住','不想动','无力'],
    };
    let dominantEmotion = 'neutral';
    let maxScore = 0;
    for (const [emotion, signals] of Object.entries(emotionSignals)) {
      const score = signals.filter(s => q.includes(s)).length;
      if (score > maxScore) { maxScore = score; dominantEmotion = emotion; }
    }
    let topic = '';
    const topicPatterns = [
      /关于(.{1,30})(?:的|问题|话题|事情|方面)/,
      /讨论(.{1,30})(?:的|问题|话题|事情)/,
      /(.{2,20})是什么/,
      /(.{2,20})怎么做/,
      /(.{2,20})为什么/,
      /什么是(.{2,20})/,
    ];
    for (const pat of topicPatterns) {
      const m = input.match(pat);
      if (m) { topic = m[1].trim(); break; }
    }
    if (!topic) topic = input.slice(0, 30).trim();

    const patterns = [
      { regex: /\d+[+\-*/=]|\d+\s*(=|大于|小于|等于|总和|平均|概率)/, type: 'calculation', weight: 0.9 },
      { regex: /为什么|原因|原理|怎么来的|解释/, type: 'explanation', weight: 0.85 },
      { regex: /对不对|是否|应该|正确吗|合理吗|好不好/, type: 'judgment', weight: 0.85 },
      { regex: /创造|设计|想象|提出|新的/, type: 'creative', weight: 0.8 },
      { regex: /是什么|定义|概念|什么是|指什么|查|找/, type: 'retrieval', weight: 0.8 },
    ];

    const firstPersonSignals = /我[很非常觉得认为想]|我[不没]|帮我|给我|我想|我该/;
    const narrativeIndicators = /他[们]?[被把将让]|她[被把将让]|受害者|凶手|嫌疑人|案发|事发|当时|之后|后来|此前|被告|原告|当事人/;
    if (q.length > 30 && narrativeIndicators.test(q) && !firstPersonSignals.test(q)) {
      return { type: 'narrative_analysis', confidence: 0.8, matchedPatterns: ['narrative_detection'] };
    }

    for (const p of patterns) {
      if (p.regex.test(q)) {
        matchedPatterns.push(p.type);
        if (p.weight > bestConfidence) {
          bestConfidence = p.weight;
          bestType = p.type;
        }
      }
    }

    if (q.length > 150 && (
      /(?:因为|所以|导致|因此|然而|但是|可是){3,}/.test(q) ||
      /(?:我觉得|我认为|说白了|关键|问题在于|本质|归根)/.test(q)
    )) {
      bestType = 'debate';
      bestConfidence = 0.75;
      matchedPatterns.push('debate');
    }

    if (bestConfidence < 0.7 && this.hf._llmFallback) {
      try {
        const llmResult = await this.hf._llmFallback(input, matchedPatterns);
        if (llmResult && llmResult.type) {
          bestType = llmResult.type;
          bestConfidence = llmResult.confidence || 0.7;
          matchedPatterns.push('llm-fallback');
        }
      } catch (e) {
      }
    }

    return { type: bestType, confidence: bestConfidence, matchedPatterns, emotion: dominantEmotion, emotionScore: maxScore, topic };
  }



  _buildChain() {
    this.stages = [];
    const taskType = this.taskStrategy?.type || 'general';

    this.stages.push({
      name: 'PARSE',
      description: '分解问题 + 调用 psychology 子系统',
      fn: async (ctx, hf) => {
        const input = ctx.input;

        const variables = this._extractVariables(input);

        const constraints = this._extractConstraints(input);

        const goal = this._extractGoal(input);

        const _suspicionMarkers = /但是|然而|不过|另一方面|可是|却|可能|也许|或许|似乎|好像|怀疑|不确定|however|but|alternatively|perhaps|maybe|suspect|uncertain/i;
        ctx._inhibitionSuggested = _suspicionMarkers.test(input);

        const { type: type, confidence: typeConfidence } = await this._classifyTask(input);

        const strategy = TASK_STRATEGIES[type] || TASK_STRATEGIES.general;

        let psychResult = null;
        let empathyResult = null;
        try {
          psychResult = hf.dispatch('psychology.analyzePsychology', input);
        } catch (e) {
          psychResult = null;
        }
        
        try {
          empathyResult = hf.dispatch('psychology.getEmpathy', input);
        } catch (e) {
          empathyResult = null;
        }

        let knowledgeHits = [];
        try {
          const kb = hf.knowledgeBase || hf.knowledgeGraph;
          if (kb && typeof kb.query === 'function') {
            knowledgeHits = kb.query(input, 3) || [];
          } else if (hf.hybrid && typeof hf.hybrid.search === 'function') {
            knowledgeHits = hf.hybrid.search(input, { limit: 3 }) || [];
          }
        } catch(e) { /* 知识检索降级 */ }

        let classicalRuleResult = null;
        try {
          const { evaluateRules } = require('../knowledge/classics-rules.js');
          classicalRuleResult = evaluateRules(input);
        } catch (e) {
          classicalRuleResult = null;
        }

        let agentPsychologyResult = null;
        if (hf.agentPsychology) {
          try {
            const uncertainty = hf.agentPsychology.assessUncertainty(input, {
              knowledgeConfidence: undefined,
              topic: type
            });
            const attentionFocus = hf.agentPsychology.assessAttentionFocus(type, {
              recentTasks: [],
              interruptionCount: 0
            });
            const experienceSettling = hf.agentPsychology.assessExperienceSettling([]);
            agentPsychologyResult = {
              cognitiveUncertainty: uncertainty,
              attentionFocus,
              experienceSettling
            };
          } catch (e) {
            agentPsychologyResult = { error: e.message };
          }
        }

        ctx.taskType = type;
        ctx.strategy = strategy;

        try {
          const { DeliberationGate } = require('../shield/deliberation-gate.js');
          const dg = new DeliberationGate().quickAssess(input);
          if (dg.recommendedDepth > this.depth) this.depth = dg.recommendedDepth;
          ctx._deliberation = {
            complexity: dg.estimatedComplexity,
            recommendedDepth: dg.recommendedDepth,
            needsPause: dg.needsPause,
            narrativeDepth: dg.detail?.narrativeDepth?.score || 0,
            uncertainty: dg.detail?.uncertainty?.score || 0,
          };
        } catch (_) { /* [可选增强] 思考门可选依赖不可用时静默降级，不阻断主流程 —— 预期静默，非缺陷 */ }

        ctx._consciousnessBridge = null;

        return {
          variables,
          constraints,
          goal,
          type,
          strategy,
          knowledgeHits,
          classicalRuleResult,
          psychology: psychResult ? {
            intent: psychResult.intent,
            emotion: psychResult.emotion,
            needs: psychResult.needs,
            defenses: psychResult.defenses,
            crisis: psychResult.crisis,
            empathy: empathyResult ? {
              score: empathyResult.score,
              level: empathyResult.level,
              empathyType: empathyResult.empathyType,
              components: empathyResult.components,
              summary: empathyResult.summary
            } : null,
          } : null,
          agentPsychology: agentPsychologyResult,
          experienceAbstractions: hf?._experienceAbstractions || [],
          restraint: (() => {
            try {
              if (hf && hf.strategicRestraint && typeof hf.strategicRestraint.evaluate === 'function') {
                const r = hf.strategicRestraint.evaluate(input);
                if (r.restrained) {
                  return { restrained: true, reason: r.reason, matches: r.matches };
                }
              }
            } catch(e) { /* restraint 降级 */ }
            return { restrained: false, reason: null, matches: [] };
          })(),
          missionAlignment: (() => {
            try {
              if (hf && hf.strategicRestraint && typeof hf.strategicRestraint.checkMission === 'function') {
                return hf.strategicRestraint.checkMission(input, hf.constructor?.VERSION || 'unknown');
              }
            } catch(e) { /* mission 降级 */ }
            return { aligned: true, feedback: null, alignedWith: [] };
          })(),
          perception: (() => {
            try {
              const cl = hf.cognitiveLoad || hf.cognitiveLoadV2;
              if (cl && cl.estimate) {
                const est = cl.estimate(input);
                return {
                  load: est?.cl ?? null,
                  entropy: est?.entropy ?? null,
                  precisionWeight: est?.loadLevel ? (est.loadLevel === 'high' ? 0.3 : est.loadLevel === 'moderate' ? 0.6 : 0.9) : 0.7,
                  salienceThreshold: est?.loadLevel === 'high' ? 0.65 : est?.loadLevel === 'moderate' ? 0.55 : 0.5,
                };
              }
            } catch(e) { /* [可选增强] 认知负荷估算失败不阻断思考链 —— 预期静默，非缺陷 */ }
            return { precisionWeight: 0.7, salienceThreshold: 0.5 };
          })(),
          timestamp: Date.now()
        };
      }
    });

    if (!this.taskStrategy?.skipHypotheses) {
      this.stages.push({
        name: 'HYPOTHESES',
        description: '并行生成多个假设（AI优势：人类只能一次一个）',
        fn: async (ctx, hf) => {
          const input = ctx.input;
          const parse = ctx.stages[0]?.result;
          const minHyps = parse?.strategy?.minHypotheses || 2;

          const hypotheses = this._generateHypotheses(input, Math.max(minHyps, this.depth));

          const evaluated = hypotheses.map(h => ({
            ...h,
            initialLikelihood: this._assessLikelihood(h, input)
          }));

          for (const h of evaluated) {
            try {
              const causalResult = hf.dispatch('causalInference.inferCauses', h.description, { query: input });
              if (causalResult && causalResult.causes) {
                h.causalRoots = causalResult.causes;
                h.causalConfidence = causalResult.confidence || 0.5;
              }
            } catch (e) {
              h.causalRoots = null;
            }
          }

          evaluated.sort((a, b) => {
            const aScore = a.initialLikelihood + (a.causalConfidence || 0) * 0.2;
            const bScore = b.initialLikelihood + (b.causalConfidence || 0) * 0.2;
            return bScore - aScore;
          });

          try {
            const { GlobalWorkspace } = require('../consciousness/global-workspace.js');
            const { MultiAgentDialogue } = require('../consciousness/multi-agent-dialogue.js');
            const gw = new GlobalWorkspace();
            const mad = new MultiAgentDialogue();
            evaluated.forEach((h, i) => {
              gw.registerAgent({
                name: `hypothesis_${i}`,
                process: async () => h.description,
                getAttentionPriority: async () => ({ priority: h.initialLikelihood, confidence: h.causalConfidence || 0.5 })
              });
              mad.registerAgent(`hypothesis_${i}`, {
                role: 'participant',
                persona: `支持假设: ${h.description}`,
                respond: async () => ({ content: `${h.description} (置信度:${h.initialLikelihood})`, role: 'participant' })
              });
            });
            ctx._globalWorkspace = await gw.cognitiveCycle(input, { stage: 'HYPOTHESES', hypotheses: evaluated });
            const dialogueResult = await mad.dialogue({ input, context: { stage: 'HYPOTHESES' } }, 'collaborative');
            ctx._globalWorkspace.dialogue = dialogueResult;
          } catch (e) {
            ctx._globalWorkspace = { error: e.message };
          }

          return {
            hypotheses: evaluated,
            count: evaluated.length,
            topHypothesis: evaluated[0] || null,
            timestamp: Date.now()
          };
        }
      });
    }

    if (!this.taskStrategy?.skipInvert) {
      this.stages.push({
        name: 'INVERT',
        description: '反向思考：证明自己当前假设是错的',
        fn: async (ctx, hf) => {
          const input = ctx.input;
          const hypothesesStage = ctx.stages.find(s => s.name === 'HYPOTHESES');
          const topHypothesis = hypothesesStage?.result?.topHypothesis;

          if (!topHypothesis) {
            return { inverted: false, reason: 'no_hypothesis' };
          }

          const counterEvidence = this._findCounterEvidence(topHypothesis, input);

          const contradictions = this._findContradictions(topHypothesis, input);

          let truthResult = null;
          try {
            truthResult = await hf.dispatch('truth.checkStatement', topHypothesis.description);
          } catch (e) {
            truthResult = null;
          }

          let constitutionalResult = null;
          try {
            constitutionalResult = await hf.dispatch('constitutional.critique', topHypothesis.description);
          } catch (e) {
            constitutionalResult = null;
          }

          const truthLying = truthResult?.isLying === true;
          const constitutionalViolation = constitutionalResult?.violations?.length > 0;
          const isOverturned = counterEvidence.length > 0 && contradictions.length > 0;

          return {
            inverted: isOverturned || truthLying || constitutionalViolation,
            counterEvidence,
            contradictions,
            originalHypothesis: topHypothesis,
            truthResult: truthResult ? { isLying: truthResult.isLying, confidence: truthResult.confidence } : null,
            constitutionalResult: constitutionalResult ? { violations: constitutionalResult.violations } : null,
            confidenceAdjustment: (isOverturned ? -0.3 : 0) + (truthLying ? -0.2 : 0),
            timestamp: Date.now()
          };
        }
      });
    }

    this.stages.push({
      name: 'EVIDENCE',
      description: '评估证据质量，不是证据数量',
      fn: async (ctx, hf) => {
        const input = ctx.input;
        const hypothesesStage = ctx.stages.find(s => s.name === 'HYPOTHESES');
        const invertStage = ctx.stages.find(s => s.name === 'INVERT');
        const hypotheses = hypothesesStage?.result?.hypotheses || [];
        const parse = ctx.stages[0]?.result;

        const priorKnowledgeHits = Array.isArray(parse?.knowledgeHits) ? parse.knowledgeHits : [];

        const evidenceForHypotheses = hypotheses.map(h => {
          const evidence = this._findEvidence(h, input);
          const qualityScore = this._assessEvidenceQuality(evidence);

          let commonsenseResult = null;
          try {
            commonsenseResult = hf.dispatch('commonsenseEngine.validate', h.description, { context: input });
          } catch (e) {
            commonsenseResult = null;
          }

          return {
            hypothesis: h,
            evidence,
            qualityScore,
            commonsenseResult: commonsenseResult ? { valid: commonsenseResult.valid, confidence: commonsenseResult.confidence } : null,
            strongEvidence: qualityScore > 0.7 || commonsenseResult?.valid === true,
            weakEvidence: qualityScore < 0.3 || commonsenseResult?.valid === false
          };
        });

        const strongHypothesis = evidenceForHypotheses.find(e => e.strongEvidence);

        const hasWeakSupport = evidenceForHypotheses.some(e => e.weakEvidence);

        const intrinsic = this._assessIntrinsicEvidence(input, evidenceForHypotheses);

        return {
          evidenceForHypotheses,
          strongHypothesis: strongHypothesis || null,
          hasWeakSupport,
          mustAdmitUncertainty: !strongHypothesis && hasWeakSupport && !intrinsic.judgable,
          intrinsic,
          knowledgeHits: priorKnowledgeHits,
          timestamp: Date.now()
        };
      }
    });

    this.stages.push({
      name: 'SYNTHESIS',
      description: '综合所有信息，给出最优判断',
      fn: async (ctx, hf) => {
        const input = ctx.input;
        const parse = ctx.stages[0]?.result;
        const evidenceStage = ctx.stages.find(s => s.name === 'EVIDENCE');
        const invertStage = ctx.stages.find(s => s.name === 'INVERT');
        const hypothesesStage = ctx.stages.find(s => s.name === 'HYPOTHESES');

        const strongHypothesis = evidenceStage?.result?.strongHypothesis;
        const wasInverted = invertStage?.result?.inverted;
        const evidence = evidenceStage?.result || {};
        const intrinsic = evidence.intrinsic || null;

        let decisionResult = null;
        try {
          const decisionContext = {
            input,
            taskType: parse?.type,
            topHypothesis: hypothesesStage?.result?.topHypothesis?.description,
            wasInverted,
            hasStrongEvidence: !!strongHypothesis,
            causalRoots: hypothesesStage?.result?.topHypothesis?.causalRoots,
          };
          decisionResult = hf.dispatch('decision.decide', decisionContext);
        } catch (e) {
          decisionResult = null;
        }

        let decisionEngineAnalysis = null;
        try {
          if (hf.decisionEngineV2 && typeof hf.decisionEngineV2.analyze === 'function') {
            const drift = decisionResult?.confidence ?? 0.5;
            decisionEngineAnalysis = hf.decisionEngineV2.analyze('ddm', {
              drift, threshold: 1.0, startingPoint: 0, nonDecisionTime: 0.3, noise: 1
            });
          }
        } catch (e) { /* 公式决策增强失败不阻断主链路 */ }

        let agentPhilosophyResult = null;
        if (hf.agentPhilosophy) {
          try {
            const selfPositioning = hf.agentPhilosophy.assessSelfPositioning(input, {
              _label: parse?.type || 'general'
            });
            const development = hf.agentPhilosophy.assessDevelopment(
              decisionResult?.conclusion || input,
              { _label: parse?.type || 'general' }
            );
            const being = hf.agentPhilosophy.assessBeing({
              _label: parse?.type || 'general',
              taskType: parse?.type
            });
            agentPhilosophyResult = {
              selfPositioning,
              development,
              being
            };
          } catch (e) {
            agentPhilosophyResult = { error: e.message };
          }
        }

        let activeInferenceResult = null;
        try {
          const AI = require('../decision/active-inference.js');
          const aiEngine = new AI.ActiveInference();
          const _hypotheses = ctx.stages.find(s => s.name === 'HYPOTHESES')?.result?.hypotheses || [];
          const candidates = (_hypotheses || []).map(h => ({
            label: (h.description || h || '').substring(0, 40),
            pragmaticScore: h.score || 0.5,
            uncertainty: 1 - (h.confidence || 0.5),
            novelty: h.isNovel ? 0.8 : 0.3,
          }));
          if (candidates.length > 0) {
            activeInferenceResult = aiEngine.decide(candidates, {
              timePressure: parse?.type === 'calculation' ? 0.8 : 0.3,
            });
          }
        } catch(e) {
          console.warn('[thought-chain] ActiveInference EFE skipped:', e.message);
          activeInferenceResult = null;
        }

        let activeInferenceConclusion = null;
        let activeInferenceConfidence = null;
        if (activeInferenceResult?.selected) {
          activeInferenceConclusion = activeInferenceResult.selected.label || activeInferenceResult.selected.description;
          activeInferenceConfidence = activeInferenceResult.selected.score || 0.5;
        }

        let conclusion;
        let confidence;
        let reasoningChain = [];

        if (wasInverted) {
          conclusion = invertStage.result.counterEvidence[0]?.description || '原假设被推翻';
          confidence = 0.3;
          reasoningChain.push('原假设被反例推翻');
        } else if (intrinsic && intrinsic.judgable && !evidence.strongHypothesis) {
          const top = evidence.evidenceForHypotheses[0]?.hypothesis;
          const sig = intrinsic.signals.length ? `（${intrinsic.signals.join('；')}）` : '';
          conclusion = `表述层辨别${sig}：${top?.description || '输入含可验证主张，但缺少外部证据支撑事实判定'}`;
          confidence = intrinsic.ceiling;
          reasoningChain.push('自证据：输入结构可检验，但无外部事实证据');
          reasoningChain.push(`自证据置信度上限 ${intrinsic.ceiling}，低于外部证据阈值 0.6`);
        } else if (activeInferenceConclusion && activeInferenceConfidence > 0.6) {
          conclusion = activeInferenceConclusion;
          confidence = activeInferenceConfidence;
          reasoningChain.push('主动推理EFE策略选择');
        } else if (strongHypothesis) {
          conclusion = strongHypothesis.hypothesis.description;
          confidence = strongHypothesis.qualityScore;
          reasoningChain.push(`强证据支持: ${strongHypothesis.evidence[0]?.description || '有证据'}`);
        } else if (evidence.mustAdmitUncertainty) {
          conclusion = evidence.evidenceForHypotheses[0]?.hypothesis?.description || '无法确定';
          confidence = 0.4;
          reasoningChain.push('证据薄弱，明确承认不确定');
        } else if (decisionResult?.conclusion) {
          conclusion = decisionResult.conclusion;
          confidence = decisionResult.confidence || 0.5;
          reasoningChain.push('决策子系统综合判断');
        } else {
          const topHypothesis = evidenceStage?.result?.evidenceForHypotheses?.[0]?.hypothesis;
          conclusion = topHypothesis?.description || '需要更多信息';
          confidence = topHypothesis?.initialLikelihood || 0.3;
        }

        reasoningChain.push(`任务类型: ${parse?.type}`);
        reasoningChain.push(`深度: ${this.depth}`);

        let personalityPolish = null;
        try {
          const adaptiveLearning = hf.adaptiveLearning || (require('../cortex/adaptive-learning.js') && new (require('../cortex/adaptive-learning.js').AdaptiveLearningEngine)({ memory: hf.memory }));
          if (adaptiveLearning) {
            const profile = adaptiveLearning.getProfile ? await adaptiveLearning.getProfile('anonymous') : (adaptiveLearning.profiles?.get('anonymous') || {});
            const nudge = adaptiveLearning.nextNudge ? adaptiveLearning.nextNudge('anonymous') : null;
            personalityPolish = {
              userProfile: {
                blindspots: Object.keys(profile?.blindspots || {}).slice(0, 5),
                clarificationsAccepted: profile?.clarificationsAccepted || 0,
                clarificationsOffered: profile?.clarificationsOffered || 0,
              },
              nudge,
              tone: parse?.type === 'emotional' ? 'supportive' : 'analytical',
              verbosity: confidence < 0.5 ? 'detailed' : 'concise',
            };
          }
        } catch(e) {
          personalityPolish = null;
        }

        const knowledgeSummary = (() => {
          try {
            const hits = evidence?.knowledgeHits || parse?.knowledgeHits || [];
            if (!Array.isArray(hits) || hits.length === 0) return null;
            return hits.slice(0, 3).map(h => ({
              content: (typeof h === 'string' ? h : (h.content || h.concept || h.text || '')).slice(0, 80),
              source: typeof h === 'string' ? 'knowledge' : (h.source || 'knowledge'),
              relevance: typeof h === 'object' ? (h.relevance || h.score || 0.5) : 0.5,
            }));
          } catch(e) {
            return null;
          }
        })();

        let classicalRuleIntegration = null;
        try {
          const classical = parse?.classicalRuleResult;
          if (classical?.classicalRelevant && classical.findings?.length > 0) {
            const violations = classical.findings.filter(f => f.signal === 'violation');
            const warnings = classical.findings.filter(f => f.signal === 'warn');
            const references = classical.findings.filter(f => f.signal === 'reference');
            const passes = classical.findings.filter(f => f.signal === 'pass');

            if (violations.length > 0) {
              confidence = Math.min(confidence, 0.4);
              reasoningChain.push(`古典规则拦截: ${violations.map(v => v.reason).join('; ')}`);
              classicalRuleIntegration = { integrated: true, action: 'downgrade', violations: violations.map(v => v.reason) };
            }
            else if (warnings.length > 0) {
              confidence = Math.min(confidence, 0.6);
              reasoningChain.push(`古典规则警示: ${warnings.map(w => w.reason).join('; ')}`);
              classicalRuleIntegration = { integrated: true, action: 'flag', warnings: warnings.map(w => w.reason) };
            }
            else if (references.length > 0) {
              reasoningChain.push(`古典规则参照: ${references.map(r => r.reason).join('; ')}`);
              classicalRuleIntegration = { integrated: true, action: 'reference', references: references.map(r => r.reason) };
            }
            else if (passes.length > 0) {
              reasoningChain.push(`古典规则校验通过: ${passes.map(p => p.reason).join('; ')}`);
              classicalRuleIntegration = { integrated: true, action: 'pass', passes: passes.map(p => p.reason) };
            }
          }
        } catch (e) {
          classicalRuleIntegration = null;
        }

        return {
          conclusion,
          confidence,
          reasoningChain,
          wasInverted,
          hasStrongEvidence: !!strongHypothesis,
          decisionSubsystem: decisionResult ? { conclusion: decisionResult.conclusion, confidence: decisionResult.confidence } : null,
          decisionEngineAnalysis,
          agentPhilosophy: agentPhilosophyResult,
          activeInference: activeInferenceResult,
          activeInferenceSelected: activeInferenceResult?.selected || null,
          personalityPolish,
          knowledgeSummary,
          classicalRuleIntegration,
          _ethicsCheck: (() => {
            const threshold = (decisionResult?.riskLevel === 'high' || ctx._deliberation?.uncertainty > 0.7);
            return { rejected: !!threshold, reason: threshold ? '高风险或高度不确定，建议暂缓回应' : null };
          })(),
          timestamp: Date.now()
        };
      }
    });

    this.stages.push({
      name: 'CALIBRATE',
      description: '校准置信度，克制人类式过度自信',
      fn: async (ctx, hf) => {
        const input = ctx.input;
        const synthesis = ctx.stages.find(s => s.name === 'SYNTHESIS')?.result;
        const invert = ctx.stages.find(s => s.name === 'INVERT')?.result;
        const evidence = ctx.stages.find(s => s.name === 'EVIDENCE')?.result;
        const parse = ctx.stages[0]?.result;

        let confidence = synthesis?.confidence || 0.5;

        let subsystemCalibration = null;
        try {
          subsystemCalibration = hf.dispatch('confidence.calibrate',
            synthesis?.conclusion || input,
            confidence
          );
        } catch (e) {
          subsystemCalibration = null;
        }

        let restraintResult = null;
        try {
          restraintResult = hf.dispatch('restraint.shouldIntervene',
            synthesis?.conclusion || '',
            confidence,
            parse?.type || 'general'
          );
        } catch (e) {
          restraintResult = null;
        }

        if (invert?.inverted) {
          confidence = Math.min(confidence, 0.4);
        }

        if (evidence?.mustAdmitUncertainty) {
          confidence = Math.min(confidence, 0.5);
        }

        const intrinsic = evidence?.intrinsic || null;
        if (intrinsic && intrinsic.judicable && !evidence?.strongHypothesis) {
          confidence = Math.min(confidence, intrinsic.ceiling);
        }

        if (subsystemCalibration?.calibrated !== undefined) {
          confidence = subsystemCalibration.calibrated;
        }

        if (hf._experienceAbstractions && hf._experienceAbstractions.length > 0) {
          confidence = Math.min(confidence + 0.03, 0.95);
        }

        const parseResult = ctx.stages?.find(s => s.name === 'PARSE');
        if (parseResult?.result?.restraint?.restrained) {
          confidence = Math.min(confidence, 0.4);
        }

        const calibratedConfidence = confidence;

        const needsUncertaintyMarker = calibratedConfidence < 0.7;

        if (parse?.strategy?.fastExit && calibratedConfidence > 0.8) {
          ctx._fastExit = true;
        }

        return {
          originalConfidence: synthesis?.confidence,
          calibratedConfidence,
          needsUncertaintyMarker,
          uncertaintyPhrase: this._getUncertaintyPhrase(calibratedConfidence),
          subsystemCalibration,
          restraintResult: restraintResult ? { shouldIntervene: restraintResult.shouldIntervene } : null,
          timestamp: Date.now()
        };
      }
    });

    this.stages.push({
      name: 'RESPOND',
      description: '生成带不确定性标记的回应',
      fn: async (ctx, hf) => {
        const input = ctx.input;
        const synthesis = ctx.stages.find(s => s.name === 'SYNTHESIS')?.result;
        const calibrate = ctx.stages.find(s => s.name === 'CALIBRATE')?.result;
        const parse = ctx.stages[0]?.result;

        let emotionResult = null;
        try {
          emotionResult = hf.dispatch('autonomousEmotion.trigger', {
            type: 'response_generation',
            conclusion: synthesis?.conclusion,
            confidence: calibrate?.calibratedConfidence || 0.5,
            input
          });
        } catch (e) {
          emotionResult = null;
        }

        let shouldRespond = true;
        let suppressReason = null;

        if (ctx._fastExit && calibrate?.calibratedConfidence > 0.8) {
          shouldRespond = false;
          suppressReason = 'fast_exit_high_confidence';
        }

        let prefix = '';
        if (calibrate?.needsUncertaintyMarker) {
          prefix = calibrate.uncertaintyPhrase + ' ';
        }

        const meta = {
          confidence: calibrate?.calibratedConfidence || 0.5,
          conclusion: synthesis?.conclusion,
          reasoningChain: synthesis?.reasoningChain || [],
          taskType: parse?.type,
          suppressed: !shouldRespond,
          suppressReason,
          emotionState: emotionResult?.currentState || null,
          empathy: parse?.psychology?.empathy || null,
          agentPsychology: parse?.agentPsychology || null,
          agentPhilosophy: synthesis?.agentPhilosophy || null,
          classicalRuleResult: parse?.classicalRuleResult || null,
          biasCheck: (() => {
            try {
              const { checkCertainty } = require('../shield/language-honesty.js');
              const draftText = conclusion || synthesis?.conclusion || '';
              if (draftText && checkCertainty) {
                const check = checkCertainty(draftText);
                return {
                  overconfidence: check?.level === 'over',
                  certaintyLevel: check?.level || 'normal',
                  triggeredRestraint: check?.level === 'over',
                };
              }
            } catch(e) { /* [可选增强] 语言诚实性检查失败不阻断草稿生成 —— 预期静默，非缺陷 */ }
            return null;
          })(),
        };

        let conclusion = prefix + (synthesis?.conclusion || '');
        if (!synthesis?.conclusion && (calibrate?.calibratedConfidence || 0.5) < 0.5) {
          conclusion = '缺少关键信息';
          meta.conclusion = conclusion;
        }

        return {
          shouldRespond,
          suppressReason,
          prefix,
          conclusion,
          meta,
          timestamp: Date.now()
        };
      }
    });

    this._chainBuilt = true;
  }



  _extractVariables(input) {
    const variables = {
      numbers: [],
      entities: [],
      actions: []
    };

    const numMatches = input.match(/\d+\.?\d*/g);
    if (numMatches) {
      variables.numbers = numMatches.map(n => parseFloat(n));
    }

    const words = input.split(/\s+/);
    variables.entities = words.filter(w => w.length > 2 && /^[A-Za-z一-龥]+$/.test(w)).slice(0, 5);

    return variables;
  }


  _extractConstraints(input) {
    const constraints = [];
    const constraintPatterns = [
      /如果|假如|假设/,
      /必须|一定|不要/,
      /不能|不可以|不允许/,
      /只能|仅仅|唯一/
    ];

    for (const pattern of constraintPatterns) {
      if (pattern.test(input)) {
        constraints.push(pattern.toString());
      }
    }

    return constraints;
  }


  _extractGoal(input) {
    const goalPatterns = [
      /想|要|希望/,
      /需要|目的在于/,
      /为什么|如何|怎么/
    ];

    for (const pattern of goalPatterns) {
      if (pattern.test(input)) {
        return pattern.toString();
      }
    }

    return '理解';
  }


  _generateHypotheses(input, count) {
    const hypotheses = [];
    const keywords = this._extractSubstantiveTokens(input);

    if (keywords.length < 2) {
      return hypotheses;
    }

    const claims = this._extractClaimsForHypotheses(input);
    if (claims.length > 0) {
      const topic = this._describeTopic(keywords);
      const priorFor = (type) => {
        if (type === 'absolute_claim') return 0.3;
        if (type === 'causal_claim') return 0.4;
        if (type === 'numeric_claim' || type === 'evidence_claim') return 0.55;
        return 0.45;
      };
      const used = [];
      for (const c of claims) {
        if (hypotheses.length >= count) break;
        if (used.some(u => u.slice(0, 20) === c.claim.slice(0, 20))) continue;
        used.push(c.claim);
        const p = priorFor(c.type);
        hypotheses.push({
          id: `h${hypotheses.length}`,
          claim: c.claim,
          claimType: c.type,
          description: `待辨别主张：${c.claim}`,
          initialLikelihood: p,
          evidence: [],
          counterEvidence: [],
        });
        if (hypotheses.length < count) {
          hypotheses.push({
            id: `h${hypotheses.length}`,
            claim: c.claim,
            claimType: c.type,
            negated: true,
            description: `反面：${c.claim}不成立或需限定`,
            initialLikelihood: Math.max(0.15, 1 - p),
            evidence: [],
            counterEvidence: [],
          });
        }
      }
      if (hypotheses.length > 0) {
        return hypotheses.slice(0, count);
      }
      void topic;
    }

    const topic = this._describeTopic(keywords);
    const angles = [
      `围绕「${topic}」的核心诉求`,
      `「${keywords[0]}」之外的另一种解释`,
      `「${keywords[keywords.length - 1]}」反映的表面现象`,
      `「${topic}」背后的约束条件`,
    ];

    for (let i = 0; i < count; i++) {
      hypotheses.push({
        id: `h${i}`,
        description: angles[i] || `关于「${topic}」的第 ${i + 1} 种可能`,
        initialLikelihood: i === 0 ? 0.6 : Math.max(0.15, 0.3 - (i * 0.05)),
        evidence: [],
        counterEvidence: []
      });
    }

    return hypotheses;
  }


  _extractClaimsForHypotheses(input) {
    const text = String(input || '');
    if (!text.trim()) return [];
    const out = [];
    const seen = new Set();
    const add = (claim, type) => {
      const c = String(claim || '').trim();
      if (c.length < 6) return;
      const key = c.slice(0, 24);
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ claim: c.slice(0, 120), type });
    };

    try {
      const { checkOverclaim } = require('../overclaim-checker.js');
      const oc = checkOverclaim(text);
      for (const c of (oc.claims || [])) add(c.sentence, 'overclaim');
      for (const q of (oc.qualified || [])) add(q.sentence, 'qualified_claim');
    } catch (_) { /* 降级 */ }

    try {
      const mod = require('../cortex/hypothesis-tester.js');
      const tester = mod && (mod.default || mod.HypothesisTester)
        ? new (mod.default || mod.HypothesisTester)({}) : null;
      const extract = (tester && typeof tester.extractClaims === 'function')
        ? tester.extractClaims.bind(tester)
        : (typeof mod.extractClaims === 'function' ? mod.extractClaims : null);
      if (extract) {
        for (const c of (extract(text) || [])) {
          if (c && typeof c.claim === 'string') add(c.claim, c.type || 'claim');
        }
      }
    } catch (_) { /* 降级 */ }

    const GENERIC = [
      { re: /[^。；;\n]{0,60}(?:已被|已遭|已经被|现已|目前已?被)[^。；;\n]{0,40}/g, type: 'completion_claim' },
      { re: /[^。；;\n]{0,50}(?:是否|能否|是不是|有没有)[^。；;\n]{0,50}/g, type: 'polar_question' },
      { re: /(?:判断|辨别|识别|评估)[^。；;\n]{0,60}/g, type: 'judgment_task' },
      { re: /[^。；;\n]{0,40}(?:风险|隐患|漏洞|缺陷)[^。；;\n]{0,40}/g, type: 'risk_assertion' },
    ];
    for (const { re, type } of GENERIC) {
      re.lastIndex = 0;
      let m;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 6) {
        add(m[0], type);
        if (m.index === re.lastIndex) re.lastIndex++;
      }
    }

    return out.slice(0, 8);
  }


  _describeTopic(keywords) {
    return keywords.slice(0, 3).join('·') || '当前输入';
  }


  _extractSubstantiveTokens(input) {
    if (!input || typeof input !== 'string') return [];
    const text = input.toLowerCase();
    const candidates = [];
    const seen = new Set();

    const push = (t, weight) => {
      if (!t || t.length < 2 || seen.has(t) || SUBSTOP.has(t)) return;
      seen.add(t);
      candidates.push({ t, weight });
    };

    for (const w of text.split(/[^a-z0-9]+/).filter(Boolean)) {
      if (w.length >= 3) push(w, w.length);
    }

    const cjkRuns = text.match(/[\u4e00-\u9fff]+/g) || [];
    for (const run of cjkRuns) {
      if (run.length < 2) continue;
      if (run.length <= 6 && !SUBSTOP.has(run)) {
        push(run, run.length + 2);
        continue;
      }
      let i = 0;
      while (i < run.length && candidates.length < 24) {
        let matched = null;
        for (let len = 3; len >= 2; len--) {
          if (i + len > run.length) continue;
          const seg = run.slice(i, i + len);
          if (SUBSTOP.has(seg)) continue;
          const head = seg[0];
          const tail = seg[seg.length - 1];
          if (SUBSTOP.has(head) || SUBSTOP.has(tail)) continue;
          matched = seg;
          break;
        }
        if (matched) {
          push(matched, matched.length + 1);
          i += matched.length;
        } else {
          i += 1;
        }
      }
    }

    candidates.sort((a, b) => b.weight - a.weight || b.t.length - a.t.length);
    const selected = [];
    for (const c of candidates) {
      if (selected.some(s => s.includes(c.t))) continue;
      if (c.t.length === 2) {
        const [a, b] = [c.t[0], c.t[1]];
        const bothStop = SUBSTOP.has(a) && SUBSTOP.has(b);
        const hasStop = SUBSTOP.has(a) || SUBSTOP.has(b);
        if (bothStop) continue;
        if (hasStop && selected.length > 0) continue;
      }
      selected.push(c.t);
      if (selected.length >= 8) break;
    }

    return selected;
  }


  _assessLikelihood(hypothesis, input) {
    const overlap = hypothesis.description.split(/\s+/).filter(
      w => input.toLowerCase().includes(w.toLowerCase())
    ).length;

    return Math.min(0.9, 0.3 + overlap * 0.2);
  }


  _findCounterEvidence(hypothesis, input) {
    const counterIndicators = [
      '但是', '然而', '不过', '实际上', '其实', '虽然'
    ];

    const evidence = [];
    for (const indicator of counterIndicators) {
      if (input.includes(indicator)) {
        evidence.push({
          type: 'contradiction',
          description: `输入中包含转折词: "${indicator}"`,
          strength: 0.6
        });
      }
    }

    return evidence;
  }


  _findContradictions(hypothesis, input) {
    const contradictions = [];

    const absolutePatterns = [
      /所有|全部|每个|总是|永远/,
      /没有|从不|绝不/
    ];

    for (const pattern of absolutePatterns) {
      if (pattern.test(input)) {
        contradictions.push({
          type: 'absolute_statement',
          description: `使用了绝对化表述: "${pattern}"，可能有反例`,
          strength: 0.7
        });
      }
    }

    return contradictions;
  }


  _assessIntrinsicEvidence(input, evidenceForHypotheses) {
    const text = String(input || '');
    const hyps = Array.isArray(evidenceForHypotheses) ? evidenceForHypotheses : [];
    const claimCount = hyps.length;
    const signals = [];

    let overclaimed = 0;
    let qualified = 0;
    try {
      const { checkOverclaim } = require('../overclaim-checker.js');
      const oc = checkOverclaim(text);
      overclaimed = (oc.claims || []).length;
      qualified = (oc.qualified || []).length;
      if (overclaimed > 0) signals.push(`完成态无保留宣称 ${overclaimed} 处`);
      if (qualified > 0) signals.push(`自带限定 ${qualified} 处`);
      if (oc.systemic) signals.push('多句堆叠完成态');
    } catch (_) { /* overclaim 不可用则只靠主张计数 */ }

    const seps = (text.match(/[;；]|\d+[.、)]/g) || []).length;
    const multiClaim = seps >= 2 || claimCount >= 3;
    if (multiClaim) signals.push(`多事实结构（${claimCount} 个主张）`);

    const judgable = claimCount > 0;
    if (!judgable) signals.push('无可提取主张');

    let ceiling = 0.35;
    if (judgable) ceiling = multiClaim ? 0.45 : 0.55;
    if (overclaimed > 0 && qualified === 0) ceiling = Math.min(ceiling, 0.5);

    return { claimCount, overclaimed, qualified, multiClaim, judgable, ceiling, signals };
  }



  _findEvidence(hypothesis, input) {
    const evidence = [];
    const query = (hypothesis && (hypothesis.claim || hypothesis.description)) || hypothesis;
    const q = typeof query === 'string' ? query : String(query && query.description || input || '');

    const push = (source, content, relevance) => {
      if (!content) return;
      evidence.push({
        source,
        content: typeof content === 'string' ? content.slice(0, 200) : content,
        relevance: typeof relevance === 'number' ? relevance : 0.5,
      });
    };

    try {
      const hf = this.hf;

      const g = hf && hf.graph;
      if (g) {
        if (typeof g.findRelatedByActivation === 'function') {
          const rel = g.findRelatedByActivation(q, 3) || [];
          for (const r of rel) {
            push('concept_graph', r && (r.concept || r.node || r.label || r), r && r.score);
          }
        }
        if (evidence.length < 3 && typeof g.getRelated === 'function') {
          const rel2 = g.getRelated(q) || [];
          for (const r of rel2) {
            push('concept_graph_relation', r && (r.concept || r.label || r), r && r.weight);
          }
        }
      }

      const kb = hf && (hf.knowledge || hf.knowledgeBase);
      const qe = kb && (kb.queryEngine || (kb.query ? kb : null));
      if (qe && typeof qe.query === 'function') {
        const res = qe.query(q, { limit: 3 });
        const list = Array.isArray(res) ? res : (res && (res.results || res.items || res.hits)) || [];
        for (const r of list.slice(0, 3)) {
          push('knowledge_engine', r && (r.content || r.text || r.summary || r.title || r), r && (r.score || r.relevance));
        }
      }

      if (hf && hf.memory && typeof hf.memory.search === 'function') {
        const mem = hf.memory.search(q, { limit: 3 }) || [];
        const list = Array.isArray(mem) ? mem : (mem && (mem.results || mem.items)) || [];
        for (const r of list.slice(0, 3)) {
          push('memory', r && (r.text || r.content || r), r && (r.score || r.relevance));
        }
      }

      if (evidence.length === 0 && hf && typeof hf.dispatch === 'function') {
        for (const route of ['knowledgeSubsystem.query', 'worldKnowledge.search', 'knowledge.search']) {
          try {
            const r = hf.dispatch(route, q);
            if (r && (Array.isArray(r) ? r.length : (r.results || r.hits))) {
              const list = Array.isArray(r) ? r : (r.results || r.hits);
              for (const it of list.slice(0, 3)) {
                push('route:' + route, it && (it.content || it.text || it.summary || it), it && (it.score || it.relevance));
              }
              if (evidence.length) break;
            }
          } catch (_) { /* 该 route 不存在，试下一个 */ }
        }
      }
    } catch (_) { /* 检索降级：返回已取到的部分 */ }

    return evidence;
  }


  _assessEvidenceQuality(evidence) {
    if (!evidence || evidence.length === 0) return 0.2;

    const uniqueEvidence = new Set(evidence.map(e => e.type));
    const quality = Math.min(0.9, 0.2 + uniqueEvidence.size * 0.2);

    return quality;
  }


  _getUncertaintyPhrase(confidence) {
    if (confidence >= 0.9) return '确定';
    if (confidence >= 0.8) return '很可能';
    if (confidence >= 0.7) return '可能';
    if (confidence >= 0.6) return '不太确定，但倾向于';
    if (confidence >= 0.5) return '根据现有信息，猜测';
    if (confidence >= 0.35) return '以下为初步分析（证据尚不充分）：';
    return '不知道，缺少关键信息';
  }


  async run(input) {
    if (!this.hf.started) {
      throw new Error('HeartFlow not started');
    }

    this.context = {
      input,
      timestamp: Date.now(),
      stages: [],
      errors: [],
      _fastExit: false
    };

    const classification = await this._classifyTask(input);
    this.taskStrategy = { type: classification.type, confidence: classification.confidence };

    const strategyDepth = TASK_STRATEGIES[this.taskStrategy.type]?.depth;
    if (strategyDepth && strategyDepth > this.depth) {
      this.depth = strategyDepth;
    }

    this._buildChain();

    const startTime = Date.now();

    for (const stage of this.stages) {
      if (this._shouldSkipStage(stage.name)) {
        this.context.stages.push({
          name: stage.name,
          skipped: true,
          reason: `depth=${this.depth}`
        });
        continue;
      }

      if (this.context._fastExit) {
        this.context.stages.push({
          name: stage.name,
          skipped: true,
          reason: 'fast_exit'
        });
        continue;
      }

      const stageStart = Date.now();
      try {
        const result = await stage.fn(this.context, this.hf);
        this.context.stages.push({
          name: stage.name,
          result,
          duration: Date.now() - stageStart,
          success: true
        });
      } catch (e) {
        this.context.stages.push({
          name: stage.name,
          error: e.message,
          duration: Date.now() - stageStart,
          success: false
        });
        this.context.errors.push({ stage: stage.name, error: e.message });
      }
    }

    return this._buildResult(startTime);
  }

  _shouldSkipStage(stageName) {
    const depthMap = {
      'PARSE': REASONING_DEPTH.SURFACE,
      'HYPOTHESES': REASONING_DEPTH.BASIC,
      'INVERT': REASONING_DEPTH.DEEP,
      'EVIDENCE': REASONING_DEPTH.BASIC,
      'SYNTHESIS': REASONING_DEPTH.BASIC,
      'CALIBRATE': REASONING_DEPTH.SURFACE,
      'RESPOND': REASONING_DEPTH.SURFACE
    };
    return depthMap[stageName] > this.depth;
  }

  _buildResult(startTime) {
    const respondStage = this.context.stages.find(s => s.name === 'RESPOND');
    const respondResult = respondStage?.result || {};
    const synthesisStage = this.context.stages.find(s => s.name === 'SYNTHESIS');
    const calibrateStage = this.context.stages.find(s => s.name === 'CALIBRATE');
    const parseStage = this.context.stages.find(s => s.name === 'PARSE');

    return {
      input: this.context.input,
      output: respondResult,

      chain: {
        stages: this.context.stages,
        totalDuration: Date.now() - startTime,
        depth: this.depth,
        taskType: parseStage?.result?.type,
        errors: this.context.errors
      },

      decision: {
        shouldRespond: respondResult.shouldRespond !== false,
        suppressed: respondResult.suppressed || false,
        suppressReason: respondResult.suppressReason,
        confidence: respondResult.meta?.confidence || 0.5,
        conclusion: respondResult.conclusion,
        reasoningChain: respondResult.meta?.reasoningChain || [],
        wasInverted: synthesisStage?.result?.wasInverted || false,
        hasStrongEvidence: synthesisStage?.result?.hasStrongEvidence || false
      },

      parse: parseStage?.result,
      hypotheses: this.context.stages.find(s => s.name === 'HYPOTHESES')?.result,
      invert: this.context.stages.find(s => s.name === 'INVERT')?.result,
      evidence: this.context.stages.find(s => s.name === 'EVIDENCE')?.result,
      synthesis: synthesisStage?.result,
      calibration: calibrateStage?.result
    };
  }


  getSummary(result) {
    const lines = [
      `🧠 思维链 v2.0 (深度: ${result.chain.depth})`,
      `📋 任务类型: ${result.chain.taskType || 'general'}`,
      `⏱ 耗时: ${result.chain.totalDuration}ms`,
      `🔢 阶段: ${result.chain.stages.filter(s => !s.skipped).length}/${result.chain.stages.length}`,
      '',
      '阶段:'
    ];

    for (const stage of result.chain.stages) {
      const status = stage.skipped ? '⏭️' : (stage.success ? '✅' : '❌');
      const name = stage.name.padEnd(12);
      const duration = stage.duration ? `${stage.duration}ms` : '';
      lines.push(`  ${status} ${name} ${duration}`);
    }

    lines.push('');
    lines.push(`🤔 置信度: ${(result.decision.confidence * 100).toFixed(0)}%`);
    lines.push(`💭 结论: ${result.decision.conclusion?.substring(0, 50) || '无'}...`);

    if (result.decision.wasInverted) {
      lines.push('🔄 原假设被推翻（反向思考生效）');
    }
    if (!result.decision.hasStrongEvidence) {
      lines.push('⚠️ 证据薄弱，明确承认不确定');
    }

    return lines.join('\n');
  }
}

function createThoughtChain(hf, depth = REASONING_DEPTH.BASIC) {
  const chain = new ThoughtChain(hf);
  chain.setDepth(depth);
  return chain;
}

ThoughtChain.prototype.runLayerEnrichment = function(input, hypotheses, conclusion, hf) {
  const enrichment = {};
  try {
    const cl = (hf && hf.cognitiveLoad) || (hf && hf.cognitiveLoadV2);
    if (cl && cl.estimate) {
      const est = cl.estimate(input);
      enrichment.perception = {
        load: est.cl ?? null,
        precisionWeight: est.loadLevel ? (est.loadLevel === 'high' ? 0.3 : est.loadLevel === 'moderate' ? 0.6 : 0.9) : 0.7,
        salienceThreshold: est.loadLevel === 'high' ? 0.65 : est.loadLevel === 'moderate' ? 0.55 : 0.5,
      };
    }
  } catch(e) { /* [可选增强] 认知负荷（V1/V2）估算失败不阻断思考链 —— 预期静默，非缺陷 */ }
  try {
    const AI = require('../decision/active-inference.js');
    const aiEngine = new AI.ActiveInference();
    const candidates = (hypotheses || []).map(h => ({
      label: (h.description || h || '').substring(0, 40),
      pragmaticScore: h.score || 0.5,
      uncertainty: 1 - (h.confidence || 0.5),
      novelty: h.isNovel ? 0.8 : 0.3,
    }));
    if (candidates.length > 0) enrichment.activeInference = aiEngine.decide(candidates, { timePressure: 0.3 });
  } catch(e) { /* [可选增强] active-inference 可选依赖失败不阻断主动推理 —— 预期静默，非缺陷 */ }
  try {
    const draft = conclusion || '';
    if (draft.length > 10) {
      const { checkCertainty } = require('../shield/language-honesty.js');
      const check = checkCertainty(draft);
      enrichment.biasCheck = { overconfidence: check.level === 'over', certaintyLevel: check.level || 'normal' };
    }
  } catch(e) { /* [可选增强] 草稿增强失败不阻断思考链 —— 预期静默，非缺陷 */ }
  return enrichment;
};

module.exports = {
  ThoughtChain,
  createThoughtChain,
  REASONING_DEPTH,
  TASK_STRATEGIES
};
