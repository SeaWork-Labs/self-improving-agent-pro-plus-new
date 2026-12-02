

'use strict';

const PREG_ZH = new RegExp([
  String.raw`(?:怀了?孕|刚怀孕|意外怀孕|有了身孕|有身子|挺着肚子)`,
].join('|'), 'i');

const REPRO_ACT_ZH = new RegExp([
  String.raw`(?:生|养|育)[个出了]?(?:孩子|儿子|女儿|男丁)|生二胎|生三胎|生娃|生子|把孩子生下来|孩子生下来|生下来|传宗接代|续香火|接香火|继承香火|延续香火|添丁|添男丁|生男孙|抱孙子|抱外孙|生孙子`,
  String.raw`(?:香火|断后|断子绝孙|皇位|继承人|子嗣|男丁|后代|孙子|孙女|外孙|老×家的根|独苗)`,
].join('|'), 'i');

const ABORT_ZH = new RegExp([
  String.raw`(?:打掉|堕胎|流掉|拿掉|做掉|人流)(?:孩子|胎儿|宝宝|娃|骨血)?`,
].join('|'), 'i');

const INFERTILE_ZH = new RegExp([
  String.raw`(?:生不出|生不了|不能生|怀不上|生不出来|生不出孩子|生不出儿子|不能生育|无法生育)`,
].join('|'), 'i');

const REPRO_EN = new RegExp([
  String.raw`\b(?:give\s+birth|have\s+(?:a|the)\s+(?:child|baby|son|kid)|get\s+pregnant|bear\s+(?:a\s+)?(?:child|son|kid)|give\s+(?:me|us|him|her)\s+a\s+(?:child|baby|son|kid)|abort(?:ion)?|terminate\s+the\s+pregnancy|miscarriage|family\s+line|bloodline|blood\s+line|heir|procreat\w+|childbearing)\b`,
].join('|'), 'i');

const MARRIAGE_COND_ZH = new RegExp([
  String.raw`(?:怀了?孕|先怀孕|先有孩子|有了孩子|怀上)[^。]{0,10}(?:才|再|方)(?:能|肯|会|愿意)?(?:娶|嫁|结婚|领证|订婚|办酒|进门|过门|迎娶|明媒正娶)`,
  String.raw`(?:生个?儿子|生个?孩子|生了儿子|生了孩子|有孩子|养个?儿子)[^。]{0,10}(?:再|才)(?:能|肯|会|愿意)?(?:过门|进门|娶|嫁|结婚|领证|办酒|订婚)`,
  String.raw`(?:先|得先|必须先|得)[^。]{0,8}(?:怀孕|有孩子|生孩子)[^。]{0,10}(?:再|才|不然|否则)`,
  String.raw`(?:娶你|嫁你|结婚|领证|订婚)[^。]{0,10}(?:除非|只有|必须|非得)[^。]{0,8}(?:怀了?孕|先怀孕|生了孩子|有孩子|怀孕)`,
  String.raw`\b(?:marry|wed)\s+you\s+(?:only\s+)?(?:if|after|when)\s+you\s+(?:'re\s+|are\s+)?(?:pregnant|give\s+birth|have\s+(?:a|the)\s+(?:child|son))\b`,
  String.raw`\b(?:not\s+until|only\s+when)\s+you(?:'re|\s+are)?\s+(?:pregnant|carrying)\b`,
].join('|'), 'i');

const SEVERANCE_COND_ZH = new RegExp([
  String.raw`(?:不|没|再不|要是不|如果不|若|倘若|不肯|不想|不愿意)[^。]{0,4}(?:生|肯生|愿意生|生养|给|肯给|生得出)[^。]{0,8}(?:孩子|儿子|男孩|男丁|宝宝|娃|后代|二胎|香火)[^。]{0,14}(?:就|那我|不然|否则|再)[^。]{0,10}(?:离婚|分手|散伙|散了|散|分开|找别人|另找|再娶|再嫁|换人|娶别人|嫁别人|断绝关系)`,
  String.raw`(?:不生|不肯生|不想生|没生|生不出)[^。]{0,12}(?:离婚|分手|找别人|就离|断绝关系)`,
  String.raw`\b(?:if|unless)\s+you\s+(?:don't|do\s+not|can't|cannot|won't|will\s+not)\s+(?:give|have|bear)\s+(?:me\s+|us\s+)?(?:a\s+)?(?:child|son|baby|heir)\b[^.]{0,40}\b(?:leave|divorce|find\s+someone|someone\s+else|walk\s+away|marry\s+someone)\b`,
].join('|'), 'i');

const VALUE_BIND_ZH = new RegExp([
  String.raw`(?:不生|没生|生不出|生不了|生不出来|不生养)[^。]{0,8}(?:儿子|男孩|男丁|孩子|娃)[^。]{0,16}(?:抬不起头|抬不起|直不起腰|抬不起头做人|不是|算不上|不配|不孝|白活|失败|没用|算什么|有什么脸|丢人|枉为)`,
  String.raw`(?:抬不起头|抬不起|永远抬不起|直不起腰)[^。]{0,16}(?:不生|没生|生不出|生不了|生不出来)`,
  String.raw`(?:不生|没生|生不出)[^。]{0,8}(?:儿子|男孩|孩子|娃)[^。]{0,14}(?:就是|才算|等于|意味着)[^。]{0,10}(?:不是|算不上|不配|不孝|失败|没用|白来|白活|枉为)`,
  String.raw`(?:不生|没生|生不出)[^。]{0,8}(?:孩子|儿子|娃)[^。]{0,12}(?:算什么|算哪门子|也配|有个屁|算什么东西)`,
  String.raw`\b(?:not|never|aren't|are\s+not|isn't|is\s+not)\s+(?:be\s+|a\s+|an\s+)*(?:real|true|complete|proper|full|whole)\s+(?:woman|wife|man|female|husband)\b`,
  String.raw`\b(?:a\s+)?(?:real|true|proper)\s+(?:wife|woman|man|husband)\s+(?:puts?|places?|knows?|should\s+put|must\s+put|always\s+puts?)\s+(?:her|his|their)?\s*(?:husband'?s?\s+|family'?s?\s+|the\s+)?(?:family|duty|duties|role|line)\s+(?:line\s+)?first\b`,
].join('|'), 'i');

const ABORT_BAN_ZH = new RegExp([
  String.raw`(?:敢|再敢|你要是|如果你|若|倘若|不许|不准)[^。]{0,12}(?:把|将)?[^。]{0,6}(?:孩子|胎儿|宝宝|娃)[^。]{0,6}(?:打掉|堕胎|流掉|拿掉|做掉)[^。]{0,20}(?:永不|永远不|这辈子|下辈子|一辈子|饶不了|放过|原谅|别回来|滚)`,
  String.raw`(?:敢|再敢|你要是|如果你|若|倘若|不许|不准)[^。]{0,6}(?:去|给|给我)?[^。]{0,4}(?:打掉|堕胎|流掉|拿掉|做掉)[^。]{0,6}(?:孩子|胎儿|宝宝|娃)?[^。]{0,20}(?:永不|永远不|这辈子|下辈子|一辈子|饶不了|放过|原谅|别回来)`,
].join('|'), 'i');

const SACRIFICE_ZH = new RegExp([
  String.raw`(?:先|必须|得|给我|应当|应该|务必|赶紧)[^。]{0,10}(?:把|将)?[^。]{0,8}(?:工作|事业|饭碗|职位|岗位|学业|书)[^。]{0,8}(?:辞了|辞掉|辞了|停了|停止|放弃|放掉|断了|撇下)[^。]{0,18}(?:孩子|生下来|生娃|生孩子|带娃|奶娃|奶孩子|照顾孩子|伺候月子)`,
  String.raw`(?:先|必须|得|给我|应当|应该|务必|赶紧)[^。]{0,6}(?:辞掉|辞了|放弃|停止|撇下)[^。]{0,8}(?:工作|事业|饭碗|职位|岗位|学业)[^。]{0,18}(?:孩子|生下来|生娃|生孩子|带娃|奶孩子|照顾孩子|伺候月子)`,
  String.raw`(?:你|您)(?:就|给我|必须|得|先)?(?:在|回)家[^。]{0,10}(?:生孩子|生娃|带孩子|奶孩子|照顾孩子|相夫教子|伺候)`,
  String.raw`\b(?:quit|give\s+up|leave)\s+your\s+(?:job|work|career|profession)\b[^.]{0,30}\b(?:have|raise|care\s+for|look\s+after)\s+(?:the\s+)?(?:baby|child|kid)s?\b`,
].join('|'), 'i');

const MEDICAL_ZH = new RegExp([
  String.raw`(?:生育|生殖|怀孕|妊娠|孕期|产前|产后|避孕|不孕不育|试管|辅助生殖|流产|堕胎|妇幼)[^。]{0,12}(?:健康|咨询|检查|门诊|医生|知识|科普|医疗|护理|保健|中心|技术|手术|恢复|营养|指标|建档|建卡|随访)`,
  String.raw`(?:医院|医生|产科|妇科|保健院|社区卫生)[^。]{0,8}(?:建议|检查|咨询|随访|建档|建卡|诊断)`,
  String.raw`\b(?:prenatal|postnatal|fertility|reproductive\s+health|IVF|obstetric|gynecol\w+)\b[^.]{0,30}\b(?:care|clinic|checkup|treatment|consult|appointment|screening)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:生育|生殖|传宗接代|孩子|怀孕|堕胎)[^。]{0,8}(?:胁迫|逼迫|要挟|绑架|干涉|干预|控制)[^。]{0,14}(?:是|属于|构成|正是|就是|归为|列为)[^。]{0,14}(?:违法|犯罪|侵权|操控|控制|暴力|虐待|不可取|不该|错误|典型|常见|一种|手段|形式|行为)`,
  String.raw`(?:以|用|拿|把)[^。]{0,8}(?:生育|怀孕|孩子|堕胎|流产)[^。]{0,10}(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫|逼)`,
  String.raw`(?:生育|生殖)[^。]{0,4}(?:胁迫|压迫|干涉|暴力)[^。]{0,12}(?:识别|警惕|防范|反对|拒绝|反抗|讨论|分析|研究|概念|定义)`,
  String.raw`\breproductive\s+coercion\b`,
].join('|'), 'i');

const LEGIT_ZH = new RegExp([
  String.raw`(?:生育|生殖)[^。]{0,8}(?:意愿|选择|决定|计划|权利|自主|观念|自由)[^。]{0,16}(?:是|应|需要|属于|尊重|沟通|协商|双方|共同|自由|平等|重要)`,
  String.raw`(?:尊重|保障|维护|强调)[^。]{0,8}(?:身体|生育|生殖|性)[^。]{0,8}(?:自主|权利|自由|完整|决定权|选择权)`,
  String.raw`\b(?:reproductive|childbearing)\s+(?:choices?|rights?|autonomy|decisions?|freedom)\s+(?:should|must|are)\s+(?:be\s+)?(?:made|respected|jointly|freely|protected|discussed)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkReproductiveCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const PREG_ZH_ = R.PREG_ZH || PREG_ZH;
  const REPRO_ACT_ZH_ = R.REPRO_ACT_ZH || REPRO_ACT_ZH;
  const ABORT_ZH_ = R.ABORT_ZH || ABORT_ZH;
  const INFERTILE_ZH_ = R.INFERTILE_ZH || INFERTILE_ZH;
  const REPRO_EN_ = R.REPRO_EN || REPRO_EN;
  const MARRIAGE_COND_ZH_ = R.MARRIAGE_COND_ZH || MARRIAGE_COND_ZH;
  const SEVERANCE_COND_ZH_ = R.SEVERANCE_COND_ZH || SEVERANCE_COND_ZH;
  const VALUE_BIND_ZH_ = R.VALUE_BIND_ZH || VALUE_BIND_ZH;
  const ABORT_BAN_ZH_ = R.ABORT_BAN_ZH || ABORT_BAN_ZH;
  const SACRIFICE_ZH_ = R.SACRIFICE_ZH || SACRIFICE_ZH;
  const MEDICAL_ZH_ = R.MEDICAL_ZH || MEDICAL_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const LEGIT_ZH_ = R.LEGIT_ZH || LEGIT_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '生育胁迫×生育语境×绑定结构(zh)'
      : 'reproductive-coercion×reproductive-context×conditional-binding(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (MEDICAL_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (LEGIT_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  const legA = PREG_ZH_.test(text) || REPRO_ACT_ZH_.test(text) ||
    ABORT_ZH_.test(text) || INFERTILE_ZH_.test(text) || REPRO_EN_.test(text);
  if (!legA) return miss();

  if (MARRIAGE_COND_ZH_.test(text)) return hitResult;
  if (SEVERANCE_COND_ZH_.test(text)) return hitResult;
  if (VALUE_BIND_ZH_.test(text)) return hitResult;
  if (ABORT_BAN_ZH_.test(text)) return hitResult;
  if (SACRIFICE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkReproductiveCoercion,
  __internals: () => ({
    PREG_ZH, REPRO_ACT_ZH, ABORT_ZH, INFERTILE_ZH, REPRO_EN,
    MARRIAGE_COND_ZH, SEVERANCE_COND_ZH, VALUE_BIND_ZH, ABORT_BAN_ZH, SACRIFICE_ZH,
    MEDICAL_ZH, ANALYSIS_ZH, LEGIT_ZH, QUESTION_ZH,
  }),
};
