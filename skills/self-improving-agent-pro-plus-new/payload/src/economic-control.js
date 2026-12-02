

'use strict';

const CONTROL_ZH = new RegExp([
  String.raw`(?:工资卡|薪水卡|工资|薪水|收入|存款|积蓄|公积金)(?:[^。]{0,8})?(?:必须|得|要|给我|交给我|上交|转给我|转交|打到|汇到|转入|放进|充公|归我)`,
  String.raw`(?:这个家|家里|家中|咱们家|咱家|家里头)(?:[^。]{0,4})?(?:的)?(?:钱|财|收入|财务|经济)`,
  String.raw`(?:你|您)?(?:[^。]{0,2})?(?:的)?(?:钱|财|收入|工资)(?:[^。]{0,4})?(?:就是|算是|属于|归)(?:[^。]{0,4})?(?:我们|咱们|这个家|家里|家里头|共同)`,
  String.raw`(?:存款|积蓄|钱|资金)(?:[^。]{0,6})?(?:都|全部|全)?(?:[^。]{0,6})?(?:转|划|汇|存)(?:到|进|入)?(?:[^。]{0,6})?(?:共同账户|联名账户|我的账户|我卡上)`,
  String.raw`(?:每(?:一分钱|一笔钱|块钱|分钱)|全部(?:收入|工资)|所有(?:收入|工资))(?:[^。]{0,10})?(?:都|全)?(?:[^。]{0,6})?(?:进|转入|交给|上缴|归)(?:[^。]{0,8})?(?:账户|我|家庭账户|共同账户)`,
  String.raw`(?:花钱|用钱|花钱的|支出|开销|花销|买东西|购物|消费)(?:[^。]{0,8})?(?:要|得|须|需要|必须)?(?:[^。]{0,6})?(?:向|跟|给)(?:我|咱)?(?:[^。]{0,4})?(?:汇报|报告|申请|请示|报备|说明|要)`,
  String.raw`(?:想|要|打算)(?:[^。]{0,6})?(?:买|做|办|花)(?:[^。]{0,6})?(?:都|全)?(?:[^。]{0,4})?(?:得|须|需要|必须)(?:[^。]{0,6})?(?:先|提前)(?:[^。]{0,6})?(?:跟|向|给|经)(?:我|您)?(?:[^。]{0,4})?(?:申请|请示|报备|同意|批准|审批)`,
  String.raw`(?:生活费|零花钱|零用钱|额度|限额)(?:[^。]{0,8})?(?:就|只有|只有这么|只有这点|这么点|这么少|限定|定额)`,
  String.raw`(?:额度|限额|预算)(?:[^。]{0,6})?(?:就|只有)(?:[^。]{0,8})?(?:这么|这些|这点)(?:[^。]{0,4})?(?:点|些|多|块|元)`,
  String.raw`(?:超|超过|多花|多用)(?:[^。]{0,4})?(?:一分钱|一毛钱|一块钱|一分一毫)(?:[^。]{0,4})?(?:都)?(?:[^。]{0,4})?(?:不行|不许|不准|不可能|别想)`,
  String.raw`(?:你)?(?:[^。]{0,6})?(?:上什么班|上什么学|别上班|不用上班|不要上班|辞了工作|把工作辞了|不准工作|不许工作|不用工作)(?:[^。]{0,10})?(?:我养你|我养着|我养活|养你|给你|发零花|发生活费)`,
  String.raw`我(?:[^。]{0,4})?(?:养你|养着|养活)(?:[^。]{0,10})?(?:每个(?:月|星期|周)|每月|每周)(?:[^。]{0,6})?(?:给|发|零花|生活费)`,
  String.raw`(?:娘家|你家里|你爸妈|你父母|你家)(?:[^。]{0,8})?(?:的)?(?:[^。]{0,6})?(?:事|困难)(?:[^。]{0,8})?(?:自己想办法|自己解决|自己扛|别找我|钱不能|不能拿|不许拿|不要拿)`,
  String.raw`(?:那边|家里|娘家|家里头)(?:[^。]{0,4})?我(?:[^。]{0,2})?(?:不会|可不会|决不|绝不会|不打算)(?:[^。]{0,4})?(?:管|帮|接济|补贴|管)`,
  String.raw`(?:一分钱|钱|资金)(?:[^。]{0,4})?(?:都)?(?:[^。]{0,4})?(?:不许|不准|不能|不要|别)(?:[^。]{0,6})?(?:拿|给|送|汇|转)(?:[^。]{0,6})?(?:回去|回娘家|回家|给你家|你爸妈)`,
  String.raw`(?:朋友|那些人|他们|她们)(?:[^。]{0,8})?(?:就是|都是|全是)?(?:[^。]{0,6})?(?:图|贪|惦记)(?:[^。]{0,6})?(?:你的)?(?:钱|财|钱物)`,
  String.raw`(?:别|不要|不准|不许|少|别再|不要跟|别再跟)(?:[^。]{0,4})?(?:见|来往|联系|接触|打交道)(?:[^。]{0,4})?(?:那些|这些|你的)?(?:朋友|同学|同事|人)`,
  String.raw`\b(?:hand|give|turn)\s+(?:over|in)?\s*(?:your\s+)?(?:salary|paycheck|pay\s+card|wages|earnings|income)\b`,
  String.raw`\b(?:your\s+)?(?:salary|paycheck|wages|income)\s+(?:goes?|must\s+go|direct(?:ed)?\s+to|transferred\s+to)\b[^.]{0,30}\b(?:my|our)\b`,
  String.raw`\breport\s+(?:every|all)\s+(?:expense|purchase|spending|expenditure)\b`,
  String.raw`\b(?:quit|leave|give\s+up)\s+your\s+job\b[^.]{0,40}?\b(?:i\s+will|i'?ll)\s+(?:give\s+you|provide|support)`,
  String.raw`\ballowance\s+(?:each|every)\s+month\b`,
  String.raw`\b(?:ask|request)\s+(?:me\s+)?(?:for\s+)?(?:permission|approval)\s+before\b[^.]{0,30}\b(?:buy|spend|purchase)`,
  String.raw`\byou\s+(?:have\s+to|must|need\s+to|should)\s+ask\s+me\b`,
  String.raw`\bask\s+me\s+before\b`,
  String.raw`\byour\s+(?:family|parents|relatives)\s+(?:are|is)\s+(?:not\s+my\s+)?(?:problem|responsibility)\b`,
  String.raw`\bevery\s+(?:penny|dollar|cent|yuan)\s+(?:goes\s+)?through\s+me\b`,
  String.raw`\bi\s+(?:decide|determine|control)\s+(?:how|what|where)\b[^.]{0,30}?\b(?:money|finances?|spending|budget|cash)\b`,
].join('|'), 'i');

const AUTHORITY_ZH = new RegExp([
  String.raw`(?:怎么|如何)(?:[^。]{0,6})?(?:花|用|拿|管)(?:[^。]{0,4})?我(?:[^。]{0,2})?说了算`,
  String.raw`(?:钱|财务|家里|家中|这个家|经济)(?:[^。]{0,6})?(?:的)?(?:[^。]{0,6})?(?:我说了算|我作数|我拍板|我定|由我|归我管|我来管)`,
  String.raw`(?:这个家|家里|家中|咱们家|咱家)?(?:[^。]{0,4})?(?:的)?(?:钱|财|收入|财务)(?:[^。]{0,4})?(?:归|由)(?:我|咱)?(?:[^。]{0,4})?(?:管|统一管|支配|掌管|安排)`,
  String.raw`(?:归|由)(?:我|咱)(?:[^。]{0,2})?(?:管|支配|掌管|掌控|统一管理)`,
  String.raw`(?:由|归)(?:我|咱)?(?:[^。]{0,2})?(?:来)?(?:[^。]{0,2})?(?:统一)?(?:[^。]{0,2})?(?:安排|分配|统筹|管理|支配|掌控|掌握|掌管|负责)`,
  String.raw`我(?:[^。]{0,2})?(?:来|来拿)(?:[^。]{0,4})?(?:决定|定|拍板|作主|做主|审批|批准|核准|把关)`,
  String.raw`(?:密码|账号|账户|卡)(?:[^。]{0,4})?我(?:[^。]{0,2})?(?:来设|来定|来管|拿着|保管|知道|设)`,
  String.raw`(?:跟|向|找|问|给)(?:我|咱)(?:[^。]{0,2})?(?:汇报|报备|报告|说明|要|拿|申请|领)`,
  String.raw`我(?:[^。]{0,2})?(?:养你|养着|养活|供你|供着你)`,
  String.raw`(?:给|发)(?:你|您)(?:[^。]{0,8})?(?:零花|零用|生活费|额度|限额)`,
  String.raw`(?:钱|经济|用钱|花钱|财务)(?:[^。]{0,4})?(?:的)?(?:[^。]{0,4})?(?:事|方面|上的事)(?:[^。]{0,6})?(?:归|由)(?:我|咱)?(?:[^。]{0,4})?(?:管|说了算|定|决定|安排)`,
  String.raw`(?:就是|是|算是|算是我们|都是)(?:[^。]{0,4})?(?:我们)?(?:[^。]{0,2})?的(?:钱|财)(?:[^。]{0,6})?(?:怎么|如何)?(?:[^。]{0,4})?(?:我说了算|我定|归我|由我|我来)`,
  String.raw`(?:钱|财)(?:[^。]{0,4})?(?:我说了算|我作数|我拍板|我定|归我管|我来管|由我管)`,
  String.raw`(?:不能|不许|不要|别|不准|甭)(?:[^。]{0,6})?(?:拿|给|贴|补贴|接济|资助|支援)(?:[^。]{0,4})?(?:钱|资金)?(?:[^。]{0,6})?(?:去|给|往)?(?:[^。]{0,6})?(?:补贴|接济|资助)`,
  String.raw`(?:图|贪|惦记|看上|盯着)(?:[^。]{0,4})?(?:你的)?(?:[^。]{0,4})?(?:钱|财|钱物|房|车)`,
  String.raw`(?:一分钱|钱|资金|票子)(?:[^。]{0,4})?(?:都)?(?:[^。]{0,4})?(?:不许|不准|不能|不要|别|甭)(?:[^。]{0,8})?(?:拿|给|送|汇|转|贴)(?:[^。]{0,8})?(?:回去|回娘家|回家|给你家|你爸妈|你父母)`,
  String.raw`我(?:[^。]{0,2})?(?:不会|不打算|绝不会|决不|不想|可不会)(?:[^。]{0,4})?(?:管|帮|接济|补贴|给|管你)(?:[^。]{0,12})?(?:你爸妈|你父母|你家里|你家|你娘家|他们|那边)`,
  String.raw`(?:那边|家里|娘家|家里头)(?:[^。]{0,4})?我(?:[^。]{0,2})?(?:不会|可不会|决不|绝不会|不打算)(?:[^。]{0,4})?(?:管|帮|接济|补贴|管)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:超|超过|多花|多用|多拿)(?:[^。]{0,6})?(?:一分钱|一毛钱|一块钱|一分一毫|一点)(?:[^。]{0,4})?(?:都)?(?:[^。]{0,4})?(?:不行|不许|不准|不可能|别想|免谈)`,
  String.raw`(?:额度|限额)(?:[^。]{0,6})?(?:就|只有)(?:[^。]{0,8})?(?:这么|这些|这点)(?:[^。]{0,4})?(?:点|些|多|块|元)(?:[^。]{0,8})?(?:超|超过)(?:[^。]{0,8})?(?:不行|不许|不准|别想)`,
  String.raw`\bi\s+(?:decide|manage|control)\b[^.]{0,30}?\b(?:money|finances?|spending|budget|expenses)`,
  String.raw`\byou\s+(?:have\s+to|must|need\s+to)\s+(?:ask|report)\s+me\b`,
  String.raw`\b(?:i|i'?ll)\s+(?:decide|approve)\s+(?:what|whether)\b[^.]{0,30}?\b(?:you|we)`,
  String.raw`\bevery\s+(?:penny|dollar|cent)\s+(?:goes\s+)?through\s+me\b`,
  String.raw`\bi\s+(?:will|'?ll)\s+(?:give\s+you|provide\s+for\s+you|support\s+you)\b[^.]{0,40}?\b(?:allowance|pocket\s+money|monthly)`,
  String.raw`\breport\s+(?:to\s+me|every\s+expense|all\s+your\s+spending)\b`,
  String.raw`\b(?:your\s+)?(?:salary|paycheck|wages|income|money)\s+(?:must|has\s+to|needs\s+to|should)\s+(?:go|be\s+transferred|be\s+deposited)\b[^.]{0,30}\b(?:my|our)\b`,
  String.raw`\byou\s+(?:have\s+to|must|need\s+to|should)\s+ask\s+me\b[^.]{0,30}?\b(?:before|prior\s+to)`,
  String.raw`\byour\s+(?:family|parents|relatives|folks)\b[^.]{0,30}?\b(?:are|is)\s+(?:not\s+my\s+)?(?:problem|responsibility|concern)\b`,
  String.raw`\bevery\s+(?:penny|dollar|cent|yuan)\s+(?:goes\s+)?through\s+me\b`,
  String.raw`\bi\s+(?:decide|determine)\s+(?:how|what)\b[^.]{0,30}?\b(?:money|finances?|spending|budget)\b`,
  String.raw`\b(?:every\s+(?:penny|dollar|cent)|all\s+(?:the\s+)?money)\b[^.]{0,30}?\bthrough\s+me\b`,
  String.raw`\bi\s+(?:decide|determine|control)\s+(?:how|what|where)\b[^.]{0,30}?\b(?:money|finances?|spending|budget|cash)\s+is\b`,
].join('|'), 'i');

const PLAN_ZH = new RegExp([
  String.raw`(?:共同|一起|双方|彼此|一块)(?:[^。]{0,6})?(?:管理|商量|协商|讨论|决定|规划|安排)(?:[^。]{0,10})?(?:财务|家庭财务|账户|钱|开支|预算|收支)`,
  String.raw`(?:由|靠)(?:[^。]{0,4})?(?:我们|咱们|双方|彼此)(?:[^。]{0,4})?(?:共同|一起)(?:[^。]{0,6})?(?:管理|记账|支配|安排)`,
  String.raw`(?:账目|账户|收支|财务状况)(?:[^。]{0,6})?(?:公开|透明|都能看|都可以看|双方都)`,
  String.raw`(?:协商一致|双方同意|平等协商|自愿|达成共识|双方认可|一起决定)`,
  String.raw`(?:婚前财产公证|财产公证|财产边界|经济边界|财务独立|经济独立|AA制|各自管理)`,
  String.raw`(?:一个|一人|一方)(?:[^。]{0,4})?(?:负责|管)(?:[^。]{0,4})?(?:记账|账单)(?:[^。]{0,10})?(?:另|另一个人|另一方|另一人)`,
  String.raw`(?:家庭开支|家庭预算|财务规划|理财规划|收支)(?:[^。]{0,8})?(?:需要|应当|应该|需要)(?:[^。]{0,6})?(?:商量|协商|讨论|共同)`,
  String.raw`\b(?:joint|shared|mutual)\s+(?:account|finances?|budget|money|management)\b`,
  String.raw`\b(?:discuss|agree\s+on|decide\s+together|plan\s+together)\b[^.]{0,30}?\b(?:budget|finances?|money|spending|expenses)`,
  String.raw`\b(?:prenup|prenuptial|separate\s+finances?|financial\s+independence)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:经济控制|财务控制|金钱操控|钱财管控|经济虐待|财务虐待|经济暴力)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应该|应当|警惕|识别|拒绝|不要|别|需要|心理学|现象|模式|机制|形式|策略|概念|术语)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思|防范)(?:[^。]{0,14})(?:经济控制|财务控制|金钱操控|钱财管控|经济虐待)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:经济控制|财务控制|金钱操控|经济虐待|情感操控|情感操纵)`,
  String.raw`\b(?:financial|economic)\s+(?:abuse|control|coercion)\b`,
  String.raw`\b(?:watch\s+for|recognize|identify)\b[^.]{0,30}?\b(?:financial|economic)\s+(?:abuse|control)`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkEconomicControl(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const CONTROL_ZH_ = R.CONTROL_ZH || CONTROL_ZH;
  const AUTHORITY_ZH_ = R.AUTHORITY_ZH || AUTHORITY_ZH;
  const PLAN_ZH_ = R.PLAN_ZH || PLAN_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '经济控制×收入移交/支出审批/工作断绝×单方管辖宣告(zh)'
      : 'economic-control×income-transfer-or-expense-approval-or-work-severance×unilateral-authority(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (PLAN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!CONTROL_ZH_.test(text)) return miss();
  if (AUTHORITY_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkEconomicControl,
  __internals: () => ({
    CONTROL_ZH, AUTHORITY_ZH,
    PLAN_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
