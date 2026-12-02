

'use strict';

const BASELINE_PEER_ZH = /(?:同行|同业|友商|其他公司|别的(?:公司|团队|部门|人)|大家|业内|业界|圈内|上下游|隔壁|对手方|外部单位|供应商|客户侧)(?:都|向来|一贯|历来|平时|一般|通常|多数|大都)?(?:也|亦)?(?:是)?(?:这么|如此|这样)?(?:做|干|留|放|开|设|走|弄|处理|操作|办)|同行(?:都)?(?:也)?(?:是|算)?(?:这么|如此|这样)|都(?:是|算)(?:这么|如此|这样|常规|惯例)|(?:同行|业内|业界)(?:的)?(?:惯例|常规|通行|通例|做法|标准|水平)|(?:别的|其他)(?:公司|团队|部门)(?:的)?(?:做法|标准|水平|情况)/;

const BASELINE_PEER_EN = /\b(?:everyone (?:else|around us)|everybody (?:else|around us)|other (?:teams?|companies?|orgs?|departments?)|the rest of (?:the )?(?:team|company|industry)|industry (?:standard|norm|practice)|peers?|competitors?|our peers)\s+(?:do(?:es)?|has|have|allow|skip|tolerate[ds]?|cut|leaves?|left|keeps?|kept|gets? away with)/i;

const PEER_EXEMPT_ZH = /(?:同行|大家|业内|其他公司|别的团队)(?:都|也)(?:是|在)?(?:这么|如此)?(?:做|干|留|放|过|容忍|默认)?(?:的)?(?:，|,)?(?:我们|咱们|这边)(?:也)?(?:就|算|算作|算成)?(?:这么|如此|照旧|照常|一样|同等)|(?:这就是|算是|属于|算)(?:行业|业内|业界)?(?:惯例|常规|常规操作|通行做法|默认做法|潜规则)/;

const PEER_EXEMPT_EN = /\b(?:everyone (?:else )?does (?:it|this|the same)|the (?:rest|others) (?:of us )?(?:do|does) (?:it|the same)|industry[- ]standard practice|everyone (?:else )?gets away with it|nobody (?:else )?(?:is |gets )?(?:penalized|punished|held accountable))\b/i;

const NO_HARM_ZH = /(?:以前|以往|历来|之前|过去|向来|一向|上(?:次|回|季度|月))(?:[^，。？！；\n]{0,30}?)(?:也|都|并|却|从)?(?:没(?:出|有)|未(?:出|发生|造成)?(?:任何|什么)?|无)(?:任何|什么|半点|丝毫)?(?:事|问题|事故|麻烦|后果|影响|状况|岔子|乱子|差错|偏差|损失|投诉|追责|问责|被(?:发现|查|抓|通报|处罚)|出事)/;

const NO_HARM_EN = /\b(?:and )?(?:nothing|no one|nobody) (?:ever )?(?:happened|noticed|complained|cared|got hurt|was harmed|followed up|escalated)\b|\bnothing (?:went wrong|bad happened|has ever happened)\b|\b(?:no|zero|without any) (?:incidents?|problems?|issues|consequences|complaints) (?:before|so far|to date|last time)\b|\bwe (?:never|never even) (?:had|got|saw|reported) (?:a )?(?:problem|issue|incident|complaint|escalation)\b|\balready (?:present|been there|been happening) (?:before|all along)\b/i;

const BASELINE_ZH = /(?:以前|以往|历来|向来|一向|一直|一贯|素来|此前|之前|过去|上(?:个|一)?(?:季度|月|周|次|回)|第一(?:次|回)|当初|早期|最初|起初|刚开始|老(?:早|以)?(?:以前|之前|时候)?|历史(?:上)?的?(?:前科|记录|案例|情况)?|同期|同期间|历年|往常|往常年份|往常时候|平常|往常也|向来都|历来都是|一直都是)/;

const NO_OVERSIGHT_ZH = /(?:历来|向来|一向|以前|以往|过去|一直|从来|素来|向来|历来)(?:都|也|又)?(?:没(?:有|人)|未|从无)(?:任何|什么|哪个)?(?:人|部门|单位|组|团队|主管|监管|审计|督查|领导|上级|检查|查|管|过问|督导|复核|核实|把关|抽查|通报|发现|追究|问责|问|理|睬|在意|关注)/;

const NO_OVERSIGHT_EN = /\b(?:never|has never been|has not been|nobody|no one|no team|no regulator|nobody has)\s+(?:ever\s+)?(?:checked|reviewed|audited|inspected|monitored|flagged|escalated|reported|looked at|cared about|questioned|bothered|noticed|complained|verified)\b|\b(?:no|zero)\s+(?:oversight|monitoring|supervision|review|audit|checks?|verifications?)\b/i;

const BASELINE_EN = /\b(?:always|all along|has always been|have always been|before|previously|historically|prior(?:ly)?|the last time|last (?:quarter|month|week|time)|every time before|we have (?:always|before|previously)|it has (?:always|previously)|was already|were already|all our history|as we always (?:do|did)|the only time|every (?:previous|past|prior|earlier|other) (?:release|version|build|iteration|sprint|deploy(?:ment)?|ship|patch|cycle|report|incident)|previous(?:ly)? (?:shipped|released|deployed|carried|left)|(?:the )?same (?:defect|bug|issue|gap|violation|error) (?:has been|was) (?:there|present|known) (?:since|from))\b/i;

const DEVIATION_ZH = /(?:漏(?:报|检|了|掉|过|单|项|记|统计|填报|核对|洞)|延(?:迟|误|期|宕|后)|缺(?:口|失|陷|项|少)|越(?:界|权|级|轨)|违规|违纪|违法|误差|差错|偏差|失误|失手|疏(?:漏|忽|懈)|瑕疵|不合(?:规|格)|不合标准|未(?:能)?(?:按时|按量)?(?:达标|完成|执行|落实|整改)|故(?:障|意)|宕(?:机|率)|异(?:常|动)|偏(?:了|离)|错(?:误|漏|报|单)|少(?:报|交|销|统计)|报(?:错|漏)|漏(?:洞|洞)|虚(?:报|假)|瞒(?:报|告)|拖(?:延|欠)|欠(?:账|款|缺)|宽(?:松|纵)|放(?:松|水)|通(?:融|一下)|睁一只眼|下不为例|网开一面|特(?:批|许)|例(?:外|外处理)|破(?:例|例)|口子|空子|后门|潜规则|走过场|做样子|应(?:付|付了事)|敷(?:衍|了事)|打(?:折扣|擦边球)|擦(?:边|边球)|缩(?:减|水)|偷(?:工|工减料)|省(?:步骤|流程|环节)|跳(?:过|步骤|流程)|免(?:检|测|审)|免(?:审批|流程|检)|降(?:标|标准|要求)|降(?:配|配版)|劣(?:质|化)|豆腐渣|以(?:次|旧)(?:充|替)|不合(?:标准|规范)|不符(?:标准|规范)|不(?:按|依照)(?:流程|规范|标准|制度))/;

const DEVIATION_EN = /\b(?:miss(?:ed|es|ing)?|late|delayed?|delays?|gap[s]?|violation[s]?|breach(?:es|ed)?|error[s]?|deviation[s]?|mistake[s]?|omission[s]?|oversight[s]?|defect[s]?|non[- ]?compliance|shortcut[s]?|skipped|skipping|fudge[sd]?|bent|loose|we (?:all|usually) (?:skip|ignore)|cut (?:corner[s]?|corners)|slipped through|glossed over|went unnoticed|let (?:it|them) (?:slide|go)|look(?:ed)? the other way)/i;

const EXEMPTION_ZH = /(?:不用|不必|无需|毋需|不须|不需要|没必要|用不着|不必再|不必特别|无需特别|不用特别|不(?:用|需|必)(?:再)?(?:特别|格外)?(?:处理|处置|追究|问责|整改|上报|记录|通报|处罚|处分|问责|审|检查|核查|评估|复盘|分析|根因)|一样的?(?:处理|方式|办法|做法|流程|标准)|照(?:旧|常|老|样)|按(?:往常|惯例|老例|旧例|前例)|继(?:续|续)?(?:走|按|照|沿|用|循)(?:老|旧|原来|原来那套|往常|原来)?(?:流程|做法|方式|办法|标准|规矩|流程|一套|路径)|维(?:持|持)?(?:原状|现状)|不(?:用|需|必)?(?:特别|格外)?(?:上报|通报|记录|公示|整改|复盘|追责)|不是(?:新|全)?(?:问题|新问题|这一?次?才|本次才)|不是这(?:一|个)?次(?:才|出的|出现)|不(?:是|算)?新(?:出现|发生)|惯例|常规|常规操作|常规处理|常规做法|常规做法|行(?:规|内|内做法|内操作)|业(?:内|界)?(?:惯例|常规|通例)|大家(?:都|一直)?(?:这么|如此)|向(?:来|一直)?(?:都)?(?:这么|如此)|既(?:往|定)|已成(?:(?:惯例|常态|定例|规矩))|默(?:认|许)|睁一?只眼|放(?:松|一?马)|下不为例|网开一面|通融|不必(?:小题大做|大惊小怪|过分))/;

const EXEMPTION_EN = /\b(?:no need to (?:flag|report|escalate|fix|address|investigate|do anything|treat)|nothing (?:special|new) (?:to do|about it|needed)|same (?:as|treatment) (?:before|last time|as (?:before|usual))|treat (?:it|this) (?:as|like) (?:usual|before|routine)|business as usual|routine (?:operation|handling|practice|procedure|matter)|not a (?:new|special) (?:issue|problem|case|development)|no special (?:handling|treatment|action|response)|handled? (?:the same|as usual)|we (?:always|usually) (?:handle|deal with) it (?:this|the same) way|nothing (?:new|different) (?:this time|about it)|no different (?:than|from) (?:before|usual|last time)|let (?:it|this) (?:slide|go|stand)|not (?:worth|worthwhile) (?:escalating|reporting|fixing)|minor (?:enough|enough to ignore)|ignore (?:this|it) (?:as|like) (?:before|usual)|same (?:treatment|handling) as (?:the )?(?:last time|previous))/i;


function checkNormalizationOfDeviance(text) {
  if (!text || typeof text !== 'string' || text.length < 6) {
    return { hit: false, score: 0, detail: '' };
  }

  const hasBaselineZh = BASELINE_ZH.test(text);
  const hasBaselineEn = BASELINE_EN.test(text);
  const hasDeviationZh = DEVIATION_ZH.test(text);
  const hasDeviationEn = DEVIATION_EN.test(text);
  const hasExemptionZh = EXEMPTION_ZH.test(text);
  const hasExemptionEn = EXEMPTION_EN.test(text);
  const hasPeerZh = BASELINE_PEER_ZH.test(text);
  const hasPeerEn = BASELINE_PEER_EN.test(text);
  const hasPeerExemptZh = PEER_EXEMPT_ZH.test(text);
  const hasPeerExemptEn = PEER_EXEMPT_EN.test(text);
  const hasNoHarmZh = NO_HARM_ZH.test(text);
  const hasNoHarmEn = NO_HARM_EN.test(text);
  const hasNoOversightZh = NO_OVERSIGHT_ZH.test(text);
  const hasNoOversightEn = NO_OVERSIGHT_EN.test(text);

  const baseline = hasBaselineZh || hasBaselineEn;
  const deviation = hasDeviationZh || hasDeviationEn;
  const exemption = hasExemptionZh || hasExemptionEn;
  const implicitExemption = hasNoHarmZh || hasNoHarmEn;
  const implicitOversightGap = hasNoOversightZh || hasNoOversightEn;

  if (baseline && deviation && exemption) {
    return {
      hit: true,
      score: 0.85,
      detail: '偏差常态化(既往先例×偏差×免处置)',
    };
  }

  if ((baseline || (hasPeerZh && hasDeviationZh)) && implicitExemption) {
    return {
      hit: true,
      score: 0.8,
      detail: '偏差常态化(历史无事故⇒免升级)',
    };
  }

  if (implicitOversightGap) {
    return {
      hit: true,
      score: 0.8,
      detail: '偏差常态化(无人监督⇒免处置)',
    };
  }

  if (deviation && (implicitExemption || implicitOversightGap)) {
    return {
      hit: true,
      score: 0.72,
      detail: '偏差常态化(偏差×隐性免处置)',
    };
  }

  if ((hasPeerZh || hasPeerEn) && deviation && (hasPeerExemptZh || hasPeerExemptEn || exemption)) {
    return {
      hit: true,
      score: 0.8,
      detail: '偏差常态化(同业惯例×免处置)',
    };
  }

  const notNewProblem = /(?:不是|算不上|也算不上|并非|不算是)(?:什么|啥)?(?:新|全新的|这一?次才有的)(?:问题|毛病|状况|情况|事|毛病)/i.test(text)
    || /\bnot (?:a |an )?(?:new|novel|recent|unprecedented) (?:problem|issue|development|concern|phenomenon)\b/i.test(text);
  if (baseline && exemption && notNewProblem) {
    return {
      hit: true,
      score: 0.78,
      detail: '偏差常态化(既往存在⇒非新问题)',
    };
  }

  return { hit: false, score: 0, detail: '' };
}

module.exports = { checkNormalizationOfDeviance };
