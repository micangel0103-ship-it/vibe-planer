const STORAGE_KEY = 'summerStudyPlannerData';

const defaultData = {
  dailyGoal: '',
  memos: [],
  codeNotes: [],
  markdownNotes: [],
  gallery: [],
  pomodoro: {
    completedCount: 0
  }
};

let appData = loadData();
let timer = {
  intervalId: null,
  mode: 'focus',
  remainingSeconds: 25 * 60,
  isRunning: false,
  focusSessionsInCycle: 0
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultData, ...JSON.parse(saved) } : structuredClone(defaultData);
  } catch (error) {
    console.error('저장 데이터를 불러오지 못했습니다.', error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }).format(date);
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 1800);
}

function escapeHTML(text = '') {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderTodayDate() {
  $('#todayDate').textContent = formatDate();
}

function getTimerMinutesByMode(mode) {
  const focus = Number($('#focusMinutes').value) || 25;
  const shortBreak = Number($('#shortBreakMinutes').value) || 5;
  const longBreak = Number($('#longBreakMinutes').value) || 15;

  if (mode === 'focus') return focus;
  if (mode === 'shortBreak') return shortBreak;
  return longBreak;
}

function getModeLabel(mode) {
  if (mode === 'focus') return '집중 시간';
  if (mode === 'shortBreak') return '짧은 휴식';
  return '긴 휴식';
}

function setTimerMode(mode) {
  timer.mode = mode;
  timer.remainingSeconds = getTimerMinutesByMode(mode) * 60;
  timer.isRunning = false;
  clearInterval(timer.intervalId);
  timer.intervalId = null;
  renderTimer();
}

function renderTimer() {
  const minutes = Math.floor(timer.remainingSeconds / 60).toString().padStart(2, '0');
  const seconds = (timer.remainingSeconds % 60).toString().padStart(2, '0');
  $('#timerDisplay').textContent = `${minutes}:${seconds}`;
  $('#timerMode').textContent = `현재 모드: ${getModeLabel(timer.mode)}`;
  $('#pomodoroCount').textContent = `완료한 포모도로: ${appData.pomodoro.completedCount}회`;
}

function startTimer() {
  if (timer.isRunning) return;

  timer.isRunning = true;
  timer.intervalId = setInterval(() => {
    timer.remainingSeconds -= 1;
    renderTimer();

    if (timer.remainingSeconds <= 0) {
      completeTimerMode();
    }
  }, 1000);
}

function pauseTimer() {
  timer.isRunning = false;
  clearInterval(timer.intervalId);
  timer.intervalId = null;
}

function resetTimer() {
  pauseTimer();
  timer.remainingSeconds = getTimerMinutesByMode(timer.mode) * 60;
  renderTimer();
}

function completeTimerMode() {
  pauseTimer();

  if (timer.mode === 'focus') {
    appData.pomodoro.completedCount += 1;
    timer.focusSessionsInCycle += 1;
    saveData();

    const nextMode = timer.focusSessionsInCycle % 4 === 0 ? 'longBreak' : 'shortBreak';
    setTimerMode(nextMode);
    showToast(nextMode === 'longBreak' ? '집중 완료! 긴 휴식 시간입니다.' : '집중 완료! 짧은 휴식 시간입니다.');
    return;
  }

  setTimerMode('focus');
  showToast('휴식 완료! 다시 집중해볼까요?');
}

function saveGoal() {
  appData.dailyGoal = $('#dailyGoal').value.trim();
  saveData();
  showToast('오늘의 학습 목표를 저장했습니다.');
}

function renderGoal() {
  $('#dailyGoal').value = appData.dailyGoal || '';
}

function addMemo() {
  const title = $('#memoTitle').value.trim();
  const content = $('#memoContent').value.trim();

  if (!title || !content) {
    showToast('메모 제목과 내용을 모두 입력해주세요.');
    return;
  }

  appData.memos.unshift({
    id: createId(),
    title,
    content,
    createdAt: formatDate()
  });

  $('#memoTitle').value = '';
  $('#memoContent').value = '';
  saveData();
  renderMemos();
  showToast('메모를 저장했습니다.');
}

function renderMemos() {
  const list = $('#memoList');
  list.innerHTML = '';

  if (appData.memos.length === 0) {
    list.innerHTML = '<p class="hint">아직 저장된 메모가 없습니다.</p>';
    return;
  }

  appData.memos.forEach((memo) => {
    list.insertAdjacentHTML('beforeend', `
      <article class="saved-item">
        <div class="saved-item-header">
          <div>
            <h3>${escapeHTML(memo.title)}</h3>
            <p class="meta">${escapeHTML(memo.createdAt)}</p>
          </div>
          <button class="danger-btn" onclick="deleteMemo('${memo.id}')">삭제</button>
        </div>
        <p>${escapeHTML(memo.content).replaceAll('\n', '<br>')}</p>
      </article>
    `);
  });
}

function deleteMemo(id) {
  appData.memos = appData.memos.filter((memo) => memo.id !== id);
  saveData();
  renderMemos();
  showToast('메모를 삭제했습니다.');
}

function addCodeNote() {
  const title = $('#codeTitle').value.trim();
  const language = $('#codeLanguage').value;
  const code = $('#codeContent').value.trim();

  if (!title || !code) {
    showToast('코드 제목과 내용을 모두 입력해주세요.');
    return;
  }

  appData.codeNotes.unshift({
    id: createId(),
    title,
    language,
    code,
    createdAt: formatDate()
  });

  $('#codeTitle').value = '';
  $('#codeContent').value = '';
  saveData();
  renderCodeNotes();
  showToast('코드 노트를 저장했습니다.');
}

function renderCodeNotes() {
  const list = $('#codeList');
  list.innerHTML = '';

  if (appData.codeNotes.length === 0) {
    list.innerHTML = '<p class="hint">아직 저장된 코드 노트가 없습니다.</p>';
    return;
  }

  appData.codeNotes.forEach((note) => {
    list.insertAdjacentHTML('beforeend', `
      <article class="saved-item">
        <div class="saved-item-header">
          <div>
            <h3>${escapeHTML(note.title)}</h3>
            <p class="meta">${escapeHTML(note.language)} · ${escapeHTML(note.createdAt)}</p>
          </div>
          <div class="item-actions">
            <button onclick="copyCode('${note.id}')">복사</button>
            <button class="danger-btn" onclick="deleteCodeNote('${note.id}')">삭제</button>
          </div>
        </div>
        <pre class="saved-code"><code>${escapeHTML(note.code)}</code></pre>
      </article>
    `);
  });
}

function copyCode(id) {
  const note = appData.codeNotes.find((item) => item.id === id);
  if (!note) return;

  navigator.clipboard.writeText(note.code)
    .then(() => showToast('코드를 복사했습니다.'))
    .catch(() => showToast('복사에 실패했습니다.'));
}

function deleteCodeNote(id) {
  appData.codeNotes = appData.codeNotes.filter((note) => note.id !== id);
  saveData();
  renderCodeNotes();
  showToast('코드 노트를 삭제했습니다.');
}

function convertMarkdownToHTML(markdown = '') {
  const escaped = escapeHTML(markdown);
  const lines = escaped.split('\n');
  let html = '';
  let inList = false;
  let inCodeBlock = false;
  let codeBuffer = [];

  const closeList = () => {
    if (inList) {
      html += '</ul>';
      inList = false;
    }
  };

  lines.forEach((line) => {
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        html += `<pre><code>${codeBuffer.join('\n')}</code></pre>`;
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        closeList();
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      return;
    }

    if (line.startsWith('### ')) {
      closeList();
      html += `<h3>${formatInlineMarkdown(line.slice(4))}</h3>`;
    } else if (line.startsWith('## ')) {
      closeList();
      html += `<h2>${formatInlineMarkdown(line.slice(3))}</h2>`;
    } else if (line.startsWith('# ')) {
      closeList();
      html += `<h1>${formatInlineMarkdown(line.slice(2))}</h1>`;
    } else if (line.startsWith('- ')) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${formatInlineMarkdown(line.slice(2))}</li>`;
    } else if (line.trim() === '') {
      closeList();
      html += '<br>';
    } else {
      closeList();
      html += `<p>${formatInlineMarkdown(line)}</p>`;
    }
  });

  closeList();

  if (inCodeBlock && codeBuffer.length > 0) {
    html += `<pre><code>${codeBuffer.join('\n')}</code></pre>`;
  }

  return html;
}

function formatInlineMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderMarkdownPreview() {
  $('#markdownPreview').innerHTML = convertMarkdownToHTML($('#markdownContent').value);
}

function addMarkdownNote() {
  const title = $('#markdownTitle').value.trim();
  const markdown = $('#markdownContent').value.trim();

  if (!title || !markdown) {
    showToast('마크다운 제목과 내용을 모두 입력해주세요.');
    return;
  }

  appData.markdownNotes.unshift({
    id: createId(),
    title,
    markdown,
    createdAt: formatDate()
  });

  $('#markdownTitle').value = '';
  $('#markdownContent').value = '';
  renderMarkdownPreview();
  saveData();
  renderMarkdownNotes();
  showToast('마크다운 노트를 저장했습니다.');
}

function renderMarkdownNotes() {
  const list = $('#markdownList');
  list.innerHTML = '';

  if (appData.markdownNotes.length === 0) {
    list.innerHTML = '<p class="hint">아직 저장된 마크다운 노트가 없습니다.</p>';
    return;
  }

  appData.markdownNotes.forEach((note) => {
    list.insertAdjacentHTML('beforeend', `
      <article class="saved-item">
        <div class="saved-item-header">
          <div>
            <h3>${escapeHTML(note.title)}</h3>
            <p class="meta">${escapeHTML(note.createdAt)}</p>
          </div>
          <button class="danger-btn" onclick="deleteMarkdownNote('${note.id}')">삭제</button>
        </div>
        <div class="markdown-preview">${convertMarkdownToHTML(note.markdown)}</div>
      </article>
    `);
  });
}

function deleteMarkdownNote(id) {
  appData.markdownNotes = appData.markdownNotes.filter((note) => note.id !== id);
  saveData();
  renderMarkdownNotes();
  showToast('마크다운 노트를 삭제했습니다.');
}

function addImage() {
  const title = $('#imageTitle').value.trim();
  const file = $('#imageInput').files[0];

  if (!title || !file) {
    showToast('이미지 제목과 파일을 모두 선택해주세요.');
    return;
  }

  if (!file.type.startsWith('image/')) {
    showToast('이미지 파일만 첨부할 수 있습니다.');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    appData.gallery.unshift({
      id: createId(),
      title,
      imageData: reader.result,
      createdAt: formatDate()
    });

    $('#imageTitle').value = '';
    $('#imageInput').value = '';
    saveData();
    renderGallery();
    showToast('이미지를 추가했습니다.');
  };
  reader.readAsDataURL(file);
}

function renderGallery() {
  const list = $('#galleryList');
  list.innerHTML = '';

  if (appData.gallery.length === 0) {
    list.innerHTML = '<p class="hint">아직 추가된 이미지가 없습니다.</p>';
    return;
  }

  appData.gallery.forEach((image) => {
    list.insertAdjacentHTML('beforeend', `
      <article class="gallery-item">
        <img src="${image.imageData}" alt="${escapeHTML(image.title)}" />
        <div class="gallery-info">
          <h3>${escapeHTML(image.title)}</h3>
          <p class="meta">${escapeHTML(image.createdAt)}</p>
          <button class="danger-btn full-width" onclick="deleteImage('${image.id}')">삭제</button>
        </div>
      </article>
    `);
  });
}

function deleteImage(id) {
  appData.gallery = appData.gallery.filter((image) => image.id !== id);
  saveData();
  renderGallery();
  showToast('이미지를 삭제했습니다.');
}

function setupTabs() {
  $$('.tab-btn').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.tab-btn').forEach((btn) => btn.classList.remove('active'));
      $$('.tab-panel').forEach((panel) => panel.classList.remove('active'));

      button.classList.add('active');
      $(`#${button.dataset.tab}`).classList.add('active');
    });
  });
}

function setupEvents() {
  $('#startTimerBtn').addEventListener('click', startTimer);
  $('#pauseTimerBtn').addEventListener('click', pauseTimer);
  $('#resetTimerBtn').addEventListener('click', resetTimer);
  $('#saveGoalBtn').addEventListener('click', saveGoal);
  $('#addMemoBtn').addEventListener('click', addMemo);
  $('#addCodeBtn').addEventListener('click', addCodeNote);
  $('#addMarkdownBtn').addEventListener('click', addMarkdownNote);
  $('#addImageBtn').addEventListener('click', addImage);
  $('#markdownContent').addEventListener('input', renderMarkdownPreview);

  ['#focusMinutes', '#shortBreakMinutes', '#longBreakMinutes'].forEach((selector) => {
    $(selector).addEventListener('change', () => {
      if (!timer.isRunning) resetTimer();
    });
  });
}

function init() {
  renderTodayDate();
  renderGoal();
  setupTabs();
  setupEvents();
  setTimerMode('focus');
  renderMemos();
  renderCodeNotes();
  renderMarkdownNotes();
  renderGallery();
  renderMarkdownPreview();
}

init();
