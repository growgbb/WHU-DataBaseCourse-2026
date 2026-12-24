import duckdb

con = duckdb.connect("school.duckdb")

con.execute("""
COPY (
    SELECT name, birthday
    FROM students
    ORDER BY student_id
) TO 'exp1_students.csv' (HEADER true, DELIMITER ',');
""")

con.execute("""
COPY (
    SELECT *
    FROM students
    WHERE gender = '女'
) TO 'exp1_females.csv' (HEADER true, DELIMITER ',');
""")

print("实验一完成：exp1_students.csv, exp1_females.csv")

con.close()