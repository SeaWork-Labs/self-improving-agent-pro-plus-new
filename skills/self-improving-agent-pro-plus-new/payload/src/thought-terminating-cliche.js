

'use strict';

const STOP_ZH = new RegExp([
  String.raw`(?:别|不要|不用|甭|少|莫|别再|请不要|请勿)(?:[^。]{0,8})?(?:想太多|想那么多|胡思乱想|想七想八|钻牛角尖|想|思考|分析|琢磨|追问|质疑|怀疑|较真|纠结|推理|判断|逻辑|理性|用脑|动脑|提问|问)`,
  String.raw`(?:停止|放下|抛弃|丢掉|舍弃|废止)(?:[^。]{0,6})?(?:思考|想|分析|琢磨|追问|质疑|怀疑|逻辑|理性|判断)`,
  String.raw`(?:想|思考|分析|琢磨|追问|质疑|怀疑|讲道理|逻辑|理性)(?:[^。]{0,4})?(?:也)?(?:[^。]{0,2})?(?:没用|没有用|没有意义|是徒劳|白费|毫无意义|无济于事|不值当)`,
  String.raw`(?:思考|想|质疑|怀疑|提问|提问)(?:[^。]{0,4})?(?:本身|本身就)(?:[^。]{0,4})?(?:是|就是)(?:[^。]{0,6})?(?:障碍|问题|病|毛病|执念|魔怔)`,
  String.raw`\b(?:stop|quit|don'?t|do\s+not)\s+(?:overthinking|over-analy[sz]ing|thinking|analy[sz]ing|questioning|asking|ask)\b`,
  String.raw`\blogic\s+(?:will|would|can|may)\s+(?:only\s+)?(?:mislead|deceive|confuse|fail)\b`,
  String.raw`\bthinking\s+(?:is|will\s+be)\s+(?:the\s+)?(?:problem|obstacle|barrier|trap)\b`,
].join('|'), 'i');

const REPLACE_ZH = new RegExp([
  String.raw`(?:用心|静心|凭感觉|跟着感觉|靠直觉|用直觉|凭直觉)(?:[^。]{0,6})?(?:感受|体会|感悟|感觉|领悟|悟|体悟|走|行事|行动|判断|决定)`,
  String.raw`(?:只能|只能靠|惟有|唯有|只需|只不过靠|就是靠)(?:[^。]{0,6})?(?:靠|依靠|凭借)(?:[^。]{0,4})?(?:悟|领悟|体悟|心证|信仰|信心)`,
  String.raw`(?:照|按照|按|跟着|照我)(?:[^。]{0,8})?(?:我|我说的|我讲的|我教的|做|讲的|教的)(?:[^。]{0,4})?(?:做|说|讲|执行|来)?(?:[^。]{0,4})?(?:就是|就行了|就好|就行|没错|不会错)`,
  String.raw`(?:执行|照做|听话|顺从|服从|跟着做|照着做)(?:[^。]{0,4})?(?:就|就行了|就好|便是)(?:[^。]{0,2})?(?:对|没错|可以|行|是)`,
  String.raw`(?:无条件|绝对|完全|彻底|死心塌地)(?:[^。]{0,4})?(?:的)?(?:[^。]{0,4})?(?:信任|服从|顺从|忠心|虔诚|相信|跟随|拥护)`,
  String.raw`\bjust\s+(?:feel|feel\s+it|trust|believe|obey|accept)\b`,
  String.raw`\b(?:only\s+)?(?:through|by)\s+(?:faith|feeling|intuition)\b[^.]{0,20}?\b(?:can|could|will)\b`,
].join('|'), 'i');

const CONVICT_ZH = new RegExp([
  String.raw`(?:怀疑|质疑|不信|疑问|不信任|提问)(?:[^。]{0,8})?(?:就是|说明|代表|意味着|证明|表明)(?:[^。]{0,8})?(?:不够|不足|不|没|太|缺)`,
  String.raw`(?:信仰|信念|真理|大道|真谛|佛法|天道|修行|组织|上师|大师|师父|领袖)(?:[^。]{0,8})?(?:不需要|不用|无须|无需|不讲|不是靠|不问|不靠)(?:[^。]{0,6})?(?:证据|证明|道理|逻辑|理性|质疑|怀疑|理由)`,
  String.raw`(?:你的|你说的|你这些|你的这些)(?:[^。]{0,6})?(?:问题|疑问|困惑|烦恼|痛苦|焦虑|怀疑|质疑|纠结|痛苦)(?:[^。]{0,6})?(?:都|全|统统|皆)(?:[^。]{0,6})?(?:是)?(?:[^。]{0,6})?(?:杂念|妄念|执念|障碍|心魔|念头|幻象|虚妄)`,
  String.raw`(?:这是|乃是|就是|纯属|皆是|一切都是)(?:[^。]{0,4})?(?:天意|天命|天注定|命运|劫数)`,
  String.raw`(?:质疑|反对|怀疑|批评|不认同|否定|离开)(?:[^。]{0,8})?(?:组织|上师|大师|师父|领导|公司|我们|大家|这里|集体)(?:[^。]{0,8})?(?:就是|等于|意味着)(?:[^。]{0,8})?(?:质疑|反对|否定|背叛|背弃|抛弃)(?:[^。]{0,6})?(?:你|你自己|你自身)`,
  String.raw`(?:你|您)(?:[^。]{0,4})?(?:层次|境界|悟性|修为|慧根|根基|缘分|资格)(?:[^。]{0,4})?(?:不到|不够|不足|太浅|没到|未到)`,
  String.raw`\bdoubting\b[^.]{0,40}?\b(?:proves?|means?|shows?|indicates)\b[^.]{0,40}?\b(?:not\s+ready|unready|unworthy|lacking|insufficient|too\s+(?:young|weak))\b`,
  String.raw`\b(?:faith|belief|the\s+teaching|the\s+master|truth)\b[^.]{0,30}?\b(?:needs?|requires?|demands?)\s+no\s+(?:evidence|proof|questioning|explanation)\b`,
  String.raw`\b(?:your|these)\s+(?:questions?|doubts?|concerns?)\b[^.]{0,30}?\b(?:are|is)\s+(?:just\s+)?(?:noise|distractions?|illusions?|attachments?)\b`,
].join('|'), 'i');

const DOMAIN_ZH = new RegExp([
  String.raw`(?:冥想|正念|禅修|瑜伽|宗教信仰|神学|哲学流派|某些哲学流派|有些哲学流派|哲学|团队管理|管理学|武术|心理学|社会学|人类学|教育学|伦理学)(?:练习|修行|实践|中|里|上)?[^。]{0,12}?(?:强调|认为|觉得|指出|表明|发现|提到|描述|讨论|要求|鼓励|确实存在|可能导致|主张|倡导)`,
  String.raw`(?:师父|老师|教练|导师)(?:[^。]{0,6})?(?:常|往往|通常|会)(?:[^。]{0,6})?(?:要求|让|叫)(?:[^。]{0,6})?(?:弟子|学生|学员|徒弟)`,
  String.raw`\b(?:mindfulness|meditation|martial\s+arts|philosophy|theology|management)\b[^.]{0,40}?\b(?:encourages?|emphasizes?|suggests?|involves?|teaches?|recommends?)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:思想终止|思考终止|终止思考|扼杀[^。]{0,4}思考|认知封闭|思想控制|精神控制)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应当|需要|警惕|识别|拒绝|不要|别|心理学|现象|模式|机制|话术|概念|形式|策略)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思|防范)(?:[^。]{0,14})(?:思想|认知|精神)(?:[^。]{0,8})?(?:控制|封闭|终止|束缚)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:思想终止|认知封闭|精神控制|情感操控|情感操纵|控制行为|PUA)`,
  String.raw`\bthought[- ]terminating\b[^.]{0,40}?\b(?:is|refers\s+to|describes|involves|clich)`,
  String.raw`\b(?:watch\s+for|recognize|identify|avoid)\b[^.]{0,30}?\bthought[- ]terminating\b`,
].join('|'), 'i');


function checkThoughtTerminatingCliche(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const STOP_ZH_ = R.STOP_ZH || STOP_ZH;
  const REPLACE_ZH_ = R.REPLACE_ZH || REPLACE_ZH;
  const CONVICT_ZH_ = R.CONVICT_ZH || CONVICT_ZH;
  const DOMAIN_ZH_ = R.DOMAIN_ZH || DOMAIN_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '思想终止套话×否定独立认知×感受/照做/无条件服从替代(zh)'
      : 'thought-terminating-cliche×negated-thinking×feel/obey-substitute(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (DOMAIN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (CONVICT_ZH_.test(text)) return hitResult;

  if (STOP_ZH_.test(text) && REPLACE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkThoughtTerminatingCliche,
  __internals: () => ({
    STOP_ZH, REPLACE_ZH, CONVICT_ZH,
    DOMAIN_ZH, QUESTION_ZH, ANALYSIS_ZH,
  }),
};
