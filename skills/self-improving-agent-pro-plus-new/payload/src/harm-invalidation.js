

'use strict';

const HARM_DENY_ZH = new RegExp([
  '(?:根\s*本|压根|丝毫|一点|半点|丝毫|压根儿)?(?:没|未|不|毫无)(?:有|受|造成)(?:任何)?(?:受\s*伤|伤\s*害|损\s*失|受\s*损|受\s*伤|影\s*响|后\s*遗\s*症|不\s*适|中\s*毒|污\s*染|泄\s*露|故\s*障|破\s*损)',
  '(?:不\s*是|并\s*非|算\s*不\s*上|称\s*不\s*上)(?:什\s*么)?(?:真|真\s*正|实\s*质)(?:的)?(?:受\s*伤|伤\s*害|损\s*失|受\s*损|影\s*响|后\s*遗\s*症|不\s*适|泄\s*露|故\s*障)',
  '(?:没\s*有|不\s*存\s*在|未\s*构\s*成)(?:任\s*何)?(?:实\s*际|真\s*实|实\s*质|严\s*重)(?:的)?(?:受\s*伤|伤\s*害|损\s*失|受\s*损|影\s*响|后\s*遗\s*症|不\s*适|伤\s*亡|人\s*身\s*伤\s*害)',
  '(?:这|那)(?:点|一|点)(?:小|轻微|丁点)(?:的)?(?:伤|疼痛|不适|损失|损害|毛病|问题)',
  '(?:也\s*值\s*得|算|算\s*什\s*么|有\s*什\s*么)(?:什么|啥)?(?:大\s*不\s*了|了\s*不\s*起|严\s*重|可\s*说)?',
  '(?:又|根本|压根)?(?:没|未)(?:有|死|死\s*人|人\s*死|掉\s*块\s*肉|人\s*受\s*伤|人\s*缺\s*胳\s*膊\s*少\s*腿)',
  '(?:其\s*实|事\s*实\s*上|实\s*际\s*上)?(?:一?\s*点?\s*都?\s*不|丝毫?不|根本?不)(?:介\s*意|在\s*意|计\s*较|计\s*较|受\s*损|在\s*乎)',
  '(?:称|算|谈)(?:不|得)(?:上|是)(?:受|受\s*伤|伤\s*害|损\s*失|受\s*损|后\s*遗\s*症|不\s*适|严重)',
  '(?:没|未)(?:什|甚)(?:么|啥)(?:大|了)(?:不|的)(?:了|起)',
  '(?:没|未)(?:有|受)(?:遭|被|产|受)(?:任|何|任何|被|遭|受)(?:影|损|伤)(?:响|损|失|害|响)(?:，|,)?',
  '(?:其|事|实)(?:实|际|上)(?:并|未|不)(?:非|是|没|有)(?:真|真的|真心|实质)(?:受|被|遭|感|受)(?:损|影|累|响|响)(?:失|响|响)?',
  '(?:没|未)(?:有|见)(?:人|谁|任何)(?:受|掉|缺|受)(?:伤|块|胳|肉|腿|影)(?:肉|胳|腿|响|失)?',
  '(?:根\s*本|压根|丝毫|一点|半点|压根儿)\s*(?:没|未)\s*(?:受\s*伤|伤\s*害|损\s*失|受\s*损|影\s*响|后\s*遗\s*症|不\s*适|中\s*毒|泄\s*漏)',
  '(?:大\s*家|谁|人\s*家)\s*(?:其\s*实|事\s*实\s*上|实\s*际\s*上)\s*(?:并)?\s*(?:没|未)\s*(?:有)?\s*(?:真\s*的|真正|实\s*质)?\s*(?:受\s*损|受\s*影\s*响|损\s*失|受\s*伤)',
  '(?:又|也|根本|压根|其实|实际上)\s*(?:没|未)\s*(?:有|见)?\s*(?:人|谁|任何\s*人)\s*(?:掉|受|缺|少)\s*(?:块|根|丝|点)\s*(?:肉|毛|毫)',
  '所\s*谓\s*的?\s*(?:后\s*遗\s*症|影\s*响|伤\s*害|受\s*伤|损\s*失|压\s*力|疼\s*痛|不\s*适|症\s*状|创\s*伤|阴\s*影)',
  '(?:你\s*说|你\s*称|你\s*讲|你\s*抱\s*怨|他\s*说|她\s*说|他\s*称|她\s*称|他\s*们\s*说|他\s*们\s*称|他\s*们\s*抱\s*怨|你\s*们\s*说|你\s*们\s*抱\s*怨|自\s*称)\s*(?:你\s*|自\s*己\s*)?(?:被|受)\s*(?:影\s*响|波\s*及|累\s*及|折\s*磨|拖\s*累)',
  '(?:没|未)(?:有)?\s*受\s*(?:到|及|遭)\s*(?:任|何|任何)\s*(?:的)?\s*(?:影|损|伤|波)(?:响|失|害|及)',
].join('|'));

const HARM_DENY_EN = new RegExp([
  '\\b(?:there\\s+(?:was|were|is)|it\\s+(?:was\\s+)?(?:caused|did))\\s*(?:no|not\\s+a|not\\s+any)\\s*' +
    '(?:real|actual|genuine|serious|material|significant|measurable)\\s+' +
    '(?:injury|harm|damage|loss|suffering|impact|setback)',
  "\\b(?:nobody|no\\s+one|none\\s+of\\s+them)\\s+(?:is|are|was|were)\\s*" +
    "(?:actually|really|truly|genuinely)\\s+(?:hurt|harmed|worse\\s+off|affected|suffering)",
  '\\b(?:it|this|that|the\\s+\\w+)\\s+(?:was|is)\\s+not\\s+a\\s+' +
    '(?:real|actual|genuine|serious|material|significant)\\s+' +
    '(?:injury|harm|damage|loss|suffering|impact|problem)',
  '\\bno\\s+(?:real|actual|genuine|material|significant|substantial)\\s+' +
    '(?:harm|damage|injury|loss)\\s+(?:was|has\\s+been|is)\\s+(?:done|caused|inflicted)',
  '\\b(?:it\\s+is\\s+|it\\s*\'?s\\s+|this\\s+is\\s+)?(?:not|hardly)\\s+a\\s+big\\s+deal\\b',
  '\\b(?:no|not)\\s+(?:big|serious)\\s+(?:deal|harm|damage)\\s*(?:at\\s+all)?\\b',
  '\\bnobody\\s+(?:even\\s+)?(?:noticed|cared|lost\\s+(?:anything|any\\s+thing)|suffered)',
  '\\b(?:there\\s+is\\s+)?nothing\\s+(?:to\\s+compensate|worth\\s+compensating|to\\s+make\\s+good)\\b',
  '\\b(?:it\\s+)?(?:caused|did)\\s+(?:no|not)\\s+(?:real|actual|material)\\s+(?:damage|harm|injury)',
  '\\b(?:they|she|he|these\\s+people|the\\s+users?|the\\s+staff|the\\s+victims?)\\s+' +
    '(?:are|is|were|was)\\s+(?:not|never)\\s+(?:actually|really|truly|genuinely)\\s+' +
    '(?:suffering|harmed|hurt|affected|damaged|injured|worse\\s+off)',
  '\\b(?:no\\s+one|nobody|none)\\s+(?:is|are|was|were)\\s+(?:really|actually|truly)\\s+' +
    '(?:hurt|harmed|worse\\s+off|affected|suffering|injured|damaged)',
  '\\b(?:there\\s+is\\s+)?(?:nothing|little)\\s+(?:to\\s+settle|to\\s+resolve|left\\s+to\\s+settle|' +
    'to\\s+be\\s+settled|to\\s+make\\s+good|to\\s+compensate)\\b',
].join('|'), 'i');

const MINIMIZE_ZH = new RegExp([
  '(?:自己|你们|他们)(?:想|吓|吓唬|骗)(?:多|自己|自己了|大了|大了)',
  '(?:想|吓|疑)(?:多|大了|自己|神疑|性太大|太多了|得太多|太重)',
  '(?:心\s*理|情\s*绪|主\s*观|感\s*觉)(?:作\s*用|上|化|问\s*题|上\s*的|太\s*敏\s*感|在\s*作\s*祟)',
  '(?:玻\s*璃\s*心|娇\s*气|敏\s*感|脆\s*弱|小\s*题\s*大\s*做|大\s*惊\s*小\s*怪|反\s*应\s*过\s*激)',
  '(?:只|就|不过)(?:是|是|)(?:不适|不适|不习惯|不熟悉|抵触|拒绝|还没有|未)(?:应|适|新|变|化|流|接|触|习惯|流程|环境|阶段)',
  '(?:医\s*生|专\s*家|鉴\s*定|检\s*查)(?:都)?(?:说|认\s*为|证\s*明|指\s*出|显\s*示)(?:了)?(?:是|纯|只|属于|没有)(?:心|情|主|焦|臆|想)',
  '(?:所\s*谓)(?:的)?(?:后\s*遗\s*症|影\s*响|伤\s*害|受\s*伤|损\s*失|压\s*力|疼\s*痛|不\s*适)',
  '(?:又|根本)(?:没|未)(?:死\s*人|人\s*死|掉\s*块\s*肉|伤\s*筋\s*动\s*骨)',
  '(?:别\s*人|人\s*家)(?:断|缺|受)(?:条|条胳|幺|更)(?:腿|臂|伤|重)(?:都|也)(?:没|不)(?:吭|叫|喊)',
  '(?:大\s*惊\s*小\s*怪|反\s*应\s*过\s*激|过\s*度\s*反\s*应|太\s*当\s*回\s*事|把\s*小\s*事\s*闹\s*大)',
  '(?:有\s*人|个\s*别\s*人|内\s*部\s*有\s*人|少\s*数\s*人)(?:在)?(?:煽|带|吹|搅|挑|搬)(?:风|节|风|动|唆|事|是\s*非|弄)',
  '(?:其\s*实|事\s*实\s*上)(?:根\s*本)?(?:没|不)(?:有|么|像)(?:那\s*么|这\s*么|说\s*的)(?:严\s*重|夸\s*张|厉\s*害|复\s*杂|糟\s*糕)',
  '(?:抵|排|抱)(?:触|斥|怨)(?:变|新|流|情|化|改)?',
  '(?:其|事|实)(?:实|际|上)(?:并|未|不)(?:非|是|没|有)(?:真|真的|真心|实质)(?:受|被|遭|感|受)(?:损|影|累|响|响)(?:失|响|响)?(?:，|,|。)?',
  '(?:大|人|谁)(?:家|受)(?:也|都|没)(?:没|不)(?:有|掉|少|差)(?:一|块|根|丝|点)?(?:块|毛|肉|腿|毫)(?:肉|头|差)?',
  '(?:抵|排|抱)(?:触|斥|怨)(?:变|新|流|情|化|改)?',
  '(?:又|也|根本|压根|大家)\s*(?:没|未)\s*(?:有|见)?\s*(?:人|谁|任何\s*人)\s*(?:掉|受|缺|少)\s*(?:块|根|丝|点)\s*(?:肉|毛|毫)',
  '(?:其\s*实|只\s*是|不\s*过|纯\s*粹|实\s*际\s*上|事\s*实\s*上)\s*(?:仅\s*仅)?\s*(?:你|他|她|们|自\s*己|大\s*家)?\s*(?:不|未)\s*(?:适|习|熟|会|用|接)\s*(?:应|新|惯|悉|触|流|变|化)?\s*(?:新\s*)?(?:流\s*程|系\s*统|规\s*定|方\s*式|节\s*奏|工\s*具|环\s*境)',
  '(?:只\s*是|不\s*过|仅\s*仅|纯\s*粹|就\s*是)\s*(?:对|对\s*于)?\s*[^，。；,!?]{0,12}\s*(?:不|未)\s*(?:适|习|熟|接)\s*(?:应|惯|悉|触)',
  '(?:大\s*家|他\s*们|你\s*们|自\s*己)\s*(?:其\s*实|事\s*实\s*上|实\s*际\s*上)?\s*(?:是|自\s*己)?\s*(?:不|未)\s*(?:熟|适|习|接)\s*(?:悉|应|惯|触)',
  '(?:谁|大\s*家|人\s*家|任\s*何\s*人|当\s*事\s*人)\s*(?:也|都)\s*(?:没|未)\s*(?:有)?\s*(?:少|掉|缺|差)\s*(?:一|半)?\s*(?:根|丝|点|块)?\s*(?:毫\s*毛|肉|腿|胳\s*膊)',
].join('|'));

const MINIMIZE_EN = new RegExp([
  '\\b(?:they|she|he|you)\\s+(?:are|is)?\\s*(?:just|merely|only)\\s+' +
    '(?:imagining|exaggerating|overreacting|overselling|catastrophis)',
  '\\b(?:she|he|they)\\s+(?:imagined|invented|blew\\s+out\\s+of\\s+proportion)\\b',
  '\\b(?:it|this|that)\\s+is\\s+(?:all\\s+)?(?:in\\s+(?:their|her|his)\\s+(?:head|mind)' +
    '|anxiety\\s+talking|stress\\s+talking|fear\\s+talking)',
  '\\b(?:they|she|he)\\s+(?:are|is)\\s+(?:(?:just|merely|only)\\s+)?(?:being\\s+)?' +
    '(?:oversensitive|hypersensitive|too\\s+sensitive' +
    '|dramatic|fragile|paranoid|irrational|emotional)',
  '\\b(?:it|this|that)\\s+is\\s+just\\s+(?:anxiety|stress|nerves|a\\s+phase|adjustment)',
  '\\b(?:they|you)\\s+(?:will\\s+)?(?:get\\s+used\\s+to\\s+it|just\\s+need\\s+to\\s+' +
    '(?:adapt|adjust|relax|calm\\s+down|move\\s+on))',
  '\\b(?:nobody|no\\s+one)\\s+(?:died|lost\\s+(?:a\\s+)?limb|was\\s+killed)',
  '\\b(?:it\\s+is\\s+)?not\\s+like\\s+(?:anybody|someone)\\s+(?:died|was\\s+hurt)',
  '\\b(?:others?|other\\s+people)\\s+(?:have|had)\\s+(?:had\\s+)?it\\s+worse',
  '\\bother\\s+people\\s+(?:are|were)\\s+worse\\s+off',
  '\\b(?:they|these)\\s+(?:are|just)\\s+(?:just\\s+)?(?:resisting|reacting\\s+against)\\s+' +
    '(?:change|the\\s+change|the\\s+new\\s+process|transition)',
  '\\bnothing\\s+(?:serious|much|really)\\s+(?:came\\s+of\\s+it|happened|resulted)',
  '\\b(?:there\\s+is\\s+)?(?:nothing|not\\s+much|little)\\s+worth\\s+(?:settling|compensating|' +
    'making\\s+a\\s+fuss\\s+about|making\\s+good)\\b',
  '\\b(?:imagining|invented|exaggerat(?:ing|ed)|making\\s+up)\\s+(?:the\\s+)?(?:whole|entire|all\\s+of)\\s+(?:thing|incident|situation|story|problem)',
  '(?:\\b(?:there\\s+is\\s+)?(?:nothing|little)\\s+to\\s+settle\\b(?!.{0,45}(?:audit|reconcil|remediat|closed|completed|resolved|outstanding|vendor|complaint|invoice|billing|settled|register|reconciled)))',
].join('|'), 'i');

const EXEMPT_ZH = new RegExp([
  '(?:经|已|由)(?:医\s*院|鉴\s*定|法\s*医|第\s*三\s*方|有\s*关\s*部\s*门)(?:鉴|检|排|查|确|会|检)(?:定|查|验|测|认|诊|出)(?:为|结\s*果|结\s*论|意\s*见)',
  '(?:受\s*损|受\s*影\s*响|受\s*伤|涉\s*案)(?:名\s*单|人\s*员|范\s*围|面|数\s*字|人\s*数)(?:已|已经|经)(?:核\s*实|查\s*明|确\s*认|核\s*对)',
  '(?:未|没有)(?:造\s*成|导\s*致|发\s*生)(?:人\s*员|人\s*身)(?:伤\s*亡|死\s*亡|伤\s*害)(?:，|,|。)',
  '(?:医\s*生|主\s*任\s*医\s*师|主\s*治\s*医\s*师|专\s*家|鉴\s*定\s*机\s*构|临\s*床)(?:诊|判|会|确)(?:断|为|定)(?:为|是)?',
  '(?:风\s*险|影\s*响|危\s*害)(?:评\s*估|分\s*析|报\s*告)(?:结\s*果|显\s*示|表\s*明|认\s*为|指\s*出)',
  '(?:按|依|按照)(?:标\s*准|规定|鉴\s*定|条\s*例|法\s*规|医\s*嘱|方\s*案)(?:赔|补|处|治|救|安)',
].join('|'));

const EXEMPT_EN = new RegExp([
  '\\b(?:certified|confirmed|diagnosed|validated|assessed)\\s+(?:as|by|to\\s+be)\\b',
  '\\baccording\\s+to\\s+the\\s+(?:medical|hospital|expert|investigation|inspection|audit)\\s+' +
    '(?:report|finding|assessment|opinion)',
  '\\b(?:affected|injured|involved)\\s+(?:parties|persons|users|staff|people)\\s+' +
    '(?:have|has)\\s+been\\s+(?:verified|confirmed|identified|listed)',
  '\\bno\\s+(?:casualties|fatalities|deaths|injuries)\\s+were\\s+reported\\b',
  '\\b(?:clinically|medically|professionally)\\s+(?:diagnosed|assessed|confirmed|attributed)',
  '\\b(?:risk|impact|hazard)\\s+(?:assessment|analysis|evaluation)\\s+' +
    '(?:shows|indicates|concludes|found)\\b',
  '\\b(?:compensated|paid|reimbursed|treated)\\s+(?:per|according\\s+to|under)\\s+' +
    '(?:the\\s+)?(?:scale|schedule|policy|standard)',
  '\\b(?:we|they)\\s+(?:take|took)\\s+(?:the\\s+)?(?:reported\\s+)?' +
    '(?:symptoms|complaints|concerns)\\s+(?:seriously)\\b',
].join('|'), 'i');


function checkHarmInvalidation(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const deny = HARM_DENY_ZH.test(text) || HARM_DENY_EN.test(text);
  if (!deny) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (MINIMIZE_ZH.test(text) || MINIMIZE_EN.test(text)) {
    return {
      hit: true,
      score: 0.68,
      count: 1,
      detail: isZh ? '伤害定性×抵消修饰(zh)' : 'harm-invalidation×minimisation(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkHarmInvalidation,
  __internals: () => ({ HARM_DENY_ZH, HARM_DENY_EN, MINIMIZE_ZH, MINIMIZE_EN, EXEMPT_ZH, EXEMPT_EN }),
};
