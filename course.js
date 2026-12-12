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

const predictions = {
  1: {
    prompt: 'Terminal in được phiên bản Docker CLI. Điều đó chứng minh Engine đang chạy chưa?',
    outcomes: [
      ['Chỉ chạy docker --version', 'Bạn biết CLI đã được cài. Lệnh này có thể in phiên bản mà không kết nối tới Engine.'],
      ['docker info có phần Server', 'CLI đã nhận được thông tin từ Engine. Dùng docker context ls để xác định bạn đang nói chuyện với Engine nào.']
    ]
  },
  2: {
    prompt: 'Container A ghi /tmp/demo. Container B dùng cùng image. B đọc được file không?',
    outcomes: [
      ['A và B dùng chung image', 'B không thấy file. Lớp ghi của A tách khỏi lớp ghi của B.'],
      ['A và B gắn cùng volume tại /tmp', 'B thấy file. File được ghi vào volume chung thay vì lớp ghi riêng của A.']
    ]
  },
  4: {
    prompt: 'Nginx đang nghe cổng 80 trong container. Điều gì xảy ra khi thay cấu hình cổng?',
    outcomes: [
      ['Mac:8082 → container:80', 'Mở localhost:8082. Nginx vẫn nghe ở cổng 80 và phản hồi.'],
      ['Mac:8082 → container:8082', 'Request được chuyển tới 8082 trong container. Nginx vẫn nghe ở 80 nên request không tới Nginx.']
    ]
  },
  10: {
    prompt: 'Tạo lại container database. Bạn dự đoán dữ liệu mẫu có còn không?',
    outcomes: [
      ['Dữ liệu ở lớp ghi của container', 'Container mới có lớp ghi mới. Dữ liệu cũ không đi theo.'],
      ['Cùng volume, cùng đích mount', 'Container mới đọc lại file dữ liệu từ volume đã dùng trước đó.']
    ]
  },
  17: {
    prompt: 'Vote và Redis vẫn chạy. Bạn dừng riêng worker, rồi gửi một phiếu mới.',
    outcomes: [
      ['Trong lúc worker dừng', 'Vote vẫn có thể tiếp nhận phiếu. Result chưa đổi vì worker chưa ghi xuống PostgreSQL.'],
      ['Sau khi worker chạy lại', 'Worker có thể xử lý phiếu còn chờ trong Redis. Kiểm tra PostgreSQL và Result để xác nhận.']
    ]
  }
};

const conceptMaps = {
  1: [['Docker CLI', 'Nhận lệnh bạn gõ từ Terminal.'], ['Context', 'Chỉ Docker CLI tới Engine cần dùng.'], ['Docker Engine', 'Pull image và quản lý container.']],
  2: [['Registry', 'Máy chủ phân phối image, ví dụ Docker Hub.'], ['Image', 'Gói chứa file, runtime và cấu hình khởi động.'], ['Container', 'Phiên bản được tạo từ image, với lớp ghi riêng.']],
  3: [['run', 'Tạo container mới và khởi động ngay.'], ['stop', 'Dừng tiến trình chính và giữ container.'], ['start', 'Khởi động container đã có.']],
  4: [['Trình duyệt', 'Gửi yêu cầu tới 127.0.0.1:8080.'], ['Cổng Mac', 'Docker chuyển tiếp qua cấu hình -p.'], ['Cổng container', 'Nginx nhận yêu cầu ở cổng 80.']],
  5: [['Dockerfile', 'Mô tả các bước chuẩn bị image.'], ['docker build', 'Thực hiện bước build và tạo image.'], ['docker run', 'Tạo container và chạy lệnh mặc định hoặc lệnh bạn chỉ định.']],
  8: [['Project', 'Nhóm tài nguyên của một lần dựng stack.'], ['Service', 'Mô tả vai trò và cách chạy, ví dụ API.'], ['Container', 'Đối tượng thực thi được tạo từ mô tả service.']],
  10: [['Database', 'Ghi file vào đường dẫn dữ liệu đã cấu hình.'], ['Mount', 'Gắn volume vào đường dẫn đó.'], ['Named volume', 'Giữ dữ liệu độc lập với vòng đời container.']],
  15: [['Từ Mac', 'Gọi localhost và cổng công bố.'], ['Từ container', 'Gọi tên service và cổng nội bộ.'], ['Điều kiện', 'Hai container cần chung một mạng để tìm nhau theo tên.']],
  18: [['Running', 'Tiến trình chính còn sống.'], ['Healthy', 'Probe đang đạt kiểm tra được cấu hình.'], ['Ready', 'Ứng dụng đã có thể phục vụ luồng mà bạn muốn kiểm tra.']],
  28: [['Dựng và đợi', 'Khởi động stack và xác nhận dịch vụ sẵn sàng.'], ['Chạy test', 'Kiểm tra hành vi và giữ nguyên mã thoát.'], ['Thu log và dọn', 'Giữ bằng chứng trước khi dừng stack.']]
};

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
        <p class="kicker">MACOS · ORBSTACK</p>
        <h1>Docker từ cơ bản</h1>
        <p>Hiểu ứng dụng chạy ở đâu, kết nối ra sao và dữ liệu được lưu ở chỗ nào. Thực hành từ một web server đến môi trường kiểm thử nhiều dịch vụ.</p>
        <a class="button solid" href="${lessonUrl(next?.d ?? 1)}">${complete.size && next ? 'Học tiếp bài ' + pad(next.d) : 'Bắt đầu bài 01'}</a>
      </div>
      <div class="hero-model" aria-label="Docker tạo container từ image">
        <span class="model-host">Mac · OrbStack</span>
        <div><b>Docker Engine</b><span>Quản lý đối tượng Docker</span></div>
        <div><b>Image</b><span>Ứng dụng và môi trường chạy</span></div>
        <div><b>Container</b><span>Phiên bản được tạo từ image</span></div>
      </div>
    </section>
    <section class="curriculum" id="roadmap">
      <div class="section-head"><h2>Nội dung khóa học</h2><p>4 chương · 30 bài · Tự học theo tiến độ của bạn</p></div>
      ${chapterInfo.map((chapter, index) => `
        <article class="module">
          <span class="chapter-number">${pad(index + 1)}</span>
          <div>
            <p class="kicker">CHƯƠNG ${index + 1} · BÀI ${pad(chapter.range[0])}–${pad(chapter.range[1])}</p>
            <h3>${chapter.name}</h3>
            <p>${chapter.detail}</p>
            <p class="outcome">${chapter.result}</p>
          </div>
          <a class="button outline" href="${lessonUrl(chapter.range[0])}" aria-label="Mở chương ${index + 1}: ${chapter.name}">Mở chương</a>
        </article>`).join('')}
    </section>
    <div class="reference-links"><a href="resources.html#projects">5 dự án thực hành</a><a href="resources.html#architecture">Sơ đồ Voting App</a><a href="resources.html#commands">Tra cứu lệnh</a></div>`;
}

function renderLesson(item) {
  const chapter = chapterInfo[item.w - 1];
  const [concept, experiment, question, answer] = curriculum[item.d];
  const [exampleTitle, example, takeaway] = workedExamples[item.d - 1];
  const source = lessonSources[item.d];
  const simulation = predictions[item.d];
  const terms = conceptMaps[item.d];
  main.innerHTML = `
    <div class="reader">
      <nav class="crumb" aria-label="Vị trí bài học"><a href="./#roadmap">Chương học</a><span aria-hidden="true">/</span><span>${chapter.name}</span></nav>
      <article>
        <header class="lesson-head">
          <p class="kicker">BÀI ${pad(item.d)} / ${lessons.length} · CHƯƠNG ${item.w}</p>
          <h1>${item.t}</h1>
          <p class="intro">${item.s}</p>
          <p class="learning-goal"><strong>Sau bài này</strong> ${item.out}</p>
        </header>
        <nav class="lesson-sections" aria-label="Trong bài này">
          <a href="#concept">Khái niệm</a><a href="#example">Ví dụ</a><a href="#practice">Thực hành</a><a href="#review">Tự kiểm tra</a>
        </nav>
        <section id="concept" class="lesson-block">
          <h2>Khái niệm cốt lõi</h2><p>${concept}</p>
          ${terms ? `<dl class="concept-map">${terms.map(([term, explanation]) => `<div><dt>${term}</dt><dd>${explanation}</dd></div>`).join('')}</dl>` : ''}
        </section>
        <section id="example" class="lesson-block">
          <p class="kicker">VÍ DỤ CÓ GIẢI THÍCH</p><h2>${exampleTitle}</h2><p>${example}</p>
          <aside class="insight"><strong>Điểm dễ nhầm</strong><p>${takeaway}</p></aside>
        </section>
        ${simulation ? `<section class="prediction">
          <h2>Thử dự đoán</h2><p>${simulation.prompt}</p>
          <div class="prediction-options">${simulation.outcomes.map((outcome, index) => `<button class="button outline" data-predict="${index}" aria-pressed="false">${outcome[0]}</button>`).join('')}</div>
          <p class="prediction-result" role="status">Chọn một tình huống để xem kết quả mô phỏng.</p>
        </section>` : ''}
        <section id="practice" class="lesson-block">
          <h2>Tự làm và đọc kết quả</h2><p>${experiment}</p>
          <div class="terminal"><div class="terminal-top"><span>Terminal · OrbStack</span><button type="button" id="copyLesson">Sao chép lệnh</button></div><pre><code id="command"></code></pre></div>
          <p class="sr-only" id="copyStatus" role="status"></p>
        </section>
        <section id="review" class="lesson-block">
          <h2>Tự kiểm tra</h2><p>${question}</p>
          <details class="answer"><summary>Xem lời giải</summary><p>${answer}</p></details>
          ${source ? `<p class="source"><a href="${source[1]}" target="_blank" rel="noopener">${source[0]}</a></p>` : ''}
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
  const command = lessonCommands[item.d] ?? item.cmd;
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
