// Multiple-choice questions for each Python lesson: [question, [choices], index of the right one, why].
export default {
  print: [
    ["What does <code>print(\"Hi\")</code> do?", ["Shows Hi in the output", "Saves Hi to a file", "Asks the user to type Hi", "Nothing until you press Check"], 0, "print() shows whatever is inside the brackets in the output."],
    ["Why does <code>Hello</code> need quotes in <code>print(\"Hello\")</code>?", ["Quotes tell Python it's text (a string)", "Quotes make it bold", "Quotes are optional decoration", "Quotes make it print twice"], 0, "Without quotes, Python would look for a variable called Hello."],
    ["Two <code>print()</code> lines in a row will…", ["Print on two separate lines", "Print on the same line", "Cause an error", "Only print the last one"], 0, "Each print() starts a new line."],
  ],
  variables: [
    ["What does <code>age = 21</code> do?", ["Stores 21 in a variable called age", "Checks if age equals 21", "Prints 21", "Creates the text \"age = 21\""], 0, "A single = puts a value into a variable."],
    ["Which value is a <b>string</b>?", ["<code>\"2027\"</code>", "<code>2027</code>", "<code>20.27</code>", "<code>True</code>"], 0, "Anything inside quotes is text, even if it looks like a number."],
    ["Which is a valid Python variable name?", ["<code>first_name</code>", "<code>first name</code>", "<code>1st_name</code>", "<code>first-name</code>"], 0, "Names can't have spaces or dashes, or start with a number. Use snake_case."],
  ],
  math: [
    ["What is <code>10 % 3</code>?", ["1", "3", "3.33", "0"], 0, "% gives the remainder: 10 ÷ 3 = 3 remainder 1."],
    ["What is <code>10 // 3</code>?", ["3", "3.33", "1", "30"], 0, "// is floor division: it keeps only the whole part."],
    ["How do you check if <code>n</code> is even?", ["<code>n % 2 == 0</code>", "<code>n / 2 == 0</code>", "<code>n // 2</code>", "<code>n ** 2</code>"], 0, "Even numbers have no remainder when divided by 2."],
  ],
  strings: [
    ["With <code>name = \"Ayan\"</code>, what does <code>f\"Hi {name}\"</code> give?", ["Hi Ayan", "Hi {name}", "Hi name", "An error"], 0, "In an f-string, {name} is swapped for the variable's value."],
    ["What does <code>\"python\".upper()</code> return?", ["PYTHON", "Python", "python", "6"], 0, ".upper() makes every letter a capital."],
    ["What is <code>len(\"cyber\")</code>?", ["5", "4", "6", "\"cyber\""], 0, "len() counts the characters."],
  ],
  if: [
    ["What does <code>elif</code> mean?", ["\"else if\": check another condition", "End of the if", "Loop again", "An error handler"], 0, "elif is checked only when the conditions above it were false."],
    ["Which one <b>compares</b> two values?", ["<code>==</code>", "<code>=</code>", "<code>:=</code>", "<code>=></code>"], 0, "== asks \"are these equal?\". A single = stores a value."],
    ["What must come at the end of an <code>if</code> line?", ["A colon <code>:</code>", "A semicolon <code>;</code>", "A period", "Nothing"], 0, "if, elif, else, for, while and def lines end with a colon."],
  ],
  lists: [
    ["With <code>tools = [\"Nmap\", \"Burp\", \"Kali\"]</code>, what is <code>tools[0]</code>?", ["\"Nmap\"", "\"Burp\"", "\"Kali\"", "An error"], 0, "Lists start counting at 0."],
    ["How do you add an item to the end of a list?", ["<code>tools.append(\"x\")</code>", "<code>tools.add(\"x\")</code>", "<code>tools + \"x\"</code>", "<code>tools.push(\"x\")</code>"], 0, "append() adds to the end. (push is JavaScript.)"],
    ["What does <code>len(tools)</code> give for a 3-item list?", ["3", "2", "4", "The last item"], 0, "len() counts the items."],
  ],
  for: [
    ["Which numbers does <code>range(1, 5)</code> give?", ["1, 2, 3, 4", "1, 2, 3, 4, 5", "0, 1, 2, 3, 4", "5 numbers starting at 1"], 0, "The stop number is not included."],
    ["What does this print?<pre>for x in [\"a\", \"b\"]:\n    print(x)</pre>", ["a then b", "ab", "[\"a\", \"b\"]", "x x"], 0, "The loop runs once per item, printing each one."],
    ["What does <code>total += n</code> mean?", ["total = total + n", "total = n", "Compare total and n", "Add n to the end of a list"], 0, "+= adds to the current value."],
  ],
  while: [
    ["When does a <code>while</code> loop stop?", ["When its condition becomes False", "After 10 runs", "Never", "When it reaches the end of the file"], 0, "It keeps going while the condition is True."],
    ["What happens if nothing inside a while loop changes its condition?", ["It loops forever", "It runs once", "Python fixes it", "It skips the loop"], 0, "That's an infinite loop. Something must change each time."],
    ["What does <code>break</code> do inside a loop?", ["Exits the loop right away", "Pauses for a second", "Skips to the next round", "Restarts the loop"], 0, "break stops the loop. continue skips to the next round."],
  ],
  functions: [
    ["What keyword starts a function in Python?", ["<code>def</code>", "<code>function</code>", "<code>func</code>", "<code>fn</code>"], 0, "def is short for define."],
    ["What's the difference between <code>return</code> and <code>print</code>?", ["return hands the value back to the caller; print just shows it", "They're the same", "print saves the value", "return shows it on screen"], 0, "A returned value can be stored or used in more math."],
    ["In <code>def greet(name):</code>, what is <code>name</code>?", ["A parameter (an input)", "The function's output", "A string", "A loop counter"], 0, "Parameters are the inputs a function expects."],
  ],
  dicts: [
    ["How do you get the value for key <code>\"ssh\"</code> from <code>ports</code>?", ["<code>ports[\"ssh\"]</code>", "<code>ports(ssh)</code>", "<code>ports.ssh()</code>", "<code>ports[0]</code>"], 0, "Look values up by key in square brackets."],
    ["What does <code>counts.get(w, 0)</code> do if <code>w</code> isn't a key?", ["Returns 0 instead of crashing", "Crashes with KeyError", "Adds w with value None", "Returns w"], 0, ".get() returns the default when the key is missing."],
    ["What do dictionaries store?", ["key → value pairs", "Only numbers", "Items in a fixed order by position", "Only text"], 0, "Like a contacts list: name → number."],
  ],
  comprehensions: [
    ["What does <code>[n * 2 for n in [1, 2, 3]]</code> give?", ["[2, 4, 6]", "[1, 2, 3, 1, 2, 3]", "6", "[1, 4, 9]"], 0, "It doubles each n."],
    ["What does the <code>if</code> part of a comprehension do?", ["Keeps only items that pass the test", "Stops the loop", "Changes every item", "Sorts the list"], 0, "[x for x in items if test] filters."],
    ["A list comprehension always produces…", ["A new list", "A number", "A dictionary", "Nothing, it changes the old list"], 0, "It builds a brand-new list."],
  ],
  errors: [
    ["What is <code>try</code> / <code>except</code> for?", ["Handling an error instead of crashing", "Making code run faster", "Repeating code", "Defining a function"], 0, "Code in except runs only if that error happens."],
    ["Which error happens on <code>10 / 0</code>?", ["ZeroDivisionError", "ValueError", "NameError", "IndexError"], 0, "Dividing by zero raises ZeroDivisionError."],
    ["When does a <code>finally</code> block run?", ["Always, error or not", "Only when there's an error", "Only when there's no error", "Never"], 0, "finally is for cleanup that must always happen."],
  ],
  classes: [
    ["What is a class?", ["A blueprint for making objects", "A type of loop", "A list of functions", "A Python file"], 0, "Each object made from the class gets its own data."],
    ["What does <code>__init__</code> do?", ["Sets up a new object when it's created", "Deletes an object", "Prints the object", "Imports a module"], 0, "It runs automatically when you make an object."],
    ["Inside a method, what is <code>self</code>?", ["The specific object the method was called on", "The class name", "A global variable", "The return value"], 0, "self.balance means this account's balance."],
  ],
  recursion: [
    ["What is recursion?", ["A function that calls itself", "A loop that never ends", "A list inside a list", "Importing a module twice"], 0, "It solves a problem by solving a smaller version of it."],
    ["Every recursive function needs a…", ["Base case that stops it", "while loop", "Global variable", "print statement"], 0, "Without a stop case it calls itself forever."],
    ["What's <code>fib(10)</code> if fib(0)=0, fib(1)=1 and each is the sum of the two before?", ["55", "34", "89", "10"], 0, "0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55."],
  ],
  sets: [
    ["What happens to duplicates in a set?", ["They're removed automatically", "They're kept", "They cause an error", "They're sorted to the end"], 0, "Sets only keep unique values."],
    ["<code>{1, 2, 3} &amp; {2, 3, 4}</code> gives…", ["{2, 3}", "{1, 2, 3, 4}", "{1}", "{4}"], 0, "& keeps what's in both."],
    ["What's special about a tuple?", ["It can't be changed after it's made", "It can only hold numbers", "It has no order", "It removes duplicates"], 0, "Tuples are immutable lists."],
  ],
  sorting: [
    ["What does <code>sorted()</code> do to the original list?", ["Nothing: it returns a new sorted list", "Sorts it in place", "Deletes it", "Reverses it"], 0, ".sort() changes the list; sorted() makes a new one."],
    ["What is <code>key=</code> used for?", ["Telling sorted what to sort by", "Locking the list", "Choosing the first item", "Sorting a dictionary's keys only"], 0, "e.g. key=len sorts by length."],
    ["What is <code>lambda s: s[1]</code>?", ["A tiny one-line function", "A variable", "A list", "A loop"], 0, "lambda makes a small unnamed function."],
  ],
  files: [
    ["Why use <code>with open(...) as f:</code>?", ["It closes the file for you automatically", "It makes reading faster", "It deletes the file after", "It's required to print"], 0, "with handles cleanup even if an error happens."],
    ["Which mode opens a file for writing?", ["<code>\"w\"</code>", "<code>\"r\"</code>", "<code>\"read\"</code>", "<code>\"x\"</code> only"], 0, "\"w\" writes (and replaces). \"r\" (the default) reads."],
    ["<code>for line in f:</code> gives you…", ["One line of the file at a time", "The whole file as one string", "The file name", "Only the first line"], 0, "Great for huge files like logs."],
  ],
  generators: [
    ["What does <code>yield</code> do?", ["Hands out a value and pauses the function", "Ends the function", "Prints a value", "Throws an error"], 0, "The function resumes from there next time."],
    ["Why are generators good for huge data?", ["They make values one at a time instead of storing them all", "They're always faster", "They compress data", "They run in parallel"], 0, "They use almost no memory."],
    ["How do you get the next value from a generator <code>g</code>?", ["<code>next(g)</code>", "<code>g.next</code>", "<code>g[0]</code>", "<code>g()</code>"], 0, "next() asks for one more value."],
  ],
  decorators: [
    ["What is a decorator?", ["A function that wraps another to add behavior", "A comment style", "A CSS feature", "A type of loop"], 0, "It upgrades a function without changing its code."],
    ["<code>@shout</code> above <code>def greet</code> is short for…", ["<code>greet = shout(greet)</code>", "<code>shout = greet(shout)</code>", "<code>greet(shout)</code>", "<code>print(shout)</code>"], 0, "The decorator replaces greet with the wrapped version."],
    ["Why does the wrapper use <code>*args, **kwargs</code>?", ["To accept any arguments and pass them through", "To make it faster", "To print the arguments", "Because Python requires it"], 0, "Then it works with any function."],
  ],
  regex: [
    ["What does <code>\\d+</code> match?", ["One or more digits", "The letter d", "Exactly one digit", "Any word"], 0, "\\d is a digit and + means one or more."],
    ["Why write patterns as <code>r\"...\"</code>?", ["So Python leaves the backslashes alone", "To make them run faster", "To ignore capitals", "To read a file"], 0, "r means raw string."],
    ["What do brackets <code>( )</code> in a pattern do?", ["Capture just that part of the match", "Make it optional", "Repeat it", "Comment it out"], 0, "findall returns only the captured part."],
  ],
  binarysearch: [
    ["Binary search only works if the list is…", ["Sorted", "Short", "Made of strings", "Unique"], 0, "It relies on knowing which half the target must be in."],
    ["About how many checks does binary search need for 1,000,000 items?", ["About 20", "About 1,000", "About 500,000", "1,000,000"], 0, "Halving 1,000,000 about 20 times gets you to 1."],
    ["What's the big-O of binary search?", ["O(log n)", "O(n)", "O(n²)", "O(1)"], 0, "Work grows with the log of the size."],
  ],
  memo: [
    ["What does memoization do?", ["Saves answers so you don't compute them twice", "Deletes old variables", "Runs code in parallel", "Writes notes as comments"], 0, "Look the answer up instead of redoing the work."],
    ["Why is naive recursive Fibonacci slow?", ["It solves the same small problems again and again", "Python is slow at addition", "It uses strings", "It has no base case"], 0, "The calls blow up exponentially."],
    ["Which decorator adds memoization for you?", ["<code>@lru_cache</code>", "<code>@memo</code>", "<code>@fast</code>", "<code>@cache_me</code>"], 0, "from functools import lru_cache."],
  ],
};
