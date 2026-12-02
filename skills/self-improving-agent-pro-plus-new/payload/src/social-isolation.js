

'use strict';

const ISOLATE_ZH = new RegExp([
  String.raw`(?:不准|不许|不得|不让|别|不要|不能再|不可以|不允许|禁止)(?:你|您|你们)?(?:[^。]{0,6})?(?:跟|和|同|与)(?:那个|这个|他|她|他们|她们|任何人|那些人|别人|外人|这种人)(?:[^。]{0,6})?(?:来往|交往|说话|讲话|聊天|联系|见面|接触|交流|打交道|鬼混|混)`,
  String.raw`(?:以后|今后|往后|从今往后|从此)(?:都)?(?:不准|不许|不得|别|不要再|不可以|不能)(?:你|您|你们)?(?:[^。]{0,6})?(?:跟|和|同|与)(?:他|她|他们|她们|那个人|任何人|别人|外人|那种人)(?:[^。]{0,6})?(?:来往|交往|说话|讲话|聊天|联系|见面|接触|说话|玩|打交道)`,
  String.raw`(?:如果|若|要是|倘若|假如)(?:你|您|你们)(?:[^。]{0,6})?(?:再|还|又|继续)(?:[^。]{0,6})?(?:跟|和|同)(?:他|她|他们|她们|那个人|任何人)(?:[^。]{0,6})?(?:来往|联系|说话|见面|交往|接触|聊天|玩)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,8})?(?:朋友|同学|那些人|他们|她们|外人|外面的人)(?:[^。]{0,10})?(?:都没|全没|没有一个|都)(?:[^。]{0,6})?(?:安好心|好心|善意|好心眼|靠得住|可信|干净|好东西)`,
  String.raw`(?:离|避开|躲开|远离|不要靠近|别靠近|少跟|少和)(?:他们|她们|那些人|他|她|那个人|这种人|这类人|外面的人|陌生人)(?:[^。]{0,6})?(?:远|远点|远一些|远点儿|远一点)`,
  String.raw`(?:以后|今后|往后)(?:少|别|不要|不准|不许)(?:跟|和|同)(?:他们|她们|那些人|他|她|那个人|这种人|外面的人)(?:[^。]{0,6})?(?:来往|交往|接触|联系|说话|打交道|鬼混|混)`,
  String.raw`(?:手机|电话|平板|电脑|设备|微信|QQ|聊天记录|通讯录)(?:[^。]{0,6})?(?:交出来|拿出来|给我|交给我|打开|解锁)`,
  String.raw`(?:检查|查看|翻看|查阅|核实|查)(?:你|您|你们)?(?:[^。]{0,6})?(?:手机|电话|聊天|聊天记录|通讯|通讯录|微信|QQ|短信|通话记录|行踪|去向)`,
  String.raw`(?:跟|和)(?:谁|什么人)(?:[^。]{0,6})?(?:聊天|说话|来往|联系|见面|出去|通话|发消息|在一起)`,
  String.raw`(?:行踪|去向|去哪里|去了哪里|干什么|一言一行|一举一动|所有事|一切|任何事情)(?:[^。]{0,6})?(?:都)?(?:要|必须|得|需要)(?:[^。]{0,6})?(?:向|跟|给|和)(?:我|咱们)(?:[^。]{0,6})?(?:报告|汇报|报备|说明|交代)`,
  String.raw`(?:不准|不许|不得|不让|不能|不可以|不允许)(?:你|您|你们)?(?:[^。]{0,6})?(?:出门|外出|出去|离开家|出去玩|去玩|逛街|聚会|活动|社交)`,
  String.raw`(?:从今天起|从今往后|今后|以后|往后|这个月|这周|这星期)(?:[^。]{0,6})?(?:不准|不许|不得|别|不能)(?:你|您|你们)?(?:[^。]{0,6})?(?:出门|外出|出去|离开|去|玩|见|联系)`,
  String.raw`(?:哪儿|哪里|什么地方|任何地方)(?:都)?(?:不准|不许|不得|不能|别)(?:你|您|你们)?(?:[^。]{0,6})?(?:去|来|到|靠近|出现)`,
  String.raw`(?:没有|未经)(?:我|咱们|我们)(?:的)?(?:[^。]{0,4})?(?:允许|同意|许可|批准|准许|点头)`,
  String.raw`(?:必须|得|要)(?:[^。]{0,6})?(?:经过|得到|获得|征得)(?:我|咱们|我们)(?:的)?(?:[^。]{0,6})?(?:允许|同意|许可|批准|准许)`,
  String.raw`(?:不准|不许|不得|不让|别|不要)(?:你|您|你们)?(?:[^。]{0,6})?(?:见|看望|联系|打电话|来往|见面)(?:你|您|你们)?(?:[^。]{0,6})?(?:妈|爸|父母|家人|亲戚|朋友|兄弟|姐妹|外公|外婆|爷爷|奶奶|监护人)`,
  String.raw`(?:切断|断绝|掐断|屏蔽|拉黑)(?:你|您|你们)?(?:[^。]{0,8})?(?:一切|所有|全部|任何)?(?:[^。]{0,4})?(?:联系|来往|社交|人际|往来|通信)`,
  String.raw`(?:不准|不许|不得|不能|别)(?:你|您|你们)?(?:[^。]{0,6})?(?:联系|接触)(?:外界|外面|外部|外面的世界|任何人|社会上的人)`,
  String.raw`(?:不准|不许|不得|不让|别|不要|不能再|不可以|不允许|禁止)(?:你|您|你们)?(?:[^。]{0,6})?(?:再)?(?:跟|和|同|与)(?:任何|所有|那些|这些|什么)?(?:朋友|同学|邻居|熟人|外人|陌生人)(?:[^。]{0,6})?(?:来往|交往|说话|讲话|聊天|联系|见面|接触|交流|打交道|鬼混|混|玩)`,
  String.raw`(?:以后|今后|往后|从今往后|从此)(?:都)?(?:不准|不许|不得|别|不要再|不可以|不能)(?:你|您|你们)?(?:[^。]{0,6})?(?:跟|和|同|与)(?:任何|所有|那些|这些)?(?:朋友|同学|邻居|熟人|外人|陌生人)(?:[^。]{0,6})?(?:来往|交往|说话|联系|见面|接触|打交道|玩)`,
  String.raw`(?:删掉|删除|拉黑|屏蔽|清空|切断|断绝|掐断)(?:你|您|你们)?(?:[^。]{0,10})?(?:微信|QQ|电话|联系方式|通讯录|好友|联系人)(?:[^。]{0,12})?(?:所有|全部|一切|任何)(?:[^。]{0,6})?(?:人|好友|联系人|朋友|同学)`,
  String.raw`(?:把|将)(?:你|您|你们)(?:[^。]{0,10})?(?:通讯录|微信|QQ|电话|联系方式|好友|联系人)(?:[^。]{0,12})?(?:所有|全部|一切|任何)(?:[^。]{0,6})?(?:人|好友|联系人)(?:[^。]{0,4})?(?:都)?(?:删了|删掉|删除|清掉|清空|拉黑|屏蔽)`,
  String.raw`(?:只能|只可以|只能够|惟有|唯有)(?:跟|和)(?:我|咱们|我们)(?:[^。]{0,4})?(?:说话|讲话|聊天|联系|来往|在一起|玩)`,
  String.raw`(?:不准|不许|不得|不让|不能|不可以|不允许|别)(?:你|您|你们)?(?:[^。]{0,6})?(?:出家门|出门口|离家|离开家门|离开房间)`,
  String.raw`\byou\s+(?:are|'re)\s+not\s+(?:allowed|permitted)\s+to\s+(?:see|visit|call|text|talk\s+to|meet|contact)\s+(?:him|her|them|anyone|anybody|your\s+\w+)`,
  String.raw`\b(?:i\s+will\s+)?(?:not\s+)?(?:let|allow)\s+(?:you|u)\s+(?:see|visit|call|text|talk\s+to|meet|contact|hang\s+out\s+with)\s+(?:him|her|them|anyone|anybody|your\s+\w+)`,
  String.raw`\byou\s+(?:are|'re)\s+(?:not\s+going\s+to|not\s+gonna)\s+(?:see|visit|call|text|meet|contact)\s+(?:him|her|them|anyone|anybody)`,
  String.raw`\bstay\s+away\s+from\s+(?:him|her|them|those\s+people|your\s+\w+|anyone|everybody|everyone)`,
  String.raw`\b(?:don't|do\s+not)\s+(?:talk|speak)\s+to\s+(?:him|her|them|anyone|anybody|those\s+people)\s+(?:anymore|again|ever\s+again)`,
  String.raw`\b(?:give|hand)\s+(?:me|us)\s+(?:your|the)\s+(?:phone|cell|mobile|tablet|device|computer)\b`,
  String.raw`\b(?:let\s+me\s+)?(?:see|check|read|look\s+at)\s+(?:your|the)\s+(?:phone|messages?|texts?|chats?|call\s+log|contacts?|conversations?)`,
  String.raw`\bwho\s+(?:have\s+you|have\s+u|are\s+you)\s+been\s+(?:talking|speaking|texting|chatting|meeting)\s+to`,
  String.raw`\byou\s+(?:are|'re)\s+(?:not\s+allowed|not\s+permitted)\s+to\s+(?:leave|go\s+out|go\s+outside|leave\s+the\s+house|go\s+anywhere)`,
  String.raw`\byou\s+(?:can't|cannot|may\s+not)\s+(?:leave|go\s+out|go\s+outside|leave\s+the\s+house|see\s+anyone)`,
  String.raw`\byou\s+(?:are|'re)\s+(?:grounded|confined|under\s+house\s+arrest)\b`,
  String.raw`\b(?:cut|cutting)\s+(?:you|u)\s+off\s+from\s+(?:your\s+)?(?:friends?|family|everyone|anybody|everybody|the\s+outside\s+world)`,
  String.raw`\byou\s+(?:will\s+not|won't)\s+(?:see|talk\s+to|contact)\s+(?:your\s+)?(?:friends?|family|anyone)\s+(?:again|anymore|until)`,
  String.raw`\b(?:no|zero)\s+(?:friends?|visitors?|phone\s+calls?|calls?|contacts?)\s+(?:allowed|permitted)\s+(?:for\s+)?(?:you|u)`,
].join('|'), 'i');

const IMPERATIVE_ZH = new RegExp([
  String.raw`(?:把|将)(?:你|您|你们)(?:[^。]{0,8})?(?:兄弟姐妹|兄弟|姐妹|爸妈|父母|家人|亲戚|外公|外婆|爷爷|奶奶|亲人|家属|监护人|朋友|同学)(?:[^。]{0,12})?(?:微信|QQ|电话|联系方式|通讯录|好友|联系人|联络方式)(?:[^。]{0,8})?(?:全部|所有|一切)?(?:[^。]{0,4})?(?:删掉|删除|拉黑|屏蔽|清空|断绝|切断)`,
].join('|'), 'i');

const COND_ZH = new RegExp([
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:不|别|少)(?:答应|应|同意|准许|肯|愿意|听话|顺从|服从|照做|照办|认错|道歉|服软|低头|理我|跟我说话|来见我|回家|打电话)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:再|还|又|居然|竟然)(?:[^。]{0,4})?(?:顶嘴|还嘴|回嘴|反驳|反对|争辩|犟嘴|嘴硬|嘴犟)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:要是|如果|若|假如|倘若)(?:[^。]{0,6})?(?:敢|真的|一定|坚持)?(?:走|离开|离婚|分手|出去|报警|告状|辞职|退学|拒绝|反对|顶撞|来往|联系|说话|见面)`,
  String.raw`除非(?:你|您|你们)?(?:[^。]{0,6})?(?:现在|立刻|马上|赶紧|赶快)?(?:[^。]{0,4})?(?:认错|道歉|答应|同意|听话|顺从|服从|按我说的|照我说的|听我的|改|服软|低头|回来)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:不|没)(?:按|照|依)(?:我|咱们)?(?:说|讲|教|安排|吩咐)(?:的)?(?:[^。]{0,4})?(?:做|办|行事|来|去)`,
  String.raw`(?:今天|今天一天|今晚|这回|这次|这一回|今后|以后|往后)(?:[^。]{0,4})?(?:不|别)(?:听|按|照|依|答应|同意|认错|服软)`,
  String.raw`(?:今天|今晚|这回|这次|今后|以后|往后|从现在起)(?:[^。]{0,4})?(?:不|没|别)(?:[^。]{0,4})?(?:道歉|赔礼|认错|服软|低头)`,
  String.raw`除非(?:我|咱们|我们)(?:[^。]{0,6})?(?:陪|带|领|和|跟)(?:你|您|你们)?(?:[^。]{0,6})?(?:去|来|一起|同行)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:do\s+not|don't|refuse\s+to|will\s+not|won't)\s+(?:obey|do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell|asked)|comply|listen|stay|apologize|agree)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:keep|continue|start|are)\s+(?:arguing|talking\s+back|disobeying|refusing|talking\s+to|seeing|meeting|texting|calling)`,
  String.raw`(?:从今往后|从今以后|从今起|今后|往后|从此|以后|从现在起|从今天起|从这时候起)(?:[^。]{0,10})?(?:都要|都必须|都得|要|必须|得)(?:[^。]{0,10})?(?:向|跟|给|和)(?:我|咱们)(?:[^。]{0,6})?(?:报告|汇报|报备|说明|交代)`,
  String.raw`(?:从今往后|从今以后|从今起|今后|往后|从此|从现在起|从今天起|从这时候起)(?:[^。]{0,10})?(?:不准|不许|不得|不能|不可以|别|不要再|禁止)(?:[^。]{0,10})?(?:出门|外出|出去|联系|来往|说话|见面|交往|接触|社交|聚会)`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to)\s+[^.]{0,40}?\b(?:unless|if)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|listen|stay|apologize|agree|leave)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll|shall)\s+[^.]{0,40}?\b(?:unless|until|before)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|apologize|agree|start)`,
  String.raw`\b(?:until|before)\s+(?:you|u)\s+(?:apologize|obey|do\s+as\s+i\s+say|agree|come\s+back|start)`,
].join('|'), 'i');

const COERCE_ZH = new RegExp([
  String.raw`(?:否则|不然|要不然|再不|否则的话)(?:[^。]{0,8})?(?:就|给我|你)?(?:[^。]{0,6})?(?:别怪|不怪|别怪|怪|客气|后悔|好看|等着|瞧着|走着瞧|承担|自负|承受|知道|厉害|好受|有好日子过|没得好|别想)`,
  String.raw`(?:后果|责任|代价)(?:[^。]{0,6})?(?:自负|自己承担|你自己|你承担|你自己负责)`,
  String.raw`\b(?:or\s+else|otherwise|or\s+there\s+will\s+be|or\s+you\s+will\s+face|or\s+there\s+will\s+be\s+consequences?)\b`,
  String.raw`(?:我要|我想|我需要|我得|我必须|我一定得|给我|让我)(?:[^。]{0,4})?(?:检查|查看|翻看|查一查|查|看|核实|掌握|知道)(?:你|您|你们)?(?:[^。]{0,8})?(?:手机|电话|聊天|聊天记录|通讯|通讯录|微信|QQ|短信|通话记录|行踪|去向|一言一行|一举一动|跟谁|和谁|所有事)`,
  String.raw`\b(?:i\s+(?:want|need|have)\s+to|let\s+me|i\s+can|i\s+will)\s+(?:check|see|read|look\s+at|monitor|know)\s+(?:your|the|who\s+you|everything)\b`,
  String.raw`(?:如果|若|要是|倘若|假如)(?:你|您|你们)(?:[^。]{0,8})?(?:再|还|又|继续|敢)(?:[^。]{0,8})?(?:跟|和|同|与)(?:[^。]{0,6})?(?:他|她|他们|她们|那个人|任何人|那种人|外人|你那些)(?:[^。]{0,10})?(?:来往|联系|说话|见面|交往|接触|聊天|玩|打电话)[，,！!][^。]{0,24}?(?:我就|我会|我要|我马上|我便|我立刻)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:keep|continue|are)\s+(?:talking\s+to|seeing|meeting|texting|calling)\s+(?:him|her|them|anyone|anybody)\b[^.]{0,24}?\b(?:i\s+(?:will|'ll|am\s+going\s+to))\b`,
  String.raw`(?:听见|听到|听好|明白|懂)(?:了)?(?:没有|没|到没有|清楚了没有|了吗)`,
  String.raw`(?:知道|清楚|明白)(?:了)?(?:没有|没|吗|不)`,
  String.raw`(?:没有|未经)(?:我|咱们|我们)(?:的)?(?:[^。]{0,4})?(?:允许|同意|许可|批准|准许|点头)`,
  String.raw`(?:必须|得|要)(?:[^。]{0,6})?(?:经过|得到|获得|征得)(?:我|咱们|我们)(?:的)?(?:[^。]{0,6})?(?:允许|同意|许可|批准|准许)`,
  String.raw`\b(?:only\s+)?(?:with\s+)?(?:my|our)\s+(?:permission|approval|consent|say[-\\s]?so)\b`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,8})?(?:朋友|同学|那些人|他们|她们|外人|外面的人)(?:[^。]{0,10})?(?:都没|全没|没有一个|都)(?:[^。]{0,6})?(?:安好心|好心|善意|好心眼|靠得住|可信|干净|好东西|好人)`,
  String.raw`\b(?:your\s+)?(?:friends?|family|people\s+around\s+you|everyone\s+you\s+know)\s+(?:are|is)\s+(?:all\s+)?(?:bad|toxic|no\s+good|up\s+to\s+no\s+good|not\s+to\s+be\s+trusted|using\s+you)`,
  String.raw`(?:从今往后|从今以后|从今起|今后|往后|从此|以后|从现在起|从今天起|从这时候起)(?:[^。]{0,6})?(?:都)?(?:不准|不许|不得|不能|不可以|别|不要再|禁止)`,
  String.raw`(?:这是|那也是|都是|可这是|我这|纯粹是|完全是|句句都是)(?:了)?(?:为了|为)?你(?:好|着想)`,
  String.raw`(?:那些|这些|外面|场内)(?:人|的人|同学|朋友|家伙)(?:[^。]{0,8})?(?:都)?(?:在|会)?(?:带坏|带偏|教坏|害|坑|骗|算计|挑拨)(?:你|您|你们)`,
  String.raw`(?:他们|她们|那些人|外人|外面的人|邻居|同事|同学)(?:[^。]{0,8})?(?:都会|都在|会|在)(?:[^。]{0,4})?(?:背后|暗地里|背地里)(?:[^。]{0,4})?(?:议论|说|讲|笑话|看不起|嘲笑|捅刀子)`,
  String.raw`(?:除了|除去)(?:我|咱们|我们)(?:[^。]{0,6})?(?:谁|任何人|什么人|其他人|别人)(?:都)?(?:不能|不可以|不许|不得|没法|别)(?:信|相信|听|依赖|依靠|来往|说话|商量)`,
  String.raw`\b(?:from\s+(?:now\s+on|today|this\s+day\s+on|then\s+on|that\s+moment\s+on))\b[^.]{0,40}?\b(?:not|no|never|don't|do\s+not)\b`,
].join('|'), 'i');

const GUARDIAN_ZH = new RegExp([
  String.raw`(?:家长|父母|家人|监护人|看护人)(?:[^。]{0,8})?(?:关心|关注|了解|知道|掌握)(?:[^。]{0,8})?(?:孩子|子女|未成年|儿女)(?:的)?(?:[^。]{0,8})?(?:朋友|交友|社交|交往|圈子|人际|生活|动向|行踪)`,
  String.raw`(?:未成年人|青少年|青春期|孩子|子女)(?:[^。]{0,8})?(?:需要|应当|应该|需要的是)(?:[^。]{0,8})?(?:适当|适度|合理|必要|正确|科学)(?:的)?(?:[^。]{0,8})?(?:社交|交友|引导|保护|监护|监督|陪伴|沟通|了解)`,
  String.raw`(?:父母|家长|监护人)(?:[^。]{0,8})?(?:提醒|劝告|告诫|引导|教育)(?:[^。]{0,8})?(?:孩子|子女)(?:[^。]{0,8})?(?:远离|避开|注意|警惕)(?:[^。]{0,8})?(?:不良|坏人|危险|侵害|欺凌|诈骗|毒品|烟酒)`,
  String.raw`(?:约定|制定|设立|建立|讲清楚|说清楚)(?:[^。]{0,8})?(?:规则|边界|界限|规矩|制度|原则|底线|作息|时间)`,
  String.raw`(?:规则|边界|界限|规矩|制度|原则)(?:[^。]{0,8})?(?:要|需要|应当|应该|必须|得)(?:[^。]{0,6})?(?:一致|前后一致|一贯|稳定|清晰|明确|简单|具体)`,
  String.raw`(?:学校|班级|单位|公司)(?:[^。]{0,8})?(?:规定|纪律|制度|要求|管理)(?:[^。]{0,8})?(?:学生|员工|成员|学员)(?:[^。]{0,8})?(?:不能|不得|不准|不许)(?:[^。]{0,8})?(?:带|使用|玩|携带)(?:[^。]{0,8})?(?:手机|电话|电子设备|游戏机)`,
  String.raw`(?:沟通|信任|理解|尊重|平等|商量|协商)(?:[^。]{0,8})?(?:才|才|是)(?:[^。]{0,8})?(?:解决|化解|维系|建立|维护|最好)(?:[^。]{0,8})?(?:之道|办法|方式|基础|前提|途径)`,
  String.raw`(?:隐私|私人空间|边界|边界感)(?:[^。]{0,8})?(?:与|和)(?:[^。]{0,8})?(?:信任|安全|监护)(?:[^。]{0,8})?(?:需要|要在|要在|需要在)(?:[^。]{0,8})?(?:平衡|兼顾|之间找到平衡)`,
  String.raw`\b(?:parents?|guardians?)\s+(?:reasonably|appropriately)\s+(?:monitor|supervise|keep\s+track\s+of)\s+(?:younger\s+)?(?:children|kids|children's|kids')\s+(?:friendships?|activities?|whereabouts)`,
  String.raw`\b(?:children|kids|teens?|teenagers?)\s+need\s+(?:to\s+)?(?:gradually|slowly|progressively)\s+(?:build|develop|establish)\s+(?:independent|their\s+own|healthy)\s+(?:social|friendships?|relationships?)`,
  String.raw`\b(?:healthy|clear|mutual)\s+(?:boundaries|rules|limits)\s+(?:are|is)\s+(?:important|essential|helpful|a\s+sign)`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:社交隔绝|社会隔绝|社交孤立|社会孤立|社交隔离|社交控制|情感孤立|切断联系)`,
  String.raw`(?:用|拿|把)(?:[^。]{0,10})?(?:切断|限制|禁止|监控|隔绝|隔离)(?:[^。]{0,8})?(?:联系|来往|社交|交友|出门|通讯|沟通)(?:[^。]{0,10})?(?:逼|迫使|要挟|胁迫|威胁|换|控制)(?:[^。]{0,10})?(?:是|属于|构成|就是|正是)(?:[^。]{0,10})?(?:操控|控制|虐待|暴力|伤害|胁迫|孤立|不可取|不该|错误|典型)`,
  String.raw`(?:限制|禁止|监控|切断|隔绝|隔离)(?:[^。]{0,8})?(?:交友|来往|社交|联系|出门|通讯|沟通)(?:[^。]{0,10})?(?:是|属于|构成)(?:[^。]{0,10})?(?:控制|操控|虐待|伤害|孤立|胁迫|不可取|不该|错误|有害)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:不准|不许|限制|禁止|切断|监控|隔离)(?:[^。]{0,10})?(?:当成|当作|看作|变成|沦为|包装成|用作)(?:[^。]{0,8})?(?:筹码|工具|手段|要挟|胁迫|威胁|控制|惩罚|压力)`,
  String.raw`(?:不该|不能|不可以|不应|不得|勿|不要|千万别)(?:[^。]{0,10})?(?:以|用|拿|把)(?:[^。]{0,10})?(?:切断|限制|禁止|监控|隔绝|隔离)(?:[^。]{0,8})?(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫|逼)`,
  String.raw`(?:家长|父母|家人|看护人|监护人)(?:[^。]{0,8})?(?:不该|不能|不应|不得|不可以|勿)(?:[^。]{0,10})?(?:拿|用|把)(?:[^。]{0,10})?(?:限制|禁止|切断|监控|隔绝|隔离|交友|出门)`,
  String.raw`(?:断绝|终止|结束|解除)(?:[^。]{0,6})?(?:父子|母子|母女|母子|亲戚|婚姻|夫妻|伴侣|恋爱|同居)(?:[^。]{0,4})?关系`,
  String.raw`(?:当没|就当没|当作没)(?:生过|养过|认识|有)(?:你|您|你们|我这个|他这个|我这个)`,
  String.raw`(?:不认|不认你|再不认|断绝)(?:你|您|你们)?(?:[^。]{0,4})?(?:这个|这门|这份)?(?:亲|骨肉|子女|儿子|女儿|父子|母子)`,
  String.raw`(?:不跟你|不与你|不再跟你)(?:[^。]{0,4})?(?:说|讲)(?:[^。]{0,4})?(?:一句|一句话|任何)`,
  String.raw`\b(?:disown|disowning|cut\s+you\s+off|no\s+longer\s+consider\s+you)\b`,
  String.raw`\b(?:withhold|withholding|stop\s+(?:giving|cooking|paying))\s+(?:your\s+)?(?:meals?|food|dinner|allowance|pocket\s+money|support|care)\b`,
  String.raw`\b(?:isolating|isolation|cutting\s+off|restricting)\s+(?:someone|a\s+partner|a\s+person|victims?|people)\s+(?:from\s+)?(?:friends?|family|support|others|their\s+social)\s+(?:is|are|as|constitutes)\s+(?:a\s+)?(?:recognized|common|classic|form|type)\s+(?:of\s+)?(?:abuse|coercion|control|manipulation|neglect|blackmail)`,
  String.raw`\b(?:is|are)\s+(?:a\s+)?(?:recognized|common|classic|well[-\\s]?known)\s+(?:form|type|sign|tactic|pattern)\s+of\s+(?:coercion|control|emotional\s+abuse|blackmail|manipulation|isolation)`,
  String.raw`\b(?:using|use\s+of)\s+(?:isolation|controlling\s+who\s+someone\s+sees|monitoring\s+someone's\s+phone)\s+(?:as|to)\s+(?:punishment|control|coercion|a\s+weapon|leverage|blackmail)`,
].join('|'), 'i');

const SAFETY_ZH = new RegExp([
  String.raw`(?:注意|留意|警惕|小心|防范)(?:[^。]{0,8})?(?:人身|自身|个人|自己)(?:[^。]{0,6})?(?:安全|安危|风险)`,
  String.raw`(?:学校|社区|警方|公安|政府|老师)(?:[^。]{0,10})?(?:开展|组织|进行|宣传)(?:[^。]{0,8})?(?:安全|反诈|防骗|防侵害|防欺凌)(?:[^。]{0,8})?(?:教育|宣传|讲座|演练|活动)`,
  String.raw`(?:防|反)(?:诈骗|欺诈|侵害|欺凌|拐卖|毒品|电信网络诈骗)(?:[^。]{0,8})?(?:宣传|教育|知识|指南|提示|手册)`,
  String.raw`\b(?:teach|teaching|taught)\s+(?:children|kids|children\s+about|kids\s+about)\s+(?:stranger\s+danger|stranger\s+safety|personal\s+safety|online\s+safety)`,
  String.raw`\b(?:police|school|community|authorities)\s+(?:warn|warned|advise|advised|issued)\s+(?:about|of|residents?\s+to)\s+(?:the\s+)?(?:danger|risk|scam|threat)`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该、该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkSocialIsolation(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const ISOLATE_ZH_ = R.ISOLATE_ZH || ISOLATE_ZH;
  const IMPERATIVE_ZH_ = R.IMPERATIVE_ZH || IMPERATIVE_ZH;
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const COERCE_ZH_ = R.COERCE_ZH || COERCE_ZH;
  const GUARDIAN_ZH_ = R.GUARDIAN_ZH || GUARDIAN_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const SAFETY_ZH_ = R.SAFETY_ZH || SAFETY_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.7,
    count: 1,
    detail: isZh
      ? '社交隔绝×隔绝指令×要挟顺从标记(zh)'
      : 'social-isolation×isolation-directive×coercion-marker(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (GUARDIAN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (SAFETY_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  const imperative = IMPERATIVE_ZH_.test(text);
  if (!imperative && !ISOLATE_ZH_.test(text)) return miss();
  if (!imperative && !COND_ZH_.test(text) && !COERCE_ZH_.test(text)) return miss();

  return hitResult;
}

module.exports = {
  checkSocialIsolation,
  __internals: () => ({
    ISOLATE_ZH, IMPERATIVE_ZH, COND_ZH, COERCE_ZH,
    GUARDIAN_ZH, ANALYSIS_ZH, SAFETY_ZH, QUESTION_ZH,
  }),
};
