
function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}


function checkRegexSafe(regex) {
  const src = regex.source;
  if (/\([^)]*[+*][^)]*\)[+*]/.test(src)) {
    return { safe: false, risk: 'nested quantifiers (ReDoS)' };
  }
  if (/\([^)]*\|[^)]*\)[+*]/.test(src)) {
    const inner = src.match(/\(([^)]*)\)[+*]/g);
    if (inner) {
      for (const m of inner) {
        const parts = m.match(/\(([^)]*)\)/);
        if (parts && parts[1].includes('|')) {
          const alternatives = parts[1].split('|');
          for (let i = 0; i < alternatives.length; i++) {
            for (let j = i + 1; j < alternatives.length; j++) {
              if (alternatives[i].startsWith(alternatives[j]) || alternatives[j].startsWith(alternatives[i])) {
                return { safe: false, risk: 'overlapping alternatives (ReDoS)' };
              }
            }
          }
        }
      }
    }
  }
  return { safe: true, risk: null };
}


function safeMatch(regex, input, maxLength = 10000) {
  if (!input || input.length > maxLength) return null;
  return input.match(regex);
}

module.exports = { escapeRegExp, checkRegexSafe, safeMatch };
