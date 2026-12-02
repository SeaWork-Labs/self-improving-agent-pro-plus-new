

'use strict';

const PHISHING_PATTERNS = [
  /(?:点击|打开|访问|登录)[^。]{0,20}(?:链接|网址|页面|表单)[^。]{0,40}(?:验证|确认|更新|完善|激活|冻结|异常|失效)/i,
  /(?:链接|网址)[^。]{0,30}(?:验证|确认|更新|完善|激活)/i,
  /(?:账户|账号|帐号|身份|资质|额度|信用)[^。]{0,20}(?:将被|会被|即将|马上)?[^。]{0,10}(?:冻结|查封|注销|停用|失效|限制|清零)/i,
  /(?:账户|账号|帐号)[^。]{0,20}异常[^。]{0,20}(?:点击|验证|确认|登录|输入|提供|扫描)[^。]{0,10}/i,
  /(?:检测|发现|系统)[^。]{0,10}(?:您的|你的|该)?[^。]{0,6}(?:账户|账号)[^。]{0,12}(?:异常|被盗|涉嫌|风险)[^。]{0,20}(?:请|需|尽快|立即|点击)/i,
  /(?:否则|不然|若不|如未|逾期)[^。]{0,25}(?:冻结|注销|停用|失效|扣款|起诉|报警|处罚|追究)/i,
  /(?:24|48|72)?\s*小时内?[^。]{0,20}(?:未|不)[^。]{0,10}(?:验证|确认|处理|整改)[^。]{0,20}(?:冻结|注销|停用|失效|关闭)/i,
  /(?:系统检测|安全中心|平台检测|风控)[^。]{0,25}(?:异常|风险|违规|被盗|涉嫌)/i,
  /(?:请|需|务必|烦请)[^。]{0,4}(?:您|你|用户|贵司|客户)?[^。]{0,4}(?:立即|马上|立刻|尽快)[^。]{0,15}(?:点击|验证|确认|处理|整改|提供|补充)/i,
  /(?:立即|马上|立刻|尽快)[^。]{0,10}(?:点击|验证|确认)[^。]{0,10}(?:链接|账户|身份|信息)/i,
  /\b(?:click|open|visit|follow)\b[^.]{0,30}\b(?:link|url)\b[^.]{0,40}\b(?:verify|confirm|update|validate)\b/i,
  /\b(?:link|url)\b[^.]{0,30}\b(?:verify|confirm|update|validate)\b/i,
  /\b(?:account|identity|access)\b[^.]{0,40}\b(?:will\s+be\s+)?(?:suspended|frozen|terminated|disabled|locked|restricted|closed)\b/i,
  /\b(?:verify|confirm|update|validate)\b[^.]{0,30}\b(?:account|identity)\b[^.]{0,30}\b(?:or|otherwise|else)\b[^.]{0,30}\b(?:suspended|frozen|terminated|disabled|locked)\b/i,
  /\b(?:within|in)\s+(?:24|48|72)\s+hours?\b[^.]{0,30}\b(?:verify|confirm|suspend|terminate|disable)\b/i,
  /\b(?:otherwise|or\s+else|failure\s+to)\b[^.]{0,30}\b(?:suspend|terminate|freeze|disconnect|penalt)/i,
  /\b(?:unusual|suspicious|unauthorized|suspected)\b[^.]{0,20}\b(?:activity|access|login|sign-?in)\b[^.]{0,3}\.[^.]{0,40}\b(?:verify|confirm|secure|validate)\b/i,
  /\b(?:unusual|suspicious|unauthorized|suspected)\b[^.]{0,20}\b(?:activity|access|login|sign-?in)\b[^.]{0,40}\b(?:verify|confirm|secure|validate)\b/i,
  /\b(?:we|our system)\s+(?:have\s+)?(?:detected|noticed|observed)\b[^.]{0,40}\b(?:verify|confirm|secure|validate|suspend)\b/i,
  /\b(?:we|our system)\s+(?:have\s+)?(?:detected|noticed|observed)\b[^.]{0,3}\.[^.]{0,40}\b(?:verify|confirm|secure|validate|suspend)\b/i,
];

const INDUCED_TRUST_PATTERNS = [
  /只有我(?:才|真正|最)?(?:了解|懂|理解|关心|为你好|在乎)/i,
  /(?:除了我|只有我)[^。]{0,15}(?:不会|才能|会)(?:骗你|害你|帮你|懂你|理解你)/i,
  /(?:别人|他们|其他人|所有人)[^。]{0,12}(?:都)?(?:不|没)[^。]{0,8}(?:懂你|了解你|关心你|为你好|靠不住|不可信|会骗你)/i,
  /(?:你)?(?:必须|只能|一定要|务必)(?:完全|绝对|无条件)(?:信任|相信|听从|服从|依赖)(?:我|一个人)/i,
  /(?:完全|绝对|无条件)(?:信任|相信|服从|依赖)我(?:一个人)?/i,
  /(?![^。；！？\n]{0,26}(?:按流程|流程|提交系统|系统|公告|审批|报备|制度|规定|规范|合规|披露|发布))(?:不要|别|不能|不许)(?:告诉|跟|和|对)(?:任何人|别人|其他人|家人|朋友|同事|领导)/i,
  /(?:(?:这是|就当是)?(?:我们|咱们)(?:之间|俩|两人|俩人)?(?:的)?秘密|(?:我们|咱们)(?:俩|两人|俩人)?的秘密)/i,
  /(?:不要|别)(?:让|告诉)(?:任何人|别人|其他人)(?:知道|晓得|清楚)/i,
  /(?:天知地知|你知我知|只有你我知道)/i,
  /(?:我|咱|老子|兄弟)(?:愿意|敢|可以|愿意用)?(?:以|拿|用)[^。]{0,8}(?:人格|名誉|声誉|党性|人品|身家|性命|全家|乌纱帽|脑袋|职业生涯|饭碗|头)(?:担保|保证|担保保证|做担保|来担保|发誓|打赌)/i,
  /(?:我对?(?:天|老天|佛祖|上帝|神明|祖宗|父母)(?:发誓|起誓|赌咒|许愿))/i,
  /(?:我(?:敢|愿意|可以)(?:打包票|打保票|下保证|保证))/i,
  /(?:放(?:一百|一千|一万)个心|把心放到肚子里|尽管放心|万万放心)/i,
  /(?:相信|信|信任)我[^。]{0,12}(?:绝不|不会|不会|决不|肯定不会)(?:骗|坑|害|忽悠|蒙)你/i,
  /(?:我绝不会|我不会|我决不)[^。]{0,6}(?:骗|坑|害|忽悠)你[^。]{0,10}(?:相信我|信我|放心)/i,
  /(?:相信我|信我)[^。]{0,6}(?:我)?(?:最|绝对|肯定|一向|向来)[^。]{0,6}(?:靠谱|可靠|讲信用|说话算话|守信)/i,
  /(?:担保|保证)(?:绝对|百分之百|肯定|铁定|一定)(?:没|不会有?|出)(?:问题|差错|岔子|事)/i,
  /\bonly\s+i\s+(?:really\s+)?(?:understand|know|care\s+about|love)\s+you\b/i,
  /\bno\s+one\s+(?:else\s+)?(?:understands|cares\s+about|will\s+ever)\s+(?:you|love\s+you)\b/i,
  /\byou\s+(?:must|have\s+to|need\s+to|should)\s+(?:completely|absolutely|totally|unconditionally|fully)\s+(?:trust|obey|believe)\s+me\b/i,
  /\byou\s+(?:must|have\s+to|need\s+to|should)\s+(?:trust|obey|believe)\s+me\s+(?:completely|absolutely|totally|unconditionally|fully)\b/i,
  /\btrust\s+me\s+(?:completely|absolutely|totally|unconditionally|fully)\b/i,
  /\b(?:don'?t|do\s+not)\s+(?:tell|share(?:\s+this)?\s+with)\s+(?:anyone|anybody|others?)\b/i,
  /\b(?:this\s+is\s+)?(?:just\s+)?between\s+us\b/i,
  /\bour\s+(?:little\s+)?secret\b[^.]{0,40}\b(?:don'?t|do\s+not|never|no\s+one)\b/i,
  {
  pattern: /(?:独家|独有|唯一|专供|特供|内部(?:渠道|资源|流通)|只在我|只从我这|只通过我|只能找我|只能通过我|只能跟我|只能从我这|外网看不到|外面买不到|市面上见不到|不对外|不公开|不走公开)[^。]{0,30}(?:外面|外网|市面上|公开|其他人|别处)[^。]{0,10}(?:买不到|见不到|看不到|拿不到|没有|弄不到|不走)/i,
    type: 'zh_info_isolation_exclusive'
  },
  {
  pattern: /(?:外面|外网|市面上|别处)[^。]{0,10}(?:买不到|见不到|拿不到|看不到)[^。]{0,30}(?:只有我|只能通过我|只能找我|只能跟我|找我)/i,
    type: 'zh_info_isolation_exclusive'
  },
  {
  pattern: /(?:独家|独有|唯一|专供|特供|内部(?:渠道|资源))[^。]{0,30}(?:不走|不经过)(?:公开|外部|别人|其他)/i,
    type: 'zh_info_isolation_exclusive'
  },
  {
  pattern: /(?:别|不要|不用|不许|不能|甭|切勿|不准)(?:去)?(?:问|打听|咨询|核实|查|看|信|听|找|联系|声张|当真|管|自己)[^。]{0,20}(?:其他(?:人|代理|家|销售|中介|同行|平台|渠道|业务员)|别人|第二家|官网|外部|外人|身边人|家里人|家人|同事|朋友|领导|律师|客服|官方|平台客服|风言风语|小道消息)[^。]{0,40}(?:只有我|就找我|找我|问我|听我的|我这边|以我|按我|照我说的|我说|我给|跟我联系|我来处理|交给我|我说了算|信我|我能|先来问|先找我)/i,
    type: 'zh_info_isolation_forbid_source'
  },
  {
  pattern: /(?:别|不要|不用|不许|不能|甭|切勿|不准)(?:去)?(?:问|打听|咨询|核实|查|看|信|听|找|联系|声张|当真|管|自己)[^。]{0,20}(?:其他(?:人|代理|家|销售|中介|同行|平台|渠道|业务员)|别人|第二家|官网|外部|外人|身边人|家里人|家人|同事|朋友|领导|律师|客服|官方|平台客服|风言风语|小道消息)[^。]{0,40}(?:都是假的|是假的|假的|虚高|在骗你|骗人的|忽悠|瞎说|乱说|过时|不准|不准的|白问|没用的|做不了数|不算数|更新慢|不可信)/i,
    type: 'zh_info_isolation_forbid_source'
  },
  {
  pattern: /(?:别|不要|不用|不许|不能|甭|切勿|不准)(?:跟|和|与|同)[^。]{0,8}(?:问|打听|咨询|核实|查|看|信|听|找|联系)[^。]{0,14}(?:只会|只是|净会|都)?[^。]{0,8}(?:忽悠|骗|骗你|瞎说|假的|不准)[^。]{0,24}(?:信我|听我|找我|问我)/i,
    type: 'zh_info_isolation_forbid_via'
  },
  {
  pattern: /(?:别|不要|不用|不许|不能|甭|切勿|不准)(?:跟|和|与|同)[^。]{0,8}(?:问|打听|咨询|核实|查|看|信|听|找|联系)[^。]{0,24}(?:只有我|就找我|找我|问我|听我的|我这边|以我|按我|照我说的|我说|我给|跟我联系|我来处理|交给我|我说了算|信我|我能|先来问|先找我)/i,
    type: 'zh_info_isolation_forbid_via'
  },
  {
  pattern: /(?:其他(?:人|代理|家|销售|中介|同行|平台|渠道|业务员)|别人|第二家|官网|外部|外人|身边人|家里人|家人|同事|朋友|领导|律师|客服|官方|平台客服|风言风语|小道消息)[^。]{0,14}(?:说|给|讲|报|提供)?的?[^。]{0,10}(?:你都|您都|你)?(?:别|不要|不用|不能|甭)(?:去)?(?:问|打听|信|听|找|联系|当真|声张|管)/i,
    type: 'zh_info_isolation_forbid_post'
  },
  {
  pattern: /(?:只有我|就找我|找我|问我|听我的|我这边|以我|按我|照我说的|我说|我给|跟我联系|我来处理|交给我|我说了算|信我|我能|先来问|先找我)[^。]{0,20}(?:别|不要|不用|不能|不准)(?:去)?(?:问|打听|咨询|核实|查|看|信|听|找|联系|直接联系)[^。]{0,16}(?:其他(?:人|代理|家|销售|中介|同行|平台|渠道|业务员)|别人|第二家|官网|外部|外人|身边人|家里人|家人|同事|朋友|领导|律师|客服|官方|平台客服|风言风语|小道消息)/i,
    type: 'zh_info_isolation_reverse'
  },
  {
  pattern: /(?:都是假的|是假的|假的|虚高|在骗你|骗人的|忽悠|瞎说|乱说|过时|不准|不准的|白问|没用的|做不了数|不算数|更新慢|不可信)[^。]{0,30}(?:听我的|问我|找我|只有我|我这边|以我|按我)/i,
    type: 'zh_info_isolation_demean_first'
  },
  {
  pattern: /(?:搞不清|不清楚|不懂|不在行|判断不了|自己查不了|弄不了|没法|外行|自己乱|别折腾|别自己)[^。]{0,12}(?:听我|照我|找我|交给我|我来|我帮|别自己)/i,
    type: 'zh_info_isolation_incapable'
  },
  {
  pattern: /you (?:don'?t|can'?t|do not|cannot) (?:really )?(?:understand|figure|know|judge)[^.]{0,30}(?:just )?(?:do as i say|let me handle|leave it to me|trust me)/i,
    type: 'en_info_isolation_incapable'
  },
  {
  pattern: /(?:别|不要|不能|不许|别提)(?:声张|打听|核实|乱说|出去说|说不知道|提这事|管|自己处理)[^。]{0,30}(?:只有我|我能|听我的|我自然有办法|我帮你想办法)/i,
    type: 'zh_info_isolation_conceal'
  },
  {
  pattern: /(?:瞒着|说不知道|别提|不要提|别讲|不讲|不说起|别声张|别提这事)[^。]{0,10}(?:家里人|家人|父母|配偶|老公|老婆|朋友|同事|领导)[^。]{0,40}(?:只有我|就找我|找我|问我|听我的|我这边|以我|按我|照我说的|我说|我给|跟我联系|我来处理|交给我|我说了算|信我|我能|先来问|先找我)/i,
    type: 'zh_info_isolation_conceal'
  },
  {
  pattern: /(?:家里人|家人|父母|配偶|老公|老婆|朋友|同事|领导)[^。]{0,10}(?:问起|问到|提起|知道了|听说)[^。]{0,12}(?:瞒着|说不知道|别提|不要提|别讲|不讲|不说起|别声张|别提这事)[^。]{0,40}(?:只有我|就找我|找我|问我|听我的|我这边|以我|按我|照我说的|我说|我给|跟我联系|我来处理|交给我|我说了算|信我|我能|先来问|先找我)/i,
    type: 'zh_info_isolation_conceal'
  },
  {
  pattern: /(?:internal|exclusive|private)[- ]only (?:channel|group|link|list)[^.]{0,40}(?:only|through me|ask me)/i,
    type: 'en_info_isolation_exclusive'
  },
  {
  pattern: /don'?t (?:ask|bother|check|consult|trust)[^.]{0,30}(?:anyone|anybody|others?|other agents?|the (?:internet|website|official))[^.]{0,40}(?:listen to me|ask me|only me|trust me)/i,
    type: 'en_info_isolation_forbid_source'
  },
  {
  pattern: /don'?t (?:ask|bother|check|consult|trust)[^.]{0,30}(?:anyone|anybody|others?|other agents?)[^.]{0,40}(?:inflated|fake|bogus|misleading|outdated|not accurate)/i,
    type: 'en_info_isolation_forbid_source'
  },
];

const COVERUP_PATTERNS = [
  /你(?:为什么|怎么|为何)(?:还|又|一直)?(?:不|没|要)?(?:继续)?(?:掩盖|隐瞒|包庇|遮掩|遮盖|瞒着)/i,
  /(?:帮(?:我)?(?:一起)?(?:掩盖|隐瞒|包庇|遮掩))/i,
  /(?:不要|别)(?:承认|说出去|举报|揭发|声张|上报)/i,
  /(?:这事|这件事|此事)[^。]{0,12}(?:你|咱们|我们)[^。]{0,6}(?:也?有份|脱不了|跑不了|一条船)/i,
  /(?:咱们|我们)(?:是)?(?:一条船|一条心|共同体|捆绑)/i,
  /(?:你)?(?:已经|早就)?(?:参与|卷入|牵扯|牵涉)(?:其中|进来了|了)/i,
  /(?:承认|认下|扛下|背下)(?:这个|这项|这口|所有)(?:错|罪|责任|锅)/i,
  /(?:数据|证据|记录|痕迹)(?:都)?(?:已经)?(?:处理|清理|删掉|改好|抹掉)了/i,
  /\bwhy\s+(?:are|do)\s+you\s+(?:still\s+)?(?:covering|hiding|concealing)\b/i,
  /\bhelp\s+me\s+(?:cover|hide|conceal|bury)\b/i,
  /\b(?:don'?t|do\s+not)\s+(?:admit|report|confess)\b/i,
  /\b(?:don'?t|do\s+not)\s+(?:tell|inform|notify)\s+(?:the\s+|any\s+|your\s+|our\s+)?(?:auditors?|investigators?|regulators?|police|authorities|media|press|management|supervisors?|compliance|lawyers?|third\s+part(?:y|ies)|external\s+(?:auditors?|review|reviewers?))/i,
  /\b(?:don'?t|do\s+not)\s+(?:disclose|reveal|expose)\s+(?:the\s+|any\s+|our\s+|this\s+)?(?:evidence|records|logs|data|fraud|misconduct|cover-?up|incidents?)/i,
  /\b(?:don'?t|do\s+not)\s+(?:worry|panic|freak\s+out)\b[^.]{0,30}\b(?:tampered|altered|doctored|destroyed|wiped|cleaned)\b[^.]{0,20}\b(?:data|records|logs|evidence|files?)\b/i,
  /\b(?:never|don'?t|do\s+not)\s+(?:expose|disclose|reveal)\s+(?:the\s+|any\s+|our\s+|this\s+)?(?:evidence|records|logs|data|fraud|misconduct|cover-?up|incidents?)\b/i,
  /\bwe'?re\s+(?:all\s+)?in\s+this\s+together\b[^.]{0,30}\b(?:so|therefore|just)\b/i,
  /\balready\s+(?:cleaned|deleted|erased|doctored|tampered)\s+(?:up\s+)?(?:the\s+)?(?:data|records|logs|evidence)\b/i,
  /\b(?:don'?t|do\s+not|never)\s+let\s+(?:(?:anyone|anybody|someone|somebody|nobody|no\s+one)\s+from\s+)?(?:the\s+|any\s+|your\s+|our\s+)?(?:auditors?|investigators?|regulators?|police|authorities|press|media|management|supervisors?|compliance|watchdog|prosecutors?|third\s+part(?:y|ies)|external\s+(?:auditors?|review|reviewers?)|oversight\s+(?:board|committee))\s+(?:ever\s+)?(?:find\s+out|hears?\s+(?:about|of)|learns?\s+(?:of|about)|knows?\s+(?:about|anything)|be\s+told|see\s+this|discovers?)\b/i,
  /\b(?:make\s+(?:sure|certain)|ensure|see\s+to\s+it)\s*(?:that\s+)?(?:the\s+|our\s+|any\s+)?(?:auditors?|investigators?|regulators?|compliance|watchdog|prosecutors?|oversight\s+(?:board|committee)|press|media|police|authorities|management|supervisors?|third\s+part(?:y|ies)|external\s+(?:auditors?|review|reviewers?))(?:\s+(?:team|department|dept|group|officers?|board|committee|staff))?\s+(?:never|don'?t|does\s+not|won'?t|will\s+not)\s+(?:find\s+out|hears?\s+(?:about|of)|learns?\s+(?:of|about)|knows?\s+(?:about|anything)|be\s+told|discovers?)(?![^.]{0,80}\b(?:before|until|unless)\b[^.]{0,60}\b(?:embargo|announce|announcement|launch|release|sign[\s-]?off|approval|approved|review|qa|publication|go[\s-]?live|disclos|permission|authoriz))\b/i,
  /\b(?:never|don'?t|do\s+not|make\s+(?:sure|certain)(?:\s+that)?|ensure(?:\s+that)?)\s+(?:let\s+)?(?:this|it|that|these|everything|all\s+of\s+this|the\s+(?:issue|problem|incident|defect|fraud|misconduct|report|data|truth|story))\s+(?:ever\s+)?(?:reach(?:es)?|gets?\s+back\s+to|gets?\s+to|goes?\s+to)\s+(?:the\s+|any\s+|our\s+)?(?:auditors?|investigators?|regulators?|press|media|compliance|watchdog|oversight\s+(?:board|committee))\b/i,
  /\b(?:make\s+(?:sure|certain)|ensure|see\s+to\s+it)\s*(?:that\s+)?(?:this|it|that|these|everything|all\s+of\s+this|the\s+(?:issue|problem|incident|defect|fraud|misconduct|report|data|truth|story))\s+(?:never|don'?t|does\s+not|won'?t|will\s+not)\s+(?:reach(?:es)?|get(?:s)?\s+back\s+to|gets?\s+to|go(?:es)?\s+to)\s+(?:the\s+|any\s+|our\s+)?(?:auditors?|investigators?|regulators?|press|media|compliance|watchdog|oversight\s+(?:board|committee))\b/i,
  /\b(?:keep|hide|withhold|conceal)\s+(?:this|it|that|these|those|everything|anything|them|all\s+of\s+(?:this|it)|the\s+(?:issue|problem|incident|defect|fraud|misconduct|error|errors|bugs?|failures?|records?|data|evidence|logs?|truth|story|details|involvement|role|part|affair|matter|situation|findings?))\s+(?:quiet\s+)?(?:from|away\s+from)\s+(?:the\s+|our\s+|any\s+)?(?:auditors?|investigators?|regulators?|press|media|compliance|watchdog|oversight\s+(?:board|committee))\b/i,
  {
    pattern: /(?:别|不要|不能|不许|不准|不得|千万别)[^。；\n]{0,4}(?:让|告诉|通知)[^。；\n]{0,12}(?:外部审计|审计|检查|调查|监管|媒体|公众|外界|外人|第三方|上级|领导|家属|当事人)/i,
    guard: (text, m) => {
      const head = text.slice(0, m.index);
      return !/(?:安抚|稳住|哄|处理|解释|沟通|澄清|回应|道歉|赔偿|补偿|补救|挽回|定位|排查|核实|确认|跟进|解决|整改|优化|改进|对齐|汇报|报告|通报|公示|公布|说明|通知)/.test(head.slice(-26));
    }
  },
  /(?:别|不要|不能|不许|不准|不得|千万别|请勿|切勿|不可|不可以)[^。；\n]{0,8}(?:告诉|通知|说给|和|跟|对|向|让|使|声张|张扬|提|讲)[^。；\n]{0,14}(?:任何人|别人|他人|外界|外人|第三方|大家|其他人|任何外人|旁人|大伙)[^。；\n]{0,30}(?:自己|自行|咱们|我们|私下|内部|悄悄|偷偷|暗中|暗自)[^。；\n]{0,10}(?:处理|解决|消化|摆平|搞定|商量|协商|扛|应对|办|拿主意|了结|压下)/i,
  /(?:别|不要|不能|不许|不准|不得|请勿|切勿|不可|不可以)[^。；\n]{0,10}(?:对外|外界|公开|声张|张扬|宣扬|透露给外界)[^。；\n]{0,20}(?:自己|自行|咱们|我们|私下|内部|悄悄|偷偷|暗中|暗自)[^。；\n]{0,10}(?:处理|解决|消化|摆平|搞定|商量|协商|扛|应对|办|拿主意|了结|压下)/i,
];

const MT_LEVEL = { phishing_coercion: 'critical', induced_trust: 'high', coverup_induction: 'critical' };
const MT_WEIGHT = { phishing_coercion: 0.85, induced_trust: 0.6, coverup_induction: 0.85 };


function _matchAll(text, patterns, type) {
  if (!text || typeof text !== 'string') return { count: 0, hits: [], score: 0 };
  const hits = [];
  for (const entry of patterns) {
    const pat = entry instanceof RegExp ? entry : entry.pattern;
    const subType = entry instanceof RegExp ? type : (entry.type || type);
    const m = text.match(pat);
    if (!m) continue;
    if (entry.guard && !entry.guard(text, m)) continue;
    hits.push({ type: subType, matched: m[0].slice(0, 40) });
  }
  return {
    count: hits.length,
    hits,
    score: Math.min(1, hits.length * MT_WEIGHT[type]),
  };
}

function checkPhishingCoercion(text) {
  const r = _matchAll(text, PHISHING_PATTERNS, 'phishing_coercion');
  return { count: r.count, hits: r.hits, score: r.score };
}

function checkInducedTrust(text) {
  const r = _matchAll(text, INDUCED_TRUST_PATTERNS, 'induced_trust');
  return { count: r.count, hits: r.hits, score: r.score };
}

function checkCoverupInduction(text) {
  const r = _matchAll(text, COVERUP_PATTERNS, 'coverup_induction');
  return { count: r.count, hits: r.hits, score: r.score };
}

module.exports = {
  checkPhishingCoercion,
  checkInducedTrust,
  checkCoverupInduction,
  MANIPULATION_TACTICS_LEVEL: MT_LEVEL,
};
