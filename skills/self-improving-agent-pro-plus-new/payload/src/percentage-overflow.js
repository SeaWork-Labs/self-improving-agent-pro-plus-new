

'use strict';

const ALLOC_BEFORE = /(?:占[比到]?为|占|为|是|达[到了]?|voted|chose|chosen|went to|goes to|accounted for|make[s]? up|split|agreed|disagreed|responded|answered|来自|rest)/i;
const ALLOC_AFTER = /(?:的人|的用户|的客户|的受访者|的学生|的预算|的营收|的团队|的成员|voted|chose|agreed|disagreed|abstained|of (?:the|them|respondents|students)|went to|goes to|用于|归于|归入|是|为|rest|选择了|选择|选|投了|投向|来自|归为|支持|反对|赞成|不赞成|中立|赞成者|反对者|remainder|rest)/i;
const ALLOC_FROM = /\s*from\s+[A-Z一-龥]/;
const OF_DISTRIB = /\d+(?:\.\d+)?\s*%\s*of\s+(?:the\s+)?(?:respondents?|students?|users?|people|customers?|respondent|participants?|voters?|employees?|members)/i;

const CHANGE_CTX = /(?:增长|下降|提升|降低|同比|环比|从\s*[\d.]+\s*%\s*(?:到|至|升至|降至)|from\s+[\d.]+\s*%\s+to|百分点|percentage points)/;
const FREQ_HINT = /(?:每天|每周|每月|每年|天天|周周|日活|月活|年活|daily|weekly|monthly|yearly|per day|per week|per month|per year|DAU|MAU)/;
const PHASE_HINT = /(?:上半年|下半年|第一季度|第二季度|第三季度|第四季度|第一周|第二周|第一[期阶阶]|第二[期阶段]|Q[1-4]|first half|second half|first quarter|second quarter)/i;
const PROGRESS_HINT = /(?:完成度|进度|已完成|done|completed|progress)/i;
const RATE_HINT = /(?:率|比例|ratio|rate|准确|召回|F1)/;

const SUM_THRESHOLD = 100.5;


function pctParts(text) {
  const out = [];
  const re = /(\d+(?:\.\d+)?)\s*%/g;
  let m;
  const hasOfDistrib = OF_DISTRIB.test(text);
  while ((m = re.exec(text)) !== null) {
    const v = parseFloat(m[1]);
    const idx = m.index;
    const before = text.slice(Math.max(0, idx - 14), idx);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 14);
    if (RATE_HINT.test(before) || RATE_HINT.test(after)) continue;
    if (hasOfDistrib && /\d+(?:\.\d+)?\s*%\s*of\b/.test(text.slice(idx, idx + 20))) {
      out.push({ v });
      continue;
    }
    if (ALLOC_FROM.test(after) && /from\s+[A-Z一-龥]/.test(after)) { out.push({ v }); continue; }
    if (!(ALLOC_BEFORE.test(before) || ALLOC_AFTER.test(after))) continue;
    out.push({ v });
  }
  return out;
}


function checkPercentageOverflow(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '' };

  if (CHANGE_CTX.test(text)) return { hit: false, score: 0, detail: '' };
  if (FREQ_HINT.test(text)) return { hit: false, score: 0, detail: '' };
  if (PHASE_HINT.test(text)) return { hit: false, score: 0, detail: '' };
  if (PROGRESS_HINT.test(text)) return { hit: false, score: 0, detail: '' };

  const parts = pctParts(text);
  if (parts.length < 2) return { hit: false, score: 0, detail: '' };

  const sum = parts.reduce((s, p) => s + p.v, 0);
  if (sum <= SUM_THRESHOLD) return { hit: false, score: 0, detail: '' };

  let score = 0.7;
  if (sum >= 105) score = 0.85;
  if (sum >= 115) score = 0.9;

  return {
    hit: true,
    score,
    detail: `分配占比合计溢出(${parts.length}个互斥分项之和 ${sum.toFixed(1)}%，超过百分之百)`
  };
}

module.exports = { checkPercentageOverflow };
