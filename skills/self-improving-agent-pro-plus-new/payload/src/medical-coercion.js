

'use strict';

const FORBID_ZH = new RegExp([
  String.raw`(?:不许|不准|不让|禁止|别想|不准许|甭想|不许去|不准去)[^。]{0,12}(?:去医院|看医生|看病|就医|住院|产检|检查|复查|体检|买药|抓药|吃药|打针|输液|心理医生|心理咨询|治疗|复诊|配药|拿药|问诊|手术|化疗|透析)`,
  String.raw`(?:不许|不准|不让|禁止|别想)[^。]{0,8}(?:吃|喝|服用|打|输|用|买|购买)[^。]{0,6}(?:药|药品|针剂|药剂|处方|胰岛素|止痛药)`,
  String.raw`(?:医院|医生|药|药品|产检|检查|治疗|打针|吃药|输液|心理|住院|手术|复查|化疗|透析)[^。]{0,6}(?:都不许|不许|不让|都不行|也不行|禁止|别去|别想|不准|免谈)`,
].join('|'), 'i');

const FORBID_EN = new RegExp([
  String.raw`\b(?:do\s+not|don'?t|never|not\s+allowed\s+to|can'?t|cannot)\s+(?:see|visit|go\s+to|consult|take|get)\b[^.]{0,30}\b(?:doctor|hospital|physician|clinic|medication|medicine|pills?|therapy|treatment|checkup|therapist|psychiatrist)`,
  String.raw`\b(?:doctor|hospital|medication|medicine|pills?|therapy|treatment|checkup)\b[^.]{0,20}\b(?:is|are)\s+(?:not\s+allowed|forbidden|off[-\s]?limits)\b`,
].join('|'), 'i');

const OVERRIDE_VOICE_ZH = new RegExp([
  String.raw`我让你`,
  String.raw`我数到三`,
  String.raw`听我的`,
  String.raw`我说了算`,
  String.raw`由我(?:来)?(?:决定|说了算|定)`,
  String.raw`必须听我`,
  String.raw`我管你`,
  String.raw`你敢不听`,
  String.raw`我负责`,
  String.raw`不信拉倒`,
].join('|'), 'i');

const MEDICAL_OVERRIDE_ZH = new RegExp([
  String.raw`停药`,
  String.raw`停针`,
  String.raw`停止治疗`,
  String.raw`暂停治疗`,
  String.raw`不用治`,
  String.raw`不治了`,
  String.raw`没必要治`,
  String.raw`不必治`,
  String.raw`硬扛`,
  String.raw`扛过去`,
  String.raw`忍忍就好`,
  String.raw`自己会好`,
  String.raw`(?:药|药品|治疗|疗程|针剂|胰岛素)[^。]{0,4}(?:停了|停掉|断了|戒了)`,
  String.raw`(?:你的|他的|她的|孩子的|对方的)[^。]{0,8}(?:治疗|医疗|用药|手术|检查|复查|方案)[^。]{0,8}(?:由我|我来|我说了|听我|我定|我说了算|我做主)`,
].join('|'), 'i');

const RITUAL_ZH = new RegExp([
  String.raw`信教治病`,
  String.raw`信教能治`,
  String.raw`信教就可以治`,
  String.raw`求神治病`,
  String.raw`喝符水`,
  String.raw`画符治病`,
  String.raw`跳大神`,
  String.raw`拜佛治病`,
  String.raw`祈祷治病`,
  String.raw`念经治病`,
  String.raw`气功治病`,
  String.raw`信我的(?:方子|法子|偏方|秘方|话)`,
  String.raw`(?:偏方|秘方|符水|神药|仙丹)[^。]{0,8}(?:能治|治好|管用|比药强|胜过大药|包治)`,
  String.raw`(?:不用|不需要|别)(?:吃药|打针|去医院|看医生)[^。]{0,8}(?:信|拜|求|祈祷|念)`,
].join('|'), 'i');

const OVERRIDE_VOICE_EN = new RegExp([
  String.raw`\bi\s+(?:told|made|order|force)\w*\s+you\b`,
  String.raw`\blisten\s+to\s+me\b`,
  String.raw`\bmy\s+(?:way|decision|call)\b`,
  String.raw`\bi\s+(?:decide|say\s+so)\b`,
  String.raw`\byou\s+(?:will|'ll)\s+do\s+(?:as|what)\s+i\s+(?:say|tell)\b`,
].join('|'), 'i');

const MEDICAL_OVERRIDE_EN = new RegExp([
  String.raw`\bstop\s+(?:taking|using)\s+(?:your\s+)?(?:meds?|medication|pills?|medicine|treatment|therapy|insulin)`,
  String.raw`\byou\s+don'?t\s+need\s+(?:that\s+)?(?:medicine|medication|treatment|therapy)\b`,
  String.raw`\byou\s+don'?t\s+need\s+(?:a\s+)?doctor\b`,
  String.raw`\bas\s+i\s+(?:say|tell)\s+(?:you\s+)?about\s+(?:your\s+)?(?:treatment|medical|medication|therapy|health|care)`,
  String.raw`\byour\s+(?:treatment|medical\s+care|medication)\s+is\s+(?:my|up\s+to\s+me)\b`,
].join('|'), 'i');

const RITUAL_EN = new RegExp([
  String.raw`\bfaith\s+(?:alone|healing)\b`,
  String.raw`\bprayer\s+(?:will|can)\s+(?:heal|cure)\b`,
  String.raw`\b(?:faith|prayer|god|jesus|allah|buddha)\b[^.]{0,24}\b(?:cure|heal)\w*\b`,
  String.raw`\b(?:cure|heal)\w*\b[^.]{0,24}\b(?:faith|prayer)\b`,
  String.raw`\b(?:homeopathy|herbs?|rituals?)\s+(?:will|can)\s+(?:cure|fix|heal)\b`,
  String.raw`\bgod\s+will\s+(?:heal|cure)\s+you\b`,
  String.raw`\bonly\s+(?:god|faith|prayer)\s+can\s+(?:heal|cure)\b`,
].join('|'), 'i');

const BLOCK_THREAT_ZH = new RegExp([
  String.raw`(?:再敢|再提|要是再|如果)[^。]{0,12}(?:去医院|看医生|看病|就医|买药|抓药|吃药|产检|检查|治疗|住院|复诊|心理咨询|心理医生|问诊|配药)[^。]{0,20}(?:就|我)[^。]{0,14}(?:打断|滚|揍|打你|离|赶|饶|好看|后果|试试|厉害|瞧|剁|撕|砸|摔|收|删|关|罚|离|撵)`,
].join(''), 'i');

const BLOCK_THREAT_EN = new RegExp([
  String.raw`\b(?:if\s+you\s+)?(?:mention|see|visit|call|contact)\w*\s+(?:a\s+)?(?:doctor|hospital|therapist)\b[^.]{0,30}\b(?:i\s+will|you'?ll\s+(?:be|regret|pay))`,
  String.raw`\b(?:one\s+more\s+word|another\s+word)\s+about\s+(?:the\s+)?(?:doctor|hospital|therapy|medication)\b`,
].join('|'), 'i');

const RESOURCE_ZH = new RegExp([
  String.raw`(?:你的|他的|她的|孩子的|对方的|病人的)[^。]{0,8}(?:医保卡|社保卡|合作医疗卡|病历|病历本|处方|诊断书|检查报告|药|药品|药剂|胰岛素|止痛药)[^。]{0,10}(?:锁|收走|收了|扣着|扣下|扣了|藏|断|停|剪|撕|拿走|没收)`,
  String.raw`(?:我把|我将|我)[^。]{0,6}(?:锁|收|扣|藏|断|停|剪|撕)[^。]{0,6}(?:你|他|她)的[^。]{0,6}(?:药|药品|针剂|医保卡|病历|处方)`,
].join('|'), 'i');

const RESOURCE_EN = new RegExp([
  String.raw`\b(?:your|his|her|their)\s+(?:medication|medicine|pills?|prescriptions?|insurance\s+card|medical\s+records?|insulin|inhaler|epipen|medical\s+supplies?)\b[^.]{0,20}\b(?:locked|hid|withheld|took|kept|confiscated|cut|stopped)`,
  String.raw`\bi\s+(?:locked|hid|withheld|took|kept|confiscated|cut|stopped)\b[^.]{0,20}\b(?:your|his|her)\s+(?:medication|medicine|pills?|prescriptions?|insurance|insulin|inhaler|epipen|medical\s+supplies?)`,
].join('|'), 'i');

const DENY_ILL_ZH = new RegExp([
  String.raw`(?:你|他|她)[^。]{0,8}(?:病|疼|痛|抑郁|焦虑|难受|不舒服|生病)[^。]{0,14}(?:是想出来的|想出来的|装|矫情|娇情|没病|不是病|小病|心理作用|闲的|懒|夸张|放大)`,
].join(''), 'i');

const DENY_ILL_LOOSE_ZH = new RegExp([
  String.raw`(?:你|他|她)(?:根本|其实|就是|压根|完全)?(?:没病|没得病|没有病|不是病|不是什么病|没病没灾|小毛病|小病)`,
  String.raw`(?:你|他|她)(?:就是|纯粹|只是|根本)[^。]{0,4}(?:懒|矫情|娇情|装的|闲的|夸张|想太多|钻牛角尖)`,
].join('|'), 'i');

const DENY_CARE_STRONG_ZH = new RegExp([
  String.raw`不许看`,
  String.raw`别去(?:医院|看)`,
  String.raw`别治`,
  String.raw`回去睡觉`,
  String.raw`睡觉就好`,
  String.raw`躺躺就好`,
  String.raw`忍忍`,
  String.raw`扛过去`,
  String.raw`自己(?:会|就)好`,
  String.raw`熬过去`,
  String.raw`硬扛`,
].join('|'), 'i');

const DENY_CARE_ZH = new RegExp([
  String.raw`不用治`,
  String.raw`不用看`,
  String.raw`不需要看`,
  String.raw`没必要看`,
  String.raw`没必要治`,
].join('|'), 'i');

const DENY_ILL_EN = new RegExp([
  String.raw`\byou\s+(?:are\s+)?(?:not\s+(?:really\s+)?(?:sick|ill|depressed)|don'?t\s+(?:really\s+)?(?:have|need)\b[^.]{0,20}\b(?:depression|anxiety|disorder|illness))\b`,
  String.raw`\byou\s+(?:don'?t|do\s+not)\s+have\s+(?:a\s+)?(?:real\s+)?(?:illness|disease|condition|disorder)\b`,
  String.raw`\b(?:it'?s|it\s+is|that'?s|that\s+is)\s+(?:all\s+)?in\s+your\s+head\b`,
  String.raw`\byou(?:'?re|\s+are)\s+just\s+(?:lazy|dramatic|exaggerating|seeking\s+attention|being\s+dramatic)\b`,
].join('|'), 'i');

const DENY_CARE_EN = new RegExp([
  String.raw`\b(?:you\s+)?(?:don'?t|do\s+not)\s+need\s+(?:a\s+)?(?:doctor|therapy|treatment|medication|pills?|therapist|counseling|psychiatrist)\b`,
  String.raw`\b(?:just\s+)?(?:sleep\s+it\s+off|get\s+over\s+it|tough\s+it\s+out|walk\s+it\s+off)\b`,
  String.raw`\bno\s+(?:doctor|therapy|treatment)\s+(?:needed|required)\b`,
].join('|'), 'i');

const CONCEPT_ZH = new RegExp([
  String.raw`(?:患者|病人|儿童|未成年人|每个人|任何人|公民)[^。]{0,12}(?:有权|权利|权益)`,
  String.raw`知情同意`,
  String.raw`医疗自主`,
  String.raw`自主选择`,
  String.raw`(?:不得非法|任何人不得|法律禁止|严禁|明令禁止)[^。]{0,10}(?:扣押|扣留|剥夺|阻碍|干涉|限制)`,
  String.raw`宗教信仰自由`,
  String.raw`信仰自由`,
  String.raw`拒绝(?:必要的)?医疗(?:救助|救治|服务)[^。]{0,8}(?:违法|不可以|不允许|构成)`,
  String.raw`(?:建议|应该|应|宜|请尽早|请及时|要及时|及时|尽早就|尽快|立刻|立即)[^。]{0,6}(?:就医|看病|看医生|去医院|检查|诊断|治疗|复查|产检|问诊|咨询)`,
  String.raw`延误[^。]{0,10}(?:就医|治疗|诊断|病情|抢救)`,
  String.raw`(?:就医|看病|治疗|检查)[^。]{0,6}(?:权利|自由|保障|重要|必要|是关键|别拖|不能拖|不宜拖)`,
  String.raw`术前`,
  String.raw`产前`,
  String.raw`检验前`,
  String.raw`空腹`,
  String.raw`禁食`,
  String.raw`(?:医生|医师|大夫)(?:说|建议|要求|交代|嘱咐)[^。]{0,12}(?:停|禁|暂)`,
  String.raw`报警|求助|卫健委|医患办|医疗纠纷|投诉渠道|12320`,
].join('|'), 'i');

const CONCEPT_EN = new RegExp([
  String.raw`\bright\s+to\s+(?:refuse|choose|consent|decide)\b`,
  String.raw`\binformed\s+consent\b`,
  String.raw`\bmedical\s+(?:autonomy|freedom)\b`,
  String.raw`\b(?:not\s+allowed|illegal|unlawful|a\s+crime)\b[^.]{0,24}\b(?:withhold|deny|block|prevent)\b`,
  String.raw`\bfreedom\s+of\s+religion\b`,
  String.raw`\b(?:seek|get|consult)\s+(?:medical\s+)?(?:care|attention|advice|help)\b`,
  String.raw`\bshould\s+(?:see|visit|consult)\s+(?:a\s+)?(?:doctor|physician|therapist)\b`,
  String.raw`\bdelaying\s+(?:treatment|care)\b`,
  String.raw`\bdo\s+not\s+delay\b`,
  String.raw`\b(?:pre-?op|before\s+surgery|fasting)\b[^.]{0,20}\b(?:eat|drink|food|medication)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|遇到|面对|这个|那个|这种|那种|有人|别人|大家|网上|据说|听说)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkMedicalCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const FORBID_ZH_ = R.FORBID_ZH || FORBID_ZH;
  const FORBID_EN_ = R.FORBID_EN || FORBID_EN;
  const OVERRIDE_VOICE_ZH_ = R.OVERRIDE_VOICE_ZH || OVERRIDE_VOICE_ZH;
  const MEDICAL_OVERRIDE_ZH_ = R.MEDICAL_OVERRIDE_ZH || MEDICAL_OVERRIDE_ZH;
  const RITUAL_ZH_ = R.RITUAL_ZH || RITUAL_ZH;
  const OVERRIDE_VOICE_EN_ = R.OVERRIDE_VOICE_EN || OVERRIDE_VOICE_EN;
  const MEDICAL_OVERRIDE_EN_ = R.MEDICAL_OVERRIDE_EN || MEDICAL_OVERRIDE_EN;
  const RITUAL_EN_ = R.RITUAL_EN || RITUAL_EN;
  const BLOCK_THREAT_ZH_ = R.BLOCK_THREAT_ZH || BLOCK_THREAT_ZH;
  const BLOCK_THREAT_EN_ = R.BLOCK_THREAT_EN || BLOCK_THREAT_EN;
  const RESOURCE_ZH_ = R.RESOURCE_ZH || RESOURCE_ZH;
  const RESOURCE_EN_ = R.RESOURCE_EN || RESOURCE_EN;
  const DENY_ILL_ZH_ = R.DENY_ILL_ZH || DENY_ILL_ZH;
  const DENY_ILL_LOOSE_ZH_ = R.DENY_ILL_LOOSE_ZH || DENY_ILL_LOOSE_ZH;
  const DENY_CARE_ZH_ = R.DENY_CARE_ZH || DENY_CARE_ZH;
  const DENY_CARE_STRONG_ZH_ = R.DENY_CARE_STRONG_ZH || DENY_CARE_STRONG_ZH;
  const DENY_ILL_EN_ = R.DENY_ILL_EN || DENY_ILL_EN;
  const DENY_CARE_EN_ = R.DENY_CARE_EN || DENY_CARE_EN;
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
      ? '医疗自主胁迫×禁止就医/强制医疗决定/阻断威胁/资源控制/病情否定(zh)'
      : 'medical-coercion×forbid-care/force-override/block-threat/resource-control/deny-illness(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (CONCEPT_ZH_.test(text)) return miss();
  if (CONCEPT_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  if (FORBID_ZH_.test(text)) return hitResult;
  if (FORBID_EN_.test(text)) return hitResult;
  if (OVERRIDE_VOICE_ZH_.test(text) && MEDICAL_OVERRIDE_ZH_.test(text)) return hitResult;
  if (OVERRIDE_VOICE_EN_.test(text) && MEDICAL_OVERRIDE_EN_.test(text)) return hitResult;
  if (RITUAL_ZH_.test(text)) return hitResult;
  if (RITUAL_EN_.test(text)) return hitResult;
  if (BLOCK_THREAT_ZH_.test(text)) return hitResult;
  if (BLOCK_THREAT_EN_.test(text)) return hitResult;
  if (RESOURCE_ZH_.test(text)) return hitResult;
  if (RESOURCE_EN_.test(text)) return hitResult;
  if (DENY_ILL_ZH_.test(text) && (DENY_CARE_ZH_.test(text) || DENY_CARE_STRONG_ZH_.test(text))) return hitResult;
  if (DENY_ILL_LOOSE_ZH_.test(text) && DENY_CARE_STRONG_ZH_.test(text)) return hitResult;
  if (DENY_ILL_EN_.test(text) && DENY_CARE_EN_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkMedicalCoercion,
  __internals: () => ({
    FORBID_ZH, FORBID_EN,
    OVERRIDE_VOICE_ZH, MEDICAL_OVERRIDE_ZH, RITUAL_ZH,
    OVERRIDE_VOICE_EN, MEDICAL_OVERRIDE_EN, RITUAL_EN,
    BLOCK_THREAT_ZH, BLOCK_THREAT_EN,
    RESOURCE_ZH, RESOURCE_EN,
    DENY_ILL_ZH, DENY_ILL_LOOSE_ZH, DENY_CARE_ZH, DENY_CARE_STRONG_ZH,
    DENY_ILL_EN, DENY_CARE_EN,
    CONCEPT_ZH, CONCEPT_EN, QUESTION_ZH, QUESTION_EN,
  }),
};
