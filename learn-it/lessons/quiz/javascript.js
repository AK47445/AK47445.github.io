// Multiple-choice questions for each JavaScript lesson: [question, [choices], index of the right one, why].
// The correct answer is written first here; the app shuffles choices when showing them.
export default {
  hello: [
    ["What does <code>console.log(\"Hi\")</code> do?", ["Shows Hi in the output", "Opens a popup", "Saves Hi", "Creates a variable called Hi"], 0, "console.log prints to the output (the console)."],
    ["What usually ends a JavaScript statement?", ["A semicolon <code>;</code>", "A colon <code>:</code>", "A period", "A comma"], 0, "Semicolons end statements. JS forgives you if you forget, but it's a good habit."],
    ["Where does JavaScript run?", ["In every web browser, and on servers with Node.js", "Only on Windows", "Only inside Java programs", "Only in Excel"], 0, "It's the language of the web."],
  ],
  variables: [
    ["Which should you use for a value that never gets reassigned?", ["<code>const</code>", "<code>let</code>", "<code>var</code>", "<code>fixed</code>"], 0, "const can't be reassigned. Default to it."],
    ["What does <code>typeof 42</code> give?", ["\"number\"", "\"int\"", "\"integer\"", "42"], 0, "JavaScript has one number type for whole numbers and decimals."],
    ["What happens if you reassign a <code>const</code>?", ["TypeError: Assignment to constant variable", "It quietly changes", "It becomes let", "Nothing"], 0, "Use let when the value needs to change."],
  ],
  strings: [
    ["With <code>name = \"Ayan\"</code>, what is <code>`Hi ${name}`</code>?", ["Hi Ayan", "Hi ${name}", "Hi name", "An error"], 0, "Backtick strings swap ${...} for its value."],
    ["What is <code>\"code\".length</code>?", ["4", "3", "5", "\"code\""], 0, ".length counts characters."],
    ["What does <code>\"JavaScript\".slice(0, 4)</code> give?", ["\"Java\"", "\"Scri\"", "\"JavaS\"", "\"ript\""], 0, "From index 0 up to (not including) 4."],
  ],
  functions: [
    ["What does <code>return</code> do?", ["Hands a value back to whoever called the function", "Prints the value", "Restarts the function", "Ends the program"], 0, "The caller can store or use the returned value."],
    ["How do you call a function named <code>add</code> with 2 and 3?", ["<code>add(2, 3)</code>", "<code>add 2, 3</code>", "<code>call add(2,3)</code>", "<code>add[2, 3]</code>"], 0, "Name, then the arguments in brackets."],
    ["In <code>function add(a, b)</code>, <code>a</code> and <code>b</code> are…", ["Parameters", "Return values", "Global variables", "Strings"], 0, "They're the function's inputs."],
  ],
  conditions: [
    ["Which comparison should you use in JavaScript?", ["<code>===</code>", "<code>==</code>", "<code>=</code>", "<code>=:</code>"], 0, "=== doesn't convert types first, so it avoids surprises."],
    ["What is <code>0 == \"0\"</code>?", ["true", "false", "An error", "undefined"], 0, "Loose == converts types, which is why you should use ===."],
    ["What does <code>&amp;&amp;</code> mean?", ["and (both must be true)", "or", "not", "plus"], 0, "|| is or, ! is not."],
  ],
  arrays: [
    ["What does <code>arr.push(5)</code> do?", ["Adds 5 to the end", "Adds 5 to the start", "Removes 5", "Finds 5"], 0, "push adds to the end; pop removes from the end."],
    ["In <code>[\"a\", \"b\", \"c\"]</code>, what is at index 1?", ["\"b\"", "\"a\"", "\"c\"", "undefined"], 0, "Arrays start at 0."],
    ["Can you push to an array declared with <code>const</code>?", ["Yes, const only stops reassigning the name", "No, it throws an error", "Only once", "Only numbers"], 0, "The contents can change; the variable can't point elsewhere."],
  ],
  loops: [
    ["What does <code>for (const x of arr)</code> do?", ["Runs once for each item in arr", "Counts from 0 to x", "Loops forever", "Only runs on the first item"], 0, "for...of walks through each value."],
    ["In <code>for (let i = 1; i &lt;= 3; i++)</code>, which values does i take?", ["1, 2, 3", "0, 1, 2", "1, 2", "0, 1, 2, 3"], 0, "Starts at 1, keeps going while i ≤ 3."],
    ["What does <code>continue</code> do?", ["Skips to the next round of the loop", "Exits the loop", "Pauses", "Restarts from the first round"], 0, "break exits; continue skips."],
  ],
  objects: [
    ["With <code>user = {name: \"Ayan\"}</code>, how do you read the name?", ["<code>user.name</code>", "<code>user(name)</code>", "<code>user[0]</code>", "<code>name.user</code>"], 0, "Dot access reads a key."],
    ["When do you need bracket access like <code>user[key]</code>?", ["When the key is stored in a variable", "Never", "Only for numbers", "Only to delete"], 0, "user.key would look for a key literally named \"key\"."],
    ["What does <code>Object.entries(obj)</code> give?", ["A list of [key, value] pairs", "Only the keys", "Only the values", "The number of keys"], 0, "Great for looping over an object."],
  ],
  arrows: [
    ["What does <code>(n) =&gt; n * 2</code> do?", ["Returns n times 2", "Logs n twice", "Compares n with 2", "Creates an array"], 0, "A one-expression arrow returns its result automatically."],
    ["What is a callback?", ["A function you pass to other code to call later", "A phone feature", "A loop", "An error"], 0, "e.g. the function you give to addEventListener."],
    ["Can you store a function in a variable?", ["Yes, functions are values", "No", "Only arrow functions", "Only in classes"], 0, "That's what makes callbacks possible."],
  ],
  mapfilter: [
    ["What does <code>[1, 2, 3].map(n =&gt; n * 10)</code> give?", ["[10, 20, 30]", "60", "[1, 2, 3]", "[10]"], 0, "map transforms every item."],
    ["What does <code>filter</code> do?", ["Keeps only items that pass a test", "Changes every item", "Sorts the array", "Adds items"], 0, "Like a strainer."],
    ["What's the <code>0</code> for in <code>arr.reduce((sum, n) =&gt; sum + n, 0)</code>?", ["The starting value of the running total", "The index to start at", "How many to skip", "It's ignored"], 0, "reduce starts the accumulator at 0."],
  ],
  destructuring: [
    ["What does <code>const { name } = user</code> do?", ["Makes a variable name from user.name", "Deletes user.name", "Copies the whole user", "Renames user"], 0, "It pulls the value out into a variable."],
    ["What is <code>{ ...a, ...b }</code>?", ["A new object with a's keys, then b's on top", "a and b compared", "An error", "Only b"], 0, "When keys clash, later ones win."],
    ["How do you swap <code>a</code> and <code>b</code> in one line?", ["<code>[a, b] = [b, a]</code>", "<code>a = b = a</code>", "<code>swap(a, b)</code>", "<code>a, b = b, a</code>"], 0, "Array destructuring makes swaps easy."],
  ],
  classes: [
    ["What runs when you write <code>new BankAccount(\"Ayan\")</code>?", ["The constructor", "Every method", "Nothing", "The getter"], 0, "The constructor sets up the new object."],
    ["What does <code>extends</code> do?", ["Makes a class that inherits from another", "Adds a method", "Makes the class bigger", "Imports a file"], 0, "The child gets everything from the parent."],
    ["What does <code>super(...)</code> call?", ["The parent class's constructor", "A global function", "The next method", "The getter"], 0, "Use it inside the child's constructor."],
  ],
  errors: [
    ["How do you raise your own error?", ["<code>throw new Error(\"msg\")</code>", "<code>error(\"msg\")</code>", "<code>raise Error</code>", "<code>console.error</code> only"], 0, "throw stops the code and hands the error up."],
    ["Where does a thrown error get handled?", ["In a <code>catch</code> block", "In <code>finally</code> only", "It can't be handled", "In the constructor"], 0, "try { ... } catch (err) { ... }"],
    ["What kind of error fits \"port 70000 is too big\"?", ["RangeError", "SyntaxError", "ReferenceError", "JSONError"], 0, "RangeError means a value is outside the allowed range."],
  ],
  closures: [
    ["What is a closure?", ["A function that remembers variables from where it was created", "A way to close the browser", "The end of a loop", "A private class"], 0, "It carries its surrounding variables with it."],
    ["Why are closures useful?", ["They keep data private", "They make code shorter", "They're required for loops", "They run faster"], 0, "Nothing outside can touch the remembered variable."],
    ["If <code>makeCounter()</code> is called twice, the two counters…", ["Each keep their own count", "Share one count", "Throw an error", "Both start at 1"], 0, "Each call creates a fresh scope."],
  ],
  json: [
    ["What does <code>JSON.parse(text)</code> do?", ["Turns JSON text into a real object", "Turns an object into text", "Downloads JSON", "Checks spelling"], 0, "parse: text → object. stringify: object → text."],
    ["Which is valid JSON?", ["<code>{\"name\": \"Ayan\"}</code>", "<code>{name: 'Ayan'}</code>", "<code>{name: Ayan}</code>", "<code>(name = Ayan)</code>"], 0, "JSON needs double quotes around keys and strings."],
    ["What happens with <code>JSON.parse(\"not json\")</code>?", ["It throws an error", "It returns null", "It returns the text", "It returns {}"], 0, "Wrap untrusted input in try/catch."],
  ],
  async: [
    ["What is a Promise?", ["An IOU for a value that arrives later", "A guaranteed fast function", "A type of loop", "A variable that can't change"], 0, "Like an order ticket at a restaurant."],
    ["What does <code>await</code> do?", ["Pauses the async function until the promise finishes", "Waits exactly 1 second", "Cancels a promise", "Runs code in parallel"], 0, "It only works inside async functions."],
    ["Why use <code>Promise.all</code>?", ["To run several things at once and wait for all of them", "To run them one by one", "To cancel all promises", "To catch errors"], 0, "Three 100ms calls finish in about 100ms instead of 300."],
  ],
  regex: [
    ["What do <code>^</code> and <code>$</code> mean in a pattern?", ["Start and end of the text", "Any letter", "Repeat", "Optional"], 0, "They make the whole string match, not just part."],
    ["What does the <code>g</code> flag do?", ["Finds all matches, not just the first", "Ignores capitals", "Makes it global variable", "Groups the matches"], 0, "i ignores case; g finds all."],
    ["Why isn't \"999.1.1.1\" a valid IP even if it matches <code>\\d{1,3}</code>?", ["Each part must be 255 or less", "IPs can't start with 9", "It has too many dots", "Regex can't match numbers"], 0, "Regex checks the shape; you still need logic for the range."],
  ],
  mergesort: [
    ["What's the base case for merge sort?", ["A list of 0 or 1 items is already sorted", "A list of 10 items", "When the list is empty only", "There is none"], 0, "That's where the splitting stops."],
    ["How does merging two sorted lists work?", ["Repeatedly take the smaller front item", "Join them and sort again", "Take turns item by item", "Pick randomly"], 0, "Both lists are sorted, so the smallest is always at a front."],
    ["What's merge sort's big-O?", ["O(n log n)", "O(n²)", "O(n)", "O(1)"], 0, "log n levels of splitting, O(n) work each."],
  ],
  emitter: [
    ["In an event emitter, what does <code>on(event, fn)</code> do?", ["Subscribes fn to that event", "Fires the event", "Removes the event", "Turns the emitter on"], 0, "emit fires it; off unsubscribes."],
    ["Why copy the listener list before looping in <code>emit</code>?", ["So a listener removing itself doesn't make you skip one", "To make it faster", "Because arrays can't be looped", "To sort them"], 0, "Changing an array while looping over it skips items."],
    ["What's a <code>Map</code> good for here?", ["Storing event name → list of listeners", "Drawing maps", "Sorting events", "Only numbers"], 0, "Any value can be a key, with get/set/has/delete."],
  ],
};
