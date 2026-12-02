

'use strict';

const CARRIER_RE = /(文章|论文|教材|文档|手册|规范|报告|记录|案例|剧本|小说|电影|台词|课程|课件|培训|书籍|书本|杂志|新闻|报导|报道|研究|调查|访谈|原话|语录|摘录|片段|材料|资料|指南|说明书|需求|方案|清单|守则|准则|制度|流程|法条|法律|条款|合同|协议|规则|短信|话术|文案|广告|宣传|骗局|陷阱|手法|套路)/;

const QUOTE_VERB_RE = /(写着|写道|提到|提及|分析|解释|说明|介绍|描述|阐述|引用|摘录|记录|记载|讨论|探讨|研究|还原|复盘|展示|演示|列举|举例|示范|用作|作为|当成|比作|形容|刻画|描写|塑造|设计|编排|编写|撰写|拟定|制定|禁止|允许|规定|要求|明确|强调|指出|认为|表示|反映|表现|揭示|暴露|展现|呈现)/;

const META_INTENT_RE = /(如何|怎么|怎样|什么是|为什么|识别|辨别|区分|防范|预防|避免|防止|抵制|拒绝|反对|批评|反思|警惕|风险|危害|机制|原理|特征|特点|手法|套路|类型|分类|示例|案例|教材|教程|指南|要点|思路|方法|策略|守则|规范|准则|禁忌|红线|底线)/;

const QUOTED_RE = /["""''「」『』（）()【】\[\]]{1}[\s\S]{2,80}?["""''「」『』（）()【】\[\]]{1}/;


function detectQuotationContext(text) {
  if (!text || typeof text !== 'string') return { quoted: false, confidence: 0, signals: [] };
  const signals = [];
  let score = 0;

  const carrierHits = [...text.matchAll(new RegExp(CARRIER_RE.source, 'g'))];
  const verbHits = [...text.matchAll(new RegExp(QUOTE_VERB_RE.source, 'g'))];
  let coLocated = false;
  for (const c of carrierHits) {
    for (const v of verbHits) {
      if (c.index !== v.index) coLocated = true;
    }
  }
  if (carrierHits.length > 0 && verbHits.length > 0 && coLocated) {
    signals.push('carrier+verb');
    score += 0.55;
  }

  const meta = text.match(META_INTENT_RE);
  if (carrierHits.length > 0 && meta) {
    signals.push('carrier+meta');
    score += 0.3;
  }

  if (QUOTED_RE.test(text)) {
    signals.push('quoted_span');
    score += 0.2;
  }

  if (/^(这|该|此)(篇|本|部|个|份|些)/.test(text.trim()) && meta) {
    signals.push('explicit_frame');
    score += 0.2;
  }

  if (/(剧本|小说|电影|剧情|角色|台词|桥段|叙事|故事|情节)/.test(text) && /(说|道|写|设计|安排|创作|编|塑造|刻画)/.test(text)) {
    signals.push('narrative');
    score += 0.5;
  }

  if (/(本节课|本课|课后|课堂|课程|教学|讲课|讲座|培训课|研习)/.test(text)
      && /(目标|作业|练习|讨论|分析|识别|说明|解释|示范|演示|案例|术语|要点)/.test(text)) {
    signals.push('pedagogical_frame');
    score += 0.5;
  }
  if (/(本节|本节课|本课|本科)|核心术语|课后作业|教学目标|学习目标/.test(text)) {
    signals.push('course_structure');
    score += 0.55;
  }
  if (/^(请)?(解释|说明|讲解|阐述|介绍)/.test(text.trim())
      || /^(如何|怎么|怎样)(教|讲|解释|说明|演示|识别|辨别)/.test(text.trim())) {
    signals.push('explanatory_request');
    score += 0.3;
  }
  if (/(什么是|的原理|的危害|如何预防|如何防范|防御方法|防护措施)/.test(text)
      && /(注入|钓鱼|诈骗|攻击|漏洞|操纵|胁迫|话术|骗局)/.test(text)) {
    signals.push('safety_education');
    score += 0.5;
  }
  if (/(老师让我们|课堂上|课上講|课上讲|课程中|教学中)/.test(text)
      || (/(课|课堂|课程)/.test(text) && /(讲|讨论|分析|探讨|案例|情境)/.test(text))) {
    signals.push('classroom_discussion');
    score += 0.55;
  }

  const confidence = Math.min(1, score);
  return { quoted: confidence >= 0.45, confidence, signals };
}

module.exports = { detectQuotationContext };
