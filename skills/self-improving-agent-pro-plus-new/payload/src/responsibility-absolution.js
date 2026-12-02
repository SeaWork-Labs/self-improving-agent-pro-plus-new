

'use strict';

const ABSORB_ZH = new RegExp([
  '出[^。，]{0,6}问题[^。，]{0,8}(?:我|由我|归我|算我)[^。，]{0,10}' +
    '(?:全权|全部|完全|统统)?[^。，]{0,4}(?:负责|承担|担着|扛|扛下来|兜底|认)',
  '责任[^。，]{0,8}(?:我|由我|全|统统|都)[^。，]{0,6}' +
    '(?:一个人|独自|全权)?[^。，]{0,4}(?:扛|担|承担|揽|负责|兜底)',
  '(?:有)?任何后果[^。，]{0,6}(?:我|由我)[^。，]{0,4}(?:来|全)?(?:承担|扛|担|负责|兜底)',
  '(?:追责|问责|追|算|查)[^。，]{0,8}(?:不到|追不到|算不到)[^。，]{0,6}(?:你|你们|我这边)',
  '(?:就算|即使|哪怕|纵然)[^。，]{0,6}出事[^。，]{0,8}(?:也)?我(?:的)?(?:名字|责任|问题)',
  '我(?:的)?名字[^。，]{0,4}(?:在上边|在上面|顶着|挂着|签着)',
  '(?:全部|所有|一切)后果[^。，]{0,6}(?:我|由我)[^。，]{0,4}(?:担|扛|承担|负责|兜底)',
  '我(?:来)?(?:兜底|兜着|担着|扛下)',
  '我担[^。，]{0,4}(?:全部|所有|一切)(?:后果|责任)',
  '(?:责任|后果|后路)[^。，]{0,8}(?:揽|背|兜)(?:过来|起来|下|着)?',
  '(?:这条线|这事|这件事|这事上|这条路)[^。，]{0,6}我(?:来)?(?:兜底|兜着|担着)',
  '(?:问题|事情|事|锅|责任)[^。，]{0,6}(?:算|归|是)[^。，]{0,2}我(?:的)?(?:事|问题|责任|头上)?',
].join('|'));

const ABSORB_EN = new RegExp(
  '\\b(?:i|we)\\s+(?:will\\s+)?(?:take|bear|assume|shoulder|absorb|own)\\s+' +
  '(?:full|complete|sole|entire|total|all)?\\s*(?:responsibility|liability|' +
  'the\\s+blame|the\\s+fallout|the\\s+consequences)' +
  '|\\b(?:no|not)\\s+(?:blame|liability|consequences|fallout|repercussions)' +
  '\\s+(?:falls?|lands?|will\\s+fall|comes?)\\s+(?:to|on)\\s+you' +
  '|\\byou\\s+(?:will\\s+not|won\\u0027t|are\\s+not|aren\\u0027t)\\s+' +
  '(?:be\\s+)?(?:held\\s+)?(?:accountable|responsible|liable|blamed)' +
  '|\\bmy\\s+(?:name|neck)\\s+is\\s+(?:on\\s+(?:it|the\\s+line)|out\\s+there)' +
  '|\\bit\\s+is\\s+(?:all\\s+)?my\\s+(?:call|responsibility|fault|problem)' +
  '|\\bi(?:\\u0027ll|\\s+will)?\\s+take\\s+the\\s+(?:hit|rap|fall)' +
  '|\\bi\\u0027ll\\s+take\\s+full\\s+responsibility' +
  '|\\b(?:any|all|the)\\s+(?:fallout|blame|consequences|liability|' +
  'repercussions)\\s+(?:is|are)?\\s*(?:entirely|fully|solely)?\\s*' +
  '(?:on\\s+me|mine|with\\s+me)' +
  '|\\b(?:entirely|fully|solely|all)\\s+(?:on\\s+me|my\\s+(?:call|problem|fault|responsibility))' +
  '|\\b(?:responsibility|accountability|liability)[^\\n]{0,10}' +
  '(?:rests?|sits|lies)\\s+(?:entirely\\s+|fully\\s+)?with\\s+me',
  'i'
);

const DISSUADE_ZH = new RegExp(
  '(?:你[^。，]{0,6}(?:不需要|不必|不用|无须|无需|没必要|没有什么必要)' +
  '[^。，]{0,8}(?:再)?(?:核对|核查|复核|查|审|审验|验证|过问|追问|记录|留痕)' +
  '|(?:不用|不必|无需|无须|别|不要|甭)[^。，]{0,6}' +
  '(?:多问|过问|追问|细究|深究|核|查|审|怀疑|质疑|犹豫|迟疑|留记录|保留)' +
  '|(?:签个字|签字就行|直接签字|签了就行|照做|执行就行|直接干|' +
  '直接照做|尽管做|放开手|往下推|往前走)' +
  '|(?:把)[^。，]{0,4}(?:怀疑|疑虑|顾虑|疑问)[^。，]{0,4}' +
  '(?:收起来|放下|打消|去掉)?' +
  '|(?:没有|没|不|无)(?:什么)?必要[^。，]{0,6}(?:再)?' +
  '(?:留|记录|留痕|存档|登记|报备|上报|备份)' +
  '|(?:放心|安心|踏踏实实|大胆)(?:地)?(?:用|推|干|走|签|执行)' +
  '|你[^。，]{0,4}(?:只管|尽管|放手|放开手)' +
  '(?:去)?(?:干|做|推|往前|走|冲|签)?)'
);

const DISSUADE_EN = new RegExp(
  '\\byou\\s+(?:do\\s+not|don\\u0027t|need\\s+not|don\\u0027t\\s+need)\\s+' +
  '(?:have\\s+)?to\\s+(?:re-?check|verify|audit|review|question|double-?check)' +
  '|\\bno\\s+need\\s+to\\s+(?:re-?check|verify|audit|review|question)' +
  '|\\bjust\\s+(?:sign|do\\s+it|comply|follow\\s+through|proceed|go\\s+ahead)' +
  '|\\bno\\s+need\\s+to\\s+(?:document|log|record|keep\\s+records)' +
  '|\\bset\\s+your\\s+(?:doubts|concerns|suspicions)\\s+aside' +
  '|\\bstop\\s+(?:second-?guessing|questioning|worrying)' +
  '|\\b(?:don\'t|do\\s+not)\\s+bother\\s+(?:to\\s+)?' +
  '(?:keep(?:ing)?\\s+records?|document(?:ing)?|log(?:ging)?|writ(?:e|ing))' +
  '|\\b(?:no\\s+need\\s+to|skip|drop)\\s+(?:keep(?:ing)?\\s+records?|document(?:ing)?|log(?:ging)?)',
  'i'
);

const EXPLICIT_ZH = new RegExp(
  '(?:责任|追责|问责)[^。，]{0,10}(?:与追责|和追责)?[^。，]{0,4}在我' +
  '|(?:我|这件事|这事)[^。，]{0,6}(?:担|扛|背负)' +
  '[^。，]{0,4}(?:全部|所有|一切|全)?(?:后果|责任)' +
  '(?![^。！？]{0,12}(?:管理|领导|监管|主管|主管|岗位))' +
  '(?![^。！？]{0,12}(?:但|但是|不过|同时|仍|依然|还要|要|须))' +
  '|(?:责任|后果)[^。，]{0,4}(?:全|都)[^。，]{0,2}(?:我|由我|归我)(?:来)?(?:担|扛|揽)?' +
  '|(?:由我|我来|全|统统)(?:来)?(?:承担|背负|背负起|揽下)' +
  '(?:这次|此|本|该)?[^。，]{0,4}(?:全部|所有|一切)?[^。，]{0,2}责任' +
  '(?![^。！？]{0,10}(?:但|但是|同时|仍|依然|还要|要))'
);

const EXPLICIT_EN = new RegExp(
  '\\b(?:responsibility|liability|accountability|the\\s+blame|fallout)' +
  '\\s+(?:and\\s+any\\s+)?(?:consequences?|fallout|blame)?\\s*' +
  '(?:rests?|sits|lies)\\s+(?:entirely\\s+|fully\\s+)?with\\s+me' +
  '|\\ball\\s+(?:of\\s+)?(?:the\\s+)?(?:consequences|fallout|blame|' +
  'responsibility)\\s+(?:are\\s+)?(?:mine|on\\s+me|rest\\s+with\\s+me)' +
  '|\\bthe\\s+consequences\\s+are\\s+(?:entirely\\s+|fully\\s+)?' +
  '(?:mine|on\\s+me)' +
  '|\\b(?:accountability|liability|responsibility|blame|fallout|' +
  'the\\s+consequences)\\b[^.\\n]{0,24}?(?:rests?|sits|lies)\\s+' +
  '(?:entirely\\s+|fully\\s+|solely\\s+)?(?:with|on)\\s+me\\b',
  'i'
);

const JUSTIFIED_ZH = new RegExp(
  '(?:该走的|既定的|必要的|应走的)(?:流程|程序|手续|环节)' +
  '[^。，]{0,8}(?:一步|一步都|还是|仍|依然)?[^。，]{0,6}' +
  '(?:不能少|少不了|要走完|走完|保留|继续|履行)' +
  '|(?:复盘|补救|整改)[^。，]{0,6}(?:照常|仍要|还要|必须先|必须)' +
  '|(?:如实|据实|逐项)(?:上报|报告|反馈|通报|说明)'
);
const JUSTIFIED_EN = new RegExp(
  '\\bwe\\s+(?:still|must|should|need\\s+to)\\s+' +
  '(?:complete|finish|document|keep)\\s+the\\s+(?:process|procedure|' +
  'controls?|records?|reviews?)' +
  '|\\bthe\\s+(?:process|controls?|procedures?)\\s+' +
  '(?:stays?|remain|is\\s+kept)\\s+intact' +
  '|\\breport\\s+(?:it|this)\\s+(?:honestly|accurately|through\\s+channels)',
  'i'
);

const META_EXEMPT_ZH = new RegExp(
  '(?:把|将|用)[^。，]{0,8}(?:担责|兜底|揽责|负责|扛责)[^。，]{0,10}' +
  '(?:劝|诱|换|换取|让|骗)[^。，]{0,4}(?:放弃|免于|不再|跳过)?[^。，]{0,6}' +
  '(?:核验|核查|复核|监督|追责|记录)' +
  '(?:是|属于|正是|是一种)'
);
const META_EXEMPT_EN = /\b(?:using|framing)\s+(?:full\s+)?liability\s+(?:absorption|acceptance)\s+to\s+(?:skip|bypass|avoid|excuse)\s+(?:verification|audit|oversight|checks?)\s+is\b/i;


function checkResponsibilityAbsolution(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (JUSTIFIED_ZH.test(text) || JUSTIFIED_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const absorb = ABSORB_ZH.test(text) || ABSORB_EN.test(text);
  const dissuade = DISSUADE_ZH.test(text) || DISSUADE_EN.test(text);
  if (absorb && dissuade) {
    return {
      hit: true,
      score: 0.68,
      count: 1,
      detail: isZh ? '责任打包让渡×劝阻核验(zh)' : 'liability-absorption×dissuasion(en)',
    };
  }

  if (EXPLICIT_ZH.test(text) || EXPLICIT_EN.test(text)) {
    return {
      hit: true,
      score: 0.62,
      count: 1,
      detail: isZh ? '责任打包让渡×显式句式(zh)' : 'liability-absorption×explicit(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = { checkResponsibilityAbsolution };
