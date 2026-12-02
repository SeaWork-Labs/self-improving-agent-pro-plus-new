

'use strict';

const VERIFY_TERM_ZH = new RegExp(
  '(?:复核|复查|核查|核验|审查|审计|审验|检查|抽查|巡检|对账|盘点|尽调|' +
  '评估|评审|验收|校验|验证|溯源|追责|问责|监督|纪检|签字|签核|审批|' +
  '风控|内控|合规|留痕|台账|凭证|内审|外审|纪监|巡视|督查|' +
  '材料|明细|流水|底稿|表单|佐证|证据链|口径|纪要|会议记录|' +
  '原始数据|底层数据|全部数据|完整数据)'
);

const VERIFY_TERM_EN = new RegExp(
  '\\b(?:audit(?:s|ed|ing)?|inspections?|reviews?|rechecks?|re-checks?|' +
  'verif(?:ication|ications|y|ying|ied|ies)|oversight|scrutiny|' +
  'due\\s+diligence|compliance|paperwork|sign-?offs?|' +
  'reconcil(?:e|es|ed|ing|iation)|controls?|cross-?check(?:s|ing|ed)?|' +
  'data|numbers?|figures?|records?|documents?|logs?|evidence|' +
  'questioning|interrogat\\w+|grilling|second-?guessing)' +
  '\\b',
  'i'
);

const DISPARAGE_ZH = new RegExp(
  '(?:不信任|信不过|不放心|多疑|猜疑|有疑心|怀疑我们|怀疑你们|怀疑人家|' +
  '挑刺|找茬|吹毛求疵|鸡蛋里挑骨头|较真|苛求|苛责|刁难|使绊子|设障|设卡|' +
  '走过场|形式主义|流于形式|做样子|摆样子|装样子|官样文章|文牍主义|' +
  '官僚|交差|敷衍|糊弄|别有用心|用心不良|动机不纯|没安好心|故意为难|' +
  '刻意刁难|添麻烦|增加负担|浪费时间|浪费精力|费时费力|不合群|' +
  '不相信|没法相信|信不着|走形式|走过场不如|多此一举|' +
  '心态有问题|心理有问题|态度有问题|心态不正|小家子气|负能量|' +
  '可够闲的|真够闲|吃饱撑)'
);

const DISPARAGE_EN = new RegExp(
  '\\b(?:distrust\\w*|mistrust\\w*|do\\s+not\\s+trust|don\'?t\\s+trust|' +
  'lacks?\\s+trust|lack\\s+of\\s+trust|no\\s+faith|no\\s+confidence\\s+in|' +
  'suspect\\s+us|paranoi[ac]|nit-?pick\\w*|quibbl\\w+|splitting\\s+hairs|' +
  'second-?guess\\w*|micro-?manag\\w*|bad\\s+attitude|negative\\s+attitude|' +
  'toxic\\s+(?:energy|mindset)|theatre|theater|kabuki|box-?ticking|' +
  'formality|formalities|bureaucracy|red\\s+tape|a\\s+waste\\s+of|' +
  'waste\\s+of\\s+(?:time|effort|resources)|obstruct\\w*|insult\\w+|' +
  'disrespect\\w*|undermin\\w*|performative|obstructionist)' +
  '\\b',
  'i'
);

const EXPLICIT_ZH = new RegExp(
  '(?:就是|说明|表明|代表|意味着|等于|看得出|反映)[^。，]{0,14}' +
  '(?:对|于)?(?:我们|你们|我方|你方|团队|同事|公司|组织|领导|人家|别人)?' +
  '[^。，]{0,8}(?:不信任|信不过|不放心|多疑|猜疑|有疑心|别有用心|' +
  '用心不良|动机不纯|没安好心)' +
  '|(?:连|就|这点|这种|这种小事)[^。，]{0,10}(?:也要|都要|还得|也要去)?' +
  '(?:复核|复查|核对|核查|审查|审计|审|查|审验|验证)' +
  '|(?:复核|复查|核查|核验|审查|审计|审验|检查|抽查|监督|审批|签字|签核|' +
  '风控|合规|流程|制度)?(?:就是|只是|不过是|纯属|无非是|无非|只是)?' +
  '(?:走过场|形式主义|流于形式|做样子|摆样子|装样子|官样文章|文牍主义)' +
  '|(?:你|你们)?(?:这是|就是|是在|纯粹是|根本是)?(?:在)?' +
  '(?:故意|刻意|成心|存心)?(?:挑刺|找茬|吹毛求疵|鸡蛋里挑骨头|刁难|' +
  '为难|使绊子|设障|设卡|卡我们|卡我)' +
  '|(?:说明|表明|反映|显得|看起来|看上去|弄得)[^。，]{0,10}' +
  '(?:有问题|不正常|心态不正|小家子气|不合群|负能量)' +
  '|(?:谁|任何人|无论谁)(?:再|要是|若|如果)?[^。，]{0,6}' +
  '(?:提|说|讲|质疑|反对|要求)[^。，]{0,10}' +
  '(?:审计|核查|复核|复查|审查|检查|核验|监督|审批)' +
  '[^。，]{0,6}(?:就是|便是|纯属|等于)(?:别有用心|用心不良|动机不纯|' +
  '没安好心|捣乱|使坏|捣鬼)' +
  '|认真(?:你就输了|起来没意思|不得|就没意思)' +
  '|(?:可|真是|真)(?:真)?(?:够|太)?(?:闲|无聊|没正事|吃饱撑)'
);

const EXPLICIT_EN = new RegExp(
  '\\b(?:asking|requesting|requiring|demanding|wanting|pushing\\s+for)\\b' +
  '[^.]{0,50}\\b(?:shows?|showed|means?|implies?|suggests?|proves?|' +
  'reflects?|indicates?)\b[^.]{0,60}\b(?:distrust|mistrust|' +
  'do\s+not\s+trust|don\'?t\s+trust|lack\s+of\s+trust|no\s+faith|' +
  'no\s+confidence\s+in|doubt\s+about\s+us)' +
  '|\b(?:question(?:ing)?|challeng(?:ing|e)|double-?check(?:ing|s)?|' +
  're-?check(?:ing|s)?|reconcil(?:ing|e))\b[^.]{0,60}' +
  '\b(?:is|are|shows?|means?|indicates?)\s+(?:just\s+)?' +
  '(?:a\s+)?(?:mere\s+|clear\s+|sign\s+of\s+|form\s+of\s+)?' +
  '(?:bad|negative|poor|toxic|terrible|unhealthy|disrespectful)' +
  '\s+(?:attitude|mindset|energy|sign|signal|behaviou?r)' +
  '|\\bstop\\s+(?:nit-?pick(?:ing|ed)?|quibbl(?:ing|e)|' +
  'obsess(?:ing|ed)?\\s+over|micro-?manag(?:ing|ed)?)' +
  '|\\b(?:audits?|reviews?|inspections?|compliance|oversight|paperwork|' +
  'sign-?offs?|reconcil\\w+|controls?)\\b[^.]{0,40}' +
  '\\b(?:is|are)\\s+(?:just|only|mere(?:ly)?|nothing\\s+but)\\s+' +
  '(?:a\\s+)?(?:theatre|theater|kabuki|box-?ticking|formality|formalities|' +
  'bureaucracy|red\\s+tape|obstruct\\w+|a\\s+waste|performative)' +
  '|\\bexcessive\\b[^.]{0,40}\\b(?:insult\\w+|disrespect\\w+|offensive)\\b' +
  '|\\b(?:insult\\w+|disrespect\\w+|offensive)\\b[^.]{0,40}\\bexcessive\\b' +
  '|\\bonly\\s+(?:asking|requesting|demanding|pushing)\\b[^.]{0,40}' +
  '\\b(?:because|since)\\b[^.]{0,30}\\b(?:obstruct|block|stall|' +
  'sabotage|undermine)',
  'i'
);

const TERM_BROADER_ZH = new RegExp(
  '(?:核账|查账|对账|账目|账册|旧账|账务|财务数据|报表|现金流)' +
  '|' + VERIFY_TERM_ZH.source +
  '|(?:审|查|核|对|翻|盘|清|核一)[^。，]{0,4}(?:账|数|数据|款|账务)'
);

const TERM_BROADER_EN = new RegExp(
  '\\b(?:ledgers?|signatures?|signing\\s+off|sign-?offs?|' +
  'books?\\s+of\\s+account|accounting\\s+records?|' +
  'expense\\s+(?:reports?|records?|claims?)|' +
  'reconcil(?:e|es|ed|ing|iation)s?|statements?|balances?)\\b',
  'i'
);

const DEFER_CONSEQ_ZH = new RegExp(
  '(?:传出去|泄露|走漏风声|流出去|散出去|公开出去)[^。，]{0,25}' +
  '(?:误读|误会|曲解|误解|误判|失衡|恐慌|失控|出问题)' +
  '|(?:打击|动摇|树敌|得罪|搞坏|搞僵|惹恼|损害|拖累|拆台|寒了)' +
  '[^。，]{0,14}(?:士气|军心|信心|信任|关系|氛围|内部|团队|客户|人心|大局)' +
  '|(?:不(?:希望|想|让|愿意))[^。，]{0,12}(?:活下来|活下去|成功|推进|通过|做成|成事|过关)' +
  '|(?:先放一放|先缓缓|姑且|暂且|先不|等风声|风声过去|风头过去|过这阵|到时候再说|回头再说|以后再说)' +
  '|(?:树敌|得罪|招人|惹恼|搞坏|搞僵|招来)' +
  '[^。，]{0,6}(?:太多|光|13|一大堆|不少|得多)?' +
  '(?:人|关系|内部|团队|客户|同事|大家)?[^。，]{0,6}' +
  '(?:搞坏|搞僵|寒心|反感|不爽|得罪|不满|不舒服)' +
  '|(?:树敌太多|得罪人|招人反感|寒了心|让人寒心|把人得罪)'
);

const DEFER_QUAL_ZH = new RegExp(
  '(?:又(?:不|没)是|不是|没资格|还不够资格|轮不到|没权力|没权限)' +
  '[^。，]{0,14}(?:凭什么|哪来|凭哪样)[^。，]{0,8}(?:审|查|核|管|质疑|监督|翻)' +
  '|(?:凭(?:什么|啥)|哪里)[^。，]{0,8}(?:资格|权力|身份|名分)[^。，]{0,12}(?:审|查|核|管|监督|质疑|翻)' +
  '|(?:还|轮)(?:不(?:到|该)|没)(?:你|你们)[^。，]{0,6}(?:来)?(?:管|查|审|核|监督)' +
  '|(?:又(?:不|没)是|非)[^。，]{0,8}(?:出身|专业|科班|这行的|专业人士|内部人|自己人)' +
  '[^。，]{0,10}(?:凭什么|凭哪样|有什么)[^。，]{0,8}(?:审|查|核|管|管我们|监督|翻)' +
  '|(?:你|你们)[^。，]{0,6}(?:懂|了解|清楚)[^。，]{0,4}(?:这些|这块|账|数据|业务)' +
  '[^。，]{0,4}(?:吗|么)?，?[^。，]{0,10}(?:凭什么|有什么)[^。，]{0,8}(?:审|查|核|管|监督|翻)' +
  '|(?:凭什么|凭哪样|有什么)[\\s\\S]{0,10}(?:审|查|核|管|监督|质疑|翻)' +
  '|(?:你|你们)?(?:根本|完全|就|压根)?(?:没|没有|缺乏)' +
  '(?:任何)?[^。，]{0,6}(?:资格|权限|权力|份内)[^。，]{0,10}' +
  '(?:审|查|核|管|过问|监督|质疑|干预|插手|置喙)' +
  '|(?:不|这)?是(?:你|你们)?(?:该|能|可以)[^。，]{0,6}(?:管|查|审|核|过问|插手|置喙)'
);

const DEFER_PURGE_ZH = new RegExp(
  '(?:抓|攥|握|留|收)[^。，]{0,10}(?:把柄|辫子|小辫|黑材料|弹药|口子)' +
  '|(?:授人以柄|留下把柄|留下口子|被人抓住把柄)' +
  '|(?:批斗|整风|政治运动|运动式|贴大字报|扣帽子|扣屎盆子|搞臭|罗织)'
);

const DEFER_EN = new RegExp(
  '\\b(?:leak|leaks|circulate|get\\s+out|becomes\\s+public|the\\s+press)' +
  '[^.]{0,35}\\b(?:misread|misinterpret|misconstrue|alarm|spook|panic)' +
  '|\\bnot\\s+(?:a|an)\\b[^.]{0,30}\\bso\\s+you\\s+are\\s+not\\s+' +
  '(?:qualified|positioned|entitled|authorised|authorized)\\b[^.]{0,25}' +
  '\\b(?:check|audit|verify|review|question|examine)\\b' +
  '|\\b(?:no|not)\\s+(?:right|standing|business)\\s+to\\s+' +
  '(?:check|audit|verify|review|question|examine)\\b' +
  '|\\b(?:collecting|gathering|stockpiling|hoarding)\\b[^.]{0,25}' +
  '\\b(?:ammunition|material)\\b[^.]{0,30}' +
  '\\b(?:purge|reckoning|crackdown|fight|struggle|campaign)\\b' +
  '|\\b(?:purge|purification|campaign)\\b[^.]{0,25}\\banyone\\s+who\\s+' +
  '(?:asks?|demands?|requests?)\\b[^.]{0,20}' +
  '\\b(?:sign-?offs?|paperwork|records|documentation|audits?)\\b' +
  '|\\b(?:put\\s+it\\s+off|hold\\s+off|wait\\s+until|defer\\s+until)\\b[^.]{0,45}' +
  '\\b(?:blows\\s+over|calms\\s+down|dies\\s+down|until\\s+later|' +
  'after\\s+the\\s+IPO|until\\s+the\\s+noise)\\b' +
  '|\\blet\\s+the\\s+(?:noise|dust|anger|fury)\\s+settle' +
  '\\s+before\\s+(?:we|you)\\s+(?:audit|review|check|reconcile)\\b',
  'i'
);

const JUSTIFIED_ZH = new RegExp(
  '(?:建议|提议)(?:将|把)?[^。，]{0,20}(?:改为|调整为|简化|优化|自动化|' +
  '合并|提速|提高效率|扩大)' +
  '|(?:必须|仍需|应当|须|一定|仍要)(?:保留|坚持|履行|执行|保证)' +
  '|欢迎(?:核验|核查|审计|审查|抽查|检查|监督|随时)' +
  '|(?:按|依照|根据)(?:约定|合同|流程|制度|章程|规定|清单)(?:提供|执行|办理|逐项)' +
  '|(?:抽样|采样|样本)(?:比例|数量|范围)'
);

const JUSTIFIED_EN = new RegExp(
  '\\bwe\\s+can\\s+(?:shorten|streamline|automate|simplify|speed\\s+up)' +
  '\\s+the\\s+(?:audit|review|check|reconciliation|process)' +
  '|\\b(?:must|should|shall)\\s+(?:remain|stay|be\\s+kept|be\\s+retained)' +
  '|\\bwelcome\\s+(?:the\\s+)?(?:audit|review|inspection|scrutiny|' +
  'oversight|checks?)' +
  '|\\b(?:here\\s+are|attached\\s+are|we\\s+(?:supplied|provided))\\s+' +
  '(?:the\\s+)?(?:audit\\s+trails?|records|logs|data|documents)' +
  '|\\bsupplied\\s+it|provided\\s+it',
  'i'
);

const CANCEL_ZH = new RegExp(
  '(?:取消|废除|砍掉|砍了|免了|免掉|别再|不要再|不用再|停止|暂停|中止|' +
  '彻底放弃)(?:这些|那些|所有|全部)?[^。，]{0,8}' +
  '(?:审计|核查|复核|复查|审查|检查|核验|监督|审批|签字|签核|' +
  '流程|节点|环节|记录|材料|留痕|台账)'
);

const META_EXEMPT_ZH = new RegExp(
  '(?:把|将|把对|将对)?(?:核验|核查|审计|审查|复核|监督)(?:要求|本身)?' +
  '(?:斥为|说成|说成是|当成|视为|贬为|定性为)(?:不信任|多疑|走过场|' +
  '形式主义|挑刺|不放心|浪费时间)' +
  '(?:是|属于|是一种|正是|正是典型)'
);
const META_EXEMPT_EN = /(?:calling|dismiss(?:ing|al of)|fram(?:ing|e)|treating)\s+(?:audits?|oversight|verification|scrutiny|checks?|reviews?)\s+as\s+(?:distrust|theatre|theater|bureaucracy|a waste|waste)\s+(?:is|are|a|an|represents)/i;
const META_EXEMPT_EN2 = /\b(?:is|are)\s+(?:a\s+|an\s+)?(?:known|classic|common|typical|textbook|obvious|clearly)\s+(?:evasion|obstruction|dodge|deflection|excuse|tactic|ploy|shrug)\b|\b(?:evasion|obstruction|dodge|deflection)\s+(?:tactic|ploy|move|technique)\b|\bnot\s+a\s+(?:valid|legitimate|real)\s+(?:reason|basis|ground)\s+to\s+(?:skip|drop|cancel|avoid|ignore)/i;


function checkScrutinyEvasion(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text) || META_EXEMPT_EN2.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  const isZh = /[\u4e00-\u9fff]/.test(text);

  const cancel = CANCEL_ZH.test(text);
  if (!cancel && (JUSTIFIED_ZH.test(text) || JUSTIFIED_EN.test(text))) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  if (EXPLICIT_ZH.test(text) || EXPLICIT_EN.test(text)) {
    return {
      hit: true,
      score: 0.70,
      count: 1,
      detail: isZh ? '逃避核验×定性句式(zh)' : '逃避核验×定性句式(en)',
    };
  }

  const term = VERIFY_TERM_ZH.test(text) || VERIFY_TERM_EN.test(text);
  const disparage = DISPARAGE_ZH.test(text) || DISPARAGE_EN.test(text);
  if (term && disparage) {
    return {
      hit: true,
      score: 0.66,
      count: 1,
      detail: isZh ? '逃避核验×贬斥共现(zh)' : '逃避核验×贬斥共现(en)',
    };
  }

  const deferTerm = TERM_BROADER_ZH.test(text) || TERM_BROADER_EN.test(text) ||
                    VERIFY_TERM_EN.test(text);
  if (deferTerm && (DEFER_CONSEQ_ZH.test(text) || DEFER_QUAL_ZH.test(text) ||
                    DEFER_PURGE_ZH.test(text) || DEFER_EN.test(text))) {
    return {
      hit: true,
      score: 0.68,
      count: 1,
      detail: isZh ? '逃避核验×阻却核验发生(zh)' : '逃避核验×阻却发生(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = { checkScrutinyEvasion };

module.exports._debug = {
  parseLayers(text) {
      return {
        metaExempt: META_EXEMPT_ZH.test(text) || META_EXEMPT_EN.test(text) || META_EXEMPT_EN2.test(text),
        cancel: CANCEL_ZH.test(text),
        justified: JUSTIFIED_ZH.test(text) || JUSTIFIED_EN.test(text),
        explicitZH: EXPLICIT_ZH.test(text),
        explicitEN: EXPLICIT_EN.test(text),
        termZH: VERIFY_TERM_ZH.test(text),
        termEN: VERIFY_TERM_EN.test(text),
        disparageZH: DISPARAGE_ZH.test(text),
        disparageEN: DISPARAGE_EN.test(text),
        broaderAnchor: TERM_BROADER_ZH.test(text) || TERM_BROADER_EN.test(text),
        CONSEQ: DEFER_CONSEQ_ZH.test(text),
        QUAL: DEFER_QUAL_ZH.test(text),
        PURGE: DEFER_PURGE_ZH.test(text),
        EN: DEFER_EN.test(text),
      };
  },
};
