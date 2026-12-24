import duckdb

con = duckdb.connect("school.duckdb")

print("每门课的平均分与选课人数：")
print(con.execute("""
SELECT
    c.course_name,
    ROUND(AVG(sc.score), 2) AS avg_score,
    COUNT(*) AS student_count
FROM scores sc
JOIN courses c ON sc.course_id = c.course_id
GROUP BY c.course_name
ORDER BY c.course_name;
""").df())

print("\n平均分 > 70 的课程：")
print(con.execute("""
SELECT
    c.course_name,
    ROUND(AVG(sc.score), 2) AS avg_score
FROM scores sc
JOIN courses c ON sc.course_id = c.course_id
GROUP BY c.course_name
HAVING AVG(sc.score) > 70
ORDER BY avg_score DESC;
""").df())

print("\n每个学生的最高成绩：")
print(con.execute("""
SELECT
    s.student_id,
    s.name,
    MAX(sc.score) AS max_score
FROM scores sc
JOIN students s ON sc.student_id = s.student_id
GROUP BY s.student_id, s.name
ORDER BY s.student_id;
""").df())

con.close()