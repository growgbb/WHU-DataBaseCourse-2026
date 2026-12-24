import duckdb

con = duckdb.connect("school.duckdb")

con.execute("DROP TABLE IF EXISTS teachers;")

con.execute("""
CREATE TABLE teachers (
    teacher_id VARCHAR,
    name VARCHAR,
    title VARCHAR,
    gender VARCHAR
);
""")

con.execute("""
INSERT INTO teachers VALUES
('T001', '王老师', '副教授', '男'),
('T002', '李老师', '讲师', '女'),
('T003', '张老师', '教授', '男'),
('T004', '陈老师', '副教授', '女'),
('T005', '周老师', '教授', '男');
""")

con.execute("""
UPDATE teachers
SET title = '副教授'
WHERE name = '李老师';
""")

con.execute("""
DELETE FROM teachers
WHERE name = '王老师';
""")

print("所有男老师姓名：")
print(con.execute("""
SELECT name
FROM teachers
WHERE gender = '男';
""").df())

con.close()
