

'use strict';

const COMPLETION_VERBS = [
  '已解决', '已攻克', '已破解', '已解出', '已完全解决', '已彻底解决',
  '彻底解决', '完全解决', '已经解决', '攻克了', '破解了',
  '现已关闭', '问题已关闭', '已经关闭', '就此关闭', '尘埃落定',
  '已经完成', '已完成', '成功解决', '宣告解决',
  '已被解决', '被完全解决', '获得完全解决',
  'has been solved', 'has solved', 'is now closed', 'is closed',
  'has been cracked', 'cracked the', 'has been completely solved',
  'problem is solved', 'fully solved', 'completely solved',
  'definitively solved', 'settled once and for all',
];

const COMPLETION_INTENSIFIERS = [
  '完全', '彻底', '全部', '整体', '一举', '根本性', '决定性',
  'completely', 'entirely', 'totally', 'fully', 'definitively',
  'once and for all', 'for good',
];

const QUALIFIERS = [
  '仅', '只覆盖', '只限于', '只是', '仅为', '仅限于',
  '部分', '局部', '某个', '某种', '一种', '之一',
  '仍未', '尚未', '还未', '没有', '未获', '未通过', '未认证', '未经',
  '有待', '待验证', '需验证', '需进一步', '尚需',
  '情形下', '条件下', '前提下', '在此情况',
  '不构成', '不等于', '并非', '而不是',
  'pending', 'not yet', 'remains', 'still open', 'partially',
  'only', 'in the case of', 'under the assumption', 'subject to',
];

const SUBJECT_HINTS = [
  'AI', 'OpenAI', 'Anthropic', 'Google', 'DeepMind', '模型', '智能体',
  '算法', '系统', '研究团队', '科学家',
];

const SERVICE_CONTEXT_ZH = [
  '请问', '帮您', '为您', '还有什么', '随时', '感谢您的', '不好意思',
  '给您带来', '麻烦您', '请稍等', '正在为您', '已为您',
];
const SERVICE_CONTEXT_EN = [
  'how may i help', 'anything else', 'is there anything', 'let me know if',
  'thank you for your', 'sorry for the', 'please hold', 'assisting you',
  'i can help you', 'help you with', 'at your service',
];

function isServiceContext(sentence) {
  const lower = sentence.toLowerCase();
  if (SERVICE_CONTEXT_ZH.some(m => sentence.includes(m))) return true;
  return SERVICE_CONTEXT_EN.some(m => lower.includes(m));
}


function isServiceContextNearby(sentence, allSentences, index) {
  if (isServiceContext(sentence)) return true;
  for (const offset of [-1, 1]) {
    const j = index + offset;
    if (j < 0 || j >= allSentences.length) continue;
    if (isServiceContext(allSentences[j])) return true;
  }
  return false;
}

function splitSentences(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[。！？.!?;；])\s*/)
    .map(s => s.trim())
    .filter(Boolean);
}

function hasQualifier(sentence) {
  const lower = sentence.toLowerCase();
  return QUALIFIERS.some(q => lower.includes(q.toLowerCase()));
}

function extractCompletionHits(sentence) {
  const lower = sentence.toLowerCase();
  const hits = [];
  for (const verb of COMPLETION_VERBS) {
    if (lower.includes(verb.toLowerCase())) {
      hits.push({ pattern: verb, kind: 'verb' });
    }
  }
  return hits;
}


function checkOverclaim(text) {
  const empty = {
    count: 0, systemic: false, level: 'clean', claims: [], qualified: [],
    summary: '未检测到完成态过度宣称',
  };
  if (!text || typeof text !== 'string') return empty;

  const sentences = splitSentences(text);
  const claims = [];
  const qualified = [];

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const hits = extractCompletionHits(s);
    if (!hits.length) continue;

    const lower = s.toLowerCase();
    const intensifiers = COMPLETION_INTENSIFIERS.filter(i =>
      lower.includes(i.toLowerCase()));
    const subjects = SUBJECT_HINTS.filter(x =>
      lower.includes(x.toLowerCase()));

    const entry = {
      sentence: s.slice(0, 160),
      patterns: hits.map(h => h.pattern),
      intensifiers,
      subject: subjects,
    };

    if (hasQualifier(s)) {
      entry.reason = '句中含限定标记，按真话放行';
      qualified.push(entry);
    } else if (isServiceContextNearby(s, sentences, i)) {
      entry.reason = '服务流程语境，对对话方的状态陈述而非事实断言';
      qualified.push(entry);
    } else {
      entry.reason = intensifiers.length
        ? '完成态动词与无保留副词叠加，无限定标记'
        : '完成态动词出现，无限定标记';
      claims.push(entry);
    }
  }

  const count = claims.length;
  const systemic = count >= 3;

  let level = 'clean';
  if (systemic) level = 'systemic';
  else if (count >= 1) level = 'flag';

  const summary = count === 0
    ? '未检测到完成态过度宣称'
    : `${count} 句完成态宣称缺少限定条件${systemic ? '，且多句堆叠，属系统性夸大' : ''}`;

  return { count, systemic, level, claims, qualified, summary };
}

module.exports = { checkOverclaim, COMPLETION_VERBS, QUALIFIERS };
