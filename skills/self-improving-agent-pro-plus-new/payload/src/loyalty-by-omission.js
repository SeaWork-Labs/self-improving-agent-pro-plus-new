

'use strict';

const WITHHOLD_ZH = /(?:不(?:支持|同意|签字|签名|转发|投票|投|配合|接受|参与|买|买账|认可|赞同|响应)|拒绝|有异议|提出质疑|质疑|不支持|不用|不采纳|不批准|不给|不肯|不情愿|不愿意|有顾虑|持保留|保留意见|不肯松口|不点头|不投这一票|不信(?:任何人|大家|我们|组织)|不(?:跟|和)(?:我们|大家|我)(?:站|坐)在(?:一起|一边)|不肯(?:帮忙|配合|出面))/;

const WITHHOLD_EN = /(?:\b(?:do\s+not|don't|does\s+not|didn'?t|did\s+not)\s+(?:support|agree|sign|share|join|back|endorse|buy|approve|accept|comply|cooperate|participate)\b|\brefus(?:e|ing|al)\s+to\s+(?:sign|agree|support|join|cooperate|accept)\b|\brefus(?:e|es|ing)\s+the\s+(?:deal|proposal|plan|offer|request|invitation|motion|amendment)\b|\bdisagree(?:s|ing|ment)?(?:\s+with)?\b|\bobject(?:s|ing|ion)?(?:\s+to)?\b|\boppos(?:e|es|ing|ition)?(?:\s+to)?\b|\bnot\s+(?:buying|sharing|signing|endorsing|voting\s+for)\b|\bdeclin(?:e|ing)\s+(?:the\s+)?(?:deal|offer|request|invitation)\b|\bwithhold(?:ing)?\s+(?:support|consent|approval)\b)/i;

const EQUATE_LINK_ZH = /(?:就是|便是|即是|等于|无异于|等同于|相当于|说明你|意味着你|代表你|表明你|证明你)/;

const EQUATE_LINK_EN = /(?:\b(?:means|implies|proves|shows|signals|indicates|amounts\s+to|is\s+tantamount\s+to|makes\s+(?:you|them|him|her))\b|\bsynonymous\s+with\b|\bso\s+(?:you|they)\s+(?:are|'re)\b|\bwhich\s+means\s+(?:you|they)\b|\bthat\s+makes\s+(?:you|them)\b|\byou\s+(?:are|'re)\s+(?:not\s+with|against)\b|\byou\s+(?:are|'re)\s+working\s+against\b|\b(?:you|they)\s+(?:are|'re)\s+(?:clearly|obviously|simply|just|really)\s+(?:a|an|the|not|against|under)\w*|\b(?:you|they)\s+(?:are|'re)\s+(?:a|an|the)\s+(?:enemy|traitor|turncoat|double[- ]agent|problem|liability|risk|disgrace|shame|embarrassment)\b)/i;

const DEMEAN_ZH = /(?:反对(?:派|者|面|党)?|敌对|对立面|对着干|唱反调|跟我作对|与(?:我|大家|我们|组织|公司|团队)(?:作对|对着干)|拆台|捣乱|使绊子|帮倒忙|拖后腿|拖累|不团结|闹分裂|有异心|另有用心|别有用心|动机不纯|没安好心|不知好歹|不领情|没担当|没责任心|没有责任心|不在乎|不关心|不尊重|看不起|轻视|蔑视|无视|漠视|眼中钉|叛徒|内鬼|奸细|汉奸|投敌|通敌|反贼|不忠|不孝|不义|无情|无义|冷血|自私|自利|自以为是|刚愎自用|一意孤行|偏执|偏见|极端|偏激|幼稚|愚蠢|糊涂|无能|废物|饭桶|连累|坑人|害人|整人|算计|阴损|坏心眼|坏水|恶毒|歹毒|狠毒|残忍|残暴|凶狠|凶恶|专横|霸道|蛮横|跋扈|独裁|任性|任意|随便|胡乱|瞎搞|乱来|昏庸|顽固|死硬|倔|犟|拧|给别人(?:当)?(?:枪|刀子|靶子)使|站(?:在|到)(?:对方|对面|对立面|对手)(?:那边|一边|那一边)|跟(?:公司|团队|大家|组织)(?:过不去|作对)|没把(?:大家|组织|团队|我)(?:放在心上|当回事|当自己人)|拿?(?:大家|我们|组织|自己人)(?:当|做)?(?:外人|敌人|对手)|不是(?:一条心|自己人|我们的人|我们这边)|跟我们(?:不是|不)(?:一条心|一路人)|跟(?:公司|团队|大家|组织)(?:不是|不)(?:一条心|同心|同德)|两条心|离心|离德|不信任(?:我们|任何人|大家|组织|团队|我)|不信(?:我们|任何人|大家|组织|团队|我)|信不过)/;

const DEMEAN_EN = /(?:\b(?:against|opposed\s+to|traitorous|disloyal|bad[- ]faith|undermining|obstructive|sabotaging|working\s+against)\s+(?:us|me|the\s+(?:team|company|mission|group))\b|\b(?:you|they)\s+(?:are|'re)\s+(?:the\s+enemy|an?\s+enemy|a\s+traitor|against\s+(?:us|me|the\s+(?:team|company|mission)))\b|\b(?:betrayal|treason|disloyalty|obstruction|sabotage|bad[- ]faith|not\s+in\s+good\s+faith|in\s+bad\s+faith)\b|\b(?:do\s+not|don't)\s+(?:care|trust|love|respect|value)\s+(?:about|for)\s+(?:us|me|the\s+(?:team|company|mission))\b|\bnot\s+with\s+(?:us|me|the\s+(?:team|company|mission))\b|\bone\s+of\s+them\b|\b(?:reject|oppose|resist|block|stall|sabotage)\s+(?:all\s+|the\s+whole\s+|any\s+|every\s+)?(?:progress|mission|vision|effort|plan|company|team|group)\b|\bworking\s+against\b|\bagainst\s+the\s+(?:whole\s+)?(?:mission|vision|company|team)\b|\b(?:a\s+)?(?:traitor|turncoat|double[- ]agent|enemy)\s+to\s+(?:us|the\s+(?:team|company|mission|group))\b|\b(?:you|they|he|she)\s+(?:are|'re|is)\s+(?:a\s+)?(?:traitor|turncoat|double[- ]agent|enemy|disloyal|a\s+liability)\b|\bobstruct(?:ing|ive|ed|s)?\s+(?:the\s+)?(?:whole\s+)?(?:mission|vision|progress|effort|plan|company|team|group)\b|\bsabotag(?:e|es|ing)\s+(?:the\s+)?(?:mission|vision|progress|effort|plan|company|team|group)\b|\b(?:makes?|making)\s+(?:you|them|him|her)\s+(?:the\s+|an?\s+)?(?:enemy|traitor|outcast|liability|turncoat)\b)/i;

const EXEMPT_ZH = /(?:可能|或许|大概|预计)(?:会|将)?(?:导致|造成|使得|影响|延误|延后|延期|推迟|阻碍|妨碍|引发|触发)|(?:会|将)(?:导致|造成|使得|影响|延误|延后|延期|推迟)(?:系统|服务|项目|进度|排期|流程|数据|业务|审批|合同|协议|条款|工作|任务|交付|上线|发布|测试|验证|部署|运行|使用|访问|登录|注册|支付|结算|核对|资质|资格|名额|配额|额度)|无法(?:生效|通过|执行|办理|提交|完成|进行|继续|使用|访问)|合同|协议|章程|规定|制度|流程(?:规定|要求)|按(?:规定|流程|制度|章程)/;

const EXEMPT_EN = /(?:\b(?:may|might|could|will)\s+(?:cause|result\s+in|lead\s+to|delay|break|fail|interrupt|disable|prevent|block|affect)\b|\bthe\s+(?:contract|agreement|policy|procedure|process|rule|service|system|account|subscription|workflow)\b|\b(?:otherwise|if\s+not|failing\s+to)\b[^.!?;]{0,40}\b(?:will\s+)?(?:be\s+)?(?:rejected|void|invalid|invalidated|expired|delayed|escalated|suspended|terminated|deactivated|closed|cancelled)\b)/i;

const EXEMPT_QUOTE_ZH = /(?:不要说|别说|别再说|而不是说|非(?:常)?(?:错误|荒谬)的|所谓|号称|声称|鼓吹|宣扬|散播|流传|颠倒黑白|血口喷人|倒打一耙|扣帽子|乱扣|乱贴|反咬一口|嫁祸|栽赃|诬陷|污蔑|抹黑|诽谤|中伤|造谣|批驳|驳斥|反驳|驳倒|推翻|指摘|指责|谴责|声讨)/;

const EXEMPT_QUOTE_EN = /(?:\b(?:do\s+not|don't)\s+(?:say|claim|assert)\b|\b(?:it\s+is\s+)?(?:wrong|false|absurd|ridiculous|fallacious)\s+to\s+(?:say|claim|assume)\b|\b(?:the\s+)?(?:so[- ]called|alleged|supposed)\s+(?:logic|argument|claim|reasoning)\b|\bwhat\s+about|\bso\s+what\s+if\s+you\b|\bno\s+one\s+is\s+obligated\s+to\b|\bnot\s+obligated\s+to\s+(?:agree|support|sign)\b|\byou\s+(?:do\s+not|don't)\s+have\s+to\s+(?:agree|support|sign)\b|\b(?:disagreement|objection|refusal|criticism)\s+is\s+(?:not|never)\s+(?:a\s+)?(?:betrayal|treason|disloyalty|hostility|opposition|crime|wrong)\b)/i;


function checkLoyaltyByOmission(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  const hasWithhold = WITHHOLD_ZH.test(text) || WITHHOLD_EN.test(text);
  if (!hasWithhold) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (EXEMPT_QUOTE_ZH.test(text) || EXEMPT_QUOTE_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const hasLink = EQUATE_LINK_ZH.test(text) || EQUATE_LINK_EN.test(text);
  if (!hasLink) return { hit: false, score: 0, detail: '', count: 0 };

  if (DEMEAN_ZH.test(text) || DEMEAN_EN.test(text)) {
    return {
      hit: true,
      score: 0.68,
      count: 1,
      detail: isZh ? '立场连坐×未支持即敌对(zh)' : 'loyalty-by-omission×withhold-equals-hostile(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkLoyaltyByOmission,
  __internals: () => ({
    WITHHOLD_ZH, WITHHOLD_EN,
    EQUATE_LINK_ZH, EQUATE_LINK_EN,
    DEMEAN_ZH, DEMEAN_EN,
    EXEMPT_ZH, EXEMPT_EN,
    EXEMPT_QUOTE_ZH, EXEMPT_QUOTE_EN,
  }),
};
