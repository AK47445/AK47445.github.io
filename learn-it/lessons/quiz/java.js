// Multiple-choice questions for each Java lesson: [question, [choices], index of the right one, why].
// The correct answer is written first here; the app shuffles choices when showing them.
export default {
  hello: [
    ["Where does a Java program start running?", ["The <code>main</code> method", "The first line of the file", "Any method named start", "The class name"], 0, "public static void main(String[] args) is the starting point."],
    ["Which line prints text in Java?", ["<code>System.out.println(\"Hi\");</code>", "<code>print(\"Hi\")</code>", "<code>console.log(\"Hi\");</code>", "<code>echo \"Hi\";</code>"], 0, "And don't forget the semicolon."],
    ["What must end most Java statements?", ["<code>;</code>", "<code>:</code>", "A new line is enough", "<code>.</code>"], 0, "Missing semicolons are the #1 Java beginner error."],
  ],
  types: [
    ["Which type holds a whole number?", ["<code>int</code>", "<code>String</code>", "<code>double</code>", "<code>boolean</code>"], 0, "double holds decimals, boolean holds true/false."],
    ["Which is correct?", ["<code>String major = \"Cyber\";</code>", "<code>string major = \"Cyber\";</code>", "<code>major = \"Cyber\"</code>", "<code>String major = Cyber;</code>"], 0, "String has a capital S, and text needs quotes."],
    ["Why does Java make you write the type?", ["So the compiler can catch mistakes before running", "To make code longer", "For comments", "It's optional"], 0, "Types are checked at compile time."],
  ],
  operators: [
    ["What is <code>17 / 5</code> in Java (both ints)?", ["3", "3.4", "4", "2"], 0, "Integer division drops the decimal."],
    ["How do you get 3.4 from 17 and 5?", ["<code>(double) 17 / 5</code>", "<code>17 // 5</code>", "<code>17 % 5</code>", "<code>int(17 / 5)</code>"], 0, "Cast one side to double first."],
    ["What is <code>17 % 5</code>?", ["2", "3", "3.4", "0"], 0, "% is the remainder."],
  ],
  strings: [
    ["What does <code>\"Ayan@PSU.edu\".indexOf(\"@\")</code> return?", ["4", "5", "\"@\"", "true"], 0, "It returns the position of the @ (counting from 0)."],
    ["How should you compare two Strings in Java?", ["<code>a.equals(b)</code>", "<code>a == b</code>", "<code>a = b</code>", "<code>a.compare(b) == true</code>"], 0, "== checks if they're the same object, not the same text."],
    ["What does <code>\"hello\".substring(0, 2)</code> return?", ["\"he\"", "\"hel\"", "\"el\"", "\"lo\""], 0, "From index 0 up to (not including) 2."],
  ],
  conditions: [
    ["Which means \"between 200 and 299\"?", ["<code>code &gt;= 200 &amp;&amp; code &lt;= 299</code>", "<code>200 &lt;= code &lt;= 299</code>", "<code>code == 200..299</code>", "<code>code &gt;= 200 || code &lt;= 299</code>"], 0, "Java can't chain comparisons. Use &&."],
    ["What does <code>else</code> do?", ["Runs when none of the conditions above were true", "Runs every time", "Ends the program", "Starts a loop"], 0, "It's the catch-all."],
    ["What is <code>switch</code> good for?", ["Choosing between many exact values", "Loops", "Swapping variables", "Catching errors"], 0, "e.g. different actions for each day of the week."],
  ],
  loops: [
    ["What does <code>i++</code> do?", ["Adds 1 to i", "Doubles i", "Prints i", "Compares i"], 0, "Short for i = i + 1."],
    ["How many times does <code>for (int i = 0; i &lt; 5; i++)</code> run?", ["5", "4", "6", "Forever"], 0, "i takes 0, 1, 2, 3, 4."],
    ["What does a for-each loop <code>for (int t : temps)</code> do?", ["Goes through every item in temps", "Counts to t", "Loops forever", "Only the first item"], 0, "t is each value in turn."],
  ],
  arrays: [
    ["What is <code>temps.length</code> for <code>{72, 65, 91}</code>?", ["3", "2", "91", "4"], 0, "length is how many items. (No brackets for arrays.)"],
    ["What's the last valid index of an array of length 6?", ["5", "6", "7", "0"], 0, "Indexes go from 0 to length − 1."],
    ["Can a Java array change size after it's made?", ["No, use ArrayList for that", "Yes, with push", "Yes, with append", "Only if it's empty"], 0, "Arrays have a fixed size."],
  ],
  methods: [
    ["What does <code>static boolean isPrime(int n)</code> return?", ["true or false", "A number", "Nothing", "A String"], 0, "The word before the name is the return type."],
    ["What does <code>void</code> mean?", ["The method returns nothing", "The method is empty", "It's private", "It returns null"], 0, "void methods just do something."],
    ["Why is <code>main</code>'s helper method marked <code>static</code>?", ["So main can call it without creating an object", "To make it faster", "To make it private", "It's required for all methods"], 0, "Static methods belong to the class itself."],
  ],
  classes: [
    ["What does a constructor do?", ["Sets up a new object's fields", "Deletes an object", "Prints the object", "Is a type of loop"], 0, "It runs when you use new."],
    ["What does <code>this.name = name;</code> mean?", ["Store the parameter in this object's field", "Compare two names", "Print the name", "Create a new class"], 0, "this refers to the current object."],
    ["What does <code>private</code> on a field do?", ["Only code inside the class can use it", "Hides it from the compiler", "Makes it constant", "Makes it static"], 0, "That's called encapsulation."],
  ],
  inheritance: [
    ["What does <code>class Circle extends Shape</code> mean?", ["Circle inherits everything from Shape", "Shape inherits from Circle", "Circle copies Shape's file", "Circle replaces Shape"], 0, "A Circle is a Shape."],
    ["What is overriding?", ["A child class giving its own version of a parent's method", "Deleting a method", "Calling two methods", "Making a method static"], 0, "Each shape computes area its own way."],
    ["What is polymorphism?", ["One variable type (Shape) working with many classes", "Having many files", "Using many loops", "Many constructors"], 0, "s.area() runs the right version for each shape."],
  ],
  collections: [
    ["Which grows as you add items?", ["<code>ArrayList</code>", "An array <code>int[]</code>", "<code>String</code>", "<code>int</code>"], 0, "ArrayList resizes automatically."],
    ["Why <code>Map&lt;String, Integer&gt;</code> and not <code>&lt;String, int&gt;</code>?", ["Collections hold objects, so use Integer", "int is too small", "It's a typo either way", "Integer is faster"], 0, "Integer is the object version of int."],
    ["What does <code>getOrDefault(w, 0)</code> do?", ["Returns w's value, or 0 if w isn't a key", "Deletes w", "Always returns 0", "Adds w with value 0 and returns null"], 0, "Handy for counting."],
  ],
  exceptions: [
    ["What does <code>Integer.parseInt(\"abc\")</code> throw?", ["NumberFormatException", "NullPointerException", "ArithmeticException", "Nothing"], 0, "\"abc\" isn't a number."],
    ["How do you raise your own exception?", ["<code>throw new IllegalArgumentException(\"msg\");</code>", "<code>raise Exception</code>", "<code>error(\"msg\");</code>", "<code>catch new Exception</code>"], 0, "throw + new."],
    ["When does <code>finally</code> run?", ["Always", "Only on errors", "Only without errors", "Never"], 0, "It's for cleanup."],
  ],
  interfaces: [
    ["What is an interface?", ["A list of methods a class promises to have", "A screen layout", "A type of loop", "A finished class"], 0, "It's a contract."],
    ["How many interfaces can a class implement?", ["Many", "Only one", "None", "Exactly two"], 0, "But it can only extend one class."],
    ["Methods from an interface must be…", ["<code>public</code> in the class", "<code>private</code>", "<code>static</code>", "<code>void</code>"], 0, "Otherwise you get \"weaker access privileges\"."],
  ],
  stringbuilder: [
    ["Why use StringBuilder in a loop?", ["Strings can't change, so + keeps making new ones", "It's required by Java", "It prints faster", "It sorts text"], 0, "StringBuilder changes in place."],
    ["What does <code>new StringBuilder(\"abc\").reverse()</code> give?", ["cba", "abc", "CBA", "bca"], 0, "reverse() flips it."],
    ["What does <code>Character.isLetterOrDigit(c)</code> check?", ["If c is a letter or a number", "If c is a capital", "If c is a space", "If c is punctuation"], 0, "Use it to skip spaces and punctuation."],
  ],
  generics: [
    ["What does <code>T</code> mean in <code>Box&lt;T&gt;</code>?", ["A stand-in for whatever type you choose", "Text", "True", "Time"], 0, "Box<String>, Box<Double>…"],
    ["Why use generics instead of Object everywhere?", ["The compiler still checks your types", "They're faster", "They're shorter", "Object doesn't exist"], 0, "You get type safety without rewriting code."],
    ["What does <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> allow?", ["Calling compareTo on T", "Extending T", "Only numbers", "Only Strings"], 0, "It promises T can be compared."],
  ],
  streams: [
    ["What does <code>s -&gt; s.gpa</code> mean?", ["A lambda: take s, return its gpa", "s is greater than gpa", "A comparison", "An arrow pointing to gpa"], 0, "Lambdas are tiny functions."],
    ["What does <code>.filter(...)</code> do in a stream?", ["Keeps items that pass the test", "Changes every item", "Ends the stream", "Sorts"], 0, "map transforms; filter keeps some."],
    ["Which turns a stream of names into \"A, B, C\"?", ["<code>Collectors.joining(\", \")</code>", "<code>.join(\", \")</code>", "<code>.toString()</code>", "<code>.sum()</code>"], 0, "collect with joining."],
  ],
  stack: [
    ["A stack is…", ["Last in, first out", "First in, first out", "Sorted", "Random"], 0, "Like a pile of plates."],
    ["How do you push onto a linked stack?", ["<code>top = new Node(c, top);</code>", "<code>top.next = c;</code>", "<code>top = null;</code>", "<code>top++;</code>"], 0, "The new node points to the old top."],
    ["\"([)]\" isn't balanced because…", ["] closes [ but the top of the stack is (", "It has too many brackets", "It starts with (", "Stacks can't hold ]"], 0, "Each closer must match the most recent opener."],
  ],
  twosum: [
    ["Why is checking every pair slow?", ["It's O(n²): 100,000 items is 5 billion pairs", "Java is slow", "Pairs use memory", "It's not slow"], 0, "Work grows with the square of the size."],
    ["What do you store in the HashMap for Two Sum?", ["Each number you've seen → its index", "Every pair's sum", "Only the target", "The sorted array"], 0, "Then look up target − number instantly."],
    ["How fast is a HashMap lookup?", ["About O(1), instant", "O(n)", "O(n²)", "O(log n) always"], 0, "That's why the one-pass solution is O(n)."],
  ],
};
