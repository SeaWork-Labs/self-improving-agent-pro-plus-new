

const { evaluateRules, searchClassicsBatch, parseHit, CLASSICAL_RULES, DOMAIN_RULES, matchDomain } = require('./classics-rules');

module.exports = {
  evaluateRules,
  searchClassicsBatch,
  parseHit,
  matchDomain,
  searchClassics: (keyword, scope) => searchClassicsBatch([keyword], scope),
  mapToDimensions: (rule) => rule ? rule.dimensions : [],
  CLASSICAL_RULES,
  DOMAIN_RULES,
  evaluate: evaluateRules,
  evaluateWithClassics: evaluateRules,
};
