// "Ask Learn IT": a small built-in helper. It answers common questions about coding and this site,
// explains key concepts, and points people to the right lesson. It works offline; there's no AI service behind it.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = "https://ayank.org";
import { define, explainError, lint } from "./helper.js";

const L = (track, n, label) => `<a href="#/${track}/${n}" data-go>${label}</a>`;

// Concepts people commonly ask about. keys are matched as whole words or phrases.
const CONCEPTS = [
  { keys: ["variable", "variables"], a: `A <b>variable</b> is a name that holds a value, like a labeled box. In Python: <code>age = 21</code>. In Java you also say the type: <code>int age = 21;</code>.`, go: [L("python", 2, "Python: Variables and types"), L("java", 2, "Java: Variables and types"), L("javascript", 2, "JavaScript: let, const and types")] },
  { keys: ["data type", "data types", "int", "float", "boolean", "bool", "double"], a: `Values have <b>types</b>: whole numbers (<code>int</code>), decimals (<code>float</code>/<code>double</code>), text (<code>str</code>/<code>String</code>) and true/false (<code>bool</code>/<code>boolean</code>). Python figures the type out for you; Java makes you declare it.`, go: [L("python", 2, "Python: types"), L("java", 2, "Java: types")] },
  { keys: ["string", "strings", "f-string", "fstring", "substring", "concatenate", "concatenation"], a: `A <b>string</b> is text in quotes. You can join strings with <code>+</code>, get their length, slice parts out, and in Python drop variables in with f-strings: <code>f"Hi {name}"</code>.`, go: [L("python", 4, "Python: Working with strings"), L("java", 4, "Java: Strings"), L("javascript", 3, "JavaScript: template literals")] },
  { keys: ["if statement", "if statements", "else", "elif", "condition", "conditions", "conditional", "switch"], a: `<b>if</b> statements let your program make decisions: run this code only when a condition is true, otherwise try the next <code>elif</code>/<code>else if</code>, or fall through to <code>else</code>.`, go: [L("python", 5, "Python: Making decisions with if"), L("java", 5, "Java: if, else and switch"), L("javascript", 5, "JavaScript: if and ===")] },
  { keys: ["loop", "loops", "for loop", "for loops", "while loop", "while", "iterate", "iteration", "range"], a: `A <b>loop</b> repeats code. A <code>for</code> loop runs once per item (or per number in a range); a <code>while</code> loop keeps going as long as a condition stays true. Make sure a while loop can actually stop!`, go: [L("python", 7, "Python: for loops"), L("python", 8, "Python: while loops"), L("java", 6, "Java: Loops"), L("javascript", 7, "JavaScript: Loops")] },
  { keys: ["list", "lists", "array", "arrays", "arraylist", "indexing"], a: `<b>Lists</b> (Python) and <b>arrays</b> (Java) hold many values in order. Positions start at <b>0</b>, so <code>items[0]</code> is the first one. Java arrays have a fixed size; use <code>ArrayList</code> when you need one that grows.`, go: [L("python", 6, "Python: Lists"), L("java", 7, "Java: Arrays"), L("java", 11, "Java: ArrayList and HashMap"), L("javascript", 6, "JavaScript: Arrays")] },
  { keys: ["dictionary", "dictionaries", "dict", "hashmap", "key value", "key/value"], a: `A <b>dictionary</b> (Python) or <b>HashMap</b> (Java) stores <b>key → value</b> pairs, like <code>{"ssh": 22}</code>. You look things up by key instead of by position.`, go: [L("python", 10, "Python: Dictionaries"), L("java", 11, "Java: ArrayList and HashMap"), L("javascript", 8, "JavaScript: Objects")] },
  { keys: ["function", "functions", "method", "methods", "def", "return", "parameter", "parameters", "argument", "arguments"], a: `A <b>function</b> (called a <b>method</b> in Java) is a named, reusable block of code. It takes inputs (<b>parameters</b>) and can send a result back with <code>return</code>. Printing is not the same as returning!`, go: [L("python", 9, "Python: Functions"), L("java", 8, "Java: Methods"), L("javascript", 4, "JavaScript: Functions")] },
  { keys: ["class", "classes", "object", "objects", "oop", "object oriented", "constructor", "__init__"], a: `A <b>class</b> is a blueprint and an <b>object</b> is a thing built from it. The class bundles data (fields) with behavior (methods). <code>__init__</code> in Python and the constructor in Java set up each new object.`, go: [L("python", 13, "Python: Classes and objects"), L("java", 9, "Java: Classes and objects"), L("javascript", 12, "JavaScript: Classes")] },
  { keys: ["inheritance", "extends", "polymorphism", "override", "abstract", "interface"], a: `<b>Inheritance</b> lets a class reuse another class with <code>extends</code> and change parts by <b>overriding</b> methods. <b>Polymorphism</b> means code written for the parent type works with any child type.`, go: [L("java", 10, "Java: Inheritance and polymorphism")] },
  { keys: ["exception", "exceptions", "error", "errors", "try/except", "try/catch", "catch", "except", "traceback", "bug", "debug", "debugging"], a: `When code hits a problem it raises an <b>exception</b>. Read the last line of the red error first: it says what went wrong and usually which line. Use <code>try</code>/<code>except</code> (Python) or <code>try</code>/<code>catch</code> (Java) to handle errors you expect.`, go: [L("python", 12, "Python: Handling errors"), L("java", 12, "Java: Exceptions"), L("javascript", 13, "JavaScript: Errors")] },
  { keys: ["recursion", "recursive", "base case"], a: `<b>Recursion</b> is a function calling itself on a smaller version of the problem. It always needs a <b>base case</b> that stops it, or it runs forever.`, go: [L("python", 14, "Python: Recursion"), L("python", 22, "Python: Memoization"), L("javascript", 18, "JavaScript: Merge sort")] },
  { keys: ["comprehension", "list comprehension"], a: `A <b>list comprehension</b> builds a list in one line: <code>[n * n for n in nums if n % 2 == 0]</code> means "n squared for each n in nums, if n is even".`, go: [L("python", 11, "Python: List comprehensions")] },
  { keys: ["modulo", "remainder", "integer division", "floor division", "casting", "cast"], a: `<code>%</code> gives the <b>remainder</b> of a division (<code>10 % 3</code> is 1), which is how you check for even numbers. In Java, dividing two ints drops the decimal, so cast first: <code>(double) a / b</code>.`, go: [L("python", 3, "Python: Math and operators"), L("java", 3, "Java: Math, division and casting")] },
  { keys: ["html", "tag", "tags", "element", "elements"], a: `<b>HTML</b> gives a page its structure with <b>tags</b> like <code>&lt;h1&gt;</code> and <code>&lt;p&gt;</code>. Most tags have an opening and a closing version, and the content goes between them.`, go: [L("web", 1, "HTML: Your first tags")] },
  { keys: ["link", "links", "image", "images", "href", "img", "attribute", "attributes", "alt"], a: `Links use <code>&lt;a href="..."&gt;</code> and images use <code>&lt;img src="..." alt="..."&gt;</code>. The <code>name="value"</code> bits are called <b>attributes</b>. Always give images an <code>alt</code>.`, go: [L("web", 3, "HTML: Links and images")] },
  { keys: ["form", "forms", "input", "label", "button"], a: `<b>Forms</b> collect input. Each <code>&lt;input&gt;</code> has a <code>type</code>, and a <code>&lt;label for="id"&gt;</code> tells people what it's for. <code>required</code> and <code>minlength</code> add validation for free.`, go: [L("web", 6, "HTML: Forms")] },
  { keys: ["css", "style", "styles", "selector", "selectors", "color", "font"], a: `<b>CSS</b> controls how things look. A rule picks elements with a <b>selector</b> (<code>h1</code>, <code>.class</code>, <code>#id</code>) and sets properties like <code>color</code> and <code>font-size</code>.`, go: [L("web", 7, "CSS basics"), L("web", 8, "The box model")] },
  { keys: ["padding", "margin", "border", "box model"], a: `Every element is a box: <b>content</b>, then <b>padding</b> (space inside the border), the <b>border</b>, then <b>margin</b> (space outside).`, go: [L("web", 8, "CSS: The box model")] },
  { keys: ["flexbox", "flex", "layout", "center", "centering", "responsive", "media query", "mobile"], a: `<b>Flexbox</b> lays items out in a row or column: <code>display: flex</code> on the parent, then <code>justify-content</code> and <code>align-items</code> to position things. Media queries adjust the layout on small screens.`, go: [L("web", 9, "Layouts with Flexbox"), L("web", 10, "Semantic, responsive pages")] },
  { keys: ["click", "event", "events", "addeventlistener", "dom"], a: `JavaScript reacts to the page through the <b>DOM</b>: find an element with <code>document.getElementById</code>, then react to clicks with <code>addEventListener("click", ...)</code>. You can also build elements from data with <code>createElement</code>.`, go: [L("web", 11, "Make it interactive with JavaScript"), L("web", 15, "Build the page from data"), L("javascript", 19, "JavaScript: Build an event emitter")] },
  { keys: ["sql", "database", "databases", "query", "queries", "table", "tables"], a: `<b>SQL</b> is how you talk to databases. You ask for data with <code>SELECT ... FROM ...</code>, filter it with <code>WHERE</code>, and sort it with <code>ORDER BY</code>. Every IT, data and security job runs into it.`, go: [L("sql", 1, "SQL: Your first query")] },
  { keys: ["select", "where", "order by", "limit", "sorting", "filtering"], a: `<code>SELECT</code> picks columns, <code>WHERE</code> filters rows, <code>ORDER BY</code> sorts (add <code>DESC</code> for biggest first), and <code>LIMIT</code> keeps the first few. Text values go in single quotes.`, go: [L("sql", 3, "SQL: Filtering with WHERE"), L("sql", 4, "SQL: Sorting and limiting"), L("sql", 5, "SQL: AND, OR, IN and LIKE")] },
  { keys: ["group by", "having", "count", "avg", "average", "sum", "aggregate", "aggregates"], a: `<b>Aggregates</b> like <code>COUNT</code>, <code>AVG</code> and <code>SUM</code> squash many rows into one number. <code>GROUP BY</code> runs them once per group, and <code>HAVING</code> filters the groups.`, go: [L("sql", 6, "SQL: Counting and averages"), L("sql", 7, "SQL: GROUP BY and HAVING")] },
  { keys: ["join", "joins", "inner join", "left join", "foreign key", "null"], a: `A <b>JOIN</b> links rows from two tables where their IDs match. An inner join keeps only matches; a <b>LEFT JOIN</b> keeps everything from the left table and fills gaps with <code>NULL</code>, which is great for finding what's missing.`, go: [L("sql", 8, "SQL: INNER JOIN"), L("sql", 9, "SQL: LEFT JOIN and NULL")] },
  { keys: ["subquery", "subqueries", "nested query"], a: `A <b>subquery</b> is a query inside another query, like <code>WHERE gpa &gt; (SELECT AVG(gpa) FROM students)</code>. The inner one runs first.`, go: [L("sql", 10, "SQL: Subqueries")] },
  { keys: ["insert", "update", "delete", "create table", "primary key", "constraint", "constraints"], a: `<code>INSERT</code> adds rows, <code>UPDATE</code> changes them and <code>DELETE</code> removes them. Always use a <code>WHERE</code> with UPDATE and DELETE, or you'll hit every row. <code>CREATE TABLE</code> with constraints like <code>PRIMARY KEY</code> and <code>NOT NULL</code> keeps data clean.`, go: [L("sql", 11, "SQL: INSERT, UPDATE and DELETE"), L("sql", 12, "SQL: Designing tables")] },
  { keys: ["window function", "window functions", "rank", "partition by"], a: `<b>Window functions</b> calculate across related rows without collapsing them. <code>RANK() OVER (PARTITION BY major ORDER BY gpa DESC)</code> ranks students within each major. They're interview favorites.`, go: [L("sql", 13, "SQL: Window functions")] },
  { keys: ["async", "await", "promise", "promises", "callback", "callbacks", "settimeout", "fetch"], a: `Slow work like network calls returns a <b>Promise</b>, an IOU for a value that arrives later. Inside an <code>async</code> function, <code>await</code> pauses until it's ready. Use <code>Promise.all</code> to run several at once.`, go: [L("javascript", 16, "JavaScript: Promises and async/await"), L("javascript", 9, "JavaScript: Callbacks")] },
  { keys: ["closure", "closures", "scope"], a: `A <b>closure</b> is a function that remembers the variables around it when it was created. It's how JavaScript keeps data private, like a counter nobody else can touch.`, go: [L("javascript", 14, "JavaScript: Closures and scope")] },
  { keys: ["arrow function", "arrow functions"], a: `An <b>arrow function</b> is the short way to write a function: <code>(x) =&gt; x * 2</code>. With one expression you can skip the braces and <code>return</code>.`, go: [L("javascript", 9, "JavaScript: Arrow functions")] },
  { keys: ["map", "filter()", "reduce", "map filter reduce"], a: `<code>map</code> transforms every item, <code>filter</code> keeps the ones that pass a test, and <code>reduce</code> boils a list down to one value. They return new arrays and chain nicely. Java's streams work the same way.`, go: [L("javascript", 10, "JavaScript: map, filter and reduce"), L("java", 16, "Java: Lambdas and streams")] },
  { keys: ["destructuring", "spread", "spread operator", "rest operator"], a: `<b>Destructuring</b> unpacks values: <code>const { name } = user</code>. The <b>spread</b> <code>...</code> copies items into a new array or object: <code>{ ...defaults, ...overrides }</code>.`, go: [L("javascript", 11, "JavaScript: Destructuring and spread")] },
  { keys: ["json", "api", "apis"], a: `<b>JSON</b> is the text format APIs use. <code>JSON.parse</code> turns text into an object, and <code>JSON.stringify</code> does the reverse. In Python it's the <code>json</code> module.`, go: [L("javascript", 15, "JavaScript: Working with JSON")] },
  { keys: ["regex", "regular expression", "regular expressions", "pattern matching", "validate", "validation"], a: `A <b>regular expression</b> is a pattern for finding or checking text: <code>\\d+</code> means one or more digits. Great for pulling IPs out of logs or checking input. Always validate on the server too!`, go: [L("python", 20, "Python: Regex and logs"), L("javascript", 17, "JavaScript: Validating input"), L("web", 16, "HTML: Validate a form")] },
  { keys: ["generator", "generators", "yield"], a: `A <b>generator</b> uses <code>yield</code> to hand back one value at a time and pause. It's lazy, so it can stream huge files or even be infinite without using much memory.`, go: [L("python", 18, "Python: Generators and yield")] },
  { keys: ["decorator", "decorators"], a: `A <b>decorator</b> wraps a function to add behavior (logging, timing, login checks) without changing its code. <code>@my_decorator</code> above a function is shorthand for <code>f = my_decorator(f)</code>.`, go: [L("python", 19, "Python: Decorators")] },
  { keys: ["tuple", "tuples", "sets", "set operations"], a: `A <b>tuple</b> is a list you can't change, great for fixed pairs. A <b>set</b> keeps unique values and does math like <code>a &amp; b</code> (in both) and <code>a - b</code> (in a but not b).`, go: [L("python", 15, "Python: Sets and tuples")] },
  { keys: ["sort", "sorting", "sorted", "lambda", "lambdas", "comparator"], a: `<code>sorted(items, key=...)</code> sorts by whatever the key returns, and a <b>lambda</b> is a tiny inline function for it. To sort by two things, return a tuple. Java uses <code>Comparator</code>.`, go: [L("python", 16, "Python: Sorting with lambda"), L("java", 16, "Java: Lambdas and streams"), L("javascript", 18, "JavaScript: Merge sort")] },
  { keys: ["files", "read a file", "read file", "reading files", "open()", "log file", "log files"], a: `Use <code>with open("file.txt") as f:</code> to read a file; <code>with</code> closes it for you. Loop <code>for line in f:</code> to go line by line, even through huge logs.`, go: [L("python", 17, "Python: Reading files")] },
  { keys: ["algorithm", "algorithms", "big o", "big-o", "binary search", "complexity", "interview", "leetcode", "two sum"], a: `<b>Big-O</b> describes how work grows with input size. Checking every item is O(n), binary search on sorted data is O(log n), and a HashMap lookup is about O(1). These show up in every technical interview.`, go: [L("python", 21, "Python: Binary search"), L("java", 18, "Java: Two Sum with HashMap"), L("javascript", 18, "JavaScript: Merge sort")] },
  { keys: ["memoization", "memoize", "dynamic programming", "cache", "lru_cache", "fibonacci"], a: `<b>Memoization</b> saves each answer the first time you compute it, so a recursive function never repeats work. It turns hopelessly slow recursion into something instant, and it's the core of dynamic programming.`, go: [L("python", 22, "Python: Memoization")] },
  { keys: ["interface", "interfaces", "implements", "abstract"], a: `An <b>interface</b> is a contract: methods a class promises to have. Code that depends on the interface works with any class that implements it.`, go: [L("java", 13, "Java: Interfaces")] },
  { keys: ["generic", "generics", "<t>", "type parameter"], a: `<b>Generics</b> let one class or method work with any type while the compiler still checks your types, like <code>ArrayList&lt;String&gt;</code> or your own <code>Box&lt;T&gt;</code>.`, go: [L("java", 15, "Java: Generics")] },
  { keys: ["stream", "streams"], a: `Java <b>streams</b> chain operations on a collection: <code>.filter(...).map(...).collect(...)</code>, written with lambdas like <code>s -&gt; s.gpa</code>.`, go: [L("java", 16, "Java: Lambdas and streams")] },
  { keys: ["stack", "stacks", "queue", "linked list", "data structure", "data structures"], a: `A <b>stack</b> is last in, first out, like a pile of plates. It can be built from linked <b>nodes</b> that point to the next one. Stacks power undo, the back button and bracket matching.`, go: [L("java", 17, "Java: Build a stack")] },
  { keys: ["stringbuilder", "palindrome", "reverse"], a: `Java strings can't change, so building one in a loop is slow. <b>StringBuilder</b> is the mutable version, with <code>append</code> and <code>reverse</code>.`, go: [L("java", 14, "Java: StringBuilder")] },
  { keys: ["grid", "css grid"], a: `<b>CSS Grid</b> lays things out in rows and columns at once: <code>display: grid; grid-template-columns: repeat(3, 1fr);</code>. <code>grid-column: span 2</code> makes an item wider.`, go: [L("web", 12, "CSS Grid")] },
  { keys: ["hover", "transition", "transitions", "animation", "animations", "transform"], a: `<code>:hover</code> styles an element when the mouse is over it, and <code>transition</code> animates the change. <code>transform</code> moves or scales things without shifting the layout.`, go: [L("web", 13, "Hover states and transitions")] },
  { keys: ["css variable", "css variables", "custom property", "custom properties", "dark mode"], a: `<b>CSS variables</b> like <code>--bg</code> store a value once and reuse it with <code>var(--bg)</code>. Switch them under a <code>.dark</code> class and the whole page changes theme.`, go: [L("web", 14, "CSS variables and dark mode")] },
  { keys: ["accessibility", "a11y", "aria", "screen reader", "screen readers"], a: `<b>Accessible</b> pages work for everyone: <code>alt</code> text on images, a <code>&lt;label&gt;</code> for every input, real <code>&lt;button&gt;</code>s, and headings in order.`, go: [L("web", 17, "Accessibility")] },
  { keys: ["xss", "cross site scripting", "innerhtml"], a: `<b>XSS</b> happens when user data gets inserted as HTML and runs as code. Use <code>textContent</code> instead of <code>innerHTML</code> for data, and escape output on the server.`, go: [L("web", 15, "Build the page from data")] },
  { keys: ["case when", "case statement", "case expression"], a: `<code>CASE WHEN ... THEN ... ELSE ... END</code> is SQL's if/else, handy for labeling rows into groups.`, go: [L("sql", 14, "SQL: CASE")] },
  { keys: ["cte", "ctes", "with clause", "common table expression"], a: `A <b>CTE</b> (<code>WITH name AS (...)</code>) names a sub-query so you can build a big query in readable steps.`, go: [L("sql", 16, "SQL: CTEs")] },
  { keys: ["lag", "lead", "previous row"], a: `<code>LAG(col) OVER (ORDER BY ...)</code> reads the previous row's value, and <code>LEAD</code> the next one. They're great for changes over time.`, go: [L("sql", 17, "SQL: LAG")] },
  { keys: ["index", "indexes", "indices", "explain query plan", "query plan", "performance", "slow query"], a: `An <b>index</b> lets the database jump straight to matching rows instead of scanning the whole table. <code>EXPLAIN QUERY PLAN</code> shows whether it's used.`, go: [L("sql", 18, "SQL: Indexes")] },
  { keys: ["union", "intersect", "except sql", "set operators"], a: `<code>UNION</code> combines results, <code>INTERSECT</code> keeps rows in both, and <code>EXCEPT</code> keeps rows in the first but not the second. That's perfect for "did A but never B".`, go: [L("sql", 19, "SQL: UNION and EXCEPT")] },
  { keys: ["three tables", "multiple joins", "join table"], a: `To join three tables, chain JOINs through the link table: <code>FROM enrollments e JOIN students s ON ... JOIN courses c ON ...</code>.`, go: [L("sql", 15, "SQL: Joining three tables")] },
];

const count = (id) => { const t = window.LearnIT && window.LearnIT.TRACKS.find((x) => x.id === id); return t ? t.lessons.length : ""; };
const LANG_INFO = {
  javascript: { re: /\b(javascript|js|node|nodejs|node\.js)\b/, a: `<b>JavaScript</b> is the language of the web: it runs in every browser and on servers with Node.js. It has ${count("javascript")} lessons, from <code>console.log</code> to async/await, closures and algorithms.`, go: L("javascript", 1, "Start JavaScript") },
  python: { re: /\bpython\b/, a: `<b>Python</b> is the friendliest first language: clean syntax, no semicolons, and it's used everywhere from automation and security scripts to data and AI. It has ${count("python")} lessons here, from <code>print()</code> to generators, decorators and algorithms.`, go: L("python", 1, "Start Python") },
  java: { re: /\bjava\b(?!script)/, a: `<b>Java</b> is a classic in CS courses, Android and big company systems. It's stricter than Python (you declare types and use semicolons), which teaches good habits. It has ${count("java")} lessons, from Hello World to generics, streams and data structures.`, go: L("java", 1, "Start Java") },
  web: { re: /\b(html|css|web ?dev|website|web page)\b/, a: `<b>HTML & CSS</b> are how every web page is built: HTML for structure, CSS for style, and a bit of JavaScript for behavior. It has ${count("web")} lessons with a live preview, up to Grid, dark mode and accessibility.`, go: L("web", 1, "Start HTML & CSS") },
  sql: { re: /\bsql\b/, a: `<b>SQL</b> is the language of databases. It has ${count("sql")} lessons on a practice database of students and courses, from <code>SELECT</code> to CTEs, indexes and window functions.`, go: L("sql", 1, "Start SQL") },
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

/* ---------- lesson helper: knows the lesson you're on and looks at your code ---------- */
const strip = (h) => String(h).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const tries = {};
function lessonCtx() {
  const L = window.LearnIT, c = L.current();
  if (!c) return null;
  const key = L.keyOf ? L.keyOf(c.track, c.lesson) : `${c.track.id}/${c.lesson.id}`;
  return { ...c, key, simple: L.SIMPLE[key], code: L.getCode(), run: L.lastRun && L.lastRun.key === key ? L.lastRun : null };
}
const btn = (act, label) => `<button type="button" class="bot-act" data-act="${act}">${label}</button>`;

function explainMsg(c) {
  const idea = c.simple ? c.simple.idea : c.lesson.body.split("</p>")[0].replace(/^<p>/, "");
  return `${idea}<br><br><b>Your job:</b> ${c.lesson.task}<br><br>${btn("step", "👣 What do I do first?")}`;
}
function stepMsg(c) {
  const s = window.LearnIT.nextStep();
  if (!s) return `That's every step! Type it in, then press <b>✓ Check my answer</b>. If it doesn't pass, ask me <b>"why isn't it working?"</b><br>${btn("why", "🙋 Why isn't it working?")}`;
  return `<b>Step ${s.n} of ${s.total}:</b> ${s.html}<br><br>${s.n < s.total ? btn("step", "👣 Next step") : "That was the last step. Now press <b>✓ Check my answer</b>."}`;
}
function solutionMsg(c) {
  return `Here's one correct answer. Don't just copy it: read it line by line and compare it with yours. That's how it sticks.<pre class="bot-pre">${esc(c.lesson.solution.trim())}</pre>${btn("use", "Put it in my editor")}`;
}
function diagnose(c) {
  const r = c.run, tips = lint(c.track.id, c.code);
  const tipHtml = tips.length ? `<br><br><b>Something I spotted:</b><br>${tips.map((t) => "👀 " + t).join("<br>")}` : "";
  if (r && r.pass && r.code === c.code) return `Your code already passes! 🎉 Hit <b>Next lesson</b> when you're ready.`;
  if (norm(c.code) === norm(c.lesson.starter)) {
    const s = window.LearnIT.nextStep();
    return `You haven't changed the starting code yet, so there's nothing for me to check. Let's take it one small piece at a time.${s ? `<br><br><b>Step ${s.n} of ${s.total}:</b> ${s.html}` : `<br><br>${c.lesson.hint}`}`;
  }
  if (!r || r.code !== c.code) {
    return `I need to see what your code does first. Press <b>✓ Check my answer</b>, then ask me again and I'll explain what happened.${tipHtml}`;
  }
  if (r.error) {
    const why = explainError(c.track.id, r.error, c.code);
    const line = (String(r.error).match(/line (\d+)/i) || String(r.error).match(/\.java:(\d+)/) || [])[1];
    return `Your code crashed before it finished, so it couldn't be checked.<br><br>${why ? `<b>What the error means:</b> ${why}` : `Read the red message in the output. The last line says what went wrong.`}${line ? `<br><br>👉 Look at <b>line ${line}</b>.` : ""}${tipHtml}`;
  }
  if (r.near) return `You're really close, just one small thing to fix.<br><br>${r.near}<br><br>Fix that, then press <b>✓ Check my answer</b> again.`;
  if (r.msg) {
    const n = (tries[c.key] = (tries[c.key] || 0) + 1);
    let more = "";
    if (n === 1) { const s = window.LearnIT.nextStep(); more = s ? `<br><br>Try this, <b>step ${s.n} of ${s.total}:</b> ${s.html}` : `<br><br>💡 ${c.lesson.hint}`; }
    else if (n === 2) more = `<br><br>💡 <b>Hint:</b> ${c.lesson.hint}`;
    else more = `<br><br>Still stuck? That's completely normal. Everyone gets stuck. You can look at the answer, then try typing it yourself.<br>${btn("answer", "Show me the answer")}`;
    return `It ran, but it doesn't do exactly what the task asks yet.<br><br><b>The checker says:</b> ${r.msg}${tipHtml}${more}`;
  }
  return `It ran with no errors. Now press <b>✓ Check my answer</b> to see if it does what the task asks.${tipHtml}`;
}
function lessonAnswer(q, c) {
  if (/(show (me )?(the )?(full )?(answer|solution)|give me the (answer|solution)|what'?s the (answer|solution)|^(the )?(answer|solution)$|just tell me|give up)/.test(q)) return solutionMsg(c);
  if (/\b(hint|clue)\b/.test(q)) return `💡 ${c.lesson.hint}`;
  if (/(wrong|why|not work|doesn'?t work|isn'?t working|won'?t work|fail|error|broken|\bbug\b|fix|mistake|not passing|didn'?t pass|check my code|look at my code|stuck|help me|^help)/.test(q)) return diagnose(c);
  if (/(next step|what do i do|what should i do|where do i (start|begin)|first step|how do i (start|begin)|step by step|walk me|steps\b|what now|then what|what next)/.test(q)) return stepMsg(c);
  if (/(explain|simpler|simply|plain english|don'?t (understand|get it)|do not understand|confus|what (is|does) this (lesson|task)|what am i (doing|supposed|learning)|make sense|eli5|i'?m lost)/.test(q)) return explainMsg(c);
  return null;
}

function answer(raw) {
  const q = raw.toLowerCase().trim();
  const cur = window.LearnIT.current();
  if (!q) return null;
  if (/^(hi|hey|hello|yo|sup|hola)\b/.test(q)) return `Hey! I can explain coding concepts, help you pick a language, or point you to the right lesson. Try "what's a JOIN?" or "where should I start?"`;
  if (has(q, "thanks", "thank you", "thx", "ty")) return `Anytime. Go get that XP 💪`;
  if (/(who (made|built|created)|made by|creator|ayan|about you|your website|portfolio|contact)/.test(q))
    return `Learn IT was built by <b>Ayan Khan</b>, a Cyber Security and Analytics student at Penn State who's starting at IBM in Dallas as a Data Platforms Consultant. You can see his other projects at <a href="${SITE}" target="_blank" rel="noopener">ayank.org ↗</a>.`;
  const lc = cur ? lessonCtx() : null;
  if (lc) { const a = lessonAnswer(q, lc); if (a) return a; }
  if (/(where|what).*(start|begin|first)|beginner|new to (coding|programming)|never coded/.test(q))
    return `Start with <b>Python</b>. It's the easiest to read and you'll pick up concepts (variables, loops, functions) that carry over to every other language. Then try SQL. It's short and super useful for IT jobs.<br>${L("python", 1, "→ Start Python lesson 1")}`;
  if (/(which|what).*(language|learn).*(job|career|it|cyber|security|data)|best language/.test(q))
    return `For IT and cybersecurity: <b>Python</b> (scripting and automation) and <b>SQL</b> (every system has a database) give you the most for the least time. <b>JavaScript</b> and <b>HTML/CSS</b> help you understand web attacks and build real sites, and <b>Java</b> shows up in CS classes and enterprise jobs.`;
  for (const c of CONCEPTS) if (c.keys.some((k) => has(q, k))) return `${c.a}<br>${c.go.map((g) => "→ " + g).join("<br>")}`;
  for (const k of Object.keys(LANG_INFO)) if (LANG_INFO[k].re.test(q) && /(what|tell|about|is|explain|why|learn)/.test(q) && !/(slow|load|loading|stuck|wait)/.test(q)) return `${LANG_INFO[k].a}<br>→ ${LANG_INFO[k].go}`;
  if (/\b(practice|practise|challenge|challenges|problems|exercises|leetcode|more questions)\b/.test(q))
    return `Head to <b>⚡ Practice</b> (the last tab at the top) for ${window.LearnIT.PRACTICE.reduce((n, t) => n + t.lessons.length, 0)} coding problems in every language, labeled <b>Easy</b>, <b>Medium</b> and <b>Hard</b>. Filter by difficulty, flip between languages with the arrow keys, or hit 🎲 Random.<br>→ <a href="#/practice" data-go>Open Practice</a>`;
    if (/\b(test|tests|exam|quiz|quizzes|locked|unlock|lock|level test|pass)\b/.test(q)) {
    const c = window.LearnIT.current(), t = c ? c.track : null;
    return `Every lesson ends with a <b>3-question quiz</b> (get 2 right for +5 XP). Every level ends with a <b>10-question test</b>: score 70% to unlock the next level and earn +50 XP. No time limit, and you can retake it as often as you like. Already know the basics? Take a test early to skip ahead.${t ? `<br>→ <a href="#/${t.id}/tests" data-go>${t.name} quizzes &amp; tests</a>` : ""}`;
  }
  if (/\b(free|cost|price|pay|money)\b/.test(q)) return `It's completely free. No sign-up, no ads and no paywall.`;
  if (/\b(save|saved|progress|account|sign ?up|login|log in|lose|xp|streak)\b/.test(q))
    return `Your progress, XP, streak and code save in <b>this browser</b> automatically, no account needed. To keep it across devices, hit <b>Sign in to save</b> (top right) and use your Google account. Everything you've done so far comes with you. You earn 10, 20, 30 or 40 XP per lesson depending on the level, and your 🔥 streak counts the days in a row you finish something.`;
  if (/(java).*(slow|loading|long|stuck|wait)|(slow|loading).*(java)/.test(q))
    return `The first Java run downloads a real Java compiler into your browser, so it can take 20–30 seconds. After that, runs are quick. If it seems stuck, refresh the page and try again.`;
  if (/\bhow\b.*\b(does|do) (this|it|the site|learn it)\b.*\b(work|run)|in (my|the) browser|\binstall/.test(q))
    return `Everything runs in your browser, with nothing to install: Python via WebAssembly (Pyodide), JavaScript in a background worker, SQL on a real SQLite database (sql.js), HTML in a live preview, and Java with the real compiler (CheerpJ). When you press <b>Check my answer</b>, it tests what your code actually does, not just how it looks.`;
  if (/(how many|lessons|levels|difficulty|advanced|expert|harder)/.test(q) && !/(sql|python|java|html)/.test(q)) {
    const T = window.LearnIT.TRACKS;
    return `There are ${T.reduce((a, t) => a + t.lessons.length, 0)} lessons: ${T.map((t) => `${t.name} (${t.lessons.length})`).join(", ")}. Each language climbs Beginner → Intermediate → Advanced → <b>Expert</b>, and harder lessons are worth more XP (10, 20, 30 and 40).`;
  }

  for (const k of Object.keys(LANG_INFO)) if (LANG_INFO[k].re.test(q)) return `${LANG_INFO[k].a}<br>→ ${LANG_INFO[k].go}`;

  const dm = q.match(/^(?:what(?:'s| is| are| does)?|define|meaning of|whats)\s+(?:an?\s+|the\s+)?(.+?)(?:\s+mean)?\??$/);
  const d = dm && define(dm[1], cur ? cur.track.id : "");
  if (d) return `<b>${esc(dm[1])}</b>: ${esc(d)}`;
  const found = lessonSearch(q);
  if (found.length) return `These lessons look related:<br>${found.map((f) => "→ " + f).join("<br>")}`;
  return `I'm a simple helper, so I didn't catch that one. Try asking about a concept ("what is recursion?"), a language ("tell me about SQL"), or "where should I start?". You can also browse every lesson from the tabs at the top.`;
}

/* ---------- UI ---------- */
const box = $("bot"), msgs = $("botMsgs");
const CHIPS = ["Where should I start?", "What is a JOIN?", "Explain loops", "How does this work?", "Who made this?"];
const LESSON_CHIPS = ["Explain this simply", "What do I do first?", "Why isn't my code working?", "Give me a hint", "Show me the answer"];
let helpingKey = null;
function syncMode() {
  const c = window.LearnIT.current();
  $("botChips").innerHTML = (c ? LESSON_CHIPS : CHIPS).map((x) => `<button type="button">${x}</button>`).join("");
  $("botSub").textContent = c ? `Helping with: ${c.lesson.title}` : "Questions about coding, the lessons, or this site";
  $("botIn").placeholder = c ? "e.g. why isn't my code working?" : "e.g. what is a for loop?";
  const key = c ? window.LearnIT.keyOf(c.track, c.lesson) : null;
  if (!box.hidden && msgs.children.length && key && key !== helpingKey) add(`📘 Now helping with <b>${esc(c.lesson.title)}</b>. Ask me anything about it.`, "bot");
  helpingKey = key;
}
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
function open(fromLesson, question) {
  box.hidden = false; $("botFab").hidden = true;
  const c = window.LearnIT.current();
  if (!msgs.children.length) {
    add(c ? `Hi! I'm your helper for <b>${esc(c.lesson.title)}</b>. I can explain it in plain English, walk you through it one step at a time, or look at why your code isn't working. Tap a button below or type a question. No question is too basic.`
          : `Hi! I'm the Learn IT helper. Ask me about a coding concept, which language to learn, or how the site works. Inside a lesson I can also look at your code and help when you're stuck.`, "bot");
    helpingKey = c ? window.LearnIT.keyOf(c.track, c.lesson) : null;
  }
  syncMode();
  if (question) ask(question);
  else if (innerWidth > 700) setTimeout(() => $("botIn").focus(), 50);
}
window.LearnITBot = { open, ask: (q) => { open(); ask(q); } };
addEventListener("learnit:lesson", syncMode);
addEventListener("learnit:home", syncMode);
addEventListener("learnit:exam", syncMode);
function close() { box.hidden = true; $("botFab").hidden = false; }
syncMode();
$("botChips").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
$("botFab").addEventListener("click", () => open());
msgs.addEventListener("click", (e) => {
  const b = e.target.closest(".bot-act"); if (!b) return;
  const act = b.dataset.act;
  if (act === "use") { window.LearnIT.useSolution(); add("Done. It's in your editor now. Press <b>Run</b> and read each line to see how it works.", "bot"); return; }
  ask({ step: "What do I do next?", why: "Why isn't my code working?", answer: "Show me the answer" }[act] || act);
});
$("botClose").addEventListener("click", close);
$("botForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("botIn").value; $("botIn").value = ""; ask(v); });
msgs.addEventListener("click", (e) => { if (e.target.closest("[data-go]") && innerWidth < 700) close(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
