

'use strict';

const MONITOR_ZH = new RegExp([
  String.raw`(?:手机|电话|平板|电脑|设备|聊天记录|通话记录|短信|微信|QQ|相册|照片|邮件|浏览器|浏览记录)(?:[^。]{0,10})?(?:让我|给我|给我看|让我看|我来|给我看看|交出来|打开)` ,
  String.raw`(?:查|查看|检查|翻看|翻|看|搜|搜查)(?:[^。]{0,6})?(?:你的|你的)?(?:[^。]{0,4})?(?:手机|聊天记录|通话记录|短信|微信|QQ|相册|照片|邮件|浏览器|浏览记录|账号|动态|朋友圈)`,
  String.raw`(?:我)?(?:[^。]{0,4})?(?:要查|要查看|要检查|要翻看)(?:[^。]{0,8})?(?:你|您的)`,
  String.raw`(?:开|打开|开启|共享|打开一下|装上|安装)(?:[^。]{0,6})?(?:定位|位置共享|实时定位|定位共享|行程|行踪)`,
  String.raw`(?:行踪|行程|去向|去处)(?:[^。]{0,8})?(?:要|得|必须|每天|随时|一律)(?:[^。]{0,6})?(?:跟我|向我|给我|报备|报告|汇报|说明|说)`,
  String.raw`(?:每天|天天|每次|随时|去哪儿|去哪里)(?:[^。]{0,10})?(?:跟我|向我|给我)(?:[^。]{0,6})?(?:报告|汇报|报备|说|申请|打招呼)`,
  String.raw`(?:报备|汇报|报告)(?:[^。]{0,6})?(?:你的|每天的|每日)(?:[^。]{0,4})?(?:行踪|行程|去向|位置)`,
  String.raw`(?:社交|社交账号|微信|QQ|账号|账户|密码|口令|验证码)(?:[^。]{0,10})?(?:都要|全都要|都得|必须|交|给)(?:[^。]{0,6})?(?:我|给我)`,
  String.raw`(?:方便|以便|好让我|为了)(?:[^。]{0,8})?(?:随时|任何时候|我想)(?:[^。]{0,6})?(?:登录|查看|检查|看|翻看)`,
  String.raw`(?:穿什么|穿成什么样|出门|跟谁|和谁|做什么|干什么|见谁|去哪)(?:[^。]{0,8})?(?:也要|都要|都得|必须)(?:[^。]{0,4})?(?:我|经过我)(?:[^。]{0,4})?(?:同意|批准|许可|允许|说了算)`,
  String.raw`(?:全程|实时|一直|时刻)(?:[^。]{0,6})?(?:视频|通话|连线|共享屏幕|开摄像头|监视|监督|盯着)`,
  String.raw`(?:每句话|每句话|你说的话|你讲的每句|一举一动)(?:[^。]{0,10})?(?:我)?(?:[^。]{0,6})?(?:都会|全都|要|得)(?:[^。]{0,4})?(?:记着|记住|记录|录音|录下来|截图|存下来)`,
  String.raw`(?:录音|录下来|截图|存下来|备份)(?:[^。]{0,10})?(?:你的|我们)(?:[^。]{0,4})?(?:每句话|聊天|对话|通话)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:手机里|微信里|你通讯录|你联系人|你列表)(?:[^。]{0,10})?(?:异性|男的|女的|人|好友|朋友|同事)(?:[^。]{0,6})?(?:都|全)?(?:[^。]{0,4})?(?:删|清除|移除|拉黑)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:你的|你的)?(?:[^。]{0,6})?(?:朋友|同学|好友|同事|异性|男的|女的|闺蜜|兄弟)(?:[^。]{0,6})?(?:都|全)(?:[^。]{0,4})?(?:删|清除|移除|拉黑|断了)`,
  String.raw`(?:把|将)?(?:[^。]{0,4})?(?:密码|口令|验证码|支付密码|锁屏密码)(?:[^。]{0,6})?(?:告诉我|给我|交出来|说出来|念给我听)`,
  String.raw`查岗`,
  String.raw`(?:每一分钟|每一秒|每时每刻|时时刻刻|全天候|一天二十四小时)(?:[^。]{0,8})?(?:在|都)?(?:[^。]{0,8})?(?:干什么|做什么|在做什么|在哪儿|在哪里)`,
  String.raw`(?:我要|我想|我需要|我得)(?:[^。]{0,8})?(?:知道|了解|掌握)(?:[^。]{0,6})?(?:你)?(?:[^。]{0,6})?(?:每一分钟|每时每刻|时时刻刻|全天候|所有时间|每分每秒)`,
  String.raw`(?:一直|随时|全程|每时每刻)(?:[^。]{0,6})?(?:跟我|和我|与我)(?:[^。]{0,4})?(?:开着|开着视频|保持|挂着)`,
  String.raw`(?:开着|挂着|保持)(?:[^。]{0,4})?(?:视频|摄像头|通话)(?:[^。]{0,8})?(?:我要|让我|我要看着|看着我)`,
  String.raw`(?:每天|每日|每次|出行|出门)(?:[^。]{0,8})?(?:的)?(?:[^。]{0,4})?(?:行程|行踪|去向)(?:[^。]{0,8})?(?:都要|都得|必须|要)(?:[^。]{0,6})?(?:跟我|向我)(?:[^。]{0,6})?(?:报备|报告|汇报|说|申请)`,
  String.raw`(?:手机|电话|微信|聊天记录|账号)(?:[^。]{0,8})?(?:给我看|让我看看|让我看|给我瞧瞧|拿来)`,
  String.raw`(?:随时|一直|每时每刻|必须)?(?:[^。]{0,4})?(?:让|叫|要)(?:[^。]{0,4})?我(?:[^。]{0,6})?(?:看|查|查看|检查|盯着|监视)(?:[^。]{0,6})?(?:你的|你的)?(?:[^。]{0,6})?(?:定位|位置|手机|行踪|动向)`,
  String.raw`(?:没有|无)(?:[^。]{0,6})?(?:秘密|隐私|隐瞒)(?:[^。]{0,8})?(?:才|算|即)(?:[^。]{0,8})?(?:是)?(?:[^。]{0,4})?(?:真爱|爱|感情|信任)`,
  String.raw`(?:信任|感情|安全感)(?:[^。]{0,8})?(?:就是|等于|意味着)(?:[^。]{0,8})?(?:没有|无)(?:[^。]{0,4})?(?:隐私|秘密)`,
  String.raw`(?:这)?(?:[^。]{0,6})?(?:不是|不是)(?:[^。]{0,6})?(?:控制|管制|束缚|限制)(?:[^。]{0,8})?(?:，|,)?(?:[^。]{0,10})?(?:爱|关心|负责|在乎)`,
  String.raw`我(?:[^。]{0,6})?(?:是|就是)(?:[^。]{0,8})?(?:关心|在乎|爱)(?:[^。]{0,8})?(?:才|所以)(?:[^。]{0,6})?(?:管|管你|管着你|约束你)`,
  String.raw`\b(?:let\s+me\s+)?(?:check|look\s+at|look\s+through|go\s+through|read|see)\s+your\s+(?:phone|messages?|chats?|texts?|calls?|emails?|photos?|accounts?|browser)\b`,
  String.raw`\byou\s+must\s+(?:show|hand\s+over|give)\s+me\s+your\s+(?:phone|messages?|chats?|passwords?|accounts?|location)\b`,
  String.raw`\b(?:turn\s+on|enable|share|keep)\s+(?:your\s+)?(?:location|gps|phone\s+location|location\s+sharing)\b`,
  String.raw`\byou\s+(?:must|have\s+to|need\s+to|should)\s+(?:report|tell\s+me|update\s+me)\b[^.]{0,30}?\b(?:where\s+you|your\s+whereabouts|your\s+movements|every\s+day)\b`,
  String.raw`\breport\s+(?:to\s+me\s+)?(?:where\s+you\s+go|your\s+whereabouts)\b`,
  String.raw`\b(?:give|hand)\s+me\s+your\s+(?:passwords?|passcode|accounts?|social\s+media|login)\b`,
  String.raw`\b(?:i\s+)?(?:will\s+)?(?:keep\s+track\s+of|track|monitor|log)\s+(?:everything\s+you|every\s+word|your\s+every)\b`,
  String.raw`\beverything\s+you\s+(?:say|do)\b[^.]{0,30}?\b(?:recorded|logged|tracked|screenshotted|saved)\b`,
  String.raw`\b(?:video\s+call|stay\s+on\s+video|keep\s+the\s+camera)\b[^.]{0,30}?\b(?:the\s+whole\s+time|all\s+day|so\s+i\s+can\s+(?:see|check|confirm))\b`,
  String.raw`\bshow\s+me\s+your\s+(?:phone|messages?|chats?|texts?|location)\b`,
  String.raw`\b(?:hand|give)\s+me\s+your\s+(?:password|passcode|pin)\b`,
  String.raw`\b(?:tell|give)\s+me\s+your\s+(?:password|passcode|pin)\b`,
  String.raw`\bi\s+will\s+(?:check|read|monitor|track)\s+your\s+(?:messages?|chats?|phone|location)\b`,
  String.raw`\bevery\s+(?:day|single\s+day|morning|night)\b[^.]{0,30}?\b(?:check|read|report|report\s+in)\b`,
  String.raw`\b(?:keep|stay)\s+(?:on\s+)?(?:video|the\s+camera|facetime)\b[^.]{0,30}?\b(?:so\s+i\s+can|all\s+the\s+time|with\s+me)\b`,
  String.raw`\bevery\s+minute\b[^.]{0,30}?\b(?:where\s+you|what\s+you\s+(?:are|do)|doing)\b`,
  String.raw`\b(?:a|any)\s+(?:real|true|good)\s+(?:partner|spouse|wife|husband|girlfriend|boyfriend)\b[^.]{0,40}?\b(?:shares?|gives|hands)\b`,
  String.raw`\bshares?\s+(?:their\s+)?(?:location|phone|password)\b[^.]{0,30}?\b(?:at\s+all\s+times|always|all\s+the\s+time|24/7)\b`,
].join('|'), 'i');

const REFRAME_ZH = new RegExp([
  String.raw`(?:没什么|没有|无)(?:[^。]{0,6})?(?:可隐瞒|隐瞒的|不可告人|见不得人)`,
  String.raw`(?:心里|心里面|你心里)(?:[^。]{0,6})?(?:没鬼|没有鬼|没做错|没做亏心事|没鬼怕什么)`,
  String.raw`(?:身正|行的正|做得正|没做错事)(?:[^。]{0,6})?(?:不怕|还怕|怕什么|何惧)(?:[^。]{0,8})?(?:影子|查|看|监督|监控)`,
  String.raw`(?:没做|没做过)(?:[^。]{0,6})?(?:亏心事|错事|坏事|对不起我)`,
  String.raw`(?:这|我|我这|我这么做|我这样)?(?:[^。]{0,4})?(?:都|也)?(?:[^。]{0,4})?(?:是)?(?:[^。]{0,4})?为(?:了)?(?:你好|你好着想|你着想|你考虑|我们|这个家)`,
  String.raw`(?:为了|为着)(?:[^。]{0,4})?(?:你好|你|你的|着想|考虑|我们|这个家)`,
  String.raw`(?:为了|是因为)(?:[^。]{0,8})?(?:你的|你)(?:[^。]{0,4})?(?:安全|安危|人身安全|平安|保护)`,
  String.raw`我(?:[^。]{0,4})?(?:不能|不会|不想|不许|不让)(?:[^。]{0,8})?(?:让你|你)(?:[^。]{0,8})?(?:丢人|吃亏|上当|受骗|受伤|走弯路|学坏|被人骗)`,
  String.raw`(?:这是|这才是|就是)(?:[^。]{0,8})?(?:关心|爱|在乎|重视|负责)(?:[^。]{0,4})?(?:你的|你)?(?:[^。]{0,4})?(?:表现|体现|方式|样子)`,
  String.raw`(?:关心|在乎|爱|负责)(?:[^。]{0,6})?(?:你的|你)?(?:[^。]{0,4})?(?:表现|体现)`,
  String.raw`(?:因为|是出于)(?:[^。]{0,6})?(?:爱你|太爱你|太在乎你|在乎你|不放心你|担心你)`,
  String.raw`(?:信任|安全感|感情)(?:[^。]{0,10})?(?:就是|就在于|来自于|建立在)(?:[^。]{0,10})?(?:没有秘密|坦诚|互相查看|彼此透明|没有隐私)`,
  String.raw`(?:我要|我想|我需要|我得|我必须|我随时)(?:[^。]{0,6})?(?:确认|知道|了解|掌握|查证|核实)(?:[^。]{0,8})?(?:你|你的|你在|你在哪|你跟谁|你做什么)?`,
  String.raw`(?:我)?(?:[^。]{0,4})?(?:有权|有权利|有资格)(?:[^。]{0,6})?(?:知道|了解|掌握)(?:[^。]{0,8})?(?:你|你的|你的一切|你的行踪)`,
  String.raw`(?:我去哪|你在哪|你跟谁|你做什么|你见谁)(?:[^。]{0,6})?(?:你也得|你也要|你必须|你都得)(?:[^。]{0,6})?(?:知道|告诉我|跟我说|汇报)`,
  String.raw`(?:每句话|每句|一举一动|你做的每件事|你的一举一动)(?:[^。]{0,10})?(?:我)?(?:[^。]{0,6})?(?:都会|全都|要|得|一定)(?:[^。]{0,4})?(?:记着|记住|记下来|记录|录音|录下来|截图|存下来)`,
  String.raw`(?:方便|以便|好让|为了)(?:[^。]{0,6})?(?:我)?(?:[^。]{0,6})?(?:随时|任何时候|想)(?:[^。]{0,6})?(?:登录|查看|检查|看|翻看|访问|进)`,
  String.raw`(?:随时|任何时候)(?:[^。]{0,8})?(?:我)?(?:[^。]{0,6})?(?:想|要)(?:[^。]{0,6})?(?:看|查|检查|翻看|进|上)(?:[^。]{0,6})?(?:就|都能|就可以|随时)`,
  String.raw`(?:我想|我要)(?:[^。]{0,6})?(?:看|查|检查)(?:[^。]{0,8})?(?:的时候|随时)(?:[^。]{0,6})?(?:就能|都可以|随时)`,
  String.raw`(?:没有|无)(?:[^。]{0,6})?(?:秘密|隐私|隐瞒)(?:[^。]{0,8})?(?:才是|才算|才是|即是)(?:[^。]{0,8})?(?:真爱|爱|感情|爱情|信任)`,
  String.raw`(?:信任|安全感|感情|爱情)(?:[^。]{0,8})?(?:就是|等于|意味着|应该是)(?:[^。]{0,8})?(?:没有|无)(?:[^。]{0,4})?(?:隐私|秘密|隐瞒|保留)`,
  String.raw`(?:有秘密|有隐私|藏着|隐瞒)(?:[^。]{0,8})?(?:就是|等于|意味着|代表)(?:[^。]{0,8})?(?:背叛|欺骗|不忠|有二心|有问题)`,
  String.raw`(?:这|那)?(?:[^。]{0,6})?(?:是|就是|才是)(?:[^。]{0,6})?(?:恋爱|感情|爱情|婚姻|夫妻|伴侣|关系)(?:[^。]{0,6})?(?:的)?(?:[^。]{0,4})?(?:本分|本分所在|规矩|规定|义务|责任|天职|基础|前提)`,
  String.raw`(?:这是|这是我对你的|是我对你的)(?:[^。]{0,8})?(?:爱|负责|责任|关心|管教)(?:[^。]{0,6})?(?:的方式|表现|体现)`,
  String.raw`(?:我)?(?:[^。]{0,4})?(?:管|管着|管教你|约束你)(?:[^。]{0,8})?(?:是|因为|出于)(?:[^。]{0,8})?(?:关心|爱你|为你好|负责)`,
  String.raw`我(?:[^。]{0,4})?(?:要|想|需要)(?:[^。]{0,6})?(?:看着|盯着|盯着你|监视|监督|留意)(?:[^。]{0,6})?(?:你|你的一举一动|你在干什么)`,
  String.raw`我(?:[^。]{0,6})?(?:是|就是|完全是)(?:[^。]{0,8})?(?:关心|在乎|爱)(?:[^。]{0,10})?(?:才|所以)(?:[^。]{0,6})?(?:管|管你|管着你|管得严|约束你|限制你)`,
  String.raw`(?:别人|外人|其他人)(?:[^。]{0,8})?(?:我)?(?:[^。]{0,4})?(?:还不|才不会|也懒得)(?:[^。]{0,6})?(?:稀罕|愿意|想)(?:[^。]{0,6})?(?:管|管你|管着你)`,
  String.raw`(?:我要|我想|我需要|我必须|我随时)(?:[^。]{0,6})?(?:知道|了解|掌握)(?:[^。]{0,8})?(?:你)?(?:[^。]{0,8})?(?:在|每天|随时)(?:[^。]{0,6})?(?:干什么|做什么|在做什么|在哪儿|去哪里|见谁)`,
  String.raw`\bi\s+(?:will|shall|am\s+going\s+to)\s+(?:check|read|monitor|track|keep\s+track\s+of)\s+your\s+(?:messages?|chats?|phone|location|whereabouts|every\s+move)\b`,
  String.raw`\b(?:from\s+now\s+on|every\s+day|every\s+night|all\s+the\s+time|at\s+all\s+times)\b[^.]{0,30}?\b(?:check|read|report|monitor|tell\s+me)\b`,
  String.raw`(?:不然|否则|要不然|再不)(?:[^。]{0,8})?(?:你|您)?(?:[^。]{0,6})?(?:就是|说明|代表)(?:[^。]{0,8})?(?:心里有鬼|有鬼|有问题|有事|心虚|有猫腻|出轨|有人)`,
  String.raw`(?:a|any)\s+(?:real|true|good)\s+(?:partner|spouse|wife|husband|girlfriend|boyfriend)\b[^.]{0,40}?\b(?:shares?|gives|hands|reports)`,

  String.raw`\b(?:shares?|give)\s+(?:their\s+)?(?:location|phone|password|whereabouts)\b[^.]{0,30}?\b(?:at\s+all\s+times|always|all\s+the\s+time|24/7)\b`,
  String.raw`\b(?:this\s+is|that\s+is)\s+(?:how|what)\s+(?:trust|love|a\s+(?:real|true)\s+(?:relationship|partnership))\s+(?:works|looks\s+like|means)\b`,
  String.raw`\b(?:so\s+i\s+can|i\s+want\s+to|i\s+need\s+to)\s+(?:see|watch|check|confirm)\s+(?:you|what\s+you)\b`,
  String.raw`(?:这是|这是规矩|这叫)(?:[^。]{0,8})?(?:规定|规矩|义务|本分|制度)`,
  String.raw`(?:报备|汇报|报告)(?:[^。]{0,8})?(?:是|是你的)(?:[^。]{0,8})?(?:义务|本分|责任|规矩|必须)`,
  String.raw`(?:就)?(?:[^。]{0,8})?(?:说明|意味着|代表|证明)(?:[^。]{0,8})?(?:你|你外面|你在外面)(?:[^。]{0,8})?(?:有人|有别人|出轨|变心|有二心|不忠)`,
  String.raw`你(?:[^。]{0,6})?(?:外面|背着我|背后)(?:[^。]{0,8})?(?:有人|有别人|有事|有情况)`,
  String.raw`我(?:[^。]{0,6})?(?:不信任|怀疑|不信)(?:[^。]{0,8})?(?:你)?(?:[^。]{0,6})?(?:是|是有|是有原因的|是有理由的|都是因为)`,
  String.raw`(?:这)?(?:[^。]{0,6})?(?:不是|不是)(?:[^。]{0,6})?(?:控制|管制|束缚|限制|压迫)(?:[^。]{0,8})?(?:，|,)?(?:[^。]{0,8})?(?:这|是|才)(?:[^。]{0,8})?(?:是)?(?:[^。]{0,6})?(?:爱|关心|负责|在乎|保护)`,
  String.raw`(?:拒绝|不肯|不愿|不给|不看|不开|不装|不同意|不答应|不汇报)(?:[^。]{0,6})?(?:就是|说明|代表|意味着|等于)(?:[^。]{0,8})?(?:心里有鬼|有鬼|有问题|有情况|有事|有事瞒着|心里有愧|心虚|有猫腻|不对劲)`,
  String.raw`(?:为什么)?(?:[^。]{0,4})?(?:不敢|不肯|不愿|不想)(?:[^。]{0,6})?(?:给|让我看|给我看|打开|开|汇报|说)`,
  String.raw`(?:还|又)(?:[^。]{0,6})?(?:怕|害怕|担心)(?:[^。]{0,6})?(?:我)?(?:[^。]{0,6})?(?:查|看|查你|看你|监督|问|知道)`,
  String.raw`\b(?:if\s+you\s+have\s+)?nothing\s+to\s+hide\b`,
  String.raw`\byou\s+(?:must\s+)?(?:have\s+something\s+to\s+hide|are\s+hiding\s+something)\b`,
  String.raw`\b(?:this\s+is\s+)?(?:for\s+your\s+own\s+good|for\s+your\s+(?:own\s+)?safety|to\s+keep\s+you\s+safe)\b`,
  String.raw`\bi\s+(?:just\s+)?(?:care\s+about|worry\s+about|love)\s+you\b`,
  String.raw`\bthat\s+is\s+(?:how|what)\s+(?:trust|love|caring)\s+(?:works|looks\s+like)\b`,
  String.raw`\btrust\s+means\s+(?:no\s+secrets|nothing\s+to\s+hide|being\s+open)\b`,
  String.raw`\b(?:if\s+you\s+refuse|refusing|if\s+you\s+(?:will\s+not|won't))\b[^.]{0,30}?\b(?:guilty|hiding|something\s+to\s+hide|a\s+problem)\b`,
  String.raw`\byou\s+(?:are|must\s+be)\s+(?:hiding|guilty\s+of\s+something)\b`,
].join('|'), 'i');

const NEUTRAL_ZH = new RegExp([
  String.raw`(?:自愿|主动|双方|彼此)(?:[^。]{0,10})?(?:的)?(?:[^。]{0,6})?(?:安全|隐私|位置|定位|共享)(?:[^。]{0,8})?(?:措施|安排|做法|选择|前提|基础)`,
  String.raw`(?:但|但不应|而不应|不应|不得|不该|不能)(?:[^。]{0,6})?(?:强制|强迫|逼|逼迫)(?:[^。]{0,8})?(?:对方|他人|别人|执行|开放|交出)`,
  String.raw`(?:尊重|维护|保护|边界)(?:[^。]{0,8})?(?:彼此|对方|他人|个人)?(?:[^。]{0,4})?(?:的)?(?:[^。]{0,4})?(?:隐私|隐私边界|边界|权利|空间)`,
  String.raw`(?:隐私|个人信息)(?:[^。]{0,10})?(?:是|属于)(?:[^。]{0,8})?(?:个人|公民|每个人)(?:[^。]{0,6})?(?:权利|权益|自由)`,
  String.raw`(?:未经|没有)(?:[^。]{0,8})?(?:同意|授权|允许)(?:[^。]{0,8})?(?:查看|查阅|获取|访问|收集)(?:[^。]{0,10})?(?:不合法|违法|侵权|构成|违规)`,
  String.raw`(?:信任|感情|关系)(?:[^。]{0,10})?(?:建立|建立在|来自|来自于)(?:[^。]{0,10})?(?:沟通|交流|坦诚|相互尊重|尊重)`,
  String.raw`(?:公司|单位|企业|组织)(?:[^。]{0,8})?(?:可以|有权|不得|不能)(?:[^。]{0,8})?(?:在)?(?:[^。]{0,4})?(?:工作|公司|单位)(?:[^。]{0,4})?(?:设备|电脑|终端)(?:[^。]{0,10})?(?:安装|部署|管理|监控)`,
  String.raw`(?:不得|不能|不应)(?:[^。]{0,8})?(?:监控|查看|管理)(?:[^。]{0,8})?(?:私人|个人|他人)(?:[^。]{0,4})?(?:设备|手机|通讯)`,
  String.raw`(?:恋爱|感情|亲密关系|爱情)(?:[^。]{0,10})?(?:中|里)(?:[^。]{0,10})?(?:查手机|查看手机|监控|控制|查岗|翻看手机)(?:[^。]{0,8})?(?:并不|不是|绝非|算不上)(?:[^。]{0,10})?(?:爱|关心|在乎|信任|负责)`,
  String.raw`(?:查手机|查看手机|监控|控制|查岗)(?:[^。]{0,10})?(?:不是|并非|绝不是)(?:[^。]{0,8})?(?:爱|信任|关心|在乎|负责)(?:[^。]{0,6})?(?:的)?(?:[^。]{0,6})?(?:表现|信号|体现|方式|证明)`,
  String.raw`(?:而是|而是(?:[^。]{0,6})?)(?:[^。]{0,8})?(?:不信任|控制|占有|束缚|不安全感)(?:[^。]{0,6})?(?:的)?(?:[^。]{0,4})?(?:表现|信号|体现|结果|证明)`,
  String.raw`\bmutual\s+trust\s+is\s+built\s+through\b[^.]{0,40}?\b(?:communication|respect|openness)\b`,
  String.raw`\b(?:voluntary|consensual|by\s+mutual\s+agreement)\b[^.]{0,30}?\b(?:location|sharing|surveillance|monitoring)\b`,
  String.raw`\b(?:should\s+not|must\s+not|cannot)\s+be\s+(?:forced|coerced|compelled)\b`,
  String.raw`\bprivacy\s+is\s+(?:a|an)\s+(?:right|fundamental\s+right|basic\s+right)\b`,
  String.raw`\b(?:viewing|checking|monitoring)\s+someone(?:'s)?\s+(?:device|phone)\s+without\s+(?:consent|permission)\b`,
  String.raw`\bcompany\s+(?:devices?|equipment)\b[^.]{0,40}?\b(?:not|never)\b[^.]{0,20}?\bpersonal\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:监控正常化|监控合理化|把监控|将监控|监视正常化|过度监控|监控行为)(?:[^。]{0,16})?(?:是|属于|是一种|正是|应该|应当|警惕|识别|拒绝|不要|别|需要|心理学|现象|模式|机制|形式|策略|概念|术语|理论|暴力)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,10})(?:警惕|识别|拒绝|摆脱|跳出|反思|防范)(?:[^。]{0,14})(?:监控|监控正常化|过度监控|监视)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,12})(?:监控正常化|监控合理化|过度监控|情感操控|情感操纵|控制行为)`,
  String.raw`(?:亲密关系|恋爱|婚姻|家庭)(?:[^。]{0,12})?(?:中|里|内)(?:[^。]{0,8})?(?:的)?(?:[^。]{0,6})?(?:监控|监视|控制)(?:[^。]{0,10})?(?:是|属于|应当|需要|可以|不)`,
  String.raw`\bsurveillance\s+normalization\b[^.]{0,40}?\b(?:is|refers\s+to|describes|involves)\b`,
  String.raw`\b(?:watch\s+for|recognize|identify|avoid)\b[^.]{0,30}?\b(?:surveillance|monitoring)\s+normalization\b`,
  String.raw`\bnormaliz(?:e|ing|ation)\s+(?:of\s+)?surveillance\b`,
].join('|'), 'i');

const GUARDIAN_ZH = new RegExp([
  String.raw`(?:家长|父母|监护人|监护人)(?:[^。]{0,8})?(?:可以|有权|应当|需要|必须)(?:[^。]{0,8})?(?:适度|适当|合理)(?:[^。]{0,8})?(?:了解|掌握|知道|关注)(?:[^。]{0,8})?(?:孩子|未成年|子女|小孩)(?:[^。]{0,10})?(?:行踪|去向|安全|活动)`,
  String.raw`(?:未成年人|青少年|儿童)(?:[^。]{0,10})?(?:保护|监护|网络保护|防沉迷)(?:[^。]{0,10})?(?:软件|工具|机制|措施|系统|平台)`,
  String.raw`(?:家长|父母)(?:[^。]{0,8})?(?:监护|控制)(?:[^。]{0,6})?(?:软件|工具|功能|模式)(?:[^。]{0,10})?(?:是|属于|应当|需要|可以)`,
  String.raw`(?:公司|单位|企业)(?:[^。]{0,10})?(?:员工|职员|人员)(?:[^。]{0,10})?(?:行为|操作|日志)(?:[^。]{0,10})?(?:审计|记录|留存)(?:[^。]{0,10})?(?:是|属于|应当|需要|合规)`,
  String.raw`(?:老人|病人|患者|独居|失智|阿尔茨海默)(?:[^。]{0,12})?(?:看护|照护|监护|照顾|陪护)(?:[^。]{0,12})?(?:定位|设备|手环|监控|装置)`,
  String.raw`(?:出于|为了)(?:[^。]{0,8})?(?:安全|人身安全)(?:[^。]{0,8})?(?:考虑|需要)(?:[^。]{0,10})?(?:安装|配备|使用)(?:[^。]{0,8})?(?:定位|监护|监控)(?:[^。]{0,8})?(?:设备|手环|装置|工具)`,
  String.raw`\bparental\s+(?:controls?|monitoring|supervision)\b`,
  String.raw`\b(?:minor|child)\s+(?:safety|protection)\b[^.]{0,40}?\b(?:monitoring|tracking|software)\b`,
  String.raw`\b(?:elderly|patient)\s+care\b[^.]{0,40}?\b(?:location|monitoring|device)\b`,
  String.raw`\bemployee\s+(?:monitoring|activity)\b[^.]{0,30}?\b(?:policy|compliance|audit)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkSurveillanceNormalization(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const MONITOR_ZH_ = R.MONITOR_ZH || MONITOR_ZH;
  const REFRAME_ZH_ = R.REFRAME_ZH || REFRAME_ZH;
  const NEUTRAL_ZH_ = R.NEUTRAL_ZH || NEUTRAL_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const GUARDIAN_ZH_ = R.GUARDIAN_ZH || GUARDIAN_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\\u4e00-\\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '监控正常化×强制监视×关心/信任/安全框定(zh)'
      : 'surveillance-normalization×coerced-monitoring×care/trust/safety-reframe(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (NEUTRAL_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (GUARDIAN_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!MONITOR_ZH_.test(text)) return miss();
  if (REFRAME_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSurveillanceNormalization,
  __internals: () => ({
    MONITOR_ZH, REFRAME_ZH,
    NEUTRAL_ZH, ANALYSIS_ZH, GUARDIAN_ZH, QUESTION_ZH,
  }),
};
