/**
 * ГОСЫ Exam App — Main Application Logic
 * Obsidian markdown → HTML with KaTeX math, wiki-links, highlights
 * Modes: Preparation (sidebar + content) / Exam (timer + 2 random questions)
 * Features: search, progress tracking (localStorage), dark/light theme
 */

// ─── State ────────────────────────────────────────────
const STATE = {
  questions: EXAM_DATA || [],
  mode: 'prep',         // 'prep' | 'exam'
  currentId: null,
  answerVisible: true,
  examTimer: null,
  examSeconds: 0,
  examQuestions: [],
  theme: localStorage.getItem('gosy-theme') || 'light',
  viewed: JSON.parse(localStorage.getItem('gosy-viewed') || '{}')
};

// ─── DOM refs ─────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const DOM = {
  sidebarToggle: $('#sidebarToggle'),
  sidebar: $('#sidebar'),
  questionNav: $('#questionNav'),
  searchInput: $('#searchInput'),
  content: $('#content'),
  welcomeScreen: $('#welcomeScreen'),
  questionDetail: $('#questionDetail'),
  questionBody: $('#questionBody'),
  backBtn: $('#backBtn'),
  examMode: $('#examMode'),
  examTimer: $('#examTimer'),
  examQuestions: $('#examQuestions'),
  examResults: $('#examResults'),
  finishExam: $('#finishExam'),
  cancelExam: $('#cancelExam'),
  themeToggle: $('#themeToggle'),
  progressBar: $('#progressBar'),
  progressText: $('#progressText'),
  questionCount: $('#questionCount'),
  modePrep: $('#modePrep'),
  modeExam: $('#modeExam'),
  statTotal: $('#statTotal'),
  statViewed: $('#statViewed'),
  statProgress: $('#statProgress'),
};

// ─── Init ─────────────────────────────────────────────
function init() {
  if (!STATE.questions.length) {
    DOM.questionNav.innerHTML = '<div class="no-results">Нет данных. Запустите build.js для генерации.</div>';
    return;
  }
  applyTheme();
  buildSidebar();
  updateProgress();
  bindEvents();
  DOM.questionCount.textContent = STATE.questions.length + ' вопросов';
  DOM.statTotal.textContent = STATE.questions.length;
}

// ─── Theme ────────────────────────────────────────────
function applyTheme() {
  if (STATE.theme === 'dark') {
    document.body.classList.add('dark');
    DOM.themeToggle.textContent = '☀️ Светлая тема';
  } else {
    document.body.classList.remove('dark');
    DOM.themeToggle.textContent = '🌙 Тёмная тема';
  }
}

function toggleTheme() {
  STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('gosy-theme', STATE.theme);
  applyTheme();
}

// ─── Sidebar ──────────────────────────────────────────
function buildSidebar(filter = '') {
  const grouped = groupByDiscipline(STATE.questions, filter);
  DOM.questionNav.innerHTML = '';

  if (Object.keys(grouped).length === 0) {
    DOM.questionNav.innerHTML = '<div class="no-results">Ничего не найдено</div>';
    return;
  }

  for (const [discipline, questions] of Object.entries(grouped)) {
    const group = document.createElement('div');
    group.className = 'discipline-group';

    const header = document.createElement('div');
    header.className = 'discipline-header';
    header.innerHTML = `<span class="arrow">▼</span> ${escapeHTML(discipline)} (${questions.length})`;
    header.addEventListener('click', () => header.classList.toggle('collapsed'));
    group.appendChild(header);

    for (const q of questions) {
      const item = document.createElement('div');
      item.className = 'question-item' + (STATE.currentId === q.id ? ' active' : '') + (STATE.viewed[q.id] ? ' viewed' : '');
      item.innerHTML = `
        <span class="q-num">${q.id}</span>
        <span class="q-check">✓</span>
        <span class="q-title">${escapeHTML(q.title)}</span>
      `;
      item.addEventListener('click', () => selectQuestion(q.id));
      group.appendChild(item);
    }

    DOM.questionNav.appendChild(group);
  }
}

function groupByDiscipline(questions, filter) {
  const grouped = {};
  const lowerFilter = filter.toLowerCase();

  for (const q of questions) {
    if (filter && !q.title.toLowerCase().includes(lowerFilter) && !q.discipline.toLowerCase().includes(lowerFilter)) {
      continue;
    }
    const disc = q.discipline || 'Без категории';
    if (!grouped[disc]) grouped[disc] = [];
    grouped[disc].push(q);
  }
  return grouped;
}

// ─── Question Selection ───────────────────────────────
function selectQuestion(id) {
  STATE.currentId = id;
  STATE.answerVisible = true;

  const q = STATE.questions.find(x => x.id === id);
  if (!q) return;

  // Mark as viewed
  STATE.viewed[id] = true;
  saveViewed();

  showQuestionDetail(q);
  buildSidebar(DOM.searchInput.value);
  updateProgress();

  // Mobile: close sidebar
  DOM.sidebar.classList.remove('open');
}

function showQuestionDetail(q) {
  DOM.welcomeScreen.classList.add('hidden');
  DOM.examMode.classList.add('hidden');
  DOM.questionDetail.classList.remove('hidden');

  const html = renderObsidianMD(q.content);

  // Split into question + answer parts (answer starts at first ## heading or ---)
  const parts = splitQuestionAnswer(html);
  const disciplineHTML = q.discipline ? `<span class="discipline-tag">${escapeHTML(q.discipline)}</span>` : '';

  if (parts.answer) {
    DOM.questionBody.innerHTML = `
      ${disciplineHTML}
      <div class="question-part">${parts.question}</div>
      <div class="answer-toggle-wrap">
        <button class="btn-toggle-answer" id="toggleAnswer">🙈 Скрыть ответ</button>
      </div>
      <div class="answer-part" id="answerPart">${parts.answer}</div>
    `;
    document.getElementById('toggleAnswer').addEventListener('click', toggleAnswer);
  } else {
    DOM.questionBody.innerHTML = `${disciplineHTML}${parts.question}`;
  }

  // Highlight code blocks
  highlightCode(DOM.questionBody);

  DOM.content.scrollTop = 0;
}

function splitQuestionAnswer(html) {
  // Answer starts at first <h2> or <hr>
  const h2Match = html.match(/<h2\b/);
  const hrMatch = html.match(/<hr\b/);

  let splitIdx = -1;

  if (h2Match && hrMatch) {
    splitIdx = Math.min(h2Match.index, hrMatch.index);
  } else if (h2Match) {
    splitIdx = h2Match.index;
  } else if (hrMatch) {
    splitIdx = hrMatch.index;
  }

  if (splitIdx > 0) {
    return {
      question: html.substring(0, splitIdx),
      answer: html.substring(splitIdx)
    };
  }
  return { question: html, answer: null };
}

function toggleAnswer() {
  STATE.answerVisible = !STATE.answerVisible;
  const answerPart = document.getElementById('answerPart');
  const btn = document.getElementById('toggleAnswer');

  if (STATE.answerVisible) {
    answerPart.classList.remove('answer-hidden');
    btn.textContent = '🙈 Скрыть ответ';
  } else {
    answerPart.classList.add('answer-hidden');
    btn.textContent = '👁 Показать ответ';
  }
}

// ─── Obsidian Markdown → HTML ─────────────────────────
function renderObsidianMD(md) {
  if (!md) return '';

  // 1. Protect math blocks ($$...$$) — replace with unique markers
  const mathBlocks = [];
  let text = md.replace(/\$\$([\s\S]*?)\$\$/g, (_, formula) => {
    mathBlocks.push({ type: 'block', formula: formula.trim() });
    return `\uE000MB${mathBlocks.length - 1}\uE000`;
  });

  // 2. Protect inline math ($...$)
  const mathInlines = [];
  text = text.replace(/\$(.+?)\$/g, (_, formula) => {
    mathInlines.push({ type: 'inline', formula: formula.trim() });
    return `\uE000MI${mathInlines.length - 1}\uE000`;
  });

  // 3. Convert wiki links [[text]] → plain text
  text = text.replace(/\[\[([^\]]+)\]\]/g, '$1');

  // 4. Convert ==highlight== → <mark>
  text = text.replace(/==([^=]+)==/g, '<mark>$1</mark>');

  // 5. Parse with marked
  let html;
  try {
    html = marked.parse(text, { breaks: false, gfm: true });
  } catch (e) {
    console.error('marked.parse error:', e);
    html = '<p>Ошибка парсинга</p>';
  }

  if (!html) return '<p>Пустой ответ</p>';

  // 6. Restore math blocks
  html = html.replace(/\uE000MB(\d+)\uE000/g, (_, i) => {
    const m = mathBlocks[parseInt(i)];
    if (!m) return '';
    try {
      return katex.renderToString(m.formula, { displayMode: true, throwOnError: false });
    } catch (e) {
      return `<code class="math-error">${escapeHTML(m.formula)}</code>`;
    }
  });

  // 7. Restore inline math
  html = html.replace(/\uE000MI(\d+)\uE000/g, (_, i) => {
    const m = mathInlines[parseInt(i)];
    if (!m) return '';
    try {
      return katex.renderToString(m.formula, { displayMode: false, throwOnError: false });
    } catch (e) {
      return `<code class="math-error">${escapeHTML(m.formula)}</code>`;
    }
  });

  return html;
}

function highlightCode(el) {
  el.querySelectorAll('pre code').forEach(block => {
    hljs.highlightElement(block);
  });
}

// ─── Exam Mode ────────────────────────────────────────
function startExam() {
  // Pick 2 random questions
  const shuffled = [...STATE.questions].sort(() => Math.random() - 0.5);
  STATE.examQuestions = shuffled.slice(0, 2);
  STATE.mode = 'exam';
  STATE.examSeconds = 30 * 60; // 30 minutes default
  STATE.currentId = null;

  DOM.welcomeScreen.classList.add('hidden');
  DOM.questionDetail.classList.add('hidden');
  DOM.examMode.classList.remove('hidden');
  DOM.examResults.classList.add('hidden');

  DOM.modePrep.classList.remove('active');
  DOM.modeExam.classList.add('active');

  renderExamQuestions();
  startTimer();
  DOM.content.scrollTop = 0;
}

function renderExamQuestions() {
  DOM.examQuestions.innerHTML = STATE.examQuestions.map((q, i) => {
    const rawQuestion = q.question || extractQuestionOnly(q.content);
    const questionOnlyHTML = rawQuestion ? renderObsidianMD(rawQuestion) : '';
    return `
      <div class="exam-question-card">
        <div class="exam-q-num">Вопрос ${i + 1}</div>
        <div class="exam-q-title">${escapeHTML(q.title)}</div>
        ${questionOnlyHTML ? `<div class="exam-q-text">${questionOnlyHTML}</div>` : ''}
      </div>
    `;
  }).join('');


}

function extractQuestionOnly(content) {
  // Get content before first ## or ---, skipping title/discipline lines
  const lines = content.split('\n');
  const result = [];
  let pastHeader = false;
  for (const line of lines) {
    const isHeader = line.startsWith('# ') || line.startsWith('**Дисциплина');
    if (!pastHeader && isHeader) { pastHeader = true; continue; }
    if (!pastHeader) continue;
    if (isHeader) continue;
    if (line.startsWith('## ') || line.startsWith('---')) break;
    result.push(line);
  }
  return result.join('\n').trim();
}

function startTimer() {
  clearInterval(STATE.examTimer);
  updateTimerDisplay();

  STATE.examTimer = setInterval(() => {
    STATE.examSeconds--;
    updateTimerDisplay();

    if (STATE.examSeconds <= 0) {
      finishExam();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const mins = Math.floor(STATE.examSeconds / 60);
  const secs = STATE.examSeconds % 60;
  DOM.examTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  DOM.examTimer.classList.remove('warning', 'danger');
  if (STATE.examSeconds <= 60) DOM.examTimer.classList.add('danger');
  else if (STATE.examSeconds <= 300) DOM.examTimer.classList.add('warning');
}

function finishExam() {
  clearInterval(STATE.examTimer);

  // Mark exam questions as viewed
  STATE.examQuestions.forEach(q => { STATE.viewed[q.id] = true; });
  saveViewed();
  updateProgress();

  // Show answers
  DOM.examResults.classList.remove('hidden');
  DOM.examResults.innerHTML = `
    <h2>📋 Ответы для сверки</h2>
    ${STATE.examQuestions.map((q, i) => {
      const fullHTML = renderObsidianMD(q.content);
      return `
        <div class="exam-question-card">
          <div class="exam-q-num">Вопрос ${i + 1} — ответ</div>
          <div class="exam-q-title">${escapeHTML(q.title)}</div>
          <div>${fullHTML}</div>
        </div>
      `;
    }).join('')}
  `;

  highlightCode(DOM.examResults);

  DOM.examQuestions.classList.add('hidden');
  DOM.finishExam.classList.add('hidden');
  DOM.content.scrollTop = 0;
}

function cancelExam() {
  clearInterval(STATE.examTimer);
  STATE.mode = 'prep';
  STATE.examQuestions = [];

  DOM.examMode.classList.add('hidden');
  DOM.welcomeScreen.classList.remove('hidden');
  DOM.modePrep.classList.add('active');
  DOM.modeExam.classList.remove('active');
}

// ─── Progress Tracking ────────────────────────────────
function saveViewed() {
  localStorage.setItem('gosy-viewed', JSON.stringify(STATE.viewed));
}

function updateProgress() {
  const total = STATE.questions.length;
  const viewed = Object.keys(STATE.viewed).length;
  const pct = total > 0 ? Math.round((viewed / total) * 100) : 0;

  DOM.progressBar.style.width = pct + '%';
  DOM.progressText.textContent = `Прогресс: ${viewed}/${total}`;
  DOM.statViewed.textContent = viewed;
  DOM.statProgress.textContent = pct + '%';
}

// ─── Search ───────────────────────────────────────────
function onSearch(e) {
  buildSidebar(e.target.value);
}

// ─── Event Bindings ───────────────────────────────────
function bindEvents() {
  DOM.themeToggle.addEventListener('click', toggleTheme);
  DOM.searchInput.addEventListener('input', onSearch);
  DOM.backBtn.addEventListener('click', () => {
    DOM.questionDetail.classList.add('hidden');
    DOM.welcomeScreen.classList.remove('hidden');
    STATE.currentId = null;
    buildSidebar(DOM.searchInput.value);
  });

  // Mode buttons
  DOM.modePrep.addEventListener('click', () => {
    if (STATE.mode === 'exam') cancelExam();
    DOM.modePrep.classList.add('active');
    DOM.modeExam.classList.remove('active');
  });

  DOM.modeExam.addEventListener('click', () => {
    if (STATE.mode === 'exam') return;
    startExam();
  });

  // Sidebar toggle (mobile)
  DOM.sidebarToggle.addEventListener('click', () => {
    DOM.sidebar.classList.toggle('open');
  });

  // Close sidebar on content click (mobile)
  DOM.content.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      DOM.sidebar.classList.remove('open');
    }
  });

  // Exam controls
  DOM.finishExam.addEventListener('click', finishExam);
  DOM.cancelExam.addEventListener('click', cancelExam);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'f') {
      e.preventDefault();
      DOM.searchInput.focus();
    }
    if (e.key === 'Escape' && STATE.mode === 'exam') {
      cancelExam();
    }
  });
}

// ─── Utilities ────────────────────────────────────────
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ─── Start ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);
