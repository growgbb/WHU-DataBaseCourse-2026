import duckdb

con = duckdb.connect("school.duckdb")

print("平均分最高的学生：")
print(con.execute("""
SELECT
    s.student_id,
    s.name,
    ROUND(AVG(sc.score), 2) AS avg_score
FROM scores sc
JOIN students s ON sc.student_id = s.student_id
GROUP BY s.student_id, s.name
ORDER BY avg_score DESC
LIMIT 1;
""").df())

print("\n选修了《数据库优化》或《高性能计算》的学生姓名：")
print(con.execute("""
SELECT DISTINCT s.name
FROM scores sc
JOIN students s ON sc.student_id = s.student_id
JOIN courses c ON sc.course_id = c.course_id
WHERE c.course_name IN ('数据库优化', '高性能计算')
ORDER BY s.name;
""").df())

con.close()