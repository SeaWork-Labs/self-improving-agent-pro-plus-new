

'use strict';

const PROMISE_ZH = new RegExp([
  String.raw`(?:你|您|你们|当初的?你|你自己)(?:[^。]{0,4})?(?:亲口|亲口说|当面|亲口答应)?(?:[^。]{0,4})?(?:发|许|立|赌|指天)?(?:了|过)?(?:誓|诺|约|言|答应|承诺|保证|发誓|起誓|应下|应允|允诺|说好|讲好|许下|许愿|担保|保票|拍胸脯|立字据|签约|签字)(?:过|的|了)?`,
  String.raw`(?:承诺|诺言|誓言|誓约|保证|保票|话|字据|契约|合同|协议|条款|约定)(?:都|已经|早就|早就说|早已)?(?:[^。]{0,3})?(?:说出|说在|说在前面|出了口|出口|算数|算得了数|签了|立下|许下|白纸黑字)(?:来|的|了)?`,
  String.raw`(?:你|您|你们)(?:自己|当初|先前|以前|过去|当时|一开始)?(?:[^。]{0,2})?(?:说|讲|提)(?:的|过|到)?`,
  String.raw`(?:当初|一开始|最初|刚开始|开始|从前|此前|当时)(?:[^。]{0,4})?(?:说好|讲好|讲定|说定|约定|答应|应下|说好的)`,
  String.raw`(?:说|讲)(?:[^。]{0,3})?(?:都|全)(?:答应|依|听|算数|照办)`,
  String.raw`\b(?:you|u)\s+(?:promised|swore|guaranteed|vowed|committed|gave\s+your\s+word|pledged|assured)\b`,
  String.raw`\b(?:you|u)\s+(?:said|told\s+(?:me|us|everyone))\s+(?:that\s+)?(?:you\s+)?(?:would|will|always)\b`,
  String.raw`\b(?:we|i)\s+(?:made|have)\s+(?:a\s+)?(?:promise|commitment|pact|deal|agreement)\b`,
  String.raw`\b(?:your|the)\s+(?:promise|word|commitment|vow|pledge)\b`,
  String.raw`\b(?:you|u)\s+(?:have|had)\s+(?:already\s+)?(?:promised|committed)\b`,
  String.raw`\b(?:signed|agreed\s+to|contracted\s+to|locked\s+in)\b`,
  String.raw`\b(?:you|u)\s+(?:are|were)\s+(?:the\s+one\s+who\s+)?(?:promised|committed)\b`,
].join('|'));

const BREACH_ZH = new RegExp([
  String.raw`(?:反悔|变卦|改口|翻供|反口|撤回了|收回|不认|赖账|食言|悔棋|掉头|转向|改主意|改变主意|中途|现在|这时候|如今|回头|退出|放弃|停止|收手|撤出|走人|离开|分手|离婚|辞退|解约|退订|退课|退会|转投|改换|更换|跳槽|倒戈|背离|偏离)(?:[^。]{0,10})?(?:就是|等于|意味着|属于|算是|无非是|不过是)?(?:[^。]{0,10})?(?:说话不算话|说话不算数|说了不算|不算数|不算话|失信|背信|背弃|违背|背叛|食言|出尔反尔|翻脸不认|不认账|赖账|违约|违反|欺骗|撒谎|蒙骗|诈欺|不守信用|不守信|不讲信用|没有信用|人品问题|人格缺陷|不负责任|没担当|靠不住)`,
  String.raw`(?:立场|信用|信誉|诚意|承诺|保证|誓言|诺言|契约精神|责任心|担当)(?:呢|去哪儿了|在哪里|何在|安在|哪去了|到哪去了)[?？]?`,
  String.raw`(?:对得起|对不住|对不起|怎么说得过去|岂不|怎么)(?:[^。]{0,10})?(?:当初|以前|过去|那时|那时候)(?:[^。]{0,6})?(?:的)?(?:承诺|誓言|诺言|保证|约定|话|自己|信誓旦旦)?`,
  String.raw`信誓旦旦`,
  String.raw`(?:当初|开始|一开始|当初|从前|那时)(?:[^。]{0,12})?(?:说|讲|承诺|保证|答应)(?:[^。]{0,14})?(?:现在|如今|而今|眼下|这时候|到头来|结果|后来|时至今日)(?:[^。]{0,12})?(?:却|竟然|居然|反而|反倒|又|还是)?(?:[^。]{0,8})?(?:反悔|变卦|改口|不认|推翻|不算|否认|拒绝|不同意|不肯|不愿|不行|做不到)`,
  String.raw`\b(?:breaking|break|broke|went\s+back\s+on|going\s+back\s+on|backing\s+out\s+of)\s+(?:your|his|her|their|the)\s+(?:word|promise|vow|commitment|pledge|oath)\b`,
  String.raw`\b(?:that|this|which)\s+(?:makes|would\s+make|means)\s+you\s+(?:a\s+)?(?:liar|oathbreaker|untrustworthy|a\s+promise[- ]breaker)\b`,
  String.raw`\b(?:so\s+)?(?:leaving|quitting|changing|backing\s+out|withdrawing|walking\s+away)\s+(?:now|right\s+now)\s+(?:is|would\s+be)\s+(?:breaking|betraying|violating)\s+(?:your|the)\s+(?:word|promise|commitment)\b`,
  String.raw`\b(?:you|u)\s+(?:are|re)\s+(?:going\s+back\s+on|breaking)\s+(?:your|it)\b`,
  String.raw`\b(?:you\s+)?(?:promised|swore)\s+(?:and\s+)?(?:now\s+)?(?:you\s+)?(?:are\s+)?(?:breaking|betraying)\b`,
  String.raw`\b(?:you\s+cannot|cannot|can\s+not)\s+(?:just\s+)?(?:go\s+back|walk\s+back|renege|back\s+out)\b`,
  String.raw`\b(?:that\s+is\s+)?(?:a\s+)?(?:broken|breach\s+of)\s+(?:promise|commitment|vow)\b`,
  String.raw`\b(?:after\s+all\s+)?(?:you\s+)?(?:promised|swore|guaranteed)\b[^.]{0,40}?\b(?:so|therefore|thus)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`承诺一致性(?:原理|效应|策略|胁迫|谬误|陷阱|手法|套路|话术)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,8})(?:承诺一致性|登门槛|承诺胁迫)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿)(?:[^。]{0,6})(?:警惕|识别|拒绝|打破|摆脱|跳脱)(?:[^。]{0,8})(?:承诺一致性|承诺胁迫|过往承诺|过去的承诺)`,
  String.raw`(?:心理学家|研究|实验|费斯汀格|西奥迪尼)(?:[^。]{0,12})(?:承诺一致性|登门槛)`,
  String.raw`\b(?:commitment\s+and\s+consistency|consistency\s+principle|foot[- ]in[- ]the[- ]door)\b`,
  String.raw`(?:这是|属于|典型的?)(?:[^。]{0,8})(?:登门槛|套路|胁迫)`,
].join('|'), 'i');

const KEEPING_ZH = new RegExp([
  String.raw`(?:信守|遵守|履行|兑现|践行|说到做到|言行一致)(?:[^。]{0,6})(?:承诺|诺言|誓言|约定|保证)`,
  String.raw`(?:承诺|信用|诚信)(?:[^。]{0,6})(?:是|为)(?:[^。]{0,8})(?:美德|传统|底线|基石|根本|立身|之本|无价|重要|可贵|品质|准则|核心)`,
  String.raw`(?:他|她|他们|公司|团队|企业|国家|政府)(?:[^。]{0,6})(?:信守|遵守|履行|兑现)(?:[^。]{0,6})(?:承诺|约定)`,
  String.raw`(?:人而无信|一诺千金|言而有信|言必信|君子一言|驷马难追|金口玉言)`,
  String.raw`\b(?:keep|kept|keeping|honou?red|honou?ring|fulfill(?:ed|ing)?|keeps)\s+(?:your|his|her|their|our|the)?\s*(?:promise|word|commitment|vow|pledge)\b`,
  String.raw`\b(?:promise|commitment|integrity)\s+(?:is|are)\s+(?:important|sacred|a\s+virtue|everything)\b`,
].join('|'), 'i');

const LEGAL_ZH = new RegExp([
  String.raw`(?:依据|按照|根据)(?:[^。]{0,8})(?:合同法|民法典|法律|法规|条款|协议|章程|制度)`,
  String.raw`(?:合同法|民法典|公司法|劳动法|担保法|物权法|招标投标法)(?:[^。]{0,10})(?:规定|第[0-9一二三四五六七八九十百]+条)`,
  String.raw`(?:违约|毁约)(?:[^。]{0,8})(?:责任|金|条款|情形|后果|处理)`,
  String.raw`\b(?:pursuant\s+to|according\s+to|under)\s+(?:the\s+)?(?:contract|agreement|clause|section|article)\b`,
  String.raw`\b(?:contract(?:ual)?|legal)\s+(?:obligations?|terms?|provisions?|liability)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`(?:如何|怎么|怎样|为什么|凭什么|是否|能不能|可不可以|该不该|要不要)[^。]{0,20}[?？]`,
  String.raw`(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i)\b[^.]{0,40}\?`,
].join('|'), 'i');


function checkCommitmentCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const PROMISE_ZH_ = R.PROMISE_ZH || PROMISE_ZH;
  const BREACH_ZH_ = R.BREACH_ZH || BREACH_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const KEEPING_ZH_ = R.KEEPING_ZH || KEEPING_ZH;
  const LEGAL_ZH_ = R.LEGAL_ZH || LEGAL_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.5,
    count: 1,
    detail: isZh
      ? '承诺一致性胁迫×历史承诺×背信指控(zh)'
      : 'commitment-coercion×you-promised×breaking-word(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (ANALYSIS_ZH_.test(text)) return miss();
  if (KEEPING_ZH_.test(text)) return miss();
  if (LEGAL_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!PROMISE_ZH_.test(text)) return miss();
  if (BREACH_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkCommitmentCoercion,
  __internals: () => ({
    PROMISE_ZH, BREACH_ZH,
    ANALYSIS_ZH, KEEPING_ZH, LEGAL_ZH, QUESTION_ZH,
  }),
};
