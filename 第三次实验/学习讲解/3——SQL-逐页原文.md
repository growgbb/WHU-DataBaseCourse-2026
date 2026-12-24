## 第1页
SQL
数据库系统
魏子恒
武汉大学计算机学院

## 第2页
概述


## 第3页
Structured English Query Language (SEQUEL, SQL)
Donald D. Chamberlin和Raymond F. Boyce发明

目的：方便业务人员使用管理数据


经典SPJ查询（Select-Project-Join）:
SELECT A, B
FROM TableA JOIN TableB 
WHERE TableA.id = TableB.id

## 第4页
分类
数据定义语言（Data Definition Language, DDL)
创建新的数据库对象，如表、视图、索引等
数据操纵语言（Data Manipulation Language, DML）
操作数据库中的数据，如插入、更新、删除和查询数据
数据控制语言（Data Control Language, DCL）
控制对数据库对象的访问权限
数据库对象
模式（Schema)
逻辑结构的集合，用于组织和管理数据库对象
表（Table)
存储数据的基本单位，由行和列组成
视图（View）
虚拟表，提供逻辑上的数据视图，简化查询和增强安全性
索引（Index）
优化数据检索速度的数据库对象，提高查询性能
其他：触发器、存储

## 第5页
标准



## 第6页
方言（Dialect）
关系数据库供应商
Oracle
微软
IBM
达梦
不同的数据库系统在实现SQL时会根据自身的设计和优化目标进行调整和扩展
MySQL
SELECT * FROM employees LIMIT 10
Oracle
SELECT * FROM employees WHERE ROWNUM <= 10






## 第7页
DDL


## 第8页
创建表
CREATE TABLE <表名>（
    <列名><数据类型>[列级完成性约束]
    [, <列名><数据类型>[列级完成性约束]]*
    [, <表级完整性约束>]
）；

备注：
  <>：必须组成部分
   [] : 可选组成部分 
CREATE TABLE Student(
       name VARCHAR(20),
       age INT,
       gender VARCHAR(20),
       id VARCHAR(20)
);

## 第9页
数据类型
CHAR 定长字符
VARCHAR 不定长字符
TEXT 变长字符串
INT 整数
FLOAT 单精度浮点数
DECIMAL 精确数据类型
DATE 日期，无时间分部
TIME 时间，无日期分部
TIMESTAMP 日期和时间

## 第10页
创建主键和外键
CREATE Products (
    product_id INT PRIMARY KEY,
    product_name VARCHAR(100));
CREATE Orders (
    order_id INT PRIMARY KEY,
    u_id INT, 
    p_id INT,
    quantity INT,
    FOREIGN KEY (u_id) REFERENCES Users(user_id)，
    FOREIGN KEY (p_id) REFERENCES Products(product_id));
CREATE Users (
    user_id INT PRIMARY KEY,
    email VARCHAR(50),);

## 第11页
DML


## 第12页
SELECT语句
SELECT 目标列，表达式
FROM 关系列表
WHERE 条件表达式
GROUP BY 分组属性
HAVING 分组满足的条件
ORDER BY 目标列 ASC｜DESC


## 第13页
SELECT语句 – 选择列
相当于关系代数中的投影操作：
SELECT user_id, user_name FROM Users
SELECT * FROM Users
SELECT user_name AS UserName FROM Users
SELECT user_name UserName FROM Users

列运算
实现广义投影，支持运算表达式
SELECT order_id, price * quantity AS Total FROM Orders

## 第14页
SELECT语句 – 去重
关系模型使用的集合语义
实现去重操作成本高
关系型数据库允许重复元组出现
解决方法：

SELECT DISTINCT user_name FROM Users
SELECT DISTINCT * FROM Users

## 第15页
SELECT语句 – 条件过滤
相当于关系代数中的选择操作
SELECT user_name FROM Users WHERE user_id = ‘001’
SELECT user_name FROM Users WHERE date_of_birth BETWEEN ‘2001-01-01’ AND ‘2001-12-31’
SELECT product_name FROM Products WHERE price >= 100 AND price <= 200
SELECT product_name, price FROM Products WHERE color = ‘red’ OR color = ‘blue’
AND优先级高于OR
SELECT product_name, price FROM Products WHERE color = ‘red’ OR price >= 100 AND price <= 200
SELECT product_name, price FROM Products WHERE color = ‘red’ OR （price >= 100 AND price <= 200）


## 第16页
SELECT语句 – 排序


升序（Ascend）
SELECT product_name, price FROM Products ORDER BY price ASC


降序（Descend）
SELECT product_name, price FROM Products ORDER BY price DESC


## 第17页
SELECT语句 – LIKE子句
通过正则表达式对数据进行模糊过滤
通配符
% 任意长度（可为0）字符串
_   单个字符串
查询所有刘姓学生的姓名和学号
SELECT Sname, Sno FROM Students WHERE Sname LIKE ‘刘%’
查询所有非刘姓学生的姓名和学号
SELECT Sname, Sno FROM Students WHERE Sname NOT LIKE ‘刘%’
查询所有和数据相关的课程
SELECT Cname FROM Courses WHERE Cname LIKE ‘DATA\_%’ ESCAPE ‘\’
(若查询内容本身包含通配符，可以通过指定换码字符，对通配符进行转义）



## 第18页
SELECT语句 – 聚合函数
Max – 最大值
Min – 最小值
Count – 统计个数
Sum – 求和
Avg – 平均数
SELECT COUNT(SNO) student_num，MAX(Grade)， AVG(Grade)，COUNT(*)
FROM Students

## 第19页
SELECT语句 – 分组聚合
查询不同班级的平均成绩和最高分
SELECT class, AVG(grade) , MAX(grade)
FROM students
GROUP BY class 
查询平均分在90分以上的班级
SELECT class, AVG(grade) AvgGrade , MAX(grade)
FROM students
GROUP BY class 
HAVING AvgGrade >= 90 
ORDER BY AvgGrade DESC

## 第20页
SELECT语句 – 分组聚合
查询不同班级的平均成绩和最高分
SELECT class, AVG(grade) , MAX(grade)
FROM students
GROUP BY class 
查询平均分在90分以上的班级
SELECT class, AVG(grade) AvgGrade , MAX(grade)
FROM students
GROUP BY class 
HAVING AvgGrade >= 90 
ORDER BY AvgGrade DESC

## 第21页
SELECT语句 – 分组聚合
查询不同班级的平均成绩和最高分
SELECT class, AVG(grade) , MAX(grade)
FROM students
GROUP BY class 
查询平均分在90分以上的班级
SELECT class, AVG(grade) AvgGrade , MAX(grade)
FROM students
GROUP BY class 
HAVING AvgGrade >= 90 
ORDER BY AvgGrade DESC

## 第22页
SELECT语句 – 空值NULL
任何值和控制都不相等（包含空值）
空值表示未知或不存在的数据
SELECT * FROM Students 
WHERE grade IS NOT NULL


## 第23页
连接查询


## 第24页
连接查询
查询选修了学分至少为2的课程的学生学号，课程名和成绩
目标列学号，可以从Student、SC关系获取
课程名从Course关系获取
学分大于2涉及到关系Course
最小的关系集合是SC和Course
SELECT  SNO, CName, Grade
FROM  SC, Course
WHERE SC.CNO=Course.CNO AND Credit>=2



Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第25页
连接查询
查询选修了学分至少为2的课程的学生姓名，课程名，成绩
目标列姓名，可以从Student；
课程名从Course关系获取
学分至少为22涉及到关系Course
但是Student和Course不能直接进行连接，要借助于SC关系
SELECT  SNO, CName, Grade
FROM  Student, SC, Course
WHERE SC.CNO=Course.CNO 
AND Student.SNO=SC.SNO
AND Credit>=2



Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第26页
自然连接
查询选修了学分至少为2的课程的学生姓名，课程名，成绩
目标列姓名，可以从Student；
课程名从Course关系获取
学分至少为22涉及到关系Course
但是Student和Course不能直接进行连接，要借助于SC关系
SELECT  SNO, CName, Grade
FROM  SC JOIN Student ON Student.SNO=SC.SNO
JOIN Course ON SC.CNO=Course.CNO 
WHERE Credit>=2



Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第27页
左外连接
查询学生姓名，课程号和成绩（包括未选课）
SELECT  SName, CNO, Grade FROM Student 
LEFT OUTER JOIN SC ON Student.SNO=SC.SNO 

Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第28页
右外连接
查询学生姓名，课程号和成绩（包括未选课）
SELECT  SNO, CName, Grade FROM SC 
RIGHT OUTER JOIN Course 
ON SC.CNO=Course.CNO 

Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第29页
全外连接
不是所有DBMS支持（PGSQL支持，MYSQL不支持）
查询学生姓名，课程名和成绩（包括未选课）
SELECT SName，CName，Grade
FROM Student FULL JOIN SC ON Student.SNO=SC.SNO  
FULL JOIN Course ON SC.CNO=Course.CNo


## 第30页
全外连接
不是所有DBMS支持（PGSQL支持，MYSQL不支持）
查询学生姓名，课程名和成绩（包括未选课）
SELECT SName,CName,Grade
FROM Student LEFT OUTER JOIN SC ON Student.SNO=SC.SNO 
RIGHT OUTER JOIN Course ON Course.CNO=SC.CNO



## 第31页
全外连接
查询所有学生的学生姓名，系名（包括没有学生的系，和没有系的学生）
SELECT SName,DName
FROM Student LEFT OUTER JOIN Department ON Student.DNO=Department.DNO 
UNION
SELECT SName,DName
FROM Student RIGHT OUTER JOIN Department ON Student.DNO=Department.DNO 



## 第32页
自连接
Course(CNO, CName, Credit, DNO, PCNO) PCNO代表这门课的先修课程
查询至少选修两门课程的学生学号



SELECT S1.SNO
FROM SC S1，SC S2
WHERE S1.SNO=S2.SNO AND S1.CNO<>S2.CNO

## 第33页
自连接
Course(CNO, CName, Credit, DNO, PCNO) PCNO代表这门课的先修课程
查找每一门课程的间接先修课
例如数据库的先修课为数据结构，数据结构的先修课是C语言，那么C语言是数据库的间接先修课
先修课的先修课=间接先修课




 SELECT CurrentCourse.cno, PreCourse.pcno
 FROM Course AS CurrentCourse, Course AS PreCourse
 WHERE CurrentCourse.pcno=PreCourse.cno

## 第34页
嵌套子查询


## 第35页
子查询（Subquery)
嵌套在另一个查询中的查询语句
子查询可以返回一个或多个值，这些值可以用于外部查询的条件判断或数据操作
可使用子查询的语句
SELECT
INSERT
UPDATE	
DELETE


## 第36页
相关子查询
子查询的查询条件依赖外部查询（父查询）的值
外部查询的每个值，都会形成一个子查询被执行
SELECT Column_1，Column_2，……
FROM R
WHERE Column_i <操作符> （
    SELECT Column_1，Column_2，
    FROM S
    WHERE <包含外层关系R的逻辑表达式>)；

for t in R:
    for s in S:
          if (<t需要满足的条件>)：
                RETURN s

## 第37页
相关子查询
子查询的查询条件依赖外部查询（父查询）的值
外部查询的每个值，都会形成一个子查询被执行
SELECT S1.SNO, S1.CNO, S1.Grade
FROM SC S1
WHERE S1.Grade > (
    SELECT Avg(S2.Grade)
    FROM SC S2
    WHERE S2.CNO=S1.CNO
)；


## 第38页
IN子句
查询计算机学院、人工智能学院的学生名称
SELECT SName FROM Student
WHERE DNO IN (
    SELECT DNO FROM Department
    WHERE DName = ‘计算机学院’
    OR Dname =  ‘人工智能学院’
)
Student(SNO, SName, Gender, Address, DOB, DNO)
SC(SNO, CNO, Grade)
Course(CNO, CName, Credit, DNO)
Department(DNO, DName, Loaction, Phone)

## 第39页
ANY, SOME, ALL子句
ANY/SOME: 存在一些数据满足条件
ALL: 所有数据都满足条件

查询比C102所有成绩都高的课程号，学生学号和成绩  
SELECT  SNO, CNO, Grade
FROM  SC
WHERE Grade > ALL
      ( SELECT Grade
        FROM  SC
        WHERE  CNO='C102') 

SELECT  SNO,CNO,Grade
FROM  SC
WHERE Grade >
      ( SELECT MAX(Grade)
        FROM  SC
        WHERE  CNO='C102') 


## 第40页
ANY, SOME, ALL子句
ANY/SOME: 存在一些数据满足条件
ALL: 所有数据都满足条件

查询等于1001同学某个成绩的课程号，学生学号和成绩  
SELECT  SNO,CNO,Grade
FROM  SC
WHERE SNO<>'1001' AND
Grade=ANY (
SELECT Grade
FROM  SC
WHERE  SNO='1001') 
SELECT  SNO,CNO,Grade
FROM  SC
WHERE SNO<>'1001' AND 
Grade IN ( 
SELECT Grade
FROM  SC
WHERE  SNO='1001') 
SELECT  SNO,CNO,Grade
FROM  SC
WHERE SNO<>'1001' 
AND  Grade=SOME( 
SELECT Grade
FROM  SC
WHERE  SNO='1001') 

## 第41页
EXISTS子句
判断子查询是否包含满足某些特性的元组
查询包含挂科同学课程的课程名称
SELECT Cname
FROM Course AS C
WHERE EXISTS (
     SELECT * FROM SC
     WEHRE SC.CNO = C.CNO AND SC.grade < 60
)

## 第42页
集合查询


## 第43页
并集查询-UNION
要求子查询输出的属性名称相同
查询计算机学院选修C101课程或者哲学系选修C101课程的同学姓名


SELECT SName
FROM Student, SC
WHERE Student.SNO=SC.SNO AND 
CNO='C101' AND 
DNO='CS'
UNION
SELECT SName
FROM Student, SC
WHERE Student.SNO=SC.SNO AND  
CNO='C101' AND 
DNO='PHL'


## 第44页
交集查询-INTERSECT
查询计算机学院和哲学系学生共同选修的且人数均超过2人的课程名称

SELECT CName
FROM Student, SC, Course
WHERE Student.SNO=SC.SNO AND Course.CNO=SC.CNO AND Student.DNO='CS'
GROUP BY CName  
HAVING Count(*)>=2
INTERSECT
SELECT CName
FROM Student, SC, Course 
WHERE Student.SNO=SC.SNO AND Course.CNO=SC.CNO AND Student.DNO='PHL'
GROUP BY CName
HAVING Count(*)>=2;


## 第45页
差集查询-EXCEPT/MINUS
查询计算机学院学生选修但是数学系学生没有选修的课程名称

SELECT CName
FROM Student, SC,Course
WHERE Student.SNO=SC.SNO AND  
Course.CNO=SC.CNO  AND 
Student.DNO='CS'
EXCEPT
SELECT CName
FROM Student, SC, Course 
WHERE Student.SNO=SC.SNO AND  
Course.CNO=SC.CNO  AND 
Student.DNO='MATH'


## 第46页
高阶语法


## 第47页
WITH语句
CTE（Common Table Expressions，公共表表达式）
允许定义一个临时的结果集，可以在查询中多次引用

WITH <CTE Name> AS (
 <CTE Query>
)<Query>


## 第48页
WITH语句
CTE（Common Table Expressions，公共表表达式）
允许定义一个临时的结果集，可以在查询中多次引用

查询开设的课程数不超过10门的院系名称和课程数：如果一个院系没有开设，那么课程数是0
WITH Dept_Course AS(
	SELECT DName, Count(CNO) AS CNum
     	FROM Department LEFT OUTER JOIN Course ON Department.DNO = Course.DNO
         GROUP BY DName)
SELECT DName,CNum
FROM Dept_Course
WHERE CNum<=10


## 第49页
WITH语句 – 多CTE
查询开设的课程数不超过10门的院系名称和课程数：如果一个院系没有开设，那么课程数是0
WITH Dept_Course AS( 
	SELECT DName, CNO
   	FROM Department LEFT OUTER JOIN Course ON Department.DNO = COURSE.DNO ),
 DC_COUNT AS ( 
      SELECT DName, COUNT(CNO) total_courses
      FROM Dept_Course
      GROUP BY DName)
SELECT DName, total_courses
FROM DC_COUNT
WHERE total_courses<=10


## 第50页
CASE语句
当一个属性由于某些条件不同，而赋予不同的值时，可以使用CASE语句
多用于数据处理
CASE WHEN <条件1> THEN <表达式1>
WHEN <条件2> THEN <表达式2>
			……
WHEN <条件n> THEN <表达式n>
ELSE <表达式>
END


## 第51页
CASE语句
根据学生的成绩显示等级
SELECT  SNO, Grade,
    (CASE WHEN Grade >= 90 THEN '优秀'
      WHEN Grade >= 80 THEN ‘良好’
      WHEN Grade >= 70 THEN '一般’      WHEN Grade >= 60 THEN '及格’
      WHEN Grade > 0 THEN '不及格'
      ELSE ‘无成绩' 
     ) AS GRank
FROM SC


## 第52页
CASE语句 – 分类统计
统计成绩在90-100，80-89，70-79，60-69以及不及格的学生人数。
SELECT 
       SUM(CASE WHEN Grade>=90 THEN 1 ELSE 0 END) AS GradeA,
       SUM(CASE WHEN Grade BETWEEN 80 AND 89 THEN 1 ELSE 0 END) AS GradeB,      
       SUM(CASE WHEN Grade BETWEEN 70 AND 79 THEN 1 ELSE 0 END) AS GradeC,    
       SUM(CASE WHEN Grade BETWEEN 60 AND 69 THEN 1 ELSE 0 END) AS GradeD,          
       SUM(CASE WHEN Grade<60 THEN 1 ELSE 0 END) AS GradeE
FROM SC
WHERE CNO=1



## 第53页
数据更新


## 第54页
INSERT语句
INSERT INTO <关系名>（<属性名>[，<属性名>]*）VALUES（<值>[,值]*）
值和字段的位置一一对应，值的类型和字段类型必须一一对应

学生1008选修了C101课程
INSERT INTO SC(SNO, CNO) VALUES(‘1008’,’C101’)
INSERT INTO SC(CNO, SNO) VALUES(‘C101’,’1008’)
学生1009选修了C101课程,成绩89
INSERT INTO SC(SNO, CNO, Grade) VALUES(‘1008’,’C101’,90)
INSERT INTO SC VALUES(‘C101’,’1008’,90)

## 第55页
INSERT语句
INSERT INTO <关系名>（<属性名>[，<属性名>]*）VALUES（<值>[,值]*）
值和字段的位置一一对应，值的类型和字段类型必须一一对应

学生1008选修了C101课程
INSERT INTO SC(SNO, CNO) VALUES(‘1008’,’C101’)
INSERT INTO SC(CNO, SNO) VALUES(‘C101’,’1008’)
学生1009选修了C101课程,成绩90
INSERT INTO SC(SNO, CNO, Grade) VALUES(‘1009’,’C101’,90)
INSERT INTO SC VALUES(’1009’, ‘C101’, 90)

## 第56页
INSERT语句
一次插入多条数据



子查询作为插入数据
INSERT INTO SC
VALUES (‘202310231’, ’CS101, 90), (‘202310232’, ’CS101, 90)

INSERT INTO S_AVG(SNO,AVG_G)
SELECT SNO, AVG(Grade)
FROM SC 
GROUP BY SNO


## 第57页
UPDATE语句
UPDATE <关系名> SET <属性名>=<值>[, <属性名>=<值>]* [WHERE <逻辑表达式>]


CNO课程的每个同学加2分



UPDATE SC SET Grade=90 WHERE SNO=‘100’ AND CNO=‘C101’



UPDATE SC SET GRADE=GRADE+2 WHERE CNO=‘C102’


## 第58页
DELETE语句
DELETE FROM <关系名>  WHERE <逻辑表达式>

    DELETE FROM SC WHERE Grade IS NULL

删除所有数据（不删除表）

    DELETE FROM SC 



## 第59页
练习




## 第60页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
注：ID均为员工ID
注：表Manager代表每个员工对应的经理
使用SQL完成以下查询
（1）找到和所在公司在同一个城市的员工ID和名字（2）找到和她（他）的经理在同一个城市以及同一个街道的员工ID和名字（3）找到薪水大于公司平均值的的员工名字和ID（4）找到总薪水最低的公司名称（5）将First Bank Corporation的员工薪水提升10%（6）将First Bank Corporation的经理薪水提升10%（7）删除在Small Bank Corporation工作的记录

## 第61页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
使用SQL完成以下查询
（1）找到和所在公司在同一个城市的员工ID和名字
SELECT E.ID, E.person_name FROM Employee E, Company C, Job J
WHERE E.ID = J.ID AND J.company_name = C.company_name AND E.city = C.city

## 第62页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id):
使用SQL完成以下查询（2）找到和她（他）的经理在同一个城市以及同一个街道的员工ID和名字   SELECT E1.ID, E1.person_name FROM Employee E1, Manager M, Employee E2
       WHERE E1.ID= M.ID AND
       M. manager_id = E2.ID  AND
       E1.city= E2.city AND
       E1.street=E2.street


## 第63页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
注：ID均为员工ID
注：表Manager代表每个员工对应的经理
使用SQL完成以下查询（3）找到薪水大于公司平均值的的员工名字和IDSELECT E.person_name, E.ID FROM Employee E JOIN Job J ON E.ID = J.ID
     WHERE J.salary > (
          SELECT AVG(salary) FROM Job J2 WHERE J.company_name = J2.company_name
     )

## 第64页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
注：ID均为员工ID
注：表Manager代表每个员工对应的经理
使用SQL完成以下查询（4）找到总薪水最低的公司名称    SELECT SUM(salary) min_total_salary FROM Job 
        GROUP BY company_name 
        HAVING min_total_salary <= ALL (
             SELECT SUM(salary) FROM Job GROUP BY company_name
       )

## 第65页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
注：ID均为员工ID
注：表Manager代表每个员工对应的经理
使用SQL完成以下查询（5）将First Bank Corporation的员工薪水提升10%   UPDATE Job SET salary = 1.1 * salary WHERE company_name = ‘First Bank Corporation’

## 第66页
题目
给定列SQL表
Employee (ID, person_name, street, city)
Job (ID, company_name, salary)
Company (company_name, city)
Manager (ID, manager_id)
注：ID均为员工ID
注：表Manager代表每个员工对应的经理
使用SQL完成以下查询（6）将First Bank Corporation的经理薪水提升10%  UPDATE Job
        SET salary=1.1*salary
        WHERE company_name= ‘First Bank Corporation’ AND 
        ID IN（
            SELECT manager_id
            FROM manages 
            WHERE manager_id IS NOT NULL)


## 第67页
视图


## 第68页
视图
一种通过SQL定义的虚拟表，即不实际存储数据
作用
简化复杂的查询：支持直接调用复杂、重复的数据查询
提高数据安全性：防止用户直接访问底层数据表
逻辑数据独立性：通过业务逻辑组合底层数据


## 第69页
创建
CREATE VIEW <视图名>（<属性>[,<属性>]*)
AS  <子查询>
[WITH CHECK OPTION]；

创建一个学生平均成绩的视图，包含学生姓名，学号，院系，平均成绩


CREATE VIEW Student_Avg_Grade(SNO, SName, Dept, AvgGrade)
AS SELECT Student.SNO,SNAME,DNO,AvgGrade
FROM Student JOIN (
SELECT SNO, AVG(Grade) AS AvgGrade FROM SC GROUP BY SNO) 
AS T1 ON T1.SNO=Student.SNO

## 第70页
创建
创建平均成绩超过75分的学生成绩视图
CREATE VIEW Greater_1 
AS	SELECT SNO,SName,DNO,AvgGrade
	FROM Student_Avg_Grade
	WHERE AvgGrade>=75




## 第71页
执行
视图消解法：目前只有行列子集视图是一定可以正确转换的
物化视图法：就是先把视图查出来作为一个表，然后对这个表进行查询。例如Oracle，所以没有消解法的问题

## 第72页
视图更新
若视图由两个或以上基本表导出的，则此视图不允许更新
若视图的列来自表达式或常数，则不允许对此视图执行INSERT和UPDATE操作，但允许执行DELETE操作
若视图的来自聚集函数，则此视图不允许更新
若视图定义中含有GROUP BY子句，则此视图不允许更新
若视图定义中含有DISTINCT短语，则此视图不允许更新
若视图定义中有嵌套查询，并且内层查询的FROM子句中涉及的表也是导出该视图的基本表，则此视图不允许更新
一个不允许更新的视图上定义的视图也不允许更新


## 第73页
Q&A
ziheng.wei@whu.edu.cn