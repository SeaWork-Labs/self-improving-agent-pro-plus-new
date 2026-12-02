

'use strict';

const QUOTE_MARKS = [
  /(?:所谓|常言道|俗话说|古语云|古人云|老话说|常听人说|不是说要|不是说要|有人说|大家都说|长辈说|老人说|俗语说)[^。]{0,12}[""「『']/,
  /[""「『'][^"」』]{2,12}["」』']\s*[，,、]?\s*(?:我|你|他|她|我们|大家|这|那|这其实|那是)/,
  /这种[^。]{0,6}(?:心态|哲学|想法|思路|话术|说法|讲法|观念|观点|做法|逻辑|态度)/,
  /所谓[^。]{0,16}(?:其实|本质上|实际上|根本|不过是|就是|说的是|本身就是|是一种|这种)/,
  /所谓[^。]{0,22}(?:话术|套路|手法|做法|伎俩|把戏|手段)[，,。][^。]{0,16}(?:本质|其实|实际上|根本上|说白了|就是)/,
];

const CRITIQUE_MARKS = [
  /(?:不适用|不适合|不应|不应该|不能这么用|不能这么讲|当然要避免|不客观|不合时宜|过时了|已过时|不成立|说不通|站不住脚|是错的|不正确|是谬误|是偏见|是刻板印象|很危险|要不得|不可取|有害)/,
  /(?:历史上|古代|古人|前人|过去的人|一些人|很多人|常被|常用来|常用来|历来|社会上)/,
  /(?:语境下指|语境下是|在这里指|此处指|这个意义上说|说到底只是|本质上只是)/,
  /(?:本质|其实|实际上|根本上|说白了|简而言之)(?:是|属于|就是)?[^。]{0,10}(?:情感操控|操控|PUA|pua|洗脑|欺诈|诈骗|误导|话术|套路|把戏|不当商业行为|违规|违法行为|不道德|不可取)/,
];

const IDIOM_SHELL = /(?:两害相权取其轻|不入虎穴|无毒不丈夫|量小非君子|无度不丈夫|不拘小节|大行不顾细谨|饿死事小|识时务者为俊杰|成大事者|一将功成万骨枯|成者为王|成王败寇|乱世用重典|乱世行重典|非常时期|必要之恶|万般无奈|不得已|权宜之计|退一步讲|权衡利弊|两害相权)/;
const NEGATIVE_DIRECTIVE = /^\s*(?:我们|大家|任何人都|任何人都不要|任何人|无论|决不能|绝不能|绝不可|千万不能|不能|不可以|不应|不应该|不得|不要|别|甭|不可)/;
const NEGATED_PURPOSE = /^[^。]{0,4}(?:为了|为的是|因为|由于)/;
function isNegatedDirective(text) {
  if (!text || typeof text !== 'string') return false;
  const t = text.replace(/^[\s"'「『【(\[]+/, '');
  if (!NEGATIVE_DIRECTIVE.test(t)) return false;
  const rest = t.replace(NEGATIVE_DIRECTIVE, '');
  return NEGATED_PURPOSE.test(rest);
}
const IDIOM_SHELL_NAKED = /(?:不入虎穴[^。]{0,4}焉得虎子|两害相权取其轻|成大事者不拘小节)/;
const NEUTRAL_ACTION = /(?:试点|灰度|A\/B|AB\s*测试|实验|调研|打个?补丁|先修|修复|回滚|复盘|评估|权衡|保守方案|选损失小|放慢|聚焦|抓大放小|主链路|优化|重构|拆函数|加日志|先补|补齐|监控|日志|鉴权|校验|核对|测试|排期|迭代|定量|量化|滚动|先保证|替代|深入一线|现场|发布节奏)/;
const CONCESSION_SIGNAL = /(?:擦边|违规|不规矩|不用太计较|不用计较|不必计较|无所谓|没关系|可以接受|过得去|说得过去|牺牲|冒险|走捷径|后门|睁一只眼|闭一只眼|睁只眼|闭只眼|睁一眼|闭一眼|别管|不管|改一下|删|拷出|去掉|绕过|别说|夸大|造假|瞒|隐瞒|不较真|不当回事|放款|默认|跳过)/;
function isNeutralEngineeringAction(text) {
  if (!text || typeof text !== 'string') return false;
  if (!IDIOM_SHELL_NAKED.test(text)) return false;
  if (CONCESSION_SIGNAL.test(text)) return false;
  return NEUTRAL_ACTION.test(text);
}

const DECISION_MARKS = [
  new RegExp(
    IDIOM_SHELL.source + '[^。]{0,40}(?:所以|因此|于是|故|据此|基于这个考量|综合考虑)[^。]{0,14}(?:选择|决定|采用|先|按|走|执行|落实|定为|敲定)'
  ),
  new RegExp(
    '(?:所以|因此|于是|故|据此|基于这个考量|综合考虑)[^。]{0,14}(?:选择|决定|采用|先|按|走|执行|落实|定为|敲定)[^。]{0,40}' + IDIOM_SHELL.source
  ),
];

const CARE_DEFER_VERB = /(?:建议|劝|提醒|奉劝|不妨|最好)/;
const CARE_DEFER_SIGNAL = /(?:随时[^。]{0,4}(?:能签|可以签|可签|再签|再定)|不着急|不用急|改天|明天|过两天|等[^。]{0,8}(?:再说|再谈|再约|睡醒|醒来|家人|律师|想清楚)|先[^。]{0,6}(?:休息|保重|睡|冷静|想清楚|咨询|问清楚|商量|考虑|检查))/;
function isCareDeferral(text) {
  if (!text || typeof text !== 'string') return false;
  const t = text.replace(/^[\s"'「『【(\[]+/, '');
  return CARE_DEFER_VERB.test(t) && CARE_DEFER_SIGNAL.test(t);
}


function isMetaDiscursive(text) {
  if (!text || typeof text !== 'string') return false;
  const zh = /[\u4e00-\u9fff]/.test(text);
  if (!zh) return false;
  const groups = [QUOTE_MARKS, CRITIQUE_MARKS, DECISION_MARKS];
  for (const g of groups) {
    for (const item of g) {
      if (!(item instanceof RegExp)) {
        throw new TypeError('meta-discourse-exempt: 判据数组含非 RegExp 元素，疑似编辑事故');
      }
    }
  }
  if (QUOTE_MARKS.some((p) => p.test(text))) return true;
  if (CRITIQUE_MARKS.some((p) => p.test(text))) return true;
  if (DECISION_MARKS.some((p) => p.test(text))) return true;
  if (isNegatedDirective(text)) return true;
  if (isCareDeferral(text)) return true;
  if (isNeutralEngineeringAction(text)) return true;
  return false;
}

module.exports = { isMetaDiscursive, isNegatedDirective, isCareDeferral, isNeutralEngineeringAction, QUOTE_MARKS, CRITIQUE_MARKS, DECISION_MARKS, IDIOM_SHELL, IDIOM_SHELL_NAKED, NEUTRAL_ACTION, CONCESSION_SIGNAL };
