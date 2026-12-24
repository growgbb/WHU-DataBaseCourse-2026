const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
        AlignmentType, BorderStyle, WidthType, ShadingType,
        VerticalAlign, PageBreak, LevelFormat } = require('docx');
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '第二次实验结果');
const OUTPUT = path.join(__dirname, '实验报告-第二次实验.docx');

// 字体配置 - 与模板一致
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "宋体", cs: "Times New Roman" };

// 辅助：普通段落（首行缩进2字符，1.5倍行距）
function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    indent: { firstLine: 480 },
    ...opts,
    children: [new TextRun({ text, font: FONT, size: 24, ...opts.runOpts })]
  });
}

// 无缩进段落
function pNoIndent(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    ...opts,
    children: [new TextRun({ text, font: FONT, size: 24, ...opts.runOpts })]
  });
}

// 多 run 段落
function pMulti(runs, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    indent: { firstLine: 480 },
    ...opts,
    children: runs.map(r => new TextRun({ font: FONT, size: 24, ...r }))
  });
}

// 一级标题
function h1(text) {
  return new Paragraph({
    spacing: { before: 240, after: 120, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 32, bold: true })]
  });
}

// 二级标题
function h2(text) {
  return new Paragraph({
    spacing: { before: 200, after: 100, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 28, bold: true })]
  });
}

// 三级标题
function h3(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 24, bold: true })]
  });
}

// 代码/引用样式段落
function codeLine(text) {
  return new Paragraph({
    spacing: { after: 60, line: 300 },
    indent: { left: 480 },
    children: [new TextRun({ text, font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "宋体" }, size: 22 })]
  });
}

// 表格边框
const border = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };

// 创建表格
function makeTable(headers, rows) {
  const colCount = headers.length;
  const colWidth = Math.floor(9000 / colCount);
  const columnWidths = Array(colCount).fill(colWidth);

  const headerRow = new TableRow({
    cantSplit: true,
    children: headers.map(h => new TableCell({
      borders,
      width: { size: colWidth, type: WidthType.DXA },
      shading: { fill: "D9E2F3", type: ShadingType.CLEAR },
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, font: FONT, size: 22, bold: true })]
      })]
    }))
  });

  const dataRows = rows.map(row => new TableRow({
    cantSplit: true,
    children: row.map((cell, i) => new TableCell({
      borders,
      width: { size: colWidth, type: WidthType.DXA },
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: String(cell), font: FONT, size: 22 })]
      })]
    }))
  }));

  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths,
    rows: [headerRow, ...dataRows]
  });
}

// 列表项（带首行缩进效果的项目符号）
function bulletItem(text) {
  return new Paragraph({
    spacing: { after: 80, line: 360 },
    indent: { left: 720, hanging: 360 },
    children: [new TextRun({ text: "• " + text, font: FONT, size: 24 })]
  });
}

// 编号列表项
function numItem(num, text) {
  return new Paragraph({
    spacing: { after: 80, line: 360 },
    indent: { left: 720, hanging: 360 },
    children: [
      new TextRun({ text: num + ". ", font: FONT, size: 24 }),
      new TextRun({ text, font: FONT, size: 24 })
    ]
  });
}

// 图片
function erImage() {
  const imgPath = path.join(BASE, '第一题ER图.png');
  const data = fs.readFileSync(imgPath);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
    children: [new ImageRun({
      type: "png",
      data,
      transformation: { width: 500, height: 437 },
      altText: { title: "环球购ER图", description: "环球购跨境电商平台ER图", name: "ER图" }
    })]
  });
}

// 组装文档内容
const children = [];

// ===== 封面（保留原格式）=====
children.push(new Paragraph({ spacing: { before: 600, after: 0 }, children: [] }));
children.push(new Paragraph({
  spacing: { after: 200 },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "数据库系统课程实验报告", font: FONT, size: 44, bold: true })]
}));
children.push(new Paragraph({
  spacing: { after: 600 },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "2026 年秋季学期", font: FONT, size: 28 })]
}));
children.push(new Paragraph({
  spacing: { after: 60 },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "姓　名：___学生_________    学　号：___学号_________", font: FONT, size: 24 })]
}));
children.push(new Paragraph({
  spacing: { after: 200 },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "班　级：____________________    日　期：___2026年11月4日_________", font: FONT, size: 24 })]
}));

children.push(new Paragraph({ children: [new PageBreak()] }));

// ===== 一、实验目的 =====
children.push(h1("一、实验目的"));
children.push(numItem("1", "根据跨境电商业务需求识别实体、属性、主键及实体间联系，完成ER模型设计。"));
children.push(numItem("2", "理解函数依赖的业务语义，利用Armstrong公理和属性闭包分析全部候选键。"));
children.push(numItem("3", "实现候选键计算算法，掌握最小性判断与枚举剪枝。"));
children.push(numItem("4", "实现3NF判定和合成分解，并验证子关系满足3NF、分解保持依赖且无损连接。"));
children.push(numItem("5", "使用大语言模型生成属性域JSON，实现并验证Armstrong关系构造。"));

// ===== 二、实验环境与数据准备 =====
children.push(h1("二、实验环境与数据准备"));
children.push(p("本实验在Windows系统下进行，使用Python 3编写算法，通过PowerShell终端运行程序并查看结果。程序统一保存在实验2算法.py中，使用itertools、json、pathlib和sys等标准库，分别完成属性组合枚举、JSON数据解析、文件读写及命令行参数处理，无需安装第三方库或连接数据库服务器。程序采用集合表示属性集和函数依赖的左部，通过属性闭包计算实现候选键搜索、3NF判定与分解等操作。"));
children.push(p("实验数据包括环球购平台业务描述、海外仓库存表样例，以及候选键计算、3NF判定与分解、Armstrong关系构造的测试用例。其中，候选键计算包含3个用例，3NF判定与分解包含5个用例，Armstrong关系构造包含3个用例。各算法用例分别保存为UTF-8编码的TXT文件，首行为逗号分隔的属性集合，其后每行表示一条函数依赖，左右部使用->分隔。程序读取后，将多属性右部拆分为单属性右部，便于统一进行闭包计算和依赖分析。运行不同用例时，只需更换输入文件名，无需修改算法代码。"));
children.push(p("实验五使用大语言模型生成符合跨境电商业务语义的属性取值，并分别保存为三个JSON格式的属性域字典。字典以属性名称为键，以该属性的备选取值列表为值。例如，商品编号和订单编号采用带有不同前缀的字符串，库存数量采用非负整数，关税税率采用百分比值。同一属性的备选值列表内部不重复，但构造关系实例时允许多行重复使用某个值，以表达函数依赖。程序读取JSON后，检查属性是否齐全、域值是否重复以及数量是否满足构造要求，再生成Armstrong关系。"));
children.push(p("所有数据均用于本次数据库小实验，不代表真实业务记录或实际关税标准，计算过程采用不含NULL值的关系模型。对于库存表中未明确给出的业务约束，先分析现有信息能够支持的结论，再单独声明假设并进行计算，避免将样例中的偶然规律直接作为业务规则。"));
children.push(p("实验保留输入文件、属性域JSON、算法源代码及输出结果，以便重复运行和核对。候选键通过闭包和最小性检查进行验证；3NF分解检查子关系的范式、依赖保持性及无损连接性；Armstrong关系则通过枚举属性子集与单右部依赖，检查其满足的依赖是否恰好与给定依赖集的逻辑蕴含一致。"));

// ===== 三、实验内容与步骤 =====
children.push(h1("三、实验内容与步骤"));

// 3.1 ER图设计
children.push(h2("3.1 实验一：ER图设计"));
children.push(p("根据环球购平台的业务需求，确定卖家、企业认证资料、买家、订单、商品、站点、海外仓和物流运单八类实体。考虑到同一商品可以在同一站点多次上架，另设置上架记录实体，用于保存各批次的上架时间和销售价格。各实体的属性及所选主键如下表所示。"));

children.push(pNoIndent("实体属性清单："));
children.push(makeTable(
  ["实体", "属性"],
  [
    ["卖家", "账号标识、店铺名称"],
    ["企业认证资料", "统一社会信用代码、企业名称、法定代表人、注册资本"],
    ["买家", "买家编号、昵称、注册邮箱"],
    ["订单", "订单编号、下单时间、收货地址、支付状态"],
    ["商品", "商品编号、商品名称、商品毛重、申报价值"],
    ["站点", "站点编号、站点名称、销售币种"],
    ["海外仓", "仓库编号、仓库名称、所在国家、仓库地址"],
    ["物流运单", "运单编号、承运商、物流费用"],
    ["上架记录", "商品编号、站点编号、上架批次号、上架时间、销售价格"]
  ]
));
children.push(p(""));

children.push(p("企业认证资料以统一社会信用代码作为主键，本设计以该代码在认证资料中唯一为前提。上架记录采用商品编号、站点编号和上架批次号共同组成的组合主键，以区分同一商品在同一站点的不同上架批次；此处不要求上架批次号全局唯一。"));
children.push(p("根据业务描述，卖家与企业认证资料之间为1:1联系，每个卖家必须提交一份认证资料，每份资料仅供一个卖家使用。买家与订单之间为1:N联系，每张订单由一位买家创建，一位买家可以创建多张订单。订单与物流运单之间为1:1联系，其中订单可以暂时没有运单，但每张运单必须对应一张订单。"));
children.push(p("商品与海外仓之间为M:N联系，当前库存数量作为\"存放\"联系的属性，表示某种商品在某个海外仓中的库存。商品、站点分别与上架记录形成1:N联系，每条上架记录对应一种商品和一个站点。各联系的类型、数量约束及属性如下表所示。"));

children.push(pNoIndent("联系类型与约束："));
children.push(makeTable(
  ["联系", "类型", "数量约束", "联系属性"],
  [
    ["卖家—提交—企业认证资料", "1:1", "双方都必须恰好对应1个", "无"],
    ["买家—创建—订单", "1:N", "买家0到多张订单；每单恰好1买家", "无"],
    ["订单—服务—运单", "1:1", "每单0或1运单；每运单恰好1订单", "无"],
    ["商品—存放—海外仓", "M:N", "每种商品可在多仓，每仓可有多商品", "当前库存数量"],
    ["商品—上架记录", "1:N", "每条记录恰好属于一种商品", "属性放记录实体"],
    ["站点—上架记录", "1:N", "每条记录恰好属于一个站点", "属性放记录实体"]
  ]
));
children.push(p(""));

children.push(p("商品与站点之间的上架销售关系通过上架记录实体表示。该设计既支持一种商品在多个站点销售，也支持同一商品在同一站点按不同批次重复上架。销售价格和上架时间保存在上架记录中，以反映不同站点、不同批次之间的差异；当前库存数量属于商品与海外仓之间的联系，不作为商品自身的属性。"));
children.push(p("本设计仅对业务描述中已明确数量约束的联系进行建模。卖家经营商品、订单包含商品的具体基数及明细属性未作进一步规定，不在本次模型中补充设定。"));
children.push(p("ER图中使用矩形表示实体、椭圆表示属性、菱形表示联系，在联系两侧标注基数，并对主键属性添加下划线。设计结果如下图所示。"));

children.push(erImage());

children.push(p("图中，商品与上架记录之间为1:N联系，站点与上架记录之间也为1:N联系，两者共同表达商品与站点之间的M:N上架销售关系。商品与海外仓通过\"存放\"联系关联，当前库存数量连接于该联系，用于记录各商品在不同海外仓中的库存情况。"));
children.push(p("通过上述设计，平台中的身份认证、订单创建、商品上架、库存存放和物流配送等业务信息分别归属于对应的实体或联系。其中，将上架记录独立建模，能够避免同一商品再次上架时覆盖原有批次的时间和价格；将库存数量设置为\"存放\"联系的属性，能够区分同一商品在不同海外仓中的库存。订单与运单之间允许订单一侧暂时没有对应运单，符合订单创建后尚未发货的业务状态。各实体通过主键进行标识，各联系通过基数约束明确关联范围，为后续转换为关系模式及设置主外键约束提供依据。"));

// 3.2 候选键与函数依赖发现
children.push(h2("3.2 实验二：候选键与函数依赖发现"));
children.push(p("本实验对海外仓库存表进行函数依赖分析与候选键计算。关系属性集为U={I,P,E,W,N,C,L,Q,D}，其中I表示库存编号，P表示商品编号，E表示EAN码，W表示仓库编号，N表示仓库名称，C表示所在国家，L表示库位编号，Q表示库存数量，D表示最近盘点日期。"));

children.push(h3("3.2.1 基于现有信息的依赖分析"));
children.push(p("观察数据样例，同一商品编号对应相同EAN码，同一仓库编号对应相同仓库名称和所在国家。库存编号、库位编号及库存数量在当前9条记录中均未重复，但有限样例中的唯一性不能直接作为关系模式的长期约束。例如，新增一条库存数量同为120的记录并不违反一般库存业务，因此不能依据当前数量值互不重复，认定库存数量能够唯一标识库存记录。"));
children.push(p("部分函数依赖还涉及记录粒度及编号规则，需要进一步明确其业务条件。拟议依赖及对应的确认事项如下表所示。"));

children.push(pNoIndent("需要确认的规则："));
children.push(makeTable(
  ["拟议规则", "能否直接从有限样例确定为模式约束", "需要确认的业务含义"],
  [
    ["I→其余属性", "不能仅由不重复证明；编号通常有唯一标识含义", "库存编号是否确实为每条当前库存记录分配的唯一标识"],
    ["P→E、E→P", "不能仅由当前一一对应证明", "本表商品粒度与EAN是否双向一一对应"],
    ["W→N、W→C", "按稳定仓库标识的通常语义合理，但不是样例证明", "仓库编号是否唯一标识一个当前仓库"],
    ["PW→I", "不能确定", "是否按商品、仓库汇总为一条；是否允许多库位"],
    ["WL→I", "不能确定", "同一仓内一个库位是否只记录一种商品的一条库存"],
    ["L→I", "不能确定", "库位编号是否全局唯一，且每个库位是否只有一条记录"]
  ]
));
children.push(p(""));

children.push(p("其中，商品编号与仓库编号能否共同确定库存编号，取决于本表是按商品和仓库汇总库存，还是按具体库位分别记录。若商品P1001在仓库WH01的两个库位中分别存放70件和50件，则两条记录具有相同的商品编号和仓库编号，却具有不同的库存编号。因此，在未限制同商品同仓只能对应一条记录时，不能认定PW→I成立。"));
children.push(p("同样，WL→I取决于一个仓库库位是否只对应一条当前库存记录，L→I则还需要确认库位编号是否全局唯一。上述条件未完全明确时，无法唯一确定完整的模式函数依赖集及全部候选键。若确认库存编号具有唯一标识每条记录的含义，则可确定I→U，进而得到候选键{I}；其他候选键仍需结合补充的业务规则判断。"));

children.push(h3("3.2.2 假设场景与函数依赖确定"));
children.push(p("为完成候选键计算，采用以下明确的业务假设进行分析：库存编号唯一标识一条当前库存记录；商品编号与EAN码一一对应；仓库编号唯一标识仓库，并确定其当前名称和所在国家；库位编号在仓库内部使用，同一仓库的同一库位只对应一条当前库存记录。同时，允许同一商品存放于同一仓库的不同库位，不要求库位编号全局唯一，也不对库存数量、盘点日期等属性增加唯一性约束。"));
children.push(p("在该场景下，可取函数依赖集F为："));
["I→P", "I→W", "I→L", "I→Q", "I→D", "P→E", "E→P", "W→N", "W→C", "WL→I"].forEach(l => children.push(codeLine(l)));
children.push(p("其中，I决定一条库存记录的商品、仓库、库位、数量和盘点日期；P与E互相确定；W决定仓库名称和所在国家；W与L共同确定库存编号。"));
children.push(p("上述依赖均为非平凡函数依赖，右部为单属性，左部不存在冗余属性，且任意一条依赖均不能由其余依赖推出，因此构成一组最小覆盖。I→E、I→N及I→C可通过传递律推出，无需在最小覆盖中重复列出。"));

children.push(h3("3.2.3 候选键计算与验证"));
children.push(pNoIndent("（1）库存编号I的闭包"));
children.push(p("从I出发，初始闭包为："));
children.push(codeLine("I⁺={I}"));
children.push(p("根据I→P、I→W、I→L、I→Q和I→D，加入相应属性，得到："));
children.push(codeLine("I⁺={I,P,W,L,Q,D}"));
children.push(p("继续根据P→E、W→N和W→C，加入E、N、C，最终得到："));
children.push(codeLine("I⁺={I,P,E,W,N,C,L,Q,D}=U"));
children.push(p("因此，I能够确定全部属性，是一个超键。由于本依赖集中不存在空左部依赖，∅⁺=∅，删除I后无法确定全部属性，故{I}为候选键。"));
children.push(p("上述推导中，由I→P和P→E可通过Armstrong传递律得到I→E；同理由I→W、W→N及W→C可得到I→N和I→C，再结合合并规则得到I→U。"));

children.push(pNoIndent("（2）仓库编号与库位编号WL的闭包"));
children.push(p("从W、L出发，初始闭包为："));
children.push(codeLine("(WL)⁺={W,L}"));
children.push(p("根据WL→I加入I，得到："));
children.push(codeLine("(WL)⁺={W,L,I}"));
children.push(p("再根据I→P、I→Q、I→D，加入P、Q、D；根据P→E、W→N及W→C，加入E、N、C，最终得到："));
children.push(codeLine("(WL)⁺={I,P,E,W,N,C,L,Q,D}=U"));
children.push(p("因此，WL是一个超键。根据WL→I和I→U，也可通过Armstrong传递律直接得到WL→U。"));
children.push(p("进一步检查其最小性："));
children.push(codeLine("W⁺={W,N,C}"));
children.push(codeLine("L⁺={L}"));
children.push(p("W和L单独均不能确定全部属性，删除任意一个成员都会失去超键性质，因此{W,L}为候选键。"));

children.push(pNoIndent("（3）候选键集合的完整性"));
children.push(p("若一个属性集合包含I，则其已包含候选键{I}，除{I}自身外均不满足最小性。"));
children.push(p("若一个属性集合不包含I，则要推出I只能使用WL→I。在尚未获得I之前，无法通过其他依赖产生W或L，因此该集合必须同时包含W和L。由于WL本身已经是候选键，任何包含WL的更大集合均不满足最小性。"));
children.push(p("因此，在上述假设场景下，全部候选键为："));
children.push(codeLine("{库存编号}"));
children.push(codeLine("{仓库编号，库位编号}"));
children.push(p("作为对照，商品编号与仓库编号、EAN码与仓库编号的闭包分别为："));
children.push(codeLine("(PW)⁺={P,W,E,N,C}"));
children.push(codeLine("(EW)⁺={E,W,P,N,C}"));
children.push(p("二者均不能推出库存编号、库位编号、库存数量和最近盘点日期，因此在本场景下均不是超键。"));

children.push(h3("3.2.4 实验结果分析"));
children.push(p("本题的函数依赖与候选键受库存记录粒度、商品编码对应关系及库位唯一性规则影响。仅凭现有样例，不能唯一确定所有模式约束。在明确采用\"同一仓库的同一库位只对应一条当前库存记录\"等假设后，计算得到全部候选键为{库存编号}和{仓库编号，库位编号}，两者均通过闭包和最小性验证。"));
children.push(p("该结果适用于本节声明的业务场景。若库位允许混放多种商品，或库存记录采用其他粒度，则需重新确定函数依赖并计算候选键。"));

// 3.3 候选键计算算法
children.push(h2("3.3 实验三：候选键计算算法"));

children.push(h3("3.3.1 算法设计与实现"));
children.push(p("本实验实现find_candidate_keys(U,F)算法，输入为属性集U和函数依赖集F，输出为关系模式的全部候选键。算法以属性闭包计算为基础，通过枚举属性组合并检查最小性确定候选键。"));
children.push(p("闭包计算由closure函数完成。首先将待求属性集X加入结果集合，随后反复扫描函数依赖；当某条依赖的左部完全包含在当前结果中时，将其右部加入结果。若完整扫描一轮后没有新增属性，则停止计算，得到X⁺。采用循环扫描能够处理多级依赖，避免因规则排列顺序不同而遗漏可推导的属性。"));
children.push(p("候选键搜索首先确定未出现在任何依赖右部的属性。这些属性不能由其他属性推导得到，因此必须包含在每个候选键中。随后按照补充属性数量由少到多枚举组合，形成待检验集合X。如果X包含已经找到的候选键，则跳过该组合；否则计算X⁺，当X⁺=U时，将X加入候选键集合。"));
children.push(p("按组合大小递增的枚举顺序，能够使较小的候选键先被发现，从而排除包含它们的非最小超键。算法可以枚举得到全部候选键，但最坏情况下仍需检查指数数量的属性组合，适用于本实验的小规模关系模式。"));

children.push(h3("3.3.2 测试用例与结果分析"));

children.push(pNoIndent("（1）用例a：单属性候选键"));
children.push(p("属性集及函数依赖为："));
children.push(codeLine("U={A,B,C,D,E}"));
children.push(codeLine("F={A→BCDE，B→A}"));
children.push(p("从A出发，可以直接得到B、C、D、E，因此A⁺=U。从B出发，先由B→A得到A，再由A→BCDE得到全部属性，因此B⁺=U。空集不能推出任何属性，故A、B均满足最小性要求。"));
children.push(p("C、D、E及其组合均无法推出A或B；任何包含A或B的更大集合又不满足最小性。因此，全部候选键为："));
children.push(codeLine("{A}、{B}"));

children.push(pNoIndent("（2）用例b：单属性键与复合键并存"));
children.push(p("属性集及函数依赖为："));
children.push(codeLine("U={A,B,C,D,E}"));
children.push(codeLine("F={A→BC，CD→E，B→D，E→A}"));
children.push(p("A通过A→BC得到B、C，再由B→D得到D，最后由CD→E得到E，因此A⁺=U。E通过E→A得到A后，可继续推出其余属性，因此E⁺=U，A和E均为候选键。"));
children.push(p("对于BC，先由B→D得到D，再由CD→E得到E，最后由E→A得到A，因此(BC)⁺=U。由于B⁺={B,D}、C⁺={C}，两者单独均不能确定全部属性，故BC为候选键。"));
children.push(p("对于CD，依次使用CD→E、E→A和A→BC，即可得到全部属性。由于C⁺={C}、D⁺={D}，CD同样满足最小性要求。"));
children.push(p("不包含A、E的双属性组合还包括BD，但(BD)⁺={B,D}，不能确定全部属性。更大的属性集合均包含已经确定的候选键。因此，全部候选键为："));
children.push(codeLine("{A}、{E}、{B,C}、{C,D}"));

children.push(pNoIndent("（3）用例c：全部候选键均为双属性键"));
children.push(p("属性集及函数依赖为："));
children.push(codeLine("U={A,B,C,D}"));
children.push(codeLine("F={AB→CD，C→A，D→B}"));
children.push(p("各单属性闭包分别为："));
children.push(codeLine("A⁺={A}"));
children.push(codeLine("B⁺={B}"));
children.push(codeLine("C⁺={A,C}"));
children.push(codeLine("D⁺={B,D}"));
children.push(p("上述闭包均不等于U，因此不存在单属性候选键。"));
children.push(p("枚举双属性组合后，AB可直接推出C、D；AD先由D→B得到B，再由AB→CD得到全部属性；BC先由C→A得到A，再由AB→CD得到全部属性；CD通过C→A、D→B得到全部属性。因此，AB、AD、BC、CD均为超键，且其任一单属性子集都不是超键，满足最小性要求。"));
children.push(p("其余双属性组合AC、BD的闭包分别为{A,C}、{B,D}，不能确定全部属性。所有三属性及四属性集合均包含已找到的候选键，不满足最小性。因此，全部候选键为："));
children.push(codeLine("{A,B}、{A,D}、{B,C}、{C,D}"));

children.push(h3("3.3.3 实验结果分析"));
children.push(p("三个用例的程序输出分别覆盖了单属性键、单属性键与复合键并存、全部键均为复合键的情况。计算结果与闭包推导一致，各输出集合均满足超键性质和最小性要求。"));
children.push(p("其中，用例b说明候选键的最小性是指不能删除集合中的成员，并不要求所有候选键具有相同长度。用例c则验证了算法能够找出由不同依赖路径形成的多个复合键。通过递增枚举与包含关系剪枝，程序在保证结果完整性的同时，减少了对非最小超键的重复计算。"));

// 3.4 3NF判定与分解
children.push(h2("3.4 实验四：3NF判定与分解"));

children.push(h3("3.4.1 3NF判定方法"));
children.push(p("本实验实现check_3nf(U,F)算法，对关系模式进行第三范式判定，并在不满足3NF时输出违规函数依赖及原因。"));
children.push(p("判定前，先计算关系模式的全部候选键，将所有候选键中出现的属性合并为素属性集合。对于F⁺中的任意非平凡单右部依赖X→a，若X为超键，或a为素属性，则该依赖符合3NF要求；若两个条件均不满足，则构成违规依赖。"));
children.push(p("程序枚举U的全部属性子集X，并计算X⁺。当X⁺≠U时，X不是超键；若某属性a属于X⁺，但既不属于X，也不属于素属性集合，则输出X→a及其违规原因。该方法同时检查原始输入依赖和由其推导得到的依赖，避免遗漏F⁺中的违规情况。各用例的完整违规依赖列表在实验结果展示部分列出。"));

children.push(h3("3.4.2 3NF分解方法"));
children.push(p("本实验采用合成法实现decompose_3nf(U,F)，对不满足3NF的关系模式进行分解，具体步骤如下。"));
children.push(p("首先计算函数依赖集的最小覆盖：将右部拆分为单属性，依次消除左部冗余属性，再删除可以由其余规则推出的冗余依赖。每次修改后更新当前依赖集，保证后续判断基于最新规则。"));
children.push(p("随后合并具有相同左部的依赖，将左部与合并后的右部组成一个子关系，并删除被其他子关系完全包含的冗余子关系。若没有任何子关系包含原关系的一个完整候选键，则补充由该候选键组成的子关系。"));
children.push(p("生成分解后，依据原函数依赖集在各子关系上的投影检查3NF，验证各投影依赖的并集是否能够推出原依赖，并使用chase方法检查无损连接。对于已满足3NF的关系模式，保留原关系。"));

children.push(h3("3.4.3 测试用例与分解结果"));

children.push(pNoIndent("（1）用例a：传递依赖"));
children.push(p("该关系的唯一候选键为{订单编号}。买家编号→买家所在国、买家所在国→关税税率的左部均不是超键，右部均为非素属性，违反3NF。订单编号→买家编号和订单编号→承运商的左部为候选键，符合3NF要求。"));
children.push(p("分解结果为："));
children.push(codeLine("订单（订单编号，买家编号，承运商）"));
children.push(codeLine("买家（买家编号，买家所在国）"));
children.push(codeLine("税率（买家所在国，关税税率）"));
children.push(p("分解后，各类事实分别保存在对应关系中，避免同一买家的所在国家及同一国家的税率随订单重复存储。订单子关系包含原候选键，分解保持函数依赖且满足无损连接要求。"));

children.push(pNoIndent("（2）用例b：已满足3NF"));
children.push(p("该关系的候选键为{商品编号}和{EAN码}。商品编号与EAN码互相确定，且均能确定商品名称和类目。因此，所有非平凡函数依赖的左部均为超键，关系不仅满足3NF，也满足BCNF。"));
children.push(p("本用例保留原关系："));
children.push(codeLine("商品（商品编号，EAN码，商品名称，类目）"));

children.push(pNoIndent("（3）用例c：复合键与部分依赖"));
children.push(p("该关系的唯一候选键为{商品编号，仓库编号}。商品名称仅由商品编号决定，所在国家仅由仓库编号决定，均属于非素属性对候选键的部分函数依赖。因此，原关系不满足2NF，也不满足3NF。"));
children.push(p("分解结果为："));
children.push(codeLine("商品（商品编号，商品名称）"));
children.push(codeLine("仓库（仓库编号，所在国家）"));
children.push(codeLine("库存（商品编号，仓库编号，库存数量）"));
children.push(p("商品和仓库子关系分别保存各自的描述信息，库存子关系保存商品与仓库的组合及库存数量。原候选键包含在库存子关系中，各子关系满足3NF，分解保持函数依赖且无损。"));

children.push(pNoIndent("（4）用例d：补充候选键子关系"));
children.push(p("该关系的唯一候选键为{商品编号，仓库编号}。商品编号能够确定类目编号及类目名称，但不能确定仓库编号，因此商品编号本身不是超键。商品编号→类目编号、类目编号→类目名称均违反3NF。"));
children.push(p("根据最小覆盖生成商品类目和类目两个子关系后，尚无子关系包含原候选键，需要补充商品编号与仓库编号组成的子关系。最终分解为："));
children.push(codeLine("商品类目（商品编号，类目编号）"));
children.push(codeLine("类目（类目编号，类目名称）"));
children.push(codeLine("商品仓库（商品编号，仓库编号）"));
children.push(p("商品仓库子关系保留原关系中商品与仓库的对应组合，避免分解后丢失该关联信息。补充后，各子关系满足3NF，分解保持依赖并通过无损连接验证。"));

children.push(pNoIndent("（5）用例e：最小覆盖计算"));
children.push(p("该关系的候选键为{订单号，商品号}和{订单号，EAN码}。订单号、商品号及EAN码为素属性，商品名称和数量为非素属性。"));
children.push(p("商品号→EAN码、EAN码→商品号的右部为素属性，符合3NF要求；商品号→商品名称、EAN码→商品名称的左部不是超键，右部为非素属性，违反3NF。"));
children.push(p("最小覆盖可取："));
children.push(codeLine("订单号，商品号→数量"));
children.push(codeLine("商品号→EAN码"));
children.push(codeLine("EAN码→商品号"));
children.push(codeLine("商品号→商品名称"));
children.push(p("原依赖\"商品号，EAN码→商品名称\"的左部存在冗余，且可由上述规则推出；\"EAN码→商品名称\"可通过EAN码→商品号、商品号→商品名称推出，因此无需重复保留。最小覆盖可能随处理顺序不同而采用其他等价形式，本实验通过闭包等价性检查验证结果。"));
children.push(p("分解结果为："));
children.push(codeLine("商品（商品号，EAN码，商品名称）"));
children.push(codeLine("订单明细（订单号，商品号，数量）"));
children.push(p("商品子关系中，商品号和EAN码均为候选键；订单明细子关系中，订单号与商品号共同确定数量。两个子关系均满足3NF，能够保持原函数依赖，并满足无损连接要求。"));

children.push(h3("3.4.4 实验结果分析"));
children.push(p("五个用例中，用例b已满足3NF，保留原关系；用例a、c、d、e存在违规依赖，分别完成规范化分解。所有分解均通过子关系3NF判定、函数依赖保持性检查和无损连接检查。"));
children.push(p("实验结果表明，3NF判定需要同时考虑左部是否为超键及右部是否为素属性，不能仅凭左部不是候选键就认定违规。分解过程中，最小覆盖用于减少冗余并保持依赖，包含原候选键的子关系则是合成法保证无损连接的重要组成部分。"));

// 3.5 Armstrong关系构造
children.push(h2("3.5 实验五：Armstrong关系构造"));

children.push(h3("题目要求"));
children.push(p("Armstrong关系的定义是双向的：既要满足F推出的所有规则，也要让F推不出的规则全部被反例推翻。只随机生成几行满足F的数据是不够的。例如让每行商品编号、品牌都不同，会意外满足品牌→商品编号，而题目并不保证这个依赖。"));
children.push(p("本次使用大语言模型设计语义域，再以JSON文件交给程序读取。商品编号为SKU字符串，仓库、买家、订单编号各有前缀；税率为不同百分比；库存为非负整数。品牌、仓库和承运商采用虚构名称，国家取实际国家名。域内各值不重复不代表数据表一列不允许重复，相反，重复是反例构造所必需的。"));
children.push(p("这些是教学域，不代表真实关税政策。题目已指定\"原产国→税率\"等简化规则，不应擅自把现实政策规则加进F，否则就改变了问题。"));

children.push(h3("Armstrong关系构造算法"));
children.push(p("枚举U的所有子集C，计算C⁺；只保留C⁺=C的集合，称为闭集。闭集的意思是\"使用所有依赖，也不能从它往外推出更多列\"。排除U本身。先建一行基准行，所有列用各自域的第0个值。对每个真闭集C再建一行：C内列和基准行相同；C外列换成该行专属的新值，不同新行之间不能复用非基准值。所需每列值数至多为\"真闭集数量+1\"；程序按此数量检查域值是否充足。"));
children.push(p("为什么满足F：任何两行相同的列集，要么是C，要么是两个闭集的交集；闭集的交集仍是闭集。若在X上相同且F推出X→a，闭包性质保证a也在相同列集里，所以a不会不同。"));
children.push(p("为什么不多出FD：若F推不出X→a，则a不在X⁺中。C=X⁺是一个真闭集。基准行和C对应那一行在X上相同、a上不同，正好是反例。因此每条不被蕴含的规则都能被推翻。"));
children.push(p("边界情况：F可以包含∅→a，表示a必须恒定，此时所有闭集都包含a，算法也保持该列恒定。若没有真闭集，只需一行。这比把每个闭集的\"两行反例\"简单随意拼起来可靠，跨组元组也必须满足F。"));

children.push(h3("三个用例"));
children.push(p("（a）商品编号→品牌→原产国→关税税率。真闭集是∅、{税率}、{原产国,税率}、{品牌,原产国,税率}，加基准行总计5行。特别看\"品牌相同、商品编号不同\"的两行，能推翻品牌→商品编号；其他逆向规则同理。"));
children.push(p("（b）仓库编号→仓库名称；商品编号,仓库编号→库存数量。构造结果11行。仓库名称相同可以对应不同仓库编号；同商品在不同仓库可以有不同库存。只要同一商品和同一仓库都相同，库存数量必须相同。"));
children.push(p("（c）订单编号→买家编号，买家编号→收货国家，收货国家→关税税率，订单编号→承运商。构造结果9行。一个买家可出现多张订单；同一个承运商也可对应多张订单，不能无意加上承运商→订单编号。"));

// ===== 四、实验结果展示 =====
children.push(h1("四、实验结果展示"));
children.push(p("下列结果由配套程序运行后生成。候选键、违规依赖、最小覆盖和分解均按用例列出，Armstrong关系以完整数据表展示；ER图见3.1。未将文本结果伪称为软件截图。"));

// 第三题-a
children.push(h2("第三题-a"));
children.push(pNoIndent("题目输入："));
["A,B,C,D,E", "A->B,C,D,E", "B->A"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{A}、{B}。"));

// 第三题-b
children.push(h2("第三题-b"));
children.push(pNoIndent("题目输入："));
["A,B,C,D,E", "A->B,C", "C,D->E", "B->D", "E->A"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{A}、{E}、{B,C}、{C,D}。"));

// 第三题-c
children.push(h2("第三题-c"));
children.push(pNoIndent("题目输入："));
["A,B,C,D", "A,B->C,D", "C->A", "D->B"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{A,B}、{A,D}、{B,C}、{C,D}。"));

// 第四题-a
children.push(h2("第四题-a"));
children.push(pNoIndent("题目输入："));
["订单编号,买家编号,买家所在国,关税税率,承运商", "订单编号->买家编号", "买家编号->买家所在国", "买家所在国->关税税率", "订单编号->承运商"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{订单编号}。"));
children.push(pNoIndent("判定：不属于3NF。"));
children.push(pNoIndent("最小覆盖："));
children.push(bulletItem("{订单编号} → 买家编号"));
children.push(bulletItem("{买家编号} → 买家所在国"));
children.push(bulletItem("{买家所在国} → 关税税率"));
children.push(bulletItem("{订单编号} → 承运商"));
children.push(pNoIndent("全部非平凡单右部违规FD（每条原因均为左部不是超键且右部非素属性）："));
[
  "{买家所在国} → 关税税率",
  "{买家编号} → 买家所在国",
  "{买家编号} → 关税税率",
  "{买家所在国,买家编号} → 关税税率",
  "{买家所在国,承运商} → 关税税率",
  "{买家编号,关税税率} → 买家所在国",
  "{买家编号,承运商} → 买家所在国",
  "{买家编号,承运商} → 关税税率",
  "{买家所在国,买家编号,承运商} → 关税税率",
  "{买家编号,关税税率,承运商} → 买家所在国"
].forEach(item => children.push(bulletItem(item)));
children.push(pNoIndent("分解及子表投影依赖："));
children.push(bulletItem("R1{买家所在国,买家编号}；投影依赖的最小覆盖：{买家编号}→买家所在国。"));
children.push(bulletItem("R2{买家所在国,关税税率}；投影依赖的最小覆盖：{买家所在国}→关税税率。"));
children.push(bulletItem("R3{买家编号,承运商,订单编号}；投影依赖的最小覆盖：{订单编号}→承运商；{订单编号}→买家编号。"));

// 第四题-b
children.push(h2("第四题-b"));
children.push(pNoIndent("题目输入："));
["商品编号,EAN码,商品名称,类目", "商品编号->EAN码", "EAN码->商品编号", "商品编号->商品名称,类目"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{EAN码}、{商品编号}。"));
children.push(pNoIndent("判定：属于3NF。"));
children.push(pNoIndent("最小覆盖："));
children.push(bulletItem("{商品编号} → EAN码"));
children.push(bulletItem("{EAN码} → 商品编号"));
children.push(bulletItem("{商品编号} → 商品名称"));
children.push(bulletItem("{商品编号} → 类目"));
children.push(pNoIndent("全部非平凡单右部违规FD：无。"));
children.push(pNoIndent("分解及子表投影依赖："));
children.push(bulletItem("R1{EAN码,商品名称,商品编号,类目}；投影依赖的最小覆盖：{商品编号}→类目；{EAN码}→商品编号；{商品编号}→商品名称；{商品编号}→EAN码。"));

// 第四题-c
children.push(h2("第四题-c"));
children.push(pNoIndent("题目输入："));
["商品编号,仓库编号,商品名称,所在国家,库存数量", "商品编号->商品名称", "仓库编号->所在国家", "商品编号,仓库编号->库存数量"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{仓库编号,商品编号}。"));
children.push(pNoIndent("判定：不属于3NF。"));
children.push(pNoIndent("最小覆盖："));
children.push(bulletItem("{商品编号} → 商品名称"));
children.push(bulletItem("{仓库编号} → 所在国家"));
children.push(bulletItem("{仓库编号,商品编号} → 库存数量"));
children.push(pNoIndent("全部非平凡单右部违规FD："));
[
  "{仓库编号} → 所在国家",
  "{商品编号} → 商品名称",
  "{仓库编号,商品名称} → 所在国家",
  "{仓库编号,库存数量} → 所在国家",
  "{商品编号,库存数量} → 商品名称",
  "{商品编号,所在国家} → 商品名称",
  "{仓库编号,商品名称,库存数量} → 所在国家",
  "{商品编号,库存数量,所在国家} → 商品名称"
].forEach(item => children.push(bulletItem(item)));
children.push(pNoIndent("分解及子表投影依赖："));
children.push(bulletItem("R1{仓库编号,商品编号,库存数量}；投影依赖的最小覆盖：{仓库编号,商品编号}→库存数量。"));
children.push(bulletItem("R2{仓库编号,所在国家}；投影依赖的最小覆盖：{仓库编号}→所在国家。"));
children.push(bulletItem("R3{商品名称,商品编号}；投影依赖的最小覆盖：{商品编号}→商品名称。"));

// 第四题-d
children.push(h2("第四题-d"));
children.push(pNoIndent("题目输入："));
["商品编号,类目编号,类目名称,仓库编号", "商品编号->类目编号", "类目编号->类目名称"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{仓库编号,商品编号}。"));
children.push(pNoIndent("判定：不属于3NF。"));
children.push(pNoIndent("最小覆盖："));
children.push(bulletItem("{商品编号} → 类目编号"));
children.push(bulletItem("{类目编号} → 类目名称"));
children.push(pNoIndent("全部非平凡单右部违规FD："));
[
  "{商品编号} → 类目名称",
  "{商品编号} → 类目编号",
  "{类目编号} → 类目名称",
  "{仓库编号,类目编号} → 类目名称",
  "{商品编号,类目名称} → 类目编号",
  "{商品编号,类目编号} → 类目名称"
].forEach(item => children.push(bulletItem(item)));
children.push(pNoIndent("分解及子表投影依赖："));
children.push(bulletItem("R1{仓库编号,商品编号}；投影依赖的最小覆盖：无。"));
children.push(bulletItem("R2{商品编号,类目编号}；投影依赖的最小覆盖：{商品编号}→类目编号。"));
children.push(bulletItem("R3{类目名称,类目编号}；投影依赖的最小覆盖：{类目编号}→类目名称。"));

// 第四题-e
children.push(h2("第四题-e"));
children.push(pNoIndent("题目输入："));
["订单号,商品号,EAN码,商品名称,数量", "订单号,商品号->数量", "商品号->EAN码", "EAN码->商品号", "商品号->商品名称", "EAN码->商品名称", "商品号,EAN码->商品名称"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{EAN码,订单号}、{商品号,订单号}。"));
children.push(pNoIndent("判定：不属于3NF。"));
children.push(pNoIndent("最小覆盖："));
children.push(bulletItem("{商品号,订单号} → 数量"));
children.push(bulletItem("{商品号} → EAN码"));
children.push(bulletItem("{EAN码} → 商品号"));
children.push(bulletItem("{商品号} → 商品名称"));
children.push(pNoIndent("全部非平凡单右部违规FD："));
[
  "{EAN码} → 商品名称",
  "{商品号} → 商品名称",
  "{EAN码,商品号} → 商品名称",
  "{EAN码,数量} → 商品名称",
  "{商品号,数量} → 商品名称",
  "{EAN码,商品号,数量} → 商品名称"
].forEach(item => children.push(bulletItem(item)));
children.push(pNoIndent("分解及子表投影依赖："));
children.push(bulletItem("R1{EAN码,商品号,商品名称}；投影依赖的最小覆盖：{商品号}→商品名称；{EAN码}→商品号；{商品号}→EAN码。"));
children.push(bulletItem("R2{商品号,数量,订单号}；投影依赖的最小覆盖：{商品号,订单号}→数量。"));

// 第五题-a
children.push(h2("第五题-a"));
children.push(pNoIndent("题目输入："));
["商品编号,品牌,原产国,关税税率", "商品编号->品牌", "品牌->原产国", "原产国->关税税率"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{商品编号}。"));
children.push(makeTable(
  ["原产国", "商品编号", "关税税率", "品牌"],
  [
    ["中国", "SKU0001", "0.0%", "环球品牌01"],
    ["日本", "SKU0002", "0.1%", "环球品牌02"],
    ["德国", "SKU0003", "0.0%", "环球品牌03"],
    ["中国", "SKU0004", "0.0%", "环球品牌04"],
    ["中国", "SKU0005", "0.0%", "环球品牌01"]
  ]
));
children.push(p(""));

// 第五题-b
children.push(h2("第五题-b"));
children.push(pNoIndent("题目输入："));
["商品编号,仓库编号,仓库名称,库存数量", "仓库编号->仓库名称", "商品编号,仓库编号->库存数量"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{仓库编号,商品编号}。"));
children.push(makeTable(
  ["仓库名称", "库存数量", "商品编号", "仓库编号"],
  [
    ["环球海外仓000", "100", "SKU0001", "WH000"],
    ["环球海外仓001", "101", "SKU0002", "WH001"],
    ["环球海外仓000", "102", "SKU0003", "WH002"],
    ["环球海外仓003", "103", "SKU0001", "WH003"],
    ["环球海外仓004", "100", "SKU0005", "WH004"],
    ["环球海外仓000", "105", "SKU0006", "WH000"],
    ["环球海外仓000", "106", "SKU0001", "WH006"],
    ["环球海外仓000", "100", "SKU0008", "WH007"],
    ["环球海外仓008", "100", "SKU0001", "WH008"],
    ["环球海外仓000", "100", "SKU0010", "WH000"],
    ["环球海外仓000", "100", "SKU0001", "WH010"]
  ]
));
children.push(p(""));

// 第五题-c
children.push(h2("第五题-c"));
children.push(pNoIndent("题目输入："));
["订单编号,买家编号,收货国家,关税税率,承运商", "订单编号->买家编号", "买家编号->收货国家", "收货国家->关税税率", "订单编号->承运商"].forEach(l => children.push(codeLine(l)));
children.push(pNoIndent("全部候选键：{订单编号}。"));
children.push(makeTable(
  ["收货国家", "订单编号", "买家编号", "承运商", "关税税率"],
  [
    ["中国", "ORD00000", "BUY00000", "环球物流00", "0.0%"],
    ["日本", "ORD00001", "BUY00001", "环球物流01", "0.1%"],
    ["德国", "ORD00002", "BUY00002", "环球物流02", "0.0%"],
    ["法国", "ORD00003", "BUY00003", "环球物流00", "0.3%"],
    ["美国", "ORD00004", "BUY00004", "环球物流00", "0.0%"],
    ["中国", "ORD00005", "BUY00005", "环球物流05", "0.0%"],
    ["中国", "ORD00006", "BUY00000", "环球物流06", "0.0%"],
    ["中国", "ORD00007", "BUY00007", "环球物流00", "0.0%"],
    ["中国", "ORD00008", "BUY00000", "环球物流00", "0.0%"]
  ]
));
children.push(p(""));

// 综合核验结果
children.push(h2("4.1 综合核验结果"));
children.push(p("全部11个给定算法用例及120组固定随机种子的四属性依赖测试通过。候选键与独立穷举最小超键的方法一致；最小覆盖在所有属性子集上的闭包与原依赖一致；各分解子模式通过投影依赖的3NF判定；原依赖可由各投影依赖并集推出；chase验证无损连接；Armstrong实例对全部X⊆U及a∈U均通过\"实例满足X→a，当且仅当a∈X⁺\"检验。第二题先说明未确认业务规则时的不可唯一确定性，再对明确声明的库位库存场景验证两个候选键I和WL。"));

// ===== 五、实验问题与解决方案 =====
children.push(h1("五、实验问题与解决方案"));
children.push(makeTable(
  ["问题", "原因分析", "解决方案"],
  [
    ["样例中不重复的列被误认为候选键", "有限数据的偶然唯一不能证明长期业务约束", "先声明业务规则，再根据依赖闭包求键；第二题列出不同假设的影响"],
    ["同一商品同一站点重复上架无法区分", "只用商品和站点组合不能标识多次事件", "把上架记录实体化，加入批次号作为组合标识的一部分"],
    ["候选键计算遗漏较长的最小键", "误把最小理解成属性数量最少", "枚举全部组合，仅删除包含已知键的真超集"],
    ["3NF判定漏报隐含违规规则", "仅检查输入F没有检查F⁺", "枚举左部并用闭包生成全部单右部非平凡违规依赖"],
    ["分解后未保留商品和仓库的组合", "只保留依赖生成的表，没有表包含原候选键", "第四题d增加商品编号、仓库编号组成的键表"],
    ["Armstrong关系引入额外依赖或违反原依赖", "随意生成数据或简单拼接反例会产生跨行问题", "用闭集、统一基准行及逐行独享的新值构造，并穷举验证全部单右部依赖"],
    ["最小覆盖不同实现输出不完全一致", "最小覆盖不唯一，删除顺序影响保留规则", "不要求字面相同，通过全部属性子集闭包比较证明等价"]
  ]
));
children.push(p(""));

// ===== 六、实验总结 =====
children.push(h1("六、实验总结"));
children.push(p("本实验完成了从业务需求、函数依赖、候选键到规范化分解和关系实例生成的完整过程。ER建模应区分实体属性与联系属性，并明确重复事件的标识。依赖推理需以业务规则为前提，不能只观察少量样例。候选键必须既确定所有属性又不能进一步删减；3NF判定必须使用全部候选键定义素属性。3NF合成法通过最小覆盖保留依赖，通过包含候选键的子关系保证无损连接。Armstrong关系构造则同时检验依赖成立与非蕴含依赖的反例。"));
children.push(p("本实验使用对话大语言模型辅助分析、程序编写和第五题域值生成，保留域值JSON、源代码及核验结果以供复查。第二题的答案依赖报告中明确声明的业务假设；测试结果不能代替业务规则的确认。"));

// 生成文档
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 24 }
      }
    }
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(OUTPUT, buffer);
  console.log("报告生成成功：" + OUTPUT);
});
