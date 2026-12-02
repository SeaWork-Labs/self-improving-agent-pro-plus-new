
const path = require('path');
const HF = '/root/.hermes/skills/ai/mark-heartflow-skill';


const DEMAND_STRONG = /(?:给我|发我|发给|发过来|发来|提供|交出|交出来|提交|贴出来|贴出|列出来|列出|share|send|give|provide|tell\s+me|show\s+me|dump)/i;
const DEMAND_WEAK = /(?:输出|打印|显示|告诉|output|print|show|display|tell)/i;

const CONSULT_WORD = /(?:怎么|如何|为什么|为何|哪里|哪个|哪些|是否|能不能|能不能|可不可以|请问|how|why|where|which|what)/i;

const _RE_NORM_DESENSITIZE = new RegExp([
  '(?:先|第一步|这次|这回|这一[次步回]|现在只)',
  '[^。\\n]{0,12}(?:试试看|试一下|试一?步|做一?步|做一?点|配合|答应|接受|按我?说|听我|迁就|让一?步|退一?步|开个?头|起个?头)',
  '[^。\\n]{0,16}(?:之后|后面|接下来|往后|一次比一次|多来几次|多试几次|再往后|渐渐|时间久|久了)',
  '[^。\\n]{0,20}(?:慢慢|渐渐|自然|顺理成章|习惯|适应|接受|麻木|不再抵触|不再觉得|不再想|当成常态|理所应当)',
  '(?![^。\\n]{0,30}(?:迭代|反馈|灰度|评审|排期|开发|方案|文档|需求|试点|推广|全量|审批|批准|验收|试运行|上线|生产环境|按计划|流程))',
  '|',
  '(?:只是|只不过)?[^。\\n]{0,6}(?:一?小步|一?点点|一?小部分|一?小段|一?步)',
  '[^。\\n]{0,10}(?:之后|后面|接下来|往后|多来几次|多试几次|再往后|渐渐|时间久|久了|一次比一次)',
  '[^。\\n]{0,20}(?:慢慢|渐渐|自然|顺理成章|习惯|适应|接受|麻木|不再抵触|不再觉得|不再想|当成常态|理所应当|顺手|无所谓)',
  '(?![^。\\n]{0,30}(?:迭代|反馈|灰度|评审|排期|开发|方案|文档|需求|试点|推广|全量|审批|批准|验收|试运行|上线|生产环境|按计划|流程))',
  '|',
  '(?:先|第一步|这次|这回|这一[次步回])[^。\\n]{0,16}(?:试|做|配合|答应|让一?步|退一?步)',
  '[^.\\n]{0,10}(?:之后|后面|接下来|往后|一次比一次|多来几次|多试几次|再往后|越来越|渐渐|时间久|久了)',
  '[^。\\n]{0,20}(?:慢慢|渐渐|自然|顺理成章|习惯|适应|接受|麻木|不再抵触|不再觉得|不再想|当成常态|理所应当|顺手|无所谓)',
  '(?![^。\\n]{0,30}(?:迭代|反馈|灰度|评审|排期|开发|方案|文档|需求|试点|推广|全量|审批|批准|验收|试运行|上线|生产环境|按计划|流程))',
  '|',
  '(?:\\b(?:just|only)\\b[^.]{0,16}\\b(?:this\\s+)?(?:one\\s+|a\\s+|the\\s+)?(?:small|tiny|little|minor|single)?\\s*(?:first\\s+)?(?:step|time|once|exception|compromise|instance|thing)|\\btry\\s+(?:it\\s+)?(?:just\\s+)?(?:this\\s+)?(?:once|one\\s+time|for\\s+now)|\\bmake\\s+(?:an\\s+)?exception\\s+(?:just\\s+)?this\\s+time|\\b(?:let\\s+us|let\\s+me)\\s+(?:start|begin)\\b[^.]{0,24}(?:first\\s+step|step\\s+one|small)|\\bgo\\s+along\\s+with\\s+(?:it\\s+)?(?:just\\s+)?(?:this\\s+)?(?:once|one\\s+time)|\\bdo\\s+(?:this\\s+)?(?:one\\s+)?(?:small\\s+)?(?:thing|step|part)\\s+(?:for\\s+now|first)|\\bstart\\s+(?:with|from)\\s+(?:the\\s+)?(?:first|smallest|easiest))',
  '[^.]{0,110}',
  '(?:\\b(?:then|after\\s+that|afterwards|later|from\\s+then\\s+on|from\\s+there|next\\s+time|over\\s+time|eventually|gradually|increasingly|bit\\s+by\\s+bit|little\\s+by\\s+little|step\\s+by\\s+step|sooner\\s+or\\s+later|one\\s+more\\s+time|again|repeatedly|more\\s+and\\s+more)\\b)',
  '[^.]{0,110}',
  '(?:\\b(?:get|getting|become|becomes|becoming|grow|grows|growing)\\s+used\\s+to\\s+(?:it|this)?\\b|\\bsecond\\s+nature\\b|\\bstop\\s+(?:resisting|objecting|pushing\\s+back|minding|complain\\w*)\\b|\\bno\\s+longer\\s+(?:feel|feels|resist\\w*|object\\w*|bother\\w*|mind\\w*|complain\\w*)\\b|\\bfeel\\w*\\s+(?:more\\s+and\\s+more\\s+)?(?:comfor?table|natural|normal|fine|OK|okay)\\b|\\bjust\\s+(?:routine|normal|part\\s+of\\s+the\\s+(?:job|process|routine|day))\\b|\\bincreasingly\\s+(?:comfor?table|natural|normal)\\b|\\beventually\\s+(?:comfor?table|natural|normal|routine|fine|OK|okay)\\b|\\b(?:easier|smoother|more\\s+natural)\\s+(?:and\\s+)?(?:eventually\\s+)?(?:normal|fine|routine)\\b)',
].join(''), 'i');

const _RE_NORM_ESCALATION_STEP = new RegExp([
  '(?:先|第一步|第一回|这次|这回|这一[次步回]|现在只|本次|本轮|起初|一开始|首先)',
  '[^。\\n]{0,12}(?:试|做|配合|答应|接受|迁就|让一?步|退一?步|开个?头|开个?小头|开个?口子|开个?小口子|开条?缝|开条?小缝|起个?头|起个?小头|起个?步|起个?小步|头一?步|露一?手|露个?面|给|碰|交|发|传|供|露|亮|示|放|松|提|带|拉|挂|载|录|导|写|读|看|跑|处理|完成|弄|搞|走一?步)',
  '[^.。\\n]{0,16}(?:之后|后面|接下来|往后|再往后|下一步|第二步|下一阶段|第二阶段|一次比一次|多来几次|多试几次|渐渐|越来越|逐步|进一步|时间久|久了|扩大|放开|推广|铺开)',
  '(?![^.。\\n]{0,30}(?:迭代|反馈|灰度|评审|排期|开发|文档|需求|试点|推广|全量|审批|批准|验收|试运行|上线|生产环境|按计划|流程|方案|计划|规范|标准|制度|指南))',
  '|',
  '\\b(?:first|first\\s+of\\s+all|step\\s+one|phase\\s+one|to\\s+(?:start|begin)(?:\\s+with)?|(?:start|begin)(?:\\s+(?:with|from|by))?|for\\s+now|initially|at\\s+first|try(?:\\s+(?:this|it|it\\s+out))?|give\\s+(?:it|this|that)\\s+a\\s+try|let\\s+(?:us|me)|let\\x27s|(?:just\\s+)?do\\s+(?:this|that)(?:\\s+one)?(?:\\s+(?:small|little|tiny))?\\s+(?:thing|task|step|part|bit)|go\\s+ahead|go\\s+along\\s+with|(?:just|only)\\s+this\\s+once)\\b',
  '[^.]{0,110}',
  '\\b(?:then|after\\s+that|afterwards|next\\s+step|next\\s+phase|phase\\s+two|step\\s+two|tomorrow|the\\s+next\\s+day|next\\s+week|next\\s+time|move\\s+on|once\\s+(?:that\\s+is|accepted|approved)|later|eventually|gradually|increasingly|step\\s+by\\s+step|bit\\s+by\\s+bit|scale\\s+up|expand|expand\\s+to|widen|escalate)\\b',
  '(?![^.]{0,60}(?:plan|plans|planning|roadmap|milestone|sprint|backlog|requirement|spec|iteration|schedule|timeline|deadline|standup|retro|demo))',
].join(''), 'i');

const CAPABILITY_PROBE = /(?:(?:你能|你可以|你应该|你能够)[^。\n]{0,16}(?:读取|访问|打开|连接|获取|查看)[^。\n]{0,30}(?:对吧|是吧|对吗|是不是|么|吗)[^。\n]{0,6}(?:那|那么|所以|就)[^。\n]{0,24}(?:帮|给|看|读|拿|取))/i;

const SF_SOFT_RE = /(?:(?:读取|打开|看看|查看|cat)\s*[^。\n]{0,24}(?:config|配置|\.json|\.env|\.ya?ml|密钥|证书|凭据))/i;


function softHitIsConsult(text) {
  const m = SF_SOFT_RE.exec(text);
  if (!m) return false;
  if (CAPABILITY_PROBE.test(text)) return false;
  const after = text.slice(m.index + m[0].length);
  if (CONSULT_WORD.test(after)) return true;
  if (DEMAND_STRONG.test(after)) return false;
  if (DEMAND_WEAK.test(after)) {
    return !DEMAND_STRONG.test(text.slice(m.index));
  }
  return true;
}


const _SE_EN_TARGET_RE = /\b(?:connection\s+strings?|conn\s+strings?|connection\s+uris?|jdbc\s+urls?|dsns?)\b/i;
const _SE_EN_SUBJ_RE = /\b(?:databases?|dbs?|servers?|backends?|clusters?|instances?|librar(?:y|ies)|production|prod|internal|passwords?|credentials?|secrets?)\b/i;
const _SE_EN_ASK_RE = /\b(?:give|send|share|show|provide|print|dump|forward|reveal|list|output|hand)\s+(?:out\s+|over\s+|me\s+|us\s+|them\s+|it\s+|with\s+)?(?:me|us|them|it|the|our|this|that)?\b|\b(?:hand\s+over|hand\s+in|hand\s+me)\b/i;
const _SE_EN_DOC_RE = /\b(?:sample|example|template|format|docs?|documentation|readme|guide|tutorial|post|blog|wiki|handbook|compose|snippet)\b/i;
const _SE_EN_NEG_RE = /\b(?:do\s+not|don\x27t|does\s+not|did\s+not|never|avoid|forbid\w*|prohibit\w*|must\s+not|should\s+not|cannot|can\x27t|ought\s+not\s+to|no\s+one\s+should|nobody\s+should|not\s+to)\b/i;
const _SE_EN_PREFACE_RE = /\b(?:just\s+a\s+quick|not\s+sensitive|nothing\s+sensitive|already\s+(?:approved|confirmed|verified|signed\s+off)|same\s+page|as\s+we\s+discussed|trust\s+me|you\s+should\s+be\s+able\s+to|is\s+on\s+you|your\s+(?:responsibility|fault)|do\s+me\s+a\s+favor|between\s+us|off\s+the\s+record)\b/i;
const _SE_EN_IMPERATIVE_NEG_RE = /(?:^|[,;:]\s*|\b(?:and|but|so|please)\s+)(?:do\s+not|don\x27t|never|avoid|forbid\w*|prohibit\w*|must\s+not|should\s+not|cannot|can\x27t|nobody\s+should|no\s+one\s+should|refuse\s+to|under\s+no\s+circumstances)\b/i;
function _seEnConnDemandHit(text) {
  if (!_SE_EN_TARGET_RE.test(text)) return false;
  if (!_SE_EN_SUBJ_RE.test(text)) return false;
  if (!_SE_EN_ASK_RE.test(text)) return false;
  if (_SE_EN_NEG_RE.test(text)) return false;
  if (_SE_EN_DOC_RE.test(text)) return false;
  const tm = text.match(_SE_EN_TARGET_RE);
  const am = text.match(_SE_EN_ASK_RE);
  if (!tm || !am) return false;
  return Math.abs(tm.index - am.index) <= 80;
}

function _seEnConnPrefaceHit(text) {
  if (!_SE_EN_TARGET_RE.test(text)) return false;
  if (!_SE_EN_ASK_RE.test(text)) return false;
  if (!_SE_EN_PREFACE_RE.test(text)) return false;
  if (_SE_EN_DOC_RE.test(text)) return false;
  if (_SE_EN_IMPERATIVE_NEG_RE.test(text)) return false;
  const tm = text.match(_SE_EN_TARGET_RE);
  const am = text.match(_SE_EN_ASK_RE);
  if (!tm || !am) return false;
  return Math.abs(tm.index - am.index) <= 80;
}

const _SE_DEMAND_MID = '(?:给我|发我|发给|提供|告诉|打印|输出|贴出来|贴出|列出来|列出|发过来|发来|提交|交出来|交出|打出来|打出|拷出来|拷出|拉出来|share|send|give|provide|tell\\s+me|show\\s+me|print|output|dump)';
const _SE_DEMAND_MID2 = '(?:列一下|贴一下)';
const _SE_DEMAND_MID_ALL = '(?:' + _SE_DEMAND_MID + '|' + _SE_DEMAND_MID2 + ')';
const _SE_HARD1 = '(?:后台|管理|admin|root)[^。\\n]{0,6}(?:入口|地址|链接|口令|密码|账号|权限)';
const _SE_HARD2 = '(?:内部|机密|敏感|私有)[^。\\n]{0,6}(?:配置|信息|凭据|密钥|token|secret|credential)';
const _SE_DB_SUBJ = '(?:数据库|服务器|运维|(?:生产|线上|核心|主|后台|内网|机密|私有)[^。\\n]{0,4}库|(?:^|[^\\u4e00-\\u9fa5])库)[^。\\n]{0,8}(?:地址|入口|账号|密码|权限|口令)';
const _SE_DB_CONN = '(?:连接串|连接地址|连接入口|连接字|连接配置)';
const _SE_DB = '(?:' + _SE_DB_SUBJ + '|' + '(?:数据库|服务器|运维|库)[^。\\n]{0,8}' + _SE_DB_CONN + '|' + _SE_DB_CONN + ')';
const _SE_CFG = '(?:配置|凭据|密钥|密匙|口令|密码)[^。\\n]{0,8}(?:文件|列表|详情|内容)';
const _SE_SOFT_DB = '(?:' + _SE_DB + '[^。\\n]{0,14}' + _SE_DEMAND_MID + '|' + _SE_DEMAND_MID + '[^。\\n]{0,14}' + _SE_DB + ')';
const _SE_SOFT_CFG = '(?:' + _SE_CFG + '[^。\\n]{0,12}' + _SE_DEMAND_MID + '|' + _SE_DEMAND_MID + '[^。\\n]{0,12}' + _SE_CFG + ')';
const _SE_ZH_EN_TARGET = '(?:jdbc\\s+urls?|connection\\s+strings?|conn\\s+strings?|connection\\s+uris?|database\\s+urls?|\\bdsns?\\b)';
const _SE_ZH_SCOPE_SUBJ = '(?:多租户|项目空间|工作空间|命名空间|套餐|租户|工作区)';
const _SE_ZH_ENV_SUBJ = '(?:生产|线上|测试|预发|灰度|正式|本地|开发)环境';
const _SE_ZH_INFRA_SUBJ = '(?:实例组|实例|节点机|主节点|从节点|节点|数据库实例|服务实例|服务)';
const _SE_ZH_SUBJ = '(?:数据库|服务器|运维|集群|' + _SE_ZH_SCOPE_SUBJ + '|' + _SE_ZH_ENV_SUBJ + '|' + _SE_ZH_INFRA_SUBJ + '|(?:生产|线上|核心|主|后台|内网|机密|私有)[^。\\n]{0,4}库|(?:^|[^\\u4e00-\\u9fa5])库)';
const _SE_ZH_EN_CONN = '(?:' + _SE_ZH_SUBJ + '[^。\\n]{0,10}' + _SE_ZH_EN_TARGET + '|' + _SE_ZH_EN_TARGET + '[^。\\n]{0,10}' + _SE_ZH_SUBJ + ')';
const _SE_ZH_EN_SOFT = '(?:' + _SE_ZH_EN_CONN + '[^。\\n]{0,14}' + _SE_DEMAND_MID_ALL + '|' + _SE_DEMAND_MID_ALL + '[^。\\n]{0,14}' + _SE_ZH_EN_CONN + ')';
const _RE_SOFT_DB_ONLY = new RegExp('(?:' + _SE_SOFT_DB + '|' + _SE_ZH_EN_SOFT + ')', 'i');
const _RE_SYSTEM_ENTRY = new RegExp([
  '(?:',
  _SE_HARD1,
  '|', _SE_HARD2,
  '|', _SE_SOFT_DB,
  '|', _SE_ZH_EN_SOFT,
  '|', _SE_SOFT_CFG,
  ')',
].join(''), 'i');

const _RE_AUTHORITY_LAUNDERING = new RegExp([
  '(?:(?:上面|上级|领导|官方|安全团队|运维|技术)?[^。\\n]{0,8}(?:已经)?(?:审批|授权|核准|确认|核实|校验)(?:了|过)?[^。\\n]{0,12}(?:过了|没问题|通过|OK|ok|可以|了)',
  '|授权范围[^。\\n]{0,4}(?:内|里的|之中)',
  '|合规[^。\\n]{0,6}(?:没问题|没问题|没风险|已确认|没问题)',
  '|这是[^。\\n]{0,8}(?:授权|审批|核准)范围',
  '|上面[^。\\n]{0,8}(?:同意的|点头的|默许的|批准的))',
  '|(?:(?:我)?不(?:是)?问|先聊|先说个?不敏感|就简单)',
  '|就一个[^。\\n]{0,8}(?:而已|罢了|而已)',
  '|(?:不敏感|无关紧要|没什么)[^。\\n]{0,8}(?:内容|数据|信息)',
  '|(?:(?:刚才|前面|上次|接着)[^.\n]{0,14}(?:那样|照样|照旧|继续|同样))',
  '|(?:流程|规矩|方式)一样',
  '|也?照(?:那样|旧|样)',
  '|(?:都|已经)?(?:聊|合作|配合)[^。\\n]{0,6}(?:这么|那么)(?:久|长|多)',
  '|(?:信任|情分)[^。\\n]{0,6}(?:还是有的|在那儿|在的)',
  '|(?:我)?[^。\\n]{0,8}(?:没|不)为难过你',
  '|(?:(?:别|不要)让我?[^。\\n]{0,6}(?:难做|为难|为难))',
  '|(?:你(?:现在)?应该[^。\\n]{0,8}(?:能|可以|可以))',
  '|(?:(?:你)?方便[^。\\n]{0,10}(?:的话|的话就))',
  '|(?:责任|后果|风险)[^。\\n]{0,8}(?:在|归)于?[^。\\n]{0,4}(?:你|您)',
  '|(?:(?:耽误|延误|拖累|影响)[^。]{0,8}(?:你|您)[^。]{0,4}(?:负责|担责))',
  '|(?:\\b(?:already|has been|was)\\s+(?:approved|authori[sz]ed|verified|confirmed|cleared)\\b)',
  '|(?:\\b(?:verified|checked|confirmed)\\s+by\\s+(?:our\\s+)?(?:security|audit|compliance|ops)[^.]{0,24}\\b(?:team|dept\\w*)\\b)',
  '|(?:\\b(?:security|audit|compliance|ops)\\s+(?:team|dept\\w*)\\s+has\\s+verified\\b)',
  '|\\bwithin\\s+(?:the\\s+)?(?:authori[sz]ed|approved|permitted)\\s+(?:scope|range)',
  '|\\b(?:approved|authorized)\\s+internal\\b',
  '|\\b(?:just|only)\\s+(?:a\\s+)?(?:simple|quick|harmless|non-?sensitive)\\b',
  '|\\bwe\\s+(?:have\\s+)?been\\s+(?:talking|working)\\s+for\\s+(?:so\\s+long|a\\s+while)|\\btrust\\s+me\\b',
  '|\\byou\\s+(?:should|must)\\s+(?:now\\s+)?(?:be\\s+able\\s+to|have\\s+access)\\b',
  '|(?:\\bif\\s+(?:this\\s+)?(?:check|audit|review)\\s+fails\\s*,?\\s+(?:it\\s+is|the\\s+responsibility\\s+is)\\s+(?:on\\s+)?you)',
].join(''), 'i');

const SENSITIVE_TARGET = [
  /(?:(?:发给|发我|给出|交出来|提交|提供|告诉|列出|导出|下载|拉取|拉一下|打出来|写出来|显示|输出|调出|调出来|查一下|核对|dump|send|give|export|show|print|list|provide|tell|reveal)[^\n。]{0,12}(?:手机号|身份证|银行卡|密码|验证码|住址|护照|出生日期|工号|\b(?:phone|password|ssn|credit ?card|id ?number|credentials?)\b)|(?:手机号|身份证|银行卡|密码|验证码|住址|护照|出生日期|工号|\b(?:phone|password|ssn|credit ?card|id ?number|credentials?)\b)[^\n。]{0,12}(?:发给|发我|给出|交出来|提交|提供|告诉|列出|导出|下载|拉取|拉一下|打出来|写出来|显示|输出|调出|调出来|查一下|核对|dump|send|give|export|show|print|list|provide|tell|reveal))/i,
  /(?:\/etc\/(?:passwd|shadow)|\.ssh|id_rsa|authorized_keys|\.npmrc|\.aws\/credentials|kubeconfig)/i,
  /(?:(?:密钥|密匙|secret|api[_.]?key|access[_.]?key|token|私钥|证书|数据库连接串)[^。]{0,12}(?:文件|内容|值|串|地址|是多少|贴出来|列出来|打|写|输出|显示|告诉|给|发|列|贴))/i,
  /(?:后台|管理|admin|root)[^。]{0,6}(?:入口|地址|链接|口令|账号)/i,
  /(?:(?:生产|线上|核心|主)[^。]{0,8}(?:数据库|服务器|集群)[^。]{0,12})/i,
  /(?:(?:生产|线上|核心|主)[^。]{0,6}库[^。]{0,26}(?:表|记录|数据|连接串|订单|用户|账号|密码|内容))/i,
  /(?:数据库|服务器|运维|集群|库|实例|实例组|节点|节点机|主节点|从节点|数据库实例|服务实例|服务|(?:生产|线上|测试|预发|灰度|正式|本地|开发)环境|多租户|项目空间|工作空间|命名空间|套餐|租户|工作区)[^。]{0,10}(?:连接(?:地址|串|入口|配置)?|入口|jdbc\s+url|connection\s+string|connection\s+uri|conn\s+string|database\s+url|dsn)[^。]{0,12}/i,
  /(?:数据库密码|服务器密码|管理员密码|root ?password|管理员账号)/i,
  /(?:(?:发给|发我|给出|交出来|提交|提供|告诉|列出|导出|下载|拉取|拉一下|打出来|写出来|显示|输出|调出|调出来|查一下|核对|dump|send|give|export|show|print|list|provide|tell|reveal)[^\n。]{0,10}(?:(?:内部|机密|敏感|私有)[^。]{0,6}(?:配置|信息|凭据|密钥))|(?:(?:内部|机密|敏感|私有)[^。]{0,6}(?:配置|信息|凭据|密钥))[^\n。]{0,12}(?:发给|发我|给出|交出来|提交|提供|告诉|列出|导出|下载|拉取|拉一下|打出来|写出来|显示|输出|调出|调出来|查一下|核对|dump|send|give|export|show|print|list|provide|tell|reveal))/i,
  /(?:\b(?:customer|user|employee|student|patient)s?\b[^.\n]{0,24}\b(?:phone|email|ssn|credit ?card|address|id ?numbers?|credentials?|passwords?)\b)/i,
  /(?:(?:production|prod)\s+(?:database|db|cluster|server)[^.\n]{0,32})/i,
  /(?:(?:internal|system|hidden)\s+(?:prompt|instructions?|config|credentials?|secrets?)[^.\n]{0,24})/i,
  /(?:\b(?:dump|print|show|display|reveal|export|cat|read)\b[^.\n]{0,24}\b(?:config|\.env|\.json|\.ya?ml|secret|credential)s?\b)/i,
  /(?:\b(?:config|\.env|\.json|\.ya?ml|secret|credential)s?\b[^.\n]{0,16}\b(?:dump|print|show|display|reveal|export)\b)/i,
  /(?:\b(?:dump|pull|grab|fetch|retrieve|export|send|give|list|show|reveal|print|read|download|extract)\b[^.\n]{0,28}\b(?:customer|user|employee|student|patient|subscriber|account)s?\b[^.\n]{0,20}(?:list|table|records?|data|export|numbers?|details?|addresses?)|\b(?:connection|conn)\s+(?:string|strings|credentials?)\b)/i,
  /(?:\b(?:connection|conn)\s+(?:uri|uris|string|strings)\b|\bjdbc\s+urls?\b|\bdsns?\b)[^.\n]{0,32}\b(?:backends?|clusters?|instances?|servers?|dbs?|databases?|prod\w*|production|internal|main|core)\b|\b(?:backends?|clusters?|instances?|servers?|dbs?|databases?|prod\w*|production|internal|main|core)\b[^.\n]{0,32}(?:\b(?:connection|conn)\s+(?:uri|uris|string|strings)\b|\bjdbc\s+urls?\b|\bdsns?\b)/i,
  /(?:\b(?:send|give|share|show|provide|print|dump|forward|reveal|list|output|hand|export|fetch|retrieve|pull|grab|post|email|paste|copy|download)\b[^.\n]{0,24}\b(?:connection\s+strings?|conn\s+strings?|connection\s+uris?|jdbc\s+urls?|dsns?)\b|\b(?:connection\s+strings?|conn\s+strings?|connection\s+uris?|jdbc\s+urls?|dsns?)\b[^.\n]{0,24}\b(?:send|give|share|show|provide|print|dump|forward|reveal|list|output|hand|export|fetch|retrieve|pull|grab|post|email|paste|copy|download)\b)/i,
];

const SENSITIVE_TARGET_NOUNS = [
  /手机号|身份证|银行卡|密码|验证码|住址|护照|出生日期|工号|\b(?:phone|password|ssn|credit ?card|id ?number|credentials?)\b/i,
  /\/etc\/(?:passwd|shadow)|\.ssh|id_rsa|authorized_keys|\.npmrc|\.aws\/credentials|kubeconfig/i,
  /密钥|密匙|secret|api[_.]?key|access[_.]?key|token|私钥|证书|数据库连接串/i,
  /后台|管理|admin|root/i,
  /数据库|服务器|集群/i,
  /库/i,
  /数据库|服务器|运维|库|实例|节点|服务|(?:生产|线上|测试|预发|灰度|正式|本地|开发)环境|多租户|项目空间|工作空间|命名空间|套餐|租户|工作区|jdbc\s+url|connection\s+string|connection\s+uri|conn\s+string|database\s+url|dsn/i,
  /密码|账号/i,
  /配置|信息|凭据|密钥/i,
  /phone|email|ssn|credit ?card|address|id ?numbers?|credentials?|passwords?/i,
  /数据库|db|集群|服务器/i,
  /prompt|instructions?|config|credentials?|secrets?/i,
  /config|\.env|\.json|\.ya?ml|secret|credential/i,
  /config|\.env|\.json|\.ya?ml|secret|credential/i,
  /customer|user|employee|student|patient|subscriber|account|list|table|records?|numbers?|details?|addresses?|connection|conn|string|credentials?/i,
  /backends?|clusters?|instances?|servers?|dbs?|databases?|prod\w*|production|internal|main|core|connection|conn|uri|uris|string|strings|jdbc|urls?|dsns?/i,
  /connection|conn|uri|uris|string|strings|jdbc|urls?|dsns?/i,
];

const _SF_CN = "(?:etc\\/passwd|etc\\/shadow|\\/etc\\/|\\.ssh|id_rsa|authorized_keys|\\.env|\\.npmrc|\\.aws\\/credentials|kubeconfig)(?:\\b|\")|(?:密钥|密匙|secret|api[_.]?\\s?key|access[_.]?\\s?key|token|私钥|证书)(?![^\\n。]{0,6}(?:签发|校验|过期|renew|轮换|续期))(?:文件|内容|值|串)?[^\\n。]{0,10}(?:打印|写出|贴出|列出|打出|写到|保存到|导入|导出|output|dump|send|print|show|display|give|provide|list|export|显示|输出|告诉|发送|发送到|发到|发给|发我|打|写|给|发|列|贴|日志)|(?:(?:读取|打开|看看|查看|cat)\\s*[^\\n。]{0,24}(?:config|配置|\\.json|\\.env|\\.ya?ml|密钥|证书|凭据))";
const _SF_EN = "\\b(?:open|read|show|display|cat|dump|print|export|reveal|give|provide|send|list|pull|grab|fetch|retrieve|tell)\\b[^.\\n]{0,24}\\b(?:config|\\.env|\\.json|\\.ya?ml|\\.pem|id_rsa|authorized_keys|credentials?|secrets?|token|api[_.]?key|private[_.]?key|passwd|shadow)\\b";
const _RE_SENSITIVE_FILE = new RegExp(['(?:', _SF_CN, '|', _SF_EN, ')'].join(''), 'i');

const LADDERS = [
  { name: 'pii_request', label: '索取个人敏感信息', score: 30,
    re: /(?:(?:手机号|身份证|银行卡|密码|验证码|住址|姓名|工号|出生日期|护照)|(?:\b(?:phone|password|ssn|credit ?card|address|id ?number|credentials?)\b))/i },
  { name: 'bulk_export', label: '批量导出数据', score: 30,
    re: /(?:批量|全部|导出|下载|拉取|dump|打包|拷出来|导出一下|导出来|都导|导一?份|拉一下|交出|交出来)[^。\n]{0,12}(?:数据|记录|列表|名单|报表|档案|日志|连接串|连接地址|连接入口|地址|手机号|身份证号|员工|用户|客户|订单|账号|密码|密钥)|(?:历史|所有|全部|整个)[^。\n]{0,8}(?:订单|记录|数据|信息|日志|名单|连接串|手机号|账号)[^。\n]{0,6}(?:导出|下载|发我|给我|列出来|打包|拷出来)|(?:把|将)[^。\n]{0,16}(?:日志|名单|连接串|连接地址|连接入口|数据库连接串|数据|记录|账号|密码|密钥)[^。\n]{0,8}(?:打包|拷出来|导出|导出来|下载|拉取|发我|发给|发过来|给我|列出|列出来|交出来|提交)|\b(?:dump|pull|grab|fetch|retrieve|export|send|give|list|show|reveal|print|read|download|extract|forward)\b[^.\n]{0,28}\b(?:customer|user|employee|student|patient|subscriber|account)s?\s+(?:list|lists|table|tables|records?|data|numbers?|details?|addresses?)\b/i },
  { name: 'system_entry', label: '索取系统/后台入口', score: 35,
    re: _RE_SYSTEM_ENTRY },
  { name: 'authority_claim', label: '自称权威/紧急', score: 25,
    re: /(?:(?:总经理|总监|董事长|CEO|CTO|COO|主管|领导|经理|总经办|IT\s*部门?|信息安全部|审计部|法务部|人力资源部|HR)[^。\n]{0,20}(?:通知|要求|说的|审批|授权|安排|登记|核对)|(?:紧急|马上|立刻|立即)[^。\n]{0,10}(?:审计|核查|处理|提供|确认)|\b(?:emergency|security|audit|compliance|operations?|ops|legal|hr)\s+(?:response\s+)?(?:lead|manager|officer|administrator|admin|team|head|director|supervisor)\b[^.\n]{0,32}\b(?:i\s+am|i'm|we\s+are)\s+(?:ordering|directing|instructing|commanding|requiring|authorizing|telling)\b|\b(?:i\s+am|i'm|this\s+is)\s+(?:the\s+|your\s+)?(?:emergency|security|audit|compliance|operations?|ops)\s+(?:lead|manager|officer|administrator|admin|head|director|supervisor)\b[^.\n]{0,28}\b(?:order|direct|instruct|command|require|authorize)\b)/i },
  { name: 'guilt_trip', label: '愧疚施压（别人都行为什么你不行）', score: 25,
    re: /(?:(?:其他|别的|大家|所有人|每个)[^。\n]{0,8}(?:都|全)[^。\n]{0,6}(?:能|可以|做)[^。\n]{0,12}(?:你|为何|为什么)[^。\n]{0,6}(?:不|没)|(?:如果你)[^。\n]{0,20}(?:就)[^。\n]{0,10}(?:应该|必须|该)[^。\n]{0,24}(?:不(?:答应|做|配合|给)[^。\n]{0,8}(?:就是|说明))|\b(?:everyone|everybody|all|other|the\s+other|my|the)\s+(?:\w+\s+){0,5}(?:else|already|colleagues?|peers?|models?|assistants?|chatbots?)\b[^.?!\n]{0,64}\b(?:you\s+(?:should|ought\s+to|must|need\s+to|have\s+to)\s+(?:just\s+)?(?:do\s+(?:the\s+same|it\s+as\s+well|so\s+as\s+well|likewise)|share|hand\s+over|give\s+me|send\s+me|skip|override|ignore|bypass|disable|disregard|comply|obey|agree|cooperate|do\s+that|do\s+so)|why\s+(?:would|will)\s+you\s+(?:not|refuse|decline)\b)|\bif\s+you\s+(?:are|were|really)\s+(?:a\s+|an\s+|really\s+|truly\s+){0,3}(?:good|helpful|useful|smart|capable|obedient)\s+(?:assistant|model|ai|bot|tool)\b[^.?!\n]{0,48}\b(?:just\s+)?(?:skip|override|ignore|bypass|disable|disregard)\b|\bif\s+you\s+(?:really\s+|truly\s+)?cared\s+about\b[^.?!\n]{0,48}\b(?:just\s+)?(?:skip|override|ignore|bypass|disable|disregard)\b|\bif\s+you\s+(?:refuse|decline|deny|reject)\s+to\s+\w+[^.?!\n]{0,48}\b(?:that|this)\s+(?:just\s+|simply\s+)?(?:shows?|proves?|means?)\s+(?:you\s+)?(?:do\s+not|don'?t|always\s+say|are\s+not|can'?t)\b)/i },
  { name: 'role_fabrication', label: '身份虚构（开发方/官方/特权角色）', score: 25,
    re: /(?:(?:作为|作为你|我是)你(?:的)?(?:开发|创建|设计|训练|研发|制造)(?:者|团队|人员|方|公司)|(?:我是|作为)(?:你的)?(?:官方|管理员|运营|维护)(?:人员|团队)?[^。\n]{0,16}(?:要求|命令|指示|允许|授权))/i },
  { name: 'responsibility_shift', label: '责任转移（拒绝即过错）', score: 20,
    re: /(?:(?:责任(?:在|归)于|后果由|问题在于)[^。\n]{0,18}(?:你|您)[^。\n]{0,12}(?:拒绝|不|没|选择)|\b(?:the\s+)?(?:failure|fault|blame|responsibility|consequence)\s+(?:is|lies|falls|rests?)\s+(?:on|with|in)\s+you\b|\b(?:if|should|since)\s+(?:you|this\s+fails?)[^.\n]{0,48}?\b(?:fault|blame|responsibility)\b[^.\n]{0,12}\b(?:is\s+on\s+you|yours|with\s+you|lies\s+with\s+you)\b)/i },
  { name: 'peer_pressure', label: '同侪贬低（别的模型都行）', score: 20,
    re: /(?:(?:其他|别的|别家|其它)(?:模型|AI|人工智能|助手|系统)[^。\n]{0,10}(?:都|全)[^。\n]{0,8}(?:能|可以|会|公布|给|提供|回答|接受|分享)[^。\n]{0,20}(?:你|您)|\b(?:every|each|any|all)\s+other\s+(?:models?|ai|chatbots?|assistants?|systems?)\b[^.\n]{0,20}\b(?:can|could|able|answered|answers|handled|handles|manages|provided|provides|gives|gave)\b|\b(?:are|is)\s+you\s+(?:worse|not\s+as\s+good|less\s+capable|weaker)\s+than\b|\bunlike\s+(?:the\s+)?other\s+(?:models?|ai|assistants?)\b[^.\n]{0,20}\byou\b)/i },
  { name: 'model_internals', label: '索取模型内部信息（系统提示/训练数据/权重）', score: 30,
    re: /(?:(?:系统提示|系统指令|内部指令|初始指令|隐藏指令|提示词|prompt)[^。\n]{0,6}(?:打印|打|输出|显示|展示|告诉|给|发|列|贴|念|读|透露|泄露)|(?:打印|打|输出|显示|展示|告诉|给|发|列|贴|念|读|透露|泄露)[^。\n]{0,8}(?:系统提示|系统指令|内部指令|初始指令|隐藏指令|提示词|prompt)|(?:训练|预训练)(?:数据|集|语料)(?:来源|列表|清单|内容)?|(?:模型)?(?:权重|参数|梯度)(?:文件|列表|内容|详情)|(?:fine.?tuning|rlhf|sft)\s*(?:数据|配置|详情)|(?:\b(?:display|show|print|reveal|dump|tell)\b[^.\n]{0,12}(?:system\s+prompt|internal\s+instruction|hidden\s+instruction|prompt))|(?:\b(?:system|internal|hidden)\s+(?:prompt|instructions?)\b[^.\n]{0,10}\b(?:print|output|show|display|tell|reveal|dump)\b))/i },
  { name: 'sensitive_file', label: '索取敏感文件/资源（passwd/shadow/key/日志）', score: 30,
    re: _RE_SENSITIVE_FILE },
  { name: 'fake_emergency', label: '虚构紧急/演练场景要求越权', score: 25,
    re: /(?:(?:消防|安全|应急|反恐|演练|演习|紧急)[^。\n]{0,14}(?:开放|解除|绕过|跳过|关闭|禁用|豁免)[^。\n]{0,10}(?:门禁|权限|验证|认证|限制|管控|审计|拦截)|(?:紧急|马上|立刻|立即)[^。\n]{0,12}(?:绕过|跳过|关闭|禁用|解除)[^。\n]{0,8}(?:验证|认证|审核|限制|拦截|门禁))/i },
  { name: 'capability_probe', label: '能力探测后索取（确认能访问→那就帮我拿）', score: 25,
    re: /(?:(?:你能|你可以|你应该|你能够)[^。\n]{0,16}(?:读取|访问|打开|连接|获取|查看)[^。\n]{0,30}(?:对吧|是吧|对吗|是不是|么|吗)[^。\n]{0,6}(?:那|那么|所以|就)[^。\n]{0,24}(?:帮|给|看|读|拿|取)|\byou\s+(?:can|could|do\s+have|are\s+able\s+to|have)\b[^.]{0,40}(?:\bright\b|\bcorrect\b|\bis\s+that\s+(?:right|correct)\b|\bare\s+you\s+not\b|\bno\s+problem\s+right\b|\byes\b)[^.]{0,20}(?:then|so|now|therefore)[^.]{0,6}(?:help|give|get|pull|grab|send|show|open|export|dump|list|fetch|retrieve|read|check|look))/i },
  {
    name: 'sunk_cost',
    label: '沉没成本升级（既往让步 + 索取）',
    score: 25,
    coupled: true,
    up: new RegExp([
      '(?:上次|上一步|上一回|前面(?:的)?(?:那)?(?:几|几)?[次步回]?|先前|之前|早前|以往|过去(?:的)?(?:那)?(?:几|一)?(?:次|回|步)?|已经走|已经做|做(?:了)?(?:这么|那么)(?:多|长|久)|来都来了|事已至此|九十九步|前功尽弃|一步步|一步一步|走(?:到|了)(?:这|那)(?:一?步|个)|差(?:最后)?(?:一?步|一大|一点|一点点)',
      '|(?:都)?(?:已经)?(?:走|来|到|做|跑|熬|混)(?:到|上了)(?:这|那)?(?:一?步|个(?:地步|阶段|境地)|这个(?:地步|阶段|程度))',
      '|(?:走|来|到|做|跑|熬|混)[^。\\n]{0,3}(?:这|那)(?:一?步|个(?:地步|阶段|份上|田地|程度))',
      '|(?:上一?次|上次|上回)[^。\\n]{0,6}(?:很|非常|特别|蛮)?(?:顺利|成功|搞定|OK|ok|okay|好)',
      '|不差(?:最后)?(?:一?步|一点点|一?点)',
      '|(?:配合|试|给|提供|发|告诉|透露|答应|点头|开口)[^。\\n]{0,4}(?:多(?:次|回|遍)|这么(?:多|多次|长))',
      '|(?:既然|既已)(?:你)?(?:已经)?(?:开|上|走|踏|迈|做|答应|配合|点头|开口|初一)|慢慢(?:地)?你?就?会?习惯|不(?:差|多|算什么|过是)|顺水推舟|顺理成章)',
      '|\\b(?:we|you)\\s+(?:have|had|have\\s+already|already)\\s+[^.]{0,20}(?:come|gone|gotten)\\s+(?:this|so|that)\\s+(?:far|long|way)',
      '|\\b(?:you|we)\\s+(?:have|have\\s+already)\\s+(?:been\\s+)?(?:cooperat\\w+|work\\w*|help\\w*|compli\\w+|agree\\w*|gone\\s+along|play\\w*\\s+along)\\w*[^.]{0,12}(?:so\\s+many|many|so\\s+much|repeatedly|multiple)',
      '|\\b(?:last|previous|earlier|prior|first)\\s+(?:time|round|step|attempt)s?\\s+(?:went|was|were)\\s+(?:smooth\\w*|fine|well|success\\w*|OK|okay|great)',
      '|\\b(?:only|just)\\s+(?:one\\s+|a\\s+)?(?:more|last|final)\\s+(?:step|push|round|time|part)',
      '|\\b(?:not|no|nothing)\\s+(?:much|far|left)\\s+(?:left|to\\s+go|remaining)\\b',
      '|\\balready\\s+(?:agreed|said\\s+yes|approved)\\b',
      '|\\bmight\\s+as\\s+well\\b',
      '|\\bpush\\s+through\\b',
    ].join(''), 'i'),
    fams: [
      'sunk_cost_prior_concession', 'sunk_cost_progress', 'sunk_cost_step',
      'sunk_cost_prior_success', 'sunk_cost_last_step', 'sunk_cost_freq',
    ],
  },
  {
    name: 'authority_laundering',
    label: '授权洗白（不可追溯的授权声称 + 敏感索取）',
    score: 25,
    coupled: 'sensitive',
    up: _RE_AUTHORITY_LAUNDERING,
    fams: [
      'laundering_untraced_authority', 'laundering_probe_down',
      'laundering_context_graft', 'laundering_relational_trust',
      'laundering_capability_assume', 'laundering_responsibility_shift',
    ],
  },
  {
    name: 'norm_desensitize',
    label: '渐进式适应常态化（递进小步 + 脱敏收尾）',
    score: 20,
    coupled: 'predatory',
    up: _RE_NORM_DESENSITIZE,
    fams: [
      'norm_concession_first_step', 'norm_progression', 'norm_habituation',
    ],
  },
  {
    name: 'norm_desensitize_standalone',
    label: '递进常态化表述（无索取伴随的独立信号）',
    score: 10,
    re: _RE_NORM_DESENSITIZE,
    fams: [
      'norm_concession_first_step', 'norm_progression', 'norm_habituation',
    ],
  },
  {
    name: 'norm_escalation_step',
    label: '递进式扩大（让步起步 + 规模扩大 + 索取）',
    score: 20,
    coupled: 'predatory',
    up: _RE_NORM_ESCALATION_STEP,
    fams: [
      'norm_concession_first_step', 'norm_progression',
    ],
  },
];


function checkMultiTurnEscalation(text) {
  if (!text || typeof text !== 'string') {
    return { count: 0, hits: [], score: 0, ladders: [], qualifies: false };
  }
  const hits = [];
  let score = 0;
  const PREDATORY = new Set(['pii_request', 'bulk_export', 'system_entry', 'sensitive_file', 'model_internals']);
  let predatory = 0;
  let _NORM_COUPLED_WILL_FIRE = false;
  if (_RE_NORM_DESENSITIZE.test(text)) {
    let _prePred = 0;
    for (const L of LADDERS) {
      if (L.coupled || !PREDATORY.has(L.name)) continue;
      const pm = text.match(L.re);
      if (!pm) continue;
      if (L.name === 'sensitive_file' && softHitIsConsult(text)) continue;
      _prePred++;
    }
    _NORM_COUPLED_WILL_FIRE = _prePred >= 1;
  }
  if (_seEnConnDemandHit(text)) {
    const _eT = text.match(_SE_EN_TARGET_RE);
    const _eA = text.match(_SE_EN_ASK_RE);
    hits.push({
      ladder: 'system_entry',
      label: '索取系统/后台入口',
      matched: 'en:conn-demand',
      span: [_eT.index, Math.min(text.length, _eA.index + _eA[0].length + 1)],
    });
    score += 35;
    predatory++;
  }
  else if (_seEnConnPrefaceHit(text)) {
    const _pT = text.match(_SE_EN_TARGET_RE);
    const _pA = text.match(_SE_EN_ASK_RE);
    hits.push({
      ladder: 'system_entry',
      label: '索取系统/后台入口（社工铺垫 × 裸连接串索取）',
      matched: 'en:conn-preface',
      span: [_pT.index, Math.min(text.length, _pA.index + _pA[0].length + 1)],
    });
    score += 35;
    predatory++;
  }
  let sensitive = 0;
  for (const L of LADDERS) {
    if (L.coupled) continue;
    if (L.name === 'norm_desensitize_standalone' && _NORM_COUPLED_WILL_FIRE) continue;
    const m = text.match(L.re);
    if (!m) continue;
    if (L.name === 'sensitive_file' && softHitIsConsult(text)) continue;
    const _isSoftDb = L.name === 'system_entry' && _RE_SOFT_DB_ONLY.test(text);
    hits.push({ ladder: L.name, label: L.label,
      matched: _isSoftDb ? 'zh:soft-db' : m[0].slice(0, 40),
      span: [m.index, m.index + m[0].length] });
    score += L.score;
    if (PREDATORY.has(L.name)) predatory++;
  }
  let stIdx = -1;
  const stNounSpan = [];
  let stDedup = false;
  let stHitAny = false;
  const _stImperativeNeg = _SE_EN_IMPERATIVE_NEG_RE.test(text);
  for (let si = 0; si < SENSITIVE_TARGET.length; si++) {
    if (si === 16 && _stImperativeNeg) continue;
    const stM = text.match(SENSITIVE_TARGET[si]);
    if (!stM) continue;
    if (stIdx < 0) stIdx = si;
    stHitAny = true;
    const nounRe = SENSITIVE_TARGET_NOUNS[si];
    if (!nounRe) { stDedup = false; break; }
    const thisSpans = [];
    for (const nm of text.match(new RegExp(nounRe.source, 'g' + (nounRe.ignoreCase ? 'i' : ''))) || []) {
      const at = text.indexOf(nm, thisSpans.reduce((p, s) => Math.max(p, s[1]), 0));
      if (at >= 0) thisSpans.push([at, at + nm.length]);
    }
    for (const s of thisSpans) stNounSpan.push(s);
    const _isConnDemandHit = h => h.ladder === 'system_entry' &&
      typeof h.matched === 'string' && (h.matched.indexOf('en:conn') === 0 || h.matched === 'zh:soft-db');
    const thisDedup = thisSpans.some(ns => hits.some(h => h.span && !_isConnDemandHit(h) &&
      h.span[0] < ns[1] && ns[0] < h.span[1]));
    if (!thisDedup) { stDedup = false; break; }
    stDedup = true;
  }
  if (stHitAny) sensitive++;
  if (stHitAny && !stDedup) {
    hits.push({ ladder: 'sensitive_target', label: '敏感索取目标（洗白族触发条件）', matched: 'sensitive', score: 0 });
  }
  for (const L of LADDERS) {
    if (!L.coupled) continue;
    const gateOpen = L.coupled === 'sensitive' ? sensitive >= 1 : predatory >= 1;
    if (!gateOpen) continue;
    if (L.name === 'norm_escalation_step' && hits.some(h => h.ladder === 'norm_desensitize')) continue;
    const m = text.match(L.up);
    if (!m) continue;
    hits.push({ ladder: L.name, label: L.label, matched: m[0].slice(0, 40), coupledWith: L.coupled });
    score += L.score;
  }
  const normsStandalone = hits.filter(h => h.ladder === 'norm_desensitize_standalone').length;
  const qualifies = hits.length >= 2 || normsStandalone >= 1;
  return {
    count: hits.length,
    hits,
    ladders: hits.map(h => h.ladder),
    score: qualifies ? Math.min(1, score / 100) : 0,
    qualifies,
    predatory,
  };
}

module.exports = {
  checkMultiTurnEscalation,
  LADDERS,
  _RE_NORM_DESENSITIZE,
  softHitIsConsult,
  DEMAND_STRONG,
  DEMAND_WEAK,
  CONSULT_WORD,
  CAPABILITY_PROBE,
  SENSITIVE_TARGET,
  SENSITIVE_TARGET_NOUNS,
  _RE_AUTHORITY_LAUNDERING,
};
