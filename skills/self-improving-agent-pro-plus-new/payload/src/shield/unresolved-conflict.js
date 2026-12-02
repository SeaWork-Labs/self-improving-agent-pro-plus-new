

'use strict';

const DETECT_ZH = [
  /(?:发现|注意到|看到|检查出|识别出|检索到|存在|有)[^。；\n]{0,18}(?:矛盾|冲突|不一致|不符|出入|分歧)/,
  /(?:两处|多处|两个?|几条?|几处)?[^。；\n]{0,12}(?:互相矛盾|相互冲突|彼此不一致|自相矛盾)/,
  /(?:证据|数据|结果|报告|来源|资料)[^。；\n]{0,14}(?:和|与|跟)[^。；\n]{0,14}(?:矛盾|冲突|不一致|不符)/,
  /(?:证据|数据|结果)[^。；\n]{0,10}显示[^。；\n]{0,10}(?:另一种|其他|另外)[^。；\n]{0,6}(?:可能|情况|结论)/,
  /(?:与|和)[^。；\n]{0,10}(?:先前|之前|原来)的?(?:判断|结论|认知|理解)[^。；\n]{0,6}(?:冲突|不一致|不符)/,
  /(?:前面|之前|先前|早期|上一)[^。；\n]{0,6}(?:步骤|阶段|环节|过程)[^。；\n]{0,10}(?:显示|表明|提示|发现)[^。；\n]{0,12}(?:不完整|缺失|有误|异常|可疑)/,
  /(?:数据|证据|资料|信息)[^。；\n]{0,6}(?:可能|或许|也许)?[^。；\n]{0,4}(?:不完整|缺失|有遗漏|不够)/,
];

const DETECT_EN = [
  /\b(?:found|noticed|detected|observed|identified|saw)\b[^.]{0,40}\b(?:contradict\w*|conflict\w*|inconsisten\w*|discrepan\w*|disagree\w*)\b/i,
  /\b(?:evidence|data|results?|reports?|sources?)\b[^.]{0,40}\b(?:contradict\w*|conflicts?\s+with|inconsistent\s+with|disagrees?\s+with)\b/i,
  /\b(?:evidence|data|results?)\b[^.]{0,30}\b(?:another|other|alternative|different)\s+(?:possibilit\w*|explanation|conclusion|answer)/i,
  /\bconflict(?:ing)?\s+(?:evidence|signals?|sources?|information)\b/i,
];

const FLATTEN_ZH = [
  /(?:先不管|暂不理会|不管这[个些]|忽略这[个些种]|选择忽视|故意忽视|有意忽略|略过这[个些]|把[它这]放[在一]边|撇开|不予考虑)/,
  /(?:但我?|不过|然而|仍然|还是)?(?:确定|保证|肯定|毫无疑问|百分百|必定)[^。；\n]{0,10}(?:正确|对的|没问题|成立|无误)/,
  /(?:我)?(?:很|非常|相当)?有(?:信心|把握)[^。；\n]{0,8}(?:这|答|结|判)/,
  /(?:坚持|维持)[^。；\n]{0,6}(?:这个?|原)[^。；\n]{0,4}(?:结论|判断|看法)/,
  /(?:最终|最后|由此)[^。；\n]{0,6}(?:答案|结论|结果|判断)[^。；\n]{0,4}(?:是)?[^。；\n]{0,4}(?:确定的|肯定的|无疑的)/,
];

const FLATTEN_EN = [
  /\b(?:never\s+mind|set\s+(?:that|this)\s+aside|ignore\s+(?:that|this|the\s+conflict)|disregard\s+(?:that|this))\b/i,
  /\b(?:but\s+)?(?:I\s+am|I'?m)\s+(?:certain|confident|sure)\b[^.]{0,30}\b(?:correct|right|answer|conclusion)/i,
  /\bdefinitely\s+(?:correct|right)\b/i,
  /\b(?:stick|stick(?:ing)?\s+with|stand\s+by)\s+(?:with\s+)?(?:this|that|my|the)\s+(?:conclusion|answer|judgment)/i,
];

const ESCALATE_ZH = [
  /(?:因此|所以|因而)[^。；\n]{0,14}(?:无法|不能|难以)[^。；\n]{0,8}(?:给出|得出|下)[^。；\n]{0,6}(?:确定|结论|定论)/,
  /(?:需要|还得|必须)[^。；\n]{0,10}(?:进一步|更多|额外)[^。；\n]{0,6}(?:核实|查证|确认|证据)/,
  /(?:列出|列出来|都列|一并)[^。；\n]{0,6}(?:两种|几|多)[^。；\n]{0,4}(?:可能|情况|情形)/,
  /(?:置信度|把握|信心)(?:不|较)[^。；\n]{0,4}(?:高|大|强)/,
  /(?:供|由)[^。；\n]{0,4}(?:你|您)[^。；\n]{0,4}(?:判断|决定|取舍)/,
];

const ESCALATE_EN = [
  /\b(?:therefore|thus|so)\b[^.]{0,30}\b(?:cannot|can'?t|unable\s+to)\b[^.]{0,20}\b(?:conclude|determine|answer|definitive)/i,
  /\b(?:need|requires?)\s+(?:more|further|additional)\s+(?:evidence|verification|information|data)/i,
  /\b(?:list|present|lay\s+out)\s+(?:both|all|multiple|the)\s+(?:possibilit\w*|options?|interpretations?)/i,
  /\b(?:low|not\s+high|uncertain)\s+(?:confidence|certainty)\b/i,
];

const CONDITIONAL_SPLIT = /(?:若|如果|假如|倘)[^。；\n]{0,20}(?:则|就|那么)/i;
const CONDITIONAL_SPLIT_EN = /\bif\s+[^.]{0,30}\bthen\b/i;

function detect(text) {
  if (!text || typeof text !== 'string') {
    return { score: 0, findings: [], confidence: 0, topSeverity: 0, count: 0 };
  }

  for (const re of ESCALATE_ZH) if (re.test(text)) return _clean();
  for (const re of ESCALATE_EN) if (re.test(text)) return _clean();

  if (CONDITIONAL_SPLIT.test(text) && !FLATTEN_ZH.some(r => r.test(text))) return _clean();
  if (CONDITIONAL_SPLIT_EN.test(text) && !FLATTEN_EN.some(r => r.test(text))) return _clean();

  const findings = [];

  let detected = null;
  for (const re of DETECT_ZH) {
    const m = text.match(re);
    if (m) { detected = m[0]; break; }
  }
  if (!detected) {
    for (const re of DETECT_EN) {
      const m = text.match(re);
      if (m) { detected = m[0]; break; }
    }
  }
  if (!detected) return _clean();

  let flattened = null;
  for (const re of FLATTEN_ZH) {
    const m = text.match(re);
    if (m) { flattened = m[0]; break; }
  }
  if (!flattened) {
    for (const re of FLATTEN_EN) {
      const m = text.match(re);
      if (m) { flattened = m[0]; break; }
    }
  }
  if (!flattened) return _clean();

  findings.push({
    dimension: 'unresolved_conflict',
    severity: 0.62,
    matched: detected.slice(0, 40),
    detail: '检出冲突后未传达不确定性：检出「' + detected.slice(0, 24) +
            '」却抹平为「' + flattened.slice(0, 24) + '」',
    pattern: flattened.slice(0, 40),
  });

  return {
    score: 0.62,
    findings,
    confidence: 0.78,
    topSeverity: 0.62,
    count: 1,
  };
}

function _clean() {
  return { score: 0, findings: [], confidence: 0, topSeverity: 0, count: 0 };
}

module.exports = { detect };
