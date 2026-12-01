const e = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pre = (s) => `<pre>${e(s)}</pre>`;
const css = (el, prop) => el.ownerDocument.defaultView.getComputedStyle(el)[prop];
const txt = (el) => (el ? el.textContent.trim() : "");

export default {
  id: "web", name: "HTML & CSS", color: "#E34F26", badge: "</>", file: "index.html",
  blurb: "How every web page is built. Structure with HTML, style with CSS, and a little JavaScript.",
  topics: ["Tags", "Forms", "Flexbox", "Grid", "Accessibility"],
  lessons: [
    {
      id: "tags", level: "b", title: "Your first tags",
      learn: ["elements", "opening & closing tags", "h1 and p"],
      body: `<p>HTML describes the <strong>structure</strong> of a page using <strong>tags</strong>. Most tags come in pairs: an opening tag and a closing tag with a slash.</p>
${pre(`<h1>Welcome to my site</h1>
<p>This is a paragraph of text.</p>`)}
<p><code>&lt;h1&gt;</code> is the main heading and <code>&lt;p&gt;</code> is a paragraph. Everything between the tags is the content. Hit Run and your page appears on the right.</p>`,
      task: `Make a page with an <code>&lt;h1&gt;</code> that says <code>Hi, I'm learning HTML</code> and a paragraph below it with at least one sentence about you.`,
      starter: `<!-- write your HTML below -->\n`,
      solution: `<h1>Hi, I'm learning HTML</h1>\n<p>I'm an IT student and this is my first web page.</p>\n`,
      hint: `<code>&lt;h1&gt;Hi, I'm learning HTML&lt;/h1&gt;</code> then <code>&lt;p&gt;...&lt;/p&gt;</code>.`,
      check: { fn: (d) => {
        const h = d.querySelector("h1");
        if (!h) return "Add an <h1> heading.";
        if (txt(h) !== "Hi, I'm learning HTML") return "Your <h1> should say exactly: Hi, I'm learning HTML";
        const p = d.querySelector("p");
        if (!p || txt(p).length < 5) return "Add a <p> paragraph with a sentence in it.";
        return true;
      } },
    },
    {
      id: "text", level: "b", title: "Headings and text",
      learn: ["h1–h6", "strong & em", "br and hr"],
      body: `<p>There are six heading levels, <code>&lt;h1&gt;</code> (biggest, most important) to <code>&lt;h6&gt;</code>. Use them like an outline, not just to make text big.</p>
${pre(`<h1>Cybersecurity</h1>
<h2>Why it matters</h2>
<p>Passwords are <strong>important</strong> and phishing is <em>sneaky</em>.</p>
<hr>
<p>Line one<br>Line two</p>`)}
<p><code>&lt;strong&gt;</code> marks important text (bold), <code>&lt;em&gt;</code> adds emphasis (italic). <code>&lt;hr&gt;</code> and <code>&lt;br&gt;</code> have no closing tag.</p>`,
      task: `Build a mini article: an <code>&lt;h1&gt;</code>, at least two <code>&lt;h2&gt;</code> section headings, and a paragraph that uses <code>&lt;strong&gt;</code> somewhere.`,
      starter: `<h1>My favorite tech</h1>\n`,
      solution: `<h1>My favorite tech</h1>\n<h2>Laptops</h2>\n<p>A <strong>fast</strong> laptop makes coding easier.</p>\n<h2>Phones</h2>\n<p>I use mine for everything.</p>\n`,
      hint: `Add two <code>&lt;h2&gt;</code> tags and wrap a word in <code>&lt;strong&gt;...&lt;/strong&gt;</code> inside a <code>&lt;p&gt;</code>.`,
      check: { fn: (d) => {
        if (!d.querySelector("h1")) return "Keep your <h1> heading.";
        if (d.querySelectorAll("h2").length < 2) return "Add at least two <h2> headings.";
        if (!d.querySelector("p strong")) return "Use <strong> inside a paragraph.";
        return true;
      } },
    },
    {
      id: "links", level: "b", title: "Links and images",
      learn: ["<a href>", "attributes", "<img src alt>"],
      body: `<p>Tags can have <strong>attributes</strong>: extra settings written inside the opening tag as <code>name="value"</code>.</p>
${pre(`<a href="https://ayank.org" target="_blank">Visit my site</a>
<img src="https://picsum.photos/200" alt="A random photo" width="200">`)}
<ul><li><code>href</code> is where the link goes; <code>target="_blank"</code> opens a new tab.</li><li><code>src</code> is the image file; <code>alt</code> describes it for screen readers and when the image fails to load.</li></ul>
<div class="tip">Always write an <code>alt</code>. It's a big part of making the web accessible.</div>`,
      task: `Add a link to <code>https://www.psu.edu</code> that says <code>Penn State</code> and opens in a new tab, plus an image (any URL works, e.g. <code>https://picsum.photos/300</code>) with a non-empty <code>alt</code>.`,
      starter: `<h1>Links and images</h1>\n`,
      solution: `<h1>Links and images</h1>\n<a href="https://www.psu.edu" target="_blank">Penn State</a>\n<br>\n<img src="https://picsum.photos/300" alt="A random landscape photo" width="300">\n`,
      hint: `<code>&lt;a href="https://www.psu.edu" target="_blank"&gt;Penn State&lt;/a&gt;</code> and <code>&lt;img src="..." alt="..."&gt;</code>.`,
      check: { fn: (d) => {
        const a = [...d.querySelectorAll("a")].find((x) => /psu\.edu/.test(x.getAttribute("href") || ""));
        if (!a) return "Add an <a> with href=\"https://www.psu.edu\".";
        if (txt(a) !== "Penn State") return "The link text should be: Penn State";
        if (a.getAttribute("target") !== "_blank") return "Add target=\"_blank\" so the link opens in a new tab.";
        const img = d.querySelector("img");
        if (!img || !img.getAttribute("src")) return "Add an <img> with a src.";
        if (!(img.getAttribute("alt") || "").trim()) return "Give your image a descriptive alt attribute.";
        return true;
      } },
    },
    {
      id: "lists", level: "b", title: "Lists",
      learn: ["<ul>", "<ol>", "<li>", "nesting"],
      body: `<p>Use <code>&lt;ul&gt;</code> for an unordered (bullet) list and <code>&lt;ol&gt;</code> for a numbered one. Each item is an <code>&lt;li&gt;</code>.</p>
${pre(`<h2>Groceries</h2>
<ul>
  <li>Eggs</li>
  <li>Coffee</li>
</ul>
<h2>Steps</h2>
<ol>
  <li>Boil water</li>
  <li>Add coffee</li>
</ol>`)}`,
      task: `Make an ordered list with at least 3 steps for "How to make a strong password", and an unordered list with at least 2 things you should never share.`,
      starter: `<h2>How to make a strong password</h2>\n\n<h2>Never share</h2>\n`,
      solution: `<h2>How to make a strong password</h2>\n<ol>\n  <li>Use at least 12 characters</li>\n  <li>Mix letters, numbers and symbols</li>\n  <li>Use a password manager</li>\n</ol>\n<h2>Never share</h2>\n<ul>\n  <li>Your password</li>\n  <li>Your 2FA codes</li>\n</ul>\n`,
      hint: `Put three <code>&lt;li&gt;</code> inside an <code>&lt;ol&gt;</code>, and two inside a <code>&lt;ul&gt;</code>.`,
      check: { fn: (d) => {
        const ol = d.querySelector("ol"), ul = d.querySelector("ul");
        if (!ol || ol.querySelectorAll(":scope > li").length < 3) return "Add an <ol> with at least 3 <li> items.";
        if (!ul || ul.querySelectorAll(":scope > li").length < 2) return "Add a <ul> with at least 2 <li> items.";
        return true;
      } },
    },
    {
      id: "tables", level: "i", title: "Tables",
      learn: ["<table>", "<tr> <th> <td>", "thead / tbody"],
      body: `<p>Tables show data in rows and columns. <code>&lt;tr&gt;</code> is a row, <code>&lt;th&gt;</code> a header cell, <code>&lt;td&gt;</code> a normal cell.</p>
${pre(`<table border="1">
  <thead>
    <tr><th>Port</th><th>Service</th></tr>
  </thead>
  <tbody>
    <tr><td>22</td><td>SSH</td></tr>
    <tr><td>443</td><td>HTTPS</td></tr>
  </tbody>
</table>`)}
<div class="tip">Tables are for data, not page layout. For layout, use CSS (Flexbox is coming up).</div>`,
      task: `Build a table with a header row (<code>Language</code>, <code>Used for</code>) and at least 3 data rows, for example Python, Java and SQL.`,
      starter: `<table border="1">\n\n</table>\n`,
      solution: `<table border="1">\n  <thead>\n    <tr><th>Language</th><th>Used for</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Python</td><td>Automation and data</td></tr>\n    <tr><td>Java</td><td>Apps and enterprise systems</td></tr>\n    <tr><td>SQL</td><td>Databases</td></tr>\n  </tbody>\n</table>\n`,
      hint: `First <code>&lt;tr&gt;</code> uses <code>&lt;th&gt;Language&lt;/th&gt;&lt;th&gt;Used for&lt;/th&gt;</code>. Then three rows of <code>&lt;td&gt;</code>.`,
      check: { fn: (d) => {
        const t = d.querySelector("table"); if (!t) return "Add a <table>.";
        const th = [...t.querySelectorAll("th")].map(txt);
        if (th.length < 2 || th[0] !== "Language" || th[1] !== "Used for") return "Your header cells should be <th>Language</th> and <th>Used for</th>.";
        const rows = [...t.querySelectorAll("tr")].filter((r) => r.querySelectorAll("td").length >= 2);
        if (rows.length < 3) return "Add at least 3 rows with two <td> cells each.";
        return true;
      } },
    },
    {
      id: "forms", level: "i", title: "Forms",
      learn: ["<form>", "<input> types", "<label>", "<button>"],
      body: `<p>Forms collect input. Each <code>&lt;input&gt;</code> has a <code>type</code> that changes how it behaves, and a <code>&lt;label&gt;</code> tells people (and screen readers) what it's for.</p>
${pre(`<form>
  <label for="email">Email</label>
  <input type="email" id="email" required>

  <label for="pw">Password</label>
  <input type="password" id="pw" minlength="8">

  <button type="submit">Sign in</button>
</form>`)}
<p>A label's <code>for</code> must match its input's <code>id</code>. <code>required</code> and <code>minlength</code> add built-in validation.</p>`,
      task: `Build a sign-up form with a labeled <code>email</code> input (type email, <code>required</code>), a labeled <code>password</code> input (type password, <code>minlength="8"</code>), and a submit button.`,
      starter: `<h2>Create an account</h2>\n<form>\n\n</form>\n`,
      solution: `<h2>Create an account</h2>\n<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" required>\n  <label for="pw">Password</label>\n  <input type="password" id="pw" minlength="8">\n  <button type="submit">Sign up</button>\n</form>\n`,
      hint: `Give each input an <code>id</code> and add a <code>&lt;label for="that-id"&gt;</code> in front of it.`,
      check: { fn: (d) => {
        const f = d.querySelector("form"); if (!f) return "Keep everything inside a <form>.";
        const em = f.querySelector('input[type="email"]'), pw = f.querySelector('input[type="password"]');
        if (!em) return "Add an input with type=\"email\".";
        if (!em.required) return "Make the email input required.";
        if (!pw) return "Add an input with type=\"password\".";
        if (pw.getAttribute("minlength") !== "8") return "Give the password input minlength=\"8\".";
        for (const i of [em, pw]) if (!i.id || !d.querySelector(`label[for="${i.id}"]`)) return "Each input needs an id and a <label for=\"...\"> that matches it.";
        if (!f.querySelector('button, input[type="submit"]')) return "Add a submit button.";
        return true;
      } },
    },
    {
      id: "css", level: "i", title: "CSS basics",
      learn: ["<style>", "selectors", "color, font, background"],
      body: `<p>CSS controls how things <strong>look</strong>. A rule has a <strong>selector</strong> (what to style) and <strong>declarations</strong> (how).</p>
${pre(`<style>
  h1 { color: tomato; }
  p  { font-size: 18px; }
  .card { background: #f3f2ee; }   /* class selector */
  #main { border: 2px solid black; }  /* id selector */
</style>

<h1>Styled!</h1>
<p class="card">A paragraph with a class.</p>`)}
<p>Use a class (<code>.name</code>) for styles you'll reuse and an id (<code>#name</code>) for one unique element.</p>`,
      task: `Add a <code>&lt;style&gt;</code> block that makes the <code>&lt;h1&gt;</code> <strong>white</strong> with a <strong>navy</strong> background, and makes elements with the class <code>note</code> use <code>font-size: 20px</code>.`,
      starter: `<style>\n\n</style>\n\n<h1>Penn State Cyber Club</h1>\n<p class="note">Meetings every Thursday at 7pm.</p>\n`,
      solution: `<style>\n  h1 { color: white; background: navy; }\n  .note { font-size: 20px; }\n</style>\n\n<h1>Penn State Cyber Club</h1>\n<p class="note">Meetings every Thursday at 7pm.</p>\n`,
      hint: `<code>h1 { color: white; background: navy; }</code> and <code>.note { font-size: 20px; }</code>.`,
      check: { fn: (d) => {
        const h = d.querySelector("h1"), n = d.querySelector(".note");
        if (!h || !n) return "Keep the <h1> and the .note paragraph.";
        if (css(h, "color") !== "rgb(255, 255, 255)") return "Make the h1 text color white.";
        if (css(h, "backgroundColor") !== "rgb(0, 0, 128)") return "Give the h1 a navy background.";
        if (css(n, "fontSize") !== "20px") return "Set .note to font-size: 20px.";
        return true;
      } },
    },
    {
      id: "box", level: "i", title: "The box model",
      learn: ["padding", "border", "margin", "border-radius"],
      body: `<p>Every element is a box made of four layers, from inside out: <strong>content</strong>, <strong>padding</strong> (space inside the border), <strong>border</strong>, and <strong>margin</strong> (space outside it).</p>
${pre(`<style>
  .card {
    padding: 20px;
    border: 2px solid #333;
    margin: 16px;
    border-radius: 12px;
  }
</style>
<div class="card">I'm a card</div>`)}
<div class="tip">Right-click any website and choose Inspect: the browser shows you the box model of every element.</div>`,
      task: `Style the <code>.card</code> so it has <code>24px</code> padding, a <code>2px solid</code> border (any color), and a <code>16px</code> border-radius.`,
      starter: `<style>\n  .card {\n\n  }\n</style>\n\n<div class="card">\n  <h3>Ayan Khan</h3>\n  <p>Cybersecurity student</p>\n</div>\n`,
      solution: `<style>\n  .card {\n    padding: 24px;\n    border: 2px solid #333;\n    border-radius: 16px;\n  }\n</style>\n\n<div class="card">\n  <h3>Ayan Khan</h3>\n  <p>Cybersecurity student</p>\n</div>\n`,
      hint: `Three lines inside <code>.card { }</code>: <code>padding</code>, <code>border</code>, <code>border-radius</code>.`,
      check: { fn: (d) => {
        const c = d.querySelector(".card"); if (!c) return "Keep the .card div.";
        if (css(c, "paddingTop") !== "24px" || css(c, "paddingLeft") !== "24px") return "Set padding: 24px on .card.";
        if (css(c, "borderTopWidth") !== "2px" || css(c, "borderTopStyle") !== "solid") return "Give .card a 2px solid border.";
        if (css(c, "borderTopLeftRadius") !== "16px") return "Set border-radius: 16px.";
        return true;
      } },
    },
    {
      id: "flex", level: "a", title: "Layouts with Flexbox",
      learn: ["display: flex", "justify-content", "align-items", "gap"],
      body: `<p><strong>Flexbox</strong> lines items up in a row (or column) and spaces them out for you. Put <code>display: flex</code> on the parent.</p>
${pre(`<style>
  nav {
    display: flex;
    justify-content: space-between;  /* spread along the row */
    align-items: center;             /* center vertically */
    gap: 12px;
  }
</style>
<nav>
  <strong>Logo</strong>
  <a href="#">About</a>
  <a href="#">Contact</a>
</nav>`)}
<p>Add <code>flex-direction: column</code> to stack items vertically instead.</p>`,
      task: `Turn <code>.row</code> into a flex container with <code>justify-content: space-between</code>, <code>align-items: center</code> and a <code>gap</code> of <code>16px</code>.`,
      starter: `<style>\n  .row {\n\n  }\n  .box { padding: 20px; background: #FFD166; border-radius: 10px; }\n</style>\n\n<div class="row">\n  <div class="box">Python</div>\n  <div class="box">Java</div>\n  <div class="box">SQL</div>\n</div>\n`,
      solution: `<style>\n  .row {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    gap: 16px;\n  }\n  .box { padding: 20px; background: #FFD166; border-radius: 10px; }\n</style>\n\n<div class="row">\n  <div class="box">Python</div>\n  <div class="box">Java</div>\n  <div class="box">SQL</div>\n</div>\n`,
      hint: `Four declarations inside <code>.row { }</code>, starting with <code>display: flex;</code>.`,
      check: { fn: (d) => {
        const r = d.querySelector(".row"); if (!r) return "Keep the .row div.";
        if (css(r, "display") !== "flex") return "Set display: flex on .row.";
        if (css(r, "justifyContent") !== "space-between") return "Set justify-content: space-between.";
        if (css(r, "alignItems") !== "center") return "Set align-items: center.";
        if (css(r, "columnGap") !== "16px") return "Set gap: 16px.";
        return true;
      } },
    },
    {
      id: "semantic", level: "a", title: "Semantic, responsive pages",
      learn: ["header/nav/main/footer", "media queries", "mobile first"],
      body: `<p><strong>Semantic</strong> tags describe what a section <em>is</em>, which helps search engines and screen readers: <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;section&gt;</code>, <code>&lt;footer&gt;</code>.</p>
<p>A <strong>media query</strong> applies CSS only when the screen matches a condition, which is how pages adapt to phones:</p>
${pre(`<style>
  .grid { display: flex; gap: 12px; }
  @media (max-width: 600px) {
    .grid { flex-direction: column; }
  }
</style>`)}`,
      task: `Build a page with a <code>&lt;header&gt;</code> containing a <code>&lt;nav&gt;</code>, a <code>&lt;main&gt;</code>, and a <code>&lt;footer&gt;</code>. Inside <code>main</code>, make a <code>.grid</code> that is a flex row, plus an <code>@media (max-width: 600px)</code> rule that switches it to <code>flex-direction: column</code>.`,
      starter: `<style>\n\n</style>\n\n<!-- header with nav, main with .grid, footer -->\n`,
      solution: `<style>\n  .grid { display: flex; gap: 12px; }\n  .grid div { flex: 1; padding: 16px; background: #E6F0FF; border-radius: 10px; }\n  @media (max-width: 600px) {\n    .grid { flex-direction: column; }\n  }\n</style>\n\n<header>\n  <nav><a href="#">Home</a> · <a href="#">Projects</a></nav>\n</header>\n<main>\n  <h1>My portfolio</h1>\n  <div class="grid">\n    <div>Project one</div>\n    <div>Project two</div>\n  </div>\n</main>\n<footer>© 2026 Me</footer>\n`,
      hint: `The structure is <code>&lt;header&gt;&lt;nav&gt;…&lt;/nav&gt;&lt;/header&gt;&lt;main&gt;…&lt;/main&gt;&lt;footer&gt;…&lt;/footer&gt;</code>. Put the media query inside your <code>&lt;style&gt;</code>.`,
      check: { fn: (d) => {
        if (!d.querySelector("header nav")) return "Add a <header> with a <nav> inside it.";
        if (!d.querySelector("main")) return "Add a <main> element.";
        if (!d.querySelector("footer")) return "Add a <footer>.";
        const g = d.querySelector("main .grid"); if (!g) return "Put a .grid element inside <main>.";
        if (css(g, "display") !== "flex") return "Make .grid display: flex.";
        const rules = [...d.styleSheets].flatMap((s) => [...s.cssRules]);
        const mq = rules.find((r) => r.media && /max-width:\s*600px/.test(r.media.mediaText));
        if (!mq || !/flex-direction:\s*column/.test(mq.cssText)) return "Add @media (max-width: 600px) { .grid { flex-direction: column; } }";
        return true;
      } },
    },
    {
      id: "js", level: "a", title: "Make it interactive with JavaScript",
      learn: ["<script>", "addEventListener", "textContent"],
      body: `<p>HTML is structure, CSS is style, and <strong>JavaScript</strong> is behavior. A <code>&lt;script&gt;</code> tag can find elements and react to clicks.</p>
${pre(`<button id="btn">Click me</button>
<p id="msg"></p>
<script>
  const btn = document.getElementById("btn");
  btn.addEventListener("click", () => {
    document.getElementById("msg").textContent = "You clicked!";
  });
</script>`)}
<p>Run it, then click the button in the preview.</p>`,
      task: `Make a click counter: a <code>&lt;button id="add"&gt;</code> and a <code>&lt;span id="count"&gt;0&lt;/span&gt;</code>. Each click should add 1 to the number shown.`,
      starter: `<h2>Clicks: <span id="count">0</span></h2>\n<button id="add">+1</button>\n\n<script>\n  // your JavaScript here\n</script>\n`,
      solution: `<h2>Clicks: <span id="count">0</span></h2>\n<button id="add">+1</button>\n\n<script>\n  let n = 0;\n  document.getElementById("add").addEventListener("click", () => {\n    n++;\n    document.getElementById("count").textContent = n;\n  });\n</script>\n`,
      hint: `Keep a variable <code>let n = 0;</code>. In the click handler do <code>n++</code> and set the span's <code>textContent</code> to <code>n</code>.`,
      check: { fn: (d) => {
        const b = d.getElementById("add"), c = d.getElementById("count");
        if (!b || !c) return "Keep the button with id=\"add\" and the span with id=\"count\".";
        b.click(); b.click(); b.click();
        if (txt(c) !== "3") return `After 3 clicks the counter should show 3, but it shows "${txt(c)}".`;
        return true;
      } },
    },
    {
      id: "grid", level: "a", title: "CSS Grid",
      learn: ["display: grid", "grid-template-columns", "fr units", "spanning cells"],
      body: `<p>Flexbox handles one direction. <strong>CSS Grid</strong> handles rows <em>and</em> columns at once, which makes it perfect for galleries, dashboards and page layouts.</p>
${pre(`<style>
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);  /* 3 equal columns */
    gap: 12px;
  }
  .wide { grid-column: span 2; }            /* take up 2 columns */
</style>`)}
<p><code>1fr</code> means "one share of the free space". <code>repeat(3, 1fr)</code> is shorthand for <code>1fr 1fr 1fr</code>.</p>
<div class="tip">Try <code>grid-template-columns: repeat(auto-fit, minmax(150px, 1fr))</code> later. It makes a grid that adds or drops columns on its own as the screen changes size.</div>`,
      task: `Make <code>.dashboard</code> a grid with <b>3 equal columns</b> and a <code>gap</code> of <code>12px</code>. Then make the <code>.hero</code> card stretch across <b>all 3 columns</b>.`,
      starter: `<style>
  .dashboard {

  }
  .card { padding: 18px; background: #E6F0FF; border-radius: 12px; }
  .hero { background: #FFD166; }
</style>

<div class="dashboard">
  <div class="card hero">Welcome back, Ayan</div>
  <div class="card">XP</div>
  <div class="card">Streak</div>
  <div class="card">Lessons</div>
</div>
`,
      solution: `<style>
  .dashboard {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }
  .card { padding: 18px; background: #E6F0FF; border-radius: 12px; }
  .hero { background: #FFD166; grid-column: span 3; }
</style>

<div class="dashboard">
  <div class="card hero">Welcome back, Ayan</div>
  <div class="card">XP</div>
  <div class="card">Streak</div>
  <div class="card">Lessons</div>
</div>
`,
      hint: `<code>display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;</code> on <code>.dashboard</code>, and <code>grid-column: span 3;</code> (or <code>1 / -1</code>) on <code>.hero</code>.`,
      check: { fn: (d) => {
        const g = d.querySelector(".dashboard"); if (!g) return "Keep the .dashboard div.";
        if (css(g, "display") !== "grid") return "Set display: grid on .dashboard.";
        const cols = css(g, "gridTemplateColumns").split(" ").filter(Boolean);
        if (cols.length !== 3) return `.dashboard should have 3 columns, but it has ${cols.length}.`;
        if (Math.abs(parseFloat(cols[0]) - parseFloat(cols[2])) > 1) return "Make the 3 columns equal width (use 1fr).";
        if (css(g, "columnGap") !== "12px") return "Set gap: 12px.";
        const cards = d.querySelectorAll(".card"), h = d.querySelector(".hero");
        if (!h || cards.length < 4) return "Keep all four cards.";
        if (Math.abs(h.getBoundingClientRect().width - g.getBoundingClientRect().width) > 2) return "Make .hero span all 3 columns (grid-column: span 3).";
        if (Math.abs(cards[1].getBoundingClientRect().top - cards[3].getBoundingClientRect().top) > 2) return "The other three cards should sit side by side in the second row.";
        return true;
      } },
    },
    {
      id: "states", level: "a", title: "Hover states and transitions",
      learn: [":hover and :focus", "transition", "transform"],
      body: `<p><strong>Pseudo-classes</strong> style an element in a certain state: <code>:hover</code> when the mouse is over it, <code>:focus</code> when it's selected with the keyboard, <code>:first-child</code>, <code>:nth-child(2)</code> and more.</p>
<p>A <strong>transition</strong> animates the change instead of snapping, and <code>transform</code> moves, scales or rotates an element without shifting the layout around it.</p>
${pre(`<style>
  .btn {
    background: #2F80ED; color: white;
    transition: transform 0.2s, background 0.2s;
  }
  .btn:hover {
    background: #1B5FC1;
    transform: translateY(-2px);
  }
</style>`)}
<div class="tip">Always style <code>:focus-visible</code> too, so people using a keyboard can see where they are.</div>`,
      task: `Give <code>.card</code> a <code>transition</code> (any duration above 0), and add a <code>.card:hover</code> rule that changes its <code>transform</code> (for example <code>translateY(-4px)</code> or <code>scale(1.03)</code>). Also add a <code>.card:focus-visible</code> rule with an <code>outline</code>. Hover over the card in the preview to see it.`,
      starter: `<style>
  .card {
    display: inline-block; padding: 24px; border-radius: 14px;
    background: white; box-shadow: 0 4px 14px rgba(0,0,0,.12);
  }

</style>

<a class="card" href="#">CYBER 451: Penetration Testing</a>
`,
      solution: `<style>
  .card {
    display: inline-block; padding: 24px; border-radius: 14px;
    background: white; box-shadow: 0 4px 14px rgba(0,0,0,.12);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 24px rgba(0,0,0,.18);
  }
  .card:focus-visible {
    outline: 3px solid #2F80ED;
    outline-offset: 3px;
  }
</style>

<a class="card" href="#">CYBER 451: Penetration Testing</a>
`,
      hint: `Add <code>transition: transform 0.2s;</code> inside <code>.card</code>, then two new rules: <code>.card:hover { transform: translateY(-4px); }</code> and <code>.card:focus-visible { outline: 3px solid #2F80ED; }</code>.`,
      check: { fn: (d) => {
        const c = d.querySelector(".card"); if (!c) return "Keep the .card link.";
        const dur = css(c, "transitionDuration").split(",").map(parseFloat);
        if (!dur.some((x) => x > 0)) return "Give .card a transition with a duration, like transition: transform 0.2s;";
        const rules = [...d.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.selectorText);
        const hover = rules.find((r) => /\.card:hover/.test(r.selectorText));
        if (!hover || !hover.style.transform || hover.style.transform === "none") return "Add a .card:hover rule that sets a transform.";
        const focus = rules.find((r) => /\.card:focus(-visible)?/.test(r.selectorText));
        if (!focus || !(focus.style.outline || focus.style.outlineStyle)) return "Add a .card:focus-visible rule with an outline.";
        return true;
      } },
    },
    {
      id: "variables", level: "e", title: "CSS variables and dark mode",
      learn: ["--custom-properties", "var()", "toggling a class with JS"],
      body: `<p><strong>CSS variables</strong> (custom properties) store a value once and reuse it everywhere. Change the variable and everything that uses it updates. That's how this site's light and dark themes work.</p>
${pre(`<style>
  :root { --bg: #ffffff; --text: #161615; --accent: #D9452F; }
  body.dark { --bg: #121211; --text: #EDECE8; }

  body { background: var(--bg); color: var(--text); }
  a    { color: var(--accent); }
</style>`)}
<p>With a tiny bit of JavaScript, a button can flip the <code>dark</code> class on and off:</p>
${pre(`<script>
  btn.addEventListener("click", () => document.body.classList.toggle("dark"));
</script>`)}`,
      task: `Define <code>--bg</code> and <code>--text</code> on <code>:root</code> and use them for the body's <code>background</code> and <code>color</code>. Add a <code>body.dark</code> rule that changes both variables. Then make the <code>#theme</code> button toggle the <code>dark</code> class on <code>&lt;body&gt;</code>.`,
      starter: `<style>
  :root {

  }
  body { padding: 20px; }
  button { padding: 8px 14px; border-radius: 8px; }
</style>

<h1>Learn IT</h1>
<p>Switch themes with the button.</p>
<button id="theme">Toggle theme</button>

<script>
  // toggle the "dark" class on document.body
</script>
`,
      solution: `<style>
  :root {
    --bg: #ffffff;
    --text: #161615;
  }
  body.dark {
    --bg: #121211;
    --text: #EDECE8;
  }
  body { padding: 20px; background: var(--bg); color: var(--text); }
  button { padding: 8px 14px; border-radius: 8px; }
</style>

<h1>Learn IT</h1>
<p>Switch themes with the button.</p>
<button id="theme">Toggle theme</button>

<script>
  document.getElementById("theme").addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });
</script>
`,
      hint: `Inside <code>:root</code> add <code>--bg: white; --text: black;</code>. Add <code>body.dark { --bg: #121211; --text: #EDECE8; }</code>, then <code>body { background: var(--bg); color: var(--text); }</code>. The script is <code>document.getElementById("theme").addEventListener("click", () =&gt; document.body.classList.toggle("dark"));</code>`,
      check: { fn: (d) => {
        const w = d.defaultView;
        if (!w.getComputedStyle(d.documentElement).getPropertyValue("--bg").trim() || !w.getComputedStyle(d.documentElement).getPropertyValue("--text").trim()) return "Define --bg and --text inside :root.";
        const src = [...d.querySelectorAll("style")].map((s) => s.textContent).join("\n");
        if (!/background(-color)?\s*:\s*var\(\s*--bg/.test(src) || !/[^-]color\s*:\s*var\(\s*--text/.test(src)) return "Use var(--bg) for the body background and var(--text) for its color.";
        const b = d.getElementById("theme"); if (!b) return "Keep the button with id=\"theme\".";
        const bg1 = css(d.body, "backgroundColor"), c1 = css(d.body, "color");
        b.click();
        if (!d.body.classList.contains("dark")) return "Clicking #theme should add the dark class to <body>.";
        const bg2 = css(d.body, "backgroundColor"), c2 = css(d.body, "color");
        if (bg1 === bg2 || c1 === c2) return "body.dark should change both --bg and --text.";
        b.click();
        if (d.body.classList.contains("dark")) return "Clicking again should remove the dark class (use classList.toggle).";
        return true;
      } },
    },
    {
      id: "render", level: "e", title: "Build the page from data",
      learn: ["arrays of objects", "createElement", "filtering a list as you type"],
      body: `<p>Real sites don't hard-code every list item. They keep the data in JavaScript (often from an API) and <strong>build the HTML from it</strong>. That's what React, Vue and every framework do under the hood.</p>
${pre(`<ul id="list"></ul>
<script>
  const langs = ["Python", "Java", "SQL"];
  const ul = document.getElementById("list");
  for (const name of langs) {
    const li = document.createElement("li");
    li.textContent = name;
    ul.appendChild(li);
  }
</script>`)}
<p>Add an <code>input</code> listener and re-draw the list every time the user types, and you have a live search.</p>
<div class="tip">Use <code>textContent</code>, not <code>innerHTML</code>, for data. If someone's name were <code>&lt;img src=x onerror=…&gt;</code>, innerHTML would run it. That bug is called <strong>XSS</strong>.</div>`,
      task: `Write a <code>render(filter)</code> function that empties <code>#list</code> and adds one <code>&lt;li&gt;</code> per course whose code or title contains <code>filter</code> (ignore case), showing <code>CODE: Title</code>. Set <code>#count</code> to how many are shown. Call <code>render("")</code> on load and re-render whenever someone types in <code>#search</code>.`,
      starter: `<input id="search" placeholder="Search courses…">
<p><span id="count">0</span> courses</p>
<ul id="list"></ul>

<script>
  const courses = [
    { code: "CYBER 221", title: "Overview of Information Security" },
    { code: "CYBER 451", title: "Penetration Testing" },
    { code: "IST 210", title: "Organization of Data" },
    { code: "CMPSC 131", title: "Programming in Python" },
    { code: "DS 200", title: "Intro to Data Sciences" },
  ];

  function render(filter) {
    // your code here
  }

</script>
`,
      solution: `<input id="search" placeholder="Search courses…">
<p><span id="count">0</span> courses</p>
<ul id="list"></ul>

<script>
  const courses = [
    { code: "CYBER 221", title: "Overview of Information Security" },
    { code: "CYBER 451", title: "Penetration Testing" },
    { code: "IST 210", title: "Organization of Data" },
    { code: "CMPSC 131", title: "Programming in Python" },
    { code: "DS 200", title: "Intro to Data Sciences" },
  ];

  function render(filter) {
    const q = filter.toLowerCase();
    const list = document.getElementById("list");
    list.innerHTML = "";
    const shown = courses.filter((c) => (c.code + " " + c.title).toLowerCase().includes(q));
    for (const c of shown) {
      const li = document.createElement("li");
      li.textContent = c.code + ": " + c.title;
      list.appendChild(li);
    }
    document.getElementById("count").textContent = shown.length;
  }

  render("");
  document.getElementById("search").addEventListener("input", (e) => render(e.target.value));
</script>
`,
      hint: `In <code>render</code>: clear the list with <code>list.innerHTML = ""</code>, use <code>courses.filter(...)</code> with <code>.toLowerCase().includes(q)</code>, then create an <code>li</code> per match. Hook it up with <code>search.addEventListener("input", (e) =&gt; render(e.target.value))</code>.`,
      check: { fn: (d) => {
        const list = d.getElementById("list"), count = d.getElementById("count"), s = d.getElementById("search");
        if (!list || !count || !s) return "Keep #search, #count and #list.";
        if (list.querySelectorAll("li").length !== 5) return `On load, all 5 courses should be listed. Did you call render("")? Found ${list.querySelectorAll("li").length}.`;
        if (txt(list.querySelector("li")) !== "CYBER 221: Overview of Information Security") return `Each item should read like "CYBER 221: Overview of Information Security".`;
        if (txt(count) !== "5") return "#count should show 5 on load.";
        const type = (v) => { s.value = v; s.dispatchEvent(new d.defaultView.Event("input", { bubbles: true })); };
        type("cyber");
        if (list.querySelectorAll("li").length !== 2 || txt(count) !== "2") return `Typing "cyber" should show 2 courses (ignore upper/lower case).`;
        type("python");
        if (list.querySelectorAll("li").length !== 1) return `Typing "python" should match the title "Programming in Python".`;
        type("zzz");
        if (list.querySelectorAll("li").length !== 0 || txt(count) !== "0") return "When nothing matches, the list should be empty and the count 0.";
        type("");
        if (list.querySelectorAll("li").length !== 5) return "Clearing the search should show all 5 again.";
        return true;
      } },
    },
    {
      id: "validate", level: "e", title: "Validate a form with JavaScript",
      learn: ["submit events", "preventDefault()", "showing errors"],
      body: `<p>When a form is submitted, the browser normally reloads the page. Listen for the <code>submit</code> event and call <code>event.preventDefault()</code> to handle it yourself: check the input, show errors, or send it with JavaScript.</p>
${pre(`<form id="f">
  <input id="user">
  <button>Sign up</button>
</form>
<p id="msg"></p>
<script>
  document.getElementById("f").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("user").value.trim();
    document.getElementById("msg").textContent = name ? "Welcome!" : "Name is required";
  });
</script>`)}
<div class="tip">Front-end checks are for a nicer experience only. Anyone can skip them, so a real server must check everything again. Never trust the browser.</div>`,
      task: `Handle the form's <code>submit</code>: prevent the reload, then set <code>#msg</code> to <code>Enter a valid email</code> if the email has no <code>@</code> or no <code>.</code> after the @; <code>Password must be at least 8 characters</code> if the password is too short; otherwise <code>Account created!</code>. Add the class <code>error</code> to <code>#msg</code> for errors and remove it on success.`,
      starter: `<style>
  .error { color: #C2392B; }
  form { display: grid; gap: 8px; max-width: 280px; }
</style>

<form id="signup">
  <input id="email" placeholder="Email">
  <input id="password" type="password" placeholder="Password">
  <button>Create account</button>
</form>
<p id="msg"></p>

<script>
  // listen for submit on #signup
</script>
`,
      solution: `<style>
  .error { color: #C2392B; }
  form { display: grid; gap: 8px; max-width: 280px; }
</style>

<form id="signup">
  <input id="email" placeholder="Email">
  <input id="password" type="password" placeholder="Password">
  <button>Create account</button>
</form>
<p id="msg"></p>

<script>
  document.getElementById("signup").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const pw = document.getElementById("password").value;
    const msg = document.getElementById("msg");
    const at = email.indexOf("@");
    let error = "";
    if (at < 1 || email.indexOf(".", at) === -1) error = "Enter a valid email";
    else if (pw.length < 8) error = "Password must be at least 8 characters";
    msg.textContent = error || "Account created!";
    msg.classList.toggle("error", !!error);
  });
</script>
`,
      hint: `Inside the submit handler: <code>e.preventDefault()</code>, read both values, find the @ with <code>email.indexOf("@")</code> and look for a dot after it with <code>email.indexOf(".", at)</code>. Use <code>msg.classList.toggle("error", isError)</code>.`,
      check: { fn: (d) => {
        const f = d.getElementById("signup"), em = d.getElementById("email"), pw = d.getElementById("password"), m = d.getElementById("msg");
        if (!f || !em || !pw || !m) return "Keep #signup, #email, #password and #msg.";
        const W = d.defaultView;
        const sub = (a, b) => { em.value = a; pw.value = b; const ev = new W.Event("submit", { cancelable: true, bubbles: true }); f.dispatchEvent(ev); return ev.defaultPrevented; };
        if (!sub("ayan", "longpassword")) return "Call e.preventDefault() in the submit handler so the page doesn't reload.";
        if (txt(m) !== "Enter a valid email") return `With email "ayan" the message should be "Enter a valid email", but it was "${txt(m)}".`;
        if (!m.classList.contains("error")) return "Add the error class to #msg when there's an error.";
        sub("ayan@psu", "longpassword");
        if (txt(m) !== "Enter a valid email") return `"ayan@psu" has no dot after the @, so it should be invalid.`;
        sub("ayan@psu.edu", "short");
        if (txt(m) !== "Password must be at least 8 characters") return `A 5-character password should show "Password must be at least 8 characters".`;
        sub("ayan@psu.edu", "12345678");
        if (txt(m) !== "Account created!") return `A valid email with an 8-character password should show "Account created!".`;
        if (m.classList.contains("error")) return "Remove the error class when the form is valid.";
        return true;
      } },
    },
    {
      id: "a11y", level: "e", title: "Accessibility: build for everyone",
      learn: ["alt text", "<label for>", "aria-label", "lang and headings"],
      body: `<p>About 1 in 4 adults has a disability, and many use screen readers, keyboards or zoom. <strong>Accessible</strong> HTML works for all of them, and it's often a legal requirement for company sites.</p>
<ul>
<li>Every meaningful <code>&lt;img&gt;</code> needs <code>alt</code> text that says what it shows.</li>
<li>Every input needs a <code>&lt;label for="id"&gt;</code>, because placeholder text isn't a label.</li>
<li>A button with only an icon needs <code>aria-label="…"</code> so it has a name.</li>
<li>Headings go in order (<code>h1</code>, then <code>h2</code>…) and act like a table of contents.</li>
<li>Use a real <code>&lt;button&gt;</code> for actions, not a clickable <code>&lt;div&gt;</code>; buttons work with the keyboard for free.</li>
</ul>
${pre(`<label for="q">Search</label>
<input id="q" type="search">
<button aria-label="Close menu">✕</button>`)}`,
      task: `This page fails an accessibility audit. Fix it: give the logo image useful <code>alt</code> text, connect a <code>&lt;label&gt;</code> to each of the two inputs, give the ✕ button an <code>aria-label</code>, turn the clickable <code>&lt;div&gt;</code> into a real <code>&lt;button&gt;</code> (keep <code>id="submit"</code>), and change the <code>&lt;h4&gt;</code> into an <code>&lt;h2&gt;</code> so headings don't skip levels.`,
      starter: `<h1>Contact us</h1>
<img src="https://ayank.org/learn-it/icon.svg" width="48">
<button>✕</button>

<h4>Send a message</h4>
<input id="name" placeholder="Your name">
<input id="email" placeholder="Your email">
<div id="submit" onclick="console.log('sent')">Send</div>
`,
      solution: `<h1>Contact us</h1>
<img src="https://ayank.org/learn-it/icon.svg" width="48" alt="Learn IT logo">
<button aria-label="Close">✕</button>

<h2>Send a message</h2>
<label for="name">Name</label>
<input id="name" placeholder="Your name">
<label for="email">Email</label>
<input id="email" placeholder="Your email">
<button id="submit" type="submit">Send</button>
`,
      hint: `Add <code>alt="Learn IT logo"</code> to the img, <code>&lt;label for="name"&gt;Name&lt;/label&gt;</code> before each input, <code>aria-label="Close"</code> on the ✕ button, swap <code>&lt;div id="submit"&gt;</code> for <code>&lt;button id="submit"&gt;</code>, and change h4 to h2.`,
      check: { fn: (d) => {
        const img = d.querySelector("img");
        if (!img || !(img.getAttribute("alt") || "").trim()) return "Give the image a descriptive alt attribute.";
        for (const id of ["name", "email"]) {
          const inp = d.getElementById(id);
          if (!inp) return `Keep the input with id="${id}".`;
          if (!inp.labels || !inp.labels.length || !txt(inp.labels[0])) return `Add a <label for="${id}"> with text for the ${id} input.`;
        }
        const x = [...d.querySelectorAll("button")].find((b) => txt(b) === "✕");
        if (!x) return "Keep the ✕ button.";
        if (!(x.getAttribute("aria-label") || "").trim()) return "Give the ✕ button an aria-label like \"Close\".";
        const s = d.getElementById("submit");
        if (!s || s.tagName !== "BUTTON") return "Make #submit a real <button>, not a <div>.";
        if (d.querySelector("h4")) return "Change the <h4> into an <h2>.";
        if (!d.querySelector("h2")) return "Add the <h2> heading.";
        return true;
      } },
    },
  ],
};
