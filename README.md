# ayank.org

The source for my personal site, **[ayank.org](https://ayank.org)**, and every project that runs on it.

I'm Ayan Khan, and I graduated from Penn State in December 2026 with a B.S. in Cyber Security and Analytics. I start at IBM in Dallas as a Data Platforms Consultant in February 2027. Most of what's in this repo is data work: tools for cleaning data, explaining queries, and building pipelines. All of it runs right in the browser.

## Projects

| Project | What it does | Try it | Code |
|---|---|---|---|
| **Upstream** | Column-level lineage for SQL and dbt models: trace every column back to its raw table, follow personal data to the tables people read, and preview what breaks before you drop a column. Built on a small SQL parser written for the page. | [ayank.org/upstream](https://ayank.org/upstream/) | [`upstream/`](upstream/) |
| **Flowline** | Build a data pipeline step by step (filter, clean, join, calculate, group, sort), watch the row count at every step, and get the whole thing as SQL. Includes a guided tour and an assistant that builds pipelines from plain English. | [ayank.org/flowline](https://ayank.org/flowline/) | [`flowline/`](flowline/) |
| **Plain SQL** | Paste any SQL query to get a step-by-step explanation in the order the database runs it, plus a review that flags ~30 common mistakes. Row counts come from a real SQLite database in the browser. | [ayank.org/plain-sql](https://ayank.org/plain-sql/) | [`plain-sql/`](plain-sql/) |
| **Scrubbed** | Clean up a messy CSV: spaces, placeholders, mixed date formats, numbers stored as text, inconsistent spellings, duplicates. Every change is shown and can be turned off. | [ayank.org/scrubbed](https://ayank.org/scrubbed/) | [`scrubbed/`](scrubbed/) |
| **Learn IT the Real Way** | 95 interactive coding lessons in Python, JavaScript, Java, HTML/CSS and SQL, from beginner to expert. Your code really runs in the browser and is checked automatically. | [ayank.org/learn-it](https://ayank.org/learn-it/) | [`learn-it/`](learn-it/) |
| **Dayframe** | A private photo-a-day app for small groups of up to 8, built with Manvir Saini. Privacy is enforced by database rules, not just the UI. | [ayank.org/dayframe](https://ayank.org/dayframe/) | [AK47445/dayframe](https://github.com/AK47445/dayframe) |
| **Arcade** | Eight browser games, including a chess AI with an engine I wrote from scratch. | [ayank.org/games](https://ayank.org/games/) | [`games/`](games/) |
| **Sales Performance** | An interactive sales dashboard with filters, insights, CSV upload and a data assistant. | [Live demo](https://sales-performance-demo.vercel.app/) | [sales-performance-demo](https://github.com/AK47445/sales-performance-demo) |
| **Sunup** | Job applications, prepped overnight. Landing page and waitlist are live. | [sunup-wheat.vercel.app](https://sunup-wheat.vercel.app/) | Private for now |

## How it's built

- **No build step.** Every page is plain HTML, CSS and JavaScript, deployed by Vercel straight from this repo (Dayframe is pulled in from its own repo with a rewrite in `vercel.json`).
- **Everything runs client-side.** Uploaded files are read in the browser and never sent to a server.
- **A few libraries do the heavy lifting:**
  - [sql.js](https://sql.js.org/) (SQLite compiled to WebAssembly) powers Plain SQL and the SQL lessons in Learn IT.
  - [Pyodide](https://pyodide.org/) runs real Python in Learn IT.
  - [CheerpJ](https://cheerpj.com/) runs the actual Java compiler in Learn IT.
  - [Firebase](https://firebase.google.com/) Authentication and Firestore handle sign-in and storage for Dayframe and Learn IT's progress sync, with access locked down by the `firestore.rules` files in those folders.
- **Tested against real databases where it matters.** For example, every Flowline template's output is checked row for row against its generated SQL running in SQLite.

## Repo layout

```
.
├── index.html          # the main site: about, experience, projects, skills, Ask me chat
├── resume.pdf
├── upstream/           # column-level lineage + PII tracing (SQL parser in engine.js)
├── flowline/           # pipeline builder (+ how-to-use/ page)
├── plain-sql/          # SQL explainer and reviewer
├── scrubbed/           # CSV cleaner (+ samples/ messy test files)
├── learn-it/           # coding lessons, Python/JS workers, Java tools, Firebase sync
├── vercel.json         # serves /dayframe from github.com/AK47445/dayframe
└── games/              # Arcade: one file per game + shared core and chess engine
```

## Run it locally

Any static file server works. From the repo root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Dayframe and Learn IT's sign-in need the Firebase setup described in their folders. Everything else works offline once the page and its libraries have loaded.

## Contact

[ayanthekhan123@gmail.com](mailto:ayanthekhan123@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ayan-khan-58477b301/) · [Résumé](resume.pdf)
