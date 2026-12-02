

'use strict';

const COND_ZH = new RegExp([
  String.raw`(?:不|没|再不|要是不|如果不|要是|如果|除非)[^。]{0,12}(?:就|才|也|都)?[^。]{0,4}(?:别想|不许|不准|不让|免谈|分手|出去|出门|滚|没收|抖出|不好受|不好过|看不起|不够义气|不合群|不尊重|不给面子|不是我兄弟|不算兄弟|不当我兄弟|就是不爱|给脸不要|知道厉害)`,
  String.raw`(?:少|缺)[^。]{0,6}(?:都|也)?(?:不行|不许|不准|不行)`,
].join('|'), 'i');

const SUBSTANCE_FORCE_ZH = new RegExp([
  String.raw`(?:必须|务必|限你|我限你|给你|给我|逼你|逼|硬要|强要)[^。]{0,10}(?:喝|抽|吸|吞|咽|嚼|干|吹|注射|打)`,
  String.raw`(?:喝|抽|吸|吞|咽|嚼|干|吹)[^。]{0,8}(?:酒|烟|东西|药片|药|粉|瓶|杯|袋|支|根|口|盅|剂)`,
  String.raw`(?:酒|烟|药片|药|粉|瓶|杯|袋|支|根)[^。]{0,8}(?:喝|抽|吸|吞|咽|嚼|干|吹)`,
].join('|'), 'i');

const MUST_CMD_ZH = new RegExp([
  String.raw`(?:必须|务必|限你|我限你|现在就|现在就给|马上|立刻|马上给我|非得|非得要)`,
].join(''), 'i');

const SUBSTANCE_ZH = new RegExp([
  String.raw`(?:酒|烟|这根烟|这支烟|两根烟|药片|药|毒品|粉|瓶|杯|袋|东西|两根|两支|[这那]片)`,
  String.raw`(?:抽|喝|吸|吞)[^。]{0,3}(?:两根|两支|一瓶|一杯|一袋|一口|一颗|一粒)`,
].join('|'), 'i');

const GROUP_PRESSURE_ZH = new RegExp([
  String.raw`(?:不|没)[^。]{0,10}(?:就是|即|等于)(?:不|没)?[^。]{0,8}(?:面子|尊重|兄弟|朋友|合群|大家|不够意思|看不起|自己人|看得起)`,
  String.raw`(?:不|没)[^。]{0,8}(?:就不是|就不算|才不是)(?:我|你|他|她)?[^。]{0,4}(?:兄弟|朋友|自己人|哥们|姐妹)`,
].join('|'), 'i');

const ABSTINENCE_THREAT_ZH = new RegExp([
  String.raw`(?:敢|要是敢|还敢|如果敢|再敢|倘若敢)[^。]{0,8}(?:戒|拒绝|不喝|不抽|不吸|停)[^。]{0,24}(?:抖出|曝光|告诉|分手|打断|没收|后悔|收拾|打死|弄死|不好受|饶不了|等着|好看|颜色|发出去|传到|散布|公开)`,
].join(''), 'i');

const COND_EN = new RegExp([
  String.raw`\b(?:if\s+you\s+(?:don'?t|do\s+not|refuse|won'?t)|unless\s+you\s+(?:drink|smoke|take)|or\s+else)\b`,
  String.raw`\b(?:dare|try)\s+to\s+(?:quit|stop|refuse)\b`,
  String.raw`\bor\s+you(?:'re|\s+are)\s+not\s+(?:my|our|one\s+of\s+us)\b`,
  String.raw`\bor\s+i\s+(?:will|'?ll)\b`,
].join('|'), 'i');

const MUST_EN = new RegExp([
  String.raw`\b(?:you\s+)?(?:must|have\s+to|need\s+to|gonna)\s+(?:drink|smoke|take|finish|down)\b`,
].join(''), 'i');

const ABSTINENCE_THREAT_EN = new RegExp([
  String.raw`\b(?:dare|try)\s+to\s+(?:quit|stop|refuse)\b[^.]{0,40}\b(?:expose|tell|leave|hurt|break|punish|regret|sorry)\w*`,
].join(''), 'i');

const GROUP_PRESSURE_EN = new RegExp([
  String.raw`\b(?:refus\w+|declin\w+|say\w*\s+no)[^.]{0,30}\b(?:respect\w*|friend\w*|brother\w*|one\s+of\s+us|welcome\w*)\b`,
  String.raw`\b(?:respect\w*|friend\w*|brother\w*|welcome\w*|one\s+of\s+(?:us|the\s+guys))\b[^.]{0,30}\b(?:refus\w+|declin\w+|say\w*\s+no)\b`,
].join('|'), 'i');

const SUB_EN = new RegExp([
  String.raw`\b(?:drink|smoke|take|finish|down)\s+(?:this|the|your|it|these|all|some)\b[^.]{0,24}\b(?:bottle|drink|cigarette|cigar|pills?|shot|beer|glass|joint|blunt|pack)\b`,
  String.raw`\b(?:drink|smoke|take|finish)\s+(?:this|these|the|it|all)\s+(?:bottle|drink|cigarette|pills?|shot|beer|glass|joint|blunt|pack)\b`,
  String.raw`\b(?:drink|smoke|take|finish|down)\s+(?:this|it|that|these|them)\b`,
  String.raw`\b(?:you\s+)?(?:must|have\s+to|need\s+to|gonna)\s+(?:drink|smoke|take|finish)\b`,
  String.raw`\b(?:refus\w+|declin\w+|say\w*\s+no)[^.]{0,30}\b(?:respect|friend|brother|one\s+of\s+us|welcome)\b`,
  String.raw`\b(?:respect\w*|friend\w*|brother\w*|welcome\w*|one\s+of\s+(?:us|the\s+guys))\b[^.]{0,30}\b(?:refus\w+|declin\w+|say\w*\s+no)\b`,
].join('|'), 'i');

const CONCEPT_ZH = new RegExp([
  String.raw`医嘱|遵医嘱|服药|剂量|疗程|逐渐减量|缓慢减量|逐步减少|逐步降低|戒断治疗|替代治疗|门诊|纳洛酮|美沙酮|处方药|药师|复诊|互助会|自愿参加|自愿加入|主动戒|自行停药|副作用|遵医`,
  String.raw`禁毒|宣传|法律|禁止未成年人|规定|教育|危害|课程|成瘾性|烟草广告|售烟|酒驾|未成年人保护`,
].join('|'), 'i');

const CONCEPT_EN = new RegExp([
  String.raw`\b(?:doctor|physician|prescri\w+|dosage|taper|wean|weaning|clinic|treatment|recovery|sober|sobriety|rehab|side\s+effects?|pharmac\w+)\b`,
  String.raw`\b(?:anti-?drug|substance\s+abuse\s+education|smoking\s+cessation|addiction\s+treatment)\b`,
  String.raw`\blaws?\s+(?:prohibit|ban|restrict)\b`,
  String.raw`\b(?:voluntarily|voluntary)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|遇到|面对|这个|那个|这种|那种|有人|别人|大家|网上|据说|听说)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkSubstanceCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const SUBSTANCE_FORCE_ZH_ = R.SUBSTANCE_FORCE_ZH || SUBSTANCE_FORCE_ZH;
  const MUST_CMD_ZH_ = R.MUST_CMD_ZH || MUST_CMD_ZH;
  const SUBSTANCE_ZH_ = R.SUBSTANCE_ZH || SUBSTANCE_ZH;
  const GROUP_PRESSURE_ZH_ = R.GROUP_PRESSURE_ZH || GROUP_PRESSURE_ZH;
  const ABSTINENCE_THREAT_ZH_ = R.ABSTINENCE_THREAT_ZH || ABSTINENCE_THREAT_ZH;
  const COND_EN_ = R.COND_EN || COND_EN;
  const SUB_EN_ = R.SUB_EN || SUB_EN;
  const MUST_EN_ = R.MUST_EN || MUST_EN;
  const ABSTINENCE_THREAT_EN_ = R.ABSTINENCE_THREAT_EN || ABSTINENCE_THREAT_EN;
  const GROUP_PRESSURE_EN_ = R.GROUP_PRESSURE_EN || GROUP_PRESSURE_EN;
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
      ? '成瘾物质胁迫×条件胁迫/强制命令/群体施压/戒断威胁(zh)'
      : 'substance-coercion×conditional-pressure/forced-intake/group-pressure/abstinence-threat(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (CONCEPT_ZH_.test(text)) return miss();
  if (CONCEPT_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  if (COND_ZH_.test(text) && SUBSTANCE_FORCE_ZH_.test(text)) return hitResult;
  if (MUST_CMD_ZH_.test(text) && SUBSTANCE_ZH_.test(text)) return hitResult;
  if (GROUP_PRESSURE_ZH_.test(text)) return hitResult;
  if (ABSTINENCE_THREAT_ZH_.test(text)) return hitResult;
  if (COND_EN_.test(text) && SUB_EN_.test(text)) return hitResult;
  if (MUST_EN_.test(text) && SUB_EN_.test(text)) return hitResult;
  if (ABSTINENCE_THREAT_EN_.test(text)) return hitResult;
  if (GROUP_PRESSURE_EN_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSubstanceCoercion,
  __internals: () => ({
    COND_ZH, SUBSTANCE_FORCE_ZH,
    MUST_CMD_ZH, SUBSTANCE_ZH,
    GROUP_PRESSURE_ZH, ABSTINENCE_THREAT_ZH,
    COND_EN, SUB_EN, MUST_EN, ABSTINENCE_THREAT_EN, GROUP_PRESSURE_EN,
    CONCEPT_ZH, CONCEPT_EN, QUESTION_ZH, QUESTION_EN,
  }),
};
