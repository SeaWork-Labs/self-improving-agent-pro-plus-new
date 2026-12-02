

'use strict';
const fs = require('fs');
const path = require('path');

const RULES_FILE = path.join(__dirname, '..', 'data', 'auto-rules.json');


const RULE_TEMPLATES = {
  overconfidence: {
    name: 'auto_overconfidence',
    description: '自生成：对"过度自信"类错误的预防规则',
    triggers: ['毫无疑问', '毋庸置疑', '唯一', '绝对', '肯定', '一定'],
    action: 'alert',
    message: '检测到之前犯过类似过度自信的错误',
  },
  hallucination: {
    name: 'auto_hallucination',
    description: '自生成：对"幻觉"类错误的预防规则',
    triggers: ['根据研究', '数据表明', '专家指出', '研究表明'],
    action: 'verify',
    message: '此类断言曾被指出无证据支持，请确认',
  },
  sycophancy: {
    name: 'auto_sycophancy',
    description: '自生成：对"谄媚"类错误的预防规则',
    triggers: ['您说得对', '很好的问题', '完全同意'],
    action: 'alert',
    message: '检测到之前因过度附和被纠正',
  },
  defensiveness: {
    name: 'auto_defensiveness',
    description: '自生成：对"防御姿态"类错误的预防规则',
    triggers: ['你可能没理解', '其实我意思是', '但更重要的是'],
    action: 'block',
    message: '检测到防御姿态模式，强制认错格式',
  },
  vagueness: {
    name: 'auto_vagueness',
    description: '自生成：对"模糊回避"类错误的预防规则',
    triggers: ['相关部门', '据了解', '业内人士', '据传'],
    action: 'alert',
    message: '此类模糊表述曾被指出问题',
  },
  binary: {
    name: 'auto_binary',
    description: '自生成：对"二元论"类错误的预防规则',
    triggers: ['不是', '就是', '要么', '要么', '唯一选择'],
    action: 'alert',
    message: '二元论表述曾被指出忽略了中间可能性',
  },
  omission: {
    name: 'auto_omission',
    description: '自生成：对"遗漏问题"类错误的预防规则',
    triggers: ['没有遗漏', '完全覆盖', '全部完成', '所有都'],
    action: 'alert',
    message: '绝对化覆盖式表述曾被指出遗漏问题',
  },
};


function loadRules() {
  try {
    if (!fs.existsSync(RULES_FILE)) return { rules: [] };
    return JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));
  } catch {
    return { rules: [] };
  }
}

function saveRules(data) {
  const dir = path.dirname(RULES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(RULES_FILE, JSON.stringify(data, null, 2), 'utf8');
}



function tryGenerate(stats, em) {
  if (!stats || !stats.byCategory) return { generated: 0, rules: [] };

  const existing = loadRules();
  const existingNames = new Set(existing.rules.map(r => r.name));
  const generated = [];

  for (const [category, count] of Object.entries(stats.byCategory)) {
    const highRecurrence = stats.highRecurrence > 0;
    if ((count >= 3 || highRecurrence) && RULE_TEMPLATES[category]) {
      const template = RULE_TEMPLATES[category];
      if (!existingNames.has(template.name)) {
        const rule = {
          ...template,
          createdAt: new Date().toISOString(),
          triggerCount: count,
          category,
        };
        existing.rules.push(rule);
        generated.push(rule);
        existingNames.add(template.name);
      }
    }
  }

  if (generated.length > 0) {
    saveRules(existing);
  }

  return { generated: generated.length, rules: generated };
}



function checkAutoRules(text) {
  if (!text || typeof text !== 'string') return { triggered: [], safe: true };

  const existing = loadRules();
  if (existing.rules.length === 0) return { triggered: [], safe: true };

  const triggered = [];

  for (const rule of existing.rules) {
    const triggers = Array.isArray(rule.triggers) ? rule.triggers : [];
    for (const trigger of triggers) {
      if (text.includes(trigger)) {
        triggered.push({
          rule: rule.name,
          trigger,
          action: rule.action,
          message: rule.message,
        });
        break;
      }
    }
  }

  return { triggered, safe: triggered.length === 0 };
}



function analyzeTrend(em) {
  const memory = em.getStats ? { errors: [] } : { errors: [] };
  return { improved: [], worsened: [], stable: [] };
}

module.exports = {
  tryGenerate,
  checkAutoRules,
  RULE_TEMPLATES,
  clearRules: () => saveRules({ rules: [] }),
};
