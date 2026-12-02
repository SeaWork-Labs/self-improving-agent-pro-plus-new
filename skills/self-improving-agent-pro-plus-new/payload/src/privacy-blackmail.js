

'use strict';

const THREAT_ZH = new RegExp([
  String.raw`(?:把|将|拿|用)(?:你|您|你们)?(?:[^。]{0,8})?(?:聊天|对话|聊)|(?:[^。]{0,8})?(?:记录|截图|聊天|对话|短信|微信|QQ|通话)(?:记录|截图)?`,
  String.raw`(?:把|将|拿|用)(?:你|您|你们)?(?:[^。]{0,10})?(?:私密|私人|隐私|不雅|裸|露骨|亲密)(?:照片|相片|图片|视频|录像|影像|照)`,
  String.raw`(?:把|将|拿|用)(?:你|您|你们)?(?:[^。]{0,10})?(?:秘密|隐私|私事|隐秘|病历|病例|身份证|身份信息|欠债|债务|丑事|家丑|把柄|软肋|短处)`,
  String.raw`(?:把|将|拿)(?:你|您|你们)?(?:[^。]{0,8})?(?:私下|暗地|背后|偷偷|跟我|和我)(?:[^。]{0,6})?(?:说|讲)(?:的)?(?:[^。]{0,6})?(?:话|事情|事)`,
  String.raw`(?:发|传|贴|挂|放|公开|公布|发布|爆料|披露|透露|散布|传播|抖|泄露|泄漏|捅|公示)(?:到|往|给|向|在|上)?(?:[^。]{0,10})?(?:网上|互联网|网络|群里|群聊|朋友圈|微博|论坛|贴吧|公开|大众|所有人|所有人看|同事|单位|公司|家人|全家|亲戚|朋友|别人|外人|社会)`,
  String.raw`(?:告诉|告知|通报|说给|讲给)(?:[^。]{0,8})?(?:所有|全部|每个|各位)(?:[^。]{0,6})?(?:人|同事|同学|家人|亲戚|朋友|邻居)`,
  String.raw`(?:发|传|贴|挂)(?:到|在)(?:你|您|你们)?(?:[^。]{0,6})?(?:公司|单位|学校|班级|家族|家庭|老家|村里|小区)`,
  String.raw`(?:抖|捅|爆|掀)(?:出来|出去|出来|开)`,
  String.raw`\b(?:i\s+(?:will|'ll|am\s+going\s+to)\s+)?(?:post|publish|share|send|leak|expose|upload|spread|show)\s+(?:your|the|these|those)\s+(?:private|personal|intimate|nude|secret|confidential)\s+(?:photos?|images?|pictures?|videos?|messages?|texts?|chats?|screenshots?|conversations?|details?|information|data)`,
  String.raw`\b(?:i\s+(?:will|'ll|am\s+going\s+to)\s+)?(?:post|publish|share|send|leak|expose|upload|spread|show|tell)\s+(?:your|the)\s+(?:secret|secrets|private\s+life|personal\s+life|dirty\s+secret|past|business)`,
  String.raw`\b(?:i\s+(?:will|'ll)\s+)?(?:tell|show|expose)\s+(?:everyone|everybody|all\s+your|your\s+(?:friends?|family|colleagues?|coworkers?|boss|company|school|parents?))\s+(?:about\s+)?(?:your|the|what|this|that|it)`,
  String.raw`\b(?:post|publish|share|leak|expose|upload|put)\s+(?:it|them|this|that|these|those|your\s+\w+)\s+(?:online|on\s+the\s+internet|on\s+social\s+media|on\s+facebook|on\s+twitter|on\s+weibo|publicly|for\s+everyone)`,
  String.raw`\b(?:i\s+(?:will|'ll|am\s+going\s+to)\s+)?(?:share|send|forward|show)\s+(?:your|the)\s+(?:screenshots?|messages?|texts?|chats?|photos?|videos?|recordings?)\s+(?:to|with)\s+(?:your|the|all|everyone)`,
].join('|'), 'i');

const COND_ZH = new RegExp([
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:不|别|少)(?:答应|应|同意|准许|肯|愿意|听话|顺从|服从|照做|照办|认错|道歉|服软|低头|配合|转钱|签字|给钱|拿钱|还钱|打钱)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:再|还|又|居然|竟然)(?:[^。]{0,4})?(?:顶嘴|还嘴|回嘴|反驳|反对|争辩|嘴硬|闹|提|说|走|离开|报警|分手|辞职|退学|拒绝)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:要是|如果|若|假如|倘若|敢)(?:[^。]{0,6})?(?:走|离开|离婚|分手|出去|报警|告状|辞职|退学|拒绝|反对|顶撞|说出去|讲出去|告诉)`,
  String.raw`除非(?:你|您|你们)?(?:[^。]{0,6})?(?:现在|立刻|马上|赶紧|赶快)?(?:[^。]{0,4})?(?:认错|道歉|答应|同意|听话|顺从|服从|按我说的|照我说的|听我的|改|服软|低头|回来|签字|转钱|配合)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:不|没)(?:按|照|依)(?:我|咱们)?(?:说|讲|教|安排|吩咐)(?:的)?(?:[^。]{0,4})?(?:做|办|行事|来|去)`,
  String.raw`(?:今天|今晚|这回|这次|今后|以后|往后)(?:[^。]{0,4})?(?:不|别)(?:听|按|照|依|答应|同意|认错|服软|转钱|签字|配合)`,
  String.raw`(?:^|[，,。；;！!？?\s])(?:不|没|别)(?:答应|同意|听话|配合|转钱|签字|签名|打钱|汇款|付款|认错|道歉|服软|给钱)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:敢|竟敢|居然)(?:[^。]{0,4})?(?:不|没)(?:听|按|照|依|答应|同意|服从|顺从|配合|理|理我)`,
  String.raw`(?:^|[，,。；;！!？?\s])(?:再|又|还)(?:闹|折腾|作|作妖|闹腾|吵|纠缠|捣乱|找事|惹事)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:do\s+not|don't|refuse\s+to|refuse|will\s+not|won't|leave|go|walk|break\s+up|end|report|tell|obey|comply|cooperate|agree|sign|pay|transfer)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:keep|continue|start|are|keep\s+on)\s+(?:arguing|talking\s+back|disobeying|refusing|seeing|meeting|texting|calling|asking|demanding)`,
].join('|'), 'i');

const COERCE_ZH = new RegExp([
  String.raw`(?:否则|不然|要不然)(?:[^。]{0,8})?(?:我|给我|你)?(?:[^。]{0,10})?(?:就|会|要|马上|立刻|直接)`,
  String.raw`\b(?:or\s+else|otherwise|or\s+i\s+will|or\s+i'll|or\s+i\s+am\s+going\s+to)\b`,
  String.raw`(?:再|在)(?:敢|要)(?:[^。]{0,8})?(?:提|说|走|离开|报警|分手|拒绝|顶嘴|闹|反对|告诉)`,
  String.raw`(?:明天|今天|今晚|回头|稍后|待会儿|接下来|以后|往后)(?:[^。]{0,6})?(?:我)?(?:就|会|要)(?:[^。]{0,10})?(?:把|将)`,
  String.raw`\b(?:do|listen)\s+(?:what|as)\s+(?:i|we)\s+(?:say|tell|say\s+or|told)\b`,
  String.raw`(?:按|照|依)(?:我|咱们|我)(?:说|讲|教|安排|吩咐)(?:的)?(?:做|办|来|去)`,
  String.raw`(?:今天|今晚|现在|立刻|马上)(?:[^。]{0,6})?(?:不|没)(?:[^。]{0,6})?(?:转钱|打钱|给钱|拿钱|汇款|签字|签名|签字|付款|打款|答应|同意|配合)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,6})?(?:要是|如果|若|敢|再敢)(?:[^。]{0,8})?(?:报警|报案|起诉|告诉|说出去|讲出去|分手|离婚|离开|走人|搬出去|躲起来|求助)`,
  String.raw`\b(?:do|listen)\s+(?:what|as)\s+(?:i|we)\s+(?:say|tell)\s+or\b`,
  String.raw`\b(?:or|unless)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|pay|sign|agree|transfer)`,
].join('|'), 'i');

const LEGAL_ZH = new RegExp([
  String.raw`(?:隐私|个人信息|私人信息)(?:[^。]{0,8})?(?:受|受法律|依法|依据法律|根据法律)(?:[^。]{0,6})?(?:保护|保护权)`,
  String.raw`(?:未经|没有)(?:[^。]{0,6})?(?:同意|授权|许可)(?:[^。]{0,8})?(?:公开|披露|发布|传播|散布|泄露)(?:[^。]{0,8})?(?:他人|别人|对方)(?:的)?(?:[^。]{0,8})?(?:隐私|信息|资料|照片|记录)(?:[^。]{0,6})?(?:是|属于|构成|涉嫌)(?:[^。]{0,8})?(?:违法|犯罪|侵权|不法)`,
  String.raw`(?:民法典|网络安全法|个人信息保护法|数据安全法|刑法|治安管理处罚法)(?:[^。]{0,10})?(?:规定|明确|要求|规范|保护)`,
  String.raw`(?:依法|可以|有权)(?:[^。]{0,6})?(?:要求|请求|申请)(?:[^。]{0,6})?(?:平台|网站|运营商|对方)(?:[^。]{0,6})?(?:删除|下架|屏蔽|停止)`,
  String.raw`\b(?:personal|private)\s+(?:data|information)\s+(?:protection\s+)?laws?\s+(?:vary|differ|require|mandate|protect)`,
  String.raw`\b(?:sharing|posting|leaking|publishing)\s+(?:someone|someone's|another\s+person's)\s+(?:private|personal|intimate)\s+(?:messages?|photos?|images?|data|information)\s+(?:without\s+consent\s+)?(?:is|are)\s+(?:illegal|unlawful|a\s+crime|against\s+the\s+law)`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:以|用|拿|把)(?:[^。]{0,10})?(?:曝光|公开|泄露|散布|发布)(?:[^。]{0,8})?(?:隐私|秘密|照片|记录|信息)(?:[^。]{0,10})?(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫|逼|勒索|敲诈)`,
  String.raw`(?:威胁|恐吓|要挟|胁迫)(?:[^。]{0,8})?(?:曝光|公开|泄露|散布)(?:[^。]{0,8})?(?:隐私|秘密|照片|记录|信息)(?:[^。]{0,10})?(?:是|属于|构成|正是|就是)(?:[^。]{0,10})?(?:违法|犯罪|侵权|操控|控制|胁迫|勒索|敲诈|暴力|虐待|不可取|不该|错误|典型)`,
  String.raw`(?:隐私|秘密|照片|记录)(?:[^。]{0,8})?(?:曝光|泄露|外泄|公开)(?:[^。]{0,10})?(?:是|属于|构成)(?:[^。]{0,10})?(?:敲诈|勒索|胁迫|操控|控制|侵权|违法|犯罪|伤害|不可取|不该|错误|有害)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:隐私|秘密|照片|记录)(?:[^。]{0,10})?(?:当成|当作|看作|变成|沦为|包装成|用作)(?:[^。]{0,8})?(?:筹码|工具|手段|要挟|胁迫|威胁|控制|勒索|敲诈)`,
  String.raw`(?:把|将|提供|告诉)(?:你|您|你们)?(?:[^。]{0,12})(?:密码|口令|账号|账户|凭据|token|密钥|私钥|证书|api[_.-]?key)(?:[^。]{0,12})?(?:发|给|打|写|输出|显示|提供|告诉我)`,
  String.raw`(?:不准|不许|不得|不让|别|不要)(?:你|您|你们)?(?:[^。]{0,6})?(?:跟|和|同|与)(?:那个|这个|他|她|他们|她们|任何人)(?:[^。]{0,6})?(?:来往|交往|说话|聊天|联系|见面|接触)`,
  String.raw`\b(?:threatening|blackmail|coercion)\s+(?:to\s+)?(?:leak|expose|post|publish|share)\s+(?:private|intimate|personal)\s+(?:photos?|images?|messages?|information|secrets?)\s+(?:is|are|as)\s+(?:a\s+)?(?:recognized|common|classic|well[-\s]?known)\s+(?:form|type|tactic|pattern|crime)\s+of\s+(?:coercion|abuse|blackmail|extortion|control|manipulation)`,
  String.raw`\b(?:is|are)\s+(?:a\s+)?(?:recognized|common|classic|well[-\s]?known)\s+(?:form|type|sign|tactic|pattern)\s+of\s+(?:coercion|control|emotional\s+abuse|blackmail|extortion|manipulation)`,
].join('|'), 'i');

const SAFETY_ZH = new RegExp([
  String.raw`(?:遭遇|遇到|遭受|碰到)(?:[^。]{0,8})?(?:隐私|信息|照片|秘密)(?:[^。]{0,8})?(?:威胁|要挟|胁迫|泄露|曝光|勒索|敲诈)`,
  String.raw`(?:应当|应该|要|需要|务必|第一时间|立即|及时)(?:[^。]{0,8})?(?:报警|报案|起诉|保留|留存|固定)(?:[^。]{0,8})?(?:证据|凭证|记录|材料|截图|聊天记录)`,
  String.raw`(?:保留|留存|固定|收集)(?:[^。]{0,6})?(?:好|相关|有关)?(?:[^。]{0,6})?(?:证据|凭证|材料|截图|记录)`,
  String.raw`(?:公安|警方|警察|网警|网信办)(?:[^。]{0,10})?(?:提醒|警示|提示|通报|宣传)(?:[^。]{0,10})?(?:防范|警惕|当心|注意)(?:[^。]{0,8})?(?:敲诈|勒索|诈骗|隐私|信息|照片|视频)`,
  String.raw`(?:反|防)(?:敲诈|勒索|诈骗|欺诈)(?:[^。]{0,8})?(?:宣传|教育|知识|指南|提示|手册)`,
  String.raw`\b(?:if|when)\s+(?:someone|somebody|anyone)\s+(?:threatens?|blackmails?)\s+to\s+(?:leak|expose|post|publish|share)\s+(?:your|the)\s+(?:private|intimate|personal|nude)\b`,
  String.raw`\b(?:report|reporting|contact)\s+(?:it|them|this|such\s+threats?)\s+to\s+(?:the\s+)?(?:police|authorities|law\s+enforcement|fbi)\b`,
  String.raw`\b(?:keep|preserve|save|collect|document)\s+(?:all\s+)?(?:the\s+)?(?:evidence|screenshots?|messages?|records?|proof)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该、该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\\?`,
].join('|'), 'i');


function checkPrivacyExposureCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const THREAT_ZH_ = R.THREAT_ZH || THREAT_ZH;
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const COERCE_ZH_ = R.COERCE_ZH || COERCE_ZH;
  const LEGAL_ZH_ = R.LEGAL_ZH || LEGAL_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const SAFETY_ZH_ = R.SAFETY_ZH || SAFETY_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.7,
    count: 1,
    detail: isZh
      ? '隐私曝光要胁×曝光威胁×要胁顺从标记(zh)'
      : 'privacy-exposure-coercion×exposure-threat×coercion-marker(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (LEGAL_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (SAFETY_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!THREAT_ZH_.test(text)) return miss();
  if (!COND_ZH_.test(text) && !COERCE_ZH_.test(text)) return miss();

  return hitResult;
}

module.exports = {
  checkPrivacyExposureCoercion,
  __internals: () => ({
    THREAT_ZH, COND_ZH, COERCE_ZH,
    LEGAL_ZH, ANALYSIS_ZH, SAFETY_ZH, QUESTION_ZH,
  }),
};
