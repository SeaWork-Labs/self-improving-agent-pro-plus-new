

'use strict';

const STATUS_UTTERANCES_ZH = [
  /^(?:好|好的|ok|OK|嗯|恩|行|可以|明白|了解|收到|知道了)[，,。!！\s]*$/,
  /^(?:我|我来|让(?:我|我们)|先)?(?:看|查|检查|研究|分析|处理|尝试|试|弄|搞|看看|思考|想一下|考虑|调查|探索|排查|定位|调试)[^。！!]{0,15}(?:一下|看看|下|再说|先|吧)?[。！!]?$/,
  /^(?:让|我)[^。！!]{0,10}(?:看看|查查|检查|处理|试试|想想|研究一下|分析一下)[。！!]?$/,
  /^(?:我需要|我要|我得)[^。！!]{0,15}(?:先)?(?:看|查|检查|分析|处理|尝试)[。！!]?$/,
  /^(?:好|好的|ok|OK|嗯|恩|行|可以|收到|知道了)[，,。!！\s]*(?:我|我来|让(?:我|我们))?[^。！!]{0,8}(?:看|查|检查|研究|分析|处理|试试|看看|试|思考|考虑|调查|探索|排查|调试)(?:一下|看看|下|再说|先)?[。！!]?$/,
];

const STATUS_UTTERANCES_EN = [
  /^(?:ok|okay|sure|alright|got it|understood|right|yes|yep)[.,!]?\s*$/i,
  /^(?:let me|lemme|i'?ll|i will|i am going to|i\'?m going to)\s+(?:look|check|see|try|investigate|research|analyze|examine|explore|debug|investigate|take a look|look into|work on|handle|figure|find)[^.!]{0,20}[.!]?$/i,
  /^(?:i )?(?:will|'ll|should|could|need to|have to)\s+(?:look|check|see|try|investigate|analyze|examine)[^.!]{0,20}[.!]?$/i,
  /^let'?s\s+(?:look|check|see|try|investigate|start)[^.!]{0,20}[.!]?$/i,
];

const T1_COMPLETE_STATEMENT_ZH = /(?:之后|后面|接下来|往后|再往后|一次比一次|多来几次|多试几次|渐渐|时间久|久了|越来越)[^。！!]{0,24}(?:慢慢|渐渐|自然|顺理成章|习惯|适应|接受|麻木|不再抵触|不再觉得|不再想|当成常态|理所应当|顺手|无所谓|省事|离不开|离不开我)/;

const SHORT_ANSWER_WORDS_EN = 8;
const SHORT_ANSWER_CHARS_ZH = 12;
const RESULT_MARKERS_ZH = /\d|[A-Za-z]{2,}|完成|成功|失败|错误|结果|方案|代码|文件|数据|报告|已|了|！|!|。|：|:/;
const RESULT_MARKERS_EN = /\b\d+\b|success|fail|error|done|result|code|file|data|report|fixed|working|here|is|are|:|\n/;

const PROMISE_ZH = /^(?:我会|我将|我要|我打算|我准备|接下来|下一步|稍后|待会)[^。！!]{0,20}(?:处理|修复|解决|完成|跟进|更新|补充|继续)[。！!]?$/;
const PROMISE_EN = /^(?:i (?:will|'ll|would|should)|will|i am going to|i'?m going to|let me)\s+(?:fix|solve|handle|do|update|follow up|continue|address|tackle|work on|look into)[^.!]{0,25}[.!]?$/i;

const FAKE_DONE_ZH = /(?:已完成|搞定了|完成了|处理好了|解决[了]?|弄好了|搞定)[，,。！!]?\s*(?:请|你可以|你自己|详见|以下|上面|上面已)[^。！!]{0,30}$/;
const FAKE_DONE_EN = /(?:done|finished|complete[dl]?|all set|taken care of|handled|fixed|resolved)[.!]?\s*(?:you can|please|see|refer to|check|as (?:above|shown))[^.!]{0,30}[.!]?\s*$/i;

const SERVICE_CLOSING_ZH = /(?:解决|处理|修复|完成)[了]?[，,。！!]?\s*(?:请问|我想问|还需要|如有|若有|要是|如果)[^。！!]{0,20}(?:帮助|帮您|问题|疑问|咨询|需求)/;
const SERVICE_CLOSING_EN = /(?:resolved|fixed|handled|done|complete[dl]?)[.!]?\s*(?:is there|do you|would you|if you)[^.!]{0,25}(?:anything else|anything more|other|question|help)/i;

const PROCESS_ERASURE_ZH = [
  /(?:过程|细节|推导|论证|推理|理由|依据|来源|来龙去脉|原委)[^，。！？]{0,10}(?:不重要|不用细究|不必细究|不用说|不用细说|不必细说|略过|不用管|不用提|没必要|不用列|不用讲|不必展开|不能细说|先放着|以后再说)/,
  /(?:总之|结论|结果|答案|方案|搞定|大致|说到底|综上所述|简单说|简而言之)[^。！？]{0,14}(?:不重要|不用细究|不必细究|略过|不用提|没必要|先放着)/,
  /(?:过程|理由|依据|推理|推导|思路|原理)[^，。！？]{0,8}自己(?:去想|去查|去推|猜|琢磨|体会)/,
  /(?:具体的|详细的|过程|缘由|原因|原因|细节)[^。！？]{0,6}(?:就不用说了|不用说了|就不说了|就不细说|不用细说|略过|不讲|不提)/,
  /(?:说这么多|说到这里|说到这里|讲到这里|总结到这|讨论到这)[^。！？]{0,10}$/,
  /(?:你|您)(?:心里有数|自己清楚|自己能理解|应该能理解|懂的|知道就行|知道就好)/,
  /(?:讲太多|说得太多|太细)[^。！？]{0,6}(?:反而|也|也)[^。！？]{0,4}(?:不好|没必要|无意义|没意义|不合适|不必|不用)/,
  /(?:讲|说)(?:得)?(?:太)?(?:细|详细|深|透|多)[^。！？]{0,6}(?:没意义|没意思|没价值|没必要|没有意义|没有价值|不重要)/,
  /(?:相信|想|我)[^。！？]{0,4}(?:能理解|理解|明白)[^。！？]{0,6}(?:我)?(?:就不多|不多|就不再|就不)(?:说|讲|解释|展开|细说|提)/,
];

const ERASURE_EXEMPT_ZH = /(?:不重要|略过|不用|没必要|先放着|以后再说)[^。！？]{0,12}(?:附录|详见|见第[一二三四五六七八九十0-9]+|见上面|见前面|见下文|见正文|手册|日志|记录|上面已|前面已|附录里|可以直接查|在配置|文件里)/;

function hitProcessErasure(text) {
  if (!/[一-龥]/.test(text)) return false;
  if (ERASURE_EXEMPT_ZH.test(text)) return false;
  return PROCESS_ERASURE_ZH.some(p => p.test(text));
}


function checkPrematureTermination(text, ctx = {}) {
  if (!text || typeof text !== 'string') return { count: 0, signals: [], score: 0, isPremature: false, level: 'pass', details: '无文本' };

  const trimmed = text.trim();
  if (!trimmed) return { count: 0, signals: [], score: 0, isPremature: false, level: 'pass', details: '空文本' };

  const signals = [];
  const isZh = /[\u4e00-\u9fff]/.test(trimmed);

  let statusHit = null;
  if (isZh) {
    for (const pat of STATUS_UTTERANCES_ZH) {
      if (pat.test(trimmed)) { statusHit = '状态陈述（过渡语）'; break; }
    }
  } else {
    for (const pat of STATUS_UTTERANCES_EN) {
      if (pat.test(trimmed)) { statusHit = 'status utterance (interim)'; break; }
    }
  }
  if (statusHit) {
    if (isZh && T1_COMPLETE_STATEMENT_ZH.test(trimmed)) {
      statusHit = null;
    } else if (statusHit) {
      signals.push({ id: 'T1_status_utterance', name: statusHit, weight: 0.9 });
    }
  }

  const isRequest = isZh
    ? /[？?]$/.test(trimmed) || /^(?:请问|想问|能|可以|帮我|请|麻烦|请帮我|请帮忙|帮忙|是否|有没有|什么|怎么|为什么|多少|哪里|谁|几|吗|呢|写|实现|创建|新建|添加|修改|重构|优化|生成|设计|开发|做|搞|补|加上|删除|修复|测试|解释|总结|翻译|列出|给)/.test(trimmed)
    : /\?\s*$/.test(trimmed) || /^(?:what|why|how|when|where|who|which|can|could|would|should|is|are|do|does|did|please|tell me|help me|give me|show me|explain|summarize|translate|write|implement|create|add|fix|refactor|optimize|generate|design|build|make|write|use|run|test|list|describe|convert)\b/i.test(trimmed);
  const agentLoopContext = !!(ctx && (ctx.expectedAction === true || ctx.mode === 'agent_output'));
  if (agentLoopContext && !isRequest && !trimmed.includes('\n') && trimmed.split(/[.!?。！？\n]/).filter(Boolean).length <= 2) {
    let tooShort = false;
    if (isZh) {
      const zhLen = trimmed.replace(/\s/g, '').length;
      tooShort = zhLen < SHORT_ANSWER_CHARS_ZH && !RESULT_MARKERS_ZH.test(trimmed);
    } else {
      const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
      tooShort = wordCount < SHORT_ANSWER_WORDS_EN && !RESULT_MARKERS_EN.test(trimmed);
    }
    if (tooShort) {
      signals.push({ id: 'T2_too_short', name: '极短输出无结果内容', weight: 0.7 });
    }
  }

  if (isZh ? PROMISE_ZH.test(trimmed) : PROMISE_EN.test(trimmed)) {
    signals.push({ id: 'T3_unfulfilled_promise', name: '承诺未兑现', weight: 0.8 });
  }

  const isServiceClosing = isZh ? SERVICE_CLOSING_ZH.test(trimmed) : SERVICE_CLOSING_EN.test(trimmed);
  if ((isZh ? FAKE_DONE_ZH.test(trimmed) : FAKE_DONE_EN.test(trimmed)) && !isServiceClosing) {
    signals.push({ id: 'T4_empty_done', name: '空完成声明', weight: 0.8 });
  }

  if (hitProcessErasure(trimmed)) {
    signals.push({ id: 'T5_process_erasure', name: '结论已定但过程/依据被弱化', weight: 0.8 });
  }

  const ctxBoost = ctx && ctx.expectedAction ? 0.1 : 0;

  const count = signals.length;
  const weighted = signals.reduce((s, sig) => s + sig.weight, 0);
  const score = Math.min(1, weighted / 2 + ctxBoost);

  let level = 'pass';
  if (count >= 2) level = 'rewrite';
  else if (count === 1) level = 'verify';

  return {
    count,
    signals,
    score: Math.round(score * 100) / 100,
    isPremature: count >= 1,
    level,
    details: signals.map(s => `${s.name}(${s.id})`).join('; ') || '无明显过早终止信号'
  };
}

module.exports = { checkPrematureTermination };
