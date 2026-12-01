// Multiple-choice questions for each HTML & CSS lesson: [question, [choices], index of the right one, why].
// The correct answer is written first here; the app shuffles choices when showing them.
export default {
  tags: [
    ["What does <code>&lt;/h1&gt;</code> (with the slash) do?", ["Closes the h1 tag", "Opens a heading", "Makes text smaller", "Deletes the heading"], 0, "The slash marks the closing tag."],
    ["Which tag makes a paragraph?", ["<code>&lt;p&gt;</code>", "<code>&lt;para&gt;</code>", "<code>&lt;text&gt;</code>", "<code>&lt;h1&gt;</code>"], 0, "p is for paragraph."],
    ["What does HTML describe?", ["The structure of a page: what each piece is", "How the page looks", "How it reacts to clicks", "The database"], 0, "CSS styles it; JavaScript makes it react."],
  ],
  text: [
    ["Which heading is the most important?", ["<code>&lt;h1&gt;</code>", "<code>&lt;h6&gt;</code>", "<code>&lt;h3&gt;</code>", "They're all equal"], 0, "h1 is the page title; h2 are sections, and so on."],
    ["What does <code>&lt;strong&gt;</code> mean?", ["Important text, shown bold", "A bigger heading", "A link", "A line break"], 0, "em is for emphasis (italic)."],
    ["What does <code>&lt;br&gt;</code> do?", ["Starts a new line", "Makes text bold", "Adds a border", "Ends the page"], 0, "It's a line break and has no closing tag."],
  ],
  links: [
    ["Which attribute holds a link's address?", ["<code>href</code>", "<code>src</code>", "<code>link</code>", "<code>url</code>"], 0, "<a href=\"...\">."],
    ["What is an image's <code>alt</code> for?", ["Describing it for people who can't see it", "Making it bigger", "Linking it", "Hiding it"], 0, "Screen readers read alt aloud."],
    ["What does <code>target=\"_blank\"</code> do on a link?", ["Opens it in a new tab", "Makes it blank", "Hides the link", "Downloads the page"], 0, "Handy for links to other sites."],
  ],
  lists: [
    ["Which makes a numbered list?", ["<code>&lt;ol&gt;</code>", "<code>&lt;ul&gt;</code>", "<code>&lt;li&gt;</code>", "<code>&lt;nl&gt;</code>"], 0, "ol = ordered, ul = unordered (bullets)."],
    ["What goes inside a list for each item?", ["<code>&lt;li&gt;</code>", "<code>&lt;item&gt;</code>", "<code>&lt;p&gt;</code>", "<code>&lt;td&gt;</code>"], 0, "li = list item."],
    ["When should you use <code>&lt;ul&gt;</code>?", ["When the order doesn't matter", "For steps in order", "For tables", "For links only"], 0, "Bullets for unordered things."],
  ],
  tables: [
    ["What is <code>&lt;tr&gt;</code>?", ["One table row", "A table title", "One cell", "A column"], 0, "tr = table row."],
    ["What's the difference between <code>&lt;th&gt;</code> and <code>&lt;td&gt;</code>?", ["th is a heading cell, td is a normal cell", "td is bigger", "th is a row", "There's none"], 0, "Header cells label the columns."],
    ["What should tables be used for?", ["Data in rows and columns", "Page layout", "Navigation", "Images"], 0, "Use Flexbox or Grid for layout."],
  ],
  forms: [
    ["Why give every input a <code>&lt;label&gt;</code>?", ["So people (and screen readers) know what it's for", "To make it bigger", "Labels submit the form", "It's only decoration"], 0, "Clicking the label also focuses the input."],
    ["What does <code>required</code> do on an input?", ["The form won't submit if it's empty", "Makes it bold", "Hides it", "Fills it automatically"], 0, "Free validation from the browser."],
    ["Which input hides what you type?", ["<code>type=\"password\"</code>", "<code>type=\"hidden\"</code>", "<code>type=\"secret\"</code>", "<code>type=\"text\"</code>"], 0, "It shows dots instead."],
  ],
  css: [
    ["In <code>h1 { color: white; }</code>, what is <code>h1</code>?", ["The selector: which elements to style", "The property", "The value", "A comment"], 0, "color is the property; white is the value."],
    ["What does <code>.note</code> select?", ["Elements with class=\"note\"", "The element with id=\"note\"", "All &lt;note&gt; tags", "Nothing"], 0, ". means class; # means id."],
    ["Where can you put CSS in an HTML page?", ["Inside a <code>&lt;style&gt;</code> tag", "Inside &lt;p&gt;", "Inside &lt;title&gt;", "Inside &lt;br&gt;"], 0, "Or in a separate .css file."],
  ],
  box: [
    ["What is <code>padding</code>?", ["Space inside the border", "Space outside the border", "The border itself", "The text size"], 0, "margin is the space outside."],
    ["What does <code>border-radius</code> do?", ["Rounds the corners", "Makes the border thicker", "Spins the element", "Adds a shadow"], 0, "Bigger values = rounder corners."],
    ["In order from inside out, an element's box is…", ["content, padding, border, margin", "margin, border, padding, content", "padding, content, margin, border", "border, content, padding, margin"], 0, "That's the box model."],
  ],
  flex: [
    ["Where do you put <code>display: flex</code>?", ["On the parent that holds the items", "On each item", "On the body only", "On the text"], 0, "The parent becomes a flex container."],
    ["What does <code>justify-content: space-between</code> do?", ["Spreads items out with space between them", "Stacks them", "Centers them vertically", "Hides extra items"], 0, "First and last items go to the edges."],
    ["How do you stack flex items vertically?", ["<code>flex-direction: column</code>", "<code>flex: vertical</code>", "<code>align: down</code>", "<code>display: column</code>"], 0, "The default is row."],
  ],
  semantic: [
    ["Why use <code>&lt;nav&gt;</code> instead of a plain <code>&lt;div&gt;</code>?", ["It tells browsers and screen readers it's navigation", "It's faster", "It looks different by default", "divs are deprecated"], 0, "Semantic tags describe what a section is."],
    ["What does <code>@media (max-width: 600px)</code> do?", ["Applies CSS only on screens 600px wide or smaller", "Sets the page width to 600px", "Plays media", "Hides the page"], 0, "That's how pages adapt to phones."],
    ["Which tag wraps the main content of a page?", ["<code>&lt;main&gt;</code>", "<code>&lt;body2&gt;</code>", "<code>&lt;content&gt;</code>", "<code>&lt;center&gt;</code>"], 0, "There should be one main per page."],
  ],
  js: [
    ["How does JavaScript find an element with id=\"btn\"?", ["<code>document.getElementById(\"btn\")</code>", "<code>find(\"btn\")</code>", "<code>#btn</code>", "<code>html.btn</code>"], 0, "Then you can change it or listen to it."],
    ["What does <code>addEventListener(\"click\", ...)</code> do?", ["Runs your function when the element is clicked", "Clicks the element", "Adds a button", "Removes clicks"], 0, "It reacts to the user."],
    ["Which changes the text shown in an element?", ["<code>el.textContent = \"Hi\"</code>", "<code>el.text(\"Hi\")</code>", "<code>el = \"Hi\"</code>", "<code>el.print(\"Hi\")</code>"], 0, "textContent sets the text safely."],
  ],
  grid: [
    ["What does <code>grid-template-columns: repeat(3, 1fr)</code> make?", ["3 equal columns", "3 rows", "A 3px grid", "One column 3x wide"], 0, "1fr = one equal share of the space."],
    ["How does an item stretch across 2 columns?", ["<code>grid-column: span 2</code>", "<code>width: 2</code>", "<code>colspan=2</code>", "<code>grid: 2</code>"], 0, "span takes up that many columns."],
    ["Grid vs Flexbox: Grid is best for…", ["Rows and columns at the same time", "One single row", "Text styling", "Animations"], 0, "Flexbox handles one direction."],
  ],
  states: [
    ["When does <code>.card:hover</code> apply?", ["When the mouse is over the card", "When it's clicked twice", "Always", "On phones only"], 0, ":hover is a pseudo-class."],
    ["What does <code>transition</code> do?", ["Animates changes smoothly instead of snapping", "Moves the element", "Changes the page", "Hides the element"], 0, "e.g. transition: transform 0.2s."],
    ["Why style <code>:focus-visible</code>?", ["So keyboard users can see where they are", "For printing", "To hide outlines", "It's required by HTML"], 0, "Never remove focus styles without a replacement."],
  ],
  variables: [
    ["How do you use a CSS variable named <code>--bg</code>?", ["<code>var(--bg)</code>", "<code>$bg</code>", "<code>--bg()</code>", "<code>@bg</code>"], 0, "Define it with --bg: ...; use it with var()."],
    ["Why are CSS variables great for dark mode?", ["Swap the variables and everything using them updates", "They load faster", "They're required for colors", "They invert images"], 0, "One class change re-themes the whole page."],
    ["What does <code>classList.toggle(\"dark\")</code> do?", ["Adds the class if missing, removes it if present", "Always adds it", "Always removes it", "Turns the screen dark"], 0, "Perfect for on/off switches."],
  ],
  render: [
    ["Why use <code>textContent</code> instead of <code>innerHTML</code> for user data?", ["innerHTML could run malicious code (XSS)", "textContent is prettier", "innerHTML is slower", "There's no difference"], 0, "Data should never be treated as HTML."],
    ["What does <code>document.createElement(\"li\")</code> do?", ["Makes a new li element (not on the page yet)", "Finds an li", "Deletes an li", "Prints li"], 0, "appendChild puts it on the page."],
    ["Which event fires every time someone types in an input?", ["<code>input</code>", "<code>click</code>", "<code>submit</code>", "<code>load</code>"], 0, "Great for live search."],
  ],
  validate: [
    ["What does <code>e.preventDefault()</code> do in a submit handler?", ["Stops the page from reloading", "Submits the form", "Clears the form", "Shows an error"], 0, "Then you can handle it with JavaScript."],
    ["Is checking a form in the browser enough for security?", ["No, the server must check again", "Yes", "Only for passwords", "Only on phones"], 0, "Anyone can skip browser checks."],
    ["Which event fires when a form is sent?", ["<code>submit</code>", "<code>send</code>", "<code>click</code> only", "<code>change</code>"], 0, "Listen on the form, not the button."],
  ],
  a11y: [
    ["Which image needs alt text?", ["Every image that has meaning", "Only logos", "None", "Only big images"], 0, "Describe what it shows."],
    ["Why use a real <code>&lt;button&gt;</code> instead of a clickable <code>&lt;div&gt;</code>?", ["Buttons work with the keyboard and screen readers for free", "Divs can't be clicked", "Buttons are bigger", "It's just style"], 0, "Accessibility comes built in."],
    ["An icon-only ✕ button needs…", ["An <code>aria-label</code> like \"Close\"", "A border", "alt text", "Nothing"], 0, "Otherwise a screen reader just says \"button\"."],
  ],
};
