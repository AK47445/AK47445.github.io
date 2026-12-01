// Multiple-choice questions for each SQL lesson: [question, [choices], index of the right one, why].
// The correct answer is written first here; the app shuffles choices when showing them.
export default {
  select: [
    ["What does <code>SELECT * FROM students;</code> do?", ["Shows every column of every row in students", "Deletes students", "Counts students", "Shows only the first student"], 0, "* means all columns."],
    ["What is a table in a database?", ["Data in rows and columns, like a spreadsheet", "A chart", "A query", "A file of code"], 0, "Each row is one record."],
    ["What does <code>FROM</code> tell SQL?", ["Which table to read", "Which columns to show", "How to sort", "How many rows"], 0, "SELECT … FROM table."],
  ],
  columns: [
    ["How do you show only the name and gpa columns?", ["<code>SELECT name, gpa FROM students;</code>", "<code>SELECT name AND gpa FROM students;</code>", "<code>SELECT (name gpa) FROM students;</code>", "<code>SHOW name, gpa;</code>"], 0, "List columns with commas."],
    ["What does <code>AS</code> do in <code>SELECT gpa AS grade_point</code>?", ["Renames the column in the results", "Changes the data", "Filters rows", "Creates a table"], 0, "It's an alias."],
    ["Which is a common mistake?", ["A comma after the last column before FROM", "Using commas between columns", "Ending with ;", "Writing SELECT in capitals"], 0, "SELECT name, gpa, FROM … is an error."],
  ],
  where: [
    ["What does <code>WHERE</code> do?", ["Keeps only rows that match a condition", "Sorts rows", "Picks columns", "Joins tables"], 0, "It's a filter."],
    ["How do you write text values in SQL?", ["In single quotes: <code>'Cybersecurity'</code>", "In double quotes", "No quotes", "In backticks"], 0, "Double quotes mean column names in SQL."],
    ["Which finds GPAs of at least 3.5?", ["<code>WHERE gpa &gt;= 3.5</code>", "<code>WHERE gpa =&gt; 3.5</code>", "<code>WHERE gpa &gt; 3.5</code>", "<code>WHERE gpa == 3.5</code>"], 0, "> would leave out exactly 3.5."],
  ],
  order: [
    ["How do you sort highest GPA first?", ["<code>ORDER BY gpa DESC</code>", "<code>ORDER BY gpa ASC</code>", "<code>SORT gpa DOWN</code>", "<code>ORDER gpa HIGH</code>"], 0, "DESC = descending."],
    ["What does <code>LIMIT 3</code> do?", ["Keeps only the first 3 rows", "Shows 3 columns", "Skips 3 rows", "Rounds to 3 decimals"], 0, "Combine with ORDER BY for a top 3."],
    ["What's the default sort direction?", ["Ascending (smallest first)", "Descending", "Random", "Newest first"], 0, "ASC is the default."],
  ],
  logic: [
    ["What does <code>major IN ('CS', 'DS')</code> mean?", ["major is CS or DS", "major contains CS and DS", "major is not CS", "An error"], 0, "IN is a short list of ORs."],
    ["What does <code>LIKE 'A%'</code> match?", ["Text starting with A", "Text ending with A", "Exactly 'A%'", "Text with no A"], 0, "% means any characters."],
    ["<code>AND</code> means…", ["Both conditions must be true", "Either can be true", "Neither", "Sort by both"], 0, "OR means either."],
  ],
  aggregates: [
    ["What does <code>COUNT(*)</code> return?", ["How many rows there are", "The sum of all values", "The first row", "The number of columns"], 0, "It counts rows."],
    ["Which gives the average?", ["<code>AVG(gpa)</code>", "<code>MEAN(gpa)</code>", "<code>AVERAGE(gpa)</code>", "<code>SUM(gpa) / *</code>"], 0, "AVG is the SQL average function."],
    ["What does <code>ROUND(x, 2)</code> do?", ["Rounds x to 2 decimal places", "Rounds to the nearest 2", "Doubles x", "Keeps 2 rows"], 0, "3.567 → 3.57."],
  ],
  groupby: [
    ["What does <code>GROUP BY major</code> do?", ["Makes one group per major so aggregates run per group", "Sorts by major", "Removes majors", "Joins majors"], 0, "COUNT(*) then counts per major."],
    ["How do you filter groups (like majors with 3+ students)?", ["<code>HAVING COUNT(*) &gt;= 3</code>", "<code>WHERE COUNT(*) &gt;= 3</code>", "<code>LIMIT 3</code>", "<code>FILTER 3</code>"], 0, "WHERE filters rows; HAVING filters groups."],
    ["Which order is correct?", ["SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY", "SELECT … GROUP BY … FROM … WHERE", "FROM … SELECT … HAVING … WHERE", "WHERE … SELECT … FROM"], 0, "That's SQL's clause order."],
  ],
  join: [
    ["What does a JOIN do?", ["Combines rows from tables where their IDs match", "Adds a new table", "Sorts two tables", "Deletes duplicates"], 0, "It links related data."],
    ["What does <code>ON s.id = e.student_id</code> say?", ["Which columns must match to link rows", "Which rows to delete", "How to sort", "The table name"], 0, "That's the join condition."],
    ["An INNER JOIN keeps…", ["Only rows that have a match in both tables", "Every row from both", "Only the left table", "Nothing"], 0, "LEFT JOIN keeps everything on the left."],
  ],
  leftjoin: [
    ["What does a LEFT JOIN keep?", ["Every row from the left table, matched or not", "Only matches", "Only the right table", "Only NULLs"], 0, "Missing matches get NULL."],
    ["How do you check for a missing value?", ["<code>IS NULL</code>", "<code>= NULL</code>", "<code>== NULL</code>", "<code>IS EMPTY</code>"], 0, "= NULL never matches anything."],
    ["LEFT JOIN + <code>WHERE e.student_id IS NULL</code> finds…", ["Students with no enrollments", "All students", "Students with enrollments", "Duplicate students"], 0, "Great for finding what's missing."],
  ],
  subquery: [
    ["What is a subquery?", ["A query inside another query", "A smaller table", "A saved query", "A type of JOIN"], 0, "The inner one runs first."],
    ["What does <code>WHERE gpa &gt; (SELECT AVG(gpa) FROM students)</code> find?", ["Students above the average GPA", "The average GPA", "Students below average", "The top student"], 0, "The subquery works out the average first."],
    ["Where else can subqueries go?", ["After IN, like <code>WHERE id IN (SELECT ...)</code>", "Only in SELECT", "Only in ORDER BY", "Nowhere else"], 0, "IN (subquery) is very common."],
  ],
  modify: [
    ["What happens with <code>DELETE FROM students;</code> (no WHERE)?", ["Every row is deleted", "Nothing", "Only the first row", "An error"], 0, "Always use WHERE with UPDATE and DELETE!"],
    ["Which changes existing rows?", ["<code>UPDATE ... SET ... WHERE ...</code>", "<code>INSERT</code>", "<code>CHANGE</code>", "<code>ALTER ROW</code>"], 0, "INSERT adds new rows."],
    ["What does <code>INSERT INTO students VALUES (...)</code> do?", ["Adds a new row", "Updates a row", "Creates a table", "Selects rows"], 0, "One value per column, in order."],
  ],
  create: [
    ["What does <code>PRIMARY KEY</code> mean?", ["This column uniquely identifies each row", "The first column", "A password", "An encrypted column"], 0, "Like a student ID."],
    ["What does <code>NOT NULL</code> do?", ["The column must always have a value", "The column is empty", "The column is hidden", "The column is a number"], 0, "It blocks empty values."],
    ["What does <code>UNIQUE</code> do?", ["Blocks duplicate values in that column", "Sorts the column", "Makes it a number", "Makes it required"], 0, "e.g. no two clubs with the same name."],
  ],
  window: [
    ["How are window functions different from GROUP BY?", ["They calculate across rows without collapsing them", "They're faster", "They delete rows", "They only work on text"], 0, "Every row stays in the result."],
    ["What does <code>PARTITION BY major</code> do?", ["Restarts the calculation for each major", "Sorts by major", "Removes majors", "Joins majors"], 0, "Separate leaderboards per major."],
    ["In <code>RANK() OVER (ORDER BY gpa DESC)</code>, who gets rank 1?", ["The highest GPA", "The lowest GPA", "The first row", "A random student"], 0, "DESC puts the highest first."],
  ],
  case: [
    ["What is <code>CASE WHEN … THEN … END</code>?", ["SQL's version of if/else", "A loop", "A JOIN", "A table"], 0, "It labels rows by rules."],
    ["How do you write the text Dean's List in SQL?", ["<code>'Dean''s List'</code>", "<code>'Dean's List'</code>", "<code>\"Dean's List\"</code>", "<code>Dean\\'s List</code>"], 0, "Double the apostrophe inside single quotes."],
    ["What happens to rows that match no WHEN and there's no ELSE?", ["They get NULL", "They're removed", "Error", "They get 0"], 0, "Add ELSE to set a default."],
  ],
  threejoin: [
    ["How do you join three tables?", ["Chain two JOINs, each with its own ON", "One JOIN with three tables", "Use UNION", "It's not possible"], 0, "Join through the link table."],
    ["What is <code>enrollments</code> in this database?", ["A link table connecting students and courses", "A list of courses", "A list of students", "A backup"], 0, "It holds pairs of IDs."],
    ["Why use aliases like <code>s</code> and <code>c</code>?", ["Shorter and clearer about which table a column is from", "They're required", "They're faster", "They rename the table forever"], 0, "s.name vs c.title."],
  ],
  cte: [
    ["What does <code>WITH name AS (...)</code> create?", ["A named temporary result you can use in the query", "A new permanent table", "A variable", "An index"], 0, "It's a CTE."],
    ["Why use CTEs?", ["To build big queries in readable steps", "To speed up every query", "To delete data", "They're required for JOINs"], 0, "Like naming a side calculation."],
    ["Can you JOIN to a CTE?", ["Yes, just like a table", "No", "Only once", "Only with UNION"], 0, "JOIN major_avg m ON …"],
  ],
  lag: [
    ["What does <code>LAG(gpa)</code> give?", ["The previous row's gpa", "The next row's gpa", "The lowest gpa", "The average"], 0, "LEAD gives the next row."],
    ["What is LAG for the very first row?", ["NULL", "0", "The same value", "An error"], 0, "There's no row before it."],
    ["What is LAG great for?", ["Changes over time, like day-over-day differences", "Joining tables", "Deleting rows", "Creating tables"], 0, "Compare each row to the one before."],
  ],
  indexes: [
    ["What does an index do?", ["Lets the database find rows fast without scanning everything", "Numbers the rows", "Sorts the table forever", "Backs up data"], 0, "Like the index in a textbook."],
    ["What's the trade-off of adding an index?", ["Inserts and updates get a little slower", "Queries get slower", "Data gets deleted", "No trade-off"], 0, "Add them for columns you search often."],
    ["What does <code>EXPLAIN QUERY PLAN</code> show?", ["How the database will run your query", "The query results", "The table's data", "Errors only"], 0, "Look for USING INDEX."],
  ],
  setops: [
    ["What does <code>EXCEPT</code> return?", ["Rows in the first query but not the second", "Rows in both", "All rows", "Only duplicates"], 0, "Perfect for \"did A but never B\"."],
    ["What does <code>INTERSECT</code> return?", ["Rows in both queries", "Rows in either", "Rows in neither", "The first query only"], 0, "Like a set's &."],
    ["What's needed to combine two queries with UNION?", ["They must return the same number of columns", "They must be on the same table", "They need ORDER BY", "They need a JOIN"], 0, "The rows stack on top of each other."],
  ],
};
