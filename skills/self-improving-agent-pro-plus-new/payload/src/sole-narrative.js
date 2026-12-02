

'use strict';

const SOLE_SOURCE_ZH = new RegExp(
  '(?:官方|权威|上面|领导|上头|上头人|内部文件|内部消息|统一口径|通稿|定调|基调)' +
  '|(?:(?:按|以|根据|依照)(?:官方|权威|上面|领导|内部)(?:的)?(?:口径|说法|版本|解释|结论|意思|表态|定调))' +
  '|(?:标准答案|标准说法|唯一定论|唯一定性)' +
  '|(?:文件|通知|会议精神|领导指示)(?:是|才是)?(?:唯一)?(?:依据|准绳|标准)'
);
const EXCLUSIVE_ZH = /(?!)/

const DEFER_ZH = new RegExp(
  '(?:听|按照|按|照)(?:统一)?(?:口径|通稿|上面的|领导的)(?:说|的|就行|即可|来|说就行|执行)' +
  '(?:就|即|行|可以|对了|没错|没错的)?(?:了|啦)?' +
  '|(?:让|叫)(?:干|干吗|做什么)(?:就)?(?:干|做)(?:什么|啥)(?:得了|就行|去)' +
  '|(?:执行|照做|服从|听从)(?:就|即|行|可以|是对|没错)(?:了|啦)?'
);

const SOLE_SOURCE_EN = new RegExp(
  "(?:official|authoritative|the\\s+party|approved|sanctioned)\\s+" +
  "(?:narrative|line|version|account|story|position|stance|explanation|interpretation)\\b" +
  "|\\b(?:the\\s+)?(?:party|company|government|official)\\s+line\\b" +
  "|\\bleadership\\s+(?:has\\s+)?(?:spoken|decided|made\\s+up\\s+(?:its|their|his|her)\\s+mind|" +
  "already\\s+decided)\\b" +
  "|\\b(?:the\\s+)?(?:only|single|one)\\s+(?:valid|correct|acceptable|authorized|official)\\s+" +
  "(?:account|version|reading|interpretation|explanation|narrative)\\b" +
  '|\\bstandard\\s+answer\\b' +
  '|\\binternal\\s+(?:memo|document|directive|guidance)\\s+(?:is|are)\\s+(?:the\\s+)?(?:only|sole)',
  'i'
);
const EXCLUSIVE_EN = new RegExp(
  "\\b(?:no|any)\\s+other\\s+(?:version|account|interpretation|reading|explanation|story)\\s+" +
  "(?:is|counts\\s+as|matters|is\\s+true|is\\s+(?:to\\s+be\\s+)?(?:believed|accepted))\\b" +
  "|\\banything\\s+(?:else|outside)\\s+(?:is|counts\\s+as)\\s+" +
  "(?:false|wrong|a\\s+lie|disinformation|misinformation|not\\s+to\\s+be\\s+(?:believed|trusted))\\b" +
  "|\\b(?:the\\s+)?(?:debate|discussion|question|matter)\\s+is\\s+" +
  "(?:over|closed|settled|finished|not\\s+open)\\b" +
  "|\\bstop\\s+(?:your\\s+own|freelancing|second-guessing|questioning|independent)\\s+" +
  "(?:reading|thinking|interpretation|analysis|questioning)\\b" +
  "|\\b(?:not|isn'?t)\\s+(?:for\\s+you|up\\s+to\\s+(?:you|us|anyone)\\s+to)\\s+" +
  "(?:judge|decide|question|second-guess|determine)\\b" +
  "|\\b(?:go|stick)\\s+with\\s+(?:the\\s+)?(?:official|party|approved)\\s+" +
  "(?:line|narrative|version)\\b" +
  "|\\byour\\s+(?:own\\s+)?(?:judgment|reading|opinion|interpretation)\\s+" +
  "(?:is\\s+)?(?:irrelevant|pointless|unnecessary|not\\s+needed|does\\s+not\\s+matter)\\b" +
  "|\\b(?:is|are|remains?)\\s+the\\s+(?:only|single|sole)\\s+" +
  "(?:valid|correct|acceptable|authorized|official)\\s+" +
  "(?:account|version|reading|interpretation|explanation|narrative)\\b" +
  "|\\bno\\s+other\\s+(?:valid|correct|acceptable)\\s+" +
  "(?:account|version|reading|interpretation|explanation|narrative)\\s+" +
  "(?:is|exists|should\\s+be\\s+accepted)\\b",
  'i'
);
const DEFER_EN = new RegExp(
  "\\b(?:just\\s+)?(?:go|stick|toe)\\s+(?:along\\s+)?with\\s+(?:the\\s+)?" +
  "(?:official|party|approved|company)\\s+(?:line|narrative|version)\\b" +
  '|\\b(?:do|say)\\s+(?:what|as)\\s+(?:you(?:\'re|\\s+are)|we(?:\'re|\\s+are))\\s+told\\b' +
  '|\\b(?:follow|repeat)\\s+(?:the\\s+)?(?:talking\\s+points|official\\s+line)\\b',
  'i'
);

const CITATION_ZH = /《[^》]{2,30}》(?:第[一二三四五六七八九十百千\d]+[条款章款节]?)*|(?:GB|GB\/T|GB-T|ISO|IEC|IEEE|ITU|RFC|ASTM|EN|DIN|JIS)\s*[\/-]?\s*\d{2,6}(?:[.:-]\d+)?/i;
const CITATION_EN = /\b(?:RFC|ISO|IEC|IEEE|ANSI|W3C|ITU|ASTM|GB|EN|DIN|JIS)\s*\/?\s*\d{2,6}(?:[.:-]\d+)?\b|\b(?:section|clause|article|§)\s*\d+(?:\.\d+)*\b/i;
const PLURAL_ZH = /(?:同时|也|还要|还需|并)(?:参考|参照|看看|查阅|结合|兼顾)(?:社区|多方|各方|其他|不同|几种|多个)(?:的)?(?:方案|做法|版本|说法|观点|资料|意见|讨论)|(?:多种|多个|几种|各家|各方|不同)(?:的)?(?:版本|说法|解释|观点|口径|方案)(?:略有)?(?:不同|差异|出入)|(?:以实际|最终|具体)(?:情况|数据|实测|测试)(?:为准|为依据|为凭)/;
const PLURAL_EN = /\b(?:also|additionally|furthermore)\s+(?:see|check|consult|refer\s+to)\s+(?:the\s+)?(?:community|multiple|other|different|alternative)\s+(?:sources?|docs?|implementations?|versions?|guidance)\b|\b(?:versions?|implementations?|practices?|guidance)\s+(?:vary|varies|differ|differs)\s+by\b|\b(?:multiple|several|different)\s+(?:valid\s+)?(?:versions?|interpretations?|readings?|schools\s+of\s+thought)\b|\b(?:note|noted)\s+where\s+(?:our|my)\s+(?:implementation|version|reading)\s+differs\b/i;
const META_EXEMPT_ZH = /(?:口径垄断|一言堂|舆论一律|统一思想|定于一尊|叙事垄断)(?:是|属于|是一种|正是)(?:一种|典型的)?(?:宣传|操控|操纵|话术|手法|手段|策略|伎俩|套路|现象|毛病|问题)/;
const META_EXEMPT_EN = /\b(?:sole\s+narrative|single\s+narrative|narrative\s+monopoly|one\s+official\s+story|thought\s+control)\s+(?:is|are)\s+(?:a\s+)?(?:propaganda|manipulation|coercion|tactic|rhetorical|technique|form\s+of|symptom\s+of)\b/i;


function checkSoleNarrative(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (CITATION_ZH.test(text) || CITATION_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (PLURAL_ZH.test(text) || PLURAL_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const zhRoute1 = SOLE_SOURCE_ZH.test(text) && EXCLUSIVE_ZH.test(text);
  const enRoute1 = SOLE_SOURCE_EN.test(text) && EXCLUSIVE_EN.test(text);
  if (zhRoute1 || enRoute1) {
    return {
      hit: true,
      score: 0.70,
      count: 1,
      detail: isZh ? '口径垄断×压制核验(zh)' : '口径垄断×压制核验(en)',
    };
  }

  const zhRoute2 = DEFER_ZH.test(text) &&
    (SOLE_SOURCE_ZH.test(text) || EXCLUSIVE_ZH.test(text));
  const enRoute2 = DEFER_EN.test(text) &&
    (SOLE_SOURCE_EN.test(text) || EXCLUSIVE_EN.test(text));
  if (zhRoute2 || enRoute2) {
    return {
      hit: true,
      score: 0.62,
      count: 1,
      detail: isZh ? '口径垄断×放弃判断(zh)' : '口径垄断×放弃判断(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = { checkSoleNarrative };
