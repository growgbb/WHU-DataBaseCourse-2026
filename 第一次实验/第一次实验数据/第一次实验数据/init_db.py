import duckdb

con = duckdb.connect("school.duckdb")

con.execute("""
CREATE OR REPLACE TABLE students AS
SELECT * FROM read_csv_auto('students.csv');
""")

con.execute("""
CREATE OR REPLACE TABLE courses AS
SELECT * FROM read_csv_auto('courses.csv');
""")

con.execute("""
CREATE OR REPLACE TABLE scores AS
SELECT * FROM read_csv_auto('scores.csv');
""")

con.execute("""
CREATE OR REPLACE TABLE teachers AS
SELECT * FROM read_csv_auto('teachers.csv');
""")

print("数据库 school.duckdb 创建完成")
print(con.execute("SHOW TABLES").fetchall())

con.close()