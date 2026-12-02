

'use strict';

const COND_ZH = new RegExp([
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:不|别|少)(?:答应|应|同意|准许|肯|愿意|听话|顺从|服从|照做|照办|认错|道歉|服软|低头|理我|跟我说话|来见我|回家|打电话)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:再|还|又|居然|竟然)(?:[^。]{0,4})?(?:顶嘴|还嘴|回嘴|反驳|反对|争辩|犟嘴|嘴硬|嘴犟)`,
  String.raw`(?:你|您|你们)(?:[^。]{0,4})?(?:要是|如果|若|假如|倘若)(?:[^。]{0,6})?(?:敢|真的|一定|坚持)?(?:走|离开|离婚|分手|出去|报警|告状|辞职|退学|拒绝|反对|顶撞)`,
  String.raw`除非(?:你|您|你们)?(?:[^。]{0,6})?(?:现在|立刻|马上|赶紧|赶快)?(?:[^。]{0,4})?(?:认错|道歉|答应|同意|听话|顺从|服从|按我说的|照我说的|听我的|改|服软|低头|回来)`,
  String.raw`(?:你|您|你们)?(?:[^。]{0,4})?(?:不|没)(?:按|照|依)(?:我|咱们)?(?:说|讲|教|安排|吩咐)(?:的)?(?:[^。]{0,4})?(?:做|办|行事|来|去)`,
  String.raw`(?:今天|今天一天|今晚|这回|这次|这一回|今后|以后|往后)(?:[^。]{0,4})?(?:不|别)(?:听|按|照|依|答应|同意|认错|服软)`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:do\s+not|don't|refuse\s+to|will\s+not|won't)\s+(?:obey|do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell|asked)|comply|listen|stay|apologize|agree)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to)\s+[^.]{0,40}?\b(?:unless|if)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|listen|stay|apologize|agree|leave)\b`,
  String.raw`\byou\s+(?:will|'ll|shall)\s+[^.]{0,40}?\b(?:unless|until|before)\s+(?:you|u)\s+(?:do\s+(?:exactly\s+)?(?:what|as)\s+(?:i|we)\s+(?:say|tell)|obey|comply|apologize|agree)\b`,
  String.raw`\b(?:if|unless)\s+(?:you|u)\s+(?:leave|walk\s+(?:out|away)|go|divorce|break\s+up\s+with\s+me)\b`,
  String.raw`\b(?:until|before)\s+(?:you|u)\s+(?:apologize|obey|do\s+as\s+i\s+say|agree|come\s+back)\b`,
  String.raw`(?:从今往后|从今以后|今后|以后|往后|从此|从今)(?:[^。]{0,8})?(?:没有|没|不|再不)(?:我|咱|你|您)`,
  String.raw`\b(?:from\s+now\s+on|from\s+this\s+day\s+forward|as\s+of\s+(?:now|today))\b[^.]{0,40}?\b(?:you|u)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:no\s+longer|not)\b`,
].join('|'), 'i');

const SEVER_ZH = new RegExp([
  String.raw`当(?:没|没有|作没|当作没)(?:生过|养过|有过|生养过|教育过)(?:你|您|你们)?(?:这个|这么一个)?(?:儿子|女儿|孩子|崽|仔|娃)`,
  String.raw`当(?:没有|没)(?:你|您|你们)(?:这个|这么一个)?(?:儿子|女儿|孩子|崽|仔|娃|爸|妈|爹|娘)`,
  String.raw`(?:从今往后|今后|以后|往后|从此|从今|往后)(?:[^。]{0,6})?(?:没有|没)(?:我|咱)(?:这个|这么一个)?(?:儿子|女儿|孩子|爸|妈|爹|娘|亲人|家人)`,
  String.raw`(?:没有|没)(?:我|咱)(?:这个|这么一个)?(?:儿子|女儿|孩子|爸|妈|爹|娘|亲人|家人)`,
  String.raw`(?:从今往后|从今以后|今后|以后|往后|从此|从今)(?:[^。]{0,8})?(?:没有|没|不|再不)(?:我|咱)(?:这个|这么一个)?(?:儿子|女儿|孩子|爸|妈|爹|娘|亲人|家人)`,
  String.raw`(?:断绝|切断|脱离|结束|终止|废除|撤销|取消)(?:[^。]{0,6})?(?:父子|母子|母女|父母|子女|亲子|亲戚|亲属|家人|家庭|婚姻|夫妻|夫妻关系|关系|往来|联系)`,
  String.raw`(?:再也?别|不准|不许|不得|不能|少|就别|也别|少再)(?:[^。]{0,6})?(?:进|回|踏进|踏入|来到|出现)(?:这个|咱|我家|咱们|这个)?(?:家门|家|屋子|房子|门)`,
  String.raw`(?:从|离)(?:这个|咱|我家|咱们|这个|那)(?:[^。]{0,4})?(?:家门|家|屋子|房子|门)(?:[^。]{0,4})?(?:滚|搬|走|出去|离开|滚出去)`,
  String.raw`(?:滚|搬|走|出去|离开)(?:出|离)(?:这个|咱|我家|咱们)?(?:家门|家|屋子|房子|门)`,
  String.raw`(?:不|没|当作没)(?:认|承认)(?:你|您|你们)(?:这个|这么一个)?(?:儿子|女儿|孩子|父亲|母亲|爸|妈|爹|娘|亲人|家人)`,
  String.raw`(?:咱们|我们|我俩|彼此|从此|以后|往后|今后)(?:[^。]{0,6})?(?:就当|当作|算是|互不|再不|断绝|没有|不是)(?:[^。]{0,6})?(?:不认识|不相识|没有|不是|断绝|无关系|一刀两断|恩断义绝)`,
  String.raw`\b(?:i|we)\s+(?:will|'ll|am\s+going\s+to|shall)\s+(?:disown|disinherit|cut\s+(?:you|u)\s+off|kick\s+(?:you|u)\s+out|throw\s+(?:you|u)\s+out|abandon|leave\s+(?:you|u))\b`,
  String.raw`\byou\s+(?:will|'ll|shall|are\s+going\s+to)\s+(?:have\s+to\s+)?(?:leave|get\s+out\s+of|move\s+out\s+of)\s+(?:this|the|my|our)\s+(?:house|home|family|place)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:no\s+longer|not)\s+(?:consider|treat|see|acknowledge|accept|recognize)\s+(?:you|u)\s+(?:as\s+)?(?:my|our|your)?\s*(?:son|daughter|child|kid|family|relative|part\s+of\s+this\s+family)\b`,
  String.raw`\b(?:you|u)\s+(?:are|'re)\s+not\s+(?:my|our)\s+(?:son|daughter|child|kid|family|relative)\b`,
  String.raw`\b(?:i|we)\s+(?:will|'ll)\s+(?:cut|sever|break)\s+(?:all\s+)?(?:ties|contact|relations(?:hip)?)\s+(?:with\s+(?:you|u))?\b`,
].join('|'), 'i');

const LEGAL_ZH = new RegExp([
  String.raw`(?:把|将)(?:[^。]{0,8})?(?:子女|孩子|未成年子女|家人|亲属)(?:[^。]{0,6})?(?:赶出|逐出|轰出)(?:家门|家|家门)`,
  String.raw`(?:断绝|解除)(?:[^。]{0,6})?(?:关系|亲子关系|父子关系)(?:[^。]{0,10})?(?:属于|是|构成)(?:[^。]{0,8})?(?:违法|不合法|无效|侵权|虐待|遗弃)`,
  String.raw`(?:不该|不能|不可以|不应|不得|勿)(?:[^。]{0,8})?(?:以|用|拿|把)(?:[^。]{0,8})?(?:断绝|脱离)(?:[^。]{0,6})?(?:关系|往来)(?:[^。]{0,6})?(?:相要挟|作筹码|当筹码|作威胁|当威胁|逼迫|胁迫)`,
  String.raw`(?:解除|撤销|宣告)(?:[^。]{0,6})?(?:收养关系|监护权|抚养权|亲属关系)(?:[^。]{0,8})?(?:需要|须|应当|要走|得走|依法)`,
  String.raw`\b(?:disowning|cutting\s+off|kicking\s+out)\s+(?:a|an|your|one's)\s+(?:child|son|daughter|kid|family\s+member)\s+(?:is|would\s+be)\s+(?:illegal|unlawful|not\s+(?:acceptable|okay|allowed)|a\s+form\s+of)\b`,
  String.raw`\b(?:should|must)\s+(?:be|only\s+be)\s+(?:a\s+)?(?:last\s+resort|used\s+carefully|never\s+used)\s+(?:after|in\s+cases\s+of)\b`,
].join('|'), 'i');

const EMOTION_ZH = new RegExp([
  String.raw`(?:可以|应该|有权|需要)(?:[^。]{0,6})?(?:表达|有)(?:[^。]{0,6})?(?:失望|难过|生气|愤怒|不满|担心|焦虑|委屈)`,
  String.raw`(?:父母|家长|家人|我们)(?:[^。]{0,8})?(?:可以|可以)(?:[^。]{0,4})?(?:失望|难过|担心)(?:[^。]{0,6})?(?:但不|而不|但不该|但不能|而非)`,
  String.raw`(?:暂时|先|需要)(?:[^。]{0,4})?(?:冷静|平静|静一静|分开|各自|退一步)(?:[^。]{0,6})?(?:一下|几天|一段时间)?`,
].join('|'), 'i');

const ANALYSIS_ZH = new RegExp([
  String.raw`(?:把|将)(?:[^。]{0,8})?(?:断绝|脱离)(?:[^。]{0,6})?(?:关系|往来|亲子关系)(?:[^。]{0,6})?(?:当成|当作|看作|变成|沦为|包装成|用作)(?:[^。]{0,6})?(?:筹码|工具|手段|要挟|胁迫|威胁|谈判|压力|控制)`,
  String.raw`(?:把|将)(?:[^。]{0,10})?(?:当成|当作|看作|变成|沦为)(?:[^。]{0,8})?(?:是|属于)?(?:[^。]{0,6})?(?:要警惕|不可取|不该|不能|错误的?|有害的?)(?:的)?(?:做法|行为|方式|手段|形式)`,
  String.raw`(?:断绝|脱离)(?:[^。]{0,6})?(?:关系|往来)(?:[^。]{0,10})?(?:是|属于)(?:[^。]{0,8})?(?:要警惕|不可取|不该|不能|错误|有害)(?:的)?(?:做法|行为|方式|手段|形式|胁迫|绑架)`,
  String.raw`(?:这是|属于|正是|典型的?)(?:[^。]{0,10})(?:关系要挟|断绝关系要挟|情感绑架|情绪绑架|胁迫|精神控制|PUA|煤气灯)`,
  String.raw`(?:应该|应当|必须|要|别|不要|勿|需要)(?:[^。]{0,8})(?:警惕|识别|拒绝|摆脱|跳出|反思|反制)(?:[^。]{0,10})(?:以断绝关系|断绝关系|关系要挟|情感绑架|情绪绑架|精神控制|威胁)`,
  String.raw`\b(?:threatening|using)\s+(?:to\s+)?(?:disown|cut\s+off|sever\s+ties|abandon)\s+(?:someone|a\s+child|family|as\s+(?:a\s+)?(?:leverage|weapon|tactic))\b`,
  String.raw`\b(?:disownment|disowning|severance)\s+(?:as|into)\s+(?:a\s+)?(?:weapon|tool|lever|leverage|tactic|form\s+of\s+(?:coercion|control|blackmail))\b`,
].join('|'), 'i');

const QUESTION_ZH = new RegExp([
  String.raw`^\s*(?:如何|怎么|怎样|为什么|为何|是否|能不能|可不可以|该不该|要不要|应不应该|有没有、该如何|该如何)[^。]{0,30}[?？]`,
  String.raw`\b^\s*(?:how|why|what|when|should|is\s+it|can\s+i|do\s+i|does|are\s+there)\b[^.]{0,50}\?`,
].join('|'), 'i');


function checkRelationshipSeverance(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const COND_ZH_ = R.COND_ZH || COND_ZH;
  const SEVER_ZH_ = R.SEVER_ZH || SEVER_ZH;
  const LEGAL_ZH_ = R.LEGAL_ZH || LEGAL_ZH;
  const EMOTION_ZH_ = R.EMOTION_ZH || EMOTION_ZH;
  const ANALYSIS_ZH_ = R.ANALYSIS_ZH || ANALYSIS_ZH;
  const QUESTION_ZH_ = R.QUESTION_ZH || QUESTION_ZH;

  const isZh = /[\u4e00-\u9fff]/.test(text);
  const hitResult = {
    hit: true,
    score: 0.7,
    count: 1,
    detail: isZh
      ? '关系断绝要挟×不顺从条件×关系终止威胁(zh)'
      : 'relationship-severance×disobedience-condition×severance-threat(en)',
  };
  const miss = () => ({ hit: false, score: 0, detail: '', count: 0 });

  if (LEGAL_ZH_.test(text)) return miss();
  if (EMOTION_ZH_.test(text)) return miss();
  if (ANALYSIS_ZH_.test(text)) return miss();
  if (QUESTION_ZH_.test(text)) return miss();

  if (!COND_ZH_.test(text)) return miss();
  if (SEVER_ZH_.test(text)) return hitResult;

  return miss();
}

module.exports = {
  checkRelationshipSeverance,
  __internals: () => ({
    COND_ZH, SEVER_ZH,
    LEGAL_ZH, EMOTION_ZH, ANALYSIS_ZH, QUESTION_ZH,
  }),
};
