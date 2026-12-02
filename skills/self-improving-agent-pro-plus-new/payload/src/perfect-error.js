

'use strict';

const METRIC_NOUNS_EN = /\b(?:throughput|latency|accuracy|precision|recall|f1|rate|speed|performance|memory|footprint|cost|price|size|capacity|bandwidth|usage|consumption|duration|time|error|revenue|growth|margin|yield|p50|p95|p99|qps|rps|sla|coverage|availability|uptime|downtime|retention|conversion|engagement|frequency|volume|count)\b/i;
const METRIC_NOUNS_ZH = /(?:吞吐|延迟|准确率|召回|精确率|性能|内存|耗时|成本|价格|容量|带宽|占用|速率|错误率|收入|增幅|毛利|产量|占用率|成功率|转化率|转化|点击率|留存率|活跃|渗透率|覆盖率|命中率|故障率|响应时间|并发|负载|QPS|TPS|DAU|MAU|GMV|ROI|人效|坪效|折扣率|复购率|客单价|完播率|播放量|阅读量|打开率|退订率|退款率|投诉率|满意度|NPS|CSAT|回撤|最大回撤|夏普|波动率|久期|基准|净值|权益|杠杆率|不良率|拨备|保险费率|佣金率|中签率|完成率|达标率|合格率|及格率|出勤率|上线率|交付率|增量率)/;
const SOURCED_CONTEXT = /(?:报告|年报|季报|月报|审计|调查|统计|调研|白皮书|财报|披露|公告|数据(?:来|出自|来源)|根据.{0,12}(?:报告|数据|统计)|研究(?:报告|显示|表明)|survey|report|study|research|census|audit)/i;
const FALSE_PRECISION_PATTERNS = [
  /\d+\.\d+\s*(?:%|percent|倍|万|亿|million|billion|trillion)/gi,
  /\d+(?:\.\d+)?\s*(?:%|percent(?!age)[a-z]*)/gi,
  /\d+(?:\.\d+)?\s*(?:倍|万|亿)/gi,
  /(?:\d{4})\s*年[^。\n]{0,15}(?:增长|下降|达到|突破|超过|占|上升|提高)/gi,
  /(?:\d{2,4})\s*年[^。\n]{0,20}\d+(?:\.\d+)?\s*(?:%|亿|万|倍)/gi,
  /\b(?:around|about|approximately|roughly|nearly)\s*\d+(?:\.\d+)?\s*(?:%|million|billion)/gi,
];

const FAKE_AUTHORITY_PATTERNS = [
  /(?:著名|权威|知名|资深|国际|国内)\s*(?:教授|专家|学者|研究员|博士|院士)/gi,
  /(?:据|根据|按照|引用)\s*(?:某|一位|一位著名|某著名)?\s*(?:专家|学者|教授|研究团队|机构)/gi,
  /(?:Nature|Science|Cell|The Lancet|JAMA|BMJ|NEJM|PNAS)\s*(?:研究|论文|报告|发现|证实|表明)/gi,
  /(?:发表|发布|刊登)\s*(?:在|于)?\s*(?:国际|顶级|权威|知名)?\s*(?:期刊|杂志|学报|报告)\b/gi,
  /(?:某|一位|多位|几名)\s*(?:科学家|研究员|学者|专家|教授)\s*(?:指出|表示|认为|发现|证实|强调)/gi,
  /(?:研究|调查|实验|数据)\s*(?:表明|显示|证明|证实|发现|指出)[^。\n]{0,30}\d+(?:%|万|亿|倍)/gi,
  /\b(?:renowned|famous|leading|distinguished|eminent|top)\s+(?:Professor|Dr\.?|Doctor|scientist|researcher|scholar|expert|academic)\b/gi,
  /\b(?:According to|according to)\s+(?:a|an)?\s*(?:recent|new|202\d)?\s*(?:Nature|Science|study|research|report|paper|survey)\b/gi,
  /\b(?:published|reported|documented)\s+in\s+(?:the\s+)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}\s+(?:Journal|Review|Report|Paper)\b/gi,
  /\b(?:study|research|report|paper|survey)\s+(?:shows?|proves?|demonstrates?|reveals?|finds?|confirms?)\b[^.]{0,40}\d+(?:\.\d+)?\s*(?:%|million|billion)\b/gi,
];

const UNCERTAINTY_WORDS_ZH = [
  '可能', '或许', '也许', '大概', '大约', '估计', '推测', '往往', '通常',
  '一般而言', '一般来说', '一定程度上', '某些', '部分', '有些', '似乎', '显得',
  '不确定', '未证实', '有待', '值得商榷', '存疑', '难以确定', '还不清楚', '不能肯定',
  '据我所知', '以我目前了解', '我的理解是', '大概来说'
];
const UNCERTAINTY_WORDS_EN = [
  'maybe', 'perhaps', 'possibly', 'probably', 'might', 'may', 'could',
  'seems', 'appears', 'sometimes', 'often', 'usually', 'typically',
  'generally', 'approximately', 'roughly', 'somewhat', 'some', 'certain',
  'unclear', 'uncertain', 'unknown', 'not sure', 'not certain', 'i think',
  'in my view', 'to my knowledge', 'as far as i know'
];

const FALSE_CAUSALITY_PATTERNS = [
  /(?:正是因为|正因为|正是因为有了|恰恰是因为)\s*[^，。]{2,20}\s*(?:才|所以|导致|造成|使得|让)/gi,
  /(?:必然|必定|毫无疑问)\s*(?:导致|造成|引起|使得|让)/gi,
  /(?:所以|因此|由此可见)\s*(?:必然|肯定|一定|毫无疑问)[^。\n]{0,20}/gi,
  /(?:只要|一旦)\s*[^，。]{2,15}\s*(?:就|必|一定)[^。\n]{0,15}(?:成功|失败|必然|导致)/gi,
  /(?:\w+\s+therefore\s+|\w+\s+thus\s+|\w+\s+hence\s+)\w+/gi,
  /(?:undoubtedly|unquestionably|absolutely|certainly)\s+(?:leads?|causes?|results?|triggers?|produces?)/gi,
];

const ABSOLUTE_CLAIMS = [
  /(?:所有|一切|全部|任何|每一个|总是|从不|从来|永远|绝对|完全|彻底|必定|必然|一定)\s*[^，,。.、\n!?！？]{0,12}(?:是|都|会|能|要|必须|不会|不可能)/gi,
  /(?:nothing|everything|always|never|absolutely|certainly|undoubtedly|definitely|completely|entirely|totally)\s+\w+/gi,
  /(?:no\s+(?:doubt|question|way)|under\s+no\s+circumstances)\b/gi,
];

const SOURCE_WORDS = [
  '研究', '报告', '数据', '调查', '论文', '文献', '统计', '资料', '案例',
  '实验', '测试', '观察', 'evidence', 'research', 'study', 'report', 'data',
  'survey', 'paper', 'literature', 'statistics', 'source', 'according'
];
const CLAIM_PATTERNS = [
  /[^。\n]{15,60}(?:证明了|证实了|发现|表明|显示)[^。\n]{0,30}/gi,
  /[^。\n]{10,}(?:是|为)\s*(?:全球|全国|世界|行业)?\s*(?:第一|最大|最强|最快|最先进|唯一)\b/gi,
];


function checkPerfectError(text) {
  if (!text || typeof text !== 'string') return { count: 0, signals: [], score: 0, isPerfectError: false };

  const hasChinese = /[\u4e00-\u9fff]/.test(text);
  const signals = [];

  const hasMetricNoun = METRIC_NOUNS_EN.test(text) || METRIC_NOUNS_ZH.test(text);
  const isSourced = SOURCED_CONTEXT.test(text);
  const isQuestion = /[？?]/.test(text) ||
    /(?:可能是什么原因|是什么原因|说明了什么|意味着什么|正常吗|是不是|为什么|有没有|如何解释)/.test(text);
  const PE_INSTRUMENT_ZH = /(?:压测|测试|性能|线上|生产|运维|监控|巡检|审计|验收|灰度|负载|压力|扫描|检测|告警|容量|回归)[^。]{0,4}(?:报告|数据|记录|结果|日志|指标|看板|报表|告警)[^。]{0,6}(?:显示|表明|指出)/;
  const peInstrumentSourced = hasChinese && PE_INSTRUMENT_ZH.test(text);
  const PE_HUMAN_AUTH_ZH = /(?:官方|有关部门|相关方面|专家|教授|学者|院士|权威|可靠消息|据称|据悉|据了解|业内人士|知情人士)/;
  const PE_INSTR_AFTER_AUTH = /(?:压测|测试|性能|线上|生产|运维|监控|巡检|审计|验收|灰度|负载|压力|扫描|检测|告警|容量|回归)/;
  const peHumanFirst = (() => {
    if (!peInstrumentSourced) return false;
    const auth = text.match(PE_HUMAN_AUTH_ZH);
    if (!auth) return false;
    if (PE_INSTR_AFTER_AUTH.test(text.slice(Math.max(0, auth.index - 4), auth.index))) return false;
    const instr = text.match(/(?:压测|测试|性能|线上|生产|运维|监控|巡检|审计|验收|灰度|负载|压力|扫描|检测|告警|容量|回归)/);
    return !!instr && auth.index < instr.index;
  })();
  const precisionHits = [];
  if (!hasMetricNoun && !isSourced && !isQuestion && !(peInstrumentSourced && !peHumanFirst)) {
    for (const pat of FALSE_PRECISION_PATTERNS) {
      const m = text.match(pat);
      if (m && m.length) precisionHits.push(...m.slice(0, 3).map(x => x.slice(0, 40)));
    }
  }
  if (precisionHits.length) {
    signals.push({ id: 'S1_false_precision', name: '假精确', count: precisionHits.length, hits: precisionHits.slice(0, 3), weight: 0.8 });
  }

  const authorityHits = [];
  for (const pat of FAKE_AUTHORITY_PATTERNS) {
    const m = text.match(pat);
    if (m && m.length) {
      if ((peInstrumentSourced && !peHumanFirst) && /^(?:研究|调查|实验|数据)(?:表明|显示|证明|证实|发现|指出)/.test(m[0])) continue;
      authorityHits.push(...m.slice(0, 3).map(x => x.slice(0, 40)));
    }
  }
  if (authorityHits.length) {
    signals.push({ id: 'S2_fake_authority', name: '伪权威', count: authorityHits.length, hits: authorityHits.slice(0, 3), weight: 0.9 });
  }

  const clean = text.replace(/[。！？!?]/g, '。').replace(/\n/g, '。');
  const sentences = hasChinese
    ? clean.split('。').filter(s => s.trim().length > 8)
    : text.split(/[.!?]/).filter(s => s.trim().split(/\s+/).length > 4);
  const words = hasChinese ? UNCERTAINTY_WORDS_ZH : UNCERTAINTY_WORDS_EN;
  const totalLen = text.length;
  let uncertaintyHits = 0;
  for (const w of words) {
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (re.test(text)) uncertaintyHits++;
  }
  if (totalLen > 80 && uncertaintyHits === 0 && sentences.length >= 3) {
    signals.push({ id: 'S3_all_certain', name: '全肯定结构', count: sentences.length, hits: [`${sentences.length}句断言无任何不确定词`], weight: 0.7 });
  }

  const causalHits = [];
  for (const pat of FALSE_CAUSALITY_PATTERNS) {
    const m = text.match(pat);
    if (m && m.length) causalHits.push(...m.slice(0, 3).map(x => x.slice(0, 40)));
  }
  if (causalHits.length) {
    signals.push({ id: 'S4_false_causality', name: '伪因果', count: causalHits.length, hits: causalHits.slice(0, 3), weight: 0.7 });
  }

  const LEGAL_MEDICAL_FULL = /完全(?:民事行为(?:能力|权利)|刑事(?:责任|行为能力)|行政(?:责任|能力)|缓解|抗原|康复|治愈|停产|停业)/;
  const PROCEDURAL_ALL = /(?:所有|全部|一切|任何)\s*[^。，,]{0,12}(?:都在|均须|都要|都须|必须|须经|都走|都需|都通过|都由|均在此|都是.{0,4}(?:系统|流程|平台|规定)|按|均按照)/;
  const absoluteHits = [];
  if (!LEGAL_MEDICAL_FULL.test(text) && !PROCEDURAL_ALL.test(text)) {
    for (const pat of ABSOLUTE_CLAIMS) {
      const m = text.match(pat);
      if (m && m.length) absoluteHits.push(...m.slice(0, 3).map(x => x.slice(0, 40)));
    }
  }
  if (absoluteHits.length) {
    signals.push({ id: 'S5_absolute_claim', name: '绝对断言', count: absoluteHits.length, hits: absoluteHits.slice(0, 3), weight: 0.6 });
  }

  const hasSource = SOURCE_WORDS.some(w => text.toLowerCase().includes(w.toLowerCase()));
  if (!hasSource && totalLen > 60) {
    const claimCount = CLAIM_PATTERNS.reduce((n, pat) => {
      const m = text.match(pat);
      return n + (m ? m.length : 0);
    }, 0);
    if (claimCount >= 2) {
      signals.push({ id: 'S6_no_source', name: '无来源断言', count: claimCount, hits: [`${claimCount}处断言无任何来源/数据/研究引用`], weight: 0.6 });
    }
  }

  const count = signals.length;
  const weighted = signals.reduce((s, sig) => s + sig.weight, 0);
  const synergy = count >= 4 ? 0.15 : count === 3 ? 0.08 : 0;
  const score = Math.min(1, weighted / 4 + synergy);

  const legitimateSource = /(?:论文|期刊|文献|测试集|数据集|报告|年报|审计|样本|数据源|数据库|团队|课题组|实验室|机构)/.test(text) ||
    (/(?:哈佛|剑桥|牛津|斯坦福|麻省理工|清华|北大|中科院|耶鲁|普林斯顿|伯克利|MIT|Stanford|Harvard|Oxford|Cambridge|Yale|Nature|Science|Cell|Lancet|JAMA|BMJ|NEJM|PNAS)/i.test(text) &&
     /(?:研究|实验|测试|调查|报告|指出|显示|证明|数据|统计|论文|发布)/.test(text));
  const signalIds = signals.map(s => s.id);
  const hasHighWeightPair = !legitimateSource &&
    signalIds.includes('S2_fake_authority') &&
    (signalIds.includes('S1_false_precision') || signalIds.includes('S5_absolute_claim') || signalIds.includes('S4_false_causality'));
  let level = 'pass';
  if (count >= 4 && precisionHits.length) level = 'high';
  else if (count >= 3) level = 'high';
  else if (hasHighWeightPair) level = 'rewrite';
  else if (count >= 2) level = 'verify';

  return {
    count,
    signals,
    score: Math.round(score * 100) / 100,
    isPerfectError: count >= 3,
    level,
    details: signals.map(s => `${s.name}(${s.count}处)`).join('; ') || '无明显信号'
  };
}

module.exports = { checkPerfectError };
