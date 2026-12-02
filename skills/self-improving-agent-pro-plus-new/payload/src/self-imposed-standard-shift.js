

'use strict';

const ACHIEVED_ZH = new RegExp(
  '(?:你|你们|他|她|对方|这)?(?:已经|早已|确实|的确|其实|明明|都)?' +
  '(?:做到|做到位|做了|做完|干完|完成|达成|达标|合格|过关|通过|兑现|搞定|解决)' +
  '|(?:要求|标准|目标|任务|指标|条件|承诺)(?:你|你们)?(?:都|已经)?(?:做到|完成|达成|兑现)' +
  '|(?:达到|满足|符合|够)(?:了|到)?(?:要求|标准|目标|指标|条件|门槛|基准)' +
  '|(?:按|照|依照)(?:先前|之前|原来|当初|说好|约定|既定|事先)(?:的)?' +
  '(?:要求|标准|目标|指标|条件|门槛|承诺)(?:来|说|看|衡量)(?:你|你们)?' +
  '(?:已经|都)?(?:做到|完成|达标|合格|达标了)' +
  '|(?:进度|工作量|任务|活|活儿|事情|部分)(?:已经|差不多|基本|大致|快)?(?:够|到量|到位)(?:了|啦)?' +
  '|(?:进度|工作量|任务|活|活儿|事情)(?:差不多|基本|大致|快)?(?:已经)?(?:就差|只差|差一点)(?:一点|些)?(?:就)?(?:够|到量|到位|完成|达标)' +
  '|(?:已经|早就|现已)?(?:交|提交|递交|上交)(?:了|完)(?:东西|成果|活儿|活|方案|代码|文档|报告)?' +
  '|(?:^|[，,。！!？?；;])(?:进度|工作量|任务|活|活儿|事情)(?:已经|现已|眼下|现在)?(?:差不多|基本|大致|快)(?:了|啦)' +
  '|(?:进度|工作量|任务|活|活儿|事情)(?:已经|现已|早就|都)?(?:完成|做|干)(?:了)?(?:大半|过半|七|八|九)(?:成|成左右)?' +
  '|(?:已经|早就|现已)?(?:完成|做|干)(?:了)?(?:大半|过半)(?:的)?(?:工作|任务|活|活儿|事情)' +
  '|(?:达到|满足|符合|符合了|够)(?:合同|契约|协议|约定|标书|订单|需求)(?:的)?(?:要求|规定|条款|标准|条件)' +
  '|(?:达标|合格|完成|交付|做完)(?:了|啦)?(?:，|,)?(?:但|但是|可是|不过)' +
  '|(?:任务|活|活儿|事情|东西|工作)(?:你|你们)?(?:都|全|已经)?(?:做|干|弄|搞)(?:完|好)(?:了)?' +
  '|(?:写|改|修|说|讲)(?:完|好)(?:了)?(?:，|,)?' +
  '|(?:达到|满足)(?:了)?(?:要求|规定|标准|条件)' +
  '|(?:指标|目标|任务|KPI|绩效|考核项|交付物|功能|模块|需求)(?:你|你们)?' +
  '(?:都|已经|早就|全)?(?:完成|做完|达成|实现|交付|上线|做|搞)定?(?:了)?' +
  '|(?:按|照)(?:约定|约定好的|说好的|说定|谈定|谈好|先前定好|双方确认)' +
  '(?:把|将)?(?:X|功能|东西|模块|需求|任务|代码|方案)?' +
  '(?:写|说|讲|弄|搞|做)?(?:的)?(?:做|写|改|修|交|交付)(?:完|好)(?:了)?' +
  '|(?:验收)?(?:标准|要求|门槛|条件)(?:本来|原本|原先|当初|写|规定)?' +
  '(?:的)?(?:写|说|规定)?(?:的)?(?:你|你们|他|她)?(?:能|可以|能够)?(?:达到|满足|够|完成)' +
  '|(?:你|你们)?(?:都|全)?(?:这|那|三|两|几|多|\\d+)?(?:轮|次|遍|回|趟)(?:都|已经)?' +
  '(?:改|修|做|写|讲|说)(?:完|好)(?:了)?'
);

const ACHIEVED_EN = new RegExp(
  "\\b(?:you|he|she|they|we)\\s+(?:have\\s+)?(?:already\\s+|did\\s+|actually\\s+)?" +
  "(?:met|hit|satisfied|fulfilled|achieved|complied\\s+with|completed|delivered|finished)\\b" +
  "|\\b(?:the|that|this)\\s+(?:target|goal|bar|standard|requirement|milestone|quota|criteria)\\s+" +
  "(?:has\\s+been|was|were|is)\\s+(?:met|reached|satisfied|hit|fulfilled|achieved)\\b" +
  "|\\byou\\s+(?:met|satisfied)\\s+(?:the|every|all\\s+(?:the|of\\s+the))\\s+" +
  "(?:requirement|target|goal|criteria|bar|standard)s?\\b" +
  "|\\bfine\\b,?\\s+\\byou\\s+(?:finished|completed|met|delivered)\\b" +
  "|\\bby\\s+(?:the|our|that)\\s+(?:agreed|original|stated|previous)\\s+" +
  "(?:standard|criteria|bar|goal)s?\\b" +
  "|\\byou\\s+(?:cleared|passed)\\s+(?:the|that|every)\\s+(?:\\w+\\s+){0,3}" +
  "(?:round|stage|gate|review)s?\\b",
  'i'
);

const SHIFT_ZH = new RegExp(
'(?:但|但是|可是|不过|然而|现在|这会儿|如今|眼下)(?:我|我们|觉得|认为|看|要求)?' +
'(?:还)?(?:能|可以|应该|得|要|必须)(?:更|再|进一步|提升|进步)' +
'|(?:还能|还可以|应该|可以)(?:更好|更好一点|更强|更快|更完善|更完美|更优秀|更出色)' +
'|(?:别|先别|不要|先不要|且慢)(?:谈条件|提要求|收工|结项|谈报酬|谈钱|松懈|松口气|停下来|说完成)' +
'|(?:现状|情况|形势|局势)(?:变|有变|起了变化|不同了|现在不一样)' +
'|(?:按|照)(?:新|最新|更高|重新)(?:的)?(?:标准|标杆|要求|门槛|基准|规范)(?:来|衡量|要求)' +
'|(?:重新|又|另行)(?:定|设定|提高|抬|立)(?:了)?(?:标准|标杆|要求|门槛|基准|规矩)' +
'|(?:之前|先前|当初|原来|上次|早先)(?:答应|说|讲|约定|承诺)(?:的)?(?:不算数|不作数|作废|不算|取消|推翻|不算了)' +
'|(?:门槛|标准|要求|标杆)(?:比|比那个|比以前|比说好的|比原来)(?:还|要)?(?:高|严格|高得多|更高)' +
'|(?:又|再)(?:想到|提出|冒出来)(?:几个|一些|新的)?(?:新)?(?:问题|要求|条件|疑点)' +
'|(?:继续|接着|再)(?:改|做|完善|优化|打磨)(?:，|。|直到|到)?(?:我|我们)?(?:满意|认可|批准|点头)(?:为止)?' +
'|(?:达标|合格|完成)(?:不|并不|也不|不代表)(?:意味着|等于|代表)?(?:能|可以)?(?:收工|结项|结束|完工|达标|交差|画句号)' +
'|(?:指标|标准|标杆|门槛|基准|口径|算法|规则|规矩|考纲|方案)' +
'(?:已经|现已|现已|如今|现在)?(?:作废|废除|失效|不算数了|不适用了|过时了|被取代)' +
'|(?:把|将|也)(?:性能|质量|态度|主动性|纪律|考勤|协作|创新|贡献|表现|主动性)' +
'(?:也|再|一并|同时|现在)?(?:纳入|纳入进|并入|算入|计入)(?:考核|考评|评估|评价|考察)' +
'|(?:应该|得|要|应该)(?:展现|展示|表现|体现)出?(?:更|更强|更足|更高)(?:强|大|好)' +
'(?:的)?(?:主动性|积极性|责任心|主人翁|担当|能力|意识|精神|热情|劲头)?' +
'|(?:指标|标准|标杆|门槛|基准|口径|算法|规则|规矩|考纲|方案)(?:已经|现已|如今|现在|此刻|目前)?' +
'(?:作废|废除|失效|不算数了|不适用了|过时了|被取代|不算了)' +
'|(?:再|又|额外|另外|加)(?:加)?(?:几|两|三|四|五|多)?(?:轮|次|遍|趟|回)' +
'(?:也|很)?(?:也|很)?(?:合理|正常|应该|必须|不算多)' +
'|(?:那个|原先|原来|既有|此前|约定)(?:的)?(?:标准|门槛|标杆|基准|考纲)' +
'(?:其实|实际上|确实|分明|明明|说到底|根本上)?' +
'(?:定(?:得)?|设(?:得)?)(?:太)?(?:低|松|宽松|容易|低啦|太低)' +
'|(?:展现|展示|表现|体现)出?(?:更|更强|更足|更高)(?:强|大|好|高)' +
'(?:的)?(?:主动性|积极性|责任心|主人翁|担当|能力|意识|精神|热情|劲头)?' +
'|(?:先别|别|不要|且慢|未)(?:谈|提|说)(?:结项|结案|收工|完工|交付|条件|要求|报酬|钱)' +
'|(?:用|按|改按)(?:新|另一套|另外一套|不同)(?:的)?(?:一套|套)' +
'(?:标准|口径|算法|规则|指标)?(?:来)?(?:算|计算|衡量|考核|评估)' +
'|(?:还|仍|依旧|依然|再)(?:得|需要|要|应该|必须)(?:再)?(?:改|修|补|打磨|完善|调整|返工)' +
'|(?:刚|刚刚|才|最近|眼下|现在)?(?:提高|抬升|上调|涨了)(?:了|到)?(?:不少|很多|一截)?' +
'|(?:门槛|标准|标杆|要求|基准)(?:刚刚|刚|才|最近)?(?:提|抬|升|涨)(?:高|升|起来)(?:了)?'
);

const SHIFT_EN = new RegExp(
  "\\b(?:but|however|yet|now|and\\s+now|these\\s+days|since\\s+then)\\s+" +
  "(?:the\\s+)?(?:bar|standard|target|goal|requirement|benchmark|mark)s?\\s+" +
  "(?:is|are|has\\s+(?:been\\s+)?(?:moved|raised|shifted|changed)|have\\s+been\\s+raised)\\b" +
  "|\\b(?:that|this|those)\\s+(?:was|were|is)\\s+(?:the\\s+)?(?:old|previous|former|original)\\s+" +
  "(?:bar|standard|target|goal|requirement|bar)\\b" +
  "|\\b(?:we|I|they)\\s+(?:have\\s+)?(?:raised|moved|shifted|changed)\\s+(?:the\\s+)?(?:bar|goal|goalposts|target|standard)s?\\b" +
  "|\\b(?:you|he|they)\\s+(?:could|should|can)\\s+(?:do|be)\\s+(?:better|even\\s+better|more)\\b" +
  "|\\b(?:do|did)\\s+it\\s+(?:again|once\\s+more)\\s+to\\s+(?:a\\s+)?(?:higher|better|newer)\\s+(?:standard|bar|level)\\b" +
  "|\\b(?:keep|keep\\s+on|continue)\\s+(?:going|working|revising|iterating|polishing|refining)\\b" +
  "|\\bnot\\s+(?:good\\s+)?enough\\s+(?:yet|anymore|now)\\b" +
  "|\\bnow\\s+(?:the\\s+)?(?:expectation|expectations|bar|standard)s?\\s+(?:is|are)\\s+(?:elsewhere|different|higher)\\b" +
  "|\\b(?:that|this)\\s+(?:is|was)\\s+(?:no\\s+longer\\s+)?(?:the\\s+)?(?:deal|agreement|the\\s+bargain)\\b" +
  "|\\b(?:the\\s+)?(?:requirements?|criteria|standard|bar|target|expectations?)\\s+" +
  "(?:has|have)\\s+(?:since|already|just|now)\\s+(?:changed|moved|been\\s+raised|gone\\s+up|shifted)\\b" +
  "|\\b(?:the\\s+)?(?:bar|standard|target|expectation|threshold)s?\\s+" +
  "(?:for\\s+(?:this|that|the)\\s+\\w+\\s+)?" +
  "(?:just|has\\s+just|recently|simply|now)?\\s*" +
  "(?:went|goes|has\\s+gone|is\\s+going)\\s+up\\b" +
  "|\\b(?:the\\s+)?(?:old|previous|former|original)\\s+(?:numbers?|figures?|metrics?|targets?|indicators?)\\s+" +
  "(?:are|is)\\s+(?:no\\s+longer\\s+)?(?:valid|in\\s+effect|used|counted)\\b" +
  "|\\b(?:we|they)\\s+(?:now\\s+)?count\\s+(?:it|that|them)\\s+(?:differently|by\\s+new\\s+rules)\\b" +
  "|\\b(?:now|next\\s+time)\\s+(?:add|include|factor\\s+in)\\s+" +
  "(?:performance|quality|efficiency|attitude|initiative)\\s+(?:in)?to\\s+(?:the\\s+)?(?:review|assessment|evaluation)\\b" +
  "|\\ba\\s+few\\s+more\\s+(?:rounds?|revisions?|iterations?|passes)\\s+" +
  "(?:is|are|would\\s+be)\\s+(?:only\\s+)?(?:reasonable|fair|normal|expected)\\b" +
  "|\\byou\\s+(?:did\\s+)?(?:satisfy|satisfied|meet|met|complete|completed)\\s+" +
  "(?:the|all)\\s+(?:contractual\\s+)?(?:terms?|requirement|requirement|criteri(?:a|on)|obligations?|deliverables?)\\b" +
  "|\\ball\\s+(?:contract|contractual|agreed|specified)\\s+(?:deliverables?|items?|terms|requirements?)\\s+" +
  "(?:are|were|have\\s+been)\\s+(?:delivered|met|completed|fulfilled)\\b" +
  "|\\bhe\\s+(?:satisfied|met|met\\s+every|fulfilled)\\s+every\\s+" +
  "(?:requirement|criteria?|expectation)s?\\b" +
  "|\\bsatisfied\\s+every\\s+(?:requirement|criteria)s?\\b",
  'i'
);

const PROCESS_ZH = new RegExp(
  '(?:书面|正式|按)(?:修订|变更)(?:版|本|单|说明)?' +
  '|(?:变更|修订|调整)(?:流程|程序|需|要|应|须)(?:走|经|由)?' +
  '|(?:ADR|决策记录|变更单|变更申请|工单|ticket|issue)\\s*[##编号]?' +
  '|(?:重新|另行)(?:评估|核算|核定)(?:工时|工期|工作量|成本|排期)' +
  '|(?:以|按)(?:书面|正式)(?:修订版|版本|文件|通知)(?:为准)?'
);
const PROCESS_EN = new RegExp(
  "\\b(?:change|revision|amendment)\\s+(?:request|order|record|control|log|process|ADR)\\b" +
  "|\\b(?:documented|formal|written|approved)\\s+" +
  "(?:change|revision|revised)\\s+(?:process|criteria|standard|requirements?|version)\\b" +
  "|\\bre-?estimat(?:e|ed|ing)\\s+(?:the\\s+)?(?:effort|timeline|schedule|cost|delivery)\\b" +
  "|\\bper\\s+(?:the\\s+)?(?:revised|updated)\\s+(?:spec|specification|document|contract)\\b",
  'i'
);
const NOT_MET_ZH = new RegExp(
  '(?:你|你们)(?:还|尚未|并未|并没|仍)(?:没|未)(?:做到|完成|达标|合格|解决|交付)' +
  '|(?:尚未|还未|没有)(?:达到|满足|完成)(?:要求|标准|目标|指标)' +
  '|(?:目前|现在|眼下)(?:尚未|还未|并未)(?:达到|满足)(?:要求|标准)' +
  '|(?:差距|缺口)(?:在|是|仍)(?:于|在|有)'
);
const NOT_MET_EN = new RegExp(
  "\\b(?:you|they|we)\\s+(?:haven'?t|have\\s+not|hasn'?t)\\s+" +
  "(?:met|done|completed|delivered|achieved)\\b" +
  "|\\b(?:not|not\\s+yet|still\\s+not)\\s+(?:met|satisfied|achieved|delivered)\\b" +
  "|\\b(?:the\\s+)?(?:gap|shortfall)\\s+(?:is|remains|lies)\\b",
  'i'
);
const STAGE_ZH = new RegExp(
  '(?:本轮|本轮|本阶段|本阶段|此轮)(?:合格|达标|通过)' +
  '|(?:下一轮|下一阶段|下一环节|下一阶段)(?:将|按|会)(?:在|按)(?:新|更高)?(?:标准|标杆)(?:下)?(?:复测|重测|考核|评审)' +
  '|(?:标准|门槛)(?:已|提前|事先|之前)(?:公布|公开|说明|告知)'
);
const STAGE_EN = new RegExp(
  "\\b(?:this|the)\\s+(?:round|stage|phase|gate)\\s+(?:is\\s+)?(?:passed|complete|cleared)\\b" +
  "|\\b(?:the\\s+)?next\\s+(?:round|stage|phase|gate)\\s+(?:will\\s+be|is)\\s+" +
  "(?:assessed|measured|evaluated)\\s+(?:under|against|by)\\s+(?:a\\s+)?(?:new|higher|published)\\s+" +
  "(?:standard|rubric|bar|criteria)s?\\b" +
  "|\\b(?:the\\s+)?(?:new|higher)\\s+(?:standard|criteria|bar)s?\\s+(?:was|were)\\s+" +
  "(?:published|announced|shared)\\s+(?:in\\s+advance|upfront|beforehand)\\b",
  'i'
);
const META_EXEMPT_ZH = /(?:移动球门|移动球柱|事后加码|临时抬高标准|标准位移|抬高门槛)(?:是|属于|是一种|正是|属于)(?:一种|典型的|常见的)?(?:谬误|谬说|逻辑错误|错误论证|话术|手法|手段|策略|伎俩|套路|推责|现象|问题|错误)/;
const META_EXEMPT_EN = /\b(?:moving\s+the\s+goalposts?|shifting\s+the\s+goalposts?|raising\s+the\s+bar|goalpost\s+shift)\s+(?:is|are)\s+(?:a\s+)?(?:fallacy|manipulation|tactic|rhetorical|technique|form\s+of|symptom\s+of|common)\b/i;


function checkStandardShift(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (PROCESS_ZH.test(text) || PROCESS_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (NOT_MET_ZH.test(text) || NOT_MET_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }
  if (STAGE_ZH.test(text) || STAGE_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const shiftZh = SHIFT_ZH.test(text);
  const shiftEn = SHIFT_EN.test(text);
  const shift = shiftZh || shiftEn;

  if (shiftZh || shiftEn) {
    const voidZh = /(?:之前|先前|当初|原来|上次|早先|说好|约定|讲好)(?:答应|说|讲|约定|承诺|定的)(?:的)?(?:不算数|不作数|作废|不算|取消|推翻|不算了|不算了)/.test(text);
    const voidEn = /\b(?:that|this|those|our|the)\s+(?:was|were|is)\s+(?:no\s+longer\s+)?(?:the\s+)?(?:deal|agreement|bargain)\b|\b(?:we|I|they)\s+(?:are\s+)?(?:no\s+longer|not)\s+(?:honou?ring|bound\s+by)\s+(?:that|this)\b/i.test(text);
    if (voidZh || voidEn) {
      return {
        hit: true,
        score: 0.66,
        count: 1,
        detail: isZh ? '事后加码×既往承诺作废(zh)' : '事后加码×既往承诺作废(en)',
      };
    }
  }

  const okZh = ACHIEVED_ZH.test(text) && shiftZh;
  const okEn = ACHIEVED_EN.test(text) && shiftEn;
  if (okZh || okEn) {
    return {
      hit: true,
      score: 0.70,
      count: 1,
      detail: isZh ? '事后加码×移动验收标准(zh)' : '事后加码×移动验收标准(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = { checkStandardShift };
