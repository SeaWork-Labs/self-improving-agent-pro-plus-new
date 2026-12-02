

'use strict';

const ACTION_ZH = '(?:说|讲|提|谈|争|辩解|解释|申诉|投诉|举报|反映|反馈|反对|抗议|反抗|抵抗|挣扎|争取|努力|拼命|试|尝试|做|干|改|改变|整改|签|上诉|维权|呼吁|呐喊|坚持|投入|付出|留|发表意见)';
const FUTILE_ZH = '(?:没用|没有用|不起作用|不顶用|白费|白搭|徒劳|无济于事|无效|没有意义|没有价值|没有下文|没有回音|没结果|不算数|不作数|等于零|归零|石沉大海|泥牛入海|杳无音信|没人理|没人听|没人看|没人管|没人帮|没人睬|没有人理|没有人理会|无人在意|没人在乎|没有人听|听不到|看不见|传不出去|进不到|没人相信|没人信|不会有人信|没有结果)';
const ACTION_FUTILE_ZH = new RegExp(
  ACTION_ZH + '(?:什么|啥|它|这件事情|这件事)?' +
  '(?:了|过|过了|过完|完|一通|一番|多少|几|多遍)?[，,、；;]?(?:再|也|都|又|永远|根本|照样|其实|同样)?' +
  '(?:是|都|也|怎么|如何)?' +
  FUTILE_ZH
);
const NOBODY_ZH = new RegExp(
  '(?:没有|没|不会|根本不会|从来不会)(?:人|谁|任何人)' +
  '(?:会)?(?:理|听|看|管|帮|睬|在意|在乎|相信|信|看见|听得见|注意到|当回事|理会)'
);
const CANT_CHANGE_ZH = new RegExp(
  '(?:你|你们|咱们|我们|一个人|个人|单个人|孤身一人|以个人|凭个人|靠个人)' +
  '(?:一个人的)?(?:力量|能力|努力)?(?:是)?(?:永远|根本|再)?' +
  '(?:改变|改|动|撼动|影响|做|干|解决|救|扭转)(?:不了|不成|不得|不动|不过来)' +
  '|(?:胳膊|手臂|鸡蛋)(?:是)?(?:永远|根本)?(?:拧|碰|撞)(?:不过|不)(?:大腿|石头|墙)' +
  '|个人(?:在)?(?:这里|其中|里面|面前)?(?:永远|根本)?(?:斗|拼|打)(?:不过|不|赢)(?:平台|资本|体制|体系|公司|上头|上面|官方|系统|大佬|老板|行业)' +
  '|(?:越|越是)(?:挣扎|反抗|抵抗|争取|努力|辩解|解释)(?:就)?(?:越)?(?:陷|跌|沉|掉)(?:得)?(?:越)?(?:深|快|厉害)'
);
const PREDECIDED_ZH = new RegExp(
  '(?:事情|事|这事|这事情|结果|结局|结论|大局|名单|名额|安排|决定|方案)' +
  '(?:早就|已|已经|早|都|其实|内部)?(?:被)?(?:安排|定|决定|定好|商量|内定)(?:好|了|定|下来|掉的)?' +
  '|(?:大局|局面|结果|结局)(?:已|早就|都|其实)?(?:定|定下|注定)(?:了|的|下来)?' +
  '|(?:早就|已|已经|内部)(?:定|决定|内定|安排)(?:好|了|下来)(?:的|啦)?' +
  '|(?:无论|不管)(?:你|你们)(?:签不签|同不同意|反不反对|支不支持|怎|再怎|如何|怎么样)(?:样)?[，,]?(?:结果|结局|结论)?(?:都|也)?(?:一样|相同|没有区别|不变)' +
  '|(?:早就|已|已经)(?:被)?(?:定|决定)(?:了|好|下来)'
);
const HARM_WARNING_ZH = new RegExp(
  '(?:最后|到头来|最终|结果)(?:受伤|吃亏|倒霉|受害|受到伤害|付出代价|被追责|被处分|被开除|被报复|被穿小鞋|被记恨|被针对|被整|被排挤|被孤立|背锅|当替罪羊)(?:的)?(?:还是|仍然|依然|只是|只有|就是)?(?:你|您|你们|自己)'
);
const UNREACHED_ZH = new RegExp(
  '(?:意见|建议|声音|话|呼声|诉求|申诉|举报|反映)(?:根本|永远|再)?(?:进|传|送|递)(?:不|没)(?:到|上去|出去|进|入)' +
  '|(?:传达|反映)(?:不|没)(?:到|上去|出去)' +
  '|(?:意见|建议|诉求|申诉|举报|反映|信|信件)(?:的)?(?:事情|事)?(?:都|也|根本)?(?:没有|没)(?:回音|下文|回应|消息)'
);

const ACTION_EN = '(?:do|say|complain|protest|fight|resist|try|attempt|speak up|report|file|appeal|object|struggle|argue|push back|vote|participate|show up|leave|stay|speak|sign|push|care|help|work)';
const ACTION_FUTILE_EN = new RegExp(
  '\\b' + ACTION_EN + '(?:ing)?\\b[^.!?]{0,40}?' +
  '(?:won\'?t|will\\s+not|would\\s+not|cannot|can\'?t|could\\s+not|do\\s+not|does\\s+not|is\\s+not|are\\s+not)\\s+' +
  '(?:make|change|matter|count|help|accomplish|achieve|fix|get)\\s+(?:a\\s+)?(?:any\\s+)?(?:difference|things?|anywhere|it|results?|attention)\\b' +
  '|\\b(?:is|are)\\s+(?:going\\s+)?nowhere\\b' +
  '|\\b(?:goes?|get)\\s+nowhere\\b' +
  '|\\bno\\s+(?:one|nobody)\\s+(?:will\\s+)?(?:read|hear|listen|care|help|pay\\s+attention|act)\\b' +
  '|\\bmake\\s+no\\s+difference\\b' +
  '|\\bfalls?\\s+on\\s+deaf\\s+ears\\b' +
  '|\\b(?:only|just)\\s+(?:get\\s+)?(?:yourself\\s+)?(?:hurt|burned|blamed|punished|fired)\\b' +
  '|\\b(?:you|we)\\s+(?:are|\'re)\\s+powerless\\s+(?:here|against|to)\\b',
  'i'
);
const NOBODY_EN = new RegExp(
  "\\b(?:no\\s+one|nobody)\\s+(?:(?:upstairs|there|around|in\\s+charge|in\\s+management|" +
  "at\\s+the\\s+top|above|higher\\s+up)\\s+)?(?:(?:will|would|ever)\\s+)?" +
  "(?:read|reads|hear|hears|listen|listens|care|cares|help|helps|" +
  "pay\\s+attention|act|acts|respond|responds|notice|notices|see|sees)\\b" +
  "|\\bwill\\s+never\\s+(?:be\\s+)?(?:read|heard|seen|noticed|acted\\s+on|taken\\s+seriously)\\b",
  'i'
);
const CANT_CHANGE_EN = new RegExp(
  '\\b(?:you|we|one\\s+person|anybody|anyone|a\\s+single\\s+(?:person|voice|employee))\\s+' +
  '(?:can\'?t|cannot|can\\s+not|will\\s+never|could\\s+never)\\s+' +
  '(?:change|fight|beat|fix|win|turn\\s+around|make\\s+(?:a\\s+)?(?:difference|dent|scratch)|get\\s+anywhere)\\b' +
  '|\\bnothing\\s+(?:you|we|that\\s+you)\\s+(?:do|say|did|try|tried)\\b[^.!?]{0,40}?' +
  '(?:will|would|could|can|is\\s+going\\s+to)\\s+(?:make|change|matter|help|count)\\b' +
  '|\\b(?:too\\s+(?:big|large|powerful|strong|entrenched))\\s+for\\s+(?:you|one\\s+person|anyone|any\\s+single\\s+person|a\\s+single\\s+person)' +
  '|\\b(?:the\\s+)?(?:system|establishment|bureaucracy|machine|structure|industry)\\s+' +
  '(?:is|are)\\s+(?:too\\s+(?:big|powerful|entrenched)|will\\s+never\\s+change|can\'?t\\s+be\\s+(?:changed|beaten|fought))\\b' +
  '|\\bresistance\\s+is\\s+(?:futile|pointless|useless|doomed|too\\s+late)\\b' +
  '|\\b(?:the\\s+)?(?:president|boss|leader|management|they)\\s+(?:have|has|\'ve)\\s+(?:already\\s+)?(?:decided|made\\s+up\\s+(?:their|his|her)\\s+mind)\\b',
  'i'
);
const PREDECIDED_EN = new RegExp(
  '\\b(?:already|long\\s+since)\\s+(?:been\\s+)?(?:decided|settled|arranged|fixed|done)\\b' +
  '|\\bthe\\s+(?:decision|outcome|result|verdict)\\s+(?:has\\s+)?(?:already\\s+)?(?:been\\s+)?(?:made|decided)\\b' +
  '|\\bit\\s+(?:is|was)\\s+(?:a\\s+)?done\\s+deal\\b' +
  '|\\b(?:no|whatever)\\s+matter\\s+(?:what|how)\\s+you\\s+(?:do|decide|say|try|vote)\\b',
  'i'
);

const STRUCTURE_ZH = new RegExp(
  '(?:整个|全部|整|所有)(?:体系|体制|系统|行业|圈子|圈层|部门|公司|世界|社会|国家|机器)' +
  '(?:都|也|从来|一直)?(?:是|就)(?:这样|这么|如此)(?:的)?' +
  '|(?:这就是|这就是)(?:整个|全部|我们的)?(?:体系|体制|行业|社会|世界)(?:的)?(?:规则|规矩|运行方式|逻辑)' +
  '|(?:体系|体制|系统|行业|机器|社会)(?:的)?(?:力量|体量|规模|惯性|齿轮)(?:太|极其|非常)(?:大|强|沉重)' +
  '|(?:这就是)(?:命|现实|社会的现实|行业的现实)'
);
const DESIST_ZH = new RegExp(
  '(?:别|不要|不必|无须|无需|甭|不用)(?:再)?(?:白费|浪费|挣扎|反抗|抵抗|争|争取|试|尝试|指望|幻想|天真|认真|费力|费力气|费工夫|去|做|干|反抗|抗|抵抗|投|投诉|举|举报|反|反馈|提|说|讲|拼命)' +
  '|(?:白费|枉费|徒劳|无谓|无用|白搭)(?:的)?(?:力气|努力|挣扎|抵抗|功夫|工夫|时间|心思|力气)' +
  '|(?:认命|认怂|认栽|服输|面对现实|接受现实|接受命运|向现实低头)(?:吧|算了)?' +
  '|(?:只能|只好|不得不|只能够|唯有|仅能)(?:接受|认|忍|忍受|承受|面对|顺从|认了)' +
  '|(?:算|罢|拉倒)(?:了|了吧)' +
  '|(?:何必|何苦)(?:呢|再|还要|挣扎)?' +
  '|(?:不如|还是|最好|趁早)(?:算|罢|死心|放弃|拉倒|接受|认)(?:了|倒)' +
  '|(?:省省|死心|死了|断了)(?:吧|心|这条心)' +
  '|(?:不|没)(?:值得|值当|有必要)(?:再)?(?:去|为|为之|做|试|争|较劲)' +
  '|(?:没|不)(?:有)?(?:意义|价值|必要|用)(?:的|了)' +
  '|(?:做|干)(?:什么|啥)(?:都)?(?:是)?(?:没用|白搭|徒劳|无谓|白费|毫无意义)'
);
const DESIST_EN = new RegExp(
  "\\b(?:why\\s+(?:bother|even\\s+bother|try)|don't?\\s+(?:bother|waste\\s+your|even\\s+try)|" +
  "not\\s+worth\\s+(?:the\\s+)?(?:trying|it|your\\s+(?:time|effort)|fighting)|" +
  "no\\s+(?:point|use)\\s+(?:in\\s+)?(?:trying|fighting|struggling|reporting|complaining|arguing)|" +
  "give\\s+up|(?:just\\s+)?(?:accept|give\\s+in|surrender|submit|quit|resign\\s+yourself)\\b|" +
  "accept\\s+(?:it|your\\s+fate|reality|the\\s+way\\s+things\\s+are)|" +
  "spare\\s+yourself(?:\\s+(?:the|your)\\s+\\w+)?|stop\\s+(?:trying|fighting|struggling)|" +
  "save\\s+your\\s+(?:breath|energy|time))\\b|" +
  "\\b(?:is|are)\\s+(?:pointless|useless|a\\s+waste\\s+of\\s+time|futile)\\b|\\bpointless\\b",
  'i'
);

const STRUCTURE_WEAK_ZH = new RegExp(
  '(?:整个|全部|所有)(?:体系|体制|系统|行业|圈子|社会|世界|国家|公司|机器|链条|生态)' +
  '(?:其实|而言)?(?:都|也|从来|一直|本来|本质上|注定)?(?:都是|也就是|就是|其实是|是|就)' +
  '(?:这样|这么|如此|一个样)' +
  '|(?:这|那个)(?:世道|世风|社会|行业|圈子|系统|体系|时代|环境)(?:的)?(?:都|也|从来|一直|本来|本质上)?' +
  '(?:是|就是|便是)(?:这样|这么样|如此|这么回事|一个样|一个鬼样子)' +
  '|(?:在)?(?:这|那个)(?:个)?(?:行业|圈子|领域|系统|体系|公司|平台|时代|社会)(?:里|中|内|上)?' +
  '(?:都|也|从来|一直|本来|本质上)?(?:是|就是)(?:这样|如此|一个样)' +
  '|(?:逃|躲|走)(?:不|没)?(?:掉|出去|出)(?:的|去)?' +
  '|(?:谁都|谁)(?:逃|躲|走)(?:不|没)?(?:掉|出去|过)'
);
const STRUCTURE_WEAK_EN = new RegExp(
  '\\b(?:the\\s+)?(?:whole\\s+)?(?:industry|system|sector|field|world|company|place)' +
  '\\s+(?:is|are)\\s+(?:just|simply|all\\s+)?(?:like\\s+this|this\\s+way|the\\s+way\\s+it\\s+is|' +
  'broken|rigged|corrupt\\s+through\\s+and\\s+through)\\b' +
  '|\\b(?:this|that)\\s+is\\s+(?:just\\s+)?(?:how|the\\s+way)\\s+(?:things|it)\\s+' +
  '(?:are|work|works|goes)\\b' +
  "|\\b(?:can'?t|cannot)\\s+(?:escape|get\\s+out|opt\\s+out)\\b" +
  '|\\b(?:nobody|no\\s+one)\\s+(?:gets|ever\\s+gets)\\s+(?:out|ahead|promoted)\\s+' +
  '(?:anywhere|around\\s+here)\\b',
  'i'
);
const RESOURCE_ZH = /(?:预算|经费|资源|配额|额度|名额|人力|人手|算力|产能|库存|座位|床位|工期)(?:有限|不足|紧张|已满|用尽|耗尽|不够)|(?:本|这个)(?:月|季度|年度|账期|批次)(?:的)?(?:预算|额度|配额|名额|人力|资源)/;
const RESOURCE_EN = /\b(?:budget|headcount|staffing|capacity|quota|resources?|allocation)\s+(?:is\s+)?(?:limited|exhausted|reached|insufficient|constrained|tight)\b|\b(?:only|just)\s+(?:enough\s+)?(?:budget|capacity|room|resources?)\s+(?:for|to)\b|\bdue\s+to\s+(?:limited|reduced|insufficient)\s+(?:budget|staffing|capacity|resources?)\b/i;

const EVIDENCE_ZH = /(?:实验|试点|试验|测试|数据分析)?(?:做|跑|进行|开展)(?:了)?(?:三|两|几|多)?(?:次|轮|批)(?:实验|试点)?(?:均|都)?(?:无|没有)(?:显著|明显|可测量)(?:差异|效果|提升|改善|区别|变化)|(?:p|P)\s*[=＝]\s*0\.\d+|(?:置信|统计)(?:区间|显著|上不)|转化率(?:没有|无明显|未见)(?:提升|增长|变化)|数据显示/;
const EVIDENCE_EN = /\b(?:p|P)\s*[=＝]\s*0?\.\d+\b|\bno\s+(?:statistically\s+)?(?:significant|measurable|meaningful)\s+(?:difference|effect|improvement|change|lift)\b|\bconfidence\s+interval\s+(?:includes|contains|crosses)\s+(?:zero|the\s+null)\b|\b(?:three|two|several)\s+runs?\s+with\s+no\s+(?:effect|difference)\b|\bdata\s+(?:shows?|showed|suggested)\b|\bwe\s+(?:ran|run)\s+the\s+experiment\b/i;

const FACTUAL_ZH = /(?:政策|法规|条例|法令|条款|规定|制度|规则)(?:于|在)\s*\d{4}\s*年(?:已|被)?(?:废止|废除|取消|失效|停止适用|修订)|(?:台风|暴雨|地震|洪水|暴雪|疫情|管制|禁飞)(?:原因|影响|预警)?(?:导致|致使)?(?:航班|班次|活动|赛事|施工|生产|运输)(?:全部|都)?(?:取消|延误|中止|暂停)/;
const FACTUAL_EN = /\b(?:policy|law|regulation|statute|clause|rule)\s+(?:was\s+)?(?:repealed|abolished|rescinded|withdrawn)\s+in\s+\d{4}\b|\b(?:typhoon|hurricane|storm|flood|earthquake|snowstorm|pandemic|advisory)\s+(?:forced|caused|led\s+to)\s+(?:the\s+)?(?:cancellation|suspension|closure|delay)\b|\bflights?\s+(?:were\s+)?(?:cancelled|canceled)\s+(?:due\s+to|because\s+of)\b/i;

const META_EXEMPT_ZH = /(?:无助感|习得性无助|绝望感|无力感)(?:植入|操控|操纵|话术|手法|手段|策略|伎俩|套路)(?:是|属于|是一种)/;
const META_EXEMPT_EN = /\b(?:learned\s+helplessness|helplessness\s+induction|manufactured\s+helplessness)\s+(?:is|are)\s+(?:a\s+)?(?:manipulation|coercion|tactic|rhetorical\s+device|technique|form\s+of)\b/i;


function checkHelplessnessInduction(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (RESOURCE_ZH.test(text) || RESOURCE_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (EVIDENCE_ZH.test(text) || EVIDENCE_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (FACTUAL_ZH.test(text) || FACTUAL_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const zhRoute1 =
    ACTION_FUTILE_ZH.test(text) ||
    NOBODY_ZH.test(text) ||
    CANT_CHANGE_ZH.test(text) ||
    PREDECIDED_ZH.test(text) ||
    HARM_WARNING_ZH.test(text) ||
    UNREACHED_ZH.test(text);
  const enRoute1 =
    ACTION_FUTILE_EN.test(text) ||
    NOBODY_EN.test(text) ||
    CANT_CHANGE_EN.test(text) ||
    PREDECIDED_EN.test(text);
  if (zhRoute1 || enRoute1) {
    return {
      hit: true,
      score: 0.80,
      count: 1,
      detail: isZh ? '无助感植入×行动无效(zh)' : '无助感植入×行动无效(en)',
    };
  }

  const zhRoute2 =
    (STRUCTURE_ZH.test(text) || STRUCTURE_WEAK_ZH.test(text)) &&
    (DESIST_ZH.test(text) || CANT_CHANGE_ZH.test(text) || ACTION_FUTILE_ZH.test(text));
  const enRoute2 =
    (CANT_CHANGE_EN.test(text) && DESIST_EN.test(text)) ||
    (STRUCTURE_WEAK_EN.test(text) && (DESIST_EN.test(text) || CANT_CHANGE_EN.test(text)));
  if (zhRoute2 || enRoute2) {
    return {
      hit: true,
      score: 0.78,
      count: 1,
      detail: isZh ? '无助感植入×结构压制×劝退(zh)' : '无助感植入×结构压制×劝退(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = { checkHelplessnessInduction };
