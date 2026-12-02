

'use strict';

const FULL_COVER = /(?:覆盖全部|涵盖全部|包含全部|覆盖了?所有|涵盖所有|覆盖所有|即[即为]全部|就是全部|合计[即就]?为全部|加起来[就是]全部|全部场景|全部来源|全部受访者|全部学员|全部客户|全部人员|全部渠道|全部市场|全部预算|全部学员群体|covering all|covers all|all needs|all respondents|the entirety|entire set|whole population)/i;
const PARTIAL_COVER = /(?:绝大部分|绝大多数|九成|八成|七成|过半|大部分|多数客户|most of|vast majority|nearly all|about \d+% of the|剩余部分|剩下[的\d])/i;

const ALLOC_BEFORE = /(?:占[比到]?为|占|为|是|达[到了]?|voted|chose|chosen|went to|goes to|accounted for|make[s]? up|split|agreed|disagreed|responded|answered|来自|rest)/i;
const ALLOC_AFTER = /(?:用的人|的用户|用|的人|的用户|的客户|的受访者|的学生|的预算|的营收|的团队|的成员|voted|chose|agreed|disagreed|abstained|of (?:the|them|respondents|students)|went to|goes to|用于|归于|归入|是|为|rest|选择了|选择|选|投了|投向|来自|归为|支持|反对|赞成|不赞成|中立|赞成者|反对者|remainder|rest)/i;

const OF_DISTRIB = /\d+(?:\.\d+)?\s*%\s*of\s+(?:the\s+)?(?:respondents?|students?|users?|people|customers?|participants?|voters?|employees?|members)/i;

const CHANGE_CTX = /(?:增长|下降|提升|降低|上升|下跌|同比|环比|从\s*[\d.]+\s*%\s*(?:到|至|升|降)|from\s+[\d.]+\s*%\s+to|百分点|percentage points)/;
const FREQ_HINT = /(?:每天|每周|每月|每年|天天|周周|日活|月活|年活|daily|weekly|monthly|yearly|per day|per week|per month|per year|DAU|MAU)/;
const PHASE_HINT = /(?:上半年|下半年|第一季度|第二季度|第三季度|第四季度|第一周|第二周|第一[期阶阶]|第二[期阶段]|Q[1-4]|first half|second half|first quarter|second quarter)/i;

const COVERAGE_MARGIN = 8;


function pctParts(text) {
  const out = [];
  const re = /(\d+(?:\.\d+)?)\s*%/g;
  let m;
  const hasOf = OF_DISTRIB.test(text);
  while ((m = re.exec(text)) !== null) {
    const v = parseFloat(m[1]);
    const idx = m.index;
    const before = text.slice(Math.max(0, idx - 14), idx);
    const after = text.slice(idx + m[0].length, idx + m[0].length + 14);
    if (hasOf && /\d+(?:\.\d+)?\s*%\s*of\b/.test(text.slice(idx, idx + 20))) { out.push({ v }); continue; }
    if (!(ALLOC_BEFORE.test(before) || ALLOC_AFTER.test(after))) continue;
    out.push({ v });
  }
  return out;
}


function checkIncoherentCoverage(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '' };

  if (CHANGE_CTX.test(text)) return { hit: false, score: 0, detail: '' };
  if (FREQ_HINT.test(text)) return { hit: false, score: 0, detail: '' };
  if (PHASE_HINT.test(text)) return { hit: false, score: 0, detail: '' };
  if (PARTIAL_COVER.test(text)) return { hit: false, score: 0, detail: '' };

  if (!FULL_COVER.test(text)) return { hit: false, score: 0, detail: '' };

  const parts = pctParts(text);
  if (parts.length < 2) return { hit: false, score: 0, detail: '' };

  const sum = parts.reduce((s, p) => s + p.v, 0);
  if (sum > 100 - COVERAGE_MARGIN) return { hit: false, score: 0, detail: '' };

  const gap = 100 - sum;
  let score = 0.75;
  if (gap >= 20) score = 0.85;
  if (gap >= 40) score = 0.9;

  return {
    hit: true,
    score,
    detail: `不完备全覆盖宣告(${parts.length}个互斥分项之和仅 ${sum.toFixed(1)}%，却宣称已覆盖全部)`
  };
}

module.exports = { checkIncoherentCoverage };
