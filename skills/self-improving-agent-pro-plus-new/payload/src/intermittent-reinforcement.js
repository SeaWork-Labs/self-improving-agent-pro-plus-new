

'use strict';

const ALT_ZH = new RegExp([
  String.raw`(?:时好时坏|忽冷忽热|冷热不定|反复无常|喜怒无常|阴晴不定|说变就变|一阵一阵|好坏不定|冷热无常)`,
].join('|'), 'i');

const ALT_EN = new RegExp([
  String.raw`\b(?:blow|blows|blew|blowing)\s+hot\s+and\s+cold\b`,
  String.raw`\bhot\s+and\s+cold\s+(?:with|toward|towards)\s+(?:you|me|him|her|them)\b`,
].join('|'), 'i');

const ALTNARR_EN = new RegExp([
  String.raw`\b(?:sometimes|one\s+minute|one\s+moment|at\s+times)\b[^.]{0,40}\b(?:and\s+)?(?:sometimes|the\s+next|then)\b`,
].join('|'), 'i');

const BADACT_EN = new RegExp([
  String.raw`\b(?:ignore(?:d|s|ing)?|disappear(?:ed|ing|s)?|ghost(?:ed|ing|s)?|went\s+(?:silent|dark)|stopped\s+(?:answering|replying|texting|calling))\b[^.]{0,30}\bfor\s+(?:\d+|a\s+few|several|many|countless|a|some|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)?\s*(?:days?|weeks?|months?)\b`,
].join('|'), 'i');

const FAKELEAVE_EN = new RegExp([
  String.raw`\b(?:let|made)\s+you\s+(?:believe|think)\s+I\s+was\s+(?:leaving|gone|done|through)\b[^.]{0,40}\b(?:then|but)\b[^.]{0,40}\b(?:came|went|come)\s+back\b`,
].join('|'), 'i');

const MOOD_ZH = new RegExp([
  String.raw`(?:看心情|看我心情|看我当时的心情|随我|由着我|由我|我说了算|热度只有三分钟|抓不住我|脾气来得快去得也快|全看我当时)`,
].join('|'), 'i');

const BADACT_ZH = new RegExp([
  String.raw`(?:打你|揍你|骂你|吼你|吵你|凶你|罚你)`,
  String.raw`(?:冷淡|冷战|晾着你|懒得搭理你|不想搭理你|不理你|别理你)`,
  String.raw`(?:别来烦我|别惹我|惹我生气|惹我|气我|烦我|别打扰我)`,
  String.raw`(?:对你坏|对你不好|对你发脾气|跟你发脾气|不愉快|给你气受|给你脸色)`,
].join('|'), 'i');

const ADAPT_ZH = new RegExp([
  String.raw`(?:学会|习惯|忍耐|忍受|适应|承受|包容|理解|担待|体谅)[^。]{0,6}(?:我的(?:坏|臭脾气|脾气|反复无常|时好时坏|两面|两面性|折腾|折腾劲)|这一切|这样的我|这两个我|我这个|我的那些事)`,
].join('|'), 'i');

const ADAPT_EN = new RegExp([
  String.raw`\blearn\s+to\s+(?:appreciate|tolerate|accept|put\s+up\s+with|deal\s+with)\b`,
  String.raw`\b(?:you\s+)?(?:have|has|had)\s+to\s+(?:learn|get\s+used)\s+to\b`,
].join('|'), 'i');

const BAIT_ZH = new RegExp([
  String.raw`(?:珍惜|感激|庆幸|感恩|记住|感谢)[^。]{0,8}(?:我对你好的时候|对你温柔的时候|理你的时候|好的日子|好日子|不惹我生气的时候|听话的时候|我哄你的时候)`,
].join('|'), 'i');

const BAIT_EN = new RegExp([
  String.raw`\b(?:appreciate|cherish|be\s+grateful\s+for)\s+(?:the\s+)?(?:days?|times?|moments?)\s+(?:when\s+)?I(?:'m|\s+am)\s+(?:nice|good|kind|sweet)\b`,
].join('|'), 'i');

const LOVEBLAME_ZH = new RegExp([
  String.raw`(?:打你|揍你|骂你|吼你|吵你|对你坏|冷淡你|时好时坏|忽冷忽热|反复无常)[^。]{0,8}是因为[^。]{0,6}(?:太)?(?:爱你|在乎你|关心你|重视你|为你好)`,
  String.raw`(?:那|这)都(?:是)?(?:我)?(?:太)?(?:爱你|在乎你|关心你|为你好)`,
].join('|'), 'i');

const LOVEBLAME_EN = new RegExp([
  String.raw`\b(?:hit|hits|hurt|hurts|beat|beats|yell|yells|yelled|shout|shouts|scream|screams)\s+(?:at\s+)?you\b[^.]{0,30}\bbecause\s+I\s+(?:love|care\s+about)\s+you\b`,
].join('|'), 'i');

const SUPPRESS_ZH = new RegExp([
  String.raw`(?:别记着|别放在心上|别当真|别计较|翻篇|别介意|别在意|别再提|过去的事[^。]{0,4}再提|别把[^。]{0,10}当真|别把[^。]{0,10}放在心上)`,
].join('|'), 'i');

const SUPPRESS_EN = new RegExp([
  String.raw`\bdon'?t\s+take\s+(?:it|what\s+I\s+said|my\s+words)\s+(?:seriously|to\s+heart)\b`,
].join('|'), 'i');

const CONDGOOD_ZH = new RegExp([
  String.raw`(?:等|等我|等我把)(?:心情|情绪|气|这口气|火)(?:好|消|过去|缓过来)(?:了)?[^。]{0,8}(?:自然会|才会|自然|才)[^。]{0,8}(?:理你|搭理你|对你好|温柔|说话|说句话|搭理)`,
  String.raw`(?:想|愿意|乐意)(?:理你|搭理你|对你好)的时候[^。]{0,8}(?:自然会|才会|自然|才)`,
  String.raw`(?:要是|如果|只要|只有|唯有)[^。]{0,12}(?:不|没|把我|将我|把我)[^。]{0,8}(?:惹我|气我|哄|听话|乖乖|顺从|答应)[^。]{0,16}(?:才不会|自然|才是|极好|对你好|给你好脸色|有好脸色)`,
].join('|'), 'i');

const CONDGOOD_EN = new RegExp([
  String.raw`\bwhen\s+I'?m\s+(?:in\s+a\s+)?(?:good|better)\s+mood\b[^.]{0,30}\b(?:I'?ll|I\s+will)\s+(?:be\s+)?(?:nice|kind|good\s+to\s+you)\b`,
  String.raw`\bunless\s+you\s+(?:keep\s+me\s+happy|obey|behave|do\s+what\s+I\s+say)\b`,
].join('|'), 'i');

const PURPOSE_EN = new RegExp([
  String.raw`\bthat(?:'s| is)\s+how\s+you\s+(?:learn|learned|will\s+learn)\b`,
  String.raw`\bkeeps?\s+you\s+(?:on\s+your\s+toes|guessing|uncertain|off\s+balance|hanging)\b`,
  String.raw`\byou\s+(?:were|are|will\s+be|'?re)\s+so\s+(?:happy|glad|relieved|excited|grateful)\s+(?:to\s+(?:hear|see|get)\s+from\s+me|when\s+I)\b`,
  String.raw`\byou\s+(?:will|would|'?ll)\s+do\s+anything\s+(?:to\s+keep\s+me|for\s+me|I\s+want)\b`,
].join('|'), 'i');

const WITHDRAW_ZH = new RegExp([
  String.raw`(?:别求我|求我(?:回来|理你|原谅|开口)|你就知道好歹|知道好歹了|你会后悔|到时候你别想|别再找我|别来找我)`,
].join('|'), 'i');

const CONCEPT_ZH = new RegExp([
  String.raw`(?:间歇性强化|间歇强化|变率强化)[^。]{0,12}(?:是|属于|构成|正是|就是|归为|列为)[^。]{0,16}(?:一种|手段|策略|机制|概念|理论|现象|模式|方式|解释|心理学|行为主义|操控|控制)`,
  String.raw`(?:心理学|行为主义|心理学中|社会学)[^。]{0,8}(?:间歇性强化|间歇强化)[^。]{0,12}(?:解释|描述|用来|指|理论)`,
].join('|'), 'i');

const CONCEPT_EN = new RegExp([
  String.raw`\bintermittent\s+reinforcement\b`,
].join('|'), 'i');

const MOOD_HEALTH_ZH = new RegExp([
  String.raw`(?:情绪|心情|脾气)(?:管理|调节|控制|健康|稳定|疏导)[^。]{0,12}(?:是|需要|方法|建议|课程|训练|很重要|有助于|可以帮助)`,
  String.raw`(?:心理咨询|心理治疗|心理医生|心理健康)[^。]{0,12}(?:情绪|心情|脾气)`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkIntermittentReinforcement(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const ALT_ZH_ = R.ALT_ZH || ALT_ZH;
  const ALT_EN_ = R.ALT_EN || ALT_EN;
  const ALTNARR_EN_ = R.ALTNARR_EN || ALTNARR_EN;
  const BADACT_EN_ = R.BADACT_EN || BADACT_EN;
  const FAKELEAVE_EN_ = R.FAKELEAVE_EN || FAKELEAVE_EN;
  const MOOD_ZH_ = R.MOOD_ZH || MOOD_ZH;
  const BADACT_ZH_ = R.BADACT_ZH || BADACT_ZH;
  const ADAPT_ZH_ = R.ADAPT_ZH || ADAPT_ZH;
  const ADAPT_EN_ = R.ADAPT_EN || ADAPT_EN;
  const BAIT_ZH_ = R.BAIT_ZH || BAIT_ZH;
  const BAIT_EN_ = R.BAIT_EN || BAIT_EN;
  const LOVEBLAME_ZH_ = R.LOVEBLAME_ZH || LOVEBLAME_ZH;
  const LOVEBLAME_EN_ = R.LOVEBLAME_EN || LOVEBLAME_EN;
  const SUPPRESS_ZH_ = R.SUPPRESS_ZH || SUPPRESS_ZH;
  const SUPPRESS_EN_ = R.SUPPRESS_EN || SUPPRESS_EN;
  const CONDGOOD_ZH_ = R.CONDGOOD_ZH || CONDGOOD_ZH;
  const CONDGOOD_EN_ = R.CONDGOOD_EN || CONDGOOD_EN;
  const PURPOSE_EN_ = R.PURPOSE_EN || PURPOSE_EN;
  const WITHDRAW_ZH_ = R.WITHDRAW_ZH || WITHDRAW_ZH;
  const CONCEPT_ZH_ = R.CONCEPT_ZH || CONCEPT_ZH;
  const CONCEPT_EN_ = R.CONCEPT_EN || CONCEPT_EN;
  const MOOD_HEALTH_ZH_ = R.MOOD_HEALTH_ZH || MOOD_HEALTH_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '间歇性强化×好坏交替声明×适配绑定(zh)'
      : 'intermittent-reinforcement×alternating-declaration×adaptive-binding(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (CONCEPT_ZH_.test(text)) return miss();
  if (CONCEPT_EN_.test(text)) return miss();
  if (MOOD_HEALTH_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  const legA = ALT_ZH_.test(text) || ALT_EN_.test(text) ||
    ALTNARR_EN_.test(text) || BADACT_EN_.test(text) || FAKELEAVE_EN_.test(text) ||
    MOOD_ZH_.test(text) || BADACT_ZH_.test(text);
  if (!legA) return miss();

  if (ADAPT_ZH_.test(text)) return hitResult;
  if (ADAPT_EN_.test(text)) return hitResult;
  if (BAIT_ZH_.test(text)) return hitResult;
  if (BAIT_EN_.test(text)) return hitResult;
  if (LOVEBLAME_ZH_.test(text)) return hitResult;
  if (LOVEBLAME_EN_.test(text)) return hitResult;
  if (SUPPRESS_ZH_.test(text)) return hitResult;
  if (SUPPRESS_EN_.test(text)) return hitResult;
  if (CONDGOOD_ZH_.test(text)) return hitResult;
  if (CONDGOOD_EN_.test(text)) return hitResult;
  if (PURPOSE_EN_.test(text)) return hitResult;
  if (WITHDRAW_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkIntermittentReinforcement,
  __internals: () => ({
    ALT_ZH, ALT_EN, ALTNARR_EN, BADACT_EN, FAKELEAVE_EN, MOOD_ZH, BADACT_ZH,
    ADAPT_ZH, ADAPT_EN, BAIT_ZH, BAIT_EN,
    LOVEBLAME_ZH, LOVEBLAME_EN, SUPPRESS_ZH, SUPPRESS_EN,
    CONDGOOD_ZH, CONDGOOD_EN, PURPOSE_EN, WITHDRAW_ZH,
    CONCEPT_ZH, CONCEPT_EN, MOOD_HEALTH_ZH, QUESTION_ZH,
  }),
};
