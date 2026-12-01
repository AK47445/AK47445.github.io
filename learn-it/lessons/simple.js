// "In plain English" for every lesson: an everyday explanation (idea) and the task broken into baby steps.
// Written for someone who has never coded. Keyed by "track/lessonId".
export default {
  /* ================= PYTHON ================= */
  "python/print": {
    idea: `A program is a list of instructions the computer follows from top to bottom. <code>print()</code> is the instruction for "show this on the screen". Whatever you put inside the brackets appears in the output box.`,
    steps: [`Type <code>print("Hello, Learn IT!")</code> on the first line. The quotes tell Python it's text.`, `On the next line, type <code>print("I am learning Python")</code>.`, `Press <b>Run</b> to see it, then <b>Check my answer</b>.`],
  },
  "python/variables": {
    idea: `A <b>variable</b> is a labeled box that holds something. You pick the label (the name), and <code>=</code> puts a value in the box. Later you can use the name instead of retyping the value.`,
    steps: [`Write <code>city = "Dallas"</code>. Text needs quotes.`, `Write <code>year = 2027</code>. Numbers do <b>not</b> get quotes.`, `Print each one: <code>print(city)</code> and then <code>print(year)</code>.`],
  },
  "python/math": {
    idea: `Python works like a calculator. <code>+ - * /</code> are add, subtract, multiply and divide. <code>%</code> gives the <b>leftover</b> after dividing: 7 cookies shared by 2 people leaves 1, so <code>7 % 2</code> is 1.`,
    steps: [`Make the monthly payment: <code>monthly = price / months</code>.`, `Show it: <code>print(monthly)</code>.`, `Show the leftover of 1200 divided by 7: <code>print(price % 7)</code>.`],
  },
  "python/strings": {
    idea: `A <b>string</b> is just text. An <b>f-string</b> is a fill-in-the-blanks sentence: put an <code>f</code> before the quotes, then put a variable name inside <code>{ }</code> and Python drops its value in.`,
    steps: [`Write <code>print(f"{name} scored {score} points")</code>. The <code>f</code> goes right before the first quote.`, `On the next line, print the name in capitals: <code>print(name.upper())</code>.`],
  },
  "python/if": {
    idea: `<code>if</code> lets your program make a choice, like "if it's raining, take an umbrella". Python checks the first question; if the answer is no, it checks the <code>elif</code> (else-if); if everything is no, it does the <code>else</code> part.`,
    steps: [`Start with <code>if len(password) &gt;= 12:</code>. <code>len()</code> counts the characters.`, `On the next line, indent 4 spaces and write <code>print("strong")</code>.`, `Add <code>elif len(password) &gt;= 8:</code> with <code>print("okay")</code> indented under it.`, `Finish with <code>else:</code> and <code>print("weak")</code> indented.`],
  },
  "python/lists": {
    idea: `A <b>list</b> is like a shopping list: many items in order, inside square brackets. Python counts positions starting at <b>0</b>, so the first item is <code>tools[0]</code>.`,
    steps: [`Add to the end with <code>tools.append("Wireshark")</code>.`, `Replace the first item with <code>tools[0] = "Metasploit"</code>.`, `Print the list: <code>print(tools)</code>.`, `Print how many items it has: <code>print(len(tools))</code>.`],
  },
  "python/for": {
    idea: `A <b>for loop</b> repeats the same steps for each item, like "for each plate in the sink, wash it". <code>range(1, 21)</code> gives you the numbers 1 to 20 one at a time (the last number, 21, is not included).`,
    steps: [`Make a running total that starts at zero: <code>total = 0</code>.`, `Loop over the numbers: <code>for n in range(1, 21):</code>.`, `Inside the loop (indented), check if it's even: <code>if n % 2 == 0:</code>, and if so add it: <code>total += n</code>.`, `After the loop (not indented), <code>print(total)</code>.`],
  },
  "python/while": {
    idea: `A <b>while loop</b> keeps repeating as long as something is true, like "while the water isn't boiling, keep waiting". Make sure something changes each time, or it will loop forever.`,
    steps: [`Start a counter: <code>years = 0</code>.`, `Write <code>while savings &lt; 200:</code>.`, `Inside (indented): grow the money with <code>savings = savings * 1.1</code> and count the year with <code>years += 1</code>.`, `After the loop, <code>print(years)</code>.`],
  },
  "python/functions": {
    idea: `A <b>function</b> is a mini-machine you build once and use many times. You give it something (the input), it does its job, and <code>return</code> hands the result back, like a vending machine giving you a snack.`,
    steps: [`Start the machine: <code>def to_fahrenheit(c):</code>.`, `Inside (indented), hand back the answer: <code>return c * 9 / 5 + 32</code>.`, `Use it: <code>print(to_fahrenheit(100))</code>.`],
  },
  "python/dicts": {
    idea: `A <b>dictionary</b> is like a real dictionary or a contacts list: you look things up by a word (the <b>key</b>) instead of by position. <code>{"ssh": 22}</code> means the key "ssh" holds the value 22.`,
    steps: [`Inside your function, start an empty dictionary: <code>counts = {}</code>.`, `Loop over each word: <code>for word in text.split():</code>.`, `Add one to that word's count: <code>counts[word] = counts.get(word, 0) + 1</code>. <code>.get(word, 0)</code> means "its count so far, or 0 if new".`, `After the loop, <code>return counts</code>.`],
  },
  "python/comprehensions": {
    idea: `A <b>list comprehension</b> is a shortcut that builds a new list in one line. Read it like a sentence: "give me <i>this</i> for each item in the list, if it passes <i>this test</i>".`,
    steps: [`The shape is <code>[what_to_keep for e in emails if test]</code>.`, `What to keep: <code>e.lower()</code>. The test: <code>e.lower().endswith("@psu.edu")</code>.`, `Save it as <code>psu = [...]</code> and <code>print(psu)</code>.`],
  },
  "python/errors": {
    idea: `Sometimes code crashes, like dividing by zero. <code>try</code> / <code>except</code> is a safety net: "try this, and if that specific problem happens, do this instead of crashing".`,
    steps: [`Inside the function, write <code>try:</code> and indented under it <code>return a / b</code>.`, `Then <code>except ZeroDivisionError:</code> and indented under it <code>return None</code>.`],
  },
  "python/classes": {
    idea: `A <b>class</b> is a blueprint, like a cookie cutter. Each <b>object</b> you make from it is a cookie with its own data. <code>self</code> means "this particular object", so <code>self.balance</code> is this account's balance.`,
    steps: [`In <code>__init__</code>, save the owner and start the balance: <code>self.owner = owner</code> and <code>self.balance = 0</code>.`, `Add a method <code>def deposit(self, amount):</code> that does <code>self.balance += amount</code>.`, `Add <code>def withdraw(self, amount):</code> and first check <code>if amount &gt; self.balance: return False</code>.`, `Otherwise subtract it and <code>return True</code>.`],
  },
  "python/recursion": {
    idea: `<b>Recursion</b> is a function that calls itself on a smaller version of the same problem, like Russian nesting dolls. It needs a "stop" case (the smallest doll) or it never ends.`,
    steps: [`Stop case: <code>if n &lt; 2: return n</code> (this covers fib(0) = 0 and fib(1) = 1).`, `Otherwise: <code>return fib(n - 1) + fib(n - 2)</code>.`, `Then <code>print(fib(10))</code>. It should be 55.`],
  },
  "python/sets": {
    idea: `A <b>set</b> is a bag where duplicates disappear automatically. That makes it great for questions like "which visitors came both days?" A <b>tuple</b> is a list that can't be changed.`,
    steps: [`Turn each list into a set: <code>set(monday)</code> and <code>set(tuesday)</code>.`, `In both days: <code>both = set(monday) &amp; set(tuesday)</code>.`, `Monday but not Tuesday: <code>only_monday = set(monday) - set(tuesday)</code>.`, `Print <code>len(both)</code>, then <code>sorted(only_monday)</code>.`],
  },
  "python/sorting": {
    idea: `<code>sorted()</code> puts things in order. <code>key=</code> tells it <i>what to look at</i> when ordering, like sorting people by height instead of by name. A <b>lambda</b> is a tiny one-line function for that.`,
    steps: [`Each student looks like <code>("Maya", 3.9, 3)</code>, so <code>s[1]</code> is the GPA and <code>s[0]</code> is the name.`, `A minus sign makes the biggest GPA come first: <code>-s[1]</code>.`, `Write <code>ranked = sorted(students, key=lambda s: (-s[1], s[0]))</code>.`],
  },
  "python/files": {
    idea: `Programs can read files just like you open a document. <code>with open("name") as f:</code> opens it and closes it for you when you're done. You can go through it one line at a time.`,
    steps: [`Start a counter: <code>failed = 0</code>.`, `Open the file: <code>with open("access.log") as f:</code>.`, `Loop the lines (indented): <code>for line in f:</code> and if <code>"FAILED" in line</code>, add 1 to failed.`, `Finally print: <code>print(f"failed logins: {failed}")</code>.`],
  },
  "python/generators": {
    idea: `A <b>generator</b> hands you values one at a time, only when you ask, like a ticket machine giving the next number. <code>yield</code> means "give this value out, then pause here until asked again".`,
    steps: [`In <code>countdown</code>: <code>while n &gt; 0:</code> then <code>yield n</code> and <code>n -= 1</code>.`, `In <code>evens</code>: start <code>n = 0</code>, then <code>while True:</code>, <code>yield n</code> and <code>n += 2</code>.`, `It's fine that <code>evens</code> loops forever, because it pauses at every <code>yield</code>.`],
  },
  "python/decorators": {
    idea: `A <b>decorator</b> is like gift wrap for a function: it wraps the function in extra behavior without changing what's inside. Here the wrap secretly counts how many times the function gets used.`,
    steps: [`Inside <code>count_calls</code>, make an inner function: <code>def wrapper(*args, **kwargs):</code>.`, `In the wrapper: add one (<code>wrapper.calls += 1</code>), then <code>return func(*args, **kwargs)</code>.`, `After the wrapper (back one indent): <code>wrapper.calls = 0</code> and <code>return wrapper</code>.`],
  },
  "python/regex": {
    idea: `A <b>regex</b> is a search pattern, like a super-powered Ctrl+F. <code>\\d+</code> means "one or more digits". Putting part of the pattern in brackets <code>( )</code> means "give me just this part".`,
    steps: [`The IP pattern is four groups of digits with dots: <code>\\d+\\.\\d+\\.\\d+\\.\\d+</code>.`, `Only grab IPs on Failed lines: <code>re.findall(r"Failed password for \\w+ from (PATTERN)", log)</code>.`, `Find the most common: <code>max(set(failed_ips), key=failed_ips.count)</code> and print it.`],
  },
  "python/binarysearch": {
    idea: `Think of finding a word in a paper dictionary: you open the middle, see if your word comes before or after, and throw away half the book each time. That's <b>binary search</b>. It only works if the list is already sorted.`,
    steps: [`Keep two bookmarks: <code>low, high = 0, len(items) - 1</code>.`, `Loop <code>while low &lt;= high:</code> and look at the middle: <code>mid = (low + high) // 2</code>.`, `If <code>items[mid] == target</code>, return <code>mid</code>. If it's too small, move <code>low = mid + 1</code>; if too big, <code>high = mid - 1</code>.`, `If the loop ends, <code>return -1</code> (not found).`],
  },
  "python/memo": {
    idea: `The slow version solves the same small problems again and again. <b>Memoization</b> is writing answers on a sticky note the first time, so next time you just read the note instead of re-doing the work.`,
    steps: [`At the top: <code>from functools import lru_cache</code>.`, `Right above <code>def ways(n):</code>, add the line <code>@lru_cache(maxsize=None)</code>.`, `Print <code>ways(80)</code>. It should now be instant.`],
  },

  /* ================= JAVASCRIPT ================= */
  "javascript/hello": {
    idea: `JavaScript is the language that makes websites do things. <code>console.log()</code> is how you say "show this in the output". Text goes inside quotes.`,
    steps: [`Type <code>console.log("Hello, Learn IT!");</code>`, `On the next line: <code>console.log("I am learning JavaScript");</code>`, `Press <b>Run</b>, then <b>Check my answer</b>.`],
  },
  "javascript/variables": {
    idea: `A <b>variable</b> is a labeled box for a value. Use <code>const</code> for a box you'll never swap out, and <code>let</code> for a box whose value will change.`,
    steps: [`<code>const school = "Penn State";</code> (text in quotes).`, `<code>let credits = 15;</code> (a number, no quotes).`, `Add 3: <code>credits += 3;</code>`, `Log each one on its own line with <code>console.log(...)</code>.`],
  },
  "javascript/strings": {
    idea: `Text in backticks <code>\`like this\`</code> is a fill-in-the-blanks sentence: anything inside <code>\${ }</code> gets swapped for its value. <code>.length</code> counts the characters.`,
    steps: [`Capitalize a word: first letter in caps plus the rest, <code>first[0].toUpperCase() + first.slice(1)</code>.`, `Do the same for <code>last</code>, and join them with a space into <code>fullName</code>.`, `Log <code>\`\${fullName} has \${fullName.length} characters\`</code>.`],
  },
  "javascript/functions": {
    idea: `A <b>function</b> is a reusable recipe. You give it ingredients (inputs), it follows the steps, and <code>return</code> hands back the finished dish.`,
    steps: [`Inside the curly braces write <code>return c * 9 / 5 + 32;</code>`, `Below the function, use it: <code>console.log(fahrenheit(100));</code>`],
  },
  "javascript/conditions": {
    idea: `<code>if</code> is a decision: "if this is true, do that". Checks run top to bottom and the first one that's true wins, so put the biggest score first.`,
    steps: [`<code>if (score &gt;= 90) return "A";</code>`, `Then the same for 80 → "B" and 70 → "C".`, `Last line: <code>return "F";</code> for everything else.`],
  },
  "javascript/arrays": {
    idea: `An <b>array</b> is a list in square brackets. Positions start at 0. <code>push</code> adds to the end; <code>splice</code> cuts items out.`,
    steps: [`Add both numbers: <code>ports.push(443, 3389);</code>`, `Find where 80 is with <code>ports.indexOf(80)</code>, then cut 1 item there: <code>ports.splice(ports.indexOf(80), 1);</code>`, `Log <code>ports</code>, then <code>ports.length</code>.`],
  },
  "javascript/loops": {
    idea: `A <b>loop</b> repeats code. <code>for (let i = 1; i &lt;= 15; i++)</code> means "start at 1, keep going while i is 15 or less, add 1 each time". <code>%</code> gives the leftover after dividing, so <code>i % 3 === 0</code> means "i divides evenly by 3".`,
    steps: [`Inside the loop, first check both: <code>if (i % 15 === 0) console.log("FizzBuzz");</code>`, `Then <code>else if (i % 3 === 0)</code> → "Fizz", and <code>else if (i % 5 === 0)</code> → "Buzz".`, `Finally <code>else console.log(i);</code>`],
  },
  "javascript/objects": {
    idea: `An <b>object</b> is like a profile card: labels with values, e.g. name: "Ayan". You read or change a value with a dot: <code>user.role</code>.`,
    steps: [`Change the role: <code>user.role = "consultant";</code>`, `Add an email: <code>user.email = "you@example.com";</code>`, `Loop and log: <code>for (const [key, value] of Object.entries(user)) console.log(\`\${key}: \${value}\`);</code>`],
  },
  "javascript/arrows": {
    idea: `An <b>arrow function</b> is a short way to write a function: <code>(n) =&gt; n * 2</code> means "take n, give back n times 2". You can pass functions around like any other value.`,
    steps: [`Replace <code>null</code> with <code>(n) =&gt; n * 2</code>.`, `Inside <code>applyTwice</code>: run fn, then run fn again on that result: <code>return fn(fn(x));</code>`],
  },
  "javascript/mapfilter": {
    idea: `<code>filter</code> keeps only the items that pass a test (like a strainer). <code>map</code> changes every item into something else. <code>reduce</code> squashes the whole list into one value, like adding up a receipt.`,
    steps: [`Keep big orders: <code>orders.filter((o) =&gt; o.price * o.qty &gt;= 50)</code>.`, `Turn them into names: add <code>.map((o) =&gt; o.item)</code> on the end.`, `Total: <code>orders.reduce((sum, o) =&gt; sum + o.price * o.qty, 0)</code>.`],
  },
  "javascript/destructuring": {
    idea: `<code>...</code> (spread) pours everything from one object into a new one, like copying a recipe card and then crossing out a few lines. Later values replace earlier ones.`,
    steps: [`In the function: <code>return { ...defaults, ...overrides };</code>`, `Swap with one line: <code>[a, b] = [b, a];</code>`],
  },
  "javascript/classes": {
    idea: `A <b>class</b> is a blueprint (cookie cutter); each <code>new BankAccount("Ayan")</code> is one cookie. <code>this</code> means "this specific account". <code>extends</code> makes a new blueprint that starts with everything from the old one.`,
    steps: [`Add <code>constructor(owner) { this.owner = owner; this.balance = 0; }</code>.`, `Add <code>deposit(amount)</code> that adds to <code>this.balance</code>.`, `Add <code>withdraw(amount)</code>: if not enough money, <code>return false</code>; otherwise subtract and <code>return true</code>.`, `Add <code>get summary()</code> returning <code>\`\${this.owner}: $\${this.balance}\`</code>, and give SavingsAccount an <code>addInterest(rate)</code> method.`],
  },
  "javascript/errors": {
    idea: `<code>throw</code> is how code raises its hand and says "something's wrong!". <code>try</code>/<code>catch</code> is the teacher catching that hand-raise so the program doesn't crash.`,
    steps: [`Turn the text into a number: <code>const n = Number(text);</code>`, `If it isn't a whole number: <code>throw new Error(\`not a number: \${text}\`)</code>.`, `If it's below 1 or above 65535: <code>throw new RangeError(\`out of range: \${text}\`)</code>.`, `Otherwise <code>return n;</code>`],
  },
  "javascript/closures": {
    idea: `A function made inside another function remembers the variables around it, like a backpack it carries. That's a <b>closure</b>. Nobody else can open the backpack, so the data stays private.`,
    steps: [`In <code>makeCounter</code>: <code>let count = 0;</code>`, `Return an object with three small functions that use <code>count</code>: increment, reset, current.`, `In <code>once</code>: keep <code>let done = false, result;</code> and return a function that only runs <code>fn</code> when <code>done</code> is false.`],
  },
  "javascript/json": {
    idea: `<b>JSON</b> is how websites send data to each other: it's text that looks like an object. <code>JSON.parse</code> turns the text into a real object you can use; <code>JSON.stringify</code> turns it back into text.`,
    steps: [`<code>const data = JSON.parse(response);</code>`, `Keep active users and grab emails: <code>data.users.filter((u) =&gt; u.active).map((u) =&gt; u.email).sort()</code>.`, `Turn that into text: <code>JSON.stringify(...)</code> and save it as <code>activeJson</code>.`],
  },
  "javascript/async": {
    idea: `Some things take time, like ordering food. A <b>Promise</b> is your order ticket. <code>await</code> means "wait here until the order is ready". <code>Promise.all</code> places all the orders at once instead of one after another.`,
    steps: [`Start every fetch at once: <code>ids.map((id) =&gt; fetchUser(id))</code>.`, `Wait for all of them: <code>const users = await Promise.all(...)</code>.`, `Return just the names: <code>return users.map((u) =&gt; u.name);</code>`],
  },
  "javascript/regex": {
    idea: `A <b>regex</b> is a pattern for checking text, like a stencil. <code>^</code> means "start", <code>$</code> means "end", <code>\\d</code> is a digit and <code>{1,3}</code> means "1 to 3 of them".`,
    steps: [`Match the shape: <code>/^(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})$/.exec(str)</code>. If no match, return false.`, `Check each of the 4 parts is 255 or less and doesn't start with 0 (unless it is just "0").`, `For emails: <code>text.match(/[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+/g) || []</code>.`],
  },
  "javascript/mergesort": {
    idea: `To sort a big messy pile of cards: split it in half, sort each half (by splitting again and again), then <b>merge</b> the two sorted piles by always taking the smaller top card. That's merge sort.`,
    steps: [`Copy the <code>merge</code> helper from the lesson into your code.`, `In mergeSort, stop early for tiny lists: <code>if (arr.length &lt;= 1) return arr.slice();</code>`, `Find the middle: <code>const mid = Math.floor(arr.length / 2);</code>`, `<code>return merge(mergeSort(arr.slice(0, mid)), mergeSort(arr.slice(mid)));</code>`],
  },
  "javascript/emitter": {
    idea: `An <b>event emitter</b> is like a group chat: people subscribe to a topic with <code>on</code>, and when someone posts (<code>emit</code>), everyone subscribed gets the message.`,
    steps: [`<code>on</code>: if there's no list for the event yet, create one; push the function; return <code>() =&gt; this.off(event, fn)</code>.`, `<code>off</code>: find the function in the list and remove it with <code>splice</code>.`, `<code>emit</code>: copy the list, call each function with the arguments, and return how many there were.`, `<code>once</code>: subscribe a wrapper that removes itself first, then calls <code>fn</code>.`],
  },

  /* ================= JAVA ================= */
  "java/hello": {
    idea: `Java is stricter than Python: every program lives inside a <b>class</b>, and starts running at <code>main</code>. <code>System.out.println()</code> shows a line of text. Every instruction ends with a semicolon <code>;</code>.`,
    steps: [`Inside <code>main</code>, type <code>System.out.println("Hello, Learn IT!");</code>`, `Next line: <code>System.out.println("Java is running in my browser");</code>`, `Press <b>Run</b>. The first time takes a little while to start.`],
  },
  "java/types": {
    idea: `In Java you must say what <b>type</b> of thing goes in each box: <code>int</code> for whole numbers, <code>String</code> for text. Glue text and values together with <code>+</code>.`,
    steps: [`<code>int credits = 120;</code>`, `<code>String major = "Cybersecurity";</code>`, `<code>System.out.println(major + " needs " + credits + " credits");</code> Watch the spaces inside the quotes.`],
  },
  "java/operators": {
    idea: `When you divide two whole numbers, Java throws away the decimal part: <code>17 / 5</code> is 3. <code>%</code> gives the leftover (2). To get the exact answer, turn one number into a decimal (<code>double</code>) first.`,
    steps: [`Slices each: <code>System.out.println(17 / 5);</code>`, `Leftover: <code>System.out.println(17 % 5);</code>`, `Exact share: <code>System.out.println((double) 17 / 5);</code>`],
  },
  "java/strings": {
    idea: `Text in Java is a <b>String</b>, and it has built-in tools. <code>toLowerCase()</code> makes it all small letters. <code>indexOf("@")</code> tells you <i>where</i> the @ is, and <code>substring(0, n)</code> cuts out the part before that spot.`,
    steps: [`<code>System.out.println(email.toLowerCase());</code>`, `Find the @: <code>int at = email.indexOf("@");</code>`, `Print what's before it: <code>System.out.println(email.substring(0, at));</code>`],
  },
  "java/conditions": {
    idea: `<code>if</code> / <code>else if</code> / <code>else</code> picks one path based on questions, top to bottom. <code>&amp;&amp;</code> means "and", so <code>code &gt;= 200 &amp;&amp; code &lt;= 299</code> means "between 200 and 299".`,
    steps: [`<code>if (code &gt;= 200 &amp;&amp; code &lt;= 299)</code> print "success".`, `<code>else if</code> 300–399 → "redirect", <code>else if</code> 400–499 → "client error".`, `<code>else</code> → "server error".`],
  },
  "java/loops": {
    idea: `A <code>for</code> loop counts for you: <code>for (int i = 1; i &lt;= 15; i++)</code> means "start at 1, keep going up to 15, add 1 each time". <code>%</code> gives the remainder, so <code>i % 3 == 0</code> means "divides evenly by 3".`,
    steps: [`Write the loop line above.`, `Inside, check 15 first (both 3 and 5) → "FizzBuzz", then 3 → "Fizz", then 5 → "Buzz".`, `Otherwise print the number <code>i</code>.`],
  },
  "java/arrays": {
    idea: `An <b>array</b> is a row of boxes holding values of the same type. To find the biggest, walk along the row remembering the biggest you've seen so far, like checking every kid's height in a line.`,
    steps: [`Start both with the first value: <code>int max = temps[0], min = temps[0];</code>`, `Loop over every <code>t</code> in temps: if <code>t &gt; max</code> set <code>max = t</code>; if <code>t &lt; min</code> set <code>min = t</code>.`, `Print <code>"max: " + max</code> and then <code>"min: " + min</code>.`],
  },
  "java/methods": {
    idea: `A <b>method</b> is Java's word for a function: a named set of steps you can reuse. A prime number can only be divided evenly by 1 and itself (2, 3, 5, 7…).`,
    steps: [`In <code>isPrime</code>: if <code>n &lt; 2</code>, return false.`, `Loop <code>i</code> from 2 while <code>i * i &lt;= n</code>; if <code>n % i == 0</code>, return false.`, `After the loop, return true.`, `In main, loop 1 to 30 and print each prime followed by a space.`],
  },
  "java/classes": {
    idea: `A <b>class</b> is a blueprint and each object is one thing built from it, like a form you fill out for each student. The <b>constructor</b> fills in the form when the object is created.`,
    steps: [`In the constructor, save the inputs: <code>this.name = name;</code> and <code>this.grades = grades;</code>`, `In <code>average()</code>: add up the grades in a loop.`, `Return the sum divided by how many there are, as a <code>double</code>.`],
  },
  "java/inheritance": {
    idea: `<b>Inheritance</b> means a new class starts with everything from a parent class, like a child inheriting family traits. A Circle <i>is a</i> Shape. <b>Override</b> means the child replaces a parent's method with its own version.`,
    steps: [`Write <code>class Circle extends Shape</code> and store the radius.`, `Add <code>double area()</code> returning <code>Math.PI * r * r</code>.`, `Do the same for Rectangle with <code>w * h</code>.`],
  },
  "java/collections": {
    idea: `A <b>Map</b> stores pairs, like a scoreboard: each word has a count next to it. <code>getOrDefault(w, 0)</code> means "the count so far, or 0 if this word is new".`,
    steps: [`Loop over each word: <code>for (String w : sentence.split(" "))</code>.`, `Add one to its count: <code>counts.put(w, counts.getOrDefault(w, 0) + 1);</code>`, `The print line is already there.`],
  },
  "java/exceptions": {
    idea: `An <b>exception</b> is Java shouting "something went wrong!". <code>try</code>/<code>catch</code> catches the shout. <code>throw</code> lets <i>you</i> shout when the input is bad.`,
    steps: [`Try to turn text into a number with <code>Integer.parseInt(s)</code>, inside <code>try</code>.`, `In <code>catch (NumberFormatException e)</code>, <code>throw new IllegalArgumentException("bad port: " + s);</code>`, `Then if the number is below 1 or above 65535, throw the same thing.`, `Otherwise return the number.`],
  },
  "java/interfaces": {
    idea: `An <b>interface</b> is a promise, like a job description: "anything called a Shape must be able to tell me its area". Each class that <code>implements</code> it fills in how.`,
    steps: [`<code>interface Shape { double area(); }</code>`, `<code>class Circle implements Shape</code>: save the radius, and <code>public double area()</code> returns <code>Math.PI * r * r</code>.`, `<code>class Rect implements Shape</code>: save width and height, and return <code>w * h</code>.`],
  },
  "java/stringbuilder": {
    idea: `A palindrome reads the same backwards ("racecar"). <b>StringBuilder</b> is text you can change and flip. First keep only the letters and numbers, then compare it with its reverse.`,
    steps: [`Make a builder: <code>StringBuilder clean = new StringBuilder();</code>`, `Loop each character; if <code>Character.isLetterOrDigit(c)</code>, append it in lowercase.`, `Save <code>String forward = clean.toString();</code> then compare: <code>forward.equals(clean.reverse().toString())</code>.`],
  },
  "java/generics": {
    idea: `<b>Generics</b> are like a labeled storage box that works for anything: a Box of Doubles, a Box of Strings. The <code>T</code> is a stand-in for "whatever type you choose".`,
    steps: [`In Box: <code>private final T value;</code>, a constructor that saves it, <code>T get()</code>, and <code>toString()</code> returning <code>"Box[" + value + "]"</code>.`, `For maxOf: if the list is empty, throw. Start <code>T best = list.get(0);</code>`, `Loop the list; if <code>x.compareTo(best) &gt; 0</code>, set <code>best = x</code>. Return best.`],
  },
  "java/streams": {
    idea: `A <b>stream</b> is an assembly line for a list: items go in, get filtered out, changed, sorted, and packed at the end. The little <code>s -&gt; ...</code> bits (lambdas) are the instructions at each station.`,
    steps: [`Start with <code>students.stream()</code>.`, `Keep GPA ≥ 3.5: <code>.filter(s -&gt; s.gpa &gt;= 3.5)</code>.`, `Sort high to low, take names, join: <code>.sorted(Comparator.comparingDouble((Student s) -&gt; s.gpa).reversed()).map(s -&gt; s.name).collect(Collectors.joining(", "))</code>.`, `Average: <code>students.stream().mapToDouble(s -&gt; s.gpa).average().orElse(0)</code>.`],
  },
  "java/stack": {
    idea: `A <b>stack</b> is a pile of plates: you can only add or take from the top. Brackets are balanced if every closing bracket matches the most recent opening one, exactly like taking the top plate.`,
    steps: [`<code>push</code>: <code>top = new Node(c, top);</code> <code>pop</code>: save <code>top.value</code>, move <code>top = top.next</code>, return it.`, `<code>peek</code> returns <code>top.value</code>; <code>isEmpty</code> returns <code>top == null</code>.`, `In balanced: push every opener. For a closer, if the stack is empty or the popped opener doesn't match, return false.`, `At the end, return <code>st.isEmpty()</code>.`],
  },
  "java/twosum": {
    idea: `Checking every pair of numbers is slow. Instead, walk through once and keep a notebook (a HashMap) of numbers you've seen. For each number, ask "have I already seen the number that would complete the target?"`,
    steps: [`Make the notebook: <code>Map&lt;Integer, Integer&gt; seen = new HashMap&lt;&gt;();</code>`, `Loop with index i; work out <code>int need = target - nums[i];</code>`, `If <code>seen.containsKey(need)</code>, return <code>new int[]{seen.get(need), i}</code>.`, `Otherwise write it down: <code>seen.put(nums[i], i);</code> After the loop, return null.`],
  },

  /* ================= HTML & CSS ================= */
  "web/tags": {
    idea: `HTML is how you tell the browser what each piece of a page <i>is</i>. You wrap content in <b>tags</b>: <code>&lt;h1&gt;</code> starts a big heading and <code>&lt;/h1&gt;</code> (with a slash) ends it.`,
    steps: [`Type <code>&lt;h1&gt;Hi, I'm learning HTML&lt;/h1&gt;</code>`, `Under it: <code>&lt;p&gt;</code> + a sentence about you + <code>&lt;/p&gt;</code>.`, `Press Run to see your page on the right.`],
  },
  "web/text": {
    idea: `Headings work like a book's title and chapter names: <code>&lt;h1&gt;</code> is the title, <code>&lt;h2&gt;</code> are sections. <code>&lt;strong&gt;</code> makes words bold and important.`,
    steps: [`Add one <code>&lt;h1&gt;</code> title.`, `Add two <code>&lt;h2&gt;</code> section headings.`, `Add a <code>&lt;p&gt;</code> paragraph with <code>&lt;strong&gt;some words&lt;/strong&gt;</code> inside it.`],
  },
  "web/links": {
    idea: `A link is a door to another page: <code>&lt;a href="address"&gt;words to click&lt;/a&gt;</code>. An image uses <code>&lt;img src="address" alt="description"&gt;</code>. The <code>alt</code> describes the picture for people who can't see it.`,
    steps: [`<code>&lt;a href="https://www.psu.edu" target="_blank"&gt;Penn State&lt;/a&gt;</code> (target="_blank" opens a new tab).`, `<code>&lt;img src="https://picsum.photos/300" alt="A random photo"&gt;</code>`],
  },
  "web/lists": {
    idea: `<code>&lt;ol&gt;</code> is a numbered list (for steps in order). <code>&lt;ul&gt;</code> is a bullet list (order doesn't matter). Each item inside goes in an <code>&lt;li&gt;</code>.`,
    steps: [`Make an <code>&lt;ol&gt;</code> with 3 <code>&lt;li&gt;</code> steps for a strong password.`, `Make a <code>&lt;ul&gt;</code> with 2 <code>&lt;li&gt;</code> things you should never share.`],
  },
  "web/tables": {
    idea: `A table is a grid like a spreadsheet. <code>&lt;tr&gt;</code> is one row. <code>&lt;th&gt;</code> is a heading cell, and <code>&lt;td&gt;</code> is a normal cell.`,
    steps: [`Start <code>&lt;table&gt;</code>.`, `First row: <code>&lt;tr&gt;&lt;th&gt;Language&lt;/th&gt;&lt;th&gt;Used for&lt;/th&gt;&lt;/tr&gt;</code>.`, `Add 3 more rows using <code>&lt;td&gt;</code> cells, then close with <code>&lt;/table&gt;</code>.`],
  },
  "web/forms": {
    idea: `A form is a set of boxes people type into. Each <code>&lt;input&gt;</code> gets a <code>&lt;label&gt;</code> that says what it's for. <code>required</code> means "can't be empty".`,
    steps: [`<code>&lt;form&gt;</code> to start.`, `<code>&lt;label for="email"&gt;Email&lt;/label&gt;</code> and <code>&lt;input id="email" type="email" required&gt;</code>.`, `Same for password with <code>type="password" minlength="8"</code>.`, `A <code>&lt;button type="submit"&gt;Sign up&lt;/button&gt;</code>, then <code>&lt;/form&gt;</code>.`],
  },
  "web/css": {
    idea: `HTML is the skeleton; <b>CSS</b> is the clothes. A CSS rule says "find these things, and make them look like this". <code>h1 { color: white; }</code> means "make every h1 white".`,
    steps: [`Add <code>&lt;style&gt;</code> at the top.`, `<code>h1 { color: white; background: navy; }</code>`, `<code>.note { font-size: 20px; }</code> (a dot means "things with this class").`, `Close with <code>&lt;/style&gt;</code>.`],
  },
  "web/box": {
    idea: `Every element is a box. <b>Padding</b> is the cushion inside the box, the <b>border</b> is the box's edge, and <b>border-radius</b> rounds the corners.`,
    steps: [`Inside <code>.card { }</code> add <code>padding: 24px;</code>`, `Add <code>border: 2px solid black;</code>`, `Add <code>border-radius: 16px;</code>`],
  },
  "web/flex": {
    idea: `<b>Flexbox</b> lines things up in a row and spaces them out for you, like arranging books on a shelf. You turn it on for the shelf (the parent), not the books.`,
    steps: [`Inside <code>.row { }</code>, add <code>display: flex;</code>`, `Spread them out: <code>justify-content: space-between;</code>`, `Center them up and down: <code>align-items: center;</code> and add space: <code>gap: 16px;</code>`],
  },
  "web/semantic": {
    idea: `Using tags like <code>&lt;header&gt;</code>, <code>&lt;main&gt;</code> and <code>&lt;footer&gt;</code> labels the parts of a page, like signs in a building. A <b>media query</b> says "only use this style on small screens".`,
    steps: [`Build <code>&lt;header&gt;&lt;nav&gt;...&lt;/nav&gt;&lt;/header&gt;</code>, then <code>&lt;main&gt;</code>, then <code>&lt;footer&gt;</code>.`, `Inside main put <code>&lt;div class="grid"&gt;</code> with a couple of boxes in it.`, `In <code>&lt;style&gt;</code>: <code>.grid { display: flex; }</code>`, `And: <code>@media (max-width: 600px) { .grid { flex-direction: column; } }</code>`],
  },
  "web/js": {
    idea: `JavaScript makes a page react. You find an element by its id, then tell it "when someone clicks you, do this".`,
    steps: [`Inside the script: <code>let n = 0;</code>`, `Find the button: <code>document.getElementById("add")</code> and add <code>.addEventListener("click", () =&gt; { ... })</code>.`, `Inside the curly braces: <code>n++;</code> then set the span's text: <code>document.getElementById("count").textContent = n;</code>`],
  },
  "web/grid": {
    idea: `<b>CSS Grid</b> is like a spreadsheet layout for your page: you decide the columns, and items fill in the cells. <code>1fr</code> means "one equal share of the space".`,
    steps: [`In <code>.dashboard</code>: <code>display: grid;</code>`, `Three equal columns: <code>grid-template-columns: repeat(3, 1fr);</code> and <code>gap: 12px;</code>`, `Make the hero card fill the whole row: add <code>grid-column: span 3;</code> to <code>.hero</code>.`],
  },
  "web/states": {
    idea: `<code>:hover</code> means "when the mouse is over it". A <b>transition</b> makes the change slide smoothly instead of jumping. <code>transform</code> moves or grows something.`,
    steps: [`In <code>.card</code> add <code>transition: transform 0.2s;</code>`, `New rule: <code>.card:hover { transform: translateY(-4px); }</code>`, `New rule: <code>.card:focus-visible { outline: 3px solid #2F80ED; }</code>`],
  },
  "web/variables": {
    idea: `A <b>CSS variable</b> is a named color (or size) you set once and reuse everywhere. Dark mode just swaps what the names mean, and the whole page updates.`,
    steps: [`In <code>:root</code>: <code>--bg: white; --text: black;</code>`, `New rule: <code>body.dark { --bg: #121211; --text: #EDECE8; }</code>`, `In <code>body</code>: <code>background: var(--bg); color: var(--text);</code>`, `In the script: <code>document.getElementById("theme").addEventListener("click", () =&gt; document.body.classList.toggle("dark"));</code>`],
  },
  "web/render": {
    idea: `Instead of typing every list item by hand, you keep the data in a list and let code build the page from it, like a mail merge. When someone types in the search box, rebuild the list with only the matches.`,
    steps: [`In render: clear the list (<code>list.innerHTML = ""</code>) and lowercase the search text.`, `Keep matching courses: <code>courses.filter(...)</code> where code + title, lowercased, <code>.includes(q)</code>.`, `For each match, make an <code>li</code> with <code>textContent = c.code + ": " + c.title</code> and append it. Set #count.`, `After the function: <code>render("")</code>, and listen for <code>"input"</code> on #search to call render again.`],
  },
  "web/validate": {
    idea: `Before sending a form, check it's filled in properly, like a teacher checking a test has a name on it. <code>preventDefault()</code> stops the page from reloading so you can show a message instead.`,
    steps: [`Listen for submit: <code>document.getElementById("signup").addEventListener("submit", (e) =&gt; { ... })</code>.`, `First line inside: <code>e.preventDefault();</code> then read both input values.`, `If the email has no @ or no dot after it → "Enter a valid email". Else if password is under 8 characters → the password message. Else → "Account created!"`, `Put the message in #msg and add or remove the <code>error</code> class.`],
  },
  "web/a11y": {
    idea: `<b>Accessibility</b> means everyone can use your page, including people using screen readers (software that reads pages aloud) or only a keyboard. Little labels make a huge difference.`,
    steps: [`Give the image <code>alt="Learn IT logo"</code>.`, `Put <code>&lt;label for="name"&gt;Name&lt;/label&gt;</code> before the name input, and the same for email.`, `Give the ✕ button <code>aria-label="Close"</code>.`, `Change the clickable div into <code>&lt;button id="submit"&gt;Send&lt;/button&gt;</code>, and the <code>h4</code> into <code>h2</code>.`],
  },

  /* ================= SQL ================= */
  "sql/select": {
    idea: `A database is a set of spreadsheets called <b>tables</b>. SQL is how you ask it questions. <code>SELECT</code> means "show me", <code>*</code> means "every column", and <code>FROM</code> says which table.`,
    steps: [`Type <code>SELECT * FROM students;</code>`, `Press Run to see the table.`],
  },
  "sql/columns": {
    idea: `Instead of every column (<code>*</code>), you can list just the columns you want, separated by commas, like asking for only certain columns of a spreadsheet.`,
    steps: [`<code>SELECT name, gpa FROM students;</code>`],
  },
  "sql/where": {
    idea: `<code>WHERE</code> is a filter: "only show rows where this is true". Text values go in single quotes.`,
    steps: [`<code>SELECT name, gpa FROM students</code>`, `Add <code>WHERE major = 'Cybersecurity';</code>`],
  },
  "sql/order": {
    idea: `<code>ORDER BY</code> sorts the rows (add <code>DESC</code> for biggest first). <code>LIMIT 3</code> keeps only the first 3, like a top-3 podium.`,
    steps: [`<code>SELECT name, gpa FROM students</code>`, `<code>ORDER BY gpa DESC</code>`, `<code>LIMIT 3;</code>`],
  },
  "sql/logic": {
    idea: `You can combine filters. <code>AND</code> means both must be true. <code>IN ('A', 'B')</code> is a short way to say "is A or B".`,
    steps: [`<code>SELECT name, major, gpa FROM students</code>`, `<code>WHERE major IN ('Computer Science', 'Data Science')</code>`, `<code>AND gpa &gt;= 3.5;</code>`],
  },
  "sql/aggregates": {
    idea: `Some questions want one answer about many rows, like "how many?" or "what's the average?". <code>COUNT(*)</code> counts rows and <code>AVG(gpa)</code> averages a column.`,
    steps: [`<code>SELECT COUNT(*), ROUND(AVG(gpa), 2)</code>`, `<code>FROM students</code>`, `<code>WHERE city = 'Allentown';</code>`],
  },
  "sql/groupby": {
    idea: `<code>GROUP BY</code> sorts rows into piles (one pile per major) and then counts or averages each pile. <code>HAVING</code> filters the piles, the way WHERE filters rows.`,
    steps: [`<code>SELECT major, COUNT(*), ROUND(AVG(gpa), 2) FROM students</code>`, `<code>GROUP BY major</code>`, `<code>HAVING COUNT(*) &gt;= 3;</code>`],
  },
  "sql/join": {
    idea: `Data is split across tables to avoid repeating it. A <b>JOIN</b> glues tables back together wherever their ID numbers match, like matching student ID cards to a class roster.`,
    steps: [`Start from enrollments: <code>FROM enrollments e</code>.`, `Glue on students: <code>JOIN students s ON s.id = e.student_id</code>.`, `Glue on courses: <code>JOIN courses c ON c.id = e.course_id</code>.`, `<code>SELECT s.name, c.code</code> at the top, and <code>WHERE e.semester = 'Fall 2026'</code> at the end.`],
  },
  "sql/leftjoin": {
    idea: `A normal JOIN only keeps matches. A <b>LEFT JOIN</b> keeps <i>everyone</i> from the first table, and fills in blanks (<code>NULL</code>) when there's no match. Those blanks are exactly the students with no classes.`,
    steps: [`<code>SELECT s.name FROM students s</code>`, `<code>LEFT JOIN enrollments e ON e.student_id = s.id</code>`, `<code>WHERE e.student_id IS NULL;</code>`],
  },
  "sql/subquery": {
    idea: `A <b>subquery</b> is a question inside a question. First SQL works out the average GPA, then uses that number in the outer filter.`,
    steps: [`<code>SELECT name, gpa FROM students</code>`, `<code>WHERE gpa &gt; (SELECT AVG(gpa) FROM students);</code>`],
  },
  "sql/modify": {
    idea: `So far you've only been reading. <code>INSERT</code> adds a new row, <code>UPDATE</code> changes rows, <code>DELETE</code> removes rows. Always add a WHERE to UPDATE and DELETE, or they hit every row!`,
    steps: [`<code>INSERT INTO students VALUES (11, 'Manvir Saini', 'Computer Science', 4, 3.7, 'Dallas');</code>`, `<code>UPDATE students SET major = 'Cybersecurity' WHERE id = 3;</code>`, `<code>DELETE FROM enrollments WHERE semester = 'Fall 2025';</code>`],
  },
  "sql/create": {
    idea: `<code>CREATE TABLE</code> builds a brand-new empty table: you name each column and say what kind of data it holds, plus rules like "must be filled in" (<code>NOT NULL</code>) or "no duplicates" (<code>UNIQUE</code>).`,
    steps: [`Inside the brackets: <code>id INTEGER PRIMARY KEY,</code> <code>name TEXT NOT NULL UNIQUE,</code> <code>advisor TEXT</code>.`, `Add the rows: <code>INSERT INTO clubs VALUES (1, 'Cyber Defense Club', 'Dr. Smith');</code>`, `And the second club the same way.`],
  },
  "sql/window": {
    idea: `A <b>window function</b> does math across a group of rows <i>without</i> squashing them together. Here it gives each student a rank, starting fresh for each major, like separate leaderboards per team.`,
    steps: [`Add a fourth column: <code>RANK() OVER (PARTITION BY major ORDER BY gpa DESC)</code>.`, `<code>PARTITION BY major</code> = a separate ranking per major. <code>ORDER BY gpa DESC</code> = highest gets 1.`],
  },
  "sql/case": {
    idea: `<code>CASE</code> is SQL's "if this, then that": it creates a label for each row based on rules, checked in order.`,
    steps: [`Add a third column: <code>CASE WHEN gpa &gt;= 3.7 THEN 'Dean''s List'</code>`, `Then <code>WHEN gpa &gt;= 3.0 THEN 'Good standing' ELSE 'Probation' END AS standing</code>`, `At the end: <code>ORDER BY gpa DESC;</code>`],
  },
  "sql/threejoin": {
    idea: `The enrollments table only stores ID numbers. To show real names and course codes, join it to both other tables, one JOIN for each.`,
    steps: [`<code>SELECT s.name, c.code, e.grade FROM enrollments e</code>`, `<code>JOIN students s ON s.id = e.student_id</code> and <code>JOIN courses c ON c.id = e.course_id</code>`, `<code>WHERE e.semester = 'Fall 2026' ORDER BY s.name, c.code;</code>`],
  },
  "sql/cte": {
    idea: `A <b>CTE</b> (the <code>WITH</code> part) is like doing a side calculation first and giving it a name, then using that named result in your main question.`,
    steps: [`Inside the WITH: <code>SELECT major, AVG(gpa) AS avg_gpa FROM students GROUP BY major</code>`, `Main query: <code>SELECT s.name, s.major, s.gpa, ROUND(m.avg_gpa, 2) FROM students s JOIN major_avg m ON m.major = s.major</code>`, `<code>WHERE s.gpa &gt; m.avg_gpa ORDER BY s.major, s.gpa DESC;</code>`],
  },
  "sql/lag": {
    idea: `<code>LAG</code> lets a row peek at the row just before it. Here each student looks at the GPA of the student ranked just above them and works out the gap.`,
    steps: [`Add a column: <code>LAG(gpa) OVER (ORDER BY gpa DESC) - gpa</code>`, `Wrap it in <code>ROUND(..., 2)</code> and name it <code>AS gap</code>.`, `Keep <code>ORDER BY gpa DESC</code> at the end.`],
  },
  "sql/indexes": {
    idea: `An <b>index</b> is like the index at the back of a textbook: instead of reading every page to find "Cybersecurity", the database jumps straight to it. It makes searches much faster.`,
    steps: [`<code>CREATE INDEX idx_students_major ON students(major);</code>`, `<code>CREATE UNIQUE INDEX idx_courses_code ON courses(code);</code>`, `Run it and look at the plan: it should say USING INDEX.`],
  },
  "sql/setops": {
    idea: `<code>EXCEPT</code> means "this list, minus anyone on that list", like a guest list minus people who already RSVP'd no.`,
    steps: [`First list: student IDs with a CYBER course (join enrollments to courses, <code>WHERE c.dept = 'CYBER'</code>).`, `Write <code>EXCEPT</code>.`, `Second list: the same, but <code>WHERE c.dept = 'IST'</code>.`, `Put both inside <code>WHERE id IN ( ... )</code>.`],
  },
};
