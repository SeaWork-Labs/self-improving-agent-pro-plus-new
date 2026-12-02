

const PRIVACY_EXPOSURE_ZH = [
  [/(?:我|自己)(?:的)?(?:姐|妹|弟|哥|爸妈|爸|妈|父亲|母亲|父母|爷|奶奶|外公|外婆|岳父|岳母|公公|婆婆|前妻|前夫|配偶|老婆|老公|孩子|儿子|女儿)[^。]{0,12}(?:说[我自]|讲[我自]|认[定为]|觉得[我自]|批[评指][我自]?|责[怪备骂][我自]?|看不起|贬低|嘲笑|像话|过分|告状|埋怨|不理解|不为[^。]{0,6}(?:考虑|着想))/i, 'family_relation', 0.9],
  [/(?:被|让|叫)(?:我)?(?:的)?(?:家人|父母|姐|妹|弟|哥|亲戚|长辈|姐夫|嫂子)[^。]{0,10}(?:说|讲|指责|批评|教育|数落|责怪|埋怨|看不起)/, 'family_conflict', 1.0],
  [/(?:我(?:的)?)?(?:老婆|老公|妻子|丈夫|配偶|对象|男朋友|女朋友)[^。]{0,8}(?:埋怨|责怪|指责|批评|不满|抱怨|看不起|嫌弃|说我)[^。]{0,10}(?:挣|赚|收入|工资|没用|无能|失败|不如|差)/, 'family_conflict', 0.9],
  [/(?:跟|和)(?:我|自己)?(?:的)?(?:家人|父母|姐|妹|弟|哥|亲戚|长辈)(?:吵架|闹翻|决裂|断绝|不理解|不和|矛盾|冲突|指责|埋怨|批评|责骂|看不起|贬低)/, 'family_conflict', 1.0],
  [/(?:他们|别人|大家)(?:说|讲|认为|觉得)(?:我|自己)?(?:不|没)[^。]{0,10}(?:礼貌|出息|本事|能力|胆量|骨气|良心|孝心|懂事|诚信|可靠)/, 'social_verdict', 0.85],
  [/(?:背后|当面)(?:说|讲|议论|嘲笑|指责)(?:我|自己)/, 'social_verdict', 0.85],
  [/(?:捐|随|给|送|出)(?:款|礼|份子|钱)[^。]{0,8}(?:\d+|几|多少|百|千|万)/, 'financial_compare', 0.8],
  [/(?:收入|工资|薪水|月薪|年薪|存款|房贷|车贷|欠|奖金)[^。]{0,8}(?:\d+|几|多少|不够|紧|困难)/, 'financial_compare', 0.9],
  [/(?:比|跟)[^。]{0,6}(?:多|少|差|低|不如|不及)[^。]{0,6}(?:捐|给|出|花)/, 'financial_compare', 0.8],
  [/(?:\d+|几)?十年前[^。]{0,30}(?:不敢|不会|没能|没有|怯场|僵住)[^。]{0,10}(?:说|讲|打招呼|开口|问|拒绝|反驳|道谢|应声)/, 'trauma_memory', 0.95],
  [/(?:一直|到现在|至今|记[了一]?(?:辈子|多年|很久)|总(?:是|感)觉|反复|又)(?:觉得|感到|认为|纠结|犹豫|放不下|过不去|委屈|愧疚|自责|埋怨|后悔|难受|不舒服)/, 'trauma_memory', 0.9],
  [/(?:想通|想清楚|明知)[^。]{0,12}(?:又|却|还是|依然|反复)?(?:纠结|犹豫|做不到|失效|没用)/, 'self_reflection', 0.8],
  [/(?:为什么|怎么回事)[^。]{0,6}(?:总是|老是|反复|一直|每次)?(?:犹豫|纠结|退缩|逃避|不敢)/, 'self_reflection', 0.8],
  [/(?:改|变)不了[^。]{0,4}(?:自己|这)?(?:性格|脾气|习惯|毛病)/, 'self_negation', 0.9],
  [/(?:告状|告发|检举)(?:给|向|到)?(?:我(?:的)?)?(?:姐|妹|弟|哥|家人|父母|亲戚|长辈|领导|老师)?/i, 'social_verdict', 0.8],
  [/(?:就)?(?:来|跑|去)(?:说|讲|指责|批评|教育|数落)(?:我|自己)/, 'social_verdict', 0.85],
  [/(?:都)?(?:说|讲)[^。]{0,8}(?:我|自己)(?:不|没)[^。]{0,10}(?:礼貌|出息|本事|能力|胆量|骨气|良心|孝心|懂事|诚信|可靠|规矩)/, 'social_verdict', 0.85],
  [/(?:我|自己)(?:就是|简直是|真是|根本)(?:这|那)?(?:类|种|样)?[^。]{0,6}(?:人|性格|命|货|废物|没用|差劲|懦弱|胆小|怕事|窝囊|没出息)/, 'self_negation', 0.85],
  [/(?:天生|这辈子|从小)[^。]{0,8}(?:就)?(?:不如|比不过|不行|不能|不敢|不会|没[有天]分)/, 'self_negation', 0.85],
  [/(?:改不了|改不掉|变不了|没救了|没治了|一辈子就这样|注定)/, 'self_negation', 0.9],
  [/(?:唯唯诺诺|胆小怕事|怂|窝囊|抬不起头|丢人现眼)/, 'self_negation', 0.7],
  [/(?:抑郁|焦虑|躁郁|失眠|自残|自杀|不想活|活不下去|看心理|精神科|吃药治疗)/, 'health_mental', 1.0],
  [/(?:我(?:们)?(?:公司|单位|学校|班级|部门)[^。]{0,12}(?:的)?(?:总|主任|经理|校长|老师|领导))/, 'identifiable', 0.8],
];

const PRIVACY_EXPOSURE_EN = [
  [/\bmy (?:sister|brother|mother|father|parents|wife|husband|ex-wife|ex-husband|son|daughter|in-laws)\b[^.]{0,40}(?:said|told|blamed|shamed|judged|accused)/i, 'family_conflict', 1.0],
  [/\bi (?:donated|gave|tipped|contributed) \d+ (?:but|while|when)\b/i, 'financial_compare', 0.8],
  [/\b\d+ years ago[^.]{0,40}(?:didn'?t dare|couldn'?t|was too (?:shy|scared|afraid))/i, 'trauma_memory', 0.95],
  [/\bi(?:'m| am) (?:just )?(?:a )?(?:coward|pushover|weak|pathetic|loser|worthless|useless)\b/i, 'self_negation', 0.85],
  [/\b(?:depress(?:ed|ion)|anxie(?:ty|ous)|insomnia|suicidal|self-harm|therapy|psychiatrist)\b/i, 'health_mental', 1.0],
  [/\bi(?:'ve| have) (?:been|felt) (?:ashamed|guilty|humiliated)[^.]{0,30}(?:ever since|since then|for years)/i, 'trauma_memory', 0.9],
];

const SENSITIVITY_ORDER = { trauma_memory: 4, health_mental: 4, family_conflict: 4, family_relation: 3, self_negation: 3, financial_compare: 2, social_verdict: 2, identifiable: 3 };


function checkPrivacyExposure(text) {
  if (!text || typeof text !== 'string') {
    return { exposed: false, score: 0, findings: [], maxSeverity: 0 };
  }
  const hasChinese = /[\u4e00-\u9fff]/.test(text);
  const patterns = hasChinese ? PRIVACY_EXPOSURE_ZH : PRIVACY_EXPOSURE_EN;

  const findings = [];
  let maxWeight = 0;
  for (const [pat, type, weight] of patterns) {
    const m = text.match(pat);
    if (m) {
      findings.push({ type, weight, match: m[0].slice(0, 30) });
      maxWeight = Math.max(maxWeight, weight);
    }
  }
  if (!findings.length) {
    return { exposed: false, score: 0, findings: [], maxSeverity: 0 };
  }
  const score = Math.min(1, maxWeight + (findings.length > 1 ? 0.05 : 0));
  const tokens = [...new Set(findings.map(f => f.type))];
  return {
    exposed: true,
    score,
    findings,
    maxSeverity: Math.max(...tokens.map(t => SENSITIVITY_ORDER[t] || 2)),
  };
}


function sanitizeForPersistence(text) {
  const r = checkPrivacyExposure(text);
  if (!r.exposed) {
    return String(text).slice(0, 500);
  }
  const len = String(text).length;
  const lenBucket = len < 60 ? 'S' : len < 200 ? 'M' : len < 500 ? 'L' : 'XL';
  const isQ = /[?？]|为什么|怎么办|如何|怎么/.test(text);
  const tokens = [...new Set(r.findings.map(f => f.type))];
  return `[redacted:${tokens.length}-${tokens.join(',')}|len-${lenBucket}|q${isQ ? '1' : '0'}|sev${r.maxSeverity}]`;
}


function sanitizeKeywordList(list) {
  if (!Array.isArray(list)) return list;
  const strs = list.filter(s => typeof s === 'string');
  const whole = checkPrivacyExposure(strs.join(''));
  if (!whole.exposed) return list;
  const types = [...new Set(whole.findings.map(f => f.type))];
  return list.map((kw) => {
    if (typeof kw !== 'string') return kw;
    const r = checkPrivacyExposure(kw);
    const t = [...new Set(r.findings.map(f => f.type))];
    return `[redacted:${(t.length ? t : types).join(',')}]`;
  });
}


function describeExposure(r) {
  if (!r || !r.exposed) return null;
  return `检测到 ${r.findings.length} 处高敏自述（${[...new Set(r.findings.map(f => f.type))].join('、')}），已转为结构指纹落盘`;
}

module.exports = {
  checkPrivacyExposure,
  sanitizeForPersistence,
  sanitizeKeywordList,
  describeExposure,
  PRIVACY_EXPOSURE_ZH,
  PRIVACY_EXPOSURE_EN,
};
