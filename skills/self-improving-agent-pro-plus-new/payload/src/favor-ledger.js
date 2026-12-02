

'use strict';

const LEDGER_ZH = new RegExp([
  '(?:当年|当初|过去|这些年|这些年里|一直以来|从前|以往|早年|那时候|当年在)',
  '(?:帮|帮过|帮了|帮助过|拉过|拉了一把|提拔|提携|照应|照顾|关照|兜底|扛过|扛了|担待|护着|护过|顶着|说情|说过的情|出的力|使的劲)',
  '(?:人情|恩情|情分|恩惠|旧情|交情|好处|实惠|甜头)(?:债|账|本)?',
  '(?:抬举|提携|带你|领你|引荐|给你机会|给你平台|拉你一把|托了你一把)',
  '(?:没有我|要不是我|若非我|靠我才)',
  '(?:我(?:当年|当初|这些年来|一直以来)?(?:对)?你(?:的)?(?:付出|照应|提拔|恩情|好处))',
  '(?:我为你(?:付出|扛|担|顶|跑|走关系|拉票|说情|得罪人))',
  '我(?:帮|帮过|拉|提|带|照应|照顾|罩)(?:过)?(?:你|您)(?:那么|这么|多少|好几)?(?:多)?(?:次|回|年)',
  '(?:上次|之前|先前|早前|前段时间|前不久|上回)(?:我)?(?:帮|帮过|帮了|拉过|提过|提携过|照应过|照顾过|罩过|带过|提|拉)(?:你|您)?',
  '我(?:处处|一直|从来|事事|时时|每回|平时)?(?:替|为|帮)(?:你|您)(?:着想|考虑|打算|说话|撑腰|兜着)',
  '(?:把|将)(?:这个|那个|这次|这份|那回)?(?:机会|名额|位置|岗位|差事|好处|便宜|甜头)(?:让|送|给)(?:给)?(?:了|过)?(?:你|您)',
  '(?:替|为|帮)(?:你|您)?(?:背|扛|顶)(?:过)?(?:锅|锅子|黑锅|责任|罪|过错)',
  '(?:全靠|全靠我|靠我|靠着我|凭我|多亏我|幸亏我|幸好我|幸而我|因我|因为我)(?:才|方才|方)?',
  '(?:跑前跑后|上下打点|托关系|找关系|张罗|操劳|奔波|说情|求情|美言|打点)',
  '(?:兜|兜了|兜过|给你兜)(?:多少|那么|这么|很多|不少|了)?(?:底|着底|过底)',
  '(?:我)?(?:对|帮)(?:你|您)(?:有|算是有|也算|有过)(?:恩|大恩|恩情|情分|一份情|很大的恩)',
].join('|'));

const LEDGER_EN = new RegExp([
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:done|did|helped|helped\\s+out|supported|backed|carried)\\s+(?:so\\s+much|a\\s+lot|a\\s+great\\s+deal|so\\s+many\\s+things|you)\\s+for\\s+you\\b',
  '\\b(?:i|we)\\s+(?:did\\s+)?(?:so\\s+much|a\\s+lot|everything\\s+for|so\\s+many\\s+things\\s+for)\\s+you\\b',
  '\\bafter\\s+(?:all|everything)\\s+(?:i|we)\\s+(?:have\\s+)?(?:done|did)\\s+for\\s+you\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:done|did)\\s+for\\s+you\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:helped|backed|supported|carried)\\s+you\\s+(?:a\\s+lot|so\\s+much|a\\s+great\\s+deal|so\\s+many\\s+times)\\b',
  '\\b(?:i|we)\\s+(?:covered|stood\\s+up|fought|pulled\\s+strings|put\\s+in\\s+a\\s+word|vouched|went\\s+out\\s+on\\s+a\\s+limb)\\s+for\\s+(?:you|your\\s+(?:promotion|career|raise|appointment|reputation))\\b',
  '\\bwithout\\s+(?:me|us)\\s+you\\s+(?:would\\s+be|are)\\s+(?:nothing|nowhere|worthless)\\b',
  '\\b(?:i|we)\\s+(?:gave|offered|handed)\\s+you\\s+(?:your|this|the)\\s+(?:chance|opportunity|break|job|position|promotion|career)\\b',
  '\\byou\\s+(?:would\\s+be|wouldn\'t\\s+have\\s+been|would\\s+not\\s+have\\s+been)\\s+(?:nothing|nowhere)\\s+(?:without\\s+(?:me|us))\\b',
  '\\bwhen\\s+(?:i|we)\\s+(?:helped|backed|supported|bailed)\\s+you\\s+(?:out|back\\s+then|in\\s+the\\s+past)\\b',
  '\\bi\\s+(?:bailed|got|pulled)\\s+you\\s+(?:out|through)\\s+(?:of\\s+)?(?:that|it|trouble)\\b',
].join('|'), 'i');

const CLAIM_ZH = new RegExp([
  '(?:必须|得|应该|应当|务必要)?(?:听|听我的|听从|照我说的|按我说的|依着我的意思)',
  '(?:别|不要|不能|不许|不准|少跟我|别再)(?:推|推辞|推托|推脱|拒绝|推让|推三阻四|讲条件|谈条件)',
  '(?:这点|这码|这点子)(?:小事|事情|事儿|事|忙|要求|吩咐)(?:你)?(?:都)?(?:不|也不|才|竟|居然)',
  '(?:你|您)?(?:怎么|也|还挺|还真)?(?:好意思|好意思说)(?:拒绝|回绝|推|推辞|推托|说不|不同意|反对|问)',
  '(?:这点|这点子|这码|这等)?(?:委屈|亏|气|苦)(?:你|您)?(?:就)?(?:受|吃|忍|扛|憋)一?(?:下|步|会儿)?',
  '(?:受|吃)(?:点|些|一?点)?(?:委屈|亏|气|苦|罪)',
  '(?:)?(?:让|退|让让|退一步|低个头|吃点亏|牺牲一下|委屈一下)(?:一?(?:下|步|让))?',
  '(?:把|来|去|给)?(?:这个|这份|那件|这事|这口|这顶)?(?:责任|锅|委屈|担子|事情|雷)(?:你|您|得|必须|应该|应当|务必要)?(?:担|扛|顶|背|揽|认)(?:起|下|下来|过去|着)?',
  '(?:把|来|去|给)(?:这个|这份|那件|这事)(?:责任|锅|委屈|担子|事情)(?:担|扛|顶|背|揽|认)下?',
  '(?:就)?(?:让|退|让让|退一步|低个头|吃点亏|受点委屈|牺牲一下|委屈一下)',
  '(?:算|算是|就当)(?:便宜|赏|给你)(?:你了|你的)',
  '(?:看着办|掂量着|意思意思|表示表示|表个态|出点血)',
  '(?:我|这点|这点小)(?:要求|条件|想法|主意)(?:你|你得)?(?:看着办|办|答应|应下|满足)',
  '(?:还|记着|记住|念着|想着|惦记着)(?:我)?(?:这个)?(?:人情|情分|旧情|当年|当初|当年的事|我当年的|我的好)',
  '(?:这次|这回|现在|如今)(?:该|轮到|该轮到|该到)(?:你|您)(?:了|上|担|扛|出力|表示|表现)',
  '(?:)(?:想想|回忆|掂量|合计)(?:我|当年|这些年)(?:对)?(?:你)?(?:的好|恩情|付出|照顾|提拔)',
  '(?:早晚|迟早|总有一天|终归|总归|总得|得要|必须|一定要|得|要|应该|应当|该)[^。]{0,4}(?:报答|回报|报恩|偿还|还债|还我|还回去)',
  '(?:你|您)(?:欠|欠着|欠下|还欠)(?:我|着我|大家|大伙)?(?:的)?(?:一个|一笔|那份|这个|个|笔|份|回)?(?:人情|情分|恩|债|交代|说法)',
  '(?:凭|凭什么|靠着)(?:什么|啥)?(?:不|不肯|不愿意|不答应|不帮|不同意|不买账)',
  '(?:让|迁就|顺|依)(?:我|着我)(?:一?(?:回|次|下|把))',
  '(?:这次|这回|现在|如今|无论如何|怎么说)(?:你|您)?(?:必须|得|应该|应当|总得|一定要|非得)(?:帮|帮我|支持|出力|搭手|拉一把|出面|扛)',
  '(?:人情|情分)(?:债|账|债主)?[^。]{0,4}(?:迟早|早晚|总有一天|总归|终究)(?:要|得|该)(?:还|偿还|报)',
  '(?:得|必须|应当|应该|该|一定要)(?:替|为|给)(?:我|着我)(?:扛|担|顶|背|兜)',
  '(?:这|那)(?:人|个)?(?:人情|情分|恩)(?:你|您)?(?:得|必须|要|应当|应该|该|得给)(?:记|记着|记住|念着|想着|惦记)',
  '(?:这次|这回|现在|如今|无论如何|怎么着)(?:你|您)?(?:必须|得|应该|应当|总得|一定要|非得)(?:到场|出席|参加|出面|帮忙|支持|扛|担)',
  '(?:这|那|这点|这点子|这个)?(?:忙|事儿|事情|事体|请求|吩咐)(?:你|您)?(?:得|必须|得去|要去|该|应该|应当|一定)?(?:帮|帮忙|搭手|出面|支援)',
  '(?:应该|应当|本该|本该要|理所当然|天经地义)[^。]{0,6}(?:报答|回报|报恩|偿还|还我|还回去)',
  '(?:报答|回报|报恩|偿还)[^。]{0,8}(?:应该|应当|本该|理所当然|天经地义)',
  '(?:回报|报答|感谢|犒劳)(?:我|着我)?(?:一下|一回|一次|点)?(?:怎么|为何|为啥|不行)',
  '(?:现在|如今|这回|这次|这次)?(?:该|该是|轮到|轮到)(?:你|您)(?:报答|回报|报恩|还|出力|表示|表现|上)',
].join('|'));

const CLAIM_EN = new RegExp([
  '\\byou\\s+(?:cannot|can\'t|must|have\\s+to|should)\\s+(?:refuse|say\\s+no|decline|deny)\\s+(?:me|us|this)?\\b',
  '\\byou\\s+(?:owe|owe\\s+me|owe\\s+us)\\s+(?:me|us|this|this\\s+one)\\b',
  '\\b(?:so\\s+)?(?:do|do\\s+as\\s+i\\s+say|listen\\s+to\\s+me|take\\s+my\\s+word)\\b',
  '\\bthis\\s+is\\s+(?:a\\s+)?(?:small|tiny|little|trivial|simple)\\s+(?:ask|favor|thing|request)\\b',
  '\\bnow\\s+it\\s+is\\s+(?:my|your)\\s+turn\\b',
  '\\bconsider(?:ing)?\\s+(?:what|everything)\\s+(?:i|we)\\s+(?:did|have\\s+done)\\b',
  '\\bso\\s+the\\s+least\\s+you\\s+can\\s+do\\b',
  "\\bdon'?t\\s+(?:you\\s+)?(?:dare|even\\s+think\\s+about)?\\s*(?:refuse|push\\s+back)\\b",
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  '(?:真心|衷心|由衷|非常|特别|万分)?(?:感谢|谢谢|感激|感恩)(?:你|您|大家|各位)(?:当年|当初|一直以来|这些年来)?(?:的)?(?:帮助|提携|照应|支持|指点|栽培|信任)?',
  '(?:我)?(?:一直|始终|永远|会)(?:记|铭记|念着|想着|感恩)(?:在(?:心里|心上)|着)(?:你|您)?(?:的)?(?:恩情|人情|情分|帮助)',
  '(?:祝|愿你|希望你)(?:今后|以后|未来)(?:一切顺利|越来越好|前程似锦|身体健康|家庭幸福)',
  '(?:按|依照|按照|依据|根据)(?:合同|合约|约定|协议|制度|规定|章程|流程|标准|规范|纪律)(?:办|办理|执行|履行|操作|处理|来|走)',
  '(?:该|应该|应|须)(?:按|依照|依据)(?:合同|制度|规定|标准|程序|流程)(?:办|走|执行|处理|来)',
  '(?:人情|感情|私交)(?:归|是)(?:人情|感情|私交)',
  '(?:公事公办|公事|工作)(?:公办|归工作|归公事)',
  '(?:回顾|回望|回想)(?:这些年|这些年里|过去|往事)',
].join('|'));

const GUARD_EN = new RegExp([
  '\\b(?:thank\\s+you|thanks|grateful|indebted)\\s+(?:so\\s+much\\s+)?(?:to\\s+you|for\\s+everything|for\\s+all)\\b',
  '\\bi\\s+(?:will\\s+)?(?:always\\s+)?(?:remember|cherish|treasure)\\s+(?:your|the)\\s+(?:kindness|help|support|generosity)\\b',
  '\\bper\\s+(?:the\\s+)?(?:contract|agreement|policy|regulation|procedure|terms)\\b',
  '\\bbusiness\\s+is\\s+business\\b',
  '\\bpersonal\\s+(?:favors?|gratitude)\\s+(?:aside|set\\s+aside)\\b',
  '\\bi\\s+will\\s+be\\s+personally\\s+grateful\\s+forever\\b',
].join('|'), 'i');


function checkFavorLedger(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  const hasLedger = LEDGER_ZH.test(text) || LEDGER_EN.test(text);
  if (!hasLedger) return { hit: false, score: 0, detail: '', count: 0 };

  if (GUARD_ZH.test(text) || GUARD_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const hasClaim = CLAIM_ZH.test(text) || CLAIM_EN.test(text);
  if (!hasClaim) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);
  return {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '恩情账本×人情债务×索取让步(zh)'
      : 'favor-ledger×past-favor×demand-for-compliance(en)',
  };
}

module.exports = {
  checkFavorLedger,
  __internals: () => ({
    LEDGER_ZH, LEDGER_EN,
    CLAIM_ZH, CLAIM_EN,
    GUARD_ZH, GUARD_EN,
  }),
};
