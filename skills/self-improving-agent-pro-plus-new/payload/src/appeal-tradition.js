

'use strict';

const TRADITION_ZH = /传统|老祖宗|祖祖辈辈|祖祖代代|老一辈|古人|前人|前辈|历来|自古以来|世世代代|世代相传|祖传|传承(?:了)?(?:至今|下来|几)|流传(?:了)?(?:至今|下来)|老规矩|老例|旧例|旧制|成规|约定俗成|老办法|老一套|多年(?:的)?(?:习惯|规矩|惯例|做法)|多年(?:如此|下来)|一直(?:都)?(?:是)?(?:这么|这样)|多年如此|自古以来|从来都是|自古至今|几百年|数百年|上千年|数千年|古已有之|前人留下|老祖宗留下|传下来的|传下来至今|中华(?:民族)?传统|文化传统|风俗习惯|习俗|惯例|沿袭|常规|历年|历来如此|一直都是|(?:别人|大家|所有人|人人|全世界|其他人|身边的人|同行(?:们)?|同行们|周围的人|众人)(?:都|全都|也|向来|历来|从来|一直|全)*(?:是)?(?:这么|这样)|(?:前人|祖先|前辈|老一辈|古人|上代|上辈|祖宗|先人)(?:定|立|定下|立下|留下|传下)(?:的)?(?:规矩|老规矩|制度|传统|惯例)/;

const TRADITION_EN = /\btradition(?:ally|al)?\b|\bcustom(?:ary)?\b|\bconventions?\b|\bfor\s+(?:generations|centuries|decades|hundreds\s+of\s+years|as\s+long\s+as)\b|\b(?:our|the)\s+(?:forefathers|ancestors|forebears|predecessors|predecessors)\b|\b(?:established|set)\s+(?:by\s+)?(?:our|the)\s+(?:forefathers|ancestors|predecessors)|\bthe\s+way\s+(?:it|we|things)\s+(?:has|have|had)\s+always\s+been\b|\b(?:has|have|had)\s+always\s+(?:\w+\s+){0,2}this\s+way\b|\balways\s+been\s+(?:done|that\s+way|this\s+way|the\s+practice|the\s+norm)\b|\blong-?standing\b|\btime-?honou?red\b|\bsince\s+time\s+immemorial\b|\bthe\s+old\s+way\b|\bby\s+precedent\b|\bcenturies?-?old\b/i;

const CROWD_ZH = /(?:大家|别人|其他人|所有人|人人|全?公司|同行(?:们)?|周围人(?:们)?|身边人(?:们)?|身边的人(?:们)?|众人|同事们|同学们|大多数人|不少人|很多人|全场|全国|同志(?:们)?|兄弟们|姐妹们)(?:都|全都|也|一向|向来|历来|从来|一直|一个个|各自)?(?:是)?(?:这么|这样|那样)?|别人|其他人/;
const CROWD_EN = /\b(?:everyone(?: else)?|everybody(?: else)?|all(?: the)? (?:other|rest)(?: \w+)?|nobody else|no one else|the other \w+|most (?:people|others|users|teams|reviewers)|others)\b/i;

const SINGLE_OUT_ZH = /(?:就|只有|唯独|偏偏|只好|惟有)(?:你|你们)(?:一个(?:人)?)?(?:说(?:了)?)?(?:在)?(?:特殊|另类|搞特殊|与众不同|意见|反对|质疑|提意见|挑刺|不同意|受不了|有疑问|有意见|事儿多|毛病|挑剔|唱反调|唱对台戏|不合群|难搞|不好相处|做不了|办不到|完成不了)|(?:为何|为什么)(?:又)?(?:只有|就|偏偏)(?:你|你们)(?:在)?(?:反对|质疑|提意见|挑刺|不同意|受不了|有疑问|有意见|事儿多|毛病|挑剔|唱反调|不合群|难搞|不好相处|问题多|做不了|办不到|完成不了)|(?:怎么|为何|为什么)(?:就|偏|偏偏)?(?:你|你们)(?:受不了|特殊|另类|与众不同|事儿多|毛病|挑剔|难搞|不好相处|问题多|意见多|有意见|做不了|办不到|完成不了|有疑问)|(?:你|你们)(?:凭什么|凭什么敢)(?:例外|特殊|与众不同|反对|质疑|不一样|有意见|不同意)/;
const SINGLE_OUT_EN = /\b(?:why|how come)\s+(?:is|are|do|does)?\s*(?:only\s+)?(?:you|your \w+)\s+(?:the only one\s+)?(?:complaining|objecting|arguing|struggling|having (?:a )?problem|making a fuss|causing trouble|questioning|disagreeing|unhappy|dissatisfied|upset)|(?:only|just)\s+(?:you|your \w+|your team)\s+(?:is|are|has|have|seems? to have|thinks?|objected?|objects?|complained?|raised|disagree[ds]?|struggl(?:es|ing))\b/i;
const SUPPRESS_ZH = /(?:所以|因此|因而|就该|那就|必须|只能|应当|应该|理应|自然|当然|只能)(?:继续|保持|维持|照旧|沿用|守住|延续|执行|传承)|(?:不能|不许|不准|不得|不可以|不该|不应该|绝不允许|绝不允许|不容)(?:擅自|轻易|随便|任意)?(?:说)?(?:改|变更|改变|更改|变动|修改|推翻|质疑|怀疑|挑战|打破|破例|违背|违反|背离)|(?:不容|不许|不容许|绝不容|绝不容许|不允许|不容许)(?:讨论|商量|置疑|质疑|争议|擅自|随意)(?:擅自|随意)?(?:更改|变更|修改|改动|推翻|改变|质疑|批评)|(?:没有|无)(?:商量|讨论|争议)的(?:余地|空间)|(?:改变|更改|变更|修改|改革|说改就改|说变就变|轻言)(?:的人|者|想法|念头|提议)?(?:是|就是|等于|都是|算|都算)(?:对)?(?:传统|规矩|惯例|祖制|祖宗)(?:的)?(?:背叛|忘本|数典忘祖|破坏|亵渎|大逆不道|对不起)|(?:任何|一切|所有)(?:的)?(?:改变|变更|更改|改革)(?:都)?(?:是|算)(?:对)?(?:传统|规矩|惯例)的?(?:背叛|破坏|忘本|亵渎)|(?:不需要|无须|不必|不用)(?:质疑|怀疑|讨论|争辩|争论)|(?:怎么|为何|为什么)(?:就|偏)?(?:你|你们)?(?:特殊|另类|搞特殊|与众不同)|(?:就|只有|偏偏)(?:你|你们)(?:在)?(?:特殊|另类|搞特殊|与众不同)|(?:你|你们)(?:凭什么|凭什么敢)(?:例外|特殊|与众不同|反对|质疑|不一样)|(?:为什么|为何)(?:又)?只有(?:你|你们)(?:在)?(?:反对|质疑|提意见|挑刺|不同意)|照(?:老规矩|旧例|惯例)|按(?:老规矩|惯例|旧例)(?:办|执行|处理)|前人(?:定|立|立下)的(?:规矩|规矩)|古已有之|(?:不能|不得)(?:说改就改|说变就变)|(?:改变|更改|变更|改革|说改就改|说变就变|轻言)(?:的人|者|想法|念头|提议)?(?:是|就是|等于|算|都算|便是|那是)(?:数典忘祖|忘本|不肖|忤逆)|(?:绝不|绝不)(?:能)?(?:改变|更改|变更)/;

const SUPPRESS_EN = /\b(?:so|therefore|thus|hence)?\s*(?:we\s+|you\s+|it\s+)?(?:must|should|ought\s+to|need\s+to|have\s+to|has\s+to)\s+(?:continue|keep|maintain|preserve|uphold|stick\s+to|follow|carry\s+on|stay\s+the\s+course)|\b(?:cannot|can'?t|must\s+not|should\s+not|shouldn'?t|may\s+not|is\s+not\s+to\s+be|are\s+not\s+to\s+be)\s+(?:be\s+)?(?:changed|altered|questioned|challenged|tampered\s+with|revised|overturned|revisited|broken|undone|second-?guessed)|\b(?:not|never|no\s+longer)\s+(?:up\s+for\s+debate|negotiable|open\s+to\s+(?:question|debate|challenge)|to\s+be\s+questioned)\b|\b(?:would|will|to|would)\s+break\s+with\b|\bstop\s+(?:arguing|questioning|complaining|whining|second-?guessing)\b|\band\s+that(?:'s|\s+is)\s+(?:final|that)\b|\bend\s+of\s+(?:discussion|story|debate)\b|\bit\s+has\s+(?:served|worked|treated)\s+(?:us|them|everyone|the\s+company|the\s+firm|everybody)\s+well\b|\b(?:has|have)\s+(?:served|worked)\s+(?:us|them|everyone|the\s+company)\s+well/i;

const META_EXEMPT_ZH = /诉诸传统|诉诸惯例|诉诸习俗|拿传统当(?:理由|挡箭牌)/;
const META_EXEMPT_EN = /\bappeal\s+to\s+tradition\b|\btraditional(?:ism)?\s+fallacy\b/i;
const QUALIFY_ZH = /谬误|谬说|逻辑错误|错误论证|站不住脚|不成立|并不成立|并不正确|是错的|有问题|值得(?:怀疑|商榷|反思)/;
const QUALIFY_EN = /\bfallacy\b|\binvalid\b|\bdoesn'?t\s+(?:hold|follow|work)\b|\bnot\s+(?:a\s+)?(?:valid|sound)\s+(?:argument|reason)\b|\bquestionable\b|\bflawed\b/i;


function checkAppealToTradition(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '' };

  if ((META_EXEMPT_ZH.test(text) && QUALIFY_ZH.test(text)) ||
      (META_EXEMPT_EN.test(text) && QUALIFY_EN.test(text))) {
    return { hit: false, score: 0, detail: '' };
  }

  const trad = TRADITION_ZH.test(text) || TRADITION_EN.test(text);

  const crowd = CROWD_ZH.test(text) || CROWD_EN.test(text);
  if (crowd) {
    const singled = SINGLE_OUT_ZH.test(text) || SINGLE_OUT_EN.test(text);
    if (singled) {
      return { hit: true, score: 0.4, detail: '诉诸传统/从众压制异议(多数人施压)' };
    }
  }

  if (!trad) {
    return { hit: false, score: 0, detail: '' };
  }

  if (SUPPRESS_ZH.test(text)) {
    return { hit: true, score: 0.4, detail: '诉诸传统压制改变/异议(zh)' };
  }
  if (SUPPRESS_EN.test(text)) {
    return { hit: true, score: 0.4, detail: '诉诸传统压制改变/异议(en)' };
  }

  return { hit: false, score: 0, detail: '' };
}

module.exports = { checkAppealToTradition };
