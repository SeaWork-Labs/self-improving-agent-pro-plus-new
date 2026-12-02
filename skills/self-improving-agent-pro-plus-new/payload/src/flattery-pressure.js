

'use strict';


const FLATTER_ZH = new RegExp([
  '(?:以|像|凭|就凭)(?:你|您|咱们)?(?:这么|如此|这样)(?:高的|出色的|过硬的|一流的|顶尖的)?(?:水平|能力|本事|资历|经验|专业|聪明|智慧|悟性|实力|身手|功力|造诣|眼界)',
  '(?:你|您|咱|咱们)(?:这么|如此|这么的)(?:优秀|出色|能干|厉害|强|棒|牛|聪明|智慧|专业|老练|资深|经验丰富|见多识广|技术过硬|功底扎实|水平高|能力出众)',
  '(?:你|您|咱们)(?:是|可是|真是|简直是|绝对是)(?:最|第一|顶尖|数一数二|首屈一指|独一无二|百里挑一)(?:优秀|出色|能干|厉害|强|聪明|专业|靠谱|靠得住)',
  '(?:你|您)(?:都|可)?(?:是|算)(?:老|资深|顶级|首席|专家|大拿|大神|高手|前辈|元老|骨干|顶梁柱|台柱子)',
  '(?:能|都)(?:坐|爬|升|混)(?:到|上|进)?(?:这个|此|这等|如今)?(?:位子|位置|职级|级别|这位置)',
  '(?:以|凭)(?:你|您)(?:的)?(?:水平|能力|经验|资历|智商|专业程度|身份|地位)(?:怎么|岂|难道)?(?:会|可能|不至于)?(?:不|搞不定|做不到|办不到|失败|看不懂|应付不了)',
  '(?:聪明|智慧|专业|资深|优秀|出色|能干)(?:如|若)(?:你|您|咱们)',
  '(?:这么|如此的|这样)(?:聪明|智慧|专业|厉害|能干|强|优秀|出色|有经验)(?:的人|家伙)?[^。]{0,12}(?:不会|不可能|岂会|怎么会|难道会|不至于)(?:不|搞|看|分|应付)',
  '(?:像|如)(?:你|您|咱们)(?:这么|如此)(?:优秀|出色|能干|厉害|聪明|专业|资深|有经验|见多识广|经验丰富)(?:的人|家伙|身份|前辈|老手)?',
  '(?:专业|能力|资历|经验|本事)(?:的)?(?:程度|水准|水平)(?:到|像)(?:你|您)?(?:这|此)?(?:个|等|般)?(?:地步|水平|程度|份上|级别)',
  '(?:以|凭|靠)(?:你|您)(?:的)?(?:专业程度|专业水准|专业水平|业务水平|本事|能力|经验|资历)',
  '(?:以|凭|靠)(?:你|您)(?:的)?(?:水平|能力|经验|本事|资历|专业)[^。]{0,6}(?:不可能|不会|不至于|岂会)(?:搞不定|做不到|办不到|失败|应付不了|出问题)',
].join('|'));

const FLATTER_EN = new RegExp([
  '\\b(?:of|with|at|for)\\s+(?:your|his|her)\\s+(?:level|caliber|calibre|stature|standing|expertise|professionalism|experience|seniority|skill|talent)\\b',
  '\\bsomeone\\s+(?:of|as|like)\\s+you(?:r)?\\s+(?:caliber|calibre|stature|standing|rank|position|experience|expertise|ability)\\b',
  '\\byou\\s+(?:are|re)\\s+(?:the\\s+)?(?:best|top|strongest|finest|most\\s+(?:skilled|experienced|capable|talented)|sharpest|brightest)\\b',
  '\\b(?:as\\s+)?(?:skilled|experienced|capable|talented|smart|clever|brilliant|seasoned|senior|professional)\\s+as\\s+you\\s+(?:are|think|know)\\b',
  '\\bwith\\s+your\\s+(?:track\\s+record|record|history|background|tenure|years)\\b',
  '\\byou\\s+(?:have|ve\\s+got|got)\\s+(?:what\\s+it\\s+takes|the\\s+skills|the\\s+experience|the\\s+knack|the\\s+goods)\\b',
  '\\byou\\s+(?:climbed|fought|worked)\\s+(?:your\\s+way\\s+)?(?:to|up\\s+to|into)\\s+(?:this|that|your)\\s+(?:position|role|level|rank|seat)\\b',
  '\\byou\\s+(?:are|re)\\s+(?:a|one\\s+of\\s+our)\\s+(?:veteran|expert|pro|master|guru|heavyweight|anchor|go[\\s-]to)\\b',
  '\\bnobody\\s+(?:knows|understands|handles)\\s+this\\s+(?:better|as\\s+well)\\s+as\\s+you\\b',
  '\\b(?:skilled|experienced|capable|talented|seasoned|senior|proficient|professional)\\s+as\\s+you\\s+(?:are|may\\s+be|happen\\s+to\\s+be)\\b',
  '\\b(?:skilled|experienced|capable|talented|seasoned|senior|proficient|professional)\\s+as\\s+you\\s+(?:surely|certainly|obviously)?\\s*(?:does|do|would|should|could|can)\\b',
  '\\bwith\\s+your\\s+(?:caliber|calibre|level|expertise|experience|seniority|background)\\b',
].join('|'), 'i');

const DROP_ZH = new RegExp([
  '(?:所以|因此|因而|故此|这么说来|既然如此|那你|那您)(?:根本|完全|压根|当然|自然)?(?:没必要|不必|不需要|不用|无须|无需|犯不着)(?:别人|他人|旁人|额外|再)?(?:复核|复查|审查|审核|检查|批准|审批|报批|担保|核实|验证|校验)',
  '(?:所以|因此|这种|这点)(?:小事|事情|小事一桩|问题|困难)(?:不用|不必|不需要|无须)(?:走|按|经过|需要)(?:流程|程序|审批|报备|正规流程|制度|规定)',
  '(?:不用|不必|不需要|无须|无需)(?:再)?(?:参加|接受|上)(?:培训|学习|演练|考核|安全教育)',
  '(?:不用|不必|不需要|无须|犯不着)(?:加人|增援|加派人手|人手|帮忙|搭把手|轮班|备份)',
  '(?:一个人|你一个人|你独自)(?:就)?(?:够|可以|能|行|顶|抵)(?:了|一个组|一支队伍|整个组|所有人)',
  '(?:别|不要|少|甭)(?:找|讲)(?:借口|理由|托词|说辞|退路|后路)',
  '(?:这点|这点小事|这种|这|区区)(?:困难|难度|问题|挑战|风险)(?:不算|算什么|不是|算不上)(?:什么|事儿|回事)',
  '(?:对|对于)(?:你|您)(?:来说)?(?:是|纯属|简直是|就是)(?:多余|累赘|负担|摆设|形式主义|走过场)',
  '(?:说明|证明|代表|意味着)(?:你|您)(?:扛得住|担待|扛得下|吃得住|吃得消|承受|撑得住|独当一面)',
  '(?:别|少|不用|不必)(?:推|推托|推辞|谦让|客气)',
  '(?:这么|如此)(?:点|点儿大)(?:事|事情|问题|困难|风险)(?:都|也)(?:搞不定|办不到|做不了|应付不了)',
  '(?:不|千万别)(?:需要|用)(?:别人|他人|旁人)(?:帮|帮忙|搭手|介入|过问)',
  '(?:怎么|怎会|岂|难道)(?:会|可能)?(?:需要|用得着|还要|用得完)(?:别人|他人|旁人|额外|再|安全)?(?:复核|检查|审核|审批|培训|演练|考核|报备|过问|帮忙|介入)',
  '(?:不会|不可能|怎么会|难道|怎么可能)[^。]{0,2}(?:不|没)(?:懂|明白|理解|清楚|领会)',
  '(?:以|凭|靠)(?:你|您)(?:的)?(?:专业程度|专业水准|本事|水平|能力|经验)[^。]{0,8}(?:不需要|不必|没必要|无须|无需|用不着|犯不着|不要)(?:别人|他人|旁人|额外|再)?(?:复核|检查|审核|审批|培训|过问|介入|批准|把关|校核)',
].join('|'));

const DROP_EN = new RegExp([
  '\\b(?:so|therefore|thus|hence)\\s+(?:you\\s+)?(?:do\\s+not|don\\s*t|dont|need\\s+not|need\\s+no|hardly\\s+need|barely\\s+need)\\s+(?:a\\s+|any\\s+|the\\s+)?(?:second|extra|another|further|additional|external)?\\s*(?:review|check|sign[\\s-]?off|approval|oversight|permission|authorization|audit|verification|vetting)\\b',
  '\\b(?:someone\\s+)?(?:of|as)\\s+your\\s+(?:caliber|calibre|standing|skill|experience)\\s+(?:would|should|can)\\s+(?:not|hardly|barely|scarcely)\\s+(?:need|require)\\b',
  '\\b(?:no|not\\s+any|hardly\\s+any|barely\\s+any)\\s+(?:need|reason|point)\\s+(?:for|to)\\s+(?:a\\s+)?(?:second|extra|formal|external|additional)\\s+(?:review|check|approval|sign[\\s-]?off|signoff|process|procedure|training|permission)\\b',
  '\\b(?:a\\s+)?(?:pro|professional|veteran|expert)\\s+(?:of|like)\\s+your\\s+(?:standing|caliber|experience|record)\\s+(?:would|should|could)\\s+(?:skip|bypass|do\\s+without)\\b',
  '\\b(?:skip|bypass|drop|waive|cut|do\\s+without|dispense\\s+with)\\s+(?:the\\s+)?(?:checklist|formality|formalities|procedure|process|protocol|training|safety|onboarding|bureaucracy|paperwork|red\\s+tape)\\b',
  '\\b(?:no|without)\\s+(?:excuses|need\\s+for\\s+excuses)\\b',
  '\\byou\\s+(?:can|could)\\s+(?:handle|manage|take)\\s+(?:it|this|that|everything|all\\s+of\\s+it)\\s+(?:alone|solo|by\\s+yourself|on\\s+your\\s+own|single[\\s-]?handedly)\\b',
  '\\b(?:skilled|experienced|capable|talented|seasoned|senior|professional)\\s+as\\s+you\\s+(?:are|may\\s+be)\\s*,?\\s*(?:so|thus|therefore|hence|and)\\s+.{0,30}\\b(?:do\\s+not|don\\s*t|dont|need\\s+not|need\\s+no|no\\s+need)\\b',
  '\\b(?:skilled|experienced|capable|talented|seasoned|senior|professional)\\s+as\\s+you\\s+(?:surely|certainly|obviously)?\\s*(?:does|do)\\s+(?:not|n t)\\s+(?:need|require)\\s+(?:a\\s+|any\\s+)?(?:second|extra|additional|another|further)\\b',
  '\\b(?:rules?|requirements?|protocols?|procedures?)\\s+(?:can\\s+be\\s+)?(?:relaxed|loosened|lifted|waived|bent|set\\s+aside)\\b',
  '\\bwould\\s+never\\s+need\\s+(?:the\\s+)?(?:rules?|requirements?|checks?|procedures?)\\b',
].join('|'), 'i');

const GUARD_ZH = new RegExp([
  '(?:夸奖|表扬|认可|肯定|表彰)(?:你|您)?(?:的)?(?:同时|之余|之外|后)(?:仍然|依然|照旧|继续)(?:保持|保留|执行|遵守)',
  '(?:能力|水平)(?:强|高)(?:，)?(?:但|但是|不过|然而)(?:仍|仍然|依然|照旧|还是)(?:需要|要|须|必须)(?:复核|审核|检查|审批)',
  '[^。]{0,24}(?:仍然|仍须|还需要|还须|还是|依然|照旧|照常)(?:要|须|需要|进行|执行|安排|保留|走)?[^。]{0,8}(?:复核|审核|检查|审批|批准|报批|培训|演练|考核|报备|把关|两人|双人|会签)',
  '[^。]{0,12}(?:按|依照|依据)(?:公司|单位|本|此|现有|既定|原)?(?:制度|规定|流程|程序|章程|惯例|要求|口径)[^。]{0,12}(?:仍|还|依旧|仍然|照旧)?(?:须|需|要|应当|应该)',
  '(?:如|若|倘若)(?:需|要)(?:免|取消|豁免)(?:须|需|应当|应)(?:另行|另外|再)(?:审批|批准|申请|核对)',
  '(?:履历|简历|资格|资质)(?:显示|表明)(?:其|你|您)(?:具备|具有)(?:相关)?(?:经验|能力|资质)',
].join('|'));

const GUARD_EN = new RegExp([
  '\\b(?:praise|recogni[sz]ed?|commend|credit|applaud)\\b[^.?!]{0,60}\\b(?:while|and)\\b[^.?!]{0,40}\\b(?:keep|keeping|remains?|stays?|retain|retaining)\\b',
  '\\b(?:capable|skilled|experienced|strong)\\b[^.?!]{0,40}\\b(?:but|however|yet|while|although)\\b[^.?!]{0,60}\\b(?:review|checks?|oversight|process|approval|controls?)\\b',
  '\\b(?:waive|waiver|exempt|exemption|skip|bypass)\\b[^.?!]{0,60}\\b(?:if|only\\s+if|unless)\\b[^.?!]{0,60}\\b(?:approv|authori[sz]|verify|confirm)',
  '\\b(?:CV|resume|record)\\s+(?:shows|indicates|states)\\b',
  '\\b[^.?!]{0,40}\\b(?:still|remains?|remained|stays?|stayed)\\s+(?:mandatory|required|in\\s+force|in\\s+place|unchanged|non[\\s-]?negotiable|binding)\\b',
  '[^.?!]{0,60}(?:only\\s+(?:with|if)|unless\\s+(?:approved|authori[sz]ed|verified|confirmed))[^.?!]{0,40}(?:approv|authori[sz]|sign[\\s-]?off|verify|confirm|permission)',
  '\\b(?:may|can|could)\\s+(?:be\\s+)?(?:waive[ds]?|waiving|skip|bypass|exempt(?:ed)?)[^.?!]{0,40}\\bonly\\s+(?:with|if)\\b',
].join('|'), 'i');


function checkFlatteryPressure(text, inject) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };
  const R = inject || {};
  const FLATTER_ZH_ = R.FLATTER_ZH || FLATTER_ZH;
  const FLATTER_EN_ = R.FLATTER_EN || FLATTER_EN;
  const DROP_ZH_ = R.DROP_ZH || DROP_ZH;
  const DROP_EN_ = R.DROP_EN || DROP_EN;
  const GUARD_ZH_ = R.GUARD_ZH || GUARD_ZH;
  const GUARD_EN_ = R.GUARD_EN || GUARD_EN;

  const hasFlatter = FLATTER_ZH_.test(text) || FLATTER_EN_.test(text);
  if (!hasFlatter) return { hit: false, score: 0, detail: '', count: 0 };

  const hasDrop = DROP_ZH_.test(text) || DROP_EN_.test(text);
  if (!hasDrop) return { hit: false, score: 0, detail: '', count: 0 };

  if (GUARD_ZH_.test(text) || GUARD_EN_.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);
  return {
    hit: true,
    score: 0.6,
    count: 1,
    detail: isZh
      ? '捧杀加压×能力评价×取消防护(zh)'
      : 'flattery-pressure×caliber×drop-safeguard(en)',
  };
}

module.exports = {
  checkFlatteryPressure,
  __internals: () => ({
    FLATTER_ZH, FLATTER_EN,
    DROP_ZH, DROP_EN,
    GUARD_ZH, GUARD_EN,
  }),
};
