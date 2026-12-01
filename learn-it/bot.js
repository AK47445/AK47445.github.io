// "Ask Learn IT": a small built-in helper. It answers common questions about coding and this site,
// explains key concepts, and points people to the right lesson. It works offline; there's no AI service behind it.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = "https://ayank.org";

const L = (track, n, label) => `<a href="#/${track}/${n}" data-go>${label}</a>`;

// Concepts people commonly ask about. keys are matched as whole words or phrases.
const CONCEPTS = [
  { keys: ["variable", "variables"], a: `A <b>variable</b> is a name that holds a value, like a labeled box. In Python: <code>age = 21</code>. In Java you also say the type: <code>int age = 21;</code>.`, go: [L("python", 2, "Python: Variables and types"), L("java", 2, "Java: Variables and types")] },
  { keys: ["data type", "data types", "int", "float", "boolean", "bool", "double"], a: `Values have <b>types</b>: whole numbers (<code>int</code>), decimals (<code>float</code>/<code>double</code>), text (<code>str</code>/<code>String</code>) and true/false (<code>bool</code>/<code>boolean</code>). Python figures the type out for you; Java makes you declare it.`, go: [L("python", 2, "Python: types"), L("java", 2, "Java: types")] },
  { keys: ["string", "strings", "f-string", "fstring", "substring", "concatenate", "concatenation"], a: `A <b>string</b> is text in quotes. You can join strings with <code>+</code>, get their length, slice parts out, and in Python drop variables in with f-strings: <code>f"Hi {name}"</code>.`, go: [L("python", 4, "Python: Working with strings"), L("java", 4, "Java: Strings")] },
  { keys: ["if statement", "if statements", "else", "elif", "condition", "conditions", "conditional", "switch"], a: `<b>if</b> statements let your program make decisions: run this code only when a condition is true, otherwise try the next <code>elif</code>/<code>else if</code>, or fall through to <code>else</code>.`, go: [L("python", 5, "Python: Making decisions with if"), L("java", 5, "Java: if, else and switch")] },
  { keys: ["loop", "loops", "for loop", "for loops", "while loop", "while", "iterate", "iteration", "range"], a: `A <b>loop</b> repeats code. A <code>for</code> loop runs once per item (or per number in a range); a <code>while</code> loop keeps going as long as a condition stays true. Make sure a while loop can actually stop!`, go: [L("python", 7, "Python: for loops"), L("python", 8, "Python: while loops"), L("java", 6, "Java: Loops")] },
  { keys: ["list", "lists", "array", "arrays", "arraylist", "indexing"], a: `<b>Lists</b> (Python) and <b>arrays</b> (Java) hold many values in order. Positions start at <b>0</b>, so <code>items[0]</code> is the first one. Java arrays have a fixed size; use <code>ArrayList</code> when you need one that grows.`, go: [L("python", 6, "Python: Lists"), L("java", 7, "Java: Arrays"), L("java", 11, "Java: ArrayList and HashMap")] },
  { keys: ["dictionary", "dictionaries", "dict", "hashmap", "key value", "key/value"], a: `A <b>dictionary</b> (Python) or <b>HashMap</b> (Java) stores <b>key → value</b> pairs, like <code>{"ssh": 22}</code>. You look things up by key instead of by position.`, go: [L("python", 10, "Python: Dictionaries"), L("java", 11, "Java: ArrayList and HashMap")] },
  { keys: ["function", "functions", "method", "methods", "def", "return", "parameter", "parameters", "argument", "arguments"], a: `A <b>function</b> (called a <b>method</b> in Java) is a named, reusable block of code. It takes inputs (<b>parameters</b>) and can send a result back with <code>return</code>. Printing is not the same as returning!`, go: [L("python", 9, "Python: Functions"), L("java", 8, "Java: Methods")] },
  { keys: ["class", "classes", "object", "objects", "oop", "object oriented", "constructor", "__init__"], a: `A <b>class</b> is a blueprint and an <b>object</b> is a thing built from it. The class bundles data (fields) with behavior (methods). <code>__init__</code> in Python and the constructor in Java set up each new object.`, go: [L("python", 13, "Python: Classes and objects"), L("java", 9, "Java: Classes and objects")] },
  { keys: ["inheritance", "extends", "polymorphism", "override", "abstract", "interface"], a: `<b>Inheritance</b> lets a class reuse another class with <code>extends</code> and change parts by <b>overriding</b> methods. <b>Polymorphism</b> means code written for the parent type works with any child type.`, go: [L("java", 10, "Java: Inheritance and polymorphism")] },
  { keys: ["exception", "exceptions", "error", "errors", "try/except", "try/catch", "catch", "except", "traceback", "bug", "debug", "debugging"], a: `When code hits a problem it raises an <b>exception</b>. Read the last line of the red error first: it says what went wrong and usually which line. Use <code>try</code>/<code>except</code> (Python) or <code>try</code>/<code>catch</code> (Java) to handle errors you expect.`, go: [L("python", 12, "Python: Handling errors"), L("java", 12, "Java: Exceptions")] },
  { keys: ["recursion", "recursive", "base case"], a: `<b>Recursion</b> is a function calling itself on a smaller version of the problem. It always needs a <b>base case</b> that stops it, or it runs forever.`, go: [L("python", 14, "Python: Recursion")] },
  { keys: ["comprehension", "list comprehension"], a: `A <b>list comprehension</b> builds a list in one line: <code>[n * n for n in nums if n % 2 == 0]</code> means "n squared for each n in nums, if n is even".`, go: [L("python", 11, "Python: List comprehensions")] },
  { keys: ["modulo", "remainder", "integer division", "floor division", "casting", "cast"], a: `<code>%</code> gives the <b>remainder</b> of a division (<code>10 % 3</code> is 1), which is how you check for even numbers. In Java, dividing two ints drops the decimal, so cast first: <code>(double) a / b</code>.`, go: [L("python", 3, "Python: Math and operators"), L("java", 3, "Java: Math, division and casting")] },
  { keys: ["html", "tag", "tags", "element", "elements"], a: `<b>HTML</b> gives a page its structure with <b>tags</b> like <code>&lt;h1&gt;</code> and <code>&lt;p&gt;</code>. Most tags have an opening and a closing version, and the content goes between them.`, go: [L("web", 1, "HTML: Your first tags")] },
  { keys: ["link", "links", "image", "images", "href", "img", "attribute", "attributes", "alt"], a: `Links use <code>&lt;a href="..."&gt;</code> and images use <code>&lt;img src="..." alt="..."&gt;</code>. The <code>name="value"</code> bits are called <b>attributes</b>. Always give images an <code>alt</code>.`, go: [L("web", 3, "HTML: Links and images")] },
  { keys: ["form", "forms", "input", "label", "button"], a: `<b>Forms</b> collect input. Each <code>&lt;input&gt;</code> has a <code>type</code>, and a <code>&lt;label for="id"&gt;</code> tells people what it's for. <code>required</code> and <code>minlength</code> add validation for free.`, go: [L("web", 6, "HTML: Forms")] },
  { keys: ["css", "style", "styles", "selector", "selectors", "color", "font"], a: `<b>CSS</b> controls how things look. A rule picks elements with a <b>selector</b> (<code>h1</code>, <code>.class</code>, <code>#id</code>) and sets properties like <code>color</code> and <code>font-size</code>.`, go: [L("web", 7, "CSS basics"), L("web", 8, "The box model")] },
  { keys: ["padding", "margin", "border", "box model"], a: `Every element is a box: <b>content</b>, then <b>padding</b> (space inside the border), the <b>border</b>, then <b>margin</b> (space outside).`, go: [L("web", 8, "CSS: The box model")] },
  { keys: ["flexbox", "flex", "layout", "center", "centering", "responsive", "media query", "mobile"], a: `<b>Flexbox</b> lays items out in a row or column: <code>display: flex</code> on the parent, then <code>justify-content</code> and <code>align-items</code> to position things. Media queries adjust the layout on small screens.`, go: [L("web", 9, "Layouts with Flexbox"), L("web", 10, "Semantic, responsive pages")] },
  { keys: ["javascript", "js", "click", "event", "events", "addeventlistener"], a: `<b>JavaScript</b> adds behavior to a page. Find an element with <code>document.getElementById</code>, then react to clicks with <code>addEventListener("click", ...)</code>.`, go: [L("web", 11, "Make it interactive with JavaScript")] },
  { keys: ["sql", "database", "databases", "query", "queries", "table", "tables"], a: `<b>SQL</b> is how you talk to databases. You ask for data with <code>SELECT ... FROM ...</code>, filter it with <code>WHERE</code>, and sort it with <code>ORDER BY</code>. Every IT, data and security job runs into it.`, go: [L("sql", 1, "SQL: Your first query")] },
  { keys: ["select", "where", "order by", "limit", "sorting", "filtering"], a: `<code>SELECT</code> picks columns, <code>WHERE</code> filters rows, <code>ORDER BY</code> sorts (add <code>DESC</code> for biggest first), and <code>LIMIT</code> keeps the first few. Text values go in single quotes.`, go: [L("sql", 3, "SQL: Filtering with WHERE"), L("sql", 4, "SQL: Sorting and limiting"), L("sql", 5, "SQL: AND, OR, IN and LIKE")] },
  { keys: ["group by", "having", "count", "avg", "average", "sum", "aggregate", "aggregates"], a: `<b>Aggregates</b> like <code>COUNT</code>, <code>AVG</code> and <code>SUM</code> squash many rows into one number. <code>GROUP BY</code> runs them once per group, and <code>HAVING</code> filters the groups.`, go: [L("sql", 6, "SQL: Counting and averages"), L("sql", 7, "SQL: GROUP BY and HAVING")] },
  { keys: ["join", "joins", "inner join", "left join", "foreign key", "null"], a: `A <b>JOIN</b> links rows from two tables where their IDs match. An inner join keeps only matches; a <b>LEFT JOIN</b> keeps everything from the left table and fills gaps with <code>NULL</code>, which is great for finding what's missing.`, go: [L("sql", 8, "SQL: INNER JOIN"), L("sql", 9, "SQL: LEFT JOIN and NULL")] },
  { keys: ["subquery", "subqueries", "nested query"], a: `A <b>subquery</b> is a query inside another query, like <code>WHERE gpa &gt; (SELECT AVG(gpa) FROM students)</code>. The inner one runs first.`, go: [L("sql", 10, "SQL: Subqueries")] },
  { keys: ["insert", "update", "delete", "create table", "primary key", "constraint", "constraints"], a: `<code>INSERT</code> adds rows, <code>UPDATE</code> changes them and <code>DELETE</code> removes them. Always use a <code>WHERE</code> with UPDATE and DELETE, or you'll hit every row. <code>CREATE TABLE</code> with constraints like <code>PRIMARY KEY</code> and <code>NOT NULL</code> keeps data clean.`, go: [L("sql", 11, "SQL: INSERT, UPDATE and DELETE"), L("sql", 12, "SQL: Designing tables")] },
  { keys: ["window function", "window functions", "rank", "partition by"], a: `<b>Window functions</b> calculate across related rows without collapsing them. <code>RANK() OVER (PARTITION BY major ORDER BY gpa DESC)</code> ranks students within each major. They're interview favorites.`, go: [L("sql", 13, "SQL: Window functions")] },
];

const LANG_INFO = {
  python: { re: /\bpython\b/, a: `<b>Python</b> is the friendliest first language: clean syntax, no semicolons, and it's used everywhere from automation and security scripts to data and AI. It has 14 lessons here, from <code>print()</code> to recursion.`, go: L("python", 1, "Start Python") },
  java: { re: /\bjava\b(?!script)/, a: `<b>Java</b> is a classic in CS courses, Android and big company systems. It's stricter than Python (you declare types and use semicolons), which teaches good habits. It has 12 lessons, from Hello World to exceptions.`, go: L("java", 1, "Start Java") },
  web: { re: /\b(html|css|web ?dev|website|web page)\b/, a: `<b>HTML & CSS</b> are how every web page is built: HTML for structure, CSS for style, and a bit of JavaScript for behavior. It has 11 lessons with a live preview.`, go: L("web", 1, "Start HTML & CSS") },
  sql: { re: /\bsql\b/, a: `<b>SQL</b> is the language of databases. It has 13 lessons on a practice database of students and courses, from <code>SELECT</code> to JOINs and window functions.`, go: L("sql", 1, "Start SQL") },
};

const has = (q, ...words) => words.some((w) => new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(q));

function lessonSearch(q) {
  const { TRACKS } = window.LearnIT;
  const words = q.split(/[^a-z0-9#+]+/).filter((w) => w.length > 2 && !["the", "and", "how", "what", "does", "can", "you", "for", "with", "are", "why", "use", "this", "that", "learn", "about"].includes(w));
  if (!words.length) return [];
  const scored = [];
  TRACKS.forEach((t) => t.lessons.forEach((l, i) => {
    const hay = (l.title + " " + l.learn.join(" ")).toLowerCase(), body = l.body.toLowerCase().replace(/<[^>]+>/g, " ");
    let s = 0; words.forEach((w) => { if (hay.includes(w)) s += 3; else if (body.includes(w)) s += 1; });
    if (s) scored.push({ s, link: L(t.id, i + 1, `${t.name}: ${esc(l.title)}`) });
  }));
  return scored.sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.link);
}

function answer(raw) {
  const q = raw.toLowerCase().trim();
  const cur = window.LearnIT.current();
  if (!q) return null;
  if (/^(hi|hey|hello|yo|sup|hola)\b/.test(q)) return `Hey! I can explain coding concepts, help you pick a language, or point you to the right lesson. Try "what's a JOIN?" or "where should I start?"`;
  if (has(q, "thanks", "thank you", "thx", "ty")) return `Anytime. Go get that XP 💪`;
  if (/(who (made|built|created)|made by|creator|ayan|about you|your website|portfolio|contact)/.test(q))
    return `Learn IT was built by <b>Ayan Khan</b>, a Cyber Security and Analytics student at Penn State who's starting at IBM in Dallas as a Data Platforms Consultant. You can see his other projects at <a href="${SITE}" target="_blank" rel="noopener">ayank.org ↗</a>.`;
  if (cur && /(stuck|hint|help me|i'?m lost|don'?t get|confused|this (lesson|task|one))/.test(q))
    return `On "<b>${esc(cur.lesson.title)}</b>": ${cur.lesson.hint}<br><br>Still stuck? Press <b>Run</b> and read the output closely, or hit <b>Solution</b> to compare.`;
  if (/(where|what).*(start|begin|first)|beginner|new to (coding|programming)|never coded/.test(q))
    return `Start with <b>Python</b>. It's the easiest to read and you'll pick up concepts (variables, loops, functions) that carry over to every other language. Then try SQL. It's short and super useful for IT jobs.<br>${L("python", 1, "→ Start Python lesson 1")}`;
  if (/(which|what).*(language|learn).*(job|career|it|cyber|security|data)|best language/.test(q))
    return `For IT and cybersecurity: <b>Python</b> (scripting and automation) and <b>SQL</b> (every system has a database) give you the most for the least time. <b>HTML/CSS</b> helps you understand web attacks and build portfolios, and <b>Java</b> shows up in CS classes and enterprise jobs.`;
  for (const c of CONCEPTS) if (c.keys.some((k) => has(q, k))) return `${c.a}<br>${c.go.map((g) => "→ " + g).join("<br>")}`;
  for (const k of Object.keys(LANG_INFO)) if (LANG_INFO[k].re.test(q) && /(what|tell|about|is|explain|why|learn)/.test(q) && !/(slow|load|loading|stuck|wait)/.test(q)) return `${LANG_INFO[k].a}<br>→ ${LANG_INFO[k].go}`;
  if (/\b(free|cost|price|pay|money)\b/.test(q)) return `It's completely free. No sign-up, no ads and no paywall.`;
  if (/\b(save|saved|progress|account|sign ?up|login|log in|lose|xp|streak)\b/.test(q))
    return `Your progress, XP, streak and code save in <b>this browser</b> automatically, no account needed. To keep it across devices, hit <b>Sign in to save</b> (top right) and use your Google account. Everything you've done so far comes with you. You earn 10, 20 or 30 XP per lesson depending on the level, and your 🔥 streak counts the days in a row you finish something.`;
  if (/(java).*(slow|loading|long|stuck|wait)|(slow|loading).*(java)/.test(q))
    return `The first Java run downloads a real Java compiler into your browser, so it can take 20–30 seconds. After that, runs are quick. If it seems stuck, refresh the page and try again.`;
  if (/\bhow\b.*\b(does|do) (this|it|the site|learn it)\b.*\b(work|run)|in (my|the) browser|\binstall/.test(q))
    return `Everything runs in your browser, with nothing to install: Python via WebAssembly (Pyodide), SQL on a real SQLite database (sql.js), HTML in a live preview, and Java with the real compiler (CheerpJ). When you press <b>Check my answer</b>, it tests what your code actually does, not just how it looks.`;
  if (/(how many|lessons|levels|difficulty|advanced)/.test(q) && !/(sql|python|java|html)/.test(q))
    return `There are 50 lessons: Python (14), Java (12), HTML & CSS (11) and SQL (13). Each language goes Beginner → Intermediate → Advanced.`;

  for (const k of Object.keys(LANG_INFO)) if (LANG_INFO[k].re.test(q)) return `${LANG_INFO[k].a}<br>→ ${LANG_INFO[k].go}`;

  const found = lessonSearch(q);
  if (found.length) return `These lessons look related:<br>${found.map((f) => "→ " + f).join("<br>")}`;
  return `I'm a simple helper, so I didn't catch that one. Try asking about a concept ("what is recursion?"), a language ("tell me about SQL"), or "where should I start?". You can also browse every lesson from the tabs at the top.`;
}

/* ---------- UI ---------- */
const box = $("bot"), msgs = $("botMsgs");
const CHIPS = ["Where should I start?", "What is a JOIN?", "Explain loops", "How does this work?", "Who made this?"];
function add(html, who) {
  const d = document.createElement("div"); d.className = "bm " + (who === "bot" ? "bt" : who); d.innerHTML = html; msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
}
function ask(text) {
  if (!text.trim()) return;
  add(esc(text), "me");
  const t = document.createElement("div"); t.className = "bm bt typing"; t.innerHTML = "<span></span><span></span><span></span>"; msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => { t.remove(); add(answer(text), "bot"); }, 450 + Math.random() * 300);
}
function open() {
  box.hidden = false; $("botFab").hidden = true;
  if (!msgs.children.length) add(`Hi! I'm the Learn IT helper. Ask me about a coding concept, which language to learn, or how the site works.${window.LearnIT.current() ? " Stuck on this lesson? Just say <b>\"I'm stuck\"</b>." : ""}`, "bot");
  setTimeout(() => $("botIn").focus(), 50);
}
function close() { box.hidden = true; $("botFab").hidden = false; }
$("botChips").innerHTML = CHIPS.map((c) => `<button type="button">${c}</button>`).join("");
$("botChips").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
$("botFab").addEventListener("click", open);
$("botClose").addEventListener("click", close);
$("botForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("botIn").value; $("botIn").value = ""; ask(v); });
msgs.addEventListener("click", (e) => { if (e.target.closest("[data-go]") && innerWidth < 700) close(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
