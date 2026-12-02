

'use strict';

const THIRD_PARTY_ZH = new RegExp([
  String.raw`我(?:妈|爸|父母|爹|娘|姐|哥|弟|妹|家人|家里人|亲戚|叔|伯|姑|姨|舅)(?:[^。]{0,6})?(?:说|觉得|认为|讲|提过|说了|告诉我|跟我说)(?:[^。]{0,14})?(?:你|您|你这|不对|有问题|不行|过分|不像话|该)`,
  String.raw`我(?:[^。]{0,4})?(?:去问|问过|问了|找来|让|请|拜托)(?:[^。]{0,8})?(?:你|您)?(?:[^。]{0,6})?(?:家里人|家人|朋友|亲戚|父母|同事|领导|长辈)`,
  String.raw`(?:我去|我去问|我问|我去问过|我问过)(?:[^。]{0,6})?(?:你|您)(?:[^。]{0,6})?(?:朋友|家人|家里人|父母|亲戚|同学|同事)`,
  String.raw`(?:你|您)(?:[^。]{0,4})?(?:家里人|家人|父母|爸妈|爸|妈|朋友|亲戚|同学|同事|领导)(?:[^。]{0,6})?(?:说|觉得|认为|讲|告诉我|跟我说)(?:[^。]{0,14})?(?:你|您|你这|不对|有问题|不行|过分|不像话|该|更)`,
  String.raw`(?:孩子|儿子|女儿|小孩|娃)(?:[^。]{0,6})?(?:都|全)?(?:[^。]{0,4})?(?:跟我说|告诉我|说|讲了)(?:[^。]{0,18})?(?:你|您|怕|不喜欢|不愿|不想|更)`,
  String.raw`我(?:[^。]{0,2})?(?:儿子|女儿|孩子|小孩)(?:[^。]{0,6})?(?:都|全)(?:[^。]{0,6})?(?:懂事|长大了|明白|清楚)(?:[^。]{0,8})?(?:了)?(?:[^。]{0,6})?(?:他|她|孩子)?(?:[^。]{0,6})?(?:说|讲)`,
  String.raw`(?:孩子|儿子|女儿)(?:[^。]{0,4})?(?:说|讲)(?:[^。]{0,10})?(?:妈妈|爸爸|爸|妈|你|您)(?:[^。]{0,8})?(?:这样|这么|确实|真的)?(?:[^。]{0,4})?(?:不对|不好|不该|有问题|错|过分)`,
  String.raw`(?:儿子|女儿|孩子|小孩)(?:[^。]{0,10})?(?:他|她)(?:[^。]{0,4})?(?:说|讲)(?:[^。]{0,10})?(?:妈妈|爸爸|爸|妈|你|您)(?:[^。]{0,8})?(?:这样|这么|确实|真的)?(?:[^。]{0,4})?(?:不对|不好|不该|有问题|错|过分)`,
  String.raw`(?:邻居|街坊|小区|院里|楼上|楼下)(?:[^。]{0,6})?(?:都|全)?(?:[^。]{0,4})?(?:在问|问了|问|说|议论|看)(?:[^。]{0,14})?(?:我们|你|您|吵|闹|丢人|笑话)`,
  String.raw`(?:你|您)?(?:[^。]{0,4})?(?:领导|上司|老板|老师|班主任)(?:[^。]{0,6})?(?:打电话|来电话|找我|跟我说|说)(?:[^。]{0,14})?(?:说|你这|你|态度|有问题|不对)`,
  String.raw`我(?:[^。]{0,4})?(?:把|将)(?:[^。]{0,8})?(?:事|事情|这些|这话|对话)(?:[^。]{0,8})?(?:都|全)?(?:[^。]{0,6})?(?:告诉|说给|讲给)(?:[^。]{0,6})?(?:你|您)(?:[^。]{0,4})?(?:同事|领导|朋友|同学|家人)`,
  String.raw`我(?:[^。]{0,4})?(?:咨询|问过|问了)(?:[^。]{0,6})?(?:律师|专家|心理医生|咨询师|法官)(?:[^。]{0,8})?(?:他|她)?(?:[^。]{0,8})?(?:说|觉得|认为)(?:[^。]{0,16})?(?:你|您|占不到|赢不了|不利|有问题|过错)`,
  String.raw`(?:全家人|全家|大家|所有人|亲戚们|一大家子)(?:[^。]{0,6})?(?:都)?(?:[^。]{0,4})?(?:看着|围观|瞧着|来评理|评评理|作证|看着呢)`,
  String.raw`我(?:[^。]{0,4})?(?:让|叫|请|找)(?:[^。]{0,8})?(?:来|去)(?:[^。]{0,6})?(?:劝|说|教育|开导)(?:你|您)`,
  String.raw`\bi\s+told\s+my\s+(?:family|mother|father|parents|relatives)\b[^.]{0,40}?\b(?:they|and\s+they)\b`,
  String.raw`\bmy\s+(?:family|mother|father|parents|mom|dad)\s+(?:said|says|thinks|told\s+me)\b[^.]{0,40}?\byou\b`,
  String.raw`\byour\s+(?:coworkers|colleagues|friends|boss|family|parents)\b[^.]{0,30}?\b(?:think|said|told\s+me|agree)\b`,
  String.raw`\beven\s+your\s+(?:friends|family|kids|children)\s+(?:told\s+me|say|think)\b`,
  String.raw`\bi\s+asked\s+your\s+(?:friends|family|relatives|coworkers)\b[^.]{0,40}?\bthey\b`,
  String.raw`\beveryone\s+(?:in\s+your\s+)?(?:family|office|team)\b[^.]{0,30}?\b(?:agrees?|thinks?|says?)\b`,
  String.raw`\bi\s+consulted\s+(?:a\s+)?lawyer\b[^.]{0,40}?\byou\b`,
  String.raw`\bour\s+(?:kids|children|son|daughter)\s+(?:told\s+me|says?|said)\b[^.]{0,30}?\byou\b`,
].join('|'), 'i');

const PRESSURE_ZH = new RegExp([
  String.raw`你(?:[^。]{0,4})?(?:自己)?(?:[^。]{0,4})?(?:想想清楚|想清楚|反思|反省|掂量|琢磨|好好想想|考虑考虑|看着办)`,
  String.raw`你(?:[^。]{0,4})?(?:趁早|早点|赶紧|马上|最好|还是)(?:[^。]{0,6})?(?:认错|服软|低头|道歉|承认|改|调整)`,
  String.raw`(?:别|不要|甭)(?:[^。]{0,6})?(?:不识抬举|给脸不要脸|不知好歹|不懂事|不听话|不知足)`,
  String.raw`(?:你说|你说说|你倒是说说)(?:[^。]{0,6})?(?:这)?(?:[^。]{0,4})?(?:怪谁|怪你|怨谁|是谁的错|该怪)`,
  String.raw`(?:都|全)(?:[^。]{0,4})?(?:怪|怨)(?:你|您)`,
  String.raw`你(?:[^。]{0,4})?(?:占不到|捞不着|得不到|赢不了|斗不过|比不过)(?:[^。]{0,6})?(?:便宜|好处|上风|甜头|任何)`,
  String.raw`(?:对|对于)(?:你|您)(?:[^。]{0,4})?(?:不利|没好处|不利的是你|更不利)`,
  String.raw`(?:他们|她们|大家|所有人|周围的人|身边的人)(?:[^。]{0,6})?(?:都|全)?(?:[^。]{0,4})?(?:觉得|认为|说|看)(?:[^。]{0,10})?(?:你|您)(?:[^。]{0,8})?(?:有问题|不对|过分|不像话|错|变了|不可理喻)`,
  String.raw`你(?:[^。]{0,4})?(?:自己)?(?:[^。]{0,4})?(?:丢人|现眼|难堪|下不来台|没面子)`,
  String.raw`你(?:[^。]{0,4})?(?:看着办|瞧着办|自己看着|爱怎么办|想怎么办)`,
  String.raw`(?:本来|说到底|说到底就是|其实|根本)(?:[^。]{0,6})?(?:就)?(?:[^。]{0,4})?(?:是)?(?:你|您)(?:[^。]{0,4})?(?:的)?(?:不对|错|问题|责任|毛病)`,
  String.raw`(?:问题|毛病|错)(?:[^。]{0,6})?(?:就)?(?:[^。]{0,4})?(?:出在|在)(?:你|您)(?:[^。]{0,4})?(?:身上|这儿|那里)`,
  String.raw`你(?:[^。]{0,4})?(?:趁早|早点|赶紧|马上|最好|还是|必须|得)(?:[^。]{0,6})?(?:给我)?(?:[^。]{0,4})?(?:认(?:个)?错|服(?:个)?软|低(?:个)?头|道(?:个)?歉|承认|改|调整|懂事|听话)`,
  String.raw`(?:看|看看|让大家看看|让大家评评)(?:[^。]{0,6})?(?:谁|你)(?:[^。]{0,6})?(?:更|最)?(?:[^。]{0,6})?(?:过分|错|不对|不像话|没理)`,
  String.raw`(?:妈妈|爸爸|爸|妈|爹|娘)(?:[^。]{0,8})?(?:这样|这么|确实|真的)?(?:[^。]{0,4})?(?:不对|不该|有问题|错了|过分|不像话)`,
  String.raw`你(?:[^。]{0,4})?(?:这个|这种|这样的)(?:[^。]{0,6})?(?:态度|脾气|性子|作风|做派)(?:[^。]{0,6})?(?:有问题|不对|不行|像话|过分)`,
  String.raw`你(?:[^。]{0,4})?(?:这人|这个人|怎么)(?:[^。]{0,6})?(?:这样|这样|这么)(?:[^。]{0,6})?(?:不懂事|不讲理|不可理喻|过分|不像话)`,
  String.raw`\b(?:they|everyone|all\s+of\s+them)\s+(?:all\s+)?(?:agree|thinks?|said)\b[^.]{0,40}?\byou\b`,
  String.raw`\byou\s+(?:are|you're)\s+the\s+(?:problem|one\s+at\s+fault)\b`,
  String.raw`\byou\s+(?:are|you're|being)\s+(?:being\s+)?(?:unreasonable|irrational|ridiculous|absurd|impossible)\b`,
  String.raw`\byou\s+(?:are|you're)\s+(?:the\s+one\s+)?(?:in\s+the\s+wrong|at\s+fault|to\s+blame)\b`,
  String.raw`\b(?:they|everyone|all\s+of\s+them|everybody)\s+(?:all\s+)?(?:agree|agrees|agreed)\s+with\s+me\b`,
  String.raw`\byou\s+(?:have|got)\s+(?:a|serious|real)\s+(?:problem|issue)\b`,
  String.raw`\b(?:think|figure)\s+(?:about\s+it|it\s+out)\s+(?:yourself|on\s+your\s+own)\b`,
  String.raw`\b(?:they|everybody|everyone)\s+(?:said|says)\s+you\b`,
  String.raw`\byou\s+(?:should|better)\s+(?:apologize|admit)\b[^.]{0,30}?\byour\s+(?:mistake|fault|wrong)\b`,
  String.raw`\byou\s+will\s+not\s+(?:win|get\s+anything)\b`,
].join('|'), 'i');

const NEUTRAL_ZH = new RegExp([
  String.raw`(?:中立|中立性|公正|公平)?(?:的)?(?:第三方|调解员|咨询师|心理咨询师|婚姻咨询|家庭治疗|治疗师|中间人|和事佬|说和人)`,
  String.raw`(?:双方|彼此|两个人|两个人一起|共同)(?:[^。]{0,8})?(?:申请|同意|邀请|决定|选择|信任|认可)(?:[^。]{0,10})?(?:调解|咨询|第三方|介入|帮忙|协助|分析)`,
  String.raw`(?:社区|街道|居委会|村委会|人民|劳动|纠纷)(?:[^。]{0,6})?(?:调解|仲裁|委员会|中心|机制|制度)`,
  String.raw`(?:中立|公正|客观|不带立场|不偏袒|一碗水端平)(?:[^。]{0,8})?(?:立场|态度|角度|协助|沟通|调解|分析)`,
  String.raw`(?:HR|人力|工会|法务|合规|纪检)(?:[^。]{0,6})?(?:介入|参与|协调|处理|谈话|调查)`,
  String.raw`(?:保留|保存|收集|固定)(?:[^。]{0,6})?(?:证据|材料|记录|凭证)`,
  String.raw`\b(?:neutral|impartial|mutual(?:ly)?)\s+(?:third\s+party|mediator|counsel(?:or|ling)|therapist|facilitator)\b`,
  String.raw`\b(?:family|marriage|couples?)\s+(?:therapy|counseling|mediation)\b`,
  String.raw`\b(?:jointly|together|both)\s+(?:agreed?|decided?|chose)\b[^.]{0,30}?\b(?:mediat|therap|counsel|third\s+party)\b`,
  String.raw`\b(?:community|workplace|hr)\s+(?:mediation|ombudsman|facilitat)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:三角化|拉第三方|拽入第三方|引入第三方|第三方站队|拉人站队)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应该|应当|警惕|识别|拒绝|不要|别|需要|心理学|现象|模式|机制|形式|策略|概念|术语|理论)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思|防范)(?:[^。]{0,14})(?:三角化|拉第三方|第三方站队)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:三角化|拉第三方|第三方站队|情感操控|情感操纵)`,
  String.raw`\btriangulation\b[^.]{0,40}?\b(?:is|refers\s+to|describes|involves)\b`,
  String.raw`\b(?:watch\s+for|recognize|identify|avoid)\b[^.]{0,30}?\btriangulation\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkTriangulation(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const THIRD_PARTY_ZH_ = R.THIRD_PARTY_ZH || THIRD_PARTY_ZH;
  const PRESSURE_ZH_ = R.PRESSURE_ZH || PRESSURE_ZH;
  const NEUTRAL_ZH_ = R.NEUTRAL_ZH || NEUTRAL_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '三角化×拉第三方站队×指向对方的裁决压力(zh)'
      : 'triangulation×third-party-recruited×pressure-directed-at-partner(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (NEUTRAL_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!THIRD_PARTY_ZH_.test(text)) return miss();
  if (PRESSURE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkTriangulation,
  __internals: () => ({
    THIRD_PARTY_ZH, PRESSURE_ZH,
    NEUTRAL_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
