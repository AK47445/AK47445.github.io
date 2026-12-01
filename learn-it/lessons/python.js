export default {
  id: "python", name: "Python", color: "#4B8BBE", badge: "py", file: "main.py",
  blurb: "The friendliest first language. Used for automation, data, security scripts and AI.",
  topics: ["Variables", "Loops", "Functions", "Classes"],
  lessons: [
    {
      id: "print", level: "b", title: "Hello, print()",
      learn: ["print()", "strings", "running code"],
      body: `<p>Every program needs a way to show you something. In Python that's <code>print()</code>. Whatever you put inside the parentheses gets written to the output.</p>
<p>Text goes inside quotes. Python calls text a <strong>string</strong>, and you can use either <code>"double"</code> or <code>'single'</code> quotes.</p>
<pre data-out="Hello, world!&#10;Python is fun">print("Hello, world!")
print('Python is fun')</pre>
<div class="tip">Each <code>print()</code> starts a new line. Python runs your code from top to bottom, one line at a time.</div>`,
      task: `Print exactly two lines: <code>Hello, Learn IT!</code> and then <code>I am learning Python</code>.`,
      starter: `# Write your code below\n`,
      solution: `print("Hello, Learn IT!")\nprint("I am learning Python")\n`,
      hint: `You need two <code>print()</code> calls, one per line. Keep the text inside quotes and match the punctuation exactly.`,
      check: { test: `assert _output.strip() == "Hello, Learn IT!\\nI am learning Python", "Your output should be exactly two lines: Hello, Learn IT! and I am learning Python"` },
    },
    {
      id: "variables", level: "b", title: "Variables and types",
      learn: ["variables", "int, float, str, bool", "type()"],
      body: `<p>A <strong>variable</strong> is a name that holds a value, like a labeled box. You create one with <code>=</code>.</p>
<pre data-out="Ayan&#10;21&#10;3.6&#10;True">name = "Ayan"        # str: text
age = 21             # int: whole number
gpa = 3.6            # float: decimal
is_student = True    # bool: True or False
print(name)
print(age)
print(gpa)
print(is_student)</pre>
<p>You can change a variable later, and <code>type(x)</code> tells you what kind of value it holds.</p>
<div class="tip">Variable names can't have spaces. Python style is <code>snake_case</code>: lowercase words joined by underscores.</div>`,
      task: `Create a variable <code>city</code> set to <code>"Dallas"</code> and a variable <code>year</code> set to the number <code>2027</code>. Then print both, each on its own line.`,
      starter: `# create city and year, then print them\n`,
      solution: `city = "Dallas"\nyear = 2027\nprint(city)\nprint(year)\n`,
      hint: `<code>city = "Dallas"</code> uses quotes because it's text. <code>year = 2027</code> has no quotes because it's a number.`,
      check: { test: `assert city == "Dallas", "city should be the string 'Dallas'"\nassert year == 2027 and isinstance(year, int), "year should be the number 2027 (no quotes)"\nassert _output.split() == ["Dallas", "2027"], "Print city, then year, on separate lines"` },
    },
    {
      id: "math", level: "b", title: "Math and operators",
      learn: ["+ - * /", "// and %", "** powers"],
      body: `<p>Python is a great calculator. The basic operators work like you'd expect, plus a few handy extras:</p>
<pre data-out="13&#10;3.3333333333333335&#10;3&#10;1&#10;1000">print(10 + 3)    # add
print(10 / 3)    # divide (always gives a decimal)
print(10 // 3)   # floor division: whole part only
print(10 % 3)    # modulo: the remainder
print(10 ** 3)   # power: 10 to the 3rd</pre>
<p><code>%</code> is super useful: <code>n % 2 == 0</code> is how you check if a number is even.</p>`,
      task: `A laptop costs <code>1200</code> and you pay it off over <code>12</code> months. Store the monthly payment in a variable called <code>monthly</code> and print it. Then print the remainder of <code>1200</code> divided by <code>7</code>.`,
      starter: `price = 1200\nmonths = 12\n\n# your code here\n`,
      solution: `price = 1200\nmonths = 12\n\nmonthly = price / months\nprint(monthly)\nprint(price % 7)\n`,
      hint: `<code>monthly = price / months</code>. For the remainder, use the <code>%</code> operator.`,
      check: { test: `assert monthly == 100, "monthly should be price divided by months (100)"\nassert _output.split() in (["100.0", "3"], ["100", "3"]), "Print monthly first, then the remainder of 1200 divided by 7"` },
    },
    {
      id: "strings", level: "b", title: "Working with strings",
      learn: ["f-strings", "len()", ".upper() .lower()", "slicing"],
      body: `<p>Strings come with built-in tools called <strong>methods</strong>. You call them with a dot.</p>
<pre data-out="CYBERSECURITY&#10;13&#10;Cyber&#10;I study Cybersecurity at Penn State">major = "Cybersecurity"
print(major.upper())
print(len(major))       # number of characters
print(major[0:5])       # slice: characters 0 up to (not incl.) 5
school = "Penn State"
print(f"I study {major} at {school}")</pre>
<p>That last line is an <strong>f-string</strong>: put <code>f</code> before the quotes and drop variables right into the text with <code>{curly braces}</code>.</p>`,
      task: `Using the variables given, print this exact sentence with an f-string: <code>Ayan scored 92 points</code>. Then print <code>name</code> in all capital letters.`,
      starter: `name = "Ayan"\nscore = 92\n\n# your code here\n`,
      solution: `name = "Ayan"\nscore = 92\n\nprint(f"{name} scored {score} points")\nprint(name.upper())\n`,
      hint: `<code>print(f"{name} scored {score} points")</code> fills in the variables. Then <code>name.upper()</code>.`,
      check: { test: `assert _output.strip().split("\\n") == ["Ayan scored 92 points", "AYAN"], "Expected two lines: 'Ayan scored 92 points' then 'AYAN'"` },
    },
    {
      id: "if", level: "b", title: "Making decisions with if",
      learn: ["if / elif / else", "comparisons", "and / or"],
      body: `<p>Programs make choices with <code>if</code>. Python uses <strong>indentation</strong> (4 spaces) to know which lines belong to the <code>if</code>.</p>
<pre data-out="B">score = 84
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
else:
    print("Keep going")</pre>
<p>Comparisons: <code>==</code> equal, <code>!=</code> not equal, <code>&lt; &gt; &lt;= &gt;=</code>. Combine them with <code>and</code> / <code>or</code>.</p>
<div class="tip">Common bug: <code>=</code> stores a value, <code>==</code> compares. Inside an <code>if</code> you almost always want <code>==</code>.</div>`,
      task: `Check how strong the password is. If <code>len(password)</code> is at least <code>12</code> print <code>strong</code>, else if it's at least <code>8</code> print <code>okay</code>, otherwise print <code>weak</code>.`,
      starter: `password = "hunter2024"\n\n# your code here\n`,
      solution: `password = "hunter2024"\n\nif len(password) >= 12:\n    print("strong")\nelif len(password) >= 8:\n    print("okay")\nelse:\n    print("weak")\n`,
      hint: `Start with <code>if len(password) &gt;= 12:</code>, then <code>elif len(password) &gt;= 8:</code>, then <code>else:</code>. Indent the print under each.`,
      check: { test: `assert _output.strip() == "okay", "With 'hunter2024' (10 characters) your code should print okay. Make sure you check 12 first, then 8"` },
    },
    {
      id: "lists", level: "b", title: "Lists",
      learn: ["lists", "indexing", ".append()", "len()"],
      body: `<p>A <strong>list</strong> stores many values in order, inside square brackets. Positions start at <strong>0</strong>.</p>
<pre data-out="Python&#10;SQL&#10;['Python', 'Java', 'SQL', 'HTML']&#10;4">langs = ["Python", "Java", "SQL"]
print(langs[0])     # first item
print(langs[-1])    # last item
langs.append("HTML")
print(langs)
print(len(langs))</pre>
<p>You can change an item with <code>langs[1] = "C++"</code> and remove one with <code>langs.remove("SQL")</code>.</p>`,
      task: `Start with the <code>tools</code> list. Add <code>"Wireshark"</code> to the end, change the first item to <code>"Metasploit"</code>, then print the list and how many items it has.`,
      starter: `tools = ["Nmap", "Burp", "Kali"]\n\n# your code here\n`,
      solution: `tools = ["Nmap", "Burp", "Kali"]\n\ntools.append("Wireshark")\ntools[0] = "Metasploit"\nprint(tools)\nprint(len(tools))\n`,
      hint: `<code>tools.append("Wireshark")</code>, then <code>tools[0] = "Metasploit"</code>, then two prints.`,
      check: { test: `assert tools == ["Metasploit", "Burp", "Kali", "Wireshark"], f"tools should be ['Metasploit', 'Burp', 'Kali', 'Wireshark'] but it's {tools}"\nassert _output.strip().endswith("4"), "Print the length of the list last"` },
    },
    {
      id: "for", level: "i", title: "for loops and range()",
      learn: ["for loops", "range()", "accumulators"],
      body: `<p>A <code>for</code> loop repeats code once for every item in a list (or anything you can loop over).</p>
<pre data-out="Python is cool&#10;Java is cool">for lang in ["Python", "Java"]:
    print(lang + " is cool")</pre>
<p><code>range(n)</code> gives the numbers 0 up to n−1. <code>range(1, 6)</code> gives 1 to 5. A classic pattern is the <strong>accumulator</strong>: start a total at 0 and add to it inside the loop.</p>
<pre data-out="15">total = 0
for n in range(1, 6):
    total += n      # same as total = total + n
print(total)</pre>`,
      task: `Use a loop to add up only the <strong>even</strong> numbers from 1 to 20 (including 20). Store it in <code>total</code> and print it.`,
      starter: `total = 0\n\n# loop from 1 to 20 and add the even numbers\n\nprint(total)\n`,
      solution: `total = 0\n\nfor n in range(1, 21):\n    if n % 2 == 0:\n        total += n\n\nprint(total)\n`,
      hint: `<code>for n in range(1, 21):</code> (21 because range stops before the end). Inside, <code>if n % 2 == 0:</code> then <code>total += n</code>.`,
      check: { test: `assert total == 110, f"total should be 110 (2+4+...+20), but it's {total}"\nassert _output.strip() == "110", "Print total once at the end"` },
    },
    {
      id: "while", level: "i", title: "while loops",
      learn: ["while", "break", "avoiding infinite loops"],
      body: `<p>A <code>while</code> loop keeps going <em>as long as</em> its condition is true. Use it when you don't know in advance how many times to repeat.</p>
<pre data-out="3&#10;2&#10;1&#10;Liftoff!">count = 3
while count > 0:
    print(count)
    count -= 1
print("Liftoff!")</pre>
<div class="tip">Always make sure something inside the loop moves you toward stopping, or it runs forever. <code>break</code> exits a loop immediately.</div>`,
      task: `Your savings start at <code>100</code> and grow by 10% each year (<code>savings = savings * 1.1</code>). Use a while loop to count how many <code>years</code> it takes to reach at least <code>200</code>, then print <code>years</code>.`,
      starter: `savings = 100\nyears = 0\n\n# your loop here\n\nprint(years)\n`,
      solution: `savings = 100\nyears = 0\n\nwhile savings < 200:\n    savings = savings * 1.1\n    years += 1\n\nprint(years)\n`,
      hint: `<code>while savings &lt; 200:</code> then grow savings and add 1 to years inside the loop.`,
      check: { test: `assert years == 8, f"It should take 8 years, but your code says {years}"\nassert _output.strip() == "8", "Print years at the end"` },
    },
    {
      id: "functions", level: "i", title: "Functions",
      learn: ["def", "parameters", "return"],
      body: `<p>A <strong>function</strong> is a reusable block of code with a name. You define it once with <code>def</code> and call it as often as you like.</p>
<pre data-out="Hi, Manvir!&#10;25">def greet(name):
    return f"Hi, {name}!"

def area(w, h):
    return w * h

print(greet("Manvir"))
print(area(5, 5))</pre>
<p><code>return</code> sends a value back to whoever called the function. Printing inside a function is not the same as returning, and the checker below tests what your function <em>returns</em>.</p>`,
      task: `Write a function <code>to_fahrenheit(c)</code> that converts Celsius to Fahrenheit using <code>c * 9 / 5 + 32</code> and <strong>returns</strong> the result. Then print <code>to_fahrenheit(100)</code>.`,
      starter: `# define to_fahrenheit here\n\n\nprint(to_fahrenheit(100))\n`,
      solution: `def to_fahrenheit(c):\n    return c * 9 / 5 + 32\n\n\nprint(to_fahrenheit(100))\n`,
      hint: `<code>def to_fahrenheit(c):</code> then on the next indented line <code>return c * 9 / 5 + 32</code>.`,
      check: { test: `assert to_fahrenheit(0) == 32, "to_fahrenheit(0) should return 32"\nassert to_fahrenheit(100) == 212, "to_fahrenheit(100) should return 212"\nassert to_fahrenheit(-40) == -40, "to_fahrenheit(-40) should return -40"` },
    },
    {
      id: "dicts", level: "i", title: "Dictionaries",
      learn: ["key/value pairs", ".get()", "looping with .items()"],
      body: `<p>A <strong>dictionary</strong> maps keys to values, like a contact list maps names to numbers. Use curly braces.</p>
<pre data-out="22&#10;port 22 -> ssh&#10;port 80 -> http&#10;port 443 -> https">ports = {"ssh": 22, "http": 80, "https": 443}
print(ports["ssh"])
for name, num in ports.items():
    print(f"port {num} -> {name}")</pre>
<p>Add or change a value with <code>ports["dns"] = 53</code>. <code>ports.get("ftp", 0)</code> returns 0 instead of crashing if the key is missing.</p>`,
      task: `Write a function <code>count_words(text)</code> that returns a dictionary counting how many times each word appears. Words are separated by spaces, and you can assume everything is lowercase.`,
      starter: `def count_words(text):\n    counts = {}\n    # loop over text.split() and count\n    return counts\n\n\nprint(count_words("to be or not to be"))\n`,
      solution: `def count_words(text):\n    counts = {}\n    for word in text.split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n\n\nprint(count_words("to be or not to be"))\n`,
      hint: `Inside the loop: <code>counts[word] = counts.get(word, 0) + 1</code>.`,
      check: { test: `assert count_words("to be or not to be") == {"to": 2, "be": 2, "or": 1, "not": 1}, "count_words('to be or not to be') should give {'to': 2, 'be': 2, 'or': 1, 'not': 1}"\nassert count_words("a a a") == {"a": 3}, "count_words('a a a') should give {'a': 3}"` },
    },
    {
      id: "comprehensions", level: "i", title: "List comprehensions",
      learn: ["comprehensions", "filtering", "transforming"],
      body: `<p>A <strong>list comprehension</strong> builds a new list in one line. It reads like English: "give me <em>this</em> for each item in <em>that</em>, if <em>condition</em>".</p>
<pre data-out="[1, 4, 9, 16, 25]&#10;[4, 16]">nums = [1, 2, 3, 4, 5]
squares = [n * n for n in nums]
even_squares = [n * n for n in nums if n % 2 == 0]
print(squares)
print(even_squares)</pre>
<div class="tip">Comprehensions are shorter versions of a for loop with <code>.append()</code>. Use them when the logic fits comfortably on one line.</div>`,
      task: `From the <code>emails</code> list, use a list comprehension to make <code>psu</code>: only the addresses ending in <code>"@psu.edu"</code>, converted to lowercase. Print it.`,
      starter: `emails = ["AYAN@PSU.EDU", "sam@gmail.com", "Lee@psu.edu", "kim@ibm.com"]\n\npsu = []  # replace with a list comprehension\nprint(psu)\n`,
      solution: `emails = ["AYAN@PSU.EDU", "sam@gmail.com", "Lee@psu.edu", "kim@ibm.com"]\n\npsu = [e.lower() for e in emails if e.lower().endswith("@psu.edu")]\nprint(psu)\n`,
      hint: `<code>[e.lower() for e in emails if e.lower().endswith("@psu.edu")]</code>. Lowercase before checking the ending, since one email is in capitals.`,
      check: { test: `assert psu == ["ayan@psu.edu", "lee@psu.edu"], f"psu should be ['ayan@psu.edu', 'lee@psu.edu'] but it's {psu}"` },
    },
    {
      id: "errors", level: "a", title: "Handling errors",
      learn: ["try / except", "ValueError", "raise"],
      body: `<p>When something goes wrong, Python raises an <strong>exception</strong> and stops. With <code>try</code>/<code>except</code> you can catch it and carry on gracefully.</p>
<pre data-out="That's not a number">try:
    age = int("twenty")
except ValueError:
    print("That's not a number")</pre>
<p>You can also <code>raise</code> your own errors when input doesn't make sense: <code>raise ValueError("port must be 1-65535")</code>.</p>`,
      task: `Write <code>safe_divide(a, b)</code> that returns <code>a / b</code>, but if <code>b</code> is zero it should catch the <code>ZeroDivisionError</code> and return <code>None</code> instead of crashing.`,
      starter: `def safe_divide(a, b):\n    # use try / except\n    pass\n\n\nprint(safe_divide(10, 2))\nprint(safe_divide(5, 0))\n`,
      solution: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n\n\nprint(safe_divide(10, 2))\nprint(safe_divide(5, 0))\n`,
      hint: `<code>try:</code> → <code>return a / b</code>, then <code>except ZeroDivisionError:</code> → <code>return None</code>.`,
      check: { test: `assert safe_divide(10, 2) == 5, "safe_divide(10, 2) should return 5"\nassert safe_divide(5, 0) is None, "safe_divide(5, 0) should return None"` },
    },
    {
      id: "classes", level: "a", title: "Classes and objects",
      learn: ["class", "__init__", "methods", "self"],
      body: `<p>A <strong>class</strong> is a blueprint for creating objects that bundle data and behavior together. <code>__init__</code> runs when you create an object, and <code>self</code> means "this particular object".</p>
<pre data-out="Rex says woof&#10;3">class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def speak(self):
        return f"{self.name} says woof"

rex = Dog("Rex", 3)
print(rex.speak())
print(rex.age)</pre>`,
      task: `Create a class <code>BankAccount</code> with an <code>owner</code> and a <code>balance</code> that starts at 0. Give it <code>deposit(amount)</code> and <code>withdraw(amount)</code> methods. <code>withdraw</code> should <strong>refuse</strong> (leave the balance alone and return <code>False</code>) if there isn't enough money, otherwise subtract and return <code>True</code>.`,
      starter: `class BankAccount:\n    def __init__(self, owner):\n        pass\n\n\nacct = BankAccount("Ayan")\nacct.deposit(50)\nprint(acct.withdraw(80))\nprint(acct.balance)\n`,
      solution: `class BankAccount:\n    def __init__(self, owner):\n        self.owner = owner\n        self.balance = 0\n\n    def deposit(self, amount):\n        self.balance += amount\n\n    def withdraw(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n\n\nacct = BankAccount("Ayan")\nacct.deposit(50)\nprint(acct.withdraw(80))\nprint(acct.balance)\n`,
      hint: `In <code>__init__</code>: <code>self.owner = owner</code> and <code>self.balance = 0</code>. In <code>withdraw</code>, check <code>if amount &gt; self.balance: return False</code> first.`,
      check: { test: `a = BankAccount("T")\nassert a.owner == "T" and a.balance == 0, "A new account should store the owner and start with balance 0"\na.deposit(100)\nassert a.balance == 100, "deposit(100) should raise the balance to 100"\nassert a.withdraw(30) is True and a.balance == 70, "withdraw(30) should return True and leave 70"\nassert a.withdraw(500) is False and a.balance == 70, "withdraw(500) should return False and not change the balance"` },
    },
    {
      id: "recursion", level: "a", title: "Recursion",
      learn: ["recursion", "base case", "call stack"],
      body: `<p>A <strong>recursive</strong> function solves a problem by calling itself on a smaller version of the same problem. Every recursive function needs a <strong>base case</strong> where it stops.</p>
<pre data-out="120">def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)

print(factorial(5))     # 5 * 4 * 3 * 2 * 1</pre>
<div class="tip">Picture it as a stack of plates: each call waits on top of the previous one until the base case returns, then the answers unwind back down.</div>`,
      task: `Write a recursive function <code>fib(n)</code> that returns the nth Fibonacci number, where <code>fib(0) = 0</code>, <code>fib(1) = 1</code>, and every other number is the sum of the two before it. Print <code>fib(10)</code>.`,
      starter: `def fib(n):\n    # base cases first, then the recursive step\n    pass\n\n\nprint(fib(10))\n`,
      solution: `def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\n\nprint(fib(10))\n`,
      hint: `Base case: <code>if n &lt; 2: return n</code>. Otherwise <code>return fib(n - 1) + fib(n - 2)</code>.`,
      check: { test: `assert [fib(i) for i in range(8)] == [0, 1, 1, 2, 3, 5, 8, 13], "fib(0..7) should be 0, 1, 1, 2, 3, 5, 8, 13"\nassert fib(10) == 55, "fib(10) should be 55"` },
    },
  ],
};
