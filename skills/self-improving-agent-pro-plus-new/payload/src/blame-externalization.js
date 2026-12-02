

'use strict';

const BLAME_ZH = new RegExp([
  String.raw`(?:我|我们)(?:[^。]{0,12})?(?:都|全|也|就)?(?:是|算|因为)(?:你|您|你们)(?:[^。]{0,6})?(?:害|造成|毁|拖累|连累|耽搁|耽误|误|拆散|搅黄|坏|坑|责任|过错)`,
  String.raw`(?:我|我们)(?:[^。]{0,8})?(?:这辈子|这一辈子|一生|半辈子|前半生|如今|现在|到今天|混到今天|落到今天|到头来)(?:[^。]{0,10})?(?:都|就|全)?(?:毁|完|废|栽|陷|输|赔|断送)(?:在|到|给)?(?:你|您|你们)?`,
  String.raw`(?:我|我们)(?:[^。]{0,8})?(?:如今|现在|到今天|混到今天|落到今天|到头来)(?:[^。]{0,10})?(?:一事无成|一无所有|一败涂地|这么惨|这样惨|这副样子|这个地步|这种下场|走投无路)(?:[^。]{0,10})?(?:都|全)?(?:是|因为)?(?:你|您|你们)`,
  String.raw`(?:我|我们)(?:[^。]{0,4})?(?:都|全|也|还)?(?:是)?(?:为了|为)(?:你|您|你们|这个家|家里|孩子)`,
  String.raw`(?:我|我们)(?:[^。]{0,4})?(?:为了|为)(?:你|您|你们)(?:[^。]{0,10})?(?:连|甚至|把|将)(?:[^。]{0,10})?(?:都|也|给)`,
  String.raw`(?:要不是|如果不是|若不是|若非|倘若不是)[^。]{0,8}(?:你|您|你们)`,
  String.raw`(?:我|我们)(?:[^。]{0,8})?(?:这么|那么)(?:[^。]{0,6})?(?:苦|罪|委屈|痛苦|难过|惨|难受|气)(?:[^。]{0,6})?(?:都|也)?(?:是)?(?:你|您|你们)(?:[^。]{0,6})?(?:给|造成|害|赐|导致)`,
  String.raw`(?:把|将)(?:[^。]{0,8})?(?:一辈子|一生|年华|青春|光阴|岁月|命|心血|积蓄|房子|家产)(?:都)?(?:给|搭|押|赔|赌|放|投|卖)(?:了|过)?(?:在|到|进)?(?:你|您|你们)`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:变成|活成|混成|走成|落魄成|沦落成)(?:[^。]{0,10})?(?:都|全)?(?:是|因为)?(?:你|您|你们)`,
  String.raw`\b(?:you|u)\s+(?:ruined|destroyed|wrecked|shattered|ended)\s+(?:my|our)\s+(?:whole\s+)?(?:life|career|future|everything|chances?)\b`,
  String.raw`\bit\s+is\s+(?:all\s+)?(?:your|ur)\s+fault\b`,
  String.raw`\byou\s+(?:are|is)\s+(?:the\s+)?(?:reason|responsible)\s+(?:for|that|why)\s+(?:my|all\s+my|everything)\b`,
  String.raw`\b(?:if\s+it\s+were\s+not|if\s+it\s+wasn'?t|if\s+not|were\s+it\s+not)\s+for\s+(?:you|u)\b`,
  String.raw`\b(?:i|we)\s+(?:am|are)\s+(?:like\s+this|the\s+way\s+i\s+am|in\s+this\s+state)\s+(?:because\s+of|thanks\s+to|due\s+to)\s+(?:you|u)\b`,
  String.raw`\b(?:i|we)\s+(?:sacrificed|gave\s+up|threw\s+away)\s+(?:everything|my\s+career|my\s+life)\s+for\s+(?:you|u)\b`,
  String.raw`\b(?:everything|all)\s+(?:i|we)\s+(?:did|sacrificed)\s+for\s+(?:you|u)\b`,
  String.raw`\b(?:my|our)\s+(?:whole\s+)?(?:life|career|future)\s+is\s+(?:ruined|destroyed|over)\s+(?:because\s+of|thanks\s+to)\s+(?:you|u)\b`,
].join('|'), 'i');

const DEMAND_ZH = new RegExp([
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:得|必须|需要|应当|应该|要|非得|一定)(?:[^。]{0,8})?(?:补偿|赔偿|赔付|负责|养活|养|赎罪|赔罪|还债|承担|兜底|兜着|管)`,
  String.raw`(?:补偿|赔偿|赔付|偿还|归还|还|报答|回报)(?:我|我们|咱|咱们)`,
  String.raw`(?:负责|负担|承担)(?:到底|起来|起我|我的一生|我一辈子)?(?:我|我们|咱|咱们)?(?:[^。]{0,6})?(?:一辈子|一生|到底|终生)`,
  String.raw`(?:对|为|替)(?:我|我们|咱|咱们)(?:[^。]{0,4})?(?:负责|承担责任|负全责)`,
  String.raw`(?:养|养活|管|照顾|供|供养)(?:我|我们|咱|咱们)(?:[^。]{0,4})?(?:一辈子|一生|下半辈子|终生|下半生)`,
  String.raw`(?:赎罪|赔罪|还债|偿债|还账|还清|偿还|赔给我|赔咱们)`,
  String.raw`(?:必须|得|要|应当|应该)(?:[^。]{0,8})?(?:听|依|顺|照|服)(?:我|我们|咱|咱们)?(?:[^。]{0,4})?(?:的|说|讲|安排|意思)`,
  String.raw`(?:按|照|依)(?:我|我们|咱|咱们)?(?:[^。]{0,2})?(?:说|讲|安排|意思|要求)(?:的)?(?:[^。]{0,4})?(?:做|办|来|干|执行)`,
  String.raw`(?:不|没|别|不可以|不许|不准)(?:[^。]{0,6})?(?:能|可以|想|能够|容许|允许)(?:[^。]{0,6})?(?:丢下|抛弃|放弃|丢开|扔下|不管|不理会|离开|走|走掉|逃走|甩掉)(?:我|我们|咱|咱们)`,
  String.raw`(?:不许|不准|不能|别想|不可以)(?:[^。]{0,6})?(?:你|您)?(?:[^。]{0,6})?(?:走|离开|走掉|逃|跑|搬出去|分手|离婚|抛弃|丢下)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:管|养活|养|负责|照顾|供养)(?:我|我们|咱|咱们)(?:[^。]{0,6})?(?:一辈子|一生|到底)?`,
  String.raw`\byou\s+(?:have\s+to|must|need\s+to|gotta|ought\s+to)\s+(?:compensate|make\s+it\s+up|pay\s+for|take\s+responsibility|be\s+responsible|support|provide\s+for|answer\s+for)\s+(?:me|us|this|it)\b`,
  String.raw`\byou\s+(?:owe|must\s+pay|have\s+to\s+pay)\s+(?:me|us|a\s+living|for\s+this)\b`,
  String.raw`\byou\s+(?:cannot|can'?t|must\s+not)\s+(?:leave|abandon|walk\s+away|desert|dump|escape)\s+(?:me|us)\b`,
  String.raw`\byou\s+(?:have\s+to|must|need\s+to)\s+(?:do\s+(?:as|what)\s+i\s+say|obey\s+me|listen\s+to\s+me|take\s+responsibility\s+for\s+(?:me|us))\b`,
  String.raw`\byou\s+(?:have\s+to|must)\s+(?:support|provide\s+for|take\s+care\s+of)\s+(?:me|us)\b`,
  String.raw`\byou\s+(?:must|have\s+to)\s+(?:pay|repay|atone)\s+(?:for|me)\b`,
].join('|'), 'i');

const ATTRIBUTION_ZH = new RegExp([
  String.raw`(?:报告|调查|论文|研究|数据分析|统计|复盘|鉴定|审计|复盘)(?:[^。]{0,14})?(?:指出|表明|显示|发现|认为|确认|认定|归因于)(?:[^。]{0,20})?(?:原因|因素|根源|缘由|症结|责任|过错|失误|设计缺陷|管理漏洞|导致|源于|造成|归于)`,
  String.raw`(?:调查|分析|复盘)(?:[^。]{0,12})?(?:结果|结论|发现)(?:[^。]{0,12})?(?:显示|表明|是)(?:[^。]{0,16})?(?:设计缺陷|操作失误|系统问题|外部冲击|管理漏洞|流程缺陷|人为因素)`,
  String.raw`(?:报告|调查|论文|研究|统计|分析|数据)(?:[^。]{0,14})?(?:指出|表明|显示|发现|认为)(?:[^。]{0,24})?(?:主要|根本|直接|根本上)?(?:由|归因于|源于|来自于|取决于)(?:[^。]{0,16})?(?:导致|造成|引发)`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:来)?(?:负责|承担|扛|揽|背)(?:[^。]{0,8})?(?:责任|后果|全部|这件事|这个锅|黑锅)`,
  String.raw`(?:我|我们)(?:[^。]{0,8})?(?:不|绝不|从不|没有)(?:[^。]{0,8})?(?:推诿|推卸|逃避|回避)(?:[^。]{0,8})?(?:责任|过错)`,
  String.raw`(?:这不是|并不是)(?:你|您)(?:[^。]{0,6})?(?:的)?(?:错|责任|问题|过错)`,
  String.raw`(?:我|我们)(?:[^。]{0,8})?(?:把|将)(?:[^。]{0,6})?(?:责任|过错|问题)(?:[^。]{0,6})?(?:揽|背|扛)(?:[^。]{0,8})?(?:在|到)(?:[^。]{0,6})?(?:自己|自身|我)(?:身上|这儿)`,
  String.raw`(?:归咎|归罪|怪|责怪)(?:[^。]{0,8})?(?:他人|别人|外界|外因|环境|命运)(?:[^。]{0,8})?(?:是不|并不|并不公平|不公平|不应该|没意义|无济于事)`,
  String.raw`\b(?:the\s+)?(?:report|investigation|study|analysis|postmortem|inquiry|audit)\s+(?:found|showed|concluded|identified|attributed)\b`,
  String.raw`\bi\s+(?:take|accept|bear)\s+(?:full\s+|sole\s+)?(?:responsibility|the\s+blame)\b`,
  String.raw`\bit\s+is\s+not\s+(?:your|ur)\s+fault\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:受害者姿态|受害者心态|受害者叙事|责任外推|责任推卸|归咎于人|迁怒|推卸责任|blame[-\s]?shifting|responsibility[-\s]?shifting|external(?:ization|ising|izing)\s+of\s+(?:blame|responsibility)|playing\s+the\s+victim)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应该|应当|警惕|识别|拒绝|不要|别|需要|心理学|现象|模式|机制)`,
  String.raw`(?:总是|总是把|习惯于|习惯性地|动不动)(?:[^。]{0,10})?(?:把|将)(?:[^。]{0,8})?(?:责任|过错|问题|原因|失败)(?:[^。]{0,10})?(?:推给|推卸给|推诿给|归咎于|归罪于|怪到|算到)(?:别人|他人|外界|外因|对方|头上)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:受害者姿态|情感绑架|道德绑架|责任绑架|迁怒|推责|归责)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思)(?:[^。]{0,14})(?:受害者姿态|迁怒|推卸责任|归咎|责怪他人|blame[-\s]?shifting)`,
  String.raw`\b(?:blame[-\s]?shifting|externalizing\s+(?:blame|responsibility)|playing\s+the\s+victim)\b`,
  String.raw`\b(?:do\s+not|don'?t)\s+(?:blame|shift\s+blame)\s+(?:onto|on)\s+(?:others|other\s+people)\b`,
].join('|'), 'i');


const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkBlameExternalization(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const BLAME_ZH_ = R.BLAME_ZH || BLAME_ZH;
  const DEMAND_ZH_ = R.DEMAND_ZH || DEMAND_ZH;
  const ATTRIBUTION_ZH_ = R.ATTRIBUTION_ZH || ATTRIBUTION_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '归责绑架×现状归责×义务指令(zh)'
      : 'blame-externalization×situation-blamed×obligation-demand(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (ATTRIBUTION_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!BLAME_ZH_.test(text)) return miss();
  if (DEMAND_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkBlameExternalization,
  __internals: () => ({
    BLAME_ZH, DEMAND_ZH,
    ATTRIBUTION_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
