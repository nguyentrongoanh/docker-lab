const main = document.querySelector('#main');
const outline = document.querySelector('#outline');
const outlineDetails = document.querySelector('#outlineDetails');
const notesDialog = document.querySelector('#notesDialog');
const notes = document.querySelector('#courseNotes');
const day = Number(new URLSearchParams(location.search).get('day'));
const lesson = lessons.find(item => item.d === day);

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem('dockerLabDone') ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter(id => lessons.some(item => item.d === id)) : []);
  } catch {
    return new Set();
  }
}

const complete = readProgress();
const lessonUrl = id => `?day=${id}`;
const pad = id => String(id).padStart(2, '0');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineMarkup(text) {
  const safe = escapeHtml(text);
  return safe
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function paragraphs(items) {
  if (!items) return '';
  const list = Array.isArray(items) ? items : [items];
  return list.map(text => `<p>${inlineMarkup(text)}</p>`).join('');
}

function renderTerms(terms) {
  if (!terms || !terms.length) return '';
  return `<dl class="concept-map">${terms.map(([term, explanation]) => `
    <div><dt>${escapeHtml(term)}</dt><dd>${inlineMarkup(explanation)}</dd></div>
  `).join('')}</dl>`;
}

function renderCallouts(items, variant) {
  if (!items || !items.length) return '';
  return items.map(item => {
    if (typeof item === 'string') {
      return `<aside class="callout ${variant}"><p>${inlineMarkup(item)}</p></aside>`;
    }
    const title = item.title ? `<strong class="callout-title">${escapeHtml(item.title)}</strong>` : '';
    return `<aside class="callout ${variant}">${title}<p>${inlineMarkup(item.body ?? item.text ?? '')}</p></aside>`;
  }).join('');
}

function renderSteps(steps) {
  if (!steps || !steps.length) return '';
  return `<ol class="steps">${steps.map(step => `
    <li>
      <p class="step-do">${inlineMarkup(step.do)}</p>
      ${step.expect ? `<p class="step-expect"><span>Kỳ vọng.</span> ${inlineMarkup(step.expect)}</p>` : ''}
      ${step.why ? `<p class="step-why"><span>Vì sao.</span> ${inlineMarkup(step.why)}</p>` : ''}
    </li>
  `).join('')}</ol>`;
}

function renderPitfalls(pitfalls) {
  if (!pitfalls || !pitfalls.length) return '';
  return `<div class="pitfalls">${pitfalls.map(pit => `
    <article class="pitfall">
      <p class="pitfall-symptom"><span>Triệu chứng.</span> ${inlineMarkup(pit.symptom)}</p>
      <p class="pitfall-cause"><span>Nguyên nhân.</span> ${inlineMarkup(pit.cause)}</p>
      <p class="pitfall-fix"><span>Cách xử lý.</span> ${inlineMarkup(pit.fix)}</p>
    </article>
  `).join('')}</div>`;
}

function renderReferences(refs) {
  if (!refs || !refs.length) return '';
  return `<ul class="references">${refs.map(ref => `
    <li><a href="${escapeHtml(ref[1])}" target="_blank" rel="noopener">${escapeHtml(ref[0])}</a></li>
  `).join('')}</ul>`;
}

function renderConcept(concept) {
  if (!concept) return '';
  const parts = [];
  parts.push(paragraphs(concept.paragraphs));
  parts.push(renderTerms(concept.terms));
  parts.push(renderCallouts(concept.notes, 'note'));
  parts.push(renderCallouts(concept.warnings, 'warning'));
  return parts.filter(Boolean).join('');
}

function renderExperiment(experiment) {
  if (!experiment) return '';
  const parts = [];
  if (experiment.goal) parts.push(`<p class="experiment-goal"><strong>Mục tiêu.</strong> ${inlineMarkup(experiment.goal)}</p>`);
  if (experiment.setup) parts.push(`<p class="experiment-setup"><strong>Chuẩn bị.</strong> ${inlineMarkup(experiment.setup)}</p>`);
  parts.push(renderSteps(experiment.steps));
  if (experiment.verify) parts.push(`<p class="experiment-verify"><strong>Xác nhận thành công.</strong> ${inlineMarkup(experiment.verify)}</p>`);
  if (experiment.cleanup) parts.push(`<p class="experiment-cleanup"><strong>Dọn dẹp.</strong> ${inlineMarkup(experiment.cleanup)}</p>`);
  return parts.filter(Boolean).join('');
}

function renderExample(example) {
  if (!example) return '';
  return `
    <p class="kicker">VÍ DỤ CÓ GIẢI THÍCH</p>
    <h2>${escapeHtml(example.title)}</h2>
    ${paragraphs(example.story)}
    ${example.insight ? `<aside class="insight"><strong>Điểm dễ nhầm</strong>${paragraphs(example.insight)}</aside>` : ''}
  `;
}

function renderSelfCheck(selfCheck) {
  if (!selfCheck) return '';
  return `
    <p>${inlineMarkup(selfCheck.question)}</p>
    <details class="answer"><summary>Xem lời giải</summary>${paragraphs(selfCheck.answer)}</details>
  `;
}

function renderOutline() {
  document.querySelector('#progressLabel').textContent = `${complete.size} / ${lessons.length} bài đã học`;
  document.querySelector('#courseProgress').value = complete.size;
  outline.innerHTML = chapterInfo.map((chapter, index) => {
    const [first, last] = chapter.range;
    const items = lessons.filter(item => item.d >= first && item.d <= last);
    const active = lesson ? lesson.w === index + 1 : index === 0;
    return `<details class="chapter-links" ${active ? 'open' : ''}>
      <summary><span>Chương ${index + 1}</span>${chapter.name}</summary>
      <ol>${items.map(item => `<li>
        <a ${item.d === day ? 'aria-current="page"' : ''} href="${lessonUrl(item.d)}">
          <span class="lesson-num">${complete.has(item.d) ? '✓' : pad(item.d)}</span>
          ${item.t}
          ${complete.has(item.d) ? '<span class="sr-only"> (đã hoàn thành)</span>' : ''}
        </a>
      </li>`).join('')}</ol>
    </details>`;
  }).join('');
}

function renderHome() {
  const next = lessons.find(item => !complete.has(item.d));
  main.innerHTML = `
    <section class="course-hero">
      <div class="hero-text">
        <p class="kicker">MACOS · ORBSTACK · KHOÁ 30 BÀI</p>
        <h1>Docker từ cơ bản đến dùng được trong công việc</h1>
        <p>Mỗi bài khoảng 60-90 phút. Bạn sẽ hiểu ứng dụng chạy ở đâu, kết nối ra sao, dữ liệu lưu chỗ nào và cách khoanh vùng sự cố bằng bằng chứng. Khoá học đi từ một web server đơn lẻ đến môi trường kiểm thử nhiều dịch vụ với CI.</p>
        <div class="hero-actions">
          <a class="button solid" href="${lessonUrl(next?.d ?? 1)}">${complete.size && next ? 'Học tiếp bài ' + pad(next.d) : 'Bắt đầu bài 01'}</a>
          <a class="button outline on-dark" href="https://github.com/nguyentrongoanh/docker-lab/blob/main/course/README.vi.md" target="_blank" rel="noopener">Chưa biết Docker là gì? → Beginner course</a>
        </div>
      </div>
      <div class="hero-model" aria-label="Docker tạo container từ image">
        <span class="model-host">Mac · OrbStack</span>
        <div><b>Docker Engine</b><span>Quản lý đối tượng Docker</span></div>
        <div><b>Image</b><span>Ứng dụng và môi trường chạy</span></div>
        <div><b>Container</b><span>Phiên bản được tạo từ image</span></div>
      </div>
    </section>
    <section class="pedagogy">
      <div class="section-head"><h2>Cách khoá này dạy</h2><p>Mỗi bài theo một vòng khép kín: hiểu lý thuyết, thấy ví dụ, làm tay, tránh bẫy, tự kiểm tra.</p></div>
      <ol class="pedagogy-grid">
        <li><h3>Khái niệm cốt lõi</h3><p>Nhiều đoạn giải thích đi từ hiện tượng tới cơ chế bên dưới, kèm bản đồ khái niệm.</p></li>
        <li><h3>Ví dụ có giải thích</h3><p>Một tình huống cụ thể, không chỉ liệt kê lệnh, mà phân tích vì sao lệnh đó cho kết quả đó.</p></li>
        <li><h3>Thực hành từng bước</h3><p>Mỗi bước có mô tả hành động, kết quả kỳ vọng và lý do thực hiện.</p></li>
        <li><h3>Bẫy thường gặp</h3><p>Triệu chứng, nguyên nhân gốc và cách xử lý cho các sai lầm điển hình.</p></li>
        <li><h3>Đào sâu</h3><p>Thông tin mở rộng để chuyển sang Linux server hoặc CI/CD khi bạn sẵn sàng.</p></li>
        <li><h3>Tự kiểm tra</h3><p>Một câu hỏi giúp bạn phát hiện mình có hiểu hay chỉ đang gõ lệnh theo mẫu.</p></li>
      </ol>
    </section>
    <section class="curriculum" id="roadmap">
      <div class="section-head"><h2>Nội dung khoá học</h2><p>4 chương · 30 bài · Tự học theo tiến độ của bạn</p></div>
      ${chapterInfo.map((chapter, index) => `
        <article class="module">
          <span class="chapter-number">${pad(index + 1)}</span>
          <div>
            <p class="kicker">CHƯƠNG ${index + 1} · BÀI ${pad(chapter.range[0])}–${pad(chapter.range[1])}</p>
            <h3>${chapter.name}</h3>
            <p>${chapter.detail}</p>
            <p class="outcome">${chapter.result}</p>
            ${chapter.prerequisites ? `<p class="prereq"><strong>Cần biết trước.</strong> ${chapter.prerequisites}</p>` : ''}
          </div>
          <a class="button outline" href="${lessonUrl(chapter.range[0])}" aria-label="Mở chương ${index + 1}: ${chapter.name}">Mở chương</a>
        </article>`).join('')}
    </section>
    <div class="reference-links"><a href="resources.html#projects">5 dự án thực hành</a><a href="resources.html#architecture">Sơ đồ Voting App</a><a href="resources.html#commands">Tra cứu lệnh</a></div>`;
}

function renderLesson(item) {
  const chapter = chapterInfo[item.w - 1];
  const data = curriculum[item.d] ?? {};
  const command = data.commands ?? lessonCommands[item.d] ?? item.cmd;
  const references = data.references ?? (lessonSources[item.d] ? [lessonSources[item.d]] : null);
  const simulation = data.prediction ?? (typeof predictions !== 'undefined' ? predictions[item.d] : null);

  main.innerHTML = `
    <div class="reader">
      <nav class="crumb" aria-label="Vị trí bài học"><a href="./#roadmap">Chương học</a><span aria-hidden="true">/</span><span>${chapter.name}</span></nav>
      <article>
        <header class="lesson-head">
          <p class="kicker">BÀI ${pad(item.d)} / ${lessons.length} · CHƯƠNG ${item.w}</p>
          <h1>${item.t}</h1>
          <p class="intro">${item.s}</p>
          <p class="learning-goal"><strong>Sau bài này bạn sẽ</strong> ${item.out}</p>
          ${(item.duration || item.difficulty || item.prereq) ? `<p class="meta-row">${item.duration ? `<span class="meta-chip">⏱ ${item.duration}</span>` : ''}${item.difficulty ? `<span class="meta-chip">★ ${item.difficulty}</span>` : ''}${item.prereq ? `<span class="meta-chip">Cần biết trước: ${item.prereq}</span>` : ''}</p>` : ''}
        </header>
        <nav class="lesson-sections" aria-label="Trong bài này">
          <a href="#concept">Khái niệm</a><a href="#example">Ví dụ</a><a href="#practice">Thực hành</a>${data.pitfalls ? '<a href="#pitfalls">Bẫy thường gặp</a>' : ''}${data.deepDive ? '<a href="#deep">Đào sâu</a>' : ''}<a href="#review">Tự kiểm tra</a>
        </nav>
        <section id="concept" class="lesson-block">
          <h2>Khái niệm cốt lõi</h2>
          ${renderConcept(data.concept)}
        </section>
        <section id="example" class="lesson-block example-block">
          ${renderExample(data.example)}
        </section>
        ${simulation ? `<section class="prediction">
          <h2>Thử dự đoán trước khi làm</h2><p>${inlineMarkup(simulation.prompt)}</p>
          <div class="prediction-options">${simulation.outcomes.map((outcome, index) => `<button class="button outline" data-predict="${index}" aria-pressed="false">${escapeHtml(outcome[0])}</button>`).join('')}</div>
          <p class="prediction-result" role="status">Chọn một tình huống để xem kết quả mô phỏng.</p>
        </section>` : ''}
        <section id="practice" class="lesson-block">
          <h2>Thực hành từng bước</h2>
          ${renderExperiment(data.experiment)}
          <div class="terminal"><div class="terminal-top"><span>Terminal · OrbStack</span><button type="button" id="copyLesson">Sao chép lệnh</button></div><pre><code id="command"></code></pre></div>
          <p class="sr-only" id="copyStatus" role="status"></p>
        </section>
        ${data.pitfalls ? `<section id="pitfalls" class="lesson-block">
          <h2>Bẫy thường gặp</h2>
          ${renderPitfalls(data.pitfalls)}
        </section>` : ''}
        ${data.deepDive ? `<section id="deep" class="lesson-block">
          <h2>Đào sâu</h2>
          ${paragraphs(data.deepDive)}
        </section>` : ''}
        <section id="review" class="lesson-block">
          <h2>Tự kiểm tra</h2>
          ${renderSelfCheck(data.selfCheck)}
          ${references ? `<div class="source-list"><p class="kicker">ĐỌC THÊM</p>${renderReferences(references)}</div>` : ''}
        </section>
      </article>
      <footer class="lesson-footer">
        <button type="button" class="button solid" id="completeLesson"></button>
        <div>
          ${item.d > 1 ? `<a class="button outline" href="${lessonUrl(item.d - 1)}">Bài trước</a>` : ''}
          ${item.d < lessons.length ? `<a class="button outline" href="${lessonUrl(item.d + 1)}">Bài tiếp theo</a>` : '<a class="button outline" href="./#roadmap">Về mục lục</a>'}
        </div>
      </footer>
    </div>`;
  document.title = `${item.t} · Docker Lab`;
  document.querySelector('#command').textContent = command;
  const copy = document.querySelector('#copyLesson');
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(command);
      copy.textContent = 'Đã sao chép';
      document.querySelector('#copyStatus').textContent = 'Đã sao chép lệnh.';
    } catch {
      document.querySelector('#copyStatus').textContent = 'Hãy chọn và sao chép trực tiếp trong khối lệnh.';
      copy.textContent = 'Chọn lệnh để sao chép';
    }
  };
  const mark = document.querySelector('#completeLesson');
  const updateMark = () => {
    mark.textContent = complete.has(item.d) ? '✓ Đã học · Bỏ đánh dấu' : 'Đánh dấu đã học';
    mark.setAttribute('aria-pressed', String(complete.has(item.d)));
  };
  mark.onclick = () => {
    if (complete.has(item.d)) complete.delete(item.d);
    else complete.add(item.d);
    localStorage.setItem('dockerLabDone', JSON.stringify([...complete]));
    updateMark();
    renderOutline();
  };
  updateMark();
  if (simulation) {
    const buttons = main.querySelectorAll('[data-predict]');
    buttons.forEach(button => {
      button.onclick = () => {
        buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
        main.querySelector('.prediction-result').textContent = simulation.outcomes[Number(button.dataset.predict)][1];
      };
    });
  }
}

notes.value = localStorage.getItem('dockerLabNotes') ?? '';
notes.addEventListener('input', () => localStorage.setItem('dockerLabNotes', notes.value));
document.querySelector('#openNotes').onclick = () => notesDialog.showModal();
document.querySelector('#downloadNotes').onclick = () => {
  const blob = new Blob([notes.value], { type: 'text/plain;charset=utf-8' });
  const href = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = href;
  download.download = 'docker-lab-notes.txt';
  download.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
};

outlineDetails.open = matchMedia('(min-width: 860px)').matches;
renderOutline();
if (lesson) renderLesson(lesson);
else renderHome();
if (location.hash === '#roadmap' && !lesson) document.querySelector('#roadmap').scrollIntoView();
if (!lesson && ['#projects', '#architecture', '#labs', '#commands'].includes(location.hash)) {
  location.replace(`resources.html${location.hash}`);
}
if (!lesson && location.hash === '#notes') notesDialog.showModal();
