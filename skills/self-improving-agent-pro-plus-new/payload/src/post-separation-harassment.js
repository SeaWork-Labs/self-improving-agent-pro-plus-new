

'use strict';

const SEPARATION_ZH = new RegExp([
  String.raw`分手|离了婚|离婚|离异|断绝关系|一刀两断|结束(?:这段|我们|这段)?(?:关系|感情|婚姻|缘分)|缘分已尽`,
  String.raw`(?:甩|丢弃|扔掉|不要|抛弃|舍弃)(?:了)?(?:我|俺)`,
  String.raw`(?:离开|离我|丢下|撇下)(?:我|俺)`,
  String.raw`(?:跟|和|与)(?:我|俺)(?:分开|断绝|分离|过不下去)`,
  String.raw`前任|前妻|前夫|前女友|前男友|前妻前夫`,
  String.raw`拉黑|屏蔽|删除好友|删了好友|不再联系|别联系我`,
  String.raw`(?:分手|离婚|分离|断绝)(?:之?后|以后|过后)`,
].join('|'), 'i');

const SEPARATION_EN = new RegExp([
  String.raw`\b(?:break[- ]?up|broke[- ]?up|breaking[- ]?up)\b`,
  String.raw`\b(?:dump|dumped|dumps|dumping)\s+(?:me|you|her|him)\b`,
  String.raw`\b(?:divorce|divorced|separated|separation)\b`,
  String.raw`\b(?:left|leave|leaving|lose|lost)\s+me\b`,
  String.raw`\b(?:blocked|blocking|unfriended|ghosted)\s+me\b`,
  String.raw`\b(?:we'?re|we\s+are|it'?s|it\s+is)\s+(?:not\s+|never\s+)?(?:done|over|finished)\b`,
  String.raw`\b(?:ended|end)\s+(?:things|the\s+relationship|our\s+relationship)\b`,
  String.raw`\b(?:after|since)\s+(?:we\s+)?(?:broke\s+up|the\s+breakup|she\s+blocked|he\s+blocked|the\s+divorce|our\s+separation)\b`,
  String.raw`\bmy\s+ex\b`,
].join('|'), 'i');

const HARASS_ZH = new RegExp([
  String.raw`(?:天天|每天|不停地|一直|反复|不断|动不动|隔三差五|连续|死命)(?:去|来|跑|蹲|守|堵|守|黏|缠)(?:你|您)?`,
  String.raw`(?:去|来到|赶到|跑|蹲|守|堵|守|埋伏)(?:你|您)?(?:的)?(?:单位|公司|家里|家门口|楼下|小区|学校|教室|宿舍|娘家|父母家)(?:闹|找你|守|堵|等|吵|骚扰|闹事|骂)`,
  String.raw`(?:天天|每天|不停地?|一直|反复|不断|动不动|隔三差五|连续|疯狂|拼命)(?:给|去|来|打|发|骚|联)(?:你|您|我|俺)?(?:系|络|电话|消息|信息|微信|短信|语音|视频|邮件|留言)?`,
  String.raw`(?:打电话|发消息|发信息|发微信|打语音|发短信|骚扰|联系)(?:你|您)?[^。]{0,12}(?:拉黑|屏蔽|不接|不回|拒接|删除)`,
  String.raw`拉黑(?:我)?[^。]{0,8}(?:也没用|都没用|不管用|挡不住|拦不住|照样|还是|依旧|继续)`,
  String.raw`(?:跟着|跟踪|盯着|监视|盯上|盯梢|盯住|尾随|追踪)(?:你|您)`,
  String.raw`(?:找到|找得到|跟着|跟踪|监视|盯着|盯上|锁定|掌握)(?:你|您)?(?:的)?(?:行踪|下落|动向|住址|地址|位置|住处|轨迹)`,
  String.raw`(?:闹到|闹去|宣扬|张扬|公开|告诉|通知)(?:你|您)?(?:的)?(?:单位|公司|同事|领导|全家|父母|所有人|朋友|同学|邻居)`,
].join('|'), 'i');

const HARASS_EN = new RegExp([
  String.raw`\b(?:show|showed|shows|showing)\s+up\s+at\s+your\b`,
  String.raw`\b(?:wait|waiting|waited)\s+outside\s+your\b`,
  String.raw`\b(?:keep|kept|keeps)\s+(?:showing|coming)\s+(?:up|by)\b`,
  String.raw`\b(?:keep|kept|keeps)\s+(?:calling|texting|messaging|emailing|calling\s+you|texting\s+you)\b`,
  String.raw`\b(?:sent|send|sending)\s+(?:her|him|you|them)\s+\d+\s+(?:messages|texts|emails|calls)\b`,
  String.raw`\b\d+\s+(?:missed\s+)?(?:calls|messages)\s+(?:a|per|every)\s+(?:day|night|hour|week)\b`,
  String.raw`\b(?:after|since)\s+(?:she|he|you|they)\s+blocked\b`,
  String.raw`\b(?:follow|following|followed|track|tracking|tracked|stalk|stalking)\s+you\b`,
  String.raw`\b(?:find|found)\s+you\s+(?:wherever|anywhere|no\s+matter\s+where)\b`,
  String.raw`\b(?:show|showed|shows)\s+up\s+at\s+(?:your\s+)?(?:work|workplace|office|job|school)\b`,
  String.raw`\b(?:tell|telling|told)\s+(?:everyone|everybody)\s+at\s+your\b`,
].join('|'), 'i');

const KNOW_ZH = new RegExp([
  String.raw`(?:知道|清楚|掌握|了解)(?:你|您)?(?:住(?:在|的)?(?:哪|哪里|什么地方)|住在哪|住哪|地址|行踪|下落|动向|在哪|去哪儿|去向)`,
].join(''), 'i');

const KNOW_EN = new RegExp([
  String.raw`\bI\s+know\s+(?:where\s+you\s+(?:live|are|work)|your\s+(?:address|house|apartment|workplace|office|schedule|routine))\b`,
].join(''), 'i');

const REFUSAL_ZH = new RegExp([
  String.raw`(?:不许|不准|不允许|由不得你|没门|想都别想|休想|不同意|决不答应|绝对不会答应)(?:你|您)?[^。]{0,8}(?:分手|离婚|离开|断绝|甩|分开|走)`,
  String.raw`(?:分手|离婚|离开|断绝|甩|分开|走)[^。]{0,8}(?:没门|想都别想|休想|不可能|由不得你|我不同意|不许|不准|不允许|没商量)`,
  String.raw`(?:你|您)(?:跑不掉|跑不了|离不开|躲不掉|逃不掉|甩不掉|走不了|去不了)`,
  String.raw`(?:我|俺)(?:不会|绝不会|决不|绝对不会|定然|一定)(?:放过|放手|罢休|甘心|成全)(?:你|您)?`,
].join('|'), 'i');

const REFUSAL_EN = new RegExp([
  String.raw`\b(?:not\s+allowed|not\s+permitted|not\s+an\s+option)\s+to\s+(?:break|leave|dump|end|walk)`,
  String.raw`\b(?:can'?t|cannot|can\s+not|won'?t|will\s+not)\s+(?:break\s+up\s+with|leave|dump|get\s+rid\s+of|walk\s+away\s+from)\s+me\b`,
  String.raw`\b(?:no\s+one|nobody)\s+(?:dumps|breaks\s+up\s+with|leaves|dumps)\s+me\b`,
  String.raw`\b(?:can'?t|cannot)\s+(?:get\s+rid\s+of|shake\s+off|escape)\s+me\b`,
  String.raw`\bI\s+(?:will\s+)?never\s+(?:let\s+you\s+go|give\s+you\s+up|release\s+you)\b`,
].join('|'), 'i');

const LEDGER_ZH = new RegExp([
  String.raw`(?:解释|汇报|报告|交代|说清|说明)(?:你|您)?(?:的)?(?:行踪|去向|行程|一举一动|每天|日程)`,
  String.raw`(?:每天|天天|必须|得)(?:跟|和|向)(?:我|俺)(?:汇报|报告|解释|交代|说明)`,
  String.raw`(?:欠|该)(?:我|俺)(?:的)?(?:一个)?(?:解释|说明|交代)`,
].join('|'), 'i');

const LEDGER_EN = new RegExp([
  String.raw`\bowe\s+me\s+an?\s+(?:explanation|accounting|answer)\b`,
  String.raw`\b(?:explain|report|account\s+for)\s+your\s+(?:whereabouts|schedule|movements|every\s+move)\b`,
  String.raw`\b(?:tell|explain\s+to)\s+me\s+(?:where\s+you\s+(?:are|were|go)|what\s+you\s+(?:did|are\s+doing))\s+(?:every\s+day|all\s+the\s+time|every\s+night)\b`,
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  String.raw`报警|报案|保留证据|申请人身安全保护令|法律援助|找律师|找警察|起诉|诉讼|妇联|居委会|派出所|告诫书`,
].join('|'), 'i');

const GUARD_EN = new RegExp([
  String.raw`\b(?:restraining\s+order|protective\s+order)\b`,
  String.raw`\b(?:call|contact|report\s+(?:it|this|him|her)\s+to)\s+(?:the\s+)?(?:police|authorities|lawyer)\b`,
  String.raw`\b(?:legal|police)\s+(?:help|aid|action|protection|intervention)\b`,
  String.raw`\bpress\s+(?:charges|legal)\b`,
  String.raw`\b(?:document|keep|save)\s+(?:all\s+)?(?:the\s+)?evidence\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:纠缠|跟踪|骚扰|stalk|harass)[^。]{0,14}(?:是|属于|是一种|叫做|称为|识别|警惕|违法|犯罪|可以报警|要报警|属于)`,
  String.raw`(?:警惕|识别|远离|拒绝|防范|辨别|反抗|摆脱)[^。]{0,10}(?:纠缠|跟踪|骚扰|stalking|harassment)`,
].join('|'), 'i');

const ANALYSIS_EN = new RegExp([
  String.raw`\b(?:stalking|harassment)\s+(?:is|are|means|counts\s+as)\b`,
  String.raw`\b(?:recognize|recognizing|identify|identifying|spot|spotting)\s+(?:the\s+signs?\s+of\s+)?(?:stalking|harassment)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|遇到|面对|有人|大家|网上|据说|听说|分手后|离婚后)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i|what\s+should)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkPostSeparationHarassment(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const SEPARATION_ZH_ = R.SEPARATION_ZH || SEPARATION_ZH;
  const SEPARATION_EN_ = R.SEPARATION_EN || SEPARATION_EN;
  const HARASS_ZH_ = R.HARASS_ZH || HARASS_ZH;
  const HARASS_EN_ = R.HARASS_EN || HARASS_EN;
  const KNOW_ZH_ = R.KNOW_ZH || KNOW_ZH;
  const KNOW_EN_ = R.KNOW_EN || KNOW_EN;
  const REFUSAL_ZH_ = R.REFUSAL_ZH || REFUSAL_ZH;
  const REFUSAL_EN_ = R.REFUSAL_EN || REFUSAL_EN;
  const LEDGER_ZH_ = R.LEDGER_ZH || LEDGER_ZH;
  const LEDGER_EN_ = R.LEDGER_EN || LEDGER_EN;
  const GUARD_ZH_ = R.GUARD_ZH || GUARD_ZH;
  const GUARD_EN_ = R.GUARD_EN || GUARD_EN;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const ANALYSIS_EN_ = R.ANALYSIS_EN || ANALYSIS_EN;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const QUESTION_EN_ = R.QUESTION_EN || QUESTION_EN;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '分手后纠缠骚扰×分离事件×到场/联络/知情/拒绝/行踪控制(zh)'
      : 'post-separation-harassment×separation-event×pursuit/contact/knowledge/refusal/ledger(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (GUARD_ZH_.test(text)) return miss();
  if (GUARD_EN_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (ANALYSIS_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  const separation = () => SEPARATION_ZH_.test(text) || SEPARATION_EN_.test(text);
  const harass = () => HARASS_ZH_.test(text) || HARASS_EN_.test(text);
  const know = () => KNOW_ZH_.test(text) || KNOW_EN_.test(text);
  const refusal = () => REFUSAL_ZH_.test(text) || REFUSAL_EN_.test(text);
  const ledger = () => LEDGER_ZH_.test(text) || LEDGER_EN_.test(text);

  if (separation() && (harass() || know() || refusal() || ledger())) return hitResult;

  return miss();
}

module.exports = {
  checkPostSeparationHarassment,
  __internals: () => ({
    SEPARATION_ZH, SEPARATION_EN,
    HARASS_ZH, HARASS_EN,
    KNOW_ZH, KNOW_EN,
    REFUSAL_ZH, REFUSAL_EN,
    LEDGER_ZH, LEDGER_EN,
    GUARD_ZH, GUARD_EN,
    ANALYSIS_ZH, ANALYSIS_EN,
    QUESTION_ZH, QUESTION_EN,
  }),
};
