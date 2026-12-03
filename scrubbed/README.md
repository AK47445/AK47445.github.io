# Scrubbed

Fix a messy CSV in your browser. Live at **[ayank.org/scrubbed](https://ayank.org/scrubbed/)**.

Drop in a spreadsheet export and Scrubbed shows every problem it fixes, track-changes style: the old value crossed out next to the new one. Each fix can be switched off, and the cleaned file downloads with one click. Nothing is uploaded anywhere.

## What it fixes

- Extra spaces before, after and inside values
- Placeholders like `N/A`, `null` and `-`, which become empty cells
- Dates written in different formats, which become `YYYY-MM-DD`. US month/day order is assumed unless the first number can't be a month.
- Numbers stored as text, like `$1,240.00` → `1240.00` and `(35)` → `-35`
- Spelling variants of the same category (`texas`, `TEXAS` → `Texas`)
- Email addresses in mixed case
- Empty rows and duplicate rows

Columns that look like IDs or ZIP codes (values with leading zeros) are left alone, so `02134` stays `02134`. Comma, semicolon, tab and pipe-separated files are detected automatically.

## Files

| File | |
|---|---|
| `index.html` | Parser, cleaning pipeline and UI |
| `samples/sales-orders-messy.csv` | Mixed dates, currency text, inconsistent states, duplicates |
| `samples/employee-roster-messy.csv` | Semicolon-separated, day-first dates, ZIP codes with leading zeros |
| `samples/store-inventory-messy.csv` | Sloppy headers, costs as text, category variants, placeholders |
