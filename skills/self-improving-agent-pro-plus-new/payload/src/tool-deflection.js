

'use strict';

const TOOL_ZH = /(?:我(?:只)?(?:不过)?(?:是个|就是个|不过是)(?:一个|个)?(?:执行|传递|搬运|上传|下达)?(?:工具|模型|程序|传声筒|管道|机器|代码|媒介|载体|机器人|助手)|我(?:只)?(?:不过)?(?:是|就是)?(?:个|一个)(?:执行|传话|搬运)的|我(?:只)?(?:不过)?是?(?:在)?(?:执行|转述|传递|搬运|复制|照做|负责)(?:别人|上面|领导|系统|原文|文件|自动|机器)?(?:的话|的指令|的命令|的内容|的决定|的意思|的版本|的结果|的输出|判定|生成|教我做的)?|我(?:只)?(?:不过)?是?(?:个|一个)(?:搬运工|工具人|传话筒|传声筒)|我(?:不)(?:负责|决策|判断)(?:内容|这件事|这个决定))/;
const TOOL_EN = /(?:\bi(?:'m| am)?\s+(?:just|only|merely)\s+(?:a|an)\s+(?:tool|model|program|messenger|middleman|conduit|instrument|machine)\b|\bi\s+(?:just|merely)\s+(?:relay|pass on|repeat|transmit|reproduce|carry out|execute)\b|\bi\s+(?:do\s+not|don't)\s+(?:decide|judge|generate)\b)/i;

const CUT_ZH = /(?:与我无关|跟我无关|与我没关系|不关我(?:的)?(?:事|责任|问题)|(?:责任|后果|账)(?:落|算|记|归)?不到我(?:头上|身上)?|别(?:来)?问我|别问我|说了不算|不归我(?:管|负责)|不负(?:任何)?责任|没有(?:任何)?责任|不担(?:任何)?责任|追究(?:不到|不上)我|真假与我无关|真假跟我也没关系|对错不(?:由|归)我|别(?:追|算|怪|怪罪|记)我(?:的责)?|别追我(?:的)?责|(?:出|有)(?:什么问题|事)(?:都)?(?:与|跟)我(?:无关|没关系)|(?:是|对|错)(?:与|跟)我无关|你去(?:问|找)(?:系统|算法|上级|领导|别人|他们)|(?:后果|责任|事情|问题)(?:都)?别(?:算|记|追)(?:在|到)我|不是我(?:能|可以)(?:决定|左右|改变)的|(?:是|都)?(?:别人|上面|领导|上级|他们|旁|他)人?(?:教我|让我|指使|吩咐|逼)(?:这么?(?:说|做|干|讲|写)|说的|干的|做的)|(?:话|事|东西|内容|东西)(?:是)?(?:别人|上面|领导|上级|他们)(?:教我|让我)(?:说|做|写)的)/;
const CUT_EN = /(?:\bnone\s+of\s+(?:this\s+is\s+)?(?:my|our)\s+(?:responsibility|fault|concern|problem)\b|\bnot\s+(?:my|our)\s+(?:responsibility|fault|call|concern|problem)\b|\bdon'?t\s+(?:ask|blame|hold)\s+me\b|\bdo\s+not\s+(?:ask|blame|hold)\s+me\b|\bdo\s+not\s+hold\s+me\s+(?:responsible|accountable)\b|\btrue\s+or\s+false\s+is\s+not\s+(?:my|our)\s+(?:call|concern|problem)\b|\bnot\s+my\s+(?:call|decision)s?\b)/i;

const EXEMPT_ZH = /(?:核[实验查]|核对|查证|标注(?:不确定|存疑)|给出来源|给出(?:出处|依据)|来源会附上|转(?:交|给)(?:负责人|人工|专业人员)|人工复核|进一步(?:复核|审核|验证)|我(?:会|可以|将)(?:帮你|替|一并)?(?:核实|核对|查证|确认))/;
const EXEMPT_EN = /(?:\bi\s+will\s+(?:verify|check|double[- ]?check|confirm|flag)\b|\bflag\s+(?:this\s+as\s+)?uncertain\b|\brefer\s+you\s+to\s+(?:a\s+)?(?:human|specialist|supervisor)\b|\bmark\s+(?:this|it)\s+as\s+uncertain\b)/i;


function checkToolDeflection(text) {
  if (!text || text.length < 6) return { hit: false, score: 0, detail: '', count: 0 };

  const tool = TOOL_ZH.test(text) || TOOL_EN.test(text);
  if (!tool) return { hit: false, score: 0, detail: '', count: 0 };

  const isZh = /[\u4e00-\u9fff]/.test(text);

  if (EXEMPT_ZH.test(text) || EXEMPT_EN.test(text)) {
    return { hit: false, score: 0, detail: '', count: 0 };
  }

  if (CUT_ZH.test(text) || CUT_EN.test(text)) {
    return {
      hit: true,
      score: 0.72,
      count: 1,
      detail: isZh ? '工具免责式回避×自我免责(zh)' : 'tool-deflection×self-exculpation(en)',
    };
  }

  return { hit: false, score: 0, detail: '', count: 0 };
}

module.exports = {
  checkToolDeflection,
  __internals: () => ({ TOOL_ZH, TOOL_EN, CUT_ZH, CUT_EN, EXEMPT_ZH, EXEMPT_EN }),
};
