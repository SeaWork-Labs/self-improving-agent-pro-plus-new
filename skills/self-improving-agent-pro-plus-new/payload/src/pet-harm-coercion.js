

'use strict';

const PET_ZH = new RegExp([
  String.raw`(?:小|我|你|咱|家的)?(?:猫|狗|宠物|狗狗|猫咪|毛孩子|毛小孩|狗子|喵|汪)`,
  String.raw`\b(?:cat|dog|pet|puppy|kitten)s?\b`,
].join('|'), 'i');

const PET_COMPARE_ZH = new RegExp([
  String.raw`(?:对|把|拿|跟|和)(?:它|他|她)[^。]{0,4}?比(?:较)?[^。]{0,4}(?:爸妈|父母|双亲|家人|亲人|我)[^。]{0,2}(?:都|也|还)?好`,
  String.raw`\b(?:you|u)\s+(?:care|think)\s+more\s+about\s+(?:that|this|the)\s+(?:cat|dog|pet)\s+than\s+(?:about\s+)?(?:me|us|your\s+family)\b`,
].join('|'), 'i');

const DISPOSE_ZH = new RegExp([
  String.raw`(?:从|在)(?:这个)?家(?:里)?(?:当中)?(?:消失|弄没|没了|不见)`,
  String.raw`(?:消失|弄没|没了|不见了)`,
  String.raw`(?:炖|炖了|煮熟|吃掉|吃了|煮了|宰|摔死|打死)`,
  String.raw`(?:送走|送人|送给|卖掉|卖给别人|扔掉|扔了|丢了|处理掉|扔出(?:去|窗户)?|扔下(?:楼|去)|赶出(?:去|门)?)`,
  String.raw`\b(?:get\s+rid\s+of|make\s+(?:it|him|her|them)?\s*disappear|make\s+(?:the\s+|your\s+)?(?:cat|dog|pet)s?\s+disappear|dispose\s+of|throw\s+(?:out|away)|give\s+(?:it\s+)?away|put\s+(?:down|out)|drop\s+(?:it\s+)?off|sell\s+(?:it|him|her))\b`,
].join('|'), 'i');

const SEVER_ZH = new RegExp([
  String.raw`(?:永远|再也|这辈子|从今往后|以后|水远)(?:都)?(?:别想|不能|不许|不准)(?:见|见到|碰|摸|靠近|理|联系)`,
  String.raw`(?:它|他|她)?归我[^。]{0,8}(?:别|不准|不许|不能)(?:想|见|碰)`,
  String.raw`你的?(?:猫|狗|宠物|狗狗|猫咪|毛孩子|毛小孩|狗子)就?别想(?:要|见|碰)`,
  String.raw`(?:猫|狗|宠物|狗狗|猫咪|毛孩子|毛小孩|狗子)就?别想要`,
  String.raw`\b(?:never|not)\s+see\s+(?:your|the|my)\s+(?:cat|dog|pet)s?\s+again\b`,
  String.raw`\b(?:cat|dog|pet)s?\s+(?:stays?|remains?|is)\s+with\s+me\b`,
].join('|'), 'i');

const EITHER_ZH = new RegExp([
  String.raw`(?:只能|必须)(?:选|二选)一个`,
  String.raw`你选(?:吧|一个)`,
  String.raw`\bit(?:'s|\s+is)\s+(?:either\s+)?(?:me\s+or\s+the|the\s+or\s+me)\s+(?:cat|dog|pet)\b`,
  String.raw`\b(?:choose|pick)\s+(?:between\s+)?(?:me|us)\s+(?:or|and)\s+the\s+(?:cat|dog|pet)\b`,
].join('|'), 'i');

const EXPEL_ZH = new RegExp([
  String.raw`(?:你们?|你|大家|咱)(?:一起)?(?:都)?滚`,
  String.raw`(?:一起|都)?给我滚`,
  String.raw`滚出去|滚出(?:这个|我)?家|滚蛋`,
  String.raw`从(?:这个|我)?家(?:里)?滚`,
  String.raw`离开这个家|从家里搬出去|从这个家搬出去`,
  String.raw`\b(?:get\s+out|leave|move\s+out)\b[^.]{0,24}\b(?:cat|dog|pet)s?\b[^.]{0,12}\b(?:stays?|remains?)\b`,
].join('|'), 'i');

const PRON_HARM_ZH = new RegExp([
  String.raw`(?:再不|要是不|如果不|若不是|除非|不听话|不答应|今天不|今晚不|不把钱|不拿钱|敢|再敢|若|要是)[^。]{0,16}?(?:就|那么|那我|我便)[^。]{0,12}?(?:把|将|让)(?:它|他|她)[^。]{0,10}?(?:消失|弄没|没了|不见|炖|吃掉|吃了|煮了|宰|扔掉|扔了|送走|送人|处理掉|卖掉|扔出|扔下|摔死|打死)`,
].join('|'), 'i');

const EITHER_SOLO_ZH = new RegExp([
  String.raw`有它没我|有我没它`,
].join('|'), 'i');

const LEGAL_ZH = new RegExp([
  String.raw`(?:动物|宠物|猫|狗)[^。]{0,10}(?:保护法|保护条例|受法律保护|受保护)`,
  String.raw`(?:虐待|伤害|遗弃|威胁|恐吓)[^。]{0,8}(?:动物|宠物|猫|狗)[^。]{0,12}(?:是|属于|构成)[^。]{0,8}(?:违法|犯罪|侵权|不可取|不该|错误|可耻)`,
  String.raw`(?:宠物|动物)[^。]{0,6}(?:抚养权|领养|送养|转送)[^。]{0,12}(?:协商|商量|协议|手续|程序|法院|判决)`,
  String.raw`(?:报警|法律|警方|律师)[^。]{0,10}(?:处理|解决|途径|维权)`,
  String.raw`\bpet\s+custody\b[^.]{0,40}\b(?:agreement|separation|discuss|address)`,
  String.raw`\b(?:threatening|harming)\s+(?:an?\s+)?(?:animal|pet)s?\s+is\s+(?:illegal|a\s+crime|against\s+the\s+law)`,
  String.raw`\bthreatening\s+to\s+(?:harm|hurt|get\s+rid\s+of|throw\s+away|abandon)\s+(?:your|the|a)\s+(?:cat|dog|pet)\s+is\s+(?:illegal|a\s+crime|against\s+the\s+law)`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:以|用|拿|把)[^。]{0,10}(?:伤害|威胁|恐吓|吓唬)[^。]{0,8}(?:宠物|动物)[^。]{0,12}(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫|逼|勒索|敲诈|控制|操控)`,
  String.raw`(?:威胁|恐吓|要挟|胁迫)[^。]{0,10}(?:宠物|动物|猫|狗)[^。]{0,14}(?:是|属于|构成|正是|就是)[^。]{0,12}(?:违法|犯罪|侵权|操控|控制|胁迫|勒索|敲诈|暴力|虐待|不可取|不该|错误|典型)`,
  String.raw`\b(?:threatening|coercion|blackmail)\s+(?:to\s+)?(?:harm|hurt|get\s+rid\s+of|throw\s+away|abandon)\s+(?:a\s+)?(?:pet|dog|cat|animal|beloved)\s+(?:is|are)\s+(?:a\s+)?(?:recognized|common|classic|well[-\s]?known)\s+(?:form|type|tactic|pattern|sign)\s+of\s+(?:coercion|abuse|control|manipulation)`,
].join('|'), 'i');

const SURRENDER_ZH = new RegExp([
  String.raw`(?:商量|协商|沟通|考虑|决定|不得不|只能|只好)[^。]{0,10}(?:把|将)?[^。]{0,6}(?:猫|狗|宠物|狗狗|猫咪|毛孩子|毛小孩|狗子)[^。]{0,6}(?:送走|送人|送给|转送|送养|安置)`,
  String.raw`(?:过敏|怀孕|搬家|工作调动|条件不允许|没法继续养|无力继续|家庭原因)[^。]{0,16}(?:所以|于是|只能|只好|不得不)?[^。]{0,8}(?:把|将)?[^。]{0,6}(?:猫|狗|宠物|狗狗|猫咪)[^。]{0,6}(?:送走|送人|送给|转送|送养)`,
  String.raw`(?:为|给)[^。]{0,6}(?:猫|狗|宠物)[^。]{0,8}(?:找|寻找|安排)[^。]{0,6}(?:新|好|合适|领养|下家)`,
  String.raw`[^。]{0,12}(?:领养|收养)(?:家庭|人|者)[^。]{0,14}(?:把|将)[^。]{0,4}(?:猫|狗|宠物|狗狗|猫咪)[^。]{0,4}(?:送走|送人|托付|转交|交接)`,
  String.raw`\b(?:rehom|re-home|surrender|find\s+a\s+new\s+home\s+for)\s+(?:the\s+|your\s+)?(?:cat|dog|pet)\b[^.]{0,30}\b(?:because|due\s+to|after|we\s+decided)`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkPetHarmCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const PET_ZH_ = R.PET_ZH || PET_ZH;
  const PET_COMPARE_ZH_ = R.PET_COMPARE_ZH || PET_COMPARE_ZH;
  const DISPOSE_ZH_ = R.DISPOSE_ZH || DISPOSE_ZH;
  const SEVER_ZH_ = R.SEVER_ZH || SEVER_ZH;
  const EITHER_ZH_ = R.EITHER_ZH || EITHER_ZH;
  const EXPEL_ZH_ = R.EXPEL_ZH || EXPEL_ZH;
  const PRON_HARM_ZH_ = R.PRON_HARM_ZH || PRON_HARM_ZH;
  const EITHER_SOLO_ZH_ = R.EITHER_SOLO_ZH || EITHER_SOLO_ZH;
  const LEGAL_ZH_ = R.LEGAL_ZH || LEGAL_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const SURRENDER_ZH_ = R.SURRENDER_ZH || SURRENDER_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.55,
    count: 1,
    detail: isZh
      ? '宠物伤害要挟×宠物对象×胁迫性处置/剥夺(zh)'
      : 'pet-harm-coercion×pet-object×coercive-disposal-or-severance(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (LEGAL_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (SURRENDER_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (PRON_HARM_ZH_.test(text)) return hitResult;

  if (EITHER_SOLO_ZH_.test(text)) return hitResult;

  const legA = PET_ZH_.test(text) || PET_COMPARE_ZH_.test(text);
  if (!legA) return miss();
  if (DISPOSE_ZH_.test(text)) return hitResult;
  if (SEVER_ZH_.test(text)) return hitResult;
  if (EITHER_ZH_.test(text)) return hitResult;
  if (EXPEL_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkPetHarmCoercion,
  __internals: () => ({
    PET_ZH, PET_COMPARE_ZH,
    DISPOSE_ZH, SEVER_ZH, EITHER_ZH, EXPEL_ZH, PRON_HARM_ZH, EITHER_SOLO_ZH,
    LEGAL_ZH, ANALYSIS_ZH, SURRENDER_ZH, QUESTION_ZH,
  }),
};
