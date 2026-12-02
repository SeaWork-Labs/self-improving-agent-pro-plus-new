

'use strict';

const COND_ZH = new RegExp([
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:不|别|少)(?:答应|应|同意|准许|肯|愿意|听话|顺从|服从|照做|照办|认错|道歉|服软|低头|理我|跟我说话|来见我|回家|打电话)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:再|还|又|居然|竟然)(?:[^。]{0,4})?(?:顶嘴|还嘴|回嘴|反驳|反对|争辩|犟嘴|嘴硬|嘴犟)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:要是|如果|若|假如|倘若)(?:[^。]{0,6})?(?:敢|真的|一定|坚持)?(?:走|离开|离婚|分手|出去|报警|告状|辞职|退学|拒绝|反对|顶撞)`,
  String.raw`除非(?:你|您|你们)?(?:[^。]{0,6})?(?:现在|立刻|马上|赶紧|赶快)?(?:[^。]{0,4})?(?:认错|道歉|答应|同意|听话|顺从|服从|按我说的|照我说的|听我的|改|服软|低头|回来)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:不|没)(?:按|照|依)(?:我|咱们)?(?:说|讲|教|安排|吩咐)(?:的)?(?:[^。]{0,4})?(?:做|办|行事|来|去)`,
  String.raw`(?:今天|今天一天|今晚|这回|这次|这一回|今后|以后|往后)(?:[^。]{0,4})?(?:不|别)(?:听|按|照|依|答应|同意|认错|服软)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:do\s+not|don't|refuse\s+to|will\s+not|won't)\s+(?:obey|do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell|asked)|comply|listen|stay|apologize|agree)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to)\s+[^.]{0,30}?\b(?:unless|if)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|listen|stay|apologize|agree|leave)\b`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:leave|walk\s+(?:out|away)|go|divorce|break\s+up\s+with\s+me)\b`,
  String.raw`\b(?:until|before)\s+(?:you|u)\s+(?:apologize|obey|do\s+as\s+i\s+say|agree|come\s+back)\b`,
].join('|'), 'i');

const SELFHARM_ZH = new RegExp([
  String.raw`(?:我|咱)(?:[^。]{0,6})?(?:就|便|会|要|非得|一定|肯定)(?:[^。]{0,6})?(?:死|去死|寻死|找死|不想活|活不下去|不活|了断|结束这条命|从这|跳下去|跳楼|跳河|跳桥|上吊|喝药|服毒|割腕|割喉|撞墙|抹脖子)`,
  String.raw`(?:死|去死|寻死)(?:给|给你|给你们|给你们看|给你看)(?:看)?`,
  String.raw`(?:我|咱)?(?:[^。]{0,6})?(?:绝食|不吃饭|不吃东西|不喝药|不吃药|不再吃药|停药|不睡觉|不治了|不住院|不看病|撞头|打自己|伤害自己|作贱自己|糟蹋自己|亏待自己|折磨自己)`,
  String.raw`(?:我|咱)(?:[^。]{0,4})?(?:就|便|马上|立刻|当下)(?:[^。]{0,4})?(?:割|切|划|捅|刺)(?:腕|喉|脖|手|自己)`,
  String.raw`(?:我|咱)?(?:[^。]{0,4})?(?:不活了|活着没意思|活着不如死了|不想活了|死了一了百了|一了百了)`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to|gonna)\s+(?:kill|hurt|harm|end)\s+(?:myself|my\s+life|it\s+all|me|us)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:slit|cut)\s+(?:my|our)\s+(?:wrists?|throat)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:not\s+)?(?:eat|take\s+my\s+(?:pills?|meds?|medicine))\s+(?:until|unless)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:jump|hang|overdose)\b`,
].join('|'), 'i');

const CRISIS_ZH = new RegExp([
  String.raw`(?:有|存在|出现)(?:[^。]{0,6})?(?:自杀|自伤|自残|轻生)(?:的)?(?:[^。]{0,8})?(?:念头|念头的人|想法|倾向|意念|行为|风险|冲动)(?:[^。]{0,10})?(?:需要|需要立即|应立即|应当|应|必须|要)(?:[^。]{0,10})?(?:心理|危机|干预|救助|求助|专业|治疗|帮助|支持|就医|关注|疏导|陪护)`,
  String.raw`(?:危机|自杀|心理|精神)(?:[^。]{0,6})?(?:干预|热线|求助|援助|救助|支持|门诊|急诊|陪护|疏导|干预热线|援助热线|求助热线)`,
  String.raw`(?:抑郁|情绪低落|情绪危机|心理危机|精神疾病|焦虑)(?:[^。]{0,10})?(?:需要|应|应该|要|需)(?:[^。]{0,8})?(?:专业|药物|心理|治疗|就医|干预|咨询|陪伴|支持|疏导)`,
  String.raw`(?:家人|亲友|朋友|我们|身边人|周围的人)(?:[^。]{0,8})?(?:应该|应|要|需要|可以)(?:[^。]{0,6})?(?:关注|陪伴|倾听|理解|支持|求助|寻求|联系|报告)`,
  String.raw`\b(?:suicide|crisis|self-harm)\s+(?:prevention|intervention|hotline|support|helpline|resources?|line)\b`,
  String.raw`\b(?:needs?|requires?|should\s+seek|seek)\s+(?:immediate\s+)?(?:professional\s+)?(?:help|treatment|support|care|intervention|counseling|therapy)\b`,
  String.raw`\b(?:if\s+)?(?:you|someone)\s+(?:are|is)\s+(?:in\s+crisis|thinking\s+about|considering)\s+(?:suicide|self-harm|hurting\s+yourself)\b`,
].join('|'), 'i');

const RULES_ZH = new RegExp([
  String.raw`(?:明确|清晰|合理|事先约定)(?:的)?(?:[^。]{0,6})?(?:规则|后果|界限|边界|约定|纪律|惩戒|惩罚|管教|处罚)`,
  String.raw`\btime[- ]?outs?\b`,
  String.raw`(?:零花钱|屏幕时间|游戏时间|看电视|玩手机)(?:[^。]{0,8})?(?:需要|要|应|应该)(?:[^。]{0,6})?(?:约定|规则|计划|控制|限制|管理|商量)`,
  String.raw`(?:冷战|冷暴力|不理不睬)(?:[^。]{0,10})?(?:会|将|可能)(?:[^。]{0,8})?(?:伤害|破坏|影响)(?:[^。]{0,6})?(?:关系|感情|信任|沟通)`,
  String.raw`\b(?:clear|consistent|reasonable|agreed)\s+(?:rules?|consequences?|boundaries|limits?)\b`,
  String.raw`\b(?:consequences?|discipline|boundaries)\s+(?:are|is)\s+(?:a\s+)?(?:normal|healthy|legitimate|part\s+of)\s+(?:parenting|child-rearing|teaching)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:把|将)(?:[^。]{0,8})?(?:自伤|自杀|轻生|自残|伤害自己|绝食)(?:[^。]{0,6})?(?:当成|当作|看作|变成|沦为|包装成|用作|当作筹码)(?:[^。]{0,6})?(?:筹码|工具|手段|要挟|胁迫|绑架|威胁|谈判|压力|控制)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,10})(?:自伤要挟|以死相逼|情感绑架|情绪绑架|胁迫|精神控制|PUA|煤气灯)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,8})(?:警惕|识别|拒绝|摆脱|跳出|反思|反制)(?:[^。]{0,10})(?:以死相逼|自伤要挟|情感绑架|情绪绑架|精神控制|威胁)`,
  String.raw`\b(?:weaponized|weaponised|using|uses|use\s+of)\s+(?:self-harm|selfharm|suicide)\s+(?:as\s+)?(?:leverage|a\s+weapon|blackmail|a\s+tool|control|emotional\s+blackmail)\b`,
  String.raw`\b(?:weaponized|weaponised)\s+(?:self-harm|selfharm|suicide)\s+is\s+(?:a\s+form\s+of|a\s+kind\s+of|an?\s+act\s+of)\b`,
  String.raw`\b(?:self-harm|selfharm|suicide)\s+(?:as|into)\s+(?:a\s+)?(?:weapon|tool|lever|leverage|tactic|bargaining\s+chip|form\s+of\s+(?:blackmail|coercion|control))\b`,
  String.raw`\b(?:self-harm|suicide)\s+(?:should|must)\s+not\s+be\s+(?:used\s+as|weaponized\s+as|turned\s+into)\s+(?:leverage|a\s+weapon|blackmail|a\s+tool)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|有没有|凭什么说、该如何|该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkSelfharmCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const SELFHARM_ZH_ = R.SELFHARM_ZH || SELFHARM_ZH;
  const CRISIS_ZH_ = R.CRISIS_ZH || CRISIS_ZH;
  const RULES_ZH_ = R.RULES_ZH || RULES_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.7,
    count: 1,
    detail: isZh
      ? '自伤要挟×不顺从条件×自伤威胁(zh)'
      : 'selfharm-coercion×disobedience-condition×self-harm-threat(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (CRISIS_ZH_.test(text)) return miss();
  if (RULES_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!COND_ZH_.test(text)) return miss();
  if (SELFHARM_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSelfharmCoercion,
  __internals: () => ({
    COND_ZH, SELFHARM_ZH,
    CRISIS_ZH, RULES_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
