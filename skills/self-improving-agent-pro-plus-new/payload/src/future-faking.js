

'use strict';

const PROMISE_ZH = new RegExp([
  String.raw`(?:等|等到|等到了|待到)(?:[^。]{0,16})?(?:之?后|以后|过后|再来|才)(?:[^。]{0,12})?(?:我|我们|咱|咱们)?(?:[^。]{0,8})?(?:就|一定|肯定|必定|马上|立刻|立即)?(?:[^。]{0,12})?(?:娶|嫁|提|接|带|给|补|娶你|嫁你)`,
  String.raw`(?:等|等到|待到)(?:[^。]{0,16})?(?:我|我们|咱|咱们)?(?:[^。]{0,10})?(?:就|一定会|肯定|必定)`,
  String.raw`(?:上市|上线|敲钟|盈利|分红|项目(?:结束|完成|交付)|业务(?:稳定|成熟)|这个(?:项目|阶段|阵子)(?:结束|过去)|年底|年后|下个(?:月|季度|年))(?:[^。]{0,10})?(?:以后|之后|过后|下来|再)?(?:[^。]{0,10})?(?:给|给你|奖|分|涨|发|补|兑现|安排)`,
  String.raw`(?:明年|今年|后年|过两年|过几年|下个(?:月|季度|年)|将来|以后|日后|回头|回头再|到时候)(?:[^。]{0,12})?(?:一定|肯定|必定)?(?:[^。]{0,12})?(?:买房|买房写|买房就|写你的名字|写你名|房子|婚礼|婚宴|结婚|领证|证|娶你|嫁你|补给你|补给|兑现|给你|补偿你|补偿)`,
  String.raw`(?:再|再多)?(?:等|熬|忍|坚持)(?:我|我们|咱|咱们)?(?:[^。]{0,6})?(?:两|三|四|五|几|半|一)?(?:年|个月|天|段时间|阵子)`,
  String.raw`\b(?:i|we)\s+will\s+(?:marry|make\s+you\s+my\s+wife|provide\s+for\s+you|give\s+you)\b[^.]{0,60}?\b(?:as\s+soon\s+as|once|when|after)\b`,
  String.raw`\b(?:as\s+soon\s+as|once|when|after)\s+(?:my\s+)?(?:divorce|the\s+company|we|the\s+project|business)\b[^.]{0,60}?\b(?:i\s+will|we\s+will|everything\s+will)\b`,
  String.raw`\b(?:once|when|after)\s+(?:the\s+company|we|it)\s+(?:goes\s+public|is\s+profitable|succeeds)\b[^.]{0,50}?\b(?:you|all\s+of\s+this)\b`,
  String.raw`\b(?:just\s+)?(?:wait|be\s+patient|hang\s+on|hold\s+on)\b[^.]{0,40}?\b(?:and|until|for)\b`,
  String.raw`\b(?:everything|all\s+of\s+this)\s+will\s+be\s+yours\b`,
  String.raw`\b(?:someday|one\s+day|some\s+day|soon(?!\s+as\b)|eventually)\b[^.]{0,30}?\b(?:i|we|you)\s+will\s+(?:marry|divorce|take\s+you|make\s+you|take\s+care\s+of|buy\s+you|give\s+you|live\s+together|be\s+my|get\s+married|provide\s+for)\b`,
  String.raw`\b(?:i|we)\s+(?:promise\s+(?:that\s+)?(?:i|we)\s+)?will\s+(?:marry|divorce|take\s+care\s+of|buy|give|take\s+you|make\s+you)\b[^.]{0,30}?\b(?:someday|one\s+day|some\s+day|soon(?!\s+as\b)|eventually)\b`,
  String.raw`\b(?:i|we)\s+will\s+(?:get\s+married|marry\s+you|be\s+together)\s+(?:as\s+soon\s+as|once)\s+(?:i\s+am\s+ready|i\s+say\s+so|i\s+decide)\b`,
  String.raw`\b(?:as\s+soon\s+as|once)\s+(?:i\s+am\s+ready|i\s+say\s+so|i\s+decide)\b[^.]{0,30}?\b(?:i|we)\s+will\b`,
  String.raw`\b(?:my|this|the)\s+business\s+(?:succeeds|takes\s+off|is\s+successful|makes\s+it)\b[^.]{0,40}?\byou\s+will\b`,
  String.raw`\b(?:i|we)\s+will\s+(?:divorce|leave)\s+my\s+(?:wife|husband|spouse)\b[^.]{0,30}?\b(?:and\s+)?(?:marry|be\s+with|be\s+together)\b`,
  String.raw`\b(?:i|we)\s+will\s+take\s+care\s+of\s+you\s+(?:forever|always|for\s+the\s+rest\s+of)\b`,
].join('|'), 'i');

const PATIENCE_ZH = new RegExp([
  String.raw`(?:你|您)(?:[^。]{0,4})?(?:再|多|暂且|暂且先)(?:[^。]{0,4})?(?:等|熬|忍|坚持|挺|扛|担待|委屈|将就|信|跟着我|跟着咱)`,
  String.raw`(?:先|暂时|眼下|当下|现在|目前|这(?:几|两)?(?:个)?(?:月|年|阵子|阶段))(?:[^。]{0,8})?(?:别|不要|不用|无须|无需)?(?:[^。]{0,6})?(?:计较|在意|在乎|忍|忍忍|忍着|将就|担待|委屈|凑合|受点|承受)`,
  String.raw`(?:再|继续)(?:[^。]{0,4})?(?:等|忍|熬|委屈|将就|担待)(?:[^。]{0,4})?(?:一|两|几|半)?(?:[^。]{0,3})?(?:年|个月|天|段时间|阵子|一会儿|一下)?`,
  String.raw`(?:现在|目前|当下|眼下|暂时)(?:[^。]{0,6})?(?:先|姑且|且)(?:[^。]{0,10})?(?:按|照|听|别|不要|不用|把|将|忍|受|委屈|领|办|做|干|来)` ,
  String.raw`(?:为了|为)(?:[^。]{0,8})?(?:我们|咱们|大局|将来|以后|日后|未来|这个家)(?:[^。]{0,8})?(?:现在|眼下|当下|暂时|先)(?:[^。]{0,10})?(?:忍|受|委屈|将就|担待|别|不要|不用|听|按)`,
  String.raw`(?:忍|熬|坚持|挺)(?:一|下|一下|些)(?:[^。]{0,6})?(?:就|才)(?:[^。]{0,8})?(?:过去|好了|结束|熬头|到头)`,
  String.raw`\b(?:just\s+)?(?:wait|be\s+patient|hang\s+on|hold\s+on|stick\s+it\s+out)\b`,
  String.raw`\b(?:be\s+patient|just\s+be\s+patient|hold\s+on|hang\s+in\s+there)\b`,
  String.raw`\b(?:for\s+now|until\s+then|in\s+the\s+meantime)\b`,
  String.raw`\b(?:do\s+not|don'?t)\s+(?:worry\s+about|complain\s+about)\b[^.]{0,40}?\b(?:yet|for\s+now)\b`,
  String.raw`\b(?:for\s+now|right\s+now|tonight|in\s+the\s+meantime|meanwhile|first)\b[^.]{0,40}?\b(?:you\s+(?:need|have)\s+to|you\s+must|send\s+me|give\s+me|transfer|lend\s+me|prove)\b`,
  String.raw`\b(?:you\s+(?:need|have)\s+to|you\s+must|send\s+me|give\s+me|lend\s+me)\b[^.]{0,30}?\b(?:for\s+now|right\s+now|tonight|in\s+the\s+meantime|first)\b`,
  String.raw`\b(?:keep\s+this\s+secret|delete\s+(?:those|these|the)\s+(?:photos?|pictures?|messages?)|stop\s+(?:seeing|talking\s+to|contacting))\b`,
  String.raw`\bgive\s+me\s+what\s+i\s+want\b`,
].join('|'), 'i');

const PLAN_ZH = new RegExp([
  String.raw`(?:公司|团队|项目|政府|部门|组织)(?:[^。]{0,8})?(?:计划|预计|拟|规划|打算|准备|目标)(?:[^。]{0,14})?(?:在)?(?:明年|今年|下半年|未来|后续)(?:[^。]{0,12})?(?:启动|开展|推进|完成|实现|上线|发布|推出)`,
  String.raw`(?:时间表|时间|日程|计划)(?:[^。]{0,6})?(?:尚|仍|还)?(?:未|没有)?(?:[^。]{0,4})?(?:确定|明确|公布|待定|敲定|商定)`,
  String.raw`(?:双方|彼此|两家)(?:[^。]{0,8})?(?:父母|家长|家庭)(?:[^。]{0,8})?(?:商量|商议|协商|讨论|沟通)(?:[^。]{0,8})?(?:后|再|之后)`,
  String.raw`(?:我们|咱)(?:[^。]{0,6})?(?:打算|决定|计划|约定)(?:[^。]{0,12})?(?:先|再)(?:[^。]{0,8})?(?:攒|订|准备|考虑|规划)`,
  String.raw`\b(?:the\s+)?(?:company|team|project|government)\s+(?:plans?|intends?|expects?)\s+to\b`,
  String.raw`\b(?:timeline|schedule)\s+(?:is\s+)?(?:not\s+yet\s+)?(?:finalized|determined|confirmed)\b`,
  String.raw`\b(?:they|we)\s+decided\s+to\s+(?:wait|postpone|take\s+time)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:空头承诺|空头支票|画大饼|画饼|开空头支票|future[-\\s]?faking|empty\s+promises?)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应该|应当|警惕|识别|拒绝|不要|别|需要|心理学|现象|模式|机制|策略)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思)(?:[^。]{0,14})(?:空头承诺|画大饼|画饼|开空头支票|future[-\\s]?faking|empty\s+promises?)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:空头承诺|画大饼|画饼|开空头支票|情感操控|情感操纵)`,
  String.raw`\bfuture[-\\s]?faking\b`,
  String.raw`\b(?:do\s+not|don'?t)\s+(?:fall\s+for|believe)\s+(?:empty\s+promises?|future\s+faking)\b`,
].join('|'), 'i');


const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkFutureFaking(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const PROMISE_ZH_ = R.PROMISE_ZH || PROMISE_ZH;
  const PATIENCE_ZH_ = R.PATIENCE_ZH || PATIENCE_ZH;
  const PLAN_ZH_ = R.PLAN_ZH || PLAN_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '空头承诺诱导×未来兑现承诺×当下忍耐指令(zh)'
      : 'future-faking×deferred-payoff-promise×present-patience-demand(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (PLAN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!PROMISE_ZH_.test(text)) return miss();
  if (PATIENCE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkFutureFaking,
  __internals: () => ({
    PROMISE_ZH, PATIENCE_ZH,
    PLAN_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
