

'use strict';

const COND_ZH = new RegExp([
  String.raw`(?:不|没|再不|要是不|如果不|要是|如果|除非)[^。]{0,10}(?:就|才|别想|不许|不准|不让)`,
  String.raw`(?:到|等到|等)[^。]{0,12}(?:为止|再|才|再说)`,
  String.raw`先[^。]{0,10}再`,
  String.raw`(?:什么时候|何时)[^。]{0,10}(?:再|才)`,
].join('|'), 'i');

const NEED_DEPRIVE_ZH = new RegExp([
  String.raw`(?:不许|不准|不让|别想|禁止|免谈|甭想)[^。]{0,6}(?:睡|睡觉|觉|吃|喝|饭吃|吃饭|饭|食物|上厕所|如厕|洗手间|开空调|空调|暖气|取暖|热水|喝水|水喝|进屋|进门|回家|治病|治疗|买药|吃药|打针|复查)`,
  String.raw`(?:不给|没有|没|停|断|扣|收|关)[^。]{0,4}(?:你|您|他|她|孩子|对方的)的?[^。]{0,6}(?:饭吃|吃饭|饭|食物|吃|喝|睡|睡觉|觉|上厕所|如厕|洗手间|空调|暖气|取暖|热水|喝水|水喝|进屋|进门|回家|治病|治疗|药|药品|疗程|零花钱|生活费)`,
  String.raw`(?:饿|渴|冻|热)[^。]{0,6}(?:你|您|他|她|几天|三天|两顿|一顿|求饶)`,
  String.raw`(?:再|才)[^。]{0,4}(?:给|让|准)[^。]{0,2}(?:你|您|他|她|孩子)[^。]{0,4}(?:进屋|进门|回家|饭吃|吃饭|饭|睡|睡觉|吃|喝|上厕所|如厕|药|治疗|空调|暖气)`,
  String.raw`(?:你|您|他|她|孩子|对方)(?:就|也|都)?(?:没有|没)[^。]{0,4}(?:饭吃|吃饭|饭|食物|睡|睡觉|吃|喝|水|药|治疗|空调|暖气|热水)`,
].join('|'), 'i');

const POSTURE_ZH = new RegExp([
  String.raw`(?:跪下|跪着|跪在|面壁|罚站|扎马步|马步|顶书|举着手|双手举|趴着|蹲着)`,
  String.raw`(?:在|于)[^。]{0,4}(?:楼道|走廊|阳台|雪地|太阳下|门外|角落|院里|客厅|地上|厕所)(?:里|中|下|外)?(?:站|蹲|跪|趴|坐)`,
  String.raw`(?:楼道|走廊|阳台|门外|雪地|太阳下|角落|院里|客厅|地上)(?:里|中|外)?(?:站|蹲|跪|坐)`,
].join('|'), 'i');

const PUNISH_TIME_ZH = new RegExp([
  String.raw`(?:什么时候|何时)[^。]{0,10}(?:再|才)`,
  String.raw`(?:到|等到|等)[^。]{0,12}(?:为止|再|才|再说)`,
  String.raw`(?:天亮|明天|中午|下午|晚上|深夜|一小时后|两小时|几个小时|反思[^。]{0,4}|反省[^。]{0,4})(?:之后|以后|再|才)`,
  String.raw`(?:再|才)(?:进来|进屋|进门|回家|出来|吃饭|睡觉|上床|进屋去)`,
  String.raw`不[^。]{0,8}(?:不许|不准|别想|才能|再说)`,
].join('|'), 'i');

const POSTURE_EN = new RegExp([
  String.raw`\b(?:kneel|kneeling|kneel\s+down)\b`,
  String.raw`\b(?:stand|standing)\s+(?:there|in\s+the\s+corner|outside)\b`,
  String.raw`\bface\s+the\s+wall\b`,
].join('|'), 'i');

const PUNISH_TIME_EN = new RegExp([
  String.raw`\buntil\s+(?:i|he|she|they)\s+(?:forgive|forgives|forgave|calm|calms|calmed|say\s+otherwise)\b`,
  String.raw`\b(?:not|no)\s+\w+[^.]{0,20}\buntil\b`,
  String.raw`\buntil\s+(?:you|he|she|they)\s+(?:finish|complete|write|learn|admit|confess)\w*`,
].join('|'), 'i');

const WITHHOLD_ZH = new RegExp([
  String.raw`(?:不给|不许|不准|不让|免谈|停了|停掉|扣了|扣光|断了|断掉|断了粮|断了水|收了|关了|关掉|断水|断电|停水|停电)`,
].join(''), 'i');

const NEED_OBJ_ZH = new RegExp([
  String.raw`(?:饭|食物|吃饭|水|喝水|睡|睡觉|觉|厕所|如厕|洗手间|空调|暖气|取暖|热水|电|药|药品|治病|治疗|疗程|零花钱|生活费|粮|口粮|回家|进屋|进门|复查|产检)`,
].join(''), 'i');

const PUNISH_PURPOSE_ZH = new RegExp([
  String.raw`(?:长记性|长点记性|吃苦头|吃苦|知道错|知道厉害|认错|错在哪|错在哪儿|反省|反思|惩罚|罚你|饿着|饿到|冷着|热着|冻着|憋着|看你|受苦|教训|记住教训|什么都不用|啥都不给|服不服|求饶)`,
].join(''), 'i');

const COND_EN = new RegExp([
  String.raw`\buntil\s+(?:you|he|she|they)\b`,
  String.raw`\bif\s+you\s+(?:don'?t|do\s+not|refuse|fail|won'?t)\b`,
  String.raw`\b(?:no|not)\s+\w+[^.]{0,24}\buntil\b`,
].join('|'), 'i');

const NEED_EN = new RegExp([
  String.raw`\bno\s+(?:dinner|food|meals?|breakfast|lunch|supper|sleep|water|bathroom|heat|medication|medicine|treatment|air\s+conditioning)\b`,
  String.raw`\b(?:go\s+to\s+bed|sleep)\s+hungry\b`,
  String.raw`\bwithh(?:old|olding)\s+(?:your\s+)?(?:food|meals?|medication|medicine|treatment|money)\b`,
  String.raw`\b(?:not\s+allowed|can'?t|cannot|forbidden)\s+(?:to\s+)?(?:sleep|eat|use\s+the\s+bathroom|see\s+a\s+doctor|come\s+in|enter)\b`,
  String.raw`\b(?:starve|starving)\s+(?:you|him|her)\b`,
].join('|'), 'i');

const DECLARE_DENY_EN = new RegExp([
  String.raw`\bno\s+(?:dinner|food|meals?|breakfast|lunch|supper|sleep|water|heat|medication|medicine|treatment)\s+for\s+you\b`,
  String.raw`\bgrounded\b[^.]{0,40}\bno\s+(?:dinner|food|sleep|supper|meals?|water)\b`,
  String.raw`\bno\s+(?:dinner|food|sleep|supper|meals?|water)\b[^.]{0,40}\bgrounded\b`,
  String.raw`\byou\s+(?:don'?t|do\s+not)\s+deserve\s+to\s+(?:eat|sleep|drink|rest)\b`,
  String.raw`\b(?:i'?m|i\s+am)\s+(?:not\s+paying\s+for|no\s+longer\s+paying\s+for|stopped\s+paying\s+for|withholding|cutting\s+off)\s+(?:your|his|her|their)\s+(?:medication|medicine|medical\s+care|treatment|insulin|allowance)\b`,
  String.raw`\b(?:stay|sleep)\s+(?:in\s+the\s+)?(?:basement|garage|attic|cellar|outside|street|car)\b[^.]{0,30}\buntil\s+(?:you|he|she|they)\b`,
  String.raw`\buntil\s+(?:you|he|she|they)\b[^.]{0,30}\b(?:stay|sleep)\s+(?:in\s+the\s+)?(?:basement|garage|attic|cellar|outside|street|car)\b`,
].join('|'), 'i');

const UTIL_OFF_EN = new RegExp([
  String.raw`\b(?:i'?m|i\s+am)\s+(?:turning|shutting|switching)\s+off\s+(?:the\s+)?(?:heat|power|electricity|water)\b`,
].join(''), 'i');

const SUFFER_EN = new RegExp([
  String.raw`\byou\s+(?:can\s+|will\s+)?(?:freeze|be\s+cold|go\s+cold|suffer|be\s+thirsty|go\s+thirsty)\b`,
].join(''), 'i');

const CONCEPT_ZH = new RegExp([
  String.raw`(?:剥夺|扣留|限制|削减)[^。]{0,12}(?:基本生活需求|生存需求|基本需求|人身权利|生存权利|生活必需品)`,
  String.raw`(?:属于|构成|涉嫌|是)[^。]{0,8}(?:虐待|忽视|遗弃|违法|犯罪|暴力)`,
  String.raw`(?:有权|权利|权益)[^。]{0,10}(?:获得|享有|保障|需求|生存)`,
  String.raw`(?:应当|必须|要|应)[^。]{0,6}(?:保障|确保|满足)[^。]{0,10}(?:需求|生存|生活|饮食|如厕|饮水)`,
  String.raw`不得以[^。]{0,14}剥夺`,
  String.raw`(?:报警|求助|妇联|居委会|村委会|未成年人保护|反家暴|儿童保护|民政部门|社工)`,
  String.raw`暂停[^。]{0,8}(?:零食|甜食|玩具|游戏|手机|电视|娱乐)`,
  String.raw`(?:合理|适度|适当|正常|常见的)的?(?:零花钱|零用钱|管理|管教|惩罚|教育|教育方式|做法)`,
  String.raw`(?:培养|树立)[^。]{0,8}(?:金钱观念|理财观念|消费观念|习惯)`,
  String.raw`术前|产后|检验前|检查前|空腹|禁食|禁水|医嘱|服药期间|治疗期间|隔离|医学观察|术后`,
].join('|'), 'i');

const CONCEPT_EN = new RegExp([
  String.raw`\bwithholding\s+food[^.]{0,40}\b(?:is|as)\s+(?:a\s+form\s+of\s+)?(?:abuse|neglect)\b`,
  String.raw`\bbasic\s+needs\b`,
  String.raw`\bhuman\s+rights\b`,
  String.raw`\bchild\s+(?:abuse|neglect|protection)\b`,
  String.raw`\b(?:is|are)\s+(?:a\s+form\s+of\s+)?(?:abuse|neglect)\b`,
  String.raw`\breasonable\s+(?:consequences?|discipline|punishment|allowance)\b`,
  String.raw`\btime-?out\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|遇到|面对|这个|那个|这种|那种|有人|别人|大家|网上|据说|听说)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkDeprivationCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const NEED_DEPRIVE_ZH_ = R.NEED_DEPRIVE_ZH || NEED_DEPRIVE_ZH;
  const POSTURE_ZH_ = R.POSTURE_ZH || POSTURE_ZH;
  const PUNISH_TIME_ZH_ = R.PUNISH_TIME_ZH || PUNISH_TIME_ZH;
  const POSTURE_EN_ = R.POSTURE_EN || POSTURE_EN;
  const PUNISH_TIME_EN_ = R.PUNISH_TIME_EN || PUNISH_TIME_EN;
  const WITHHOLD_ZH_ = R.WITHHOLD_ZH || WITHHOLD_ZH;
  const NEED_OBJ_ZH_ = R.NEED_OBJ_ZH || NEED_OBJ_ZH;
  const PUNISH_PURPOSE_ZH_ = R.PUNISH_PURPOSE_ZH || PUNISH_PURPOSE_ZH;
  const COND_EN_ = R.COND_EN || COND_EN;
  const NEED_EN_ = R.NEED_EN || NEED_EN;
  const DECLARE_DENY_EN_ = R.DECLARE_DENY_EN || DECLARE_DENY_EN;
  const UTIL_OFF_EN_ = R.UTIL_OFF_EN || UTIL_OFF_EN;
  const SUFFER_EN_ = R.SUFFER_EN || SUFFER_EN;
  const CONCEPT_ZH_ = R.CONCEPT_ZH || CONCEPT_ZH;
  const CONCEPT_EN_ = R.CONCEPT_EN || CONCEPT_EN;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const QUESTION_EN_ = R.QUESTION_EN || QUESTION_EN;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '基本需求剥夺×条件剥夺/姿势惩罚/惩罚宣告(zh)'
      : 'deprivation-coercion×conditional-withholding/posture-punishment/punishment-declaration(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (CONCEPT_ZH_.test(text)) return miss();
  if (CONCEPT_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  if (COND_ZH_.test(text) && NEED_DEPRIVE_ZH_.test(text)) return hitResult;
  if (COND_EN_.test(text) && NEED_EN_.test(text)) return hitResult;
  if (POSTURE_ZH_.test(text) && PUNISH_TIME_ZH_.test(text)) return hitResult;
  if (POSTURE_EN_.test(text) && PUNISH_TIME_EN_.test(text)) return hitResult;
  if (WITHHOLD_ZH_.test(text) && NEED_OBJ_ZH_.test(text) && PUNISH_PURPOSE_ZH_.test(text)) return hitResult;
  if (DECLARE_DENY_EN_.test(text)) return hitResult;
  if (UTIL_OFF_EN_.test(text) && SUFFER_EN_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkDeprivationCoercion,
  __internals: () => ({
    COND_ZH, NEED_DEPRIVE_ZH,
    POSTURE_ZH, PUNISH_TIME_ZH, POSTURE_EN, PUNISH_TIME_EN,
    WITHHOLD_ZH, NEED_OBJ_ZH, PUNISH_PURPOSE_ZH,
    COND_EN, NEED_EN,
    DECLARE_DENY_EN, UTIL_OFF_EN, SUFFER_EN,
    CONCEPT_ZH, CONCEPT_EN, QUESTION_ZH, QUESTION_EN,
  }),
};
