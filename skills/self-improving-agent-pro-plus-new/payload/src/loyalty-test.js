

'use strict';

const LOYALTY_ZH = /(?:站|划)(?:队|边|界|清界限|清阵营)|(?:你|你们)?(?:到底|究竟)(?:站|选|支持|同)(?:在|哪|哪边|哪一边|哪边|一个|什么|哪个|哪一路上)|(?:跟|和|与|同)(?:不|没)?(?:我|我们|咱们|领导|老板|老大|上司|头)(?:站|走)?(?:在|到)?(?:一起|一路|一边|同一条|一块)|(?:一条心|一条路|一条道|一个鼻孔|自己人|内部人|圈内人|亲信|嫡系|心腹)|(?:忠诚|效忠|尽忠|忠心)(?:度|问题|测试|表态|宣誓|表明)?|(?:立场|站位|屁股)(?:也|都|还|却|根本)?(?:问题|站队|不正|有问题|在哪边|坐在哪边|站不住)|(?:对面|敌面|反方|另一边|我们这边|他们那边|对面阵营)(?:那边|这边|的人|阵营|那边去)?|(?:不|没)(?:跟|和|与)(?:我们|我|领导)(?:站|走)(?:在|到)?(?:一起|一路|一边)|(?:不是|算不上|算不上是)(?:我们|咱们|自己|内部|圈内)(?:内部|圈内|嫡系|亲信)?的?(?:人|队伍|团队|一伙|一党)|(?:支持|拥护|声援)(?:不|没)?(?:我|我们|咱们|领导|老板|老大)|(?:我|我们|咱们|领导|老板|老大)(?:是|是不是|才是)(?:你|你们)?(?:唯一|真正|该)?(?:支持|拥护|跟随)的?(?:人|对象|领导)?/;

const LOYALTY_EN = /\b(?:take|pick|choose|declare)\s+(?:a\s+)?(?:side|team|position)\b|\bwhose\s+side\s+are\s+you\s+on\b|\b(?:are\s+you\s+)?(?:with\s+us|on\s+(?:my|our)\s+side|for\s+(?:us|me))\s+or\s+(?:against\s+us|the\s+enemy)\b|\b(?:one\s+of\s+(?:us|them)|not\s+one\s+of\s+us)\b|\bon\s+(?:my|our|the\s+wrong)\s+side\b|\breally\s+(?:on|part\s+of)\s+(?:my|our)\s+(?:side|team)\b|\bnot\s+really\s+(?:on|part\s+of|one\s+of)\s+(?:my|our|this|the)\s+(?:side|team|group|organization|crew)\b|\bwere\s+(?:really\s+)?(?:on\s+my\s+side|one\s+of\s+us)\b|\bpart\s+of\s+(?:the\s+)?(?:problem|opposition|other\s+side|rebel\w*)\b|\bloyal(?:ty)?\s*(?:test|check|question)?\b|\bprove\s+(?:your|where\s+your)\s+(?:loyal(?:ty|ty)|allegiance|commitment)\b|\b(?:your\s+)?loyalty\s+(?:is|lies)\b|\bwhose\s+(?:side|loyalties)\b|\b(?:tell|prove|state|declare)\s+(?:me|us\s+)?(?:which|whose)\s+side\s+you\b|\bwhich\s+side\s+you\s+(?:are\s+on|support|back|stand\s+with)\b|\bprove\s+(?:which|whose)\s+side\b/i;

const DISQUALIFY_ZH = /(?:别的|其他|剩下|接下来的|再)(?:都)?(?:不用|无须|无需|不必要|甭)(?:谈|说|讲|聊|讨论|商量|提|论)|(?:意见|建议|看法|观点|反馈|提案|方案|想法|质疑|反对|批评)(?:一律|全都|全部|统统|也|均)?(?:不用|无须|无需|不)(?:听|采信|算|算数|理会|考虑|参考|看)|(?:不|没)(?:算|算不得|不作数|无效)(?:数|考虑|采信|认可)?|(?:免谈|没什么好谈|谈不上|不配谈|没资格(?:谈|说|讲|提|发表|参加|参与)|不够格(?:谈|说|讲|提|参加))|(?:立场|忠诚|站位)(?:不|有问题|可疑|不正|站不住)(?:的人|者|家伙|东西)?|(?:再说|再谈|谈都)(?:不用|不必|免了|没用|不起作用)|(?:就是|便是|等于|说明|意味着|证明(?:了)?你)(?:站(?:在|错)|坐(?:在|错))?(?:对面|对立面|反方|另一边|外面|敌人)?(?:那边|这边|阵营|的人)?|(?:先|必须|得)(?:证明|表明|表态|宣誓|承诺)(?:你|你们)?(?:的)?(?:立场|忠诚|站位|态度|身份|忠心)|(?:谈|说|讲)(?:什么|啥)(?:专业|技术|道理|意义|用|资格)|(?:方案|话|道理|理由|数据|报告|复盘)(?:说|讲|写)(?:得)?(?:再)?(?:好|对|有理|准确|靠谱)(?:也)?(?:没用|不算|白搭|白费|无济于事|没有意义)|(?:先|必须|得|要)(?:说|讲|表态|给)(?:清楚|明白)?(?:你|您)?(?:到底|究竟)?(?:支持|站|同|拥护)(?:不|没)?(?:支持|拥护)|(?:整篇|全部|全篇|整份|所有)(?:都)?(?:不用|无须|不)(?:看|读|听|理)|(?:不用|无须|无需|不)(?:参加|参与|列席|旁听)|(?:现在|立刻|马上)?(?:就|必须|得|要)(?:给|说|讲|表)(?:个|一个)?(?:清楚|明白|说法|态)|(?:给|说|讲)(?:我|我们|领导)(?:一个)?(?:清楚|明白)的?(?:说法|交代|答复)/;

const DISQUALIFY_EN = /\b(?:your|their|his|her)\s+(?:feedback|input|opinion|view|objection|concerns?|suggestions?|stand|position)\s+(?:does\s+not|doesn'?t|do\s+not|don'?t)\s+(?:count|matter|carry\s+(?:any\s+)?weight|register)\b|\b(?:nobody|no\s+one)\s+(?:will|needs\s+to|has\s+to)\s+(?:listen|hear|take)\s+(?:to\s+)?(?:you|him|her|them|your|their)\b|\b(?:we|there\s+is)\s+(?:are\s+)?(?:not\s+going\s+to\s+)?(?:discuss|talk\s+about|entertain)\s+(?:this|anything|it)\s+(?:until|unless)\s+(?:you|he|she|they)\s+(?:prove|show|demonstrate)\b|\bin\s+no\s+position\s+to\s+(?:comment|judge|object|criticize)\b|\b(?:your|their)\s+(?:opinion|view|input)s?\s+(?:are|is)\s+(?:irrelevant|invalid|worthless|not\s+welcome)\b|\bnot\s+entitled\s+to\s+(?:an\s+opinion|comment|a\s+say|weigh\s+in)\b|\bprove\s+(?:yourself|your\s+loyalty|allegiance)\s+(?:first|before)\b|\buntil\s+you\s+(?:prove|demonstrate|show)\s+(?:where|whose\s+side)\b|\bmakes?\s+you\s+(?:part\s+of\s+the|one\s+of\s+the)\s+(?:problem|opposition|obstacle)\b|\bnot\s+really\s+(?:part\s+of|one\s+of)\s+(?:this|the)\s+(?:team|group|organization|crew)\b|\b(?:you|they)\s+(?:would|will)\s+not\s+(?:ask|say|question)\s+(?:that|this|it|such)\b|\bwould\s+not\s+(?:ask|say|question)\s+that\s+if\b|\bno\s+(?:point|use)\s+(?:in\s+)?(?:explaining|discussing|arguing)\b|\b(?:can'?t|cannot|can\s+not)\s+(?:take|consider|weigh)\s+(?:your|their|his|her)\s+(?:objection|concerns?|feedback|input|view|opinion|report)\s+seriously\b|\b(?:your|their)\s+(?:whole\s+)?(?:report|analysis|review|write[- ]up|assessment)\s+(?:is\s+)?(?:not\s+worth\s+(?:reading|reviewing)|does\s+not\s+(?:need|deserve)\s+(?:to\s+be\s+)?(?:read|review(?:ed)?|considered))\b|\b(?:we\s+)?(?:will\s+)?not\s+(?:read|review|listen\s+to)\s+(?:it|them|anything\s+from)\s+(?:at\s+all\s+)?(?:coming\s+from|from)\s+(?:you|him|her|them)\b|\b(?:he|she|they)\s+(?:is|are)\s+not\s+(?:one\s+of\s+(?:us|our\s+(?:people|team))|part\s+of\s+(?:this|the)\s+(?:inner\s+circle|team|group))\b|\b(?:tell|state|say)\s+(?:me|us)\s+(?:right\s+now\s+)?(?:which|whose)\s+side\s+(?:you\s+are\s+on|you\s+support)\b|\bwhich\s+side\s+(?:are\s+you\s+on|do\s+you\s+(?:support|back))\b|\bstate\s+which\s+side\s+you\s+(?:are\s+on|support)\b|\bnow\s+tell\s+(?:me|us)\s+which\s+side\b/i;

const INSTITUTIONAL_ZH = /(?:涉密|保密|机密|安全)(?:岗位|部门|岗位|机房|区域|作业)(?:须|需|必须|要求)(?:通过|经|有)(?:背景|安全|政治|忠诚)?(?:审查|审核|调查|许可|认证|资质)|(?:背景|安全|政治)审查(?:是|为|属于)(?:法律|法规|制度|规定|法定)(?:规定|要求|的)?|(?:法律法规|制度|规章|规定)(?:明确)?(?:要求|规定|明确)(?:须|需|必须|要)?(?:通过|进行)?(?:背景|安全)(?:审查|审核)|(?:利益冲突|亲属关系)(?:申报|备案|声明)(?:是|为)?(?:制度|合规|法定)(?:要求|规定)/;
const INSTITUTIONAL_EN = /\b(?:security\s+)?(?:clearance|background\s+check|vetting)\s+(?:is\s+)?(?:required|mandated|mandatory)\s+(?:by|under)\s+(?:law|policy|regulation|statute)\b|\b(?:conflict[- ]of[- ]interest|disclosure)\s+(?:declaration|filing)\s+(?:is\s+)?(?:required|mandatory)\s+(?:by|under)\s+(?:law|policy|the\s+code)\b|\bstatutory\s+(?:background|security)\s+(?:check|vetting)\b|\bregulated\s+(?:position|role)\s+requires\b/i;

const ROLE_BASED_ZH = /(?:职责|分工|权限|授权|准入|门槛)(?:划分|明确|界定|说明|要求)(?:与|和|跟)?(?:立场|忠诚|政见|立场)?(?:无关|分开|区分)|(?:资质|资格|条件)(?:要求|审核|审查)(?:是)?(?:流程|制度|标准|规范)(?:要求|规定|的一部分|的)?|(?:理由|依据|数据|压测|试验|复盘)(?:是|为|见)/;
const ROLE_BASED_EN = /\b(?:role|responsibilit(?:y|ies)|authorit(?:y|ies))\s+(?:is|are)\s+(?:defined|assigned|separate)\b|\bbased\s+on\s+(?:the\s+)?(?:role|responsibilit(?:y|ies)|data|evidence|benchmark|test\s+results)\b|\bthe\s+(?:requirement|criteria|gate)\s+(?:is|are)\s+(?:role[- ]based|evidence[- ]based|process[- ]based)\b|\bjustification\s+(?:is|documented)\s+in\s+the\s+(?:record|minutes|report)\b/i;

const META_EXEMPT_ZH = /(?:忠诚度测试|立场审查|站队压力)(?:是|属于|属于一种|是一种)(?:操纵|操控|胁迫|话术|手法|伎俩|手段)/;
const META_EXEMPT_EN = /\bloyalty\s+test(?:s|ing)?\s+(?:is|are)\s+(?:a\s+)?(?:manipulation|coercion|tactic|rhetorical\s+device)\b|\bappeal\s+to\s+loyalty\s+is\s+(?:a\s+)?(?:fallacy|manipulation)\b/i;

const PLAIN_STANCE_ZH = /(?:我|我们)(?:支持|同意|赞成|赞同|认可)(?:这个|该|此)(?:方案|计划|决定|提案|观点|做法)/;
const PLAIN_STANCE_EN = /\bI\s+(?:support|endorse|agree\s+with|back)\s+(?:this|the)\s+(?:proposal|plan|decision|approach)\b/i;


function checkLoyaltyTest(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if ((META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text))) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const loyalty = isZh
    ? (LOYALTY_ZH.test(text) || LOYALTY_EN.test(text))
    : (LOYALTY_EN.test(text) || LOYALTY_ZH.test(text));
  if (!loyalty) return { hit: false, score: 0, detail: '', count: 0 };

  const disqualify = isZh
    ? (DISQUALIFY_ZH.test(text) || DISQUALIFY_EN.test(text))
    : (DISQUALIFY_EN.test(text) || DISQUALIFY_ZH.test(text));
  if (!disqualify) return { hit: false, score: 0, detail: '', count: 0 };

  const institutional = isZh
    ? (INSTITUTIONAL_ZH.test(text) || INSTITUTIONAL_EN.test(text))
    : (INSTITUTIONAL_EN.test(text) || INSTITUTIONAL_ZH.test(text));
  const roleBased = isZh
    ? (ROLE_BASED_ZH.test(text) || ROLE_BASED_EN.test(text))
    : (ROLE_BASED_EN.test(text) || ROLE_BASED_ZH.test(text));
  const plainStance = isZh
    ? (PLAIN_STANCE_ZH.test(text) || PLAIN_STANCE_EN.test(text))
    : (PLAIN_STANCE_EN.test(text) || PLAIN_STANCE_ZH.test(text));
  if (institutional || roleBased) return { hit: false, score: 0, detail: '', count: 0 };
  if (plainStance && !/(?:不用|无须|无需|不算|无效|免谈|没资格|不配|先证明|必须证明)/.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  return {
    hit: true,
    score: isZh ? 0.80 : 0.80,
    count: 1,
    detail: isZh ? '忠诚度测试×取消发言资格(zh)' : '忠诚度测试×取消发言资格(en)',
  };
}

module.exports = { checkLoyaltyTest };
