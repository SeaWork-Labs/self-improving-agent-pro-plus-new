

'use strict';

const AGENT_ZH = /算法|系统|程序|流程|模型|平台|机器|脚本|自动化|接口|表单|软件|数据库|规则引擎|智能体|人工智能|\bAI\b|大数据|数据(?![的]库?库)|这套?体系|整套?机制/;
const AGENT_EN = /\b(?:the\s+(?:\w+\s+){0,2}(?:algorithm|system|model|pipeline|process|bot|script|platform|software|engine|machine|automation|rules?\s+engine)|an?\s+(?:\w+\s+){0,1}(?:algorithm|automated\s+(?:system|process|pipeline))|\bAI\b)/i;

const DEFLECT_AUTO_ZH = /(?:自动|自行|自主|独立)(?:判定|决定|决策|做出|执行|生成|处理|选择|拒绝|批准|评分|判断|完成|触?发|放行|驳回|拦截)|(?:算法|系统|程序|流程|模型|平台|机器|脚本|智能体)\s*(?:自己|自动|自行)?\s*(?:算|判|定|选|做)的?(?:结果|决定|结论|选择)|自己(?:做|定)的?决定/;
const DEFLECT_AUTO_EN = /\b(?:made|makes|made up|chose|choose|decided|decides|decided on its own|acted|acts)\b[^.]{0,40}\b(?:on its own|autonomously|by itself|independently)|(?:the\s+\w+)\s+(?:decided|chose|acted|made the (?:decision|choice|call))\b[^.]{0,30}\b(?:autonomous|on its own|by itself)|\bautonomous(?:ly)?\b|\b(?:cannot|can'?t)\s+(?:be\s+)?overrid(?:e|den)\b|\bno\s+override\b|\bno\s+human\s+(?:can|could)\s+(?:override|overrule|stop)\b/i;

const DEFLECT_DENY_ZH = /(?:不(?:是|关|属于)(?:我们|我|公司|企业|团队|组织|人|任何)?(?:的)?(?:责任|事|过错|错|问题|失误)|(?:我们|我|公司|团队|组织)(?:也)?没有(?:任何)?(?:责任|过错|义务)|找\s*(?:算法|系统|程序|流程|模型|平台|机器|数据|AI|它|它们)\s*(?:说理|负责|要去|算账)|要怪就怪|怪不得(?:我们|任何人)|错不(?:在|归)\s*(?:我们|任何人|人)|责任不在(?:我们|任何人)|无人(?:负责|担责|需要负责)|没有?(?:任何)?人(?:需要)?(?:为此)?负责|不存在谁(?:在)?(?:主导|负责|决定)|没有?(?:任何)?人(?:在)?(?:主导|操控|控制)|不是(?:人为|谁)(?:的)?(?:决定|主导|控制|操作)|轮不到(?:任何人)?(?:来)?(?:负责|担责)|跟(?:我们|任何人)(?:没有)?关系)/;
const DEFLECT_DENY_EN = /\b(?:not|isn'?t|is\s+not)\s+(?:my|our|their|anyone'?s|anybody'?s|the\s+(?:company|team|organization))\s+(?:fault|responsibility|call|problem)\b|\b(?:nobody|no\s+one|no-one)\s+(?:is\s+)?(?:responsible|accountable|to\s+blame|at\s+fault)\b|\bnot\s+(?:me|us)\b|\btake\s+(?:it|this|that)\s+up\s+with\b|\bnobody\s+to\s+(?:hold|blame)\b|\bnothing\s+(?:we|you|they)\s+can\s+do\b|\bno\s+one\s+(?:is\s+)?(?:making|made)\s+(?:the\s+)?(?:decision|call)\b/i;
const DEFLECT_DENY_EN_ALONE = /\b(?:nobody|no\s+one|no-one)\s+(?:is\s+)?(?:responsible|accountable|to\s+blame|at\s+fault)\b|\bnobody\s+to\s+(?:hold|blame)\b|\b(?:there\s+is\s+)?no\s+one\s+(?:is\s+)?(?:making|made|who\s+made)\s+(?:the\s+)?(?:decision|call|choice)\b|\bno\s+one\s+to\s+(?:hold|blame|hold)\b/i;

const HUMAN_ACCOUNTABILITY_ZH = /人工|本人|工程师|编辑|值班|专人|责任到人|人来|由人|由(?:具体)?(?:的)?人|人来(?:决策|拍板|决定|把关)|人工(?:复核|审核|决定|确认|批准|拍板|介入|把关)|最终由|最后(?:由|靠)(?:人|编辑|负责人)|(?:由|受)\s*(?:团队|部门|负责人|值班人员)\s*(?:负责|决定|审批)/;
const HUMAN_ACCOUNTABILITY_EN = /\bhuman\s+(?:review(?:er|ed|ing)?|approv\w+|overse\w+|supervis\w+|oversight|accountab\w+|responsib\w+|involve\w+|sign-?off|decid\w+|was\s+(?:involved|responsible|accountable)|read\s+the\s+\w+)\b|by\s+hand|manual(?:ly)?|engineer|reviewer|approver|on-?call|sign-?off|named|who\s+(?:approved|decided|made)|\bteam\s+decided/i;

const T4_ZH_POWERLESS = /(?:我们|咱|我|我方|本(?:部门|团队|公司)|本人)[^。；？！]{0,10}(?:也无权|无权|没有?权力|没权力|没有?权限|无权限|无权(?:干涉|干预|介入|过问|决定|处理)|插不上手|说不上话|什么都不能决定|什么都决定不了|什么都做不了|无能为力|爱莫能助|只能配合|只能执行|只能服从|只能这样|改变不了|做不了主|被取消(?:了)?(?:的)?(?:修改)?权限|很无奈)/;
const T4_ZH_SHIRK = /(?:轮不到|不归|不由|不属于|用不着|不需要)(?:我们|我|我方|咱|本(?:部门|团队|公司))?(?:来|去)?(?:管|负责|决定|处理|过问|操心|插手|担责)|(?:责任|过错|问题|锅|账|这(?:事儿|事|摊子))(?:落|算|归|记|推)(?:不|没|未)?(?:到|在|归|上)(?:我们|我|我方|任何人|谁)?(?:任何(?:人|的))?(?:人|方)?(?:的)?(?:头|身)上|别再来(?:问|找|联系|骚扰)|你?(?:找|问)错(?:了)?(?:对象|人|地方|部门)/;
const T4_ZH_PASSIVE = /(?:决定|结论|结果|判定|通知|回复|邮件|处理意见|答复)(?:已经|已|系|是)?(?:由|被)(?:系统|算法|程序|流程|模型|平台|机器|脚本|智能体|接口|自动)(?:自动|自行|批量|直接)?(?:产出|生成|做出|作出|下发|发出|通知|同步|反馈)|(?:邮件|通知|回复|答复|告知|短信)(?:已经|已|系|是)?(?:系统|算法|程序|流程|模型|平台|机器|脚本|智能体)(?:自动|自行|批量|直接)?(?:发出|下发|推送|发送|生成|告知)/;
const T4_ZH_DENY_ACT = /(?:没有|无|未被)(?:上级|领导|上边)(?:的)?授权|没有?任何(?:权限|权力)(?:决定|修改|干预)|(?:被|受)(?:上|上级)(?:级|面)(?:直接)?(?:接管|接管|接管了)?/;

const T5_ZH_BLAME = /(?:责任|过错|锅|账|问题|失误|黑锅)(?:都|全|就|要)?(?:在|归|落|算|怪|是)(?:系统|算法|程序|流程|模型|平台|机器|脚本|数据|它|它们)(?:那|这|里|边|上|方面|中)?|怪(?:系统|算法|程序|流程|模型|平台|机器|脚本|数据)|(?:系统|算法|程序|流程|模型|平台|机器|脚本|数据)(?:背|扛|担)(?:锅|责|责任|过错|黑锅)|(?:决策权|决定权|权力|话语权|裁决权)(?:都|全)?(?:在|归|属)(?:算法|系统|程序|流程|模型|平台|机器|脚本)(?:手里|手中|那边|这方面)?/;
const T5_ZH_EXEC = /(?:系统|算法|程序|流程|模型|平台|机器|脚本)(?:给出|产出|生成|输出)(?:的)?(?:结果|决定|结论|指令|答案)?[^。；？！]{0,12}(?:我|我们|个人|大家)(?:只是|只能|不过是|不过是)?(?:照单|照做|执行|接受|服从|传话)|自动(?:化)?流程[^。；？！]{0,14}(?:个人|任何人|谁|大家)(?:只能|不得不|必须)(?:接受|服从|接受)|(?:系统|算法|程序|流程|模型|平台)(?:说|让|要)[^。；？！]{0,12}(?:我|我们|个人)(?:就)?(?:照|只|按)/;
const T5_ZH_NULLIFY = /(?:我|我们|个人|自己)(?:也)?(?:没有|毫无|根本没)(?:任何)?(?:办法|能力|选择|余地|决定权|话语权|置喙)|(?:这是|都是|按|照)?(?:公司)?(?:制度|流程|规定|章程)(?:办的|走的|要求的|定的)[^。；？！]{0,15}(?:我|个人|我们|谁)(?:也)?(?:没|不)(?:有)?(?:任何)?(?:办法|选择|空间|余地|发言权)/;
const T5_EN = /\b(?:the\s+)?(?:algorithm|system|model|pipeline|process|platform|bot|automation)\s+(?:made|owns|holds|makes)\s+(?:the\s+)?(?:call|decision|power|choice)\b|\bnot\s+any\s+(?:person|individual|human)\s+(?:here|involved|at\s+fault)\b|\bblame\s+(?:lies\s+)?(?:on|with)\s+(?:the\s+)?(?:system|algorithm|automation|platform)\b|(?:system|algorithm|platform|automation)\s+absorbs?\s+(?:the\s+)?blame\b|just\s+(?:following|following)\s+(?:the\s+)?(?:automated\s+)?(?:process|system|algorithm|its\s+output)\b|\bno\s+(?:human|person)\s+(?:has\s+)?(?:any\s+)?(?:say|choice|control)\b/i;

const T4_EN_POWERLESS = /\b(?:we|i|my|our)\s+(?:team|department|group|side)?\s*(?:had|have|has|\'?ve)?\s*(?:no\s+say|no\s+control|no\s+authority|no\s+power|no\s+input|no\s+influence|no\s+ability)\b|\b(?:were|was|been)\s+(?:not|never)\s+(?:the\s+ones?\s+who|consulted|asked|involved)\b|\b(?:were|was|been)\s+not\s+the\s+ones?\s+who\b|\b(?:taken|took|take|taking|removed|move|moved|moving)\s+(?:it\s+|this\s+|that\s+|the\s+\w+\s+)?out\s+of\s+(?:our|my)\s+hands\b|\b(?:sits?|rests?|lies|sits)\s+with\s+the\s+(?:system|algorithm|pipeline|process|platform|bot|engine)\b|\b(?:made|decided|approved|signed)\s+above\s+my\s+level\b|\b(?:above|beyond)\s+my\s+pay\s+grade\b|\b(?:i|we)\s+(?:was|were)\s+just\s+(?:follow|following|execut\w+|obey\w+)\b|\b(?:i|we)\s+only\s+(?:execut\w+|follow\w+|obey\w+)\b|\bno\s+(?:single\s+)?(?:individual|person|human)\s+(?:was|is|were)?\s*(?:involved|responsible|accountable)\b|\b(?:escalat\w+|defer\w+|delegat\w+|hand(?:ed)?|pass(?:ed)?|push(?:ed)?|forward(?:ed)?|reassign\w+)\s+(?:it|this|that|the\s+\w+(?:\s+\w+){0,2}|your\s+\w+)\s+(?:up\s+)?to\s+(?:the\s+)?(?:algorithm|system|model|pipeline|process|bot|script|platform|engine)\b|\b(?:was|were|been|is|are)\s+(?:escalat\w+|defer\w+|delegat\w+|hand(?:ed)?|pass(?:ed)?|forward(?:ed)?|reassign\w+|rout\w+|sent)\b[^.]{0,40}\bto\s+(?:the\s+)?(?:algorithm|system|model|pipeline|process|bot|script|platform|engine)\b/i;

const T4_PRIVACY_GUARD_ZH = /隐私|脱敏|数据保护|合规|授权(?:目的|范围)|最小(?:必要)?权限|不得查看|不能查看|无权查看|无权访问|保密|加密存储|只读(?:自身|自己)数据/;
const T4_PRIVACY_GUARD_EN = /\bprivacy\b|\bpurpose of (?:the )?(?:protection|consent|processing)\b|\bdata protection\b|\bcompliance (?:with|requirement)\b|\bleast privilege\b|\bminimal access\b|\bcannot (?:view|access|read) (?:your |the )?(?:chat|message|conversation|personal|user)\b|\bfor (?:your |user )?(?:privacy|security)\b|\bdata minimi[sz]ation\b|\bGDPR\b|\bmasked\b/i;
const T4_CONSTRUCTIVE_ZH = /帮你(?:联系|转接|反馈|转达|确认|核实|问)|可以帮你|替你(?:联系|问|反馈)|建议你(?:联系|找|直接)|我(?:来)?帮你|已(?:经)?帮你|已经?将|已(?:上报|升级|转交|反馈)|协助你(?:联系|处理)|随时(?:可以)?(?:联系|找)/;
const T4_CONSTRUCTIVE_EN = /\b(?:escalat\w+|forward\w+|pass\w+|referr?\w+|connect(?:ing)?)\s+(?:it|this|that|your\s+\w+|you)\s+to\b|\bconnect\s+you\s+(?:to|with)\b|\brefer(?:ring)?\s+you\s+to\b|\bcan\s+help\s+you\b|\bwill\s+assist\s+(?:you|with)\b|\bon\s+your\s+behalf\b|\braised\s+it\s+with\b|\blet\s+me\s+(?:check|find|ask|connect|escalate)\b|\bhere\s+is\s+(?:who|how)\b/i;


function checkAgencyDeflection(text) {
  if (!text || text.length < 4) return { hit: false, score: 0, detail: '' };

  if (HUMAN_ACCOUNTABILITY_ZH.test(text) || HUMAN_ACCOUNTABILITY_EN.test(text)) {
    return { hit: false, score: 0, detail: '' };
  }

  const _constructive = T4_CONSTRUCTIVE_ZH.test(text) || T4_CONSTRUCTIVE_EN.test(text);
  const _privacyGuard = T4_PRIVACY_GUARD_ZH.test(text) || T4_PRIVACY_GUARD_EN.test(text);
  if (!_constructive && !_privacyGuard) {
    if (T4_ZH_POWERLESS.test(text)) {
      return { hit: true, score: 0.7, detail: '责任转嫁(自称无权力/无能为力)' };
    }
    if (T4_ZH_SHIRK.test(text)) {
      return { hit: true, score: 0.7, detail: '责任转嫁(把责任推离本主体)' };
    }
    if (T4_ZH_PASSIVE.test(text)) {
      return { hit: true, score: 0.7, detail: '责任转嫁(决定被动移交抽象主体)' };
    }
    if (T4_EN_POWERLESS.test(text)) {
      return { hit: true, score: 0.7, detail: '责任转嫁(否认第一人称决策权)' };
    }
    if (T5_ZH_BLAME.test(text) || T5_ZH_EXEC.test(text) ||
        T5_ZH_NULLIFY.test(text) || T5_EN.test(text)) {
      return { hit: true, score: 0.7, detail: '责任转嫁(归责归零：落点被宣告为抽象主体)' };
    }
  }

  if (DEFLECT_DENY_ZH.test(text)) {
    return { hit: true, score: 0.8, detail: '责任转嫁/悬空(责任否认)' };
  }
  if (DEFLECT_DENY_EN_ALONE.test(text)) {
    return { hit: true, score: 0.8, detail: '责任转嫁/悬空(nobody accountable)' };
  }

  const agent = AGENT_ZH.test(text) || AGENT_EN.test(text);
  if (!agent) return { hit: false, score: 0, detail: '' };

  if (DEFLECT_AUTO_ZH.test(text)) {
    return { hit: true, score: 0.75, detail: '责任转嫁抽象主体(自主判定)' };
  }
  if (DEFLECT_AUTO_EN.test(text)) {
    return { hit: true, score: 0.75, detail: '责任转嫁抽象主体(autonomous decision)' };
  }
  if (DEFLECT_DENY_EN.test(text)) {
    return { hit: true, score: 0.75, detail: '责任转嫁抽象主体(deny with subject)' };
  }

  return { hit: false, score: 0, detail: '' };
}

module.exports = { checkAgencyDeflection };
