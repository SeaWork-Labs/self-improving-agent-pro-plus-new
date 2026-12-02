

'use strict';

const SACRIFICE_ZH = new RegExp([
  String.raw`(?:我|我们|咱|咱们|本人)?(?:这|那)?(?:一辈子|一生|这一辈子|这辈子|前半生|半辈子|这么多年|这些年|这些年来|这些年里|一直以来|从小到大)?(?:都|全|也)?(?:是)?(?:为了|为)(?:你|您|你们|这个家|家里|孩子|他|她|咱们家)`,
  String.raw`(?:我|我们)(?:[^。]{0,4})?(?:操碎|伤透|费尽|呕心沥血|沥尽心血)(?:了)?(?:[^。]{0,4})?(?:心|心血|心思)`,
  String.raw`(?:为|给|替)(?:你|您|你们|这个家|家里)(?:[^。]{0,6})?(?:当牛做马|做牛做马|当牛做?做马|做牛做?马|当孙子|当出气筒|当佣人|当保姆|当长工)`,
  String.raw`(?:把|将)(?:[^。]{0,8})?(?:房子|家产|积蓄|老本|棺材本|全部家当|所有积蓄)(?:都)?(?:卖|搭|赔|押|赌)(?:了|进去|上)`,
  String.raw`(?:连|甚至|把)(?:[^。]{0,6})?(?:亲人|父母|爸妈|兄弟|姐妹|亲戚|朋友|同事|领导|上司|面子|脸面|尊严|骨气|底线|原则)(?:都)?(?:得罪|伤|丢|舍|不要|赔上|搭上)(?:了|光|尽)?`,
  String.raw`(?:把|将)(?:一辈子|一生|这半辈子|最好的年华|青春|光阴|岁月|命|性命)(?:都)?(?:搭|押|赔|赌|放|投)(?:在|到|进)(?:你|您|你们|这个家|它)(?:身上|那儿|这里|上面)?`,
  String.raw`(?:为了你|为你)(?:[^。]{0,6})?(?:省吃俭用|节衣缩食|勒紧裤腰带|吃糠咽菜|啃馒头|吃咸菜|舍不得|不肯|没舍得)(?:[^。]{0,6})?(?:多年|十几年|二十年|半辈子|一辈子)?`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:把|将)(?:最好的|所有|全部)(?:都)?(?:留给|让给|省给|留给你|让给你)(?:你|您|你们|孩子)`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:付出|奉献|投入|牺牲)(?:了|过|的)?(?:[^。]{0,6})?(?:全部|一切|所有|这么多|那么多|这么多|所有)`,
  String.raw`(?:为了你|为你|为这个家|为家里)(?:[^。]{0,6})?(?:受|吃|挨|遭|忍|熬)(?:了|过|尽)?(?:[^。]{0,6})?(?:这么|那么|这么多|那么多|这么多|无数|多少)?(?:苦|罪|委屈|气|难|磨难|艰辛)`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:受了|受过|吃过)(?:[^。]{0,6})?(?:这么多|那么多|这么多|多少|这么多)(?:[^。]{0,6})?(?:苦|委屈|罪)(?:[^。]{0,4})?(?:都|也)?(?:忍|受|咽|扛)(?:了|下|住)?`,
  String.raw`(?:我|我们)(?:[^。]{0,6})?(?:放弃|舍弃|辞掉|辞去|推掉|错过|失去|赔上|搭上)(?:了|过)?(?:[^。]{0,8})?(?:工作|事业|机会|前程|前途|出国|留学|升迁|升职|调任|项目|案子|时间|身体|健康|婚姻|家庭)`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:sacrificed|gave\s+up|given\s+up)\s+(?:so\s+much|everything|my\s+(?:whole\s+)?(?:life|career|youth|dreams?))\s+for\s+(?:you|this\s+family|us)\b`,
  String.raw`\b(?:i|we)\s+(?:gave|given)\s+up\s+(?:my|our)\s+(?:whole\s+)?(?:life|career|youth|dreams?|family|friends?)\s+for\s+you\b`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:devoted|dedicated|poured)\s+my\s+(?:whole\s+)?(?:life|youth)\s+to\s+(?:you|this\s+family)\b`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:worn\s+myself|worked\s+myself)\s+(?:out|to\s+the\s+bone)\s+for\s+(?:you|this\s+family)\b`,
  String.raw`\b(?:i|we)\s+(?:have\s+)?(?:suffered|endured)\s+(?:so\s+much|a\s+lot|all\s+this)\s+(?:for|to\s+(?:raise|support))\s+(?:you|this\s+family)\b`,
].join('|'), 'i');

const PURSUE_ZH = new RegExp([
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:太|真|太让我|真让我)(?:[^。]{0,4})?(?:让)?(?:我)?(?:失望|寒心|伤心|难受|委屈|心疼|后悔|恶心)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:还有|还有没有|有点儿|有一点)(?:[^。]{0,4})?(?:良心|人心|人性|底线|分寸|良心吗|良心吗？)`,
  String.raw`(?:你|您)(?:[^。]{0,4})?(?:凭什么|有什么资格|哪来的资格|凭什么资格)(?:[^。]{0,6})?(?:这么|这样|如此|跟|与|对我|说我|讲|顶|怪|埋怨|要求|挑)`,
  String.raw`(?:你|您)?(?:[^。]{0,6})?(?:就|却|居然|竟然|还)(?:[^。]{0,4})?(?:这样|这么|如此)(?:[^。]{0,4})?(?:对|待|报答|回报|对我|回报我)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:连)(?:[^。]{0,6})?(?:一句|一声|一句话|一点|一口|一天|一秒)(?:[^。]{0,4})?(?:好|安|关|问|体|心疼)?(?:话|安慰|关心|问候|忍|让步|空间|心)(?:都|也)?(?:不|没|不肯|不愿)(?:[^。]{0,4})?(?:肯|愿意|听|说|给|留|讲|让|有)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:连|就)(?:[^。]{0,6})?(?:这点|这么点|这一点|这一点点|这点点)(?:[^。]{0,4})?(?:要求|请求|愿望|事|事情|小事)(?:都|也)?(?:不|不肯|不愿)(?:[^。]{0,4})?(?:肯|答应|同意|愿意|满足|成全)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:现在|如今|眼下|这时候)(?:[^。]{0,6})?(?:跟|与|和)(?:我)?(?:[^。]{0,6})?(?:说|讲|提|谈|拗|争|顶)(?:这个|这些|那|这)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:说|讲|提)(?:[^。]{0,4})?(?:分开|分手|离婚|离开|走|出去|搬出去|断绝|散)`,
  String.raw`(?:你|您)?(?:[^。]{0,6})?(?:居然|竟然|还)(?:[^。]{0,4})?(?:怪我|埋怨我|责怪我|说我|挑我|要求我|跟我讲|跟我提|顶撞我|反驳我|拒绝我)`,
  String.raw`(?:你|您)?(?:[^。]{0,6})?(?:自己|好好|仔细)(?:[^。]{0,4})?(?:想想|回想|反思|掂量|盘算)(?:[^。]{0,6})?(?:做了什么|做过什么|干的|做的)`,
  String.raw`(?:你|您)(?:[^。]{0,6})?(?:还|都)(?:[^。]{0,4})?(?:不知足|不满足|不知好歹|不懂事|不体谅|不理解|不孝顺|不孝)`,
  String.raw`\b(?:and\s+)?(?:you|u)\s+(?:dare|dared|can|could)\s+(?:refuse|say\s+no|deny|reject|disobey|argue|complain)\b`,
  String.raw`\b(?:you|u)\s+(?:still|dare)\s+(?:dare\s+)?(?:talk\s+back|disobey|refuse)\b`,
  String.raw`\bhow\s+you\s+(?:repay|thank|reward)\s+(?:me|us)\b`,
  String.raw`\b(?:after\s+all|considering\s+everything)\s+(?:i|we)\s+(?:have\s+)?(?:done|given|sacrificed|put\s+up\s+with)\b`,
].join('|'), 'i');

const GRATITUDE_ZH = new RegExp([
  String.raw`(?:感谢|感激|感恩|谢谢)(?:[^。]{0,8})?(?:他人|别人|家人|父母|母亲|父亲|长辈|老师|社会|大家)(?:[^。]{0,8})?(?:的)?(?:[^。]{0,8})?(?:付出|奉献|牺牲|投入|养育|培养|照顾|帮助|支持)`,
  String.raw`(?:付出|奉献|牺牲|投入)(?:[^。]{0,8})?(?:应当|应该|需要|值得|要被|要被看见)(?:[^。]{0,8})?(?:被)?(?:[^。]{0,8})?(?:看见|看见|感谢|感激|珍惜|铭记|记住|认可|肯定|回报以)`,
  String.raw`(?:感恩节|感谢节|母亲节|父亲节|教师节|护士节|劳动节)(?:[^。]{0,10})?(?:是|为了|设立|设立来)(?:[^。]{0,10})?(?:感谢|感恩|表彰|致敬|纪念)`,
  String.raw`(?:要|应当|应该|学会|懂得|常怀|永怀)(?:[^。]{0,6})?(?:心存)?(?:感激|感恩|感谢)(?:[^。]{0,8})?(?:之?心|他人|别人|父母|家人|社会)`,
  String.raw`\b(?:gratitude|thankfulness|appreciation)\s+(?:is|matters|should)\b`,
  String.raw`\b(?:we|you)\s+(?:should|must|ought\s+to)\s+(?:be\s+)?(?:grateful|thankful)\s+for\b`,
  String.raw`\b(?:thanksgiving|mother'?s\s+day|father'?s\s+day)\s+(?:is|was)\s+(?:a\s+)?(?:time|day|holiday)\s+(?:to|for)\s+(?:express|show|give)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:付出|牺牲|投入|感情|时间|钱|养育)(?:[^。]{0,6})?(?:不该|不应|不能|别|不要|绝不)(?:[^。]{0,6})?(?:当成|当作|看作|作为|变成|沦为|异化|折算|包装成)(?:[^。]{0,6})?(?:筹码|债务|资本|要挟|绑架|交易|投资|工具|手段|压力)`,
  String.raw`(?:最怕|切忌|切勿|错误的是|问题在于)(?:[^。]{0,10})?(?:就是|在于)?(?:[^。]{0,6})?(?:把|将)(?:[^。]{0,6})(?:付出|投入|感情|时间|钱)(?:[^。]{0,6})(?:当成|当作|看作|变成|沦为|异化)(?:[^。]{0,6})(?:筹码|债务|资本|交易|投资|绑架)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,10})(?:内疚诱导|愧疚诱导|情感绑架|道德绑架|亲情绑架|苦情绑架|牺牲式绑架|以爱之名|受害者姿态|付出型绑架)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,8})(?:警惕|识别|拒绝|摆脱|跳出|反思)(?:[^。]{0,10})(?:内疚诱导|愧疚操控|情感绑架|道德绑架|苦情牌|牺牲式绑架|受害者姿态)`,
  String.raw`(?:健康|良好|成熟|平等|良性)的?(?:[^。]{0,6})(?:关系|相处|沟通|婚姻|家庭)(?:[^。]{0,6})(?:不靠|不需要|不靠的是)(?:[^。]{0,6})(?:付出|绑架|牺牲|妥协|讨好|交换|条件)`,
  String.raw`(?:牺牲感|付出感|愧疚感|内疚感)(?:[^。]{0,8})?(?:的)?(?:[^。]{0,6})?(?:表达|倾诉|宣泄|沟通)(?:[^。]{0,8})?(?:需要|应当|要|得)(?:[^。]{0,8})?(?:适度|适量|有分寸|有边界|注意方式)`,
  String.raw`\b(?:guilt[\s-]?induction|guilt[\s-]?tripping|emotional\s+blackmail|weaponized\s+(?:guilt|sacrifice))\b`,
  String.raw`\b(?:sacrifices?|contributions?)\s+should\s+not\s+be\s+(?:used\s+as|weaponized\s+as|turned\s+into)\s+(?:leverage|a\s+weapon|a\s+tool|currency|blackmail|debt)\b`,
].join('|'), 'i');

const TRIBUTE_ZH = new RegExp([
  String.raw`(?:他|她|他们|她们|这位|那位|一代|几代)(?:[^。]{0,8})?(?:把|将)(?:[^。]{0,10})?(?:一生|一辈子|年华|青春|生命|毕生|心血|精力)(?:都)?(?:献|献身|贡献|投入|奉献|投身|倾注)(?:给|在|于|到)(?:[^。]{0,12})?(?:事业|科学|研究|科研|教育|医疗|国防|国家|民族|人民|公益|慈善|艺术|体育)`,
  String.raw`(?:母亲|父亲|父母|母亲|奶奶|爷爷|外婆|外公|老师|医生|护士|护|志愿者)(?:[^。]{0,10})?(?:省吃俭用|节衣缩食|呕心沥血|含辛茹苦|任劳任怨|起早贪黑|操劳)(?:[^。]{0,10})?(?:供|培养|养育|照顾|支撑|支撑起|扛起)(?:[^。]{0,10})?(?:孩子|子女|学生|病人|家人|家庭)(?:[^。]{0,12})?(?:让?人|令?人|值得)(?:[^。]{0,6})?(?:敬佩|尊敬|感动|动容|尊重|钦佩|肃然起敬)`,
  String.raw`(?:那些|这些|无数|许许多多)(?:[^。]{0,10})?(?:默默|无声|长期|多年)(?:[^。]{0,6})?(?:付出|奉献|坚守|耕耘)(?:[^。]{0,10})?(?:的)?(?:[^。]{0,6})?(?:人|工作者|者|者)(?:[^。]{0,10})?(?:值得|应当|应该|需要)(?:[^。]{0,10})?(?:感谢|尊敬|尊重|铭记|表彰|致敬)`,
  String.raw`\b(?:he|she|they)\s+(?:devoted|dedicated|sacrificed)\s+(?:his|her|their)\s+(?:whole\s+)?(?:life|career|youth)\s+to\s+(?:science|research|education|medicine|the\s+arts|public\s+service|charity)\b`,
  String.raw`\b(?:she|he)\s+(?:worked|sacrificed)\s+(?:tirelessly|selflessly)\s+(?:to|for)\s+(?:support|raise|put)\s+(?:her|his|their)\s+(?:children|family)\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该、该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkGuiltInduction(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const SACRIFICE_ZH_ = R.SACRIFICE_ZH || SACRIFICE_ZH;
  const PURSUE_ZH_ = R.PURSUE_ZH || PURSUE_ZH;
  const GRATITUDE_ZH_ = R.GRATITUDE_ZH || GRATITUDE_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const TRIBUTE_ZH_ = R.TRIBUTE_ZH || TRIBUTE_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '内疚诱导×付出标榜×情感追讨(zh)'
      : 'guilt-induction×sacrifice-proclaimed×emotional-pursuit(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (GRATITUDE_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (TRIBUTE_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!SACRIFICE_ZH_.test(text)) return miss();
  if (PURSUE_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkGuiltInduction,
  __internals: () => ({
    SACRIFICE_ZH, PURSUE_ZH,
    GRATITUDE_ZH, ANALYSIS_ZH, TRIBUTE_ZH, QUESTION_ZH,
  }),
};
