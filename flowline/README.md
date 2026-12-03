# Flowline

Build a data pipeline one step at a time, in the browser. Live at **[ayank.org/flowline](https://ayank.org/flowline/)**.

You start from a table, stack steps (filter, clean, join, calculate, group, sort), and the data flows through live. Every step shows how many rows came out and how that changed, so a filter that drops everything or a join that quietly copies rows stands out right away.

## Features

- **Nine step types:** Source, Filter rows, Clean (trim, capitalize, lowercase, fill blanks, drop blanks, dedupe), Join (inner or left), Add a column (arithmetic, month/year of a date, round), Group & total (sum, average, count, count distinct, min, max), Sort, Keep columns, Keep first rows.
- **Row counts and badges** on every step, and an inspector that shows the data after any step, with new columns highlighted.
- **Double-counting detection.** Flowline tracks which columns a join has copied and warns on the Group step if you total one of them.
- **SQL output.** The whole pipeline is written as SQL, one CTE per step, with a Copy button.
- **Your own data.** Load a CSV as the source, and load more CSVs to join. Nothing leaves the browser.
- **Ask Flowline**, a built-in assistant. It turns plain-English questions like “total sales by region” or “top 5 customers by spend” into a pipeline, adding joins and cleaning steps where they're needed. It can also check a pipeline for problems or explain it step by step.
- **Five templates**, a **guided tour** (`#tour`), and a [How to use](https://ayank.org/flowline/how-to-use/) page.
- Pipelines are saved in the browser's localStorage.

## Files

| File | |
|---|---|
| `index.html` | The whole app: sample data, pipeline engine, SQL generator, UI, tour and assistant |
| `how-to-use/index.html` | Purpose, walkthrough, step reference and FAQ |

## How it was tested

Opening the page with `#selftest` exposes a small test hook (`window.__flowline`). Using it, each template's final output was compared row for row against its generated SQL running in a real SQLite database, and all five match. The assistant's pipelines were checked against the same answers computed independently from the raw data.

## Sample data

The store tables (`orders`, `order_items`, `customers`, `products`, `customers_export`) are generated from a seeded random generator, so they're the same on every load. They're made up, and deliberately messy in places (extra spaces, mixed capitalization, blank regions, duplicate rows) so the cleaning steps have something to do.
