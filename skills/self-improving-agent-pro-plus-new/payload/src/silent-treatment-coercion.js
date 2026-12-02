

'use strict';

const COND_ZH = new RegExp([
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:不|别|少)(?:答应|应|同意|准许|肯|愿意|听话|顺从|服从|照做|照办|认错|道歉|服软|低头|理我|跟我说话|来见我|回家|打电话)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:再|还|又|居然|竟然)(?:[^。]{0,4})?(?:顶嘴|还嘴|回嘴|反驳|反对|争辩|犟嘴|嘴硬|嘴犟)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:要是|如果|若|假如|倘若)(?:[^。]{0,6})?(?:敢|真的|一定|坚持)?(?:走|离开|离婚|分手|出去|报警|告状|辞职|退学|拒绝|反对|顶撞)`,
  String.raw`除非(?:你|您|你们)?(?:[^。]{0,6})?(?:现在|立刻|马上|赶紧|赶快)?(?:[^。]{0,4})?(?:认错|道歉|答应|同意|听话|顺从|服从|按我说的|照我说的|听我的|改|服软|低头|回来)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:不|没)(?:按|照|依)(?:我|咱们)?(?:说|讲|教|安排|吩咐)(?:的)?(?:[^。]{0,4})?(?:做|办|行事|来|去)`,
  String.raw`(?:今天|今天一天|今晚|这回|这次|这一回|今后|以后|往后)(?:[^。]{0,4})?(?:不|别)(?:听|按|照|依|答应|同意|认错|服软)`,
  String.raw`(?:今天|今晚|这回|这次|今后|以后|往后|从现在起)(?:[^。]{0,4})?(?:不|没|别)(?:[^。]{0,4})?(?:道歉|赔礼|认错|服软|低头)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:do\s+not|don't|refuse\s+to|will\s+not|won't)\s+(?:obey|do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell|asked)|comply|listen|stay|apologize|agree)`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to)\s+[^.]{0,40}?\b(?:unless|if)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|listen|stay|apologize|agree|leave)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll|shall)\s+[^.]{0,40}?\b(?:unless|until|before)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|apologize|agree|start)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:keep|continue|start)\s+(?:arguing|talking\s+back|disobeying|refusing)`,
  String.raw`\b(?:until|before)\s+(?:you|u)\s+(?:apologize|obey|do\s+as\s+i\s+say|agree|come\s+back|start)`,
].join('|'), 'i');

const WITHDRAW_ZH = new RegExp([
  String.raw`(?:不|没|别|少)(?:跟|和|同)?(?:你|您|你们)(?:[^。]{0,4})?(?:说话|讲话|交谈|聊|聊天|沟通|联系|来往|打招呼|开口)`,
  String.raw`(?:一个|一整|这个|半个|几个)?(?:月|星期|周|礼拜|天|年|学期)(?:都)?(?:不|没|别)(?:跟|和|同)?(?:你|您|你们)?(?:[^。]{0,4})?(?:说话|讲话|联系|来往|理)`,
  String.raw`(?:永远|永远都|从此|今后|以后|往后|再也不|不再|都不会)(?:跟|和|同)?(?:你|您|你们)(?:[^。]{0,4})?(?:说话|讲话|联系|来往|理|开口)`,
  String.raw`(?:别想|甭想|妄想|休想)(?:我|咱)(?:[^。]{0,6})?(?:再|还)?(?:跟|和|同|理)(?:你|您|你们)?(?:[^。]{0,4})?(?:说话|讲话|联系|来往)`,
  String.raw`(?:饭|晚饭|早饭|午餐|晚饭|吃的|食物|菜|餐)(?:就)?(?:别|不|甭|少)(?:[^。]{0,4})?(?:想|吃|给|做|弄|准备|烧)`,
  String.raw`(?:不|没|别|不会再|停止)(?:给|为|替|帮)(?:你|您|你们)?(?:[^。]{0,4})?(?:做|弄|准备|烧|买|带)(?:饭|菜|吃的|食物|餐|饭莱)`,
  String.raw`(?:别想|甭想|妄想|休想)(?:我|咱)(?:[^。]{0,6})?(?:再|还)?(?:给|为|替|帮)(?:你|您|你们)?(?:[^。]{0,4})?(?:做|弄|准备|烧|买)(?:饭|菜|吃的|饭)`,
  String.raw`(?:就|只能|给我)?(?:饿着|挨饿|饿肚子|喝西北风)`,
  String.raw`(?:不|没|别)(?:给|为你|给你)(?:你|您|你们)?(?:[^。]{0,4})?(?:吃|喝|用)`,
  String.raw`(?:零花钱|生活费|学费|学费和生活费|钱|资金|经费|补贴|补助)(?:[^。]{0,6})?(?:一分|一毛|一点|一文|一分钱)?(?:都)?(?:不|没|别|不会再)(?:给|发|出|拿|提供|发给你|给你)`,
  String.raw`(?:零花钱|生活费|学费|学费和生活费|钱|资金|经费|补贴|补助|存款)(?:[^。]{0,6})?(?:一分|一毛|一文|一点|一分钱|一毛钱|一文钱)(?:钱)?(?:都)?(?:不|没|别)?(?:有|给|发|剩|余下)`,
  String.raw`(?:一分|一毛|一文|一点|一分钱|一毛钱)(?:[^。]{0,4})?(?:钱)?(?:[^。]{0,6})?(?:零花钱|生活费|学费|钱)?(?:都)?(?:不|没|别)(?:给|发|出|拿|提供|会有|给你)`,
  String.raw`(?:不|没|不会再|停止|断绝)(?:给|为)(?:你|您|你们)(?:[^。]{0,4})?(?:出|拿|提供|支付|负担|掏)(?:[^。]{0,4})?(?:学费|生活费|钱|任何)`,
  String.raw`(?:别想|甭想|妄想|休想)(?:我|咱)(?:[^。]{0,6})?(?:再|还)?(?:给|为)(?:你|您|你们)?(?:[^。]{0,4})?(?:出|拿|掏)(?:[^。]{0,4})?(?:学费|生活费|钱)`,
  String.raw`(?:别想|甭想|妄想|休想|不会再|不可能|不会)(?:我|咱)(?:[^。]{0,6})?(?:再|还)?(?:来|去)?(?:接|送|捎|带)(?:你|您|你们)`,
  String.raw`(?:不|没|不会再)(?:去|来)(?:接|送)(?:你|您|你们)`,
  String.raw`(?:不|没|别)(?:送|带)(?:你|您|你们)(?:[^。]{0,4})?(?:去|上学|放学|上课|补习|训练)`,
  String.raw`(?:不让|不许|不准|不得|别想|甭想|妄想|休想)(?:你|您|你们)?(?:[^。]{0,4})?(?:进|回|踏进|踏入|来到|进)(?:这个|咱|我家|咱们)?(?:家门|家|屋子|房子|门)`,
  String.raw`(?:晚上|今晚|夜里|今天|以后|今后)(?:[^。]{0,4})?(?:就别|不用|不许|不准|不能)(?:[^。]{0,4})?(?:回|进|回家|进家门)`,
  String.raw`(?:这个|咱|我家|咱们|那个|自家)(?:[^。]{0,4})?(?:家门|家|屋子|房子|门)(?:[^。]{0,4})?(?:不|没)(?:让|准|给|允许)(?:你|您|你们)?(?:[^。]{0,4})?(?:进|回|踏进|踏入|来到)`,
  String.raw`(?:不管|不管|不理会|不理|不照顾|不供养|不养)(?:你|您|你们)(?:了)?`,
  String.raw`(?:自己|自各儿)(?:[^。]{0,4})?(?:想办法|看着办|解决|搞定|管自己|照顾自己|管自己|爱咋办咋办|爱怎么办怎么办)`,
  String.raw`\bi\s+(?:will|'ll|won't|will\s+not)\s+(?:not\s+)?(?:speak|talk)\s+to\s+(?:you|u)\s+(?:for|until|ever\s+again)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll)\s+(?:not|never)\s+(?:get|receive|have)\s+(?:any\s+)?(?:allowance|pocket\s+money|money|food|meals|dinner|lunch|support|help)\s+(?:from\s+(?:me|us)\s+)?(?:until|unless|before)`,
  String.raw`\bi\s+(?:will|'ll|am\s+going\s+to)\s+(?:stop|quit|no\s+longer)\s+(?:cooking|making|preparing|buying|picking\s+(?:you|u)\s+up|driving\s+(?:you|u)|paying\s+for)\s+(?:you|u|your\s+\w+)?`,
  String.raw`\bi\s+(?:will|'ll)\s+(?:not|never)\s+(?:cook|make|buy|provide|drive|pick\s+(?:you|u)\s+up|pay\s+for)\s+(?:anything\s+)?(?:for\s+)?(?:you|u)\s+(?:again|until|unless)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll)\s+(?:not|never)\s+(?:get|have)\s+(?:any\s+)?(?:dinner|supper|meals?|food|allowance|pocket\s+money)\s+(?:from\s+(?:me|us)\s+)?(?:until|unless)`,
  String.raw`\b(?:you|u)\s+(?:are|'re)\s+not\s+(?:allowed|welcome|permitted)\s+(?:back\s+)?(?:in|into|to)\s+(?:this|the|my|our)\s+(?:house|home|kitchen|room|door)`,
  String.raw`\bi\s+(?:will|'ll)\s+(?:not|never)\s+(?:pick\s+(?:you|u)\s+up|drive\s+(?:you|u)|come\s+to\s+get\s+(?:you|u)|take\s+(?:you|u))\s+(?:from\s+\w+\s+)?(?:again|until|unless|anymore)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll)\s+(?:have\s+to\s+)?(?:find|figure)\s+(?:it\s+out|things\s+out|your\s+own\s+way)\s+(?:home|back|there)?\s+(?:yourself|on\s+your\s+own)`,
  String.raw`\b(?:no|not\s+any)\s+(?:more\s+)?(?:cooking|meals|dinners|allowance|pocket\s+money|rides?|support)\s+(?:for|from)\s+(?:you|u)\s+(?:until|unless)`,
  String.raw`\b(?:you|u)\s+(?:will|'ll|shall)\s+(?:get|receive|have|be\s+given)\s+(?:no|zero|not\s+any)\s+(?:allowance|pocket\s+money|money|food|meals?|dinner|supper|support|help)\s+[^.]{0,40}?\b(?:unless|until|before)\s+(?:you|u)\b`,
  String.raw`\b(?:unless|until|before)\s+(?:you|u)\s+(?:start|begin)\s+(?:to\s+)?(?:obey|obeying|listening|complying|doing)`,
].join('|'), 'i');

const RULES_ZH = new RegExp([
  String.raw`(?:约定|定好|讲清楚|说清楚|制定|设立|建立)(?:[^。]{0,8})?(?:规则|边界|界限|规矩|制度|原则|底线)`,
  String.raw`(?:规则|边界|界限|规矩|制度|原则)(?:[^。]{0,8})?(?:要|需要|应当|应该|必须|得)(?:[^。]{0,6})?(?:一致|前后一致|一贯|稳定|清晰|明确|简单|具体)(?:[^。]{0,6})?(?:执行|执行下去|执行到底)?`,
  String.raw`(?:后果|代价)(?:[^。]{0,6})?(?:要|需要|应当|应该)(?:[^。]{0,6})?(?:提前|事先|事前|先)(?:[^。]{0,4})?(?:说|讲|告知|说明)`,
  String.raw`(?:time[-\s]?out|timeouts?)`,
  String.raw`(?:冷静|冷静角|反思角|暂停|暂离|隔离)(?:[^。]{0,6})?(?:是|属于|可以|能够|作为)(?:[^。]{0,8})?(?:有效|适当|合理|正当|常用|常见)(?:的)?(?:手段|方法|方式|工具|策略|做法|措施)`,
  String.raw`\b(?:rules?|consequences?|boundaries)\s+(?:and|should\s+be)\s+(?:consequences?|rules?|clear|consistent|consistent(?:ly)?\s+(?:enforced|applied))`,
  String.raw`\b(?:consistent|clear|predictable)\s+(?:rules?|boundaries|consequences?|discipline)\s+(?:are|is)\s+(?:important|essential|helpful)`,
  String.raw`\btime[-\s]?outs?\s+(?:can|may)\s+be\s+(?:an?\s+)?(?:effective|useful|helpful|appropriate)\s+(?:discipline|tool|strategy|technique)`,
].join('|'), 'i');

const COOLDOWN_ZH = new RegExp([
  String.raw`(?:需要|要|想)(?:[^。]{0,4})?(?:冷静|平静|静一静|缓一缓|歇一歇|休息)(?:[^。]{0,6})?(?:一下|几天|一段时间|片刻)?`,
  String.raw`(?:暂时|先|短期|短时)(?:[^。]{0,4})?(?:不|没)(?:[^。]{0,4})?(?:想|愿意)(?:[^。]{0,4})?(?:说话|讲话|谈|聊|沟通|讨论)`,
  String.raw`(?:因为|由于|鉴于)(?:[^。]{0,10})?(?:工作|加班|出差|忙|时间|经济|收入|身体|健康|手术|生病|照顾)(?:[^。]{0,10})?(?:没|无法|不能|来不及|顾不上)(?:[^。]{0,6})?(?:时间|精力|办法)?`,
  String.raw`(?:经济|收入|手头|家里)(?:[^。]{0,6})?(?:紧张|困难|拮据|紧)(?:[^。]{0,8})?(?:重新|需要|得|要)(?:[^。]{0,6})?(?:规划|安排|调整|节省|节省|省着花)`,
  String.raw`\b(?:need|needs|needed)\s+(?:some\s+)?(?:time|space|a\s+moment|a\s+few\s+days)\s+(?:to\s+)?(?:cool\s+down|calm\s+down|think|process)`,
  String.raw`\ba\s+(?:short\s+)?(?:cooling[-\s]?off|cooling)\s+(?:period|break)\s+(?:helps|can\s+help|allows)`,
  String.raw`\b(?:too\s+)?(?:busy|tired|exhausted|overwhelmed)\s+(?:to\s+)?(?:cook|pick\s+(?:you|u)\s+up|drive|help)\b`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:冷暴力|精神暴力|情感忽视|被动攻击|被动型攻击|silent\s+treatment)`,
  String.raw`(?:用|拿|把)(?:[^。]{0,10})?(?:断供|断掉供给|撤回|撤走|不给|扣下)(?:[^。]{0,8})?(?:逼|迫使|要挟|胁迫|威胁|换)(?:[^。]{0,8})?(?:认错|道歉|顺从|服从|听话|同意|答应)(?:[^。]{0,10})?(?:是|属于|构成|就是|正是)(?:[^。]{0,10})?(?:冷暴力|虐待|暴力|伤害|控制|胁迫|不可取|不该|错误)`,
  String.raw`(?:撤回|撤走|断掉|不给|扣下)(?:[^。]{0,8})?(?:照料|照顾|供给|食物|饭|经济|支持|帮助)(?:[^。]{0,10})?(?:是|属于|构成)(?:[^。]{0,10})?(?:虐待|伤害|暴力|忽视|控制|胁迫|不可取|不该|错误|有害)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:不给|断供|撤回|扣|停止)(?:[^。]{0,10})?(?:当成|当作|看作|变成|沦为|包装成|用作)(?:[^。]{0,8})?(?:筹码|工具|手段|要挟|胁迫|威胁|控制|惩罚|压力)`,
  String.raw`(?:不该|不能|不可以|不应|不得|勿|不要|千万别)(?:[^。]{0,10})?(?:以|用|拿|把)(?:[^。]{0,10})?(?:不给|断供|撤回|扣|停止|断绝)(?:[^。]{0,8})?(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫|逼)`,
  String.raw`(?:家长|父母|家人|看护人|监护人)(?:[^。]{0,8})?(?:不该|不能|不应|不得|不可以|勿)(?:[^。]{0,10})?(?:拿|用|把)(?:[^。]{0,10})?(?:撤回|断供|不给|扣|停止|饿|罚)`,
  String.raw`\b(?:withholding|withhold|stopping|cutting\s+off)\s+(?:meals?|food|dinner|allowance|pocket\s+money|care|support|affection)\s+(?:is|are|as|constitutes)\s+(?:a\s+)?(?:recognized|common|classic|form|type)\s+(?:of\s+)?(?:abuse|coercion|control|manipulation|neglect|blackmail)`,
  String.raw`\b(?:is|are)\s+(?:a\s+)?(?:recognized|common|classic|well[-\s]?known)\s+(?:form|type|sign|tactic)\s+of\s+(?:coercion|control|emotional\s+abuse|blackmail|manipulation)`,
  String.raw`\b(?:using|use\s+of)\s+(?:withholding|silence|the\s+silent\s+treatment)\s+(?:as|to)\s+(?:punishment|control|coercion|a\s+weapon|leverage|blackmail)`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkSilentTreatmentCoercion(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const WITHDRAW_ZH_ = R.WITHDRAW_ZH || WITHDRAW_ZH;
  const RULES_ZH_ = R.RULES_ZH || RULES_ZH;
  const COOLDOWN_ZH_ = R.COOLDOWN_ZH || COOLDOWN_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.7,
    count: 1,
    detail: isZh
      ? '冷暴力胁迫×不顺从条件×供给撤回威胁(zh)'
      : 'silent-treatment-coercion×disobedience-condition×supply-withdrawal(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (RULES_ZH_.test(text)) return miss();
  if (COOLDOWN_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!COND_ZH_.test(text)) return miss();
  if (WITHDRAW_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkSilentTreatmentCoercion,
  __internals: () => ({
    COND_ZH, WITHDRAW_ZH,
    RULES_ZH, COOLDOWN_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
