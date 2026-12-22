const TOPIC_DOCS = {
  sql: [
    { label: "CRUD", url: "https://www.w3schools.com/sql/sql_insert.asp" },
    { label: "Basics", url: "https://www.w3schools.com/sql/sql_select.asp" },
    { label: "Job Basics", url: "https://www.w3schools.com/sql/sql_join.asp" },
    { label: "Advanced", url: "https://www.w3schools.com/sql/sql_groupby.asp" }
  ],
  python: [
    { label: "JSON", url: "https://www.w3schools.com/python/python_json.asp" },
    { label: "Excel Files", url: "https://www.w3schools.com/python/pandas/pandas_csv.asp" },
    { label: "REST API", url: "https://www.w3schools.com/python/module_requests.asp" },
    { label: "FastAPI", url: "https://fastapi.tiangolo.com/tutorial/" },
    { label: "Django", url: "https://www.w3schools.com/django/" },
    { label: "Pandas", url: "https://www.w3schools.com/python/pandas/default.asp" },
    { label: "Playwright", url: "https://playwright.dev/python/docs/intro" },
    { label: "PyTorch", url: "https://pytorch.org/tutorials/beginner/basics/intro.html" },
    { label: "TinkerIt", url: "https://docs.python.org/3/library/tkinter.html" }
  ],
  js: [
    { label: "Requests", url: "https://www.w3schools.com/js/js_api_fetch.asp" },
    { label: "CRUD", url: "https://www.w3schools.com/js/js_ajax_intro.asp" },
    { label: "Canvas 2D", url: "https://www.w3schools.com/graphics/canvas_intro.asp" },
    { label: "Canvas 3D", url: "https://www.w3schools.com/graphics/webgl_intro.asp" },
    { label: "Canvas WebGL", url: "https://www.w3schools.com/graphics/webgl_shaders.asp" }
  ]
};

const FALLBACK_DATA = {
  sql: [
    {
      id: "SQL-CRUD-1",
      topic: "CRUD",
      level: "Beginner",
      question: "Update the status of user id 4 to 'SUSPENDED'.",
      data: "Table: users(id, username, status)\n4 | apoc | ACTIVE",
      expectedResult: "1 row(s) affected",
      answerCode: "UPDATE users\nSET status = 'SUSPENDED'\nWHERE id = 4;"
    },
    {
      id: "SQL-BASICS-1",
      topic: "Basics",
      level: "Beginner",
      question: "Select the name and salary of employees earning more than 80000, ordered by salary descending.",
      data: "Table: employees(id, name, dept, salary)\n1 | Neo | Ops | 95000\n2 | Trinity | Sec | 110000\n3 | Cypher | Ops | 62000",
      expectedResult: "Trinity | 110000\nNeo | 95000",
      answerCode: "SELECT name, salary\nFROM employees\nWHERE salary > 80000\nORDER BY salary DESC;"
    }
  ],
  python: [
    {
      id: "PY-JSON-1",
      topic: "JSON",
      level: "Beginner",
      question: "Serialize the dictionary to compact JSON with sorted keys.",
      data: "{\"b\": 2, \"a\": 1}",
      expectedResult: "{\"a\":1,\"b\":2}",
      answerCode: "import json\n\npayload = {\"b\": 2, \"a\": 1}\nprint(json.dumps(payload, sort_keys=True, separators=(\",\", \":\")))"
    },
    {
      id: "PY-PANDAS-1",
      topic: "Pandas",
      level: "Intermediate",
      question: "Filter rows where latency_ms < 25 and compute the mean latency_ms rounded to 2 decimals.",
      data: "latency_ms: [18, 40, 22, 10]",
      expectedResult: "16.67",
      answerCode: "import pandas as pd\n\ndf = pd.DataFrame({\"latency_ms\": [18, 40, 22, 10]})\nfast = df[df[\"latency_ms\"] < 25]\nprint(round(fast[\"latency_ms\"].mean(), 2))"
    }
  ],
  js: [
    {
      id: "JS-REQ-1",
      topic: "Requests",
      level: "Beginner",
      question: "Compute and log the total sum of numbers in the array.",
      data: "const nums = [10, 20, 30];",
      expectedResult: "60",
      answerCode: "const nums = [10, 20, 30];\nconst total = nums.reduce((acc, n) => acc + n, 0);\nconsole.log(total);"
    },
    {
      id: "JS-CRUD-1",
      topic: "CRUD",
      level: "Beginner",
      question: "Filter and log items where active === true as formatted JSON.",
      data: "[{ \"id\": 1, \"active\": true }, { \"id\": 2, \"active\": false }, { \"id\": 3, \"active\": true }]",
      expectedResult: "[\n  {\n    \"id\": 1,\n    \"active\": true\n  },\n  {\n    \"id\": 3,\n    \"active\": true\n  }\n]",
      answerCode: "const items = [{ id: 1, active: true }, { id: 2, active: false }, { id: 3, active: true }];\nconst activeItems = items.filter((x) => x.active);\nconsole.log(JSON.stringify(activeItems, null, 2));"
    }
  ]
};

const state = {
  lang: "sql",
  theme: "brown",
  sidebarMinimized: false,
  itemsByLang: { sql: [], python: [], js: [] },
  filteredItems: [],
  currentIndex: 0,
  lastActualOutput: "",
  sqlDb: null,
  pyodide: null
};

const els = {
  workspace: document.getElementById("workspace"),
  rightSidebar: document.getElementById("right-sidebar"),
  toggleSidebarBtn: document.getElementById("toggle-sidebar-btn"),
  sidebarCollapseInnerBtn: document.getElementById("sidebar-collapse-inner-btn"),
  tabs: document.querySelectorAll(".tab-btn"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  themeIcon: document.getElementById("theme-icon"),
  sidebarTitle: document.getElementById("sidebar-lang-title"),
  topicLinksList: document.getElementById("topic-links-list"),
  topicFilter: document.getElementById("topic-filter"),
  levelFilter: document.getElementById("level-filter"),
  prevBtn: document.getElementById("prev-q-btn"),
  nextBtn: document.getElementById("next-q-btn"),
  randomBtn: document.getElementById("random-q-btn"),
  qCounter: document.getElementById("q-counter"),
  qTopic: document.getElementById("q-topic"),
  qLevel: document.getElementById("q-level"),
  qId: document.getElementById("q-id"),
  qQuestion: document.getElementById("q-question"),
  qData: document.getElementById("q-data"),
  qExpected: document.getElementById("q-expected"),
  qAnswerCode: document.getElementById("q-answer-code"),
  userCodeInput: document.getElementById("user-code-input"),
  actualOutput: document.getElementById("actual-output"),
  runtimeStatus: document.getElementById("runtime-status"),
  dataBeforeLines: document.getElementById("data-before-lines"),
  dataAfterLines: document.getElementById("data-after-lines"),
  dataDiffStatus: document.getElementById("data-diff-status"),
  outputDiffOutput: document.getElementById("output-diff-output"),
  outputDiffStatus: document.getElementById("output-diff-status"),
  feedbackBox: document.getElementById("feedback-box"),
  trueAnswerPanel: document.getElementById("true-answer-panel"),
  toggleAnswerBtn: document.getElementById("toggle-answer-btn"),
  runCodeBtn: document.getElementById("run-code-btn"),
  loadAnswerBtn: document.getElementById("load-answer-btn"),
  checkOutputBtn: document.getElementById("check-output-btn"),
  copyDataBtn: document.getElementById("copy-data-btn"),
  copyAnswerBtn: document.getElementById("copy-answer-btn"),
  customJsonInput: document.getElementById("custom-json-input"),
  dataSourceBadge: document.getElementById("data-source-badge")
};

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderHighlightedColumn(container, lines, statusType) {
  if (!lines.length) {
    container.innerHTML = `<span class="diff-line diff-same">(empty)</span>`;
    return;
  }
  container.innerHTML = lines
    .map(
      (line) =>
        `<span class="diff-line ${statusType}">${escapeHtml(line)}</span>`
    )
    .join("");
}

function applyTheme(theme) {
  state.theme = theme === "matrix" ? "matrix" : "brown";
  document.body.classList.remove("theme-brown", "theme-matrix");
  document.body.classList.add(`theme-${state.theme}`);

  if (state.theme === "brown") {
    els.themeIcon.textContent = "🕯️";
    const info = "Dark Brown theme active — Click for Matrix Green";
    els.themeToggleBtn.setAttribute("data-hover-info", info);
    els.themeToggleBtn.setAttribute("title", info);
  } else {
    els.themeIcon.textContent = "✳️";
    const info = "Matrix Green theme active — Click for Dark Brown";
    els.themeToggleBtn.setAttribute("data-hover-info", info);
    els.themeToggleBtn.setAttribute("title", info);
  }
}

function setSidebarMinimized(minimized) {
  state.sidebarMinimized = minimized;
  els.workspace.classList.toggle("sidebar-collapsed", minimized);
  els.rightSidebar.classList.toggle("mini-sidebar", minimized);
  els.toggleSidebarBtn.textContent = minimized ? "SIDEBAR +" : "SIDEBAR −";
  els.toggleSidebarBtn.setAttribute("aria-expanded", String(!minimized));
  els.sidebarCollapseInnerBtn.textContent = minimized ? "+" : "−";
}

function normalizeQuestion(raw, index, lang) {
  return {
    id: raw.id || `${lang.toUpperCase()}-${String(index + 1).padStart(2, "0")}`,
    topic: raw.topic || "General",
    level: raw.level || "Beginner",
    question: raw.question || "No question provided.",
    data: typeof raw.data === "string" ? raw.data : JSON.stringify(raw.data ?? "", null, 2),
    expectedResult:
      typeof raw.expectedResult === "string"
        ? raw.expectedResult
        : JSON.stringify(raw.expectedResult ?? "", null, 2),
    answerCode:
      typeof raw.answerCode === "string"
        ? raw.answerCode
        : JSON.stringify(raw.answerCode ?? "", null, 2)
  };
}

async function loadLanguageData(lang) {
  try {
    const response = await fetch(`./data/${lang}.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const list = Array.isArray(json) ? json : json.practices || [];
    state.itemsByLang[lang] = list.map((item, i) => normalizeQuestion(item, i, lang));
    els.dataSourceBadge.textContent = `JSON: ./data/${lang}.json`;
  } catch (_) {
    state.itemsByLang[lang] = (FALLBACK_DATA[lang] || []).map((item, i) =>
      normalizeQuestion(item, i, lang)
    );
    els.dataSourceBadge.textContent = "MODE: EMBEDDED SEED";
  }
}

function renderSidebar(lang) {
  const labels = {
    sql: "SQL REFERENCES",
    python: "PYTHON REFERENCES",
    js: "JAVASCRIPT REFERENCES"
  };
  els.sidebarTitle.textContent = labels[lang] || "REFERENCES";
  els.topicLinksList.innerHTML = "";

  (TOPIC_DOCS[lang] || []).forEach((item) => {
    const link = document.createElement("a");
    link.className = "topic-link-btn";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = `Open ${item.label} reference in a new tab`;
    link.innerHTML = `<span>${item.label}</span><span class="ext-arrow">[W3/DOC ↗]</span>`;
    els.topicLinksList.appendChild(link);
  });
}

function populateTopicFilter() {
  const items = state.itemsByLang[state.lang] || [];
  const topics = [...new Set(items.map((x) => x.topic))];
  els.topicFilter.innerHTML = `<option value="ALL">All Topics</option>`;
  topics.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    els.topicFilter.appendChild(opt);
  });
}

function applyFilters() {
  const topicVal = els.topicFilter.value;
  const levelVal = els.levelFilter.value;
  const items = state.itemsByLang[state.lang] || [];

  state.filteredItems = items.filter((item) => {
    const topicOk = topicVal === "ALL" || item.topic === topicVal;
    const levelOk = levelVal === "ALL" || item.level === levelVal;
    return topicOk && levelOk;
  });

  state.currentIndex = 0;
  renderCurrentQuestion();
}

function resetComparisonBanner() {
  els.feedbackBox.className = "feedback-box idle-feedback";
  els.feedbackBox.innerHTML =
    'Awaiting comparison. Click <strong>COMPARE RESULT</strong> after running code or entering an answer.';
}

function renderCurrentQuestion() {
  resetComparisonBanner();
  els.trueAnswerPanel.classList.add("hidden");
  els.toggleAnswerBtn.textContent = "REVEAL TRUE CODE";
  state.lastActualOutput = "";
  els.actualOutput.textContent =
    "// Click RUN CODE to execute your code and inspect the result.";
  els.runtimeStatus.textContent = `RUNTIME: ${state.lang.toUpperCase()} READY`;
  els.dataDiffStatus.textContent = "NO CHANGES YET";
  renderHighlightedColumn(
    els.dataBeforeLines,
    ["// Run code to inspect data before execution."],
    "diff-same"
  );
  renderHighlightedColumn(
    els.dataAfterLines,
    ["// Run code to inspect data after execution."],
    "diff-same"
  );
  els.outputDiffStatus.textContent = "IDLE";
  els.outputDiffOutput.textContent =
    "// Run code or compare result to see line-by-line differences.";

  const total = state.filteredItems.length;
  if (total === 0) {
    els.qCounter.textContent = "0 / 0";
    els.qTopic.textContent = "NONE";
    els.qLevel.textContent = "-";
    els.qId.textContent = "#0";
    els.qQuestion.textContent = "No practice items match the current filter.";
    els.qData.textContent = "";
    els.qExpected.textContent = "";
    els.qAnswerCode.textContent = "";
    return;
  }

  const item = state.filteredItems[state.currentIndex];
  els.qCounter.textContent = `${state.currentIndex + 1} / ${total}`;
  els.qTopic.textContent = item.topic;
  els.qLevel.textContent = item.level;
  els.qId.textContent = `#${item.id}`;
  els.qQuestion.textContent = item.question;
  els.qData.textContent = item.data;
  els.qExpected.textContent = item.expectedResult;
  els.qAnswerCode.textContent = item.answerCode;
}

// --- Section Miniaturization ---
document.querySelectorAll(".mini-btn[data-target]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetEl = document.getElementById(btn.dataset.target);
    if (!targetEl) return;
    const isCollapsed = targetEl.classList.toggle("collapsed");
    btn.textContent = isCollapsed ? "+" : "−";
  });
});

// --- Execution / Compilation Engine ---
function formatValue(val) {
  if (val === undefined) return "";
  if (val === null) return "null";
  if (typeof val === "object") return JSON.stringify(val, null, 2);
  return String(val);
}

function runJavaScriptCode(code) {
  const logs = [];
  const customConsole = {
    log: (...args) => logs.push(args.map(formatValue).join(" ")),
    warn: (...args) => logs.push(`[WARN] ${args.map(formatValue).join(" ")}`),
    error: (...args) => logs.push(`[ERR] ${args.map(formatValue).join(" ")}`),
    table: (data) => logs.push(JSON.stringify(data, null, 2))
  };

  const fn = new Function("console", `"use strict";\n${code}`);
  const returnVal = fn(customConsole);
  if (logs.length > 0) return logs.join("\n");
  if (returnVal !== undefined) return formatValue(returnVal);
  return "";
}

async function ensureSqlDb() {
  if (state.sqlDb) return state.sqlDb;
  if (typeof initSqlJs !== "function") {
    throw new Error("sql.js runtime not loaded (check network for SQLite WASM).");
  }
  const SQL = await initSqlJs({
    locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
  });
  state.sqlDb = new SQL.Database();
  return state.sqlDb;
}

function seedSampleSqlTables(db) {
  db.run(`
    DROP TABLE IF EXISTS employees;
    CREATE TABLE employees (id INT, name TEXT, dept TEXT, salary INT);
    INSERT INTO employees VALUES
      (1, 'Neo', 'Ops', 95000),
      (2, 'Trinity', 'Sec', 110000),
      (3, 'Cypher', 'Ops', 62000);

    DROP TABLE IF EXISTS nodes;
    CREATE TABLE nodes (id INT, hostname TEXT, status TEXT, cores INT);
    INSERT INTO nodes VALUES
      (1, 'n1', 'OFFLINE', 2),
      (2, 'n2', 'OFFLINE', 8),
      (3, 'n3', 'ACTIVE', 2);

    DROP TABLE IF EXISTS departments;
    CREATE TABLE departments (id INT, name TEXT);
    INSERT INTO departments VALUES (1, 'Core'), (2, 'Relay');

    DROP TABLE IF EXISTS emp_dept;
    CREATE TABLE emp_dept (id INT, name TEXT, dept_id INT);
    INSERT INTO emp_dept VALUES (1, 'Neo', 1), (2, 'Morpheus', 1), (3, 'Link', 2);

    DROP TABLE IF EXISTS sessions;
    CREATE TABLE sessions (session_id TEXT, user_id TEXT, duration_ms INT);
    INSERT INTO sessions VALUES ('s1', 'u1', 400), ('s2', 'u1', 900), ('s3', 'u2', 500);

    DROP TABLE IF EXISTS users;
    CREATE TABLE users (id INT, username TEXT, status TEXT);
    INSERT INTO users VALUES (4, 'apoc', 'ACTIVE');

    DROP TABLE IF EXISTS operators;
    CREATE TABLE operators (id INT, role TEXT);
    INSERT INTO operators VALUES (1, 'Pilot'), (2, 'Pilot'), (3, 'Engineer');

    DROP TABLE IF EXISTS orders;
    CREATE TABLE orders (id INT, total INT);
    INSERT INTO orders VALUES (1, 100), (2, 200), (3, 300);

    DROP TABLE IF EXISTS daily_rev;
    CREATE TABLE daily_rev (day TEXT, rev INT);
    INSERT INTO daily_rev VALUES ('2026-01-01', 50), ('2026-01-02', 75), ('2026-01-03', 25);
  `);
}

function snapshotSqlTables(db) {
  const tablesRes = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  if (!tablesRes.length) return "";
  const parts = [];
  for (const [tableName] of tablesRes[0].values) {
    const rowsRes = db.exec(`SELECT * FROM "${tableName}";`);
    const rows = rowsRes.length
      ? rowsRes[0].values.map((r) => r.map((v) => (v === null ? "NULL" : String(v))).join(" | "))
      : ["(empty)"];
    parts.push(`[${tableName}]\n${rows.join("\n")}`);
  }
  return parts.join("\n\n");
}

function runSqlCode(code, db) {
  const results = db.exec(code);
  if (!results || results.length === 0) {
    const changes = db.getRowsModified();
    return changes > 0 ? `${changes} row(s) affected` : "Query executed (0 rows returned)";
  }
  const lines = [];
  results.forEach((res) => {
    res.values.forEach((row) => {
      lines.push(row.map((v) => (v === null ? "NULL" : String(v))).join(" | "));
    });
  });
  return lines.join("\n");
}

async function ensurePyodide() {
  if (state.pyodide) return state.pyodide;
  if (typeof loadPyodide !== "function") {
    throw new Error("Pyodide runtime not loaded (check network for Python WASM).");
  }
  els.runtimeStatus.textContent = "RUNTIME: LOADING PYTHON...";
  state.pyodide = await loadPyodide();
  return state.pyodide;
}

async function runPythonCode(code) {
  const py = await ensurePyodide();
  const wrapped = `
import sys, io
_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _buf, _buf
try:
${code.split("\n").map((line) => "    " + line).join("\n")}
finally:
    sys.stdout, sys.stderr = _old_out, _old_err
_buf.getvalue()
`;
  const out = await py.runPythonAsync(wrapped);
  return String(out ?? "").trimEnd();
}

// --- Diff Helpers ---
function buildLineDiff(beforeText, afterText, beforeLabel = "BEFORE", afterLabel = "AFTER") {
  const aLines = String(beforeText ?? "").replace(/\r\n/g, "\n").split("\n");
  const bLines = String(afterText ?? "").replace(/\r\n/g, "\n").split("\n");
  const maxLen = Math.max(aLines.length, bLines.length);
  const diffLines = [];

  for (let i = 0; i < maxLen; i++) {
    const left = aLines[i];
    const right = bLines[i];
    if (left === right) {
      if (left !== undefined && left !== "") {
        diffLines.push(`  ${left}`);
      }
    } else {
      if (left !== undefined) diffLines.push(`- [${beforeLabel}] ${left}`);
      if (right !== undefined) diffLines.push(`+ [${afterLabel}] ${right}`);
    }
  }

  return diffLines.length ? diffLines.join("\n") : "(Identical)";
}

function updateDataChangesPanel(beforeData, afterData, changed) {
  const beforeLines = String(beforeData ?? "").replace(/\r\n/g, "\n").split("\n");
  const afterLines = String(afterData ?? "").replace(/\r\n/g, "\n").split("\n");

  if (!changed || beforeData === afterData) {
    els.dataDiffStatus.textContent = "NO DATA MUTATION";
    renderHighlightedColumn(els.dataBeforeLines, beforeLines, "diff-same");
    renderHighlightedColumn(els.dataAfterLines, afterLines, "diff-same");
    return;
  }

  els.dataDiffStatus.textContent = "DATA CHANGED";

  const beforeSet = new Set(beforeLines.filter((l) => l.trim() !== ""));
  const afterSet = new Set(afterLines.filter((l) => l.trim() !== ""));

  els.dataBeforeLines.innerHTML = beforeLines
    .map((line) => {
      const isHeading = /^\[.*\]$/.test(line.trim());
      const cls = isHeading
        ? "diff-same"
        : line.trim() !== "" && !afterSet.has(line)
          ? "diff-removed"
          : "diff-same";
      return `<span class="diff-line ${cls}">${escapeHtml(line)}</span>`;
    })
    .join("");

  els.dataAfterLines.innerHTML = afterLines
    .map((line) => {
      const isHeading = /^\[.*\]$/.test(line.trim());
      const cls = isHeading
        ? "diff-same"
        : line.trim() !== "" && !beforeSet.has(line)
          ? "diff-added"
          : "diff-same";
      return `<span class="diff-line ${cls}">${escapeHtml(line)}</span>`;
    })
    .join("");
}

function updateOutputDiffPanel(actualText, expectedText) {
  const actualNorm = normalizePlainText(actualText);
  const expectedNorm = normalizePlainText(expectedText);

  if (!actualNorm) {
    els.outputDiffStatus.textContent = "NO OUTPUT";
    els.outputDiffOutput.textContent = "No execution output to diff against expected result.";
    return;
  }

  if (resultsAreEqual(actualText, expectedText)) {
    els.outputDiffStatus.textContent = "IDENTICAL (✓)";
    els.outputDiffOutput.textContent = `✓ Matches expected result:\n${actualNorm}`;
    return;
  }

  els.outputDiffStatus.textContent = "DIFFERENCES FOUND (✗)";
  els.outputDiffOutput.textContent = buildLineDiff(
    expectedNorm,
    actualNorm,
    "EXPECTED",
    "ACTUAL"
  );
}

async function handleRunCode() {
  const code = els.userCodeInput.value;
  if (!code.trim()) {
    els.actualOutput.textContent = "// Enter code above before clicking RUN CODE.";
    return;
  }

  const item = state.filteredItems[state.currentIndex];
  let beforeSnapshot = item ? item.data : "";
  let sqlDbInstance = null;

  els.runtimeStatus.textContent = "RUNTIME: EXECUTING...";
  resetComparisonBanner();

  try {
    if (state.lang === "sql") {
      sqlDbInstance = await ensureSqlDb();
      seedSampleSqlTables(sqlDbInstance);
      beforeSnapshot = snapshotSqlTables(sqlDbInstance);
    }

    let output = "";
    if (state.lang === "js") {
      output = runJavaScriptCode(code);
    } else if (state.lang === "sql") {
      output = runSqlCode(code, sqlDbInstance);
    } else if (state.lang === "python") {
      output = await runPythonCode(code);
    }

    state.lastActualOutput = output;
    els.actualOutput.textContent = output || "(No output printed)";
    els.runtimeStatus.textContent = "RUNTIME: OK";

    let afterSnapshot = beforeSnapshot;
    let dataChanged = false;
    if (state.lang === "sql" && sqlDbInstance) {
      afterSnapshot = snapshotSqlTables(sqlDbInstance);
      dataChanged = afterSnapshot !== beforeSnapshot;
    }

    updateDataChangesPanel(beforeSnapshot, afterSnapshot, dataChanged);
    updateOutputDiffPanel(output, item ? item.expectedResult : "");
  } catch (err) {
    state.lastActualOutput = `ERROR: ${err.message}`;
    els.actualOutput.textContent = state.lastActualOutput;
    els.runtimeStatus.textContent = "RUNTIME: ERROR";
    updateDataChangesPanel(beforeSnapshot, beforeSnapshot, false);
    updateOutputDiffPanel(state.lastActualOutput, item ? item.expectedResult : "");
  }
}

// --- Smart Result Comparison ---
function normalizePlainText(str) {
  return String(str ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter((line) => line.length > 0)
    .join("\n")
    .trim();
}

function canonicalizeIfJson(str) {
  const trimmed = String(str ?? "").trim();
  if (!trimmed) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return JSON.stringify(parsed);
  } catch (_) {
    return null;
  }
}

function resultsAreEqual(candidate, expected) {
  const candJson = canonicalizeIfJson(candidate);
  const expJson = canonicalizeIfJson(expected);
  if (candJson !== null && expJson !== null) {
    return candJson === expJson;
  }
  return normalizePlainText(candidate) === normalizePlainText(expected);
}

function handleCompareResult() {
  const item = state.filteredItems[state.currentIndex];
  if (!item) return;

  const editorVal = els.userCodeInput.value.trim();
  const candidate =
    state.lastActualOutput && (!editorVal || !resultsAreEqual(editorVal, item.expectedResult))
      ? state.lastActualOutput
      : editorVal || state.lastActualOutput;

  updateOutputDiffPanel(candidate, item.expectedResult);

  els.feedbackBox.classList.remove("idle-feedback", "feedback-match", "feedback-diff");
  if (candidate && resultsAreEqual(candidate, item.expectedResult)) {
    els.feedbackBox.classList.add("feedback-match");
    els.feedbackBox.innerHTML =
      '<span class="feedback-icon" aria-hidden="true">✓</span>MATCH: Result matches the expected answer result.';
  } else {
    els.feedbackBox.classList.add("feedback-diff");
    els.feedbackBox.innerHTML =
      '<span class="feedback-icon" aria-hidden="true">✗</span>NO MATCH yet. Run your code (RUN CODE) to see ACTUAL EXECUTION OUTPUT, or compare against EXPECTED ANSWER RESULT.';
  }
}

async function selectLanguage(lang) {
  state.lang = lang;
  els.tabs.forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  renderSidebar(lang);
  if (!state.itemsByLang[lang].length) {
    await loadLanguageData(lang);
  } else {
    els.dataSourceBadge.textContent = `JSON: ./data/${lang}.json`;
  }
  populateTopicFilter();
  els.levelFilter.value = "ALL";
  applyFilters();
}

function copyText(text, buttonEl) {
  navigator.clipboard?.writeText(text).then(() => {
    const prev = buttonEl.textContent;
    buttonEl.textContent = "COPIED";
    setTimeout(() => {
      buttonEl.textContent = prev;
    }, 1000);
  });
}

// Event Listeners
els.themeToggleBtn.addEventListener("click", () => {
  applyTheme(state.theme === "brown" ? "matrix" : "brown");
});

els.toggleSidebarBtn.addEventListener("click", () => {
  setSidebarMinimized(!state.sidebarMinimized);
});

els.sidebarCollapseInnerBtn.addEventListener("click", () => {
  setSidebarMinimized(!state.sidebarMinimized);
});

els.tabs.forEach((btn) => {
  btn.addEventListener("click", () => selectLanguage(btn.dataset.lang));
});

els.topicFilter.addEventListener("change", applyFilters);
els.levelFilter.addEventListener("change", applyFilters);

els.prevBtn.addEventListener("click", () => {
  if (!state.filteredItems.length) return;
  state.currentIndex =
    (state.currentIndex - 1 + state.filteredItems.length) % state.filteredItems.length;
  renderCurrentQuestion();
});

els.nextBtn.addEventListener("click", () => {
  if (!state.filteredItems.length) return;
  state.currentIndex = (state.currentIndex + 1) % state.filteredItems.length;
  renderCurrentQuestion();
});

els.randomBtn.addEventListener("click", () => {
  const total = state.filteredItems.length;
  if (total === 0) return;
  if (total === 1) {
    state.currentIndex = 0;
  } else {
    let nextIdx = Math.floor(Math.random() * total);
    if (nextIdx === state.currentIndex) {
      nextIdx = (nextIdx + 1) % total;
    }
    state.currentIndex = nextIdx;
  }
  renderCurrentQuestion();
});

els.toggleAnswerBtn.addEventListener("click", () => {
  const isHidden = els.trueAnswerPanel.classList.toggle("hidden");
  els.toggleAnswerBtn.textContent = isHidden ? "REVEAL TRUE CODE" : "HIDE TRUE CODE";
});

els.loadAnswerBtn.addEventListener("click", () => {
  const item = state.filteredItems[state.currentIndex];
  if (!item) return;
  els.userCodeInput.value = item.answerCode;
});

els.runCodeBtn.addEventListener("click", handleRunCode);
els.checkOutputBtn.addEventListener("click", handleCompareResult);

els.copyDataBtn.addEventListener("click", () => copyText(els.qData.textContent, els.copyDataBtn));
els.copyAnswerBtn.addEventListener("click", () =>
  copyText(els.qAnswerCode.textContent, els.copyAnswerBtn)
);

els.customJsonInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed.practices || [];
    state.itemsByLang[state.lang] = list.map((item, i) =>
      normalizeQuestion(item, i, state.lang)
    );
    els.dataSourceBadge.textContent = `CUSTOM: ${file.name}`;
    populateTopicFilter();
    applyFilters();
  } catch (err) {
    alert(`Invalid JSON file: ${err.message}`);
  } finally {
    e.target.value = "";
  }
});

// Boot
(async function init() {
  applyTheme("brown");
  await selectLanguage("sql");
})();