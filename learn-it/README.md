# Learn IT the Real Way

Free interactive coding lessons for IT students. Live at **[ayank.org/learn-it](https://ayank.org/learn-it/)**.

95 bite-sized lessons in Python, JavaScript, Java, HTML/CSS and SQL, climbing from "hello world" to expert-level topics like decorators, async/await, generics, CTEs and interview algorithms. Each lesson checks your answer automatically, with XP and streaks to keep it fun.

## How the code runs in the browser

| Language | Runs on |
|---|---|
| Python | [Pyodide](https://pyodide.org/) in a Web Worker (`py-worker.js`) |
| JavaScript | A sandboxed Web Worker (`js-worker.js`) |
| SQL | A real SQLite database via [sql.js](https://sql.js.org/) |
| HTML/CSS | A live preview frame |
| Java | The actual Java compiler via [CheerpJ](https://cheerpj.com/) (`tools.jar`) |

Lessons live in `lessons/` (one file per track) and extra practice problems in `practice/`.

## Sign in with Google (optional progress sync)

Progress always saves in the visitor's browser. If `firebase-config.js` is filled in, a **Sign in to save** button appears and progress (finished lessons, XP, streak days, saved code) syncs to Firestore at `learnit/{uid}`, merging with whatever was already saved locally.

Setup (free Spark plan):
1. Create a Firebase project, add a Web app, and paste its config into `firebase-config.js`.
2. Authentication → Sign-in method → enable **Google**. Under Settings → Authorized domains, add `ayank.org`.
3. Firestore Database → create (production mode) and paste `firestore.rules` into the Rules tab.

Only the signed-in person can read or write their own document.
