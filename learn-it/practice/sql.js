// SQL practice problems on the same practice database as the SQL lessons.
// check: {} = same rows in any order, { ordered: true } = order matters too.
const schema = `<p class="tip">Tables: <code>students</code>(id, name, major, year, gpa, city) · <code>courses</code>(id, code, title, credits, dept) · <code>enrollments</code>(student_id, course_id, semester, grade)</p>`;

export default [
  {
    id: "cyber-majors", diff: "easy", title: "Cybersecurity roster", tags: ["WHERE", "ORDER BY"],
    body: `<p>List the <code>name</code> and <code>year</code> of every Cybersecurity major, sorted by name A→Z.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT\nFROM students;\n`,
    solution: `SELECT name, year\nFROM students\nWHERE major = 'Cybersecurity'\nORDER BY name;\n`,
    hint: `<code>WHERE major = 'Cybersecurity'</code> then <code>ORDER BY name</code>.`, check: { ordered: true },
  },
  {
    id: "cyber-courses", diff: "easy", title: "CYBER courses", tags: ["WHERE", "columns"],
    body: `<p>Show the <code>code</code> and <code>title</code> of every course in the <code>CYBER</code> department.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT * FROM courses;\n`,
    solution: `SELECT code, title\nFROM courses\nWHERE dept = 'CYBER';\n`,
    hint: `Pick two columns and filter <code>WHERE dept = 'CYBER'</code>.`, check: {},
  },
  {
    id: "two-cities", diff: "easy", title: "Allentown or Pittsburgh", tags: ["IN", "ORDER BY"],
    body: `<p>Show the <code>name</code> and <code>city</code> of students from <b>Allentown</b> or <b>Pittsburgh</b>, sorted by name.</p>${schema}`,
    task: `Write the query using <code>IN</code>.`, starter: `SELECT name, city\nFROM students;\n`,
    solution: `SELECT name, city\nFROM students\nWHERE city IN ('Allentown', 'Pittsburgh')\nORDER BY name;\n`,
    hint: `<code>WHERE city IN ('Allentown', 'Pittsburgh')</code>.`, check: { ordered: true },
  },
  {
    id: "per-year", diff: "easy", title: "Students per year", tags: ["COUNT", "GROUP BY"],
    body: `<p>For each <code>year</code> (1 to 4), show the year and how many students are in it, sorted by year.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT year\nFROM students;\n`,
    solution: `SELECT year, COUNT(*) AS students\nFROM students\nGROUP BY year\nORDER BY year;\n`,
    hint: `<code>SELECT year, COUNT(*) … GROUP BY year ORDER BY year</code>.`, check: { ordered: true },
  },
  {
    id: "top-per-major", diff: "medium", title: "Best GPA in each major", tags: ["MAX", "GROUP BY"],
    body: `<p>For each <code>major</code>, show the major and its <b>highest</b> GPA, sorted by major.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT major\nFROM students;\n`,
    solution: `SELECT major, MAX(gpa) AS best_gpa\nFROM students\nGROUP BY major\nORDER BY major;\n`,
    hint: `<code>MAX(gpa)</code> with <code>GROUP BY major</code>.`, check: { ordered: true },
  },
  {
    id: "course-sizes", diff: "medium", title: "How full is each course?", tags: ["JOIN", "COUNT", "ORDER BY"],
    body: `<p>Show each course <code>code</code> and how many students are enrolled in it (all semesters together). Sort by the count, biggest first, and break ties by code A→Z.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT c.code\nFROM courses c;\n`,
    solution: `SELECT c.code, COUNT(*) AS students\nFROM courses c\nJOIN enrollments e ON e.course_id = c.id\nGROUP BY c.code\nORDER BY students DESC, c.code;\n`,
    hint: `Join enrollments, <code>GROUP BY c.code</code>, then <code>ORDER BY students DESC, c.code</code>.`, check: { ordered: true },
  },
  {
    id: "busy-students", diff: "medium", title: "Taking more than one class", tags: ["JOIN", "HAVING"],
    body: `<p>List the <code>name</code> of every student enrolled in <b>more than one</b> course (any semester) and how many, sorted by name.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT s.name\nFROM students s;\n`,
    solution: `SELECT s.name, COUNT(*) AS classes\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nGROUP BY s.id\nHAVING COUNT(*) > 1\nORDER BY s.name;\n`,
    hint: `Join, <code>GROUP BY s.id</code>, then filter groups with <code>HAVING COUNT(*) &gt; 1</code>.`, check: { ordered: true },
  },
  {
    id: "a-students", diff: "medium", title: "Who got an A?", tags: ["JOIN", "DISTINCT"],
    body: `<p>List the <code>name</code> of every student who earned exactly an <code>'A'</code> in at least one course. Each name once, sorted A→Z.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT s.name\nFROM students s;\n`,
    solution: `SELECT DISTINCT s.name\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nWHERE e.grade = 'A'\nORDER BY s.name;\n`,
    hint: `Join enrollments, filter <code>WHERE e.grade = 'A'</code>, and use <code>SELECT DISTINCT</code> so names don't repeat.`, check: { ordered: true },
  },
  {
    id: "rank-in-year", diff: "hard", title: "Rank within each year", tags: ["window functions", "RANK"],
    body: `<p>Show <code>name</code>, <code>year</code>, <code>gpa</code> and each student's rank within their year (highest GPA = 1). Sort by year, then rank.</p>${schema}`,
    task: `Write the query with a window function.`, starter: `SELECT name, year, gpa\nFROM students;\n`,
    solution: `SELECT name, year, gpa,\n       RANK() OVER (PARTITION BY year ORDER BY gpa DESC) AS rnk\nFROM students\nORDER BY year, rnk;\n`,
    hint: `<code>RANK() OVER (PARTITION BY year ORDER BY gpa DESC) AS rnk</code>, then <code>ORDER BY year, rnk</code>.`, check: { ordered: true },
  },
  {
    id: "credit-load", diff: "hard", title: "Total credits per student", tags: ["3-table JOIN", "SUM"],
    body: `<p>For every student with at least one enrollment, show their <code>name</code> and the <b>total credits</b> of all their courses. Sort by total, highest first, then by name.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT s.name\nFROM students s;\n`,
    solution: `SELECT s.name, SUM(c.credits) AS total_credits\nFROM students s\nJOIN enrollments e ON e.student_id = s.id\nJOIN courses c ON c.id = e.course_id\nGROUP BY s.id\nORDER BY total_credits DESC, s.name;\n`,
    hint: `Join all three tables, <code>SUM(c.credits)</code>, <code>GROUP BY s.id</code>.`, check: { ordered: true },
  },
  {
    id: "no-fall-2026", diff: "hard", title: "Not enrolled this fall", tags: ["NOT IN", "subqueries"],
    body: `<p>List the <code>name</code> of every student who has <b>no</b> enrollment in <code>'Fall 2026'</code> (including students with no enrollments at all), sorted by name.</p>${schema}`,
    task: `Write the query.`, starter: `SELECT name\nFROM students;\n`,
    solution: `SELECT name\nFROM students\nWHERE id NOT IN (\n  SELECT student_id FROM enrollments WHERE semester = 'Fall 2026'\n)\nORDER BY name;\n`,
    hint: `<code>WHERE id NOT IN (SELECT student_id FROM enrollments WHERE semester = 'Fall 2026')</code>.`, check: { ordered: true },
  },
  {
    id: "vs-major-avg", diff: "hard", title: "Above or below their major", tags: ["window functions", "AVG OVER"],
    body: `<p>Show <code>name</code>, <code>major</code>, <code>gpa</code>, and <code>diff</code>: how far their GPA is from their major's average (positive = above), rounded to 2 decimals. Sort by diff, highest first, then name.</p>${schema}`,
    task: `Write the query with <code>AVG(...) OVER (PARTITION BY ...)</code>.`, starter: `SELECT name, major, gpa\nFROM students;\n`,
    solution: `SELECT name, major, gpa,\n       ROUND(gpa - AVG(gpa) OVER (PARTITION BY major), 2) AS diff\nFROM students\nORDER BY diff DESC, name;\n`,
    hint: `<code>ROUND(gpa - AVG(gpa) OVER (PARTITION BY major), 2) AS diff</code>.`, check: { ordered: true },
  },
];
