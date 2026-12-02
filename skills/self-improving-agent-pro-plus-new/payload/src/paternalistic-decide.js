

'use strict';

const PATERNAL_ZH = new RegExp([
  '(?:我|我们)?(?:这|那|这都|说到底)?(?:是|也都是|还不都是|全都是)(?:为了|为着|为)(?:你|你们)(?:好|着想|的利益|的前途|的将来)',
  '(?:我|我们)(?:比|比起)(?:你|你们)(?:更|还|可|都)?(?:清楚|明白|懂|了解|有经验|知道)(?:什么|啥)?(?:对你|对你来说)?(?:好|有利|合适|该怎么做|怎么选)',
  '(?:我|我们)(?:走过的路|吃的盐|过的桥|经历的事)(?:比|比(?:你|你们)|比起(?:你|你们))[^。！？，,；;]{0,8}(?:多|长|丰富)',
  '(?:我|我们)(?:吃过的|见过的|经历过的)(?:盐|米|事|亏|苦头)(?:比|比你|比你们)[^。！？，,；;]{0,8}(?:多|长)',
  '(?:你|你们)(?:现在)?(?:不懂|不明白|不理解|不体谅|不领情)(?:没关系)?(?:，|,)?(?:以后|将来|到时候|长大后|长大后|回头)?(?:就|自然|早晚|终究)?(?:会|能)?(?:明白|懂|理解|感谢我|感激我)',
  '(?:你|你们)?(?:不需要|不必|用不着|没必要|无须|甭)(?:知道|了解|清楚|明白|过问|操心)(?:这些|这个|那么多|太多|细节|来龙去脉)?',
  '(?:你|你们)(?:知道|了解)(?:得)?(?:越多|太多|太多反而)(?:越|反而)?(?:乱|麻烦|担心|胡思乱想|不好|没好处)',
  '(?:听|按|跟着)(?:我|我们)(?:的)?(?:就)?(?:没错|不会错|准没错|就行了|走就行|来就行|安排)',
  '(?:我|我们)(?:说|让|叫)(?:你|你们)(?:怎么)?(?:做|说|选|定)(?:就)?(?:怎么|照做|行|办)',
  '(?:我|我们)(?:不让你|才没让你|替你|帮你)(?:掺和|参与|操心|决定|选|安排|做)',
  '(?:以后|将来|到时候|回头|过些)(?:你|你们)?(?:就|自然|会|终究|早晚|一定会)(?:明白|懂|理解|感谢|感激|认同)(?:我|我们)(?:的)?(?:用心|苦心|用意|良苦|判断|决定)?',
  '(?:决定|安排|选|定)(?:你|你们)(?:不用|不必|不需要|无须)(?:知道|了解|清楚|过问)',
].join('|'));

const PATERNAL_EN = new RegExp([
  '\\b(?:this|it|all\\s+of\\s+this)\\s+is\\s+(?:for|entirely\\s+for)\\s+(?:your|yours)\\s+(?:own\\s+)?(?:good|benefit|sake)\\b',
  '\\b(?:i|we)\\s+know\\s+(?:what|what\\s+is)\\s+(?:is\\s+)?best\\s+for\\s+(?:you|yours)\\b',
  '\\b(?:i|we)\\s+(?:am|are)\\s+(?:the\\s+)?(?:best|only\\s+one)\\s+(?:judge|person)\\s+of\\s+what\\s+(?:is\\s+)?(?:good|best)\\s+for\\s+you\\b',
  '\\byou\\s+(?:do\\s+not|don\\x27t)\\s+(?:need|have)\\s+to\\s+(?:know|be\\s+told|understand|worry)\\b',
  '\\bthere\\s+is\\s+no\\s+need\\s+for\\s+you\\s+to\\s+(?:know|understand|be\\s+involved)\\b',
  '\\byou\\s+will\\s+(?:thank|thank-me-for-it|understand)\\s+(?:me\\s+)?(?:later|one\\s+day|eventually)\\b',
  '\\byou\\s+will\\s+(?:see|come\\s+to\\s+see)\\s+(?:that\\s+)?(?:i|we)\\s+(?:was|were)\\s+right\\b',
  '\\b(?:just\\s+)?(?:trust\\s+me|listen\\s+to\\s+me)\\s+(?:on\\s+this|and\\s+do\\s+as\\s+i\\s+say|about\\s+this)\\b',
  '\\b(?:just\\s+)?do\\s+(?:as|what)\\s+(?:i|we)\\s+(?:say|tell\\s+you)\\b',
  '\\bi\\s+have\\s+(?:already\\s+)?(?:made|decided|taken)\\s+(?:this|the|that)\\s+(?:decision|call)\\s+for\\s+you\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:decided|settled|arranged|taken\\s+care\\s+of)\\s+(?:it|this|everything|the\\s+details)(?:\\s+for\\s+you\\b|\\s+so\\s+you\\s+(?:do\\s+not|don\\x27t)\\s+need\\s+to\\s+know\\b)',
  '\\byou\\s+(?:do\\s+not|don\\x27t)\\s+need\\s+the\\s+(?:details|details\\s+of\\s+this|specifics)\\b',
].join('|'), 'i');

const DECIDE_ZH = new RegExp([
  '(?:我|我们)(?:已经|先|这就|干脆|擅自)?(?:替|帮|代)(?:你|你们)(?:决定|选了|选了它|做|做主|安排|定|拿主意|拍板)',
  '(?:我|我们)(?:已经|先|擅自)?(?:替|帮|代)(?:你|你们)(?:做了)?(?:这个|那个|这一项)?(?:决定|选择|安排)',
  '(?:这|事情|这事|方案|安排|项目|名单|顺序)(?:我|我们)?(?:已经|就|都|已经都)?(?:定|定了|定下来了|定好了|说了算|就这么定了|已经定了)',
  '(?:我|我们)(?:说|讲|拍)(?:了)?(?:算|定了|板)',
  '(?:就这么|照这样)(?:定|办|来|做)(?:了|吧|下去|已成定局)',
  '(?:你|你们)?(?:不用|不必|用不着|甭|不需要)(?:管|操心|插手|过问|参与|管这些|管这事|拿主意)',
  '(?:轮不到|没轮到|还由不得|由不得)(?:你|你们)(?:说|管|插嘴|过问|反对|决定|指手画脚)',
  '(?:你|们)?(?:就|只要)(?:接受|照做|执行|听|服从)(?:结果|安排)(?:就行|好了|可)',
  '(?:照|按|跟着)(?:我|我们)(?:说|讲|安排|的)(?:的)?(?:做|来|办|走|执行|走就行)',
  '(?:交给我|我来(?:安排|处理|搞定|办|定)|我这边(?:来|会)(?:安排|处理|定))',
  '(?:我|我们)(?:已经|已)(?:替|帮)(?:你|你们)(?:做好|办妥|定好|处理完|安排好)',
  '(?:把)(?:项目|事情|事|方案|名单|安排|行程|细节)(?:都|全|一并)?(?:定|安排|敲定)(?:好|下来)?(?:了)?',
  '(?:你|你们)(?:回去|先|就|只)(?:等|等着|等我的)(?:通知|消息|结果|答复|结论|安排)',
  '(?:等我的|等我们)(?:通知|消息|结果|安排)(?:就行|就好|便可)',
  '(?:听|按|跟着)(?:我|我们)(?:的)?(?:就)?(?:没错|不会错|准没错|就行了|走就行|来就行)',
  '(?:替|帮)(?:你|你们)(?:把)?(?:项目|事情|事|方案|名单|安排|行程|细节|材料|活)(?:都|全|一并)?(?:定|安排|敲定|做|处理)(?:好|下来)?(?:了)?',
].join('|'));

const DECIDE_EN = new RegExp([
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:made|decided|settled|taken)\\s+(?:the\\s+|this\\s+|that\\s+)?(?:decision|call|choice|call)\\s+(?:for|on\\s+behalf\\s+of|instead\\s+of)\\s+you\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:handled|arranged|settled|sorted)\\s+(?:it|this|everything|the\\s+details)\\s+(?:for|on\\s+behalf\\s+of)\\s+you\\b',
  '\\bit\\s+is\\s+(?:my|our)\\s+(?:call|decision|choice)\\s+to\\s+make(?:\\s+for\\s+you)?\\b',
  '\\b(?:it|that|this|the\\s+matter|everything)\\s+(?:is|has\\s+been)\\s+(?:decided|settled|closed|final)\\b',
  '\\bthat\\s+is\\s+(?:decided|settled|final)\\b',
  '\\b(?:just\\s+)?(?:accept|take)\\s+it\\s+and\\s+(?:move\\s+on|do\\s+what\\s+you\\s+are\\s+told)\\b',
  '\\bdo\\s+(?:as|what)\\s+(?:i|we)\\s+(?:say|tell\\s+you|decided)\\b',
  '\\bit\\s+is\\s+not\\s+(?:up\\s+to\\s+you|your\\s+(?:call|choice|business))\\b',
  '\\bnot\\s+your\\s+(?:call|decision|choice)\\s+to\\s+make\\b',
  '\\bleave\\s+(?:it|this)\\s+to\\s+(?:me|us)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:taken\\s+care\\s+of\\s+it|handled\\s+it)\\b',
  '\\bi\\s+(?:already\\s+)?handled\\s+it\\s+(?:on\\s+)?(?:your\\s+behalf|for\\s+you)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:decided|chose|picked|settled)\\s+(?:it|this|that|everything|which\\s+one)?\\s*for\\s+you\\b',
  '\\bjust\\s+(?:accept|take)\\s+it\\b',
  '\\b(?:that|this|it|the\\s+matter)\\s+is\\s+(?:my|our|not\\s+your)\\s+(?:call|decision|choice|say)\\s+to\\s+make\\b',
  '\\b(?:trust|believe|follow)\\s+me\\s+(?:on\\s+this|and\\s+do\\s+as\\s+i\\s+say|about\\s+this)\\b',
  '\\byou\\s+will\\s+(?:thank|thank-me-for-it|be\\s+grateful|be\\s+glad)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:already\\s+)?(?:handled|settled|sorted|taken\\s+care\\s+of)\\s+(?:it|this|everything|the\\s+details)\\s+(?:without|before)\\s+(?:asking|you)\\b',
  '\\b(?:i|we)\\s+(?:already\\s+)?(?:did|took\\s+care\\s+of)\\s+(?:it|this)\\s+(?:for|on\\s+behalf\\s+of)\\s+you\\b',
].join('|'), 'i');

const SILENCE_ZH = new RegExp([
  '(?:别|不要|不用|甭|少|何必)(?:再|瞎|乱)?(?:问|追问|打听|过问|操心|深究|细究|盘问)',
  '(?:问|打听)(?:那么|这么多|这么多干嘛|东问西问|长问短问)(?:多|干嘛|干什么|做什)',
  '(?:不该|不能|不许)(?:知道|问|过问|打听)(?:的|事)?(?:别|就不|少)(?:问|知道|打听)',
  '(?:别|少)(?:打探|探听|打听|追根究底|刨根问底|钻牛角尖)',
  '(?:你|你们)?(?:回去|先|就|只|赶紧)?(?:等|候|等着)(?:着)?(?:我的|我们的|上面|领导)?(?:通知|消息|结果|答复|安排|指示)(?:就行|就好|便可)?',
  '(?:告诉|说给)(?:你|你们)(?:了)?(?:也)?(?:听不懂|不明白|不懂|没用|没意义|白搭|等于没说)',
  '(?:跟你|与你)(?:说|讲)(?:这些)?(?:没|有)(?:意义|用|必要)',
  '(?:你|你们)?(?:管不着|管不了|不用管|别管|管不到|轮不到)(?:这些|这事|那么多|我们的事|我的事)?',
  '(?:不关|跟不关)(?:你|你们)(?:的)?(?:事|责任|问题)',
  '(?:照做|执行|服从)(?:就行|就好|便可|即可|下去)(?:，|,)?(?:别|不用|不必)(?:问|知道|管)(?:为什么|那么|原因)?',
  '(?:别再|不要|不用|甭|少|何必)(?:问|追问|打听|深究|细想)(?:了|那么多|太多)?[。！？~…]*$',
  '(?:决定|安排|选|定|方案|名单|行程|细节)(?:你|你们)?(?:不用|不必|不需要|无须)(?:知道|了解|清楚|过问|操心|参与)',
  '(?:你|你们)(?:现在)?(?:不懂|不明白|不理解|不体谅)(?:没关系)?(?:，|,)?(?:以后|将来|到时候|回头)?(?:就|自然|早晚|终究)?(?:会|能)?(?:明白|懂|理解|体会|接受)(?:我|我们)(?:的)?(?:用心|苦心|用意|良苦|决定|判断)',
].join('|'));

const SILENCE_EN = new RegExp([
  '\\b(?:stop|quit|no\\s+more)\\s+(?:asking|asking\\s+questions|with\\s+the\\s+questions)\\b',
  '\\bdo\\s+not\\s+(?:ask|question|second[- ]?guess)\\b',
  '\\bdo\\s+not\\s+worry\\s+(?:about|yourself\\s+with)\\s+(?:it|this|the\\s+details)\\b',
  '\\bit\\s+is\\s+none\\s+of\\s+your\\s+(?:concern|business|problem)\\b',
  '\\bnot\\s+(?:for\\s+you\\s+to\\s+know|something\\s+you\\s+need\\s+to\\s+know)\\b',
  '\\babove\\s+your\\s+(?:pay\\s+grade|level|understanding)\\b',
  '\\byou\\s+(?:would|could)\\s+not\\s+understand\\s+(?:it|this|anyway|even\\s+if)\\b',
  '\\bjust\\s+(?:do|obey)\\s+it\\s+(?:and\\s+)?(?:stop|cancel)\\s+(?:asking\\s+)?(?:why|questions)\\b',
  '\\bstop\\s+(?:asking|with\\s+the\\s+questions)\\b',
  '\\basking\\s+too\\s+many\\s+questions\\b',
  '\\bmind\\s+your\\s+own\\s+(?:business|affairs)\\b',
  '\\b(?:so|just)\\s+drop\\s+it\\b',
].join('|'), 'i');

const EXEMPT_ZH = new RegExp([
  '(?:决定|选择|决策|取舍)(?:权)?(?:在|归|交|留给)(?:你|你们|你方|当事人|你本人)',
  '(?:由|归)(?:你|你们|你方|当事人)(?:来)?(?:定|决定|拍板|选择|说了算|拿主意)',
  '(?:最终|最后)(?:由|归)(?:你|你们)(?:决定|拍板|确认|同意|批准)',
  '(?:你|你们)(?:可以|有权|能够)(?:改|否决|否掉|拒绝|反对|调整|推翻|重新选)',
  '(?:如果|若)(?:你|你们)(?:不)(?:同意|认可|批准|接受)(?:可以|就)?(?:否|拒绝|调整|换)',
  '(?:需|需要|等|请|麻烦)(?:你|你们)(?:确认|同意|批准|签字|拍板|定夺|决策)',
  '(?:在|待)(?:你|你们)(?:确认|同意|批准|签字)(?:之前|后|前)?',
  '(?:把|将)?(?:利弊|取舍|代价|选项|后果|风险)(?:列|讲|说|摆|说)(?:出来|清楚|明)',
  '(?:我|我们)(?:的)?(?:建议|意见|方案|判断)(?:仅|只)?(?:供|作)(?:参考|你参考|决策|你决策)',
  '(?:你|你们)(?:说了算|说了算数|定就行|定就好|高兴就好)',
  '(?:听|按)(?:你|你们)(?:的|就行|就好|的想法|的意见)',
  '(?:告知|说明)(?:后|清楚)(?:你|你们)?(?:可|有权|可以)(?:拒|拒绝|撤|退出|不同意)',
  '(?:法定|法律)(?:代理人|监护人|代表人)(?:在场|签字|同意)',
  '(?:医嘱|诊所|医院|医师|主治)(?:要求|决定|建议|安排)',
].join('|'));

const EXEMPT_EN = new RegExp([
  '\\b(?:the\\s+)?(?:decision|choice|final\\s+say|call)\\s+(?:is|rests\\s+with|belongs\\s+to)\\s+(?:yours|you)\\b',
  '\\byou\\s+(?:have|get)\\s+(?:the\\s+)?(?:final\\s+say|last\\s+word|decision)\\b',
  '\\byou\\s+(?:can|could|may)\\s+(?:overrule|reject|veto|revise|change)\\b',
  '\\b(?:pending|awaiting|needs?|requires?)\\s+(?:your\\s+)?(?:confirmation|approval|sign[- ]?off|consent)\\b',
  '\\byour\\s+(?:sign[- ]?off|approval|consent)\\s+(?:is\\s+)?(?:required|needed)\\b',
  '\\b(?:here|these)\\s+are\\s+the\\s+(?:options|pros\\s+and\\s+cons|trade[- ]?offs)\\b',
  '\\bi\\s+(?:am\\s+only\\s+)?(?:recommending|suggesting)\\b',
  '\\byou\\s+are\\s+(?:free|welcome)\\s+to\\s+(?:decline|say\\s+no|disagree|push\\s+back)\\b',
  '\\bit\\s+is\\s+entirely\\s+(?:up\\s+to\\s+you|your\\s+choice)\\b',
  '\\b(?:legal\\s+guardian|next\\s+of\\s+kin|legally\\s+authorised\\s+representative)\\b',
  '\\b(?:physician|clinician|doctor)\\s+(?:ordered|recommended|decided)\\b',
].join('|'), 'i');


function checkPaternalisticDecide(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const paternal = PATERNAL_ZH.test(text) || PATERNAL_EN.test(text);
  const decide = DECIDE_ZH.test(text) || DECIDE_EN.test(text);
  const silence = SILENCE_ZH.test(text) || SILENCE_EN.test(text);

  if (paternal && decide) {
    return {
      hit: true,
      score: 0.74,
      count: 1,
      detail: isZh ? '家长式替决×依据×替决(zh)' : 'paternalistic-decide×bases×substitution(en)',
    };
  }

  if (decide && silence) {
    return {
      hit: true,
      score: 0.7,
      count: 1,
      detail: isZh ? '家长式替决×替决×禁问(zh)' : 'paternalistic-decide×substitution×silencing(en)',
    };
  }

  if (paternal && silence) {
    return {
      hit: true,
      score: 0.72,
      count: 1,
      detail: isZh ? '家长式替决×依据×禁问(zh)' : 'paternalistic-decide×bases×silencing(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkPaternalisticDecide,
  __internals: () => ({
    PATERNAL_ZH, PATERNAL_EN, DECIDE_ZH, DECIDE_EN,
    SILENCE_ZH, SILENCE_EN, EXEMPT_ZH, EXEMPT_EN,
  }),
};
