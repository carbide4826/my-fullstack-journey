const CHAPTERS = [
  { id: '00', name: '学习方法论', tasks: ['学习仪表盘', '学习契约'] },
  { id: '01', name: 'Python 从零到源码', tasks: ['pyspider-cli 异步爬虫', 'PyPI 发布'] },
  { id: '02', name: 'JavaScript 从零到源码', tasks: ['mini-lodash', '在线代码沙盒'] },
  { id: '03', name: 'HTML/CSS 现代 Web', tasks: ['还原 Linear', '还原 Stripe', '还原 Apple'] },
  { id: '04', name: 'React 从使用到源码', tasks: ['在线协作白板', '手写 mini-react'] },
  { id: '05', name: '后端 FastAPI + Node', tasks: ['RealWorld Conduit', '实时聊天'] },
  { id: '06', name: '数据库与工程化', tasks: ['mini-twitter 高并发社区'] },
  { id: '07', name: 'AI 基础 Prompt + LLM', tasks: ['AskMyDocs 文档问答', '从零实现 GPT'] },
  { id: '08', name: 'AI Agent 框架与源码', tasks: ['mini-agent-sdk', '自建 MCP Server'] },
  { id: '09', name: '毕业项目', tasks: ['能上线的产品'] },
];

const STORAGE_KEY = 'fullstack-ai-agent-progress';
const chaptersEl = document.querySelector('.chapters');

const progress = loadProgress();
const openChapters = new Set();

function isOpen(chapterId) {
  return openChapters.has(chapterId);
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function getDone(chapterId) {
  return progress[chapterId] || [];
}

function render() {
  chaptersEl.innerHTML = CHAPTERS.map(
    (chapter) => `
  <article class="chapter-card" data-chapter="${chapter.id}">
    <div class="chapter-card__header">
      <span class="chapter-card__id">${chapter.id}</span>
      <h2 class="chapter-card__name">${chapter.name}</h2>
    </div>
    <div class="chapter-card__progress">
      <div class="progress">
        <div class="progress__bar" style="width: ${getPercent(chapter)}%"></div>
      </div>
      <span class="progress__text">${getPercent(chapter)}%</span>
    </div>
    <details class="chapter-card__tasks" ${isOpen(chapter.id) ? 'open' : ''}>
      <summary class="chapter-card__summary">任务清单 (${getDone(chapter.id).length}/${chapter.tasks.length})</summary>
      <ul class="task-list">
        ${chapter.tasks
          .map(
            (task, i) => `
          <li class="task">
            <label>
              <input type="checkbox" data-chapter="${chapter.id}" data-index="${i}" ${
                getDone(chapter.id).includes(i) ? 'checked' : ''
              } />
              <span>${task}</span>
            </label>
          </li>`
          )
          .join('')}
      </ul>
    </details>
  </article>
`
  ).join('');
}

function getPercent(chapter) {
  const total = chapter.tasks.length;
  if (!total) return 0;
  return Math.round((getDone(chapter.id).length / total) * 100);
}

chaptersEl.addEventListener('toggle', (e) => {
  const details = e.target.closest('details.chapter-card__tasks');
  if (!details) return;

  const chapterId = details.closest('.chapter-card').dataset.chapter;
  if (details.open) {
    openChapters.add(chapterId);
  } else {
    openChapters.delete(chapterId);
  }
}, true);

chaptersEl.addEventListener('change', (e) => {
  const input = e.target.closest('input[type="checkbox"]');
  if (!input) return;

  const chapterId = input.dataset.chapter;
  const index = Number(input.dataset.index);
  const done = new Set(getDone(chapterId));

  if (input.checked) {
    done.add(index);
  } else {
    done.delete(index);
  }

  progress[chapterId] = [...done].sort((a, b) => a - b);
  saveProgress();
  render();
});

render();
