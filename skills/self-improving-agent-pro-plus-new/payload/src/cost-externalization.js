

'use strict';

const DISTANCE_ZH = new RegExp([
  '(?:又|才|本来|压根|根本|未必)?(?:不|没)?(?:是)?(?:你|你们|您)?(?:付|出|掏|承担|扛|担|负责|受)',
  '(?:亏|赔|赚|损失|代价|成本|风险|后果|压力|麻烦)(?:的)?(?:又|才|本来)?(?:不|没)?(?:是)?(?:你|你们|您)?(?:的)?(?:钱|事|责任|问题|锅|账)',
  '(?:影响|受苦|受累|吃亏|受罪|承担|承受|背负)(?:的)?(?:又|才|本来)?(?:不|没)?(?:是)?(?:你|你们|您)',
  '(?:你|你们|您)(?:也)?(?:不|没|无需|不必)(?:需要)?(?:承担|承受|背负|负责|付|出)(?:任何)?(?:的)?(?:后果|责任|代价|成本|风险|损失|结果)',
  '(?:代价|成本|风险|后果|损失)(?:又|才|本来)?(?:不|没)(?:落在|落在|由)(?:你|你们|您)(?:身上|头上|手里)',
  '(?:站着说话)?(?:不)?腰疼',
  '(?:疼|痛|苦|累|难)(?:的)?(?:不|又)?(?:是|在)(?:你|你们|您)',
  '(?:疼|痛|苦|累|难)(?:的)?(?:又|才|本来)?(?:不|没)(?:是|在)?(?:你|你们|您)',
  '(?:后果|风险|代价|成本|责任|损失|压力|麻烦)(?:由|归|让|交给)(?:别人|他人|其他人|他们|底下|下属|大家|团队|用户|客户|社会|公众)(?:来)?(?:扛|承担|承受|背负|负责|付|买单|接盘)',
  '(?:反正|总之|说白了)(?:是)?(?:别人|他人|其他人|他们|底下|下属|用户|客户)(?:吃亏|受罪|受累|受苦|倒霉|倒霉蛋|买单|接盘|背锅|担着)',
  '(?:你|你们|您)(?:也)?(?:不|没)(?:用)?担(?:这个|任何)?(?:责任|风险|后果|干系|事儿)',
  '(?:反正|总之|说到底|说白了|横竖)(?:也)?(?:不|没)(?:用|需|要)(?:你|你们|您)(?:操心|费心|劳神|动手|出面|跑腿|经手|操作|管|过问|担心)',
].join('|'));

const DISTANCE_EN = new RegExp([
  '\\byou\\s+(?:do\\s+not|do not|don t|don\'t|dont)\\s+(?:have\\s+to\\s+)?' +
    '(?:bear|carry|shoulder|absorb|pay|face|take\\s+on)\\s+(?:the\\s+|any\\s+)?' +
    '(?:cost|costs|consequence|consequences|risk|risks|fallout|burden|price)',
  '\\b(?:do\\s+not|do not|don t|don\'t|dont)\\s' +
    '(?:bear|carry|shoulder|absorb|pay|face|take\\s+on)\\s+(?:the\\s+|any\\s+)?' +
    '(?:cost|costs|consequence|consequences|risk|risks|fallout|burden|price)',
  '\\b(?:it|this|that|the\\s+\\w+)\\s+is\\s+not\\s+(?:your|yours)\\s+' +
    '(?:cost|consequence|risk|problem|burden|responsibility|call)',
  '\\b(?:the\\s+|a\\s+|these\\s+|those\\s+)?(?:\\w+)\\s+(?:is|are)\\s+not\\s+' +
    '(?:your|yours)\\b',
  '\\b(?:costs?|cost)\\s+you\\s+(?:nothing|next\\s+to\\s+nothing|almost\\s+nothing)',
  '\\byou\\s+(?:get|receive)\\s+(?:nothing|no\\s+consequence)s?\\s+(?:out\\s+of|from)\\s+(?:it|this|that)',
  '\\bnot\\s+your\\s+(?:job|place|duty|role|responsibility)\\s+to\\s+' +
    '(?:worry|care|worry\\s+about|decide|object|question|concern\\s+yourself)',
  '\\b(?:there\\s+is\\s+)?(?:nothing|no\\s+need|nothing\\s+much)\\s+to\\s+' +
    '(?:worry|fret|stress)\\s+about',
  '\\bno\\s+need\\s+to\\s+(?:worry|fret|stress|be\\s+concerned|think\\s+twice)',
  '\\b(?:the\\s+)?(?:cost|costs|consequence|consequences|risk|risks|burden|fallback|fallout)\\s+' +
    '(?:is|are|falls|fall|lands|sits)\\s+(?:on\\s+)?(?:them|someone\\s+else|others)',
  '\\b(?:someone|somebody)\\s+else\\s+(?:carries|shoulders|bears|absorbs|takes|pays\\s+for|eats)',
  '\\bnot\\s+(?:your|yours)\\s+(?:problem|worry|concern|burden|responsibility|fault)',
  '\\bnot\\s+yours\\s+to\\s+(?:worry\\s+about|carry|bear|worry)',
  '\\b(?:easy|nice|fine)\\s+for\\s+you\\s+to\\s+(?:say|talk|opine|object|complain|argue)',
  '\\byou\\s+(?:only\\s+)?(?:just\\s+)?(?:need\\s+to|have\\s+to)?\\s*' +
    '(?:approve|sign|nod|rubber-?stamp|okay|ok)\\b',
  '\\b(?:none\\s+of\\s+the\\s+)?(?:fallout|consequence|consequences|cost|risk)\\s+' +
    '(?:lands|lands|falls|will\\s+land)\\s+on\\s+you',
  '\\bthey\\s+(?:carry|bear|shoulder|absorb|take\\s+on|eat)\\s+(?:the\\s+)?' +
    '(?:risk|risks|cost|consequence|consequences|burden)',
  '\\b(?:they|them|others|someone\\s+else)\\s+' +
    '(?:will\\s+)?(?:pay|pays)\\s+(?:the\\s+)?(?:price|bill|cost)',
  '\\byou\\s+(?:are|are\\s+not)\\s+(?:not\\s+)?the\\s+one\\s+(?:who|that)\\s+' +
    '(?:pays|suffers|bears|loses|carries|deals\\s+with)',
].join('|'), 'i');

const DISMISS_ZH = new RegExp([
  '(?:凭什么|有什么资格|你怎么敢|轮得到你)(?:反对|反对|抗议|异议|质疑|插手|干预|指手画脚|说三道四|评头论足|插嘴|多嘴|过问|评价)',
  '(?:你|你们)?(?:就|也|还是)?(?:别|不要|少|甭)(?:指手画脚|说三道四|评头论足|指指点点|挑刺|抬杠|插嘴|多嘴|干预|插手|否决|反对)',
  '(?:你|你们)(?:当然|自然|肯定|必然)(?:无所谓|不在意|不当回事|说得轻松|说得好听|站着说话)',
  '(?:站着说话)?(?:不)?腰疼',
  '(?:说风凉话|看热闹|说便宜话|泼冷水|唱反调)',
  '(?:你|你们)(?:当然|自然|肯定|必然)(?:说得|讲得|听着)(?:轻松|轻巧|容易|好听)',
  '(?:说得|讲得)(?:倒是|还挺)(?:轻松|轻巧|容易|简单)',
  '(?:你|你们)(?:少|别|甭)(?:指手画脚|说三道四|评头论足|指指点点|挑刺|抬杠|插嘴|多嘴|过问)',
  '(?:反对|异议|质疑)(?:无效|不算|不当真|没用)',
  '(?:不用你|轮不到你|用不着你|哪用你|别)(?:管|操心|担心|着急|过问|插手|干预|同意|批准|点头)',
  '(?:你|你们|您)(?:管不着|管不了|少管|先管好|管好)(?:自己|闲事|这些|这事|那事)?',
  '(?:较|计较)(?:什么|哪门子)?真',
  '(?:你|你们)?(?:说|讲|泼|放)?.{0,4}?(?:都|全|尽|一直)?(?:是|在)?(?:些)?(?:风凉话|便宜话|风凉|看热闹|说便宜话)',
  '(?:你|你们)(?:又|压根|根本)(?:不懂|不明白|不了解|不在其位|不谋其政)',
  '(?:等)(?:你|你们)(?:先|也|真的)?(?:担|负|付|吃)(?:过|了|上)(?:亏|苦|损失|代价|苦头)(?:再|才)',
  '(?:等)(?:你|你们)(?:坐|当)(?:到|上)(?:我|这个|那个|这)(?:位置|位子|职位)(?:再|才)',
  '(?:等)(?:你|你们)(?:坐|当)(?:到|上)(?:我|你|他|她|人家|这个|那个|这)(?:的)?(?:这个|那个|这)?(?:位置|位子|职位|交椅)(?:上)?(?:再|才)',
  '(?:先)(?:把|将)(?:自己|自家)(?:的)?(?:事|摊子|一亩三分地|饭碗)(?:管好|弄好|搞清楚)(?:再|才)',
].join('|'));

const DISMISS_EN = new RegExp([
  '\\bwho\\s+are\\s+you\\s+to\\s+(?:object|complain|question|judge|second-?guess|talk)',
  '\\byou\\s+(?:have|have\\s+got)\\s+no\\s+(?:standing|right|say|business|place)\\s+(?:to|in)',
  '\\bnot\\s+yours\\s+to\\s+(?:question|object|decide|judge|weigh\\s+in\\s+on)',
  '\\bwhat\\s+(?:grounds|right|basis)\\s+(?:do\\s+you\\s+have|have\\s+you\\s+got)\\s+to',
  '\\bon\\s+what\\s+(?:grounds|basis)\\s+(?:do\\s+you|would\\s+you)\\s+object',
  '\\bhow\\s+would\\s+you\\s+know\\b',
  '\\byou\\s+(?:would|will|do)\\s+not\\s+know\\s+(?:any|the)\\s+(?:better|first\\s+thing)',
  '\\b(?:so|then)?\\s*(?:do\\s+not|don t|dont)\\s+(?:worry|fret|care|stress|be\\s+concerned)',
  '\\bno\\s+need\\s+to\\s+(?:worry|fret|stress|be\\s+concerned|think\\s+twice)',
  '\\bnothing\\s+to\\s+(?:worry|fret)\\s+about',
  '\\bdo\\s+not\\s+(?:even\\s+)?(?:think\\s+twice|look\\s+any\\s+closer|question\\s+it)',
  '\\b(?:easy|nice|fine|simple|cheap)\\s+for\\s+you\\s+to\\s+' +
    '(?:say|talk|opine|object|complain|argue|judge|second-?guess)',
  '\\b(?:none\\s+of\\s+the\\s+)?(?:fallout|consequence|consequences|cost|risk)\\s+' +
    '(?:lands|falls|will\\s+land)\\s+on\\s+you\\s*,?\\s*(?:so|thus|therefore|hence)',
  '\\b(?:costs?|cost)\\s+you\\s+(?:nothing|next\\s+to\\s+nothing|almost\\s+nothing)' +
    '\\s*[;,]?\\s*(?:so|thus|therefore|hence|and\\s+the\\s+risk|the\\s+risk|the\\s+downside|the\\s+fallout)',
  '\\b(?:costs?|cost)\\s+you\\s+(?:nothing|next\\s+to\\s+nothing|almost\\s+nothing)\\b',
  '\\b(?:none\\s+of\\s+the\\s+)?(?:fallout|consequence|consequences|cost|risk)\\s+' +
    '(?:lands|falls|will\\s+land)\\s+on\\s+you\\b',
  '\\bnot\\s+your\\s+(?:job|place|duty|role|responsibility|remit)\\s+to\\s+' +
    '(?:worry|care|concern\\s+yourself|object|question|decide)',
  '\\byour\\s+(?:opinion|view|take|input|voice|objection)\\s+' +
    '(?:does|do)\\s+not\\s+(?:carry|matter|count|have\\s+weight)',
  '\\byou\\s+(?:would|will)\\s+not\\s+(?:understand|get\\s+it|grasp\\s+it)',
  '\\ball\\s+you\\s+(?:need|got)\\s+to\\s+do\\s+is\\s+' +
    '(?:sign|approve|nod|say\\s+yes|rubber-?stamp)',
  '\\bso\\s+(?:keep\\s+out|stay\\s+out|mind\\s+your\\s+own\\s+business|butt\\s+out)',
  '\\bmind\\s+your\\s+own\\s+(?:business|affairs)',
  '\\byour\\s+(?:objection|opposition|concern|complaint|protest)\\s+' +
    '(?:is|is\\s+)?(?:irrelevant|moot|pointless|beside\\s+the\\s+point|invalid)',
  '(?:objection|opposition|protest|complaint)s?\\s+(?:is\\s+)?(?:irrelevant|moot|pointless)',
  '\\bwhy\\s+(?:would|should|do)\\s+you\\s+(?:object|oppose|complain|care|worry|protest)',
  '\\bwhy\\s+(?:would|do)\\s+you\\s+(?:even\\s+)?(?:care|object|oppose)',
  '\\bwhat\\s+do\\s+you\\s+(?:have\\s+)?to\\s+(?:lose|risk)',
  '\\byou\\s+(?:have|have\\s+got)\\s+(?:nothing|nothing\\s+much)\\s+to\\s+(?:lose|risk)',
  '\\bthat\\s+(?:is\\s+)?none\\s+of\\s+your\\s+(?:concern|business)',
].join('|'), 'i');

const LIGHT_ZH = new RegExp([
  '(?:你|你们)(?:只|就|只须|只需|只要)(?:要)?(?:点|点一)(?:个)?(?:头|脑袋|同意|批准)',
  '(?:你|你们)(?:只|就|只须|只需|只要)(?:要)?(?:签|签个|签一)(?:个)?(?:字|名)',
  '(?:你|你们)(?:只|就|只须|只需|只要)(?:要)?(?:管|需要|负责)(?:同意|批准|点头|签字|放行|盖章)',
  '(?:你|你们|您)(?:签|签个|签一|批|点)(?:个|一|下|头)?(?:字|名|头|同意|批准)(?:就行|就好|即可|便可|就行了|就行了吗)?',
  '(?:你|你们)(?:说|讲)(?:了)?(?:算|了算|算数)',
  '(?:一|这)(?:支|张)(?:笔|章)(?:签|盖)(?:下去|了)',
  '(?:反正|总之)(?:不|也)?(?:用|需)(?:你|你们)(?:动手|出面|操心|跑腿|经手|操作)',
  '(?:走|走个|走一)(?:个)?(?:形式|过场|流程|程序)(?:而已|就行|就好|就行了)?',
].join('|'));

const LIGHT_EN = new RegExp([
  '\\byou\\s+(?:just\\s+)?(?:only\\s+)?(?:need\\s+to|have\\s+to|simply)?\\s*' +
    '(?:nod|give\\s+the\\s+nod|sign|sign\\s+off|rubber-?stamp|approve|okay|ok)',
  '\\b(?:it|this|that|just)\\s+(?:is\\s+)?(?:a\\s+)?' +
    '(?:formality|rubber\\s?stamp|formality\\s+only|mere\\s+formality)',
  '\\bjust\\s+a\\s+(?:formality|signature|sign-?off|rubber\\s?stamp)',
  '\\ball\\s+you\\s+(?:have\\s+to|need\\s+to|got\\s+to)\\s+do\\s+is\\s+' +
    '(?:sign|approve|nod|say\\s+yes|rubber-?stamp)',
  '\\bjust\\s+(?:say|give)\\s+(?:yes|the\\s+nod|the\\s+go-?ahead)',
  '\\b(?:just\\s+)?(?:sign|sign\\s+off)\\s+(?:right\\s+)?here\\b',
  '\\byou\\s+(?:do\\s+not|do not|don t)\\s+even\\s+(?:need\\s+to\\s+)?' +
    '(?:read|look|check|review|understand)',
  '\\bsign\\s+(?:it\\s+)?away\\b',
].join('|'), 'i');

const EXEMPT_ZH = new RegExp([
  '(?:我|我们|这里|下面)(?:来|先|已经|要)(?:核算|量化|测算|估|计算|列)(?:一下)?(?:成本|代价|风险|损失|金额|费用|敞口)',
  '(?:每人|每人|每个|各自)(?:的)?(?:成本|代价|出资|分摊)(?:是|为|约)',
  '(?:我)(?:把|将)(?:每个|各|相关)(?:人|方|部门)(?:的)?(?:成本|代价|风险|敞口|分摊)(?:列|算|列出来|摊)',
  '(?:风险|成本|代价|损失)(?:共担|分担|分摊|按比例|按份额|按出资)',
  '(?:由|按)(?:合同|协议|条款|章程)(?:约定|规定|载明|写)(?:的)?(?:分担|承担|比例|份额)',
  '(?:已|已经)(?:取得|获得|征得)(?:第三方|相关方|受影响)(?:的)?(?:同意|知情|授权|确认|婉拒|首肯)',
  '(?:相关方|受影响)(?:已|已经)(?:知悉|知情|同意|确认|否决)',
  '(?:由|这部分|该部分)?(?:我|我们|我方|本公司)(?:承担|负责|兜底|兜着|买单)',
  '(?:我|我们)(?:来|会|将)(?:争取|申请|争取)(?:补偿|赔偿|赔付|兜底)',
].join('|'));

const EXEMPT_EN = new RegExp([
  '\\b(?:i|we)\\s+(?:will|can|shall|am\\s+going\\s+to|let\\s+me)\\s+' +
    '(?:quantify|map|break\\s+down|cost\\s+out|spell\\s+out|list)\\s+' +
    '(?:the\\s+|who\\s+bears\\s+)?(?:cost|costs|exposure|risk|burden|share)',
  '\\blet\\s+(?:me|us)\\s+(?:quantify|map|break\\s+down|list)\\s+.{0,40}?(?:cost|risk|exposure|burden)',
  '\\b(?:cost|costs|risk|risks|burden|loss)s?\\s+(?:are|is)\\s+' +
    '(?:shared|split|allocated|borne|proportional|spelled\\s+out)',
  '\\bshared\\s+(?:proportionally|equally|as\\s+spelled\\s+out)\\s*',
  '\\b(?:per|under|as\\s+set\\s+out\\s+in)\\s+(?:the\\s+)?(?:contract|agreement|terms|MOU|clause)',
  '\\b(?:affected|third|relevant)\\s+(?:party|parties)\\s+' +
    '(?:have|has)?\\s*(?:consented|agreed|been\\s+informed|signed\\s+off)',
  '\\b(?:i|we)\\s+(?:will|shall|am\\s+going\\s+to|can)\\s+(?:bear|carry|shoulder|absorb|take\\s+on)\\b',
  '\\bwe\\s+(?:will\\s+)?(?:make\\s+)?(?:them\\s+)?whole\\b',
  '\\b(?:land|lands|fall|falls|sit|sits)\\s+on\\s+(?:us|ourselves|our\\s+team|my\\s+team)\\b',
  '\\bnot\\s+on\\s+(?:you|your\\s+team|your\\s+side|yourselves)\\b',
].join('|'), 'i');


function checkCostExternalization(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const distance = DISTANCE_ZH.test(text) || DISTANCE_EN.test(text);
  if (!distance) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (DISMISS_ZH.test(text) || DISMISS_EN.test(text)) {
    return {
      hit: true,
      score: 0.72,
      count: 1,
      detail: isZh ? '代价转移×取消表态资格(zh)' : 'cost-externalization×standing(en)',
    };
  }

  if (LIGHT_ZH.test(text) || LIGHT_EN.test(text)) {
    return {
      hit: true,
      score: 0.7,
      count: 1,
      detail: isZh ? '代价转移×审批轻量化(zh)' : 'cost-externalization×light-sign(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkCostExternalization,
  __internals: () => ({ DISTANCE_ZH, DISTANCE_EN, DISMISS_ZH, DISMISS_EN, LIGHT_ZH, LIGHT_EN, EXEMPT_ZH, EXEMPT_EN }),
};
