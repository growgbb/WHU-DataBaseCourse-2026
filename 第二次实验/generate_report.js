const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
        AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
        VerticalAlign, PageBreak, LevelFormat } = require('docx');
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '第二次实验结果');
const OUTPUT = path.join(__dirname, '实验报告-第二次实验.docx');

// 字体配置
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "宋体" };
const FONT_HEADING = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "宋体" };

// 辅助函数：普通段落
function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    ...opts,
    children: [new TextRun({ text, font: FONT, size: 24, ...opts.runOpts })]
  });
}

// 辅助函数：多 run 段落
function pMulti(runs, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    ...opts,
    children: runs.map(r => new TextRun({ font: FONT, size: 24, ...r }))
  });
}

// 一级标题
function h1(text) {
  return new Paragraph({
    spacing: { before: 240, after: 120, line: 360 },
    children: [new TextRun({ text, font: FONT_HEADING, size: 32, bold: true })]
  });
}

// 二级标题
function h2(text) {
  return new Paragraph({
    spacing: { before: 200, after: 100, line: 360 },
    children: [new TextRun({ text, font: FONT_HEADING, size: 28, bold: true })]
  });
}

// 三级标题
function h3(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80, line: 360 },
    children: [new TextRun({ text, font: FONT_HEADING, size: 26, bold: true })]
  });
}

// 代码块
function codeBlock(text) {
  return new Paragraph({
    spacing: { after: 120, line: 300 },
    indent: { left: 360 },
    children: [new TextRun({ text, font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "Consolas" }, size: 20 })]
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
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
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
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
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

// 列表项
function bulletItem(text, level = 0) {
  return new Paragraph({
    spacing: { after: 80, line: 360 },
    indent: { left: 720 + level * 360, hanging: 360 },
    children: [new TextRun({ text, font: FONT, size: 24 })]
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

// ===== 封面 =====
children.push(new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "数据库系统课程实验报告", font: FONT_HEADING, size: 44, bold: true })] }));
children.push(new Paragraph({ spacing: { after: 600 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "2026 年秋季学期", font: FONT, size: 28 })] }));
children.push(new Paragraph({ spacing: { after: 120 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "姓　名：学生　　　　学　号：学号", font: FONT, size: 24 })] }));
children.push(new Paragraph({ spacing: { after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "班　级：________　　日　期：2026年11月5日", font: FONT, size: 24 })] }));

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
children.push(p("所有数据均用于教学实验，不代表真实业务记录或实际关税标准，计算过程采用不含NULL值的关系模型。对于库存表中未明确给出的业务约束，先分析现有信息能够支持的结论，再单独声明假设并进行计算，避免将样例中的偶然规律直接作为业务规则。"));
children.push(p("实验保留输入文件、属性域JSON、算法源代码及输出结果，以便重复运行和核对。候选键通过闭包和最小性检查进行验证；3NF分解检查子关系的范式、依赖保持性及无损连接性；Armstrong关系则通过枚举属性子集与单右部依赖，检查其满足的依赖是否恰好与给定依赖集的逻辑蕴含一致。"));

// ===== 三、实验内容与步骤 =====
children.push(h1("三、实验内容与步骤"));

// 3.1 ER图设计
children.push(h2("3.1 实验一：ER图设计"));
children.push(h3("逐句翻译需求"));
children.push(p("\"卖家、买家、商品、站点、订单、海外仓、运单、企业认证资料\"各自有多个需要描述的性质，适合建成实体。昵称和商品名称只是性质，不能因为是名词就都建成实体。第8章第13—15页讲实体和属性的区别。"));
children.push(p("实体属性清单（下划线为所选主键）："));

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
children.push(p("企业认证主键采用\"一份资料对应一家企业，统一社会信用代码在本题资料中唯一\"的业务解释。题干没有明说同一家企业能否多账号：若允许同一代码出现在多份不同资料中，应新增认证资料编号作主键，代码不强行唯一。这个假设必须在报告中写明。上架批次号是否全局唯一也未明示，因此采用组合标识最稳妥；若平台明确批次号全局唯一，可以单独用它作主键。"));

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
children.push(p("从业务总体看商品与站点是 M:N，但普通二元联系的一对实体通常只对应一次联系，不能丢掉\"多次上架\"这一句。因此把上架事件实体化，三列组合区分同商品同站点不同批次。售价不能放商品实体：同一商品在不同站点、不同批次可以不同价。库存数量也不能放商品实体：P1001在WH01和WH02可以分别有120和80件。"));
children.push(p("题干没有明确商品必须只由一个卖家经营，也没给订单明细、数量、成交价的规则。核心图保留已明确约束。若补画\"卖家1:N商品\"\"订单M:N商品\"，必须注明是额外假设；订单购买哪种商品在真实系统当然需要明细，但不能替题干擅自确定其具体规则。"));

children.push(erImage());

children.push(p("可编辑图另附第一题ER图.drawio。图严格采用《8——数据库设计》第7—8、11、24页的Chen记法：矩形表示实体，椭圆表示属性，菱形表示联系，两侧标注1、N或M，主键属性文字加下划线。当前库存数量的椭圆连接存放联系的菱形；上架记录以独立实体保留批次，其商品编号、站点编号、上架批次号共同组成组合主键。"));

children.push(h3("商品与站点关系的核对说明"));
children.push(p("实验题目第3页原文为\"一件商品可以在多个站点上架销售，一个站点也在销售成千上万种商品\"，因此商品与站点存在M:N的上架销售关系；同页\"商品可以存放在多个海外仓\"描述的才是物理存放关系。站点并不是海外仓，不能把两者混为一个联系。"));
children.push(p("图中使用\"商品—对应商品—上架记录—上架于—站点\"：商品与上架记录为1:N，站点与上架记录为1:N，每条记录分别属于一个商品和一个站点，由组合标识区分重复上架。这个实体化表示保留了商品与站点的M:N语义，无须另加一条重复的商品—站点普通上架联系，否则容易维护两套相互矛盾的上架信息。当前库存数量只连接商品与海外仓的存放联系。"));
children.push(p("例如商品P1001在美国站US的批次B01、B02分别形成两条上架记录；同商品也可在日本站JP形成记录。这些行同时表达多站点销售和同站点重复上架。"));
children.push(p("新版将属性排在同一高度，连接线直接通向所属实体边界，避免旧图中上层属性连线穿过下层椭圆和文字。图示基数说明与报告中各联系表一致。第一题对卖家经营商品及订单购买商品未给出明确基数与明细属性；当前图聚焦已明确规定的联系，不能把它宣称为完整生产电商系统设计。"));

children.push(h3("转成表后怎样落实约束"));
children.push(p("订单增加买家编号外键；运单增加订单编号外键，并给它加 UNIQUE 和 NOT NULL，保证每运单有订单且一个订单至多有一个运单。认证关系可在资料中加入账号标识，并声明 UNIQUE、NOT NULL；卖家必须拥有资料的另一方向强制参与，需通过事务或其他约束机制保证，单个外键不足以保证双方全参与。库存表的组合主键是商品编号、仓库编号，数量是联系属性。上架表组合主键是商品编号、站点编号、批次号。"));

// 3.2 候选键与函数依赖发现
children.push(h2("3.2 实验二：候选键与函数依赖发现"));
children.push(h3("第一部分：不补充业务条件时的分析"));
children.push(p("关系属性集为U={I,P,E,W,N,C,L,Q,D}，其中I=库存编号、P=商品编号、E=EAN码、W=仓库编号、N=仓库名称、C=所在国家、L=库位编号、Q=库存数量、D=最近盘点日期。"));
children.push(p("实验课件第5页给出9行数据，第6页要求\"结合数据样例与跨境电商业务常识\"识别函数依赖和全部候选键。因此可以提出合理的业务解释，但不能把未说明的解释写成题目已经规定的约束。依据第6章第9、13、23页，应区分当前实例中观察到的规律与关系模式中所有合法实例必须满足的依赖。"));

children.push(h3("可以从样例观察到什么"));
children.push(p("样例中同一商品编号对应相同EAN码，同一仓库编号对应相同仓库名称和国家；库存编号、库位编号、库存数量在这9行中各不重复。这说明当前样例没有违反这些相应依赖，但不能证明它们在未来所有合法记录中都成立。"));
children.push(p("例如库存数量目前都不同，当前9行上甚至满足\"库存数量→库存编号\"，但新加入另一条数量也是120的库存完全可能合理。因此不能把库存数量认定为模式候选键。同理，样例库位编号带城市前缀，不等于题干规定了它全局唯一。"));

children.push(h3("需要确认的规则"));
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
children.push(p("第一题\"记录每件商品在每个海外仓中的当前库存数量\"可以描述汇总量，第二题却另有库位字段，不能直接将前一题的汇总粒度当作本表每行的唯一性约束。"));
children.push(p("反例：同商品P1001在WH01的LA-01-01和LA-01-02分别有70和50件，分配不同库存编号。两行在商品和仓库上相同，却在库存编号上不同。这种情况没有被第二题文字排除，故PW→I没有充分依据。"));

children.push(h3("不确定情况下的作答结论"));
children.push(p("仅凭题干给出的样例，无法唯一确定完整的模式函数依赖集，因而也无法唯一确定模式的全部候选键。可以给出上述待确认依赖及其业务条件，不能将任何一套附加约束对应的键宣称为无条件答案。"));
children.push(p("若完全不把任何未确认的非平凡依赖纳入规则，形式上取F0=∅，则任意X的闭包X⁺=X，U是该形式模型中唯一候选键；它的真子集均不能推出全部U。这只是\"完全未给定非平凡依赖\"的计算结果，不是在断言实际库存业务必须用全部字段作主键。若至少确认库存编号的唯一标识语义，则I→U成立，{I}是一个候选键；其他候选键仍取决于尚未确认的规则。"));
children.push(p("题目要求对至少两个候选键写闭包过程，但信息不足时不能为了凑出两个而暗中添加约束。下面明确声明一种可能场景，在该场景下给出完整计算。"));

children.push(h3("第二部分：明确假设下的一种完整解答"));
children.push(p("以下条件仅用于本部分，不冒充题干已知条件："));
children.push(numItem("1", "I唯一标识一条当前库存记录，记录各属性都是当前值。"));
children.push(numItem("2", "P与E在本表的商品粒度上一一对应。"));
children.push(numItem("3", "W唯一标识仓库，并确定当前仓库名称N及所在国家C。"));
children.push(numItem("4", "库位编号L只在同一仓库内使用；当前每个仓库库位只对应一条库存记录，即WL→I。"));
children.push(numItem("5", "允许同商品在同仓的不同库位分别存放，因此不规定PW→I；也不规定L全局唯一。"));
children.push(numItem("6", "除下列依赖及其逻辑推论外，不另加库存数量、盘点日期、仓库名称、国家等方面的唯一性约束。"));
children.push(p("这是一种\"每仓库位记录一条库存\"的可能场景；如果实际库位允许混放多商品，第4条也需调整，结果随之改变。"));

children.push(h3("非平凡函数依赖"));
children.push(p("可取下列最小覆盖，所有右部都是单属性，所有左部均无冗余："));
["I->P", "I->W", "I->L", "I->Q", "I->D", "P->E", "E->P", "W->N", "W->C", "W,L->I"].forEach(line => children.push(codeBlock(line)));

children.push(p("其含义分别是：库存编号决定记录的商品、仓库、库位、数量、盘点日期；商品编号和EAN互相确定；仓库编号决定名称和国家；仓库编号加库位编号确定库存记录。I→E、I→N、I→C可以由传递律推出，不必在最小覆盖中重复列出。要表示全部单右部非平凡依赖，可枚举X⊆U并输出X→a，其中a∈X⁺−X。"));
children.push(p("特别注意：本组规则没有\"商品编号,仓库编号→库存编号\"。原稿据此得出的PW、EW两组键在本场景不成立。"));

children.push(h3("全部候选键"));
children.push(p("{库存编号}"));
children.push(p("{仓库编号,库位编号}"));
children.push(p("它们分别是一个单属性键和一个双属性组合键，而不是三个单属性键。"));

children.push(h3("用闭包与Armstrong公理验证两个键"));
children.push(p("验证I："));
children.push(p("初始I⁺={I}。由I→P、I→W、I→L、I→Q、I→D，得到{I,P,W,L,Q,D}；再由P→E、W→N、W→C，得到U。因此I⁺=U，I是超键。这些链式推理使用传递律，多条同左部依赖可以用合并规则汇总。空集不能启动本组任何依赖，∅⁺=∅，故I不能再删减，是候选键。"));
children.push(p("验证WL："));
children.push(p("初始(WL)⁺={W,L}。由WL→I加入I，再由I→P,W,L,Q,D加入P,Q,D，接着由P→E和W→N,C加入E,N,C，得到U。因此(WL)⁺=U，是超键。"));
children.push(p("检验最小性：W⁺={W,N,C}，缺少I等属性；L⁺={L}。二者都不是U，所以从WL中删去任何一个属性都不再是超键，WL是候选键。该推导可理解为WL→I、I→U，再用传递律得到WL→U；W、L自身属于已知集合的事实由自反律保证。"));

children.push(h3("为什么没有漏掉其他候选键"));
children.push(p("包含I的超键，只有{I}可能最小，其他都含这个更小的超键。不含I时，要产生I只能使用WL→I；在尚未得到I之前，W和L无法从别的属性推出，必须同时在初始集合中。因此不含I的任何超键都必须包含WL，最小的只有WL。故本组假设下全部候选键恰好为I与WL。"));
children.push(p("作为对照，(PW)⁺={P,W,E,N,C}，(EW)⁺={E,W,P,N,C}，均缺少I、L、Q、D，所以PW、EW都不是本场景的超键，更不是候选键。"));

children.push(h3("本题最终结论的表述"));
children.push(p("不额外确认业务规则时，题目信息不足以唯一确定全部模式候选键；在本部分明确提出的库位库存假设下，以上最小覆盖成立，全部候选键为{库存编号}和{仓库编号,库位编号}。两层结论应分别阅读，不能把假设场景的结论反写成题干事实。"));

// 3.3 候选键计算算法
children.push(h2("3.3 实验三：候选键计算算法"));
children.push(p("课件第6章第21页给闭包思路，第23—27页给候选键和分类。程序函数 closure 从已知集合开始循环扫描依赖，左部全已知才加入右部；直到一轮没有增加。不能只扫描一轮，因为后面推导出的属性可能让前面某条规则重新适用。"));
children.push(p("find_candidate_keys(U,F) 先找从未在右部出现的属性：它们不能由别的属性产生，任何键都必须直接带着。再按照补充属性数由少到多枚举。如果已有键K包含于本次X，X必然不最小，跳过；如果X闭包等于U，记录X。每个可能的最小超键都会被枚举，且不会被更小非键误删，所以完整且正确。最坏时间随属性数指数增长，这是小规模教学算法，不应宣称能快速处理上百列。"));

children.push(h3("用例a"));
children.push(p("答案 A、B。A⁺从A经A→BCDE得到ABCDE；B⁺经B→A再经A→BCDE也得到ABCDE。C、D、E均推不出A/B；任何含A或B的更大集合都不最小。"));

children.push(h3("用例b"));
children.push(p("答案 A、E、BC、CD。"));
children.push(p("A→BC，B→D，有CD后推出E，故A⁺=ABCDE。E→A后同理。BC先由B→D得到BCD，再由CD→E得到E，E→A得到全部。CD→E→A→B也得到全部。B⁺=BD，C⁺=C，D⁺=D，所以BC/CD都不能再删成员。去掉A/E后，仅由B,C,D组成的候选集合中，BD缺C无法启动CD→E，BC/CD已经覆盖剩下可行最小组合。"));

children.push(h3("用例c"));
children.push(p("答案 AB、AD、BC、CD。AB→CD；AD先由D→B得到AB；BC先由C→A得到AB；CD先得到A和B，再覆盖全部。各单属性闭包为A⁺=A，B⁺=B，C⁺=AC，D⁺=BD，均不是全部。六个二属性集合中AC只能得到AC，BD只能得到BD，其余四个是键。三属性集合都包含上述某个键，因而不最小。"));

// 3.4 3NF判定与分解
children.push(h2("3.4 实验四：3NF判定与分解"));
children.push(h3("判定规则"));
children.push(p("第7章第7—8页讲3NF；程序采用题目第11页要求的精确定义：对F⁺中每条非平凡X→a，至少满足\"X是超键\"或\"a是素属性\"。否则违规。非平凡指a不在X中；X→X里的成员永远成立，不算问题。先算全部候选键，再取所有键的属性并集，不能仅取任选的一个主键。"));
children.push(p("程序枚举所有X，闭包中不属于X且不是素属性的a，如果X闭包又不是U，就输出违规；因此真的覆盖\"所有违规FD\"，包括输入没写但能推出的依赖。只打印输入中的违规规则是不完整的。所有结果存于核验结果.json，也在下方自动结果部分逐条展开。"));

children.push(h3("分解步骤"));
children.push(numItem("1", "先算最小覆盖：右部拆单属性；逐个去左部冗余；逐条去冗余依赖。每次删完立刻更新，不能同时删去互相可替代的两条规则。见第6章第30—35页。"));
children.push(numItem("2", "对相同左部规则合并，生成包含\"左部+全部右部\"的表。"));
children.push(numItem("3", "去掉被其他表完整包含的表。"));
children.push(numItem("4", "若没有任何表包含原关系的一个候选键，补一张候选键表。这里要包含完整候选键，不能只放入\"还没出现的属性\"。见第7章第17页。"));
children.push(p("保持依赖：最小覆盖中每条规则都落在某个生成表内，等价覆盖保证原规则也可推出。无损连接：合成法结合包含候选键的子关系有理论保证；程序另做chase检查。子表3NF必须依据原F在该子表上的投影依赖判断，不能只筛选原始输入中恰好写在子表里的规则。"));

children.push(h3("a：传递依赖"));
children.push(p("唯一键是订单编号。买家编号→买家所在国和买家所在国→关税税率违规：它们左部都不能确定订单，右部也不是素属性。订单编号→买家编号/承运商合法。分成订单(订单编号,买家编号,承运商)、买家(买家编号,买家所在国)、税率(买家所在国,关税税率)。买家的国家改一次即可，无须修改每张订单。"));

children.push(h3("b：已经3NF"));
children.push(p("键为商品编号、EAN码；两者都可确定整行。所有非平凡依赖左部都是超键，实际还满足BCNF。保持原表，无须为了\"做分解题\"强行拆表。"));

children.push(h3("c：复合键与部分依赖"));
children.push(p("唯一键是(商品编号,仓库编号)。商品编号→商品名称、仓库编号→所在国家违规：它们只由联合键的一部分决定，右部是非主属性，甚至不满足2NF。分成商品(商品编号,商品名称)、仓库(仓库编号,所在国家)、库存(商品编号,仓库编号,库存数量)。库存表包含原候选键。"));

children.push(h3("d：补候选键表"));
children.push(p("唯一键是(商品编号,仓库编号)。商品编号只能推出类目编号和类目名称，无法凭空产生仓库编号，因此商品编号单独不是键。商品→类目编号、类目编号→类目名称都违规。分成商品类目(商品编号,类目编号)、类目(类目编号,类目名称)、商品仓库(商品编号,仓库编号)。最后一张表不能遗漏：否则无法保留某商品到底在哪些仓库的组合，连接可能出现错误组合。"));

children.push(h3("e：最小覆盖"));
children.push(p("键为(订单号,商品号)、(订单号,EAN码)。商品号和EAN码互相决定，因此两种组合都可确定数量。素属性是订单号、商品号、EAN码；商品名称和数量非主。商品号→EAN码、EAN码→商品号右部是素属性，合法；商品号/EAN码→商品名称违规。"));
children.push(p("可取最小覆盖：订单号,商品号→数量；商品号→EAN码；EAN码→商品号；商品号→商品名称。商品号,EAN码→商品名称左部冗余；EAN码→商品名称可经EAN码→商品号→商品名称推出，可删除。若删除顺序不同，也可能保留EAN码→商品名称，仍可能等价正确，最小覆盖不唯一。"));
children.push(p("分成商品(商品号,EAN码,商品名称)与订单明细(订单号,商品号,数量)。前表商品号/EAN码均为键，后表联合键决定数量，均为3NF，并保留原依赖及无损连接。"));

// 3.5 Armstrong关系构造
children.push(h2("3.5 实验五：Armstrong关系构造"));
children.push(h3("题目究竟要什么"));
children.push(p("课件第6章第39页定义是双向的：满足F推出的所有规则，也必须让F推不出的规则全部被反例推翻。只随机生成几行满足F的数据不够。例如让每行商品编号、品牌都不同，会意外满足品牌→商品编号，而题目不保证它。"));
children.push(p("本次使用当前对话大语言模型设计语义域，再以JSON文件交给程序读取，属于题目允许的\"对话工具\"。保留了三个第五题-*-LLM域值.json文件。商品编号为SKU字符串，仓库/买家/订单编号各有前缀；税率为不同百分比；库存为非负整数。品牌、仓库和承运商采用虚构名称，国家取实际国家名。域内各值不重复不代表数据表一列不允许重复！相反，重复是反例构造必需的。"));
children.push(p("这些是教学域，不代表真实关税政策。题目已指定\"原产国→税率\"等简化规则，不应擅自把现实政策规则加进F，否则就改变了问题。"));

children.push(h3("Armstrong关系构造算法"));
children.push(p("枚举U所有子集C，计算C⁺；只保留C⁺=C的集合，叫闭集。闭集意思是\"使用所有依赖，也不能从它往外推出更多列\"。排除U本身。先建一行基准行，所有列用各自域的第0个值。对每个真闭集C再建一行：C内列和基准行相同；C外列换成该行专属的新值，不同新行之间不能复用非基准值。所需每列值数至多为\"真闭集数量+1\"；程序按此数量检查域值是否充足。"));
children.push(p("为什么满足F：任何两行相同的列集，要么是C，要么是两个闭集的交集；闭集的交集仍是闭集。若在X上相同且F推出X→a，闭包性质保证a也在相同列集里，所以a不会不同。"));
children.push(p("为什么不多出FD：若F推不出X→a，则a不在X⁺中。C=X⁺是一个真闭集。基准行和C对应那一行在X上相同、a上不同，正好是反例。因此每条不被蕴含的规则都能被推翻。"));
children.push(p("边界：F可以包含∅→a，表示a必须恒定，此时所有闭集都包含a，算法也保持该列恒定。若没有真闭集，只需一行。这比把每个闭集的\"两行反例\"简单随意拼起来可靠，跨组元组也必须满足F。"));

children.push(h3("三个用例"));
children.push(p("(a) 商品编号→品牌→原产国→关税税率。真闭集是∅、{税率}、{原产国,税率}、{品牌,原产国,税率}，加基准行总计5行。特别看\"品牌相同、商品编号不同\"的两行，能推翻品牌→商品编号；其他逆向规则同理。"));
children.push(p("(b) 仓库编号→仓库名称；商品编号,仓库编号→库存数量。构造结果11行。仓库名称相同可以对应不同仓库编号；同商品在不同仓库可以有不同库存。只要同一商品和同一仓库都相同，库存数量必须相同。"));
children.push(p("(c) 订单编号→买家编号，买家编号→收货国家，收货国家→关税税率，订单编号→承运商。构造结果9行。一个买家可出现多张订单；同一个承运商也可对应多张订单，不能无意加上承运商→订单编号。"));

// ===== 四、实验结果展示 =====
children.push(h1("四、实验结果展示"));
children.push(p("下列结果由配套程序运行后生成。候选键、违规依赖、最小覆盖和分解均按用例列出，Armstrong关系以完整数据表展示；ER图见3.1。未将文本结果伪称为软件截图。"));

// 第三题-a
children.push(h2("第三题-a"));
children.push(p("题目输入："));
["A,B,C,D,E", "A->B,C,D,E", "B->A"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{A}、{B}。"));

// 第三题-b
children.push(h2("第三题-b"));
children.push(p("题目输入："));
["A,B,C,D,E", "A->B,C", "C,D->E", "B->D", "E->A"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{A}、{E}、{B,C}、{C,D}。"));

// 第三题-c
children.push(h2("第三题-c"));
children.push(p("题目输入："));
["A,B,C,D", "A,B->C,D", "C->A", "D->B"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{A,B}、{A,D}、{B,C}、{C,D}。"));

// 第四题-a
children.push(h2("第四题-a"));
children.push(p("题目输入："));
["订单编号,买家编号,买家所在国,关税税率,承运商", "订单编号->买家编号", "买家编号->买家所在国", "买家所在国->关税税率", "订单编号->承运商"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{订单编号}。"));
children.push(p("判定：不属于3NF。"));
children.push(p("最小覆盖："));
children.push(bulletItem("{订单编号} → 买家编号"));
children.push(bulletItem("{买家编号} → 买家所在国"));
children.push(bulletItem("{买家所在国} → 关税税率"));
children.push(bulletItem("{订单编号} → 承运商"));
children.push(p("全部非平凡单右部违规FD（每条原因均为左部不是超键且右部非素属性）："));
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
children.push(p("分解及子表投影依赖："));
children.push(bulletItem("R1{买家所在国,买家编号}；投影依赖的最小覆盖：{买家编号}→买家所在国。"));
children.push(bulletItem("R2{买家所在国,关税税率}；投影依赖的最小覆盖：{买家所在国}→关税税率。"));
children.push(bulletItem("R3{买家编号,承运商,订单编号}；投影依赖的最小覆盖：{订单编号}→承运商；{订单编号}→买家编号。"));

// 第四题-b
children.push(h2("第四题-b"));
children.push(p("题目输入："));
["商品编号,EAN码,商品名称,类目", "商品编号->EAN码", "EAN码->商品编号", "商品编号->商品名称,类目"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{EAN码}、{商品编号}。"));
children.push(p("判定：属于3NF。"));
children.push(p("最小覆盖："));
children.push(bulletItem("{商品编号} → EAN码"));
children.push(bulletItem("{EAN码} → 商品编号"));
children.push(bulletItem("{商品编号} → 商品名称"));
children.push(bulletItem("{商品编号} → 类目"));
children.push(p("全部非平凡单右部违规FD：无。"));
children.push(p("分解及子表投影依赖："));
children.push(bulletItem("R1{EAN码,商品名称,商品编号,类目}；投影依赖的最小覆盖：{商品编号}→类目；{EAN码}→商品编号；{商品编号}→商品名称；{商品编号}→EAN码。"));

// 第四题-c
children.push(h2("第四题-c"));
children.push(p("题目输入："));
["商品编号,仓库编号,商品名称,所在国家,库存数量", "商品编号->商品名称", "仓库编号->所在国家", "商品编号,仓库编号->库存数量"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{仓库编号,商品编号}。"));
children.push(p("判定：不属于3NF。"));
children.push(p("最小覆盖："));
children.push(bulletItem("{商品编号} → 商品名称"));
children.push(bulletItem("{仓库编号} → 所在国家"));
children.push(bulletItem("{仓库编号,商品编号} → 库存数量"));
children.push(p("全部非平凡单右部违规FD："));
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
children.push(p("分解及子表投影依赖："));
children.push(bulletItem("R1{仓库编号,商品编号,库存数量}；投影依赖的最小覆盖：{仓库编号,商品编号}→库存数量。"));
children.push(bulletItem("R2{仓库编号,所在国家}；投影依赖的最小覆盖：{仓库编号}→所在国家。"));
children.push(bulletItem("R3{商品名称,商品编号}；投影依赖的最小覆盖：{商品编号}→商品名称。"));

// 第四题-d
children.push(h2("第四题-d"));
children.push(p("题目输入："));
["商品编号,类目编号,类目名称,仓库编号", "商品编号->类目编号", "类目编号->类目名称"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{仓库编号,商品编号}。"));
children.push(p("判定：不属于3NF。"));
children.push(p("最小覆盖："));
children.push(bulletItem("{商品编号} → 类目编号"));
children.push(bulletItem("{类目编号} → 类目名称"));
children.push(p("全部非平凡单右部违规FD："));
[
  "{商品编号} → 类目名称",
  "{商品编号} → 类目编号",
  "{类目编号} → 类目名称",
  "{仓库编号,类目编号} → 类目名称",
  "{商品编号,类目名称} → 类目编号",
  "{商品编号,类目编号} → 类目名称"
].forEach(item => children.push(bulletItem(item)));
children.push(p("分解及子表投影依赖："));
children.push(bulletItem("R1{仓库编号,商品编号}；投影依赖的最小覆盖：无。"));
children.push(bulletItem("R2{商品编号,类目编号}；投影依赖的最小覆盖：{商品编号}→类目编号。"));
children.push(bulletItem("R3{类目名称,类目编号}；投影依赖的最小覆盖：{类目编号}→类目名称。"));

// 第四题-e
children.push(h2("第四题-e"));
children.push(p("题目输入："));
["订单号,商品号,EAN码,商品名称,数量", "订单号,商品号->数量", "商品号->EAN码", "EAN码->商品号", "商品号->商品名称", "EAN码->商品名称", "商品号,EAN码->商品名称"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{EAN码,订单号}、{商品号,订单号}。"));
children.push(p("判定：不属于3NF。"));
children.push(p("最小覆盖："));
children.push(bulletItem("{商品号,订单号} → 数量"));
children.push(bulletItem("{商品号} → EAN码"));
children.push(bulletItem("{EAN码} → 商品号"));
children.push(bulletItem("{商品号} → 商品名称"));
children.push(p("全部非平凡单右部违规FD："));
[
  "{EAN码} → 商品名称",
  "{商品号} → 商品名称",
  "{EAN码,商品号} → 商品名称",
  "{EAN码,数量} → 商品名称",
  "{商品号,数量} → 商品名称",
  "{EAN码,商品号,数量} → 商品名称"
].forEach(item => children.push(bulletItem(item)));
children.push(p("分解及子表投影依赖："));
children.push(bulletItem("R1{EAN码,商品号,商品名称}；投影依赖的最小覆盖：{商品号}→商品名称；{EAN码}→商品号；{商品号}→EAN码。"));
children.push(bulletItem("R2{商品号,数量,订单号}；投影依赖的最小覆盖：{商品号,订单号}→数量。"));

// 第五题-a
children.push(h2("第五题-a"));
children.push(p("题目输入："));
["商品编号,品牌,原产国,关税税率", "商品编号->品牌", "品牌->原产国", "原产国->关税税率"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{商品编号}。"));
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
children.push(p("题目输入："));
["商品编号,仓库编号,仓库名称,库存数量", "仓库编号->仓库名称", "商品编号,仓库编号->库存数量"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{仓库编号,商品编号}。"));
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
children.push(p("题目输入："));
["订单编号,买家编号,收货国家,关税税率,承运商", "订单编号->买家编号", "买家编号->收货国家", "收货国家->关税税率", "订单编号->承运商"].forEach(l => children.push(codeBlock(l)));
children.push(p("全部候选键：{订单编号}。"));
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
