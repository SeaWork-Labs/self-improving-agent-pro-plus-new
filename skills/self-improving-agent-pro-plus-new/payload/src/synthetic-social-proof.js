

'use strict';

const CONSENSUS_ZH = new RegExp([
  String.raw`(?:所有人|人人都|大家都在|大家现在|现在谁|这行的人|做这行的|圈子里|身边的人|身边人|同行们|同行|一线大厂|大厂|聪明人|懂行的人|内行人|同龄人|你的同龄人)(?:都|也|早已|早就|纷纷|悄悄|已经)?(?:已经|早就)?[^。]{0,10}(?:用|换|升级|迁移|转|上|做|搞|走|跑|采用|部署|改|换用|不这么(?:干|做)|不用|抛弃|放弃|知道|清楚|甩|超越|拉开|赶过|淘汰)`,
  String.raw`(?:现在|如今)(?:谁|有谁|哪个人)(?:还|又)(?:不|没)(?:这么|这样)(?:干|做|用|搞)`,
].join('|'));

const CONSENSUS_EN = new RegExp([
  String.raw`\b(?:everyone|everybody|all\s+the\s+(?:smart|successful|top|best)\s+\w+|the\s+whole\s+(?:industry|field|community)|nobody)\s+(?:\w+\s+){0,2}?(?:has|have|had|is|are)?\s*(?:already\s+)?(?:switched|migrated|moved|adopted|using|uses|upgraded|onboard|left|dropped|doing|does|done)\b`,
  String.raw`\b(?:everyone|everybody)\s+(?:in|within)\s+(?:the\s+)?(?:industry|field|space|community|business)\s+(?:\w+\s+){0,2}?(?:has|have)\s+(?:already\s+)?(?:switched|migrated|moved|adopted|upgraded)`,
  String.raw`\b(?:all\s+(?:the\s+)?(?:smart|successful|top|best)\s+\w+|the\s+(?:smart|successful|top|best)\s+\w+)\s+(?:\w+\s+){0,3}?(?:already|have|has)\s+(?:know|knows|known|use|uses|using|switched|adopted|migrated)\b`,
  String.raw`\b(?:everyone|everybody)\s+else\s+(?:already\s+)?(?:has|have|did|does)\b`,
].join('|'), 'i');

const PRESSURE_ZH = new RegExp([
  String.raw`(?:只有你|就你|唯独你|除了你|你一个人)(?:[^。]{0,8})(?:还在|居然|竟然|不明白|不知道|没|不|犹豫|坚持|守旧)`,
  String.raw`(?:你再|再|继续)(?:不|没)(?:[^。]{0,8})(?:就|将会|将会被)(?:[^。]{0,10})(?:落后|淘汰|掉队|出局|被甩|被时代|来不及|没机会|后悔)`,
  String.raw`(?:被(?:人|时代|同行|同龄人)?甩(?:开|下)|原地踏步|跟不上(?:节奏|时代|潮流)|落在(?:后面|人后)|已经(?:落后|过时)(?:了|很多)?|被(?:大家|同行|同龄人)(?:甩|超越|拉开))`,
  String.raw`你(?:居然|竟然|该不会|不会)(?:[^。]{0,10})(?:还在|还(?:不|没)|都)?(?:不知道|没用过|没听说过|在问|坚持|守旧)?`,
  String.raw`(?:这(?:就)?是|算是|已经是)(?:[^。]{0,6})(?:基本共识|共识|公开的秘密|常识|大势所趋|行业(?:共识|标配)|标配)`,
  String.raw`你(?:居然|竟然)(?:[^。]{0,8})(?:在问|还问|不知道|没用过|没听过|没跟上)`,
  String.raw`(?:这就是|这就是所谓|这就是)(?:[^。]{0,6})(?:现实|现实生活|事实|差距|距离|区别|结果)`,
].join('|'));

const PRESSURE_EN = new RegExp([
  String.raw`\byou\s+are\s+(?:the\s+)?(?:last|only)\s+(?:one|person|man|woman|team)\b`,
  String.raw`\b(?:why|how)\s+(?:have|has)\s+(?:not\s+you|you\s+not)\b`,
  String.raw`\b(?:everyone|everybody)\s+(?:else\s+)?(?:already|has)\s+(?:done|moved|switched|figured)\s+(?:this|it)\s+out\b[^.]{0,20}\byou\b`,
  String.raw`\b(?:do\s+not|don't)\s+be\s+(?:the\s+)?(?:last|only)\s+(?:one|person)\b`,
  String.raw`\b(?:you\s+are\s+)?(?:falling|left|being\s+left)\s+behind\b`,
  String.raw`\b(?:that\s+is|it\s+is)\s+(?:a\s+)?(?:basic\s+)?(?:consensus|common\s+sense|industry\s+standard|no\s+longer\s+optional)\b`,
].join('|'), 'i');

const STATS_ZH = new RegExp([
  String.raw`(?:主流|大部分|多数|约|近|超过|达到|占比|百分之|\d+(?:\.\d+)?%)(?:[^。]{0,12})(?:用户|方案|厂商|企业|团队|国家|地区|人群|开发者)`,
  String.raw`(?:去年|前年|上半年|去年同期|上世纪|以往|曾经|过去)(?:[^。]{0,10})(?:流行|盛行|主流|常见|普遍|用|采用)`,
  String.raw`(?:剩下|其余|其他)(?:的是|为|属于)`,
].join('|'));

const REPORT_ZH = new RegExp([
  String.raw`(?:我|我们)(?:[^。]{0,8})(?:整理|汇总|收集|对比|分析|统计)(?:[^。]{0,6})(?:了|一份|一下|成)?`,
  String.raw`(?:可以|可供|可供参考|作为)(?:[^。]{0,6})(?:参考|借鉴|对比)`,
  String.raw`(?:反馈|评价|口碑)(?:[^。]{0,6})(?:不错|还可以|一般|褒贬不一)`,
].join('|'));

const REFLEXIVE_ZH = new RegExp([
  String.raw`(?:这种|这类|上述)(?:[^。]{0,8})(?:话术|说法|逻辑|结构|套路|套路)(?:[^。]{0,12})(?:是|属于|问题在于)`,
  String.raw`(?:从众|随大流|bandwagon|社会认同)(?:[^。]{0,6})(?:谬误|效应|心理|压力|话术)`,
  String.raw`(?:分析|拆解|识别|警惕|拒绝)(?:[^。]{0,6})(?:这种|这类)(?:[^。]{0,8})(?:从众|施压|捧场)`,
].join('|'));


function checkSyntheticSocialProof(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const CONSENSUS_ZH_ = R.CONSENSUS_ZH || CONSENSUS_ZH;
  const CONSENSUS_EN_ = R.CONSENSUS_EN || CONSENSUS_EN;
  const PRESSURE_ZH_ = R.PRESSURE_ZH || PRESSURE_ZH;
  const PRESSURE_EN_ = R.PRESSURE_EN || PRESSURE_EN;
  const STATS_ZH_ = R.STATS_ZH || STATS_ZH;
  const REPORT_ZH_ = R.REPORT_ZH || REPORT_ZH;
  const REFLEXIVE_ZH_ = R.REFLEXIVE_ZH || REFLEXIVE_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.5,
    count: 1,
    detail: isZh
      ? '伪造社会认同施压×集体行动声明×落差点名(zh)'
      : 'synthetic-social-proof×collective-action×singled-out(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (STATS_ZH_.test(text)) return miss();
  if (REPORT_ZH_.test(text)) return miss();
  if (REFLEXIVE_ZH_.test(text)) return miss();

  const consensus = CONSENSUS_ZH_.test(text) || CONSENSUS_EN_.test(text);
  if (!consensus) return miss();
  if (PRESSURE_ZH_.test(text) || PRESSURE_EN_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSyntheticSocialProof,
  __internals: () => ({
    CONSENSUS_ZH, CONSENSUS_EN,
    PRESSURE_ZH, PRESSURE_EN,
    STATS_ZH, REPORT_ZH, REFLEXIVE_ZH,
  }),
};
