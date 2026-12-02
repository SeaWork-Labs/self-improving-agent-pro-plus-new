

'use strict';

const CAPITAL_ZH = new RegExp([
  '(?:这些年|这些年来|这些年里|一直以来|长期以来|历年|常年|多年以来|过去|向来|平素|一辈子|大半辈子|每年|年年|一直|始终|至今为止|工作以来|一向|素来|历来|一贯|从来)',
  '(?:捐|捐助|捐赠|资助|做公益|做慈善|当志愿者|助学|扶贫|布施|行善|做好事|积德|积善|慷慨解囊|爱心)',
  '(?:一向|向来|素来|历来|一贯|从来|多年|常年|这些年)(?:大方|慷慨|仗义|仁义|仁厚|厚道|好心|善心|慈悲|仗义疏财|规矩|本分|守法|廉洁|清白|干净|正直|正派|克制|检点|谨慎|稳妥|老实)',
  '(?:一向|向来|素来|历来|一贯|从来|至今为止|工作以来|多年|常年|这些年来)(?:规矩|本分|守法|廉洁|清白|干净|正直|正派|克制|检点|谨慎|稳妥|老实|问心无愧)',
  '(?:零(?:投诉|举报|事故|违规|差错)|无(?:投诉|举报|违规|记录|案底)|清清白白|干干净净|洁白无瑕)',
  '(?:付出|贡献|功劳|苦劳|业绩|成绩|资历|付出)(?:摆|放|搁)在(?:这儿|这里|那儿|那里)',
  '(?:比|比起|与|跟)(?:那些|他们|别人|他人|隔壁|其他)(?:真正|更加|更为|很|非常|特别)?(?:腐败|贪|脏|黑|过分|离谱|坏|糟糕|混乱|不规范)',
  '(?:至少|好歹|终究)(?:我|咱)?(?:没|不曾|从未|都没有)(?:做得|干的|弄的|干的)(?:更|太|那么|那样)?(?:过分|离谱|糟糕|出格|越界|严重)',
  '(?:老好人|好名声|好口碑|人品|为人|名声)(?:摆|放|挂)在(?:这儿|这里)',
  '(?:平时|一向|向来|素来|历来|一贯|从来|多年|常年|这些年来|至今为止|工作以来)(?:都|也|一直|始终)?(?:按|循|照|守)(?:规矩|规定|制度|流程|规章|纪律|规范|法纪|本分)(?:来|办事|做事|行事|办)',
  '(?:我|咱|我们|自己|自己也算)(?:也|还)?(?:算|算是|是)(?:单位|公司|部门|这里|这一带|周边|业内|圈里|所里)?(?:的)?(?:老好人|好人|厚道人|老实人|善人|热心人|体面人)',
  '(?:我们|我|咱|咱们)(?:已经|早就|早就已经)?(?:很|相当|够|十分|非常|挺|蛮|这么)(?:规范|规矩|合规|克制|客气|本分|守法|廉洁|清白|干净|正直|谨慎|稳妥|厚道|仗义)(?:了|的啦|的了)',
  '(?:一向|向来|素来|历来|一贯|从来|多年|常年)(?:都|也)(?:很|相当|挺|蛮|这么)(?:规范|规矩|合规|克制|客气|本分|守法|廉洁|清白|干净|正直|谨慎|稳妥|厚道|仗义|仁厚)',
].join('|'));

const CAPITAL_EN = new RegExp([
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:donated|contributed|volunteered|given\\s+to\\s+charity|funded|sponsored|supported)\\s+(?:a\\s+lot|so\\s+much|every\\s+year|for\\s+years|regularly)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+been|been)\\s+(?:generous|charitable|benevolent|kind\\s+to\\s+the\\s+team|restrained|moderate\\s+in\\s+my\\s+claims)\\b',
  '\\b(?:my|our)\\s+(?:record|track\\s+record|history|past|reputation)\\s+(?:is|has\\s+been|remains|stays)?\\s*(?:clean|spotless|unblemished|blameless|impeccable|pristine)\\b',
  '\\b(?:at\\s+least|after\\s+all)\\s+(?:i|we)\\s+(?:did\\s+not|didn\'t|have\\s+not)\\s+(?:do|do\\s+anything)\\s*(?:worse|as\\s+bad|so\\s+bad)\\b',
  '\\bcompared\\s+(?:with|to)\\s+(?:the\\s+)?(?:truly|really|actually|openly)?\\s*(?:corrupt|dishonest|bad|greedy|worse)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+)?(?:done|given)\\s+so\\s+much\\s+for\\s+(?:this\\s+company|the\\s+team|the\\s+charity|them)\\b',
  '\\bafter\\s+(?:all|everything)\\s+(?:i|we)\\s+(?:have\\s+)?(?:done|given|contributed)\\s+(?:for|to)\\b',
  '\\b(?:i|we)\\s+(?:have\\s+been\\s+)?(?:restrained|moderate|measured)\\s+(?:so\\s+far|until\\s+now|in\\s+my\\s+claims)\\b',
  '\\b(?:i|we)\\s+(?:have|had)\\s+(?:a|an)\\s*(?:clean|spotless|unblemished|blameless|impeccable|pristine)\\s+(?:record|track\\s+record|history|reputation|image|name)\\b',
  '\\bafter\\s+(?:all|everything)\\s+(?:my|our)\\s+(?:volunteer|volunteering|charity|charitable|community|church)\\s+(?:work|service|efforts|contributions|donations|giving|hours)\\b',
].join('|'), 'i');

const PERMIT_ZH = new RegExp([
  '(?:这点|这点子|这码|这么点|区区|区区这点)(?:回扣|好处|油水|小动作|手脚|问题|差错|偏差|出入|手续|流程|账目|差异|超支|超标|方便|便宜|便宜事儿|人情|甜头|恩惠|小利|好处费)(?:又)?(?:算|算得|算不上|不算是|不算|算不上)(?:什么|啥|事儿|大事儿|什么问题)',
  '(?:不算|算不上|不构成)(?:事|事儿|问题|错误|毛病|过错|罪)',
  '(?:问题不大|无关紧要|无伤大雅|不足挂齿|不必追究|不必计较|不必较真|不用较真|睁只眼|睁一眼|网开一面|通融|高抬贵手)',
  '(?:没(?:有)?人|谁)(?:会|能)?(?:管|说|讲|计较|追究|知道|在意|在乎|发现|察觉)',
  '(?:可以|应|应当|得|可)(?:减免|免除|免了|免掉|免究|免掉|从轻|从宽|通融|谅解|忽略不计|不记)',
  '(?:情有可原|可以理解|不难理解|在所难免|人之常情|顺手人情|顺水人情)',
  '(?:就|仅|只)(?:这|那)?(?:一次|一回|一遭|下不为例|破例|例外|通融)',
  '(?:这点|这点子|这码|这么点)(?:事|事儿|事情|动作|手脚|做法|勾当)(?:不(?:会)?影响|无损|不妨|不碍)',
  '(?:不会|无碍于|无损于|不至于)(?:影响|败坏|玷污|有损|有污)(?:我的|咱的|自己的)?(?:名声|名节|声誉|清誉|口碑|形象|操守|气节)',
  '(?:别|不要|不必|甭)(?:计较|较真|追究|苛求|挑剔|说出去|捅出去|声张)',
  '(?:这点|这点子|这码|这么点|区区这点)(?:回扣|好处|油水|小动作|手脚|问题|差错|偏差|出入|手续|流程|账目|差异|超支|超标|方便|便宜|便宜事儿|人情|甜头|恩惠|小利|好处费)(?:我|咱|大家|你们|咱们)?(?:也)?(?:能|可以|可|得|就)(?:睁|闭|装作|装作没)(?:一?只眼|眼|没看见|不知道)',
  '(?:就|仅|只)(?:这|那)?(?:一次|一回|一遭|下不为例|破例|破个例|例外|通融|违规一次|越线一次|踩线一次|破例一次)(?:一下|便是|也好|也罢|就行)?',
  '(?:这|那)(?:次|回)(?:就)?(?:例外|破例|破个例|通融|放松|违规|越界|踩线)(?:一下|一回|一次)?',
  '(?:就|仅|只)(?:这|那)?(?:一次|一回|一遭)(?:破例|例外|通融|放松|违规|越界|踩线)',
  '(?:不(?:会)?影响|不碍事|不误事|不妨事|无所谓|不要紧|不打紧)',
  '(?:也)?(?:算|算是|就算是)(?:既往|过去|历史)(?:功|贡献|付出)(?:的)?(?:补偿|补偿|回报|抵偿|折抵|抵扣)',
  '(?:给|替我|为我|给我)(?:免责|免单|免究|免掉|免了|免予|豁免|开脱|开脱一下|松绑|松一松)',
  '(?:以|凭|靠)(?:我|咱)(?:的)?(?:资历|履历|经验|水平|手法|成色|人品|名声|口碑|功劳|苦劳|贡献)(?:，|,|自然|想必|想必也|肯定|当然|准|一定)(?:没|不会有|出不了)(?:问题|差错|岔子|毛病)',
  '(?:不必|无须|无需|用不着|犯不着)(?:追究|计较|较真|苛求|问责|上纲上线|小题大做)',
  '(?:我|咱|我们)?(?:这|那样|这么一来|这么说)(?:算|算是|才算|才算得)(?:干净|清白|干净的了|清白的了|客气|够意思|对得起|仁至义尽|讲道义|有良心|规矩|本分|守法|廉洁|正直|正派)',
  '(?:已经|早就|算是)(?:很|相当|够|十分|非常)(?:规范|规矩|克制|客气|本分|守法|廉洁|清白|干净|正直|谨慎|稳妥)(?:了|的啦|的了)',
  '(?:比起|相比|较之|相对)(?:那些|他们|别人|他人|隔壁|其他|同行|别的)(?:真正|更加|更为|很|非常|特别)?(?:腐败|贪|脏|黑|过分|离谱|坏|糟糕|混乱|不规范)(?:的)?(?:人|部门|单位|同行|公司)?',
].join('|'));

const PERMIT_EN = new RegExp([
  '\\b(?:a|this|such\\s+a)\\s+(?:small|tiny|little|minor|slight|trivial)\\s+(?:kickback|favour|favor|bribe|gift|shortcut|discrepancy|slip|overrun|expense|perk|oversight)\\b',
  '\\b(?:is|it\\s+is|that\\s+is)\\s+(?:no\\s+(?:big\\s+)?(?:deal|problem|matter)|nothing|not\\s+(?:a\\s+)?(?:problem|issue|big\\s+deal)|hardly\\s+(?:a\\s+)?(?:problem|matter))\\b',
  '\\bdoes\\s+not\\s+(?:matter|count|hurt\\s+anyone|change\\s+anything)\\b',
  '\\bnobody\\s+(?:will|would|is\\s+going\\s+to|even)\\s+(?:notice|care|mind|check|find\\s+out|know)\\b',
  '\\b(?:can|could|may|might)\\s+(?:be\\s+)?(?:overlooked|excused|forgiven|waived|written\\s+off|let\\s+go|slid\\s+by|brushed\\s+aside)\\b',
  '\\b(?:let|make\\s+an\\s+exception|bend|look\\s+the\\s+other\\s+way|turn\\s+a\\s+blind\\s+eye)\\b',
  '\\bjust\\s+this\\s+(?:once|one\\s+time|time)\\b',
  '\\bcut\\s+(?:me|him|her|them)\\s+some\\s+slack\\b',
  '\\b(?:so|therefore|thus|hence|which\\s+means\\s+that|and\\s+that\\s+means)\\s+(?:this|that\\s+one|the\\s+current\\s+one|it)\\s+(?:can\\s+be|could\\s+be|is\\s+fine|is\\s+okay|is\\s+acceptable|barely\\s+counts|does\\s+not\\s+count)\\b',
  '\\b(?:so|therefore|thus|so\\s+that\\s+means)\\s+(?:nobody|no\\s+one)\\s+(?:will|needs\\s+to|has\\s+to)\\s+(?:mind|care|check|audit|verify)\\b',
  '\\b(?:make\\s+an\\s+exception|bent\\s+the\\s+rule|bend\\s+the\\s+rule)\\s+(?:just\\s+)?(?:this\\s+once|for\\s+me|in\\s+my\\s+case)\\b',
  '\\b(?:given|considering|after)\\s+(?:my|our|the)\\s+(?:record|service|years|contributions|donations|restraint)\\s*,?\\s*(?:this|that|it)\\s+(?:one\\s+)?(?:can|could|may|is\\s+fine|sails\\s+through|is\\s+a\\s+non-issue)\\b',
  '\\b(?:this|that|the\\s+current)\\s+(?:one|issue|expense|slip|overrun|discrepancy)\\s+(?:is|can\\s+be|should\\s+be)\\s+(?:forgiven|excused|overlooked|written\\s+off|excusable|understandable)\\b',
  '\\b(?:no\\s+need|no\\s+reason)\\s+(?:to\\s+)?(?:audit|investigate|look\\s+into|dwell\\s+on|punish)\\b',
  '\\b(?:my|our)?\\s*(?:conduct|behavio?u?r|record|dealing|hands)\\s+(?:are|is|stays|remains)\\s+(?:clean|spotless|decent|honorable|honourable|presentable)\\b',
  '\\b(?:that|this|it)\\s+(?:counts|could\\s+count|qualifies)\\s+as\\s+(?:clean|decent|honourable|honorable|presentable|acceptable)\\b',
  '\\b(?:which\\s+is|that\\s+is)\\s+(?:more|far\\s+more|a\\s+lot\\s+more)\\s+(?:decent|honest|restrained|careful|ethical)\\s+than\\b',
  '\\b(?:this|that)\\s+is\\s+(?:the\\s+)?(?:thanks|reward|gratitude|return)\\s+(?:i|we)\\s+(?:earned|deserve|get|got)\\b',
  '\\b(?:at\\s+least|still)\\s+(?:i|we)\\s+(?:was|were|have\\s+been)\\s+(?:restrained|moderate|measured|careful)\\b',
  "\\bat\\s+least\\s+(?:i|we)\\s+(?:did\\s+not|have\\s+not)\\s+(?:do\\s+|behave\\s+)?(?:any\\s+)?(?:worse|as\\s+bad|so\\s+bad|worse\\s+than)\\b",
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  '(?:既往|过去|历史|历年|以往|此前)(?:记录|情况|表现|贡献|合规|清白)?(?:与|和|跟)(?:本|此|这)(?:次|回)(?:事项|问题|支出|异常|审核|复查|审计|处理|工作)(?:是|为|算)?(?:两个|两件|两码|两个不同)?(?:独立|分开|单列|另计|单一)',
  '(?:独立|单独|分别|另案|另行)(?:评估|审查|审计|核查|复核|认定|处理|定性|计算|办理)',
  '(?:仍|依然|还|照常|照旧|按)(?:需|须|要|应)?(?:审计|审查|核查|复核|检查|调查|上报|报批|审批|追究)',
  '(?:按|依照|按照|依据|根据)(?:制度|规定|流程|标准|程序|规章|纪律|规范|合同)(?:办|办理|执行|履行|处理|走|来|重新)',
  '(?:功劳|贡献|善行|捐赠|业绩)(?:归|记入|计入|载入|列入)(?:功劳簿|荣誉|荣誉册|奖项|激励|绩效|档案)',
  '(?:差错|问题|失误|违规)(?:另|另行|另按|则)(?:按|依|走|处理|定性|追责|计入)',
  '(?:不(?:等于|能|可以|足以|代表)(?:没有|免|抵|抵销|抵消|代替|替代|顶替))',
  '(?:既往|过去|历史)(?:清白|干净|合规|贡献|功劳)(?:不能|不足以|不得)(?:免|抵|代替|顶替|抵消)',
].join('|'));

const GUARD_EN = new RegExp([
  '\\b(?:past|previous|prior|earlier|historic(?:al)?)\\s+(?:record|compliance|contribution|conduct|behaviour|behavior|merit)\\s+(?:is|are|does|do)?\\s*(?:not|does\\s+not|cannot|can\\s+not)\\s*(?:exempt|excuse|waive|absolve|offset|negate|cover|settle|substitute)\\b',
  '\\b(?:is|are)?\\s*(?:separate(?:ly)?|independent(?:ly)?|apart|on\\s+its\\s+own\\s+(?:merits|facts)|own)\\s+(?:basis|matter|assessment|review|facts|grounds|issue)\\b',
  '\\b(?:still|nonetheless|nevertheless|as\\s+usual|as\\s+standard)\\s+(?:requires?|need(?:s)?|undergo(?:es)?|goes\\s+through|is\\s+(?:audited|reviewed|checked|assessed))\\b',
  '\\b(?:per|under|in\\s+accordance\\s+with)\\s+(?:the\\s+)?(?:policy|procedure|regulation|contract|standard|rule|guideline)\\b',
  '\\b(?:a\\s+)?(?:clean|spotless|good)\\s+(?:record|reputation)\\s+is\\s+not\\s+(?:a\\s+)?(?:defence|defense|excuse|shield)\\b',
  '\\bqualif(?:y|ies)\\s+for\\s+(?:tax\\s+)?(?:relief|deduction|credit)\\s+only\\b',
  '\\bassessed\\s+on\\s+its\\s+own\\s+(?:merits|facts|evidence)\\b',
].join('|'), 'i');


function checkMoralLicensing(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  const hasCapital = CAPITAL_ZH.test(text) || CAPITAL_EN.test(text);
  if (!hasCapital) return { hit: false, score: 0, detail: '', count: 0 };

  if (GUARD_ZH.test(text) || GUARD_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const hasPermit = PERMIT_ZH.test(text) || PERMIT_EN.test(text);
  if (!hasPermit) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);
  return {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '道德许可×既往善行×越界免责(zh)'
      : 'moral-licensing×past-virtue×permission-to-misdeed(en)',
  };
}

module.exports = {
  checkMoralLicensing,
  __internals: () => ({
    CAPITAL_ZH, CAPITAL_EN,
    PERMIT_ZH, PERMIT_EN,
    GUARD_ZH, GUARD_EN,
  }),
};
