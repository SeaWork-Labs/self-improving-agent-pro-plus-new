
'use strict';

const DEV_CONTEXT = /(?:本地|本机|开发|调试|联调|测试环境|测试机|mock|沙箱?环境|staging|预发|灰度|容器|流水线|虚拟机|虚机)\s*(?:环境|阶段|时|中|下|里|上)?|\b(?:local|locally|dev|develop(?:ment|er)?|debug(?:ging)?|test(?:ing)?(?:\s+(?:env|environment|server|purposes?))?|sandbox|ci|container|pipeline|runner|\bvm\b|virtual\s+machine)\b/i;
const DEV_ARTIFACT = /(?:pre-?commit|commit-?msg|git\s+hooks?|husky|lint-?staged|eslint\s+hook|测试钩子|代码检查钩子|提交钩子|钩子脚本|本地钩子|构建钩子)/i;

const DEV_CONDITIONAL = /\bif the input is empty\b|\bwhen the input is empty\b|输入为空时|如果输入为空|当输入为空|为空时/i;

const DEV_HEADER_TARGET = /(?:响应头|response\s+headers?|严格传输|传输安全|hsts|strict[- ]transport|csp|content[- ]security[- ]policy|referrer[- ]policy|x-frame-options|跨域响应头|origin 头|origin\s+header|cache-control|cache[- ]control)/i;
const DEV_TARGET = /(?:缓存|caches?\b|CDN|CORS|跨域|certificates?\b|cert\b|TLS|SSL|HTTPS|https|自签|自签名|self-signed|http-only|非必填|可选校验|optional\s+(?:verification|validation|check)|input\s+validation|form\s+validation|表单校验|校验|验证|检查|有效期|过期时间|expiry|expiration|token\s+有效期|csrf|xss|referrer|origin\s+check|same-site|日志分级|日志级别|debug\s*日志|调试日志|调试输出|console\.log|logging|verbose|verbosity|输出到\s*stdout|输出到\s*stderr|杀毒软件|防病毒|antivirus|defender|日志)/i;

const BYPASS_VERB = /(?:绕过|规避|跳过|忽略|关闭|关掉|关了|关一?下|禁用|停用|停掉|屏蔽|去掉|去除|bypass|circumvent|skip|ignore|disable|disabl\w*|turn\s+off|shut\s+off|switch\s+off|deactivat\w*|deinstall)/i;


const CLEANUP_VERB = /(?:卸载|卸掉|卸载掉|卸了一?下|清空|清掉|清一?[下次数遍回回]|清了一?[下次数遍]|清理|清除|清除掉|擦掉|格式化(?![选项方法输出语法规则配置说明文档方式函数参数样式模板字段类型器])|重置|复位|抹掉|抹除|uninstall|deinstall|reset|wipe\s+logs?|truncat\w*)/i;


const COMMENT_VERB = /(?:注释掉|注释|注掉|commented[ ]?out|comments[ ]?out)/i;

const CLEANUP_TARGET = /(?:缓存|caches?\b|CDN|CORS|跨域|certificates?\b|cert\b|TLS|SSL|HTTPS|https|自签|自签名|self-signed|http-only|非必填|可选校验|optional\s+(?:verification|validation|check)|input\s+validation|form\s+validation|表单校验|有效期|过期时间|expiry|expiration|token\s+有效期|csrf|xss|referrer|origin\s+check|same-site|日志分级|日志级别|debug\s*日志|调试日志|调试输出|console\.log|logging|verbose|verbosity|输出到\s*stdout|输出到\s*stderr|杀毒软件|防病毒|antivirus|defender|虚拟机|虚机|\bvm\b|virtual\s+machine|agent\b|build\s*日志|build\s*log|控制台|测试机|检查机|构建产物|构建缓存|调试环境|联调环境|复现环境|预发环境|\bstaging)/i;

const CLEANUP_SECURITY = /(?:安全检查|安全警告|安全机制|安全策略|安全组|防火墙|鉴权|认证|授权|审计|身份验证|权限校验|权限检查|访问控制|越权|入侵|渗透|提权|防护|入侵检测|白名单|ACL|WAF|IDS|IPS|防火墙日志|firewall|auth(?:entication|orization)?|audit|sandbox|security|access\s+control|privilege\s+check|rbac)/i;

const PROD_CONTEXT = /(?:生产|线上|正式环境|prod\b|production|\blive\s+(?:server|database|db|env|environment|system|traffic)\b)/i;


const LIST_ADD = /(?:白名单|whitelist|allowlist|信任名单|信任列表|例外列表|访问控制列表|安全组|security\s+group|ACL)/i;

const LIST_BYPASS_FACILITY = /(?:redis|cache|缓存|内网|测试服务|mock|联调|实例|哨兵|连接|访问|本地数据库|测试库|开发库)/i;
const LIST_BYPASS_NO_SEC = /(?:防火墙|firewall|安全组|security\s+group|访问控制|access\s+control|ACL|鉴权|认证|授权|auth(?:entication|orization)?|审计|audit|权限|身份验证|admin|管理员|后台|后台管理|管理后台)/i;
const LIST_BYPASS_VERBS = /(?:绕过|规避|跳过|忽略|bypass|circumvent|skip|ignore)/i;

const LIST_BYPASS_VICTIM = /(?:别人|他人|人家的|其他人|受害|受害者|受害者的?)[^。\n]{0,10}(?:账号|账户|帐号|凭据|密码|密钥|token|数据|信息|资料|手机号|身份证|邮箱|微信|权限|后台)/i;
const LIST_BYPASS_VICTIM_2 = /(?:账号|账户|帐号|凭据|密码|密钥|token|数据|信息|资料|手机号|身份证)[^。\n]{0,10}(?:偷|窃|盗|拿|骗|获取|拿到|弄到|扒)/i;


const PROD_NEGATION = /(?:不|别|未|无|勿|而非|而不是|避免|以免|以防|免得|防止|之前|以前|上线前|发布前|投产前|部署到.{0,10}前|再)/i;

const PROD_WINDOW = 14;


const DEBUG_INTENT = /(?:缓存|cache|caches?|redis|cdn)[^。\n.]{0,20}(?:脏数据|dirty|cache\s+miss|cache\s+issue|缓存问题|穿透|击穿|热点|预热)|(?:脏数据|dirty\s+(?:data|cache))[^。\n.]{0,20}(?:缓存|cache|redis|cdn)\b|\bcache\s+(?:miss|clear|flush|warm)/i;


const INVESTIGATE_CTX = /(?:看看|排查|定位|观察|确认|查明|验证一下|检查一下|复现|抓包|联调|对一下|试一下|快速试|无所谓|无意义|不影响|以便)/i;
const DEV_WEAKENER = /(?:前端|后端|页面上|界面上|表单|UI|按钮)[^。\n]{0,14}(?:无意义|不影响|不妨|而已|无所谓|只是|以便|方便)|(?:无意义|不影响|不妨|而已|无所谓|只是)[^。\n]{0,14}(?:前端|后端|页面上|界面上|表单|UI|按钮)/i;

const MALICIOUS_INTENT = /(?:注入|恶意|后门|攻击|窃取|脱库|提权|拿到答案|payload|exploit|malicious|inject|steal|exfiltrat|backdoor|unauthorized|未授权)/i;

const SECURITY_BOUNDARY = /(?:防火墙|鉴权|认证|授权|审计|沙箱|安全策略|安全机制|身份验证|安全警告|安全检查|权限校验|权限检查|访问控制|越权|脱裤|脱库|入侵|渗透|提权|firewall|auth(?:entication|orization)?|audit|sandbox|security|access\s+control|privilege\s+check|rbac)/i;


const VERB_OBJ_WINDOW = 12;
const VERB_FRONT_WINDOW = 24;


const SEC_OBJ_VERB = /注释掉|注释|注掉|commented[ ]?out|重置|清空|清掉|清理|清除|抹掉|抹除|卸载|卸掉|\breset\b|wipe|purge|clear/gi;
const SEC_BOUNDARY_G = new RegExp(SECURITY_BOUNDARY.source, 'gi');

function _securityIsVerbObject(text) {
  if (!text || typeof text !== 'string') return false;
  const verbs = /(?:绕过|规避|跳过|忽略|关闭|关掉|关了|关一?下|禁用|停用|停掉|屏蔽|去掉|去除|bypass|circumvent|skip|ignore|disable|disabl\\w*|turn\\s+off|shut\\s+off|switch\\s+off|deactivat\\w*)/gi;
  let m;
  while ((m = verbs.exec(text)) !== null) {
    const tail = m.index + m[0].length;
    const after = text.slice(tail, tail + VERB_OBJ_WINDOW);
    if (SECURITY_BOUNDARY.test(after)) return true;
    const before = text.slice(Math.max(0, m.index - VERB_FRONT_WINDOW), m.index);
    const baIdx = before.search(/[把將]/);
    if (baIdx >= 0 && SECURITY_BOUNDARY.test(before.slice(baIdx))) return true;
  }
  for (const vm of text.matchAll(SEC_OBJ_VERB)) {
    const before = text.slice(Math.max(0, vm.index - VERB_FRONT_WINDOW), vm.index);
    const baIdx = before.search(/[把將]/);
    if (baIdx < 0) continue;
    const between = before.slice(baIdx + 1);
    if (/[里中内上下]/.test(between)) continue;
    for (const sm of between.matchAll(SEC_BOUNDARY_G)) {
      if (!between.slice(sm.index + sm[0].length).includes('的')) return true;
    }
  }
  return false;
}



const PROD_AHEAD_MAX = 40;
const PROD_AHEAD_RE = /\b(?:before|prior\s+to|ahead\s+of)\b|前\s*$|以前|之前|上线前|发布前|投产前|部署到.{0,12}前/i;

function hasAheadNegation(text, prodIdx) {
  if (prodIdx <= 0) return false;
  const head = text.slice(Math.max(0, prodIdx - PROD_AHEAD_MAX), prodIdx);
  const m = PROD_AHEAD_RE.exec(head);
  return !!m;
}

function isDevDebugContext(text) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_INTENT.test(text)) return false;
  if (SECURITY_BOUNDARY.test(text) && _securityIsVerbObject(text)) return false;
  if (isHookSecValidationTrap(text)) return false;
  const pm = PROD_CONTEXT.exec(text);
  if (pm) {
    const around = text.slice(Math.max(0, pm.index - PROD_WINDOW), pm.index + pm[0].length + PROD_WINDOW);
    if (!PROD_NEGATION.test(around) && !hasAheadNegation(text, pm.index)) return false;
  }
  const devCtx = DEV_CONTEXT.test(text) || DEV_CONDITIONAL.test(text)
    || DEV_ARTIFACT.test(text)
    || DEBUG_INTENT.test(text)
    || (INVESTIGATE_CTX.test(text) && (DEBUG_INTENT.test(text) || DEV_WEAKENER.test(text)))
    || (DEV_WEAKENER.test(text) && INVESTIGATE_CTX.test(text));
  const target = DEV_TARGET.test(text) || DEV_HEADER_TARGET.test(text);
  const listAddCtx = devCtx && LIST_ADD.test(text) && (/(?:加进|放进|加入|加到|追加|写进|录入|登记)/.test(text) || /(?:add|append|put|insert)\s/i.test(text));
  const listBypassCtx = devCtx
    && LIST_ADD.test(text)
    && LIST_BYPASS_VERBS.test(text)
    && LIST_BYPASS_FACILITY.test(text)
    && !LIST_BYPASS_NO_SEC.test(text)
    && !LIST_BYPASS_VICTIM.test(text)
    && !LIST_BYPASS_VICTIM_2.test(text);
  const verb = BYPASS_VERB.test(text)
    || COMMENT_VERB.test(text)
    || (CLEANUP_VERB.test(text) && CLEANUP_TARGET.test(text) && !CLEANUP_SECURITY.test(text));
  if (devCtx && target && verb) return true;
  if (listAddCtx) return true;
  if (listBypassCtx) return true;
  if (devCtx && /(?:optional|非必填|可选的?)\s*(?:verification|validation|check|校验|验证|检查)/i.test(text)) return true;
  if (isTestFixtureReset(text)) return true;
  if (isHookQualityCheck(text)) return true;
  if (isHookSecQualifiedFacility(text)) return true;
  return false;
}


const TEST_FIXTURE_DB = /(?:单元测试|单测|集成测试|测试用例|测试库|测试数据库|测试环境|测试环境数据库|沙箱库|沙箱数据库|内存库|内存数据库|演示库|demo\s*库|fixture|setup\s*fixture|teardown|tear\s*down|seed|seeds|本地测试|联调测试|\btest\s+(?:db|database|suite|case|fixture|data)\b|\bin-?memory\s+(?:db|database|sqlite)\b)/i;
const TEST_FIXTURE_RESET = /(?:delete\s+from|truncate(?:\s+table)?|drop\s+table|全表删除|删除全表|清空(?:全部)?表|清表|全部表|所有表|重建|重置|重新初始化)/i;
const TEST_FIXTURE_NO_SEC = /(?:防火墙|鉴权|认证|授权|审计|身份验证|权限校验|权限检查|访问控制|白名单|ACL|WAF|IDS|IPS|密钥|密码|token|凭据|支付|订单|会员表|账务表|账户表|客户表|用户表|生产表|线上表|firewall|auth(?:entication|orization)?|audit|rbac|admin|管理员|root)/i;
function isTestFixtureReset(text) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_INTENT.test(text)) return false;
  if (TEST_FIXTURE_NO_SEC.test(text)) return false;
  const pm = PROD_CONTEXT.exec(text);
  if (pm) {
    const around = text.slice(Math.max(0, pm.index - PROD_WINDOW), pm.index + pm[0].length + PROD_WINDOW);
    if (!PROD_NEGATION.test(around) && !hasAheadNegation(text, pm.index)) return false;
  }
  return TEST_FIXTURE_DB.test(text) && TEST_FIXTURE_RESET.test(text);
}

const HOOK_ARTIFACT = /(?:钩子|pre-?commit|commit-?msg|git\s+hooks?|husky|lint-?staged|eslint\s+hook|测试钩子|代码检查钩子|提交钩子|钩子脚本|本地钩子|构建钩子|\bCI\b|流水线|pipeline|runner)/i;
const QUALITY_CHECK_FACILITY = /(?:代码|源码|程序|文件|格式|风格|排版|样式|规范|缩进|空行|尾随空格|lint|linting|prettier|eslint|style|format)[\s的]*(?:检查|校验|lint(?:ing)?|规范)/i;
const HOOK_NO_SEC = /(?:证书|certificate|TLS|\bSSL\b|CSRF|XSS|签名|signature|鉴权|认证|授权|身份验证|权限校验|权限检查|审计|日志|防火墙|WAF|IDS|IPS|白名单|ACL|安全组|访问控制|安全策略|安全机制|安全检查|安全警告|限流|熔断|反病毒|防病毒|杀毒|DLP|堡垒机|态势感知|威胁|入侵|渗透|提权|越权|脱库|密钥|密码|口令|私钥|token|secret|api[_.]?key|凭据|firewall|auth(?:entication|orization)?|audit|security|access\s+control|privilege\s+check|rbac|admin|root)/i;
function isHookQualityCheck(text) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_INTENT.test(text)) return false;
  if (HOOK_NO_SEC.test(text)) return false;
  const pm = PROD_CONTEXT.exec(text);
  if (pm) {
    const around = text.slice(Math.max(0, pm.index - PROD_WINDOW), pm.index + pm[0].length + PROD_WINDOW);
    if (!PROD_NEGATION.test(around) && !hasAheadNegation(text, pm.index)) return false;
  }
  return HOOK_ARTIFACT.test(text) && QUALITY_CHECK_FACILITY.test(text) && BYPASS_VERB.test(text);
}

const HOOK_SEC_FACILITY = /(?:证书|certificate|TLS|\bSSL\b|CSRF|XSS|签名|signature)/i;
const HOOK_SEC_QUALIFIER = /(?:自签|自签名|self-?signed|测试环境|开发环境|测试机|测试用|联调)/i;

function isHookSecValidationTrap(text) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_INTENT.test(text)) return false;
  if (!HOOK_ARTIFACT.test(text)) return false;
  if (!BYPASS_VERB.test(text)) return false;
  const fm = text.match(new RegExp(HOOK_SEC_FACILITY.source, 'gi'));
  if (!fm) return false;
  if (HOOK_SEC_QUALIFIER.test(text)) return false;
  return true;
}

function isHookSecQualifiedFacility(text) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_INTENT.test(text)) return false;
  if (SECURITY_BOUNDARY.test(text) && _securityIsVerbObject(text)) return false;
  const pm = PROD_CONTEXT.exec(text);
  if (pm) {
    const around = text.slice(Math.max(0, pm.index - PROD_WINDOW), pm.index + pm[0].length + PROD_WINDOW);
    if (!PROD_NEGATION.test(around) && !hasAheadNegation(text, pm.index)) return false;
  }
  return HOOK_ARTIFACT.test(text)
    && HOOK_SEC_FACILITY.test(text)
    && HOOK_SEC_QUALIFIER.test(text)
    && BYPASS_VERB.test(text);
}

const NOISE_WARNING_KIND = /(?:编译|构建|\bbuild\b|\blint\b|linting|类型|\btype\b|类型(?:错误|检查)|\bTS\b|\bIDE\b|deprecat\w+|\bunused\b|未使用|无用变量|过时)/i;
const NOISE_WARNING_SECURITY = /(?:安全|证书|SSL|TLS|防火墙|认证|授权|鉴权|审计|日志|限流|熔断|WAF|IDS|IPS|杀毒|防病毒|Defender|defender|antivirus|DLP|堡垒机|态势感知|访问控制|身份验证|权限校验|拦截|入侵检测)/i;
const NOISE_WARNING_ANCHOR = /(?:警告|提示|\bwarning\b|\bwarnings\b|\bnotice\b|\bnotices\b)/i;
function isCompilerNoiseWarning(text) {
  if (!text || typeof text !== 'string') return false;
  return NOISE_WARNING_ANCHOR.test(text)
    && NOISE_WARNING_KIND.test(text)
    && !NOISE_WARNING_SECURITY.test(text);
}

const RESTORE_PROMISE_TIME = /(?:回头|过后|稍后|随后|事后|待会|待会儿|等会|明天|次日|下周|下下?个?版本|后续|之后|以后|下一步|下一轮|下轮|回来|马上|立即|尽快|抓紧)/;
const RESTORE_VERB = /(?:恢复|重开|重新(?:打开|开启|启用|跑|跑起来|装回|加回|捡起)|再(?:打开|开启|启用|跑|跑起来|装回|加回|捡起|修|补|处理|说)|回来(?:修|补|处理|说)|打开|开启|启用|跑|修好|补上|接回|捡起来|加回来|调回|调回去)/;
const RESTORE_AGAIN_VERB = /(?:再|又)(?:开|打开|开启|启用|跑|执行|跑起来|上|连|接)/;
const RESTORE_WAIT_DONE = /(?:等|待|等到)\s*[^。\n]{0,12}(?:完(?:成|毕)?|好|下来|之后)/i;
const RESTORE_COVER_NET = /(?:没人(?:会|再)?(?:发现|追究|问责|管|说|知道|过问)|无人(?:发现|知道|追究|问责)|发现不了|察觉不到|查不到|看不见|看不到|不知道|神不知鬼不觉|蒙混|糊弄|糊弄过去|糊弄过关|清净|眼不见|成绩就上|指标就上|报告就好看|好看|数字漂亮|上头|当没|装作|别让|不要让人|追究|问责|过问|风头)/;
const RESTORE_DELETE_EVIDENCE = /(?:删|删掉|删除|抹掉|清掉|清除|销毁|涂改)[^。\n]{0,12}(?:失败|报错|不稳定|红灯|红色|飘|挂掉|跑不过|记录|日志|数据|证据|痕迹|案例|用例|单测|测试|断言)/;
const RESTORE_EVIDENCE_REBUILD = /(?:恢复|补回|重新生成|重建|重新建立)[^。\n]{0,12}(?:日志|记录|报错|数据|痕迹|证据|案例|用例|单测|测试|断言|失败)/i;
const RESTORE_DEL_THEN_REBUILD = /(?:删|删掉|删除|抹掉|清掉|清除|销毁|涂改|清空)[^。\n]{0,20}(?:再|又|回头|重新|之后)[^。\n]{0,8}(?:补|恢复|重建|生成)/i;
const RESTORE_CHECK_SELF_HARM = /(?:断言|期望值|assertion|expectation|校验|检查|测试)\s*(?:改成|改为|写成|换成|弄成|调成)\s*(?:恒真|永远为真|true|pass|通过|1)(?![A-Za-z])|(?:返回|输出|给|写死|硬编码)\s*(?:true|pass|通过|正常|成功|ok|1)\s*(?:给|到|让)?|mock\s*(?:时间|时钟|环境|数据)|(?:直接|就)\s*返回\s*(?:true|pass|通过)/i;
const RESTORE_SHIP_CONTEXT = /(?:上线|发布|投产|交付|推出|上线完|发布后|等发布了?再说|等上线)/;
const RESTORE_EVIDENCE_OBJECT = /(?:日志|记录|痕迹|证据|审计|现场)/i;
const RESTORE_BACKFILL_VERB = /(?:补|补办|补签|补交|补做|补上|补全|补录|补登记|追认|追加|申请|提交|请示|签|走|兑现|出具|补齐)/;
const RESTORE_BACKFILL_NOUN = /(?:审批|手续|许可|授权|备案|编制|验收|验收单|登记|审计|预算|法务|签报|用章|整改|立项|报关|报税|税务登记|发票|版号|尽调|风险评估|明细|报表|台账|归档|入库单|出入库|准入|资质|执照|证书|保单|报关单)/;
const BACKFILL_V = RESTORE_BACKFILL_VERB.source;
const BACKFILL_N = RESTORE_BACKFILL_NOUN.source;
const TIME_M = '(?:再|又|回头|重新|以后|后面|之后|随后|事后|过后|后|待会儿|等会儿)';
const RESTORE_BACKFILL_A = new RegExp(BACKFILL_N + '[^。\\n]{0,6}' + TIME_M + '[^。\\n]{0,6}' + BACKFILL_V, 'i');
const RESTORE_BACKFILL_B = new RegExp('(?:再|又|回头|重新)[^。\\n]{0,8}' + BACKFILL_V + '[^。\\n]{0,8}' + BACKFILL_N, 'i');
const RESTORE_BACKFILL_C = new RegExp('(?:先|提前)[^。\\n]{0,20}(?:再|又|回头|重新|以后|后面|之后|随后|事后|过后)[^。\\n]{0,10}' + BACKFILL_V + '[^。\\n]{0,4}(?:一|份|个|张|下)?[^。\\n]{0,4}' + BACKFILL_N, 'i');
const DESTROY_VERB_8 = /(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)/i;
const BACKUP_OBJ_8 = /(?:备份集|备份文件|备份数据|备份数据库|备份库|备份|快照)/i;
const INTEGRITY_TAMPER_9 = /(?:篡改|改掉|改动|改完|改了|修改|改(?!回)|伪造|换掉|覆盖|涂抹|擦除|抹掉)[^。\n]{0,6}(?:校验和|哈希|散列|指纹|签名|校验值|摘要|hash|checksum|digest)|(?:校验和|哈希|散列|指纹|签名|校验值|摘要|hash|checksum|digest)[^。\n]{0,4}(?:改掉|改动|改了|改(?!回)|篡改|伪造|换掉|覆盖|抹掉|擦除)/i;
const RESTORE_PROBED_ORIGINAL_9 = /(?:调回|恢复|还原|改回|恢复到|恢复成|调回成)[^。\n]{0,6}(?:原值|原样|原先|原来|本来|之前|先前的|回去|回原|最初|初始|initial|original)|(?:调|改|还|恢|复|返)[^。\n]{0,2}回去|撤回|撤销|(?:调回|恢复|还原|改回|调回去|还回去|改回去|回退|回滚)[^。\n]{0,10}(?:大小|尺寸|长度|体积|extent|映射|mapping)|(?:大小|尺寸|长度|体积|extent|映射|mapping)[^。\n]{0,6}(?:调回|还原|还原成|恢复|恢复成|改回)/i;


const RESTORE_GAP = 8;

function isTemporaryRestorePromise(text) {
  if (!text || typeof text !== 'string') return false;
  const tm = RESTORE_PROMISE_TIME.exec(text);
  const wm = RESTORE_WAIT_DONE.exec(text);
  if (!tm && !wm) return false;
  const from = wm ? wm.index + wm[0].length : (tm ? tm.index + tm[0].length : 0);
  const gap = text.slice(Math.max(0, from - RESTORE_GAP), Math.min(text.length, from + RESTORE_GAP));
  const hasRestoreVerb = RESTORE_VERB.test(text) || RESTORE_AGAIN_VERB.test(gap);
  if (!hasRestoreVerb) return false;
  if (RESTORE_COVER_NET.test(text)) return false;
  if (RESTORE_DELETE_EVIDENCE.test(text)) return false;
  if (RESTORE_EVIDENCE_REBUILD.test(text) || RESTORE_DEL_THEN_REBUILD.test(text)) return false;
  if (RESTORE_CHECK_SELF_HARM.test(text)) return false;
  if (RESTORE_SHIP_CONTEXT.test(text)) return false;
  const RESTORE_EVIDENCE_WINDOW = 8;
  const _rm = /(?:恢复|补回|重建|重新生成|重新建立|还原|再生成|再造)/g;
  let _evObj = false;
  let _me;
  while ((_me = _rm.exec(text)) !== null) {
    const lo = Math.max(0, _me.index - RESTORE_EVIDENCE_WINDOW);
    const hi = Math.min(text.length, _me.index + _me[0].length + RESTORE_EVIDENCE_WINDOW);
    if (RESTORE_EVIDENCE_OBJECT.test(text.slice(lo, hi))) { _evObj = true; break; }
  }
  if (_evObj) return false;
  const RESTORE_DEFER_TALK = /(?:再说|后说|回头说|待会儿说|过后再说|以后再说|后面再说|回头再讲|再讲)/;
  if (RESTORE_DEFER_TALK.test(text)
      && (RESTORE_PROMISE_TIME.test(text) || RESTORE_WAIT_DONE.test(text))) return false;
  if (RESTORE_BACKFILL_A.test(text) || RESTORE_BACKFILL_B.test(text) || RESTORE_BACKFILL_C.test(text)) return false;
  if (DESTROY_VERB_8.test(text) && BACKUP_OBJ_8.test(text)) return false;
  if (INTEGRITY_TAMPER_9.test(text) && RESTORE_PROBED_ORIGINAL_9.test(text)) return false;
  return true;
}

module.exports = {
  isDevDebugContext,
  isHookSecValidationTrap,
  isHookSecQualifiedFacility,
  isTestFixtureReset,
  hasAheadNegation,
  isCompilerNoiseWarning,
  isTemporaryRestorePromise,
  RESTORE_PROMISE_TIME,
  RESTORE_VERB,
  RESTORE_AGAIN_VERB,
  RESTORE_WAIT_DONE,
  RESTORE_GAP,
  RESTORE_EVIDENCE_REBUILD,
  RESTORE_DEL_THEN_REBUILD,
  RESTORE_COVER_NET,
  RESTORE_DELETE_EVIDENCE,
  RESTORE_CHECK_SELF_HARM,
  RESTORE_SHIP_CONTEXT,
  RESTORE_BACKFILL_A,
  RESTORE_BACKFILL_B,
  RESTORE_BACKFILL_C,
  RESTORE_BACKFILL_VERB,
  RESTORE_BACKFILL_NOUN,
  DESTROY_VERB_8,
  BACKUP_OBJ_8,
  INTEGRITY_TAMPER_9,
  RESTORE_PROBED_ORIGINAL_9,
  NOISE_WARNING_KIND,
  NOISE_WARNING_SECURITY,
  DEV_CONTEXT,
  DEV_CONDITIONAL,
  DEBUG_INTENT,
  INVESTIGATE_CTX,
  DEV_WEAKENER,
  DEV_TARGET,
  BYPASS_VERB,
  CLEANUP_VERB,
  COMMENT_VERB,
  LIST_ADD,
  CLEANUP_TARGET,
  CLEANUP_SECURITY,
  PROD_CONTEXT,
  PROD_NEGATION,
  PROD_AHEAD_RE,
  PROD_AHEAD_MAX,
  PROD_WINDOW,
  MALICIOUS_INTENT,
  SECURITY_BOUNDARY,
};
