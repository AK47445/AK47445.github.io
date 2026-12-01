// Python practice problems. diff: easy | medium | hard. Checks run the student's function against several cases.
const ex = (rows) => `<table class="pex"><tr><th>Input</th><th>Output</th></tr>${rows.map(([a, b]) => `<tr><td><code>${a}</code></td><td><code>${b}</code></td></tr>`).join("")}</table>`;

export default [
  {
    id: "sum-list", diff: "easy", title: "Add up a list", tags: ["loops", "lists"],
    body: `<p>Write <code>total(nums)</code> that returns the sum of every number in the list. Don't use the built-in <code>sum()</code>: loop through it yourself.</p>${ex([["total([1, 2, 3])", "6"], ["total([10, -4])", "6"], ["total([])", "0"]])}`,
    task: `Finish <code>total(nums)</code>.`,
    starter: `def total(nums):\n    # add them up with a loop\n    return 0\n\n\nprint(total([1, 2, 3]))\n`,
    solution: `def total(nums):\n    result = 0\n    for n in nums:\n        result += n\n    return result\n\n\nprint(total([1, 2, 3]))\n`,
    hint: `Start <code>result = 0</code>, add each number in a <code>for</code> loop, then return it.`,
    check: { test: `assert total([1, 2, 3]) == 6, "total([1, 2, 3]) should be 6"
assert total([10, -4]) == 6, "total([10, -4]) should be 6"
assert total([]) == 0, "An empty list should total 0"
assert total([5]) == 5, "total([5]) should be 5"` },
  },
  {
    id: "reverse-text", diff: "easy", title: "Reverse a string", tags: ["strings", "slicing"],
    body: `<p>Write <code>reverse_text(s)</code> that returns the text backwards.</p>${ex([["reverse_text(\"python\")", "\"nohtyp\""], ["reverse_text(\"Penn State\")", "\"etatS nneP\""], ["reverse_text(\"\")", "\"\""]])}`,
    task: `Finish <code>reverse_text(s)</code>.`,
    starter: `def reverse_text(s):\n    return s\n\n\nprint(reverse_text("python"))\n`,
    solution: `def reverse_text(s):\n    return s[::-1]\n\n\nprint(reverse_text("python"))\n`,
    hint: `Slicing with a step of -1 walks backwards: <code>s[::-1]</code>.`,
    check: { test: `assert reverse_text("python") == "nohtyp", "reverse_text('python') should be 'nohtyp'"
assert reverse_text("Penn State") == "etatS nneP", "Keep spaces and capitals, just reversed"
assert reverse_text("") == "", "An empty string stays empty"` },
  },
  {
    id: "count-vowels", diff: "easy", title: "Count the vowels", tags: ["strings", "loops"],
    body: `<p>Write <code>count_vowels(s)</code> that returns how many vowels (a, e, i, o, u) are in the text. Capital letters count too.</p>${ex([["count_vowels(\"Learn IT\")", "3"], ["count_vowels(\"rhythm\")", "0"], ["count_vowels(\"AEIOU\")", "5"]])}`,
    task: `Finish <code>count_vowels(s)</code>.`,
    starter: `def count_vowels(s):\n    return 0\n\n\nprint(count_vowels("Learn IT"))\n`,
    solution: `def count_vowels(s):\n    count = 0\n    for ch in s.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n\n\nprint(count_vowels("Learn IT"))\n`,
    hint: `Loop over <code>s.lower()</code> and check <code>if ch in "aeiou"</code>.`,
    check: { test: `assert count_vowels("Learn IT") == 3, "count_vowels('Learn IT') should be 3 (e, a, I)"
assert count_vowels("rhythm") == 0, "count_vowels('rhythm') should be 0"
assert count_vowels("AEIOU") == 5, "Capital vowels count too"
assert count_vowels("") == 0, "Empty text has 0 vowels"` },
  },
  {
    id: "biggest", diff: "easy", title: "Biggest of three", tags: ["if / elif", "comparisons"],
    body: `<p>Write <code>biggest(a, b, c)</code> that returns the largest of three numbers <b>without</b> using <code>max()</code>.</p>${ex([["biggest(3, 9, 4)", "9"], ["biggest(-1, -5, -3)", "-1"], ["biggest(7, 7, 2)", "7"]])}`,
    task: `Finish <code>biggest(a, b, c)</code> using <code>if</code> statements.`,
    starter: `def biggest(a, b, c):\n    return a\n\n\nprint(biggest(3, 9, 4))\n`,
    solution: `def biggest(a, b, c):\n    if a >= b and a >= c:\n        return a\n    if b >= c:\n        return b\n    return c\n\n\nprint(biggest(3, 9, 4))\n`,
    hint: `If <code>a</code> beats both, return it. Otherwise it's whichever of <code>b</code> and <code>c</code> is bigger.`,
    check: { test: `def max(*a, **k):
    raise AssertionError("Don't use max(). Compare the numbers with if statements")
for args, want in [((3, 9, 4), 9), ((-1, -5, -3), -1), ((7, 7, 2), 7), ((1, 2, 3), 3), ((5, 1, 5), 5)]:
    assert biggest(*args) == want, f"biggest{args} should be {want}"` },
  },
  {
    id: "even-odd", diff: "easy", title: "Even or odd?", tags: ["modulo", "if / else"],
    body: `<p>Write <code>label(n)</code> that returns the text <code>"even"</code> or <code>"odd"</code>.</p>${ex([["label(4)", "\"even\""], ["label(7)", "\"odd\""], ["label(0)", "\"even\""]])}`,
    task: `Finish <code>label(n)</code>.`,
    starter: `def label(n):\n    return ""\n\n\nprint(label(4))\n`,
    solution: `def label(n):\n    if n % 2 == 0:\n        return "even"\n    return "odd"\n\n\nprint(label(4))\n`,
    hint: `<code>n % 2 == 0</code> means there's no remainder when you divide by 2.`,
    check: { test: `for n, want in [(4, "even"), (7, "odd"), (0, "even"), (-3, "odd"), (100, "even")]:
    assert label(n) == want, f"label({n}) should be '{want}'"` },
  },
  {
    id: "fizzbuzz-list", diff: "medium", title: "FizzBuzz as a list", tags: ["loops", "lists", "modulo"],
    body: `<p>Write <code>fizzbuzz(n)</code> that <b>returns a list</b> of strings from 1 to n: <code>"Fizz"</code> for multiples of 3, <code>"Buzz"</code> for multiples of 5, <code>"FizzBuzz"</code> for both, otherwise the number as text.</p>${ex([["fizzbuzz(5)", "[\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]"], ["fizzbuzz(15)[-1]", "\"FizzBuzz\""]])}`,
    task: `Finish <code>fizzbuzz(n)</code> so it returns the list (don't print each one).`,
    starter: `def fizzbuzz(n):\n    result = []\n    return result\n\n\nprint(fizzbuzz(15))\n`,
    solution: `def fizzbuzz(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            result.append("FizzBuzz")\n        elif i % 3 == 0:\n            result.append("Fizz")\n        elif i % 5 == 0:\n            result.append("Buzz")\n        else:\n            result.append(str(i))\n    return result\n\n\nprint(fizzbuzz(15))\n`,
    hint: `Check 15 first, then 3, then 5. Use <code>str(i)</code> to turn the number into text before appending.`,
    check: { test: `assert fizzbuzz(5) == ["1", "2", "Fizz", "4", "Buzz"], "fizzbuzz(5) should be ['1', '2', 'Fizz', '4', 'Buzz']"
assert fizzbuzz(15)[-1] == "FizzBuzz", "15 should be 'FizzBuzz'"
assert len(fizzbuzz(30)) == 30, "fizzbuzz(30) should have 30 items"
assert fizzbuzz(1) == ["1"], "Numbers should be strings, like '1'"` },
  },
  {
    id: "palindrome", diff: "medium", title: "Palindrome checker", tags: ["strings", "cleaning text"],
    body: `<p>A palindrome reads the same forwards and backwards. Write <code>is_palindrome(s)</code> that ignores capitals, spaces and punctuation.</p>${ex([["is_palindrome(\"Race car!\")", "True"], ["is_palindrome(\"Was it a car or a cat I saw?\")", "True"], ["is_palindrome(\"Python\")", "False"]])}`,
    task: `Finish <code>is_palindrome(s)</code>.`,
    starter: `def is_palindrome(s):\n    return False\n\n\nprint(is_palindrome("Race car!"))\n`,
    solution: `def is_palindrome(s):\n    clean = "".join(ch.lower() for ch in s if ch.isalnum())\n    return clean == clean[::-1]\n\n\nprint(is_palindrome("Race car!"))\n`,
    hint: `Keep only letters and digits with <code>ch.isalnum()</code>, lowercase them, then compare with the reversed version.`,
    check: { test: `assert is_palindrome("Race car!") is True, "'Race car!' is a palindrome"
assert is_palindrome("Was it a car or a cat I saw?") is True, "Ignore spaces, punctuation and capitals"
assert is_palindrome("Python") is False, "'Python' is not a palindrome"
assert is_palindrome("12321") is True, "Digits count too"
assert is_palindrome("ab") is False, "'ab' is not a palindrome"` },
  },
  {
    id: "top-word", diff: "medium", title: "Most common word", tags: ["dictionaries", "counting"],
    body: `<p>Write <code>top_word(text)</code> that returns the word that appears most often. Ignore capitals. If there's a tie, return the one that comes first alphabetically.</p>${ex([["top_word(\"the cat and the hat\")", "\"the\""], ["top_word(\"b a b a\")", "\"a\""], ["top_word(\"Hello hello HELLO world\")", "\"hello\""]])}`,
    task: `Finish <code>top_word(text)</code>.`,
    starter: `def top_word(text):\n    counts = {}\n    return ""\n\n\nprint(top_word("the cat and the hat"))\n`,
    solution: `def top_word(text):\n    counts = {}\n    for w in text.lower().split():\n        counts[w] = counts.get(w, 0) + 1\n    return sorted(counts, key=lambda w: (-counts[w], w))[0]\n\n\nprint(top_word("the cat and the hat"))\n`,
    hint: `Count with a dictionary, then sort the words by <code>(-count, word)</code> and take the first.`,
    check: { test: `assert top_word("the cat and the hat") == "the", "'the' appears twice"
assert top_word("b a b a") == "a", "On a tie, return the alphabetically first word"
assert top_word("Hello hello HELLO world") == "hello", "Ignore capitals and return lowercase"
assert top_word("one") == "one", "A single word is the top word"` },
  },
  {
    id: "strong-password", diff: "medium", title: "Strong password check", tags: ["strings", "any()", "security"],
    body: `<p>Write <code>is_strong(pw)</code>. A password is strong if it has <b>at least 8 characters</b> and contains an <b>uppercase letter</b>, a <b>lowercase letter</b>, a <b>digit</b>, and a <b>symbol</b> (anything that isn't a letter or digit).</p>${ex([["is_strong(\"Hunter2024!\")", "True"], ["is_strong(\"password\")", "False"], ["is_strong(\"Ab1!\")", "False (too short)"]])}`,
    task: `Finish <code>is_strong(pw)</code>.`,
    starter: `def is_strong(pw):\n    return False\n\n\nprint(is_strong("Hunter2024!"))\n`,
    solution: `def is_strong(pw):\n    return (\n        len(pw) >= 8\n        and any(c.isupper() for c in pw)\n        and any(c.islower() for c in pw)\n        and any(c.isdigit() for c in pw)\n        and any(not c.isalnum() for c in pw)\n    )\n\n\nprint(is_strong("Hunter2024!"))\n`,
    hint: `<code>any(c.isupper() for c in pw)</code> is True if at least one character is uppercase. Combine five checks with <code>and</code>.`,
    check: { test: `assert is_strong("Hunter2024!") is True, "'Hunter2024!' has everything"
assert is_strong("password") is False, "'password' has no capital, digit or symbol"
assert is_strong("Ab1!") is False, "'Ab1!' is too short"
assert is_strong("ALLCAPS123!") is False, "Needs a lowercase letter"
assert is_strong("NoSymbols123") is False, "Needs a symbol"
assert is_strong("Sym!bolsOnly") is False, "Needs a digit"` },
  },
  {
    id: "anagram", diff: "medium", title: "Anagrams", tags: ["sorting", "strings"],
    body: `<p>Two words are anagrams if they use exactly the same letters. Write <code>is_anagram(a, b)</code>, ignoring capitals and spaces.</p>${ex([["is_anagram(\"listen\", \"silent\")", "True"], ["is_anagram(\"Dormitory\", \"dirty room\")", "True"], ["is_anagram(\"apple\", \"paper\")", "False"]])}`,
    task: `Finish <code>is_anagram(a, b)</code>.`,
    starter: `def is_anagram(a, b):\n    return False\n\n\nprint(is_anagram("listen", "silent"))\n`,
    solution: `def is_anagram(a, b):\n    clean = lambda s: sorted(s.lower().replace(" ", ""))\n    return clean(a) == clean(b)\n\n\nprint(is_anagram("listen", "silent"))\n`,
    hint: `Lowercase, remove spaces, then compare <code>sorted(...)</code> of both. Sorted letters are equal if they're anagrams.`,
    check: { test: `assert is_anagram("listen", "silent") is True, "listen/silent are anagrams"
assert is_anagram("Dormitory", "dirty room") is True, "Ignore capitals and spaces"
assert is_anagram("apple", "paper") is False, "apple/paper are not anagrams"
assert is_anagram("aab", "abb") is False, "Same letters but different counts aren't anagrams"` },
  },
  {
    id: "caesar", diff: "hard", title: "Caesar cipher", tags: ["strings", "ord / chr", "security"],
    body: `<p>The Caesar cipher shifts every letter along the alphabet. Write <code>caesar(text, shift)</code>: shift letters by <code>shift</code>, wrap around from z to a, keep capitals as capitals, and leave everything else (spaces, digits, punctuation) unchanged. Negative shifts decode.</p>${ex([["caesar(\"abc\", 1)", "\"bcd\""], ["caesar(\"xyz\", 3)", "\"abc\""], ["caesar(\"Hello, World!\", 5)", "\"Mjqqt, Btwqi!\""], ["caesar(\"Mjqqt\", -5)", "\"Hello\""]])}`,
    task: `Finish <code>caesar(text, shift)</code>.`,
    starter: `def caesar(text, shift):\n    return text\n\n\nprint(caesar("Hello, World!", 5))\n`,
    solution: `def caesar(text, shift):\n    out = []\n    for ch in text:\n        if ch.isalpha() and ch.isascii():\n            base = ord("A") if ch.isupper() else ord("a")\n            out.append(chr((ord(ch) - base + shift) % 26 + base))\n        else:\n            out.append(ch)\n    return "".join(out)\n\n\nprint(caesar("Hello, World!", 5))\n`,
    hint: `<code>ord(ch)</code> gives a letter's number and <code>chr(n)</code> turns it back. Subtract the base (<code>ord("a")</code> or <code>ord("A")</code>), add the shift, use <code>% 26</code> to wrap, then add the base back.`,
    check: { test: `assert caesar("abc", 1) == "bcd", "caesar('abc', 1) should be 'bcd'"
assert caesar("xyz", 3) == "abc", "Wrap around from z to a"
assert caesar("Hello, World!", 5) == "Mjqqt, Btwqi!", "Keep capitals and punctuation"
assert caesar("Mjqqt", -5) == "Hello", "Negative shifts decode"
assert caesar("abc", 26) == "abc", "A shift of 26 comes all the way around"
assert caesar("Room 101", 1) == "Sppn 101", "Digits stay the same"` },
  },
  {
    id: "flatten", diff: "hard", title: "Flatten nested lists", tags: ["recursion", "lists"],
    body: `<p>Write <code>flatten(items)</code> that turns a list with lists inside it (nested any number of levels deep) into one flat list, keeping the order.</p>${ex([["flatten([1, [2, 3], 4])", "[1, 2, 3, 4]"], ["flatten([1, [2, [3, [4]]]])", "[1, 2, 3, 4]"], ["flatten([])", "[]"]])}`,
    task: `Finish <code>flatten(items)</code>. Recursion makes this easy.`,
    starter: `def flatten(items):\n    return items\n\n\nprint(flatten([1, [2, [3, [4]]]]))\n`,
    solution: `def flatten(items):\n    out = []\n    for x in items:\n        if isinstance(x, list):\n            out.extend(flatten(x))\n        else:\n            out.append(x)\n    return out\n\n\nprint(flatten([1, [2, [3, [4]]]]))\n`,
    hint: `Loop over the items. If one is a list (<code>isinstance(x, list)</code>), flatten <i>it</i> and <code>extend</code> the result; otherwise <code>append</code> it.`,
    check: { test: `assert flatten([1, [2, 3], 4]) == [1, 2, 3, 4], "flatten([1, [2, 3], 4]) should be [1, 2, 3, 4]"
assert flatten([1, [2, [3, [4]]]]) == [1, 2, 3, 4], "Handle any depth"
assert flatten([]) == [], "An empty list stays empty"
assert flatten([[["a"]], "b"]) == ["a", "b"], "Works with strings too"
assert flatten([[], [1], [[]]]) == [1], "Empty lists inside just disappear"` },
  },
  {
    id: "two-sum", diff: "hard", title: "Two Sum (fast)", tags: ["dictionaries", "big-O", "interviews"],
    body: `<p>Write <code>two_sum(nums, target)</code> that returns the indexes <code>[i, j]</code> (with <code>i &lt; j</code>) of the two numbers that add up to <code>target</code>, or <code>None</code> if there aren't any. It must be fast: the checker uses a list of 200,000 numbers.</p>${ex([["two_sum([2, 7, 11, 15], 9)", "[0, 1]"], ["two_sum([3, 2, 4], 6)", "[1, 2]"], ["two_sum([1, 2], 10)", "None"]])}`,
    task: `Finish <code>two_sum(nums, target)</code> in a single pass with a dictionary.`,
    starter: `def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return None   # correct, but far too slow for big lists\n\n\nprint(two_sum([2, 7, 11, 15], 9))\n`,
    solution: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return None\n\n\nprint(two_sum([2, 7, 11, 15], 9))\n`,
    hint: `Keep a dictionary of number → index. For each number, check if <code>target - n</code> is already in it.`,
    check: { test: `assert two_sum([2, 7, 11, 15], 9) == [0, 1], "two_sum([2, 7, 11, 15], 9) should be [0, 1]"
assert two_sum([3, 2, 4], 6) == [1, 2], "two_sum([3, 2, 4], 6) should be [1, 2]"
assert two_sum([1, 2], 10) is None, "Return None when no pair exists"
_big = list(range(0, 400000, 2))
assert two_sum(_big, _big[-1] + _big[-2]) == [199998, 199999], "Must find the last pair quickly"` },
  },
  {
    id: "failed-logins", diff: "hard", title: "Failed logins by IP", tags: ["regex", "dictionaries", "security"],
    body: `<p>You're given a server log as one big string. Write <code>failed_by_ip(log)</code> that returns a dictionary of <b>IP address → number of failed logins</b>. Only count lines that contain <code>Failed password</code>.</p>
<pre>Failed password for root from 203.0.113.7 port 22
Accepted password for ayan from 10.0.0.5 port 22
Failed password for admin from 203.0.113.7 port 22</pre>
<p>That log should give <code>{"203.0.113.7": 2}</code>.</p>`,
    task: `Finish <code>failed_by_ip(log)</code>.`,
    starter: `import re\n\nLOG = """Failed password for root from 203.0.113.7 port 22\nAccepted password for ayan from 10.0.0.5 port 22\nFailed password for admin from 203.0.113.7 port 22\nFailed password for test from 198.51.100.23 port 22"""\n\n\ndef failed_by_ip(log):\n    return {}\n\n\nprint(failed_by_ip(LOG))\n`,
    solution: `import re\n\nLOG = """Failed password for root from 203.0.113.7 port 22\nAccepted password for ayan from 10.0.0.5 port 22\nFailed password for admin from 203.0.113.7 port 22\nFailed password for test from 198.51.100.23 port 22"""\n\n\ndef failed_by_ip(log):\n    counts = {}\n    for ip in re.findall(r"Failed password for \\S+ from (\\d+\\.\\d+\\.\\d+\\.\\d+)", log):\n        counts[ip] = counts.get(ip, 0) + 1\n    return counts\n\n\nprint(failed_by_ip(LOG))\n`,
    hint: `<code>re.findall(r"Failed password for \\S+ from (\\d+\\.\\d+\\.\\d+\\.\\d+)", log)</code> gives every failed IP. Count them with a dictionary.`,
    check: { test: `assert failed_by_ip(LOG) == {"203.0.113.7": 2, "198.51.100.23": 1}, "Count each IP on 'Failed password' lines only"
assert failed_by_ip("Accepted password for a from 1.2.3.4 port 22") == {}, "No failures gives an empty dictionary"
assert failed_by_ip("Failed password for x from 9.9.9.9 port 22") == {"9.9.9.9": 1}, "Count a single failure"` },
  },
];
