// JavaScript practice problems. Tests can use __assert(cond, msg) and __out().
const ex = (rows) => `<table class="pex"><tr><th>Input</th><th>Output</th></tr>${rows.map(([a, b]) => `<tr><td><code>${a}</code></td><td><code>${b}</code></td></tr>`).join("")}</table>`;
const J = (v) => "JSON.stringify(" + v + ")";

export default [
  {
    id: "sum-array", diff: "easy", title: "Add up an array", tags: ["loops", "arrays"],
    body: `<p>Write <code>sumArray(arr)</code> that returns the total of all the numbers in the array.</p>${ex([["sumArray([1, 2, 3])", "6"], ["sumArray([10, -4])", "6"], ["sumArray([])", "0"]])}`,
    task: `Finish <code>sumArray(arr)</code>.`,
    starter: `function sumArray(arr) {\n  return 0;\n}\n\nconsole.log(sumArray([1, 2, 3]));\n`,
    solution: `function sumArray(arr) {\n  let total = 0;\n  for (const n of arr) total += n;\n  return total;\n}\n\nconsole.log(sumArray([1, 2, 3]));\n`,
    hint: `Start <code>let total = 0</code>, add each number with <code>for (const n of arr)</code>, then return it.`,
    check: { test: `__assert(sumArray([1, 2, 3]) === 6, "sumArray([1, 2, 3]) should be 6");
__assert(sumArray([10, -4]) === 6, "sumArray([10, -4]) should be 6");
__assert(sumArray([]) === 0, "An empty array should total 0");` },
  },
  {
    id: "capitalize", diff: "easy", title: "Capitalize a word", tags: ["strings"],
    body: `<p>Write <code>capitalize(word)</code> that makes the first letter uppercase and the rest lowercase.</p>${ex([["capitalize(\"ayan\")", "\"Ayan\""], ["capitalize(\"pYTHON\")", "\"Python\""], ["capitalize(\"\")", "\"\""]])}`,
    task: `Finish <code>capitalize(word)</code>.`,
    starter: `function capitalize(word) {\n  return word;\n}\n\nconsole.log(capitalize("ayan"));\n`,
    solution: `function capitalize(word) {\n  if (!word) return "";\n  return word[0].toUpperCase() + word.slice(1).toLowerCase();\n}\n\nconsole.log(capitalize("ayan"));\n`,
    hint: `<code>word[0].toUpperCase() + word.slice(1).toLowerCase()</code>. Handle the empty string first.`,
    check: { test: `__assert(capitalize("ayan") === "Ayan", 'capitalize("ayan") should be "Ayan"');
__assert(capitalize("pYTHON") === "Python", 'The rest should become lowercase');
__assert(capitalize("") === "", 'An empty string stays empty');
__assert(capitalize("x") === "X", 'One letter works too');` },
  },
  {
    id: "count-char", diff: "easy", title: "Count a character", tags: ["strings", "loops"],
    body: `<p>Write <code>countChar(text, ch)</code> that returns how many times the character <code>ch</code> appears in <code>text</code>.</p>${ex([["countChar(\"banana\", \"a\")", "3"], ["countChar(\"hello\", \"z\")", "0"], ["countChar(\"Mississippi\", \"s\")", "4"]])}`,
    task: `Finish <code>countChar(text, ch)</code>.`,
    starter: `function countChar(text, ch) {\n  return 0;\n}\n\nconsole.log(countChar("banana", "a"));\n`,
    solution: `function countChar(text, ch) {\n  let n = 0;\n  for (const c of text) if (c === ch) n++;\n  return n;\n}\n\nconsole.log(countChar("banana", "a"));\n`,
    hint: `Loop over each character with <code>for (const c of text)</code> and add 1 when <code>c === ch</code>.`,
    check: { test: `__assert(countChar("banana", "a") === 3, 'countChar("banana", "a") should be 3');
__assert(countChar("hello", "z") === 0, 'Should be 0 when it never appears');
__assert(countChar("Mississippi", "s") === 4, 'countChar("Mississippi", "s") should be 4');
__assert(countChar("AaA", "a") === 1, 'Capitals are different characters');` },
  },
  {
    id: "min-max", diff: "easy", title: "Smallest and largest", tags: ["arrays", "Math"],
    body: `<p>Write <code>range(arr)</code> that returns an object <code>{ min, max }</code> with the smallest and largest numbers.</p>${ex([["range([3, 9, -2, 7])", "{ min: -2, max: 9 }"], ["range([5])", "{ min: 5, max: 5 }"]])}`,
    task: `Finish <code>range(arr)</code>.`,
    starter: `function range(arr) {\n  return { min: 0, max: 0 };\n}\n\nconsole.log(range([3, 9, -2, 7]));\n`,
    solution: `function range(arr) {\n  return { min: Math.min(...arr), max: Math.max(...arr) };\n}\n\nconsole.log(range([3, 9, -2, 7]));\n`,
    hint: `<code>Math.min(...arr)</code> spreads the array into Math.min. Same for Math.max.`,
    check: { test: `const __r = range([3, 9, -2, 7]);
__assert(__r && __r.min === -2 && __r.max === 9, "range([3, 9, -2, 7]) should be { min: -2, max: 9 }");
const __s = range([5]);
__assert(__s.min === 5 && __s.max === 5, "range([5]) should be { min: 5, max: 5 }");` },
  },
  {
    id: "uniq", diff: "medium", title: "Remove duplicates", tags: ["arrays", "Set"],
    body: `<p>Write <code>uniq(arr)</code> that returns a new array with duplicates removed, keeping the <b>first</b> time each value appears, in order.</p>${ex([["uniq([1, 2, 2, 3, 1])", "[1, 2, 3]"], ["uniq([\"b\", \"a\", \"b\"])", "[\"b\", \"a\"]"]])}`,
    task: `Finish <code>uniq(arr)</code> without changing the original array.`,
    starter: `function uniq(arr) {\n  return arr;\n}\n\nconsole.log(uniq([1, 2, 2, 3, 1]));\n`,
    solution: `function uniq(arr) {\n  return [...new Set(arr)];\n}\n\nconsole.log(uniq([1, 2, 2, 3, 1]));\n`,
    hint: `A <code>Set</code> only keeps unique values and remembers insertion order: <code>[...new Set(arr)]</code>.`,
    check: { test: `const __in = [1, 2, 2, 3, 1];
__assert(${J("uniq(__in)")} === "[1,2,3]", "uniq([1, 2, 2, 3, 1]) should be [1, 2, 3]");
__assert(${J("__in")} === "[1,2,2,3,1]", "Don't change the original array");
__assert(${J('uniq(["b", "a", "b"])')} === '["b","a"]', "Keep the first appearance order");
__assert(uniq([]).length === 0, "An empty array stays empty");` },
  },
  {
    id: "title-case", diff: "medium", title: "Title Case", tags: ["strings", "map", "join"],
    body: `<p>Write <code>titleCase(sentence)</code> that capitalizes the first letter of every word and lowercases the rest.</p>${ex([["titleCase(\"learn it the real way\")", "\"Learn It The Real Way\""], ["titleCase(\"hELLO wORLD\")", "\"Hello World\""]])}`,
    task: `Finish <code>titleCase(sentence)</code>.`,
    starter: `function titleCase(sentence) {\n  return sentence;\n}\n\nconsole.log(titleCase("learn it the real way"));\n`,
    solution: `function titleCase(sentence) {\n  return sentence\n    .split(" ")\n    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))\n    .join(" ");\n}\n\nconsole.log(titleCase("learn it the real way"));\n`,
    hint: `<code>.split(" ")</code> into words, <code>.map()</code> each one to its capitalized version, then <code>.join(" ")</code>.`,
    check: { test: `__assert(titleCase("learn it the real way") === "Learn It The Real Way", 'Expected "Learn It The Real Way"');
__assert(titleCase("hELLO wORLD") === "Hello World", 'The rest of each word should be lowercase');
__assert(titleCase("a") === "A", 'A single letter word works');` },
  },
  {
    id: "group-by", diff: "medium", title: "Group by", tags: ["objects", "reduce", "callbacks"],
    body: `<p>Write <code>groupBy(arr, keyFn)</code> that returns an object where each key is <code>keyFn(item)</code> and each value is an array of the items with that key, in order.</p>${ex([["groupBy([1, 2, 3, 4], n =&gt; n % 2 ? \"odd\" : \"even\")", "{ odd: [1, 3], even: [2, 4] }"], ["groupBy([\"ant\", \"bee\", \"ape\"], w =&gt; w[0])", "{ a: [\"ant\", \"ape\"], b: [\"bee\"] }"]])}`,
    task: `Finish <code>groupBy(arr, keyFn)</code>.`,
    starter: `function groupBy(arr, keyFn) {\n  const groups = {};\n  return groups;\n}\n\nconsole.log(groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even")));\n`,
    solution: `function groupBy(arr, keyFn) {\n  const groups = {};\n  for (const item of arr) {\n    const k = keyFn(item);\n    (groups[k] = groups[k] || []).push(item);\n  }\n  return groups;\n}\n\nconsole.log(groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even")));\n`,
    hint: `For each item, work out <code>k = keyFn(item)</code>. If <code>groups[k]</code> doesn't exist yet, make it <code>[]</code>, then push the item.`,
    check: { test: `const __g = groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even"));
__assert(JSON.stringify(__g.odd) === "[1,3]" && JSON.stringify(__g.even) === "[2,4]", "Expected { odd: [1, 3], even: [2, 4] }");
const __w = groupBy(["ant", "bee", "ape"], (w) => w[0]);
__assert(JSON.stringify(__w) === '{"a":["ant","ape"],"b":["bee"]}', 'Expected { a: ["ant", "ape"], b: ["bee"] }');
__assert(Object.keys(groupBy([], (x) => x)).length === 0, "An empty array gives {}");` },
  },
  {
    id: "chunk", diff: "medium", title: "Split into chunks", tags: ["arrays", "slice", "loops"],
    body: `<p>Write <code>chunk(arr, size)</code> that splits an array into smaller arrays of length <code>size</code>. The last chunk can be shorter.</p>${ex([["chunk([1, 2, 3, 4, 5], 2)", "[[1, 2], [3, 4], [5]]"], ["chunk([1, 2, 3], 5)", "[[1, 2, 3]]"], ["chunk([], 3)", "[]"]])}`,
    task: `Finish <code>chunk(arr, size)</code>.`,
    starter: `function chunk(arr, size) {\n  return [arr];\n}\n\nconsole.log(chunk([1, 2, 3, 4, 5], 2));\n`,
    solution: `function chunk(arr, size) {\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));\n  return out;\n}\n\nconsole.log(chunk([1, 2, 3, 4, 5], 2));\n`,
    hint: `Loop with <code>i += size</code> and push <code>arr.slice(i, i + size)</code> each time.`,
    check: { test: `__assert(${J("chunk([1, 2, 3, 4, 5], 2)")} === "[[1,2],[3,4],[5]]", "chunk([1, 2, 3, 4, 5], 2) should be [[1, 2], [3, 4], [5]]");
__assert(${J("chunk([1, 2, 3], 5)")} === "[[1,2,3]]", "chunk([1, 2, 3], 5) should be [[1, 2, 3]]");
__assert(${J("chunk([], 3)")} === "[]", "chunk([], 3) should be []");
__assert(${J("chunk([1, 2, 3, 4], 1)")} === "[[1],[2],[3],[4]]", "Size 1 gives one item per chunk");` },
  },
  {
    id: "word-count", diff: "medium", title: "Count words", tags: ["objects", "strings", "counting"],
    body: `<p>Write <code>countWords(text)</code> that returns an object counting each word. Ignore capitals and ignore punctuation <code>. , ! ?</code>.</p>${ex([["countWords(\"The cat. The hat!\")", "{ the: 2, cat: 1, hat: 1 }"], ["countWords(\"\")", "{}"]])}`,
    task: `Finish <code>countWords(text)</code>.`,
    starter: `function countWords(text) {\n  return {};\n}\n\nconsole.log(countWords("The cat. The hat!"));\n`,
    solution: `function countWords(text) {\n  const counts = {};\n  for (const w of text.toLowerCase().replace(/[.,!?]/g, "").split(/\\s+/)) {\n    if (w) counts[w] = (counts[w] || 0) + 1;\n  }\n  return counts;\n}\n\nconsole.log(countWords("The cat. The hat!"));\n`,
    hint: `Lowercase, remove punctuation with <code>.replace(/[.,!?]/g, "")</code>, split on spaces, then count with <code>counts[w] = (counts[w] || 0) + 1</code>.`,
    check: { test: `const __c = countWords("The cat. The hat!");
__assert(__c.the === 2 && __c.cat === 1 && __c.hat === 1 && Object.keys(__c).length === 3, "Expected { the: 2, cat: 1, hat: 1 }");
__assert(Object.keys(countWords("")).length === 0, "Empty text gives {}");
__assert(countWords("Go, go, GO!").go === 3, "Ignore capitals and punctuation");` },
  },
  {
    id: "roman", diff: "hard", title: "Roman numerals to numbers", tags: ["strings", "objects", "algorithms"],
    body: `<p>Write <code>romanToInt(s)</code>. Roman numerals use I=1, V=5, X=10, L=50, C=100, D=500, M=1000. Normally you add them up, but when a smaller numeral comes <b>before</b> a bigger one you subtract it (IV = 4, XC = 90).</p>${ex([["romanToInt(\"III\")", "3"], ["romanToInt(\"IX\")", "9"], ["romanToInt(\"MCMXCIV\")", "1994"], ["romanToInt(\"MMXXVII\")", "2027"]])}`,
    task: `Finish <code>romanToInt(s)</code>.`,
    starter: `function romanToInt(s) {\n  const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };\n  return 0;\n}\n\nconsole.log(romanToInt("MCMXCIV"));\n`,
    solution: `function romanToInt(s) {\n  const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };\n  let total = 0;\n  for (let i = 0; i < s.length; i++) {\n    const cur = value[s[i]], next = value[s[i + 1]] || 0;\n    total += cur < next ? -cur : cur;\n  }\n  return total;\n}\n\nconsole.log(romanToInt("MCMXCIV"));\n`,
    hint: `Look at each numeral and the one after it. If the current one is smaller than the next, subtract it; otherwise add it.`,
    check: { test: `for (const [s, n] of [["III", 3], ["IV", 4], ["IX", 9], ["LVIII", 58], ["MCMXCIV", 1994], ["MMXXVII", 2027]])
  __assert(romanToInt(s) === n, \`romanToInt("\${s}") should be \${n}, got \${romanToInt(s)}\`);` },
  },
  {
    id: "deep-equal", diff: "hard", title: "Deep equality", tags: ["recursion", "objects", "arrays"],
    body: `<p><code>===</code> only says two objects are equal if they're the <i>same</i> object. Write <code>deepEqual(a, b)</code> that compares the <b>contents</b>, including nested arrays and objects.</p>${ex([["deepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] })", "true"], ["deepEqual([1, [2]], [1, [3]])", "false"], ["deepEqual({ a: 1 }, { a: 1, b: 2 })", "false"]])}`,
    task: `Finish <code>deepEqual(a, b)</code>.`,
    starter: `function deepEqual(a, b) {\n  return a === b;\n}\n\nconsole.log(deepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] }));\n`,
    solution: `function deepEqual(a, b) {\n  if (a === b) return true;\n  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;\n  if (Array.isArray(a) !== Array.isArray(b)) return false;\n  const ka = Object.keys(a), kb = Object.keys(b);\n  if (ka.length !== kb.length) return false;\n  return ka.every((k) => deepEqual(a[k], b[k]));\n}\n\nconsole.log(deepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] }));\n`,
    hint: `If they're <code>===</code>, return true. If either isn't an object, return false. Otherwise compare the number of keys, then call <code>deepEqual</code> on every key's value.`,
    check: { test: `__assert(deepEqual({ a: 1, b: [2, 3] }, { a: 1, b: [2, 3] }) === true, "Same contents should be equal");
__assert(deepEqual([1, [2]], [1, [3]]) === false, "Different nested values aren't equal");
__assert(deepEqual({ a: 1 }, { a: 1, b: 2 }) === false, "Different keys aren't equal");
__assert(deepEqual({ x: { y: { z: [1] } } }, { x: { y: { z: [1] } } }) === true, "Handle deep nesting");
__assert(deepEqual(null, {}) === false && deepEqual(null, null) === true, "Handle null");
__assert(deepEqual([1, 2], { 0: 1, 1: 2 }) === false, "An array and an object aren't equal");
__assert(deepEqual(1, "1") === false, "1 and '1' aren't equal");` },
  },
  {
    id: "debounce", diff: "hard", title: "Debounce", tags: ["closures", "timers", "async"],
    body: `<p>Search boxes don't send a request on every keystroke; they wait until you stop typing. That's <b>debouncing</b>. Write <code>debounce(fn, ms)</code> that returns a new function: each call restarts a timer, and <code>fn</code> only runs once <code>ms</code> milliseconds pass with no new calls, using the <b>latest</b> arguments.</p>
<pre>const save = debounce((text) =&gt; console.log("saved", text), 100);
save("h"); save("he"); save("hey");
// ...100ms later: saved hey  (only once)</pre>`,
    task: `Finish <code>debounce(fn, ms)</code> using <code>setTimeout</code> and <code>clearTimeout</code>.`,
    starter: `function debounce(fn, ms) {\n  return (...args) => fn(...args);\n}\n\nconst save = debounce((text) => console.log("saved", text), 100);\nsave("h"); save("he"); save("hey");\n`,
    solution: `function debounce(fn, ms) {\n  let timer = null;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}\n\nconst save = debounce((text) => console.log("saved", text), 100);\nsave("h"); save("he"); save("hey");\n`,
    hint: `Keep <code>let timer</code> in a closure. Each call: <code>clearTimeout(timer)</code>, then <code>timer = setTimeout(() =&gt; fn(...args), ms)</code>.`,
    check: { test: `const __calls = [];
const __d = debounce((x) => __calls.push(x), 60);
__d(1); __d(2); __d(3);
__assert(__calls.length === 0, "fn shouldn't run right away");
await new Promise((r) => setTimeout(r, 120));
__assert(__calls.length === 1 && __calls[0] === 3, \`fn should run once with the latest argument (3), but calls were \${JSON.stringify(__calls)}\`);
__d(4); await new Promise((r) => setTimeout(r, 30)); __d(5); await new Promise((r) => setTimeout(r, 30)); __d(6);
await new Promise((r) => setTimeout(r, 120));
__assert(__calls.length === 2 && __calls[1] === 6, "Each new call should restart the timer");` },
  },
  {
    id: "memoize", diff: "hard", title: "Memoize a function", tags: ["closures", "Map", "performance"],
    body: `<p>Write <code>memoize(fn)</code> that returns a version of <code>fn</code> that remembers results. Calling it again with the same argument should return the saved answer <b>without running fn again</b>.</p>
<pre>const slowSquare = (n) =&gt; { /* imagine this takes 1 second */ return n * n; };
const fast = memoize(slowSquare);
fast(9); // runs slowSquare
fast(9); // instant, from memory</pre>`,
    task: `Finish <code>memoize(fn)</code> for one-argument functions.`,
    starter: `function memoize(fn) {\n  return fn;\n}\n\nconst square = memoize((n) => n * n);\nconsole.log(square(9), square(9));\n`,
    solution: `function memoize(fn) {\n  const cache = new Map();\n  return (x) => {\n    if (!cache.has(x)) cache.set(x, fn(x));\n    return cache.get(x);\n  };\n}\n\nconst square = memoize((n) => n * n);\nconsole.log(square(9), square(9));\n`,
    hint: `Keep a <code>new Map()</code> in a closure. If it doesn't have <code>x</code>, store <code>fn(x)</code>; then return <code>cache.get(x)</code>.`,
    check: { test: `let __runs = 0;
const __m = memoize((n) => { __runs++; return n * 2; });
__assert(__m(5) === 10 && __m(5) === 10 && __runs === 1, "The second call with 5 shouldn't run fn again");
__assert(__m(6) === 12 && __runs === 2, "A new argument should run fn");
let __u = 0; const __m2 = memoize(() => { __u++; return undefined; });
__m2("a"); __m2("a");
__assert(__u === 1, "Even a result of undefined should be remembered (use cache.has)");` },
  },
];
