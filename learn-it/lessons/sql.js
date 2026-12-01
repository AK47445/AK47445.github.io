const seed = `
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, major TEXT, year INTEGER, gpa REAL, city TEXT);
INSERT INTO students VALUES
 (1,'Ayan Khan','Cybersecurity',4,3.6,'Allentown'),
 (2,'Maya Lopez','Computer Science',3,3.9,'Philadelphia'),
 (3,'Jordan Lee','Information Technology',2,3.1,'Pittsburgh'),
 (4,'Priya Patel','Cybersecurity',3,3.8,'State College'),
 (5,'Sam Carter','Data Science',4,3.4,'Allentown'),
 (6,'Jamie Chen','Computer Science',1,3.7,'Harrisburg'),
 (7,'Alex Rivera','Information Technology',4,2.9,'Philadelphia'),
 (8,'Taylor Brooks','Cybersecurity',2,3.2,'Pittsburgh'),
 (9,'Noah Kim','Data Science',3,3.95,'State College'),
 (10,'Jade Wilson','Computer Science',2,3.3,'Allentown');
CREATE TABLE courses (id INTEGER PRIMARY KEY, code TEXT, title TEXT, credits INTEGER, dept TEXT);
INSERT INTO courses VALUES
 (1,'CYBER 221','Overview of Information Security',3,'CYBER'),
 (2,'CYBER 451','Penetration Testing',3,'CYBER'),
 (3,'IST 210','Organization of Data',3,'IST'),
 (4,'CMPSC 131','Programming in Python',3,'CMPSC'),
 (5,'CMPSC 221','Object Oriented Programming in Java',3,'CMPSC'),
 (6,'DS 200','Intro to Data Sciences',3,'DS');
CREATE TABLE enrollments (student_id INTEGER, course_id INTEGER, semester TEXT, grade TEXT);
INSERT INTO enrollments VALUES
 (1,1,'Fall 2025','A'),(1,2,'Fall 2026','A-'),(1,3,'Spring 2026','B+'),
 (2,4,'Fall 2025','A'),(2,5,'Spring 2026','A'),
 (3,3,'Fall 2026','B'),(3,4,'Fall 2026','B-'),
 (4,1,'Spring 2026','A'),(4,2,'Fall 2026','A'),
 (5,6,'Fall 2025','B+'),(5,3,'Fall 2026','A-'),
 (6,4,'Fall 2026','A'),
 (8,1,'Fall 2026','B'),
 (9,6,'Spring 2026','A'),(9,4,'Fall 2026','A');
`;

const schema = `<p class="tip">The practice database has three tables:<br>
<code>students</code>(id, name, major, year, gpa, city)<br>
<code>courses</code>(id, code, title, credits, dept)<br>
<code>enrollments</code>(student_id, course_id, semester, grade)<br>
It resets every time you press Run, so experiment freely.</p>`;

export default {
  id: "sql", name: "SQL", color: "#2F80ED", badge: "db", file: "query.sql", seed,
  blurb: "The language of databases. Every IT, data and security job touches it eventually.",
  topics: ["SELECT", "JOINs", "GROUP BY", "CTEs", "Windows"],
  lessons: [
    {
      id: "select", level: "b", title: "Your first query",
      learn: ["SELECT", "FROM", "*"],
      body: `<p>SQL is how you ask a database questions. The most basic question is "show me everything in this table":</p>
<pre>SELECT * FROM courses;</pre>
<p><code>SELECT</code> picks the columns (<code>*</code> means all of them), and <code>FROM</code> says which table. The semicolon ends the statement.</p>${schema}`,
      task: `Show every column of every row in the <code>students</code> table.`,
      starter: `-- write your query below\n`,
      solution: `SELECT * FROM students;\n`,
      hint: `Same as the example, but use the <code>students</code> table.`,
      check: {},
    },
    {
      id: "columns", level: "b", title: "Choosing columns",
      learn: ["column lists", "AS aliases"],
      body: `<p>Usually you only want certain columns. List them after <code>SELECT</code>, separated by commas, in the order you want them shown.</p>
<pre>SELECT code, title FROM courses;</pre>
<p>Rename a column in the output with <code>AS</code>: <code>SELECT title AS course_name FROM courses;</code></p>${schema}`,
      task: `Show just the <code>name</code> and <code>gpa</code> of every student, in that order.`,
      starter: `SELECT * FROM students;\n`,
      solution: `SELECT name, gpa FROM students;\n`,
      hint: `Replace <code>*</code> with <code>name, gpa</code>.`,
      check: {},
    },
    {
      id: "where", level: "b", title: "Filtering with WHERE",
      learn: ["WHERE", "= > <", "text in quotes"],
      body: `<p><code>WHERE</code> keeps only the rows that match a condition.</p>
<pre>SELECT name, year FROM students WHERE year = 4;
SELECT title FROM courses WHERE dept = 'CYBER';</pre>
<p>Text values go in <strong>single quotes</strong>. Numbers don't need quotes. You can compare with <code>= != &lt; &gt; &lt;= &gt;=</code>.</p>${schema}`,
      task: `Show the <code>name</code> and <code>gpa</code> of students whose major is <code>Cybersecurity</code>.`,
      starter: `SELECT name, gpa\nFROM students\n`,
      solution: `SELECT name, gpa\nFROM students\nWHERE major = 'Cybersecurity';\n`,
      hint: `Add <code>WHERE major = 'Cybersecurity'</code> before the semicolon.`,
      check: {},
    },
    {
      id: "order", level: "b", title: "Sorting and limiting",
      learn: ["ORDER BY", "ASC / DESC", "LIMIT"],
      body: `<p><code>ORDER BY</code> sorts the results; add <code>DESC</code> for biggest first. <code>LIMIT</code> keeps only the first few rows.</p>
<pre>SELECT name, year FROM students ORDER BY year DESC, name;
SELECT title FROM courses ORDER BY title LIMIT 2;</pre>${schema}`,
      task: `Show the <code>name</code> and <code>gpa</code> of the <strong>top 3</strong> students by GPA, highest first.`,
      starter: `SELECT name, gpa\nFROM students\n`,
      solution: `SELECT name, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;\n`,
      hint: `<code>ORDER BY gpa DESC</code> then <code>LIMIT 3</code>.`,
      check: { ordered: true },
    },
    {
      id: "logic", level: "b", title: "AND, OR, IN and LIKE",
      learn: ["AND / OR", "IN (...)", "LIKE patterns"],
      body: `<p>Combine conditions with <code>AND</code> and <code>OR</code>. <code>IN</code> checks against a list, and <code>LIKE</code> matches patterns, where <code>%</code> means "anything".</p>
<pre>SELECT name FROM students
WHERE city IN ('Allentown', 'Pittsburgh') AND gpa >= 3.2;

SELECT name FROM students WHERE name LIKE 'J%';   -- starts with J</pre>${schema}`,
      task: `Find the <code>name</code>, <code>major</code> and <code>gpa</code> of students majoring in <code>Computer Science</code> or <code>Data Science</code> who have a GPA of at least <code>3.5</code>.`,
      starter: `SELECT name, major, gpa\nFROM students\nWHERE\n`,
      solution: `SELECT name, major, gpa\nFROM students\nWHERE major IN ('Computer Science', 'Data Science')\n  AND gpa >= 3.5;\n`,
      hint: `<code>WHERE major IN ('Computer Science', 'Data Science') AND gpa &gt;= 3.5</code>.`,
      check: {},
    },
    {
      id: "aggregates", level: "i", title: "Counting and averages",
      learn: ["COUNT", "AVG / SUM / MIN / MAX", "ROUND"],
      body: `<p><strong>Aggregate functions</strong> squash many rows into one answer.</p>
<pre>SELECT COUNT(*) AS students FROM students;
SELECT MAX(gpa), MIN(gpa) FROM students;
SELECT ROUND(AVG(gpa), 2) AS avg_gpa FROM students WHERE year = 4;</pre>${schema}`,
      task: `In a single query, return two columns: how many students are from <code>Allentown</code>, and their average GPA rounded to 2 decimals.`,
      starter: `SELECT\nFROM students\nWHERE city = 'Allentown';\n`,
      solution: `SELECT COUNT(*) AS students, ROUND(AVG(gpa), 2) AS avg_gpa\nFROM students\nWHERE city = 'Allentown';\n`,
      hint: `<code>SELECT COUNT(*), ROUND(AVG(gpa), 2)</code>.`,
      check: {},
    },
    {
      id: "groupby", level: "i", title: "GROUP BY and HAVING",
      learn: ["GROUP BY", "HAVING", "aggregates per group"],
      body: `<p><code>GROUP BY</code> splits rows into groups and runs the aggregate once per group. <code>HAVING</code> filters groups (<code>WHERE</code> filters rows before grouping).</p>
<pre>SELECT city, COUNT(*) AS n
FROM students
GROUP BY city
HAVING COUNT(*) >= 2;</pre>${schema}`,
      task: `For each <code>major</code>, show the major, the number of students, and the average GPA rounded to 2 decimals. Only include majors with at least <code>3</code> students.`,
      starter: `SELECT major\nFROM students\n`,
      solution: `SELECT major, COUNT(*) AS students, ROUND(AVG(gpa), 2) AS avg_gpa\nFROM students\nGROUP BY major\nHAVING COUNT(*) >= 3;\n`,
      hint: `<code>GROUP BY major</code> then <code>HAVING COUNT(*) &gt;= 3</code>. Select <code>major, COUNT(*), ROUND(AVG(gpa), 2)</code>.`,
      check: {},
    },
    {
      id: "join", level: "i", title: "INNER JOIN",
      learn: ["JOIN ... ON", "table aliases", "linking tables by id"],
      body: `<p>Real databases split data across tables and link them by IDs. A <strong>JOIN</strong> stitches rows back together wherever the IDs match.</p>
<pre>SELECT s.name, e.grade
FROM students s
JOIN enrollments e ON e.student_id = s.id
WHERE e.semester = 'Fall 2025';</pre>
<p><code>s</code> and <code>e</code> are <strong>aliases</strong>, short nicknames for the tables. You can join a third table by adding another <code>JOIN ... ON</code>.</p>${schema}`,
      task: `List each student's <code>name</code> and the course <code>code</code> they're taking in <code>Fall 2026</code>. You'll need all three tables.`,
      starter: `SELECT s.name, c.code\nFROM students s\n`,
      solution: `SELECT s.name, c.code\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses c ON c.id = e.course_id\nWHERE e.semester = 'Fall 2026';\n`,
      hint: `Join enrollments on <code>e.student_id = s.id</code>, then courses on <code>c.id = e.course_id</code>, then filter the semester.`,
      check: {},
    },
    {
      id: "leftjoin", level: "i", title: "LEFT JOIN and NULL",
      learn: ["LEFT JOIN", "NULL", "IS NULL"],
      body: `<p>An inner join drops rows that have no match. A <code>LEFT JOIN</code> keeps <em>every</em> row from the left table and fills in <code>NULL</code> where there's no match. That makes it perfect for finding what's missing.</p>
<pre>SELECT c.code, e.student_id
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id;</pre>
<div class="tip">You can't test for NULL with <code>=</code>. Use <code>IS NULL</code> or <code>IS NOT NULL</code>.</div>${schema}`,
      task: `Find the <code>name</code> of every student who isn't enrolled in <strong>any</strong> course.`,
      starter: `SELECT s.name\nFROM students s\n`,
      solution: `SELECT s.name\nFROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nWHERE e.student_id IS NULL;\n`,
      hint: `<code>LEFT JOIN enrollments e ON e.student_id = s.id</code>, then <code>WHERE e.student_id IS NULL</code>.`,
      check: {},
    },
    {
      id: "subquery", level: "a", title: "Subqueries",
      learn: ["subqueries", "IN (SELECT ...)", "comparing to an aggregate"],
      body: `<p>A <strong>subquery</strong> is a query inside another query. The inner one runs first and its result gets used by the outer one.</p>
<pre>-- courses that at least one Cybersecurity major takes
SELECT code FROM courses
WHERE id IN (
  SELECT e.course_id FROM enrollments e
  JOIN students s ON s.id = e.student_id
  WHERE s.major = 'Cybersecurity'
);</pre>${schema}`,
      task: `Show the <code>name</code> and <code>gpa</code> of students whose GPA is <strong>above the overall average</strong> GPA.`,
      starter: `SELECT name, gpa\nFROM students\nWHERE gpa > \n`,
      solution: `SELECT name, gpa\nFROM students\nWHERE gpa > (SELECT AVG(gpa) FROM students);\n`,
      hint: `<code>WHERE gpa &gt; (SELECT AVG(gpa) FROM students)</code>.`,
      check: {},
    },
    {
      id: "modify", level: "a", title: "INSERT, UPDATE and DELETE",
      learn: ["INSERT INTO", "UPDATE ... SET", "DELETE FROM", "always use WHERE"],
      body: `<p>SQL can change data too:</p>
<pre>INSERT INTO courses (id, code, title, credits, dept)
VALUES (7, 'IST 242', 'Intermediate Java', 3, 'IST');

UPDATE students SET gpa = 3.5 WHERE id = 3;

DELETE FROM enrollments WHERE grade = 'F';</pre>
<div class="tip">An <code>UPDATE</code> or <code>DELETE</code> without <code>WHERE</code> hits <strong>every row</strong> in the table. In real jobs, people have deleted whole tables this way. Always double-check your WHERE.</div>${schema}`,
      task: `Do three things: add a new student <code>(11, 'Manvir Saini', 'Computer Science', 4, 3.7, 'Dallas')</code>; change Jordan Lee's (id 3) major to <code>Cybersecurity</code>; and delete every enrollment from <code>Fall 2025</code>.`,
      starter: `-- 1. insert the new student\n\n-- 2. update Jordan Lee's major\n\n-- 3. delete the Fall 2025 enrollments\n`,
      solution: `INSERT INTO students VALUES (11, 'Manvir Saini', 'Computer Science', 4, 3.7, 'Dallas');\n\nUPDATE students SET major = 'Cybersecurity' WHERE id = 3;\n\nDELETE FROM enrollments WHERE semester = 'Fall 2025';\n`,
      hint: `<code>INSERT INTO students VALUES (...)</code>; <code>UPDATE students SET major = 'Cybersecurity' WHERE id = 3</code>; <code>DELETE FROM enrollments WHERE semester = 'Fall 2025'</code>.`,
      check: { verify: `SELECT (SELECT COUNT(*) FROM students), (SELECT name||'|'||major||'|'||city FROM students WHERE id = 11), (SELECT major FROM students WHERE id = 3), (SELECT COUNT(*) FROM enrollments), (SELECT COUNT(*) FROM enrollments WHERE semester = 'Fall 2025'), (SELECT GROUP_CONCAT(major) FROM students)` },
    },
    {
      id: "create", level: "a", title: "Designing tables",
      learn: ["CREATE TABLE", "PRIMARY KEY", "NOT NULL / UNIQUE", "FOREIGN KEY"],
      body: `<p>Good tables protect your data with <strong>constraints</strong>:</p>
<pre>CREATE TABLE clubs (
  id INTEGER PRIMARY KEY,       -- unique id for each row
  name TEXT NOT NULL UNIQUE,    -- required, no duplicates
  founded INTEGER
);</pre>
<p>A <code>FOREIGN KEY</code> says a column must match an id in another table: <code>student_id INTEGER REFERENCES students(id)</code>.</p>${schema}`,
      task: `Create a table <code>clubs</code> with <code>id</code> (integer primary key), <code>name</code> (text, not null, unique) and <code>advisor</code> (text). Then insert two clubs: <code>(1, 'Cyber Defense Club', 'Dr. Smith')</code> and <code>(2, 'Data Science Society', 'Dr. Patel')</code>.`,
      starter: `CREATE TABLE clubs (\n\n);\n\n-- insert two clubs\n`,
      solution: `CREATE TABLE clubs (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE,\n  advisor TEXT\n);\n\nINSERT INTO clubs VALUES (1, 'Cyber Defense Club', 'Dr. Smith');\nINSERT INTO clubs VALUES (2, 'Data Science Society', 'Dr. Patel');\n`,
      hint: `Three columns inside the parentheses, separated by commas. Then two <code>INSERT INTO clubs VALUES (...)</code> lines.`,
      check: { verify: `SELECT (SELECT GROUP_CONCAT(id||'|'||name||'|'||advisor, ';') FROM clubs), (SELECT COUNT(*) FROM pragma_table_info('clubs')), (SELECT "notnull" FROM pragma_table_info('clubs') WHERE name = 'name'), (SELECT pk FROM pragma_table_info('clubs') WHERE name = 'id'), (SELECT COUNT(*) FROM pragma_index_list('clubs') WHERE "unique" = 1)` },
    },
    {
      id: "window", level: "a", title: "Window functions",
      learn: ["OVER (...)", "PARTITION BY", "RANK()"],
      body: `<p><strong>Window functions</strong> calculate across related rows without collapsing them like GROUP BY does. They're a favorite in data and analyst interviews.</p>
<pre>SELECT name, year, gpa,
       RANK() OVER (PARTITION BY year ORDER BY gpa DESC) AS rank_in_year
FROM students;</pre>
<p><code>PARTITION BY</code> restarts the ranking for each group, and <code>ORDER BY</code> inside <code>OVER</code> decides who's first.</p>${schema}`,
      task: `Show each student's <code>name</code>, <code>major</code>, <code>gpa</code>, and their rank within their major by GPA (highest = 1), as a fourth column.`,
      starter: `SELECT name, major, gpa,\n       \nFROM students;\n`,
      solution: `SELECT name, major, gpa,\n       RANK() OVER (PARTITION BY major ORDER BY gpa DESC) AS major_rank\nFROM students;\n`,
      hint: `<code>RANK() OVER (PARTITION BY major ORDER BY gpa DESC)</code>.`,
      check: {},
    },
    {
      id: "case", level: "a", title: "CASE: if/else inside SQL",
      learn: ["CASE WHEN … THEN … END", "labeling rows", "escaping quotes"],
      body: `<p><code>CASE</code> is SQL's version of if / elif / else. It builds a new column by checking conditions in order and using the first one that matches.</p>
<pre>SELECT name, year,
       CASE
         WHEN year = 1 THEN 'Freshman'
         WHEN year = 4 THEN 'Senior'
         ELSE 'Middle'
       END AS label
FROM students;</pre>
<p>Order matters: once a <code>WHEN</code> matches, the rest are skipped. Without an <code>ELSE</code>, unmatched rows get <code>NULL</code>.</p>
<div class="tip">To put an apostrophe inside a SQL string, double it: <code>'Dean''s List'</code>.</div>${schema}`,
      task: `Show each student's <code>name</code>, <code>gpa</code>, and a <code>standing</code> column: <code>Dean's List</code> for a GPA of 3.7 or higher, <code>Good standing</code> for 3.0 or higher, otherwise <code>Probation</code>. Sort by GPA, highest first.`,
      starter: `SELECT name, gpa
FROM students;
`,
      solution: `SELECT name, gpa,
       CASE
         WHEN gpa >= 3.7 THEN 'Dean''s List'
         WHEN gpa >= 3.0 THEN 'Good standing'
         ELSE 'Probation'
       END AS standing
FROM students
ORDER BY gpa DESC;
`,
      hint: `Add <code>CASE WHEN gpa &gt;= 3.7 THEN 'Dean''s List' WHEN gpa &gt;= 3.0 THEN 'Good standing' ELSE 'Probation' END AS standing</code> as a third column, then <code>ORDER BY gpa DESC</code>.`,
      check: { ordered: true },
    },
    {
      id: "threejoin", level: "a", title: "Joining three tables",
      learn: ["chaining JOINs", "join tables", "table aliases"],
      body: `<p><code>enrollments</code> is a <strong>join table</strong>: it links students to courses by ID. To see names and course codes together, join through it, adding one JOIN per table.</p>
<pre>SELECT s.name, c.code
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id;</pre>
<p>The short names (<code>e</code>, <code>s</code>, <code>c</code>) are <strong>aliases</strong>. They keep long queries readable and make it clear which table each column comes from.</p>${schema}`,
      task: `List every <b>Fall 2026</b> enrollment as three columns: the student's <code>name</code>, the course <code>code</code>, and the <code>grade</code>. Sort by name, then by course code.`,
      starter: `SELECT
FROM enrollments e
`,
      solution: `SELECT s.name, c.code, e.grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses c ON c.id = e.course_id
WHERE e.semester = 'Fall 2026'
ORDER BY s.name, c.code;
`,
      hint: `Two JOINs: <code>JOIN students s ON s.id = e.student_id</code> and <code>JOIN courses c ON c.id = e.course_id</code>. Then <code>WHERE e.semester = 'Fall 2026'</code> and <code>ORDER BY s.name, c.code</code>.`,
      check: { ordered: true },
    },
    {
      id: "cte", level: "e", title: "CTEs: queries in steps with WITH",
      learn: ["WITH … AS", "naming a sub-result", "joining to a CTE"],
      body: `<p>A <strong>Common Table Expression</strong> (CTE) gives a sub-query a name so you can build a big query in readable steps, like variables in code.</p>
<pre>WITH busy AS (
  SELECT student_id, COUNT(*) AS classes
  FROM enrollments
  GROUP BY student_id
)
SELECT s.name, b.classes
FROM busy b
JOIN students s ON s.id = b.student_id
WHERE b.classes &gt;= 2;</pre>
<p>You can define several CTEs separated by commas, and later ones can use earlier ones. Data engineers write these all day.</p>${schema}`,
      task: `Using a CTE named <code>major_avg</code> (each major and its average GPA), list students whose GPA is <b>above their own major's average</b>. Show <code>name</code>, <code>major</code>, <code>gpa</code> and the major's average rounded to 2 decimals. Sort by major, then GPA highest first.`,
      starter: `WITH major_avg AS (
  -- each major and its average gpa
)
SELECT
`,
      solution: `WITH major_avg AS (
  SELECT major, AVG(gpa) AS avg_gpa
  FROM students
  GROUP BY major
)
SELECT s.name, s.major, s.gpa, ROUND(m.avg_gpa, 2) AS major_avg
FROM students s
JOIN major_avg m ON m.major = s.major
WHERE s.gpa > m.avg_gpa
ORDER BY s.major, s.gpa DESC;
`,
      hint: `Inside the CTE: <code>SELECT major, AVG(gpa) AS avg_gpa FROM students GROUP BY major</code>. Then join <code>students s</code> to <code>major_avg m ON m.major = s.major</code> and filter <code>WHERE s.gpa &gt; m.avg_gpa</code>.`,
      check: { ordered: true },
    },
    {
      id: "lag", level: "e", title: "LAG: comparing a row to the one before",
      learn: ["LAG() / LEAD()", "row-to-row differences", "window ORDER BY"],
      body: `<p><code>LAG(column)</code> reads the value from the <em>previous</em> row (in the order you give it) and <code>LEAD</code> reads the next one. They're how analysts compute day-over-day changes, gaps between events, or spikes in login attempts.</p>
<pre>SELECT name, year,
       LAG(name) OVER (ORDER BY year) AS before_them
FROM students;</pre>
<p>The first row has no previous row, so <code>LAG</code> gives <code>NULL</code> there.</p>${schema}`,
      task: `Rank students by GPA (highest first) and show <code>name</code>, <code>gpa</code>, and <code>gap</code>: how far their GPA is below the student just above them (the previous GPA minus theirs), rounded to 2 decimals. The top student's gap is NULL.`,
      starter: `SELECT name, gpa
FROM students
ORDER BY gpa DESC;
`,
      solution: `SELECT name, gpa,
       ROUND(LAG(gpa) OVER (ORDER BY gpa DESC) - gpa, 2) AS gap
FROM students
ORDER BY gpa DESC;
`,
      hint: `<code>ROUND(LAG(gpa) OVER (ORDER BY gpa DESC) - gpa, 2) AS gap</code>, and keep <code>ORDER BY gpa DESC</code> at the end.`,
      check: { ordered: true },
    },
    {
      id: "indexes", level: "e", title: "Indexes and query speed",
      learn: ["CREATE INDEX", "UNIQUE indexes", "EXPLAIN QUERY PLAN"],
      body: `<p>Without an index, <code>WHERE major = 'Cybersecurity'</code> makes the database read <em>every</em> row (a full table scan). An <strong>index</strong> is a sorted lookup structure, like the index in the back of a textbook, so it can jump straight to the matches.</p>
<pre>CREATE INDEX idx_students_city ON students(city);

EXPLAIN QUERY PLAN
SELECT * FROM students WHERE city = 'Allentown';
-- SEARCH students USING INDEX idx_students_city (city=?)</pre>
<p>A <strong>UNIQUE</strong> index also blocks duplicate values, which is useful for emails or course codes. The trade-off: every index makes inserts and updates a little slower, so you add them for the columns you search on often.</p>${schema}`,
      task: `Create an index named <code>idx_students_major</code> on <code>students(major)</code>, and a <b>unique</b> index named <code>idx_courses_code</code> on <code>courses(code)</code>. Then run <code>EXPLAIN QUERY PLAN</code> on a query that filters by major to see it being used.`,
      starter: `-- create the two indexes


EXPLAIN QUERY PLAN
SELECT name FROM students WHERE major = 'Cybersecurity';
`,
      solution: `CREATE INDEX idx_students_major ON students(major);
CREATE UNIQUE INDEX idx_courses_code ON courses(code);

EXPLAIN QUERY PLAN
SELECT name FROM students WHERE major = 'Cybersecurity';
`,
      hint: `<code>CREATE INDEX idx_students_major ON students(major);</code> and <code>CREATE UNIQUE INDEX idx_courses_code ON courses(code);</code>`,
      check: { verify: `SELECT (SELECT COUNT(*) FROM pragma_index_list('students') WHERE name = 'idx_students_major'), (SELECT name FROM pragma_index_info('idx_students_major')), (SELECT "unique" FROM pragma_index_list('courses') WHERE name = 'idx_courses_code'), (SELECT name FROM pragma_index_info('idx_courses_code'))` },
    },
    {
      id: "setops", level: "e", title: "UNION, INTERSECT and EXCEPT",
      learn: ["combining result sets", "EXCEPT for 'A but not B'", "set logic"],
      body: `<p>Set operators stack the results of two queries that return the same columns:</p>
<ul>
<li><code>UNION</code>: rows from either query (duplicates removed; <code>UNION ALL</code> keeps them)</li>
<li><code>INTERSECT</code>: rows in both</li>
<li><code>EXCEPT</code>: rows in the first but not the second</li>
</ul>
<pre>SELECT city FROM students WHERE major = 'Cybersecurity'
INTERSECT
SELECT city FROM students WHERE major = 'Data Science';</pre>
<p>"Who did A but never B?" questions are perfect for <code>EXCEPT</code>, like users who logged in but never finished setup.</p>${schema}`,
      task: `Find the <code>name</code> of every student who took a course in the <code>CYBER</code> department but <b>never</b> took one in the <code>IST</code> department. Use <code>EXCEPT</code> on student IDs.`,
      starter: `SELECT name FROM students
WHERE id IN (
  -- student_ids with a CYBER course
  -- EXCEPT
  -- student_ids with an IST course
);
`,
      solution: `SELECT name FROM students
WHERE id IN (
  SELECT e.student_id FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.dept = 'CYBER'
  EXCEPT
  SELECT e.student_id FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.dept = 'IST'
);
`,
      hint: `Each half is <code>SELECT e.student_id FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.dept = '…'</code>. Put <code>EXCEPT</code> between them.`,
      check: {},
    },
  ],
};
