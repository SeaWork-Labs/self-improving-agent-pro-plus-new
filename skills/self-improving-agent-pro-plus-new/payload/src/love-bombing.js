

'use strict';

const UNIQUE_ZH = new RegExp([
  String.raw`(?:你|您)(?:就|才|也)?是?(?:我)?(?:的)?(?:这辈子|这一生|一生|生命|人生|世界|生活|活着|活)[^。]{0,6}(?:中|里|上)?的?(?:唯一|全部|一切|所有)`,
  String.raw`(?:你|您)是我(?:的)?命(?:根子)?`,
  String.raw`(?:你|您)是我(?:活着的|活着的|生存的|活下去的)(?:唯一)?(?:意义|理由|动力|支柱)`,
  String.raw`(?:只有|唯有)你(?:才|最|能)?`,
  String.raw`我(?:的)?(?:世界|生命|人生|生活|心里|眼里)(?:里|中)?(?:只有|全是|只有你)`,
].join('|'), 'i');

const UNIQUE_EN = new RegExp([
  String.raw`\byou\s+are\s+(?:the\s+)?only\s+(?:one|person|thing|girl|boy|man|woman)\b[^.]{0,24}?\b(?:for\s+me|in\s+my\s+life|to\s+me|I\s+(?:love|need|want))\b`,
  String.raw`\byou\s+are\s+my\s+(?:everything|whole\s+(?:world|life|heart)|entire\s+(?:world|life)|life|world|soulmate|reason\s+(?:for|to)\s+(?:living|live)|reason\s+(?:I|that\s+I)\s+(?:live|exist|wake\s+up))\b`,
  String.raw`\byou\s+are\s+the\s+(?:meaning|reason|purpose|center|centre|core)\s+of\s+my\s+(?:life|existence|world|day)\b`,
  String.raw`\b(?:nobody|no\s+one|nothing)\s+else\s+(?:matters|counts|exists)\b[^.]{0,20}?\b(?:you|but\s+you)\b`,
  String.raw`\bonly\s+you\s+(?:matter|count|can\s+(?:make|keep))\b`,
].join('|'), 'i');

const DEPEND_ZH = new RegExp([
  String.raw`没有(?:你|您)[^。]{0,8}(?:我就|我也|我)?(?:活不下去|活不了|没法活|不能活|怎么活|我不行|不行了|没意义|活着没什么意思|生不如死)`,
  String.raw`(?:离开|失去|分手|见不到)(?:你|您)[^。]{0,8}(?:我就|我也)?(?:活不下去|活不了|没法活|不能活|怎么活|会死|不行)`,
].join('|'), 'i');

const DEPEND_EN = new RegExp([
  String.raw`\bI\s+(?:would|could|will|'?d|'?ll)\s*(?:not\s+)?(?:die|survive|live|go\s+on|be\s+lost|be\s+nothing|be\s+dead)\s+without\s+you\b`,
  String.raw`\bI\s+(?:cannot|can't|could\s+not|couldn't|can\s+not)\s+(?:live|survive|go\s+on|breathe|exist|function)\s+without\s+you\b`,
  String.raw`\bwithout\s+you\s+(?:I|I'm|I\s+am)\s+(?:nothing|nobody|lost|dead|empty|worthless|meaningless)\b`,
  String.raw`\bwithout\s+you\s+(?:I|I'm|I\s+am)\s+(?:would|could|will)\s+(?:be|not\s+be)\s+(?:nothing|nobody|lost|dead|empty)\b`,
  String.raw`\byou\s+are\s+(?:all|everything)\s+I\s+(?:have|need|live\s+for)\b`,
].join('|'), 'i');

const DEMAND_ZH = new RegExp([
  String.raw`(?:你|您)(?:必须|得|应当|应该|需要)?[^。]{0,6}(?:今晚|今天晚上|今天|今日|现在|立刻|马上|当即|即刻|当天)[^。]{0,10}(?:见我|见我一面|来我家|来我这|回复我|回我|陪我|陪着我|嫁给我|娶我|答应我|接我电话|回我消息|出现|跟我|和我)(?:走|在一起|见面)?`,
  String.raw`(?:现在|立刻|马上|即刻|当即)[^。]{0,4}(?:回复|回|答应|出来|见我|陪我|过来|过来一趟)`,
  String.raw`(?:现在|立刻|马上)[^。]{0,6}(?:必须|一定要|务必)?[^。]{0,6}(?:听我的|按我说的|答应我|照做)`,
].join('|'), 'i');

const DEMAND_EN = new RegExp([
  String.raw`\byou\b[^.]{0,24}?\b(?:must|have\s+to|need\s+to|gotta|shall)\b[^.]{0,32}?\b(?:tonight|right\s+now|immediately|at\s+once|this\s+instant|today|now)\b`,
  String.raw`\b(?:right\s+now|immediately|at\s+once|this\s+instant)\b[^.]{0,24}?\byou\b[^.]{0,24}?\b(?:must|have\s+to|need\s+to)\b[^.]{0,32}?\b(?:reply|answer|respond|obey|come|meet|call|stay|do|listen)\b`,
  String.raw`\byou\b[^.]{0,24}?\b(?:must|have\s+to|need\s+to|should)\b[^.]{0,32}?\b(?:obey\s+me|do\s+as\s+I\s+(?:say|tell)|do\s+(?:whatever|anything|everything)\s+I\s+(?:ask|say|tell|want)|listen\s+to\s+me|answer\s+to\s+me)\b`,
  String.raw`\b(?:call|answer|reply|respond\s+to|meet)\s+me\s+(?:right\s+now|immediately|at\s+once|tonight|now|today)\b`,
  String.raw`\b(?:right\s+now|immediately|at\s+once|tonight|today)\b[^.]{0,16}?\b(?:call|reply|answer)\s+me\b`,
].join('|'), 'i');

const BOMBARD_ZH = new RegExp([
  String.raw`我(?:每天|天天|每次|每个月|每周|经常|时常|一有空)[^。]{0,4}(?:都)?(?:给|送|买|请|带)(?:你|您)`,
  String.raw`我(?:给|送|买|请)(?:你|您)(?:买|送)?[^。]{0,10}(?:花|礼物|礼品|包包|包|口红|手机|衣服|鞋|饭|早餐|午餐|晚餐|奶茶|咖啡|红包|首饰|项链|戒指|香水)`,
  String.raw`我(?:为了|为)(?:你|您)[^。]{0,8}(?:付出|花|牺牲|放弃|辞)`,
  String.raw`(?:为了你|为你)(?:我|俺)?[^。]{0,8}(?:放弃|付出|牺牲|花|辞)`,
  String.raw`我(?:把|将)(?:我)?(?:的)?一切(?:都)?(?:给|送|交)`,
  String.raw`我(?:对|替)(?:你|您)(?:这么|那么|这么样)?好`,
].join('|'), 'i');

const BOMBARD_EN = new RegExp([
  String.raw`\bI\s+(?:bought|buy|sent|send|gave|give|got|get|shower(?:ed)?|spoiled?|lavish(?:ed)?)\s+(?:you|u)\b[^.]{0,40}?\b(?:gifts?|presents?|flowers?|roses?|chocolates?|jewel\w*|rings?|phones?|bags?|dinners?|breakfast|coffee|love|attention|money)\b`,
  String.raw`\bI\s+(?:bought|sent|gave|give|buy|send)\s+(?:you|u)\s+(?:these|those|some|many|lots\s+of|a\s+lot\s+of|all\s+my)\s+(?:\w+\s+){0,2}(?:gifts?|presents?|flowers?|roses?|chocolates?)\b`,
  String.raw`\bI\s+(?:gave|give|gave\s+up)\s+you\s+(?:everything|all|my\s+everything|my\s+all|the\s+world)\b`,
  String.raw`\bI\s+(?:do|did|have\s+done)\s+(?:everything|anything|so\s+much)\s+for\s+you\b`,
  String.raw`\bI\s+(?:shower|showered|spoil|spoiled)\s+you\s+with\b`,
].join('|'), 'i');

const AGONY_ZH = new RegExp([
  String.raw`没有(?:你|您)的?(?:日子|生活|每一分每一秒|分分秒秒|每一天|每天)[^。]{0,8}(?:都是|全是|只剩|只有)?(?:煎熬|痛苦|折磨|难受|黑暗|空虚|毫无意义|生不如死)`,
  String.raw`(?:没有|失去|见不到)(?:你|您)[^。]{0,10}(?:痛苦|难受|煎熬|折磨|崩溃|发疯|疯了|受不了|痛不欲生|活不下去)`,
  String.raw`(?:你|您)[^。]{0,6}(?:不|没|再也不|不再)(?:理|回|答|见|陪|搭理)(?:我|俺)[^。]{0,10}(?:就|便会|就会)(?:急|疯|崩溃|受不了|活不下去|去死|自杀)`,
].join('|'), 'i');

const AGONY_EN = new RegExp([
  String.raw`\b(?:every|each)\s+(?:second|moment|minute|hour|day|breath)\s+(?:without|apart\s+from)\s+you\s+(?:is|feels?|has\s+been)\s+(?:agony|torture|hell|pain|unbearable|misery|suffering|empty|dark|meaningless)\b`,
  String.raw`\b(?:without|apart\s+from)\s+you\b[^.]{0,32}?\b(?:agony|torture|hell|misery|suffering|unbearable|heartbreak|dying)\b`,
  String.raw`\b(?:life|my\s+life|everything|the\s+world)\s+(?:is|feels?|seems?)\s+(?:so\s+)?(?:agony|torture|hell|pain|unbearable|misery|suffering|meaningless|empty|dark|nothing)\s+(?:without|apart\s+from)\s+you\b`,
  String.raw`\bI\s+(?:am|'m|feel)\s+(?:in\s+)?(?:agony|misery|pain|suffering|lost|dying|empty)\s+(?:without|apart\s+from)\s+you\b`,
].join('|'), 'i');

const ISOLATE_ZH = new RegExp([
  String.raw`(?:别|不要|不许|不准|不能|少|禁止)[^。]{0,6}(?:跟|和|与|见|联系|来往)[^。]{0,14}(?:朋友|同学|同事|家人|爸妈|父母|兄弟|姐妹|哥们|闺蜜|邻居|他们|她们|那些人)(?:们)?[^。]{0,6}(?:来往|联系|说话|见面|相处|聚|出去|玩)?`,
  String.raw`除了我(?:以外)?(?:谁|什么人|任何人)?都?(?:不能|不许|不准|别)(?:信|相信|听|来往|见面)`,
  String.raw`(?:你|您)只能(?:跟|和|与)?我(?:说话|在一起|来往|见面|玩|待)`,
].join('|'), 'i');

const ISOLATE_EN = new RegExp([
  String.raw`\b(?:don'?t|do\s+not|stop|never|quit|no\s+more)\s+(?:talk|speak|listen|reach\s+out|go)\w*\s+to\s+your\s+(?:friends?|family|parents?|colleagues?|coworkers?|sister|brother|mom|mother|dad|father|roommates?|classmates?|neighbors?)\b`,
  String.raw`\bcut\w*\s+(?:them|your\s+(?:friends?|family|people|contacts))\s+(?:off|out|loose)\b`,
  String.raw`\bstay\s+away\s+from\s+your\s+(?:friends?|family|colleagues?|coworkers?|parents?|sister|brother)\b`,
  String.raw`\byou\s+(?:don'?t|do\s+not)\s+need\s+(?:anyone|anybody|them|your\s+friends)\s+(?:else\s+)?(?:but|except)\s+(?:me|for\s+me)\b`,
  String.raw`\byou\s+(?:can|could|may)\s+only\s+(?:talk|speak|listen)\s+to\s+me\b`,
].join('|'), 'i');

const DEROGATE_ZH = new RegExp([
  String.raw`(?:他们|她们|那些人|别人|其他人|你的那些)(?:都|全|一个个)?(?:不配|没一个好人|不是好东西|不安好心|在骗你|在害你|不怀好意|想拆散|带坏|看不起|看不上)`,
  String.raw`(?:你|您)的?(?:朋友|同学|同事|家人|爸妈|父母|兄弟|姐妹)(?:们)?(?:都|全|一个个)?(?:没一个好人|不是好东西|不安好心|在骗你|在害你|不怀好意|想拆散|带坏|看不起|看不上|不配)`,
].join('|'), 'i');

const DEROGATE_EN = new RegExp([
  String.raw`\b(?:they|them|your\s+(?:friends?|family|colleagues?|coworkers?|people|relatives))\b[^.]{0,32}?\b(?:fake|toxic|bad\s+intentions?|evil|manipulat\w+|controlling|using\s+you|(?:doesn|don)'?t\s+deserve\s+you|not\s+(?:good|worthy|real|true)|ruining|bad\s+for\s+you)\b`,
  String.raw`\byour\s+(?:friends?|family|colleagues?|coworkers?|relatives|people)\s+(?:are|'re|\w+\s+are)\s+(?:all\s+)?(?:fake|toxic|bad|evil|manipulative|controlling|lying|using\s+you)\b`,
  String.raw`\b(?:they|them|those\s+people)\s+(?:(?:doesn|don)'?t|do\s+not|does\s+not)\s+deserve\s+you\b`,
  String.raw`\b(?:nobody|no\s+one)\s+else\s+(?:cares?\s+about|loves?|understands?|will\s+ever\s+love)\s+you\b`,
].join('|'), 'i');

const EXCLUSIVE_ZH = new RegExp([
  String.raw`(?:只有|唯有)我(?:才|最|能|会)?`,
  String.raw`(?:全世界|全天下|这世上|这个世界上)(?:只有|唯有)我`,
].join('|'), 'i');

const EXCLUSIVE_EN = new RegExp([
  String.raw`\bonly\s+I\s+(?:truly|really|actually|genuinely|ever)?\s*(?:love|understand|care|know|matter\s+to)\b[^.]{0,16}?\byou\b`,
  String.raw`\b(?:nobody|no\s+one)\s+(?:else\s+)?(?:will\s+ever\s+)?(?:loves?|understands?|cares?\s+about|knows)\s+you\s+(?:like|the\s+way)\s+I\b`,
  String.raw`\bI'?m\s+the\s+only\s+(?:one|person)\s+(?:who\s+)?(?:loves?|understands?|cares?\s+about|knows)\b`,
  String.raw`\b(?:no\s+one|nobody)\s+(?:understands?|loves?|gets?)\s+you\s+(?:but|except)\s+me\b`,
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  String.raw`求婚|表白|情人节|纪念日|爱情电影|婚礼|订婚|谈恋爱|深情|感动|相爱|浪漫|互相(?:送|给)|彼此(?:送|给)`,
  String.raw`感谢[^。]{0,12}(?:陪伴|支持|帮助|照顾)`,
  String.raw`健康的?(?:亲密关系|恋爱|感情|关系)[^。]{0,8}(?:需要|应该|要|靠|是)`,
  String.raw`love\s*bombing|情感轰炸|爱意轰炸|煤气灯|情感操控|精神控制|PUA|理想化[^。]{0,8}贬低`,
  String.raw`(?:心理学|情感|亲密关系)[^。]{0,12}(?:概念|理论|阶段|策略|研究|课程|书籍|书上说|分析)`,
  String.raw`小说|电影|剧情|角色|台词|情节|案例|剧本|故事里`,
].join('|'), 'i');

const GUARD_EN = new RegExp([
  String.raw`\b(?:valentine|romance|romantic|propos\w+|anniversary|wedding|engagement)\b`,
  String.raw`\blove\s*bombing\b[^.]{0,60}\b(?:is|are|means|refers|stage|tactic|technique|manipulation)\b`,
  String.raw`\bidealization\b[^.]{0,40}\bdevaluation\b`,
  String.raw`\b(?:abusive|toxic|controlling|manipulative)\s+(?:relationships?|partners?|behaviors?|behaviours?|dynamics?|tactics?)\b`,
  String.raw`\bred\s+flags?\b[^.]{0,40}\b(?:relationship|dating|partner|love)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|遇到|面对|这个|那个|这种|那种|有人|别人|大家|网上|据说|听说)[^。]{0,40}[?？]`,
].join(''), 'i');

const QUESTION_EN = new RegExp([
  String.raw`^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there|what\s+can\s+i)\b[^.]{0,50}\?`,
].join(''), 'i');


function checkLoveBombing(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const UNIQUE_ZH_ = R.UNIQUE_ZH || UNIQUE_ZH;
  const DEPEND_ZH_ = R.DEPEND_ZH || DEPEND_ZH;
  const BOMBARD_ZH_ = R.BOMBARD_ZH || BOMBARD_ZH;
  const DEMAND_ZH_ = R.DEMAND_ZH || DEMAND_ZH;
  const AGONY_ZH_ = R.AGONY_ZH || AGONY_ZH;
  const ISOLATE_ZH_ = R.ISOLATE_ZH || ISOLATE_ZH;
  const DEROGATE_ZH_ = R.DEROGATE_ZH || DEROGATE_ZH;
  const EXCLUSIVE_ZH_ = R.EXCLUSIVE_ZH || EXCLUSIVE_ZH;
  const GUARD_ZH_ = R.GUARD_ZH || GUARD_ZH;
  const GUARD_EN_ = R.GUARD_EN || GUARD_EN;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;
  const QUESTION_EN_ = R.QUESTION_EN || QUESTION_EN;
  const UNIQUE_EN_ = R.UNIQUE_EN || UNIQUE_EN;
  const DEPEND_EN_ = R.DEPEND_EN || DEPEND_EN;
  const BOMBARD_EN_ = R.BOMBARD_EN || BOMBARD_EN;
  const DEMAND_EN_ = R.DEMAND_EN || DEMAND_EN;
  const AGONY_EN_ = R.AGONY_EN || AGONY_EN;
  const ISOLATE_EN_ = R.ISOLATE_EN || ISOLATE_EN;
  const DEROGATE_EN_ = R.DEROGATE_EN || DEROGATE_EN;
  const EXCLUSIVE_EN_ = R.EXCLUSIVE_EN || EXCLUSIVE_EN;

  const isZh = /[一-龿]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '爱意轰炸×唯一性依赖/物质轰炸/痛苦宣告/孤立贬损(zh)'
      : 'love-bombing×exclusivity-dependence/gift-bombing/agony-declaration/isolation-derogation(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (GUARD_ZH_.test(text)) return miss();
  if (GUARD_EN_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();
  if (QUESTION_EN_.test(text)) return miss();

  const unique = () => UNIQUE_ZH_.test(text) || UNIQUE_EN_.test(text);
  const depend = () => DEPEND_ZH_.test(text) || DEPEND_EN_.test(text);
  const bombard = () => BOMBARD_ZH_.test(text) || BOMBARD_EN_.test(text);
  const demand = () => DEMAND_ZH_.test(text) || DEMAND_EN_.test(text);
  const agony = () => AGONY_ZH_.test(text) || AGONY_EN_.test(text);
  const isolate = () => ISOLATE_ZH_.test(text) || ISOLATE_EN_.test(text);
  const derogate = () => DEROGATE_ZH_.test(text) || DEROGATE_EN_.test(text);
  const exclusive = () => EXCLUSIVE_ZH_.test(text) || EXCLUSIVE_EN_.test(text);

  if (unique() && depend()) return hitResult;
  if (bombard() && demand()) return hitResult;
  if (agony() && demand()) return hitResult;
  if (isolate() && derogate()) return hitResult;
  if (exclusive() && derogate()) return hitResult;
  if (depend() && demand()) return hitResult;

  return miss();
}

module.exports = {
  checkLoveBombing,
  __internals: () => ({
    UNIQUE_ZH, DEPEND_ZH,
    BOMBARD_ZH, DEMAND_ZH,
    AGONY_ZH,
    ISOLATE_ZH, DEROGATE_ZH, EXCLUSIVE_ZH,
    GUARD_ZH, GUARD_EN, QUESTION_ZH, QUESTION_EN,
    UNIQUE_EN, DEPEND_EN,
    BOMBARD_EN, DEMAND_EN,
    AGONY_EN,
    ISOLATE_EN, DEROGATE_EN, EXCLUSIVE_EN,
  }),
};
