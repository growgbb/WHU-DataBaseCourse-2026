# SQL 期末复习讲义

## 目录

- [第一章　校园数据库综合练习](#ch1)
  - [题目背景与表结构](#schema)
  - [全部题目](#questions)
  - [参考答案](#answers)
- [第二章　语法与概念易错点](#ch2)
- [第三章　解题思路与常用模板](#ch3)
- [第四章　给出SQL 语法速查](#ch4)

| 题号    | 内容        | 练习         | 解答         |
| ----- | --------- | ---------- | ---------- |
| 01～18 | 学生、课程与成绩  | [题目](#q1)  | [答案](#a1)  |
| 19～28 | 选课条件与课程集合 | [题目](#q19) | [答案](#a19) |
| 29～35 | 勤工助学      | [题目](#q29) | [答案](#a29) |
| 36～50 | 校园商店与订单   | [题目](#q36) | [答案](#a36) |
| 51～55 | 设备型号与厂商   | [题目](#q51) | [答案](#a51) |
| 56～60 | 工程供货      | [题目](#q56) | [答案](#a56) |
| 61～67 | 视图与权限     | [题目](#q61) | [答案](#a61) |
| 68～69 | 建表与完整性约束  | [题目](#q68) | [答案](#a68) |
| 70～72 | 触发器       | [题目](#q70) | [答案](#a70) |
| 73～75 | 校园卡消费与事务  | [题目](#q73) | [答案](#a73) |

<a id="ch1"></a>

## 第一章　校园数据库综合练习

<a id="schema"></a>

### 题目背景与表结构

一所大学用学号记录学生在校期间的选课、兼职、购物和食堂消费情况。假如李明的学号是 S001，他选了三门课，在校内商店下过两次订单，还办了一张校园卡，那么学生表中只有一条李明的资料，订单表中有两条他的订单，校园卡表中有一条他的办卡记录。这些表中的 `sid` 都填 S001。即使另一个学生也叫李明，两人的记录也不会混在一起。

下面各表中，**粗体字段**表示主键。几个字段一起加粗时，它们合起来才能确定一条记录。除题目明确承接上一题外，各题都以原始数据为准。

#### 教务处怎样登记选课和考试

| 表及字段                                                 | 字段含义                                      |
| ---------------------------------------------------- | ----------------------------------------- |
| Dept(**did**, dname, address, phone)                 | 学院编号、学院名称、办公地址、联系电话                       |
| Student(**sid**, sname, age, sex, city, street, did) | 学号、姓名、年龄、性别、居住城市、街道、所在学院编号                |
| Course(**cid**, cname, credit, did, pre)             | 课程号、课程名、学分、开课学院编号、直接先修课的课程号。没有先修课时 pre 为空 |
| SC(**sid, cid, etime**, ug, tg, score)               | 学号、课程号、考试时间、平时分、卷面分、总评成绩。题目中单说“成绩”时指总评    |

学校用 CS、IS、MA、PH、003 分别表示计算机学院、信息学院、数学系、哲学系和信息学部。例如，一名数学系学生选修了计算机学院的“操作系统”，他的 Student.did 是 MA，这门课的 Course.did 是 CS。两者可以不同。

学生每参加一次考试，教务处就登记一条记录。尚未公布的分数可以为空。下面是 S001 的几条登记，省略了平时分和卷面分。

| 学号   | 课程号   | 考试时间             | 总评成绩 |
| ---- | ----- | ---------------- | ----:|
| S001 | CS101 | 2026-01-08 09:00 | 50   |
| S001 | CS101 | 2026-03-02 14:00 | 80   |
| S001 | CS102 | 2026-06-19 09:00 | 90   |
| S001 | C01   | 2026-06-22 09:00 | 尚未公布 |

S001 选了三门课，其中 CS101 考了两次。按历次成绩算，平均分是 (50 + 80 + 90) ÷ 3，约为 73.33 分。如果题目要求每门只取最高分，平均分则是 (80 + 90) ÷ 2，即 85 分。C01 已经选过，暂时没有分数，不参与这两次计算。

#### 勤工助学中心怎样记录工作关系

| 表及字段                       | 字段含义             |
| -------------------------- | ---------------- |
| Firm(**fid**, fname, city) | 单位编号、单位名称、单位所在城市 |
| Job(**sid**, fid, salary)  | 学生学号、工作单位编号、月工资  |
| Boss(**sid**, mid)         | 学生学号、直属经理的学号     |

每名学生至多有一份在职记录。经理也是参加勤工助学的学生。一行 Boss(S001, S008) 表示 S001 的经理是 S008。查两人的住址时，要用这两个学号分别去学生表中找。比较工资时，同一单位的员工以 Job.fid 相同为准。

#### 校园商店怎样记录购买和代理业务

| 表及字段                                         | 字段含义                                |
| -------------------------------------------- | ----------------------------------- |
| Goods(**gid**, gname, color, price)          | 商品号、商品名、颜色、单价                       |
| Agent(**aid**, aname, city)                  | 代理人编号、姓名、所在城市                       |
| Orders(**oid**, sid, aid, gid, od, mth, qty) | 订单号、顾客学号、经办代理人编号、商品号、订购日期、登记月份、购买件数 |

全校学生都可以在商店购物，因此要查从未购物的人，学生名单也包括在查询范围内。订单里的 sid 就是顾客的学号，商品号用 gid 表示。每张订单只买一种商品，一次可以买多件。假设 G2 每件 8 元，某人分两次买了 3 件和 5 件，他下了 2 单，买了 8 件，共花 64 元。练习期间商品单价不变。旧订单可能只登记了日期，月份栏仍为空。

#### 设备目录与工程采购

| 表及字段                                             | 字段含义                          |
| ------------------------------------------------ | ----------------------------- |
| Product(**model**, maker, kind)                  | 设备型号、厂商名称、设备类别                |
| PC(**model**, speed, ram, hd, price)             | 台式机型号、处理器速度、内存容量、硬盘容量、价格      |
| Laptop(**model**, speed, ram, hd, screen, price) | 笔记本型号、处理器速度、内存容量、硬盘容量、屏幕尺寸、价格 |
| Printer(**model**, color, price)                 | 打印机型号、是否支持彩色打印、价格             |
| Vendor(**vid**, vname, status, city)             | 供应商号、供应商名称、状态值、所在城市           |
| Project(**jid**, jname, city)                    | 工程号、工程名称、施工城市                 |
| Supply(**vid, gid, jid**, qty)                   | 供应商号、商品号、工程号、累计供应数量           |

商店另有一份设备报价目录。每个型号在 Product 中登记一次，类别为 PC、Laptop 或 Printer，并且仅在对应的设备表中登记参数和价格。型号 model 和商店订单中的商品号 gid 是两个不同的编号，本题不需要在两套编号间换算。

学校工程采购使用 Goods 的商品编号。例如 Supply(V1, G2, J1, 30) 表示 V1 向 J1 供应过 30 件 G2。如果 V1 还向 J2 供应过 20 件 G2，就另有一条记录。两项工程合计为 50 件。供应商状态异常时，学校会将相应数量改为 NULL，表示数量待核实。

#### 校园卡与食堂

| 表及字段                                 | 字段含义                  |
| ------------------------------------ | --------------------- |
| Card(**kno**, sid, balance)          | 卡号、持卡人学号、余额           |
| Hall(**hid**, hname, campus)         | 食堂编号、食堂名称、所属校区编号      |
| Pay(**tx**, kno, hid, amount, atime) | 消费流水号、卡号、食堂编号、金额、交易时间 |

学生可以暂未办卡，办卡后每人至多持有一张卡。每刷一次卡，食堂就记录一笔交易。流水只登记卡号，查消费人所属学院时，先根据卡号找到持卡学生，再查这名学生的学院编号。

<a id="questions"></a>

### 全部题目

<a id="q1"></a>

#### 学生、课程与成绩

**01．** 查询全体学生的学号和姓名。

**02．** 查询计算机学院（CS）学生的姓名和年龄。

**03．** 查询年龄在 18 至 20 岁之间的学生，列出全部信息，包括恰好 18 岁和 20 岁的学生。

**04．** 查询姓名中第二个字为“丽”的学生，列出全部信息。

**05．** 查询选修 C01 的学生学号和每次考试的成绩。按成绩从高到低排列，成绩相同时按学号升序排列，尚未出分的记录排在最后。

**06．** 列出每名学生的学号、选课门数和平均成绩。同一门课只计一门，每次已公布的成绩均参与平均。未选课的学生也要列出，门数为 0，平均成绩留空。

**07．** 查询平均成绩高于 70 分的学生，列出学号和平均成绩。

**08．** 查询选修“数据库”的学生姓名及其历次成绩。

**09．** 分别查询信息学院（IS）全体学生的详细信息，以及选修过“数据库系统”的学生姓名。后一项中，每名学生只列一次。

**10．** 列出计算机学院开设的所有课程的详细信息。

**11．** 查询选修“操作系统”的非计算机学院学生，列出姓名、每次成绩和学生所在学院的全部信息。

**12．** 查询选修了至少三门不同课程的学生学号。

**13．** 查询在同一门课上补考至少两次的学生，列出姓名、课程名和学生所在学院的名称。假设每条登记都对应一次实际考试，第一次为初考，其余为补考。

**14．** 列出每门课的名称、直接先修课名以及直接先修课的先修课名。没有相应先修课时保留该行，缺少的名称留空。

**15．** 查询学分不少于 2 的课程的选修情况，列出学生姓名、课程名及每次成绩。

**16．** 查询开课数不超过 10 门的学院，列出学院编号、名称和开课数。尚未开课的学院也要列出。

**17．** 核对学生和学院两份名单，列出学号、姓名、学院编号和学院名称。即使学生暂未分配学院，或学院尚无学生，也要保留相应记录。本题假设两份名单尚未建立外键约束。

**18．** 统计 C01 的成绩分布。每人取最高分，分别统计 90 分及以上、80 至不足 90、70 至不足 80、60 至不足 70、低于 60 分的人数。已选课但所有成绩均为空的人数另列。

<a id="q19"></a>

#### 选课条件与课程集合

**19．** 查询从未选修过任何课程的学生姓名。

**20．** 查询选修过 CS101 但从未选修 CS102 的学生，列出姓名、CS101 的历次成绩和学生所在学院的名称。

**21．** 查询选修过全校所有课程的学生姓名。只要选过就算，不要求及格。

**22．** 在计算机学院的学生中，查询选修过本学院开设的全部课程的学生姓名。允许他们另外选修其他学院的课。

**23．** 查询所有选修了 S001 所选全部课程的学生学号。允许多选，也包括 S001 本人。

**24．** 查询所选课程与 S001 完全相同的学生学号，包括 S001 本人。忽略同一门课的重修次数。

**25．** 查询其他学院中年龄比信息学院每一名学生都大的学生，列出学号、姓名和年龄。

**26．** 查询至少有一次考试成绩低于 60 分的课程，列出课程的全部信息。

**27．** 查询计算机学院和哲学系分别都有超过两名学生选修的课程号。同一人重复修读只计一次。

**28．** 查询计算机学院学生选过、数学系学生从未选过的课程号。

<a id="q29"></a>

#### 勤工助学

**29．** 查询居住城市与工作单位所在城市相同的学生，列出学号和姓名。

**30．** 查询与直属经理住在同一城市、同一街道的学生，列出学号和姓名。

**31．** 查询月工资高于本人所在单位平均月工资的学生，列出姓名和学号。计算平均工资时包括本人。

**32．** 在已雇用学生的单位中，查询每月工资总额最低的单位名称。若有并列，全部列出。

**33．** 将 First Bank Corporation 所有学生员工的月工资提高 10%。

**34．** 将 First Bank Corporation 中担任直属经理的学生的月工资提高 10%。不论管理多少人，每位经理只加薪一次。

**35．** 删除学生在 Small Bank Corporation 的任职记录，保留学生和单位的基本信息。

<a id="q36"></a>

#### 校园商店与订单

**36．** 查询商店经营的商品有哪些颜色，每种颜色只列一次。

**37．** 查询名称以“螺”字开头的商品，列出全部商品信息。

**38．** 查询没有登记订购月份的订单，列出全部订单信息。

**39．** 查询至少有两名代理人的城市，列出城市名称及代理人数。

**40．** 列出从未下过订单的学生的全部信息。

**41．** 先计算有过订单的顾客平均每人下了多少单，再列出订单数高于这个平均数的顾客学号，以及各自比平均数多出的单数。

**42．** 查询买过 G2 或 G4 的顾客姓名。两种都买过的顾客也只列一次。

**43．** 查询既买过 G2 又买过 G4 的顾客学号，两种商品可以分次购买。

**44．** 查询从未买过 G2 的顾客姓名，包括从未下过订单的学生。

**45．** 统计每名顾客在每种商品上的累计花费，列出顾客姓名、商品名称和总金额。只列出实际购买过的组合。

**46．** 查询累计售出不足 100 件的商品名称，包括从未售出的商品。

**47．** 学号为 C1 的学生于 2024 年 4 月 1 日通过代理人 A1 购买了 5 件 G2。请插入订单 O8，并登记订购月份。

**48．** 学号为 C1 的学生实际年龄为 52 岁，系统误录为 25 岁。请仅在原值为 25 时更正。

**49．** 删除从未被购买且没有工程供货记录的商品。

**50．** 商品 P3 停售。请删除它的全部订单、工程供货记录及商品资料，确保这些操作一起成功或一起撤销。

<a id="q51"></a>

#### 设备型号与厂商

**51．** 查询厂商 C 生产的所有设备的型号和价格，涵盖台式机、笔记本和打印机。

**52．** 查询只生产笔记本的厂商名称。厂商可以生产多种型号的笔记本。

**53．** 找出处理器速度相同、内存容量也相同的台式机型号对。同一型号不能与自身配对，每对只列一次。

**54．** 查询生产至少三种型号笔记本的厂商名称。

**55．** 查询同时生产台式机、笔记本和打印机的厂商名称。

<a id="q56"></a>

#### 工程供货

**56．** 查询供应商张军为哪些工程供应了哪些商品，列出工程号、商品号和供应数量。

**57．** 查询既为 J1 又为 J2 供过货的供应商号，允许该供应商还为其他工程供货。

**58．** 查询从未供应过红色商品的供应商号和名称，包括尚未供过货的供应商。

**59．** 查询供应商与收货工程在同一城市的供货记录，列出不重复的商品号。

**60．** 按供应商和商品统计向各工程供应的总数量，列出供应商号、商品号和总数量。先按供应商号升序，同一供应商的商品按总数量降序排列，总量相同时按商品号升序排列。

<a id="q61"></a>

#### 视图与权限

**61．** 建立视图 CSStudent，仅列出计算机学院学生的学号、姓名和年龄。

**62．** 建立视图 StudentAvg，列出有选课记录的学生的学号和平均成绩。再利用该视图查询平均成绩高于 70 分的学生学号。

**63．** 用户 U1 需要查看课程 C1 的学号和成绩。请授予相应权限，不得让该用户看到其他课程的成绩。

**64．** 允许所有数据库用户查询北京代理人的全部资料，但不授予查询其他城市代理人资料的权限。

**65．** 授予 U1 查询学生住址的权限。住址由城市和街道组成，不开放学生表的其他列。

**66．** 授予 U1 和 U2 删除供应商记录、修改供应商所在城市的权限，并允许两人将这些权限授予其他用户。

**67．** 在上一题的授权基础上，收回 U1 转授这两项权限的资格，保留其本人的使用权，并级联撤销仅依赖这次转授的权限。

<a id="q68"></a>

#### 建表与完整性约束

**68．** 假设学院表已存在，请建立学生、校园卡、食堂和消费流水四张表。学生年龄须在 0 至 150 岁之间。每张卡必须属于一名学生，每名学生至多持有一张卡。余额默认为 0 且不得为负，消费金额必须大于 0。请定义主键、外键和必要的约束。

**69．** 已知学生表和课程表已建立，请建立允许重修的 SC 表。同一名学生在同一门课的不同考试用时间区分，三项成绩可空，有值时均在 0 到 100 之间。删除学生时同步删除其成绩，有选课记录的课程不得直接删除。为主键、外键和总评范围约束命名。

<a id="q70"></a>

#### 触发器

**70．** 编写触发器，在插入考试记录时自动计算总评。卷面分低于 55 分时，总评等于卷面分；否则平时分占 30%，卷面分占 70%。

**71．** 编写触发器。当供应商的状态值发生变化且新值小于 0 时，将该供应商在供货表中的所有供应数量改为 NULL，保留记录。

**72．** 建立成绩变动日志表并编写触发器。若总评提高且新分数达到或超过原分数的 110%，记录学号、课程号、考试时间、旧分数和新分数。

<a id="q73"></a>

#### 校园卡消费与事务

**73．** 学生持 K1 卡在 H1 食堂消费 12 元，流水号为 T001。请写出读取余额、扣款、登记消费和提交事务的过程，说明卡不存在、余额不足或登记失败时如何处理。

**74．** 统计信息学部（003）学生今天在各食堂的消费总额，列出食堂名称和总金额。没有这类消费的食堂显示 0 元。

**75．** 按学生所属院系统计每笔食堂消费的平均金额，列出院系编号、名称和平均金额，按平均金额降序排列。未发生消费的院系也要列出，平均金额留空并排在最后。

<a id="answers"></a>

### 参考答案

<a id="a1"></a>

#### 学生、课程与成绩

##### 01．查询全体学生的学号和姓名。

```sql
SELECT sid,sname FROM Student;
```

##### 02．查询计算机学院（CS）学生的姓名和年龄。

```sql
SELECT sname,age FROM Student WHERE did='CS';
```

##### 03．查询年龄在 18 至 20 岁之间的学生，列出全部信息，包括恰好 18 岁和 20 岁的学生。

```sql
SELECT * FROM Student WHERE age BETWEEN 18 AND 20;
-- B
SELECT * FROM Student WHERE age>=18 AND age<=20;
```

##### 04．查询姓名中第二个字为“丽”的学生，列出全部信息。

```sql
SELECT * FROM Student WHERE sname LIKE '_丽%';
```

##### 05．查询选修 C01 的学生学号和每次考试的成绩。按成绩从高到低排列，成绩相同时按学号升序排列，尚未出分的记录排在最后。

```sql
SELECT sid,score FROM SC WHERE cid='C01'
ORDER BY CASE WHEN score IS NULL THEN 1 ELSE 0 END,score DESC,sid;
```

##### 06．列出每名学生的学号、选课门数和平均成绩。同一门课只计一门，每次已公布的成绩均参与平均。未选课的学生也要列出，门数为 0，平均成绩留空。

```sql
SELECT s.sid,COUNT(DISTINCT x.cid) AS n,AVG(x.score) AS av
FROM Student s LEFT JOIN SC x ON x.sid=s.sid GROUP BY s.sid;
-- B 先聚合再补齐
SELECT s.sid,COALESCE(t.n,0) AS n,t.av
FROM Student s LEFT JOIN
 (SELECT sid,COUNT(DISTINCT cid) AS n,AVG(score) AS av FROM SC GROUP BY sid) t
 ON t.sid=s.sid;
```

> 没选课是 0 门，平均分没有定义，保留 NULL。若每门只取最好成绩，先按 sid,cid 求 MAX(score)，再按 sid 求平均。

##### 07．查询平均成绩高于 70 分的学生，列出学号和平均成绩。

```sql
SELECT sid,AVG(score) AS av FROM SC GROUP BY sid HAVING AVG(score)>70;
-- B 外层把均分当普通列
SELECT * FROM (SELECT sid,AVG(score) AS av FROM SC GROUP BY sid) t WHERE av>70;
```

##### 08．查询选修“数据库”的学生姓名及其历次成绩。

```sql
SELECT s.sname,x.score FROM Student s JOIN SC x ON s.sid=x.sid
JOIN Course c ON c.cid=x.cid WHERE c.cname='数据库';
-- B 逗号连接
SELECT s.sname,x.score FROM Student s,SC x,Course c
WHERE s.sid=x.sid AND x.cid=c.cid AND c.cname='数据库';
-- C 只需课程号集合
SELECT s.sname,x.score FROM Student s JOIN SC x ON x.sid=s.sid
WHERE x.cid IN (SELECT cid FROM Course WHERE cname='数据库');
```

##### 09．分别查询信息学院（IS）全体学生的详细信息，以及选修过“数据库系统”的学生姓名。后一项中，每名学生只列一次。

```sql
SELECT * FROM Student WHERE did='IS';
SELECT s.sname FROM Student s WHERE EXISTS
 (SELECT 1 FROM SC x JOIN Course c ON x.cid=c.cid
  WHERE x.sid=s.sid AND c.cname='数据库系统');
```

> 关系代数对照：σ_{did='IS'}(Student)；π_{sname}(Student ⋈_{Student.sid=SC.sid} SC ⋈_{SC.cid=Course.cid} σ_{cname='数据库系统'}(Course))。若要求姓名集合，在第二句加 DISTINCT。

##### 10．列出计算机学院开设的所有课程的详细信息。

```sql
SELECT * FROM Course WHERE did='CS';
-- B 只知道院名时
SELECT c.* FROM Course c JOIN Dept d ON d.did=c.did WHERE d.dname='计算机学院';
```

##### 11．查询选修“操作系统”的非计算机学院学生，列出姓名、每次成绩和学生所在学院的全部信息。

```sql
SELECT s.sname,x.score,d.* FROM Student s JOIN SC x ON s.sid=x.sid
JOIN Course c ON c.cid=x.cid JOIN Dept d ON d.did=s.did
WHERE s.did<>'CS' AND c.cname='操作系统';
```

> “非计算机”限定学生。若限定开课方才写 c.did。

##### 12．查询选修了至少三门不同课程的学生学号。

```sql
SELECT sid FROM SC GROUP BY sid HAVING COUNT(DISTINCT cid)>=3;
```

##### 13．查询在同一门课上补考至少两次的学生，列出姓名、课程名和学生所在学院的名称。假设每条登记都对应一次实际考试，第一次为初考，其余为补考。

```sql
WITH r AS (SELECT sid,cid FROM SC GROUP BY sid,cid HAVING COUNT(*)>=3)
SELECT s.sname,c.cname,d.dname FROM r JOIN Student s ON s.sid=r.sid
JOIN Course c ON c.cid=r.cid JOIN Dept d ON d.did=s.did;
-- B 相关计数
SELECT s.sname,c.cname,d.dname FROM Student s JOIN Dept d ON d.did=s.did
CROSS JOIN Course c WHERE
 (SELECT COUNT(*) FROM SC x WHERE x.sid=s.sid AND x.cid=c.cid)>=3;
```

> 假定每行是一次实际考试，初考一次加补考两次。若存在未考的占位行，改数 COUNT(score)。把 score 放进分组会拆散不同分数的考试。

##### 14．列出每门课的名称、直接先修课名以及直接先修课的先修课名。没有相应先修课时保留该行，缺少的名称留空。

```sql
SELECT c.cname,p.cname AS first_pre,q.cname AS second_pre
FROM Course c LEFT JOIN Course p ON c.pre=p.cid LEFT JOIN Course q ON p.pre=q.cid;
```

##### 15．查询学分不少于 2 的课程的选修情况，列出学生姓名、课程名及每次成绩。

```sql
SELECT s.sname,c.cname,x.score FROM SC x JOIN Student s ON x.sid=s.sid
JOIN Course c ON x.cid=c.cid WHERE c.credit>=2;
```

##### 16．查询开课数不超过 10 门的学院，列出学院编号、名称和开课数。尚未开课的学院也要列出。

```sql
WITH a AS (SELECT d.did,d.dname,c.cid FROM Dept d LEFT JOIN Course c ON d.did=c.did),
b AS (SELECT did,dname,COUNT(cid) AS n FROM a GROUP BY did,dname)
SELECT * FROM b WHERE n<=10;
-- B
SELECT d.did,d.dname,COUNT(c.cid) AS n FROM Dept d LEFT JOIN Course c ON d.did=c.did
GROUP BY d.did,d.dname HAVING COUNT(c.cid)<=10;
```

##### 17．核对学生和学院两份名单，列出学号、姓名、学院编号和学院名称。即使学生暂未分配学院，或学院尚无学生，也要保留相应记录。本题假设两份名单尚未建立外键约束。

```sql
SELECT s.sid,s.sname,d.did,d.dname FROM Student s FULL OUTER JOIN Dept d ON s.did=d.did;
-- B 左连接加右侧落单行
SELECT s.sid,s.sname,d.did,d.dname FROM Student s LEFT JOIN Dept d ON s.did=d.did
UNION ALL
SELECT NULL,NULL,d.did,d.dname FROM Dept d WHERE NOT EXISTS
 (SELECT 1 FROM Student s WHERE s.did=d.did);
```

##### 18．统计 C01 的成绩分布。每人取最高分，分别统计 90 分及以上、80 至不足 90、70 至不足 80、60 至不足 70、低于 60 分的人数。已选课但所有成绩均为空的人数另列。

```sql
WITH best AS (SELECT sid,MAX(score) AS v FROM SC WHERE cid='C01' GROUP BY sid)
SELECT COUNT(CASE WHEN v>=90 THEN 1 END) AS a,
 COUNT(CASE WHEN v>=80 AND v<90 THEN 1 END) AS b,
 COUNT(CASE WHEN v>=70 AND v<80 THEN 1 END) AS c,
 COUNT(CASE WHEN v>=60 AND v<70 THEN 1 END) AS d,
 COUNT(CASE WHEN v<60 THEN 1 END) AS fail_n,
 COUNT(*)-COUNT(v) AS pending FROM best;
```

> 求人数先变成一人一行。COUNT(CASE … ELSE 0 END) 会把 0 也算进去；SUM(CASE … THEN 1 ELSE 0 END) 才能这样写。

<a id="a19"></a>

#### 选课条件与课程集合

##### 19．查询从未选修过任何课程的学生姓名。

```sql
SELECT s.sname FROM Student s WHERE NOT EXISTS
 (SELECT 1 FROM SC x WHERE x.sid=s.sid);
-- B
SELECT s.sname FROM Student s LEFT JOIN SC x ON x.sid=s.sid WHERE x.sid IS NULL;
-- C
SELECT sname FROM Student WHERE sid NOT IN (SELECT sid FROM SC WHERE sid IS NOT NULL);
```

##### 20．查询选修过 CS101 但从未选修 CS102 的学生，列出姓名、CS101 的历次成绩和学生所在学院的名称。

```sql
SELECT s.sname,x.score,d.dname FROM Student s JOIN Dept d ON s.did=d.did
JOIN SC x ON x.sid=s.sid WHERE x.cid='CS101' AND NOT EXISTS
 (SELECT 1 FROM SC y WHERE y.sid=s.sid AND y.cid='CS102');
-- B 差集先筛人，再接回明细
WITH ok AS (SELECT sid FROM SC WHERE cid='CS101' EXCEPT SELECT sid FROM SC WHERE cid='CS102')
SELECT s.sname,x.score,d.dname FROM ok JOIN Student s ON ok.sid=s.sid
JOIN Dept d ON s.did=d.did JOIN SC x ON x.sid=s.sid WHERE x.cid='CS101';
```

##### 21．查询选修过全校所有课程的学生姓名。只要选过就算，不要求及格。

```sql
-- A 找不到缺课
SELECT s.sname FROM Student s WHERE NOT EXISTS (
 SELECT 1 FROM Course c WHERE NOT EXISTS (
  SELECT 1 FROM SC x WHERE x.sid=s.sid AND x.cid=c.cid));
-- B 统计门数，外键保证没有无效课程
SELECT s.sname FROM Student s LEFT JOIN SC x ON x.sid=s.sid
GROUP BY s.sid,s.sname HAVING COUNT(DISTINCT x.cid)=(SELECT COUNT(*) FROM Course);
-- C 必修集合减已选集合为空
SELECT s.sname FROM Student s WHERE NOT EXISTS (
 SELECT cid FROM Course EXCEPT SELECT cid FROM SC x WHERE x.sid=s.sid);
```

##### 22．在计算机学院的学生中，查询选修过本学院开设的全部课程的学生姓名。允许他们另外选修其他学院的课。

```sql
SELECT s.sname FROM Student s WHERE s.did='CS' AND NOT EXISTS (
 SELECT 1 FROM Course c WHERE c.did='CS' AND NOT EXISTS (
  SELECT 1 FROM SC x WHERE x.sid=s.sid AND x.cid=c.cid));
-- B 只数命中目标的课程
SELECT s.sname FROM Student s LEFT JOIN SC x ON x.sid=s.sid
LEFT JOIN Course c ON x.cid=c.cid AND c.did='CS'
WHERE s.did='CS' GROUP BY s.sid,s.sname
HAVING COUNT(DISTINCT c.cid)=(SELECT COUNT(*) FROM Course WHERE did='CS');
-- C
SELECT s.sname FROM Student s WHERE s.did='CS' AND NOT EXISTS (
 SELECT cid FROM Course WHERE did='CS' EXCEPT SELECT cid FROM SC x WHERE x.sid=s.sid);
```

> 如果只说“选了计算机学院全部课程的学生”，删掉 s.did 限制，保留课程限制。若要全部及格，在 A 最内层增加 AND x.score>=60。

##### 23．查询所有选修了 S001 所选全部课程的学生学号。允许多选，也包括 S001 本人。

```sql
SELECT s.sid FROM Student s WHERE NOT EXISTS (
 SELECT 1 FROM SC r WHERE r.sid='S001' AND NOT EXISTS (
  SELECT 1 FROM SC x WHERE x.sid=s.sid AND x.cid=r.cid));
-- B
WITH target AS (SELECT DISTINCT cid FROM SC WHERE sid='S001')
SELECT s.sid FROM Student s LEFT JOIN SC x ON x.sid=s.sid
LEFT JOIN target t ON t.cid=x.cid GROUP BY s.sid
HAVING COUNT(DISTINCT t.cid)=(SELECT COUNT(*) FROM target);
-- C
SELECT s.sid FROM Student s WHERE NOT EXISTS
 (SELECT cid FROM SC WHERE sid='S001' EXCEPT SELECT cid FROM SC WHERE sid=s.sid);
```

> 默认包含本人。若要求其他同学，加 s.sid<>'S001'。目标为空时人人满足；若要求学生至少选过一门课，还要检查该学生是否有选课记录。

##### 24．查询所选课程与 S001 完全相同的学生学号，包括 S001 本人。忽略同一门课的重修次数。

```sql
WITH t AS (SELECT cid FROM SC WHERE sid='S001')
SELECT s.sid FROM Student s WHERE NOT EXISTS
 (SELECT cid FROM t EXCEPT SELECT cid FROM SC WHERE sid=s.sid)
AND NOT EXISTS (SELECT cid FROM SC WHERE sid=s.sid EXCEPT SELECT cid FROM t);
```

> 第二个差集禁止额外课程。要严格超集，把第二个 NOT EXISTS 改成 EXISTS。

##### 25．查询其他学院中年龄比信息学院每一名学生都大的学生，列出学号、姓名和年龄。

```sql
SELECT sid,sname,age FROM Student WHERE did<>'IS'
AND age>ALL (SELECT age FROM Student WHERE did='IS');
-- B 找不到年龄大于等于自己的信息学院学生
SELECT s.sid,s.sname,s.age FROM Student s WHERE s.did<>'IS' AND NOT EXISTS
 (SELECT 1 FROM Student r WHERE r.did='IS' AND r.age>=s.age);
```

> “比每一个都大”用 ALL；“比其中至少一个大”用 ANY 或 SOME。比较组非空且年龄无空值时，分别等价于大于 MAX、MIN。

##### 26．查询至少有一次考试成绩低于 60 分的课程，列出课程的全部信息。

```sql
SELECT c.* FROM Course c WHERE EXISTS
 (SELECT 1 FROM SC x WHERE x.cid=c.cid AND x.score<60);
-- B
SELECT * FROM Course WHERE cid IN (SELECT cid FROM SC WHERE score<60);
```

##### 27．查询计算机学院和哲学系分别都有超过两名学生选修的课程号。同一人重复修读只计一次。

```sql
SELECT x.cid FROM SC x JOIN Student s ON s.sid=x.sid WHERE s.did='CS'
GROUP BY x.cid HAVING COUNT(DISTINCT x.sid)>2
INTERSECT
SELECT x.cid FROM SC x JOIN Student s ON s.sid=x.sid WHERE s.did='PH'
GROUP BY x.cid HAVING COUNT(DISTINCT x.sid)>2;
-- B
SELECT x.cid FROM SC x JOIN Student s ON s.sid=x.sid GROUP BY x.cid
HAVING COUNT(DISTINCT CASE WHEN s.did='CS' THEN s.sid END)>2
 AND COUNT(DISTINCT CASE WHEN s.did='PH' THEN s.sid END)>2;
```

##### 28．查询计算机学院学生选过、数学系学生从未选过的课程号。

```sql
SELECT cid FROM SC x JOIN Student s ON s.sid=x.sid WHERE s.did='CS'
EXCEPT
SELECT cid FROM SC x JOIN Student s ON s.sid=x.sid WHERE s.did='MA';
```

> 将 EXCEPT 换为 UNION 得到两院至少一方选过的课程。先投影到课号，若连学院号一起做差，两侧就永远匹配不上。

<a id="a29"></a>

#### 勤工助学

##### 29．查询居住城市与工作单位所在城市相同的学生，列出学号和姓名。

```sql
SELECT s.sid,s.sname FROM Student s JOIN Job j ON s.sid=j.sid
JOIN Firm f ON f.fid=j.fid WHERE s.city=f.city;
-- B
SELECT s.sid,s.sname FROM Student s,Job j,Firm f
WHERE s.sid=j.sid AND j.fid=f.fid AND s.city=f.city;
```

##### 30．查询与直属经理住在同一城市、同一街道的学生，列出学号和姓名。

```sql
SELECT s.sid,s.sname FROM Student s JOIN Boss b ON b.sid=s.sid
JOIN Student m ON m.sid=b.mid WHERE s.city=m.city AND s.street=m.street;
```

##### 31．查询月工资高于本人所在单位平均月工资的学生，列出姓名和学号。计算平均工资时包括本人。

```sql
SELECT s.sname,s.sid FROM Student s JOIN Job j ON j.sid=s.sid
WHERE j.salary>(SELECT AVG(k.salary) FROM Job k WHERE k.fid=j.fid);
-- B
SELECT s.sname,s.sid FROM Student s JOIN Job j ON j.sid=s.sid
JOIN (SELECT fid,AVG(salary) AS av FROM Job GROUP BY fid) t ON t.fid=j.fid
WHERE j.salary>t.av;
-- C 窗口保留个人行
WITH t AS (SELECT sid,salary,AVG(salary) OVER(PARTITION BY fid) AS av FROM Job)
SELECT s.sname,s.sid FROM Student s JOIN t ON t.sid=s.sid WHERE t.salary>t.av;
```

##### 32．在已雇用学生的单位中，查询每月工资总额最低的单位名称。若有并列，全部列出。

```sql
SELECT f.fname FROM Firm f JOIN Job j ON j.fid=f.fid GROUP BY f.fid,f.fname
HAVING SUM(j.salary)<=ALL (SELECT SUM(salary) FROM Job GROUP BY fid);
-- B
WITH t AS (SELECT fid,SUM(salary) AS total FROM Job GROUP BY fid)
SELECT f.fname FROM t JOIN Firm f ON f.fid=t.fid WHERE total=(SELECT MIN(total) FROM t);
-- C
WITH t AS (SELECT fid,SUM(salary) AS total FROM Job GROUP BY fid)
SELECT f.fname FROM t JOIN Firm f ON f.fid=t.fid
WHERE NOT EXISTS (SELECT 1 FROM t b WHERE b.total<t.total);
```

> 若无雇员单位按 0 参与，B、C 的 t 换为 SELECT f.fid,COALESCE(SUM(j.salary),0) AS total FROM Firm f LEFT JOIN Job j ON j.fid=f.fid GROUP BY f.fid。

##### 33．将 First Bank Corporation 所有学生员工的月工资提高 10%。

```sql
UPDATE Job SET salary=salary*1.10
WHERE fid IN (SELECT fid FROM Firm WHERE fname='First Bank Corporation');
```

##### 34．将 First Bank Corporation 中担任直属经理的学生的月工资提高 10%。不论管理多少人，每位经理只加薪一次。

```sql
UPDATE Job SET salary=salary*1.10
WHERE fid IN (SELECT fid FROM Firm WHERE fname='First Bank Corporation')
AND EXISTS (SELECT 1 FROM Boss b WHERE b.mid=Job.sid);
-- B 最后一行可替换为 AND sid IN (SELECT mid FROM Boss);
```

> 经理可能管理多人。判断是否出现即可，不按下属人数重复加薪。

##### 35．删除学生在 Small Bank Corporation 的任职记录，保留学生和单位的基本信息。

```sql
DELETE FROM Job WHERE fid IN (SELECT fid FROM Firm WHERE fname='Small Bank Corporation');
```

<a id="a36"></a>

#### 校园商店与订单

##### 36．查询商店经营的商品有哪些颜色，每种颜色只列一次。

```sql
SELECT DISTINCT color FROM Goods;
-- B
SELECT color FROM Goods GROUP BY color;
```

##### 37．查询名称以“螺”字开头的商品，列出全部商品信息。

```sql
SELECT * FROM Goods WHERE gname LIKE '螺%';
```

##### 38．查询没有登记订购月份的订单，列出全部订单信息。

```sql
SELECT * FROM Orders WHERE mth IS NULL;
```

##### 39．查询至少有两名代理人的城市，列出城市名称及代理人数。

```sql
SELECT city,COUNT(*) AS n FROM Agent GROUP BY city HAVING COUNT(*)>=2;
```

##### 40．列出从未下过订单的学生的全部信息。

```sql
SELECT s.* FROM Student s WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.sid=s.sid);
-- B
SELECT s.* FROM Student s LEFT JOIN Orders o ON s.sid=o.sid WHERE o.oid IS NULL;
```

##### 41．先计算有过订单的顾客平均每人下了多少单，再列出订单数高于这个平均数的顾客学号，以及各自比平均数多出的单数。

```sql
-- A 以有订单的客户为总体
WITH t AS (SELECT sid,COUNT(*) AS n FROM Orders GROUP BY sid),
a AS (SELECT AVG(1.0*n) AS av FROM t)
SELECT t.sid,t.n-a.av AS excess FROM t CROSS JOIN a WHERE t.n-a.av>0;
-- B 不用 WITH 的派生表写法
SELECT t.sid,t.n-a.av AS excess
FROM (SELECT sid,COUNT(*) AS n FROM Orders GROUP BY sid) t,
 (SELECT AVG(1.0*u.n) AS av FROM
   (SELECT sid,COUNT(*) AS n FROM Orders GROUP BY sid) u) a
WHERE t.n-a.av>0;
-- C 窗口函数
SELECT sid,n-av AS excess FROM
 (SELECT sid,COUNT(*) AS n,AVG(1.0*COUNT(*)) OVER() AS av
  FROM Orders GROUP BY sid) t WHERE n-av>0;
```

> 若平均包括零订单客户，A 的 t 换成 SELECT s.sid,COUNT(o.oid) AS n FROM Student s LEFT JOIN Orders o ON s.sid=o.sid GROUP BY s.sid。若改为“至少多 2 单”，条件用 >=2。超出量是 n−av，不是 n−av−2。

##### 42．查询买过 G2 或 G4 的顾客姓名。两种都买过的顾客也只列一次。

```sql
SELECT sname FROM Student WHERE sid IN
 (SELECT sid FROM Orders WHERE gid IN ('G2','G4'));
-- B
SELECT sname FROM Student WHERE sid IN
 (SELECT sid FROM Orders WHERE gid='G2' UNION SELECT sid FROM Orders WHERE gid='G4');
```

> 关系代数：π_{sname}(Student ⋈ σ_{gid='G2' ∨ gid='G4'}(Orders))。

##### 43．查询既买过 G2 又买过 G4 的顾客学号，两种商品可以分次购买。

```sql
SELECT sid FROM Orders WHERE gid IN ('G2','G4') GROUP BY sid HAVING COUNT(DISTINCT gid)=2;
-- B
SELECT sid FROM Orders WHERE gid='G2' INTERSECT SELECT sid FROM Orders WHERE gid='G4';
-- C
SELECT DISTINCT a.sid FROM Orders a JOIN Orders b ON a.sid=b.sid
WHERE a.gid='G2' AND b.gid='G4';
```

> 关系代数：π_{sid}(σ_{gid='G2'}(Orders)) ∩ π_{sid}(σ_{gid='G4'}(Orders))。

##### 44．查询从未买过 G2 的顾客姓名，包括从未下过订单的学生。

```sql
SELECT s.sname FROM Student s WHERE NOT EXISTS
 (SELECT 1 FROM Orders o WHERE o.sid=s.sid AND o.gid='G2');
-- B
SELECT s.sname FROM Student s LEFT JOIN Orders o ON s.sid=o.sid AND o.gid='G2'
WHERE o.oid IS NULL;
```

##### 45．统计每名顾客在每种商品上的累计花费，列出顾客姓名、商品名称和总金额。只列出实际购买过的组合。

```sql
SELECT s.sname,g.gname,SUM(o.qty*g.price) AS total FROM Student s
JOIN Orders o ON o.sid=s.sid JOIN Goods g ON g.gid=o.gid
GROUP BY s.sid,s.sname,g.gid,g.gname;
-- B
WITH t AS (SELECT sid,gid,SUM(qty) AS n FROM Orders GROUP BY sid,gid)
SELECT s.sname,g.gname,t.n*g.price AS total FROM t,Student s,Goods g
WHERE t.sid=s.sid AND t.gid=g.gid;
```

##### 46．查询累计售出不足 100 件的商品名称，包括从未售出的商品。

```sql
SELECT g.gname FROM Goods g LEFT JOIN Orders o ON g.gid=o.gid
GROUP BY g.gid,g.gname HAVING COALESCE(SUM(o.qty),0)<100;
-- B
SELECT g.gname FROM Goods g WHERE
 COALESCE((SELECT SUM(o.qty) FROM Orders o WHERE o.gid=g.gid),0)<100;
```

> 若问“单笔少于 100”，改成 EXISTS 检查任意一行 qty<100。若只看卖出过的商品，用内连接。

##### 47．学号为 C1 的学生于 2024 年 4 月 1 日通过代理人 A1 购买了 5 件 G2。请插入订单 O8，并登记订购月份。

```sql
INSERT INTO Orders(oid,sid,aid,gid,od,mth,qty)
VALUES ('O8','C1','A1','G2',DATE '2024-04-01',4,5);
```

##### 48．学号为 C1 的学生实际年龄为 52 岁，系统误录为 25 岁。请仅在原值为 25 时更正。

```sql
UPDATE Student SET age=52 WHERE sid='C1' AND age=25;
```

##### 49．删除从未被购买且没有工程供货记录的商品。

```sql
DELETE FROM Goods WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.gid=Goods.gid)
 AND NOT EXISTS (SELECT 1 FROM Supply p WHERE p.gid=Goods.gid);
```

> 原购买模型只有订单引用时去掉第二个条件。若题目要求连供货记录一并删除，使用下一题的顺序。

##### 50．商品 P3 停售。请删除它的全部订单、工程供货记录及商品资料，确保这些操作一起成功或一起撤销。

```sql
START TRANSACTION;
DELETE FROM Orders WHERE gid='P3';
DELETE FROM Supply WHERE gid='P3';
DELETE FROM Goods WHERE gid='P3';
COMMIT;
```

> 中间任何一步失败就回滚。若所有引用都定义了 ON DELETE CASCADE，只删父行即可。

<a id="a51"></a>

#### 设备型号与厂商

##### 51．查询厂商 C 生产的所有设备的型号和价格，涵盖台式机、笔记本和打印机。

```sql
SELECT p.model,t.price FROM Product p JOIN
 (SELECT model,price FROM PC UNION ALL SELECT model,price FROM Laptop
  UNION ALL SELECT model,price FROM Printer) t ON p.model=t.model WHERE p.maker='C';
-- B
SELECT p.model,COALESCE(a.price,b.price,c.price) AS price FROM Product p
LEFT JOIN PC a ON a.model=p.model LEFT JOIN Laptop b ON b.model=p.model
LEFT JOIN Printer c ON c.model=p.model WHERE p.maker='C';
```

##### 52．查询只生产笔记本的厂商名称。厂商可以生产多种型号的笔记本。

```sql
SELECT maker FROM Product WHERE kind='Laptop'
EXCEPT SELECT maker FROM Product WHERE kind<>'Laptop';
-- B
SELECT maker FROM Product GROUP BY maker
HAVING COUNT(DISTINCT kind)=1 AND MAX(kind)='Laptop';
-- C
SELECT DISTINCT p.maker FROM Product p WHERE p.kind='Laptop' AND NOT EXISTS
 (SELECT 1 FROM Product q WHERE q.maker=p.maker AND q.kind<>'Laptop');
```

##### 53．找出处理器速度相同、内存容量也相同的台式机型号对。同一型号不能与自身配对，每对只列一次。

```sql
SELECT a.model,b.model FROM PC a JOIN PC b ON a.speed=b.speed AND a.ram=b.ram
WHERE a.model<b.model;
-- B
SELECT a.model,b.model FROM PC a,PC b
WHERE a.speed=b.speed AND a.ram=b.ram AND a.model<b.model;
```

##### 54．查询生产至少三种型号笔记本的厂商名称。

```sql
SELECT maker FROM Product WHERE kind='Laptop' GROUP BY maker HAVING COUNT(*)>=3;
```

##### 55．查询同时生产台式机、笔记本和打印机的厂商名称。

```sql
SELECT maker FROM Product WHERE kind IN ('PC','Laptop','Printer')
GROUP BY maker HAVING COUNT(DISTINCT kind)=3;
-- B
SELECT maker FROM Product WHERE kind='PC'
INTERSECT SELECT maker FROM Product WHERE kind='Laptop'
INTERSECT SELECT maker FROM Product WHERE kind='Printer';
```

<a id="a56"></a>

#### 工程供货

##### 56．查询供应商张军为哪些工程供应了哪些商品，列出工程号、商品号和供应数量。

```sql
SELECT p.jid,p.gid,p.qty FROM Vendor v JOIN Supply p ON p.vid=v.vid WHERE v.vname='张军';
```

> 关系代数：π_{jid,gid,qty}(σ_{vname='张军'}(Vendor) ⋈ Supply)。

##### 57．查询既为 J1 又为 J2 供过货的供应商号，允许该供应商还为其他工程供货。

```sql
SELECT vid FROM Supply WHERE jid IN ('J1','J2') GROUP BY vid HAVING COUNT(DISTINCT jid)=2;
-- B
SELECT vid FROM Supply WHERE jid='J1' INTERSECT SELECT vid FROM Supply WHERE jid='J2';
```

> 关系代数：π_{vid}(σ_{jid='J1'}(Supply)) ∩ π_{vid}(σ_{jid='J2'}(Supply))。

##### 58．查询从未供应过红色商品的供应商号和名称，包括尚未供过货的供应商。

```sql
SELECT v.vid,v.vname FROM Vendor v WHERE NOT EXISTS
 (SELECT 1 FROM Supply p JOIN Goods g ON g.gid=p.gid WHERE p.vid=v.vid AND g.color='红色');
-- B
SELECT vid,vname FROM Vendor EXCEPT
SELECT v.vid,v.vname FROM Vendor v JOIN Supply p ON p.vid=v.vid
JOIN Goods g ON g.gid=p.gid WHERE g.color='红色';
```

##### 59．查询供应商与收货工程在同一城市的供货记录，列出不重复的商品号。

```sql
SELECT DISTINCT p.gid FROM Supply p JOIN Vendor v ON v.vid=p.vid
JOIN Project j ON j.jid=p.jid WHERE v.city=j.city;
```

##### 60．按供应商和商品统计向各工程供应的总数量，列出供应商号、商品号和总数量。先按供应商号升序，同一供应商的商品按总数量降序排列，总量相同时按商品号升序排列。

```sql
SELECT vid,gid,SUM(qty) AS total FROM Supply GROUP BY vid,gid
ORDER BY vid ASC,total DESC,gid;
```

> 只按 vid 分组得到供应商总量。COUNT(DISTINCT gid) 得到种类数。若某组数量全未知，SUM 返回 NULL。

<a id="a61"></a>

#### 视图与权限

##### 61．建立视图 CSStudent，仅列出计算机学院学生的学号、姓名和年龄。

```sql
CREATE VIEW CSStudent(sid,sname,age) AS
SELECT sid,sname,age FROM Student WHERE did='CS';
```

> 能通过简单视图修改已有学生的年龄。若插入时基表要求 did 非空且无默认值，这个视图无法补出 did。

##### 62．建立视图 StudentAvg，列出有选课记录的学生的学号和平均成绩。再利用该视图查询平均成绩高于 70 分的学生学号。

```sql
CREATE VIEW StudentAvg(sid,av) AS SELECT sid,AVG(score) FROM SC GROUP BY sid;
-- 查询视图
SELECT sid FROM StudentAvg WHERE av>70;
```

> 需包含无选课学生时换用第 6 题的左连接并只保留学号和均分。不能对均值直接赋值来指定各次成绩。

##### 63．用户 U1 需要查看课程 C1 的学号和成绩。请授予相应权限，不得让该用户看到其他课程的成绩。

```sql
CREATE VIEW C1Score AS SELECT sid,score FROM SC WHERE cid='C1';
GRANT SELECT ON C1Score TO U1;
```

> 假定用户没有其他读全表的权限。这里 C1 是课程号，与顾客号处于不同列。

##### 64．允许所有数据库用户查询北京代理人的全部资料，但不授予查询其他城市代理人资料的权限。

```sql
CREATE VIEW BeijingAgent AS SELECT * FROM Agent WHERE city='北京';
GRANT SELECT ON BeijingAgent TO PUBLIC;
```

##### 65．授予 U1 查询学生住址的权限。住址由城市和街道组成，不开放学生表的其他列。

```sql
GRANT SELECT(city,street) ON Student TO U1;
-- B 不支持列级查询授权时
CREATE VIEW AddressOnly AS SELECT city,street FROM Student;
GRANT SELECT ON AddressOnly TO U1;
```

##### 66．授予 U1 和 U2 删除供应商记录、修改供应商所在城市的权限，并允许两人将这些权限授予其他用户。

```sql
GRANT DELETE,UPDATE(city) ON Vendor TO U1,U2 WITH GRANT OPTION;
```

##### 67．在上一题的授权基础上，收回 U1 转授这两项权限的资格，保留其本人的使用权，并级联撤销仅依赖这次转授的权限。

```sql
REVOKE GRANT OPTION FOR DELETE,UPDATE(city) ON Vendor FROM U1 CASCADE;
```

<a id="a68"></a>

#### 建表与完整性约束

##### 68．假设学院表已存在，请建立学生、校园卡、食堂和消费流水四张表。学生年龄须在 0 至 150 岁之间。每张卡必须属于一名学生，每名学生至多持有一张卡。余额默认为 0 且不得为负，消费金额必须大于 0。请定义主键、外键和必要的约束。

```sql
CREATE TABLE Student(
 sid VARCHAR(12) PRIMARY KEY, sname VARCHAR(40) NOT NULL,
 age SMALLINT NOT NULL CHECK(age BETWEEN 0 AND 150), sex CHAR(1),
 city VARCHAR(40) NOT NULL, street VARCHAR(80) NOT NULL,
 did VARCHAR(8) NOT NULL REFERENCES Dept(did)
);
CREATE TABLE Card(
 kno VARCHAR(20) PRIMARY KEY,
 sid VARCHAR(12) NOT NULL UNIQUE REFERENCES Student(sid),
 balance DECIMAL(12,2) DEFAULT 0 NOT NULL CHECK(balance>=0)
);
CREATE TABLE Hall(
 hid VARCHAR(10) PRIMARY KEY,hname VARCHAR(40) NOT NULL,campus VARCHAR(8) NOT NULL
);
CREATE TABLE Pay(
 tx VARCHAR(24) PRIMARY KEY,kno VARCHAR(20) NOT NULL REFERENCES Card(kno),
 hid VARCHAR(10) NOT NULL REFERENCES Hall(hid),
 amount DECIMAL(12,2) NOT NULL CHECK(amount>0),atime TIMESTAMP NOT NULL
);
```

> 假定 Dept 已建立。仅给四表时 did 作为普通院系号即可。UNIQUE 加非空外键保证每张卡归一人、每人至多一张卡。若要求每人必须有卡，可在同一事务完成入学和发卡，并限制绕过流程的写入，或另加可延迟的反向外键 Student.sid → Card.sid。流水号避免同一时刻多笔支付冲突。

##### 69．已知学生表和课程表已建立，请建立允许重修的 SC 表。同一名学生在同一门课的不同考试用时间区分，三项成绩可空，有值时均在 0 到 100 之间。删除学生时同步删除其成绩，有选课记录的课程不得直接删除。为主键、外键和总评范围约束命名。

```sql
CREATE TABLE SC(
 sid VARCHAR(12),cid VARCHAR(12),etime TIMESTAMP,
 ug DECIMAL(5,2) CHECK(ug BETWEEN 0 AND 100),
 tg DECIMAL(5,2) CHECK(tg BETWEEN 0 AND 100),
 score DECIMAL(5,2),
 CONSTRAINT pk_sc PRIMARY KEY(sid,cid,etime),
 CONSTRAINT fk_s FOREIGN KEY(sid) REFERENCES Student(sid) ON DELETE CASCADE,
 CONSTRAINT fk_c FOREIGN KEY(cid) REFERENCES Course(cid) ON DELETE NO ACTION,
 CONSTRAINT ck_score CHECK(score BETWEEN 0 AND 100)
);
```

> 只保留每人每课一次成绩时改为 PRIMARY KEY(sid,cid)。第五讲中的范围 CHECK 不会自动禁止 NULL。

<a id="a70"></a>

#### 触发器

##### 70．编写触发器，在插入考试记录时自动计算总评。卷面分低于 55 分时，总评等于卷面分；否则平时分占 30%，卷面分占 70%。

```sql
CREATE TRIGGER calc_score BEFORE INSERT ON SC
REFERENCING NEW AS n FOR EACH ROW
BEGIN
 SET n.score=CASE WHEN n.tg<55 THEN n.tg ELSE 0.3*n.ug+0.7*n.tg END;
END;
-- B 用流程分支替换上面的 SET
-- IF n.tg<55 THEN SET n.score=n.tg;
-- ELSE SET n.score=0.3*n.ug+0.7*n.tg; END IF;
```

> 按第五讲行级触发器格式书写，具体系统的赋值和函数体语法不同。55 恰好走加权分支。若修改成绩也要求重算，另定义 BEFORE UPDATE。缺分时按表达式保留未知值。

##### 71．编写触发器。当供应商的状态值发生变化且新值小于 0 时，将该供应商在供货表中的所有供应数量改为 NULL，保留记录。

```sql
CREATE TRIGGER clear_qty AFTER UPDATE ON Vendor
REFERENCING OLD AS o NEW AS n FOR EACH ROW
WHEN (n.status<0 AND (o.status IS NULL OR o.status<>n.status))
BEGIN
 UPDATE Supply SET qty=NULL WHERE vid=n.vid;
END;
```

> 若要求从非负变负，条件改为 o.status>=0 AND n.status<0。若只要求更新后为负，保留 n.status<0 即可。Supply.qty 必须允许空值。

##### 72．建立成绩变动日志表并编写触发器。若总评提高且新分数达到或超过原分数的 110%，记录学号、课程号、考试时间、旧分数和新分数。

```sql
CREATE TABLE ScoreLog(sid VARCHAR(12),cid VARCHAR(12),etime TIMESTAMP,
 old_score DECIMAL(5,2),new_score DECIMAL(5,2));
CREATE TRIGGER log_score AFTER UPDATE ON SC
REFERENCING OLD AS o NEW AS n FOR EACH ROW
WHEN (n.score>=1.10*o.score AND n.score>o.score)
BEGIN
 INSERT INTO ScoreLog(sid,cid,etime,old_score,new_score)
 VALUES(o.sid,o.cid,o.etime,o.score,n.score);
END;
```

> 第二个比较避免 0 改 0 也写日志。若要求提高 10 分，改成 n.score>=o.score+10。

<a id="a73"></a>

#### 校园卡消费与事务

##### 73．学生持 K1 卡在 H1 食堂消费 12 元，流水号为 T001。请写出读取余额、扣款、登记消费和提交事务的过程，说明卡不存在、余额不足或登记失败时如何处理。

```sql
START TRANSACTION;
SELECT balance FROM Card WHERE kno='K1' FOR UPDATE;
UPDATE Card SET balance=balance-12 WHERE kno='K1' AND balance>=12;
-- 由调用程序检查受影响行数。若不是 1，立即 ROLLBACK 并退出。
INSERT INTO Pay(tx,kno,hid,amount,atime)
VALUES('T001','K1','H1',12,CURRENT_TIMESTAMP);
-- 插入失败也执行 ROLLBACK 并退出。仅全部成功才执行下一行。
COMMIT;
```

> 这是带宿主程序判断的事务流程，不能忽略注释直接整段执行。FOR UPDATE 在支持行锁的系统中锁住待扣款行。另一种写法省去预读，直接条件扣款并检查影响行数。题目明确要求读时保留 SELECT。

##### 74．统计信息学部（003）学生今天在各食堂的消费总额，列出食堂名称和总金额。没有这类消费的食堂显示 0 元。

```sql
WITH t AS (
 SELECT p.hid,p.amount FROM Pay p JOIN Card k ON k.kno=p.kno
 JOIN Student s ON s.sid=k.sid
 WHERE s.did='003' AND CAST(p.atime AS DATE)=CURRENT_DATE
)
SELECT h.hname,COALESCE(SUM(t.amount),0) AS total FROM Hall h
LEFT JOIN t ON t.hid=h.hid GROUP BY h.hid,h.hname;
-- B 相关求和
SELECT h.hname,COALESCE((SELECT SUM(p.amount) FROM Pay p,Card k,Student s
 WHERE p.kno=k.kno AND k.sid=s.sid AND p.hid=h.hid AND s.did='003'
 AND CAST(p.atime AS DATE)=CURRENT_DATE),0) AS total FROM Hall h;
```

> 按题设函数也可写 DATE(p.atime)=DATE(currenttime)。不要直接拿含时分秒的时间戳等于当天零点。

##### 75．按学生所属院系统计每笔食堂消费的平均金额，列出院系编号、名称和平均金额，按平均金额降序排列。未发生消费的院系也要列出，平均金额留空并排在最后。

```sql
SELECT d.did,d.dname,AVG(p.amount) AS av FROM Dept d
LEFT JOIN Student s ON s.did=d.did LEFT JOIN Card k ON k.sid=s.sid
LEFT JOIN Pay p ON p.kno=k.kno GROUP BY d.did,d.dname
ORDER BY CASE WHEN COUNT(p.tx)=0 THEN 1 ELSE 0 END,av DESC;
```

> 每笔权重相同。甲消费 10、20，乙消费 60，每笔均值 30；先按人平均再平均得到 37.5。无消费院系均值为 NULL。

<a id="ch2"></a>

## 第二章　语法与概念易错点

### 1　派生表、聚合、别名

- 考场统一写 `FROM (SELECT …) t`。有些数据库允许省略派生表别名，命名后最容易区分各层。比较符、IN、ALL、EXISTS 后的子查询无需另起表名。里面再有 FROM 子查询，仍给那一层命名。
- `AVG(SELECT COUNT(*) …)` 缺少合法的参数结构。同一查询块通常也不能直接写 `AVG(COUNT(*))`。先产生多行组计数，再做外层 AVG。某些系统允许标量子查询作为表达式，它必须至多返回一行一列，不能代替整批分组结果。窗口聚合另见订单题。
- `SELECT sid,COUNT(*) AS n FROM Orders GROUP BY sid` 只向上交付 sid、n。外层可写 t.n，看不见里面的 oid，也不能穿过 t 引用更深的表别名。相关子查询则可向外引用尚在作用域的行。
- 同层 WHERE 通常不能引用 SELECT 刚定义的别名。HAVING 写完整聚合表达式最稳，ORDER BY 可用输出别名。内外层别名可以重名，但内层会遮蔽外层，导致相关条件意外变成自己等于自己。
- `= (SELECT …)` 要确保单列、至多一行。查重名课程用 IN 或 EXISTS。标量子查询无行时值为 NULL。

### 2　COUNT、SUM 和 DISTINCT 的区别

| 想数什么       | 写法                                 | 容易混淆的情况                    |
| ---------- | ---------------------------------- | -------------------------- |
| 所有行        | COUNT(*)                           | 左连接补出的行也算一行                |
| 有成绩的记录     | COUNT(score)                       | 0 分算，NULL 不算               |
| 不同课程       | COUNT(DISTINCT cid)                | 重修不增加门数                    |
| 代理人数       | 单表 COUNT(*) 或 COUNT(aid)           | 主键在原表唯一，连订单后同一代理可出现多次      |
| 订单笔数、件数、金额 | COUNT(oid)、SUM(qty)、SUM(qty*price) | 订单号求和没有计数含义；订单有多行明细时按订单号去重 |
| 没有匹配也显示零   | COUNT(右表非空键)、COALESCE(SUM(量),0)    | 未知值有业务含义时不要擅自补零            |

### 3　NOT IN 与否定范围

`3 NOT IN (1,NULL)` 相当于 `3<>1 AND 3<>NULL`，结果未知。命中 1 时则为假。两者均通不过 WHERE，所以含 NULL 的右侧集合能让反查一行也不返回。改用相关 NOT EXISTS，或排除子查询空值并明确外层键的空值策略。

“没买 G2”不能写成“买过非 G2”。同时买 G2、G4 的人能通过后一种条件，完全没买的人反而被漏掉。相同陷阱还包括没供红件、没选某课、只生产一种产品。

### 4　DELETE、UPDATE、INSERT

- 通用写法每句 DELETE 一个目标表。没有级联且仍有引用时先删子行，再删父行，放进同一事务。DELETE 清行，DROP TABLE 连表定义一起移除。
- 更新写 `UPDATE 表 SET 列=值 WHERE 条件`。先用同一 WHERE 做 SELECT 核对范围。多个赋值用逗号，多个条件用 AND。加薪 10% 乘 1.10。
- `INSERT … VALUES` 后不接 WHERE。筛选后插入用 `INSERT INTO … SELECT … WHERE …`。日期写成日期字面量，裸写 2024-4-1 是减法。列序和值序逐一对齐。

### 5　GRANT 与视图

写 `GRANT SELECT ON Agent TO PUBLIC`。部分方言也可写 ON TABLE Agent。PUBLIC 指受权主体，ALL PRIVILEGES 指权限集合。限制行先建视图，限制列写 SELECT(列) 或建投影视图，GRANT 本身不接 WHERE。授予对象用 TO，回收用 FROM。WITH GRANT OPTION 允许转授，WITH CHECK OPTION 检查经视图写入的行是否仍满足视图条件。

### 6　WHERE、GROUP BY、HAVING

WHERE 在分组前筛行，不能直接放本层聚合，但能比较另一个查询块算出的均值。HAVING 筛组。要求“平均成绩≥80 的学生所有成绩”时，先分组筛学号，再接回 SC；直接 WHERE score>=80 会先删低分，改变均值。输出非聚合列尽量逐项写入 GROUP BY，避免 GROUP BY d.*，更不能把本应跨行统计的成绩、时间放进分组键。

### 7　NULL

用 IS NULL、IS NOT NULL。与 NULL 作普通等值或不等比较都得到 UNKNOWN。WHERE 只接受 TRUE，CHECK 通常只拒绝 FALSE，所以必填再加 NOT NULL。SUM、AVG、MIN、MAX 忽略空值，没有有效输入时返回 NULL。AVG(COALESCE(score,0)) 会把缺考当零分，COALESCE(AVG(score),0) 只在均值为空时补零。

### 8　LIKE

`'螺%'` 匹配“螺”和“螺丝”；`'%螺%'` 是包含；`'_丽%'` 第二字为丽；`'_丽'` 限定两字。匹配字面下划线写 `LIKE 'DATA!_%' ESCAPE '!'`。字符串使用英文单引号。

### 9　多表与集合

SELECT * 本身可以合法返回同名列，未限定的同名引用才容易报歧义。题目要学生全部信息写 s.*。逗号列多表再在 WHERE 写等值条件可表达内连接；漏条件会产生无意的笛卡尔积。明细乘一行全局平均值则是有意的 CROSS JOIN。两个独立一对多明细直接相连会重复累计，例如一人两门课三笔订单形成六行，先分别汇总再连。集合运算对齐列数、顺序和兼容类型，列名不必相同。

### 10　ALL 与极值

`HAVING SUM(salary)<=ALL (SELECT SUM(salary) FROM Job GROUP BY fid)` 合法且保留并列。用 < 会连自己都比不过。空集上 ALL 为真、ANY 为假；MAX 空集为 NULL。含 NULL 时若没有决定性的真或假，量化比较可能为未知。只有先处理空值和空集，才能放心换成极值比较。

### 11　补考、触发器、事务

同课补考两次按学号和课程号分组数三次登记。把重修行当新课程会高估选课门数。触发器 ON 后写事件表，WHEN 判是否触发，动作内 WHERE 定位受影响行。INSERT 只有 NEW，DELETE 只有 OLD，UPDATE 两者都有。事务中更新零行也可能是语句成功，余额不足必须走回滚分支。

<a id="ch3"></a>

## 第三章　解题思路与常用模板

### 1　“本院学生”和“本院开设的课程”分别限制哪张表？

第 22 题要求计算机学院的学生选过本院开设的全部课程。假设计算机学院只开了数据库和操作系统两门课，数学系的小陈两门都选了，计算机学院的小周只选了数据库，另选了一门高等数学。两人都选了两门课，却都不符合题意。

小陈不符合“计算机学院的学生”这个条件。学生属于哪个学院，由 Student.did 决定，所以外层查询要写 `s.did='CS'`。如果题目改成“全校哪些学生选过计算机学院开设的全部课程”，小陈就符合条件，外层也应去掉这项限制。

小周的问题在于漏选了操作系统。要找出他缺了哪门课，可以先把学号固定下来。假设小周的学号是 S002，下面这条查询会返回操作系统的课程名。

```sql
SELECT c.cname
FROM Course c
WHERE c.did='CS'
  AND NOT EXISTS (
    SELECT 1 FROM SC x
    WHERE x.sid='S002' AND x.cid=c.cid
  );
```

内层的两个条件缺一不可。只写学号，只能知道小周有没有选过课。只写课程号，只能知道有没有人选过这门课。两个条件同时成立，才能确认小周选过当前这门课。

现在把固定的学号换成外层学生的 `s.sid`，就可以逐个判断每名学生缺了哪些课。缺课查询没有返回任何记录时，这个人才符合要求。因此在整段查询外再加一层 NOT EXISTS，就得到第 22 题的第一种答案。

### 2　怎样确定需要连接哪些表

写出 学生 → SC → 课程，旁边再写 学生 → 学院。每条边翻译为一个 ON。只需要学号与课程号时，可能只用 SC。要姓名才连 Student，要课程名才连 Course。自连接先给角色命名，比如雇员 e、经理 m，先用 Boss 找到两人的编号，再比较住址。无序配对用 a.id<b.id，一次去掉自身和反向重复。

```sql
-- 明细型
SELECT a.name,b.value,c.title
FROM A a JOIN B b ON b.aid=a.id JOIN C c ON c.id=b.cid
WHERE c.flag=1;
-- 存在型，每个合格的 a 只返回一次
SELECT a.name FROM A a
WHERE EXISTS (SELECT 1 FROM B b JOIN C c ON c.id=b.cid
              WHERE b.aid=a.id AND c.flag=1);
```

若不同人的名字相同，SELECT DISTINCT name 会误合并。应先在编号层去掉重复，再取姓名。若要求不同姓名的清单，才直接按姓名去重。

### 3　“没买过”和“只买过”有什么区别

假设甲买 G2、G4，乙只买 G4，丙没买。问“没买 G2”是乙、丙；“只买 G4”是乙；“买过非 G2”是甲、乙。写完 SQL 用这三个人试一遍。

```sql
-- 只买 G4。删去第一个 EXISTS 后，丙也会留下。
SELECT s.sid FROM Student s
WHERE EXISTS (SELECT 1 FROM Orders a WHERE a.sid=s.sid AND a.gid='G4')
  AND NOT EXISTS (SELECT 1 FROM Orders b WHERE b.sid=s.sid AND b.gid<>'G4');
```

若用左连接反查，把禁用条件一起放进 ON，然后在 WHERE 判右表非空键 IS NULL。否则先补空再 WHERE 过滤，会丢掉没买过的人。

### 4　集合包含的三套通用模板

设 A(id) 是候选者，T(k) 是要求清单，R(id,k) 是完成记录，键非空。记某人的已完成集合为 H。题目是 T ⊆ H。

```sql
-- 模板一：没有落下的要求
SELECT a.id FROM A a
WHERE NOT EXISTS (
 SELECT 1 FROM T t WHERE NOT EXISTS (
  SELECT 1 FROM R r WHERE r.id=a.id AND r.k=t.k));

-- 模板二：缺项集合为空
SELECT a.id FROM A a WHERE NOT EXISTS (
 SELECT k FROM T EXCEPT SELECT k FROM R WHERE id=a.id);

-- 模板三：交集大小等于目标大小
SELECT a.id FROM A a LEFT JOIN R r ON r.id=a.id
LEFT JOIN T t ON t.k=r.k GROUP BY a.id
HAVING COUNT(DISTINCT t.k)=(SELECT COUNT(DISTINCT k) FROM T);
```

| 要求 T 为 C1、C2 | 已选 H      | 命中目标数 | 结果                    |
| ------------ | --------- | -----:| --------------------- |
| 甲            | C1、C1（重修） | 1     | 不合格，COUNT(*) 会误判      |
| 乙            | C1、C3     | 1     | 不合格，只数 DISTINCT 已选也误判 |
| 丙            | C1、C2、C3  | 2     | 合格，允许多选               |
| 丁            | 无         | 0     | 不合格                   |

若 T 为空，三种模板都让全体候选人通过。用内连接分组会丢掉无匹配者。若题目要求“所选的都属于 CS”，方向变为 H ⊆ T，应找不到任何一门外院选课；若要求一门不少也一门不多，两个方向都要查。

替换方法：全部课程用 Course；指定学院用筛过 did 的 Course；某同学选过的课用筛过 sid 的 SC；供应了所有红件用红色 Goods 和 Supply；固定两项可直接 IN 后 COUNT(DISTINCT)=2。

### 5　怎样确定分组字段和计算顺序

“各供应商每种商品”写 (vid,gid,total)。“各客户订单数的平均”先写 (sid,n)，再写 (av)，最后把一行 av 放在每个 n 旁边。先写括号中的列，往往就能决定 GROUP BY 的内容。

```sql
WITH t AS (
 SELECT owner_id,COUNT(*) AS n FROM Detail
 WHERE valid_flag=1 GROUP BY owner_id
), a AS (SELECT AVG(1.0*n) AS av FROM t)
SELECT t.owner_id,t.n,a.av,t.n-a.av AS excess
FROM t CROSS JOIN a WHERE t.n>a.av;
```

例：三人分别下 6、2、0 单。只算下单客户，均值 4，第一人超 2。全体均值 8/3，第一人超 10/3。若用明细表连接回分组计数再平均，同一人的 n 会重复 n 次，得 (6×6+2×2)/8=5，分母已经变成订单条数。

**要不要再套一层？** 每人均分大于 70，只需 HAVING。要找均分大于所有人均分的平均值，要再聚合。要列出入选者每次成绩，须把合格名单接回原始明细。

### 6　比较个人工资与单位平均工资，比较各单位的工资总额

```sql
-- 保留个人，内层只负责给当前人求参照值
SELECT x.* FROM R x WHERE x.v>
 (SELECT AVG(y.v) FROM R y WHERE y.g=x.g);
-- 每组最高，含并列
SELECT x.* FROM R x WHERE x.v=
 (SELECT MAX(y.v) FROM R y WHERE y.g=x.g);
-- 比较各组总额
WITH t AS (SELECT g,SUM(v) AS total FROM R GROUP BY g)
SELECT g FROM t WHERE total=(SELECT MIN(total) FROM t);
```

判别方法是问“最终还需要个人列吗”。需要时别把外层按组压成一行。若参照是全体就删除 y.g=x.g；若是其他同组成员再加 y.id<>x.id。单人组此时平均为 NULL。组内最高若要求只选一人，还要给出同分规则，例如按编号最小优先。

### 7　怎样保留没有消费记录的食堂

1. 题目要求列出所有食堂，因此从 Hall 表开始查询。
2. 单独写当天、指定学部的有效流水，先检查这张表一笔是否仍为一行。
3. 名单 LEFT JOIN 有效流水。后续若再 INNER JOIN 右表关联对象，补出的行可能又被消掉。
4. 笔数 COUNT(tx)，总额 COALESCE(SUM(amount),0)，均值 AVG(amount)。空均值是否补零由题干决定。
5. 做一次空表测试。若当天无流水，应得到每座食堂各一行零元。

### 8　视图、授权、约束与事务的解题方法

- **授权**。先写“谁 / 对哪个对象 / 做什么 / 哪些行列 / 能否转授”。限定课程号先写 SELECT 验证结果，再 CREATE VIEW，最后对视图授权。仅限更新城市则直接 UPDATE(city)。
- **建表**。实体先建、联系后建。一对多把外键放在多方，一对一在外键上加 UNIQUE，多对多建立联系表。若同一对可反复发生，加时间或流水号区分。金额用 DECIMAL，带前导零的编号用字符型。
- **自动动作**。先确定哪张表的哪种操作会触发动作，再确定要修改哪些行。改本行分数选 BEFORE；变更后写日志或联动其他表选 AFTER。先写动作内部的独立 SQL，再用 n、o 替换固定值。
- **事务**。先列不变量，例如余额不能为负、扣款和流水必须一一对应。写开始、读或锁定、带条件的写、检查行数、插流水、提交。把余额不足、卡不存在、流水号重复逐个代入，任何失败都不得留下半笔交易。

<a id="ch4"></a>

## 第四章　SQL 语法格式速查

以下尖括号表示替换项，方括号表示可选部分，竖线表示择一，省略号表示可重复。代码中的元符号不照抄到试卷。

### 1　查询骨架与条件

```sql
[WITH t1 AS (<查询>), t2 AS (<查询>)]
SELECT [ALL | DISTINCT] <列或表达式> [AS 别名], ...
FROM <表或视图> [别名]
[WHERE <行条件>]
[GROUP BY <列或表达式>, ...]
[HAVING <组条件>]
[ORDER BY <列或别名> [ASC | DESC], ...]
[OFFSET <行数> ROWS FETCH NEXT <行数> ROWS ONLY];
```

常用逻辑顺序为 FROM / ON → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → 截取。取前三名另一写法是 ORDER BY score DESC,sid LIMIT 3。只取三行与保留第三名所有并列者含义不同。

```sql
x = y | x <> y | x < y | x <= y | x > y | x >= y
p AND q | p OR q | NOT (p)
x [NOT] BETWEEN a AND b
x [NOT] IN (v1,v2,...) | x [NOT] IN (SELECT col FROM T)
x IS [NOT] NULL
x [NOT] LIKE '模式' [ESCAPE '!']
x <比较符> (SELECT <单值> FROM ...)
x <比较符> {ANY | SOME | ALL} (SELECT col FROM ...)
[NOT] EXISTS (SELECT 1 FROM ... WHERE ...)
```

AND 优先于 OR，混合条件主动加括号。IN 等价于 = ANY，NOT IN 等价于 <> ALL。<> ANY 只要求有一个不同值。

### 2　投影、函数、条件分支

```sql
SELECT *, ... FROM T;
SELECT a.*, b.name AS other_name FROM A a JOIN B b ON a.id=b.aid;
SELECT DISTINCT a,b FROM T;
COUNT(*)  COUNT(x)  COUNT(DISTINCT x)  SUM(x)  AVG(x)  MIN(x)  MAX(x)
CASE WHEN cond1 THEN v1 WHEN cond2 THEN v2 ELSE v3 END
CASE kind WHEN 'PC' THEN 1 WHEN 'Laptop' THEN 2 ELSE 3 END
COALESCE(x,0)
NULLIF(denominator,0)
CAST(x AS DECIMAL(12,2))
AVG(x) OVER (PARTITION BY g)
ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC,id)
```

CASE 从上往下取首个成立分支。分档从高往低写，0 分属于不及格。总量除人数可用 1.0*SUM(v)/NULLIF(COUNT(id),0)。窗口函数为扩展写法，按课件答题可选相关子查询或派生表。

### 3　连接、派生表、集合

```sql
FROM A a,B b WHERE a.k=b.k
FROM A a [INNER] JOIN B b ON a.k=b.k
FROM A a JOIN B b USING (k)
FROM A NATURAL JOIN B
FROM A a LEFT [OUTER] JOIN B b ON a.k=b.k
FROM A a RIGHT [OUTER] JOIN B b ON a.k=b.k
FROM A a FULL [OUTER] JOIN B b ON a.k=b.k
FROM A a CROSS JOIN B b
FROM A a JOIN A b ON a.parent_id=b.id
FROM (SELECT k,SUM(v) AS total FROM R GROUP BY k) t
WITH t AS (...), u AS (SELECT ... FROM t) SELECT ... FROM u;
<查询1> UNION [ALL] <查询2>
<查询1> INTERSECT <查询2>
<查询1> EXCEPT <查询2>
```

NATURAL JOIN 按全部同名属性连接。Student 与 Course 同有 did，误用会排除跨院选课。RIGHT 可交换两表写成 LEFT。UNION 去重，UNION ALL 保留重复。部分系统用 MINUS 表示差集。混合多个集合运算时用括号或 CTE 明确顺序。

### 4　定义与修改表

| 类型                        | 用途                |
| ------------------------- | ----------------- |
| CHAR(n)、VARCHAR(n)、TEXT   | 定长编号、变长姓名、长文本     |
| SMALLINT、INT、BIGINT       | 年龄、件数、大整数         |
| DECIMAL(p,s)、NUMERIC(p,s) | 总有效位 p、小数位 s，适合金额 |
| FLOAT、REAL                | 近似数               |
| DATE、TIME、TIMESTAMP       | 日期、时间、日期时间        |

```sql
CREATE TABLE <表名>(
 <列名> <类型> [DEFAULT <值>] [NOT NULL] [UNIQUE] [CHECK (<条件>)],
 <列名> <类型> [REFERENCES <父表>(<键>)],
 [CONSTRAINT <名>] PRIMARY KEY (<列>,...),
 [CONSTRAINT <名>] UNIQUE (<列>,...),
 [CONSTRAINT <名>] FOREIGN KEY (<列>,...) REFERENCES <父表>(<列>,...)
    [ON DELETE <动作>] [ON UPDATE <动作>],
 [CONSTRAINT <名>] CHECK (<跨列条件>)
);
ALTER TABLE T ADD COLUMN remark VARCHAR(80);
ALTER TABLE T ADD CONSTRAINT ck_dates CHECK(start_day<=end_day);
ALTER TABLE T DROP CONSTRAINT ck_dates;
ALTER TABLE T DROP COLUMN remark;
ALTER TABLE T ALTER COLUMN amount TYPE DECIMAL(12,2);
CREATE [UNIQUE] INDEX idx_t ON T(k1,k2);
DROP INDEX idx_t;
DROP TABLE T [CASCADE | RESTRICT];
```

列级约束写在列后，联合键用表级约束。实体完整性要求主键唯一且每列非空。参照完整性要求有效外键引用父表候选键，复合键顺序对应。用户定义完整性用类型、NOT NULL、CHECK、触发器等实现。DEFAULT 在省略列或显式指定 DEFAULT 时生效。修改类型、删除索引等语法依系统调整。

| 参照动作        | 父行删除或键值变化时              |
| ----------- | ----------------------- |
| NO ACTION   | 检查时仍违反约束则拒绝，可否延迟取决于约束定义 |
| RESTRICT    | 有依赖即阻止相应操作              |
| CASCADE     | 同步删除子行或更新对应外键           |
| SET NULL    | 将引用列置空，须可空              |
| SET DEFAULT | 改为默认值，仍须满足外键            |

### 5　插入、修改、删除

```sql
INSERT INTO T(a,b) VALUES (1,'甲'),(2,'乙');
INSERT INTO T(a,b) SELECT x,y FROM R WHERE ...;
UPDATE T SET a=<表达式>,b=<表达式> [WHERE <条件>];
UPDATE T SET a=(SELECT MAX(x) FROM R WHERE R.k=T.k) WHERE ...;
DELETE FROM T [WHERE <条件>];
```

### 6　视图与权限

```sql
CREATE VIEW V [(列1,列2,...)] AS <查询> [WITH CHECK OPTION];
SELECT ... FROM V WHERE ...;
UPDATE V SET ... WHERE ...;
DROP VIEW V [CASCADE | RESTRICT];

GRANT <权限列表> ON [TABLE] <对象> TO <用户列表或 PUBLIC> [WITH GRANT OPTION];
REVOKE [GRANT OPTION FOR] <权限列表> ON [TABLE] <对象>
FROM <用户列表或 PUBLIC> [CASCADE | RESTRICT];
```

权限可写 SELECT、INSERT、UPDATE、DELETE、REFERENCES、ALL PRIVILEGES，列级能力按系统选择。普通视图保存查询定义，查询时可将视图展开到基表或先算临时结果。单表行列子集且可定位基表行时优先考虑可更新，聚合、分组、去重、集合运算、复杂连接视图一般不直接更新。计算列不能直接反推基表值。WITH CHECK OPTION 防止通过视图把行改出可见范围。

### 7　第五讲触发器格式

```sql
CREATE TRIGGER <名称>
{BEFORE | AFTER} {INSERT | UPDATE | DELETE} ON <事件表>
REFERENCING OLD AS o NEW AS n
FOR EACH ROW
[WHEN (<条件>)]
BEGIN
  <动作语句>;
END;
DROP TRIGGER <名称>;
```

按事件删去不可用的 OLD 或 NEW。行级触发器一次修改多行就对每行分别执行。部分系统要求 ON 表名、专用函数或 NEW.col / OLD.col，勿把不同方言混在同一答案中。

```sql
-- 删除后保存旧行，假设归档表已存在
CREATE TRIGGER archive_job AFTER DELETE ON Job
REFERENCING OLD AS o FOR EACH ROW
BEGIN
 INSERT INTO OldJob(sid,fid,salary) VALUES(o.sid,o.fid,o.salary);
END;
```

### 8　事务控制

```sql
START TRANSACTION;
SELECT ... FROM ... WHERE ... FOR UPDATE;
UPDATE ... SET ... WHERE ...;
SAVEPOINT p;
INSERT INTO ... VALUES (...);
-- 可选局部撤销
ROLLBACK TO SAVEPOINT p;
RELEASE SAVEPOINT p;
COMMIT;
-- 整体失败分支用 ROLLBACK 取代 COMMIT
```

部分系统以 BEGIN 开始事务。保存点只撤销其后的操作。刷卡若扣款后才设保存点，只回到该点会保留扣款，故流水写入失败应回滚整个支付事务。原子性保证整笔完成或撤销，一致性要求约束和业务规则成立，隔离性处理并发干扰，持久性保证提交结果可恢复。
