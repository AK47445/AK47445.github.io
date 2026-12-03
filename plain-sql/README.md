# Plain SQL

Any SQL query, explained in plain English. Live at **[ayank.org/plain-sql](https://ayank.org/plain-sql/)**.

Paste a query and Plain SQL walks through it in the order the database actually runs it (FROM, JOINs, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT), which isn't the order it's written in. It also reviews the query the way a careful teammate would.

## Features

- **Step-by-step explanation** of SELECT queries (including CTEs, subqueries, UNION/INTERSECT/EXCEPT and window functions) and of INSERT, UPDATE, DELETE, CREATE, DROP, ALTER and TRUNCATE.
- **Review with about 30 checks**, ranked Critical, Warning and Tip, each with the line number and a fix. Examples:
  - UPDATE or DELETE with no WHERE clause
  - `= NULL` comparisons that never match
  - a LEFT JOIN that the WHERE clause turns into an inner join
  - the `NOT IN (subquery)` NULL trap
  - columns that aren't grouped or aggregated
  - AND and OR mixed without parentheses
  - joins that multiply rows and inflate totals
- **Real row counts.** A sample store database runs in the browser with [sql.js](https://sql.js.org/) (SQLite compiled to WebAssembly). Plain SQL counts the rows that survive each step and shows the actual query result. UPDATE and DELETE run against a throwaway copy to report how many rows they would change.
- Syntax-highlighted editor, six example queries, and keyboard support (Ctrl/Cmd + Enter to explain).

## Files

`index.html` holds the tokenizer, parser, explainer, rule checks, sample data and UI. sql.js loads from jsDelivr only when row counts are needed.
