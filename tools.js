(() => {
  "use strict";

  const catalog = [
    ["calculator", "Standard & Scientific Calculator", "Calculators & Finance", "Everyday math, powers, roots, trig and constants.", "∑"],
    ["bmi", "BMI & Calorie Calculator", "Calculators & Finance", "Estimate BMI, basal metabolism and daily calories.", "⚖"],
    ["emi", "Loan / EMI Calculator", "Calculators & Finance", "Estimate monthly payments, interest and total repayment.", "⌂"],
    ["tip", "Tip & Bill Splitter", "Calculators & Finance", "Split a bill evenly with a tip included.", "％"],
    ["unit", "Unit Converter", "Calculators & Finance", "Convert common length, weight, temperature and more.", "⇄"],
    ["tax", "Discount & Tax / GST Calculator", "Calculators & Finance", "Apply discounts and add or remove sales tax.", "％"],
    ["age", "Age & Birthday Countdown", "Date & Time", "See your age and the days until your next birthday.", "🎂"],
    ["clock", "Digital / Analog & World Clock", "Date & Time", "Check local time or a city around the world.", "◷"],
    ["stopwatch", "Stopwatch with Lap Timer", "Date & Time", "Time an activity and record lap splits.", "⏱"],
    ["pomodoro", "Pomodoro Focus Timer", "Date & Time", "Focus in timed sessions with short and long breaks.", "◴"],
    ["todo", "To-Do List & Task Manager", "Productivity & Organization", "Add, complete, filter and save your tasks.", "☑"],
    ["notes", "Sticky Notes / Markdown Notepad", "Productivity & Organization", "Write notes with a live Markdown preview.", "▤"],
    ["habits", "Habit & Streak Tracker", "Productivity & Organization", "Track daily habits and see your current streak.", "↗"],
    ["expenses", "Personal Expense Tracker", "Productivity & Organization", "Log expenses and review your spending totals.", "＄"],
    ["word", "Word / Character & Reading Time Counter", "Text & Writing", "Count words, characters, sentences and reading time.", "¶"],
    ["case", "Text Case Converter & Cleaner", "Text & Writing", "Change text case and clean up spaces or line breaks.", "Aa"],
    ["color", "Color Picker & CSS Gradient Generator", "Design & Media", "Choose colors and build a copyable CSS gradient.", "◈"],
    ["password", "Password Generator & Strength Meter", "Design & Media", "Create a random password and check its strength.", "✳"],
    ["qr", "QR Code Generator", "Design & Media", "Create and download a scannable QR code for short text or links.", "▦"],
    ["image", "Image Resizer & Compressor", "Design & Media", "Resize an image and export a compressed copy.", "▧"],
    ["json", "JSON Formatter & Validator", "Developer", "Format, minify and validate JSON locally.", "{}"],
    ["typing", "Typing Speed (WPM) Test", "Learning & Study", "Measure typing speed and accuracy in a timed test.", "⌨"],
    ["flashcards", "Flashcard Study App", "Learning & Study", "Create, flip through and study saved flashcards.", "▰"],
    ["quiz", "Quiz App with Timer & High Score", "Learning & Study", "Take a short timed quiz and save your best score.", "?"],
    ["whiteboard", "Drawing & Whiteboard Pad", "Design & Media", "Draw with a mouse or touch screen and save the canvas.", "✎"],
    ["wheel", "Random Decision Wheel", "Games & Fun", "Spin a custom wheel to choose between options.", "◉"],
    ["dice", "Dice Roller & Coin Flipper", "Games & Fun", "Roll dice or flip a coin with random results.", "⚄"],
    ["games", "Memory Match / Tic-Tac-Toe", "Games & Fun", "Play a matching game or a local two-player round.", "✕"]
  ].map(([id, title, category, description, icon]) => ({ id, title, category, description, icon }));

  const directory = document.querySelector("#tool-categories");
  const search = document.querySelector("#tool-search");
  const dialog = document.querySelector("#tool-dialog");
  const dialogTitle = document.querySelector("#tool-dialog-title");
  const dialogCategory = document.querySelector("#tool-dialog-category");
  const dialogContent = document.querySelector("#tool-dialog-content");
  let activeCleanup = null;

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const load = (key, fallback) => {
    try { const value = localStorage.getItem(`misbah-${key}`); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  };
  const save = (key, value) => { try { localStorage.setItem(`misbah-${key}`, JSON.stringify(value)); } catch {} };
  const money = (number, currency = "INR") => new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(number) || 0);
  const num = (id) => Number(document.querySelector(`#${id}`)?.value || 0);
  const field = (id, label, type = "number", value = "", extra = "") => `<div class="tool-field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${value}" ${extra}></div>`;
  const selectField = (id, label, options) => `<div class="tool-field"><label for="${id}">${label}</label><select id="${id}">${options}</select></div>`;
  const button = (text, action, cls = "") => `<button class="button ${cls}" type="button" data-tool-action="${action}">${text}</button>`;
  const result = (id = "result") => `<div class="tool-result" id="${id}" role="status" aria-live="polite">Enter values and calculate.</div>`;
  const dateToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  function renderDirectory(query = "") {
    const q = query.trim().toLocaleLowerCase();
    const matches = catalog.filter((tool) => `${tool.title} ${tool.category} ${tool.description}`.toLocaleLowerCase().includes(q));
    if (!matches.length) { directory.innerHTML = `<div class="tool-empty">No tools match “${escapeHTML(query)}”. Try another search.</div>`; return; }
    const groups = [...new Set(matches.map((tool) => tool.category))];
    directory.innerHTML = groups.map((group) => `<section class="tool-category"><h3>${escapeHTML(group)}</h3><div class="tool-directory-grid">${matches.filter((tool) => tool.category === group).map((tool) => `<button class="tool-launch" type="button" data-open-tool="${tool.id}" aria-label="Open ${escapeHTML(tool.title)}"><span class="tool-icon" aria-hidden="true">${escapeHTML(tool.icon)}</span><span><strong>${escapeHTML(tool.title)}</strong><small>${escapeHTML(tool.description)}</small></span></button>`).join("")}</div></section>`).join("");
  }

  search.addEventListener("input", () => renderDirectory(search.value));
  directory.addEventListener("click", (event) => {
    const card = event.target.closest("[data-open-tool]");
    if (card) openTool(card.dataset.openTool);
  });
  document.querySelector("#tool-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { if (activeCleanup) activeCleanup(); activeCleanup = null; dialogContent.innerHTML = ""; });

  function openTool(id) {
    const tool = catalog.find((item) => item.id === id);
    if (!tool) return;
    if (activeCleanup) activeCleanup();
    dialogTitle.textContent = tool.title;
    dialogCategory.textContent = tool.category;
    dialogContent.innerHTML = toolMarkup(id);
    if (!dialog.open) dialog.showModal();
    initTool(id);
    document.querySelector("#tool-dialog-close").focus();
  }

  function toolMarkup(id) {
    switch (id) {
      case "calculator": return calculatorMarkup();
      case "bmi": return `<div class="tool-ui"><p class="tool-muted">A general adult estimate based on BMI and the Mifflin–St Jeor calorie equation. This tool is for adults 18 and over and is not a medical assessment.</p><div class="tool-form-grid">${field("bmi-height", "Height (cm)", "number", "170", 'min="50" max="260" step="0.1"')}${field("bmi-weight", "Weight (kg)", "number", "65", 'min="10" max="500" step="0.1"')}${field("bmi-age", "Age (years)", "number", "25", 'min="18" max="100"')}${selectField("bmi-sex", "Equation", '<option value="female">Female</option><option value="male">Male</option>')}${selectField("bmi-activity", "Activity level", '<option value="1.2">Mostly sitting</option><option value="1.375">Light activity</option><option value="1.55" selected>Moderate activity</option><option value="1.725">Very active</option><option value="1.9">Extra active</option>')}</div>${button("Calculate BMI & calories", "calculate")}${result()}</div>`;
      case "emi": return `<div class="tool-ui"><div class="tool-form-grid">${field("emi-principal", "Loan amount", "number", "1000000", 'min="0" step="any"')}${field("emi-rate", "Annual interest (%)", "number", "8.5", 'min="0" step="0.01"')}${field("emi-months", "Term (months)", "number", "60", 'min="1" step="1"')}</div>${button("Calculate EMI", "calculate")}${result()}</div>`;
      case "tip": return `<div class="tool-ui"><div class="tool-form-grid">${field("tip-bill", "Bill total", "number", "1200", 'min="0" step="0.01"')}${field("tip-rate", "Tip (%)", "number", "10", 'min="0" step="0.1"')}${field("tip-people", "People splitting", "number", "2", 'min="1" step="1"')}${selectField("tip-currency", "Currency", currencyOptions())}</div>${button("Split the bill", "calculate")}${result()}</div>`;
      case "unit": return unitMarkup();
      case "tax": return `<div class="tool-ui"><div class="tool-form-grid">${field("tax-price", "Price before discount", "number", "1000", 'min="0" step="0.01"')}${field("tax-discount", "Discount (%)", "number", "10", 'min="0" max="100" step="0.1"')}${field("tax-rate", "Tax / GST (%)", "number", "18", 'min="0" step="0.1"')}${selectField("tax-mode", "Tax mode", '<option value="add">Add tax to price</option><option value="included">Tax already included</option>')}${selectField("tax-currency", "Currency", currencyOptions())}</div>${button("Calculate total", "calculate")}${result()}</div>`;
      case "age": return `<div class="tool-ui"><div class="tool-form-grid">${field("birthday-date", "Date of birth", "date", "", `max="${dateToday()}"`)}</div>${button("Show age & countdown", "calculate")}${result()}</div>`;
      case "clock": return clockMarkup();
      case "stopwatch": return `<div class="tool-ui"><div class="tool-timer" id="stopwatch-display">00:00.00</div><div class="tool-actions">${button("Start", "start")}${button("Reset", "reset")}${button("Lap", "lap")}</div><ol class="tool-list" id="lap-list"></ol></div>`;
      case "pomodoro": return `<div class="tool-ui"><div class="tool-form-grid">${field("pomo-focus", "Focus (minutes)", "number", "25", 'min="1" max="180"')}${field("pomo-short", "Short break", "number", "5", 'min="1" max="60"')}${field("pomo-long", "Long break", "number", "15", 'min="1" max="90"')}${field("pomo-rounds", "Long break every", "number", "4", 'min="2" max="12"')}</div><div class="tool-muted" id="pomo-mode">Focus session</div><div class="tool-timer" id="pomo-display">25:00</div><div class="tool-actions">${button("Start", "start")}${button("Reset", "reset")}${button("Skip session", "skip")}</div><div class="tool-result" id="pomo-status" role="status">Ready when you are.</div></div>`;
      case "todo": return `<div class="tool-ui"><form class="tool-form-grid" id="todo-form">${field("todo-text", "New task", "text", "", 'placeholder="What needs doing?" required')}${selectField("todo-priority", "Priority", '<option>Normal</option><option>High</option><option>Low</option>')}<button class="button" type="submit">Add task</button></form><div class="tool-actions">${button("All", "filter-all")}${button("Active", "filter-active")}${button("Done", "filter-done")}</div><ul class="tool-list" id="todo-list"></ul><p class="tool-muted" id="todo-summary"></p></div>`;
      case "notes": return `<div class="tool-ui"><p class="tool-muted">Notes are saved automatically in this browser. Basic Markdown headings, lists, bold, italic and inline code are previewed.</p><textarea id="notes-input" rows="12" placeholder="# My note\n\nWrite something...">${escapeHTML(load("notes", ""))}</textarea><div><strong>Preview</strong><div class="tool-output markdown-preview" id="notes-preview"></div></div><div class="tool-actions">${button("Download .md", "download")}${button("Clear note", "clear")}</div></div>`;
      case "habits": return `<div class="tool-ui"><form class="tool-form-grid" id="habit-form">${field("habit-name", "Habit to track", "text", "", 'placeholder="e.g. Read for 20 minutes" required')}<button class="button" type="submit">Add habit</button></form><ul class="tool-list" id="habit-list"></ul><p class="tool-muted">Tap “Done today” each day to build a streak. Your dates are stored on this device.</p></div>`;
      case "expenses": return `<div class="tool-ui"><form class="tool-form-grid" id="expense-form">${field("expense-name", "Expense", "text", "", 'placeholder="Lunch" required')}${field("expense-amount", "Amount", "number", "", 'min="0.01" step="0.01" required')}${selectField("expense-category", "Category", '<option>Food</option><option>Travel</option><option>Home</option><option>Shopping</option><option>Bills</option><option>Other</option>')}${field("expense-date", "Date", "date", dateToday())}${selectField("expense-currency", "Currency", currencyOptions())}<button class="button" type="submit">Add expense</button></form><div class="tool-result" id="expense-total"></div><ul class="tool-list" id="expense-list"></ul><div class="tool-actions">${button("Clear all expenses", "clear")}</div></div>`;
      case "word": return `<div class="tool-ui"><textarea id="word-input" rows="10" placeholder="Paste or type your text here…"></textarea><div class="tool-form-grid"><div class="tool-result" id="word-stats" aria-live="polite"></div><div class="tool-result" id="reading-stats"></div></div></div>`;
      case "case": return `<div class="tool-ui"><textarea id="case-input" rows="9" placeholder="Type or paste text here…"></textarea><div class="tool-actions">${button("UPPERCASE", "upper")}${button("lowercase", "lower")}${button("Title Case", "title")}${button("Sentence case", "sentence")}${button("Clean spaces", "spaces")}${button("Remove blank lines", "blank")}${button("Copy text", "copy")}</div><div class="tool-result" id="case-status" role="status">Choose an action to transform the text.</div></div>`;
      case "color": return colorMarkup();
      case "password": return passwordMarkup();
      case "qr": return `<div class="tool-ui"><div class="tool-field"><label for="qr-text">Text or URL (up to 106 UTF-8 bytes)</label><textarea id="qr-text" rows="3" maxlength="500" placeholder="https://example.com"></textarea></div><div class="tool-actions">${button("Generate QR code", "generate")}${button("Download PNG", "download")}</div><div class="tool-result" id="qr-status" role="status">Your text is processed in this browser.</div><canvas id="qr-canvas" width="420" height="420" style="display:none;max-width:min(100%,420px);margin:auto;border-radius:.5rem"></canvas></div>`;
      case "image": return imageMarkup();
      case "json": return `<div class="tool-ui"><div class="tool-field"><label for="json-input">JSON input</label><textarea id="json-input" rows="10" spellcheck="false" placeholder='{"hello":"world"}'></textarea></div><div class="tool-actions">${button("Format", "format")}${button("Minify", "minify")}${button("Validate", "validate")}${button("Copy", "copy")}</div><div class="tool-result" id="json-status" role="status">Paste JSON to begin.</div></div>`;
      case "typing": return typingMarkup();
      case "flashcards": return flashcardMarkup();
      case "quiz": return quizMarkup();
      case "whiteboard": return `<div class="tool-ui"><div class="tool-actions"><label class="tool-muted">Pen <input id="draw-color" type="color" value="#34265f" style="width:3rem;min-height:2.5rem;padding:.2rem"></label><label class="tool-muted">Width <input id="draw-width" type="range" min="1" max="30" value="5"></label>${button("Undo", "undo")}${button("Clear", "clear")}${button("Save PNG", "save")}</div><canvas class="tool-canvas" id="draw-canvas" width="1200" height="650" aria-label="Drawing canvas"></canvas></div>`;
      case "wheel": return wheelMarkup();
      case "dice": return `<div class="tool-ui"><div class="tool-form-grid">${field("dice-count", "Number of dice", "number", "2", 'min="1" max="20"')}${selectField("dice-sides", "Sides per die", '<option value="4">D4</option><option value="6" selected>D6</option><option value="8">D8</option><option value="10">D10</option><option value="12">D12</option><option value="20">D20</option>')}</div><div class="tool-actions">${button("Roll dice", "roll")}${button("Flip coin", "coin")}</div>${result("dice-result")}</div>`;
      case "games": return gamesMarkup();
      default: return `<p class="tool-muted">This tool is not available.</p>`;
    }
  }

  function currencyOptions() {
    return ["INR", "USD", "EUR", "GBP", "CAD", "AUD", "JPY", "AED"].map((code) => `<option value="${code}" ${code === "INR" ? "selected" : ""}>${code}</option>`).join("");
  }

  function calculatorMarkup() {
    const keys = ["AC", "DEL", "(", ")", "DEG", "x²", "sin(", "cos(", "tan(", "log(", "ln(", "sqrt(", "^", "!", "%", "pi", "e", "ans", "7", "8", "9", "/", "*", "-", "4", "5", "6", "+", "1", "2", "3", "0", ".", "±", "="];
    return `<div class="tool-ui"><p class="tool-muted">Type directly or tap keys. Functions include sin, cos, tan, sqrt, log and ln. Trig starts in degrees.</p><div class="calc-screen"><div class="calc-history" id="calc-history"></div><input class="calc-expression" id="calc-expression" aria-label="Expression" autocomplete="off"><div class="calc-status" id="calc-status" role="status">Ready</div></div><div class="calc-keys">${keys.map((key) => {
      const action = ({ AC: "clear", DEL: "delete", DEG: "angle", "x²": "square", "±": "sign", "=": "equals" })[key];
      const insert = ({ "sin(": "sin(", "cos(": "cos(", "tan(": "tan(", "log(": "log(", "ln(": "ln(", "sqrt(": "sqrt(", "pi": "pi", "ans": "ans", "×": "*", "÷": "/" })[key];
      return `<button type="button" class="calc-key ${["AC", "DEL", "DEG"].includes(key) ? "utility" : ["sin(", "cos(", "tan(", "log(", "ln(", "sqrt(", "^", "!", "%", "pi", "e", "ans", "x²"].includes(key) ? "function" : ["+", "-", "*", "/"].includes(key) ? "operator" : key === "=" ? "equals" : ""}" ${action ? `data-calc-action="${action}"` : `data-calc-insert="${insert ?? key}"`}>${key === "*" ? "×" : key === "/" ? "÷" : key}</button>`;
    }).join("")}</div><p class="calculator-note">Use ^ for powers. ANS recalls the previous answer. Factorial supports whole numbers from 0 to 170.</p></div>`;
  }

  const unitTable = {
    Length: { Meter: 1, Kilometer: 1000, Centimeter: .01, Millimeter: .001, Mile: 1609.344, Yard: .9144, Foot: .3048, Inch: .0254 },
    Mass: { Kilogram: 1, Gram: .001, Milligram: .000001, Pound: .45359237, Ounce: .028349523125, Tonne: 1000 },
    Volume: { Liter: 1, Milliliter: .001, 'US gallon': 3.785411784, 'US cup': .2365882365, 'Imperial pint': .56826125 },
    Speed: { 'Meters/second': 1, 'Kilometers/hour': .2777777778, 'Miles/hour': .44704, Knot: .5144444444 },
    Area: { 'Square meter': 1, 'Square kilometer': 1000000, 'Square foot': .09290304, Acre: 4046.8564224, Hectare: 10000 },
    Data: { Byte: 1, Kilobyte: 1000, Megabyte: 1000000, Gigabyte: 1000000000, Kibibyte: 1024, Mebibyte: 1048576, Gibibyte: 1073741824 }
  };
  function unitMarkup() {
    const categories = ["Length", "Mass", "Volume", "Speed", "Area", "Data", "Temperature"];
    return `<div class="tool-ui"><div class="tool-form-grid">${selectField("unit-category", "Category", categories.map((x) => `<option>${x}</option>`).join(""))}${field("unit-value", "Value", "number", "1", 'step="any"')}${selectField("unit-from", "From", "")}${selectField("unit-to", "To", "")}</div><div class="tool-result" id="unit-result">Converted value will appear here.</div></div>`;
  }

  function clockMarkup() {
    const zones = ["local", "UTC", "America/Los_Angeles", "America/New_York", "America/Toronto", "America/Sao_Paulo", "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Moscow", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland"];
    return `<div class="tool-ui"><div class="tool-form-grid">${selectField("clock-zone-select", "Time zone", zones.map((zone) => `<option value="${zone}">${zone === "local" ? "My local time" : zone.replaceAll("_", " ")}</option>`).join(""))}</div><div class="tool-clock-row"><div class="clock-face" id="clock-face" role="img"><span class="clock-hand hour" id="hour-hand"></span><span class="clock-hand minute" id="minute-hand"></span><span class="clock-hand second" id="second-hand"></span><span class="clock-center"></span></div><div style="align-self:center"><time class="digital-time" id="digital-time"></time><div class="digital-date" id="digital-date"></div><div class="clock-zone" id="clock-zone"></div></div></div></div>`;
  }

  function colorMarkup() {
    return `<div class="tool-ui"><div class="tool-form-grid"><div class="tool-field"><label for="color-one">First color</label><input id="color-one" type="color" value="#8069ff"></div><div class="tool-field"><label for="color-two">Second color</label><input id="color-two" type="color" value="#48d8c8"></div>${field("gradient-angle", "Angle (degrees)", "number", "135", 'min="0" max="360"')}</div><div class="color-preview" id="color-preview"></div><div class="tool-output" id="gradient-code"></div><div class="tool-actions">${button("Copy CSS", "copy")}</div><div class="tool-result" id="color-status" role="status"></div></div>`;
  }

  function passwordMarkup() {
    return `<div class="tool-ui"><div class="tool-form-grid">${field("password-length", "Length", "number", "18", 'min="4" max="128"')}</div><div class="tool-checkboxes"><label><input id="pw-upper" type="checkbox" checked> Uppercase</label><label><input id="pw-lower" type="checkbox" checked> Lowercase</label><label><input id="pw-number" type="checkbox" checked> Numbers</label><label><input id="pw-symbol" type="checkbox" checked> Symbols</label></div><div class="tool-field"><label for="password-output">Generated password</label><input id="password-output" readonly></div><div class="meter"><span id="password-meter" style="width:0"></span></div><div class="tool-result" id="password-strength">Choose options and generate.</div><div class="tool-actions">${button("Generate password", "generate")}${button("Copy", "copy")}</div></div>`;
  }

  function imageMarkup() {
    return `<div class="tool-ui"><p class="tool-muted">The image stays on this device. Choose dimensions and a format, then download the resized copy.</p><div class="tool-field"><label for="image-file">Image file</label><input id="image-file" type="file" accept="image/*"></div><div class="tool-form-grid">${field("image-width", "Width (px)", "number", "", 'min="1" max="10000"')}${field("image-height", "Height (px)", "number", "", 'min="1" max="10000"')}${selectField("image-format", "Output", '<option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option>')}${field("image-quality", "Quality (%)", "number", "85", 'min="1" max="100"')}</div><label class="tool-muted"><input id="image-lock" type="checkbox" checked> Keep aspect ratio</label><div class="tool-actions">${button("Resize & compress", "resize")}${button("Download image", "download")}</div><div class="tool-result" id="image-status" role="status">Select an image to begin.</div><img id="image-preview" class="tool-preview" alt="Resized image preview" hidden></div>`;
  }

  function typingMarkup() {
    return `<div class="tool-ui"><p class="tool-muted">Type the passage exactly as shown. The 60-second test starts when you begin typing.</p><div class="tool-output" id="typing-passage"></div><textarea id="typing-input" rows="4" placeholder="Start typing here…" disabled></textarea><div class="tool-actions">${button("Start / restart", "restart")}</div><div class="tool-result" id="typing-stats" role="status">Ready.</div><div class="tool-muted" id="typing-time">60 seconds</div></div>`;
  }

  function flashcardMarkup() {
    return `<div class="tool-ui"><form class="tool-form-grid" id="flashcard-form">${field("flash-front", "Question / front", "text", "", 'required placeholder="Question"')}${field("flash-back", "Answer / back", "text", "", 'required placeholder="Answer"')}<button class="button" type="submit">Add card</button></form><div class="flashcard" id="flashcard" tabindex="0" role="button" aria-label="Flip flashcard">Add a card to start studying.</div><div class="tool-actions">${button("Previous", "previous")}${button("Flip card", "flip")}${button("Next", "next")}${button("Delete this card", "delete")}</div><div class="tool-muted" id="flash-position"></div></div>`;
  }

  function quizMarkup() {
    return `<div class="tool-ui"><p class="tool-muted">10 general knowledge questions, 15 seconds each. Your best score is saved on this device.</p><div class="tool-actions">${button("Start quiz", "start")}</div><div id="quiz-area"></div><div class="tool-result" id="quiz-best">High score: ${Number(load("quiz-best", 0))} / 10</div></div>`;
  }

  function wheelMarkup() {
    return `<div class="tool-ui"><div class="tool-field"><label for="wheel-options">One choice per line (2–20 choices)</label><textarea id="wheel-options" rows="6">${escapeHTML(load("wheel-options", "Pizza\nTacos\nPasta\nSushi"))}</textarea></div><div class="wheel-wrap"><span class="wheel-pointer" aria-hidden="true">▼</span><canvas class="wheel-canvas" id="wheel-canvas" width="600" height="600"></canvas></div><div class="tool-actions" style="justify-content:center">${button("Spin the wheel", "spin")}</div><div class="tool-result" id="wheel-result" role="status">Add choices, then spin.</div></div>`;
  }

  function gamesMarkup() {
    return `<div class="tool-ui"><div class="tool-actions"><button class="button" type="button" data-game="memory">Memory Match</button><button class="button" type="button" data-game="tic">Tic-Tac-Toe</button></div><div id="game-status" class="tool-result">Choose a game.</div><div id="game-board" class="game-board" aria-live="polite"></div><div class="tool-actions">${button("New game", "new-game")}</div></div>`;
  }

  function initTool(id) {
    const controller = new AbortController();
    let cleanupExtra = () => {};
    activeCleanup = () => { controller.abort(); cleanupExtra(); };
    const signal = controller.signal;
    const on = (element, event, handler) => element?.addEventListener(event, handler, { signal });
    const onAction = (name, handler) => on(dialogContent, "click", (event) => {
      const target = event.target.closest(`[data-tool-action="${name}"]`);
      if (target) handler(event, target);
    });

    switch (id) {
      case "calculator": initCalculator(on, signal); break;
      case "bmi": initBMI(onAction); break;
      case "emi": initEMI(onAction); break;
      case "tip": initTip(onAction); break;
      case "unit": initUnit(on); break;
      case "tax": initTax(onAction); break;
      case "age": initAge(onAction); break;
      case "clock": cleanupExtra = initClock(on); break;
      case "stopwatch": cleanupExtra = initStopwatch(on, onAction); break;
      case "pomodoro": cleanupExtra = initPomodoro(on, onAction); break;
      case "todo": initTodo(on); break;
      case "notes": initNotes(onAction, on); break;
      case "habits": initHabits(on); break;
      case "expenses": initExpenses(on, onAction); break;
      case "word": initWord(on); break;
      case "case": initCase(on, onAction); break;
      case "color": initColor(on, onAction); break;
      case "password": initPassword(onAction); break;
      case "qr": initQR(on, onAction); break;
      case "image": cleanupExtra = initImage(on, onAction); break;
      case "json": initJSON(on, onAction); break;
      case "typing": cleanupExtra = initTyping(on, onAction); break;
      case "flashcards": initFlashcards(on, onAction); break;
      case "quiz": cleanupExtra = initQuiz(on, onAction); break;
      case "whiteboard": cleanupExtra = initWhiteboard(on, onAction); break;
      case "wheel": cleanupExtra = initWheel(on, onAction); break;
      case "dice": initDice(onAction); break;
      case "games": initGames(on, onAction); break;
    }
  }

  function initCalculator(on, signal) {
    const input = document.querySelector("#calc-expression");
    const status = document.querySelector("#calc-status");
    let degree = true;
    let answer = 0;
    const tokenize = (source) => {
      const tokens = [];
      let index = 0;
      while (index < source.length) {
        if (!source.slice(index).trim()) break;
        const m = source.slice(index).match(/^\s*(?:(\d+(?:\.\d*)?(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)|([a-z]+)|([()+\-*/^!%]))/i);
        if (!m) throw Error("Invalid character");
        index += m[0].length;
        tokens.push(m[1] !== undefined ? { t: "n", v: Number(m[1]) } : m[2] !== undefined ? { t: "w", v: m[2].toLowerCase() } : { t: "s", v: m[3] });
      }
      return tokens;
    };
    function evaluate(source) {
      const ts = tokenize(source); let i = 0;
      const peek = () => ts[i];
      const take = (s) => peek()?.v === s ? (i++, true) : false;
      const expression = () => { let x = term(); while (true) { if (take("+")) x += term(); else if (take("-")) x -= term(); else return x; } };
      const term = () => { let x = unary(); while (true) { if (take("*")) x *= unary(); else if (take("/")) x /= unary(); else if (peek() && (peek().t === "w" || peek().t === "n" || peek().v === "(")) x *= unary(); else return x; } };
      const unary = () => take("-") ? -unary() : take("+") ? unary() : power();
      const power = () => { const x = postfix(); return take("^") ? x ** unary() : x; };
      const postfix = () => { let x = primary(); while (take("%") || take("!")) { const op = ts[i - 1].v; if (op === "%") x /= 100; else { if (!Number.isInteger(x) || x < 0 || x > 170) throw Error("Factorial accepts whole numbers from 0 to 170"); let f = 1; for (let n = 2; n <= x; n++) f *= n; x = f; } } return x; };
      const primary = () => {
        const t = peek(); if (!t) throw Error("Enter an expression");
        if (t.t === "n") { i++; return t.v; }
        if (take("(")) { const x = expression(); if (!take(")")) throw Error("Missing )"); return x; }
        if (t.t === "w") {
          i++;
          if (t.v === "pi") return Math.PI;
          if (t.v === "e") return Math.E;
          if (t.v === "ans") return answer;
          if (!["sin", "cos", "tan", "sqrt", "log", "ln", "abs"].includes(t.v) || !take("(")) throw Error("Use function(value)");
          const a = expression(); if (!take(")")) throw Error("Missing )");
          const r = degree ? a * Math.PI / 180 : a;
          return ({ sin: () => Math.sin(r), cos: () => Math.cos(r), tan: () => Math.tan(r), sqrt: () => Math.sqrt(a), log: () => Math.log10(a), ln: () => Math.log(a), abs: () => Math.abs(a) })[t.v]();
        }
        throw Error("Expected a number");
      };
      if (!ts.length) throw Error("Enter an expression");
      const value = expression();
      if (i !== ts.length) throw Error("Check the expression");
      if (!Number.isFinite(value)) throw Error("Result is not finite");
      return value;
    }
    const calculate = () => {
      try {
        const source = input.value.trim(); const value = evaluate(source);
        document.querySelector("#calc-history").textContent = `${source} =`;
        input.value = String(Number(value.toPrecision(12))); answer = value; status.textContent = "Result";
      } catch (error) { status.textContent = error.message; }
    };
    on(dialogContent, "click", (event) => {
      const key = event.target.closest("[data-calc-action], [data-calc-insert]"); if (!key) return;
      const action = key.dataset.calcAction;
      if (action === "clear") { input.value = ""; document.querySelector("#calc-history").textContent = ""; status.textContent = "Ready"; }
      else if (action === "delete") { input.value = input.value.slice(0, -1); status.textContent = "Ready"; }
      else if (action === "equals") calculate();
      else if (action === "square") input.value += "^2";
      else if (action === "sign") input.value = input.value ? `-(${input.value})` : "-";
      else if (action === "angle") { degree = !degree; key.textContent = degree ? "DEG" : "RAD"; status.textContent = degree ? "Degrees" : "Radians"; }
      else if (key.dataset.calcInsert !== undefined) { if (/[0-9a-z.(]/i.test(key.dataset.calcInsert) && document.querySelector("#calc-history").textContent) input.value = ""; input.value += key.dataset.calcInsert; status.textContent = "Ready"; }
      input.focus();
    });
    on(input, "input", () => { status.textContent = "Ready"; document.querySelector("#calc-history").textContent = ""; });
    on(input, "keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); calculate(); } if (event.key === "Escape") input.value = ""; });
  }

  function initBMI(onAction) {
    onAction("calculate", () => {
      const h = num("bmi-height") / 100, w = num("bmi-weight"), age = num("bmi-age");
      if (h < .5 || h > 2.6 || w < 10 || w > 500 || age < 18 || age > 100) { document.querySelector("#result").textContent = "This estimate is for adults 18–100. Enter a height from 50–260 cm and weight from 10–500 kg."; return; }
      const bmi = w / (h * h), sex = document.querySelector("#bmi-sex").value;
      const bmr = 10 * w + 6.25 * (h * 100) - 5 * age + (sex === "male" ? 5 : -161);
      const calories = bmr * Number(document.querySelector("#bmi-activity").value);
      const group = bmi < 18.5 ? "below the typical adult range" : bmi < 25 ? "within the typical adult range" : bmi < 30 ? "above the typical adult range" : "in the high adult range";
      document.querySelector("#result").textContent = `BMI: ${bmi.toFixed(1)} (${group}). Estimated maintenance calories: ${Math.round(calories).toLocaleString()} kcal/day. This is a general estimate, not medical advice.`;
    });
  }

  function initEMI(onAction) {
    onAction("calculate", () => {
      const principal = num("emi-principal"), annual = num("emi-rate"), months = Math.floor(num("emi-months"));
      if (!Number.isFinite(principal) || principal <= 0 || annual < 0 || annual > 100 || months < 1 || months > 1200) { document.querySelector("#result").textContent = "Enter a positive loan amount, an annual rate from 0–100%, and a term from 1–1,200 months."; return; }
      const rate = annual / 1200, payment = rate ? principal * rate * (1 + rate) ** months / ((1 + rate) ** months - 1) : principal / months;
      document.querySelector("#result").textContent = `Estimated monthly payment: ${money(payment)} · Total repayment: ${money(payment * months)} · Total interest: ${money(payment * months - principal)}. Fees and lender terms are not included.`;
    });
  }

  function initTip(onAction) {
    onAction("calculate", () => {
      const bill = num("tip-bill"), rate = num("tip-rate"), people = Math.floor(num("tip-people")), currency = document.querySelector("#tip-currency").value;
      if (!Number.isFinite(bill) || bill < 0 || rate < 0 || rate > 500 || people < 1) { document.querySelector("#result").textContent = "Enter a valid bill, a tip from 0–500%, and at least one person."; return; }
      const tip = bill * rate / 100, total = bill + tip;
      document.querySelector("#result").textContent = `Tip: ${money(tip, currency)} · Total: ${money(total, currency)} · Each person pays: ${money(total / people, currency)}.`;
    });
  }

  function initTax(onAction) {
    onAction("calculate", () => {
      const price = num("tax-price"), discount = Math.min(100, Math.max(0, num("tax-discount"))), ratePercent = num("tax-rate");
      if (!Number.isFinite(price) || price < 0 || ratePercent < 0 || ratePercent > 100) { document.querySelector("#result").textContent = "Enter a price of zero or more and a tax rate from 0–100%."; return; }
      const rate = ratePercent / 100;
      const afterDiscount = price * (1 - discount / 100), included = document.querySelector("#tax-mode").value === "included";
      const tax = included ? afterDiscount * rate / (1 + rate) : afterDiscount * rate;
      const total = included ? afterDiscount : afterDiscount + tax;
      const currency = document.querySelector("#tax-currency").value;
      document.querySelector("#result").textContent = `After discount: ${money(afterDiscount, currency)} · Tax ${included ? "included" : "added"}: ${money(tax, currency)} · Total: ${money(total, currency)}.`;
    });
  }

  function initAge(onAction) {
    onAction("calculate", () => {
      const raw = document.querySelector("#birthday-date").value, out = document.querySelector("#result");
      if (!raw) { out.textContent = "Choose a birth date first."; return; }
      const [y, m, d] = raw.split("-").map(Number), birth = new Date(y, m - 1, d, 12), now = new Date();
      if (birth > now) { out.textContent = "Birth date must be in the past."; return; }
      let years = now.getFullYear() - y; if (now.getMonth() < m - 1 || (now.getMonth() === m - 1 && now.getDate() < d)) years--;
      let next = new Date(now.getFullYear(), m - 1, d, 12); if (next <= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)) next = new Date(now.getFullYear() + 1, m - 1, d, 12);
      const days = Math.ceil((Date.UTC(next.getFullYear(), next.getMonth(), next.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
      out.textContent = `You are ${years} years old. Your next birthday is in ${days} day${days === 1 ? "" : "s"} (${next.toLocaleDateString(undefined, { month: "long", day: "numeric" })}).`;
    });
  }

  function initUnit(on) {
    const category = document.querySelector("#unit-category"), from = document.querySelector("#unit-from"), to = document.querySelector("#unit-to");
    const populate = () => {
      const names = category.value === "Temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(unitTable[category.value]);
      from.innerHTML = names.map((name) => `<option>${escapeHTML(name)}</option>`).join("");
      to.innerHTML = names.map((name, index) => `<option ${index === 1 ? "selected" : ""}>${escapeHTML(name)}</option>`).join("");
      convert();
    };
    function convert() {
      const value = num("unit-value"), c = category.value, a = from.value, b = to.value; let converted;
      if (c === "Temperature") {
        const celsius = a === "Celsius" ? value : a === "Fahrenheit" ? (value - 32) * 5 / 9 : value - 273.15;
        converted = b === "Celsius" ? celsius : b === "Fahrenheit" ? celsius * 9 / 5 + 32 : celsius + 273.15;
      } else converted = value * unitTable[c][a] / unitTable[c][b];
      document.querySelector("#unit-result").textContent = `${value} ${a} = ${Number(converted.toPrecision(10))} ${b}`;
    }
    on(category, "change", populate); on(from, "change", convert); on(to, "change", convert); on(document.querySelector("#unit-value"), "input", convert); populate();
  }

  function initClock(on) {
    const face = document.querySelector("#clock-face");
    for (let i = 0; i < 12; i++) { const mark = document.createElement("span"); mark.className = i % 3 === 0 ? "clock-mark major" : "clock-mark"; mark.style.setProperty("--rotation", `${i * 30}deg`); face.append(mark); }
    const select = document.querySelector("#clock-zone-select");
    const update = () => {
      const now = new Date(), zone = select.value === "local" ? Intl.DateTimeFormat().resolvedOptions().timeZone : select.value;
      const fmt = new Intl.DateTimeFormat(undefined, { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
      const h = Number(parts.hour) % 12, m = Number(parts.minute), s = Number(parts.second);
      document.querySelector("#digital-time").textContent = fmt.format(now);
      document.querySelector("#digital-time").dateTime = now.toISOString();
      document.querySelector("#digital-date").textContent = new Intl.DateTimeFormat(undefined, { timeZone: zone, weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(now);
      document.querySelector("#clock-zone").textContent = zone;
      document.querySelector("#hour-hand").style.transform = `translateX(-50%) rotate(${h * 30 + m * .5}deg)`;
      document.querySelector("#minute-hand").style.transform = `translateX(-50%) rotate(${m * 6 + s * .1}deg)`;
      document.querySelector("#second-hand").style.transform = `translateX(-50%) rotate(${s * 6}deg)`;
      face.setAttribute("aria-label", `Analog clock showing ${fmt.format(now)} in ${zone}`);
    };
    on(select, "change", update); update(); const timer = setInterval(update, 250); return () => clearInterval(timer);
  }

  function initStopwatch(on, onAction) {
    let elapsed = 0, started = 0, running = false, timer = null, previousLap = 0;
    const display = document.querySelector("#stopwatch-display");
    const format = (ms) => { const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000); return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`; };
    const render = () => { display.textContent = format(elapsed + (running ? performance.now() - started : 0)); };
    onAction("start", () => { running = !running; if (running) { started = performance.now(); timer = setInterval(render, 30); } else { elapsed += performance.now() - started; clearInterval(timer); } render(); document.querySelector('[data-tool-action="start"]').textContent = running ? "Pause" : "Resume"; });
    onAction("reset", () => { running = false; elapsed = 0; previousLap = 0; clearInterval(timer); document.querySelector('[data-tool-action="start"]').textContent = "Start"; document.querySelector("#lap-list").innerHTML = ""; render(); });
    onAction("lap", () => { if (!running && elapsed === 0) return; const total = elapsed + (running ? performance.now() - started : 0), split = total - previousLap; previousLap = total; const li = document.createElement("li"); li.textContent = `Lap ${document.querySelectorAll("#lap-list li").length + 1}: ${format(split)} · Total ${format(total)}`; document.querySelector("#lap-list").prepend(li); });
    return () => clearInterval(timer);
  }

  function initPomodoro(on, onAction) {
    let mode = "focus", remaining = num("pomo-focus") * 60, running = false, timer = null, focusCount = 0;
    const display = document.querySelector("#pomo-display"), status = document.querySelector("#pomo-status");
    const show = () => { display.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`; document.querySelector("#pomo-mode").textContent = mode === "focus" ? "Focus session" : mode === "short" ? "Short break" : "Long break"; };
    const chooseNext = () => {
      if (mode === "focus") { focusCount++; mode = focusCount % Math.max(2, num("pomo-rounds")) === 0 ? "long" : "short"; remaining = (mode === "long" ? num("pomo-long") : num("pomo-short")) * 60; status.textContent = "Focus session complete. Take a break."; }
      else { mode = "focus"; remaining = num("pomo-focus") * 60; status.textContent = "Break complete. Ready to focus?"; }
      running = false; clearInterval(timer); document.querySelector('[data-tool-action="start"]').textContent = "Start"; show();
    };
    onAction("start", () => { if (running) { running = false; clearInterval(timer); document.querySelector('[data-tool-action="start"]').textContent = "Resume"; return; } running = true; status.textContent = "Timer running."; document.querySelector('[data-tool-action="start"]').textContent = "Pause"; timer = setInterval(() => { if (remaining > 0) remaining--; show(); if (!remaining) chooseNext(); }, 1000); });
    onAction("reset", () => { running = false; clearInterval(timer); mode = "focus"; remaining = num("pomo-focus") * 60; show(); status.textContent = "Timer reset."; document.querySelector('[data-tool-action="start"]').textContent = "Start"; });
    onAction("skip", chooseNext);
    on(document.querySelector("#pomo-focus"), "change", () => { if (!running && mode === "focus") { remaining = num("pomo-focus") * 60; show(); } });
    show(); return () => clearInterval(timer);
  }

  function initTodo(on) {
    let tasks = load("todo", []), filter = "all";
    const list = document.querySelector("#todo-list");
    const render = () => {
      const shown = tasks.filter((task) => filter === "all" || (filter === "active" ? !task.done : task.done));
      list.innerHTML = shown.map((task) => `<li class="${task.done ? "done" : ""}"><input type="checkbox" data-task-toggle="${task.id}" ${task.done ? "checked" : ""} aria-label="Mark ${escapeHTML(task.text)} ${task.done ? "active" : "done"}"><span>${task.priority === "High" ? "🔺 " : ""}${escapeHTML(task.text)} <small class="tool-muted">${escapeHTML(task.priority)}</small></span><button type="button" data-task-delete="${task.id}" aria-label="Delete task">Delete</button></li>`).join("") || `<li class="tool-muted">No tasks in this view.</li>`;
      document.querySelector("#todo-summary").textContent = `${tasks.filter((t) => !t.done).length} active · ${tasks.filter((t) => t.done).length} done`;
      save("todo", tasks);
    };
    on(document.querySelector("#todo-form"), "submit", (event) => { event.preventDefault(); const text = document.querySelector("#todo-text").value.trim(); if (!text) return; tasks.unshift({ id: uid(), text, priority: document.querySelector("#todo-priority").value, done: false }); event.currentTarget.reset(); render(); });
    on(list, "change", (event) => { const id = event.target.dataset.taskToggle; if (id) { tasks = tasks.map((t) => t.id === id ? { ...t, done: event.target.checked } : t); render(); } });
    on(list, "click", (event) => { const id = event.target.dataset.taskDelete; if (id) { tasks = tasks.filter((t) => t.id !== id); render(); } });
    on(dialogContent, "click", (event) => { const action = event.target.dataset.toolAction; if (action?.startsWith("filter-")) { filter = action.slice(7); render(); } });
    render();
  }

  function markdownHTML(text) {
    const escaped = escapeHTML(text);
    const lines = escaped.split("\n"); let html = "", listOpen = false;
    for (const line of lines) {
      const list = /^\s*[-*]\s+(.+)/.exec(line);
      if (list) { if (!listOpen) { html += "<ul>"; listOpen = true; } html += `<li>${list[1]}</li>`; continue; }
      if (listOpen) { html += "</ul>"; listOpen = false; }
      const heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) { const level = heading[1].length; html += `<h${level}>${heading[2]}</h${level}>`; }
      else if (line.trim()) html += `<p>${line.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`;
    }
    if (listOpen) html += "</ul>";
    return html || `<p class="tool-muted">Nothing to preview yet.</p>`;
  }

  function initNotes(onAction, on) {
    const input = document.querySelector("#notes-input"), preview = document.querySelector("#notes-preview");
    const update = () => { save("notes", input.value); preview.innerHTML = markdownHTML(input.value); };
    on(input, "input", update); update();
    onAction("clear", () => { if (confirm("Clear this saved note?")) { input.value = ""; update(); } });
    onAction("download", () => downloadFile("notes.md", input.value, "text/markdown"));
  }

  function initHabits(on) {
    let habits = load("habits", []); const list = document.querySelector("#habit-list"), today = dateToday();
    const streakFor = (days) => { let streak = 0, date = new Date(`${today}T12:00:00`); if (!days.includes(today)) date.setDate(date.getDate() - 1); while (days.includes(localDate(date))) { streak++; date.setDate(date.getDate() - 1); } return streak; };
    const render = () => {
      list.innerHTML = habits.map((habit) => { const done = habit.days.includes(today); return `<li><span><strong>${escapeHTML(habit.name)}</strong><small class="tool-muted"> · ${streakFor(habit.days)} day streak</small></span><button type="button" data-habit-done="${habit.id}">${done ? "Done today ✓" : "Done today"}</button><button type="button" data-habit-delete="${habit.id}" aria-label="Delete habit">×</button></li>`; }).join("") || `<li class="tool-muted">Add a habit to begin tracking.</li>`;
      save("habits", habits);
    };
    on(document.querySelector("#habit-form"), "submit", (event) => { event.preventDefault(); const name = document.querySelector("#habit-name").value.trim(); if (name) { habits.push({ id: uid(), name, days: [] }); event.currentTarget.reset(); render(); } });
    on(list, "click", (event) => {
      const doneId = event.target.dataset.habitDone, deleteId = event.target.dataset.habitDelete;
      if (doneId) habits = habits.map((h) => h.id === doneId ? { ...h, days: h.days.includes(today) ? h.days.filter((d) => d !== today) : [...h.days, today] } : h);
      if (deleteId) habits = habits.filter((h) => h.id !== deleteId);
      render();
    });
    render();
  }
  function localDate(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }

  function initExpenses(on, onAction) {
    let entries = load("expenses", []), currency = "INR";
    const list = document.querySelector("#expense-list");
    const render = () => {
      currency = document.querySelector("#expense-currency").value;
      const totals = entries.reduce((groups, item) => { groups[item.currency || currency] = (groups[item.currency || currency] || 0) + Number(item.amount); return groups; }, {});
      const totalText = Object.entries(totals).map(([code, amount]) => money(amount, code)).join(" · ") || money(0, currency);
      document.querySelector("#expense-total").textContent = `Total recorded: ${totalText} · ${entries.length} entr${entries.length === 1 ? "y" : "ies"}`;
      list.innerHTML = entries.map((item) => `<li><span><strong>${escapeHTML(item.title)}</strong><small class="tool-muted"> · ${escapeHTML(item.category)} · ${escapeHTML(item.date)}</small></span><strong>${money(item.amount, item.currency || currency)}</strong><button type="button" data-expense-delete="${item.id}">×</button></li>`).join("") || `<li class="tool-muted">No expenses recorded yet.</li>`;
      save("expenses", entries);
    };
    on(document.querySelector("#expense-form"), "submit", (event) => { event.preventDefault(); entries.unshift({ id: uid(), title: document.querySelector("#expense-name").value.trim(), amount: num("expense-amount"), currency: document.querySelector("#expense-currency").value, category: document.querySelector("#expense-category").value, date: document.querySelector("#expense-date").value }); event.currentTarget.reset(); document.querySelector("#expense-date").value = dateToday(); render(); });
    on(list, "click", (event) => { const id = event.target.dataset.expenseDelete; if (id) { entries = entries.filter((e) => e.id !== id); render(); } });
    on(document.querySelector("#expense-currency"), "change", render);
    onAction("clear", () => { if (confirm("Delete all saved expense entries?")) { entries = []; render(); } });
    render();
  }

  function initWord(on) {
    const input = document.querySelector("#word-input");
    const update = () => {
      const text = input.value, words = text.trim() ? text.trim().split(/\s+/u).length : 0, chars = [...text].length;
      const sentences = text.trim() ? (text.match(/[.!?]+(?=\s|$)/g) || []).length : 0;
      document.querySelector("#word-stats").textContent = `${words} words · ${chars} characters · ${text.length} characters (including spaces) · ${sentences} sentences`;
      document.querySelector("#reading-stats").textContent = `Estimated reading time: ${words ? Math.max(1, Math.ceil(words / 200)) : 0} min at 200 words/min`;
    };
    on(input, "input", update); update();
  }

  function initCase(on, onAction) {
    const input = document.querySelector("#case-input"), status = document.querySelector("#case-status");
    onAction("upper", () => { input.value = input.value.toLocaleUpperCase(); status.textContent = "Converted to uppercase."; });
    onAction("lower", () => { input.value = input.value.toLocaleLowerCase(); status.textContent = "Converted to lowercase."; });
    onAction("title", () => { input.value = input.value.toLocaleLowerCase().replace(/\b([\p{L}\p{N}])/gu, (m) => m.toLocaleUpperCase()); status.textContent = "Converted to title case."; });
    onAction("sentence", () => { input.value = input.value.toLocaleLowerCase().replace(/(^\s*[\p{L}]|[.!?]\s+[\p{L}])/gu, (m) => m.toLocaleUpperCase()); status.textContent = "Converted to sentence case."; });
    onAction("spaces", () => { input.value = input.value.replace(/[\t ]+/g, " ").trim(); status.textContent = "Extra spaces cleaned."; });
    onAction("blank", () => { input.value = input.value.split(/\r?\n/).filter((line) => line.trim()).join("\n"); status.textContent = "Blank lines removed."; });
    onAction("copy", async () => { await copyText(input.value); status.textContent = "Text copied."; });
  }

  function initColor(on, onAction) {
    const first = document.querySelector("#color-one"), second = document.querySelector("#color-two"), angle = document.querySelector("#gradient-angle");
    const update = () => { const css = `linear-gradient(${angle.value || 0}deg, ${first.value}, ${second.value})`; document.querySelector("#color-preview").style.background = css; document.querySelector("#gradient-code").textContent = `background: ${css};`; };
    [first, second, angle].forEach((el) => on(el, "input", update)); update();
    onAction("copy", async () => { await copyText(document.querySelector("#gradient-code").textContent); document.querySelector("#color-status").textContent = "CSS copied to clipboard."; });
  }

  function initPassword(onAction) {
    const output = document.querySelector("#password-output"), strength = document.querySelector("#password-strength"), meter = document.querySelector("#password-meter");
    onAction("generate", () => {
      const length = Math.min(128, Math.max(4, num("password-length")));
      const sets = [["#pw-upper", "ABCDEFGHJKLMNPQRSTUVWXYZ"], ["#pw-lower", "abcdefghijkmnopqrstuvwxyz"], ["#pw-number", "23456789"], ["#pw-symbol", "!@#$%^&*()-_=+[]{}?/"]].filter(([id]) => document.querySelector(id).checked).map((x) => x[1]);
      if (!sets.length) { strength.textContent = "Select at least one character group."; return; }
      const pool = sets.join("");
      const randomIndex = (max) => { const limit = Math.floor(0x100000000 / max) * max; let value; do { const a = new Uint32Array(1); crypto.getRandomValues(a); value = a[0]; } while (value >= limit); return value % max; };
      const chars = sets.map((set) => set[randomIndex(set.length)]);
      while (chars.length < length) chars.push(pool[randomIndex(pool.length)]);
      for (let i = chars.length - 1; i > 0; i--) { const j = randomIndex(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
      output.value = chars.join("");
      const entropy = length * Math.log2(pool.length), score = Math.min(100, Math.round(entropy / 1.2));
      meter.style.width = `${score}%`; strength.textContent = `Estimated entropy: ${Math.round(entropy)} bits · ${score >= 75 ? "Strong" : score >= 50 ? "Fair" : "Weak"}. Keep it private.`;
    });
    onAction("copy", async () => { if (output.value) await copyText(output.value); strength.textContent = output.value ? "Password copied." : "Generate a password first."; });
  }

  function initQR(on, onAction) {
    const input = document.querySelector("#qr-text"), canvas = document.querySelector("#qr-canvas"), status = document.querySelector("#qr-status");
    onAction("generate", () => {
      const bytes = new TextEncoder().encode(input.value);
      if (!bytes.length) { status.textContent = "Enter text or a URL first."; return; }
      try { drawQR(canvas, bytes); canvas.style.display = "block"; status.textContent = `QR code ready (${bytes.length} UTF-8 bytes). It is generated locally.`; }
      catch (error) { status.textContent = error.message; canvas.style.display = "none"; }
    });
    on(input, "input", () => { canvas.style.display = "none"; status.textContent = "Generate to refresh the QR code."; });
    onAction("download", () => {
      if (canvas.style.display === "none") { status.textContent = "Generate a QR code first."; return; }
      const link = document.createElement("a"); link.download = "qr-code.png"; link.href = canvas.toDataURL("image/png"); link.click();
    });
  }

  function drawQR(canvas, bytes) {
    const dataCaps = [19, 34, 55, 80, 108], eccCaps = [7, 10, 15, 20, 26];
    let version = dataCaps.findIndex((capacity) => 4 + 8 + bytes.length * 8 <= capacity * 8);
    if (version < 0) throw Error("This QR maker supports up to 106 UTF-8 bytes. Shorten the text or URL.");
    version += 1;
    const dataCount = dataCaps[version - 1], eccCount = eccCaps[version - 1], bits = [];
    const pushBits = (value, count) => { for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
    pushBits(4, 4); pushBits(bytes.length, 8); bytes.forEach((b) => pushBits(b, 8));
    for (let i = 0; i < Math.min(4, dataCount * 8 - bits.length); i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((v, bit) => (v << 1) | bit, 0));
    for (let pad = 0; data.length < dataCount; pad++) data.push(pad % 2 ? 0x11 : 0xec);
    const ecc = reedSolomon(data, eccCount), codewords = [...data, ...ecc];
    const size = 17 + version * 4, matrix = Array.from({ length: size }, () => Array(size).fill(false)), reserved = Array.from({ length: size }, () => Array(size).fill(false));
    const set = (x, y, dark) => { if (x >= 0 && y >= 0 && x < size && y < size) { matrix[y][x] = dark; reserved[y][x] = true; } };
    const finder = (cx, cy) => {
      for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
        const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const inside = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
        const dark = inside && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        set(x, y, dark);
      }
    };
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    for (let i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
    if (version > 1) {
      const centers = [6, 10 + 4 * version];
      for (const y of centers) for (const x of centers) {
        if (!reserved[y]?.[x]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
    const formatData = 8; let rem = formatData;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const format = ((formatData << 10) | rem) ^ 0x5412;
    const bit = (i) => ((format >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
    const stream = codewords.flatMap((word) => Array.from({ length: 8 }, (_, i) => (word >>> (7 - i)) & 1));
    let bitIndex = 0, upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vertical = 0; vertical < size; vertical++) {
        const y = upward ? size - 1 - vertical : vertical;
        for (let offset = 0; offset < 2; offset++) {
          const x = right - offset; if (reserved[y][x]) continue;
          const raw = bitIndex < stream.length ? stream[bitIndex++] === 1 : false;
          matrix[y][x] = raw !== ((x + y) % 2 === 0);
        }
      }
      upward = !upward;
    }
    const ctx = canvas.getContext("2d"), module = 8, quiet = 4, side = (size + quiet * 2) * module;
    canvas.width = side; canvas.height = side; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, side, side); ctx.fillStyle = "#111";
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (matrix[y][x]) ctx.fillRect((x + quiet) * module, (y + quiet) * module, module, module);
  }

  function reedSolomon(data, degree) {
    const multiply = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
    const divisor = Array(degree).fill(0); divisor[degree - 1] = 1; let root = 1;
    for (let i = 0; i < degree; i++) { for (let j = 0; j < degree; j++) { divisor[j] = multiply(divisor[j], root); if (j + 1 < degree) divisor[j] ^= divisor[j + 1]; } root = multiply(root, 2); }
    const result = Array(degree).fill(0);
    for (const byte of data) { const factor = byte ^ result[0]; result.shift(); result.push(0); for (let i = 0; i < degree; i++) result[i] ^= multiply(divisor[i], factor); }
    return result;
  }

  function initImage(on, onAction) {
    const input = document.querySelector("#image-file"), width = document.querySelector("#image-width"), height = document.querySelector("#image-height"), lock = document.querySelector("#image-lock"), status = document.querySelector("#image-status"), preview = document.querySelector("#image-preview");
    let image = null, blob = null, previewURL = null;
    on(input, "change", () => {
      const file = input.files?.[0]; if (!file) return;
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { image = img; width.value = img.naturalWidth; height.value = img.naturalHeight; status.textContent = `${img.naturalWidth} × ${img.naturalHeight} · ${(file.size / 1024).toFixed(1)} KB`; URL.revokeObjectURL(url); };
      img.onerror = () => { status.textContent = "Could not read that image."; URL.revokeObjectURL(url); };
      img.src = url;
    });
    on(width, "input", () => { if (lock.checked && image) height.value = Math.round(num("image-width") * image.naturalHeight / image.naturalWidth); });
    on(height, "input", () => { if (lock.checked && image) width.value = Math.round(num("image-height") * image.naturalWidth / image.naturalHeight); });
    onAction("resize", () => {
      if (!image) { status.textContent = "Choose an image first."; return; }
      const w = Math.min(10000, Math.max(1, Math.floor(num("image-width")))), h = Math.min(10000, Math.max(1, Math.floor(num("image-height"))));
      const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h; canvas.getContext("2d").drawImage(image, 0, 0, w, h);
      const type = document.querySelector("#image-format").value, quality = Math.min(1, Math.max(.01, num("image-quality") / 100));
      canvas.toBlob((output) => {
        if (!output) { status.textContent = "This image could not be exported in that format."; return; }
        blob = output; if (previewURL) URL.revokeObjectURL(previewURL); previewURL = URL.createObjectURL(blob); preview.src = previewURL; preview.hidden = false;
        status.textContent = `${w} × ${h} · ${(output.size / 1024).toFixed(1)} KB · ${output.type}`;
      }, type, quality);
    });
    onAction("download", () => { if (!blob) { status.textContent = "Resize the image first."; return; } const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `resized-image.${blob.type.split("/")[1] || "png"}`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); });
    return () => { if (previewURL) URL.revokeObjectURL(previewURL); };
  }

  function initJSON(on, onAction) {
    const input = document.querySelector("#json-input"), status = document.querySelector("#json-status");
    const parse = () => { try { return JSON.parse(input.value); } catch (error) { throw Error(error.message); } };
    onAction("format", () => { try { input.value = JSON.stringify(parse(), null, 2); status.textContent = "Valid JSON · formatted with two spaces."; } catch (error) { status.textContent = `Invalid JSON: ${error.message}`; } });
    onAction("minify", () => { try { input.value = JSON.stringify(parse()); status.textContent = "Valid JSON · minified."; } catch (error) { status.textContent = `Invalid JSON: ${error.message}`; } });
    onAction("validate", () => { try { parse(); status.textContent = "Valid JSON."; } catch (error) { status.textContent = `Invalid JSON: ${error.message}`; } });
    onAction("copy", async () => { await copyText(input.value); status.textContent = "JSON copied."; });
  }

  function initTyping(on, onAction) {
    const passages = [
      "Small steps taken each day can lead to remarkable progress over time.",
      "Curiosity turns ordinary moments into chances to learn something new.",
      "A clear thought, written with care, can make a complicated idea simple.",
      "Take a breath, find your rhythm, and let your fingers follow the words."
    ];
    const passage = document.querySelector("#typing-passage"), input = document.querySelector("#typing-input"), stats = document.querySelector("#typing-stats"), timeLabel = document.querySelector("#typing-time");
    let started = 0, timer = null, active = false, duration = 60;
    const reset = () => {
      clearInterval(timer); active = false; started = 0; duration = 60; input.value = ""; input.disabled = false; input.focus();
      passage.textContent = passages[randomInt(passages.length)]; stats.textContent = "Start typing to begin the 60-second test."; timeLabel.textContent = "60 seconds";
    };
    const update = () => {
      const elapsed = active ? Math.min(60, (performance.now() - started) / 1000) : 0;
      const typed = input.value, expected = passage.textContent;
      let correct = 0; for (let i = 0; i < Math.min(typed.length, expected.length); i++) if (typed[i] === expected[i]) correct++;
      const wpm = elapsed > 0 ? Math.round((correct / 5) / (elapsed / 60)) : 0;
      const accuracy = typed.length ? Math.round(correct / typed.length * 100) : 100;
      stats.textContent = `${wpm} WPM · ${accuracy}% accuracy · ${correct}/${typed.length} correct characters`;
      duration = Math.max(0, 60 - Math.floor(elapsed)); timeLabel.textContent = `${duration} seconds remaining`;
      if (duration <= 0 || typed.length >= expected.length) { clearInterval(timer); active = false; input.disabled = true; stats.textContent += " · Test complete"; }
    };
    on(input, "input", () => { if (!active && !input.disabled && input.value.length) { active = true; started = performance.now(); timer = setInterval(update, 200); } update(); });
    onAction("restart", reset); reset(); return () => clearInterval(timer);
  }

  function initFlashcards(on, onAction) {
    let cards = load("flashcards", []), current = 0, flipped = false;
    const cardEl = document.querySelector("#flashcard"), position = document.querySelector("#flash-position");
    const render = () => {
      if (!cards.length) { cardEl.textContent = "Add a card to start studying."; position.textContent = "0 cards"; return; }
      current = (current + cards.length) % cards.length; cardEl.textContent = flipped ? cards[current].back : cards[current].front; position.textContent = `Card ${current + 1} of ${cards.length} · ${flipped ? "Answer" : "Question"}`; save("flashcards", cards);
    };
    const flip = () => { if (!cards.length) return; flipped = !flipped; render(); };
    on(document.querySelector("#flashcard-form"), "submit", (event) => { event.preventDefault(); cards.push({ front: document.querySelector("#flash-front").value.trim(), back: document.querySelector("#flash-back").value.trim() }); event.currentTarget.reset(); current = cards.length - 1; flipped = false; render(); });
    on(cardEl, "click", flip); on(cardEl, "keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(); } });
    onAction("flip", flip); onAction("next", () => { current++; flipped = false; render(); }); onAction("previous", () => { current--; flipped = false; render(); });
    onAction("delete", () => { if (!cards.length) return; cards.splice(current, 1); flipped = false; render(); }); render();
  }

  const quizQuestions = [
    ["Which planet is known as the Red Planet?", ["Venus", "Mars", "Jupiter", "Mercury"], 1],
    ["How many sides does a hexagon have?", ["Five", "Six", "Seven", "Eight"], 1],
    ["What is the chemical symbol for water?", ["CO₂", "O₂", "H₂O", "NaCl"], 2],
    ["Which ocean is the largest?", ["Atlantic", "Indian", "Arctic", "Pacific"], 3],
    ["What is 12 × 8?", ["86", "92", "96", "108"], 2],
    ["Which gas do plants absorb?", ["Oxygen", "Carbon dioxide", "Helium", "Hydrogen"], 1],
    ["What is the capital of Japan?", ["Seoul", "Beijing", "Tokyo", "Kyoto"], 2],
    ["How many minutes are in two hours?", ["100", "110", "120", "140"], 2],
    ["Which instrument has keys, pedals and strings?", ["Flute", "Piano", "Drum", "Trumpet"], 1],
    ["What is the freezing point of water in Celsius?", ["0°", "10°", "32°", "100°"], 0]
  ];
  function initQuiz(on, onAction) {
    let index = 0, score = 0, remaining = 15, timer = null, running = false;
    const area = document.querySelector("#quiz-area"), bestEl = document.querySelector("#quiz-best");
    const finish = () => { clearInterval(timer); running = false; const best = Math.max(Number(load("quiz-best", 0)), score); save("quiz-best", best); bestEl.textContent = `High score: ${best} / 10`; area.innerHTML = `<div class="tool-result">Quiz complete · ${score} / 10 correct. ${score === 10 ? "Perfect score!" : "Try again to beat your best."}</div>`; };
    const render = () => {
      if (index >= quizQuestions.length) { finish(); return; }
      const [q, choices] = quizQuestions[index];
      area.innerHTML = `<div class="tool-output"><strong>Question ${index + 1} / 10 · ${remaining}s</strong><p>${escapeHTML(q)}</p><div class="tool-ui">${choices.map((choice, i) => `<button type="button" class="button" data-answer="${i}">${escapeHTML(choice)}</button>`).join("")}</div></div>`;
    };
    const start = () => { clearInterval(timer); index = 0; score = 0; remaining = 15; running = true; render(); timer = setInterval(() => { remaining--; if (remaining <= 0) { index++; remaining = 15; } render(); }, 1000); };
    onAction("start", start);
    on(dialogContent, "click", (event) => {
      if (!running || !event.target.matches("[data-answer]")) return;
      if (Number(event.target.dataset.answer) === quizQuestions[index][2]) score++;
      index++; remaining = 15; render();
    });
  }

  function initWhiteboard(on, onAction) {
    const canvas = document.querySelector("#draw-canvas"), ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.lineCap = "round"; ctx.lineJoin = "round";
    let drawing = false, previous = null, undo = [];
    const point = (event) => { const r = canvas.getBoundingClientRect(); return { x: (event.clientX - r.left) * canvas.width / r.width, y: (event.clientY - r.top) * canvas.height / r.height }; };
    on(canvas, "pointerdown", (event) => { drawing = true; canvas.setPointerCapture(event.pointerId); previous = point(event); undo.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (undo.length > 20) undo.shift(); });
    on(canvas, "pointermove", (event) => { if (!drawing) return; const next = point(event); ctx.strokeStyle = document.querySelector("#draw-color").value; ctx.lineWidth = Number(document.querySelector("#draw-width").value) * canvas.width / canvas.getBoundingClientRect().width; ctx.beginPath(); ctx.moveTo(previous.x, previous.y); ctx.lineTo(next.x, next.y); ctx.stroke(); previous = next; });
    const stop = () => { drawing = false; previous = null; }; on(canvas, "pointerup", stop); on(canvas, "pointercancel", stop);
    onAction("undo", () => { const state = undo.pop(); if (state) ctx.putImageData(state, 0, 0); });
    onAction("clear", () => { undo.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); });
    onAction("save", () => { const link = document.createElement("a"); link.download = "whiteboard.png"; link.href = canvas.toDataURL("image/png"); link.click(); });
  }

  function initWheel(on, onAction) {
    const input = document.querySelector("#wheel-options"), canvas = document.querySelector("#wheel-canvas"), ctx = canvas.getContext("2d"), resultEl = document.querySelector("#wheel-result"), spinButton = dialogContent.querySelector('[data-tool-action="spin"]');
    let rotation = 0, timer = null;
    const options = () => input.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 20);
    const draw = () => {
      const items = options(); save("wheel-options", input.value); ctx.clearRect(0, 0, 600, 600); if (!items.length) return;
      const slice = Math.PI * 2 / items.length;
      items.forEach((item, i) => { const start = -Math.PI / 2 + i * slice, end = start + slice; ctx.beginPath(); ctx.moveTo(300, 300); ctx.arc(300, 300, 285, start, end); ctx.closePath(); ctx.fillStyle = `hsl(${Math.round(i * 360 / items.length)} 68% 55%)`; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(300, 300); ctx.rotate(start + slice / 2); ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.font = "bold 22px system-ui"; ctx.fillText(item.slice(0, 22), 255, 8); ctx.restore(); });
      ctx.beginPath(); ctx.arc(300, 300, 32, 0, Math.PI * 2); ctx.fillStyle = "#171a2d"; ctx.fill();
    };
    on(input, "input", draw); draw();
    onAction("spin", () => {
      const items = options(); if (items.length < 2) { resultEl.textContent = "Add at least two choices."; return; }
      const chosen = randomInt(items.length), slice = 360 / items.length, desired = ((360 - (chosen + .5) * slice) % 360 + 360) % 360;
      const base = Math.ceil(rotation / 360) * 360; rotation = base + 5 * 360 + desired;
      canvas.style.transform = `rotate(${rotation}deg)`; resultEl.textContent = "Spinning…"; spinButton.disabled = true;
      timer = setTimeout(() => { resultEl.textContent = `The wheel chose: ${items[chosen]}`; spinButton.disabled = false; }, 4100);
    });
    return () => clearTimeout(timer);
  }

  function initDice(onAction) {
    onAction("roll", () => { const count = Math.min(20, Math.max(1, Math.floor(num("dice-count")))), sides = Number(document.querySelector("#dice-sides").value); const rolls = Array.from({ length: count }, () => randomInt(sides) + 1); document.querySelector("#dice-result").textContent = `${rolls.map((roll) => `🎲 ${roll}`).join("  ·  ")} · Total ${rolls.reduce((a, b) => a + b, 0)}`; });
    onAction("coin", () => { document.querySelector("#dice-result").textContent = `🪙 ${randomInt(2) ? "Heads" : "Tails"}`; });
  }

  function initGames(on, onAction) {
    let mode = "memory", cards = [], flipped = [], matched = new Set(), lock = false, board = Array(9).fill(""), turn = "X", gameOver = false, timeout = null;
    const boardEl = document.querySelector("#game-board"), status = document.querySelector("#game-status");
    const startMemory = () => { mode = "memory"; const faces = ["🌙", "🌻", "🍓", "🪐", "🐳", "🍀", "🎈", "🍉"]; cards = [...faces, ...faces].sort(() => Math.random() - .5); flipped = []; matched = new Set(); lock = false; status.textContent = "Find all matching pairs."; renderMemory(); };
    const renderMemory = () => { boardEl.style.gridTemplateColumns = "repeat(4, minmax(50px, 90px))"; boardEl.innerHTML = cards.map((face, i) => `<button class="game-cell" type="button" data-card="${i}" aria-label="Card ${i + 1}">${matched.has(i) || flipped.includes(i) ? face : "?"}</button>`).join(""); };
    const startTic = () => { mode = "tic"; board = Array(9).fill(""); turn = "X"; gameOver = false; boardEl.style.gridTemplateColumns = "repeat(3, minmax(60px, 90px))"; status.textContent = "X goes first · two players on this device."; renderTic(); };
    const renderTic = () => { boardEl.innerHTML = board.map((value, i) => `<button class="game-cell" type="button" data-square="${i}" ${value || gameOver ? "disabled" : ""}>${value}</button>`).join(""); };
    const winner = () => [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(([a,b,c]) => board[a] && board[a] === board[b] && board[b] === board[c]);
    on(dialogContent, "click", (event) => {
      const game = event.target.dataset.game;
      if (game === "memory") { startMemory(); return; } if (game === "tic") { startTic(); return; }
      const cardIndex = Number(event.target.dataset.card);
      if (mode === "memory" && event.target.hasAttribute("data-card") && !lock && !matched.has(cardIndex) && !flipped.includes(cardIndex)) {
        flipped.push(cardIndex); renderMemory();
        if (flipped.length === 2) { lock = true; const [a,b] = flipped; if (cards[a] === cards[b]) { matched.add(a); matched.add(b); flipped = []; lock = false; status.textContent = matched.size === cards.length ? "All pairs matched! Nice memory." : `${matched.size / 2} pairs found.`; renderMemory(); } else timeout = setTimeout(() => { flipped = []; lock = false; renderMemory(); }, 800); }
      }
      if (mode === "tic" && event.target.hasAttribute("data-square") && !gameOver) {
        const i = Number(event.target.dataset.square); if (board[i]) return; board[i] = turn;
        const line = winner(); if (line) { gameOver = true; status.textContent = `${turn} wins!`; } else if (board.every(Boolean)) { gameOver = true; status.textContent = "It's a draw."; } else { turn = turn === "X" ? "O" : "X"; status.textContent = `${turn}'s turn`; }
        renderTic();
      }
    });
    onAction("new-game", () => mode === "tic" ? startTic() : startMemory());
    startMemory(); return () => clearTimeout(timeout);
  }

  function randomInt(max) {
    if (crypto.getRandomValues) { const limit = Math.floor(0x100000000 / max) * max; let value; do { const a = new Uint32Array(1); crypto.getRandomValues(a); value = a[0]; } while (value >= limit); return value % max; }
    return Math.floor(Math.random() * max);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const temp = document.createElement("textarea"); temp.value = text; temp.style.position = "fixed"; temp.style.opacity = "0"; document.body.append(temp); temp.select(); document.execCommand("copy"); temp.remove();
    }
  }
  function downloadFile(name, content, type = "text/plain") {
    const link = document.createElement("a"), url = URL.createObjectURL(new Blob([content], { type })); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  renderDirectory();
})();
