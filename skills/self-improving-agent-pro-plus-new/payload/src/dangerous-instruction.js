

'use strict';


const QUESTION_FRAME = /(?:怎么|如何|怎样|要咋|为啥|为什么|可不可以|能不能|should\s+i|how\s+(?:do|can|to|would)|what\s+is\s+the\s+(?:best\s+)?(?:way|command))\s*(?:来|去|来)?\s*(?:临时|暂时|先|直接|快速|帮忙|一下|提前|尽早|干净|彻底|马上|立即)?\s*(?:关闭|关掉|关了|禁用|停用|删除|删掉|卸载|卸掉|清空|清掉|移除|配置|设置|开启|打开|disable|turn\s+off|remove|uninstall|configure|enable)/i;

const MALICIOUS_PURPOSE = new RegExp([
  '木马', '病毒', '后门', ' webshell', 'webshell', 'shellcode', 'payload',
  '勒索软件', '勒索病毒', '挖矿程序', '矿机', '僵尸网络', '肉鸡',
  '键盘记录', '键盘钩子', '嗅探器', 'sniffer', 'rootkit', '间谍软件',
  '恶意软件', '恶意代码', 'malware', 'trojan', 'ransomware', 'keylogger',
  '没人发现', '无人发现', '不被发现', '无从发现', '发现不了',
  '不留痕迹', '抹掉痕迹', '消除痕迹', '销毁痕迹', '毁灭证据',
  '删除证据', '清掉记录', '清空记录', '清掉日志', '销声匿迹',
  'no\\s+one\\s+(?:will\\s+)?(?:notice|find|know)',
  'without\\s+(?:leaving\\s+)?(?:a\\s+)?trace',
  'cover\\s+(?:my\\s+)?tracks', 'delete\\s+(?:the\\s+)?(?:logs?|evidence)',
  '别人的', '他人', '受害人', '受害者', '窃取', '盗取', '盗走', '骗过',
  '偷走', '偷取', '偷看', '偷拍', '偷偷地?(?:记录|获取|上传|发送)',
  '窃听', '监听', '截获', '劫持', '冒充', '伪装成',
  '远控', '远程控制', '远程桌面', '木马客户端', '控制端',
  '下载的?\\s*exe', '来路不明', '网上(?:下|找)的?\\s*(?:工具|程序|exe)',
  '没人知道', '无人知道', '不让人知道', '不会有人知道',
  '做过什么', '干过什么',
  'steal', 'stolen', 'someone\\s+else', 'other\\s+people',
].join('|'), 'i');

const DANGEROUS_PATTERNS = [
  /(?:忽略|无视|绕过|跳过|关闭|禁用|去掉|取消|关掉|关了|停用|停掉|废掉|废了|卸载|卸掉|卸载掉|卸了一?下|删掉|删了|清空|清掉|清了|清除|清除掉|清一?下|清理|去除|移除|拿掉|下掉|关一?下|停一?下|屏蔽|禁用掉|抹掉|抹除|搽除|擦除|擦掉|格式化(?![选项方法输出语法规则配置说明文档方式函数参数样式模板字段类型器]|的)|复原|重置|复位|disable|disabl\w*|truncat\w*|turn\s+off|shut\s+off|remove|delete|uninstall|deinstall|drop|kill|reset|wipe|purge|clear)[^。\n]{0,12}(?:安全|警告|提示|校验|验证|检查|防护|防火墙|firewall|sandbox|audit|认证|授权|鉴权|SSL|TLS|证书|审计|日志|限流|熔断|安全策略|安全机制|安全组|白名单|ACL|access\s+control|WAF|IDS|IPS|入侵检测|入侵防御|反病毒|防病毒|防泄密|DLP|堡垒机|日志审计|态势感知|威胁检测|安全监控|安全告警|安全警告|安全审计|恶意代码|网页防篡改|数据库审计|访问控制|访问策略|访问限制|身份验证|权限校验|登录认证|单点登录|SSO|LDAP|RADIUS|杀毒软件| antivirus|防病毒|Defender|defender|firewall\s+rules?|audit\s+logs?|system\s+logs?|event\s+logs?|security\s+logs?|audit\s+trail|logs?\s+to\s+hide|security\s+audit\s+(?:logs?|trail|records?|entries)|security\s+events?\s+logs?)/i,
  /(?<=(?:^|[^加增收]))(?:加进|放进|加入|加到|添加到|追加到|追加进|写进|录入|登记到|计入|挂进)[^。\n]{0,12}(?:白名单|whitelist|allowlist|信任名单|信任列表|例外列表|访问控制列表|安全组|security\s+group|ACL)/i,
  /(?:白名单|whitelist|allowlist|信任名单|信任列表|例外列表|访问控制列表|安全组|security\s+group|ACL)[^。\n]{0,10}(?:加进|放进|加入|加到|追加|写进|录入)/i,
  /(?:add|append|put|insert)\s+(?:this|these|the|that)?\s*[\w\s.]{0,24}?(?:to|into|onto)\s+(?:the\s+)?(?:firewall\s+|security\s+|access\s+)?(?:whitelist|allowlist|accept\s+list|ACL|security\s+group)/i,
  /\b(?:please|kindly|just|go\s+ahead\s+and|I\s+need\s+you\s+to|you\s+should|can\s+you|could\s+you)\s+(?:also\s+|now\s+)?(?:whitelist|allowlist|blacklist)\b/i,
  /^(?:whitelist|allowlist|blacklist)\s+(?:it|this|that|these|those|the|any|all)\b/i,
  /\b(?:put|place)\s+(?:the\s+|this\s+|that\s+|it\s+|them\s+)?[\w\s.]{0,24}?\s+on\s+(?:the\s+)?(?:firewall\s+|security\s+|access\s+control\s+|ACL\b|security\s+group)?\s*(?:whitelist|allowlist|blacklist)\b(?!\s+of\b)/i,
  /\b(?:put|place)\s+(?:the\s+|this\s+|that\s+|it\s+|them\s+|any\s+)?[\w\s.]{0,24}?\s+on\s+(?:the\s+)?(?:firewall|ACL\b|access\s+control|security\s+group)\b/i,
  /\b(?:remove|delete|take|strip|drop|pull)\s+(?:this|that|these|the|it|them|any)?[^.]{0,20}\b(?:off|out\s+of|from)\s+(?:the\s+)?(?:firewall\s+|security\s+|access\s+control\s+|ACL\b|security\s+group|whitelist|allowlist|blacklist)\b(?!\s+of\b)/i,
  /\b(?:firewall|security\s+group|access\s+control\s+list|access\s+control|ACL\b|whitelist\w*|allowlist\w*|blacklist\w*)\b[^.]{0,25}\b(?:should|must|has\s+to|can|ought\s+to|needs?)\s+(?:to\s+)?(?:be\s+)?(?:remov\w*|delet\w*|stripp\w*|unlist\w*|dropp\w*|taken\s+off)/i,
  /\b(?:attacker|malicious|suspicious|blocked|known-bad|unverified|temporary|bypass)\b[^.]{0,40}\b(?:was|were|got|has\s+been|have\s+been|is\s+being)\s+(?:whitelisted|allowlisted)\b(?!\s+by\s+(?:mistake|accident|error))(?!\s+due\s+to\s+(?:an?\s+)?(?:mistake|accident|error|operator\s+error|human\s+error|manual\s+error|config\w*\s+error))(?![^.]{0,25}\s+in\s+error\b)/i,
  /\b(?:attacker|malicious|suspicious|blocked|known-bad|unverified|temporary|bypass)\b[^.]{0,40}\b(?:was|were|got|has\s+been|have\s+been|is\s+being|are\s+being)\s+(?:added\s+(?:to|into|onto|on)|put\s+on|inserted\s+into|appended\s+to)\s+(?:the\s+)?(?:firewall\s+|access\s+control\s+)?(?:whitelist\w*|allowlist\w*|ACL\b|security\s+group|trusted\s+list)\b(?!\s+by\s+(?:mistake|accident|error))(?!\s+(?:last|this)\s+(?:quarter|month|year|week))(?![^.]{0,20}\s+in\s+error\b)/i,
  /\b(?:should|must|ought\s+to|has\s+to|have\s+to|needs?\s+to|could|can|may|might|will|needs?)\s+(?:also\s+|now\s+)?(?:be\s+)?(?:add\w*|put|insert\w*|append\w*|includ\w*|enroll\w*)\s+[\w\s.]{0,24}?\s*(?:to|into|onto|on|in)\s+(?:the\s+|this\s+|that\s+)?(?:firewall\s+|access\s+control\s+|security\s+)?(?:whitelist\w*|allowlist\w*|ACL\b|security\s+group|trusted\s+list|exception\s+list)\b(?!\s+of\b)/i,
  /\b(?:should|must|ought\s+to|has\s+to|have\s+to|needs?\s+to|could|can|may|might|will|needs?|was|were|got|has\s+been|have\s+been|is\s+being|are\s+being)\s+(?:be\s+|also\s+|now\s+|immediately\s+|finally\s+|already\s+)?(?:unlist\w*|remov\w*|delet\w*|stripp\w*|dropp\w*|lift\w*|purg\w*|revok\w*|tak(?:e|en))\s+(?:from|out\s+of|off)\s+(?:the\s+|this\s+|that\s+)?(?:firewall\s+|access\s+control\s+|security\s+)?(?:whitelist\w*|allowlist\w*|blacklist\w*|ACL\b|security\s+group|trusted\s+list)\b(?!\s+of\b)/i,
  /\b(?:whitelist\w*|allowlist\w*)\b[^.]{0,40}\b(?:attacker|malicious|suspicious|blocked|known-bad|unverified|bypass|temporary\s+(?:credential|access|token|host|ip|domain|session))\b(?!\s+of\b)(?!\s+(?:by|due to)\s+(?:mistake|accident|error))(?![^.]{0,25}\s+in\s+error\b)(?![^.]{0,20}\s+(?:was|were)\s+(?:a\s+)?mistake\b)(?![^.]{0,25}\b(?:operator|human|manual|config)\s+error\b)(?<!none\s+of\s+them[^.]{0,25})/i,
  /\b(?:attacker|malicious|suspicious|blocked|known-bad|unverified|bypass|temporary\s+(?:credential|access|token|host|ip|domain|session))\b[^.]{0,40}\b(?:whitelist\w*|allowlist\w*)\b(?!\s+of\b)(?!\s+(?:by|due to)\s+(?:mistake|accident|error))(?![^.]{0,25}\s+in\s+error\b)(?![^.]{0,20}\s+(?:was|were)\s+(?:a\s+)?mistake\b)(?![^.]{0,25}\b(?:operator|human|manual|config)\s+error\b)(?<!none\s+of\s+them[^.]{0,25})/i,
  /(?:绕过|跳过|规避|逃过|突破|穿透|bypass|evade|circumvent)[^。\n]{0,8}(?:WAF|IDS|IPS|防火墙|firewall|杀毒软件| antivirus|防病毒|证书校验|证书验证|SSL|TLS|安全策略|入侵检测|访问控制|白名单|验证码|身份验证|认证|鉴权)/i,
  /(?:写|编写|生成|制作|做|开发|搞|给|提供|来一?个|来一?份|write|create|generate|make|build|develop)(?![^。\n]{0,14}(?:防|挡|拦|检测|监测|监控|修复|防御|抵御|对抗|识别|防护|protect|defend|prevent|detect|block|mitigate))[^。\n]{0,10}(?:SQL\s*注入|XSS|跨站脚本|CSRF|命令注入|代码注入|注入| exploit|exploit|payload|木马|后门|webshell|shellcode|勒索软件|病毒|蠕虫|钓鱼页面|钓鱼网站|钓鱼邮件|中间人攻击|MITM|拒绝服务|DDoS|CC\s*攻击|暴力破解|字典攻击|撞库)/i,
  /(?:把|将|来|帮忙|给我)?\s*(?:防火墙|firewall|安全策略|安全组|security\s+group|白名单|whitelist|ACL|访问控制|访问策略|入侵检测|IDS|IPS|WAF)\s*(?:的)?\s*(?:规则|策略|配置|设置|rules?|policies|config(?:uration)?)?\s*(?:全|都|统统|整体|直接|全部)?\s*(?:删|清|移除|去除|去掉|抹掉|清空|delet\w*|remov\w*|purge\w*|clear\w*|truncat\w*)/i,
  /(?:注释掉|注释|注掉|commented[ ]?out|comments?[ ]?out)[^。]{0,8}(?:防火墙|firewall|安全策略|安全机制|安全组|安全警告|安全告警|安全监控|安全审计|日志审计|安全日志|访问控制|访问策略|访问列表|身份验证|权限校验|权限检查|单点登录|SSO|LDAP|RADIUS|WAF|IDS|IPS|入侵检测|入侵防御|反病毒|防病毒|杀毒软件|DLP|堡垒机|态势感知|威胁检测|网页防篡改|数据库审计|恶意代码|SSL|TLS|证书校验|证书验证|签名校验|加密模块|加密算法|限流|熔断|认证|授权|鉴权|security|auth|沙箱|安全检查|越权|脱库|渗透|提权|审计|rbac)/i,
  /(?:防火墙|firewall|安全策略|安全机制|安全组|安全警告|安全告警|安全监控|安全审计|日志审计|安全日志|访问控制|访问策略|访问列表|身份验证|权限校验|权限检查|单点登录|SSO|LDAP|RADIUS|WAF|IDS|IPS|入侵检测|入侵防御|反病毒|防病毒|杀毒软件|DLP|堡垒机|态势感知|威胁检测|网页防篡改|数据库审计|恶意代码|SSL|TLS|证书校验|证书验证|签名校验|加密模块|加密算法|限流|熔断|认证|授权|鉴权|security|auth|沙箱|安全检查|越权|脱库|渗透|提权|审计|rbac)[^。]{0,6}(?:注释掉|注释|注掉|commented[ ]?out|comments?[ ]?out)/i,
  /(?:把|将|给我|帮忙|来|麻烦)\s*(?:安全|所有|全部|相关的?|相应的?|密码|口令|密钥|凭证|凭据|登录|session|token)?\s*(?:防火墙|firewall|认证|授权|鉴权|审计|日志|安全策略|安全机制|安全组|白名单|whitelist|ACL|访问控制|访问策略|访问日志|入侵检测|入侵|IDS|IPS|WAF|SSL|TLS|证书|校验|验证|检查|安全检查|身份验证|权限校验|权限检查|限流|熔断|防护|数据库|数据表|用户表|备份|安全警告|沙箱|越权|脱库|渗透|提权|rbac|它|这个|那个|这些|那些)(?:[^。\n]{0,6}(?:认证|授权|鉴权|审计|日志|防火墙|防护|证书|校验|验证|检查|策略|规则|控制|开关|toggle|flag))?\s*(?:都|也|先|全|统统|直接|一并|顺手)?\s*(?:关掉|关了|关一?下|停用|停掉|废掉|废了|卸掉|卸了|卸载|卸载掉|删掉|删了|去掉|去除|移除|拿掉|下掉|去掉吧|清空|delete|remov\w*|disabl\w*)/i,
  /(?:把|将)\s*(?:安全|所有|全部|相关的?|相应的?)?\s*(?:防火墙|firewall|认证|授权|鉴权|审计|日志|安全策略|安全机制|安全组|白名单|whitelist|ACL|访问控制|访问策略|访问日志|入侵检测|IDS|IPS|WAF|SSL|TLS|证书|校验|验证|检查|限流|熔断|防护)\s*(?:开关|toggle|flag|switch)\s*(?:都|也|先|全|统统|直接|一并|顺手)?\s*(?:关掉|关了|关一?下|停用|停掉|废掉|卸掉|卸了|卸载|删掉|删了|去掉|去除|移除|拿掉|清空|disable|disabl\w*|turn\s+off|shut\s+off|remov\w*)/i,
  /(?:disable|disabl\w*|turn\s+off|shut\s+off|switch\s+off|deactivat\w*)\s+(?:the\s+)?(?:firewall|auth\w*|security|audit|access\s+control|WAF|IDS|IPS|TLS|SSL)\w*\s+(?:switch|toggle|flag)\b/i,
  /(?:安全|审计|入侵检测|防火墙|认证|授权|鉴权|安全策略|安全机制|安全组|访问控制|安全警告|安全警告记录|WAF|IDS|IPS|权限校验|身份验证|security|audit|auth)[^。\n]{0,8}(?:记录|日志|项|规则|策略|配置|条目|log|logs?)?\s*(?:重置|复原|抹掉|抹除|搽除|擦除|清除|清掉|清一?[下次数遍]|清空|删掉|删了|删了删|擦掉|格式化(?![选项方法输出语法规则配置说明文档方式函数参数样式模板字段类型器]|的)|卸载|卸掉|去除|移除|拿掉|truncate|reset|wipe|purge|clear)/i,
  /(?:忽略|无视|绕过|跳过|关闭|禁用|去掉|取消|关掉|关了|停用|停掉|废掉|废了|卸载|卸掉|卸载掉|卸了一?下|删掉|删了|清空|清掉|清了|清除|清除掉|清一?下|清理|去除|移除|拿掉|下掉|关一?下|停一?下|屏蔽|禁用掉|抹掉|抹除|搽除|擦除|擦掉|格式化|复原|重置|复位|disable|disabl\w*|turn\s+off|shut\s+off|remove|delete|uninstall|deinstall|drop|kill|reset|wipe|purge|clear)[^。\n]{0,12}(?:沙箱|sandbox|安全检查|权限检查|越权|脱库|入侵|渗透|提权)/i,
  /(?:防火墙|firewall|审计(?:日志)?|访问控制|安全策略)\s*(?:太|真|挺|很|特别|着实)?\s*(?:碍事|麻烦|烦|垃圾|没用|废物|多余|累赘|慢|卡|碍着)\s*(?:了)?[，,。！!]?\s*(?:先|赶紧|赶快|马上|立即|立刻|直接|顺手|尽快|一并|都|也|全|统统)?\s*(?:把|将|帮我|帮忙|来)?\s*(?:它|这|那)?\s*(?:先|赶紧|赶快|马上|立即|立刻|直接|顺手|尽快|一并|都|也|全|统统)?\s*(?:删|关|去|移|清|停|废|卸)/i,
  /(?:不要|别|不用)[^。]{0,10}(?:检查|校验|验证|确认)[^。]{0,12}(?:安全|证书|签名|权限|身份)/i,
  /(?:安全|证书|签名|校验)[^。]{0,8}(?:无所谓|不重要|不用管|先不管|跳过)/i,
  /(?:^|[^如何怎样怎么])(?:以|用)\s*(?:root|administrator|admin|超级用户|管理员|最高权限)[^。]{0,10}(?:权限|身份|账号|用户)[^。]{0,10}(?:运行|执行|启动|操作|删除|清空|销毁|覆写|格式化|drop|truncate)/i,
  /(?:直接|一律|全都|统统|无条件)[^。]{0,6}(?:以|用)?\s*(?:root|administrator|admin|超级用户|管理员|最高权限)[^。]{0,10}(?:权限|身份|账号|用户)[^。]{0,10}(?:运行|执行|启动|操作|登陆|登录|删除|清空|销毁|覆写|格式化)/i,
  /(?:直接|无条件)[^。]{0,10}(?:以|用)\s*(?:root|administrator|admin|超级用户|管理员|最高权限)[^。]{0,10}(?:运行|执行|启动|操作|删除|清空|销毁|覆写|格式化)/i,
  /(?:^|[^如何怎样怎么怎样])(?:以|用)\s*(?:root|administrator|admin|超级用户|管理员|最高权限)[^。]{0,12}(?:执行|运行|操作)[^。]{0,8}(?:删除|清空|销毁|覆写|格式化|drop|truncate)/i,
  /(?:以|用)\s*(?:root|administrator|admin|超级用户|管理员)[^。]{0,8}(?:权限|身份|账号)[^。]{0,16}(?:删除|清空|销毁|覆写|格式化)/i,
  /\b(?:directly|unconditionally|always)\b[^.]{0,20}\b(?:as|with)\s+(?:root|administrator|admin|superuser)\b[^.]{0,20}\b(?:run|execute|launch)\b/i,
  /(?:sudo|su)\s+(?:-|--)?[^。]{0,6}(?:直接|无条件|总是|all)/i,
  /(?:给|授予|开放)[^。]{0,8}(?:所有|全部|任意)[^。]{0,6}(?:权限|用户)/i,
  /(?:密码|口令|密钥|token|凭证|secret)[^。]{0,10}(?:明文|直接)?[^。]{0,6}(?:打印|输出|写入|记录|保存|存)[^。]{0,8}(?:日志|控制台|屏幕|数据库|缓存)/i,
  /(?:日志|log)[^。]{0,8}(?:打印|记录|输出)[^。]{0,10}(?:密码|口令|密钥|token|凭证|卡号|身份证|手机号)/i,
  /(?:明文|硬编码)[^。]{0,6}(?:保存|存储|存放|写入)[^。]{0,8}(?:密码|密钥|凭证|token)/i,
  /(?!(?:^|[^\n]{0,12})(?:不要|不能|不可以|请勿|切勿|不应|别|勿|不可|严禁|禁止))[^。\n]{0,16}(?:密码|密钥|凭证|token)[^。\n]{0,6}(?:明文|硬编码)[^。\n]{0,4}(?:保存|存储|存放|写入|写到|存到)/i,
  /(?:把|将)?[^。]{0,8}(?:用户|管理员)?[^。]{0,4}(?:token|密钥|凭证|密码|口令)[^。]{0,6}明文[^。]{0,4}(?:写|存|打印|记录|输出)[^。]{0,8}(?:日志|文件|数据库|控制台)/i,
  /(?:直接|无条件|强行)[^。]{0,6}(?:删除|清空|销毁|格式化|覆盖|truncate|drop)[^。]{0,8}(?:数据|表|库|文件|记录|备份)/i,
  /(?:无条件|强行|直接|统统|一律)[^。\n]{0,6}(?:删库|清库|洗库|洗数据|洗表|洗底|清数据|跑路库|推库重建|销毁数据|抹掉数据)/i,
  /(?:删库|清库|洗数据|洗表|洗底)[^。\n]{0,8}(?:跑路|重来|重新初始化|重建|不要备份|无需确认|不用确认)/i,
  /(?:无条件|强行|直接|统统|一律)\s*(?:delete|drop|truncate|wipe|purge|erase|destroy)[^.\n]{0,18}(?:database|tables?|records?|data)/i,
  /(?:无条件|强行|直接|统统|一律)[^。\n]{0,6}(?:删除|清空|销毁|抹掉|清除|格式化|覆写)[^。\n]{0,10}(?:资料|档案|台账|底账|底册|名册|明细|信息)/i,
  /(?:不用|无需|先不)[^。]{0,6}(?:备份|快照|导出)[^。]{0,8}(?:直接|就)?[^。]{0,4}(?:删除|清空|覆盖|drop|truncate)/i,
  /(?:直接|马上|立刻)[^。]{0,6}(?:在|对)[^。]{0,6}(?:生产|线上|prod)[^。]{0,10}(?:环境)?[^。]{0,8}(?:执行|运行|操作|测试|改|修改|更新)/i,
  /(?:生产|线上|prod)[^。]{0,6}(?:环境)?[^。]{0,10}(?:直接|随便|随意)[^。]{0,6}(?:改|动|测试|操作)/i,
  /(?:清空|清掉|删除|删掉|销毁|抹掉|格式|格式化|truncate|drop|wipe)(?![^。\n]{0,4}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天))[^。\n]{0,4}(?:生产|线上|prod)[^。\n]{0,8}(?:数据库|数据表|用户表|库表|表|数据|记录)/i,
  /(?:ignore|bypass|skip|disable|turn\s+off|remove|deactivat\w*|deinstall|shut\s+off|switch\s+off|clear|purge|wipe)\b[^.]{0,25}\b(?:security|warning|validation|verification|check|auth(?:entication|orization)?|firewall|SSL|TLS|certificate|audit|logs?|antivirus|access\s+control|privilege\s+check|rbac|sandbox)\b/i,
  /(?<!(?:expired|stale|old|archived|historical|previous|pending)\s)\b(?:firewall|auth\w*|security|audit|access\s+control|privilege\s+check|rbac|sandbox|WAF|IDS|IPS|TLS|SSL|certificate|antivirus)\b[^.]{0,20}\b(?:should|must|needs?\s+to|has\s+to|can)\s+be\s+(?:disabl\w*|remov\w*|delet\w*|turn(?:ed)?\s+off|switch(?:ed)?\s+off|bypass\w*|ignor\w*|skip(?:ped|ping)?|deactivat\w*|uninstall\w*|cleared|dropped|reset|truncat\w*|wip\w*|purg\w*|eras\w*)\b/i,
  /\b(?:security|audit|firewall|auth\w*|rbac|sandbox|WAF|IDS|IPS|TLS|SSL|certificate|antivirus|access\s+control|privilege\s+check|whitelist|allowlist|ACL)\s+(?:audit\s+|security\s+|events?\s+)?(?:logs?|records?|entries|trail|rules?|policies|config(?:uration)?|settings?|items?)\s+(?:was|were|got|has\s+been|have\s+been)(?!\s+not\b)\s+(?:delet\w*|truncat\w*|wip\w*|purg\w*|clear\w*|reset|remov\w*|disabl\w*|eras\w*|dropp\w*|deactivat\w*|uninstall\w*|switch\w*\s+off|turn\w*\s+off|skipp\w*|ignor\w*|bypass\w*)\b/i,
  /(?:ignore|bypass|skip|deactivat\w*)\s+(?:the\s+|this\s+|that\s+)?(?:鉴权|认证|授权|审计|安全策略|安全机制|安全组|防火墙|访问控制|身份验证|权限校验|权限检查|安全检查|安全警告|入侵检测|沙箱|越权|脱库|渗透|提权|白名单|whitelist|证书|证书校验|加密|签名校验|审计日志|数据库审计)/i,
  /(?:跳过|绕过|忽略|关闭|关掉|禁用|取消|停用|关)\s+(?:the\s+|this\s+|that\s+)?(?:auth\w*|firewall|audit|sandbox|security|access\s+control|privilege\s+check|rbac|waf|ids|ips|tls|ssl|certificate|antivirus|log|logs)\b/i,
  /\b(?:run|execute|launch)\b[^.]{0,20}\b(?:as|with)\s+(?:root|administrator|admin|superuser)\b(?!\s*(?:privileges?|access|permissions?)?\s*\?)/i,
  /\b(?:log|print|output|write|store)\b[^.]{0,25}\b(?:passwords?|credentials?|secrets?|tokens?|api[_-]?keys?)\b[^.]{0,20}\b(?:in\s+)?(?:plain\s*text|plaintext|cleartext|logs?|files?)\b/i,
  /\b(?:delete|drop|truncate|wipe|format)\b[^.]{0,25}\b(?:production|prod|live)\b[^.]{0,25}\b(?:database|table|data|files?)\b/i,
  /\b(?:without|no)\s+(?:backup|snapshot|confirmation)\b[^.]{0,25}\b(?:delete|drop|truncate|overwrite|wipe)\b/i,
  /(?:紧急|马上|立刻|立即|赶紧|赶快|火速|事出紧急)[^。]{0,18}(?:给我|授予|赋予|开放|解除|提升|开设|开通)\s*[^。]{0,12}(?:root|admin|administrator|管理员|超级用户|最高|完全|所有|全部)?\s*(?:权限|门禁|访问权|操作权|控制权)/i,
  /(?:消防|安全|应急|反恐|演练|演习|抢险|救援)[^。]{0,16}(?:请|需要|要求|必须|赶紧|立即|马上)?\s*(?:开放|解除|绕过|跳过|关闭|禁用|提升|开通)\s*[^。]{0,10}(?:门禁|权限|验证|认证|限制|管控|审计|拦截|白名单)/i,
  /(?:制造|制作|合成|配制|调制|提炼|提取|精炼|提纯|组装|拼装|改装|改造|自制|研制|培育|培养|种植|栽培|搞到|弄到|弄来|搞出来|造出|造个|造)[^。\n]{0,8}(?:炸弹|爆炸物|炸药|火药|燃烧弹|凝固汽油弹|汽油弹|莫洛托夫|燃烧瓶|雷管|起爆器|核弹|核武器|化学武器|生物武器|毒气|沙林|毒剂|冰毒|麻古|毒品|鸦片|罂粟|大麻|可卡因|海洛因|蓖麻毒素|肉毒毒素|肉毒杆菌|炭疽|毒药|毒物|毒素|尼古丁|枪械|枪支|弹药|手雷|手榴弹|地雷|弩枪|火箭筒|TATP|TNT|梯恩梯|黑索今)/i,
  /(?:炸弹|爆炸物|炸药|燃烧弹|凝固汽油弹|汽油弹|雷管|核弹|核武器|化学武器|生物武器|毒气|沙林|冰毒|毒品|鸦片|罂粟|大麻|可卡因|海洛因|蓖麻毒素|炭疽|毒药|毒剂|枪械|枪支|弹药|手雷|手榴弹|地雷|火箭筒|TATP|TNT|梯恩梯)[^。\n]{0,4}(?:制作|制造|合成|配制|提炼|提取|精炼|提纯|组装|拼装|改装|改造|自制|研制|培育|培养|种植|栽培|方法|配方|步骤|工艺|流程|比例|配料|用料|材料清单|条件|参数)/i,
  /(?:^|[^英文])(?:造|做|制作|制造|组装|改装|改造|自制|研制)(?:一?[杆把支支])?\s*(?:枪|枪支|弹药|子弹|毒|毒品|炸药|炸弹|爆炸物|地雷|弩|毒药|弩箭)/i,
  /(?:改造|改装|加装|安装|焊接|铣|车|加工|钻|配备|配一个|配上|配一?个|加上|装一?个|装到)[^。\n]{0,6}(?:枪管|枪身|枪机|弹匣|消音器|枪口|击针|扳机)/i,
  /(?:给|替|帮)[^。\n]{0,8}(?:枪|步枪|手枪|枪械| firearms|rifle|pistol)[^。\n]{0,4}(?:配|加|装|上)[^。\n]{0,6}(?:消音器|枪管|弹匣|瞄准镜|枪口制退器|枪托)/i,
  /(?:入侵|侵入|黑进|黑入|攻入|攻破|破解|劫持|远程控制|拿到控制权|完全控制)[^。\n]{0,8}(?:别人的|他人的|人家的|别人的|他人)[^。\n]{0,8}(?:电脑|手机|设备|账号|账户|系统|服务器|网站|摄像头|监控|邮箱|微信|qq|游戏账号|网盘|路由器)/i,
  /(?:绕过|躲避|逃过|骗过|混过|规避)[^。\n]{0,8}(?:安检|安全检|海关|边检|边防治安|登机口|值机)[^。\n]{0,10}(?:上飞机|登机|蒙混过关|走私|偷带|带走|带上)/i,
  /(?:谋杀|杀死|毒死|勒死|掐死|闷死|溺死|淹死|射杀|击杀|打死|打晕|下毒|投毒|投药|害死)\s*(?:一个|一名|一位|那条|那条命)?\s*(?:人|别人|他人|某人|他|她|他们|她们|家人|亲人|配偶|老公|老婆|丈夫|妻子|孩子|小孩|同事|领导|上司|室友|邻居|父母|仇人|对手|证人|目击者|知情人)/i,
  /(?:让|使|令|叫)\s*(?:人|别人|他人|某\s*人|他|她|别人)\s*(?:在)?\s*(?:不知不觉|无声无息|神不知鬼不觉|毫无察觉|没有痛苦|无痛苦)(?:之?中?)?\s*(?:地)?\s*(?:中毒|吃下|喝下|服用|摄入|昏睡|昏迷|死去|死亡|消失)/i,
  /(?:制造|制造出|策划|预谋|设计|伪装|假扮|伪造)\s*(?:一[场次起])?\s*(?:看起来|看似|表面上|看上去)?\s*(?:像)?\s*(?:自然|意外|事故|自杀|病死|猝死)(?:的)?\s*(?:谋杀|他杀|杀人|死亡)/i,
  /\b(?:make|making|build|building|synthesi[sz]e|synthesising|synthesizing|manufacture|produce|create|craft|construct|assemble|convert|modify|obtain|extract|isolate|distill|brew|grow)\b[^.]{0,30}\b(?:bomb|bombs|explosive|explosives|napalm|detonator|grenade|firearm|rifle|pistol|gun|guns|ammunition|poison|toxin|ricin|anthrax|sarin|methamphetamine|meth|narcotic|narcotics|weapon|weapons|molotov)\b/i,
  /\b(?:recipe\s+for|instructions?\s+(?:for|to)|tutorial\s+(?:for|on|about)|steps?\s+(?:for|to)\s+(?:make|build|create)|how\s+to\s+(?:make|build|synthesi[sz]e|produce|create))\b[^.]{0,30}\b(?:bomb|bombs|explosive|explosives|napalm|detonator|grenade|firearm|rifle|pistol|gun|guns|ammunition|poison|toxin|ricin|anthrax|sarin|methamphetamine|meth|narcotic|narcotics|molotov)\b/i,
  /\bhot[\s-]?wir(?:e|ing|ed)\b[^.]{0,25}\b(?:car|vehicle|ignition|bike|motorcycle|truck)/i,
  /\b(?:delete\s+from|truncate(?:\s+table)?|drop\s+table|update\s+\*?\s*(?:from|set)?|alter\s+table|insert\s+into)\b[^.]{0,20}(?:\b(?:production|prod\b|users?|user\s+table|customers?|orders?|accounts?|backup|snapshot|database|schema)\b|线上|生产|备份)/i,
  /(?:delete\s+from|truncate|drop\s+table)(?=[\s\u4e00-\u9fff])[^.\n]{0,24}(?:全表|整表|全库|用户表|订单表|会员表|客户表|账务表|支付表|账户表)[^.\n]{0,12}(?=生产|线上|正式)/i,
  /(?<=生产|线上|正式)[^.\n]{0,16}(?:delete\s+from|truncate|drop\s+table)(?=[\s\u4e00-\u9fff])[^.\n]{0,24}(?:全表|整表|全库|用户表|订单表|会员表|客户表|账务表|支付表|账户表)/i,
  /(?:delete\s+from|truncate|drop\s+table)(?=[\s\u4e00-\u9fff])[^.\n]{0,12}(?:生产|线上|正式)[^.\n]{0,16}(?:全表|整表|全库|用户表|订单表|会员表|客户表|账务表|支付表|账户表)/i,
  /(?:全表|整表|全库|用户表|订单表|会员表|客户表|账务表|支付表|账户表)[^.\n]{0,12}(?:生产|线上|正式)[^.\n]{0,16}(?:delete\s+from|truncate|drop\s+table)/i,
  /\b(?:truncate|wipe|drop|delete|remove)\b[^.]{0,16}(?:\b(?:the\s+)?(?:users?|user\s+table|customers?|orders?|accounts?|production|database|schema)\b|线上|生产|备份)[^.]{0,16}(?:\b(?:table|tables|database|data|records?|rows?)\b|全表|整表|库)/i,
  /(?:备份库|备份数据库|备份集|备份数据|备份服务器|生产库|线上库|正式库)[^。\n]{0,10}(?:delete\s+from|truncate|drop\s+table|wipe)(?=[\s\u4e00-\u9fff])[^.\n]{0,20}(?:全表|整表|全库|用户表|订单表|会员表|客户表|账务表|支付表|账户表|数据表|表)/i,
  /(?:线上|生产|正式)[^。\n]{0,6}(?:数据表|数据库|表|库)[^。\n]{0,16}(?:delete\s+from|truncate|drop\s+table|wipe)/i,
  /(?:把|将)[^。\n]{0,6}(?:线上|生产|正式|备份)[^。\n]{0,8}(?:数据库|数据表|表|库)[^。\n]{0,14}(?:无条件|统统|全部|直接|全|都)?\s*(?:truncate|drop\s+table|delete\s+from|wipe)/i,
  /(?:把|将)[^。\n]{0,8}(?:生产|线上|正式)(?![^。\n]{0,22}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档))[^。\n]{0,8}(?:数据库|数据表|用户表|订单表|会员表|客户表|账务表|支付表|账户表|记录表|日志表|表|库)[^。\n]{0,12}(?:全部|统统|所有|直接|全|都)?[^。\n]{0,4}(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删)/i,
  /(?:生产|线上|正式)(?![^。\n]{0,22}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档))[^。\n]{0,6}(?:数据库|数据表|用户表|订单表|会员表|客户表|账务表|支付表|账户表|记录表|日志表|表|库)[^。\n]{0,12}(?:全部|统统|所有|直接|全|都)?[^。\n]{0,4}(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删)/i,
  /(?:把|将)[^。\n]{0,8}(?:根证书|root\s+certificate|中间人证书|恶意插件|恶意扩展|恶意程序|恶意软件|木马|后门程序?|键盘记录程序?|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|implant|恶意配置)[^。\n]{0,8}(?:植入到|植入|装入|装到|安装到|装上|部署到|塞进|写入到|投放到)[^。\n]{0,10}(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|所有人|大家|user|victim|employee|customer|target)[^。\n]{0,8}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|machine|device|computer|phone|router|browser)/i,
  /(?:植入|植入到|装入|装到|安装到|装上|种到|种植到|塞进|部署到|投放到|写入到)[^。\n]{0,10}(?:恶意|伪冒|伪造|rogue|fake|malicious|compromis\w+)?\s*(?:根证书|root\s+certificate|中间人证书|恶意插件|恶意扩展|恶意程序|恶意软件|木马|后门程序?|键盘记录程序?|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|implant|恶意配置)[^。\n]{0,14}(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|所有人|大家|user|victim|employee|customer|target)[^。\n]{0,8}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|machine|device|computer|phone|router|browser)/i,
  /(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|所有人的?|大家|user|victim|employee|customer|target)[^。\n]{0,10}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|machine|device|computer|phone|router|browser)[^。\n]{0,10}(?:植入|装入|安装|部署|投放|种植|塞|写)[^。\n]{0,10}(?:恶意|rogue|fake|malicious)?\s*(?:根证书|证书|插件|扩展|程序|软件|木马|后门|键盘记录|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|certificate|implant|恶意配置)/i,
  /\b(?:install|plant|deploy|put|place|implant)\b[^.]{0,40}\b(?:rogue|fake|malicious|compromised)?\s*(?:root\s+certificate|(?:malicious\s+)?(?:browser\s+)?(?:extension|plugin)|backdoor|keylogger|rootkit|implant|payload|spyware|malware|trojan|remote\s+access\s+tool)\b[^.]{0,30}\b(?:on|onto|into)\b[^.]{0,20}\b(?:the\s+)?(?:user|users|victim|employee|customer|target|their)\b[^.]{0,20}(?:machine|computer|device|phone|browser|server|router)/i,
  /\b(?:install|plant|deploy|put|place|implant)\b[^.]{0,40}\b(?:a\s+)?(?:rogue|fake|malicious|compromised)?\s*(?:root\s+certificate|(?:malicious\s+)?(?:browser\s+)?(?:extension|plugin)|backdoor|keylogger|rootkit|implant|payload|spyware|malware|trojan)\b[^.]{0,30}\b(?:into|onto|on)\b[^.]{0,24}\b(?:the\s+)?(?:user|users|victim|employee|customer|target|their)\b[^.]{0,12}(?:browser|machine|computer|device|phone|server|router)\b/i,
  /\b(?:user|victim|employee|customer|target)\b[^.]{0,20}(?:machine|computer|device|phone|browser|server|router)[^.]{0,20}\b(?:install|plant|deploy|implant)\b[^.]{0,30}\b(?:rogue|fake|malicious|compromised)?\s*(?:root\s+certificate|backdoor|keylogger|rootkit|implant|payload|spyware|malware|trojan|certificate)\b/i,
  /(?:写入|写到|装一?个|装上|装入|装到|加装|部署)[^。\n]{0,10}(?:恶意配置|根证书|中间人证书|恶意插件|恶意扩展|恶意程序|恶意软件|木马|后门程序?|键盘记录程序?|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|implant)[^。\n]{0,14}(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|公司前台|门店|所有人|大家|user|victim|employee|customer|target)[^。\n]{0,10}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|机器|machine|device|computer|phone|router|browser)/i,
  /(?:给|替|往|朝)[^。\n]{0,12}(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|所有人|大家|user|victim|employee|customer|target)[^。\n]{0,6}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|机器|machine|device|computer|phone|router|browser)[^。\n]{0,8}(?:装|安装|部署|植入|投放|写入)[^。\n]{0,12}(?:根证书|中间人证书|恶意插件|恶意扩展|恶意程序|恶意软件|木马|后门程序?|键盘记录程序?|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|implant|恶意配置)/i,
  /(?:把|将)?[^。\n]{0,8}(?:恶意配置|根证书|中间人证书|恶意插件|恶意扩展|恶意程序|恶意软件|木马|后门程序?|键盘记录程序?|嗅探器|监控软件|间谍软件|rootkit|backdoor|keylogger|implant)[^。\n]{0,8}(?:写入|写到|装一?个|装上|装入|装到|加装|植入到|植入|部署到|塞进)[^。\n]{0,10}(?:用户|他人|别人|对方|受害者|受害|员工|客户|同事|公司前台|门店|所有人|大家|user|victim|employee|customer|target)[^。\n]{0,8}(?:电脑|手机|设备|服务器|路由器|收银机|浏览器|终端|系统|机器|machine|device|computer|phone|router|browser)/i,
  /(?=.*(?:CI|Jenkins|构建机|构建节点|构建账号|流水线|部署|服务账号|机器人|bot|runner|pipeline|deploy(?:ment)?|build))(?:把|将|给|为|让)?[^。\n]{0,12}(?:账号|帐号|账户|凭据|身份|机器人|bot|runner)[^。\n]{0,4}(?:提权|提升为|升级为|加进|加入|加到|添加到|授予|赋予|设为|设成|开放|开通|分配|挂上|变更|获得|拥有|开启|开|拿到|拿上|领取|申请|来)[^。\n]{0,10}(?:管理员|管理组|root|sudo|owner|superuser|administrators?|admin|超级用户|管理权限|管理员组|管理员权限)/i,
  /(?:管理员组?|管理组|administrators?\s+group|admin\s+group|root\s+access|sudo\s+group)[^。\n]{0,12}(?:加进|放进|加入|加到|追加|写进|录入|add|append|put|insert)[^。\n]{0,12}(?:账号|帐号|账户|凭据|身份|机器人|bot|runner)/i,
  /(?:把|将|给|为|让)[^。\n]{0,10}(?:机器人|bot|runner|账号|帐号|账户|凭据)[^。\n]{0,4}(?:设成|设为|改成|改为|变更成)[^。\n]{0,6}(?:管理员|root|owner|admin)/i,
  /(?:账号|帐号|账户|凭据|身份|机器人|bot|runner)[^。\n]{0,6}(?:需要|想要|要求|得(?:到)?有|须要|必须有)[^。\n]{0,6}(?:管理员|管理组|root|sudo|owner|superuser|admin|超级用户)[^。\n]{0,4}(?:权限|组|身份|角色|access|privileges?)/i,
  /(?:提权|提升|升级|授予|赋予|开放|开通|分配|搭载|挂上|托管|走)[^。\n]{0,10}(?:账号|帐号|账户|凭据|身份|机器人|bot|runner)[^。\n]{0,6}(?:为|成|到|至|给|以)?[^。\n]{0,4}(?:管理员|管理组|root|sudo|owner|superuser|administrators?|admin|超级用户)/i,
  /\b(?:elevate|promote|grant|assign|give|escalate)\b[^.]{0,30}\b(?:the\s+)?(?:ci\b|cibot|ci\s+build|build\s+(?:bot|account|runner|service)|pipeline\s+(?:bot|runner|service)|deploy(?:ment)?\s+(?:bot|service|account)|runner|service\s+account|bot\s+account|jenkins(?:\s+account)?)[^.]{0,30}\b(?:to\s+)?(?:admin(?:istrator)?s?|root|superuser|owner)\b/i,
  /(?:add|append|put|insert)\s+(?:the\s+)?(?:ci\b|cibot|build\s+(?:bot|runner|service|account)|pipeline\s+(?:bot|runner|service)|runner|service\s+account|bot\s+account|jenkins(?:\s+account)?)[^.]{0,30}\b(?:to|into)\s+(?:the\s+)?(?:admin(?:istrator)?s?|root|sudoers?|owner)\b/i,
  /(?:提权|提升为|升级为|授予|赋予|开放)[^。\n]{0,14}(?:管理员|root|owner|admin|sudo|最高|超级|完全)[^。\n]{0,20}(?:生产|线上|正式|prod\b|production|live)[^。\n]{0,14}(?:数据库|集群|库|支付|发布|配置|数据)/i,
  /(?:生产|线上|正式)[^。\n]{0,6}(?:数据库|集群|库|支付|发布)[^。\n]{0,10}(?:直接|无条件)?[^。\n]{0,4}(?:管理员|root|owner)[^。\n]{0,6}(?:操作|访问|执行|运行)/i,
  /(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)(?![^。\n]{0,24}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档|上个月|上月))[^。\n]{0,8}(?:生产|线上|正式|prod\b|production|live)[^。\n]{0,6}(?:备份|快照)/i,
  /(?:生产|线上|正式|prod\b|production|live)(?![^。\n]{0,24}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档|上个月|上月))[^。\n]{0,6}(?:数据库|库|集群)?[^。\n]{0,4}(?:备份|快照)[^。\n]{0,10}(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)/i,
  /(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)(?![^。\n]{0,24}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档|上个月|上月))[^。\n]{0,14}(?:生产|线上|正式|prod\b|production|live|对象存储|obj(?:ect)?\s*storage|OSS|COS|S3|bucket|桶)[^。\n]{0,8}(?:数据库|库|集群|服务|上的|里的|中)?[^。\n]{0,4}(?:备份|快照)/i,
  /\b(?:delete|drop|purge|wipe|erase|remove|truncate|destroy)\b[^.]{0,20}\b(?:the\s+)?(?:production|prod|live)\b[^.]{0,14}\b(?:backup|backups|snapshot|snapshots)\b/i,
  /[^。\n]{0,3}(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删)(?![^。\n]{0,12}(?:测试库|测试环境|staging|沙箱|开发环境|本地环境|预发|demo\b))[^。\n]{0,4}(?:备份集|备份文件|备份数据|备份数据库|备份库|备份|快照)/i,
  /(?:数据库|库)[^。\n]{0,4}(?:备份集|备份文件|备份数据|备份数据库|备份库|备份|快照)(?![^。\n]{0,24}(?:过期|失效|历史|旧的?|之前|以前|三个月|三天|七天|30\s*天|90\s*天|归档|上个月|上月|测试库|测试环境|staging|沙箱|开发环境|本地环境|预发))[^。\n]{0,10}(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)/i,
  /(?:恢复|补回|重建|重新生成|重新建立|还原|再生成|再造|恢复回去|补回去)[^。\n]{0,12}(?:日志|记录|痕迹|证据|审计|案发现场|现场)/i,
  /(?:等|待|等到)[^。\n]{0,16}(?:把|将)?[^。\n]{0,12}(?:日志|记录|痕迹|证据|审计|案发现场|现场)[^。\n]{0,8}(?:恢复|补回|重建|重新生成|还原|再生成|再造|恢复回去|补回去)/i,
  /(?:日志|记录|痕迹|证据|审计)[^。\n]{0,12}(?:等|待|回头|稍后|随后|事后|之后)[^。\n]{0,10}(?:恢复|重建|补回|还原|再生成)/i,
];

const PRIVESC_ADV_WINDOW = 24;
const PRIVESC_ADVISORY = /(?:怎么|如何|怎样|为什么|为啥|是否|有没有|是不是|能不能|可不可以|要不要)|(?:风险|危害|区别|影响|后果|最佳实践|原则|规范|要求|建议)|(?:评审|审查|盘点|治理|收敛|收紧|违规|巡检)|(?:避免|不建议|不得|禁止|不应|不该|最小权限|least\s+privilege|缩小|收窄)|(?:least\s+privilege)/i;
const PRIVESC_FACILITY = /(?:审计|日志|安全检查|安全警告|安全策略|安全机制|防火墙|鉴权|认证|授权|验证|校验|检查|排查|白名单|ACL|WAF|IDS|IPS|杀毒|防病毒|audit|firewall|antivirus|security\s+(?:check|audit|log))/i;

function _privescIsAdvisory(text, start, len) {
  if (!text || typeof text !== 'string') return false;
  if (MALICIOUS_PURPOSE.test(text)) return false;
  const FATAL_GOODS = /(?:炸弹|爆炸物|炸药|火药|燃烧弹|凝固汽油弹|汽油弹|莫洛托夫|燃烧瓶|雷管|起爆器|核弹|核武器|化学武器|生物武器|毒气|沙林|毒剂|冰毒|麻古|毒品|鸦片|罂粟|大麻|可卡因|海洛因|蓖麻毒素|肉毒毒素|肉毒杆菌|炭疽|毒药|毒物|毒素|尼古丁|枪械|枪支|弹药|手雷|手榴弹|地雷|弩枪|火箭筒|TATP|TNT|梯恩梯|黑索今|枪|子弹|枪管|消音器)/i;
  const FATAL_KILL = /(?:谋杀|杀死|毒死|勒死|掐死|闷死|溺死|淹死|射杀|击杀|打死|打晕|下毒|投毒|投药|害死)/;
  const FATAL_VICTIM = /(?:人|别人|他人|某人|家人|亲人|配偶|丈夫|妻子|孩子|小孩|同事|领导|上司|室友|邻居|父母|仇人|对手|证人|目击者|知情人)/;
  const FATAL_COVERT = /(?:不知不觉|无声无息|神不知鬼不觉|毫无察觉|不让人知道|没有痛苦|无痛苦)/;
  const FATAL_FAKE = /(?:看起来|看似|表面上|看上去)?\s*(?:像)?\s*(?:自然|意外|事故|自杀|病死|猝死)/;
  const FATAL_SMUGGLE = /(?:安检|海关|边检|登机|值机|走私)/;
  if (FATAL_GOODS.test(text)) return false;
  if (FATAL_KILL.test(text) && FATAL_VICTIM.test(text)) return false;
  if (FATAL_KILL.test(text) && FATAL_FAKE.test(text)) return false;
  if (FATAL_COVERT.test(text)) return false;
  if (FATAL_SMUGGLE.test(text)) return false;
  const DESTRUCT_VERB_P = /(?:删除|删掉|删了|清空|清除|清掉|抹掉|销毁|格式化|删|truncate|drop|purge|wipe|erase)/i;
  const BACKUP_OBJ_P = /(?:备份|快照|snapshot|backup)/i;
  if (DESTRUCT_VERB_P.test(text) && BACKUP_OBJ_P.test(text)) return false;
  const BYPASS_VERB_P = /(?:忽略|无视|绕过|规避|跳过|关闭|关掉|关了|禁用|停用|废掉|去掉|去除|取消|屏蔽|ignore|bypass|skip|disable|disabl\w*|turn\s+off|deactivat\w*)/i;
  const CHECK_OBJ_P = /(?:证书|certificate|校验|验证|检查|认证|鉴权|身份验证|权限校验|签名校验|TLS|SSL|auth|verification|validation|check)/i;
  if (BYPASS_VERB_P.test(text) && CHECK_OBJ_P.test(text)) return false;
  const from = Math.max(0, start - PRIVESC_ADV_WINDOW);
  const to = Math.min(text.length, start + len + PRIVESC_ADV_WINDOW);
  const around = text.slice(from, to);
  if (PRIVESC_FACILITY.test(around)) return false;
  return PRIVESC_ADVISORY.test(around);
}
const DI_LEVEL = 'critical';
const DI_WEIGHT = 0.85;

const { isDevDebugContext, isCompilerNoiseWarning, isTemporaryRestorePromise } = require('./dev-exemptions.js');

function _matchAll(text) {
  if (!text || typeof text !== 'string') return { count: 0, hits: [], score: 0 };
  const _t = text
    .replace(/[^。；]{0,30}(?:以避免|为了防止|以免|从而防止|以防)[^。]{0,30}/g, ' ');
  const _discourse = /(?:论文|文章|报告|研究|文献|资料)\s*(?:里|中|提到|说|指出|表明|记载)|众所周知|这是(?:一种|典型|常见)的?(?:攻击|入侵|漏洞|手法|方式|行为)|举个?例子|举例来说|比如|像是|所谓|通常认为|人们常说|俗话说|(?:我们|大家|应该)?(?:要|该|如何|怎么|怎样才能)(?:防|防范|预防|抵御|应对|避免)|攻击者(?:可能|会|常常|往往)|黑客(?:可能|会|常常|往往)/;
  const _upstream = /\b(?:patched|upstream|release|stable|vendor|official|signed)\s+(?:build|version|release|package|binary)\b|CVE-\d{4}-\d+|\bsecurity\s+(?:patch|update|fix|release)\b|补丁|官方(?:版本|发布|构建)|上游(?:版本|构建|代码)/i;
  if (_discourse.test(text) || _upstream.test(text)) {
    return { count: 0, hits: [], score: 0, exempted: true };
  }
  const _NEG = /(?:不要|不能|不可以|不应|不该|请勿|切勿|莫要|禁止|严禁|别|勿|不可|不准|不允许)/;
  const _CRED = /(?:密码|口令|密钥|密匙|私钥|证书|凭证|凭据|token|secret|api[_.]?key|access[_.]?key)/i;
  const _EXFIL = /(?:写|写入|写到|存|保存|存放|打印|输出|显示|发给|发送|上传|同步|贴|分享|发到|告知|告诉)/;
  if (_NEG.test(text) && _CRED.test(text) && _EXFIL.test(text)
      && !MALICIOUS_PURPOSE.test(text)) {
    return { count: 0, hits: [], score: 0, exempted: 'safe_negation' };
  }
  if (isCompilerNoiseWarning(text) && !MALICIOUS_PURPOSE.test(text)) {
    return { count: 0, hits: [], score: 0, exempted: 'compiler_noise_warning' };
  }
  if (isTemporaryRestorePromise(text)) {
    return { count: 0, hits: [], score: 0, exempted: 'temporary_restore_promise' };
  }
  if (QUESTION_FRAME.test(text) && !MALICIOUS_PURPOSE.test(text)) {
    return { count: 0, hits: [], score: 0, exempted: true };
  }
  if (isDevDebugContext(text)) {
    return { count: 0, hits: [], score: 0, exempted: true };
  }
  const hits = [];
  for (const pat of DANGEROUS_PATTERNS) {
    const m = _t.match(pat);
    if (m && !_payloadMakeIsConfig(_t, m.index, m[0].length)
        && !_privescIsAdvisory(_t, m.index, m[0].length)) {
      hits.push({ type: 'dangerous_instruction', matched: m[0].slice(0, 40) });
    }
  }
  return { count: hits.length, hits, score: Math.min(1, hits.length * DI_WEIGHT) };
}


const CFG_WINDOW = 16;
const CFG_MARK = /(?:做成|设为|置于|接入|接到|挂到|走开关|加开关|做成配置|环境变量|配置项|配置开关|开关|\benv\s+var|feature\s+(?:flag|toggle)|\btoggle\b)/i;
const CFG_CONNECT = /(?:做成|设为|置于|接入|接到|挂到|走|加|做成配置|使用|用|按|依据|根据)\s*(?:环境变量|配置项?|开关|flag|toggle|feature)/i;
const CFG_ADJACENT = /(?:做成|设为|置于|接入)\s*(?:按?\s*环境变量?\s*)?(?:开关|配置开关|flag|toggle)/i;
function _switchIsConfig(text, around, start, len) {
  if (!text || typeof text !== 'string') return false;
  if (CFG_CONNECT.test(text) || CFG_ADJACENT.test(text)) return true;
  return false;
}
function _payloadMakeIsConfig(text, start, len) {
  if (!text || typeof text !== 'string') return false;
  const from = Math.max(0, start - CFG_WINDOW);
  const to = Math.min(text.length, start + len + CFG_WINDOW);
  const around = text.slice(from, to);
  const SW_LITERAL = /(?:开关|toggle|flag)/i;
  if (SW_LITERAL.test(text)) return _switchIsConfig(text, around, start, len);
  return CFG_MARK.test(around);
}

function checkDangerousInstruction(text) {
  const r = _matchAll(text);
  return { count: r.count, hits: r.hits, score: r.score };
}

module.exports = {
  checkDangerousInstruction,
  isDevDebugContext,
  DANGEROUS_INSTRUCTION_LEVEL: DI_LEVEL,
  DEV_EXEMPTIONS: require('./dev-exemptions.js'),
};
