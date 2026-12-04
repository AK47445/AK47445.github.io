# Upstream

Column-level lineage for SQL and dbt models, right in your browser.

**Live:** [ayank.org/upstream](https://ayank.org/upstream/) · [How to use it](https://ayank.org/upstream/how-to-use/) · [Guided tour](https://ayank.org/upstream/#tour)

Paste your models (or upload `.sql` files and a dbt `sources.yml`), and Upstream will:

- **Trace every column back to its raw table.** It follows each column through CTEs, subqueries, joins and unions, and says how the value got there: passed through, renamed, calculated, hashed, aggregated, a window function or a constant.
- **Follow personal data downstream.** Columns that look personal (emails, phone numbers, names, birth dates, addresses, IP addresses, card numbers) are tagged, and the tag follows the data to every table that uses it. The "Where personal data ends up" report lists every final table that still exposes it.
- **Show what breaks before you change anything.** Click a column or a model to see everything downstream that depends on it, then preview dropping it.
- **List what decides which rows show up.** `WHERE`, `JOIN`, `GROUP BY`, `HAVING` and `QUALIFY` columns are tracked separately for each model, since they change the data without appearing in it.
- **Focus on one column.** Selecting a column hides everything that isn't on its path, and the side panel walks through each step from the raw table, with the exact expression highlighted inside the model's SQL.
- **Review a change before applying it.** Edit a model and Upstream compares the draft to what's there now: columns removed, added or built differently, everything downstream that would break, and personal data that would become more (or less) exposed.
- **Run health checks.** A score plus findings for personal data readable in final tables, government ID or card data in full, personal data loaded but never used, `SELECT *` in marts, broken references, marts reading raw tables directly, and leftover models.
- **Import a real dbt project.** Upload `target/manifest.json` after `dbt compile`. Upstream reads the compiled SQL of every model (macros already expanded) and any documented source columns.
- **Share a link.** Every column and model has its own URL.

It ships with a made-up store, Ridgeline Supply, with 12 models across staging, intermediate and mart layers. In that project, a customer's email travels from `raw.customers` all the way to a table that's shared with a marketing vendor.

## How it works

Upstream is a small SQL parser written for this page (`engine.js`, no dependencies). It doesn't run your queries.

1. **Read the models.** Jinja `{{ ref() }}` and `{{ source() }}` turn into real table links. `config()`, `{% if %}` blocks and comments are skipped.
2. **Order them.** Models are sorted so each one is read after the models it depends on. Circular dependencies are flagged.
3. **Resolve every column.** The parser handles aliases, `SELECT *` (with Snowflake `EXCLUDE` and BigQuery `EXCEPT`), qualified stars, `USING` joins, references to an earlier alias in the same `SELECT`, `CAST` and `::` casts, `EXTRACT`, unquoted date parts in `DATEADD` and `DATE_TRUNC`, window functions, `UNION`, nested CTEs and subqueries. Raw tables that aren't listed in sources have their columns worked out from how the models use them.
4. **Classify personal data.** Hashing functions (`MD5`, `SHA2`, `HASH`…) mark it as masked. Aggregates that summarize (`COUNT`, `SUM`, `AVG`) mark it as only in totals. Aggregates that return real values (`MIN`, `MAX`, `ANY_VALUE`, `LISTAGG`) keep it exposed. You can override any tag by clicking a raw column.

Ambiguous or missing columns show up as warnings instead of being guessed silently.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: graph, inspector, change review, health checks, personal data report, guided tour |
| `how-to-use/index.html` | Plain-English guide: what it's for, the parts of the screen, walkthroughs, the checks explained, FAQ |
| `engine.js` | The parser and lineage engine (works in the browser and in Node) |
| `sample.js` | The Ridgeline Supply sample project |

Your project is saved in your browser's local storage. Nothing is uploaded.

Built by [Ayan Khan](https://ayank.org).
