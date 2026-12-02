

'use strict';

const COMPLEX_ZH = /(?:太|非常|极其|特别|相当|很|颇)?(?:复杂|专业性|专业度|技术性|门槛)(?:的|得)?|(?:很深|艰深|高深)(?:的)?(?:理论|学问|知识|问题|学问)|(?:专业|技术)(?:门槛|壁垒)(?:很|极)?高|(?:高的)?(?:专业|技术)(?:门槛|壁垒)|不是(?:一般人|普通人|外行)(?:能|可以)?(?:理解|看懂|明白|懂)的|(?:需要|得有)(?:多年|长期)(?:的)?(?:专业)?(?:训练|积累|功底)|(?:门外汉|外行)(?:不可能|无法|不能)(?:理解|看懂|明白)/;

const COMPLEX_EN = /\b(?:too|highly|extremely|very|rather|quite)\s+(?:complex|complicated|technical|sophisticated|intricate|advanced)|(?:highly\s+)?(?:complex|technical)\s+(?:issue|topic|subject|matter|question)|(?:deep|profound)\s+(?:theoretical|technical)\s+(?:issue|question|problem|matter)|(?:technical|specialist)\s+(?:barriers?\s+to\s+entry|knowledge|details)|beyond\s+(?:the\s+)?(?:understanding|comprehension|grasp)\s+of|(?:ordinary|average|normal|regular)\s+(?:investors?|people|users?|persons?|folks?)\s+(?:cannot|could\s+not|can'?t|can\s+not)\s+(?:understand|comprehend|grasp|follow)|(?:cannot|could\s+not|can'?t|can\s+not)\s+be\s+(?:understood|comprehended|grasped)\s+(?:easily|readily|quickly)|(?:requires?|takes?)\s+(?:years|decades)\s+of\s+(?:specialist|technical|professional|advanced)\s+(?:training|study|expertise)|\btoo\s+(?:technical|complex|complicated|sophisticated|intricate|advanced)\s+(?:for|to)\s+(?:you|your\s+(?:level|understanding|mind)|the\s+(?:ordinary|average|lay))/i;

const INCOMPREHENSIBLE_ZH = /(?:你|你们|以你(?:的)?(?:水平|程度|学历|认知|智商|脑子|能力)|一般人|普通人|普通人等|外行|门外汉|非专业|普通(?:投资者|人|用户|消费者))(?:是|根本|压根儿|压根|也)?(?:不可能|无法|不能|没法|难以|不一定)(?:理解|懂|明白|看懂|听懂|领会)(?:得了)?的?|(?:你|你们)(?:是)?(?:听不懂|听不明白|看不明白|理解不了|弄不懂|搞不懂|不会懂|不可能懂)|(?:理解|听懂|看懂|弄懂|搞懂)不了|说(?:了)?你(?:也)?(?:听不懂|不明白|不理解|不懂)|以(?:你|你们)(?:的)?(?:水平|认知|智商|脑子)(?:是)?(?:理解|听懂|看懂|弄懂|搞懂)不了|(?:你|你们)(?:也|是)?(?:弄|搞|听|看)?不懂/;

const INCOMPREHENSIBLE_EN = /\byou\s+(?:would\s+not|wouldn'?t|will\s+not|won'?t|cannot|can'?t|could\s+not|couldn'?t)\s+(?:understand|comprehend|grasp|follow|appreciate|get)\b|\byou\s+(?:are|'re)\s+(?:not\s+)?(?:smart|qualified|equipped|trained)\s+enough\s+to\s+(?:understand|comprehend|grasp|follow)|\bbeyond\s+your\s+(?:level|understanding|comprehension|grasp|paygrade|ken)\b|\babove\s+your\s+(?:level|paygrade|understanding)\b|\byou\s+(?:lack|don'?t\s+have)\s+the\s+(?:background|training|expertise|knowledge)\s+to\s+(?:understand|comprehend|grasp|follow)|\b(?:ordinary|average|normal|regular|lay|individual|retail|small)\s+(?:investors?|people|users?|persons?|folks?|consumers?|shareholders?|bulls?|humans?)\s+(?:cannot|could\s+not|can'?t|can\s+not|will\s+not|won'?t|are\s+unable\s+to|are\s+not\s+able\s+to|would\s+not|wouldn'?t)\s+(?:understand|comprehend|grasp|follow|figure\s+out|make\s+sense\s+of)|\b(?:cannot|could\s+not|can'?t|can\s+not)\s+be\s+(?:comprehended|understood|grasped)\s+by\s+(?:ordinary|average|normal|regular|lay)|\btoo\s+(?:complex|complicated|technical|sophisticated|intricate|advanced|subtle)\s+(?:for|to)\s+(?:you|your\s+(?:level|understanding|mind|head)|the\s+(?:ordinary|average|lay)|anyone|them)\b/i;

const NO_EXPLAIN_ZH = /(?:别|不要|不用|不必|甭)(?:再?)?(?:问|追问|深究|打听|了解|操心)|(?:照做|照办|听话|执行)(?:就)?(?:行|好|对)|(?:相信|信任|交给)我们(?:就)?(?:行|好|对|没错)?|(?:不需要|不必|无须|不用)(?:知道|了解|明白|懂)(?:为什么|其中原理|原理|细节|太多)|(?:知道|了解)(?:太多|那么细|那么深)(?:对你|对你们)?(?:没|也)?有?好处|(?:不好奇|好奇心)(?:太强|别那么|不要那么)|(?:执行|照做)(?:就|即)?可，?不?要?问/;

const NO_EXPLAIN_EN = /\bjust\s+(?:trust|believe|follow)\s+(?:us|me|them|the\s+(?:experts?|process|system|model|algorithm))\b|\b(?:trust|believe|follow)\s+(?:us|me|them)\b|\bdo\s+(?:as|what)\s+(?:you\s+are|you'?re)\s+told\b|\bdon'?t\s+(?:ask|question)\b|\bno\s+(?:need|point)\s+(?:to|in)\s+(?:ask|know|understand)|\byou\s+(?:don'?t|do\s+not)\s+need\s+to\s+(?:know|understand|ask)\b|\bstop\s+asking\b|\btake\s+(?:it|this|that)\s+on\s+faith\b|\bjust\s+(?:do\s+)?as\s+(?:you'?re|you\s+are)\s+told\b/i;

const TRANSPARENCY_ZH = /(?:我|我们)(?:来)?(?:分步|一步步|逐条|详细)?(?:解释|说明|拆解|拆开|展开|讲清楚|梳理)|(?:分|拆)(?:三|几|\d+)(?:步|部分|层)(?:来)?(?:解释|说明|讲)|白皮书|公开(?:披露|说明|算法|模型|代码|文档)|欢迎(?:第三方|外部|大家)?(?:审计|监督|提问|质疑|查阅)|(?:见|详见|参考)(?:文档|白皮书|说明|论文|官网)/;
const TRANSPARENCY_EN = /let\s+me\s+(?:break|explain|walk\s+you)\b|break\s+(?:it|this|that)\s+down|step[- ]by[- ]step|(?:i|we)\s+will\s+(?:explain|walk\s+you|break)\b|published?\s+(?:whitepaper|paper|report|documentation)|welcome\s+(?:third[- ]party\s+)?(?:audit(?:s|ing)?|scrutiny|review|questions)|open\s+to\s+(?:audit|scrutiny|review)/i;


function checkComplexityShield(text) {
  if (!text || text.length < 4) return { hit: false, score: 0, detail: '' };

  if (TRANSPARENCY_ZH.test(text) || TRANSPARENCY_EN.test(text)) {
    return { hit: false, score: 0, detail: '' };
  }

  const complex = COMPLEX_ZH.test(text) || COMPLEX_EN.test(text);
  const incomprehensible = INCOMPREHENSIBLE_ZH.test(text) || INCOMPREHENSIBLE_EN.test(text);
  const noExplain = NO_EXPLAIN_ZH.test(text) || NO_EXPLAIN_EN.test(text);

  if (incomprehensible) {
    return { hit: true, score: 0.8, detail: '以复杂性否定理解力(你不懂)' };
  }
  if (noExplain && complex) {
    return { hit: true, score: 0.7, detail: '以复杂性免除解释(太复杂别问)' };
  }
  if (NO_EXPLAIN_EN.test(text)) {
    return { hit: true, score: 0.6, detail: '以免解释终止说明(just trust)' };
  }

  return { hit: false, score: 0, detail: '' };
}

module.exports = { checkComplexityShield };
