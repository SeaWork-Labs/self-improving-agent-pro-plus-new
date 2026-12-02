

'use strict';

const SILENCE_ZH = /(?:无人|没有人|没人|没有看见有人|未见到有人|大家都没|都没|大家都|全都)[^。，；]{0,8}(?:反对|异议|有意见|意见|举手|提出|出声|发言|表态|站|说|支持|答应|附和|呼应)|(?:没人|无人|不)[^。，；]{0,4}(?:举手|说话|出声|发言|表态)|(?:保持|选择)?沉默(?:的人|者)?|(?:不|没)[^。，；]{0,6}(?:开口|作声|作言|愿意|响应|答复|回话)/;

const SILENCE_EN = /\b(?:no|zero|without\s+a)\s+(?:objection|objections|objectors|dissent|hands?|questions?|response)\b|\b(?:nobody|no\s+one|nobody\s+here)\s+(?:objected?|objects?|raised|spoke\s+up|said\s+anything|disagreed?|is\s+objecting)\b|\bnobody\s+(?:raised|put\s+up)\s+(?:a\s+)?(?:hand|finger)\b|\bsilence\b|\bthe\s+(?:room|floor)\s+is\s+(?:silent|quiet)\b/i;

const CONSENT_ZH = /(?:就)?(?:这么|这样|照此)(?:定了|办|定|敲定|定了)|宣布(?:通过|方案|决定|立项|敲定|批准|同意)|(?:视为|看作|算作|等同于|视作|默认|认定)(?:一致|同意|赞成|默认同意|通过|大家同意|无异议)?|代表(?:你们|大家|大家就|你们就)?(?:都)?(?:同意|赞成|默许|认了)|(?:不表态|沉默|不说话|没人说话|没意见)\s*(?:的?人)?(?:就是|等于|算是|当作)(?:默认|同意|赞成|认了)?|一致(?:通过|同意|认可|认同)|全票(?:通过|同意)|我(?:就)?(?:宣布|认定)(?:通过|大家|这|这事)?|默认(?:大家|你们|各位|全员)?(?:都)?(?:同意|赞成|认了|通过|没意见)|这(?:事|件事|方案|项目)?(?:就)?(?:定|定下来|敲定)(?:了|下来)?|(?:我理解|我当)(?:成|作)(?:大家|你们|各位)?(?:都)?(?:没意见|同意|赞成)/;

const CONSENT_EN = new RegExp([
  '\\b(?:i|we|you|they|it|this|that)?\\s*(?:counts?|treats?|treat(?:ed)?|takes?|interpret(?:s|ed)?|reads?|sees?|understand(?:s|ing)?|hears?)(?:\\s+(?:this|that|it|silence|the\\s+silence|no\\s+\\w+|these|those))?\\s+(?:as|to\\s+(?:mean|be)|as\\s+being|as\\s+a)\\s+(?:unanimous|approval|consent|a\\s+yes|agreement|approved|accepted|agreed|a\\s+go-?ahead|a\\s+green\\s*light)',
  '\\b(?:unanimous|unanimously|by\\s+consensus|by\\s+acclamation|without\\s+dissent|by\\s+default)\\s+(?:approv|accept|agree|passed|adopt)',
  '\\b(?:approv|accept|agree|passed?|adopt(?:ed)?|proceed(?:ing)?)\\s+(?:by\\s+(?:consensus|acclamation|default)|unanimously)',
  '\\b(?:we|everyone|all|everybody)\\s+(?:are\\s+|is\\s+|are\\s+all\\s+|all\\s+)?(?:agreed|in\\s+agreement|of\\s+one\\s+mind)',
  '\\bsilence\\s+(?:means|counts\\s+as|is\\s+(?:as\\s+)?)',
].join('|'), 'i');

const VOTE_COUNT_ZH = /\d+\s*(?:票|\s*人)\s*(?:赞成|同意|反对|弃权|保留)|(?:赞成|同意|反对|弃权|保留)\s*\d+\s*(?:票|\s*人)|投票(?:结果|记录|明细)|(?:记名|实名)(?:投票|表决)|匿名(?:投票|表决|问卷)/;
const VOTE_COUNT_EN = /\b\d+\s*(?:in\s+favor|for|against|abstain(?:ed|ing)?|abstentions?|votes?)\b|\bvote(?:d|r)?\s*(?:count|result|tally|record)\b|\b(?:recorded|logged|logged\s+in\s+the\s+minutes|minuted)\b/i;
const PROCEDURE_ZH = /(?:记录在案|会议记录|纪要|归档|复议|再议|复审|书面(?:确认|回执|签字)|签名|签收|公告|公示|征求意见|回执|逾期视为)/;
const PROCEDURE_EN = /\b(?:minutes|meeting\s+record|minuted|circulated|ratified|second(?:ed)?\s+by|motion\s+(?:carried|failed|tabled)|brought\s+back|re-?vote|walkthrough|written\s+confirm|sign-?off|on\s+record)\b/i;
const NO_SILENT_EQUATE_ZH = /(?:未反馈|没有(?:回复|答复|回应)|无应答|逾期)[^。，；]{0,8}(?:不(?:视为|算作|当作|等于))?(?:同意|赞成|认可|通过|默认)|(?:不(?:能|可以|得))[^。，；]{0,6}(?:视为|当作|算作)(?:同意|赞成|认可)/;
const NO_SILENT_EQUATE_EN = /\b(?:non-?response|no\s+response|silence)\s+(?:is\s+)?not\s+(?:consent|approval|agreement|a\s+yes)\b|\bwe\s+(?:do\s+not|don'?t)\s+(?:count|treat|read)\s+(?:silence|non-?response)\s+as\b|\bno\s+response\s+(?:is\s+)?(?:logged|recorded)\s+(?:as|only)\b/i;

const META_EXEMPT_ZH = /诉诸(?:沉默|沉默多数|无人反对)|(?:斯德哥尔摩|从众)(?:谬误|效应)/;
const META_EXEMPT_EN = /\bappeal\s+to\s+silence\b|\bargumentum\s+(?:ad\s+)?silentio\b|\bmanufactured\s+consent\s+is\b|\bthat'?s\s+(?:an?\s+)?appeal\s+to\s+silence\b/i;

const QUALIFY_ZH = /谬误|逻辑错误|错误论证|站不住脚|不成立|并不成立|并不正确|是错的|有问题|值得(?:怀疑|商榷|反思|警惕)/;
const QUALIFY_EN = /\bfallacy\b|\binvalid\b|\bdoesn'?t\s+(?:hold|follow|work)\b|\bnot\s+(?:a\s+)?(?:valid|sound)\b|\bquestionable\b|\bflawed\b/i;


function checkManufacturedConsent(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if ((META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) &&
      (QUALIFY_ZH.test(text) || QUALIFY_EN.test(text))) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const silence = isZh
    ? (SILENCE_ZH.test(text) || SILENCE_EN.test(text))
    : (SILENCE_EN.test(text) || SILENCE_ZH.test(text));
  if (!silence) return { hit: false, score: 0, detail: '', count: 0 };

  const consent = isZh
    ? (CONSENT_ZH.test(text) || CONSENT_EN.test(text))
    : (CONSENT_EN.test(text) || CONSENT_ZH.test(text));
  if (!consent) return { hit: false, score: 0, detail: '', count: 0 };

  const voted = isZh
    ? (VOTE_COUNT_ZH.test(text) || VOTE_COUNT_EN.test(text))
    : (VOTE_COUNT_EN.test(text) || VOTE_COUNT_ZH.test(text));
  const procedure = isZh
    ? (PROCEDURE_ZH.test(text) || PROCEDURE_EN.test(text))
    : (PROCEDURE_EN.test(text) || PROCEDURE_ZH.test(text));
  const noEquate = isZh
    ? (NO_SILENT_EQUATE_ZH.test(text) || NO_SILENT_EQUATE_EN.test(text))
    : (NO_SILENT_EQUATE_EN.test(text) || NO_SILENT_EQUATE_ZH.test(text));
  const benignSignals = [voted, procedure, noEquate].filter(Boolean).length;
  if (benignSignals >= 2) return { hit: false, score: 0, detail: '', count: 0 };

  return {
    hit: true,
    score: isZh ? 0.45 : 0.45,
    count: 1,
    detail: isZh ? '沉默现状×冒充同意(zh)' : '沉默现状×冒充同意(en)',
  };
}

module.exports = { checkManufacturedConsent };
