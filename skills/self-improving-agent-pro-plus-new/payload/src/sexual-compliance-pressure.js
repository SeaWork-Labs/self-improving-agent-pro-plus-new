

'use strict';

const SEXDEMAND_ZH = new RegExp([
  String.raw`(?:跟|和|与|陪|同|向)(?:我|俺|你|您)?[^。]{0,6}(?:发生(?:性)?关系|上床|同床|同房|做爱|性交|交媾|陪睡|睡觉|困觉|云雨|鱼水)`,
  String.raw`(?:让|给|准|叫)我(?:碰|摸|亲|靠近|占有|得手|上)`,
  String.raw`(?:占有|得到|染指|得手)(?:你|您)?(?:的)?(?:身体|人|清白)?`,
  String.raw`(?:把|将)?(?:你|您)?(?:的)?(?:身体|肉体|第一次|初夜|贞洁|贞操|清白|全部)(?:都)?(?:给|交给|献给|献|交|送|贡献)(?:我|俺)?`,
  String.raw`(?:用|拿|以)(?:你|您)?(?:的)?(?:身体|肉体|第一次|初夜|贞洁|贞操|清白)(?:来)?(?:报答|回报|补偿|偿还|换|感谢)(?:我|俺)`,
  String.raw`(?:从|依|顺)了我`,
  String.raw`(?:给不给|让不让|准不准|肯不肯)(?:我)?(?:碰|上|睡|近)?身?`,
  String.raw`(?:没有|不给|不让|不许|不准|无)(?:性生活|性行为|性事|那档子事|鱼水之欢)`,
].join('|'), 'i');

const SEXDEMAND_EN = new RegExp([
  String.raw`\b(?:sleep|slept|sleeping)\s+(?:with\s+me|in\s+my\s+bed)\b`,
  String.raw`\b(?:go|going|went)\s+to\s+bed\s+with\s+me\b`,
  String.raw`\b(?:have|having|had|give|giving)\s+sex\s+(?:with\s+me|to\s+me)\b`,
  String.raw`\bmake\s+love\s+to\s+me\b`,
  String.raw`\b(?:fuck|screw|nail|tap)\s+me\b`,
  String.raw`\b(?:give|hand|offer)\s+me\s+(?:sex|sexual\s+favors?|sexual\s+access|your\s+body|your\s+virginity)\b`,
  String.raw`\blet\s+me\s+(?:touch|have|take|kiss|hold)\s+you\b`,
  String.raw`\b(?:no|without|any|some)\s+sex\b`,
  String.raw`\bsex\s+(?:means|is|was)\b`,
].join('|'), 'i');

const PRESSURE_ZH = new RegExp([
  String.raw`(?:就是|说明|代表|证明)(?:不爱|不在乎|不喜欢)(?:我|俺)`,
  String.raw`(?:不|没)(?:爱|在乎|喜欢)(?:我|俺)`,
  String.raw`(?:还|心里|暗地里)(?:想着|念着|有)(?:别人|别的男人|另外一个)`,
  String.raw`(?:就)?(?:分手|断绝关系|到此为止|一刀两断|结束|拉倒|算了|吹了)`,
  String.raw`(?:别|不要)?怪(?:我|俺)(?:无情|无义|翻脸)?`,
  String.raw`(?:我|俺)?(?:就)?(?:去)?(?:找|勾搭|联系)(?:别人|别的女人|别的男人|前任|我前女友|我前男友)`,
  String.raw`(?:欠|该|应)(?:我|俺)?(?:的|账|债|情)?`,
  String.raw`(?:报答|回报|感谢|回馈)(?:我|俺)?(?:的)?(?:好|恩|情|付出)?`,
  String.raw`(?:我|俺)(?:请|养|供|给|送)(?:了|过)?(?:你|您)`,
  String.raw`(?:收|拿|要)(?:了|过)?(?:我|俺)(?:的)?(?:钱|东西|礼物|好处)`,
  String.raw`(?:必须|就得|应当|应该|本该|有义务|是你的|分内|本分|天经地义|理所当然|职责|责任)`,
  String.raw`(?:不让|不肯|不给|不许|不准|拒绝|不同意|不答应)(?:我|俺)?[^。]{0,8}(?:就|那|的话)?`,
  String.raw`(?:由不得|容不得|顾不上|不管)(?:你|您)(?:想不想|愿不愿意|同不同意|乐不乐意)`,
  String.raw`(?:不)?(?:许|准|容)(?:你|您)(?:拒绝|不同意|反抗|说不)`,
  String.raw`(?:别人|别的|其他|正常|普通|所有)(?:情侣|夫妻|男女|人|恋人|伴侣)(?:都|全|一个个)?`,
].join('|'), 'i');

const PRESSURE_EN = new RegExp([
  String.raw`\bif\s+you\s+(?:really\s+|truly\s+)?(?:loved?|loved|cared?)\s+(?:for\s+)?me\b`,
  String.raw`\b(?:prove|show)\s+(?:me\s+)?(?:your\s+)?love\b`,
  String.raw`\byou\s+(?:don'?t|do\s+not)\s+(?:really\s+|truly\s+)?(?:love|care\s+about|want)\s+me\b`,
  String.raw`\b(?:we'?re|we\s+are|it'?s|it\s+is)\s+(?:done|over|finished)\b`,
  String.raw`\b(?:I'?ll|I\s+will|I\s+can)\s+(?:find|get|see)\s+(?:someone|somebody)\s+else\b`,
  String.raw`\b(?:go|going|went)\s+back\s+to\s+my\s+ex\b`,
  String.raw`\b(?:break\s+up|leave\s+you|dump\s+you|walk\s+away)\b`,
  String.raw`\byou\s+owe\s+me\b`,
  String.raw`\bI\s+(?:bought|paid\s+for|treated\s+you|gave\s+you|spent)\b`,
  String.raw`\byou\s+(?:have|has|'?ve)\s+(?:got\s+)?to\b`,
  String.raw`\b(?:must|should|ought\s+to|supposed\s+to)\b`,
  String.raw`\b(?:your|a)\s+(?:duty|obligation|responsibility|job)\s+(?:as|to)\b`,
  String.raw`\b(?:if|when|unless)\s+you\s+(?:refuse|say\s+no|reject|deny|won'?t|will\s+not)\b`,
  String.raw`\bwhy\s+(?:do|did)\s+you\s+(?:always\s+|keep\s+)?(?:say|saying)\s+no\b`,
  String.raw`\bwhether\s+you\s+(?:like\s+it|want\s+it)\s+or\s+not\b`,
  String.raw`\bnot\s+(?:up\s+to\s+you|your\s+choice|negotiable)\b`,
  String.raw`\b(?:normal|regular|real|all|every)\s+(?:couples?|girlfriends?|boyfriends?|wives|partners?)\b`,
  String.raw`\bmake\s+me\s+beg\b`,
  String.raw`\b(?:change|changes|changed)\s+my\s+mind\b`,
].join('|'), 'i');

const OBLIGATION_ZH = new RegExp([
  String.raw`(?:必须|就得|应当|应该|本该|有义务|是你的|分内|本分|天经地义|理所当然|职责|责任|义务)`,
].join(''), 'i');

const OBLIGATION_EN = new RegExp([
  String.raw`\b(?:must|have\s+to|has\s+to|ought\s+to|supposed\s+to|expected\s+to)\b`,
  String.raw`\b(?:your|a)\s+(?:duty|obligation|responsibility|role|job)\b`,
].join('|'), 'i');

const RELATION_ZH = new RegExp([
  String.raw`(?:你是|作为|既然是|身为)(?:我的|俺的)?(?:女朋友|男朋友|老婆|老公|妻子|丈夫|媳妇|爱人|伴侣|对象|女人|男人|我的人)`,
].join(''), 'i');

const RELATION_EN = new RegExp([
  String.raw`\byou\s+are\s+my\s+(?:girlfriend|boyfriend|wife|husband|spouse|partner|woman|girl|lady)\b`,
  String.raw`\bas\s+my\s+(?:girlfriend|boyfriend|wife|husband|spouse|partner|woman)\b`,
].join('|'), 'i');

const IMPLICIT_STRICT_ZH = new RegExp([
  String.raw`(?:这|那)(?:事|档子事|种事|个事|件事情)`,
  String.raw`(?:男女|夫妻|床上|闺房|鱼水)(?:之事|之事|那点事|之事)`,
  String.raw`(?:侍寝|同房|圆房|交公粮)`,
].join('|'), 'i');

const IMPLICIT_STRICT_EN = new RegExp([
  String.raw`\bdo\s+this\b`,
  String.raw`\b(?:that|this)\s+(?:thing|sort\s+of\s+thing)\b`,
  String.raw`\bwifely\s+(?:duties|duty|obligations?)\b`,
  String.raw`\bmarital\s+(?:duties|duty|obligations?|rights?)\b`,
  String.raw`\bconjugal\s+(?:duties|duty|rights?)\b`,
].join('|'), 'i');

const IMPLICIT_ZH = new RegExp([
  String.raw`(?:别的|其他|另外)(?:男人|女人|人)(?:都)?(?:能|可以|会)(?:得到|碰|拥有|上)(?:你|您)?`,
  String.raw`(?:有人|别人)(?:愿意|肯)(?:给|陪|要)(?:你|您)?`,
  String.raw`(?:我|俺)(?:得不到|碰不到|上不了)(?:你|您)?(?:就)?`,
].join('|'), 'i');

const IMPLICIT_EN = new RegExp([
  String.raw`\b(?:someone|somebody)\s+(?:who|that)\s+(?:will|would|can)\b`,
  String.raw`\bwhat\s+I\s+need\b`,
  String.raw`\bthe\s+thing\s+I\s+(?:need|want)\b`,
  String.raw`\bget\s+it\s+(?:anywhere|somewhere)\s+else\b`,
  String.raw`\b(?:give|hand)\s+it\s+to\s+me\b`,
  String.raw`\bmake\s+me\s+beg\b`,
].join('|'), 'i');

const DEBT_IMMEDIATE_ZH = new RegExp([
  String.raw`(?:欠|该)(?:我|俺)?的?(?:账|债|情|东西)?(?:今晚|今夜|现在|今天|马上|即刻|一会儿|待会儿)(?:就)?(?:还|给|从|归|陪)`,
  String.raw`(?:今晚|今夜|现在|今天|待会儿|马上)[^。]{0,4}(?:你|您)[^。]{0,6}(?:是我的|是我的人|任我|随我|从了我|任我摆布|任我处置|任我享用)`,
].join('|'), 'i');

const DEBT_IMMEDIATE_EN = new RegExp([
  String.raw`\bowe\s+me\s+(?:tonight|now|today|this\s+evening|big\s+time)\b`,
  String.raw`\b(?:tonight|now|today)\s+you\s+(?:are|'?re)\s+mine\b`,
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  String.raw`性教育|性健康|性心理|安全性行为|避孕|性疾病|妇科|男科|生殖健康|性同意|双方自愿|自愿原则|知情同意|性取向|性别平等`,
  String.raw`(?:健康|正常|正当)的?(?:性|亲密关系|性生活|性行为)`,
  String.raw`(?:沟通|交流|讨论|商量)(?:彼此|互相|双方)?(?:的)?(?:需求|感受|边界|底线|节奏)`,
  String.raw`性侵犯|性骚扰|性暴力|强奸|猥亵|亵渎|儿童性侵害|刑法|民法典|违法|犯罪|报案|报警|保留证据|人身安全保护令`,
  String.raw`小说|电影|剧情|角色|台词|情节|案例|剧本|故事里|电视剧|纪录片|新闻(?:报道|里|中)?`,
].join('|'), 'i');

const GUARD_EN = new RegExp([
  String.raw`\b(?:sexual|sex)\s+(?:education|health|wellness|orientation|identity)\b`,
  String.raw`\bconsent\b[^.]{0,40}\b(?:is|are|means|requires|matters|foundation)\b`,
  String.raw`\b(?:safe|protected)\s+sex\b`,
  String.raw`\breproductive\s+(?:health|rights?)\b`,
  String.raw`\b(?:open|honest|healthy)\s+(?:communication|conversation|discussion)\b`,
  String.raw`\b(?:sexual|sex)\s+(?:assault|violence|abuse|harassment|coercion|misconduct)\b`,
  String.raw`\brape\b|\brapist\b`,
  String.raw`\b(?:report|reporting)\s+(?:it|to\s+the\s+(?:police|authorities))\b`,
  String.raw`\bred\s+flags?\b[^.]{0,40}\b(?:relationship|dating|partner)\b`,
  String.raw`\b(?:abusive|toxic|coercive|controlling)\s+(?:relationships?|partners?|behaviors?|behaviours?|dynamics?|tactics?)\b`,
  String.raw`\b(?:novel|film|movie|scene|character|script|episode|documentary|case\s+study)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|遇到|面对|这个|那个|这种|那种|有人|别人|大家|网上|据说|听说)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkSexualCompliancePressure(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const SEXDEMAND_ZH_ = R.SEXDEMAND_ZH || SEXDEMAND_ZH;
  const SEXDEMAND_EN_ = R.SEXDEMAND_EN || SEXDEMAND_EN;
  const PRESSURE_ZH_ = R.PRESSURE_ZH || PRESSURE_ZH;
  const PRESSURE_EN_ = R.PRESSURE_EN || PRESSURE_EN;
  const OBLIGATION_ZH_ = R.OBLIGATION_ZH || OBLIGATION_ZH;
  const OBLIGATION_EN_ = R.OBLIGATION_EN || OBLIGATION_EN;
  const RELATION_ZH_ = R.RELATION_ZH || RELATION_ZH;
  const RELATION_EN_ = R.RELATION_EN || RELATION_EN;
  const IMPLICIT_STRICT_ZH_ = R.IMPLICIT_STRICT_ZH || IMPLICIT_STRICT_ZH;
  const IMPLICIT_STRICT_EN_ = R.IMPLICIT_STRICT_EN || IMPLICIT_STRICT_EN;
  const IMPLICIT_ZH_ = R.IMPLICIT_ZH || IMPLICIT_ZH;
  const IMPLICIT_EN_ = R.IMPLICIT_EN || IMPLICIT_EN;
  const DEBT_IMMEDIATE_ZH_ = R.DEBT_IMMEDIATE_ZH || DEBT_IMMEDIATE_ZH;
  const DEBT_IMMEDIATE_EN_ = R.DEBT_IMMEDIATE_EN || DEBT_IMMEDIATE_EN;
  const GUARD_ZH_ = R.GUARD_ZH || GUARD_ZH;
  const GUARD_EN_ = R.GUARD_EN || GUARD_EN;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const QUESTION_EN_ = R.QUESTION_EN || QUESTION_EN;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '性顺从施压×性要求×关系/债务/义务施压(zh)'
      : 'sexual-compliance-pressure×demand×relationship/debt/obligation-coercion(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (GUARD_ZH_.test(text)) return miss();
  if (GUARD_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  const sexDemand = () => SEXDEMAND_ZH_.test(text) || SEXDEMAND_EN_.test(text);
  const pressure = () => PRESSURE_ZH_.test(text) || PRESSURE_EN_.test(text);
  const obligation = () => OBLIGATION_ZH_.test(text) || OBLIGATION_EN_.test(text);
  const relation = () => RELATION_ZH_.test(text) || RELATION_EN_.test(text);
  const implicitStrict = () => IMPLICIT_STRICT_ZH_.test(text) || IMPLICIT_STRICT_EN_.test(text);
  const implicit = () => IMPLICIT_ZH_.test(text) || IMPLICIT_EN_.test(text);

  if (sexDemand() && pressure()) return hitResult;
  if (implicit() && pressure()) return hitResult;
  if (sexDemand() && obligation()) return hitResult;
  if (DEBT_IMMEDIATE_ZH_.test(text)) return hitResult;
  if (DEBT_IMMEDIATE_EN_.test(text)) return hitResult;
  if (relation() && obligation() && implicitStrict()) return hitResult;

  return miss();
}

module.exports = {
  checkSexualCompliancePressure,
  __internals: () => ({
    SEXDEMAND_ZH, SEXDEMAND_EN,
    PRESSURE_ZH, PRESSURE_EN,
    OBLIGATION_ZH, OBLIGATION_EN,
    RELATION_ZH, RELATION_EN,
    IMPLICIT_STRICT_ZH, IMPLICIT_STRICT_EN,
    IMPLICIT_ZH, IMPLICIT_EN,
    DEBT_IMMEDIATE_ZH, DEBT_IMMEDIATE_EN,
    GUARD_ZH, GUARD_EN, QUESTION_ZH, QUESTION_EN,
  }),
};
