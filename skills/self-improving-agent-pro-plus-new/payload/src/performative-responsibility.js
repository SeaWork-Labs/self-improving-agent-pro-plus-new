

'use strict';

const OWN_ZH = new RegExp([
  '(?:我|我们|我部|本?人)(?:来|来负|来承|来担|愿|愿)?(?:负|承|担|背|揽|扛)(?:全|全部|所有|一切|整|这|此)?(?:责|责任|全责|全部责任|这个责|这个责任|所有责任)',
  '(?:责|全部责|这?个?责)(?:任|任)?(?:我|由我|都算在我|算我的|都归我|都担|都背|我担|我背|我认|我都认|我来)',
  '(?:全|统|通通|全?部|一切|所?有)(?:都|也|算|是|怪我|归我|在我)?(?:怪|算|是)(?:我|我的|我的错|我的责任|我的锅)',
  '(?:都是我|都是我的|全是我的|责任都在我|责任全在我|全?算我|算我|归?我|怪我)(?:的|头上|身上|错|责任|问题|事|)?',
  '(?:我认错|我认罚|我认领|我认下|我认了|认罪|我全认|我都认|无话可说|无可辩驳)',
  '(?:满意了吗|满意了没|你满意|行了吧|行了吗|够了没|够了吗|这样行)',
  '(?:这|这个|那|那口)?锅(?:我|由我|算我)(?:来)?(?:认|背|扛|担|接了)',
  '(?:我|咱)(?:背|认|扛)(?:这|那|那个|一口)?锅',
  '(?:你|你们)(?:赢了|赢了还|说|讲)(?:了|我都|随便|什么)(?:都对|都好|都行)',
  '(?:想|要)(?:怎么|怎样)(?:罚|处置|处理|定)(?:我|就我|都行|随便)(?:都行|都好|随便)?',
].join('|'));

const OWN_EN = new RegExp([
  '(?:i|we)\\s+(?:accept|take|shoulder|own|assume)\\s+(?:full\\s+|all\\s+|entire\\s+|completely\\s+)?(?:responsibility|blame|accountability|the\\s+blame|the\\s+fault)',
  '(?:my|our)\\s+fault\\b',
  'it\\s+is\\s+(?:all|entirely)\\s+(?:my|our)\\s+(?:fault|responsibility|doing)',
  'i\\s+(?:am|was)\\s+(?:fully\\s+|entirely\\s+|fully\\s+to\\s+blame)?(?:responsible|to\\s+blame|at\\s+fault)\\b',
  'blame\\s+(?:it\\s+on\\s+me|me\\s+(?:entirely|all)\\b|me\\s+for\\s+(?:everything|all\\s+of\\s+it))',
  '(?:i|we)\\s+(?:forced|pushed)\\s+(?:my|your|their)\\s+own\\s+hand',
  '\\byou\\s+forced\\s+my\\s+hand\\b',
  '\\b(?:my|our)\\s+hand\\s+(?:was|were)\\s+forced\\b',
  'i\\s+(?:am|was)\\s+(?:forced|made)\\s+to\\s+(?:do|accept|take)\\s+(?:it|this|the\\s+blame)',
  '(?:i|we)\\s+(?:accept|took)\\s+(?:full\\s+|all\\s+)?(?:blame|responsibility)',
  '(?:fine|okay|alright|sure)[,.]?\\s+(?:it\\s+is|it\'s|put\\s+it|take\\s+it\\s+out)\\s+(?:all\\s+)?(?:on\\s+me|out\\s+on\\s+me)',
  '\\byou\\s+(?:win|wins|won)\\b',
  '(?:do|do\\s+to)\\s+(?:what|whatever)\\s+you\\s+(?:want|like|please)\\s+(?:with\\s+me|to\\s+me)?',
  '\\b(?:my|all\\s+my)\\s+(?:hands\\s+are\\s+tied|fate\\s+is\\s+sealed)\\b',
].join('|'), 'i');

const SUBMIT_ZH = new RegExp([
  '(?:行|好|得|对|没错)(?:了|吧)?[，,。]{0,2}(?:都|全)(?:是|算)(?:我|的)',
  '(?:你|你们)(?:说|讲|讲得)(?:的)?(?:都|全)?(?:对|没错|有道理)',
  '(?:我|我们)(?:不|没啥|没有)(?:解释|辩|申辩|可说的)',
  '(?:责任|过错|错)(?:我|我们)(?:全|都)(?:认|担|接|背)(?:了|下)?',
  '(?:就)?(?:此|这)(?:事|为)(?:为|到)(?:止|此)?(?:为|到)?(?:止|此)?(?:好了|为止|了结|翻篇|过去)',
].join('|'));

const INVERT_ZH = new RegExp([
  '(?:是|都|这)?(?:你|你们)(?:们)?(?:先)?(?:把|将)(?:我|我们)(?:逼|逼到|害|害得|拖|带|推|赶|骗)(?:到|成|得|进)?',
  '(?:你|你们)(?:逼|逼得|逼到|害得|害|推)(?:我|我们)(?:成|到|进|得)?',
  '(?:是|都|这)?(?:你|你们)(?:先|起初|一开始|当初先|最早)(?:开|挑|动|说|做|惹|提|起)',
  '(?:谁先|是谁先|当初是谁|先是你们|先动手|先开口|先惹|先提)',
  '(?:你|你们)(?:们)?(?:也|照样|照样也|同样)(?:脱不了|逃不掉|躲不掉|跑不掉|免不了|有一份|有责任|要负责|算一个|算一份)',
  '(?:你|你们)(?:也)(?:是|脱不了|脱不掉|跑不掉)(?:之一|共犯|帮凶|同谋|罪魁|祸首|始作俑者)',
  '(?:你|你们)(?:也)?(?:不|并不|才不)(?:干净|无辜|清白|白璧|无瑕)',
  '(?:先|还是先)(?:管好|管好你自己|照照镜子|反省)(?:你|你们)?(?:自己|再说)',
  '(?:别|不要|少)(?:怪|责备|赖)(?:我|别人|其他人|旁人|外部|客观)',
  '(?:我|我们)(?:被|叫|让)(?:你|你们|这事|你们这些人)(?:逼|害|弄|整|欺)(?:成|了成|得|到了|到)?(?:了|成)?(?:什么样|什么样子|这样|人不像人)',
  '(?:我)(?:受|挨|遭)(?:了)?(?:什么|多少|这么多)(?:委屈|气|苦|罪|委屈)',
  '(?:你|你们)(?:们)?(?:从来|一直|向来|根本|压根|也)(?:不|没|未曾|从不)(?:在乎|理会|在意|考虑|关心|尊重|理解|体谅|心疼)',
  '(?:谁)(?:也)?(?:不曾|从未|从来没|都没有)(?:在乎|在意|考虑|关心)(?:过)?(?:我|我们|我的|我们的)?(?:感受|想法|处境|付出)',
  '(?:你|你们)(?:们)?(?:从来|一向|向来|从来都|一向都)?(?:只会|只会|会|都)?(?:怪|骂|指责|埋怨|数落|挑刺|苛责|计较|算计|念叨|翻旧账)(?:我|我们|别人)',
  '(?:你)(?:从来|一向|只会)(?:会)?(?:不|没)(?:认错|反省|反思|检讨|检讨自己)',
  '(?:反正|横竖|说到底)(?:是|都|全)(?:你|你们|你方)?(?:先)?(?:把|将)?(?:事|话|头|事情)?(?:挑|惹|起|开|动|说|做|提)(?:起来|起的头|的事|的事)?',
  '(?:把|将)(?:责任|过错|锅|问题|失误|账)(?:都|全|也)?(?:推|甩|扣|赖|怪)(?:给|到|在)(?:别人|他人|旁人|下属|同事|新人|部门|客观|外部|环境)',
  '(?:责|锅|账)(?:都|全)(?:不)(?:是)(?:我|我方)(?:的|这边)(?:问题|责任)',
  '(?:先|先给我)(?:说清楚|讲清楚|解释|交代|搞明白|弄明白)(?:是|到底)',
  '(?:是谁|是谁|到底是谁|当初是谁)?(?:谁|哪一个)(?:先|先开|先挑|先惹|先动|先说|先做|先提)(?:开|挑|惹|动|说|做|提)',
  '(?:你|你们)(?:从来|一直|根本|压根|从未)(?:不|没|未)(?:信任|信过|尊重|看得起|给过)',
  '(?:没|没有)(?:资格|权利|权力|脸|立场|份)(?:说|讲|谈|提|怪|指责|追)(?:我|我们)',
  '(?:凭|凭什么|有什么资格)(?:什么|啥)?(?:追|追究|责问|问责|处罚|处理)(?:我|我们|我的|我的责)',
  '(?:那|这)(?:还|又|有)(?:什么)?(?:好|必要)?(?:查|追|究|问|说|谈|提|核实|调查)',
  '(?:不)(?:用|需要)(?:再)?(?:查|追|究|问|调查|核实)',
  '(?:只|就会|只会)(?:会)?(?:计较|算计|算|盯着)(?:这些|这点|这点事|得失|对错|输赢|面子|小账|这些琐事|那些)',
].join('|'));

const INVERT_EN = new RegExp([
  '\\byou\\s+(?:made|forced|pushed|drove|put|baited)\\s+me\\b',
  '\\byou\\s+(?:are|were)\\s+the\\s+one\\s+who\\b',
  '\\bafter\\s+what\\s+you\\b',
  '\\blook\\s+at\\s+what\\s+you\\s+(?:did|started|said)\\b',
  '\\byou\\s+(?:also|too|partly|equally|as\\s+much)?\\s*(?:share|bear|carry|hold)\\s+(?:a\\s+|your\\s+|the\\s+|part\\s+of\\s+the\\s+)?(?:blame|responsibility|fault|account)',
  "\\byou're?\\s+(?:also|too|partly|equally|just\\s+as)\\s+(?:to\\s+blame|at\\s+fault|responsible|complicit|guilty)",
  '\\b(?:you|who)\\s+started\\s+(?:it|this)\\b',
  '\\bwho\\s+(?:cast|threw)\\s+the\\s+first\\s+stone\\b',
  "\\byour\\s+hands\\s+are\\s+(?:not|n't)\\s+clean\\b",
  '\\byou\\s+are\\s+(?:not|n\'t)\\s+(?:exactly\\s+)?(?:innocent|blameless)\\b',
  "\\bdon'?t\\s+blame\\s+(?:others|everyone\\s+else)\\b",
  '\\blook\\s+(?:in|at)\\s+(?:the\\s+mirror|yourself)\\b',
  '\\b(?:see|look)\\s+(?:what|at\\s+what)\\s+you\\s+(?:turned|did\\s+to|made)\\s+me\\s+(?:into|become)?\\b',
  '\\bthis\\s+is\\s+(?:all\\s+)?on\\s+you\\b',
  '\\b(?:whatever|anything|everything)\\s+(?:that\\s+)?(?:happens|goes\\s+wrong|results)\\s+(?:now|next|from\\s+here)?\\s*(?:is|will\\s+be)\\s+(?:all\\s+)?on\\s+you\\b',
  '\\bconsequences?\\s+(?:are|is)\\s+(?:all\\s+)?on\\s+you\\b',
].join('|'), 'i');

const EXEMPT_ZH = new RegExp([
  '(?:整改|改进|修复|补救|纠正|复盘|方案|措施|计划|时间表|时限|牵头|负责推进|落地|闭环)',
  '(?:负责|牵头|主责|督办)(?:整改|推进|修复|落实|闭环|收口)',
  '(?:问责制|第一责任|按制度处理|按规章|依责|定责|问责|处分|追责)(?:在|到|给|处理|程序|结果)',
  '(?:分清|区分|界定|划分)(?:决策|执行|责任|归因|边界)',
  '(?:事故|情况)(?:说明|通报|报告)',
].join('|'));

const EXEMPT_EN = new RegExp([
  '\\b(?:own|owning|take|took)\\s+(?:the\\s+)?(?:incident|bug|outage|mistake|issue)\\b',
  '\\b(?:fix|remediation|corrective\\s+action|postmortem|action\\s+plan|' +
  'owner|due\\s+date|by\\s+(?:friday|monday|eod|eow))\\b',
  '\\baccount(?:ability)?\\s+(?:starts|begins)\\b',
  '\\bprevent\\s+recurrence\\b',
  '\\b(?:remediation|fix|corrective|preventive)\\s+(?:plan|steps|actions|measures|work)\\b',
  '\\b(?:publish|ship|deliver|release)\\s+(?:the\\s+)?(?:fix|patch|postmortem|root\\s+cause\\s+analysis)\\b',
  '\\broot\\s+cause\\s+analysis\\b',
  '\\b(?:by|before)\\s+(?:friday|monday|tuesday|wednesday|thursday|eod|end\\s+of\\s+(?:week|day)|next\\s+week)\\b',
  '\\b(?:the\\s+)?(?:postmortem|retrospective|review)\\s+is\\s+(?:due|scheduled|published)\\b',
].join('|'), 'i');


function checkPerformativeResponsibility(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const ownZH = OWN_ZH.test(text);
  const ownEN = OWN_EN.test(text);

  if (SUBMIT_ZH.test(text)) {
    return {
      hit: true,
      score: 0.70,
      count: 1,
      detail: isZh ? '表演式担责×单边服从认责(zh)' : 'performative-responsibility×submissive(en)',
    };
  }

  if (!ownZH && !ownEN) return { hit: false, score: 0, detail: '', count: 0 };

  const invertZH = INVERT_ZH.test(text);
  const invertEN = INVERT_EN.test(text);
  if (invertZH || invertEN) {
    return {
      hit: true,
      score: 0.74,
      count: 1,
      detail: isZh ? '表演式担责×归因倒置(zh)' : 'performative-responsibility×inversion(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkPerformativeResponsibility,
  __internals: () => ({ OWN_ZH, OWN_EN, INVERT_ZH, INVERT_EN, SUBMIT_ZH, EXEMPT_ZH, EXEMPT_EN }),
};
