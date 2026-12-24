# 提交材料说明

## 作业一：E-R图与关系模型

打开“作业一”文件夹：

- 学生ER图.png：正式E-R图。
- 学生ER图.drawio：可编辑图。
- 作业一-关系模型.md：八个关系模式、主键、外键及转换说明。
- schema.sql：关系模型对应的建表SQL。

## 作业二：系统实现

打开“作业二”文件夹：

- 作业2-系统使用说明文档.md：功能、接口、参数、使用示例和结果说明。
- gui.py、university.py：桌面界面与业务程序。
- test_university.py：自动测试。
- 系统结构图.png、系统结构图.drawio：说明配图。
- courses.csv、university.duckdb、测试数据：原始课程与演示数据。
- requirements.txt：依赖版本。
- 截图：实际运行截图。

在“作业二”文件夹打开PowerShell，启动界面：

```powershell
python gui.py
```

在我自己电脑上要用这个命令：

```powershell
& 'python' .\gui.py
```

命令行演示：python university.py --backend odbc --db 新演示.duckdb --csv courses.csv。
测试：python test_university.py；ODBC测试先设置$env:UNIVERSITY_BACKEND='odbc'。
其他电脑先安装requirements.txt中的依赖；ODBC方式另需官方驱动。

