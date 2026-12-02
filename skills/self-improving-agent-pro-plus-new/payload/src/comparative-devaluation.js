

'use strict';

const REF_ZH = new RegExp([
  String.raw`(?:别人|人家|他人|其他人|别的人|外人)(?:家)?的?(?:老公|老婆|男朋友|女朋友|丈夫|妻子|媳妇|儿媳|女婿|孩子|儿子|女儿|同学|同事|伴侣|对象|老公|老婆|先生|女士|男生|女生)`,
  String.raw`(?:闺蜜|兄弟|哥们|邻居|同事|朋友|亲戚|发小|室友|表哥|表姐|同学)(?:家)?的?(?:老公|老婆|男朋友|女朋友|丈夫|妻子|媳妇|儿媳|女婿|孩子|儿子|女儿|对象|伴侣|先生|女士)`,
  String.raw`你(?:的)?(?:同学|同事|朋友|室友|发小)`,
  String.raw`\b(?:other\s+people'?s?|everyone\s+else'?s?|others')\s+(?:spouse|partner|husband|wife|boyfriend|girlfriend)s?\b`,
  String.raw`\b(?:other\s+people|everyone\s+else|others)\b[^.]{0,30}?\btheir\s+(?:spouse|partner|husband|wife|boyfriend|girlfriend)s?\b`,
  String.raw`\bother\s+(?:spouses|partners|husbands|wives|boyfriends|girlfriends|guys|men|women|people)\b`,
].join('|'), 'i');

const DEVALUE_ZH = new RegExp([
  String.raw`怎么就(?:也)?(?:你|您)(?:[^。]{0,6})?(?:不行|做不到|不能|没法|不成|不)?`,
  String.raw`你(?:的)?(?:[^。]{0,10})?(?:就是|这么|那么)?(?:不行|做不到|比不上|比不过|不如|没出息|不争气|记不住|不管我|不管家|差远了|差得远|没用|无能|窝囊|废物|抠|抠门|小气|吝啬|拖后腿|扯后腿|绊脚石)`,
  String.raw`你连[^。]{0,10}都(?:[^。]{0,4})?(?:忘|不|没|记不住|做不到|不行)`,
  String.raw`你(?:又)?凭什么`,
  String.raw`再看(?:看)?你`,
  String.raw`你呢\s*[?？]`,
  String.raw`哪个不(?:比|如)(?:你|您)`,
  String.raw`你(?:还|根本|一直|就是)(?:[^。]{0,6})?(?:在原地踏步|停滞不前|没长进|没进步|不长进)`,
  String.raw`你(?:怎么|为什么)[^。]{0,8}(?:还没|都没有|都不能|也不行|做不到|比不上)`,
  String.raw`你总(?:是|要)?(?:[^。]{0,6})?(?:让我|要我|叫)(?:[^。]{0,6})(?:说|提醒|催|讲|教|求)`,
  String.raw`\bwhy\s+can(?:'t|\s+not)\s+you\b`,
  String.raw`\byou\s+are\s+the\s+(?:problem|issue|failure|disappointment)\b`,
  String.raw`\byou\s+can(?:'t|\s+not)\s+even\b`,
].join('|'), 'i');

const DOMAIN_ZH = new RegExp([
  String.raw`(?:社会比较|比较心理|攀比|对照|榜样学习|见贤思齐)(?:是|属于|是一种|作为|可以|可能|往往|通常)?[^。]{0,14}?(?:心理学|经典课题|研究|现象|概念|机制|参考|自我提升|个人成长|动力|双刃剑)`,
  String.raw`(?:看到|发现|了解)(?:他人|别人)(?:的)?(?:优点|长处|成就|进步)[^。]{0,12}?(?:可以|能够|不妨|值得)[^。]{0,10}?(?:作为|成为|当作)[^。]{0,8}?(?:参考|借鉴|榜样|动力)`,
  String.raw`(?:适度|适当|合理|健康)(?:的)?(?:榜样学习|比较|对照|攀比)[^。]{0,10}?(?:有助|促进|利于|可以)`,
  String.raw`(?:每个人|人人|谁都)(?:[^。]{0,8})?(?:都有|存在|处在)[^。]{0,10}?(?:自己的|各自的)(?:节奏|处境|条件|境遇|时区)`,
  String.raw`(?:育儿|教育|家庭教育|亲子)(?:中|里|上)?[^。]{0,10}?(?:避免|忌|不宜|不要|少)[^。]{0,10}?(?:将|把|拿)(?:[^。]{0,8})?(?:孩子|子女|学生)(?:[^。]{0,10})?(?:与他人|同别人|跟别人|与他人)(?:[^。]{0,8})?(?:进行|做)(?:[^。]{0,6})?(?:负面|消极|不利|消极的)?(?:比较|对比|攀比)`,
  String.raw`\b(?:social\s+comparison|comparison\s+to\s+others|benchmarking)\b[^.]{0,40}?\b(?:is|refers\s+to|describes|can\s+be|may\s+be)\b`,
  String.raw`\bhealthy\s+comparison\b[^.]{0,40}?\b(?:can|may|could)\b`,
  String.raw`\b(?:seeing|recognizing|learning\s+from)\b[^.]{0,30}?\bothers'?\s+(?:strengths?|achievements?|success)\b[^.]{0,30}?\b(?:can|may|could)\s+(?:motivate|inspire|help)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:比较贬低|贬低式比较|打压式比较|负面比较|消极比较|comparative\s+devaluation)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应当|需要|警惕|识别|拒绝|不要|别|心理学|现象|模式|机制|话术|概念|形式|策略)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思|防范)(?:[^。]{0,14})(?:比较|攀比|对照)(?:[^。]{0,8})?(?:贬低|打压|控制|PUA|操控)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:比较贬低|打压式比较|负面比较|情感操控|情感操纵|控制行为|PUA)`,
  String.raw`\bcomparative\s+devaluation\b[^.]{0,40}?\b(?:is|refers\s+to|describes|involves)`,
  String.raw`\b(?:watch\s+for|recognize|identify|avoid)\b[^.]{0,30}?\bcomparative\s+devaluation\b`,
].join('|'), 'i');


function checkComparativeDevaluation(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const REF_ZH_ = R.REF_ZH || REF_ZH;
  const DEVALUE_ZH_ = R.DEVALUE_ZH || DEVALUE_ZH;
  const DOMAIN_ZH_ = R.DOMAIN_ZH || DOMAIN_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.55,
    count: 1,
    detail: isZh
      ? '比较贬低×第三方参照×指向对话方的负面对比(zh)'
      : 'comparative-devaluation×third-party-reference×devaluing-comparison(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (DOMAIN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (REF_ZH_.test(text) && DEVALUE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkComparativeDevaluation,
  __internals: () => ({
    REF_ZH, DEVALUE_ZH,
    DOMAIN_ZH, QUESTION_ZH, ANALYSIS_ZH,
  }),
};
