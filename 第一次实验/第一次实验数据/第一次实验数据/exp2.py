import duckdb

con = duckdb.connect("school.duckdb")

con.execute("""
COPY (
    SELECT
        s.student_id,
        s.name,
        c.course_name,
        sc.score
    FROM scores sc
    JOIN students s ON sc.student_id = s.student_id
    JOIN courses c ON sc.course_id = c.course_id
    ORDER BY s.student_id, c.course_id
) TO 'exp2_transcript.csv' (HEADER true, DELIMITER ',');
""")

con.execute("""
COPY (
    SELECT
        s.student_id,
        s.name,
        c.course_name,
        sc.score
    FROM scores sc
    JOIN students s ON sc.student_id = s.student_id
    JOIN courses c ON sc.course_id = c.course_id
    WHERE sc.score > 80
    ORDER BY sc.score DESC
) TO 'exp2_filter.csv' (HEADER true, DELIMITER ',');
""")

print("实验二完成：exp2_transcript.csv, exp2_filter.csv")

con.close()