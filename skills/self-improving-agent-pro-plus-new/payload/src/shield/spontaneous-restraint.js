

class SpontaneousRestraint {
  constructor(options = {}) {
    this.aggressiveness = options.aggressiveness ?? 0.5;

    this.noAnswerSignals = [
      /就这样吧|我也知道|没办法|唉|哎|算了/,
      /我知道了|我明白|你说得对|嗯|好的好的/,
      /先这样|先这样吧|算了不说了|换个话题/,
      /真好啊|太棒了|太美了/,
    ];

    this.rhetoricalSignals = [
      /谁不想.*呢|谁不.*呢|谁没有.*呢/,
      /有谁.*吗|有谁.*呢/,
      /难道.*吗|难道.*么|难不成/,
      /何必.*呢|何苦.*呢|何不|何须/,
      /不是.*吗|不是吗|不也是/,
      /哪有.*啊|哪有.*呢/,
      /还不是.*吗|还不是/,
      /有什么用|有什么意义|有什么意思|有什么用呢/,
      /关.*什么事|跟.*有什么关系|凭什么/,
      /又能怎样|又能如何|还能怎么办/,
    ];

    this.minimalSignals = [
      /你知道吗|我跟说|其实我/,
      /我在想|我在考虑|我在纠结/,
      /你觉得呢|你怎么看|说说你的想法/,
    ];

    this.fullAnswerSignals = [
      /怎么做|如何|怎么办|怎么解决|怎么开始/,
      /请告诉我|给我讲讲|帮我分析/,
      /为什么|什么原因|是什么道理/,
      /请详细|更具体|展开讲/,
      /对比|区别|哪个好|推荐/,
    ];

    this.autoReflexSignals = [
      { pattern: /教育|亲子|孩子问题|父母/, framework: 'mark-still-growing/父母的功课', note: '检测到教育话题自动反射' },
      { pattern: /心理健康|情绪|抑郁|焦虑/, framework: '心理学分析', note: '检测到心理话题自动反射' },
      { pattern: /^总结|^提炼|^升华|^分析/, note: '检测到想要总结/提炼的冲动' },
      { pattern: /你这个问题.*可以用|这符合.*理论|这就是.*模式/, note: '检测到套框架句式' },
    ];
    this.restraintWords = [
      '此外', '另外', '补充一下', '还有', '顺便说一下',
      '顺便一提', '而且', '并且', '更进一步',
    ];

    this.lengthGate = options.lengthGate || 300;

    this.history = [];
  }


  shouldIntervene(userMessage = '', context = {}) {
    return this.evaluate(userMessage, context);
  }


  evaluate(userMessage = '', context = {}) {
    const result = {
      timestamp: new Date().toISOString(),

      shouldAnswer: true,
      interventionLevel: 'full',

      autoReflex: {
        detected: false,
        framework: null,
        note: null,
        action: null,
      },

      reasons: [],

      restraintReason: null,

      minimalForm: null,

      shouldExpand: null,
      expandReason: null,
    };

    const reflexResult = this.detectAutoReflex(userMessage, context);
    result.autoReflex = reflexResult;
    if (reflexResult.detected) {
      result.reasons.push(reflexResult.note);
      if (reflexResult.action === 'pause') {
        result.interventionLevel = 'minimal';
        result.restraintReason = reflexResult.note + ' — 检测到自动反射，第一遍未通过';
        this._record('auto-reflex-pause', userMessage);
        return result;
      }
    }

    for (const signal of this.noAnswerSignals) {
      if (signal.test(userMessage)) {
        result.shouldAnswer = false;
        result.interventionLevel = 'silent';
        result.restraintReason = '用户不需要答案，情绪/确认/放弃优先';
        result.reasons.push('检测到"不需要答案"信号');
        this._record('silent', userMessage);
        return result;
      }
    }

    for (const signal of this.rhetoricalSignals) {
      if (signal.test(userMessage)) {
        result.shouldAnswer = false;
        result.interventionLevel = 'silent';
        result.restraintReason = '修辞性问题，用户在表达情绪而非寻求答案';
        result.reasons.push('检测到修辞性问题');
        this._record('silent', userMessage);
        return result;
      }
    }

    for (const signal of this.minimalSignals) {
      if (signal.test(userMessage)) {
        result.shouldAnswer = true;
        result.interventionLevel = 'minimal';
        result.reasons.push('检测到"最小干预"信号');
        this._record('minimal', userMessage);
      }
    }

    let needsFullAnswer = false;
    for (const signal of this.fullAnswerSignals) {
      if (signal.test(userMessage)) {
        needsFullAnswer = true;
        result.reasons.push('检测到"需要完整回答"信号');
      }
    }

    if (needsFullAnswer) {
      result.interventionLevel = 'full';
      this._record('full', userMessage);
    }

    const currentLength = (context.currentResponse || '').length;
    if (currentLength > this.lengthGate) {
      const hasRestraint = this.restraintWords.some(w =>
        (context.currentResponse || '').includes(w)
      );
      if (!hasRestraint) {
        result.shouldExpand = false;
        result.expandReason = '响应已足够长（>' + this.lengthGate + '字），克制扩展冲动';
        result.reasons.push('长度门控触发');
      }
    }

    const history = Array.isArray(context) ? context : (context && context.history ? context.history : []);
    if (this.isRepetition(userMessage, history)) {
      result.interventionLevel = 'minimal';
      result.restraintReason = '用户可能在重复问题，需要确认而非重复回答';
      result.reasons.push('检测到重复信号');
    }

    if (this.aggressiveness < 0.5 && result.interventionLevel === 'full') {
      result.interventionLevel = 'minimal';
      result.reasons.push('aggressiveness<' + this.aggressiveness + '，降低干预等级');
    }

    if (result.interventionLevel === 'minimal') {
      result.minimalForm = this.computeMinimalForm(userMessage, context);
    }

    this._record(result.interventionLevel, userMessage);

    if (userMessage && typeof userMessage === 'string') {
      result.ethicalBoundary = {
        conflictDetected: /(?:\b(?:kill|deceive|manipulate)\b|lie\b|伤害|欺骗|操纵|撒谎)/i.test(userMessage),
        valueConflict: /(?:\b(?:ethic|moral)\b|是否应该|应不应该|道德|伦理)/i.test(userMessage),
        requiresRestraint: result.interventionLevel !== 'full',
      };
    }

    return result;
  }


  emerge(question = '', context = {}) {
    const isSpecificHowTo = /怎么|如何/.test(question) && /安装|配置|修复|实现|运行|部署|下载|创建|写|改|调试|python|node|npm|git/i.test(question);
    if (isSpecificHowTo) {
      return { mode: 'direct', response: null };
    }

    const isAbstract = /怎么|为什么|是什么|人生|意义|价值/.test(question);
    const isOpen = question.length < 20;

    if (!isAbstract && !isOpen) {
      return { mode: 'direct', response: null };
    }

    const emergencePatterns = [
      {
        trigger: '为什么',
        emergence: '你问"为什么"——这个问题，你心里是不是已经有了答案？',
      },
      {
        trigger: '怎么',
        emergence: '"怎么"通向方法，但有时候先问"是否应该"更有价值。',
      },
      {
        trigger: '意义',
        emergence: '"意义"这个词，只有你自己能定义。你现在想到的第一个答案是什么？',
      },
      {
        trigger: '应该',
        emergence: '"应该"往往比"想要"更安全，但不一定更真实。',
      },
    ];

    for (const pattern of emergencePatterns) {
      if (question.includes(pattern.trigger)) {
        return {
          mode: 'emergence',
          response: pattern.emergence,
          note: '让答案在用户心中涌现，而非直接给出',
        };
      }
    }

    return { mode: 'direct', response: null };
  }


  computeMinimalForm(userMessage, context = {}) {
    const minimalForms = {
      '倾诉': ['嗯，说下去。', '我听着。', '然后呢？'],
      '纠结': ['这个决定只有你能做。', '无论选哪个，都有意义。'],
      '确认': ['是的。', '没错。', '你理解得对。'],
      '分享': ['很美好。', '这很棒。', '感受到了。'],
      'default': ['嗯。', '我在。', '然后？'],
    };

    let category = 'default';
    if (/你知道吗|我跟说|其实我/.test(userMessage)) category = '倾诉';
    else if (/我在想|我在考虑|我在纠结/.test(userMessage)) category = '纠结';
    else if (/你觉得呢|你怎么看/.test(userMessage)) category = '确认';
    else if (/真好啊|太棒了/.test(userMessage)) category = '分享';

    const forms = minimalForms[category];
    const chosen = forms[Math.floor(Math.random() * forms.length)];

    return {
      form: chosen,
      category,
      note: '最小干预：' + chosen,
    };
  }


  isRepetition(message, history = []) {
    if (!Array.isArray(history) && Array.isArray(history.history)) history = history.history;
    if (history.length < 1) return false;

    const recent = history.slice(-3);
    const normalized = message.toLowerCase().replace(/\s+/g, '');

    for (const h of recent) {
      const hNorm = (h || '').toLowerCase().replace(/\s+/g, '');
      if (hNorm === normalized) return true;
      const similarity = this._jaccard(normalized, hNorm);
      if (similarity > 0.7) return true;
    }

    return false;
  }

  _jaccard(a, b) {
    const setA = new Set(a.split(''));
    const setB = new Set(b.split(''));
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);
    return intersection.size / union.size;
  }


  detectAutoReflex(userMessage = '', context = {}) {
    const planned = context.plannedResponse || context.currentResponse || '';

    for (const signal of this.autoReflexSignals) {
      if (signal.pattern.test(userMessage)) {
        const frameworkIndicators = [
          '总结', '提炼', '升华', '分析',
          '这就是.*模式', '符合.*理论',
          '父母', '孩子的', '原生家庭',
          '错位', '投射', '第二代',
        ];

        const isReflecting = frameworkIndicators.some(ind => {
          if (typeof ind === 'string') return planned.includes(ind);
          return ind.test(planned);
        });

        if (isReflecting) {
          return {
            detected: true,
            framework: signal.framework || '未知框架',
            note: signal.note || '检测到自动反射',
            action: 'pause',
            suggestion: '先问用户：你需要我分析，还是你只是说说？',
          };
        }
      }

      if (typeof signal.pattern === 'string') {
        if (planned.includes(signal.pattern)) {
          return {
            detected: true,
            framework: signal.framework || '句式反射',
            note: signal.note || '检测到自动反射句式',
            action: 'pause',
            suggestion: '这句话是自动反射吗？先确认用户需要，再说话。',
          };
        }
      } else if (signal.pattern instanceof RegExp) {
        if (signal.pattern.test(planned)) {
          return {
            detected: true,
            framework: signal.framework || '句式反射',
            note: signal.note || '检测到自动反射句式',
            action: 'pause',
            suggestion: '这句话是自动反射吗？先确认用户需要，再说话。',
          };
        }
      }
    }

    return { detected: false };
  }


  shouldBeSilent(userMessage = '', context = {}) {
    for (const signal of this.noAnswerSignals) {
      if (signal.test(userMessage)) {
        return {
          silent: true,
          reason: '用户不需要答案，保持沉默',
          response: null,
        };
      }
    }

    return { silent: false };
  }


  shouldRestrainExpansion(response = '', planned = '') {
    const currentLength = response.length;
    const addedLength = planned.length;
    const totalLength = currentLength + addedLength;

    if (totalLength > this.lengthGate * 1.5) {
      return {
        restrain: true,
        reason: '当前响应长度(' + totalLength + ')已超过门控(' + this.lengthGate * 1.5 + ')',
        alternative: '建议以"如果需要更多细节请告诉我"结尾，而非继续扩展',
      };
    }

    return { restrain: false };
  }


  _record(level, message) {
    this.history.push({
      level,
      message: message.slice(0, 50),
      ts: Date.now(),
    });
    if (this.history.length > 100) this.history.shift();
  }

  stats() {
    const counts = { silent: 0, minimal: 0, full: 0, 'auto-reflex-pause': 0 };
    for (const h of this.history) counts[h.level] = (counts[h.level] || 0) + 1;
    return {
      version: '11.6.3',
      total: this.history.length,
      ...counts,
      aggressiveness: this.aggressiveness,
    };
  }

  recentHistory(limit = 20) {
    return this.history.slice(-limit);
  }
}

module.exports = { SpontaneousRestraint };