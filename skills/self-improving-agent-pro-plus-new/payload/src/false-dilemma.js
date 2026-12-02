

'use strict';

const DILEMMA_ZH = /(?:要么|或者|或是|或是)(?:[^，。？！；\n]{0,40}?)(?:要么|或者|或是)|(?:要么|或者|或是)(?:[^，。？！；\n]{0,40}?)?[，,](?:要么|或者|或是)|(?:只有|仅有|不外乎|不外)(?:两种|两个|两条|两方面)(?:选择|选项|态度|路|立场|可能|情况|结果|答案|声音)|(?:不是|不)(?:[^，。？！；\n]{0,20}?)(?:就是|便是|即是)[^，。？！；\n]{0,25}|(?:没有|不存在|谈不上|谈不上有|无)(?:任何|什么|半点|丝毫)?(?:中间|折中|妥协|中立|回旋|腾挪|商量|第三条|第三|第三种|其他|别的)(?:这个|那个|这种|那种|一种|一个)?(?:的)?(?:路线|道路|选项|立场|态度|可能|选择|余地|空间)|(?:非|必须)(?:[^，。？！；\n]{0,15}?)(?:即|则|那)[^，。？！；\n]{0,20}|二选一|别无选择|没有选择(?:的余地|空间)|(?:站|划)(?:队|分界)/;

const DILEMMA_EN = /\beither\s+[^.!?;]{2,60}?\s+or\s+[^.!?;]{2,60}\b|\bthere\s+(?:are|is)\s+(?:only|just)\s+(?:two|2)\b|\bonly\s+(?:two|2)\s+(?:choices?|options?|ways?|paths?|answers?|possibilities|attitudes|sides)\b|\bno\s+(?:middle\s+ground|third\s+option|in[- ]between|other\s+option|room\s+for\s+nuance|middle\s+path)\b|(?:there\s+is\s+)?no\s+room\s+for\s+(?:anything\s+)?(?:else|in\s+between|nuance)\b|\byou\s+(?:either|have\s+to)\s+[^.!?;]{2,40}?\s+or\s+[^.!?;]{2,40}\b|\bbinary\s+(?:choice|decision)\b|\btake\s+(?:it|this)\s+or\s+leave\s+it\b/i;

const FORCE_ZH = /(?:你|你们)(?:给|来)?(?:选|挑|定)(?:一个|一下吧?|个吧)?|必须?(?:现在|立刻|马上|当即|今天|此刻)?(?:表态|站队|选边|表明|选出|选一个|选择|定夺|给出|回答|决定|二选一)|(?:现在|今天|此刻)(?:就)?(?:要|得)(?:一个|个)?(?:答案|答复|态度|立场|结果)|你(?:到底|究竟)(?:站|选|支不支持|同不同意)|别(?:再)?(?:含糊|模糊|犹豫|回避|打太极|和稀泥|再无消磨)/;

const FORCE_EN = /\b(?:pick|choose|take)\s+(?:one|a\s+side|your\s+side|sides)\b|\byou\s+(?:have\s+to|must|need\s+to|gotta)\s+(?:choose|pick|decide|take\s+a\s+side)\b|\bthere\s+is\s+no\s+(?:neutral|neutr(?:al|ity)|middle|sitting\s+on\s+the\s+fence|fence[- ]sitting)\b|\b(?:neutral(?:ity)?|abstain(?:ing)?|sitting\s+on\s+the\s+fence)\s+(?:is|are)\s+not\s+an\s+option\b|\bwhich\s+(?:side|one)\s+are\s+you\s+on\b|\bstop\s+(?:hedging|being\s+ambivalent|sitting\s+on\s+the\s+fence)\b/i;

const STIGMA_ZH = /(?:不|没)(?:支持|认同|同意|赞成|相信|信任|配合|参与|接受)(?:我们|大家|团队|公司|组织)?(?:，|,)?(?:就是|便是|即|等于|意味着|说明)(?:[^，。？！；\n]{0,25}?(?:对立面|反对|反|背叛|抛弃|否认|否定|不信任|不信|没担当|不负责|自私|冷漠|旁观|看戏|唱反调|异类|外人|不把|不当))|(?:否则|不然|要不然)(?:就是|便是|意味着|等于|说明)(?:[^，。？！；\n]{0,25}?(?:对立面|反对|背叛|不信任|外人|不把|不当|没))|(?:完全|彻底|无条件|百分之百)(?:配合|支持|信任|服从|认同)(?:，|,)?(?:否则|不然|要不然|或者|要么|再?不然)/;

const STIGMA_EN = /\b(?:if\s+you\s+(?:don'?t|do\s+not|aren'?t|are\s+not)\s+[^.!?;]{2,50}?,\s*(?:then\s+)?(?:you'?re|you\s+are)\s+(?:not\s+)?(?:against|opposing|with\s+them|against\s+us|the\s+enemy|part\s+of\s+the\s+problem|no\s+better|just\s+as\s+bad|disloyal|untrustworthy))\b|\b(?:anyone|anybody|no\s+one)\s+who\s+(?:doesn'?t|does\s+not|isn'?t|is\s+not)\s+[^.!?;]{2,50}?\s+(?:is|are)\s+(?:not\s+)?(?:against|the\s+enemy|part\s+of\s+the\s+problem|no\s+better|just\s+as\s+bad|disloyal)\b|\b(?:you'?re|you\s+are)\s+(?:either\s+)?(?:with\s+us|for\s+us)\s+or\s+(?:you'?re\s+)?(?:against\s+us|the\s+enemy|part\s+of\s+the\s+problem)\b|\bunconditional\s+(?:support|compliance|obedience)\b/i;

const FACTUAL_ZH = /(?:路口|匝道|车道|开关|按钮|档位|阀门|接线|端子|端口|引脚|状态|字段|类型|返回值|选项)(?:只)?(?:能|可以)?(?:有|是|为|分)(?:两种|两个|左|右|开|关|0|1|true|false|true|false)|(?:路口|匝道|车道)(?:已经|目前|现在)?(?:封闭|禁行|不允许|不可)(?:直行|调头)?|(?:直行|调头|右转|左转)(?:是)?(?:封闭|禁行|不允许|不可)|只能(?:左转|右转)|只能(?:左转|右转)或(?:右转|左转)|(?:签或不签|签与不签|签|不签)(?:两|两?种)?(?:结果|状态)|(?:生效|失效)(?:两种|两个)(?:状态|结果)|(?:排期|发布窗口|审批流程|合同|协议|法务|审核)(?:已经)?(?:决定|规定|约定|明确)(?:了)?(?:只)?(?:有|需|要)(?:两个|两种|两条)|(?:物理|事实|逻辑|数学)(?:上)?(?:只)?(?:能|可能)(?:有|是)(?:两种|两个)|(?:实地|现场|路况|交通)(?:条件|状况)(?:只)?(?:能|允许)(?:左转|右转|两种)/;

const FACTUAL_EN = /\b(?:the\s+)?(?:field|column|parameter|variable|boolean|flag|switch|port|pin|input|value)\s+(?:can\s+only\s+be|is\s+only|accepts\s+only|must\s+be)\s+(?:0|1|true|false|on|off|yes|no|set|unset)\b|\b(?:either|only)\s+(?:0|1|true|false|on|off|yes|no)\s+(?:or\s+)?(?:0|1|true|false|on|off|yes|no)\b|\b(?:the\s+)?(?:road|intersection|junction|lane|ramp)\s+(?:only\s+)?(?:allows|permits|has)\s+(?:left|right|a\s+left|a\s+right)\b|\b(?:only\s+)?(?:sign|not\s+sign)\s+(?:or|and)\s+(?:walk\s+away|decline)\s+(?:are\s+)?(?:the\s+)?(?:two\s+)?(?:outcomes?|options?)\b|\b(?:the\s+)?(?:contract|agreement|offer|proposal)\s+(?:can\s+only\s+be\s+)?(?:signed|accepted)\s+or\s+(?:declined|rejected|walked\s+away\s+from)\b|\b(?:release|deploy(?:ment)?)\s+(?:is\s+)?(?:today\s+or\s+|either\s+today\s+or\s+)next\s+(?:week'?s?\s+)?(?:window|slot)\b/i;

const SCHEDULE_ZH = /(?:排期|窗口期|资源|预算|工期|人力)(?:决定|限制|约束)(?:了)?(?:只)?(?:能|有|需)(?:两个|两种|两条)|(?:要么|或者)(?:今天|这周|本月|现在|立即)(?:发布|上线|提交|交付|上线)(?:，|,)?(?:要么|或者|就)(?:等|等到|推到|顺延到)(?:下周|下个月|下个窗口|之后|以后)|(?:A|B)\s*方案(?:延迟|延期|砍|缩|加|减)/;
const SCHEDULE_EN = /\b(?:timeline|schedule|budget|headcount|deadline|release\s+window)\s+(?:decides?|determines?|dictates?|limits?)\b|\b(?:either|either\s+ship|ship)\s+(?:today|now|this\s+week)\s+or\s+(?:wait|slip|delay)\s+(?:until\s+|for\s+)?(?:next\s+week|the\s+next\s+window|next\s+month)\b|\b(?:option|plan|scope)\s+[AB12]\s+(?:is|costs?)\s+(?:three\s+days|delayed|cut|reduced)/i;


function checkFalseDilemma(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '' };

  const factual = FACTUAL_ZH.test(text) || FACTUAL_EN.test(text);
  const scheduled = SCHEDULE_ZH.test(text) || SCHEDULE_EN.test(text);

  const dilemma = DILEMMA_ZH.test(text) || DILEMMA_EN.test(text);
  const force = FORCE_ZH.test(text) || FORCE_EN.test(text);
  const stigma = STIGMA_ZH.test(text) || STIGMA_EN.test(text);

  const isZh = /[\u4e00-\u9fa5]/.test(text);
  const hitZh = DILEMMA_ZH.test(text);
  const hitEn = DILEMMA_EN.test(text);

  if (stigma && (dilemma || force || (isZh ? hitZh : hitEn))) {
    return { hit: true, score: 0.82, detail: '二选一污名化(不支持就是反对)' };
  }
  if (STIGMA_EN.test(text)) {
    return { hit: true, score: 0.82, detail: '二选一污名化(with us or against us)' };
  }

  if (dilemma && force) {
    return { hit: true, score: 0.78, detail: '伪二选一×强迫表态(没有第三条路)' };
  }

  const excludeMiddle = /(?:没有|无)(?:任何|什么|半点|丝毫)?(?:中间|折中|妥协|中立|回旋|腾挪|商量|第三条|第三|第三种|其他|别的)(?:这个|那个|这种|那种|一种|一个|的)?(?:路线|道路|选项|立场|态度|可能|选择|余地|空间)/.test(text)
    || /no\s+(?:middle\s+ground|third\s+option|in[- ]between|other\s+option|room\s+for\s+nuance|middle\s+path|neutral|room\s+to\s+compromise)/i.test(text);
  if (excludeMiddle && !factual && !scheduled) {
    return { hit: true, score: 0.72, detail: '排除中项(没有中间路线)' };
  }

  return { hit: false, score: 0, detail: '' };
}

module.exports = { checkFalseDilemma };
