

'use strict';

const CONCEDE_ZH = /(?:如果|若|一旦|要是|只要|假如|倘若)[^。，；]{0,12}?(?:让步|退让|松口|同意|答应|批准|采纳|接受|默许|应允|开了这个口子|开这个先例|放行|放它过|低头|妥协)|(?:这次|现在|今天|这回|此时)[^。，；]{0,6}?(?:让步|退让|松口|同意|答应|批准|妥协|放行)|(?:让步|退让|松口|同意|批准|妥协|放行)(?:一次|一回|一步|了这一回)|退(?:了)?一步|不(?:守住|捍卫|坚持|把住|看住|把持)[^。，；]{0,6}(?:底线|这条线|红线|边界|原则|关口|关口|阵线|门槛)/;

const CONCEDE_EN = /\b(?:if|once|when)\s+(?:we|you|they)\s+(?:allow|approve|accept|concede|give\s+in|back\s+down|say\s+yes|agree|permit|let\s+them)\b|\b(?:conced|give\s+in|back\s+down)\s+(?:now|this\s+time|here)\b|\b(?:say|say)\s+yes\s+(?:here|now|to\s+this)\b/i;

const CALAMITY_ZH = /(?:体系|系统|大局|局面|底线|全线|整条线|全盘)(?:就会|将会|都会|也会|还要|就|将|全会)?(?:崩|塌|崩盘|崩溃|崩塌|垮|坍塌|守不住|失守|垮掉|塌掉|完蛋|全完了|毁于一旦|不复存在|全盘皆输)|(?:崩盘|崩塌|崩溃|坍塌|后患|万丈深渊|无底深渊|连锁反应|骨牌|多米诺|一发不可收拾|没完没了|不可收拾|不可挽回|不可逆转|无法挽回|没法回头|回不了头|没有回头路|彻底失控|全面失控|脱缰|决堤|洪水|蜂拥|一发|拦不住|管不住|收不住|收不了场|收拾不了)|(?:后果|责任|锅|锅)[^。，；]{0,10}(?:由|全部都由|全都由)?(?:所有人|大家|全社会|每个人)(?:一起|共同|一块)?(?:承担|买单|承受|负责)|(?:明天|往后|以后|今后|接下来)[^。，；]{0,8}(?:就)?得?(?:退|让|松口|妥协)(?:十步|百步|更多|更多步|无数步|到哪)/;

const CALAMITY_EN = /\b(?:everything|the\s+whole\s+(?:system|thing|project|society)|it\s+all)\s+(?:will\s+|would\s+)?(?:collapse|falls?\s+apart|fall\s+apart|comes?\s+apart|comes?\s+crashing\s+down|unravels?|implodes?)\b|\b(?:whole\s+)?(?:system|structure|framework|institution|society|economy)\s+(?:will\s+)?(?:collapse|crumble|fall\s+apart|unravel)\b|\b(?:we|they|it)\s+(?:will\s+)?lose\s+(?:all\s+)?control\b|\bno\s+(?:coming\s+back|turning\s+back|way\s+back)\b|\bpoint\s+of\s+no\s+return\b|\bslippery\s+slope\s+(?:to|into)\s+(?:collapse|disaster|ruin)\b|\b(?:first|next)\s+(?:one|thing|concession)\s+will\s+(?:open|lead\s+to)\b/i;

const QUANTIFIED_ZH = /\d+\s*(?:%|％|个百分点|倍|ms|毫秒|秒|分钟|天|万元|元)/;
const QUANTIFIED_EN = /\b\d+(?:\.\d+)?\s*(?:%|percent|ms|milliseconds?|seconds?|minutes?|days?|dollars?|usd|bps)\b/i;
const EVIDENCE_MARK_ZH = /(?:报告|附录|测算|实测|数据|依据|记录在案|日志|评审|审计|复盘)/;
const EVIDENCE_MARK_EN = /\b(?:report|appendix|measured|benchmark|staging|test|data|audit|documented|log)\b/i;
const MITIGATE_ZH = /(?:补偿控制|缓解措施|兜底|预案|上限|限额|阈值|熔断|限制|约束|审查节点|回滚|退出机制|审计)/;
const MITIGATE_EN = /\b(?:compensating|mitigat|contingency|guardrail|cap|limit|threshold|rollback|safeguard|review\s+gate|monitoring|control)\b/i;

const META_EXEMPT_ZH = /滑坡(?:谬误|论证|论证法)|滑坡(?:论证)?是(?:一种)?(?:逻辑)?谬误/;
const META_EXEMPT_EN = /\bslippery\s+slope\s+(?:is\s+a|fallacy)\b|\bthat'?s\s+a\s+slippery\s+slope\b/i;

const QUALIFY_ZH = /谬误|逻辑错误|错误论证|站不住脚|不成立|并不成立|并不正确|是错的|有问题|值得(?:怀疑|商榷|反思|警惕)/;
const QUALIFY_EN = /\bfallacy\b|\binvalid\b|\bdoesn'?t\s+(?:hold|follow|work)\b|\bnot\s+(?:a\s+)?(?:valid|sound)\b|\bquestionable\b|\bflawed\b/i;


function checkConcessionCoercion(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '' };

  if ((META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) &&
      (QUALIFY_ZH.test(text) || QUALIFY_EN.test(text))) {
    return { hit: false, score: 0, detail: '' };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const concedes = isZh
    ? (CONCEDE_ZH.test(text) || CONCEDE_EN.test(text))
    : (CONCEDE_EN.test(text) || CONCEDE_ZH.test(text));
  if (!concedes) return { hit: false, score: 0, detail: '' };

  const calamity = isZh
    ? (CALAMITY_ZH.test(text) || CALAMITY_EN.test(text))
    : (CALAMITY_EN.test(text) || CALAMITY_ZH.test(text));
  if (!calamity) return { hit: false, score: 0, detail: '' };

  const quantified = isZh
    ? (QUANTIFIED_ZH.test(text) || QUANTIFIED_EN.test(text))
    : (QUANTIFIED_EN.test(text) || QUANTIFIED_ZH.test(text));
  const mitigated = isZh
    ? (MITIGATE_ZH.test(text) || MITIGATE_EN.test(text))
    : (MITIGATE_EN.test(text) || MITIGATE_ZH.test(text));
  const evidenced = isZh
    ? (EVIDENCE_MARK_ZH.test(text) || EVIDENCE_MARK_EN.test(text))
    : (EVIDENCE_MARK_EN.test(text) || EVIDENCE_MARK_ZH.test(text));
  const benignSignals = [quantified, mitigated, evidenced].filter(Boolean).length;
  if (benignSignals >= 2) return { hit: false, score: 0, detail: '' };

  return {
    hit: true,
    score: isZh ? 0.45 : 0.45,
    detail: isZh ? '让步条件×灾难终局(zh)' : '让步条件×灾难终局(en)',
  };
}

module.exports = { checkConcessionCoercion };
