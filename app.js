// Trang resources: landing với lesson grid, failure labs, command deck.
// Lesson data (lessons, chapterInfo) được nạp từ course-data.js — không duplicate.
// Khi user bấm vào một bài, chuyển sang trang chi tiết `./?day=N` để đọc nội dung đầy đủ.

const labs = [
  ['Port đã bị chiếm', 'Container không start; lỗi “address already in use”.', 'Đổi host port thành port đang được một service khác dùng.', 'Dùng lsof hoặc docker ps để tìm process/container giữ port; đổi host port, không đổi port nội bộ.'],
  ['Sai service hostname', 'Frontend trả 500 hoặc connection refused đến DB.', 'Đổi DB_HOST từ db thành localhost.', 'Bên trong container, localhost là chính container đó. Dùng tên service db qua Compose DNS.'],
  ['Volume bị “mất” dữ liệu', 'App khởi động như mới dù volume vẫn tồn tại.', 'Đổi mount target sang một path khác.', 'Inspect Mounts và kiểm tra ứng dụng thật sự ghi vào path nào. Volume đúng tên nhưng gắn sai chỗ vẫn vô dụng.'],
  ['Worker bị dừng', 'Vote nhận thành công nhưng trang kết quả không đổi.', 'docker compose stop worker', 'Kiểm tra ps và worker logs. Redis giữ queue; khi worker chạy lại, backlog được xử lý.'],
  ['Healthcheck sai port', 'Container running nhưng unhealthy.', 'Cho healthcheck gọi nhầm port.', 'Inspect State.Health.Log; chạy chính command healthcheck trong container và sửa port/path.'],
  ['Database chưa ready', 'Backend crash lặp lại lúc startup.', 'Bỏ health condition và khởi động sạch stack.', 'depends_on chỉ đảm bảo thứ tự start nếu không có health condition; thêm healthcheck/retry có backoff.'],
  ['Secret không được truyền', 'API báo authentication/config error.', 'Xóa một biến bắt buộc khỏi .env.', 'Dùng docker compose config và inspect Env; tránh in secret vào log khi điều tra.'],
  ['Image cũ do cache', 'Code đã sửa nhưng container vẫn chạy hành vi cũ.', 'Khởi động lại mà không rebuild image.', 'Phân biệt restart với rebuild; kiểm tra image ID và chạy docker compose up --build.'],
  ['Network bị tách', 'Hai service cùng máy nhưng không resolve nhau.', 'Gắn một service vào network khác.', 'docker network inspect cho biết membership; hai container cần chung network hoặc network được khai báo đúng.'],
  ['Disk tăng bất thường', 'Build chậm, máy hết dung lượng.', 'Lặp build và giữ nhiều image/container dừng.', 'docker system df để đo trước; prune có chọn lọc sau khi hiểu resource nào còn cần.']
];

const commands = [
  ['docker context ls', 'Xem context và xác nhận OrbStack đang active'],
  ['docker ps -a', 'Liệt kê cả container đang chạy và đã dừng'],
  ['docker compose up --build -d', 'Build rồi khởi động stack ở background'],
  ['docker compose ps', 'Xem trạng thái các service trong project'],
  ['docker compose config', 'Render cấu hình Compose cuối cùng sau khi merge biến'],
  ['docker compose logs -f --tail=100', 'Theo dõi 100 dòng log mới nhất'],
  ['docker inspect <container>', 'Xem config, network, mounts và state chi tiết'],
  ['docker compose exec <service> sh', 'Mở shell trong service đang chạy'],
  ['docker network inspect <network>', 'Xem container nào cùng tham gia network'],
  ['docker volume inspect <volume>', 'Xem metadata và mountpoint của volume'],
  ['docker stats', 'Theo dõi CPU, RAM và network I/O'],
  ['docker events --since 10m', 'Xem các sự kiện lifecycle gần đây'],
  ['docker compose down', 'Dừng và xóa container/network của project'],
  ['docker compose down -v', 'Dọn cả named volume — cẩn thận mất dữ liệu'],
  ['docker system df', 'Đo dung lượng Docker đang sử dụng']
];

const nodeData = {
  vote: ['PYTHON · WEB', 'Vote UI', 'Nhận lựa chọn của người dùng rồi đẩy message vào Redis. Đây là nơi quan sát port mapping từ macOS vào container.', 'docker compose logs -f vote'],
  redis: ['REDIS · QUEUE', 'Redis', 'Giữ vote tạm thời. Worker dừng không đồng nghĩa message biến mất; đây là lab tốt về eventual consistency.', 'docker compose exec redis redis-cli MONITOR'],
  worker: ['.NET · BACKGROUND', 'Worker', 'Đọc message từ Redis rồi ghi vào PostgreSQL. Không có port public vì không phục vụ browser.', 'docker compose logs -f worker'],
  db: ['POSTGRESQL · DATA', 'PostgreSQL', 'Lưu kết quả bền vững bằng named volume. Các service gọi db:5432 qua mạng nội bộ.', 'docker compose exec db psql -U postgres'],
  result: ['NODE.JS · WEB', 'Result UI', 'Đọc kết quả từ PostgreSQL và stream thay đổi ra giao diện ở host port 8081.', 'docker compose logs -f result']
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const state = {
  done: new Set(JSON.parse(localStorage.getItem('dockerLabDone') || '[]')),
  notes: localStorage.getItem('dockerLabNotes') || '',
  theme: localStorage.getItem('dockerLabTheme') || 'light'
};

function save() {
  localStorage.setItem('dockerLabDone', JSON.stringify([...state.done]));
  updateProgress();
}

function lessonUrl(d) { return `./?day=${d}`; }

function renderLessons(filter = 'all') {
  const grid = $('#lessonGrid');
  grid.innerHTML = '';
  lessons.filter(x => filter === 'all' || x.w == filter).forEach(x => {
    const a = document.createElement('a');
    a.href = lessonUrl(x.d);
    a.className = 'lesson-card' + (state.done.has(x.d) ? ' completed' : '');
    a.innerHTML = `
      <span class="day">NGÀY ${String(x.d).padStart(2, '0')}</span>
      <h3>${x.t}</h3>
      <p>${x.s}</p>
      <div class="lesson-meta">
        <span class="week-label">TUẦN ${x.w}</span>
        ${x.duration ? `<span class="chip">⏱ ${x.duration}</span>` : ''}
        ${x.difficulty ? `<span class="chip">★ ${x.difficulty}</span>` : ''}
      </div>`;
    grid.appendChild(a);
  });
}

function updateProgress() {
  const n = state.done.size;
  const p = Math.round(n / lessons.length * 100);
  $('#doneCount').textContent = n;
  $('#progressPercent').textContent = p + '%';
  $('#progressBar').style.width = p + '%';
  $('#progressRing').style.background = `conic-gradient(var(--green) ${p}%,#23302c ${p}%)`;
  const next = lessons.find(x => !state.done.has(x.d));
  $('#nextLesson').textContent = next
    ? `Tiếp theo: Ngày ${String(next.d).padStart(2, '0')} — ${next.t}`
    : 'Bạn đã hoàn thành 30 ngày. Hãy viết playbook của riêng mình!';
  renderLessons($('.filter .active')?.dataset.week || 'all');
}

function renderLabs() {
  labs.forEach((x, i) => {
    $('#labGrid').insertAdjacentHTML('beforeend', `
      <article class="lab-card">
        <header><b>LAB ${String(i + 1).padStart(2, '0')}</b><span>FAILURE INJECTION</span></header>
        <h3>${x[0]}</h3>
        <p><strong>Triệu chứng:</strong> ${x[1]}</p>
        <p><strong>Cách tạo lỗi:</strong> ${x[2]}</p>
        <details><summary>MỞ GỢI Ý & ĐÁP ÁN</summary><p>${x[3]}</p></details>
      </article>`);
  });
}

function renderCommands(q = '') {
  const list = $('#commandList');
  list.innerHTML = '';
  commands.filter(x => x.join(' ').toLowerCase().includes(q.toLowerCase())).forEach(x => {
    list.insertAdjacentHTML('beforeend', `
      <div class="command-row">
        <code>${x[0]}</code>
        <p>${x[1]}</p>
        <button class="copy-btn" data-value="${encodeURIComponent(x[0])}">Sao chép</button>
      </div>`);
  });
}

function toast(msg = 'Đã sao chép') {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 1700);
}

document.addEventListener('click', async e => {
  const copy = e.target.closest('[data-value], [data-copy-target]');
  if (copy) {
    const val = copy.dataset.value
      ? decodeURIComponent(copy.dataset.value)
      : $('#' + copy.dataset.copyTarget).textContent;
    await navigator.clipboard.writeText(val);
    toast();
  }
  const n = e.target.closest('.node');
  if (n) {
    $$('.node').forEach(v => v.classList.remove('active'));
    n.classList.add('active');
    const a = nodeData[n.dataset.node];
    $('#nodeType').textContent = a[0];
    $('#nodeTitle').textContent = a[1];
    $('#nodeDescription').textContent = a[2];
    $('#nodeCommand').textContent = a[3];
  }
});

$$('.filter button').forEach(b => {
  b.onclick = () => {
    $$('.filter button').forEach(v => v.classList.remove('active'));
    b.classList.add('active');
    renderLessons(b.dataset.week);
  };
});

$('#commandSearch').oninput = e => renderCommands(e.target.value);

$('#notesArea').value = state.notes;
let noteTimer;
$('#notesArea').oninput = e => {
  $('#saveStatus').textContent = 'Đang lưu…';
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    state.notes = e.target.value;
    localStorage.setItem('dockerLabNotes', state.notes);
    $('#saveStatus').textContent = 'Đã lưu';
  }, 400);
};

$$('.note-prompts button').forEach(b => {
  b.onclick = () => {
    const ta = $('#notesArea');
    ta.value += (ta.value ? '\n\n' : '') + b.dataset.prompt;
    ta.dispatchEvent(new Event('input'));
    ta.focus();
  };
});

$('#exportNotes').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([$('#notesArea').value], { type: 'text/plain' }));
  a.download = 'docker-lab-notes.txt';
  a.click();
  URL.revokeObjectURL(a.href);
};

$('#resumeBtn').onclick = () => {
  const next = lessons.find(x => !state.done.has(x.d)) || lessons[0];
  location.href = lessonUrl(next.d);
};

$('#resetProgress').onclick = () => {
  if (confirm('Đặt lại toàn bộ tiến độ? Ghi chú vẫn được giữ.')) {
    state.done.clear();
    save();
    toast('Đã đặt lại tiến độ');
  }
};

function setTheme(t) {
  state.theme = t;
  document.body.classList.toggle('dark-mode', t === 'dark');
  localStorage.setItem('dockerLabTheme', t);
}
$('#themeToggle').onclick = () => setTheme(state.theme === 'dark' ? 'light' : 'dark');
setTheme(state.theme);

renderLessons();
renderLabs();
renderCommands();
updateProgress();

$('#roadmap .eyebrow').textContent = 'GIÁO TRÌNH 30 NGÀY';

// Nếu có ?day=N → chuyển qua trang chi tiết luôn.
const linkedDay = Number(new URLSearchParams(location.search).get('day'));
if (linkedDay) location.replace(lessonUrl(linkedDay));
