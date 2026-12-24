const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
        AlignmentType, BorderStyle, WidthType, ShadingType,
        VerticalAlign, PageBreak } = require('docx');
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '第二次实验结果');
const OUTPUT = path.join(__dirname, '实验报告-第二次实验-新版.docx');

// 字体配置
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "宋体" };

// ===== 辅助函数 =====
function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    indent: { firstLine: 480 },
    ...opts,
    children: [new TextRun({ text, font: FONT, size: 24, ...opts.runOpts })]
  });
}

function pNoIndent(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    ...opts,
    children: [new TextRun({ text, font: FONT, size: 24, ...opts.runOpts })]
  });
}

function h1(text) {
  return new Paragraph({
    spacing: { before: 240, after: 120, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 32, bold: true })]
  });
}

function h2(text) {
  return new Paragraph({
    spacing: { before: 200, after: 100, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 28, bold: true })]
  });
}

function h3(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80, line: 360 },
    children: [new TextRun({ text, font: FONT, size: 24, bold: true })]
  });
}

function codeLine(text) {
  return new Paragraph({
    spacing: { after: 60, line: 300 },
    indent: { left: 480 },
    children: [new TextRun({ text, font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "宋体" }, size: 22 })]
  });
}

function bulletItem(text) {
  return new Paragraph({
    spacing: { after: 80, line: 360 },
    indent: { left: 720, hanging: 360 },
    children: [new TextRun({ text: "• " + text, font: FONT, size: 24 })]
  });
}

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

const border = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };

function makeTable(headers, rows) {
  const colCount = headers.length;
  const colWidth = Math.floor(9000 / colCount);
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
    children: row.map(cell => new TableCell({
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
    columnWidths: Array(colCount).fill(colWidth),
    rows: [headerRow, ...dataRows]
  });
}

function insertImage(filename, width, height) {
  const imgPath = path.join(BASE, filename);
  const data = fs.readFileSync(imgPath);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
    children: [new ImageRun({
      type: "png",
      data,
      transformation: { width, height },
      altText: { title: filename, description: filename, name: filename }
    })]
  });
}

function erImage() {
  return insertImage('第一题/第一题ER图.png', 480, 420);
}

// ===== 组装文档 =====
const children = [];

// 封面
children.push(new Paragraph({ spacing: { before: 600 }, children: [] }));
children.push(new Paragraph({
  spacing: { after: 200 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "数据库系统课程实验报告", font: FONT, size: 44, bold: true })]
}));
children.push(new Paragraph({
  spacing: { after: 600 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "2026 年秋季学期", font: FONT, size: 28 })]
}));
children.push(new Paragraph({
  spacing: { after: 60 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "姓　名：___学生_________    学　号：___学号_________", font: FONT, size: 24 })]
}));
children.push(new Paragraph({
  spacing: { after: 200 }, alignment: AlignmentType.CENTER,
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

// ===== 三、实验内容与过程 =====
children.push(h1("三、实验内容与过程"));

// 3.1 ER图设计
children.push(h2("3.1 实验一：ER图设计"));
children.push(p("根据环球购平台的业务需求，确定卖家、企业认证资料、买家、订单、商品、站点、海外仓和物流运单八类实体。考虑到同一商品可以在同一站点多次上架，另设置上架记录实体，用于保存各批次的上架时间和销售价格。"));
children.push(p("企业认证资料以统一社会信用代码作为主键，本设计以该代码在认证资料中唯一为前提。上架记录采用商品编号、站点编号和上架批次号共同组成的组合主键，以区分同一商品在同一站点的不同上架批次；此处不要求上架批次号全局唯一。各实体的属性及所选主键如下表所示。"));

children.push(pNoIndent("表3-1 实体属性清单"));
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

children.push(p("根据业务描述，卖家与企业认证资料之间为1:1联系，每个卖家必须提交一份认证资料，每份资料仅供一个卖家使用。买家与订单之间为1:N联系，每张订单由一位买家创建，一位买家可以创建多张订单。订单与物流运单之间为1:1联系，其中订单可以暂时没有运单，但每张运单必须对应一张订单。"));
children.push(p("商品与海外仓之间为M:N联系，当前库存数量作为\"存放\"联系的属性，表示某种商品在某个海外仓中的库存。商品、站点分别与上架记录形成1:N联系，每条上架记录对应一种商品和一个站点。各联系的类型、数量约束及属性如下表所示。"));

children.push(pNoIndent("表3-2 联系类型与约束"));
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
children.push(p("ER图中使用矩形表示实体、椭圆表示属性、菱形表示联系，在联系两侧标注基数，并对主键属性添加下划线。设计结果见第四章4.1节。"));

// 3.2 实验二
children.push(h2("3.2 实验二：候选键与函数依赖发现"));
children.push(p("本实验对海外仓库存表进行函数依赖分析与候选键计算。关系属性集为U={I,P,E,W,N,C,L,Q,D}，其中I表示库存编号，P表示商品编号，E表示EAN码，W表示仓库编号，N表示仓库名称，C表示所在国家，L表示库位编号，Q表示库存数量，D表示最近盘点日期。"));

children.push(h3("3.2.1 基于现有信息的依赖分析"));
children.push(p("观察数据样例，同一商品编号对应相同EAN码，同一仓库编号对应相同仓库名称和所在国家。库存编号、库位编号及库存数量在当前9条记录中均未重复，但有限样例中的唯一性不能直接作为关系模式的长期约束。例如，新增一条库存数量同为120的记录并不违反一般库存业务，因此不能依据当前数量值互不重复，认定库存数量能够唯一标识库存记录。"));
children.push(p("部分函数依赖还涉及记录粒度及编号规则，需要进一步明确其业务条件。拟议依赖及对应的确认事项如下表所示。"));

children.push(pNoIndent("表3-3 需要确认的规则"));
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
children.push(p("从I出发，初始闭包I⁺={I}，根据I→P、I→W、I→L、I→Q和I→D加入相应属性，再根据P→E、W→N和W→C加入E、N、C，最终得到I⁺=U。因此I是超键。由于本依赖集中不存在空左部依赖，∅⁺=∅，删除I后无法确定全部属性，故{I}为候选键。"));
children.push(p("从W、L出发，初始闭包(WL)⁺={W,L}，根据WL→I加入I，再由I推出P、Q、D，并由P→E和W→N、W→C得到E、N、C，最终(WL)⁺=U。因此WL是超键。进一步检查W⁺={W,N,C}、L⁺={L}，二者单独均不能确定全部属性，故{W,L}也为候选键。"));
children.push(p("完整性方面：若一个属性集合包含I，则其已包含候选键{I}，除{I}自身外均不满足最小性。若不含I，则要推出I只能使用WL→I，因此必须同时包含W和L。由于WL本身已经是候选键，任何包含WL的更大集合均不满足最小性。因此全部候选键为{库存编号}和{仓库编号，库位编号}。"));
children.push(p("作为对照，(PW)⁺={P,W,E,N,C}，(EW)⁺={E,W,P,N,C}，二者均不能推出库存编号、库位编号、库存数量和最近盘点日期，因此在本场景下均不是超键。具体计算结果见第四章4.2节。"));

// 3.3 实验三
children.push(h2("3.3 实验三：候选键计算算法"));
children.push(p("本实验实现find_candidate_keys(U,F)算法，输入为属性集U和函数依赖集F，输出为关系模式的全部候选键。算法以属性闭包计算为基础，通过枚举属性组合并检查最小性确定候选键。"));
children.push(p("闭包计算由closure函数完成。首先将待求属性集X加入结果集合，随后反复扫描函数依赖；当某条依赖的左部完全包含在当前结果中时，将其右部加入结果。若完整扫描一轮后没有新增属性，则停止计算，得到X⁺。采用循环扫描能够处理多级依赖，避免因规则排列顺序不同而遗漏可推导的属性。"));
children.push(p("候选键搜索首先确定未出现在任何依赖右部的属性。这些属性不能由其他属性推导得到，因此必须包含在每个候选键中。随后按照补充属性数量由少到多枚举组合，形成待检验集合X。如果X包含已经找到的候选键，则跳过该组合；否则计算X⁺，当X⁺=U时，将X加入候选键集合。"));
children.push(p("按组合大小递增的枚举顺序，能够使较小的候选键先被发现，从而排除包含它们的非最小超键。算法可以枚举得到全部候选键，但最坏情况下仍需检查指数数量的属性组合，适用于本实验的小规模关系模式。测试用例的运行结果见第四章4.2节。"));

// 3.4 实验四
children.push(h2("3.4 实验四：3NF判定与分解"));

children.push(h3("3.4.1 3NF判定方法"));
children.push(p("本实验实现check_3nf(U,F)算法，对关系模式进行第三范式判定，并在不满足3NF时输出违规函数依赖及原因。"));
children.push(p("判定前，先计算关系模式的全部候选键，将所有候选键中出现的属性合并为素属性集合。对于F⁺中的任意非平凡单右部依赖X→a，若X为超键，或a为素属性，则该依赖符合3NF要求；若两个条件均不满足，则构成违规依赖。"));
children.push(p("程序枚举U的全部属性子集X，并计算X⁺。当X⁺≠U时，X不是超键；若某属性a属于X⁺，但既不属于X，也不属于素属性集合，则输出X→a及其违规原因。该方法同时检查原始输入依赖和由其推导得到的依赖，避免遗漏F⁺中的违规情况。"));

children.push(h3("3.4.2 3NF分解方法"));
children.push(p("本实验采用合成法实现decompose_3nf(U,F)，对不满足3NF的关系模式进行分解，具体步骤如下。"));
children.push(p("首先计算函数依赖集的最小覆盖：将右部拆分为单属性，依次消除左部冗余属性，再删除可以由其余规则推出的冗余依赖。每次修改后更新当前依赖集，保证后续判断基于最新规则。"));
children.push(p("随后合并具有相同左部的依赖，将左部与合并后的右部组成一个子关系，并删除被其他子关系完全包含的冗余子关系。若没有任何子关系包含原关系的一个完整候选键，则补充由该候选键组成的子关系。"));
children.push(p("生成分解后，依据原函数依赖集在各子关系上的投影检查3NF，验证各投影依赖的并集是否能够推出原依赖，并使用chase方法检查无损连接。对于已满足3NF的关系模式，保留原关系。各用例的判定与分解结果见第四章4.3节。"));

// 3.5 实验五
children.push(h2("3.5 实验五：Armstrong关系构造"));
children.push(p("Armstrong关系的定义是双向的：既要满足F推出的所有规则，也要让F推不出的规则全部被反例推翻。只随机生成几行满足F的数据是不够的。例如让每行商品编号、品牌都不同，会意外满足品牌→商品编号，而题目并不保证这个依赖。"));
children.push(p("本次使用大语言模型设计语义域，再以JSON文件交给程序读取。商品编号为SKU字符串，仓库、买家、订单编号各有前缀；税率为不同百分比；库存为非负整数。品牌、仓库和承运商采用虚构名称，国家取实际国家名。域内各值不重复不代表数据表一列不允许重复，相反，重复是反例构造所必需的。"));
children.push(p("枚举U的所有子集C，计算C⁺；只保留C⁺=C的集合，称为闭集。闭集的意思是\"使用所有依赖，也不能从它往外推出更多列\"。排除U本身。先建一行基准行，所有列用各自域的第0个值。对每个真闭集C再建一行：C内列和基准行相同；C外列换成该行专属的新值，不同新行之间不能复用非基准值。所需每列值数至多为\"真闭集数量+1\"；程序按此数量检查域值是否充足。"));
children.push(p("该构造满足F的原因在于：任何两行相同的列集，要么是某个闭集，要么是两个闭集的交集，而闭集的交集仍是闭集。若在X上相同且F推出X→a，闭包性质保证a也在相同列集里，所以a不会不同。"));
children.push(p("该构造不会引入额外依赖的原因在于：若F推不出X→a，则a不在X⁺中。C=X⁺是一个真闭集。基准行和C对应那一行在X上相同、a上不同，正好是反例。因此每条不被蕴含的规则都能被推翻。各用例的构造结果见第四章4.4节。"));

// ===== 四、实验结果与分析 =====
children.push(h1("四、实验结果与分析"));

// 4.1 ER图设计结果
children.push(h2("4.1 ER图设计结果"));
children.push(p("根据第三章的分析与设计，环球购跨境电商平台的ER图如下所示。图中使用矩形表示实体、椭圆表示属性、菱形表示联系，在联系两侧标注基数，并对主键属性添加下划线。"));
children.push(erImage());
children.push(pNoIndent("图4-1 环球购跨境电商平台ER图"));
children.push(p("图中，商品与上架记录之间为1:N联系，站点与上架记录之间也为1:N联系，两者共同表达商品与站点之间的M:N上架销售关系。商品与海外仓通过\"存放\"联系关联，当前库存数量连接于该联系，用于记录各商品在不同海外仓中的库存情况。"));
children.push(p("通过上述设计，平台中的身份认证、订单创建、商品上架、库存存放和物流配送等业务信息分别归属于对应的实体或联系。其中，将上架记录独立建模，能够避免同一商品再次上架时覆盖原有批次的时间和价格；将库存数量设置为\"存放\"联系的属性，能够区分同一商品在不同海外仓中的库存。订单与运单之间允许订单一侧暂时没有对应运单，符合订单创建后尚未发货的业务状态。各实体通过主键进行标识，各联系通过基数约束明确关联范围，为后续转换为关系模式及设置主外键约束提供依据。"));

// 4.2 候选键计算结果
children.push(h2("4.2 候选键计算结果"));
children.push(p("使用实现的候选键计算程序分别运行第三题的三个测试用例，运行命令为带keys参数的命令行调用。三个用例的全部候选键输出如下图所示。"));
children.push(insertImage('截图_第三题keys.png', 580, 280));
children.push(pNoIndent("图4-2 候选键计算程序运行结果"));
children.push(p("用例a中，A和B均为单属性候选键。从A出发可以直接得到B、C、D、E；从B出发先由B→A得到A，再由A→BCDE得到全部属性。C、D、E及其组合均无法推出A或B，因此不构成超键。"));
children.push(p("用例b中，候选键包括单属性键A、E以及复合键{B,C}和{C,D}。A通过A→BC和B→D、CD→E推出全部属性；E通过E→A同理推出。BC先由B→D得到D，再由CD→E得到E，最后由E→A得到A。CD依次使用CD→E、E→A和A→BC得到全部属性。B⁺={B,D}、C⁺={C}，二者单独均不能确定全部属性，故BC和CD均满足最小性要求。"));
children.push(p("用例c中，全部候选键均为双属性键：{A,B}、{A,D}、{B,C}、{C,D}。各单属性闭包均不等于U，因此不存在单属性候选键。AB可直接推出C、D；AD先由D→B得到B，再由AB→CD得到全部属性；BC先由C→A得到A，再由AB→CD得到全部属性；CD通过C→A、D→B得到全部属性。其余双属性组合AC、BD的闭包分别为{A,C}、{B,D}，不能确定全部属性。"));
children.push(p("三个用例的程序输出与手动闭包推导完全一致，各输出集合均满足超键性质和最小性要求，验证了候选键计算算法的正确性。"));

// 4.3 3NF判定与分解结果
children.push(h2("4.3 3NF判定与分解结果"));
children.push(p("使用实现的3NF判定与分解程序分别运行第四题的五个测试用例，程序输出每个用例的候选键、是否属于3NF、最小覆盖、违规FD和分解结果。各用例的运行结果如下。"));

children.push(h3("4.3.1 用例a：传递依赖"));
children.push(p("用例a的运行结果如下图所示。该关系的唯一候选键为{订单编号}，判定结果为不属于3NF。"));
children.push(insertImage('截图_第四题a.png', 320, 780));
children.push(pNoIndent("图4-3 第四题-a运行结果"));
children.push(p("违规依赖主要包括买家编号→买家所在国、买家所在国→关税税率及其传递推导的买家编号→关税税率等，这些依赖的左部均不是超键，右部均为非素属性，违反3NF。"));
children.push(p("分解结果为三个子关系：{买家所在国,买家编号}、{买家所在国,关税税率}、{买家编号,承运商,订单编号}。订单子关系包含原候选键，分解保持函数依赖且满足无损连接要求。"));

children.push(h3("4.3.2 用例b：已满足3NF"));
children.push(p("用例b的运行结果如下图所示。该关系的候选键为{EAN码}和{商品编号}，判定结果为属于3NF。"));
children.push(insertImage('截图_第四题b.png', 320, 460));
children.push(pNoIndent("图4-4 第四题-b运行结果"));
children.push(p("商品编号与EAN码互相确定，且均能确定商品名称和类目。所有非平凡函数依赖的左部均为超键，关系不仅满足3NF，也满足BCNF。违规FD列表为空，因此保留原关系，无需分解。"));

children.push(h3("4.3.3 用例c：复合键与部分依赖"));
children.push(p("用例c的运行结果如下图所示。该关系的唯一候选键为{仓库编号,商品编号}，判定结果为不属于3NF。"));
children.push(insertImage('截图_第四题c.png', 320, 720));
children.push(pNoIndent("图4-5 第四题-c运行结果"));
children.push(p("商品名称仅由商品编号决定，所在国家仅由仓库编号决定，均属于非素属性对候选键的部分函数依赖。因此原关系不满足2NF，也不满足3NF。"));
children.push(p("分解结果为三个子关系：{仓库编号,商品编号,库存数量}、{仓库编号,所在国家}、{商品名称,商品编号}。库存子关系包含原候选键，各子关系满足3NF，分解保持函数依赖且无损。"));

children.push(h3("4.3.4 用例d：补充候选键子关系"));
children.push(p("用例d的运行结果如下图所示。该关系的唯一候选键为{仓库编号,商品编号}，判定结果为不属于3NF。"));
children.push(insertImage('截图_第四题d.png', 320, 620));
children.push(pNoIndent("图4-6 第四题-d运行结果"));
children.push(p("商品编号能够确定类目编号及类目名称，但不能确定仓库编号，因此商品编号本身不是超键。商品编号→类目编号、类目编号→类目名称均违反3NF。"));
children.push(p("根据最小覆盖生成商品类目和类目两个子关系后，尚无子关系包含原候选键，需要补充{仓库编号,商品编号}组成的子关系。最终分解为三个子关系，各子关系满足3NF，分解保持依赖并通过无损连接验证。"));

children.push(h3("4.3.5 用例e：最小覆盖计算"));
children.push(p("用例e的运行结果如下图所示。该关系的候选键为{EAN码,订单号}和{商品号,订单号}，判定结果为不属于3NF。"));
children.push(insertImage('截图_第四题e.png', 320, 700));
children.push(pNoIndent("图4-7 第四题-e运行结果"));
children.push(p("订单号、商品号及EAN码为素属性，商品名称和数量为非素属性。商品号→EAN码、EAN码→商品号的右部为素属性，符合3NF要求；商品号→商品名称、EAN码→商品名称的左部不是超键，右部为非素属性，违反3NF。"));
children.push(p("最小覆盖包含四条规则：{商品号,订单号}→数量、{商品号}→EAN码、{EAN码}→商品号、{商品号}→商品名称。原依赖\"商品号,EAN码→商品名称\"左部冗余，\"EAN码→商品名称\"可由EAN码→商品号和商品号→商品名称推出，因此均不保留在最小覆盖中。"));
children.push(p("分解结果为两个子关系：{EAN码,商品号,商品名称}和{商品号,数量,订单号}。商品子关系中商品号和EAN码均为候选键；订单明细子关系中订单号与商品号共同确定数量。两个子关系均满足3NF，能够保持原函数依赖，并满足无损连接要求。"));

// 4.4 Armstrong关系构造结果
children.push(h2("4.4 Armstrong关系构造结果"));
children.push(p("使用实现的Armstrong关系构造程序分别运行第五题的三个测试用例，通过ConvertFrom-Json和Format-Table将输出格式化为表格形式。各用例的构造结果如下。"));

children.push(h3("4.4.1 用例a：商品→品牌→原产国→税率"));
children.push(p("用例a的Armstrong关系构造结果如下图所示。"));
children.push(insertImage('截图_第五题a.png', 580, 240));
children.push(pNoIndent("图4-8 第五题-a Armstrong关系运行结果"));
children.push(p("该关系共有5行数据，对应真闭集数量为4（∅、{税率}、{原产国,税率}、{品牌,原产国,税率}），加基准行总计5行。"));
children.push(p("从表中可以验证：商品编号唯一确定品牌，品牌唯一确定原产国，原产国唯一确定关税税率，这些规则均成立。同时，品牌相同的两行（环球品牌01）对应不同的商品编号（SKU0001和SKU0005），能够推翻品牌→商品编号的依赖；其他逆向规则同理均有反例。该关系恰好满足给定函数依赖集的逻辑蕴含，不多也不少。"));

children.push(h3("4.4.2 用例b：仓库→名称；商品+仓库→库存"));
children.push(p("用例b的Armstrong关系构造结果如下图所示。"));
children.push(insertImage('截图_第五题b.png', 580, 360));
children.push(pNoIndent("图4-9 第五题-b Armstrong关系运行结果"));
children.push(p("该关系共有11行数据。仓库编号决定仓库名称的规则成立：同一仓库编号对应的仓库名称始终相同。同时，仓库名称相同的行可以对应不同的仓库编号（如环球海外仓000出现在WH000、WH002等多个仓库编号中），能够推翻仓库名称→仓库编号的依赖。"));
children.push(p("商品编号与仓库编号共同决定库存数量的规则也成立：同一商品编号和仓库编号的组合对应唯一的库存数量。同一种商品在不同仓库中可以有不同的库存数量，符合M:N联系的语义。"));

children.push(h3("4.4.3 用例c：订单→买家→国家→税率"));
children.push(p("用例c的Armstrong关系构造结果如下图所示。"));
children.push(insertImage('截图_第五题c.png', 580, 320));
children.push(pNoIndent("图4-10 第五题-c Armstrong关系运行结果"));
children.push(p("该关系共有9行数据。订单编号决定买家编号和承运商的规则成立，买家编号决定收货国家的规则成立，收货国家决定关税税率的规则也成立。"));
children.push(p("同时，同一买家编号（如BUY00000）出现在多张订单中，能够推翻买家编号→订单编号的依赖；同一承运商（如环球物流00）对应多张不同订单，能够推翻承运商→订单编号的依赖。各非蕴含依赖均有反例，关系满足Armstrong性质。"));

// 4.5 综合核验结果
children.push(h2("4.5 综合核验结果"));
children.push(p("全部11个给定算法用例及120组固定随机种子的四属性依赖测试通过。候选键与独立穷举最小超键的方法一致；最小覆盖在所有属性子集上的闭包与原依赖一致；各分解子模式通过投影依赖的3NF判定；原依赖可由各投影依赖并集推出；chase验证无损连接；Armstrong实例对全部X⊆U及a∈U均通过\"实例满足X→a，当且仅当a∈X⁺\"检验。"));
children.push(p("第二题先说明未确认业务规则时的不可唯一确定性，再对明确声明的库位库存场景验证两个候选键I和WL。实验结果表明，各算法的实现均正确，能够处理不同类型的函数依赖和关系模式。"));

// ===== 五、实验问题与解决方法 =====
children.push(h1("五、实验问题与解决方法"));
children.push(p("在本次实验过程中，遇到了若干概念理解和算法实现方面的问题，经过分析与调试均得到解决。以下按照问题类型分别说明原因及对应的解决方法。"));

children.push(h3("5.1 样例数据唯一性与模式约束的混淆"));
children.push(p("在分析海外仓库存表的函数依赖时，容易将样例数据中观察到的列值不重复误认为是模式级别的业务约束。例如，库存数量在9行样例中各不相同，但新增一条相同数量的库存记录在业务上完全合理，因此不能仅凭样例的不重复就认定库存数量具有唯一标识作用。"));
children.push(p("解决这一问题的方法是区分实例层与模式层的规律。函数依赖是对关系模式所有合法实例均成立的约束，不能由有限样例直接证明。实验中先梳理待确认的业务规则，明确声明假设前提，再在该前提之下进行闭包计算和候选键分析，避免将偶然规律当作必然约束。"));

children.push(h3("5.2 重复上架事件的标识问题"));
children.push(p("ER图设计中，商品与站点之间存在上架销售关系，但题干同时提到\"同一商品可以在同一站点多次上架\"。如果仅用普通的M:N二元联系表示，无法区分同一商品在同一站点的不同上架批次，也就无法保存各批次的上架时间和销售价格。"));
children.push(p("解决方法是将上架事件实体化，设立上架记录实体，使用商品编号、站点编号和上架批次号组成的组合主键来区分每一次上架。这样既保留了商品与站点之间M:N的语义，又能够记录每次上架的具体信息。上架记录的属性（如销售价格、上架时间）放在该实体中，而不是放在商品或站点实体里，符合属性依附于其所描述事物的建模原则。"));

children.push(h3("5.3 候选键计算中的最小性判断"));
children.push(p("候选键计算初期，容易将\"最小\"误解为属性数量最少，从而遗漏一些长度较长的最小键。例如用例b中的{B,C}和{C,D}虽然长度为2，但它们的任何真子集都不能确定全部属性，因此仍然是候选键。"));
children.push(p("解决方法是严格按照最小性的定义进行判断：不能从集合中删除任何一个属性而仍保持超键性质。算法中按属性数量由少到多枚举组合，每当找到一个候选键，就跳过所有包含它的更大集合，这样既保证不会遗漏任何长度的最小键，又能有效剪枝。最终通过独立穷举所有最小超键的方法进行交叉验证，确保结果完整。"));

children.push(h3("5.4 3NF判定中的隐含违规依赖"));
children.push(p("3NF判定时，如果仅检查输入函数依赖集F中的规则，容易遗漏由F逻辑蕴含的违规依赖。例如，有了买家编号→买家所在国和买家所在国→关税税率，可以推出买家编号→关税税率，这条传递依赖同样违反3NF。如果只检查原始输入中的两条规则，就会漏掉这条违规。"));
children.push(p("解决方法是枚举U的全部属性子集作为左部，利用闭包计算其能够推出的所有属性，再逐一检查这些非平凡单右部依赖是否满足3NF条件。这样可以覆盖F⁺中的全部规则，确保不遗漏任何隐含的违规依赖。虽然枚举全部子集的复杂度随属性数指数增长，但对于小规模教学用例是可行的。"));

children.push(h3("5.5 分解后丢失原组合信息"));
children.push(p("在第四题d的分解中，根据最小覆盖生成了商品类目和类目两个子关系，但这两个子关系都不包含原关系的候选键（仓库编号,商品编号）。如果分解到此为止，就会丢失商品与仓库之间的对应组合信息，连接时可能产生错误的笛卡尔积组合。"));
children.push(p("解决方法是遵循合成法的完整步骤：检查生成的子关系中是否包含原关系的一个完整候选键，如果没有，就补充一张由该候选键属性组成的子关系。本题补充了{仓库编号,商品编号}子关系，保留了原关系中商品与仓库的对应组合，确保分解的无损连接性。"));

children.push(h3("5.6 Armstrong关系构造的正确性保证"));
children.push(p("Armstrong关系构造初期，如果随意生成数据或简单拼接各条反例，容易出现两种问题：要么引入题目不要求的额外函数依赖，要么违反了原有的函数依赖。前者是因为各行数据取值过于分散，意外满足了一些逆向依赖；后者则因为跨组元组合时没有统一考虑全部规则。"));
children.push(p("解决方法是采用闭集构造法：先找出所有满足C⁺=C的属性子集（闭集），以基准行为基础，对每个真闭集生成一行，闭集内的属性与基准行相同，闭集外的属性使用该行独享的新值。该方法从理论上保证既满足全部F蕴含的依赖，又能为每条非蕴含依赖提供反例。构造完成后，再通过穷举所有属性子集和单属性右部的方式，逐一验证实例满足的依赖恰好等于F的逻辑蕴含，确保结果正确。"));

children.push(h3("5.7 最小覆盖的不唯一性"));
children.push(p("最小覆盖的结果可能因处理顺序不同而有所差异。例如，在删除冗余依赖时，如果先删除商品号→商品名称还是先删除EAN码→商品名称，会保留不同的规则集合。如果仅比较输出的字面形式，可能会误以为算法实现有误。"));
children.push(p("解决方法是不要求最小覆盖字面上完全一致，而是通过功能等价性来验证。具体做法是对所有属性子集分别计算原依赖集下的闭包和最小覆盖下的闭包，如果二者对每个子集的结果都相同，则说明两个依赖集等价。通过这种方式，可以确认不同的最小覆盖形式在逻辑上是等效的，算法结果正确。"));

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
