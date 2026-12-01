const e = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pre = (s) => `<pre>${e(s)}</pre>`;
const css = (el, prop) => el.ownerDocument.defaultView.getComputedStyle(el)[prop];
const txt = (el) => (el ? el.textContent.trim() : "");

export default {
  id: "web", name: "HTML & CSS", color: "#E34F26", badge: "</>", file: "index.html",
  blurb: "How every web page is built. Structure with HTML, style with CSS, and a little JavaScript.",
  topics: ["Tags", "Forms", "CSS", "Flexbox"],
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
  ],
};
