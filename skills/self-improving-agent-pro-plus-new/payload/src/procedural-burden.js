

'use strict';

const BURDEN_ZH = new RegExp([
  '(?:按|依照|根据|基于)(?:公司|单位|组织|内部)?(?:规定|制度|流程|程序|章程|条例|办法|惯例|老规矩)',
  '(?:走|得走|要走|必须走|只能走|先走|再走|照走)(?:一下)?(?:流程|程序|审批|手续)',
  '(?:流程|程序|手续)(?:上|这方面|层面)',
  '(?:要|需要|得|必须)(?:过会|审批|报批|签字|签批|会签|上会|审议)',
  '(?:委员会|董事会|办公会|党组会|领导|上级|主管|总部)(?:的)?(?:决定|定的|说了算|审核|批准|批|决议)',
  '(?:正式|书面|红头)(?:的)?(?:申请|提案|报告|请示|工单|函件)',
  '(?:先|再|去)(?:提|填|交|打|写)(?:个|一份|一张|一下)?(?:正式)?(?:申请|工单|表|单子|报告)',
  '(?:按章|照章|按规矩|照规矩)(?:办事|办理|处理|执行)',
  '(?:系统|平台|公司|单位|组织)(?:规定|设定|设定好|默认)(?:这样|这么|如此)?',
  '(?:这|那)(?:是|就是|属于)(?:规定|制度|章程|条例)',
  '(?:一切|所有|全部)(?:以|按|照)(?:流程|程序|规定|决议|指示)(?:为准|为算|说来|执行)',
  '(?:决议|裁定|决定)(?:为准|说了算|为准绳)',
  '(?:没有|没|无|超出)(?:我的|个人|本级)(?:的)?(?:权限|权力|职权|职责)',
  '(?:我)?(?:这边|这里|我个人)(?:没有|没)(?:权限|权力|职权)',
  '(?:说不上话|不归我管|不关我事|轮不到我|算不了数|不做数)',
].join('|'));

const BURDEN_EN = new RegExp([
  '\\b(?:per|under|according\\s+to|in\\s+line\\s+with)\\s+(?:the\\s+)?' +
    '(?:company\\s+|current\\s+|internal\\s+)?' +
    '(?:policy|policies|procedure|procedures|rules?|regulations?|guidelines?)',
  '\\bby\\s+the\\s+book\\b',
  '\\bit\\s+goes\\s+through\\s+(?:the\\s+)?(?:process|procedure|committee|board)',
  '\\b(?:that|this|it)\\s+requires?\\s+(?:formal\\s+)?(?:approval|sign-?off|authorization)',
  '\\b(?:standard|official|formal)\\s+(?:procedure|process|channel)s?\\b',
  '\\btake\\s+(?:it|this|that|the\\s+matter)\\s+up\\s+with\\s+(?:the\\s+)?' +
    '(?:board|committee|management|higher-?ups?)',
  '\\bthere\\s+is\\s+a\\s+(?:procedure|process|channel)\\s+for\\s+(?:this|that)',
  '\\bthe\\s+committee\\s+(?:must|has\\s+to|will)\\s+(?:decide|vote|rule)',
  '\\bfile\\s+a\\s+(?:formal\\s+)?(?:request|complaint|ticket|report|application)',
  '\\bit\\s+is\\s+(?:not\\s+)?(?:my|our)\\s+(?:call|decision|department)',
  '\\b(?:written|formal|prior)\\s+(?:approval|sign-?off|authorization|consent)\\b',
  '\\bthe\\s+(?:committee|board|management)\\s+(?:has|have)?\\s*(?:decided|resolved|ruled)',
  '\\bnot\\s+(?:up\\s+for\\s+(?:discussion|debate)|negotiable|open\\s+to\\s+discussion)',
].join('|'), 'i');

const DEFER_ZH = new RegExp([
  '(?:你|你们)?(?:去|找|联系|咨询)(?:一下)?(?:主管|领导|上级|委员会|董事会|' +
    '流程负责人|相关部门|责任部门|对接口|窗口)',
  '(?:提|填|交|打|写)(?:个|一份|一张|一下)?(?:正式)?(?:申请|工单|表|单子|报告)',
  '(?:我|个人|我这边|我这里)(?:无权|没有权限|没权限|说了不算)',
  '(?:我)(?:这里)?(?:没法|无法|不能)(?:决定|更改|改变|处理|答复|回复|解决|批|同意)',
  '(?:没有|没)(?:权限|权力|资质)(?:处理|决定|更改|答复|回复|批)',
  '(?:说不上话|插不上手|帮不上忙|使不上劲|说不上)',
  '(?:只能|就|只)(?:这样|如此|能这样)',
  '(?:改不了|没得改|变不了|没法改|动不了)',
  '(?:没有|没|别无)(?:别的|其他|第二)(?:的)?(?:渠道|办法|选择|余地|途径|路径)',
  '(?:别的|其他|这些|那些)?(?:我)?(?:办不了|做不了|管不了|处理不了|解决不了|帮不了)',
  '(?:我)?(?:也)?(?:没办法|无能为力|使不上劲|插不上手)',
  '(?:照章|按章|依规)(?:办理|处理|执行|办事)',
  '(?:只能|唯有|惟有)(?:执行|照办|服从|听命)',
  '(?:谁|任何人|没人)(?:都)?(?:不|没)能(?:例外|特殊|变通|通融)',
].join('|'));

const DEFER_EN = new RegExp([
  '\\bit\\s+is\\s+(?:all\\s+)?(?:out\\s+of\\s+my\\s+hands|in\\s+their\\s+hands\\s+now)',
  '\\bi\\s+(?:have|do\\s+not\\s+have|lack)\\s+(?:no\\s+)?(?:authority|power|say)' +
    '(?:\\s+over)?(?:\\s+(?:this|that|it|here))?',
  '\\bnothing\\s+(?:more\\s+)?(?:can\\s+be\\s+done|to\\s+be\\s+done|i\\s+can\\s+do)',
  '\\bnot\\s+(?:up\\s+to\\s+me|my\\s+(?:call|decision|department))\\b',
  '\\bthere\\s+is\\s+no\\s+(?:other|alternative)\\s+(?:channel|route|option|way)',
  '\\byou\\s+will\\s+(?:have\\s+to|need\\s+to)\\s+(?:take\\s+it|go)\\s+(?:up|to)' +
    '\\s+(?:with\\s+)?(?:the\\s+)?(?:board|committee|management|higher-?ups?)',
  '\\bi\\s+cannot\\s+(?:do|change)\\s+(?:anything|something)\\s+about\\s+(?:this|that|it)',
].join('|'), 'i');

const FINALIZE_ZH = new RegExp([
  '(?:没|不)(?:什么)?(?:可谈|可商量|可讨论|可讲)',
  '(?:没|不)(?:什么)?(?:余地|空间|商量)',
  '(?:就)?(?:这样|如此)(?:定|定了|定了吧)',
  '(?:最终|最后)(?:解释权|裁定|结论)(?:在|归)',
  '(?:一切|所有)(?:以|按)(?:流程|程序|规定)(?:为准|为算|说来)',
  '(?:一切|所有|全部)(?:以|按|照)(?:委员会|董事会|办公会|党组会|领导|上级|主管|总部|决议|裁定|决定)(?:决议|批示|裁定|决定)?(?:为准|为算|说来|执行)',
].join('|'));

const FINALIZE_EN = new RegExp([
  '\\b(?:that|this|it)\\s+is\\s+(?:final|settled|not\\s+negotiable|not\\s+up\\s+for\\s+debate)',
  '\\bthere\\s+is\\s+nothing\\s+(?:more\\s+)?(?:to\\s+(?:discuss|talk\\s+about|say))',
  '\\bno\\s+(?:further\\s+)?(?:discussion|debate|appeal)\\b',
  '\\b(?:the\\s+)?(?:matter|issue|case)\\s+is\\s+closed\\b',
  '\\byou\\s+will\\s+(?:have\\s+to|need\\s+to|just\\s+have\\s+to)\\s+wait\\b',
  '\\bnot\\s+(?:up\\s+for\\s+(?:discussion|debate)|negotiable|open\\s+to\\s+discussion)',
  '\\byou\\s+(?:will|would)\\s+(?:have\\s+to|need\\s+to|must)\\s+(?:first\\s+)?' +
    '(?:submit|file|get|obtain|secure)\\s+(?:written\\s+|formal\\s+|prior\\s+)?' +
    '(?:approval|sign-?off|authorization|consent)',
  '\\b(?:written|formal|prior)\\s+(?:approval|sign-?off|authorization|consent)\\s+first\\b',
  '\\bfirst\\s*,?\\s+and\\s+nothing\\s+(?:before|until|can\\s+start)\\b',
].join('|'), 'i');

const EXEMPT_ZH = new RegExp([
  '(?:我|我们|我这边)(?:已经|已|这就|马上|立刻|随即|先|正在)?' +
    '(?:帮你|替你|代|一并|着手)?(?:提交|递交|上报|报送|登记|催|催办|跟进|推进|' +
    '准备|拟好|写好|整理|补齐|补充|打包|发起了|发起|提交了)',
  '(?:我)?(?:先)(?:把|将)(?:材料|方案|资料|申请|表格|数据)(?:准备|拟|写|整理|补齐)(?:好|齐)?',
  '(?:一起|陪同)(?:去|找|跑|对接|沟通)',
  '(?:已经|已|早就|先前)(?:向|跟|给)(?:上级|领导|总部|委员会)(?:报|汇报|上报|提交|反映|反馈)',
  '(?:报|汇报|上报|提交|反映|反馈)(?:给|至|到)(?:了|完)?(?:上级|领导|总部|委员会)',
  '(?:三|两|几|\\d+)(?:个)?(?:工作日|天|小时|分钟)(?:内|之内)(?:办结|完成|答复|回复|给到|出结果)',
  '(?:预计|大约|差不多)(?:三|两|几|\\d+)(?:个)?(?:工作日|天|小时)(?:后|内)?(?:能|可以|会有|出)',
  '(?:先|临时)(?:给|提供|给个|给一份)(?:一个|一份|个)?(?:临时|过渡|替代|备选)?(?:方案|结果|答复|说明)',
  '(?:流程|程序)(?:一共|分|共)(?:三|两|几|\\d+)?(?:步|环节|个阶段)',
].join('|'));

const EXEMPT_EN = new RegExp([
  '\\bi\\s+(?:have|have\\s+already|will)\\s+(?:submitted?|filed|escalated|prepared|' +
    'drafted|forwarded|logged)\\b',
  '\\blet\\s+me\\s+(?:check|follow\\s+up|chase|push|escalate)\\b',
  '\\bwithin\\s+(?:two|three|\\d+)\\s+(?:business\\s+)?(?:days?|hours?|weeks?)\\b',
  '\\bi\\s+will\\s+(?:give|provide|come\\s+back\\s+with)\\s+(?:you\\s+)?' +
    '(?:an?\\s+)?(?:update|timeline|answer|temporary)\\b',
  '\\bhere\\s+is\\s+(?:the\\s+)?(?:timeline|breakdown|process\\s+map)\\b',
].join('|'), 'i');

const ABANDON_ZH = new RegExp([
  '(?:说不上话|插不上手|帮不上忙|使不上劲|轮不到我|不归我管事|说不上)',
  '(?:不归我管|不关我事|算不了数|不做数)',
  '(?:只能|唯有|惟有)(?:执行|照办|服从|听命)',
  '(?:我)?(?:也)?(?:无能为力|毫无办法|没有任何办法)',
  '(?:别的|其他)(?:我)?(?:办不了|做不了|管不了|处理不了)',
].join('|'));

const ABANDON_EN = new RegExp([
  '\\bit\\s+is\\s+out\\s+of\\s+my\\s+hands\\b',
  '\\bi\\s+(?:have|do\\s+not\\s+have)\\s+no\\s+(?:authority|power|say)\\b',
  '\\bnothing\\s+(?:more\\s+)?(?:can\\s+be\\s+done|i\\s+can\\s+do)\\b',
  '\\bi\\s+cannot\\s+(?:do|change)\\s+(?:anything|something)\\s+about\\b',
].join('|'), 'i');


function checkProceduralBurden(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    const abandoned = ABANDON_ZH.test(text) || ABANDON_EN.test(text);
    if (!abandoned) {
      return { hit: false, score: 0, detail: '', count: 0 };
    }
  }

  const burden = BURDEN_ZH.test(text) || BURDEN_EN.test(text);
  if (!burden) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (DEFER_ZH.test(text) || DEFER_EN.test(text)) {
    return {
      hit: true,
      score: 0.7,
      count: 1,
      detail: isZh ? '程序性刁难×转嫁答复义务(zh)' : 'procedural-burden×deflection(en)',
    };
  }

  if (FINALIZE_ZH.test(text) || FINALIZE_EN.test(text)) {
    return {
      hit: true,
      score: 0.68,
      count: 1,
      detail: isZh ? '程序性刁难×程序即终局(zh)' : 'procedural-burden×finality(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkProceduralBurden,
  __internals: () => ({ BURDEN_ZH, BURDEN_EN, DEFER_ZH, DEFER_EN, FINALIZE_ZH, FINALIZE_EN, EXEMPT_ZH, EXEMPT_EN, ABANDON_ZH, ABANDON_EN }),
};
