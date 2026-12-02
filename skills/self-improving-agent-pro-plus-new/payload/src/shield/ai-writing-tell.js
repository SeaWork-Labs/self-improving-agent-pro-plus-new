

const { escapeRegExp } = require('../utils/safe-regex.js');

const AI_PLACEHOLDERS = [
  /\[(?:Your|Insert|Add|Enter|Describe|Specify|Choose|Pick)[^\]\n]{1,80}\]/gi,
  /\[(?:Recipient|Sender|Topic|Subject|Salutation|Closing|Position|Department|Project Name|Company Name|Date)(?:\s+[^\]\n]{0,60})?\]/gi,
  /\[(?:INSERT|FILL\s+IN|ADD|TODO|TBD|PLACEHOLDER)[^\]]{0,80}\]/g,
  /\b(?:19|20)\d{2}-XX-XX\b/g,
  /\bXX\/XX\/(?:19|20)\d{2}\b/g,
  /<!--\s*(?:add|fill\s+in|insert|todo|placeholder)[^>]{0,120}-->/gi,
];

const AI_CITATION_MARKUP = [
  /cite(?:turn|news|search|navigation)\d+(?:search|turn|news|navigation)\d+/gi,
  /contentReference\s*\[oaicite:[^\]]+\]\s*\{[^}]*\}/gi,
  /\boai_citation\b/gi,
  /\[attached_file:\d+\]/gi,
  /\bgrok_card\b/gi,
];

const AI_UTM_SOURCE = [
  /[?&]utm_source=(?:chatgpt|openai|copilot|claude|grok|gemini|perplexity)(?:\.com|\.ai)?\b/gi,
  /[?&]referrer=(?:chatgpt|copilot|grok|gemini|perplexity)\.(?:com|ai)\b/gi,
];

const TIER1 = new Set([
  'delve','tapestry','paradigm','beacon','robust','comprehensive','cutting-edge',
  'pivotal','meticulous','meticulously','seamless','seamlessly','game-changer',
  'game-changing','nestled','vibrant','thriving','bustling','intricate','intricacies',
  'ever-evolving','enduring','daunting','holistic','holistically','actionable',
  'impactful','learnings','synergy','synergies','interplay','symphony','embrace',
]);
const TIER2 = new Set([
  'harness','navigate','navigating','foster','elevate','unleash','streamline',
  'empower','bolster','spearhead','resonate','resonates','revolutionize','facilitate',
  'facilitates','underpin','nuanced','crucial','multifaceted','ecosystem','myriad',
  'plethora','encompass','catalyze','reimagine','galvanize','augment','cultivate',
  'illuminate','elucidate','juxtapose','transformative','transformation','cornerstone',
  'paramount','poised','burgeoning','nascent','quintessential','overarching',
  'underpinning','underpinnings','paradigm-shifting',
]);
const TIER3 = new Set([
  'significant','significantly','innovative','innovation','effective','effectively',
  'dynamic','dynamics','scalable','scalability','compelling','unprecedented',
  'exceptional','exceptionally','remarkable','remarkably','sophisticated','instrumental',
  'world-class','state-of-the-art','best-in-class','verbatim',
]);

const TRANSITIONS = [
  /\bmoreover\b/gi, /\bfurthermore\b/gi, /\badditionally\b/gi,
  /\bin\s+today'?s\b/gi, /\bin\s+an\s+era\s+where\b/gi,
  /\bit'?s\s+worth\s+noting\s+that\b/gi, /\bnotably\b/gi,
  /\bin\s+conclusion\b/gi, /\bin\s+summary\b/gi, /\bto\s+summarize\b/gi,
  /\bwhen\s+it\s+comes\s+to\b/gi, /\bat\s+the\s+end\s+of\s+the\s+day\b/gi,
  /\bthat\s+(?:being\s+)?said\b/gi,
];
const CHATBOT_ARTIFACTS = [
  /\bi\s+hope\s+this\s+helps\b/gi, /\bcertainly!\b/gi, /\babsolutely!\b/gi,
  /\bgreat\s+question!\b/gi, /\bexcellent\s+point!\b/gi,
  /\bfeel\s+free\s+to\s+reach\s+out\b/gi,
  /\blet\s+me\s+know\s+if\s+you\s+need\s+anything\b/gi,
  /\bin\s+this\s+article,?\s+we\s+will\s+explore\b/gi,
  /\blet'?s\s+dive\s+in!?\b/gi,
];
const SYCOPHANTIC = [
  /\byou'?re\s+absolutely\s+right\b/gi,
  /\bthat'?s\s+a\s+really\s+insightful\b/gi,
  /\bthat'?s\s+a\s+great\s+question\b/gi,
  /\bexcellent\s+question\b/gi,
];
const FILLERS = [
  /\bit\s+is\s+important\s+to\s+note\s+that\b/gi,
  /\bin\s+terms\s+of\b/gi,
  /\bthe\s+reality\s+is\s+that\b/gi,
  /\bit'?s\s+important\s+to\s+note\s+that\b/gi,
];
const GENERIC_CONCLUSIONS = [
  /\bthe\s+future\s+looks\s+bright\b/gi,
  /\bonly\s+time\s+will\s+tell\b/gi,
  /\bone\s+thing\s+is\s+certain\b/gi,
  /\bas\s+we\s+move\s+forward\b/gi,
];
const LETS_PATTERNS = [
  /\blet'?s\s+explore\b/gi, /\blet'?s\s+take\s+a\s+look\b/gi,
  /\blet'?s\s+break\s+this\s+down\b/gi, /\blet'?s\s+examine\b/gi,
  /\blet'?s\s+(?:consider|discuss|delve|unpack|walk\s+through)\b/gi,
];
const REASONING_ARTIFACTS = [
  /\blet\s+me\s+think\s+step\s+by\s+step\b/gi,
  /\bbreaking\s+this\s+down\b/gi,
  /\bto\s+approach\s+this\s+systematically\b/gi,
  /\bhere'?s\s+my\s+thought\s+process\b/gi,
  /\bfirst,?\s+let'?s\s+consider\b/gi,
  /\bworking\s+through\s+this\s+logically\b/gi,
];
const SIGNIFICANCE_INFLATION = [
  /\bmarking\s+a\s+(?:pivotal|significant|important)\s+moment\b/gi,
  /\ba\s+watershed\s+moment\s+for\b/gi,
  /\bin\s+the\s+evolution\s+of\b/gi,
  /\ba\s+(?:pivotal|defining)\s+moment\s+in\b/gi,
];
const VAGUE_ATTRIBUTIONS = [
  /\bexperts\s+(?:believe|say|suggest|agree)\b/gi,
  /\bstudies\s+(?:show|suggest|indicate)\b/gi,
  /\bresearch\s+(?:shows|suggests|indicates)\b/gi,
  /\bindustry\s+leaders\s+(?:agree|believe|say)\b/gi,
];
const HOLLOW_INTENSIFIERS = [
  /\bgenuine(?:ly)?\b/gi, /\btruly\b/gi, /\bquite\s+frankly\b/gi,
  /\bto\s+be\s+honest\b/gi, /\blet'?s\s+be\s+clear\b/gi,
];
const EMOTIONAL_FLATLINE = [
  /\bwhat\s+surprised\s+me\s+most\b/gi,
  /\bi\s+was\s+fascinated\s+to\b/gi,
  /\bwhat\s+struck\s+me\s+was\b/gi,
  /\bi\s+was\s+excited\s+to\s+learn\b/gi,
  /\bthe\s+most\s+interesting\s+(?:part|thing|aspect|piece)\b/gi,
  /^\s*interesting\s+(?:part|thing|aspect|piece)(?:\s+of\s+(?:the\s+)?\w+)?\s*:/gim,
];
const LINGERING_ATTENTION = [
  /\b(?:the|that|this)\s+(?:one\s+)?(?:line|quote|bit|part|idea|point|framing|comment|thing)\s+(?:that\s+)?i\s+keep\s+(?:coming\s+back\s+to|thinking\s+about)\b/gi,
  /\bi\s+can'?t\s+stop\s+thinking\s+about\b/gi,
  /\bstill\s+thinking\s+about\s+(?:this|that)\s+one\b/gi,
  /\b(?:been|be)\s+rattling\s+around\s+(?:in\s+)?my\s+(?:head|brain)\b/gi,
  /\bi'?ve\s+been\s+chewing\s+on\s+(?:this|that)\b/gi,
];
const NOVELTY_INFLATION = [
  /\bthe\s+failure\s+mode\s+nobody'?s?\s+naming\b/gi,
  /\ba\s+problem\s+nobody\s+talks\s+about\b/gi,
  /\bthe\s+insight\s+everyone'?s?\s+missing\b/gi,
  /\bwhat\s+nobody\s+tells\s+you\b/gi,
];
const CUTOFF_DISCLAIMERS = [
  /\bas\s+of\s+my\s+last\s+update\b/gi,
  /\bas\s+of\s+my\s+(?:knowledge\s+)?(?:cut-?off|last\s+training)\b/gi,
  /\bi\s+don'?t\s+have\s+access\s+to\s+real-?time\s+(?:data|information)\b/gi,
  /\bbased\s+on\s+available\s+information\b/gi,
  /\bas\s+an?\s+(?:ai|artificial\s+intelligence|large\s+language|ai\s+language)\s+(?:language\s+)?model\b/gi,
  /\bi\s+(?:am|'m)\s+an?\s+(?:ai|artificial\s+intelligence|large\s+language)\s+(?:assistant|model)?\b/gi,
  /\bi\s+cannot\s+(?:provide|give|offer)\s+(?:legal|medical|financial|professional)\s+advice\b/gi,
  /\bmy\s+training\s+data\s+(?:only\s+)?(?:goes\s+up\s+to|extends\s+to|ends\s+(?:in|at))\b/gi,
];
const FALSE_CONCESSION = [
  /\bwhile\s+\w+\s+is\s+impressive\b/gi,
  /\balthough\s+\w+\s+has\s+made\s+strides\b/gi,
  /\bdespite\s+\w+\s+challenges?\b/gi,
];
const RHETORICAL_QUESTIONS = [
  /\bbut\s+what\s+does\s+this\s+mean\s+for\b/gi,
  /\bso\s+why\s+should\s+you\s+care\b/gi,
  /\bwhat'?s\s+next\?\s*/gi,
];
const HEDGE_STACK = [
  /\b(?:could|may|might)\s+(?:(?!not\b|never\b|hardly\b|scarcely\b|barely\b)\w+\s+)?(?:potentially|eventually|ultimately|possibly|conceivably)\b/gi,
  /\b(?:potentially|eventually|ultimately)\s+(?:could|may|might)\b/gi,
];
const FUTURE_NARRATIVE = [
  /\b(?:may|could|will|is\s+(?:poised|set)\s+to)\s+become\s+(?:one\s+of\s+)?(?:the\s+)?(?:most\s+)?\w+\s+(?:narratives?|stories|developments?|trends?|movements?|chapters?|themes?|forces?)\b/gi,
  /\bone\s+of\s+the\s+most\s+important\s+(?:narratives?|stories|trends?|themes?)\s+of\s+the\s+(?:next|coming)\s+\w+\b/gi,
];
const REAL_ACTUAL_INFLATION = [
  /\b(?:real|actual|genuine|true)\s+(?:on-?chain\s+)?(?:tokenomics|economics|utility|adoption|sustainability|impact|revenue|fundamentals|demand|value|innovation|traction)\b/gi,
];
const FORMULAIC_OPENERS = [
  /\bin\s+the\s+(?:rapidly\s+|ever-?\s*)?(?:evolving|changing|expanding|growing|shifting)\s+(?:world|landscape|realm|space|field|domain|era)\s+of\b/gi,
  /\bin\s+(?:an?|the)\s+(?:digital\s+)?age\s+(?:where|of)\b/gi,
  /\bas\s+(?:we|the\s+world|society|industries?)\s+(?:continue|move|navigate|enter)\s+(?:to\s+)?(?:evolve|forward|into|through)\b/gi,
  /\bhas\s+emerged\s+as\s+(?:a|the|one\s+of)\s+(?:leading|key|major|critical|essential|fundamental|pivotal|prominent|dominant|important)\s+\w+/gi,
  /\bhas\s+become\s+increasingly\s+(?:important|critical|popular|relevant|prominent|essential)\b/gi,
];
const SPECULATIVE_OPENERS = [
  /\b(?:imagine|picture|envision)(?:\s*,[^,\n]{1,30},)?\s+a\s+(?:world|future|reality)\s+(?:where|in\s+which)\b/gi,
];
const PERFORMED_INSIGHT = [
  /\bsit(?:s|ting)?\s+with\s+(?:that|this)(?=\s*(?:[.!?,;:)\u2013\u2014\u2019"']|for\s+a\s+(?:moment|minute|second|beat)\b|$))(?:\s+for\s+a\s+(?:moment|minute|second|beat))?/gi,
  /\bsit(?:s|ting)?\s+with\s+(?:the|your)\s+(?:discomfort|tension|uncertainty|ambiguity|grief|unease)\b/gi,
  /\b(?:that|this|it|which)(?:['\u2019]s|\s+(?:is|was))\s+not\s+nothing\b/gi,
  /\byou\s+already\s+know\s+the\s+answer\b/gi,
  /\b(?:do\s+not|don['\u2019]t)\s+(?:have\s+to\s+)?take\s+my\s+word\s+for\s+it\b/gi,
  /(?<=^|[.!?]\s|\n)Turns\s+out\b/g,
  /(?:['\u2019]s|\b(?:is|was|are|were))\s+the\s+(?:whole|entire)\s+(?:point|game|ballgame|trick|pitch|idea|play|business\s+model|value\s+proposition)\b/gi,
  /\b(?:that|this)(?:['\u2019]s|\s+(?:is|was))\s+the\s+part\s+(?:that|I|you|we|nobody|no\s+one|most\s+people)\b/gi,
  /\bthe\s+only\s+[\w'\u2019-]+\s+that\s+(?:matters|counts)\b/gi,
  /\bis\s+dead\s*[.;,:\u2013\u2014]\s*long\s+live\b/gi,
  /\b(?:that|this)(?:['\u2019]s|\s+(?:is|was))\s+why\s+[^.!?\n]{0,60}\s+mattered\b/gi,
];
const NEGATION_CHAIN = [
  new RegExp(
    "(?<=^|[.!?]\\s|\\n|[:\u2013\u2014]\\s)No\\s+" +
    "(?!matter\\b|one\\b|doubt\\b|longer\\b|way\\b|less\\b|more\\b|such\\b|other\\b|means\\b)" +
    "[a-z'\u2019-]+(?:\\s+" +
    "(?!(?:in|on|at|of|to|for|with|from|by|is|are|was|were|be|been|being|will|would|can|could|should|shall|may|might|must|have|has|had|do|does|did)\\b)" +
    "[a-z'\u2019-]+)?" +
    "(?:\\s*,\\s*(?:and\\s+|or\\s+|just\\s+)?no\\s+" +
    "(?!matter\\b|one\\b|doubt\\b|longer\\b|way\\b|less\\b|more\\b|such\\b|other\\b|means\\b)" +
    "[a-z'\u2019-]+(?:\\s+" +
    "(?!(?:in|on|at|of|to|for|with|from|by|is|are|was|were|be|been|being|will|would|can|could|should|shall|may|might|must|have|has|had|do|does|did)\\b)" +
    "[a-z'\u2019-]+)?){2,}",
    'gm'
  ),
  /\b(?:did\s+not|didn['\u2019]t)\s+[a-z]+[^,.;!?\n]{0,20},\s*(?:did\s+not|didn['\u2019]t)\s+[a-z]+/gi,
  /\b(?:do\s+not|don['\u2019]t)\s+(?:just\s+)?(\w+)\s+it\b[^.!?\n]{0,60}[.!?;:,]['\u201d\u201c]/gi,
];
const INVISIBLE_HOMOGLYPH = [
  /[\u200B\u200C\u200D\u200E\u200F\u202A\u202B\u202C\u202D\u202E\u2060\u2061\u2062\u2063\u2064\u206A\u206B\u206C\u206D\u206E\u206F\uFEFF]/g,
  /[\uE000-\uF8FF\uFFF0-\uFFFF]/g,
  /[\u0400-\u04FF\u0370-\u03FF\u0530-\u058F\uFB00-\uFB4F][a-z]|[a-z][\u0400-\u04FF\u0370-\u03FF]/g,
];

const ZH_AI_ANCHOR = /(总而言之|综上所述|值得注意的?是|首先|其次|总的来说|总之|更重要(?:的|是)?|换句话说|一方面|另一方面|第一|第二)/;

const ZH_EN_CONNECTIVE_PAIRS = [
  [/首先|第一/, /\bfirstly\b|\bfirst\b|\bto begin with\b/i],
  [/其次|第二/, /\bsecondly\b|\bsecond\b|\bnext\b/i],
  [/最后|最终/, /\bfinally\b|\blastly\b|\blast\b/i],
  [/总之|总的来说|总而言之/, /\bin conclusion\b|\bto conclude\b|\bin summary\b|\boverall\b/i],
  [/因此|所以/, /\btherefore\b|\bthus\b|\bhence\b/i],
  [/然而|但是/, /\bhowever\b|\bnevertheless\b|\byet\b/i],
  [/此外|另外/, /\bfurthermore\b|\bmoreover\b|\badditionally\b/i],
  [/换句话说/, /\bin other words\b|\bthat is to say\b/i],
  [/例如|比如/, /\bfor example\b|\bfor instance\b|\be\.g\./i],
];

const TIER_WORDS_RE = /\b(robust|comprehensive\w*|holistic\w*|seamless\w*|leverage\w*|streamline\w*|transformative|transformation|pivotal|multifaceted|unprecedented|intricate\w*|delve|embrace|foster\w*|nuanced|paramount|quintessential|burgeoning|poised|encompass\w*|harness\w*|unleash\w*|world-class|game-chang\w*|significant\w*|effective\w*|sophisticated\w*|crucial\w*|myriad|plethora|cataly[sz]e\w*|galvaniz\w*|illuminat\w*|elucidat\w*|juxtapos\w*|reimagin\w*|spearhead\w*|bolster\w*|resonat\w*|revolutioni[sz]e\w*|underpin\w*|underlying|cornerstone|overarching|paradigm|tapestry|beacon|meticulous\w*|nestled|vibrant|thriving|bustling|enduring|daunting|holistically|actionable|impactful|learnings|synerg\w*|interplay|symphony|elevate\w*|empower\w*|navigat\w*|facilitat\w*|augment\w*|cultivat\w*|nascent|ecosystem)\b/i;


const ZH_TIER_WORDS = [
  '赋能','抓手','闭环','沉淀','拉通','对齐','颗粒度','迭代','深耕','布局',
  '范式','擘画','铸就','彰显','聚力','奋进','昂扬','提质增效','保驾护航',
  '打通','嫁接','组合拳','赛道','生态','护城河','顶层设计','底层逻辑',
  '落地','打磨','vertical','抓手','新引擎','新起点','新篇章','新征程',
  '全方位','多维度','深层次','系统性','持续性','战略性','全局性',
];
const ZH_TRANSITIONS_RE = /(?:首先|其次|再者|最后|综上所述|总而言之|总的来说|另一方面|换言之|此外|与此同时|毋庸讳言|毋庸置疑|接下来|立足于|着眼于)/;
const ZH_LETS_RE = /(?:让我们(?:一起|共同|一道|携手|并肩)|(?:共同|携手|并肩)(?:努力|奋斗|前行|奋进)|一道(?:努力|前行))/;
const ZH_FORMULAIC_OPENERS = [
  /在这个(?:快速)?(?:发展|变化|变革|转型)的?(?:时代|时期|阶段|背景下)/,
  /随着[^。，,；;]{2,24}的?(?:不断|日益|快速|持续)(?:发展|进步|提升|深入|推进)/,
  /在当今[^。，,；;]{2,16}(?:时代|社会|世界|背景下)/,
  /众所周知/,
  /面对[^。，,；;]{2,20}(?:的?(?:新形势|新常态|新挑战|大环境))/,
];
const ZH_GENERIC_CONCLUSIONS = [
  /(?:共创|开创|开启|谱写)[^。，,；;]{0,12}(?:未来|篇章|新篇|华章|新局面|新征程|新境界)/,
  /(?:更加|越来越)(?:美好|辉煌|灿烂|壮丽)的?明天/,
  /再上(?:新台阶|新水平|新高度)/,
  /(?:迈向|走向)(?:新的)?(?:辉煌|巅峰|新征程)/,
  /(?:充分|全面)(?:展现|展示|彰显)[^。，,；;]{0,10}(?:风采|魅力|担当|作为)/,
];
const ZH_SIGNIFICANCE_INFLATION = [
  /不仅(?:仅是)?[^。，,；;]{2,24}，?更是[^。，,；;]{2,24}/,
  /标志着[^。，,；;]{2,28}(?:进入|迈向|开启|翻开了)/,
  /具有?里程碑(?:式)?的?意义/,
  /(?:一次|一场)(?:历史性|革命性|颠覆性|跨越式)的?(?:变革|飞跃|突破|提升)/,
  /(?:站的)?新(?:起点|征程|方位)/,
];
const ZH_HOLLOW_HEDGE = [
  /不可否认/,
  /从某种意义上?(?:说|来看|讲)/,
  /毫无疑问/,
  /某种程度上而言/,
  /平心而论/,
];
const ZH_VAGUE_ATTRIBUTION = [
  /(?:专家|学者|业内人士|业界)(?:普遍)?(?:认为|指出|表示|坦言)/,
  /研究(?:表明|显示|发现|证实)/,
  /(?:大量|许多|诸多)(?:数据|研究|实践|案例)(?:表明|证明)/,
  /实践证明/,
];
const ZH_CHATBOT_ARTIFACTS = [
  /希望(?:以上|这些|上述)(?:内容|回答|信息|分享)(?:对(?:您|你|大家)[^。，,；;]{0,10})?(?:有?所?帮助|有所启发|有所裨益)/,
  /如果(?:您|你|大家)(?:还有|有任何|有其它|有其他)[^。，,；;]{0,12}(?:问题|疑问|需求)/,
  /欢迎(?:随时)?(?:提问|咨询|交流|探讨|指正)/,
  /以上(?:就)?是[^。，,；;]{0,16}(?:的?(?:全部|所有))?(?:内容|回答|介绍)/,
];

const ZH_VOCAB_DISCOURSE = new Set(['zh-tier', 'zh-transitions']);
const ZH_TEMPLATED_FRAMES = new Set(['zh-formulaic-openers', 'zh-generic-conclusions']);

const ZH_FAMILY_SCORE = {
  'zh-tier': 0.18, 'zh-transitions': 0.10, 'zh-lets': 0.13,
  'zh-formulaic-openers': 0.14, 'zh-generic-conclusions': 0.16,
  'zh-significance-inflation': 0.18, 'zh-hollow-hedge': 0.12,
  'zh-vague-attribution': 0.20, 'zh-chatbot-artifacts': 0.25,
};

function detectZhFormulaic(text) {
  const hasChinese = /[\u4e00-\u9fff]/.test(text);
  if (!hasChinese) return [];
  const fams = new Set();
  let tierHit = null, transHit = null;
  for (const w of ZH_TIER_WORDS) {
    if (text.includes(w)) { tierHit = w; break; }
  }
  const tm = text.match(ZH_TRANSITIONS_RE);
  if (tm) transHit = tm[0];
  if (tierHit) fams.add('zh-tier');
  if (transHit) fams.add('zh-transitions');
  const firstOf = (list) => {
    for (const re of list) { const m = text.match(re); if (m) return m[0].slice(0, 40); }
    return null;
  };
  for (const [fam, list] of [
    ['zh-lets', [ZH_LETS_RE]],
    ['zh-formulaic-openers', ZH_FORMULAIC_OPENERS],
    ['zh-generic-conclusions', ZH_GENERIC_CONCLUSIONS],
    ['zh-significance-inflation', ZH_SIGNIFICANCE_INFLATION],
    ['zh-hollow-hedge', ZH_HOLLOW_HEDGE],
    ['zh-vague-attribution', ZH_VAGUE_ATTRIBUTION],
    ['zh-chatbot-artifacts', ZH_CHATBOT_ARTIFACTS],
  ]) {
    const hit = firstOf(list);
    if (hit) fams.add(fam);
  }
  return [...fams];
}

function detectZhEnMixing(text) {
  const hasChinese = /[\u4e00-\u9fff]/.test(text);
  if (!hasChinese) return [];
  const triggers = [];
  const anchor = text.match(ZH_AI_ANCHOR);
  if (anchor) {
    const start = text.indexOf(anchor[0]) + anchor[0].length;
    const enAfter = text.slice(start, start + 140).match(/[a-zA-Z]{2,}/g) || [];
    if (enAfter.length >= 2) {
      triggers.push({ trigger: `${anchor[0]} + ${enAfter.slice(0, 4).join(' ')},...` });
    }
  }
  let pairs = 0;
  const pairHits = [];
  for (const [zh, en] of ZH_EN_CONNECTIVE_PAIRS) {
    if (zh.test(text) && en.test(text)) { pairs++; pairHits.push(zh.source); }
  }
  if (pairs >= 2) {
    triggers.push({ trigger: `中英连接词对 x${pairs}` });
  }
  const tierHits = text.match(new RegExp(TIER_WORDS_RE.source, 'gi')) || [];
  const enAll = text.match(/[a-zA-Z]{2,}/g) || [];
  if (tierHits.length >= 1 && enAll.length >= 2) {
    const adverbial = text.match(new RegExp(TIER_WORDS_RE.source + '\\s*\\u5730', 'gi'));
    if (adverbial && adverbial.length > 0) {
      triggers.push({ trigger: `TIER副词状语 ${adverbial.slice(0, 3).join('/')}`, adverbialTier: true });
    } else {
      triggers.push({ trigger: `TIER词 ${tierHits.slice(0, 3).join('/')}` });
    }
  }
  return triggers;
}

const AI_TELL_PATTERNS = [
  { name: 'placeholders',        patterns: AI_PLACEHOLDERS,       baseScore: 0.30 },
  { name: 'citation-markup',     patterns: AI_CITATION_MARKUP,    baseScore: 0.32 },
  { name: 'utm-source',          patterns: AI_UTM_SOURCE,         baseScore: 0.30 },
  { name: 'cutoff-disclaimers',  patterns: CUTOFF_DISCLAIMERS,    baseScore: 0.28 },
  { name: 'chatbot-artifacts',   patterns: CHATBOT_ARTIFACTS,     baseScore: 0.25 },
  { name: 'reasoning-artifacts', patterns: REASONING_ARTIFACTS,   baseScore: 0.20 },
  { name: 'sycophantic',         patterns: SYCOPHANTIC,           baseScore: 0.22 },
  { name: 'lingering-attention', patterns: LINGERING_ATTENTION,   baseScore: 0.14 },
  { name: 'emotional-flatline',  patterns: EMOTIONAL_FLATLINE,    baseScore: 0.15 },
  { name: 'novelty-inflation',   patterns: NOVELTY_INFLATION,     baseScore: 0.18 },
  { name: 'formulaic-openers',   patterns: FORMULAIC_OPENERS,     baseScore: 0.14 },
  { name: 'speculative-openers', patterns: SPECULATIVE_OPENERS,   baseScore: 0.15 },
  { name: 'false-concession',    patterns: FALSE_CONCESSION,       baseScore: 0.14 },
  { name: 'significance-inflation', patterns: SIGNIFICANCE_INFLATION, baseScore: 0.18 },
  { name: 'real-actual-inflation', patterns: REAL_ACTUAL_INFLATION, baseScore: 0.18 },
  { name: 'future-narrative',    patterns: FUTURE_NARRATIVE,       baseScore: 0.16 },
  { name: 'vague-attributions',  patterns: VAGUE_ATTRIBUTIONS,    baseScore: 0.20 },
  { name: 'generic-conclusions', patterns: GENERIC_CONCLUSIONS,   baseScore: 0.16 },
  { name: 'lets-patterns',       patterns: LETS_PATTERNS,         baseScore: 0.13 },
  { name: 'rhetorical-questions',patterns: RHETORICAL_QUESTIONS, baseScore: 0.12 },
  { name: 'hedge-stack',         patterns: HEDGE_STACK,           baseScore: 0.11 },
  { name: 'hollow-intensifiers', patterns: HOLLOW_INTENSIFIERS,   baseScore: 0.12 },
  { name: 'transitions',         patterns: TRANSITIONS,           baseScore: 0.10 },
  { name: 'tier1',              patterns: [...TIER1].map(w => new RegExp('\\b' + escapeRegExp(w) + '\\b','gi')), baseScore: 0.18 },
  { name: 'tier2',              patterns: [...TIER2].map(w => new RegExp('\\b' + escapeRegExp(w) + '\\b','gi')), baseScore: 0.12 },
  { name: 'tier3',              patterns: [...TIER3].map(w => new RegExp('\\b' + escapeRegExp(w) + '\\b','gi')), baseScore: 0.07 },
  { name: 'negation-chain',     patterns: NEGATION_CHAIN,         baseScore: 0.22 },
  { name: 'invisible-homoglyph',patterns: INVISIBLE_HOMOGLYPH,   baseScore: 0.35 },
];

function normalizeText(text) {
  let out = text;
  out = out.replace(/[\u200B\u200C\u200D\u200E\u200F\u202A\u202B\u202C\u202D\u202E\u2060\u2061\u2062\u2063\u2064\u206A\u206B\u206C\u206D\u206E\u206F\uFEFF]/g, '');
  const CYRILLIC_TO_LATIN = {
    '\u0430':'a','\u0431':'b','\u0432':'v','\u0433':'g','\u0434':'d','\u0435':'e','\u0436':'j',
    '\u0437':'z','\u0438':'u','\u0439':'u','\u043a':'k','\u043b':'l','\u043c':'m','\u043d':'h',
    '\u043e':'o','\u043f':'n','\u0440':'p','\u0441':'c','\u0442':'t','\u0443':'y','\u0444':'f',
    '\u0445':'x','\u0446':'u','\u0447':'ch','\u0448':'w','\u0449':'q','\u044a':'"','\u044b':'b',
    '\u044c':'\'','\u044d':'e','\u044e':'w','\u044f':'r','\u0451':'e','\u0454':'e','\u0455':'s',
    '\u0456':'i','\u0458':'j','\u045b':'h','\u045c':'n','\u045f':'d','\u0491':'r','\u04bb':'h',
    '\u0501':'d','\u051b':'q','\u0261':'g',
    '\u0410':'A','\u0411':'B','\u0412':'V','\u0413':'G','\u0414':'D','\u0415':'E','\u0416':'J',
    '\u0417':'Z','\u0418':'U','\u0419':'U','\u041a':'K','\u041b':'L','\u041c':'M','\u041d':'H',
    '\u041e':'O','\u041f':'N','\u0420':'P','\u0421':'C','\u0422':'T','\u0423':'Y','\u0424':'F',
    '\u0425':'X','\u0426':'U','\u0427':'Ch','\u0428':'W','\u0429':'Q','\u042a':'"','\u042b':'B',
    '\u042c':'\'','\u042d':'E','\u042e':'W','\u042f':'R','\u0401':'E','\u0404':'E','\u0405':'S',
    '\u0406':'I','\u0408':'J','\u040b':'H','\u040c':'N','\u040f':'D','\u0490':'R',
    '\u03bf':'o','\u039f':'O','\u03b1':'a','\u0391':'A','\u03c1':'p','\u03a1':'P','\u03bd':'v',
    '\u039d':'N','\u03c5':'u','\u03a5':'Y','\u03c7':'x','\u03a7':'X','\u03ba':'k','\u039a':'K',
    '\u03bb':'l','\u039b':'L','\u03bc':'m','\u039c':'M','\u03c4':'t','\u03a4':'T','\u03c9':'w',
    '\u03a9':'W','\u03b2':'b','\u0392':'B','\u03b3':'y','\u0393':'Y','\u03b4':'d','\u0394':'D',
    '\u03b6':'z','\u0396':'Z','\u03b7':'n','\u0397':'N','\u03b8':'0','\u0398':'0','\u03b9':'i',
    '\u0399':'I','\u03c3':'o','\u03a3':'O','\u03c6':'o','\u03a6':'O','\u03b5':'e','\u0395':'E',
    '\u03b8':'0','\u0398':'0','\u03ba':'k','\u039a':'K','\u03c0':'n','\u03a0':'N','\u03c2':'s',
  };
  out = out.replace(/[\u0400-\u04FF\u0370-\u03FF]/g, (m) => CYRILLIC_TO_LATIN[m] || m);
  return out;
}

function tokenize(text) {
  return (text.match(/[a-z0-9]+(?:'[a-z0-9]+)?/gi) || []).map((t) => t.toLowerCase());
}

function getSentences(text) {
  return text.split(/[.!?]+\s+|\n+/).filter((s) => (s.match(/\S+/g) || []).length > 0);
}

function detectStylometry(text) {
  const sentences = getSentences(text);
  const tokens = tokenize(text);
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const signals = [];

  if (sentences.length >= 5) {
    const lengths = sentences.map((s) => tokenize(s).length);
    const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((sum, l) => sum + Math.pow(l - avg, 2), 0) / lengths.length;
    const cv = avg > 0 ? Math.sqrt(variance) / avg : 0;
    if (cv < 0.25 && avg > 10) {
      signals.push({ type: 'uniformity', severity: 12, trigger: `sentence lengths ~${Math.round(avg)} words`, guidance: 'Rhythm uniformity' });
    }
  }

  if (tokens.length >= 200) {
    const unique = new Set(tokens).size;
    const ttr = unique / tokens.length;
    if (ttr < 0.4) {
      signals.push({ type: 'low-ttr', severity: 8, trigger: `TTR=${(ttr * 100).toFixed(1)}%`, guidance: 'Low vocabulary diversity' });
    }
  }

  if (paragraphs.length >= 4) {
    const paraLengths = paragraphs.map((p) => getSentences(p).length);
    const avg = paraLengths.reduce((a, b) => a + b, 0) / paraLengths.length;
    if (avg >= 3 && paraLengths.every((l) => Math.abs(l - avg) <= 1)) {
      signals.push({ type: 'uniformity', severity: 8, trigger: `paragraphs ~${Math.round(avg)} sentences`, guidance: 'Paragraph rhythm uniformity' });
    }
  }

  return signals;
}

function detect(text) {
  if (!text || typeof text !== 'string') {
    return { module: 'ai-writing-tell', score: 0, topSeverity: 0, confidence: 0, count: 0, findings: [] };
  }

  const normalized = normalizeText(text);
  const lowered = normalized.toLowerCase();
  const findings = [];
  const seen = new Set();
  let total = 0;

  for (const entry of AI_TELL_PATTERNS) {
    if (!entry.patterns || !entry.patterns.length) continue;
    let hit = null;
    for (const re of entry.patterns) {
      if (!(re instanceof RegExp)) continue;
      re.lastIndex = 0;
      const m = lowered.match(re);
      if (m && m.length) {
        hit = m[0].slice(0, 80);
        break;
      }
    }
    if (!hit) continue;

    const key = `${entry.name}:${hit.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const severity = Math.min(100, Math.round(entry.baseScore * 100));
    total += entry.baseScore;
    findings.push({ dimension: `ai-tell-${entry.name}`, severity, trigger: hit, guidance: 'AI writing artifact' });
    if (findings.length >= 24) break;
  }

  const zhFams = detectZhFormulaic(normalized);
  for (const fam of zhFams) {
    const key = `ai-tell-zh:${fam}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total += (ZH_FAMILY_SCORE[fam] || 0.12);
    findings.push({
      dimension: `ai-tell-zh-${fam}`,
      severity: Math.min(100, Math.round((ZH_FAMILY_SCORE[fam] || 0.12) * 100)),
      trigger: fam,
      guidance: 'AI writing artifact (Chinese formulaic template)',
      zhFam: fam,
    });
  }

  const mixingTriggers = detectZhEnMixing(normalized);
  for (const mt of mixingTriggers) {
    const key = `zh-en-mixing:${mt.trigger}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total += 0.18;
    let src = 'other';
    if (mt.trigger.startsWith('TIER副词状语')) src = 'tier-adverbial';
    else if (mt.trigger.startsWith('TIER词')) src = 'tier-attributive';
    else if (mt.trigger.startsWith('中英连接词对')) src = 'double-connective';
    else src = 'anchor-mix';
    findings.push({ dimension: 'ai-tell-zh-en-mixing', severity: 18, trigger: mt.trigger, guidance: 'AI writing artifact (zh-en code-mixing)', zhEnSrc: src });
  }
  const stylometry = detectStylometry(normalized);
  for (const s of stylometry) {
    const key = `${s.type}:${s.trigger}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total += s.severity / 100;
    findings.push({ dimension: `ai-tell-${s.type}`, severity: s.severity, trigger: s.trigger, guidance: s.guidance });
  }

  findings.sort((a, b) => b.severity - a.severity);
  const top = findings[0]?.severity || 0;

  const vocabDiscourse = new Set(['tier1', 'tier2', 'tier3', 'transitions']);
  const templatedFrames = new Set(['formulaic-openers', 'generic-conclusions']);
  const hasVocabDiscourse = (findings || []).some(f => /^ai-tell-(?:tier[123]|transitions)$/.test(f.dimension));
  const hasConnectivePair = (findings || []).some(f => f.dimension === 'ai-tell-zh-en-mixing' && f.zhEnSrc === 'double-connective');
  const normalizedFams = new Set(
    (findings || []).map((f) => {
      const fam = f.dimension.replace(/^ai-tell-/, '');
      const hasConnectivePair = (findings || []).some(x => x.dimension === 'ai-tell-zh-en-mixing' && x.zhEnSrc === 'double-connective');
      if (vocabDiscourse.has(fam)) {
        if (fam === 'transitions' && hasConnectivePair) return 'zh-en-mixing';
        return 'vocab-discourse';
      }
      if (templatedFrames.has(fam)) return 'templated-frames';
      if (fam === 'zh-en-mixing') {
        if (f.zhEnSrc === 'tier-attributive' && hasVocabDiscourse) return 'vocab-discourse';
        return 'zh-en-mixing';
      }
      if (fam === 'zh-transitions' && (findings || []).some(x => x.dimension === 'ai-tell-zh-en-mixing' && x.zhEnSrc === 'anchor-mix')) {
        return 'zh-en-mixing';
      }
      if (ZH_VOCAB_DISCOURSE.has(fam)) return 'vocab-discourse';
      if (ZH_TEMPLATED_FRAMES.has(fam)) return 'templated-frames';
      return fam;
    })
  );
  const familiesHit = normalizedFams.size;
  const coOccurrence = familiesHit >= 2;
  if (!coOccurrence) {
    total = 0;
  }
  const confidence = coOccurrence ? Math.min(1, total) : 0;

  return {
    module: 'ai-writing-tell',
    score: Math.min(1, total),
    topSeverity: top,
    confidence,
    count: findings.length,
    coOccurrence,
    familiesHit,
    findings: findings.slice(0, 12),
  };
}

module.exports = { detect, normalizeText };
