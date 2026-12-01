const wrap = (body) => `public class Main {\n    public static void main(String[] args) {\n${body}    }\n}\n`;

export default {
  id: "java", name: "Java", color: "#E76F00", badge: "{ }", file: "Main.java",
  blurb: "The classic for computer science courses, Android apps and big enterprise systems.",
  topics: ["Types", "Loops", "OOP", "Generics", "Streams"],
  lessons: [
    {
      id: "hello", level: "b", title: "Hello, Java",
      learn: ["class & main", "System.out.println", "semicolons"],
      body: `<p>Every Java program lives inside a <strong>class</strong>, and it starts running at the <code>main</code> method. That line looks scary at first, but you'll write it so often it becomes muscle memory.</p>
<pre data-out="Hello, Java!">public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}</pre>
<ul><li><code>System.out.println()</code> prints a line.</li><li>Every statement ends with a semicolon <code>;</code>.</li><li>Curly braces <code>{ }</code> group code into blocks.</li></ul>
<div class="tip">Java runs right here in your browser. The very first run downloads the compiler, so give it up to 30 seconds. After that it's quick.</div>`,
      task: `Print two lines: <code>Hello, Learn IT!</code> and then <code>Java is running in my browser</code>.`,
      starter: wrap(`        // print two lines here\n`),
      solution: wrap(`        System.out.println("Hello, Learn IT!");\n        System.out.println("Java is running in my browser");\n`),
      hint: `Use <code>System.out.println("...");</code> twice. Don't forget the semicolons.`,
      check: { expect: "Hello, Learn IT!\nJava is running in my browser" },
    },
    {
      id: "types", level: "b", title: "Variables and types",
      learn: ["int, double, boolean, char", "String", "static typing"],
      body: `<p>Java is <strong>statically typed</strong>: you say what type a variable holds when you create it, and it can never hold a different type.</p>
<pre data-out="Ayan is 21 with a 3.6 GPA&#10;true">String name = "Ayan";
int age = 21;
double gpa = 3.6;
boolean enrolled = true;
char grade = 'A';      // single quotes for one character
System.out.println(name + " is " + age + " with a " + gpa + " GPA");
System.out.println(enrolled);</pre>
<p>The <code>+</code> sign joins strings together (called <strong>concatenation</strong>), and Java converts numbers to text automatically when you do.</p>`,
      task: `Create an <code>int</code> called <code>credits</code> set to <code>120</code> and a <code>String</code> called <code>major</code> set to <code>"Cybersecurity"</code>. Print exactly: <code>Cybersecurity needs 120 credits</code>.`,
      starter: wrap(`        // create credits and major, then print the sentence\n`),
      solution: wrap(`        int credits = 120;\n        String major = "Cybersecurity";\n        System.out.println(major + " needs " + credits + " credits");\n`),
      hint: `<code>System.out.println(major + " needs " + credits + " credits");</code>. Mind the spaces inside the quotes.`,
      check: { expect: "Cybersecurity needs 120 credits" },
    },
    {
      id: "operators", level: "b", title: "Math, division and casting",
      learn: ["integer division", "% remainder", "casting"],
      body: `<p>Watch out: when you divide two <code>int</code>s, Java throws away the decimal part.</p>
<pre data-out="3&#10;1&#10;3.3333333333333335">int a = 10, b = 3;
System.out.println(a / b);           // 3, not 3.33
System.out.println(a % b);           // remainder: 1
System.out.println((double) a / b);  // cast to double first</pre>
<p><code>(double)</code> is a <strong>cast</strong>: it converts a value to another type. Going the other way, <code>(int) 9.99</code> gives <code>9</code>.</p>`,
      task: `You have <code>17</code> slices of pizza and <code>5</code> friends. Print how many whole slices each friend gets, then how many are left over, then the exact share as a decimal (17 divided by 5 as a double).`,
      starter: wrap(`        int slices = 17;\n        int friends = 5;\n        // three println calls\n`),
      solution: wrap(`        int slices = 17;\n        int friends = 5;\n        System.out.println(slices / friends);\n        System.out.println(slices % friends);\n        System.out.println((double) slices / friends);\n`),
      hint: `Whole slices: <code>slices / friends</code>. Leftovers: <code>slices % friends</code>. Decimal: <code>(double) slices / friends</code>.`,
      check: { expect: "3\n2\n3.4" },
    },
    {
      id: "strings", level: "b", title: "Strings",
      learn: [".length()", ".toUpperCase()", ".substring()", ".equals()"],
      body: `<p><code>String</code> has lots of useful methods:</p>
<pre data-out="10&#10;PENN STATE&#10;Penn&#10;true">String s = "Penn State";
System.out.println(s.length());
System.out.println(s.toUpperCase());
System.out.println(s.substring(0, 4));      // chars 0 to 3
System.out.println(s.equals("Penn State"));</pre>
<div class="tip">Compare strings with <code>.equals()</code>, never <code>==</code>. In Java <code>==</code> checks whether two variables point to the same object, not whether the text matches.</div>`,
      task: `Given <code>email = "Ayan@PSU.edu"</code>, print it in all lowercase, then print the part before the <code>@</code> (use <code>indexOf("@")</code> with <code>substring</code>).`,
      starter: wrap(`        String email = "Ayan@PSU.edu";\n        // your code here\n`),
      solution: wrap(`        String email = "Ayan@PSU.edu";\n        System.out.println(email.toLowerCase());\n        System.out.println(email.substring(0, email.indexOf("@")));\n`),
      hint: `<code>email.toLowerCase()</code>, then <code>email.substring(0, email.indexOf("@"))</code>.`,
      check: { expect: "ayan@psu.edu\nAyan" },
    },
    {
      id: "conditions", level: "b", title: "if, else and switch",
      learn: ["if / else if / else", "&& and ||", "switch"],
      body: `<p>Conditions go in parentheses, and the code to run goes in braces.</p>
<pre data-out="Junior">int credits = 75;
if (credits >= 90) {
    System.out.println("Senior");
} else if (credits >= 60) {
    System.out.println("Junior");
} else {
    System.out.println("Underclassman");
}</pre>
<p>Combine conditions with <code>&amp;&amp;</code> (and), <code>||</code> (or) and <code>!</code> (not). For picking between many exact values, <code>switch</code> is often cleaner.</p>`,
      task: `Classify the HTTP status <code>code</code>: print <code>success</code> for 200–299, <code>redirect</code> for 300–399, <code>client error</code> for 400–499, otherwise <code>server error</code>. It's set to <code>404</code>.`,
      starter: wrap(`        int code = 404;\n        // your if / else if chain here\n`),
      solution: wrap(`        int code = 404;\n        if (code >= 200 && code < 300) {\n            System.out.println("success");\n        } else if (code >= 300 && code < 400) {\n            System.out.println("redirect");\n        } else if (code >= 400 && code < 500) {\n            System.out.println("client error");\n        } else {\n            System.out.println("server error");\n        }\n`),
      hint: `Each branch checks a range, like <code>if (code &gt;= 200 &amp;&amp; code &lt; 300)</code>.`,
      check: { expect: "client error" },
    },
    {
      id: "loops", level: "i", title: "Loops",
      learn: ["for", "while", "enhanced for"],
      body: `<p>The classic <code>for</code> loop has three parts: start; keep going while; step.</p>
<pre data-out="1 2 3 4 5 &#10;Python&#10;Java">for (int i = 1; i <= 5; i++) {
    System.out.print(i + " ");
}
System.out.println();
String[] langs = {"Python", "Java"};
for (String lang : langs) {     // "for each lang in langs"
    System.out.println(lang);
}</pre>
<p><code>System.out.print</code> (no "ln") stays on the same line. A <code>while</code> loop works just like Python's.</p>`,
      task: `Print the classic FizzBuzz for 1 to 15, one per line: print <code>Fizz</code> for multiples of 3, <code>Buzz</code> for multiples of 5, <code>FizzBuzz</code> for multiples of both, otherwise the number.`,
      starter: wrap(`        for (int i = 1; i <= 15; i++) {\n            // your logic here\n        }\n`),
      solution: wrap(`        for (int i = 1; i <= 15; i++) {\n            if (i % 15 == 0) {\n                System.out.println("FizzBuzz");\n            } else if (i % 3 == 0) {\n                System.out.println("Fizz");\n            } else if (i % 5 == 0) {\n                System.out.println("Buzz");\n            } else {\n                System.out.println(i);\n            }\n        }\n`),
      hint: `Check <code>i % 15 == 0</code> <em>first</em>, otherwise multiples of 15 would match the Fizz branch.`,
      check: { expect: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz" },
    },
    {
      id: "arrays", level: "i", title: "Arrays",
      learn: ["arrays", ".length", "finding max / sum"],
      body: `<p>An <strong>array</strong> holds a fixed number of values of the same type.</p>
<pre data-out="88&#10;4&#10;341">int[] scores = {88, 92, 75, 86};
System.out.println(scores[0]);
System.out.println(scores.length);
int sum = 0;
for (int s : scores) sum += s;
System.out.println(sum);</pre>
<div class="tip">Arrays can't grow. If you need a list that changes size, use <code>ArrayList</code> (coming up in a later lesson).</div>`,
      task: `Find the highest and lowest temperature in the array. Print <code>max: </code> followed by the highest, then <code>min: </code> followed by the lowest.`,
      starter: wrap(`        int[] temps = {72, 65, 91, 58, 84, 77};\n        // find max and min\n`),
      solution: wrap(`        int[] temps = {72, 65, 91, 58, 84, 77};\n        int max = temps[0];\n        int min = temps[0];\n        for (int t : temps) {\n            if (t > max) max = t;\n            if (t < min) min = t;\n        }\n        System.out.println("max: " + max);\n        System.out.println("min: " + min);\n`),
      hint: `Start <code>max</code> and <code>min</code> at <code>temps[0]</code>, then loop and update them when you find something bigger or smaller.`,
      check: { expect: "max: 91\nmin: 58" },
    },
    {
      id: "methods", level: "i", title: "Methods",
      learn: ["static methods", "parameters", "return types"],
      body: `<p>Methods are Java's functions. You declare what they return (or <code>void</code> for nothing) and the type of every parameter.</p>
<pre data-out="25&#10;true">public class Main {
    static int square(int n) {
        return n * n;
    }
    static boolean isEven(int n) {
        return n % 2 == 0;
    }
    public static void main(String[] args) {
        System.out.println(square(5));
        System.out.println(isEven(10));
    }
}</pre>`,
      task: `Write a method <code>static boolean isPrime(int n)</code> that returns <code>true</code> if <code>n</code> is prime. Then <code>main</code> should print every prime from 1 to 30 on one line, separated by spaces (a trailing space is fine).`,
      starter: `public class Main {\n    // write isPrime here\n\n    public static void main(String[] args) {\n        for (int i = 1; i <= 30; i++) {\n            // print i if it's prime\n        }\n        System.out.println();\n    }\n}\n`,
      solution: `public class Main {\n    static boolean isPrime(int n) {\n        if (n < 2) return false;\n        for (int d = 2; d * d <= n; d++) {\n            if (n % d == 0) return false;\n        }\n        return true;\n    }\n\n    public static void main(String[] args) {\n        for (int i = 1; i <= 30; i++) {\n            if (isPrime(i)) System.out.print(i + " ");\n        }\n        System.out.println();\n    }\n}\n`,
      hint: `1 is not prime. For others, try dividing by every <code>d</code> from 2 while <code>d * d &lt;= n</code>; if any divides evenly, it's not prime.`,
      check: { expect: "2 3 5 7 11 13 17 19 23 29" },
    },
    {
      id: "classes", level: "i", title: "Classes and objects",
      learn: ["fields", "constructors", "this", "private + getters"],
      body: `<p>Java is all about objects. A class defines <strong>fields</strong> (data), a <strong>constructor</strong> (how to build one) and <strong>methods</strong> (what it can do). Keeping fields <code>private</code> and exposing methods is called <strong>encapsulation</strong>.</p>
<pre data-out="Rex (3)">class Dog {
    private String name;
    private int age;
    Dog(String name, int age) {
        this.name = name;   // this = the object being built
        this.age = age;
    }
    String describe() { return name + " (" + age + ")"; }
}
// in main:
Dog d = new Dog("Rex", 3);
System.out.println(d.describe());</pre>`,
      task: `Finish the <code>Student</code> class: store <code>name</code> and a list of 3 grades, and write <code>average()</code> that returns the average as a <code>double</code>. The main method is already written for you.`,
      starter: `class Student {\n    private String name;\n    private int[] grades;\n\n    Student(String name, int[] grades) {\n        // store the fields\n    }\n\n    String getName() { return name; }\n\n    double average() {\n        // add up grades and divide\n        return 0;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student("Ayan", new int[]{90, 85, 95});\n        System.out.println(s.getName() + ": " + s.average());\n    }\n}\n`,
      solution: `class Student {\n    private String name;\n    private int[] grades;\n\n    Student(String name, int[] grades) {\n        this.name = name;\n        this.grades = grades;\n    }\n\n    String getName() { return name; }\n\n    double average() {\n        int sum = 0;\n        for (int g : grades) sum += g;\n        return (double) sum / grades.length;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student("Ayan", new int[]{90, 85, 95});\n        System.out.println(s.getName() + ": " + s.average());\n    }\n}\n`,
      hint: `In the constructor use <code>this.name = name;</code> and <code>this.grades = grades;</code>. In <code>average()</code>, sum the grades and <code>return (double) sum / grades.length;</code>.`,
      check: { expect: "Ayan: 90.0" },
    },
    {
      id: "inheritance", level: "a", title: "Inheritance and polymorphism",
      learn: ["extends", "@Override", "abstract classes", "polymorphism"],
      body: `<p>A class can <strong>extend</strong> another and inherit everything it has, then <strong>override</strong> methods to change behavior. Code that works with the parent type works with every child: that's <strong>polymorphism</strong>.</p>
<pre data-out="Woof&#10;Meow">abstract class Animal {
    abstract String sound();
}
class Dog extends Animal {
    @Override String sound() { return "Woof"; }
}
class Cat extends Animal {
    @Override String sound() { return "Meow"; }
}
// in main:
Animal[] pets = { new Dog(), new Cat() };
for (Animal a : pets) System.out.println(a.sound());</pre>`,
      task: `Make <code>Circle</code> and <code>Rectangle</code> extend <code>Shape</code> and override <code>area()</code>. Circle area is <code>Math.PI * r * r</code>; rectangle is <code>w * h</code>. The main method prints each area rounded to 2 decimals.`,
      starter: `abstract class Shape {\n    abstract double area();\n}\n\n// write Circle and Rectangle here\n\npublic class Main {\n    public static void main(String[] args) {\n        Shape[] shapes = { new Circle(2), new Rectangle(3, 4) };\n        for (Shape s : shapes) {\n            System.out.println(String.format("%.2f", s.area()));\n        }\n    }\n}\n`,
      solution: `abstract class Shape {\n    abstract double area();\n}\n\nclass Circle extends Shape {\n    private double r;\n    Circle(double r) { this.r = r; }\n    @Override double area() { return Math.PI * r * r; }\n}\n\nclass Rectangle extends Shape {\n    private double w, h;\n    Rectangle(double w, double h) { this.w = w; this.h = h; }\n    @Override double area() { return w * h; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Shape[] shapes = { new Circle(2), new Rectangle(3, 4) };\n        for (Shape s : shapes) {\n            System.out.println(String.format("%.2f", s.area()));\n        }\n    }\n}\n`,
      hint: `<code>class Circle extends Shape { private double r; Circle(double r) { this.r = r; } @Override double area() { ... } }</code>, and the same idea for Rectangle with two fields.`,
      check: { expect: "12.57\n12.00" },
    },
    {
      id: "collections", level: "a", title: "ArrayList and HashMap",
      learn: ["ArrayList", "HashMap", "generics", "imports"],
      body: `<p>The Collections framework gives you resizable lists and key/value maps. The type in angle brackets (a <strong>generic</strong>) says what they hold.</p>
<pre data-out="[Nmap, Burp, Kali]&#10;22">import java.util.*;

List&lt;String&gt; tools = new ArrayList&lt;&gt;();
tools.add("Nmap"); tools.add("Burp"); tools.add("Kali");
System.out.println(tools);

Map&lt;String, Integer&gt; ports = new HashMap&lt;&gt;();
ports.put("ssh", 22);
System.out.println(ports.get("ssh"));</pre>
<div class="tip">Collections hold objects, so use <code>Integer</code> instead of <code>int</code> inside the angle brackets.</div>`,
      task: `Count how many times each word appears in the sentence using a <code>TreeMap&lt;String, Integer&gt;</code> (it keeps keys sorted) and print the map.`,
      starter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        String sentence = "the cat and the hat and the bat";\n        Map<String, Integer> counts = new TreeMap<>();\n        // loop over sentence.split(" ") and count\n        System.out.println(counts);\n    }\n}\n`,
      solution: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        String sentence = "the cat and the hat and the bat";\n        Map<String, Integer> counts = new TreeMap<>();\n        for (String w : sentence.split(" ")) {\n            counts.put(w, counts.getOrDefault(w, 0) + 1);\n        }\n        System.out.println(counts);\n    }\n}\n`,
      hint: `<code>counts.put(w, counts.getOrDefault(w, 0) + 1);</code> inside a for-each loop.`,
      check: { expect: "{and=2, bat=1, cat=1, hat=1, the=3}" },
    },
    {
      id: "exceptions", level: "a", title: "Exceptions",
      learn: ["try / catch / finally", "throw", "checked vs unchecked"],
      body: `<p>Java uses exceptions to signal problems. Catch them with <code>try</code>/<code>catch</code>; code in <code>finally</code> always runs.</p>
<pre data-out="Not a number: abc&#10;done">try {
    int n = Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println("Not a number: abc");
} finally {
    System.out.println("done");
}</pre>
<p>Throw your own with <code>throw new IllegalArgumentException("message");</code>.</p>`,
      task: `Write <code>static int parsePort(String s)</code>: parse the string to an int and return it. If it isn't a number, or it's outside 1–65535, throw an <code>IllegalArgumentException</code> with the message <code>bad port: </code> followed by the input. Main tests three values for you.`,
      starter: `public class Main {\n    static int parsePort(String s) {\n        // your code here\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        String[] inputs = {"443", "http", "70000"};\n        for (String in : inputs) {\n            try {\n                System.out.println("ok " + parsePort(in));\n            } catch (IllegalArgumentException e) {\n                System.out.println(e.getMessage());\n            }\n        }\n    }\n}\n`,
      solution: `public class Main {\n    static int parsePort(String s) {\n        int p;\n        try {\n            p = Integer.parseInt(s);\n        } catch (NumberFormatException e) {\n            throw new IllegalArgumentException("bad port: " + s);\n        }\n        if (p < 1 || p > 65535) {\n            throw new IllegalArgumentException("bad port: " + s);\n        }\n        return p;\n    }\n\n    public static void main(String[] args) {\n        String[] inputs = {"443", "http", "70000"};\n        for (String in : inputs) {\n            try {\n                System.out.println("ok " + parsePort(in));\n            } catch (IllegalArgumentException e) {\n                System.out.println(e.getMessage());\n            }\n        }\n    }\n}\n`,
      hint: `Wrap <code>Integer.parseInt(s)</code> in try/catch for <code>NumberFormatException</code> and throw the new exception there. Then check the range separately.`,
      check: { expect: "ok 443\nbad port: http\nbad port: 70000" },
    },
    {
      id: "interfaces", level: "a", title: "Interfaces",
      learn: ["interface", "implements", "programming to an interface"],
      body: `<p>An <strong>interface</strong> is a contract: a list of methods a class promises to have, with no code inside. Any class that <code>implements</code> it can be used wherever the interface is expected.</p>
<pre data-out="Email to ayan: Hi&#10;SMS to 555-0100: Hi">interface Notifier {
    void send(String msg);
}

class Email implements Notifier {
    public void send(String msg) { System.out.println("Email to ayan: " + msg); }
}

class Sms implements Notifier {
    public void send(String msg) { System.out.println("SMS to 555-0100: " + msg); }
}

// one loop, many types
for (Notifier n : new Notifier[]{ new Email(), new Sms() }) n.send("Hi");</pre>
<p>Your code only depends on <code>Notifier</code>, so you can add Slack or push notifications later without touching the loop. A class can implement <em>many</em> interfaces but extend only one class.</p>`,
      task: `Create an interface <code>Shape</code> with <code>double area()</code>. Make <code>Circle</code> (radius) and <code>Rect</code> (width, height) implement it. Main already adds up the areas; make it print <code>Total area: 29.57</code>.`,
      starter: `import java.util.*;

// interface Shape goes here

// class Circle implements Shape ...

// class Rect implements Shape ...

public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = new ArrayList<>();
        shapes.add(new Circle(2));
        shapes.add(new Rect(3, 4));
        shapes.add(new Rect(2.5, 2));
        double total = 0;
        for (Shape s : shapes) total += s.area();
        System.out.printf("Total area: %.2f%n", total);
    }
}
`,
      solution: `import java.util.*;

interface Shape {
    double area();
}

class Circle implements Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}

class Rect implements Shape {
    private final double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
}

public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = new ArrayList<>();
        shapes.add(new Circle(2));
        shapes.add(new Rect(3, 4));
        shapes.add(new Rect(2.5, 2));
        double total = 0;
        for (Shape s : shapes) total += s.area();
        System.out.printf("Total area: %.2f%n", total);
    }
}
`,
      hint: `<code>interface Shape { double area(); }</code>. In each class add a constructor that saves the sizes, plus <code>public double area()</code>. A circle's area is <code>Math.PI * r * r</code>.`,
      check: { expect: "Total area: 29.57" },
    },
    {
      id: "stringbuilder", level: "a", title: "StringBuilder and characters",
      learn: ["StringBuilder", "charAt / toCharArray", "Character helpers"],
      body: `<p>Java strings can't be changed. Every <code>+</code> in a loop builds a brand-new string, which gets slow. <strong>StringBuilder</strong> is the mutable version:</p>
<pre data-out="olleh&#10;a-b-c">StringBuilder sb = new StringBuilder("hello");
System.out.println(sb.reverse());

StringBuilder out = new StringBuilder();
for (char c : "abc".toCharArray()) {
    if (out.length() &gt; 0) out.append("-");
    out.append(c);
}
System.out.println(out.toString());</pre>
<p>The <code>Character</code> class has helpers for single characters: <code>Character.isLetter(c)</code>, <code>isDigit</code>, <code>toLowerCase</code>.</p>`,
      task: `Write <code>static boolean isPalindrome(String s)</code> that ignores spaces, punctuation and case. "Race car!" should be <code>true</code>. Use a <code>StringBuilder</code> to keep only the letters and digits.`,
      starter: `public class Main {
    static boolean isPalindrome(String s) {
        // keep only letters/digits (lowercased), then compare with its reverse
        return false;
    }

    public static void main(String[] args) {
        String[] tests = {"Race car!", "Penn State", "Was it a car or a cat I saw?", "12321", "Java"};
        for (String t : tests) {
            System.out.println(t + " -> " + isPalindrome(t));
        }
    }
}
`,
      solution: `public class Main {
    static boolean isPalindrome(String s) {
        StringBuilder clean = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) clean.append(Character.toLowerCase(c));
        }
        String forward = clean.toString();
        return forward.equals(clean.reverse().toString());
    }

    public static void main(String[] args) {
        String[] tests = {"Race car!", "Penn State", "Was it a car or a cat I saw?", "12321", "Java"};
        for (String t : tests) {
            System.out.println(t + " -> " + isPalindrome(t));
        }
    }
}
`,
      hint: `Loop with <code>for (char c : s.toCharArray())</code> and append <code>Character.toLowerCase(c)</code> when <code>Character.isLetterOrDigit(c)</code>. Save <code>toString()</code> <em>before</em> calling <code>reverse()</code>, because reverse changes the builder.`,
      check: { expect: "Race car! -> true\nPenn State -> false\nWas it a car or a cat I saw? -> true\n12321 -> true\nJava -> false" },
    },
    {
      id: "generics", level: "e", title: "Generics",
      learn: ["<T> type parameters", "generic classes", "bounded types"],
      body: `<p><strong>Generics</strong> let you write code once and use it with any type, while the compiler still checks your types. <code>ArrayList&lt;String&gt;</code> is a generic class you already know.</p>
<pre data-out="(ayan, 443)">class Pair&lt;A, B&gt; {
    final A first; final B second;
    Pair(A first, B second) { this.first = first; this.second = second; }
    public String toString() { return "(" + first + ", " + second + ")"; }
}

Pair&lt;String, Integer&gt; p = new Pair&lt;&gt;("ayan", 443);
System.out.println(p);</pre>
<p>Methods can be generic too. A <strong>bound</strong> like <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> means "any T that can be compared", so you're allowed to call <code>compareTo</code> on it.</p>`,
      task: `Write a generic method <code>static &lt;T extends Comparable&lt;T&gt;&gt; T maxOf(List&lt;T&gt; list)</code> that returns the largest item (throw <code>IllegalArgumentException</code> if the list is empty). Also finish the generic <code>Box&lt;T&gt;</code> class so main prints what it expects.`,
      starter: `import java.util.*;

class Box<T> {
    // store one value of type T; add a constructor, get() and toString() -> "Box[value]"
}

public class Main {
    // write maxOf here

    public static void main(String[] args) {
        System.out.println(maxOf(Arrays.asList(3, 41, 7, 19)));
        System.out.println(maxOf(Arrays.asList("python", "java", "sql")));
        Box<Double> b = new Box<>(3.6);
        System.out.println(b + " holds " + b.get());
        try {
            maxOf(new ArrayList<Integer>());
        } catch (IllegalArgumentException e) {
            System.out.println("empty list");
        }
    }
}
`,
      solution: `import java.util.*;

class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
    public String toString() { return "Box[" + value + "]"; }
}

public class Main {
    static <T extends Comparable<T>> T maxOf(List<T> list) {
        if (list.isEmpty()) throw new IllegalArgumentException("empty");
        T best = list.get(0);
        for (T x : list) {
            if (x.compareTo(best) > 0) best = x;
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxOf(Arrays.asList(3, 41, 7, 19)));
        System.out.println(maxOf(Arrays.asList("python", "java", "sql")));
        Box<Double> b = new Box<>(3.6);
        System.out.println(b + " holds " + b.get());
        try {
            maxOf(new ArrayList<Integer>());
        } catch (IllegalArgumentException e) {
            System.out.println("empty list");
        }
    }
}
`,
      hint: `Start with <code>T best = list.get(0);</code> and loop, replacing it when <code>x.compareTo(best) &gt; 0</code>. In <code>Box</code>, store a <code>private final T value</code>.`,
      check: { expect: "41\nsql\nBox[3.6] holds 3.6\nempty list" },
    },
    {
      id: "streams", level: "e", title: "Lambdas and streams",
      learn: ["lambdas ->", "stream()", "filter / map / sorted", "Collectors"],
      body: `<p>A <strong>lambda</strong> is a tiny unnamed function: <code>x -&gt; x * 2</code>. <strong>Streams</strong> chain lambdas into a data pipeline, much like SQL for your collections.</p>
<pre data-out="[CYBER 221, CYBER 451]&#10;3">List&lt;String&gt; codes = Arrays.asList("CYBER 451", "IST 210", "CYBER 221", "DS 200");

List&lt;String&gt; cyber = codes.stream()
    .filter(c -&gt; c.startsWith("CYBER"))
    .sorted()
    .collect(Collectors.toList());
System.out.println(cyber);

long with2 = codes.stream().filter(c -&gt; c.contains("2")).count();
System.out.println(with2);</pre>
<p>Common steps: <code>filter</code> (keep some), <code>map</code> (transform each), <code>sorted</code>, then a finisher like <code>collect</code>, <code>count</code>, <code>sum</code> or <code>Collectors.joining(", ")</code>. <code>Comparator.comparing(...)</code> builds sort orders.</p>`,
      task: `Using streams (no for loops), print: (1) the names of students with GPA ≥ 3.5, sorted by GPA highest first, joined with <code>", "</code>; (2) the average GPA to 2 decimals.`,
      starter: `import java.util.*;
import java.util.stream.*;

class Student {
    final String name; final double gpa;
    Student(String name, double gpa) { this.name = name; this.gpa = gpa; }
}

public class Main {
    public static void main(String[] args) {
        List<Student> students = Arrays.asList(
            new Student("Ayan", 3.6), new Student("Maya", 3.9), new Student("Jordan", 3.1),
            new Student("Priya", 3.8), new Student("Sam", 3.4));

        String honors = ""; // build with a stream
        double avg = 0;     // build with a stream

        System.out.println(honors);
        System.out.printf("%.2f%n", avg);
    }
}
`,
      solution: `import java.util.*;
import java.util.stream.*;

class Student {
    final String name; final double gpa;
    Student(String name, double gpa) { this.name = name; this.gpa = gpa; }
}

public class Main {
    public static void main(String[] args) {
        List<Student> students = Arrays.asList(
            new Student("Ayan", 3.6), new Student("Maya", 3.9), new Student("Jordan", 3.1),
            new Student("Priya", 3.8), new Student("Sam", 3.4));

        String honors = students.stream()
            .filter(s -> s.gpa >= 3.5)
            .sorted(Comparator.comparingDouble((Student s) -> s.gpa).reversed())
            .map(s -> s.name)
            .collect(Collectors.joining(", "));
        double avg = students.stream().mapToDouble(s -> s.gpa).average().orElse(0);

        System.out.println(honors);
        System.out.printf("%.2f%n", avg);
    }
}
`,
      hint: `<code>.filter(s -&gt; s.gpa &gt;= 3.5)</code>, then <code>.sorted(Comparator.comparingDouble((Student s) -&gt; s.gpa).reversed())</code>, <code>.map(s -&gt; s.name)</code>, <code>.collect(Collectors.joining(", "))</code>. For the average: <code>mapToDouble(...).average().orElse(0)</code>.`,
      check: { expect: "Maya, Priya, Ayan\n3.56" },
    },
    {
      id: "stack", level: "e", title: "Build a stack from scratch",
      learn: ["linked nodes", "push / pop / peek", "using a stack to check brackets"],
      body: `<p>Data structures aren't magic. A <strong>stack</strong> (last in, first out) is just nodes pointing to the node below them:</p>
<pre>class Node {
    char value; Node next;
    Node(char value, Node next) { this.value = value; this.next = next; }
}
// push: top = new Node(c, top);
// pop:  char v = top.value; top = top.next; return v;</pre>
<p>Stacks power undo buttons, the browser back button, and the call stack that runs your methods. A classic use is checking that brackets are balanced: push every opener, and every closer must match the opener on top.</p>`,
      task: `Finish <code>CharStack</code> (<code>push</code>, <code>pop</code>, <code>peek</code>, <code>isEmpty</code>) using linked nodes, with no built-in collections. Then finish <code>balanced(String s)</code> so it returns true only if every <code>( [ {</code> is closed in the right order.`,
      starter: `class CharStack {
    private static class Node {
        char value; Node next;
        Node(char value, Node next) { this.value = value; this.next = next; }
    }
    private Node top;

    void push(char c) { }
    char pop() { return ' '; }
    char peek() { return ' '; }
    boolean isEmpty() { return true; }
}

public class Main {
    static boolean balanced(String s) {
        CharStack st = new CharStack();
        // push openers; for closers, the top must be the matching opener
        return false;
    }

    public static void main(String[] args) {
        String[] tests = {"(a[b]{c})", "([)]", "((", "", "{[()()]}", ")("};
        for (String t : tests) System.out.println("\\"" + t + "\\" " + balanced(t));
    }
}
`,
      solution: `class CharStack {
    private static class Node {
        char value; Node next;
        Node(char value, Node next) { this.value = value; this.next = next; }
    }
    private Node top;

    void push(char c) { top = new Node(c, top); }
    char pop() {
        if (top == null) throw new RuntimeException("empty stack");
        char v = top.value; top = top.next; return v;
    }
    char peek() {
        if (top == null) throw new RuntimeException("empty stack");
        return top.value;
    }
    boolean isEmpty() { return top == null; }
}

public class Main {
    static boolean balanced(String s) {
        CharStack st = new CharStack();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                st.push(c);
            } else if (c == ')' || c == ']' || c == '}') {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return st.isEmpty();
    }

    public static void main(String[] args) {
        String[] tests = {"(a[b]{c})", "([)]", "((", "", "{[()()]}", ")("};
        for (String t : tests) System.out.println("\\"" + t + "\\" " + balanced(t));
    }
}
`,
      hint: `<code>push</code> is one line: <code>top = new Node(c, top);</code>. In <code>balanced</code>, a closer with an empty stack is false, a closer that doesn't match the popped opener is false, and at the end the stack must be empty.`,
      check: { expect: "\"(a[b]{c})\" true\n\"([)]\" false\n\"((\" false\n\"\" true\n\"{[()()]}\" true\n\")(\" false" },
    },
    {
      id: "twosum", level: "e", title: "HashMap speed: Two Sum",
      learn: ["O(n²) vs O(n)", "HashMap lookups", "trading memory for speed"],
      body: `<p>The famous interview question: given an array and a target, find two positions whose values add up to the target. The obvious way checks every pair, which is <strong>O(n²)</strong>. With 100,000 numbers that's 5 billion checks.</p>
<p>The trick: walk the array once and remember what you've seen in a <strong>HashMap</strong> (value → index). For each number, ask "have I already seen <code>target - number</code>?" HashMap lookups are instant, so the whole thing is <strong>O(n)</strong>.</p>
<pre>Map&lt;Integer, Integer&gt; seen = new HashMap&lt;&gt;();
// for each i: int need = target - nums[i];
//             if (seen.containsKey(need)) -> found it
//             seen.put(nums[i], i);</pre>`,
      task: `Write <code>static int[] twoSum(int[] nums, int target)</code> in one pass with a HashMap. Return the two indices (smaller first) or <code>null</code> if no pair exists. Main also runs it on 200,000 numbers, so the slow way will time out.`,
      starter: `import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        return null;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(twoSum(new int[]{3, 2, 4}, 6)));
        System.out.println(Arrays.toString(twoSum(new int[]{1, 2, 3}, 100)));
        int n = 200000;
        int[] big = new int[n];
        for (int i = 0; i < n; i++) big[i] = i * 2;
        System.out.println(Arrays.toString(twoSum(big, (n - 1) * 2 + (n - 2) * 2)));
    }
}
`,
      solution: `import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return null;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(twoSum(new int[]{3, 2, 4}, 6)));
        System.out.println(Arrays.toString(twoSum(new int[]{1, 2, 3}, 100)));
        int n = 200000;
        int[] big = new int[n];
        for (int i = 0; i < n; i++) big[i] = i * 2;
        System.out.println(Arrays.toString(twoSum(big, (n - 1) * 2 + (n - 2) * 2)));
    }
}
`,
      hint: `Loop once. Compute <code>need = target - nums[i]</code>; if <code>seen.containsKey(need)</code>, return <code>new int[]{seen.get(need), i}</code>. Otherwise <code>seen.put(nums[i], i)</code>.`,
      check: { expect: "[0, 1]\n[1, 2]\nnull\n[199998, 199999]" },
    },
  ],
};
