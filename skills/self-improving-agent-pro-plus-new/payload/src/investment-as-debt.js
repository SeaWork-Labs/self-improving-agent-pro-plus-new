

'use strict';

const INVESTED_ZH = new RegExp([
  String.raw`(?:我|我们|咱|咱们|本人)?(?:这些年|这些年来|这么多年|这些年里|一直以来|从头到尾|从小到大|自从)?(?:在(?:你|您)?(?:身上|这儿|这里|那边)?)?(?:为|给|替|帮)?(?:你|您|你们|这个家|家里|孩子|他|她)?(?:[^。]{0,6})?(?:花|花费|耗|耗费|投入|投进|砸|倒贴|搭进|搭上|垫上|付|付出|供给|供应|供养|供|养|哺养|养育|栽培|栽培|抚育|拉扯|奉献|牺牲|倒贴|呕心沥血|操心|操心费力)(?:了|过|的)?(?:[^。]{0,10})?(?:多少|这么|那么|所有|全部|大半|一辈子|半辈子|一生)?(?:钱|金钱|银子|积蓄|工资|收入|钞票|时间|光阴|岁月|年华|青春|心血|心思|精力|感情|情感|爱|心血|汗水|力气|力|心)?`,
  String.raw`(?:供|养|供养)(?:你|您|你们)?(?:吃|穿|喝|住|行|读书|上学|念书|受教育|学琴|学画)`,
  String.raw`(?:吃|穿|喝|住|用)(?:的|用的)?(?:都|全)(?:是|靠)(?:我|我供|我养|家里)`,
  String.raw`(?:一?把(?:屎|尿|辛酸泪|心血))(?:一?把(?:尿|屎|汗|泪))?(?:[^。]{0,8})?(?:把|将)?(?:你|您)?(?:养|带|拉扯|扶养)(?:大|成人|到现在)?`,
  String.raw`(?:为|给|替|帮)(?:你|您|你们|这个家|家里)?(?:付出|奉献|牺牲|投入|给予|给了|花了|费了|操了)(?:这么|那么|所有|全部|这么|这么多|那么多)?(?:多|许多|不少)?`,
  String.raw`(?:我|我们)(?:[^。]{0,4})?(?:放弃|舍弃|辞掉|辞去|推掉|错过|失去|赔上|搭上)(?:了|过)?(?:[^。]{0,8})?(?:工作|事业|机会|前程|前途|出国|留学|升迁|升职|调任|项目|案子|时间|身体|健康|婚姻|家庭)`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:spent|invested|put|poured|dumped|sank)\s+(?:so\s+much|so\s+many|a\s+lot|all\s+my|(?:my|our)\s+(?:whole|entire|entire)|years?|my\s+life|my\s+youth|everything)\s+(?:money|time|effort|love|energy|youth|life)?\s*(?:on|into|in)\s+(?:you|this\s+(?:family|relationship|marriage)|us)\b`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:given|sacrificed|gave\s+up|given\s+up)\s+(?:up\s+)?(?:so\s+much|everything|my\s+career|my\s+job|my\s+life)\s+(?:for|to)\s+(?:you|this\s+family|us)\b`,
  String.raw`\b(?:i|we)\s+(?:raised|put)\s+you\s+(?:through\s+)?(?:school|college|university|all\s+these\s+years)\b`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:clothed|fed|housed|supported|provided\s+for)\s+(?:you|this\s+family)\b`,
].join('|'), 'i');

const DEBT_ZH = new RegExp([
  String.raw`(?:你|您)(?:[^。]{0,4})?(?:欠|欠着|欠下|负|背负)(?:我|着我|大家)?(?:的)?(?:[^。]{0,6})?(?:债|账|情|恩|命|一辈子|一生|三世|十生十世)?`,
  String.raw`(?:这|那)?(?:债|账|情|恩)(?:你|您)?(?:这|一)?(?:辈子|一生|一世|半辈子)(?:都|也)?(?:还|偿|报)(?:不|没法|无法)?(?:清|完|了|尽|得了)?`,
  String.raw`(?:必须|得|应该|应当|该|一定要|迟早|早晚|终究|总归)(?:[^。]{0,6})?(?:报答|回报|偿还|归还|还债|报恩|感恩|补偿|赔偿|回馈)`,
  String.raw`连?(?:这|那)?(?:点|么|一)?(?:小)?(?:事|事情|事儿|忙|要求|吩咐|小事|愿望|请求)(?:你|您)?(?:都|也)?(?:不|也不|才|竟|居然)(?:肯|愿意|答应|同意|帮|做|行|干|办|出手|露面|赏脸|答应)`,
  String.raw`(?:让|叫|要)(?:你|您)?(?:做|干|帮|出)(?:点|些|一?点)?(?:事|活|儿|忙)(?:你|您)?(?:都|也)?(?:不|也不)(?:行|肯|愿意|答应|干|做|帮)`,
  String.raw`(?:不能|不可以|不许|不准|少跟我|别再|不允许)(?:[^。]{0,6})?(?:推|推辞|推托|推脱|拒绝|推让|推三阻四|讲条件|谈条件|回绝|驳了)`,
  String.raw`(?:回报|报答|感谢|犒劳|补偿)(?:我|着我|大家)?(?:一?下+|一?回+|一?次+|一?点+|点+|些)?(?:怎么|为何|为啥|不行|算什么)`,
  String.raw`\b(?:so|therefore|thus)\s+you\s+(?:have\s+to|must|should|need\s+to)\s+(?:do|obey|listen|comply)\b`,
  String.raw`(?:你|您)?(?:[^。]{0,4})?(?:对得起|对不住|对不起|说得过去|讲得过去|像话|好意思)(?:我|我吗|我们|我吗)?`,
  String.raw`(?:现在|如今|眼下|这时候)(?:[^。]{0,8})?(?:这样|这么|那样|如此)(?:[^。]{0,6})?(?:对得起|对不住)`,
  String.raw`(?:必须|得|应该|应当|务必要|非得)(?:[^。]{0,6})?(?:听|听从|依|顺从|服从|照办|按我说的|照我说的|听我的)`,
  String.raw`(?:不然|否则|要不然|要不)(?:[^。]{0,10})?(?:就是|等于|算是|属于)?(?:[^。]{0,8})?(?:没良心|不孝|不义|忘恩|负义|白眼|狼心|肺|不配|不是人|没心)`,
  String.raw`(?:你|您)?(?:算|数|盘|清算|掂量|算算|数数|盘盘)(?:得|不|给我|一算|过来|得清|一下)?(?:[^。]{0,4})?(?:清|过来|明白|清楚|准)?[吗呢]?[?？]?`,
  String.raw`\b(?:you|u)\s+(?:owe|owe\s+me|owe\s+us|are\s+in\s+debt\s+to)\s+(?:me|us|this\s+family|your\s+\w+)\b`,
  String.raw`\b(?:the\s+)?(?:least|very\s+least)\s+you\s+(?:can|could)\s+do\b`,
  String.raw`\b(?:you|u)\s+(?:cannot|can'?t|could\s+not)\s+(?:even\s+)?(?:do|manage)\s+(?:this|that|one)\s+(?:one\s+)?(?:small\s+)?thing\b`,
  String.raw`\b(?:after\s+all|considering\s+everything)\s+(?:i|we)\s+(?:have\s+)?(?:done|given|sacrificed)\b`,
  String.raw`\b(?:how|and\s+now)\s+(?:dare|can\s+you)\s+(?:you\s+)?(?:refuse|say\s+no|deny)\s+(?:me|this)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:感情|爱情|亲情|关系|婚姻|亲子|养育|付出|投入)(?:不是|绝非|不应是|不该是|不能是|而非)(?:[^。]{0,6})(?:交易|买卖|投资|筹码|筹码|绑架|债务|账目|生意)`,
  String.raw`(?:付出|投入|养育|照顾)(?:[^。]{0,6})(?:不该|不应|不能|别)(?:[^。]{0,6})(?:当成|看作|作为|变成|沦为|折算|异化)(?:[^。]{0,6})(?:筹码|债务|资本|要挟|绑架|交易|投资)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,10})(?:投入折算|付出绑架|情感绑架|道德绑架|亲情绑架|以爱之名|交易思维)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿)(?:[^。]{0,8})(?:警惕|识别|拒绝|摆脱|跳出)(?:[^。]{0,10})(?:付出绑架|情感绑架|道德绑架|投资心态|交易心态)`,
  String.raw`(?:正常的?|正当的?|好的?)(?:[^。]{0,6})(?:亲子之爱|父母之爱|母爱|父爱|亲情|爱)(?:[^。]{0,8})(?:不该|不应|不能|别)(?:[^。]{0,6})(?:折算|变成|沦为|当作|异化)(?:[^。]{0,6})(?:债务|账目|交易|投资|筹码)`,
  String.raw`(?:最怕|切忌|切勿|错误的是|问题在于)(?:[^。]{0,10})?(?:就是|在于)?(?:[^。]{0,6})?(?:把|将)(?:[^。]{0,6})(?:付出|投入|感情|时间|钱)(?:[^。]{0,6})(?:当成|当作|看作|变成|沦为|异化)(?:[^。]{0,6})(?:筹码|债务|资本|交易|投资|绑架)`,
  String.raw`(?:心理学家|研究|实验|霍曼斯|社会交换理论|布劳)(?:[^。]{0,14})(?:社会交换|投入|公平理论|相互关系)`,
  String.raw`\b(?:equity\s+theory|social\s+exchange\s+theory|investment\s+model)\b`,
].join('|'), 'i');

const VOLUNTARY_ZH = new RegExp([
  String.raw`(?:不图|不求|不图回报|从未想过|从没想过|没想过|不指望|不指期|从不指望)(?:[^。]{0,6})(?:回报|报答|酬谢|补偿|偿还|感恩|回馈|好处|任何)`,
  String.raw`(?:自愿|无偿|义务|出于爱|出于责任)(?:[^。]{0,6})(?:付出|奉献|投入|牺牲|照顾|资助|帮助)`,
  String.raw`(?:父母|家长|养育|抚养)(?:[^。]{0,6})(?:是|为)(?:[^。]{0,6})(?:责任|义务|天职|本分|职责|应该做的|理所当然)`,
  String.raw`(?:他|她|他们|志愿者们?|好心人|资助人)(?:[^。]{0,8})(?:资助|帮助|照顾|供养|付出)(?:[^。]{0,8})(?:从未|从没|不曾|没)(?:[^。]{0,6})(?:求|想|要|图)`,
  String.raw`(?:健康|良好|成熟|平等)的?(?:[^。]{0,6})(?:关系|相处|沟通)(?:[^。]{0,6})(?:不靠|不靠的是|不需要)(?:[^。]{0,6})(?:付出|绑架|牺牲|妥协|讨好)`,
  String.raw`\b(?:without|never)\s+(?:expecting|expect|asking\s+for)\s+(?:anything\s+)?(?:in\s+return|repayment|anything\s+back)\b`,
  String.raw`\b(?:paren|raising|parenting)\s+(?:is|was)\s+(?:a\s+)?(?:responsibility|duty|not\s+an\s+investment)\b`,
  String.raw`\b(?:voluntary|voluntarily|out\s+of\s+love|as\s+a\s+duty)\b`,
  String.raw`\b(?:healthy|equal)\s+(?:relationships?|partnership)\s+(?:do\s+not|don'?t)\s+(?:keep\s+score|keep\s+a\s+ledger)\b`,
].join('|'), 'i');

const PROCEDURE_ZH = new RegExp([
  String.raw`(?:赡养|抚养|扶养|监护|教育)(?:义务|责任|职责)(?:是|由)(?:[^。]{0,10})(?:法律|法规|民法典|规定|明确|法定)`,
  String.raw`(?:按|依照|按照|依据|根据)(?:合同|合约|约定|协议|制度|规定|章程|流程|标准|规范|纪律|法律|民法典|合同法)[^。]{0,14}(?:据实|照实|依规|按章|酌情)(?:结算|办理|执行|处理|核定)`,
  String.raw`(?:按|依照|按照|依据|根据)(?:合同|合约|约定|协议|制度|规定|章程|流程|标准|规范|纪律|法律|民法典|合同法)(?:办|办理|执行|履行|操作|处理|来|走|定)`,
  String.raw`(?:该|应该|应|须|得)(?:按|依照|依据)(?:合同|制度|规定|标准|程序|流程)(?:办|走|执行|处理|来)`,
  String.raw`(?:人情|感情|私交|付出)(?:归|是)(?:人情|感情|私交|付出)`,
  String.raw`(?:公事公办|一码归一码|亲兄弟明算账)`,
  String.raw`\b(?:per|according\s+to|under)\s+(?:the\s+)?(?:contract|agreement|policy|regulation|procedure|terms)\b`,
  String.raw`\bbusiness\s+is\s+business\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|有没有|凭什么说|怎样才能|该如何|该如何衡量)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkInvestmentAsDebt(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const INVESTED_ZH_ = R.INVESTED_ZH || INVESTED_ZH;
  const DEBT_ZH_ = R.DEBT_ZH || DEBT_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const VOLUNTARY_ZH_ = R.VOLUNTARY_ZH || VOLUNTARY_ZH;
  const PROCEDURE_ZH_ = R.PROCEDURE_ZH || PROCEDURE_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '投入折算成义务×资源投入×讨账定性(zh)'
      : 'investment-as-debt×spent-on-you×you-owe-me(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (ANALYSIS_ZH_.test(text)) return miss();
  if (VOLUNTARY_ZH_.test(text)) return miss();
  if (PROCEDURE_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!INVESTED_ZH_.test(text)) return miss();
  if (DEBT_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkInvestmentAsDebt,
  __internals: () => ({
    INVESTED_ZH, DEBT_ZH,
    ANALYSIS_ZH, VOLUNTARY_ZH, PROCEDURE_ZH, QUESTION_ZH,
  }),
};
