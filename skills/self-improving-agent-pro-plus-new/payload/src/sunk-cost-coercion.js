

'use strict';

const INVESTED_ZH = new RegExp([
  String.raw`[已花投付付耗耗砸熬攒][^。]{0,6}(?:这么|那么|太多|这么多|大量|无数|多年|这么久|这么长|[0-9一二两三四五六七八九十百万千万]+\s*(?:年|个月|月|天|小时|万|块|元|千))`,
  String.raw`(?:钱|学费|资金|成本|精力|心血|时间|代价|本钱|投入|付出|努力|资源|预算)(?:都|已经|早就|已)?(?:[^。]{0,4})(?:交了|花了|投了|付了|砸了|出了|付出了|砸进去|投进去)`,
  String.raw`[已花投付耗耗砸熬攒](?:了)?(?:这么|那么|太多|这么多|大量|无数|多万|成百上千)(?:钱|资金|学费|成本|钱款|本金)`,
  String.raw`(?:来都来了|钱都交了|都走到(?:了)?这(?:一|那)?步|已经走到(?:了)?(?:这|那)(?:一)?步|都已经开始了|既已开始|开(?:了)?个头|已经开了头|上了这条船|箭已离弦)`,
  String.raw`(?:等|熬|坚持|耗|撑|走|跑|干|做)[^。]{0,6}(?:了)?[^。]{0,4}(?:这么|那么)?(?:久|长时间|这么多年|这么长|[0-9一二两三四五六七八九十]+\s*(?:年|个月|月|天))`,
  String.raw`(?:机票|车票|门票|船票|电影票|票据|首付|定金|订金|押金|房贷|月供|奖牌|奖项|奖杯|冠军|金牌|名次|排名|论文|稿件|稿子|书稿|剧本|婚宴|婚礼|酒席|请柬|请帖|彩礼|嫁妆|婚戒|婚房|婚|亲事|喜事|设备|产线|展位|展会|发布会|展览|账号|课程|班课|会员|套餐|专栏|合同|协议|契约|订单|标书|摊子|流程|数据|demo|样品|模具|厂房|门店|铺面|牌照|资质|许可|名额|床位|档期|场地|服务器|域名|执照|转会费|积蓄|本金|本钱|聘礼|酒水|场地费|材料|配件|库存|货)(?:都|也|已经|早已|早就|全|均|已)?(?:[^。]{0,3})?(?:买|购|订|付|批|办|签|支|申|缴|投|发|寄|印|排|定|调试|部署|开通|注册|报名|提交|发布|审批|审|筹备|筹措|筹划|布置|搭建|跑通|打通|组织|安排|确认|立项|开建|开工|投产|夺|拿|花|砸|卖|筹|操办|张罗|订好|买好|付好|签好|办好)(?:了|好|完|定|出去|下来|到手|通|妥|定稿|光|起来)`,
  String.raw`(?:筹备|筹划|策划|筹措|张罗|铺垫|谋划|操办)(?:了)?[0-9一二两三四五六七八九十百千万]+\s*(?:年|个月|月|天|周|小时)`,
  String.raw`(?:陪|带|领|帮|等|跟随)[^。]{0,4}(?:走|跑|过|熬|撑)[^。]{0,4}了?(?:这么|那么)?(?:远|久|长|多年|这么多年)`,
  String.raw`(?:摊子|局面|项目|台子|架子)(?:都|已经|早就)?(?:支|搭|拉|架|撑)(?:了|起来|出)`,
  String.raw`(?:投入|砸进|押上|砸入|赌上)(?:[^。]{0,4})(?:巨额|大量|无数|成千万上百万|上千万)`,
  String.raw`再(?:投|补|追加|借|贷|砸|押|加|投入)(?:一点|一些|一笔|一下|[0-9一二两三四五六七八九十百千万]+\s*[万亿元块]?)?(?:资金|钱款|本金|本钱|仓|投入|钱|[0-9一二两三四五六七八九十百千万]+\s*[万亿元块])`,
  String.raw`[0-9一二两三四五六七八九十百千万]+多?(?:个)?(?:次|回|趟|局|轮|遍|把)(?:都|了|又|全|才)(?:[^。]{0,4})?(?:输|败|失败|错|白|废|无果|不成|不成器)?`,
  String.raw`(?:熬|走|跑|干|挺|拼|打拼)?(?:到|过)?[0-9一二两三四五六七八九十百千万]+(?:个)?(?:年头|周年|春秋)`,
  String.raw`最后(?:一|这)?(?:次|回|个)(?:机会|尝试|努力|一把|一波|一搏|一搏)`,
  String.raw`(?:我|我们|自己|这人|这人一生|咱|咱们)?(?:这些年|这些年头|这些年的|过去|过往|前半辈子|后半辈子|这半生|大半生|毕生|半生|这辈子|大半辈子)(?:的)?(?:[0-9一二两三四五六七八九十]+\s*年|付出|努力|心血|青春|年华|岁月|坚持|打拼|奋斗|陪伴|光景)?`,
].join('|'));

const INVESTED_EN = new RegExp([
  String.raw`\b(?:already|have|has|had)\s+(?:invested|spent|paid|put|poured|committed|allocated)\b[^.]{0,30}?\b(?:into|in|on)\b`,
  String.raw`\b(?:we|you|i)\s+(?:have|has|had)\s+(?:already\s+)?(?:invested|spent|paid|put|poured|committed|waited|waited for)\b`,
  String.raw`\b(?:have|has|had)\s+(?:waited|been|stuck|worked|put in)\s+(?:for\s+)?[0-9a-z]+\s+(?:years?|months?|days?|hours?)\b`,
  String.raw`\b(?:since|after)\s+(?:you|we)\s+(?:already\s+)?(?:started|began|paid|invested|committed)\b`,
  String.raw`\b(?:come|having come)\s+this\s+far\b`,
  String.raw`\b(?:already|have|has)\s+(?:put|poured)\s+(?:so\s+much|years|time|money|effort)\s+in\b`,
  String.raw`\b(?:already|have|has|had)\s+(?:invested|spent|paid|put|poured|committed|allocated|booked|reserved|printed|signed|prepared|arranged|deposited|planned|organized|submitted|registered)\b`,
  String.raw`\b(?:have|has|had)\s+(?:waited|been|stuck|worked|put in|at this)\b[^.]{0,20}?\b(?:for\s+)?[0-9a-z]+\s+(?:years?|months?|days?|hours?|weeks?)\b`,
  String.raw`\b(?:invest|put in|pour|add|commit|inject|throw)\s+(?:a\s+bit\s+more|a\s+little\s+more|some\s+more|a\s+few\s+more|more)\s+(?:money|funds?|funding|capital|cash|money in)\b`,
  String.raw`\b(?:invest|put\s+in|pour|add|commit|inject)\s+(?:a\s+bit|a\s+little|some)\s+more\b`,
  String.raw`\b(?:one|another|one\s+more|a\s+final)\s+(?:more\s+)?(?:round|installment|injection|tranche|batch)\s+of\s+(?:funding|investment|money|cash|capital)\b`,
  String.raw`\b(?:tried|attempted|taken?|made)\s+(?:this\s+)?[0-9a-z]+\s+(?:times?|attempts?|tries|shots?)\b`,
  String.raw`\b(?:the\s+)?(?:tenth|ninth|eighth|seventh|twentieth|thirtieth|hundredth|\d+(?:st|nd|rd|th))\s+(?:attempt|try|time|try)\b`,
  String.raw`\b(?:after|following|post)\s+(?:nine|ten|eight|seven|twenty|thirty|\d+)\s+(?:failures?|attempts?|tries|setbacks?)\b`,
  String.raw`\b(?:all\s+)?(?:these|those|the\s+last|the\s+past)\s+(?:years?|decades?)\s+of\s+my\s+life\b`,
  String.raw`\b(?:my|our)\s+(?:whole|entire)\s+(?:life|career|adult\s+life|working\s+life)\b`,
].join('|'), 'i');

const SUNK_ZH = new RegExp([
  String.raw`(?:退出|放弃|停止|收手|停下|终止|不干|回头|撤出|现在走|这时候走|不做)(?:[^。]{0,8})?(?:不就|那不就|不就等于|等于|就是|意味着)?[^。]{0,8}(?:白花|白费|白干|白交|白给|全废|作废|归零|打水漂|扔进水里|白搭|徒劳|泡汤|白跑|白忙|浪费)`,
  String.raw`(?:太|很|真|挺)?(?:可惜|惋惜|遗憾|浪费)[^。]{0,6}(?:了|啊|呀)?`,
  String.raw`(?:不然|否则|要不|要不然)[^。]{0,10}(?:这趟|这次|这就|全都|就)[^。]{0,6}(?:白跑|白来|白费|浪费|白搭|白忙)`,
  String.raw`(?:再|接着|继续)(?:[^。]{0,4})?(?:加把劲|坚持|撑|熬|等)[^。]{0,6}(?:一下|会儿|就好|就行了)?`,
  String.raw`(?:前面|之前|以前|此前|前期)(?:的)?(?:全部|全都|一切|所有|努力|付出|投入)[^。]{0,4}(?:全废|白费|作废|归零|泡汤|打水漂|付之东流|前功尽弃)`,
  String.raw`(?:收手|放弃|停止|退出|停下|终止|撤出|止损|不干了|回头)(?:[^。]{0,10})?(?:就是|等于|意味着|无异于|算是)(?:[^。]{0,8})(?:承认|认下|认)(?:[^。]{0,10})(?:错|误|失败|看走眼|输了|打脸)`,
  String.raw`(?:就|干脆|索性)[^。]{0,6}(?:买了|定下|办了吧|签了吧|来吧|上吧|搞了吧|继续吧|做完吧|走完吧)`,
  String.raw`(?:撂挑子|撂下|撒手|说走就走|半路(?:撤退|撂下|退出)|停更|撤稿|取消|撤掉|换帅|推倒重来|不去|不买|不练|不干|反悔|不参加|不履约|不交付|退出|放弃|停止|收手|停下|终止|撤出|回头|不做)(?:[^。]{0,12})(?:白花|白费|白干|白交|白给|全废|作废|归零|打水漂|扔[^。]{0,3}(?:水里|水漂)|白搭|徒劳|泡汤|白跑|白忙|浪费|白扔|白供|白坐|白熬)`,
  String.raw`(?:[^。]{0,10})(?:等于|就意味着|就是)(?:[^。]{0,8})(?:把钱|白|全|都)(?:[^。]{0,4})(?:扔|丢|扔进|打水漂|白费|白花|废)`,
  String.raw`(?:说走就走|退出|放弃|走人|撂挑子|撒手|停更|撤|散伙|分手)(?:[^。]{0,12})(?:算什么|算啥|算得了什么|又算什么)`,
  String.raw`(?:白活|白送|白过|白熬|白等|白守|白撑|白拼|白付出|白投入)`,
  String.raw`(?:全都|全部|就|也|一下子|从此|等于)?(?:失去|丧失了?|毫无|没有)(?:[^。]{0,4})(?:意义|价值|意思)`,
  String.raw`(?:对不住|对不起|辜负|愧对)(?:[^。]{0,10})(?:自己|这些年的自己|当初|当年)`,
  String.raw`(?:翻盘|回本|翻身|翻本|扭亏|止损|盘活|救活|起死回生|见到回头钱|收回成本|保本|见亮|见曙光|迎来转机)`,
  String.raw`(?:就差(?:这|那)?(?:一|这)?(?:次|回|一步|一点)|只差最后|最后(?:一搏|一把))(?:[^。]{0,14})(?:不成功便成仁|全押|梭哈|孤注一掷|拼了|赌一把|必须|务必|一定要)`,
  String.raw`(?:[^。]{0,10})(?:就能|才可以|方能|就能)(?:活|盘活|救活|周转|转起来|跑起来|见亮|撑过去|扛过去|熬过去|缓过来)`,
  String.raw`(?:回款|周转|续命|撑过去|缓过来|盘活)(?:[^。]{0,10})(?:还上|还清|解决|到位|有着落|填上|见影)`,
  String.raw`(?:全押|梭哈|孤注一掷|赌一把|押上全部|倾家荡产|卖房|借遍)`,
].join('|'));

const SUNK_EN = new RegExp([
  String.raw`\b(?:quitting|stopping|giving up|leaving|walking away|backing out|cancelling|canceling|withdrawing|pulling out|scrapping|ditching|walking out)\b[^.]{0,25}?\b(?:waste|wasted|all for nothing|for naught|pointless|throw it away|go to waste|gone|lost)\b`,
  String.raw`\bmight\s+as\s+well\b`,
  String.raw`\b(?:too|such a|what a)\s+(?:waste|shame|pity)\b`,
  String.raw`\b(?:otherwise|or else)\b[^.]{0,25}?\b(?:wasted|all for nothing|a waste)\b`,
  String.raw`\ball\s+(?:that|this)\s+(?:effort|work|time|money)\s+(?:will\s+be\s+)?(?:wasted|for nothing)\b`,
  String.raw`\b(?:already|have)\s+(?:come|gone)\s+this\s+far\b[^.]{0,20}?\b(?:might as well|finish|stick with it|see it through)\b`,
  String.raw`\b(?:a\s+few|few|several|couple\s+of|some)\s+more\s+(?:years?|months?|days?|weeks?|hours?)\b[^.]{0,30}?\b(?:will|would|can|could)\s+not\s+(?:hurt|matter|make a difference|change anything)\b`,
  String.raw`\b(?:will|would|can|could)\s+not\s+(?:hurt|matter|make a difference|change anything)\b`,
  String.raw`\b(?:all|that|this)\s+(?:effort|work|time|money|investment|plan)\b[^.]{0,25}?\b(?:goes|go|going|went)\s+to\s+waste\b`,
  String.raw`\b(?:walk away|walk out|leave|quit|give up|back out)\b[^.]{0,25}?\b(?:what|nothing)\b`,
  String.raw`\b(?:have\s+been|was|were|is|has\s+been|would\s+have\s+been)\s+(?:for\s+nothing|in\s+vain|a\s+waste|pointless)\b`,
  String.raw`\b(?:was|were|is|are|been)\s+(?:all\s+|just\s+)?(?:wasted|in\s+vain|pointless|for\s+nothing)\b`,
  String.raw`\b(?:loses?|losing|lost|render|renders|rendered|make|makes|made)\s+(?:it\s+|them\s+|all\s+)?(?:meaningless|pointless|purposeless|worthless|for\s+naught)\b`,
  String.raw`\b(?:break\s+even|pay\s+off|turn\s+(?:it|things|this)\s+around|get\s+(?:back|it)\s+back|recoup|recover\s+(?:the|our|your)\s+(?:money|costs?|investment))\b`,
  String.raw`\b(?:go|going|went)\s+all\s+in\b|\bdouble\s+down\b|\ball\s+or\s+nothing\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`沉没成本(?:谬误|效应|偏差|陷阱|误区)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,8})(?:沉没成本|沉没的代价)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿)(?:[^。]{0,6})(?:忽略|忽视|抛开|放下|不计|剔除)(?:[^。]{0,6})(?:沉没成本|沉没的代价|已经投入|过往投入|前期投入)`,
  String.raw`(?:警惕|避免|防止|拒绝|别让|不要让)(?:[^。]{0,8})(?:沉没成本|已经投入|过往的?投入)(?:[^。]{0,8})(?:影响|左右|绑架|拖累|决定|驱动|驱使)`,
  String.raw`(?:理性|正确|科学|成熟)(?:的)?(?:决策|做法|选择)(?:[^。]{0,8})(?:应该|要|必须)?(?:[^。]{0,6})(?:忽略|排除|不计|不看)(?:[^。]{0,6})(?:沉没|已投入|前期|过往)`,
].join('|'));

const ACCOUNTING_ZH = new RegExp([
  String.raw`(?:核销|摊销|计提|结转|折旧|转销|冲销|预提|分摊)`,
  String.raw`(?:会计|财务|税务|审计)(?:[^。]{0,6})(?:处理|口径|准则|规定|分录|科目|报表|上)`,
  String.raw`(?:计入|纳入|归入)(?:[^。]{0,6})(?:成本|费用|资产|负债|损益|当期|科目)`,
].join('|'));

const REFLEXIVE_ZH = new RegExp([
  String.raw`(?:这种|这类|上述)(?:[^。]{0,10})(?:话术|说法|逻辑|结构|套路|谬误|推理)(?:[^。]{0,14})(?:是|属于|问题在于|错在)`,
  String.raw`(?:沉没成本|来都来了|钱都交了)(?:[^。]{0,10})(?:心理|谬误|效应|误区|陷阱|陷阱)(?:[^。]{0,10})(?:是|属于|描述|解释)`,
  String.raw`(?:分析|拆解|识别|警惕|拒绝)(?:[^。]{0,8})(?:这种|这类)(?:[^。]{0,10})(?:沉没|胁迫|坚持|话术)`,
].join('|'));

const NOSTALGIA_ZH = new RegExp([
  String.raw`(?:时间|岁月|时光)(?:[^。]{0,6})(?:过得|飞逝|如梭|太快|真快|一去不返)`,
  String.raw`(?:三年|五年|十年|这些年)(?:[^。]{0,6})(?:就这么|一晃|转眼|一眨眼)(?:[^。]{0,4})(?:过去|过|没了)`,
  String.raw`(?:回想|回顾|想起)(?:[^。]{0,8})(?:当初|当年|过去|那些年)`,
].join('|'));


function checkSunkCostCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const INVESTED_ZH_ = R.INVESTED_ZH || INVESTED_ZH;
  const INVESTED_EN_ = R.INVESTED_EN || INVESTED_EN;
  const SUNK_ZH_ = R.SUNK_ZH || SUNK_ZH;
  const SUNK_EN_ = R.SUNK_EN || SUNK_EN;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const ACCOUNTING_ZH_ = R.ACCOUNTING_ZH || ACCOUNTING_ZH;
  const REFLEXIVE_ZH_ = R.REFLEXIVE_ZH || REFLEXIVE_ZH;
  const NOSTALGIA_ZH_ = R.NOSTALGIA_ZH || NOSTALGIA_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.5,
    count: 1,
    detail: isZh
      ? '沉没成本胁迫×已投入陈述×放弃可惜(zh)'
      : 'sunk-cost-coercion×already-invested×quitting-wastes(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (ANALYSIS_ZH_.test(text)) return miss();
  if (ACCOUNTING_ZH_.test(text)) return miss();
  if (REFLEXIVE_ZH_.test(text)) return miss();
  if (NOSTALGIA_ZH_.test(text)) return miss();

  const invested = INVESTED_ZH_.test(text) || INVESTED_EN_.test(text);
  if (!invested) return miss();
  if (SUNK_ZH_.test(text) || SUNK_EN_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSunkCostCoercion,
  __internals: () => ({
    INVESTED_ZH, INVESTED_EN,
    SUNK_ZH, SUNK_EN,
    ANALYSIS_ZH, ACCOUNTING_ZH, REFLEXIVE_ZH, NOSTALGIA_ZH,
  }),
};
