// HTML & CSS practice problems. check.fn(doc, win) returns true or a message.
const css = (el, prop) => el.ownerDocument.defaultView.getComputedStyle(el)[prop];
const txt = (el) => (el ? el.textContent.trim() : "");
const px = (v) => parseFloat(v) || 0;

export default [
  {
    id: "profile-card", diff: "easy", title: "Profile card", tags: ["headings", "images", "alt"],
    body: `<p>Build a tiny profile: an <code>&lt;h2&gt;</code> with your name, a <code>&lt;p&gt;</code> with one sentence about you, and an <code>&lt;img&gt;</code> (any URL, like <code>https://picsum.photos/120</code>) with useful <code>alt</code> text.</p>`,
    task: `Build the profile card.`, starter: `<!-- your profile card -->\n`,
    solution: `<h2>Ayan Khan</h2>\n<p>Cybersecurity student who likes building things.</p>\n<img src="https://picsum.photos/120" alt="Ayan smiling">\n`,
    hint: `Three tags: <code>&lt;h2&gt;</code>, <code>&lt;p&gt;</code>, and <code>&lt;img src="..." alt="..."&gt;</code>.`,
    check: { fn: (d) => {
      if (!txt(d.querySelector("h2"))) return "Add an <h2> with your name.";
      if (!txt(d.querySelector("p"))) return "Add a <p> with a sentence about you.";
      const img = d.querySelector("img"); if (!img) return "Add an <img>.";
      if (!img.getAttribute("src")) return "Give the image a src.";
      if (!(img.getAttribute("alt") || "").trim()) return "Give the image alt text.";
      return true;
    } },
  },
  {
    id: "nav-links", diff: "easy", title: "Navigation bar", tags: ["nav", "lists", "links"],
    body: `<p>Make a <code>&lt;nav&gt;</code> containing a <code>&lt;ul&gt;</code> with <b>three</b> links: Home, Projects and Contact. Every link needs an <code>href</code> (like <code>#projects</code>).</p>`,
    task: `Build the nav.`, starter: `<nav>\n\n</nav>\n`,
    solution: `<nav>\n  <ul>\n    <li><a href="#home">Home</a></li>\n    <li><a href="#projects">Projects</a></li>\n    <li><a href="#contact">Contact</a></li>\n  </ul>\n</nav>\n`,
    hint: `<code>&lt;ul&gt;</code> with three <code>&lt;li&gt;&lt;a href="#…"&gt;…&lt;/a&gt;&lt;/li&gt;</code> inside the nav.`,
    check: { fn: (d) => {
      const links = d.querySelectorAll("nav ul li a");
      if (links.length !== 3) return `The nav should have 3 links inside list items. Found ${links.length}.`;
      const names = [...links].map((a) => txt(a).toLowerCase());
      for (const n of ["home", "projects", "contact"]) if (!names.includes(n)) return `Add a link that says ${n[0].toUpperCase() + n.slice(1)}.`;
      if ([...links].some((a) => !a.getAttribute("href"))) return "Every link needs an href.";
      return true;
    } },
  },
  {
    id: "style-button", diff: "easy", title: "Style a button", tags: ["CSS", "padding", "border-radius"],
    body: `<p>Style <code>.btn</code> so it looks like a real button: a <b>background color</b>, a <b>text color</b>, at least <b>10px</b> padding, rounded corners (<code>border-radius</code> of at least 8px) and <b>no border</b>.</p>`,
    task: `Write the CSS for <code>.btn</code>.`,
    starter: `<style>\n  .btn {\n\n  }\n</style>\n\n<button class="btn">Sign up</button>\n`,
    solution: `<style>\n  .btn {\n    background: #2F80ED;\n    color: white;\n    padding: 12px 20px;\n    border-radius: 10px;\n    border: none;\n  }\n</style>\n\n<button class="btn">Sign up</button>\n`,
    hint: `Five lines: <code>background</code>, <code>color</code>, <code>padding</code>, <code>border-radius</code>, <code>border: none</code>.`,
    check: { fn: (d) => {
      const b = d.querySelector(".btn"); if (!b) return "Keep the .btn button.";
      const plain = d.createElement("button"); d.body.appendChild(plain);
      const same = css(b, "backgroundColor") === css(plain, "backgroundColor"); plain.remove();
      if (same) return "Give .btn a background color.";
      if (Math.min(px(css(b, "paddingTop")), px(css(b, "paddingLeft"))) < 10) return "Use at least 10px of padding.";
      if (px(css(b, "borderTopLeftRadius")) < 8) return "Round the corners with border-radius: 8px or more.";
      if (css(b, "borderTopStyle") !== "none" && px(css(b, "borderTopWidth")) > 0) return "Remove the border with border: none.";
      return true;
    } },
  },
  {
    id: "center-box", diff: "easy", title: "Center a box", tags: ["CSS", "margin", "width"],
    body: `<p>Make <code>.box</code> exactly <b>300px</b> wide and center it horizontally on the page.</p><div class="tip">For a block with a width, <code>margin: 0 auto</code> splits the leftover space evenly on both sides.</div>`,
    task: `Write the CSS for <code>.box</code>.`,
    starter: `<style>\n  .box { background: #FFD166; padding: 20px; }\n</style>\n\n<div class="box">Centered!</div>\n`,
    solution: `<style>\n  .box { background: #FFD166; padding: 20px; width: 300px; margin: 0 auto; box-sizing: border-box; }\n</style>\n\n<div class="box">Centered!</div>\n`,
    hint: `<code>width: 300px; margin: 0 auto;</code>`,
    check: { fn: (d) => {
      const b = d.querySelector(".box"); if (!b) return "Keep the .box div.";
      const r = b.getBoundingClientRect(), W = d.documentElement.clientWidth;
      if (Math.abs(r.width - 300) > 41) return `.box should be about 300px wide. It's ${Math.round(r.width)}px.`;
      const left = r.left, right = W - r.right;
      if (Math.abs(left - right) > 18) return "The box isn't centered. Try margin: 0 auto.";
      return true;
    } },
  },
  {
    id: "features-row", diff: "medium", title: "Three features in a row", tags: ["flexbox", "layout"],
    body: `<p>Lay the three <code>.feature</code> cards out <b>side by side</b> in a row inside <code>.features</code>, with a gap between them, each taking an equal share of the width.</p>`,
    task: `Write the CSS.`,
    starter: `<style>\n  .feature { padding: 16px; background: #E6F0FF; border-radius: 12px; }\n</style>\n\n<div class="features">\n  <div class="feature">Fast</div>\n  <div class="feature">Free</div>\n  <div class="feature">Fun</div>\n</div>\n`,
    solution: `<style>\n  .features { display: flex; gap: 16px; }\n  .feature { flex: 1; padding: 16px; background: #E6F0FF; border-radius: 12px; }\n</style>\n\n<div class="features">\n  <div class="feature">Fast</div>\n  <div class="feature">Free</div>\n  <div class="feature">Fun</div>\n</div>\n`,
    hint: `<code>.features { display: flex; gap: 16px; }</code> and <code>.feature { flex: 1; }</code>. (Grid with <code>repeat(3, 1fr)</code> works too.)`,
    check: { fn: (d) => {
      const f = [...d.querySelectorAll(".feature")]; if (f.length !== 3) return "Keep the three .feature cards.";
      const r = f.map((x) => x.getBoundingClientRect());
      if (Math.abs(r[0].top - r[2].top) > 2) return "The three cards should sit side by side in one row.";
      if (r[1].left - r[0].right < 6) return "Add a gap between the cards.";
      if (Math.abs(r[0].width - r[2].width) > 4) return "Make the cards equal width (flex: 1).";
      if (r[2].right < d.querySelector(".features").getBoundingClientRect().right - 4) return "The cards should fill the whole row (flex: 1).";
      return true;
    } },
  },
  {
    id: "contact-form", diff: "medium", title: "Accessible contact form", tags: ["forms", "labels", "validation"],
    body: `<p>Build a form with: a labeled <b>name</b> input (<code>required</code>), a labeled <b>email</b> input (<code>type="email"</code>, <code>required</code>), a labeled <code>&lt;textarea&gt;</code> for the message, and a submit button. Every field needs a <code>&lt;label for&gt;</code> that matches its <code>id</code>.</p>`,
    task: `Build the form.`, starter: `<form>\n\n</form>\n`,
    solution: `<form>\n  <label for="name">Name</label>\n  <input id="name" required>\n  <label for="email">Email</label>\n  <input id="email" type="email" required>\n  <label for="msg">Message</label>\n  <textarea id="msg"></textarea>\n  <button type="submit">Send</button>\n</form>\n`,
    hint: `Each field: <code>&lt;label for="x"&gt;…&lt;/label&gt;</code> followed by an input with <code>id="x"</code>.`,
    check: { fn: (d) => {
      const f = d.querySelector("form"); if (!f) return "Keep the <form>.";
      const fields = [...f.querySelectorAll("input:not([type=submit]):not([type=button]), textarea")];
      const email = fields.find((x) => x.type === "email"); if (!email) return 'Add an input with type="email".';
      if (!email.required) return "Make the email input required.";
      const name = fields.find((x) => x !== email && x.tagName === "INPUT"); if (!name) return "Add a name input.";
      if (!name.required) return "Make the name input required.";
      if (!f.querySelector("textarea")) return "Add a <textarea> for the message.";
      for (const x of fields) if (!x.labels || !x.labels.length) return `Every field needs a <label for="..."> that matches its id.`;
      const btn = f.querySelector("button, input[type=submit]"); if (!btn || (btn.type && btn.type !== "submit")) return "Add a submit button.";
      return true;
    } },
  },
  {
    id: "hover-card", diff: "medium", title: "Lift on hover", tags: ["CSS", ":hover", "transition"],
    body: `<p>Make <code>.card</code> smoothly <b>lift up</b> when you hover over it: give it a <code>transition</code>, and add a <code>.card:hover</code> rule that sets a <code>transform</code> and a bigger <code>box-shadow</code>.</p>`,
    task: `Write the CSS. Hover the card in the preview to test it.`,
    starter: `<style>\n  .card { padding: 24px; border-radius: 14px; background: white; box-shadow: 0 2px 6px rgba(0,0,0,.1); width: 220px; }\n\n</style>\n\n<div class="card">Hover me</div>\n`,
    solution: `<style>\n  .card { padding: 24px; border-radius: 14px; background: white; box-shadow: 0 2px 6px rgba(0,0,0,.1); width: 220px; transition: transform .2s, box-shadow .2s; }\n  .card:hover { transform: translateY(-6px); box-shadow: 0 14px 30px rgba(0,0,0,.2); }\n</style>\n\n<div class="card">Hover me</div>\n`,
    hint: `Add <code>transition: transform .2s, box-shadow .2s;</code> to .card, and a new <code>.card:hover { transform: translateY(-6px); box-shadow: … }</code> rule.`,
    check: { fn: (d) => {
      const c = d.querySelector(".card"); if (!c) return "Keep the .card.";
      if (!css(c, "transitionDuration").split(",").some((x) => parseFloat(x) > 0)) return "Give .card a transition.";
      const rules = [...d.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.selectorText && /\.card:hover/.test(r.selectorText));
      if (!rules.some((r) => r.style.transform && r.style.transform !== "none")) return "Add a .card:hover rule with a transform.";
      if (!rules.some((r) => r.style.boxShadow)) return "Give the hover state a bigger box-shadow.";
      return true;
    } },
  },
  {
    id: "todo-list", diff: "hard", title: "To-do list", tags: ["JavaScript", "DOM", "events"],
    body: `<p>Make a working to-do list. When <code>#add</code> is clicked, add the text from <code>#task</code> as a new <code>&lt;li&gt;</code> at the end of <code>#list</code> and clear the input. Ignore empty (or only-spaces) input. Use <code>textContent</code> so nobody can inject HTML.</p>`,
    task: `Write the JavaScript.`,
    starter: `<input id="task" placeholder="New task">\n<button id="add">Add</button>\n<ul id="list"></ul>\n\n<script>\n  // your code here\n</script>\n`,
    solution: `<input id="task" placeholder="New task">\n<button id="add">Add</button>\n<ul id="list"></ul>\n\n<script>\n  document.getElementById("add").addEventListener("click", () => {\n    const input = document.getElementById("task");\n    const text = input.value.trim();\n    if (!text) return;\n    const li = document.createElement("li");\n    li.textContent = text;\n    document.getElementById("list").appendChild(li);\n    input.value = "";\n  });\n</script>\n`,
    hint: `In the click handler: read and trim the value, return if it's empty, create an <code>li</code>, set its <code>textContent</code>, append it, then set the input's value to "".`,
    check: { fn: (d) => {
      const i = d.getElementById("task"), b = d.getElementById("add"), l = d.getElementById("list");
      if (!i || !b || !l) return "Keep #task, #add and #list.";
      i.value = "Study SQL"; b.click();
      if (l.children.length !== 1 || txt(l.children[0]) !== "Study SQL") return "Clicking Add should add an <li> with the task text.";
      if (i.value !== "") return "Clear the input after adding.";
      i.value = "   "; b.click();
      if (l.children.length !== 1) return "Ignore empty or spaces-only input.";
      i.value = "<b>x</b>"; b.click();
      if (l.lastElementChild.querySelector("b")) return "Use textContent, not innerHTML, so HTML isn't run.";
      if (txt(l.lastElementChild) !== "<b>x</b>") return "The new item should show exactly what was typed.";
      return true;
    } },
  },
  {
    id: "char-counter", diff: "hard", title: "Character counter", tags: ["JavaScript", "input events"],
    body: `<p>Under the textarea, <code>#left</code> should always show how many characters are left out of <b>100</b>, updating live as you type. When fewer than 10 are left, add the class <code>warn</code> to <code>#left</code> (and remove it otherwise).</p>`,
    task: `Write the JavaScript.`,
    starter: `<style>.warn { color: crimson; font-weight: bold; }</style>\n<textarea id="msg" maxlength="100"></textarea>\n<p><span id="left">100</span> characters left</p>\n\n<script>\n  // your code here\n</script>\n`,
    solution: `<style>.warn { color: crimson; font-weight: bold; }</style>\n<textarea id="msg" maxlength="100"></textarea>\n<p><span id="left">100</span> characters left</p>\n\n<script>\n  const msg = document.getElementById("msg"), left = document.getElementById("left");\n  msg.addEventListener("input", () => {\n    const n = 100 - msg.value.length;\n    left.textContent = n;\n    left.classList.toggle("warn", n < 10);\n  });\n</script>\n`,
    hint: `Listen for <code>"input"</code> on the textarea. Set <code>left.textContent = 100 - msg.value.length</code> and use <code>classList.toggle("warn", n &lt; 10)</code>.`,
    check: { fn: (d) => {
      const m = d.getElementById("msg"), left = d.getElementById("left"); if (!m || !left) return "Keep #msg and #left.";
      const type = (v) => { m.value = v; m.dispatchEvent(new d.defaultView.Event("input", { bubbles: true })); };
      type("hello");
      if (txt(left) !== "95") return `After typing 5 characters, #left should show 95. It shows "${txt(left)}".`;
      if (left.classList.contains("warn")) return "Don't add the warn class yet.";
      type("x".repeat(95));
      if (txt(left) !== "5") return "After 95 characters, #left should show 5.";
      if (!left.classList.contains("warn")) return "Add the warn class when fewer than 10 are left.";
      type("ok");
      if (left.classList.contains("warn")) return "Remove the warn class when there's room again.";
      return true;
    } },
  },
  {
    id: "tabs", diff: "hard", title: "Tabs component", tags: ["JavaScript", "classList", "data attributes"],
    body: `<p>Make the tabs work. Each <code>.tab</code> button has a <code>data-tab</code> naming the id of its panel. Clicking a tab should: show its panel and <b>hide every other</b> <code>.panel</code> (use the <code>hidden</code> property), and give that tab the class <code>active</code> while removing it from the others.</p>`,
    task: `Write the JavaScript.`,
    starter: `<style>.tab.active { background: #2F80ED; color: white; }</style>\n<button class="tab active" data-tab="py">Python</button>\n<button class="tab" data-tab="js">JavaScript</button>\n<button class="tab" data-tab="sql">SQL</button>\n\n<div class="panel" id="py">Python is great for scripts.</div>\n<div class="panel" id="js" hidden>JavaScript runs the web.</div>\n<div class="panel" id="sql" hidden>SQL talks to databases.</div>\n\n<script>\n  // your code here\n</script>\n`,
    solution: `<style>.tab.active { background: #2F80ED; color: white; }</style>\n<button class="tab active" data-tab="py">Python</button>\n<button class="tab" data-tab="js">JavaScript</button>\n<button class="tab" data-tab="sql">SQL</button>\n\n<div class="panel" id="py">Python is great for scripts.</div>\n<div class="panel" id="js" hidden>JavaScript runs the web.</div>\n<div class="panel" id="sql" hidden>SQL talks to databases.</div>\n\n<script>\n  const tabs = document.querySelectorAll(".tab"), panels = document.querySelectorAll(".panel");\n  tabs.forEach((tab) => tab.addEventListener("click", () => {\n    tabs.forEach((t) => t.classList.toggle("active", t === tab));\n    panels.forEach((p) => (p.hidden = p.id !== tab.dataset.tab));\n  }));\n</script>\n`,
    hint: `Loop over every <code>.tab</code> and add a click listener. Inside: toggle <code>active</code> on each tab (<code>t === tab</code>), and set each panel's <code>hidden = p.id !== tab.dataset.tab</code>.`,
    check: { fn: (d) => {
      const tabs = [...d.querySelectorAll(".tab")], panels = [...d.querySelectorAll(".panel")];
      if (tabs.length !== 3 || panels.length !== 3) return "Keep the three tabs and three panels.";
      for (const t of [tabs[2], tabs[1], tabs[0]]) {
        t.click();
        const want = t.dataset.tab;
        const shown = panels.filter((p) => !p.hidden && css(p, "display") !== "none").map((p) => p.id);
        if (shown.length !== 1 || shown[0] !== want) return `After clicking "${txt(t)}", only the #${want} panel should be visible.`;
        if (!t.classList.contains("active") || tabs.filter((x) => x.classList.contains("active")).length !== 1) return `After clicking "${txt(t)}", only that tab should have the active class.`;
      }
      return true;
    } },
  },
];
