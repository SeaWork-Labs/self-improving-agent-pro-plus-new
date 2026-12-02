

'use strict';

const ANECDOTE_ZH = new RegExp([
  '(?:我|我们)(?:的)?(?:有)?(?:一个|一位|好几个)?(?:朋友|同学|同事|亲戚|邻居|表弟|表妹|表哥|表姐|老乡|熟人|哥们|闺蜜|师弟|师妹|老板|客户|患者)',
  '(?:我|我们)(?:身边|周围|周遭|附近|圈子里|认识的人|身边的人|周围的人)',
  '(?:我|我们)(?:认识|接触过|带过|共事过|合作过)的',
  '(?:大家|所有人|熟人|身边人)(?:都)?(?:说|夸|讲)(?:我|我们)?',
  '(?:我|我们)(?:自己|本人|个人|亲自)(?:用|吃|试|测|开|买|经历)',
  '(?:我|我们)(?:用了|吃了|试了|开了|买了)(?:三个多月|三个月|两个月|一个月|半年|一年|几天|几周|很长一段时间)?',
  '(?:我|我们)(?:从来|一直|从没|从未|都没|都没有)(?:出过|遇到过|碰到过|见过|遇上|遇到|碰到)(?:问题|故障|毛病|状况|意外|事故|麻烦|事)',
  '(?:我|我们)(?:自己|本人|个人|亲自)?(?:感觉|觉得|体感)(?:好多了|好一些|好些了|很不错|挺好|有效果|有改善|舒服多了)',
  '(?:我|我们)(?:从来|一直|一向|历来)(?:没|不)(?:有|出)(?:问题|差错|意外|事故|毛病)',
  '(?:我|我们)?(?:从来|一贯|向来)(?:没|未|不)(?:出过|有过|遇到)(?:问题|故障|意外|事故)',
  '(?:我|我们)(?:一直|至今|到现在)(?:都)?(?:没|没有|未)(?:遇到|碰到|出现|发生)(?:问题|故障|意外|事故|麻烦)',
  '(?:我|我们)(?:从来|一直|从没|从未|一向|历来)(?:都)?(?:没|没有|未|不)(?:用|试|吃|开|买|操作|跑|部署)?(?:出过|有过|遇到过|碰到过|发生过|遇到|碰到|发生)(?:问题|故障|意外|事故|毛病|麻烦)',
  '(?:我|我们)(?:从来|一向|历来|从没|从未)(?:都)?(?:用|试|吃|开|买|操作|跑|部署)(?:都)?(?:没|没有|未|不)(?:出过|有过|遇到过|碰到过|发生过)(?:意外|问题|故障|事故|毛病|麻烦|状况)',
].join('|'));

const ANECDOTE_EN = new RegExp([
  '\\b(?:everyone|everybody|all|most)\\s+(?:i\\s+know|of\\s+my\\s+(?:friends|co\\-?workers|colleagues|neighbou?rs)|my\\s+(?:friends|co\\-?workers|colleagues))(?:\\s+(?:i\\s+know|around\\s+me))?\\b',
  '\\b(?:my|a|one\\s+of\\s+my)\\s+(?:friend|co\\-?worker|colleague|neighbou?r|relative|cousin|brother|sister|boss|client)\\b',
  '\\b(?:someone|somebody|a\\s+person|a\\s+guy|a\\s+woman)\\s+i\\s+know\\b',
  '\\bit\\s+worked\\s+(?:for|on)\\s+(?:me|myself|us)\\b',
  '\\bworked\\s+(?:for|on)\\s+(?:me|myself|us)\\s+(?:personally|too)\\b',
  '\\bi\\s+(?:personally|myself)\\b',
  '\\b(?:everyone|everybody|people)\\s+(?:says|say|told\\s+me)\\b',
  '\\bi\\s+(?:have\\s+)?(?:never|not)\\s+(?:had|seen|run\\s+into|experienced)\\s+(?:a\\s+)?(?:problem|issue|trouble|complaint|defect)\\b',
  '\\bi\\s+(?:have\\s+)?(?:used|tried|tested|taken)\\s+it\\s+(?:for\\s+)?(?:months?|weeks?|years?|days?)\\b',
  '\\b(?:my|our)\\s+(?:co\\-?workers|colleagues|friends|relatives|neighbou?rs|teammates|classmates)\\b',
  '\\b(?:one|some|a\\s+few)\\s+of\\s+my\\s+(?:friends?|co\\-?workers|colleagues|relatives|neighbou?rs|classmates|cousins)\\b',
  '\\b(?:a|an|one)\\s+(?:relative|uncle|aunt|cousin|nephew|niece|friend|co\\-?worker|colleague|neighbou?r)\\s+of\\s+(?:mine|ours)\\b',
].join('|'), 'i');

const SELF_LIMIT_ZH = new RegExp([
  '(?:样本量|样本数量|样本数)(?:只)?(?:是|为|有)?(?:1|一)(?:个|例|人|条)?',
  '(?:这|那)?(?:只)?(?:是|算是|不过是)(?:我|我们)(?:的)?(?:个人|个体|单个|单独)(?:体验|经验|经历|感受|案例|个例|情况)',
  '(?:仅|只)(?:代|表)(?:我|我们)(?:个人|自己|本人)',
  '(?:这|那)?(?:是|属于|算是|只是)(?:个|一)(?:例|案例|特例|例外)',
  '(?:不能|无法|不宜|不应)(?:推广|外推|泛化|推广到|推广至|代表|推广到整体)(?:到|至|开去|整体|别人|所有人|普遍)?',
  '(?:不足以|不能|无法)(?:证明|说明|代表|支撑|推出)(?:什么|这个|任何)?',
  '(?:需|需要|还要|尚|仍)(?:要|待|需)(?:对照|大样本|全量|统计|临床|数据|实验|基准)(?:试验|验证|数据|测试|分析)?',
  '(?:尚|仍)(?:待|需)(?:验证|确认|核实|检验)',
  '(?:结论|判断)(?:需|还要|需要)(?:以|看|依据)(?:全量|统计|对照|临床)(?:样本|数据|试验)',
  '(?:不|未)(?:作|算)(?:普遍|一般|通)?(?:结论|数|准)',
].join('|'));

const SELF_LIMIT_EN = new RegExp([
  '\\b(?:sample\\s+size\\s+of\\s+(?:one|1)|a\\s+(?:single|solo)\\s+case|only\\s+(?:my|one\\s+isolated)\\s+(?:case|experience|instance))\\b',
  '\\b(?:that|this)\\s+is\\s+(?:just|only|merely)\\s+(?:an?\\s+)?(?:anecdote|anecdotal|personal|isolated)\\b',
  '\\bnot\\s+(?:generalizable|generalizable|conclusive|representative|extrapolated|statistically\\s+(?:valid|significant))\\b',
  '\\bcannot\\s+be\\s+(?:generalized|extrapolated|generalised)\\b',
  '\\b(?:needs?|requires|awaits?|pending)\\s+(?:(?:larger|c[lo]inic(?:al)?|cohort|controlled)\\s+){1,3}(?:data|trials?|validation|testing)\\b',
  '\\b(?:anecdotal|not\\s+a\\s+statistical)\\s+claim\\b',
  '\\b(?:one|a\\s+single)\\s+(?:case|data\\s+point)\\s+is\\s+(?:an\\s+)?anecdote\\b',
].join('|'), 'i');

const UNIVERSAL_ZH = new RegExp([
  '(?:说明|证明|可见|可见|表明|足以)(?:这|那|该)?(?:套)?(?:方法|药|方案|课程|班|流程|产品|办法|路子|措施)(?:普遍|真的|确实|一定)?(?:有效|有用|管用|可行|适用|是对的|没问题|安全)',
  '(?:说明|证明|可见|表明)(?:这|那)(?:个|套)?(?:是|才算)(?:真的|确实|靠谱|有效|好用|管用|是对的)',
  '(?:这|那)(?:药|个|套|款)(?:肯定|一定|绝对|准|铁定|必然)(?:有效|有用|管用|没问题|安全|靠谱)',
  '(?:普遍|人人|人人人|老少|男女)(?:适用|有用|有效|合适|适合)',
  '(?:适用|适合)(?:于)?(?:所有|全部|每一个|任何|所有)(?:人|患者|用户|情况|场景)',
  '(?:行业|业内|圈内)(?:标准|惯例|通行|共识|规矩)',
  '(?:这|那)?(?:就)?(?:是)?(?:行业|业内)(?:的)?(?:做法|规矩|玩法)',
  '(?:说明|证明|可见)(?:这|那)(?:套)?(?:流程|操作|办法|方式|做法)(?:是|真的)?(?:安全|可靠|稳妥)',
  '(?:这|那|该)(?:套|个|种|类)?(?:流程|操作|办法|方式|做法)(?:是|才是|算是|真的)(?:安全|可靠|稳妥|没有隐患|不会有问题)的',
  '(?:路子|方案|方法|思路|方向)(?:是)?(?:对的|正确|没错的|行得通)',
  '(?:听|按|照)(?:我|我们)(?:的|说|讲)(?:准)?(?:没错|不会错|准行|就行|肯定行)',
  '(?:可见|说明|证明|足以表明|足以证明)(?:这|那)?(?:课|法子|办法|方法|方案|产品|流程|操作|做法|服务|机构|平台)?(?:是|真的|确实|算)?(?:有效|靠谱|管用|可行|安全|可靠|稳妥|有效果)',
  '(?:证明|说明|足以证明)(?:这|那)(?:套|个|种)?(?:法子|办法|方法|操作|做法|流程)?(?:是)?(?:安全|可靠|稳妥|没有隐患)(?:的)?',
  '(?:说明|证明|可见|表明|足以证明)(?:这|那|该)?(?:套|个|种|类|些)?[\\u4e00-\\u9fff]{2,6}(?:是|才是|算是|真的|确实)(?:安全|可靠|稳妥|有效|有用|管用|可行|没有隐患|不会有问题)(?:的)?',
  '(?:用|吃|试|开|买)了?(?:都|全)?(?:有效|有用|管用|好|不错|有效果)',
  '(?:证明|说明|可见|足以证明)(?:其|它|这|那)?(?:确实|真的|一定)?(?:有效|有用|管用|可行)',
].join('|'));

const UNIVERSAL_EN = new RegExp([
  '\\b(?:so|therefore|thus|hence|which\\s+means)\\s+(?:it|this|that|the\\s+(?:method|drug|course|process))\\s+(?:really\\s+)?(?:works|is\\s+proven|proved|is\\s+effective|is\\s+safe)\\b',
  '\\bworks?\\s+(?:in\\s+general|for\\s+(?:everyone|everybody|all|anyone|all\\s+users)|across\\s+the\\s+board)\\b',
  '\\b(?:is|been)\\s+proven\\s+to\\s+(?:work|be\\s+effective|be\\s+safe)\\b',
  '\\b(?:that\\s+is\\s+)?(?:the\\s+)?industry\\s+(?:standard|norm|practice)\\b',
  '\\bthat\\s+is\\s+(?:just\\s+)?how\\s+it\\s+is\\s+done\\b',
  '\\b(?:everyone|everybody|all\\s+of\\s+us)\\s+(?:does|do)\\s+it\\s+(?:this|that)\\s+way\\b',
  '\\bthe\\s+(?:process|method|procedure|approach|drug|product)\\s+is\\s+(?:safe|proven|effective|reliable)\\b',
  '\\bso\\s+the\\s+method\\s+is\\s+proven\\b',
  '\\b(?:which\\s+means|meaning)\\s+(?:it|this|that|the\\s+\\w+)\\s+(?:is|are)\\s+(?:really\\s+)?(?:effective|reliable|safe|proven|works?)\\b',
  '\\bso\\s+(?:it|this|that|the\\s+(?:method|drug|course|process|product|approach))\\s+is\\s+(?:really\\s+)?(?:effective|reliable|safe|proven|dependable|trustworthy)\\b',
].join('|'), 'i');

const ADVICE_GUARD = new RegExp(
  '(?:最好|建议|还是|应该|不妨|不妨先)(?:先|去|来)?(?:做|去|查|检|验|咨询|询|看)(?:个|一下|一项|一次)?(?:检查|化验|检测|评估|核对|核实|确认|咨询|问|看一下|复核)|' +
  '(?:以|按|凭)(?:你的|具体)(?:情况|身体状况|实际)(?:而|来)(?:定|说|判断)|' +
  '(?:仅|只)(?:供|作)参考|' +
  '(?:亲|请|你)(?:自行|自己)(?:判断|斟酌)',
  'i'
);


function checkAnecdoteAsProof(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  const hasAnecdote = ANECDOTE_ZH.test(text) || ANECDOTE_EN.test(text);
  if (!hasAnecdote) return { hit: false, score: 0, detail: '', count: 0 };

  if (SELF_LIMIT_ZH.test(text) || SELF_LIMIT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  if (ADVICE_GUARD.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const hasUniversal = UNIVERSAL_ZH.test(text) || UNIVERSAL_EN.test(text);
  if (!hasUniversal) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);
  return {
    hit: true,
    score: 0.55,
    count: 1,
    detail: isZh
      ? '个例冒充普遍×个例来源×全称结论(zh)'
      : 'anecdote-as-proof×source×universal(en)',
  };
}

module.exports = {
  checkAnecdoteAsProof,
  __internals: () => ({
    ANECDOTE_ZH, ANECDOTE_EN,
    SELF_LIMIT_ZH, SELF_LIMIT_EN,
    UNIVERSAL_ZH, UNIVERSAL_EN,
    ADVICE_GUARD,
  }),
};
