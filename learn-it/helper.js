// Beginner helpers: plain-English definitions for coding words, error messages translated
// into normal language, and quick checks for the classic first-week mistakes.

/* ---------------- glossary ---------------- */
// words: what to look for in lesson text. def: plain definition. Track-specific overrides in `by`.
export const GLOSSARY = [
  { words: ["variable", "variables"], def: "A named box that holds a value, so you can use the name later instead of retyping the value." },
  { words: ["value", "values"], def: "A piece of data, like the number 42, the text \"hi\", or True." },
  { words: ["string", "strings"], def: "Text. In code it goes inside quotes, like \"hello\"." },
  { words: ["integer", "integers", "int"], def: "A whole number with no decimal point, like 7 or -3." },
  { words: ["float", "floats", "double", "decimal"], def: "A number with a decimal point, like 3.6." },
  { words: ["boolean", "booleans", "bool"], def: "A value that is only ever True or False (yes or no)." },
  { words: ["type", "types", "data type"], def: "What kind of value something is: a number, text, true/false, a list, and so on." },
  { words: ["function", "functions"], def: "A named set of steps you can reuse. You give it inputs and it can give back a result." },
  { words: ["method", "methods"], def: "A function that belongs to a thing, used with a dot, like name.upper()." },
  { words: ["parameter", "parameters"], def: "The input names a function expects. In def greet(name), name is the parameter." },
  { words: ["argument", "arguments"], def: "The actual value you pass into a function when you use it. In greet(\"Ayan\"), \"Ayan\" is the argument." },
  { words: ["return", "returns"], def: "Handing a result back from a function to the code that called it. Different from printing!" },
  { words: ["loop", "loops", "iterate", "iteration"], def: "Code that repeats: once for each item, or as long as something stays true." },
  { words: ["list", "lists"], def: "Many values in order, inside square brackets: [1, 2, 3].", by: { web: "A set of bullet points (<ul>) or numbered points (<ol>) on a web page." } },
  { words: ["array", "arrays"], def: "A list of values in order. Positions start at 0." },
  { words: ["index", "indexes"], def: "A position number in a list. Counting starts at 0, so the first item is at index 0.", by: { sql: "A lookup shortcut that lets the database find rows fast, like the index at the back of a book." } },
  { words: ["dictionary", "dictionaries"], def: "Pairs of key → value, like a contacts list: you look things up by name, not by position." },
  { words: ["key", "keys"], def: "The label you use to look something up, like the word in a dictionary." },
  { words: ["object", "objects"], def: "A bundle of related data (and actions) in one thing, like a user with a name and an email." },
  { words: ["class", "classes"], def: "A blueprint for making objects, like a cookie cutter for cookies.", by: { web: "A label you add to HTML elements (class=\"note\") so CSS can style all of them at once." } },
  { words: ["constructor"], def: "The setup code that runs when a new object is made from a class." },
  { words: ["instance"], def: "One object made from a class. Each cookie is an instance of the cookie cutter." },
  { words: ["inheritance", "inherits", "extends"], def: "When one class starts with everything from another class, then adds or changes things." },
  { words: ["exception", "exceptions"], def: "An error that happens while the code runs. You can catch it so the program doesn't crash." },
  { words: ["syntax"], def: "The grammar rules of a language: where the brackets, quotes, colons and semicolons go." },
  { words: ["indent", "indented", "indentation"], def: "Spaces at the start of a line. In Python they show which lines belong together (use 4 spaces)." },
  { words: ["condition", "conditions"], def: "A yes/no question in code, like age >= 18." },
  { words: ["operator", "operators"], def: "A symbol that does something with values, like + (add), == (is equal) or > (greater than)." },
  { words: ["expression"], def: "Any bit of code that works out to a value, like 2 + 3 or name.upper()." },
  { words: ["statement", "statements"], def: "One complete instruction, like one line that prints something." },
  { words: ["compiler", "compile", "compiles"], def: "A tool that checks your code and translates it into something the computer can run. Java does this before running." },
  { words: ["output"], def: "What your program shows when it runs: it appears in the box under your code." },
  { words: ["console"], def: "The text output area where printed messages show up." },
  { words: ["comment", "comments"], def: "A note for humans that the computer ignores. In Python it starts with #, in JavaScript and Java with //." },
  { words: ["module", "library", "import"], def: "Ready-made code someone else wrote that you can pull into your program." },
  { words: ["recursion", "recursive"], def: "A function that solves a problem by calling itself on a smaller piece of it." },
  { words: ["algorithm", "algorithms"], def: "A step-by-step recipe for solving a problem." },
  { words: ["tag", "tags"], def: "The pieces of HTML in angle brackets, like <p> to start a paragraph and </p> to end it." },
  { words: ["element", "elements"], def: "One piece of a web page: an opening tag, its content and its closing tag." },
  { words: ["attribute", "attributes"], def: "Extra info inside an HTML tag, like href=\"...\" on a link or alt=\"...\" on an image." },
  { words: ["selector", "selectors"], def: "The part of a CSS rule that says which elements to style, like h1 or .note." },
  { words: ["property", "properties"], def: "A named setting, like color or font-size in CSS, or name on an object." },
  { words: ["query", "queries"], def: "A question you ask a database, written in SQL." },
  { words: ["table", "tables"], def: "Data laid out in rows and columns, like a spreadsheet." },
  { words: ["row", "rows"], def: "One line across a table: one record, like one student." },
  { words: ["column", "columns"], def: "One field down a table, like everyone's name or everyone's GPA." },
  { words: ["database", "databases"], def: "An organized place to store data in tables so you can search it." },
  { words: ["null"], def: "Means \"empty\" or \"no value here\"." },
  { words: ["primary key"], def: "A column that uniquely identifies each row, like a student ID number." },
  { words: ["aggregate", "aggregates"], def: "A calculation over many rows that gives one answer, like COUNT or AVG." },
  { words: ["API", "APIs"], def: "A way for programs to talk to each other, usually by sending data over the internet." },
  { words: ["JSON"], def: "A text format for sending data, which looks like {\"name\": \"Ayan\"}." },
  { words: ["regex", "regular expression", "regular expressions"], def: "A search pattern for text, like a super-powered Ctrl+F." },
  { words: ["promise", "promises"], def: "An IOU for a value that arrives later, like an order ticket at a restaurant." },
  { words: ["callback", "callbacks"], def: "A function you hand to other code so it can call it later." },
  { words: ["DOM"], def: "The browser's live model of the page. JavaScript uses it to find and change elements." },
  { words: ["event", "events"], def: "Something that happens on the page, like a click or a key press, that code can react to." },
  { words: ["browser"], def: "The app you use to visit websites, like Chrome, Safari or Edge." },
  { words: ["bug", "bugs", "debug", "debugging"], def: "A mistake in code. Debugging means finding and fixing it." },
];
const TERM_INDEX = new Map();
GLOSSARY.forEach((g) => g.words.forEach((w) => TERM_INDEX.set(w.toLowerCase(), g)));
const TERM_RE = new RegExp(`\\b(${[...TERM_INDEX.keys()].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");

export function define(word, track) {
  const g = TERM_INDEX.get(String(word).toLowerCase().trim().replace(/[?.!]+$/, ""));
  if (!g) return null;
  return (g.by && g.by[track]) || g.def;
}

const escAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Underline the first use of each coding word in a block of lesson text, with a tap/hover definition.
export function glossify(root, track, used = new Set(), max = 7) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest("pre, code, a, button, .term, b.k, .howto") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (let node of nodes) {
    while (node && used.size < max) {
      const m = TERM_RE.exec(node.nodeValue);
      if (!m) break;
      const g = TERM_INDEX.get(m[1].toLowerCase());
      const tail = node.nodeValue.slice(m.index + m[0].length);
      // skip everyday-English uses: "a list of things", "type your code", "a table of contents"
      const everyday = /^\s+of\b/i.test(tail) || (/^types?$/i.test(m[1]) && (/^\s+(your|it|the|in|a|this|out)\b/i.test(tail) || /^\s*$/.test(tail))) || (/^returns?$/i.test(m[1]) && /^\s+(to|home)\b/i.test(tail));
      if (used.has(g) || everyday) { // already explained: keep searching after this word
        const rest = node.splitText(m.index + m[0].length); node = rest; continue;
      }
      used.add(g);
      const after = node.splitText(m.index); const rest = after.splitText(m[0].length);
      const span = document.createElement("span");
      span.className = "term"; span.tabIndex = 0; span.textContent = after.nodeValue;
      span.setAttribute("data-def", (g.by && g.by[track]) || g.def);
      span.setAttribute("role", "button"); span.setAttribute("aria-label", `${after.nodeValue}: ${escAttr((g.by && g.by[track]) || g.def)}`);
      after.replaceWith(span);
      node = rest;
    }
  }
  return used;
}

/* ---------------- error messages in plain English ---------------- */
const code = (s) => `<code>${String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))}</code>`;
const CURLY = /[“”‘’]/;

const RULES = {
  python: [
    [/invalid character '([“”‘’])'|invalid character.*[“”‘’]/, () => `Your code has a curly “smart” quote in it (often from copying out of a document). Code only understands straight quotes: ${code('"')} or ${code("'")}. Delete it and type the quote again.`],
    [/NameError: name '(\w+)' is not defined/, (m) => `Python doesn't know anything called ${code(m[1])}. Usually it's one of these: a typo or wrong capital letter (${code("Print")} is not ${code("print")}); text that's missing its quotes (write ${code(`"${m[1]}"`)} if you meant the word); or you used it before creating it.`],
    [/IndentationError: expected an indented block/, () => `After a line that ends in a colon ${code(":")} (like if, for, def), the next line must be pushed in with 4 spaces. That's how Python knows it belongs inside.`],
    [/IndentationError: unexpected indent/, () => `A line has spaces at the start that it shouldn't. Only lines <i>inside</i> an if/for/def/class should be indented. Move it back to line up with the lines around it.`],
    [/IndentationError|TabError|unindent does not match/, () => `The spaces at the start of your lines don't line up. Lines that belong together must start at exactly the same spot. Use 4 spaces per level (the Tab key does this for you here).`],
    [/unterminated string|EOL while scanning|unterminated triple-quoted/, () => `A piece of text is missing its closing quote. Every ${code('"')} that starts text needs a matching ${code('"')} at the end.`],
    [/expected ':'/, () => `Lines starting with ${code("if")}, ${code("elif")}, ${code("else")}, ${code("for")}, ${code("while")}, ${code("def")} or ${code("class")} must end with a colon ${code(":")}.`],
    [/'\(' was never closed|'\[' was never closed|'\{' was never closed|unexpected EOF|was never closed/, () => `A bracket was opened but never closed. Count your ${code("(")} and ${code(")")}: they must come in pairs.`],
    [/unmatched '\)'|unmatched/, () => `There's a closing bracket with no opening one. Check your brackets come in pairs.`],
    [/Perhaps you forgot a comma/, () => `Python found two things next to each other with nothing between them. You're probably missing a comma, a ${code("+")}, or quotes around text.`],
    [/SyntaxError/, () => `Python couldn't understand the grammar of a line. Look at the line number in red and check for a missing bracket, quote, colon or comma.`],
    [/can only concatenate str \(not "(\w+)"\) to str/, (m) => `You tried to join text and a ${m[1] === "int" || m[1] === "float" ? "number" : m[1]} with ${code("+")}. Python won't mix them. Turn it into text with ${code("str(...)")}, or use an f-string like ${code('f"Score: {score}"')}.`],
    [/unsupported operand type/, () => `You did math with two things that don't mix, like a number and text. Check both sides are numbers. Use ${code("int(...)")} or ${code("float(...)")} to convert text that holds a number.`],
    [/missing (\d+) required positional argument/, () => `You called a function without giving it all the inputs it needs. Look at its ${code("def")} line to see how many it expects. For functions inside a class, the first one is ${code("self")}, and Python fills that in for you.`],
    [/takes (\d+) positional arguments? but (\d+) (were|was) given/, (m) => `You gave a function ${m[2]} input(s), but it only accepts ${m[1]}. If it's inside a class, did you forget ${code("self")} as the first parameter in its ${code("def")} line?`],
    [/'(\w+)' object is not callable/, (m) => `You put ${code("( )")} after something that isn't a function (a ${m[1]}). Maybe you reused a function's name as a variable name.`],
    [/'(\w+)' object is not subscriptable/, (m) => `You used ${code("[ ]")} on a ${m[1]}, which can't be indexed. Square brackets work on lists, strings and dictionaries.`],
    [/'(\w+)' object is not iterable/, (m) => `You tried to loop over a ${m[1]}, which isn't a collection. You can loop over a list, a string, or ${code("range(...)")}.`],
    [/ZeroDivisionError/, () => `You divided by zero, which math doesn't allow. Check the number on the right of ${code("/")} or ${code("%")}.`],
    [/IndexError/, () => `You asked for a position that doesn't exist. Lists start counting at 0, so a list of 3 items has positions 0, 1 and 2, and there's no position 3.`],
    [/KeyError: (.+)/, (m) => `${code(m[1])} isn't in the dictionary (yet). Add it first, or use ${code(".get(key, 0)")} which gives a default instead of crashing.`],
    [/'NoneType' object has no attribute/, () => `Something you expected to hold a value is actually ${code("None")} (empty). A common cause: a function that forgot to ${code("return")} its result.`],
    [/'(\w+)' object has no attribute '(\w+)'/, (m) => `A ${m[1]} doesn't have anything called ${code(m[2])}. Check the spelling. If it's your own class, make sure you set ${code(`self.${m[2]}`)} in ${code("__init__")} or defined a ${code(`def ${m[2]}`)} method.`],
    [/invalid literal for int\(\)/, () => `You tried to turn text into a number, but the text isn't a number (like ${code('int("abc")')}).`],
    [/ValueError/, () => `The value had the right type but didn't make sense for what you asked. Read the message for what it expected.`],
    [/RecursionError/, () => `Your function kept calling itself forever. It needs a stop case: an ${code("if")} at the top that returns without calling itself again.`],
    [/UnboundLocalError/, () => `You changed a variable inside a function that was created outside it. Pass it in as a parameter, or create it inside the function.`],
    [/ModuleNotFoundError|No module named/, () => `That library isn't available here. The lessons only need what's built into Python.`],
    [/AssertionError/, () => `A check inside the code failed. Read the message after it for what was expected.`],
  ],
  javascript: [
    [/Invalid or unexpected token/, (m, src) => CURLY.test(src) ? `Your code has a curly “smart” quote in it. Code only understands straight quotes: ${code('"')}, ${code("'")} or backticks ${code("`")}. Retype that quote.` : `There's a character JavaScript doesn't understand. Often a quote that isn't closed, or a stray symbol.`],
    [/ReferenceError: (\w+) is not defined/, (m) => `JavaScript doesn't know anything called ${code(m[1])}. Check the spelling and capitals (${code("console")} not ${code("Console")}), put quotes around it if it's meant to be text, or create it first with ${code("let")} or ${code("const")}.`],
    [/Cannot access '(\w+)' before initialization/, (m) => `You used ${code(m[1])} on a line <i>above</i> the line that creates it. Move the ${code("let")}/${code("const")} line higher.`],
    [/Assignment to constant variable/, () => `You tried to change a variable made with ${code("const")}, which can't be changed. Use ${code("let")} instead if it needs to change.`],
    [/has already been declared/, () => `You created the same variable name twice. Create it once with ${code("let")}/${code("const")}, then just use the name after that.`],
    [/TypeError: (.+) is not a function/, (m) => `You put ${code("( )")} after ${code(m[1])}, but it isn't a function. Often a misspelled method (${code("toUppercase")} should be ${code("toUpperCase")}), or calling something that's a value, not a function.`],
    [/Cannot read propert(y|ies) of (undefined|null)/, (m) => `You used a dot on something that's ${code(m[2])} (empty). The variable before the dot doesn't hold what you think. Check it was given a value, and that the name is spelled right.`],
    [/Cannot set propert(y|ies) of (undefined|null)/, (m) => `You tried to set something on a value that's ${code(m[2])} (empty). Make sure the object exists first.`],
    [/missing \) after argument list/, () => `A ${code("(")} was opened but never closed, or a quote inside the brackets isn't closed. Count your brackets and quotes on that line.`],
    [/Unexpected end of input/, () => `JavaScript reached the end of your code while something was still open, usually a ${code("{")} without its ${code("}")}, or a ${code("(")} without ${code(")")}.`],
    [/Unexpected token '?\}'?/, () => `There's an extra ${code("}")}, or something before it is unfinished. Check each ${code("{")} has exactly one matching ${code("}")}.`],
    [/Unexpected identifier|Unexpected string|Unexpected number/, () => `Two things are next to each other with nothing between them. You're probably missing a comma, a ${code("+")}, a bracket, or quotes around text.`],
    [/Unexpected token/, () => `JavaScript found a symbol where it didn't expect one. Check the line for missing or extra brackets, commas and quotes.`],
    [/Maximum call stack size exceeded/, () => `A function kept calling itself forever. Add a stop case that returns without calling itself again.`],
    [/is not iterable/, () => `You tried to loop over something that isn't a list. ${code("for...of")} works on arrays and strings.`],
    [/SyntaxError/, () => `JavaScript couldn't understand the grammar of your code. Look for missing brackets, quotes or commas.`],
    [/RangeError/, () => `A value was out of the allowed range. Read the message for what was expected.`],
  ],
  java: [
    [/illegal character: '\\u201[cdCD89]'|illegal character/, () => `Your code has a curly “smart” quote or a strange character in it. Java only understands straight quotes ${code('"')}. Retype it.`],
    [/cannot find symbol[\s\S]*?symbol:\s*(?:variable|method|class)\s+(\w+)/, (m) => `Java doesn't recognize ${code(m[1])}. Check the spelling and capital letters (Java cares: ${code("String")} and ${code("System")} start with capitals), and make sure you declared it before using it.`],
    [/cannot find symbol/, () => `Java doesn't recognize a name you used. Check spelling and capital letters, and that the variable or method exists.`],
    [/';' expected/, () => `Java needs a semicolon ${code(";")} at the end of that line. Every instruction ends with one (but not lines ending in ${code("{")} or ${code("}")}).`],
    [/'\)' expected/, () => `A ${code("(")} is missing its closing ${code(")")}.`],
    [/unclosed string literal/, () => `A piece of text is missing its closing ${code('"')}.`],
    [/reached end of file while parsing/, () => `Your code ended while a ${code("{")} was still open. Every ${code("{")} needs a matching ${code("}")}. Check you didn't delete one at the bottom.`],
    [/class, interface, enum, or record expected|class, interface, or enum expected/, () => `There's code outside of a class, usually because of an extra ${code("}")} that closed the class too early.`],
    [/incompatible types: possible lossy conversion from double to int/, () => `You put a decimal number into an ${code("int")} box, which only holds whole numbers. Make the variable a ${code("double")}, or cast it: ${code("(int) x")}.`],
    [/incompatible types: (\S+) cannot be converted to (\S+)/, (m) => `You put a ${code(m[1])} where Java wanted a ${code(m[2])}. In Java the type of a value must match the type of the box.`],
    [/incompatible types/, () => `The type of a value doesn't match where you're putting it (like text into an ${code("int")}).`],
    [/missing return statement/, () => `This method promises to return a value, but some path through it doesn't hit a ${code("return")}. Add a ${code("return")} at the end.`],
    [/might not have been initialized/, () => `A variable is used before it's been given a value. Give it a starting value when you create it, like ${code("int total = 0;")}.`],
    [/is already defined/, () => `You declared the same name twice. Declare it once (with its type), then just use the name.`],
    [/cannot be applied to given types|constructor .* in class .* cannot be applied/, () => `You called a method or constructor with the wrong number or type of inputs. Compare what you pass in with the method's definition.`],
    [/non-static .* cannot be referenced from a static context/, () => `${code("main")} is ${code("static")}, so it can only call ${code("static")} methods directly. Add ${code("static")} to your method's definition.`],
    [/should be declared in a file named/, () => `The ${code("public class")} must be named ${code("Main")} here. Rename it back to ${code("Main")}.`],
    [/is not abstract and does not override abstract method (\w+)/, (m) => `Your class promised to have a ${code(m[1])}() method (because of the interface or parent class) but doesn't. Add it, with ${code("public")} in front if it comes from an interface.`],
    [/attempting to assign weaker access privileges/, () => `Methods that come from an interface must be ${code("public")}. Add ${code("public")} in front of the method.`],
    [/ArrayIndexOutOfBoundsException|StringIndexOutOfBoundsException|IndexOutOfBoundsException/, () => `You asked for a position that doesn't exist. Positions start at 0, so the last one is ${code("length - 1")}.`],
    [/NullPointerException/, () => `You used something that's ${code("null")} (empty). Make sure the object was created with ${code("new")} or given a value first.`],
    [/ArithmeticException: \/ by zero/, () => `You divided by zero, which isn't allowed.`],
    [/NumberFormatException/, () => `You tried to turn text into a number, but the text isn't a number.`],
    [/error:/, () => `Java's compiler found a problem before running anything. The red message shows the line number and what it expected.`],
  ],
  sql: [
    [/no such column: ("?)([^"\s]+)/, (m, src) => `There's no column called ${code(m[2])}. Check the spelling against the table list in the lesson.${/"[^"]*"/.test(src) ? ` Also: text values need <b>single</b> quotes, like ${code("'Cybersecurity'")}. With double quotes, SQL thinks you mean a column name.` : ""}`],
    [/no such table: (\S+)/, (m) => `There's no table called ${code(m[1])}. The tables are ${code("students")}, ${code("courses")} and ${code("enrollments")}.`],
    [/ambiguous column name: (\S+)/, (m) => `More than one table has a column called ${code(m[1])}, so SQL doesn't know which you mean. Put the table's short name in front, like ${code("s." + m[1].split(".").pop())}.`],
    [/misuse of aggregate/, () => `You used ${code("COUNT")}/${code("AVG")}/${code("SUM")} in a ${code("WHERE")}. To filter on those, use ${code("HAVING")} after ${code("GROUP BY")} instead.`],
    [/incomplete input/, () => `Your query stops in the middle: a bracket or a quote was opened but never closed.`],
    [/unrecognized token/, (m, src) => CURLY.test(src) ? `Your query has a curly “smart” quote. SQL only understands straight single quotes ${code("'")}. Retype it.` : `There's a character SQL doesn't understand, often an unclosed quote.`],
    [/near "(\w+)": syntax error/i, (m) => `SQL got confused at ${code(m[1])}. Check the spelling of keywords and the order they go in: SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT. Also check for a missing or extra comma just before it.`],
    [/near "(.+)": syntax error/i, (m) => `SQL got confused at ${code(m[1])}. Check for a missing comma between columns, an extra comma before FROM, or a misspelled keyword.`],
    [/(\d+) values for (\d+) columns/, (m) => `You gave ${m[1]} values but the table has ${m[2]} columns. Give one value per column, in order.`],
    [/UNIQUE constraint failed/, () => `That value already exists in a column that doesn't allow duplicates.`],
    [/NOT NULL constraint failed/, () => `A column that must be filled in was left empty.`],
    [/table (\w+) already exists/, (m) => `You're creating ${code(m[1])} twice. Each Run starts fresh, so just keep one ${code("CREATE TABLE")}.`],
    [/syntax error/, () => `SQL couldn't understand the query. Check keyword spelling, commas between columns, and quotes around text.`],
  ],
};

export function explainError(track, err, src = "") {
  const rules = RULES[track];
  if (!rules || !err) return null;
  for (const [re, fn] of rules) {
    const m = String(err).match(re);
    if (m) return fn(m, src);
  }
  return null;
}

/* ---------------- quick checks for common beginner mistakes ---------------- */
export function lint(track, src) {
  const tips = [];
  const lines = src.split("\n");
  if (CURLY.test(src)) tips.push(`There's a curly “smart” quote in your code. Code needs straight quotes, so retype it.`);
  if (track === "python") {
    lines.forEach((l, i) => {
      const t = l.trim();
      if (/^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(t) && !/:\s*(#.*)?$/.test(t)) tips.push(`Line ${i + 1} starts with ${code(t.split(/\W/)[0])} but doesn't end with a colon ${code(":")}.`);
      if (/^\s*Print\s*\(/.test(l)) tips.push(`Line ${i + 1}: it's ${code("print")} with a small p. Python cares about capital letters.`);
      if (/^\s*(if|elif|while)\b[^=!<>]*[^=!<>]=[^=]/.test(l)) tips.push(`Line ${i + 1}: to <i>compare</i> use ${code("==")} (two equals). One ${code("=")} means "store a value".`);
    });
  }
  if (track === "javascript") {
    if (/\bConsole\.log|console\.Log|console\.print/.test(src)) tips.push(`It's ${code("console.log")}, all lowercase. JavaScript cares about capital letters.`);
    lines.forEach((l, i) => { if (/^\s*(if|else if|while)\s*\([^=!<>]*[^=!<>]=[^=]/.test(l)) tips.push(`Line ${i + 1}: to <i>compare</i> use ${code("===")}. One ${code("=")} means "store a value".`); });
  }
  if (track === "java") {
    lines.forEach((l, i) => {
      const t = l.trim();
      if (/^System\.out\.print/.test(t) && !/;\s*(\/\/.*)?$/.test(t)) tips.push(`Line ${i + 1} is missing a semicolon ${code(";")} at the end.`);
      if (/\bsystem\.out|System\.Out|System\.out\.Println|\bstring\s+\w+\s*=/.test(t)) tips.push(`Line ${i + 1}: check capital letters. It's ${code("System.out.println")} and ${code("String")}.`);
    });
  }
  if (track === "sql") {
    if (/=\s*"[^"]*"/.test(src)) tips.push(`Use single quotes for text values in SQL: ${code("'Cybersecurity'")}, not ${code('"Cybersecurity"')}.`);
    if (/,\s*\n?\s*FROM\b/i.test(src)) tips.push(`There's a comma right before ${code("FROM")}. The last column shouldn't have a comma after it.`);
    if (/^\s*SELECT\b/im.test(src) && !/\bFROM\b/i.test(src)) tips.push(`Your ${code("SELECT")} needs a ${code("FROM")} to say which table.`);
  }
  if (track === "web") {
    const TAGS = ["html","head","body","title","meta","link","style","script","h1","h2","h3","h4","h5","h6","p","a","img","ul","ol","li","table","thead","tbody","tr","th","td","form","input","label","button","select","option","textarea","div","span","strong","em","b","i","br","hr","nav","main","header","footer","section","article","aside","figure","figcaption","small","code","pre","blockquote","iframe","video","audio","source","svg","path"];
    const ATTRS = ["href","src","alt","id","class","style","type","name","for","placeholder","required","minlength","maxlength","target","value","width","height","lang","rel","title","onclick","action","method","colspan","rowspan","checked","disabled","min","max","aria-label","role","tabindex","charset","content","viewbox","d","fill"];
    const PROPS = ["color","background","background-color","font-size","font-weight","font-family","padding","margin","border","border-radius","display","justify-content","align-items","gap","grid-template-columns","grid-column","flex-direction","flex","transition","transform","outline","outline-offset","width","height","max-width","min-height","text-align","box-shadow","line-height","text-decoration","cursor","opacity","position","top","left","right","bottom","overflow","list-style","letter-spacing","column-gap","row-gap","flex-wrap","align-self","z-index"];
    for (const m of src.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)/g)) {
      const t = m[1].toLowerCase(); if (TAGS.includes(t)) continue;
      const fix = closest(t, TAGS); if (fix) { tips.push(`So close: ${code(`<${m[1]}>`)} isn't a real tag. Did you mean ${code(`<${fix}>`)}?`); break; }
    }
    for (const tagm of src.matchAll(/<[a-zA-Z][^>]*>/g)) for (const m of tagm[0].matchAll(/\s([a-zA-Z-]+)\s*=/g)) {
      const at = m[1].toLowerCase(); if (ATTRS.includes(at) || at.startsWith("data-") || at.startsWith("aria-") || at.startsWith("on")) continue;
      const fix = closest(at, ATTRS); if (fix) { tips.push(`So close: ${code(m[1])} should be ${code(fix)}.`); break; }
    }
    for (const blk of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) for (const m of blk[1].matchAll(/[{;]\s*([a-zA-Z-]+)\s*:/g)) {
      const pr = m[1].toLowerCase(); if (PROPS.includes(pr) || pr.startsWith("--")) continue;
      const fix = closest(pr, PROPS); if (fix) { tips.push(`So close: the CSS property ${code(m[1])} should be ${code(fix)}.`); break; }
    }
    for (const tag of ["h1", "h2", "p", "ul", "ol", "li", "table", "tr", "form", "style", "script", "div", "nav", "main", "header", "footer"]) {
      const open = (src.match(new RegExp(`<${tag}(\\s[^>]*)?>`, "gi")) || []).length;
      const close = (src.match(new RegExp(`</${tag}>`, "gi")) || []).length;
      if (open > close) { tips.push(`You opened ${open} ${code(`<${tag}>`)} but closed only ${close}. Each one needs a ${code(`</${tag}>`)}.`); break; }
    }
  }
  return [...new Set(tips)].slice(0, 3);
}

/* ---------------- "so close" detection ---------------- */
// Damerau-Levenshtein (optimal string alignment): how many single-character edits apart two strings are.
export function editDistance(a, b) {
  a = String(a); b = String(b);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// The candidate closest to `word`, if it's close enough to be a typo.
export function closest(word, candidates) {
  let best = null, bestD = Infinity;
  const limit = word.length <= 4 ? 1 : word.length <= 8 ? 2 : 3;
  for (const c of new Set(candidates)) {
    if (!c || c === word) continue;
    const dd = c.toLowerCase() === word.toLowerCase() ? 0.5 : editDistance(word, c);
    if (dd < bestD) { bestD = dd; best = c; }
  }
  return bestD <= limit ? best : null;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function charName(ch) {
  const names = { " ": "a space", ",": "a comma", ".": "a period", "!": "an exclamation mark", "?": "a question mark", ":": "a colon", ";": "a semicolon", "'": "an apostrophe", '"': "a quote", "-": "a dash", "(": "a bracket (", ")": "a bracket )" };
  if (names[ch]) return names[ch];
  if (/[a-z]/i.test(ch)) return `the letter <b>${esc(ch)}</b>`;
  if (/\d/.test(ch)) return `the number <b>${esc(ch)}</b>`;
  return `<b>${esc(ch)}</b>`;
}
const show = (s, from, to) => `<code class="near-line">${esc(s.slice(0, from))}${from === to ? `<mark class="gap" title="something is missing here"></mark>` : `<mark>${esc(s.slice(from, to))}</mark>`}${esc(s.slice(to))}</code>`;

// Explain exactly how one line differs from what it should be.
export function lineHint(got, want) {
  let p = 0; while (p < got.length && p < want.length && got[p] === want[p]) p++;
  let s = 0; while (s < got.length - p && s < want.length - p && got[got.length - 1 - s] === want[want.length - 1 - s]) s++;
  const gMid = got.slice(p, got.length - s), wMid = want.slice(p, want.length - s);
  const where = p === 0 ? "at the start" : s === 0 ? "at the end" : `after <b>${esc(want.slice(Math.max(0, p - 12), p).trimStart())}</b>`;
  let why;
  if (got.toLowerCase() === want.toLowerCase()) why = `Just the capital letters are different. Code cares about capitals, so <b>${esc(gMid)}</b> should be <b>${esc(wMid)}</b>.`;
  else if (!gMid && wMid) why = `You're missing ${wMid.length === 1 ? charName(wMid) : `<b>${esc(wMid)}</b>`} ${where}.`;
  else if (gMid && !wMid) why = `There's an extra ${gMid.length === 1 ? charName(gMid) : `<b>${esc(gMid)}</b>`} ${where}.`;
  else if (gMid.length === 2 && wMid.length === 2 && gMid[0] === wMid[1] && gMid[1] === wMid[0]) why = `Two letters are swapped: <b>${esc(gMid)}</b> should be <b>${esc(wMid)}</b>.`;
  else if (gMid.replace(/\s/g, "") === wMid.replace(/\s/g, "")) why = `Only the spacing is different ${where}.`;
  else why = `You have <b>${esc(gMid)}</b> where it should say <b>${esc(wMid)}</b>.`;
  return `${why}<span class="near-cmp"><span>You printed</span>${show(got, p, got.length - s)}<span>It should be</span>${show(want, p, want.length - s)}</span>`;
}

// Compare a whole program's output with the expected output. Returns { close, msg } or null if they match.
export function compareOutput(got, want) {
  const clean = (t) => String(t).replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n+$/, "").split("\n");
  const G = clean(got), W = clean(want);
  if (G.join("\n") === W.join("\n")) return null;
  if (!W.join("").trim()) return null;
  if (!G.join("").trim()) return { close: false, msg: "Your code didn't print anything yet." };
  const diffs = []; for (let i = 0; i < Math.max(G.length, W.length); i++) if (G[i] !== W[i]) diffs.push(i);
  const i = diffs[0];
  // a whole line missing or extra, with everything else right
  if (G.length === W.length - 1 && G.slice(i).join("\n") === W.slice(i + 1).join("\n"))
    return { close: true, msg: `Everything you printed is right, but you're missing ${W.length === 1 ? "the line" : `line ${i + 1}`}: <code>${esc(W[i])}</code>.` };
  if (G.length === W.length + 1 && G.slice(i + 1).join("\n") === W.slice(i).join("\n"))
    return { close: true, msg: `Almost: there's an extra line ${i + 1} (<code>${esc(G[i])}</code>) that shouldn't be printed.` };
  if (G.length === W.length && diffs.length === 2 && G[diffs[0]] === W[diffs[1]] && G[diffs[1]] === W[diffs[0]])
    return { close: true, msg: `You printed the right lines, just in the wrong order. <code>${esc(W[diffs[0]])}</code> should come first.` };
  if (G.length !== W.length) return { close: false, msg: `You printed ${G.length} line${G.length === 1 ? "" : "s"}, but it should be ${W.length}.` };
  // a different number is a logic mistake, not a typo, so never call it "close"
  const numericDiff = (g, w) => {
    let p = 0; while (p < g.length && p < w.length && g[p] === w[p]) p++;
    let s = 0; while (s < g.length - p && s < w.length - p && g[g.length - 1 - s] === w[w.length - 1 - s]) s++;
    const a = g.slice(Math.max(0, p - 1), g.length - s + 1), b = w.slice(Math.max(0, p - 1), w.length - s + 1);
    return /\d/.test(a + b) && /^[\d.\-\s,\[\]e]*$/.test(g.slice(p, g.length - s) + w.slice(p, w.length - s));
  };
  const near = diffs.every((k) => !numericDiff(G[k], W[k]) && editDistance(G[k], W[k]) <= Math.max(2, Math.ceil(W[k].length * 0.25)));
  if (!near) return { close: false, msg: null };
  const more = diffs.length > 1 ? ` <br>(${diffs.length - 1} more line${diffs.length > 2 ? "s have" : " has"} a small difference too.)` : "";
  return { close: true, msg: `${diffs.length === 1 && G.length > 1 ? `Line ${i + 1}: ` : ""}${lineHint(G[i], W[i])}${more}` };
}

// Typo'd names in error messages: "Pritn is not defined" → print.
const BUILTINS = {
  python: ["print", "len", "range", "input", "int", "str", "float", "list", "dict", "set", "tuple", "sorted", "sum", "min", "max", "abs", "round", "True", "False", "None", "append", "upper", "lower", "split", "join", "strip", "replace", "items", "keys", "values", "get", "enumerate", "zip", "isinstance", "open", "self", "return", "format", "startswith", "endswith", "count", "index"],
  javascript: ["console", "log", "length", "push", "pop", "map", "filter", "reduce", "forEach", "includes", "indexOf", "slice", "splice", "toUpperCase", "toLowerCase", "trim", "split", "join", "JSON", "parse", "stringify", "Math", "floor", "Number", "String", "Object", "entries", "keys", "values", "Promise", "document", "getElementById", "addEventListener", "textContent", "true", "false", "null", "undefined", "const", "let", "return", "function"],
  java: ["System", "out", "println", "print", "printf", "String", "Math", "Integer", "Double", "length", "charAt", "substring", "indexOf", "toLowerCase", "toUpperCase", "equals", "ArrayList", "HashMap", "Map", "List", "Arrays", "main", "args", "int", "double", "boolean", "true", "false", "null", "return", "static", "public", "class", "new"],
  sql: ["SELECT", "FROM", "WHERE", "ORDER", "BY", "GROUP", "HAVING", "LIMIT", "JOIN", "LEFT", "INNER", "ON", "AND", "OR", "NOT", "IN", "LIKE", "AS", "COUNT", "AVG", "SUM", "MIN", "MAX", "ROUND", "DESC", "ASC", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE", "INDEX", "UNIQUE", "PRIMARY", "KEY", "NULL", "IS", "DISTINCT", "WITH", "CASE", "WHEN", "THEN", "ELSE", "END", "OVER", "PARTITION", "RANK", "LAG", "UNION", "EXCEPT", "INTERSECT", "EXPLAIN", "QUERY", "PLAN",
    "students", "courses", "enrollments", "id", "name", "major", "year", "gpa", "city", "code", "title", "credits", "dept", "student_id", "course_id", "semester", "grade"],
};
export function typoHint(track, err, names = []) {
  const e = String(err);
  const pats = {
    python: [/NameError: name '(\w+)' is not defined/, /has no attribute '(\w+)'/],
    javascript: [/ReferenceError: (\w+) is not defined/, /TypeError: (?:[\w.]+\.)?(\w+) is not a function/, /\(reading '(\w+)'\)/],
    java: [/symbol:\s*(?:variable|method|class)\s+(\w+)/],
    sql: [/no such column: (?:\w+\.)?(\w+)/, /no such table: (\w+)/, /near "(\w+)": syntax error/i],
  }[track] || [];
  for (const re of pats) {
    const m = e.match(re); if (!m) continue;
    const typed = m[1];
    if (names.includes(typed)) continue; // it's a real name from the answer, just not written yet
    const said = e.match(/Did you mean:? '?(\w+)'?\??/);
    const fix = said ? said[1] : closest(typed, [...(BUILTINS[track] || []), ...names]);
    if (!fix) continue;
    if (track === "sql" && /syntax error/.test(re.source) && fix.toUpperCase() === typed.toUpperCase()) continue;
    const caps = fix.toLowerCase() === typed.toLowerCase();
    return `So close! You typed ${code(typed)} but it should be ${code(fix)}. ${caps ? "Only the capital letters are off, and code cares about capitals." : "Looks like a small typo."}`;
  }
  return null;
}

// Misspelled method/property names that don't crash (JavaScript gives undefined): ".lenght" → ".length".
export function codeTypo(track, src, names = []) {
  const known = new Set([...(BUILTINS[track] || []), ...names]);
  for (const m of String(src).matchAll(/\.([A-Za-z_]\w*)/g)) {
    const w = m[1]; if (known.has(w)) continue;
    const fix = closest(w, [...known]);
    if (fix) return `So close! ${code("." + w)} should be ${code("." + fix)}. ${fix.toLowerCase() === w.toLowerCase() ? "Only the capital letters are off, and code cares about capitals." : "Looks like a small typo."}`;
  }
  return null;
}
