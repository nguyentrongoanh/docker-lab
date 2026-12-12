const lessons = [
  { d: 1, w: 1, t: 'OrbStack & Docker context', s: 'Xác nhận CLI đang nói chuyện với đúng Docker Engine.', out: 'chỉ ra được context hiện tại, nơi Docker Engine đang chạy, và phân biệt CLI với Engine.', duration: '60 phút', difficulty: 'Dễ', prereq: 'OrbStack đã cài, Terminal cơ bản' },
  { d: 2, w: 1, t: 'Image khác container thế nào?', s: 'Tách bản thiết kế bất biến khỏi process đang chạy.', out: 'giải thích image layer và writable layer bằng lời của bạn.', duration: '70 phút', difficulty: 'Dễ', prereq: 'Bài 01' },
  { d: 3, w: 1, t: 'Container lifecycle', s: 'Create, start, stop, remove và các trạng thái.', out: 'dự đoán được trạng thái của container trước khi chạy docker ps.', duration: '70 phút', difficulty: 'Dễ', prereq: 'Bài 02' },
  { d: 4, w: 1, t: 'Port mapping', s: 'Từ localhost macOS vào port trong container.', out: 'giải thích ý nghĩa 8080:80, chủ động gây port conflict và đọc được lỗi.', duration: '60 phút', difficulty: 'Dễ', prereq: 'Bài 03' },
  { d: 5, w: 1, t: 'Đọc Dockerfile', s: 'FROM, WORKDIR, COPY, RUN, CMD — mỗi chỉ thị làm gì, khi nào.', out: 'đọc Dockerfile từ trên xuống và phân biệt bước build với bước run.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 04' },
  { d: 6, w: 1, t: 'Tự build image', s: 'Build context, tag và cache cơ bản.', out: 'tự build image, đọc docker history và chỉ ra layer nào mất cache.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 05' },
  { d: 7, w: 1, t: 'Mini project: Python API', s: 'Viết Dockerfile không nhìn mẫu cho một API thật.', out: 'có một API chạy trong container với README ngắn.', duration: '90 phút', difficulty: 'Trung bình', prereq: 'Bài 06' },
  { d: 8, w: 2, t: 'Compose là gì?', s: 'Mô tả nhiều service như một hệ thống.', out: 'đọc được services, networks và volumes trong một file Compose.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Chương 1' },
  { d: 9, w: 2, t: 'Bind mount & hot reload', s: 'Code trên host phản ánh ngay vào container.', out: 'phân biệt bind mount với COPY lúc build và biết khi nào cần rebuild.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Bài 08' },
  { d: 10, w: 2, t: 'Named volume', s: 'Dữ liệu sống lâu hơn container.', out: 'chứng minh được xoá container không làm mất dữ liệu nếu dùng volume đúng.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Bài 09' },
  { d: 11, w: 2, t: 'Backup & restore', s: 'Sao lưu volume theo cách có thể kiểm chứng.', out: 'có một file backup và một volume đã restore thành công từ nó.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 10' },
  { d: 12, w: 2, t: 'Build cache', s: 'Thứ tự COPY ảnh hưởng thời gian build.', out: 'thiết kế Dockerfile để dependency layer được reuse, giảm thời gian build.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Bài 06' },
  { d: 13, w: 2, t: 'Multi-stage build', s: 'Tách tool build khỏi runtime image.', out: 'giải thích vì sao image cuối nhỏ hơn và chỉ chứa thứ cần để chạy.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 12' },
  { d: 14, w: 2, t: 'Uptime Kuma & restart policy', s: 'Lifecycle, persistence và monitoring trong thực tế.', out: 'monitor một service, restart container và xác nhận cấu hình còn.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Bài 10' },
  { d: 15, w: 3, t: 'Bridge network & DNS', s: 'Tên service thay cho IP động.', out: 'giải thích service discovery không cần hard-code IP.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Chương 2' },
  { d: 16, w: 3, t: 'Luồng Vote → Redis', s: 'Quan sát request đi qua frontend vào queue.', out: 'nối hành động trên UI với log tương ứng theo thời gian.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 15' },
  { d: 17, w: 3, t: 'Worker & eventual consistency', s: 'Background worker chuyển message vào PostgreSQL.', out: 'dự đoán điều gì xảy ra khi worker dừng và kiểm chứng bằng log.', duration: '80 phút', difficulty: 'Trung bình', prereq: 'Bài 16' },
  { d: 18, w: 3, t: 'Healthcheck & dependency', s: 'Running không có nghĩa là ready.', out: 'phân biệt process alive với service healthy và đọc State.Health.Log.', duration: '80 phút', difficulty: 'Khó', prereq: 'Bài 17' },
  { d: 19, w: 3, t: 'Đọc log có chiến lược', s: 'Theo service, timestamp và khoảng thời gian.', out: 'dựng timeline sự cố từ nhiều log stream.', duration: '80 phút', difficulty: 'Khó', prereq: 'Bài 18' },
  { d: 20, w: 3, t: 'Inspect & exec', s: 'Nhìn vào config và runtime mà không phỏng đoán.', out: 'tìm được env, mount, network và process thực tế trong container.', duration: '70 phút', difficulty: 'Trung bình', prereq: 'Bài 19' },
  { d: 21, w: 3, t: 'Troubleshooting challenge', s: 'Khoanh vùng frontend, network, worker hay database.', out: 'báo cáo root cause có bằng chứng, không đoán mò.', duration: '90 phút', difficulty: 'Khó', prereq: 'Toàn bộ Chương 3' },
  { d: 22, w: 4, t: 'FastAPI stack tour', s: 'Frontend, API, DB, migration và proxy trong một stack dài hạn.', out: 'vẽ lại dependency map của stack và biết chỗ nào QA cần quan sát.', duration: '80 phút', difficulty: 'Khó', prereq: 'Chương 3' },
  { d: 23, w: 4, t: 'Environment & secrets', s: 'Cấu hình khác code; secret không commit.', out: 'biết giá trị nào an toàn trong .env và giá trị nào không.', duration: '70 phút', difficulty: 'Khó', prereq: 'Bài 22' },
  { d: 24, w: 4, t: 'Migration & test data', s: 'Schema có version, dữ liệu test có vòng đời.', out: 'tạo được dataset test lặp lại được.', duration: '80 phút', difficulty: 'Khó', prereq: 'Bài 23' },
  { d: 25, w: 4, t: 'API test trong container', s: 'Test chạy cùng network với hệ thống.', out: 'viết được smoke test gọi service name thay vì localhost.', duration: '80 phút', difficulty: 'Khó', prereq: 'Bài 24' },
  { d: 26, w: 4, t: 'Playwright trong container', s: 'Browser automation nhất quán giữa máy và CI.', out: 'có report E2E test độc lập với máy local.', duration: '90 phút', difficulty: 'Khó', prereq: 'Bài 25' },
  { d: 27, w: 4, t: 'Ephemeral environment', s: 'Mỗi run một project name, không đụng dữ liệu cũ.', out: 'chạy được hai stack độc lập trên cùng máy.', duration: '70 phút', difficulty: 'Khó', prereq: 'Bài 10' },
  { d: 28, w: 4, t: 'CI pipeline', s: 'Build → start → wait healthy → test → cleanup.', out: 'viết được skeleton GitHub Actions luôn cleanup kể cả khi test fail.', duration: '90 phút', difficulty: 'Khó', prereq: 'Bài 25, 27' },
  { d: 29, w: 4, t: 'Capstone: phá rồi sửa', s: 'Một sự cố xuyên nhiều service.', out: 'viết được incident report có timeline, impact, root cause và prevention.', duration: '120 phút', difficulty: 'Rất khó', prereq: 'Toàn bộ khoá' },
  { d: 30, w: 4, t: 'Playbook cá nhân', s: 'Đóng gói kiến thức thành checklist tái sử dụng.', out: 'có playbook debug và template môi trường test của riêng mình.', duration: '90 phút', difficulty: 'Khó', prereq: 'Bài 29' }
];

const chapterInfo = [
  { name: 'Nền tảng Docker', range: [1, 7], detail: 'Từ một image tải sẵn đến web API tự đóng gói.', result: 'Bạn giải thích được một container chạy ở đâu, nhận request thế nào và được tạo từ gì.', prerequisites: 'macOS, OrbStack, Terminal cơ bản.' },
  { name: 'Compose và dữ liệu', range: [8, 14], detail: 'Chạy nhiều service, sửa code và giữ dữ liệu qua lần tạo lại container.', result: 'Bạn dựng được môi trường phát triển và kiểm chứng một bản sao lưu.', prerequisites: 'Hoàn thành Chương 1.' },
  { name: 'Mạng và xử lý sự cố', range: [15, 21], detail: 'Dùng Voting App để lần theo request từ giao diện tới database.', result: 'Bạn phân biệt được lỗi cổng, DNS, worker và readiness bằng bằng chứng.', prerequisites: 'Hoàn thành Chương 2.' },
  { name: 'Docker cho QA và CI', range: [22, 30], detail: 'Dựng stack FastAPI, chạy kiểm thử và dọn môi trường.', result: 'Bạn tạo được quy trình test lặp lại và viết báo cáo sự cố có thể kiểm chứng.', prerequisites: 'Hoàn thành Chương 3.' }
];

const curriculum = {};
const lessonCommands = {};
const lessonSources = {};
const predictions = {};

curriculum[1] = {
  concept: {
    paragraphs: [
      'Docker trên máy của bạn gồm hai thành phần tách rời: **Docker CLI** là chương trình `docker` bạn gõ trong Terminal, và **Docker Engine** là daemon chạy nền thực sự tạo, dừng, giám sát container. CLI không tự tạo container; nó dịch lệnh của bạn thành một yêu cầu HTTP tới Engine qua một endpoint (thường là Unix socket). Engine mới là phía thực hiện công việc.',
      'Container cần một kernel Linux để chạy. macOS không có kernel Linux, nên OrbStack (hoặc Docker Desktop, Colima…) chạy một máy ảo Linux nhỏ trên nền và đặt Docker Engine bên trong máy ảo đó. Khi bạn gõ `docker run` trên Mac, CLI gửi yêu cầu qua socket chuyển tiếp vào máy ảo, Engine bên trong tạo container Linux, sau đó bạn thấy kết quả ở Terminal như thể mọi thứ xảy ra ngay trên macOS.',
      '**Docker context** là cấu hình nói cho CLI biết nên nói chuyện với Engine nào. Mỗi context có một endpoint (ví dụ socket của OrbStack, hoặc SSH tới server xa). Bạn có thể có nhiều context cùng lúc: `orbstack`, `desktop-linux`, `prod-01`. Dấu `*` trong `docker context ls` chỉ ra context đang được dùng. Đổi context có thể khiến cùng một lệnh `docker ps` trả về danh sách container khác nhau — một nguồn nhầm lẫn kinh điển cho người mới.',
      'Khi điều tra một lỗi Docker bất kỳ, câu hỏi đầu tiên luôn là: **CLI của tôi đang nói chuyện với Engine nào?** Trả lời xong câu đó mới sang câu tiếp. Nhiều người cài lại OrbStack trong khi thực ra chỉ cần switch context — vì CLI của họ vẫn đang trỏ tới một Docker Desktop cũ đã gỡ.'
    ],
    terms: [
      ['Docker CLI', 'Chương trình `docker` nhận lệnh từ Terminal và gửi về Engine qua socket.'],
      ['Docker Engine', 'Daemon chạy nền, pull image, tạo và giám sát container. Chạy bên trong máy ảo Linux của OrbStack.'],
      ['Context', 'Hồ sơ cấu hình chỉ cho CLI biết Engine ở đâu. Mỗi context là một endpoint.'],
      ['OrbStack', 'Môi trường chạy Linux VM + Docker Engine trên macOS; cung cấp socket mặc định tên `orbstack`.'],
      ['Socket', 'Kênh IPC (thường là Unix socket) để CLI và Engine trao đổi yêu cầu.']
    ],
    notes: [
      { title: 'Không phải Docker Desktop', body: 'Khoá này dùng OrbStack vì nó nhẹ, nhanh và không cần license doanh nghiệp. Nếu bạn đang dùng Docker Desktop, mọi lệnh vẫn chạy được; chỉ cần đọc `context ls` sẽ thấy tên khác.' }
    ]
  },
  example: {
    title: 'Vì sao `docker --version` chạy ngon mà `docker info` báo không kết nối?',
    story: [
      'Hiền mới cài OrbStack, mở Terminal và gõ `docker --version`. Terminal in ra `Docker version 26.1.0`. Cô kết luận "mọi thứ sẵn sàng" và chạy ngay `docker run hello-world`. Lệnh treo một lúc rồi báo `Cannot connect to the Docker daemon`.',
      '`docker --version` chỉ đọc chuỗi version được nhúng trong binary CLI; nó không cần Engine. Vì vậy lệnh này in thành công ngay cả khi OrbStack chưa mở, hay khi context đang trỏ tới một server không tồn tại. Chỉ lệnh nào cần Engine (`run`, `ps`, `info`, `images`…) mới lộ ra vấn đề.',
      '`docker info` có hai phần: Client (thông tin CLI) và Server (thông tin Engine). Nếu phần Server trống hoặc báo lỗi, bạn biết ngay CLI không gọi được Engine. Từ đó đi theo thứ tự: OrbStack đang chạy chưa? Context đúng chưa? Socket có tồn tại không?'
    ],
    insight: 'Đừng nhầm "CLI chạy được" với "Engine sẵn sàng". Lần sau khi nghi ngờ Docker hỏng, `docker info` luôn là lệnh đầu tiên, không phải `docker --version`.'
  },
  experiment: {
    goal: 'Xác nhận CLI đang nói chuyện với đúng Engine, và biết cách đọc hai mảnh thông tin quan trọng: context hiện tại và trạng thái Server.',
    setup: 'Mở ứng dụng OrbStack từ Launchpad. Chờ icon trên thanh menu chuyển sang trạng thái sẵn sàng (biểu tượng không còn quay).',
    steps: [
      { do: 'Chạy `docker --version` và `docker compose version`.', expect: 'In ra hai dòng version không lỗi. Nếu lỗi `command not found`, OrbStack chưa cài hoặc PATH chưa có.', why: 'Xác nhận CLI đã được cài và nằm trong PATH. Chưa liên quan Engine.' },
      { do: 'Chạy `docker context ls`.', expect: 'Danh sách context. Dòng có dấu `*` là context hiện tại; thường là `orbstack` sau khi cài OrbStack.', why: 'Biết CLI đang trỏ tới Engine nào. Nếu dấu `*` ở context lạ, dùng `docker context use orbstack` để chuyển.' },
      { do: 'Chạy `docker info`.', expect: 'Output dài gồm hai phần Client và Server. Phần Server có các trường như `Server Version`, `Operating System: OrbStack`, `Kernel Version`.', why: 'Nếu Server hiển thị, CLI đã liên lạc được với Engine. Nếu báo `Cannot connect`, kiểm tra OrbStack đang chạy và context.' },
      { do: 'Chạy `docker run --rm hello-world`.', expect: 'Docker pull image `hello-world`, chạy container, in dòng chữ chào mừng rồi tự xoá vì có `--rm`.', why: 'Đây là smoke test end-to-end: CLI, Engine, registry (Docker Hub) và container runtime đều hoạt động.' }
    ],
    verify: 'Bạn đọc được context hiện tại, thấy `Operating System: OrbStack` trong `docker info`, và lệnh `hello-world` in ra thông điệp thành công.',
    cleanup: 'Container `hello-world` đã tự xoá nhờ `--rm`. Nếu quên, chạy `docker container prune` để dọn container đã dừng.'
  },
  pitfalls: [
    { symptom: '`Cannot connect to the Docker daemon at unix:///var/run/docker.sock`', cause: 'Context đang trỏ tới `default` (socket mặc định của Docker Desktop) nhưng bạn đang dùng OrbStack.', fix: 'Chạy `docker context use orbstack` rồi thử lại. Hoặc kiểm tra `docker context ls` xem OrbStack có trong danh sách không.' },
    { symptom: 'OrbStack đang mở nhưng mọi lệnh đều treo rồi timeout.', cause: 'Máy ảo Linux của OrbStack chưa boot xong, hoặc đang trong trạng thái pause.', fix: 'Mở app OrbStack, chờ icon sẵn sàng. Nếu vẫn treo, quit và mở lại OrbStack.' },
    { symptom: '`docker info` hiển thị Server nhưng `Operating System` lại là `Docker Desktop` không phải OrbStack.', cause: 'Context vẫn đang là `desktop-linux` dù OrbStack đang chạy.', fix: 'Switch context: `docker context use orbstack`. Hoặc trong OrbStack Settings → System → bật "Set as default Docker context".' }
  ],
  deepDive: [
    'Trên Linux, Docker Engine chạy thẳng trên host, không có lớp máy ảo nào. Mọi lệnh tương tác qua `/var/run/docker.sock`. Khi bạn chuyển kiến thức từ Mac sang Linux server, bước **context** biến mất — nhưng kiến thức về cặp CLI/Engine vẫn giữ nguyên.',
    'Trong CI, runner thường có Docker-in-Docker hoặc mount socket của host. Lúc này câu hỏi "context đang trỏ về đâu" trở thành "DOCKER_HOST đang trỏ tới socket nào". Biến môi trường `DOCKER_HOST` override context, nên nếu CI set `DOCKER_HOST=tcp://docker:2375` thì context local không ảnh hưởng.'
  ],
  selfCheck: {
    question: '`docker --version` chạy được nhưng `docker info` báo không kết nối. Bạn đã xác nhận được gì, và bước tiếp theo là gì?',
    answer: [
      'Xác nhận được: binary CLI đã cài và có trong PATH. Chưa xác nhận: Engine có đang chạy hay không, context có đúng không.',
      'Bước tiếp theo theo thứ tự: (1) kiểm tra OrbStack đang mở; (2) chạy `docker context ls` xem dấu `*` ở đâu; (3) nếu context sai, `docker context use orbstack`; (4) nếu context đúng mà vẫn lỗi, restart OrbStack.'
    ]
  },
  references: [
    ['OrbStack Docs: Docker containers', 'https://docs.orbstack.dev/docker/'],
    ['Docker Docs: CLI và Engine', 'https://docs.docker.com/engine/'],
    ['Docker Docs: Context', 'https://docs.docker.com/engine/manage-resources/contexts/']
  ]
};
predictions[1] = {
  prompt: 'Terminal in được phiên bản Docker CLI. Điều đó chứng minh Engine đang chạy chưa?',
  outcomes: [
    ['Chỉ chạy docker --version', 'Bạn chỉ biết CLI đã được cài. Lệnh này in phiên bản mà không cần liên hệ Engine.'],
    ['docker info có phần Server', 'CLI đã nhận được thông tin từ Engine. Dùng docker context ls để xác định bạn đang nói chuyện với Engine nào.']
  ]
};
lessonCommands[1] = `docker --version
docker compose version
docker context ls
docker info
docker run --rm hello-world`;


curriculum[2] = {
  concept: {
    paragraphs: [
      '**Image** là một bản chụp bất biến: filesystem đã dựng sẵn, cộng với một chút metadata nói cho Engine biết nên chạy process nào, với user nào, ở thư mục nào. Image được tổ chức thành nhiều **lớp** (layer) xếp chồng. Mỗi dòng trong Dockerfile thường sinh ra một lớp mới. Các image khác nhau có thể dùng chung lớp cha, nhờ đó tiết kiệm dung lượng và thời gian pull.',
      '**Container** là một instance được tạo từ image. Khi bạn `docker run image`, Engine lấy tất cả các lớp read-only của image, xếp chồng chúng lại rồi thêm **một lớp writable** lên trên cùng. Mọi thay đổi trong container (file mới, file sửa) nằm ở lớp writable này. Khi container bị xoá, lớp writable biến mất — các lớp image gốc vẫn còn nguyên, có thể dùng để tạo container mới.',
      'Hai container cùng image nghĩa là chúng có cùng tập lớp read-only ban đầu, nhưng mỗi container có **lớp writable riêng**. Container A ghi `/tmp/demo` thì container B không thấy file đó, dù hai bên khởi đầu từ cùng image. Muốn chia sẻ dữ liệu giữa hai container, bạn phải chủ động mount cùng một volume — đó là bài sau.',
      '**Tag** như `nginx:alpine` hay `alpine:3.22` là một nhãn gắn với một image ID cụ thể. Tag có thể đổi (ví dụ `nginx:latest` hôm nay trỏ tới image khác hôm qua), còn image ID (digest) thì cố định. **Registry** như Docker Hub là nơi phân phối image; `docker pull` tải image từ registry về máy local.'
    ],
    terms: [
      ['Image', 'Bản chụp bất biến gồm filesystem + metadata khởi động.'],
      ['Layer', 'Một tầng của image. Nhiều image có thể dùng chung layer.'],
      ['Writable layer', 'Lớp ghi riêng của container, nằm trên các lớp image read-only.'],
      ['Tag', 'Nhãn như `nginx:alpine`. Có thể trỏ tới image ID khác nhau theo thời gian.'],
      ['Digest', 'Băm nội dung image, cố định. Dùng `@sha256:…` để ghim một bản chính xác.'],
      ['Registry', 'Nơi lưu và phân phối image, ví dụ Docker Hub, GHCR, ECR.']
    ],
    warnings: [
      { title: 'Tag latest không an toàn trong production', body: 'Tag như `latest` có thể trỏ tới image khác bất kỳ lúc nào. Trong production, ghim bằng digest hoặc tag phiên bản cụ thể (`nginx:1.27.3`) để build lặp lại được.' }
    ]
  },
  example: {
    title: 'Hai container Alpine, một file trong /tmp',
    story: [
      'Bạn chạy container A từ image `alpine:3.22` và ghi `echo lab > /tmp/demo`. Bạn chạy container B cũng từ `alpine:3.22` và chạy `ls /tmp/demo`. Container B báo `No such file or directory`.',
      'Tại sao? Cả A và B đều lấy chung bộ lớp read-only của image alpine, nhưng lớp writable thì tách rời. File `/tmp/demo` nằm trong lớp writable của A, nên B không nhìn thấy. Đây là tính cô lập filesystem cơ bản của container.',
      'Nếu bạn gắn cùng một named volume vào `/tmp` cho cả hai container, kết quả khác hẳn: B sẽ đọc được file. Volume đi vòng qua lớp writable, lưu dữ liệu ở nơi độc lập với container — đó là chủ đề bài 10.'
    ],
    insight: 'Image chứa nội dung ban đầu và cấu hình khởi động. Mọi thứ container ghi lúc chạy đều thuộc về từng container, trừ khi bạn chủ động chia sẻ qua volume hoặc bind mount.'
  },
  experiment: {
    goal: 'Thấy tận mắt tính cô lập giữa hai container cùng image, và đọc được metadata của image bằng `docker image inspect`.',
    setup: 'Terminal đang trỏ tới OrbStack (đã xác nhận ở bài 1).',
    steps: [
      { do: 'Chạy `docker pull alpine:3.22`.', expect: 'Docker tải image về. Nếu đã có sẵn, báo `Image is up to date`.', why: 'Đảm bảo image có trong local trước khi inspect, để tách bạch lỗi mạng với lỗi khác.' },
      { do: 'Chạy `docker image inspect alpine:3.22 | less`.', expect: 'Output JSON dài. Tìm các trường `Architecture`, `Os`, `Config.Entrypoint`, `Config.Cmd`, `RootFS.Layers`.', why: 'Metadata của image cho biết sẽ chạy ở kernel nào, process mặc định là gì, và có bao nhiêu lớp.' },
      { do: 'Chạy `docker run --rm alpine:3.22 sh -c "echo lab > /tmp/demo; ls /tmp/demo"`.', expect: 'In ra `/tmp/demo`. Container tự xoá nhờ `--rm`.', why: 'Container A tạo file trong lớp writable của nó.' },
      { do: 'Chạy `docker run --rm alpine:3.22 sh -c "test ! -e /tmp/demo && echo isolated"`.', expect: 'In ra `isolated`.', why: 'Container B không thấy file của A. Đây là bằng chứng của tính cô lập.' }
    ],
    verify: 'Bạn đọc được `Architecture: arm64` (hoặc `amd64`) trong inspect, container A tạo được file, container B không thấy file đó.',
    cleanup: 'Cả hai container đã tự xoá nhờ `--rm`. Image `alpine:3.22` giữ lại để bài sau dùng.'
  },
  pitfalls: [
    { symptom: '`docker run alpine` báo `image operating system does not match`.', cause: 'Image chỉ có bản cho platform khác (ví dụ amd64) và Docker không có emulation.', fix: 'Pull image đa kiến trúc (`alpine` thường là multi-arch) hoặc chạy với `--platform linux/amd64` nếu có Rosetta.' },
    { symptom: 'Chạy A tạo file, chạy B vẫn không thấy, dù "biết rõ hai container là một image".', cause: 'Hiểu nhầm cơ chế lớp writable. Tư duy "cùng image = cùng filesystem" là sai.', fix: 'Dùng volume hoặc bind mount để chia sẻ. Hoặc chấp nhận tính cô lập và dùng cơ chế giao tiếp khác (API, network, DB).' },
    { symptom: 'Pull `nginx:alpine` hôm nay và hôm qua, nhận image ID khác nhau.', cause: 'Tag di động. Maintainer có thể push bản mới với cùng tag.', fix: 'Trong production, ghim digest: `nginx@sha256:…`. Xem digest bằng `docker image inspect --format={{.Id}} nginx:alpine`.' }
  ],
  deepDive: [
    'Mỗi lớp image được identify bằng một hash nội dung. Nếu hai image có một bước `RUN apt-get update` giống nhau, Docker chia sẻ lớp đó giữa hai image. Đây là lý do dung lượng tổng của nhiều image Debian không phải là tổng từng image — có rất nhiều lớp dùng chung.',
    'OrbStack trên Mac Apple Silicon mặc định chạy image `arm64`. Nhiều image chính thức có cả bản `arm64` và `amd64` (multi-arch manifest); Docker tự chọn bản phù hợp với kiến trúc máy. Khi gặp image chỉ có `amd64`, bạn có thể thêm `--platform linux/amd64` để dùng emulation — chạy chậm hơn nhiều.'
  ],
  selfCheck: {
    question: 'Hai container dùng chung image. Nếu một container ghi vào `/tmp` thì container kia có đọc được không? Vì sao?',
    answer: [
      'Không, trừ khi bạn chủ động chia sẻ storage bằng volume hoặc bind mount.',
      'Mỗi container có lớp writable riêng nằm trên các lớp image chung. File `/tmp/demo` được ghi vào lớp writable của container đầu, nên container thứ hai không thấy.'
    ]
  },
  prediction: {
    prompt: 'Container A ghi `/tmp/demo`. Container B dùng cùng image. B đọc được file không?',
    outcomes: [
      ['A và B dùng chung image, không có volume', 'B không thấy file. Lớp ghi của A tách khỏi lớp ghi của B.'],
      ['A và B gắn cùng volume tại /tmp', 'B thấy file. Dữ liệu đi vào volume chung thay vì lớp ghi riêng của A.']
    ]
  },
  references: [
    ['Docker Learn: Containers và images', 'https://docs.docker.com/learn/content/what-is-a-container/'],
    ['Docker Docs: About images', 'https://docs.docker.com/get-started/overview/#docker-objects']
  ]
};
lessonCommands[2] = `docker pull alpine:3.22
docker image inspect alpine:3.22
docker run --rm alpine:3.22 sh -c "echo lab > /tmp/demo; ls /tmp/demo"
docker run --rm alpine:3.22 sh -c "test ! -e /tmp/demo && echo isolated"`;
curriculum[3] = {
  concept: {
    paragraphs: [
      'Một container không chỉ có hai trạng thái "chạy" và "không chạy". Nó đi qua một **vòng đời** gồm nhiều giai đoạn: `created` (đã có cấu hình nhưng chưa start), `running` (process bên trong đang sống), `paused` (process bị đóng băng nhưng chưa dừng), `exited` (process đã kết thúc, cấu hình và lớp writable còn), `dead` (lỗi nội bộ không xoá được). Hiểu vòng đời giúp bạn chọn đúng lệnh thay vì đoán mò.',
      '`docker run` là một **lệnh tổng hợp** thực ra làm hai việc: `docker create` (tạo container từ image, cấp cho nó một ID và một lớp writable mới) rồi `docker start` (chạy process entrypoint bên trong). Hai bước này tách rời vì vậy bạn có thể `create` trước, inspect cấu hình, rồi mới `start` khi sẵn sàng — hữu ích khi dựng pipeline.',
      '`docker stop` gửi tín hiệu `SIGTERM` tới process chính, chờ tối đa 10 giây rồi gửi `SIGKILL` nếu process chưa chết. Đây là cách **dừng graceful**. Ngược lại, `docker kill` gửi `SIGKILL` ngay lập tức — process không kịp dọn dẹp, cache không kịp flush, file có thể hỏng. Mặc định luôn dùng `stop`, chỉ `kill` khi container treo không phản hồi.',
      'Sau khi container `exited`, nó vẫn chiếm chỗ trên disk vì **lớp writable và metadata vẫn còn**. Bạn có thể `docker start` lại container đó để tiếp tục từ trạng thái cũ. Nếu không cần nữa, `docker rm` để xoá hoàn toàn. Cờ `--rm` trong `docker run` tự động xoá container khi process kết thúc — tiện cho smoke test, nhưng không dùng được nếu bạn muốn start lại.'
    ],
    terms: [
      ['created', 'Container đã tạo (có ID, lớp writable) nhưng process chưa chạy.'],
      ['running', 'Process entrypoint đang sống. `docker ps` hiển thị ở đây.'],
      ['exited', 'Process đã kết thúc. Container vẫn tồn tại, có thể start lại hoặc inspect.'],
      ['docker ps -a', 'Liệt kê cả container đang chạy lẫn container đã exited. Không có `-a` chỉ thấy running.'],
      ['SIGTERM / SIGKILL', 'Tín hiệu dừng graceful / cưỡng bức. `stop` dùng SIGTERM trước; `kill` dùng SIGKILL ngay.'],
      ['--rm', 'Cờ của `docker run` khiến container tự xoá sau khi exited.']
    ],
    notes: [
      { title: 'Đặt tên container bằng `--name`', body: 'Không đặt tên thì Docker sinh ra tên ngẫu nhiên như `relaxed_hopper`. Đặt tên rõ như `docker-lab-web` giúp mọi lệnh sau đều ngắn gọn (`docker stop docker-lab-web`) và script được.' }
    ]
  },
  example: {
    title: 'Vì sao `docker ps` không thấy container mà `docker start` vẫn chạy được?',
    story: [
      'Minh chạy `docker run -d --name api nginx:alpine` cho một demo, sau đó stop container để đi họp. Khi quay lại, anh gõ `docker ps` và không thấy `api` đâu. Anh nghĩ container đã bị xoá và gõ lại `docker run -d --name api nginx:alpine`. Lệnh báo lỗi `Conflict. The container name "/api" is already in use`.',
      'Thực tế container `api` vẫn tồn tại, chỉ đang ở trạng thái `exited`. `docker ps` không có cờ `-a` nên chỉ hiển thị container `running`. `docker ps -a` sẽ thấy `api` với status `Exited (0) 15 minutes ago`. Để tiếp tục, Minh chỉ cần `docker start api` — process được khởi động lại trong chính lớp writable cũ, không mất gì.',
      'Nếu Minh muốn bắt đầu sạch, anh phải `docker rm api` trước khi `docker run` lại với cùng tên. Hoặc dùng tên khác. Lỗi "name already in use" gần như luôn là do có container exited cùng tên — không phải do bug.'
    ],
    insight: 'Container exited vẫn giữ tên và lớp writable. Hãy phân biệt "không hiển thị trong `docker ps`" với "đã bị xoá". Dùng `docker ps -a` khi nghi ngờ.'
  },
  experiment: {
    goal: 'Chạy container qua đầy đủ vòng đời: run, stop, start lại, rm. Quan sát sự khác biệt giữa `docker ps` và `docker ps -a`.',
    setup: 'Terminal trỏ tới OrbStack, image `nginx:alpine` sẽ tự pull nếu chưa có.',
    steps: [
      { do: 'Chạy `docker run -d --name docker-lab-web -p 127.0.0.1:8080:80 nginx:alpine`.', expect: 'In ra một container ID dài (64 ký tự hex). Không có log nào khác vì `-d` chạy nền.', why: '`-d` tách terminal khỏi container, `--name` đặt tên cố định để các lệnh sau ngắn gọn. Cờ `-p` để bài sau thấy trang chủ nginx.' },
      { do: 'Chạy `docker ps`.', expect: 'Một dòng cho `docker-lab-web`, status `Up X seconds`, port `127.0.0.1:8080->80/tcp`.', why: 'Xác nhận container đang `running` thật, không treo khi start.' },
      { do: 'Mở trình duyệt vào `http://127.0.0.1:8080`.', expect: 'Trang mặc định "Welcome to nginx!".', why: 'Smoke test nhanh để biết container không chỉ chạy mà còn phục vụ request.' },
      { do: 'Chạy `docker stop docker-lab-web` rồi `docker ps`.', expect: '`stop` in ra tên container sau 1-2 giây. `docker ps` không thấy nó nữa.', why: 'Stop gửi SIGTERM — nginx nhận và tự tắt graceful. Container chuyển sang `exited`.' },
      { do: 'Chạy `docker ps -a`, tìm dòng `docker-lab-web` với status `Exited`.', expect: 'Một dòng với status `Exited (0) N seconds ago`. Exit code 0 nghĩa là dừng bình thường.', why: 'Container vẫn tồn tại dù không chạy. Bước này đập tan hiểu nhầm "stop = delete".' },
      { do: 'Chạy `docker start docker-lab-web` rồi refresh trình duyệt.', expect: '`start` in lại tên container. Trình duyệt lại thấy trang nginx.', why: 'Start lại container cũ — nhanh hơn `run` mới vì không phải tạo lớp writable mới.' },
      { do: 'Chạy `docker stop docker-lab-web && docker rm docker-lab-web`.', expect: 'In tên container hai lần. `docker ps -a` không còn thấy `docker-lab-web`.', why: 'Dọn dẹp hoàn toàn. Lớp writable và cấu hình của container được giải phóng.' }
    ],
    verify: 'Bạn thấy container đi qua các trạng thái running → exited → running → removed, và biết lệnh nào gây ra chuyển trạng thái nào.',
    cleanup: 'Container đã rm. Image `nginx:alpine` giữ lại cho bài 4.'
  },
  pitfalls: [
    { symptom: '`docker run` báo `Conflict. The container name "/docker-lab-web" is already in use`.', cause: 'Có một container cùng tên ở trạng thái exited từ lần chạy trước.', fix: 'Chạy `docker rm docker-lab-web` để xoá, hoặc `docker start docker-lab-web` nếu muốn tiếp tục dùng container cũ.' },
    { symptom: '`docker stop` chờ 10 giây rồi mới trả về.', cause: 'Process chính trong container không xử lý SIGTERM, Docker phải chờ hết timeout rồi gửi SIGKILL.', fix: 'Với container tự viết, handle SIGTERM đúng cách. Với container của người khác, chấp nhận delay hoặc giảm `--time=3` nếu bạn chắc.' },
    { symptom: 'Container `exited` ngay sau khi `docker run`, exit code 0.', cause: 'Process chính kết thúc ngay (ví dụ chạy `echo hello` xong là xong). Container không phải daemon.', fix: 'Dùng image có long-running process (nginx, redis), hoặc override CMD thành thứ chạy mãi như `sleep infinity` khi debug.' }
  ],
  deepDive: [
    'Có một trạng thái ít gặp là `restarting` — xuất hiện khi container crash và `--restart` policy đang khởi động lại nó. Nếu bạn thấy container cứ nhảy giữa `running` và `restarting` liên tục, process đang crash ngay sau khi start. Chạy `docker logs <name>` để xem lý do, đừng chỉ restart thêm.',
    'Trên Linux production, admin thường đặt `--restart=unless-stopped` để container tự start lại sau khi reboot máy. Với dev trên Mac, OrbStack mặc định không auto-start container khi mở lại máy — đây là hành vi mong muốn cho môi trường thử nghiệm, tránh container cũ tự mọc dậy gây bối rối.'
  ],
  selfCheck: {
    question: 'Bạn chạy `docker ps` không thấy container `api`, nhưng `docker run --name api ...` lại báo tên đã tồn tại. Điều gì đang xảy ra và bạn làm gì?',
    answer: [
      'Container `api` đang ở trạng thái `exited`, không phải bị xoá. `docker ps` mặc định chỉ hiện container running nên bạn không thấy nó, nhưng Docker Engine vẫn giữ record cùng với tên.',
      'Chạy `docker ps -a` để xác nhận. Sau đó hoặc `docker start api` để tiếp tục dùng container cũ, hoặc `docker rm api` rồi `docker run` lại để bắt đầu sạch.'
    ]
  },
  prediction: {
    prompt: 'Bạn `docker stop` một container nginx. Một phút sau `docker ps` không thấy nó. Nếu bạn `docker start` lại bằng tên cũ, chuyện gì xảy ra?',
    outcomes: [
      ['Chỉ stop, chưa rm', 'Container start lại thành công, trang nginx lại truy cập được. Lớp writable còn nguyên.'],
      ['Đã `docker rm` sau khi stop', '`docker start` báo `No such container`. Phải `docker run` lại từ đầu.']
    ]
  },
  references: [
    ['Docker Docs: Container lifecycle', 'https://docs.docker.com/engine/containers/run/'],
    ['Docker CLI: docker container', 'https://docs.docker.com/reference/cli/docker/container/'],
    ['Docker Docs: docker stop', 'https://docs.docker.com/reference/cli/docker/container/stop/']
  ]
};
predictions[3] = {
  prompt: 'Container exited nhưng chưa bị xoá. Bạn `docker run` lại cùng tên — kết quả?',
  outcomes: [
    ['Chưa `docker rm`', 'Lỗi name conflict. Dùng `docker start` để tiếp tục hoặc `docker rm` rồi run lại.'],
    ['Đã `docker rm`', 'Run thành công, container mới với lớp writable mới. Mọi thay đổi trong container cũ đã mất.']
  ]
};
lessonCommands[3] = `docker run -d --name docker-lab-web -p 127.0.0.1:8080:80 nginx:alpine
docker ps
docker ps -a
docker stop docker-lab-web
docker ps -a
docker start docker-lab-web
docker stop docker-lab-web
docker rm docker-lab-web`;


curriculum[4] = {
  concept: {
    paragraphs: [
      'Mỗi container có một **network namespace** riêng — nó có interface, IP và bảng port tách biệt với host. Khi nginx trong container listen trên port 80, port đó chỉ tồn tại bên trong container. Máy Mac của bạn không tự thấy nó. Để từ trình duyệt host truy cập được, Docker phải **ánh xạ** (publish) một port của host sang port của container. Đó là ý nghĩa của cờ `-p`.',
      'Cú pháp `-p 127.0.0.1:8080:80` đọc từ trái sang: bind vào địa chỉ `127.0.0.1` trên host, port `8080` của host, forward vào port `80` trong container. Thiếu phần địa chỉ (`-p 8080:80`) thì Docker bind vào `0.0.0.0` — tức là cả mạng LAN đều gọi vào được. Trong môi trường lab trên laptop, luôn **bind rõ `127.0.0.1`** để tránh vô tình mở service ra wifi quán cà phê.',
      'Port **host** phải duy nhất tại một thời điểm — chỉ một process được bind port 8080 trên cùng địa chỉ. Port **container** không có ràng buộc đó: bạn có thể chạy 10 container cùng listen port 80 miễn là mỗi container ánh xạ ra một port host khác (`8080:80`, `8081:80`, `8082:80`…). Hiểu điều này giúp thiết kế lab nhiều service song song mà không phải sửa code trong image.',
      'Khi `-p` thất bại (ví dụ port đã bị chiếm), Docker báo lỗi **ngay lúc start container**, không phải lúc có request. Lỗi điển hình: `bind: address already in use`. Hiểu thông báo này đúng là kỹ năng QA cơ bản — nguyên nhân gần như luôn là một process khác (hoặc một container khác) đang giữ port đó.'
    ],
    terms: [
      ['Port mapping', 'Ánh xạ port host → port container, cú pháp `HOST:CONTAINER`.'],
      ['Publish', 'Thuật ngữ Docker cho việc mở port container ra ngoài. Cờ `-p` hoặc `--publish`.'],
      ['127.0.0.1', 'Loopback — chỉ máy local gọi được. An toàn cho lab.'],
      ['0.0.0.0', 'Bind mọi interface, bao gồm wifi/LAN. Nguy hiểm nếu lab có data nhạy cảm.'],
      ['EXPOSE', 'Chỉ thị trong Dockerfile ghi chú port container sẽ listen. Không tự publish; chỉ là tài liệu.'],
      ['bind: address already in use', 'Lỗi khi port host đã có process khác chiếm.']
    ],
    warnings: [
      { title: 'Đừng bỏ `127.0.0.1` khi chạy service có dữ liệu thật', body: '`-p 8080:80` mở service cho cả mạng LAN. Nếu lab có DB dev với dữ liệu khách thật, đồng nghiệp cùng wifi có thể truy cập. Luôn thêm `127.0.0.1:` trừ khi bạn chủ động muốn người khác gọi vào.' }
    ]
  },
  example: {
    title: 'Hai team cùng dùng port 8080 — ai thắng?',
    story: [
      'Lan đang chạy React dev server trên port 8080 cho dự án A. Cô mở Terminal thứ hai, chạy `docker run -d -p 8080:80 nginx:alpine` cho dự án B. Container báo `Error response from daemon: driver failed programming external connectivity ... bind: address already in use`. Container không start được.',
      'Lý do đơn giản: port 8080 trên host đã bị React dev server chiếm. Docker không thể ép hai process cùng bind một port — hệ điều hành chặn ở tầng kernel. Lan có ba lựa chọn: (1) tắt React dev server, (2) chạy container trên port host khác `-p 8081:80`, hoặc (3) bind vào địa chỉ khác nếu máy có nhiều IP (hiếm gặp trên laptop).',
      'Trong thực tế team QA thường gặp biến thể: "hôm qua chạy ngon, hôm nay báo port in use". Thủ phạm thường là một container cũ còn chạy từ phiên trước mà bạn quên — `docker ps` sẽ lộ ra. Cách phòng ngừa: dùng `--rm` cho container tạm, hoặc đặt tên rõ để tiện stop.'
    ],
    insight: 'Port conflict không phải bug của Docker; đó là hệ điều hành bảo vệ bạn khỏi hai process bind trùng. Giải quyết bằng cách đổi port host, hoặc dừng process đang giữ port.'
  },
  experiment: {
    goal: 'Hiểu từng phần của `-p HOST:CONTAINER`, chủ động tạo port conflict rồi đọc lỗi, và biết cách tìm ai đang giữ port.',
    setup: 'Terminal sạch, không còn container `docker-lab-*` nào (`docker ps -a` trống hoặc không có tên trùng).',
    steps: [
      { do: 'Chạy `docker run -d --rm --name docker-lab-port -p 127.0.0.1:8080:80 nginx:alpine`.', expect: 'In ra container ID. `docker ps` thấy một dòng với port `127.0.0.1:8080->80/tcp`.', why: '`--rm` để container tự xoá khi stop, không để lại rác. `127.0.0.1:` giới hạn chỉ loopback.' },
      { do: 'Mở `http://127.0.0.1:8080` trong trình duyệt.', expect: 'Trang mặc định nginx.', why: 'Xác nhận ánh xạ thực sự hoạt động, không chỉ là `docker ps` báo cáo.' },
      { do: 'Mở Terminal thứ hai, chạy `docker run -d --rm --name docker-lab-port2 -p 127.0.0.1:8080:80 nginx:alpine`.', expect: 'Lỗi: `Error response from daemon: ... bind: address already in use`. Container không start.', why: 'Cùng port host → kernel chặn. Đây là lỗi điển hình bạn phải quen mặt.' },
      { do: 'Thử lại với port host khác: `docker run -d --rm --name docker-lab-port2 -p 127.0.0.1:8081:80 nginx:alpine`.', expect: 'Lần này thành công. `docker ps` thấy hai container, một trên 8080, một trên 8081.', why: 'Chứng minh port container trùng nhau vẫn OK; chỉ port host phải duy nhất.' },
      { do: 'Chạy `lsof -nP -iTCP:8080 -sTCP:LISTEN` để xem ai giữ port.', expect: 'Một dòng cho process `com.docker.backend` hoặc tương tự, với PID.', why: 'Kỹ năng điều tra: khi gặp conflict, bạn phải tìm được thủ phạm thực sự đang bind port.' },
      { do: 'Chạy `docker stop docker-lab-port docker-lab-port2`.', expect: 'In hai tên. `docker ps` trống. Container tự xoá nhờ `--rm`.', why: 'Dọn dẹp và trả port về tự do.' }
    ],
    verify: 'Bạn đọc được dòng port trong `docker ps` đúng theo cú pháp, tạo được lỗi `address already in use`, và tìm được process chiếm port bằng `lsof`.',
    cleanup: 'Container đã tự xoá. Nếu còn `docker ps -a` còn dòng nào, chạy `docker rm -f <name>`.'
  },
  pitfalls: [
    { symptom: '`curl 127.0.0.1:8080` báo `Connection refused` dù `docker ps` thấy container chạy.', cause: 'Service bên trong container listen trên `127.0.0.1` thay vì `0.0.0.0`, nên port mapping không thấy nó. Hoặc service chưa kịp sẵn sàng.', fix: 'Với app tự viết, bind vào `0.0.0.0` để Docker có thể forward. Hoặc chờ vài giây và thử lại — nhiều service mất 2-5 giây để warmup.' },
    { symptom: '`-p 80:80` báo lỗi permission trên Mac.', cause: 'Port < 1024 cần quyền root trên nhiều hệ điều hành.', fix: 'Dùng port >= 1024 cho dev (8080, 8081…). Trong production trên Linux, dùng systemd capability hoặc reverse proxy riêng.' },
    { symptom: 'Container báo chạy nhưng không ai từ LAN truy cập được.', cause: 'Bạn bind `127.0.0.1:` nên chỉ loopback — đó là an toàn mong muốn.', fix: 'Nếu thực sự muốn share, bỏ phần `127.0.0.1:` để bind `0.0.0.0`. Chỉ làm khi hiểu rủi ro.' }
  ],
  deepDive: [
    'Trên macOS, Docker Desktop và OrbStack dùng một userland proxy (`vpnkit` hoặc tương đương) để chuyển traffic từ port host trên macOS vào máy ảo Linux. Vì thế `lsof` trên Mac thấy `com.docker.backend` giữ port, không phải nginx. Trong production trên Linux, Docker dùng `iptables` DNAT thẳng — không có proxy userland, performance tốt hơn.',
    'Cờ `-P` (chữ P hoa) tự động publish tất cả port được `EXPOSE` trong Dockerfile, ánh xạ ra port host ngẫu nhiên. Tiện cho CI (không sợ conflict) nhưng khó debug thủ công — bạn phải `docker port <name>` để biết port host nào được chọn.'
  ],
  selfCheck: {
    question: 'Bạn muốn chạy hai container nginx song song trên cùng một máy để test load balancer. Thiết kế cờ `-p` thế nào?',
    answer: [
      'Mỗi container cần một port host khác nhau, nhưng port container có thể trùng. Ví dụ: `-p 127.0.0.1:8080:80` cho container thứ nhất và `-p 127.0.0.1:8081:80` cho container thứ hai.',
      'Load balancer (hoặc test script) sẽ gọi vào `127.0.0.1:8080` và `127.0.0.1:8081` như hai backend. Bên trong mỗi container, nginx vẫn listen port 80 — không cần đổi config image.'
    ]
  },
  prediction: {
    prompt: 'Bạn chạy `docker run -d -p 8080:80 nginx` khi React dev server đang chiếm port 8080. Chuyện gì xảy ra?',
    outcomes: [
      ['Docker không bỏ qua conflict', 'Lệnh báo `bind: address already in use`, container không start. Phải đổi port host hoặc tắt React.'],
      ['Nếu bạn thử `-p 127.0.0.1:8081:80`', 'Container start ngon, React vẫn ở 8080, nginx ở 8081. Không ai đụng ai.']
    ]
  },
  references: [
    ['Docker Docs: Published ports', 'https://docs.docker.com/engine/network/#published-ports'],
    ['Docker Run: -p flag', 'https://docs.docker.com/reference/cli/docker/container/run/#publish'],
    ['nginx Docker image', 'https://hub.docker.com/_/nginx']
  ]
};
predictions[4] = {
  prompt: 'Port 8080 đang bị React chiếm. Bạn chạy `docker run -p 8080:80 nginx`. Kết quả?',
  outcomes: [
    ['Cùng port host', 'Lỗi `bind: address already in use`. Container không start.'],
    ['Đổi sang `-p 8081:80`', 'Container start ngon. React vẫn 8080, nginx ở 8081.']
  ]
};
lessonCommands[4] = `docker run -d --rm --name docker-lab-port -p 127.0.0.1:8080:80 nginx:alpine
docker ps
curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:8080
docker run -d --rm --name docker-lab-port2 -p 127.0.0.1:8080:80 nginx:alpine
docker run -d --rm --name docker-lab-port2 -p 127.0.0.1:8081:80 nginx:alpine
lsof -nP -iTCP:8080 -sTCP:LISTEN
docker stop docker-lab-port docker-lab-port2`;


curriculum[5] = {
  concept: {
    paragraphs: [
      '**Dockerfile** là một kịch bản text mô tả cách build một image. Mỗi dòng có một **chỉ thị** (instruction) viết hoa như `FROM`, `COPY`, `RUN`, `CMD`. Mỗi chỉ thị thay đổi filesystem hoặc metadata, và thường tạo ra một **layer** mới. Đọc Dockerfile đúng là đọc tuần tự từ trên xuống, hình dung filesystem được "bồi đắp" sau mỗi bước.',
      '`FROM image:tag` chọn image gốc — mọi thứ phía dưới xây trên nền này. `FROM python:3.11-slim` nghĩa là bạn thừa kế một Debian nhỏ gọn đã có Python 3.11. `WORKDIR /app` giống `cd /app` nhưng cho mọi chỉ thị tiếp theo, và tự tạo thư mục nếu chưa có. `COPY src dest` sao chép từ **build context** (thư mục trên host) vào image.',
      '`RUN` thực thi lệnh **lúc build**, sinh ra thay đổi vĩnh viễn trong layer mới. `RUN pip install -r requirements.txt` cài package một lần và nằm trong image. `CMD` thì khác hẳn: nó khai báo **lệnh mặc định lúc chạy container**, không chạy lúc build. Nhầm lẫn giữa `RUN` và `CMD` là lỗi kinh điển của người mới.',
      'Dockerfile không chạy từ trên xuống mỗi lần container start — nó chạy một lần lúc `docker build`. Sản phẩm là image. Khi `docker run` image, chỉ `CMD` (hoặc `ENTRYPOINT`) được thực thi. Hiểu rõ ranh giới **build time** và **run time** giúp bạn biết đặt logic ở đâu: cài dependency vào `RUN`, còn migration DB nên vào entrypoint hoặc init container.'
    ],
    terms: [
      ['FROM', 'Chỉ thị bắt buộc đầu tiên, chọn image gốc.'],
      ['WORKDIR', 'Đặt thư mục làm việc cho các chỉ thị sau và cho process khi container chạy.'],
      ['COPY', 'Sao chép file từ build context vào image. Chỉ chạy lúc build.'],
      ['RUN', 'Thực thi lệnh shell lúc build, kết quả nằm vĩnh viễn trong image.'],
      ['CMD', 'Lệnh mặc định chạy khi container start. Có thể override khi `docker run`.'],
      ['Build context', 'Thư mục bạn truyền cho `docker build`, thường là `.`. Mọi `COPY` lấy file từ đây.']
    ],
    notes: [
      { title: 'CMD dạng JSON array', body: 'Khuyến nghị dùng dạng array: `CMD ["python", "app.py"]`. Dạng string `CMD python app.py` chạy qua `/bin/sh -c`, gây rắc rối với signal handling — SIGTERM có thể không tới process Python.' }
    ]
  },
  example: {
    title: 'Mở Dockerfile của Flask + Redis trong awesome-compose',
    story: [
      'Repo mẫu `docker/awesome-compose/flask-redis/web/` có một Dockerfile ngắn: `FROM python:3.7-alpine`, `WORKDIR /code`, `ENV FLASK_APP=app.py`, `COPY requirements.txt requirements.txt`, `RUN pip install -r requirements.txt`, `COPY . .`, `CMD ["flask", "run"]`. Nhìn qua chỉ bảy dòng, nhưng mỗi dòng dạy một khái niệm.',
      'Lý do `COPY requirements.txt` được tách khỏi `COPY . .` là tối ưu **build cache** (bài 6): khi code thay đổi mà deps không đổi, Docker tái dùng layer `pip install` — build nhanh hơn rất nhiều. Đây là pattern bạn sẽ thấy ở hầu hết Dockerfile Python chuyên nghiệp.',
      '`CMD ["flask", "run"]` tận dụng `FLASK_APP` đã set ở `ENV` và `WORKDIR /code` để biết app ở đâu. Không có `flask run` nào chạy lúc build — chỉ chạy khi `docker run`. Nếu bạn muốn test command khác, override bằng `docker run image python -c "print(1)"`.'
    ],
    insight: 'Mỗi chỉ thị có "thời điểm" riêng: `FROM`, `COPY`, `RUN` ở **build time**; `CMD`, `ENTRYPOINT`, biến env runtime ở **run time**. Đọc Dockerfile là tách hai cột đó ra trong đầu.'
  },
  experiment: {
    goal: 'Đọc một Dockerfile thật và chỉ ra mỗi dòng chạy lúc build hay lúc run, đồng thời quan sát output của `docker build`.',
    setup: 'Cần git và kết nối mạng. Nếu không có git, có thể download zip của repo.',
    steps: [
      { do: 'Clone repo mẫu: `git clone https://github.com/docker/awesome-compose.git /tmp/awesome-compose`.', expect: 'Clone xong trong vài giây. Thư mục `/tmp/awesome-compose/flask-redis` có `compose.yaml`, `requirements.txt`, `app.py` và `web/Dockerfile`.', why: 'Có source thật để đọc, thay vì đọc code bạn chưa từng thấy.' },
      { do: 'Đọc file: `cat /tmp/awesome-compose/flask-redis/web/Dockerfile`.', expect: 'Thấy 7 dòng chỉ thị: FROM, WORKDIR, ENV, hai COPY, RUN, CMD.', why: 'Tận mắt thấy cấu trúc đã học, không chỉ qua ảnh trong sách.' },
      { do: 'Với mỗi dòng, tự trả lời: dòng này chạy lúc build hay lúc run? Nó thay đổi gì?', expect: '`FROM/WORKDIR/ENV/COPY/RUN` đều build-time. `CMD` chỉ đọc lúc run.', why: 'Tư duy chủ động quan trọng hơn việc nhớ thuộc danh sách chỉ thị.' },
      { do: 'Chạy build thử: `docker build -t flask-redis-demo /tmp/awesome-compose/flask-redis/web`.', expect: 'Docker in tuần tự `[1/5] FROM python...`, `[2/5] WORKDIR...`, `[3/5] COPY requirements.txt...`, `[4/5] RUN pip install...` (lâu nhất), `[5/5] COPY . .`. Kết thúc với `naming to docker.io/library/flask-redis-demo`.', why: 'Thấy tận mắt tương quan giữa dòng Dockerfile và step trong build output.' },
      { do: 'Kiểm tra: `docker image inspect flask-redis-demo --format "{{.Config.Cmd}}"`.', expect: 'In ra `[flask run]`.', why: 'Xác nhận `CMD` chỉ được lưu như metadata, không chạy lúc build.' }
    ],
    verify: 'Bạn giải thích được mỗi dòng Dockerfile làm gì, và phân biệt dòng nào xảy ra trong lúc build với dòng nào chỉ có hiệu lực lúc run.',
    cleanup: 'Giữ image `flask-redis-demo` cho bài 6. Xoá bằng `docker image rm flask-redis-demo` khi không cần.'
  },
  pitfalls: [
    { symptom: '`RUN apt-get install` báo `E: Unable to locate package` hoặc tương tự.', cause: 'Image base là Alpine (dùng `apk`) chứ không phải Debian/Ubuntu (dùng `apt`). Hoặc thiếu `apt-get update` trước đó.', fix: 'Dùng đúng package manager của base image. Với Debian: `RUN apt-get update && apt-get install -y <pkg> && rm -rf /var/lib/apt/lists/*` trong cùng một RUN để không phình layer.' },
    { symptom: 'Container start rồi exit ngay, không có log lỗi.', cause: '`CMD` ở dạng string và không đọc được, hoặc script entrypoint thiếu quyền execute.', fix: 'Dùng `CMD ["executable", "arg1", "arg2"]` dạng array. Nếu dùng script: `COPY entrypoint.sh /` rồi `RUN chmod +x /entrypoint.sh`.' },
    { symptom: '`COPY ./src /app` báo `COPY failed: no source files were specified`.', cause: 'Thư mục `./src` không có trong build context, hoặc bị `.dockerignore` loại bỏ.', fix: 'Kiểm tra bạn chạy `docker build` từ đúng thư mục, và file `.dockerignore` không loại nhầm thư mục cần COPY.' }
  ],
  deepDive: [
    '`ENTRYPOINT` và `CMD` phối hợp nhau: `ENTRYPOINT` là lệnh chính, `CMD` là tham số mặc định. Ví dụ `ENTRYPOINT ["python"]` + `CMD ["app.py"]`, container chạy `python app.py`. Khi `docker run image main.py`, nó trở thành `python main.py` — `CMD` bị override bằng argument sau tên image. Pattern này giúp image hoạt động như một CLI tool.',
    '`ARG` khác `ENV`: `ARG` chỉ sống lúc build (truyền qua `--build-arg`), còn `ENV` được ghi vào image và tồn tại khi container chạy. Nếu bạn cần token chỉ dùng lúc build (ví dụ truy cập private pip index), dùng `ARG`. Nếu cần biến chạy ở runtime (DB URL), dùng `ENV` (hoặc tốt hơn là `-e` lúc run).'
  ],
  selfCheck: {
    question: 'Trong Dockerfile có dòng `RUN pip install flask` và `CMD ["flask", "run"]`. Nếu bạn `docker build` nhưng chưa bao giờ `docker run`, lệnh `flask run` có chạy không?',
    answer: [
      'Không. `CMD` chỉ là metadata — nó ghi vào image "khi nào có container, mặc định chạy lệnh này". Lúc build chỉ có `RUN pip install flask` thực sự chạy, kết quả là flask được cài sẵn trong image.',
      'Để `flask run` thực sự chạy, bạn phải `docker run <image>`. Lúc đó Engine tạo container và thực thi `CMD`. Có thể override bằng `docker run <image> python -c "print(1)"` — khi đó CMD bị bỏ, lệnh mới chạy thay.'
    ]
  },
  references: [
    ['Dockerfile reference', 'https://docs.docker.com/reference/dockerfile/'],
    ['awesome-compose: flask-redis', 'https://github.com/docker/awesome-compose/tree/master/flask-redis'],
    ['Docker Docs: Writing a Dockerfile', 'https://docs.docker.com/build/concepts/dockerfile/']
  ]
};
lessonCommands[5] = `git clone https://github.com/docker/awesome-compose.git /tmp/awesome-compose
cat /tmp/awesome-compose/flask-redis/web/Dockerfile
docker build -t flask-redis-demo /tmp/awesome-compose/flask-redis/web
docker image inspect flask-redis-demo --format "{{.Config.Cmd}}"
docker image ls flask-redis-demo`;
lessonSources[5] = [
  ['awesome-compose flask-redis', 'https://github.com/docker/awesome-compose/tree/master/flask-redis']
];


curriculum[6] = {
  concept: {
    paragraphs: [
      '`docker build` nhận hai thứ: một Dockerfile và một **build context**. Build context là thư mục mà Docker đóng gói rồi gửi cho Engine để Engine có thể thực hiện `COPY`. Khi bạn chạy `docker build -t myapp .`, dấu `.` chính là build context — toàn bộ thư mục hiện tại được tar lên và gửi đi. Context quá to (ví dụ chứa `node_modules` hoặc video test) khiến build chậm và tốn RAM; đó là lý do cần `.dockerignore`.',
      '`-t name:tag` gắn một **tag** cho image vừa build. Thiếu tag thì Docker gắn `latest` mặc định. Tag chỉ là nhãn; image ID (digest) mới là identity thật. Bạn có thể tag một image nhiều lần: `docker tag myapp:latest myapp:v1.0 myregistry.com/myapp:prod` — tất cả cùng trỏ về một digest.',
      'Docker build có **layer cache**. Mỗi chỉ thị trong Dockerfile tạo một layer, và Docker hash input của chỉ thị đó. Nếu input không đổi so với lần build trước, Docker dùng lại layer cũ — gọi là **cache hit**. Nếu input đổi, layer đó và **mọi layer sau nó** phải build lại — gọi là **cache miss / cache bust**. Hiểu quy tắc này giúp thiết kế Dockerfile build nhanh.',
      '`docker history <image>` liệt kê các layer theo thứ tự, kèm size và chỉ thị tạo ra chúng. Đây là công cụ debug cache quý giá: khi build lâu hơn mong đợi, chạy `history` xem layer nào to bất thường hoặc đổi liên tục. `docker image ls` cho overview nhanh về tất cả image local: tên, tag, ID, size.'
    ],
    terms: [
      ['Build context', 'Thư mục được gửi tới Engine lúc build. Thường là `.`.'],
      ['.dockerignore', 'File (cùng dạng `.gitignore`) liệt kê file loại khỏi build context.'],
      ['Tag', 'Nhãn `name:version` gắn với image. Có thể gắn nhiều tag cho một image.'],
      ['Layer cache', 'Cơ chế tái dùng layer đã build khi input không đổi.'],
      ['Cache bust', 'Hiện tượng một layer invalid khiến mọi layer sau nó phải build lại.'],
      ['docker history', 'Lệnh xem danh sách layer của image, size và chỉ thị gốc.']
    ],
    notes: [
      { title: 'Build context khác source code', body: 'Dockerfile có thể nằm ngoài build context: `docker build -f path/to/Dockerfile /some/context`. Đây là mẹo hay khi bạn có nhiều Dockerfile trong một repo.' }
    ]
  },
  example: {
    title: 'Vì sao đổi một dòng `app.py` khiến `pip install` chạy lại?',
    story: [
      'Hoa viết một Dockerfile Python đơn giản: `COPY . .` trước rồi `RUN pip install -r requirements.txt`. Lần build đầu mất 90 giây (phần lớn là pip). Cô sửa một dòng trong `app.py`, build lại, vẫn mất 90 giây. Cô băn khoăn vì sao cache không giúp.',
      'Đọc `docker history` thì rõ: layer `COPY . .` nằm **trước** layer `RUN pip install`. Khi `app.py` đổi, layer `COPY` cache miss, và mọi layer sau nó (gồm `pip install`) phải build lại từ đầu. Pip phải tải và cài lại toàn bộ dependency dù `requirements.txt` không hề đổi.',
      'Sửa bằng cách tách: `COPY requirements.txt .` → `RUN pip install -r requirements.txt` → `COPY . .`. Lần sau khi chỉ `app.py` đổi, hai layer đầu cache hit (vì `requirements.txt` không đổi), chỉ layer `COPY . .` cuối cùng build lại. Build từ 90 giây xuống còn 2 giây. Đây là quy tắc vàng cho mọi Dockerfile có dependency riêng biệt.'
    ],
    insight: 'Thứ tự chỉ thị trong Dockerfile ảnh hưởng trực tiếp đến thời gian build. Đưa thứ ít đổi (deps) lên trên, thứ hay đổi (source code) xuống dưới.'
  },
  experiment: {
    goal: 'Tự build một image, đọc được output của build, xem `docker history` và cố ý gây cache miss để quan sát hiệu ứng.',
    setup: 'Đã clone awesome-compose ở bài 5. Nếu chưa, chạy `git clone https://github.com/docker/awesome-compose.git /tmp/awesome-compose`.',
    steps: [
      { do: 'Chạy lần đầu: `docker build -t flask-redis-demo:v1 /tmp/awesome-compose/flask-redis/web`.', expect: 'Build trong 30-90 giây tuỳ mạng. Bước `RUN pip install` chiếm phần lớn. Output cuối: `naming to docker.io/library/flask-redis-demo:v1`.', why: 'Lần đầu không có cache; mọi layer phải build thật. Để làm baseline so sánh.' },
      { do: 'Chạy lại ngay: `docker build -t flask-redis-demo:v1 /tmp/awesome-compose/flask-redis/web`.', expect: 'Lần này rất nhanh (dưới 2 giây). Mỗi bước có `CACHED` ở cuối.', why: 'Toàn bộ input không đổi → toàn bộ layer được reuse. Đây là trải nghiệm "cache tuyệt đối".' },
      { do: 'Chạm vào file source: `touch /tmp/awesome-compose/flask-redis/app.py`. Build lại.', expect: 'Bước `[1/5] FROM`, `[2/5] WORKDIR`, `[3/5] COPY requirements.txt`, `[4/5] RUN pip install` vẫn `CACHED`. Chỉ bước `[5/5] COPY . .` phải chạy lại.', why: 'Dockerfile mẫu đã tách `requirements.txt` ra trước → dependency cache sống sót.' },
      { do: 'Xem history: `docker history flask-redis-demo:v1`.', expect: 'Danh sách layer từ dưới lên: base image python nặng ~45MB, layer pip install thêm vài chục MB, các layer COPY nhỏ. Có cột `CREATED BY` hiển thị chỉ thị gốc.', why: 'Hiểu cấu trúc layer và chỗ nào đang chiếm dung lượng — cơ sở để tối ưu image size.' },
      { do: 'Gắn thêm tag: `docker tag flask-redis-demo:v1 flask-redis-demo:latest`. Rồi `docker image ls flask-redis-demo`.', expect: 'Hai dòng: `flask-redis-demo:v1` và `flask-redis-demo:latest`, cùng IMAGE ID.', why: 'Chứng minh tag là nhãn chứ không phải bản copy — hai tag trỏ cùng một image.' },
      { do: 'Chạy container: `docker run -d --rm --name flask-test -p 127.0.0.1:5000:5000 flask-redis-demo:v1`. Xem log: `docker logs flask-test`.', expect: 'Container start. Log báo Flask listen trên 0.0.0.0:5000. (Có thể có cảnh báo không connect được Redis — chấp nhận, bài sau sửa bằng Compose.)', why: 'Chứng minh image build xong chạy được, không chỉ tạo file nằm im.' }
    ],
    verify: 'Bạn đọc được chữ `CACHED` trong output lần build thứ hai, hiểu vì sao thay đổi `app.py` không bust cache của `pip install`, và image có hai tag trỏ cùng ID.',
    cleanup: '`docker stop flask-test`. Image giữ lại hoặc xoá bằng `docker image rm flask-redis-demo:v1 flask-redis-demo:latest`.'
  },
  pitfalls: [
    { symptom: 'Build cực chậm và output in `transferring context: 2GB`.', cause: 'Build context quá lớn — có thể chứa `node_modules`, `.git`, dataset test hoặc ảnh.', fix: 'Tạo `.dockerignore` liệt kê `node_modules`, `.git`, `*.mp4`, `test-data/`… Build lại sẽ nhanh gấp nhiều lần.' },
    { symptom: 'Sửa code không thấy thay đổi trong container dù đã build lại.', cause: 'Bạn đang chạy container cũ. `docker build` tạo image mới nhưng không tự replace container đang chạy.', fix: 'Stop + rm container cũ, rồi `docker run` lại image mới. Hoặc dùng Compose với `--build` (bài sau).' },
    { symptom: 'Cache không bao giờ hit dù code không đổi.', cause: 'Có chỉ thị như `RUN apt-get update` không có version cố định, hoặc `ADD` từ URL — Docker coi là có thể đã đổi.', fix: 'Gộp `apt-get update && apt-get install` trong một RUN. Với file từ URL, dùng `RUN curl ... && echo <known-sha256>` hoặc chuyển sang `COPY` file local đã verify.' }
  ],
  deepDive: [
    'Docker BuildKit (bật mặc định từ Docker 23+) có khả năng cache nâng cao: cache cross-layer cho `pip`, `apt`, `npm` qua cú pháp `RUN --mount=type=cache,target=/root/.cache/pip`. Cache này tồn tại ngoài image, nên lần build sau pip không phải tải lại package. Rất hữu ích khi deps lớn.',
    'Trong CI, cache không tự có giữa các run. Bạn phải push cache lên registry (`--cache-to type=registry,ref=...`) và pull về (`--cache-from`). GitHub Actions có `docker/build-push-action` hỗ trợ sẵn. Không làm thì mỗi CI run build từ 0 — chậm và tốn tiền.'
  ],
  selfCheck: {
    question: 'Bạn build image xong, đổi tag từ `v1` sang `v2` bằng `docker tag`. Digest có đổi không? Nếu `docker image ls` liệt kê cả hai tag, chúng chiếm bao nhiêu dung lượng?',
    answer: [
      'Digest không đổi vì nội dung image không thay đổi — `docker tag` chỉ thêm một con trỏ mới. Hai tag cùng trỏ về một digest, một tập layer.',
      'Dung lượng thực tế chỉ bằng một image. `docker image ls` có thể hiển thị cột SIZE lặp lại giá trị ở hai dòng, nhưng tổng disk thực sự dùng chỉ một lần — các layer được share. Có thể xác minh bằng `docker system df`.'
    ]
  },
  references: [
    ['Docker Docs: docker build', 'https://docs.docker.com/reference/cli/docker/image/build/'],
    ['Docker Docs: Build cache', 'https://docs.docker.com/build/cache/'],
    ['Docker Docs: .dockerignore', 'https://docs.docker.com/build/concepts/context/#dockerignore-files']
  ]
};
lessonCommands[6] = `docker build -t flask-redis-demo:v1 /tmp/awesome-compose/flask-redis/web
docker build -t flask-redis-demo:v1 /tmp/awesome-compose/flask-redis/web
touch /tmp/awesome-compose/flask-redis/app.py
docker build -t flask-redis-demo:v1 /tmp/awesome-compose/flask-redis/web
docker history flask-redis-demo:v1
docker tag flask-redis-demo:v1 flask-redis-demo:latest
docker image ls flask-redis-demo`;


curriculum[7] = {
  concept: {
    paragraphs: [
      'Đây là bài tổng hợp của Chương 1: bạn tự viết Dockerfile từ đầu cho một **API thật** — một service Python nhỏ phục vụ endpoint `/health`. Không có template để copy, không có magic. Bạn sẽ phải chọn base image, cài dependency (hoặc tránh cài gì cả), quyết định `WORKDIR`, viết `CMD` và debug khi container exit ngay.',
      'Mục tiêu không phải viết được code Python — code đã cho sẵn và chỉ dùng `http.server` chuẩn của Python. Mục tiêu là **đóng gói nó cho đúng**: image nhỏ, port map đúng, `/health` trả về `200 OK`, và README ngắn giải thích cho người kế tiếp cách build và chạy. Đây là bài tập thiết thực cho QA: khi dev đưa service mới, bạn phải đóng gói được để chạy ở môi trường test.',
      'Vì code dùng module chuẩn `http.server`, bạn **không cần `pip install`** — không có `requirements.txt`, không có bước cài dependency. Điều đó khiến Dockerfile cực ngắn (3-4 dòng), nhưng vẫn đủ dạy đầy đủ vòng lặp `edit → build → run → verify`. Nếu thử nghiệm thành công, bạn có thể mở rộng sang Flask, FastAPI sau.',
      'Phần quan trọng nhất của bài này là **verify loop**: build xong, run xong, thì làm thế nào để biết `/health` thực sự hoạt động? Không chỉ dựa vào `docker ps` thấy container `running` — bạn phải gọi `curl` vào endpoint và nhận đúng response. Đây là tư duy QA căn bản khi làm việc với container.'
    ],
    terms: [
      ['http.server', 'Module chuẩn của Python cho HTTP server đơn giản, không cần cài gì.'],
      ['Endpoint /health', 'URL kiểm tra service còn sống, thường trả `{"status": "ok"}` và HTTP 200.'],
      ['Smoke test', 'Kiểm tra nhanh "service có chạy không" bằng vài request cơ bản.'],
      ['EXPOSE', 'Chỉ thị tài liệu trong Dockerfile ghi chú port sẽ dùng. Không tự publish.'],
      ['python:3.12-slim', 'Image Python gọn (~50MB) đủ để chạy app Python chuẩn.']
    ],
    notes: [
      { title: 'README là deliverable thật', body: 'Trong môi trường team, README ngắn giải thích "build thế nào, run thế nào, test thế nào" quý hơn code gọn. Luyện viết README từ bài này.' }
    ]
  },
  example: {
    title: 'Bàn giao service mới cho QA — bạn là người nhận',
    story: [
      'Dev đẩy một microservice Python mới lên repo nội bộ với một ghi chú gọn lỏn: "chạy `python server.py`". Bạn — QA — phải đóng gói để chạy trong staging cùng các service khác, nơi mọi thứ đều ở trong container.',
      'Không có Dockerfile sẵn, không có CI pipeline. Bạn viết một Dockerfile 4 dòng, build, chạy, gọi `/health` để chắc chắn service lên. Trong 15 phút, bạn có một image chạy được và một câu lệnh `docker run` reproducible mà bất kỳ ai trong team cũng gõ lại được.',
      'Đây chính xác là năng lực bài này rèn. Không phải viết Python, mà là chuyển code thành thứ chạy được nhất quán ở mọi máy — kỹ năng cốt lõi để Chương 2 dựng được Compose stack phức tạp hơn.'
    ],
    insight: 'Containerize không phải đặc quyền của dev. QA biết đóng gói service nhỏ thì tự dựng được môi trường test thay vì chờ dev — chủ động hơn rất nhiều.'
  },
  experiment: {
    goal: 'Tự viết Dockerfile cho một Python API, build, chạy, và verify bằng curl rằng `/health` trả về 200.',
    setup: 'Tạo thư mục làm việc: `mkdir -p /tmp/docker-lab-api && cd /tmp/docker-lab-api`. Cần Python 3 (để test local trước, không bắt buộc) và `curl`.',
    steps: [
      { do: 'Tạo file `server.py` trong `/tmp/docker-lab-api/` với nội dung tối thiểu: một `BaseHTTPRequestHandler` trả `{"status":"ok"}` cho `GET /health` và `404` cho path khác, listen trên `0.0.0.0:8000`.', expect: 'File tồn tại, có thể chạy local bằng `python3 server.py` để verify logic trước khi container hoá.', why: 'Chắc chắn code chạy được standalone trước đã — để tách lỗi code với lỗi container.' },
      { do: 'Tạo file `Dockerfile` trong cùng thư mục. Yêu cầu: dùng base `python:3.12-slim`, set `WORKDIR /app`, `COPY server.py .`, `EXPOSE 8000`, `CMD ["python", "server.py"]`.', expect: 'File Dockerfile 5 dòng. Không có `RUN pip install` vì code chỉ dùng stdlib.', why: 'Chủ động chọn từng chỉ thị. Mỗi dòng phải có lý do.' },
      { do: 'Build: `docker build -t docker-lab-api:v1 /tmp/docker-lab-api`.', expect: 'Build xong trong 5-10 giây (base image slim sẽ pull nếu chưa có). Image khoảng 50-60MB.', why: 'Thực hành build context ngắn, tag rõ ràng.' },
      { do: 'Chạy: `docker run -d --rm --name docker-lab-api -p 127.0.0.1:8000:8000 docker-lab-api:v1`.', expect: 'In container ID. `docker ps` thấy một dòng port `127.0.0.1:8000->8000/tcp`.', why: 'Bind loopback cho an toàn. Port container 8000 ánh xạ ra host 8000.' },
      { do: 'Verify: `curl -i http://127.0.0.1:8000/health`.', expect: '`HTTP/1.0 200 OK` kèm body `{"status":"ok"}`.', why: 'Đây là smoke test thật — nếu thiếu bước này, bạn chỉ biết "container chạy", không biết "API hoạt động".' },
      { do: 'Test negative: `curl -i http://127.0.0.1:8000/unknown`.', expect: '`HTTP/1.0 404 Not Found`.', why: 'Xác nhận handler phân biệt được path, không trả 200 cho mọi request.' },
      { do: 'Viết `README.md` ngắn (5-10 dòng): mô tả API, lệnh build, lệnh run, lệnh verify. Lưu trong `/tmp/docker-lab-api/`.', expect: 'Một file README đủ để đồng nghiệp làm theo không cần hỏi.', why: 'Documentation là phần không tách rời của "đã xong". Kỹ năng QA cốt lõi.' }
    ],
    verify: 'Có file `server.py`, `Dockerfile`, `README.md` trong `/tmp/docker-lab-api/`. `curl /health` trả `{"status":"ok"}`. Bạn tự viết lại được lệnh build/run mà không cần nhìn tài liệu.',
    cleanup: '`docker stop docker-lab-api`. Nếu không cần nữa: `docker image rm docker-lab-api:v1`.'
  },
  pitfalls: [
    { symptom: '`curl` báo `Empty reply from server` hoặc `Connection reset`.', cause: 'Server bind vào `127.0.0.1` thay vì `0.0.0.0` trong code Python. Từ bên ngoài container (gồm cả host), không thấy port.', fix: 'Sửa code để bind `("0.0.0.0", 8000)`. Bind `127.0.0.1` chỉ có nghĩa trong chính container, không exposable.' },
    { symptom: 'Container exit ngay sau khi start, exit code 1, log có stack trace Python.', cause: 'Lỗi syntax hoặc import trong `server.py`, hoặc path file sai sau `COPY`.', fix: '`docker logs docker-lab-api` để đọc traceback. Nếu file không có trong image, kiểm tra `COPY` path và build context.' },
    { symptom: '`docker build` báo `failed to compute cache key: "/server.py" not found`.', cause: 'Bạn chạy `docker build` từ thư mục khác, build context không chứa `server.py`.', fix: 'Luôn truyền đúng path: `docker build -t ... /tmp/docker-lab-api`. Hoặc `cd` vào thư mục đó rồi `docker build -t ... .`.' }
  ],
  deepDive: [
    'Image chính thức Python có nhiều biến thể: `python:3.12` (Debian đầy đủ, ~900MB), `python:3.12-slim` (Debian gọn, ~130MB), `python:3.12-alpine` (musl libc, ~50MB). Alpine nhỏ nhất nhưng đôi khi gặp vấn đề với wheel binary (gặp lỗi khi cài numpy, psycopg2…). Với app stdlib thuần, cả ba đều ổn; cho production API có deps native, `slim` là lựa chọn an toàn nhất.',
    'Trong production thực, bạn sẽ thêm healthcheck vào Dockerfile: `HEALTHCHECK --interval=30s CMD curl -f http://localhost:8000/health || exit 1`. Khi đó Docker chủ động gọi `/health` và đổi trạng thái container thành `healthy` hoặc `unhealthy`. Compose và orchestrator như Kubernetes dùng tín hiệu này để quyết định route traffic hay restart container. Chủ đề chi tiết hơn ở bài 18.'
  ],
  selfCheck: {
    question: 'Bạn build image xong, run container xong, `docker ps` thấy status `Up`. Vậy đã đủ chứng minh API hoạt động chưa?',
    answer: [
      'Chưa đủ. `Up` chỉ nói process entrypoint còn sống, không nói service xử lý được request. Process Python có thể đang chạy nhưng listen sai port, bind sai interface, handler có bug — đều cho ra `Up` nhưng API không dùng được.',
      'Smoke test thật là `curl /health` và kiểm tra status code + body. Nếu `/health` trả 200 với body đúng, bạn mới có bằng chứng end-to-end. Đây là thói quen QA cần giữ: luôn verify bằng request thật, không tin status của container.'
    ]
  },
  prediction: {
    prompt: 'Code Python bind `("127.0.0.1", 8000)`. Bạn `docker run -p 127.0.0.1:8000:8000`. `curl` từ host sẽ ra sao?',
    outcomes: [
      ['Bind 127.0.0.1 trong container', '`Connection reset` hoặc `Empty reply`. Port forward tới container nhưng bên trong không có ai listen trên interface external.'],
      ['Sửa code thành bind 0.0.0.0', '`curl` trả 200 ngay. Container listen mọi interface, port mapping forward ngon.']
    ]
  },
  references: [
    ['Python http.server docs', 'https://docs.python.org/3/library/http.server.html'],
    ['Docker Hub: python image', 'https://hub.docker.com/_/python'],
    ['Docker Docs: HEALTHCHECK', 'https://docs.docker.com/reference/dockerfile/#healthcheck']
  ]
};
predictions[7] = {
  prompt: 'Code bind `127.0.0.1` trong container. Port mapping `-p 127.0.0.1:8000:8000`. curl từ host?',
  outcomes: [
    ['Bind 127.0.0.1 trong container', 'Lỗi connection. Bên trong container không có ai listen interface external.'],
    ['Bind 0.0.0.0 trong container', 'curl trả 200. Mapping hoạt động đúng.']
  ]
};
lessonCommands[7] = `mkdir -p /tmp/docker-lab-api && cd /tmp/docker-lab-api
# Tạo server.py (xem concept), Dockerfile, README.md
docker build -t docker-lab-api:v1 /tmp/docker-lab-api
docker run -d --rm --name docker-lab-api -p 127.0.0.1:8000:8000 docker-lab-api:v1
curl -i http://127.0.0.1:8000/health
curl -i http://127.0.0.1:8000/unknown
docker logs docker-lab-api
docker stop docker-lab-api`;
curriculum[8] = {
  concept: {
    paragraphs: [
      '**Docker Compose** là công cụ mô tả nhiều container như một hệ thống trong một file YAML duy nhất (`compose.yaml`). Thay vì gõ 5-7 lệnh `docker run` với đủ flag về network, volume, port, env, bạn khai báo tất cả trong một file và chạy `docker compose up`. Compose đọc file, dựng network, tạo volume, start container theo đúng thứ tự dependency.',
      'Một file Compose xoay quanh ba khối chính: **services** (mỗi service là một container hoặc nhóm container giống nhau), **networks** (mạng ảo cho các service nói chuyện với nhau bằng tên service thay vì IP), và **volumes** (kho dữ liệu sống lâu hơn container). Khi bạn không khai báo network, Compose tự tạo một bridge network mặc định đặt tên theo project và cho mọi service vào đó — nên service `web` có thể gọi `db:5432` mà không cần biết IP.',
      '**Project name** là namespace Compose dùng để tách các stack khỏi nhau. Mặc định project name là tên thư mục chứa `compose.yaml`. Mọi container, network, volume do Compose tạo đều được prefix bằng project name: nếu thư mục là `todo-app`, container sẽ tên `todo-app-web-1`, volume sẽ tên `todo-app_data`. Nhờ đó bạn có thể chạy hai stack cùng lúc mà không đụng nhau — đổi project bằng `-p` hoặc biến `COMPOSE_PROJECT_NAME`.',
      'Có hai lệnh bạn sẽ dùng rất nhiều để **không đoán mò**: `docker compose config` in ra file YAML đã được Compose resolve xong (biến môi trường đã thay, extends đã merge) — đây là "sự thật" Compose thấy. Còn `docker compose ps` liệt kê container của stack hiện tại kèm trạng thái. Hai lệnh này trả lời được đa số câu "tại sao Compose làm X?" trước khi bạn mở container để debug.'
    ],
    terms: [
      ['Compose', 'Công cụ chạy multi-container từ file `compose.yaml`. Đã tích hợp sẵn trong `docker` CLI mới (`docker compose`).'],
      ['Service', 'Khối mô tả một container (hoặc nhiều replica cùng loại) trong Compose.'],
      ['Project', 'Namespace của một lần chạy Compose. Mặc định lấy tên thư mục chứa file.'],
      ['Bridge network', 'Mạng ảo mặc định Compose tạo cho stack; các service gọi nhau bằng service name.'],
      ['compose.yaml', 'File YAML khai báo services, networks, volumes. Thay cho tên cũ `docker-compose.yml`.']
    ],
    notes: [
      { title: '`docker compose` chứ không phải `docker-compose`', body: 'Lệnh cũ `docker-compose` (có dấu gạch nối) là binary Python riêng, đã deprecated. Lệnh mới `docker compose` (hai từ) là plugin tích hợp sẵn trong Docker CLI từ 2022. OrbStack cài sẵn plugin này.' }
    ]
  },
  example: {
    title: 'Vì sao `docker compose up` biết thứ tự start service?',
    story: [
      'An clone repo todo-app, mở `compose.yaml` thấy ba service: `app`, `db`, `cache`. Trong `app` có `depends_on: [db, cache]`. An chạy `docker compose up` và thấy `db` và `cache` log ra trước, rồi mới tới `app`.',
      'Compose đọc trường `depends_on` để quyết định thứ tự khởi tạo. `db` và `cache` không phụ thuộc ai, nên chạy song song. `app` chờ hai container kia ở trạng thái `created`/`running` rồi mới start. Lưu ý: mặc định `depends_on` chỉ chờ container running, **không chờ service bên trong đã sẵn sàng nhận kết nối** — đó là chủ đề healthcheck ở chương 3.',
      'Nếu An xoá `depends_on`, cả ba service vẫn chạy nhưng thứ tự không xác định. Có thể `app` khởi động trước `db` và crash vì không kết nối được. Compose không tự đoán: bạn phải khai báo dependency rõ ràng.'
    ],
    insight: 'Compose không ma thuật — nó đọc file YAML một cách rất thẳng. `docker compose config` cho bạn thấy đúng file đó, không có gì ẩn.'
  },
  experiment: {
    goal: 'Clone một stack Compose có thật, đọc file, xác định service/network/volume, rồi chạy và quan sát.',
    setup: 'Terminal đã xác nhận context OrbStack (bài 1). Cài sẵn `git`. Tạo thư mục làm việc `~/docker-lab` nếu chưa có.',
    steps: [
      { do: 'Chạy `git clone https://github.com/docker/getting-started-todo-app.git && cd getting-started-todo-app`.', expect: 'Clone xong, trong thư mục có `compose.yaml` (hoặc tương đương).', why: 'Dùng ứng dụng todo chính thức của Docker để có ví dụ thật, không phải hello-world giả.' },
      { do: 'Mở `compose.yaml` bằng editor và đếm số service, network, volume khai báo.', expect: 'Thấy các service như `backend`, `client`, `db` (hoặc tương tự tuỳ phiên bản repo).', why: 'Đọc file trước khi chạy để biết sắp có gì khởi tạo.' },
      { do: 'Chạy `docker compose config`.', expect: 'In ra file YAML đã resolve. So sánh với file gốc để thấy các giá trị mặc định Compose điền vào (ví dụ `networks.default`).', why: 'Đây là sự thật Compose thấy, không phải file bạn viết.' },
      { do: 'Chạy `docker compose up -d`.', expect: 'Compose pull image, tạo network, tạo volume, start container. Terminal trả prompt ngay vì có `-d` (detached).', why: 'Chạy stack thực sự để có container mà quan sát.' },
      { do: 'Chạy `docker compose ps`.', expect: 'Bảng liệt kê các service kèm `STATUS` (running / healthy), port mapping.', why: 'Kiểm tra stack có start đủ không, tên container thế nào, port nào expose.' },
      { do: 'Chạy `docker network ls | grep getting-started` và `docker volume ls | grep getting-started`.', expect: 'Thấy network và volume được prefix bằng project name (tên thư mục).', why: 'Chứng minh Compose tự tạo network/volume riêng cho project.' }
    ],
    verify: 'Bạn chỉ ra được: số service trong file, container nào đang running, network/volume nào thuộc project. Mở trình duyệt vào port mà `docker compose ps` chỉ ra, thấy giao diện todo app.',
    cleanup: 'Giữ stack chạy để bài 9 dùng tiếp. Nếu muốn dừng tạm: `docker compose stop`. Nếu muốn dọn hẳn: `docker compose down` (giữ volume) hoặc `docker compose down -v` (xoá cả volume — bài 10 sẽ bàn).'
  },
  pitfalls: [
    { symptom: '`docker compose up` báo `no configuration file provided: not found`.', cause: 'Bạn đang ở sai thư mục. Compose tìm `compose.yaml`/`compose.yml`/`docker-compose.yml` ở thư mục hiện tại.', fix: '`cd` vào thư mục chứa file, hoặc chỉ định: `docker compose -f /đường/dẫn/compose.yaml up`.' },
    { symptom: 'Hai lần chạy khác thư mục mà container đè lên nhau.', cause: 'Cùng project name do trùng tên thư mục. Compose coi là cùng stack.', fix: 'Đổi tên thư mục, hoặc dùng `docker compose -p tên-khác up` để tách project.' },
    { symptom: '`docker compose config` báo lỗi YAML dù file nhìn ổn.', cause: 'Lỗi indent (tab thay space), hoặc biến `${X}` không được set.', fix: 'Dùng space (2 ký tự), kiểm tra `.env` có đủ biến. `docker compose config` chính là công cụ tốt nhất để lộ lỗi này.' }
  ],
  deepDive: [
    'Trước Compose v2, cộng đồng dùng `docker-compose` (Python). Phiên bản mới viết bằng Go và tích hợp thẳng vào Docker CLI. Lệnh cũ còn trong một số tutorial, nhưng bạn nên dùng `docker compose` để nhận update và không lệ thuộc pip.',
    'Compose chỉ là **client-side orchestration**: nó dịch YAML thành các lệnh API gọi Engine, giống như bạn gõ `docker run` thủ công. Không có daemon riêng của Compose. Điều đó nghĩa là `docker ps` thấy container do Compose tạo như container bình thường, chỉ khác là có label `com.docker.compose.project` để Compose nhận ra "con này của tôi".'
  ],
  selfCheck: {
    question: 'Bạn mở `compose.yaml` thấy ba service nhưng không khai báo `networks`. Khi `docker compose up`, ba service có nói chuyện được với nhau không?',
    answer: [
      'Có. Khi file không khai báo `networks`, Compose tự tạo một bridge network tên `<project>_default` và gắn tất cả service vào đó.',
      'Trong network đó, service có thể gọi nhau bằng service name (ví dụ `backend` kết nối `db` qua hostname `db`). Không cần biết IP, không cần expose port ra host.'
    ]
  },
  prediction: {
    prompt: 'Bạn đổi tên thư mục chứa `compose.yaml` từ `todo` sang `todo-v2` rồi chạy lại `docker compose up -d`. Container cũ có bị đè không?',
    outcomes: [
      ['Đổi thư mục, giữ nguyên file', 'Project name đổi theo thư mục → Compose tạo stack mới, container cũ vẫn chạy song song.'],
      ['Đổi thư mục nhưng dùng -p todo', 'Project name vẫn là `todo` → Compose nhận ra stack cũ, recreate container nếu config đổi.']
    ]
  },
  references: [
    ['Docker Docs: Compose overview', 'https://docs.docker.com/compose/'],
    ['Compose Specification', 'https://github.com/compose-spec/compose-spec/blob/main/spec.md'],
    ['getting-started-todo-app', 'https://github.com/docker/getting-started-todo-app']
  ]
};
lessonCommands[8] = `git clone https://github.com/docker/getting-started-todo-app.git
cd getting-started-todo-app
docker compose config
docker compose up -d
docker compose ps
docker network ls | grep getting-started
docker volume ls | grep getting-started
docker compose down`;


curriculum[9] = {
  concept: {
    paragraphs: [
      'Ở chương 1 bạn đã thấy `COPY` trong Dockerfile sao chép file vào image **tại thời điểm build**. Image hoàn tất xong thì nội dung đó cố định — sửa file trên máy host không ảnh hưởng container đang chạy. Để mỗi lần sửa code không phải rebuild + restart, bạn cần **bind mount**: gắn một thư mục của host vào một đường dẫn trong container. Hai bên nhìn chung một filesystem thật.',
      'Bind mount dùng cú pháp `-v /đường/host:/đường/container` trong `docker run`, hoặc trong Compose:\n```yaml\nservices:\n  app:\n    volumes:\n      - ./src:/app/src\n```\nKhi bạn sửa file trong `./src` trên macOS, container nhìn thấy ngay. Nếu process bên trong container (ví dụ Node với `nodemon`, Vite dev server) watch filesystem, nó tự restart/reload — đây là **hot reload**.',
      'Vấn đề của bind mount thô: nhiều ngôn ngữ cần cài lại dependency mỗi khi file thay đổi (Python package, node_modules), hoặc dùng filesystem event mà bind mount trên Mac phản ứng chậm. Giải pháp Compose đưa ra là `develop.watch` trong `compose.yaml`: bạn khai báo **rule** nói "khi file nguồn đổi thì làm gì" — `sync` (đồng bộ file), `rebuild` (build lại image), `sync+restart` (đồng bộ rồi restart process).',
      'Lệnh kích hoạt là `docker compose watch`. Compose đứng canh host filesystem theo rule, và chỉ làm hành động tương ứng — tốn pin ít hơn bind mount everything, và giải quyết tốt hơn khi dependency đổi. Đây là cách Docker chính thức khuyến nghị cho dev loop từ Compose 2.22 trở đi.'
    ],
    terms: [
      ['Bind mount', 'Gắn thư mục host vào container. Hai bên dùng chung filesystem thật.'],
      ['Hot reload', 'Process trong container tự restart/reload khi code nguồn đổi.'],
      ['develop.watch', 'Khối trong compose.yaml khai báo rule theo dõi filesystem và hành động tương ứng.'],
      ['sync action', 'Copy file đổi từ host vào container tại một đường dẫn.'],
      ['rebuild action', 'Build lại image khi file (thường là dependency manifest) đổi.']
    ],
    warnings: [
      { title: 'Đừng mount node_modules từ host', body: 'node_modules build trên Mac khác kiến trúc với Linux container. Mount trực tiếp dễ gây lỗi `invalid ELF header`. Giải pháp: bind mount `./src` nhưng để `node_modules` nằm trong image (hoặc dùng named volume cho `/app/node_modules`).' }
    ]
  },
  example: {
    title: 'Sửa một dòng chữ mà không rebuild',
    story: [
      'Linh chạy todo-app bằng `docker compose up`. Cô mở `client/src/App.jsx`, đổi tiêu đề từ "Todo" thành "To-Do List" và save. Nếu dùng COPY thuần, màn hình browser vẫn hiện chữ "Todo" cho tới khi cô `docker compose build && docker compose up` — mất 30-60 giây.',
      'Với `docker compose watch`, Compose phát hiện file `App.jsx` đổi, sync file vào container trong 200ms, Vite dev server tự reload và browser tự refresh. Linh thấy "To-Do List" hiện lên ngay. Vòng feedback từ phút xuống giây.',
      'Nhưng khi Linh sửa `package.json` để thêm dependency mới, `sync` không đủ — cần chạy `npm install` lại. Rule `rebuild` trong `develop.watch` giải quyết: file `package.json` đổi → Compose build lại image → container restart với node_modules mới.'
    ],
    insight: 'Hot reload không phải phép màu. Nó cần ba thứ: file được đưa vào container (bind mount hoặc sync), process watch filesystem (nodemon, vite), và container không bị cache lạ. Thiếu một là tịt.'
  },
  experiment: {
    goal: 'Cấu hình `docker compose watch` cho todo-app, sửa một file trong client và thấy thay đổi phản ánh lên browser mà không rebuild thủ công.',
    setup: 'Đang ở thư mục `getting-started-todo-app` từ bài 8. Stack đã down (chạy `docker compose down` nếu còn running).',
    steps: [
      { do: 'Mở `compose.yaml` xem khối `develop:` ở service client. Nếu chưa có, thêm vào service `client`:\n```yaml\n    develop:\n      watch:\n        - path: ./client/src\n          action: sync\n          target: /usr/src/app/src\n        - path: ./client/package.json\n          action: rebuild\n```', expect: 'File YAML có thêm khối develop.watch với hai rule.', why: 'Khai báo rule để Compose biết cần theo dõi gì và làm gì.' },
      { do: 'Chạy `docker compose watch`.', expect: 'Compose start stack như `up`, sau đó in dòng `watch enabled` và đứng canh.', why: 'Khác với `up`, lệnh này block terminal để theo dõi filesystem.' },
      { do: 'Mở browser vào URL app chỉ ra. Ghi nhớ giao diện hiện tại.', expect: 'Thấy trang todo đang chạy.', why: 'Có baseline để so sánh trước/sau.' },
      { do: 'Ở tab terminal khác, mở `client/src/App.jsx` (hoặc file component chính), sửa một chuỗi text và save.', expect: 'Terminal `watch` in ra dòng `Syncing ... to /usr/src/app/src`. Browser tự reload.', why: 'Chứng minh file đổi → sync vào container → dev server reload.' },
      { do: 'Sửa `client/package.json` thêm bất kỳ dependency (ví dụ `"lodash": "^4"`), save.', expect: 'Terminal `watch` in ra `Rebuilding service client` rồi start lại container.', why: 'Rule `rebuild` kích hoạt khi manifest đổi.' },
      { do: 'Nhấn `Ctrl+C` để dừng watch, chạy `docker compose down`.', expect: 'Stack dừng và container xoá.', why: 'Dọn trước khi sang bài sau.' }
    ],
    verify: 'Bạn thay đổi được giao diện mà không chạy `docker compose build` thủ công. Terminal `watch` in log mỗi lần sync.',
    cleanup: 'Container đã xoá bởi `down`. Giữ repo todo-app để bài 10 dùng.'
  },
  pitfalls: [
    { symptom: 'Sửa file nhưng browser không đổi. Terminal watch cũng không log gì.', cause: '`path` trong rule không khớp đường dẫn thực tế, hoặc file bạn sửa không nằm trong `path` khai báo.', fix: 'Kiểm tra `path` tương đối với vị trí `compose.yaml`. Dùng `docker compose config` xem rule được resolve thành gì.' },
    { symptom: 'File sync vào nhưng app không reload.', cause: 'Dev server trong container không watch. Ví dụ chạy `npm start` thay vì `npm run dev`, hoặc Vite cấu hình `watch: false`.', fix: 'Xem CMD trong Dockerfile. Với Vite cần `vite --host 0.0.0.0`, với Node cần `nodemon`. Vào container `docker compose exec client ps` để xem process thực tế.' },
    { symptom: '`docker compose watch` báo `no services to watch`.', cause: 'Chưa service nào có khối `develop.watch`.', fix: 'Thêm khối như trong bước 1. Watch chỉ theo dõi service có khai báo rule.' }
  ],
  deepDive: [
    'Bind mount trên macOS thực chất là sync qua máy ảo Linux. OrbStack dùng VirtioFS tối ưu, nhưng vẫn có latency so với Linux native. Với project nhiều file nhỏ (node_modules với hàng chục nghìn file), chênh lệch này rõ. Đó là lý do `develop.watch` chỉ sync đường dẫn bạn cần — không dump cả repo.',
    'Có thể kết hợp `watch` và bind mount cổ điển: bind mount cho hot path, watch rule `rebuild` cho những thay đổi cần build lại image. Không ép bản thân chọn một trong hai.'
  ],
  selfCheck: {
    question: 'Bạn sửa `package.json`, chờ 10 giây, refresh browser nhưng vẫn thấy lỗi `Cannot find module lodash`. Nguyên nhân có thể là gì?',
    answer: [
      'Rule cho `package.json` thiếu, hoặc là `sync` thay vì `rebuild`. `sync` chỉ copy file vào container; `npm install` chưa chạy, nên dependency mới chưa được cài.',
      'Sửa: đổi action cho `package.json` thành `rebuild`. Compose sẽ build lại image (chạy `npm install`) và restart container.'
    ]
  },
  references: [
    ['Docker Docs: Compose Watch', 'https://docs.docker.com/compose/how-tos/file-watch/'],
    ['Docker Docs: Bind mounts', 'https://docs.docker.com/engine/storage/bind-mounts/']
  ]
};
lessonCommands[9] = `cd getting-started-todo-app
docker compose watch
# Ở terminal khác, sửa client/src/App.jsx và quan sát log watch
# Khi xong:
# Ctrl+C để dừng watch
docker compose down`;


curriculum[10] = {
  concept: {
    paragraphs: [
      'Ở bài 2 bạn đã biết: xoá container là xoá luôn lớp writable. Mọi file container ghi trong quá trình chạy biến mất. Với database, điều đó không chấp nhận được. **Named volume** là giải pháp chính thống của Docker: một vùng lưu trữ do Engine quản lý, có tên, sống độc lập với vòng đời container.',
      'Khi bạn khai báo `volumes: [data:/var/lib/postgresql/data]` trong Compose và chạy `up`, Engine tạo một thư mục trong vùng lưu trữ Docker (thường ở `/var/lib/docker/volumes/<project>_data/_data` bên trong máy ảo Linux) và mount vào container ở `/var/lib/postgresql/data`. Container ghi dữ liệu ở đó. Xoá container? Volume còn. Tạo container mới mount cùng volume? Thấy dữ liệu cũ.',
      'Khác biệt với bind mount: bind mount chỉ vào thư mục có sẵn trên host, bạn tự quản lý. Named volume do Docker quản lý, bạn truy cập qua các lệnh `docker volume ls`, `docker volume inspect`, `docker volume rm`. Named volume **portable** hơn (không phụ thuộc đường dẫn cụ thể trên host) và **performant** hơn trên Mac/Windows (không đi qua lớp sync VM).',
      'Hai lệnh dọn dẹp dễ nhầm: `docker compose down` xoá container + network nhưng **giữ volume**. `docker compose down -v` (hoặc `--volumes`) xoá luôn volume. Mặc định Compose cẩn trọng — bạn phải chủ ý gõ `-v` mới mất dữ liệu. Ngược lại, với `docker run --rm -v data:/x` thì `--rm` chỉ xoá container, volume `data` vẫn còn.'
    ],
    terms: [
      ['Named volume', 'Vùng lưu trữ do Docker quản lý, có tên, sống độc lập với container.'],
      ['Volume driver', 'Backend lưu trữ volume. Mặc định là `local` (thư mục trong máy ảo).'],
      ['Mount point', 'Đường dẫn trong container nơi volume được gắn vào.'],
      ['Bind mount', '(Đối chiếu) Mount thư mục host cụ thể vào container. Không do Docker quản lý.'],
      ['Anonymous volume', 'Volume không có tên, Docker tự sinh hash. Xoá được bằng `docker volume prune`.']
    ],
    notes: [
      { title: 'Volume không di cư tự động', body: 'Named volume sống trong máy ảo OrbStack. Nếu bạn reset OrbStack (factory reset), volume mất sạch. Dữ liệu cần giữ lâu dài phải backup ra ngoài — bài 11.' }
    ]
  },
  example: {
    title: 'Xoá container, dữ liệu còn; thêm `-v`, dữ liệu bay',
    story: [
      'Phong tạo một container Postgres với named volume `pgdata:/var/lib/postgresql/data`. Phong tạo bảng `users`, insert 3 dòng. Sau đó Phong `docker compose down`. Container biến mất.',
      'Phong `docker volume ls` vẫn thấy `project_pgdata`. Chạy `docker compose up` lại — Compose tạo container mới, mount cùng volume đó. Phong query `SELECT * FROM users` thấy đủ 3 dòng. Dữ liệu sống sót.',
      'Lần sau, Phong chạy `docker compose down -v`. Cả container và volume `project_pgdata` bị xoá. `docker compose up` lại tạo volume mới trống rỗng — bảng `users` không còn. Phong học được: `down` là an toàn, `down -v` là huỷ diệt.'
    ],
    insight: 'Named volume biến "container ephemeral" thành "stateful service": container có thể chết, tạo lại, scale — dữ liệu không đổi. Đây là nền tảng để chạy database trong Docker nghiêm túc.'
  },
  experiment: {
    goal: 'Tạo một volume, ghi dữ liệu, xoá container, verify dữ liệu còn. Rồi `down -v` và verify dữ liệu mất.',
    setup: 'Terminal sạch, context OrbStack. Chọn một thư mục trống `~/docker-lab/vol-demo` và `cd` vào.',
    steps: [
      { do: 'Chạy `docker volume create docker-lab-demo`.', expect: 'In ra `docker-lab-demo`.', why: 'Tạo volume độc lập trước, không gắn với container nào. Chứng minh volume là entity riêng.' },
      { do: 'Chạy `docker volume ls | grep docker-lab-demo` và `docker volume inspect docker-lab-demo`.', expect: 'Thấy volume trong list. Inspect trả JSON có `Mountpoint`, `Driver: local`, `Scope: local`.', why: 'Đọc metadata volume để biết Docker quản lý nó thế nào.' },
      { do: 'Chạy `docker run --rm -v docker-lab-demo:/data alpine:3.22 sh -c "echo hello > /data/note.txt; ls /data"`.', expect: 'In ra `note.txt`. Container tự xoá nhờ `--rm`.', why: 'Container ghi file vào volume rồi chết. Nếu volume đúng là persistent, file còn.' },
      { do: 'Chạy `docker run --rm -v docker-lab-demo:/data alpine:3.22 cat /data/note.txt`.', expect: 'In ra `hello`.', why: 'Container khác, cùng volume, vẫn đọc được file. Chứng minh volume sống độc lập.' },
      { do: 'Chạy `docker volume rm docker-lab-demo`.', expect: 'In ra `docker-lab-demo`.', why: 'Chủ động xoá volume. Tương đương `down -v` trong Compose.' },
      { do: 'Chạy lại `docker run --rm -v docker-lab-demo:/data alpine:3.22 cat /data/note.txt`.', expect: 'Docker **tự tạo volume mới** (vì không tồn tại) và lệnh `cat` báo `No such file or directory`.', why: 'Volume đã xoá → tạo mới trống. Dữ liệu cũ không còn.' }
    ],
    verify: 'Bạn trình bày được: container nào ghi, container nào đọc, volume tồn tại qua nhiều lần tạo/xoá container, và khi volume bị xoá thì dữ liệu mất.',
    cleanup: 'Chạy `docker volume rm docker-lab-demo` một lần nữa để dọn volume (nếu còn). Dùng `docker volume prune` để dọn volume không còn container nào tham chiếu.'
  },
  pitfalls: [
    { symptom: 'Chạy `docker compose down -v` xong, muốn phục hồi dữ liệu nhưng không có bản backup.', cause: 'Flag `-v` xoá vĩnh viễn. Không có thùng rác, không có undo.', fix: 'Không có cách phục hồi. Lần sau backup định kỳ (bài 11) và chỉ dùng `-v` khi chắc chắn.' },
    { symptom: 'Container mount `/data` nhưng dữ liệu không persist dù có volume.', cause: 'Image đã ghi dữ liệu vào đường dẫn khác (ví dụ `/var/lib/postgresql/data` thay vì `/data`). Mount sai chỗ.', fix: 'Đọc Dockerfile hoặc docs image để biết đường dẫn dữ liệu chuẩn. Ví dụ Postgres chính thức dùng `/var/lib/postgresql/data`.' },
    { symptom: '`docker volume ls` thấy nhiều volume tên hash dài không nhận ra.', cause: 'Anonymous volume do `VOLUME` trong Dockerfile hoặc `-v /path` (không tên) tạo ra.', fix: 'Dùng `docker volume prune` để dọn volume mồ côi. Luôn đặt tên rõ ràng bằng `-v name:/path` hoặc `volumes:` trong Compose.' }
  ],
  deepDive: [
    'Trên Linux native, volume local nằm ở `/var/lib/docker/volumes/<name>/_data` và bạn có thể `sudo ls` vào xem trực tiếp. Trên OrbStack, thư mục đó nằm trong máy ảo Linux, nhưng OrbStack cho phép truy cập qua `~/OrbStack/docker/volumes/<name>` trên macOS — tiện để debug hoặc copy file.',
    'Volume driver không phải chỉ có `local`. Có driver cho NFS, AWS EBS, GCP PD... Giúp container chạy trên cluster vẫn thấy cùng dữ liệu. Chủ đề này thuộc Swarm/Kubernetes, nhưng bạn nên biết "volume" là khái niệm có thể mở rộng khi scale.'
  ],
  selfCheck: {
    question: 'Bạn chạy `docker compose down` rồi `docker compose up` lại. Database Postgres có mất dữ liệu không?',
    answer: [
      'Không, nếu Compose khai báo named volume cho `/var/lib/postgresql/data`. `down` chỉ xoá container, volume vẫn còn. `up` tạo container mới mount cùng volume → thấy đủ dữ liệu cũ.',
      'Có, nếu Compose không có volume (ghi thẳng vào lớp writable của container) hoặc nếu bạn chạy `down -v`. Luôn kiểm tra khối `volumes:` trong compose.yaml trước khi hành động.'
    ]
  },
  prediction: {
    prompt: 'Compose stack có `volumes: [pgdata:/var/lib/postgresql/data]`. Bạn chạy `docker compose down` rồi `up` lại. Dữ liệu còn không?',
    outcomes: [
      ['docker compose down', 'Container xoá, volume `pgdata` giữ. `up` lại mount lại volume → dữ liệu nguyên.'],
      ['docker compose down -v', 'Container + volume cùng xoá. `up` lại tạo volume mới trống → Postgres init lại từ đầu.']
    ]
  },
  references: [
    ['Docker Docs: Volumes', 'https://docs.docker.com/engine/storage/volumes/'],
    ['Docker Docs: Manage data in Docker', 'https://docs.docker.com/engine/storage/']
  ]
};
lessonCommands[10] = `docker volume create docker-lab-demo
docker volume ls | grep docker-lab-demo
docker volume inspect docker-lab-demo
docker run --rm -v docker-lab-demo:/data alpine:3.22 sh -c "echo hello > /data/note.txt; ls /data"
docker run --rm -v docker-lab-demo:/data alpine:3.22 cat /data/note.txt
docker volume rm docker-lab-demo`;


curriculum[11] = {
  concept: {
    paragraphs: [
      'Volume an toàn hơn lớp writable, nhưng **không thay thế backup**. Volume vẫn mất khi: ổ đĩa hỏng, bạn lỡ `docker volume rm`, OrbStack factory reset, máy bị thu hồi. Backup nghĩa là có một bản sao chép ra khỏi phạm vi quản lý của Docker — thường là file `.tar` lưu trên host hoặc cloud.',
      'Pattern chuẩn để backup volume: chạy một container tạm, mount volume cần backup ở chế độ read-only và mount thư mục host làm nơi lưu, dùng `tar` nén nội dung volume vào file `.tar.gz` trên host. Ví dụ:\n```\ndocker run --rm \\\n  -v source-vol:/source:ro \\\n  -v $(pwd):/backup \\\n  alpine tar czf /backup/backup.tar.gz -C /source .\n```\nContainer chỉ sống vài giây, tạo file backup rồi tự xoá. File `.tar.gz` nằm trên Mac, bạn có thể copy lên cloud.',
      'Restore đảo ngược luồng: tạo volume mới (trống), mount nó và file backup vào một container tạm, giải nén tar vào volume. Sau đó bất cứ container nào mount volume mới cũng thấy dữ liệu đã restore. Quan trọng: **kiểm chứng** bằng cách đọc lại một file đặc trưng (sentinel) để biết restore thành công, không chỉ "lệnh chạy không lỗi".',
      '**Cảnh báo quan trọng**: pattern tar này chỉ an toàn cho dữ liệu "lạnh" — file tĩnh, không có process ghi vào trong lúc backup. Với database đang chạy (Postgres, MySQL, MongoDB), copy raw filesystem có thể lấy ra bản dữ liệu **không nhất quán** (corrupt). Database có công cụ backup riêng: `pg_dump`, `mysqldump`, `mongodump` — chúng đảm bảo snapshot ở trạng thái transactional. Luôn dùng công cụ database khi backup database.'
    ],
    terms: [
      ['Backup', 'Bản sao dữ liệu lưu ngoài hệ thống gốc, dùng để phục hồi khi gốc hỏng.'],
      ['Restore', 'Quá trình phục hồi dữ liệu từ bản backup vào hệ thống đang chạy.'],
      ['Sentinel file', 'File đặc trưng tạo ra để kiểm chứng backup/restore có thành công thật không.'],
      ['Cold backup', 'Backup khi dữ liệu không bị ghi (service dừng hoặc file tĩnh). An toàn.'],
      ['Hot backup', 'Backup khi service đang chạy. Cần công cụ hiểu transaction (pg_dump, snapshot).']
    ],
    warnings: [
      { title: 'Không backup database đang chạy bằng tar', body: 'Postgres, MySQL đang ghi WAL/binlog khi bạn tar file data folder → file nửa chừng. Restore xong dễ corrupt hoặc thiếu transaction. Dùng `pg_dump`, `mysqldump` hoặc dừng container trước khi tar.' }
    ]
  },
  example: {
    title: 'Backup rồi restore, verify bằng sentinel',
    story: [
      'Hoa có volume `docker-lab-backup-source` chứa dữ liệu quý. Trước khi backup, cô tạo một file sentinel `docker-lab-backup-ok` chứa nội dung đặc trưng — ví dụ timestamp hoặc UUID. File này nằm trong volume cùng dữ liệu thật.',
      'Hoa chạy container tạm, mount volume source read-only và thư mục Downloads làm nơi lưu, tar toàn bộ nội dung thành `backup.tar.gz`. File xuất hiện trên Mac trong `~/Downloads`. Container tự xoá.',
      'Để restore, Hoa tạo volume MỚI tên `docker-lab-backup-restored` (trống). Cô mount volume mới + file backup vào container tạm, giải nén tar vào volume. Sau đó mount volume `docker-lab-backup-restored` vào container alpine và chạy `cat /data/docker-lab-backup-ok` — thấy đúng nội dung sentinel. Restore thành công, có bằng chứng.'
    ],
    insight: 'Backup không giá trị cho tới khi restore thành công. Luôn test restore vào một volume KHÁC (không ghi đè source) và verify bằng sentinel — nếu không, bạn chỉ có "file tar" chứ không có "bản backup".'
  },
  experiment: {
    goal: 'Thực hiện backup một volume ra file `.tar.gz` trên Mac, restore vào một volume mới, và verify bằng sentinel file.',
    setup: 'Terminal sạch, context OrbStack. `cd ~/docker-lab` hoặc thư mục nào đó có quyền ghi.',
    steps: [
      { do: 'Tạo volume source và ghi vài file test + sentinel:\n```\ndocker volume create docker-lab-backup-source\ndocker run --rm -v docker-lab-backup-source:/data alpine:3.22 sh -c "echo real-data > /data/app.txt && echo ok-$(date +%s) > /data/docker-lab-backup-ok"\n```', expect: 'Volume tạo xong, chứa `app.txt` và `docker-lab-backup-ok`.', why: 'Chuẩn bị dữ liệu giả lập "production" có cả file thật và sentinel.' },
      { do: 'Chạy backup:\n```\ndocker run --rm \\\n  -v docker-lab-backup-source:/source:ro \\\n  -v "$(pwd)":/backup \\\n  alpine:3.22 \\\n  tar czf /backup/docker-lab-backup.tar.gz -C /source .\n```', expect: 'Container chạy xong, trong thư mục hiện tại xuất hiện `docker-lab-backup.tar.gz`.', why: 'Mount source read-only (`:ro`) để chắc chắn không đụng dữ liệu gốc. Mount thư mục host để file tar nằm ngoài Docker.' },
      { do: 'Kiểm tra file: `ls -lh docker-lab-backup.tar.gz && tar tzf docker-lab-backup.tar.gz`.', expect: 'File có kích thước > 0. Lệnh `tar tzf` liệt kê nội dung gồm `./app.txt` và `./docker-lab-backup-ok`.', why: 'Verify file tar không rỗng và chứa đúng cả hai file.' },
      { do: 'Tạo volume restored và restore:\n```\ndocker volume create docker-lab-backup-restored\ndocker run --rm \\\n  -v docker-lab-backup-restored:/restore \\\n  -v "$(pwd)":/backup \\\n  alpine:3.22 \\\n  tar xzf /backup/docker-lab-backup.tar.gz -C /restore\n```', expect: 'Container chạy xong, volume `docker-lab-backup-restored` có nội dung đã giải nén.', why: 'Restore vào volume MỚI để không ghi đè source. Đây là cách test restore an toàn.' },
      { do: 'Verify bằng sentinel:\n```\ndocker run --rm -v docker-lab-backup-restored:/data alpine:3.22 cat /data/docker-lab-backup-ok\n```', expect: 'In ra đúng chuỗi `ok-<timestamp>` giống lúc tạo.', why: 'Đọc sentinel từ volume đã restore chứng minh dữ liệu giống volume gốc, không chỉ "lệnh tar chạy không lỗi".' },
      { do: 'Verify thêm file app:\n```\ndocker run --rm -v docker-lab-backup-restored:/data alpine:3.22 cat /data/app.txt\n```', expect: 'In ra `real-data`.', why: 'Kiểm thêm một file khác để chắc chắn không chỉ sentinel mà cả nội dung thật đều có.' }
    ],
    verify: 'File `docker-lab-backup.tar.gz` tồn tại trên Mac. Volume `docker-lab-backup-restored` đọc được sentinel và file app. Volume `docker-lab-backup-source` không bị đụng vào.',
    cleanup: 'Chạy `docker volume rm docker-lab-backup-source docker-lab-backup-restored` và `rm docker-lab-backup.tar.gz` để dọn.'
  },
  pitfalls: [
    { symptom: '`tar: Permission denied` khi backup.', cause: 'Thư mục host bạn mount không có quyền ghi cho user trong container, hoặc đường dẫn trong `$(pwd)` chứa dấu cách.', fix: 'Chuyển sang thư mục không có dấu cách, chạy từ `$HOME/docker-lab`. Trên OrbStack, user mặc định thường ghi được vào home.' },
    { symptom: 'Restore không lỗi nhưng `ls /restore` trống.', cause: 'Flag `-C /source .` và `-C /restore` cần khớp. Hoặc file tar tạo với path tuyệt đối (`/source/...`) nên restore thành `/restore/source/...`.', fix: 'Dùng `-C /source .` (dấu chấm cuối) khi tạo để lưu path tương đối. Luôn test bằng `tar tzf` xem path trong tar thế nào trước khi restore.' },
    { symptom: 'Restore thành công nhưng Postgres không start.', cause: 'Backup bằng tar trong lúc Postgres đang chạy → file nửa chừng. Restore xong database corrupt.', fix: 'Dùng `pg_dump`/`pg_restore` cho Postgres. Hoặc dừng container Postgres trước khi tar: `docker compose stop db && tar ... && docker compose start db`.' }
  ],
  deepDive: [
    'Trong production, backup thường có hai tầng: snapshot ổ đĩa (nhanh, atomic ở mức block device) và backup logic (pg_dump, mongodump — chậm hơn nhưng dễ restore chọn lọc). Pattern tar bạn vừa học tương đương snapshot ở mức filesystem, chỉ dùng cho dữ liệu lạnh.',
    'Tự động hoá: chạy backup định kỳ bằng cron trên host, hoặc bằng một container `cron` trong stack. Nhớ rotation (giữ N bản gần nhất) và test restore định kỳ. Backup không test là backup giả: có thể tar file đã corrupt từ tuần trước mà không ai biết.'
  ],
  selfCheck: {
    question: 'Bạn backup volume Postgres đang chạy bằng pattern tar. Lệnh chạy không lỗi. Đây đã là backup tốt chưa?',
    answer: [
      'Chưa. Lệnh "không lỗi" chỉ nghĩa là tar đọc được file. Nhưng Postgres đang ghi WAL khi bạn tar → file có thể ở trạng thái transitory, thiếu transaction đang commit.',
      'Để test thật: dừng Postgres (`docker compose stop db`), tar, start lại. Hoặc dùng `pg_dump` — nó dump ở mức logical, đảm bảo nhất quán ngay khi database đang serve request. Rồi restore vào một stack test và chạy query verify.'
    ]
  },
  prediction: {
    prompt: 'Bạn tar volume Postgres đang chạy, restore vào stack test. Database start được không?',
    outcomes: [
      ['Postgres chạy khi tar', 'Có thể start nhưng log báo `invalid record length` / corrupted WAL. Backup không đáng tin.'],
      ['Dừng Postgres rồi tar', 'Restore xong start sạch sẽ. Dữ liệu nhất quán tại thời điểm dừng.'],
      ['Dùng pg_dump thay vì tar', 'Restore qua pg_restore tạo lại schema + data ở trạng thái transactional. Đáng tin nhất.']
    ]
  },
  references: [
    ['Docker Docs: Back up a volume', 'https://docs.docker.com/engine/storage/volumes/#back-up-restore-or-migrate-data-volumes'],
    ['Postgres Docs: Backup and Restore', 'https://www.postgresql.org/docs/current/backup.html']
  ]
};
lessonCommands[11] = `docker volume create docker-lab-backup-source
docker run --rm -v docker-lab-backup-source:/data alpine:3.22 sh -c "echo real-data > /data/app.txt && echo ok-\\$(date +%s) > /data/docker-lab-backup-ok"

docker run --rm \\
  -v docker-lab-backup-source:/source:ro \\
  -v "\\$(pwd)":/backup \\
  alpine:3.22 \\
  tar czf /backup/docker-lab-backup.tar.gz -C /source .

tar tzf docker-lab-backup.tar.gz

docker volume create docker-lab-backup-restored
docker run --rm \\
  -v docker-lab-backup-restored:/restore \\
  -v "\\$(pwd)":/backup \\
  alpine:3.22 \\
  tar xzf /backup/docker-lab-backup.tar.gz -C /restore

docker run --rm -v docker-lab-backup-restored:/data alpine:3.22 cat /data/docker-lab-backup-ok
docker run --rm -v docker-lab-backup-restored:/data alpine:3.22 cat /data/app.txt

docker volume rm docker-lab-backup-source docker-lab-backup-restored
rm docker-lab-backup.tar.gz`;


curriculum[12] = {
  concept: {
    paragraphs: [
      'Mỗi chỉ thị trong Dockerfile (`FROM`, `COPY`, `RUN`...) tạo một **layer**. Khi build, Docker tính hash cho từng layer dựa vào nội dung chỉ thị và file được thêm vào. Lần build tiếp theo, nếu hash không đổi, Docker **reuse** layer đã cache thay vì chạy lại. Đây là lý do build lần đầu chậm (vài phút), lần hai nhanh (vài giây) — nếu bạn ordering đúng.',
      'Quy tắc vàng: **đặt lệnh ít đổi lên trên, đặt lệnh hay đổi xuống dưới**. Khi một layer mất cache, tất cả layer dưới nó cũng mất cache theo (vì input của chúng đổi). Ví dụ, `RUN apt-get update && apt-get install -y curl` mất cache mỗi khi sửa code, thì mỗi lần dev đều phải apt-get install — mất 60-120 giây oan.',
      'Trong dự án Node, pattern chuẩn là:\n```dockerfile\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\n```\nPackage manifest ít đổi, nên layer `npm ci` được cache. Sửa file source chỉ invalidate layer `COPY . .` và các layer dưới nó. Build chỉ mất 2-3 giây cho file đổi, không phải reinstall node_modules.',
      'Để **thấy** cache đang hoạt động, dùng `docker build --progress=plain`. Output trả về từng bước, với dòng `CACHED` ở layer được reuse và `DONE` ở layer phải chạy lại. Đây là công cụ debug mạnh — nhìn vào bạn biết ngay layer nào đang "giết" build time.'
    ],
    terms: [
      ['Layer', 'Một tầng của image, tương ứng một chỉ thị trong Dockerfile.'],
      ['Build cache', 'Cơ chế Docker lưu layer đã build để reuse ở lần build sau.'],
      ['Cache invalidation', 'Khi hash input đổi, layer đó và mọi layer dưới nó phải build lại.'],
      ['`--progress=plain`', 'Flag hiển thị output build dạng text đầy đủ, dễ đọc cache status.'],
      ['Multi-stage', '(Xem bài 13) Dùng nhiều `FROM` để tách build tools khỏi runtime image.']
    ],
    notes: [
      { title: 'BuildKit là mặc định', body: 'Từ Docker 23, BuildKit là build engine mặc định. Nó cache thông minh hơn (parallel, mount cache cho npm/pip). Output đẹp hơn với `--progress=plain`.' }
    ]
  },
  example: {
    title: 'Ordering đổi, build time từ 90 giây xuống 3 giây',
    story: [
      'Tâm có Dockerfile viết như trực giác:\n```dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD ["node", "server.js"]\n```\nMỗi lần Tâm sửa 1 dòng trong `server.js`, build mất 90 giây vì `COPY . .` invalidate → `npm ci` chạy lại từ đầu.',
      'Tâm đổi thứ tự:\n```dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nCMD ["node", "server.js"]\n```\nLần build đầu vẫn 90 giây. Nhưng lần hai (sau khi sửa server.js), chỉ mất 3 giây: layer `COPY package.json` và `RUN npm ci` được cache, chỉ `COPY . .` chạy lại.',
      'Khi thấy output `CACHED [3/5] RUN npm ci` là biết cache đang hoạt động. Khi thấy `[3/5] RUN npm ci` chạy từ đầu thường xuyên, phải đi tìm xem layer nào ở trên đang invalidate.'
    ],
    insight: 'Cache không phải tối ưu nâng cao — nó quyết định vòng feedback mỗi lần build. 90 giây x 20 lần/ngày = 30 phút chờ mỗi ngày. Sắp xếp Dockerfile đúng tiết kiệm thật sự.'
  },
  experiment: {
    goal: 'Build cùng một project theo hai Dockerfile (ordering kém và ordering tốt), đo thời gian build sau khi sửa file source.',
    setup: 'Tạo thư mục `~/docker-lab/cache-demo` và các file test.',
    steps: [
      { do: 'Tạo project giả:\n```\nmkdir -p ~/docker-lab/cache-demo && cd ~/docker-lab/cache-demo\necho \'{"name":"demo","version":"1.0.0","dependencies":{"lodash":"^4.17.21","express":"^4.18.2"}}\' > package.json\necho "console.log(\\"hi\\")" > server.js\n```', expect: 'Có 2 file: `package.json`, `server.js`.', why: 'Chuẩn bị project nhỏ để thấy khác biệt build time rõ.' },
      { do: 'Tạo `Dockerfile.bad`:\n```dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["node", "server.js"]\n```\nBuild lần đầu: `time docker build -f Dockerfile.bad -t demo:bad --progress=plain .`', expect: 'Build chạy ~30-60 giây, cuối có dòng tổng thời gian.', why: 'Lần đầu luôn chậm — download base image, npm install. Có baseline.' },
      { do: 'Sửa `server.js` (ví dụ thêm `console.log("edit")`), build lại: `time docker build -f Dockerfile.bad -t demo:bad --progress=plain .`', expect: 'Output thấy `RUN npm install` chạy lại từ đầu. Thời gian build gần bằng lần đầu.', why: 'Chứng minh ordering kém: sửa server.js invalidate `COPY . .` → `RUN npm install` mất cache.' },
      { do: 'Tạo `Dockerfile.good`:\n```dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY package.json ./\nRUN npm install\nCOPY . .\nCMD ["node", "server.js"]\n```\nBuild lần đầu: `time docker build -f Dockerfile.good -t demo:good --progress=plain .`', expect: 'Build cũng ~30-60 giây lần đầu.', why: 'Baseline cho Dockerfile tốt.' },
      { do: 'Sửa `server.js` lần nữa, build lại: `time docker build -f Dockerfile.good -t demo:good --progress=plain .`', expect: 'Output có `CACHED [3/5] RUN npm install` và `CACHED [2/5] COPY package.json`. Chỉ `COPY . .` chạy lại. Thời gian ~1-3 giây.', why: 'Chứng minh ordering tốt: sửa server.js chỉ invalidate layer cuối.' },
      { do: 'Chạy `docker history demo:good` và `docker history demo:bad`.', expect: 'Thấy danh sách layer, kích thước mỗi layer.', why: 'Hiểu image gồm layer gì để biết chỗ nào cache được.' }
    ],
    verify: 'Thời gian build lần hai của `demo:good` nhanh hơn hẳn `demo:bad`. Output `--progress=plain` chỉ ra layer `CACHED` trong trường hợp tốt.',
    cleanup: 'Chạy `docker rmi demo:good demo:bad` và xoá thư mục `~/docker-lab/cache-demo` nếu không cần.'
  },
  pitfalls: [
    { symptom: 'Sửa một file lạ (không liên quan code) mà `npm install` vẫn chạy lại.', cause: 'Không có `.dockerignore` → `node_modules`, `.git`, `.env` đều vào context, đổi hash của `COPY . .` → invalidate.', fix: 'Thêm `.dockerignore` loại trừ `node_modules`, `.git`, `dist`, `*.log`. Build sẽ gửi ít file hơn vào daemon và cache ổn định hơn.' },
    { symptom: '`RUN apt-get update` lúc dùng được cache lúc không.', cause: 'Base image update định kỳ, hash layer FROM đổi → kéo theo apt-get. Hoặc dùng `--no-cache` ở lệnh build.', fix: 'Pin version base image (`FROM node:20.11-alpine` thay vì `node:alpine`). Chỉ dùng `--no-cache` khi debug.' },
    { symptom: 'Build local nhanh, build trên CI chậm.', cause: 'CI runner không có cache giữa run (image build từ zero mỗi lần).', fix: 'Dùng `--cache-from` trong CI để pull image cũ làm cache seed, hoặc dùng GitHub Actions cache action. Xem thêm Buildx.' }
  ],
  deepDive: [
    'BuildKit cho phép `RUN --mount=type=cache,target=/root/.npm npm install` — npm cache được giữ trong Docker layer riêng, không nằm trong image cuối. Thay đổi `package.json` chỉ phải download package mới, không re-download toàn bộ. Rất mạnh cho pip, apt, go mod.',
    'Khi layer ở giữa mất cache, bạn không thể "thay đổi quá khứ" — mọi layer dưới nó phải build lại. Vì thế tư duy Dockerfile là "layer cache là tài sản, bảo vệ bằng cách giữ input ổn định".'
  ],
  selfCheck: {
    question: 'Bạn thêm `curl` vào `RUN apt-get install -y nodejs`. Build lại, thấy mất 2 phút dù trước đó build nhanh. Vì sao?',
    answer: [
      'Nội dung chỉ thị `RUN` đổi → hash layer đó đổi → cache miss. Docker phải chạy lại `apt-get install` từ đầu để có `curl` và `nodejs`.',
      'Thêm nữa, mọi layer dưới `RUN` đó (COPY code, RUN npm install...) cũng mất cache theo. Đó là lý do một dòng thêm nhỏ có thể làm chậm build toàn bộ. Cân nhắc gộp các RUN cùng nhóm vào một lệnh để ít layer hơn, nhưng ổn định hơn.'
    ]
  },
  references: [
    ['Docker Docs: Build cache', 'https://docs.docker.com/build/cache/'],
    ['Docker Docs: Best practices for Dockerfiles', 'https://docs.docker.com/develop/develop-images/dockerfile_best-practices/'],
    ['BuildKit mount cache', 'https://docs.docker.com/build/cache/optimize/#use-cache-mounts']
  ]
};
lessonCommands[12] = `mkdir -p ~/docker-lab/cache-demo && cd ~/docker-lab/cache-demo
cat > package.json <<'EOF'
{"name":"demo","version":"1.0.0","dependencies":{"lodash":"^4.17.21","express":"^4.18.2"}}
EOF
echo 'console.log("hi")' > server.js

# Dockerfile ordering kém
cat > Dockerfile.bad <<'EOF'
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "server.js"]
EOF

time docker build -f Dockerfile.bad -t demo:bad --progress=plain .
echo 'console.log("edit")' >> server.js
time docker build -f Dockerfile.bad -t demo:bad --progress=plain .

# Dockerfile ordering tốt
cat > Dockerfile.good <<'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
CMD ["node", "server.js"]
EOF

time docker build -f Dockerfile.good -t demo:good --progress=plain .
echo 'console.log("edit2")' >> server.js
time docker build -f Dockerfile.good -t demo:good --progress=plain .

docker history demo:good
docker rmi demo:good demo:bad`;


curriculum[13] = {
  concept: {
    paragraphs: [
      'Nhiều app cần **công cụ để build** (compiler, bundler, npm với devDependencies) khác với **công cụ để chạy** (chỉ cần runtime và binary đã build). Dockerfile một tầng thường kéo theo cả hai — image cuối chứa gcc, node_modules dev, source code, test... nặng 800MB-1.5GB. **Multi-stage build** giải quyết bằng cách khai báo nhiều `FROM`, mỗi `FROM` là một stage riêng, và image cuối chỉ lấy artifact từ stage build sang stage runtime.',
      'Cú pháp cốt lõi:\n```dockerfile\nFROM node:20 AS build\nWORKDIR /app\nCOPY package.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```\nStage đầu tên `build` dùng image node đầy đủ, chạy `npm run build` sinh ra thư mục `dist`. Stage hai từ nginx, dùng `COPY --from=build` để lấy chỉ `dist` sang. Image cuối chỉ chứa nginx + static files — không có node, không có source, không có node_modules.',
      'Lợi ích không chỉ là dung lượng. Image nhỏ hơn nghĩa là: pull nhanh hơn trên CI/production, bề mặt tấn công (attack surface) nhỏ hơn (ít binary = ít CVE), container start nhanh hơn, cache registry rẻ hơn. Một image React từ 1.2GB (Node) có thể xuống 50MB (nginx:alpine) sau khi multi-stage.',
      'Multi-stage còn mở rộng cho nhiều stage: `FROM golang AS build-deps`, `FROM build-deps AS test`, `FROM build-deps AS build`, `FROM alpine AS runtime`. Bạn có thể build target riêng bằng `docker build --target test .` — chạy chỉ đến stage test. Rất hữu ích cho CI pipeline.'
    ],
    terms: [
      ['Multi-stage build', 'Dockerfile có nhiều `FROM`, mỗi `FROM` là một stage.'],
      ['Stage name', 'Tên gán cho stage bằng `AS name`, dùng để tham chiếu từ `COPY --from=name`.'],
      ['Build stage', 'Stage có đủ compiler/bundler để build artifact. Thường to.'],
      ['Runtime stage', 'Stage cuối chỉ chứa thứ cần để chạy: base image nhỏ + artifact copy sang.'],
      ['--target', 'Flag chỉ build đến một stage cụ thể, bỏ qua các stage sau.']
    ],
    notes: [
      { title: 'Distroless và scratch', body: 'Để image càng nhỏ, có thể dùng `FROM gcr.io/distroless/base` (không shell, không apt) hoặc `FROM scratch` (trống hoàn toàn). Thường dùng với Go — binary tĩnh không cần libc.' }
    ]
  },
  example: {
    title: 'React app: từ 1.2GB xuống 48MB',
    story: [
      'Khoa viết Dockerfile đơn giản cho React app:\n```dockerfile\nFROM node:20\nWORKDIR /app\nCOPY . .\nRUN npm ci && npm run build\nCMD ["npx", "serve", "-s", "dist"]\n```\nImage build ra 1.2GB. Node runtime đầy đủ + source code + node_modules + build output + npx serve. Pull trên CI tốn 30 giây mỗi lần.',
      'Khoa chuyển sang multi-stage:\n```dockerfile\nFROM node:20 AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```\nImage cuối: 48MB. Chỉ có nginx + static HTML/JS/CSS. Pull mất 2 giây. Container start trong 300ms.',
      'Bí mật: image cuối không cần Node để runtime (React build ra tĩnh). Tất cả Node, npm, node_modules nằm ở stage `build` và **không được đóng gói** vào image final. Chỉ artifact `dist` được copy sang.'
    ],
    insight: 'Mọi app có bước build — React, Vue, Go, Rust, Java — đều hưởng lợi từ multi-stage. Hỏi: image cuối thực sự cần gì để chạy? Mọi thứ khác không cần có trong image.'
  },
  experiment: {
    goal: 'Build cùng một app React nhỏ bằng Dockerfile một tầng và multi-stage, so sánh kích thước image.',
    setup: 'Terminal sạch, `cd ~/docker-lab`.',
    steps: [
      { do: 'Tạo app giả:\n```\nmkdir -p ~/docker-lab/multi-stage && cd ~/docker-lab/multi-stage\nnpm create vite@latest myapp -- --template react\ncd myapp\n```', expect: 'Vite tạo thư mục `myapp` với source React cơ bản.', why: 'Có app thật để build. Vite tạo cấu trúc chuẩn.' },
      { do: 'Tạo `Dockerfile.single`:\n```dockerfile\nFROM node:20\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nCMD ["npx", "serve", "-s", "dist", "-l", "3000"]\n```\nBuild: `docker build -f Dockerfile.single -t myapp:single .`', expect: 'Build thành công. Lệnh `docker images myapp:single` chỉ ra kích thước ~1.2GB.', why: 'Baseline image to.' },
      { do: 'Tạo `Dockerfile.multi`:\n```dockerfile\nFROM node:20 AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\nEXPOSE 80\n```\nBuild: `docker build -f Dockerfile.multi -t myapp:multi .`', expect: 'Build thành công. Lệnh `docker images myapp:multi` chỉ ra kích thước ~50MB.', why: 'Multi-stage lấy chỉ `dist` vào nginx:alpine nhẹ.' },
      { do: 'So sánh: `docker images | grep myapp`.', expect: 'Hai dòng: `myapp:single` ~1.2GB, `myapp:multi` ~50MB.', why: 'Thấy số liệu cụ thể để tin.' },
      { do: 'Chạy thử multi-stage: `docker run --rm -d --name myapp-test -p 8080:80 myapp:multi`. Mở `http://localhost:8080`.', expect: 'Thấy trang React Vite mặc định.', why: 'Chứng minh image nhỏ vẫn chạy đủ app. Nginx serve static.' },
      { do: 'Dừng container: `docker stop myapp-test`.', expect: 'Container dừng.', why: 'Dọn trước khi sang bài sau.' }
    ],
    verify: 'Bạn chỉ ra được: image multi-stage nhỏ hơn 20-25 lần image single, và vẫn chạy cùng app.',
    cleanup: 'Chạy `docker rmi myapp:single myapp:multi`. Có thể xoá thư mục `~/docker-lab/multi-stage` nếu không cần.'
  },
  pitfalls: [
    { symptom: '`COPY --from=build` báo `/app/dist: not found`.', cause: 'Stage build không sinh ra `/app/dist`, có thể build script khác (`npm run build` xuất `build/` hay `out/`).', fix: 'Vào stage build bằng `--target build` để debug: `docker build --target build -t debug .`, rồi `docker run -it debug sh` xem output thực tế.' },
    { symptom: 'Image multi-stage vẫn to (500MB+).', cause: 'Base image runtime chọn nhầm. Dùng `node:20` làm runtime vẫn to; chuyển `nginx:alpine`, `node:20-alpine`, hoặc `distroless`.', fix: 'Chọn base image runtime nhẹ nhất đáp ứng nhu cầu. Với static app dùng nginx:alpine (~20MB base).' },
    { symptom: 'Multi-stage build chậm hơn single.', cause: 'Không reuse cache giữa stages. Hoặc stage build chạy lại npm install mỗi lần do ordering kém.', fix: 'Áp dụng bài 12 (cache ordering) cho stage build. Multi-stage không miễn trừ quy tắc cache.' }
  ],
  deepDive: [
    'BuildKit cho phép build stage song song: nếu bạn có stage `tests` và stage `build` không phụ thuộc nhau, cả hai chạy đồng thời. Dùng `docker build --target production .` để chạy đến stage production, bỏ qua `tests` khi deploy.',
    'Cùng một Dockerfile có thể dùng cho dev (target build) và prod (target runtime). CI gọi `docker build --target test .` chạy test, rồi `docker build --target runtime .` tạo image deploy. Không cần hai Dockerfile song song.'
  ],
  selfCheck: {
    question: 'Image Go sau `go build` sinh ra binary tĩnh 15MB. Dockerfile multi-stage nên dùng runtime base gì?',
    answer: [
      '`FROM scratch` hoặc `FROM gcr.io/distroless/static`. Go binary tĩnh không cần libc, không cần shell — base trống hoặc distroless đủ.',
      'Image cuối sẽ ~15-20MB (chỉ binary + chút metadata). Nhỏ gần cực tiểu. Với Python/Node runtime cần hơn, dùng `python:3.12-slim` hoặc `node:20-alpine`.'
    ]
  },
  prediction: {
    prompt: 'Dockerfile multi-stage có stage build (node:20) và stage runtime (nginx:alpine). Image cuối còn Node không?',
    outcomes: [
      ['Stage runtime FROM nginx:alpine', 'Không có Node. Chỉ nginx + file dist được COPY --from=build. Image ~50MB.'],
      ['Stage runtime FROM node:20 (nhầm)', 'Vẫn có full Node runtime. Dù multi-stage, image to vì runtime base to. Chọn base phù hợp.']
    ]
  },
  references: [
    ['Docker Docs: Multi-stage builds', 'https://docs.docker.com/build/building/multi-stage/'],
    ['Google Distroless images', 'https://github.com/GoogleContainerTools/distroless']
  ]
};
lessonCommands[13] = `mkdir -p ~/docker-lab/multi-stage && cd ~/docker-lab/multi-stage
npm create vite@latest myapp -- --template react
cd myapp

# Dockerfile single-stage
cat > Dockerfile.single <<'EOF'
FROM node:20
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npx", "serve", "-s", "dist", "-l", "3000"]
EOF

docker build -f Dockerfile.single -t myapp:single .

# Dockerfile multi-stage
cat > Dockerfile.multi <<'EOF'
FROM node:20 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
EOF

docker build -f Dockerfile.multi -t myapp:multi .
docker images | grep myapp

docker run --rm -d --name myapp-test -p 8080:80 myapp:multi
# Mở http://localhost:8080
docker stop myapp-test
docker rmi myapp:single myapp:multi`;


curriculum[14] = {
  concept: {
    paragraphs: [
      'Đến đây bạn biết chạy container, mount volume, build image. Bài này ráp lại thành một service **sống thật** chạy dài hạn: Uptime Kuma, một tool monitoring web nguồn mở dễ dùng. Bạn sẽ deploy nó với named volume để dữ liệu monitor không mất, và dùng **restart policy** để container tự dậy sau reboot.',
      'Lệnh triển khai:\n```\ndocker run -d --name docker-lab-kuma \\\n  --restart unless-stopped \\\n  -p 127.0.0.1:3001:3001 \\\n  -v docker-lab-kuma:/app/data \\\n  louislam/uptime-kuma:2\n```\nMỗi flag có ý nghĩa: `-d` detached, `--name` cho dễ gọi, `--restart unless-stopped` auto-restart khi crash/boot (trừ khi bạn chủ động stop), `-p 127.0.0.1:3001:3001` bind chỉ vào loopback (không mở ra LAN), `-v docker-lab-kuma:/app/data` persist dữ liệu monitor và config.',
      '**Restart policy** có bốn giá trị: `no` (mặc định, không restart), `on-failure` (chỉ restart khi exit code khác 0), `always` (luôn restart, kể cả bạn stop thủ công thì reboot máy nó vẫn lên), `unless-stopped` (giống always nhưng tôn trọng khi user stop — không restart sau reboot nếu user đã stop). Với service production, `unless-stopped` thường là lựa chọn tốt: tự phục hồi crash nhưng không ép chạy nếu bạn chủ động tắt.',
      '**Lưu ý localhost**: trong UI Uptime Kuma bạn khai báo monitor HTTP endpoint. Nếu bạn gõ `http://localhost:3000` để monitor một app chạy trên Mac, Kuma sẽ **không gọi được** — vì `localhost` trong container Kuma là loopback của container, không phải Mac. Để Kuma gọi host Mac, dùng DNS đặc biệt `host.docker.internal` (OrbStack/Docker Desktop support). Để monitor một container khác trong Docker, dùng tên container hoặc service name (nếu cùng network).'
    ],
    terms: [
      ['Uptime Kuma', 'Tool monitoring web (uptime, response time, SSL) nguồn mở self-host.'],
      ['Restart policy', 'Quy tắc Engine dùng để quyết định có restart container khi nó dừng hay không.'],
      ['`unless-stopped`', 'Restart khi crash/boot, không restart nếu user chủ động stop.'],
      ['`host.docker.internal`', 'Hostname đặc biệt trỏ về máy host từ bên trong container (Mac/Windows).'],
      ['Loopback binding', '`-p 127.0.0.1:3001:3001` chỉ expose port ra localhost, không ra LAN.']
    ],
    warnings: [
      { title: 'localhost trong container ≠ Mac localhost', body: 'Mỗi container có network stack riêng. `localhost` bên trong Kuma là chính container Kuma, không phải Mac. Monitor app trên Mac phải dùng `host.docker.internal:port`.' }
    ]
  },
  example: {
    title: 'Kuma sống qua reboot, cấu hình còn',
    story: [
      'Minh deploy Uptime Kuma với named volume và restart unless-stopped. Anh cấu hình 3 monitor: Google, GitHub, và một container khác anh đang chạy. Chạy ổn 1 tuần.',
      'Minh reboot Mac. Mở OrbStack, chạy `docker ps` — container `docker-lab-kuma` tự lên nhờ restart policy. Mở `http://127.0.0.1:3001`, login — thấy đủ 3 monitor cũ với lịch sử tình trạng. Không mất gì.',
      'Nếu Minh dùng `--restart no` (hoặc không set), container sẽ không tự lên sau reboot. Nếu Minh không dùng named volume, dữ liệu `/app/data` nằm trong lớp writable — Kuma vẫn tự start (nhờ image), nhưng là từ đầu, không có monitor nào, không có user.'
    ],
    insight: 'Service sống thật cần hai thứ: **lifecycle resilience** (tự restart) và **data persistence** (volume). Thiếu một là "chạy đẹp lúc đầu, mất sau reboot".'
  },
  experiment: {
    goal: 'Deploy Uptime Kuma, cấu hình monitor, restart container, verify dữ liệu còn và container tự dậy.',
    setup: 'Terminal sạch, context OrbStack. Port 3001 trên Mac không bị ai dùng (`lsof -i :3001` không ra kết quả).',
    steps: [
      { do: 'Deploy Kuma:\n```\ndocker run -d --name docker-lab-kuma \\\n  --restart unless-stopped \\\n  -p 127.0.0.1:3001:3001 \\\n  -v docker-lab-kuma:/app/data \\\n  louislam/uptime-kuma:2\n```', expect: 'Pull image (~200MB) và start container. Lệnh in ra container ID.', why: 'Chạy Kuma ở background với volume persist và restart policy tự dậy.' },
      { do: 'Chờ 15-20 giây, chạy `docker ps | grep kuma` để xác nhận đang running. Mở `http://127.0.0.1:3001` trên browser.', expect: 'Container status `Up`. Browser hiện form setup account lần đầu.', why: 'Verify container start thành công và port mapping hoạt động.' },
      { do: 'Tạo admin account trong UI (username/password tuỳ bạn). Sau đó thêm một monitor: Type `HTTP(s)`, URL `https://www.google.com`, interval 60 giây. Save.', expect: 'Monitor xuất hiện trong dashboard, sau vài giây chuyển trạng thái `Up` (xanh).', why: 'Có dữ liệu monitor để verify persistence sau khi restart.' },
      { do: 'Thêm monitor thứ hai hướng vào Mac: Type `HTTP(s)`, URL `http://host.docker.internal:3001` (chính Kuma qua host DNS). Hoặc URL bất kỳ đang chạy trên Mac.', expect: 'Monitor báo Up (nếu endpoint phản hồi).', why: 'Chứng minh `host.docker.internal` giải quyết được vấn đề localhost.' },
      { do: 'Restart container: `docker restart docker-lab-kuma`.', expect: 'Lệnh trả về tên container. Chờ 10 giây, refresh browser.', why: 'Simulate container restart (không reboot máy). Kiểm tra dữ liệu còn.' },
      { do: 'Login lại vào Kuma, verify 2 monitor vẫn còn với lịch sử trạng thái.', expect: 'Thấy đủ monitor cũ, có uptime history cả lúc trước khi restart.', why: 'Chứng minh volume `docker-lab-kuma` giữ nguyên config, user, monitor data.' },
      { do: 'Chạy `docker volume inspect docker-lab-kuma` xem Mountpoint.', expect: 'JSON với `Mountpoint` trong máy ảo Linux. Trên OrbStack còn link tới `~/OrbStack/docker/volumes/docker-lab-kuma`.', why: 'Hiểu dữ liệu Kuma nằm ở đâu để backup/di cư.' }
    ],
    verify: 'Kuma chạy trên `127.0.0.1:3001`, có ít nhất 2 monitor, dữ liệu còn sau restart container. Có thể đọc volume info.',
    cleanup: 'Giữ Kuma chạy nếu bạn muốn dùng thật. Để dọn hẳn: `docker stop docker-lab-kuma && docker rm docker-lab-kuma && docker volume rm docker-lab-kuma`. Nhớ `-v` ở `rm volume` sẽ xoá dữ liệu monitor vĩnh viễn.'
  },
  pitfalls: [
    { symptom: 'Browser báo `This site cannot be reached` khi mở `http://127.0.0.1:3001`.', cause: 'Container chưa start xong (Kuma mất vài giây init DB SQLite), hoặc port mapping sai.', fix: 'Chạy `docker logs docker-lab-kuma` xem log. Chờ dòng `Listening on`. Nếu port conflict: `lsof -i :3001` tìm xem ai đang chiếm.' },
    { symptom: 'Monitor `http://localhost:8080` báo DOWN dù app đang chạy trên Mac.', cause: 'Kuma dùng localhost của container → không tới được Mac.', fix: 'Đổi URL thành `http://host.docker.internal:8080`. Hoặc nếu monitor container khác trong cùng Docker network, dùng tên container.' },
    { symptom: 'Sau khi `docker rm docker-lab-kuma && docker run ...` lại, Kuma yêu cầu tạo account mới — dữ liệu mất.', cause: 'Lần `run` mới không mount lại volume `docker-lab-kuma`, hoặc volume đã bị xoá.', fix: 'Luôn dùng `-v docker-lab-kuma:/app/data`. Nếu lỡ xoá volume, không phục hồi được — restore từ backup (bài 11) nếu có.' }
  ],
  deepDive: [
    'Restart policy chỉ áp dụng khi Docker daemon đang chạy. Sau khi reboot Mac, OrbStack phải khởi động trước, rồi daemon mới restart container. Nếu OrbStack không auto-start, container cũng không lên. Bật OrbStack login item nếu muốn chuỗi đầy đủ.',
    'Trong production thật (Linux server), người ta thường dùng systemd + Docker để quản service. Hoặc nâng cấp lên Kubernetes/Nomad để có health check, auto-replace node chết. Restart policy của Docker là bước đầu, không phải giải pháp cuối cho HA.'
  ],
  selfCheck: {
    question: 'Bạn deploy Kuma với `--restart no` và dùng named volume. Reboot Mac. Container có tự lên không, dữ liệu có còn không?',
    answer: [
      'Container không tự lên — `restart no` nghĩa là Engine không chủ động start nó sau reboot. Bạn phải `docker start docker-lab-kuma` thủ công.',
      'Khi bạn start lại, dữ liệu vẫn còn vì volume persist. Bạn không mất gì, chỉ mất downtime và cần thao tác thủ công. Đổi thành `unless-stopped` để tự động hoá.'
    ]
  },
  prediction: {
    prompt: 'Trong UI Kuma bạn thêm monitor `http://localhost:8080` nhưng ứng dụng target chạy trên Mac. Kết quả?',
    outcomes: [
      ['URL = http://localhost:8080', 'Kuma gọi localhost của chính container nó, không có service ở port 8080 → DOWN.'],
      ['URL = http://host.docker.internal:8080', 'Kuma giải DNS về IP của Mac host → gọi tới app trên Mac → UP nếu app phản hồi.'],
      ['URL = http://tên-container:8080 (cùng Docker network)', 'Kuma gọi qua service discovery của Docker → UP. Chỉ hoạt động khi hai container cùng network.']
    ]
  },
  references: [
    ['Uptime Kuma GitHub', 'https://github.com/louislam/uptime-kuma'],
    ['Docker Docs: Start containers automatically', 'https://docs.docker.com/engine/containers/start-containers-automatically/'],
    ['OrbStack Docs: host.docker.internal', 'https://docs.orbstack.dev/docker/host-networking']
  ]
};
lessonCommands[14] = `docker run -d --name docker-lab-kuma \\
  --restart unless-stopped \\
  -p 127.0.0.1:3001:3001 \\
  -v docker-lab-kuma:/app/data \\
  louislam/uptime-kuma:2

docker ps | grep kuma
docker logs docker-lab-kuma
# Mở http://127.0.0.1:3001, tạo account, thêm vài monitor

docker restart docker-lab-kuma
# Login lại, verify monitor còn

docker volume inspect docker-lab-kuma

# Dọn (xoá vĩnh viễn dữ liệu monitor):
# docker stop docker-lab-kuma && docker rm docker-lab-kuma && docker volume rm docker-lab-kuma`;
curriculum[15] = {
  concept: {
    paragraphs: [
      'Khi bạn chạy một stack Compose, Docker tự tạo một **bridge network** mặc định cho các service trong stack đó. Bridge network là một mạng ảo lớp 2 do Docker Engine quản lý; mỗi container nối vào mạng này được cấp một IP riêng và — quan trọng hơn — một bản ghi DNS theo **tên service**. Vì vậy trong Voting App, container `vote` không cần biết IP của Redis; nó chỉ cần gõ `redis` và Docker DNS sẽ resolve ra IP hiện tại của container Redis.',
      'IP container là **động**: mỗi lần `docker compose up` có thể gán IP khác. Nếu code hard-code IP, bạn sẽ hỏng ngay ở lần restart tiếp theo. Service name thì bền: chừng nào service còn tên `redis` trong `docker-compose.yml`, DNS vẫn trả về đúng container đó. Đây là lý do mọi tutorial production đều viết connection string kiểu `redis://redis:6379` hoặc `postgres://db:5432` — chữ `redis` và `db` sau dấu `//` là **tên service**, không phải hostname của máy bạn.',
      'Voting App chia hai network: **front-tier** (vote, result, và nếu có nginx) và **back-tier** (redis, worker, db). Mục đích là giới hạn tầm nhìn: container `vote` chỉ cần thấy `redis`, không cần thấy `db`. Khi một service không nằm trên cùng network, DNS resolve sẽ fail — đó là một lớp bảo vệ nhẹ, cũng là một bẫy nếu bạn thêm service mới mà quên khai network.',
      'Một nhầm lẫn kinh điển: `localhost` **bên trong container** không phải là macOS của bạn. Mỗi container có network namespace riêng, nên `localhost` trong container `vote` chỉ là chính container đó. Muốn gọi Redis, phải dùng `redis:6379`, không phải `localhost:6379`. Ngược lại, trên Mac bạn gọi `http://localhost:8080` để vào Vote UI là vì **port 8080 của container đã được publish ra Mac** qua `ports: - "8080:80"` — đó là một cây cầu riêng, không liên quan tới bridge network nội bộ.'
    ],
    terms: [
      ['Bridge network', 'Mạng ảo Docker tạo cho các container trong cùng stack. Mỗi container có IP riêng và tên DNS theo tên service.'],
      ['Service name', 'Tên khai trong `docker-compose.yml` dưới `services:`. Docker DNS dùng tên này làm hostname nội bộ.'],
      ['Embedded DNS', 'DNS server nội bộ của Docker (chạy ở 127.0.0.11 bên trong container) resolve tên service thành IP container.'],
      ['Front-tier / back-tier', 'Hai bridge network tách biệt trong Voting App: front cho UI, back cho dữ liệu.'],
      ['Network namespace', 'Vùng cô lập mạng của mỗi container. `localhost` trong container chỉ là chính container đó.']
    ],
    notes: [
      { title: 'host.docker.internal cho trường hợp đặc biệt', body: 'Khi container cần gọi service chạy trên macOS (ví dụ một database bạn khởi động ngoài Docker), dùng `host.docker.internal` thay cho `localhost`. OrbStack và Docker Desktop đều tự động thêm bản ghi này vào `/etc/hosts` của container.' }
    ]
  },
  example: {
    title: 'Vì sao đổi IP của Redis không làm Vote UI chết?',
    story: [
      'Minh dừng container Redis và chạy lại bằng `docker compose up -d redis`. IP container Redis đổi từ 172.19.0.3 thành 172.19.0.5. Nhưng Vote UI vẫn vote được bình thường, không cần restart `vote`. Minh thắc mắc: "Vote app lấy IP mới ở đâu ra?"',
      'Câu trả lời: Vote app **không bao giờ biết IP**. Code Python của nó gọi `redis.Redis(host="redis")`. Mỗi lần nó mở connection mới, thư viện gọi `getaddrinfo("redis")` qua resolver của container; resolver hỏi embedded DNS của Docker (127.0.0.11); DNS trả về IP hiện tại của container `redis`. IP đổi, DNS cũng đổi theo. Vote app chỉ thấy tên.',
      'Điều này giải thích nguyên tắc **service discovery**: viết code dựa trên **danh định** (tên service), không dựa trên **địa chỉ** (IP). Trong hệ thống container, địa chỉ là chi tiết triển khai có thể thay đổi; danh định là hợp đồng giữa các service.'
    ],
    insight: 'Service name là hợp đồng, IP là chi tiết triển khai. Code nên nói chuyện qua tên; Docker lo phần resolve.'
  },
  experiment: {
    goal: 'Xác nhận tên service hoạt động như DNS trong Voting App, và chứng minh `localhost` trong container không phải localhost của Mac.',
    setup: 'Clone `dockersamples/example-voting-app`, `cd` vào thư mục đó, chạy `docker compose up -d` và chờ tất cả service lên.',
    steps: [
      { do: 'Chạy `docker compose ps`.', expect: 'Danh sách service: vote, redis, worker, db, result. Cột STATUS phải là `Up` hoặc `Up (healthy)`.', why: 'Xác nhận stack đã lên trước khi test mạng. Nếu service thiếu, test DNS sẽ gây nhầm lẫn.' },
      { do: 'Chạy `docker compose exec vote getent hosts redis`.', expect: 'Một dòng dạng `172.19.0.3  redis` (IP cụ thể tuỳ máy).', why: 'Đây là bằng chứng DNS hoạt động: từ bên trong `vote`, tên `redis` resolve ra một IP container.' },
      { do: 'Chạy `docker compose exec vote getent hosts db`.', expect: 'Lỗi hoặc không output — vì `vote` không ở chung network back-tier với `db`.', why: 'Chứng minh network isolation: service name chỉ resolve trong phạm vi network chung.' },
      { do: 'Chạy `docker compose exec vote sh -c "apk add --no-cache curl >/dev/null 2>&1 || true; curl -s http://localhost:80 | head -1"`.', expect: 'Trả về HTML của chính Vote UI (vì `localhost` trong container `vote` là chính container đó, đang listen port 80 nội bộ).', why: 'Minh hoạ: `localhost` trong container = chính container. Không phải Mac.' },
      { do: 'Chạy `docker compose exec worker getent hosts redis` và `docker compose exec worker getent hosts db`.', expect: 'Cả hai đều resolve ra IP. Vì worker được khai trên cả hai network.', why: 'Xác nhận worker là cầu nối giữa front-tier (Redis) và back-tier (Postgres).' }
    ],
    verify: 'Bạn thấy `redis` resolve từ `vote`, `db` KHÔNG resolve từ `vote`, còn `worker` resolve được cả hai.',
    cleanup: 'Giữ stack chạy để dùng cho bài 16. Nếu muốn dừng tạm: `docker compose stop`.'
  },
  pitfalls: [
    { symptom: 'Vote app báo `Could not connect to Redis at localhost:6379`.', cause: 'Code hoặc config đang dùng `localhost` thay vì tên service `redis`.', fix: 'Sửa connection string thành `redis:6379`. Nhớ: trong container, localhost = chính container.' },
    { symptom: '`getent hosts redis` từ container mới thêm trả về trống.', cause: 'Container mới chưa được gắn vào network chứa `redis`.', fix: 'Trong `docker-compose.yml`, khai service mới tham gia network tương ứng (`networks: - back-tier`), rồi `docker compose up -d`.' },
    { symptom: 'Sau khi đổi tên service từ `redis` thành `cache`, app không kết nối được.', cause: 'DNS resolve theo tên service. Đổi tên nghĩa là đổi hostname.', fix: 'Hoặc sửa connection string trong code, hoặc dùng `aliases` trong khai network để giữ tên cũ: `networks: back-tier: aliases: [redis]`.' }
  ],
  deepDive: [
    'Docker không dùng DNS tiêu chuẩn kiểu BIND. Mỗi container có `/etc/resolv.conf` trỏ tới `127.0.0.11`, là một DNS stub do Engine cài vào namespace mạng. Stub này hỏi Engine để resolve tên service. Bạn có thể thấy nó bằng `docker compose exec vote cat /etc/resolv.conf`.',
    'Bridge network mặc định (`bridge`) khác với **user-defined bridge** mà Compose tạo. Mạng mặc định cũ không có DNS theo tên; phải dùng `--link` cũ. User-defined bridge (Compose tự tạo) mới có DNS. Đây là lý do mọi tutorial hiện đại đều khuyên khai network tường minh hoặc dùng Compose — không dùng `docker run` trần với default bridge.'
  ],
  selfCheck: {
    question: 'Trong container `vote`, lệnh `curl http://localhost:8080` không gọi được Vote UI từ Mac. Nhưng trên Mac, `curl http://localhost:8080` lại gọi được. Giải thích.',
    answer: [
      '`localhost` trong container `vote` chỉ trỏ tới chính container đó, không phải Mac. Trong container, Vote app listen port 80 (không phải 8080), nên `localhost:8080` trong container không có ai lắng nghe.',
      'Trên Mac, `localhost:8080` chạm vào cầu publish `8080:80` của Docker, được chuyển tiếp vào port 80 của container. Hai câu `localhost:8080` chạy ở hai network namespace khác nhau, nên kết quả khác nhau.'
    ]
  },
  prediction: {
    prompt: 'Bạn dùng `docker compose exec vote getent hosts db`. Bạn nghĩ kết quả thế nào?',
    outcomes: [
      ['vote và db cùng network', 'Resolve ra IP container db. Hiếm với Voting App mặc định vì hai service không chung network.'],
      ['vote và db khác network (mặc định)', 'Không resolve được. Đây là cô lập có chủ đích: vote không cần nhìn thấy db.']
    ]
  },
  references: [
    ['Docker Docs: Networking in Compose', 'https://docs.docker.com/compose/networking/'],
    ['Docker Docs: User-defined bridge networks', 'https://docs.docker.com/network/bridge/'],
    ['example-voting-app repo', 'https://github.com/dockersamples/example-voting-app']
  ]
};
lessonCommands[15] = `git clone https://github.com/dockersamples/example-voting-app.git
cd example-voting-app
docker compose up -d
docker compose ps
docker compose exec vote getent hosts redis
docker compose exec vote getent hosts db
docker compose exec vote cat /etc/resolv.conf
docker compose exec worker getent hosts redis
docker compose exec worker getent hosts db`;


curriculum[16] = {
  concept: {
    paragraphs: [
      'Voting App có một luồng dữ liệu rõ ràng: bạn bấm **Cats** hoặc **Dogs** trên Vote UI (Python/Flask, publish ở port 8080). Vote UI nhận HTTP POST và **ghi ngay vào Redis** như một message trong list `votes`. HTTP response trả về cho browser rất nhanh — đây là một **fire-and-forget** điển hình: UI không chờ xử lý xong, chỉ chờ "đã nhận".',
      'Phía sau, **worker** (viết bằng .NET) đọc list `votes` trong Redis, cho mỗi vote nó mở connection tới PostgreSQL và UPSERT vào bảng `votes`. **Result UI** (Node.js, port 8081) kết nối PostgreSQL, subscribe thay đổi và đẩy kết quả qua WebSocket lên browser. Vì có **hai hệ thống** (Redis và Postgres) và **một worker trung gian**, kết quả hiển thị trên Result UI luôn **trễ hơn** thời điểm HTTP vote trả về.',
      'Đặc tính này rất quan trọng với QA: nếu bạn test "sau khi bấm vote, Result UI phải lên kết quả ngay", bạn đang test một thứ **hệ thống không hứa**. Nó chỉ hứa eventually. Khoảng trễ thường tính bằng mili-giây, nhưng nếu worker chậm hay Redis backlog, có thể lên vài giây. Hiểu đúng hợp đồng giúp bạn viết test đúng và báo bug có căn cứ.',
      'Công cụ quan sát then chốt là **log**. `docker compose logs -f vote redis worker db result` cho bạn xem song song dòng log của từng service theo thời gian. Mỗi dòng có prefix tên service, nên bạn dựng được timeline: HTTP POST vào `vote` → entry mới trong Redis → worker pick up → INSERT trong Postgres → Result UI update. Quan sát đúng thứ tự này là bằng chứng hệ thống đang hoạt động đúng.'
    ],
    terms: [
      ['Fire-and-forget', 'Mẫu trong đó bên gửi đẩy message và không chờ xử lý xong. Vote UI đẩy vào Redis rồi trả 200 ngay.'],
      ['Message queue', 'Hàng đợi message. Ở đây là Redis list `votes` giữ các phiếu chờ worker xử lý.'],
      ['Worker', 'Process nền tiêu thụ message từ queue và áp dụng vào store chính (Postgres).'],
      ['Eventual consistency', 'Kết quả sẽ đúng sau một khoảng thời gian, chứ không ngay lập tức.'],
      ['Log timeline', 'Chuỗi sự kiện dựng từ log nhiều service, dùng timestamp để sắp xếp.']
    ],
    notes: [
      { title: 'Prefix tên service trong log', body: 'Khi bạn chạy `docker compose logs -f vote redis worker`, mỗi dòng có prefix `vote-1 | ...`, `redis-1 | ...`. Dùng prefix này để lọc bằng grep hoặc để mắt theo từng service.' }
    ]
  },
  example: {
    title: 'Vote nhanh, Result chậm — không phải bug',
    story: [
      'Lan bấm Cats trên Vote UI. Cô mở F12, thấy HTTP POST trả về 200 trong 35ms. Nhưng Result UI mất gần nửa giây mới cập nhật. Lan tưởng Result UI chậm và định log bug.',
      'Kiểm tra log cho thấy: `vote` log "POST / 200" lúc 10:31:02.145. `redis` log "LPUSH votes" lúc 10:31:02.146. `worker` log "Processing vote for cats" lúc 10:31:02.312 — tức là worker poll Redis khoảng 150-200ms một lần. `db` log INSERT lúc 10:31:02.330. Result UI fetch update lúc 10:31:02.520.',
      'Không ai chậm cả. Cả hệ thống làm đúng vai: Vote UI trả nhanh vì chỉ ghi Redis, Worker poll Redis theo chu kỳ, DB nhận INSERT, Result UI nhận update qua socket. Khoảng 400ms end-to-end là bình thường với kiến trúc có queue trung gian. Nếu Lan muốn "instant update", kiến trúc phải khác (ví dụ Vote UI publish qua pub/sub và Result UI subscribe trực tiếp).'
    ],
    insight: 'Đo khoảng trễ trước khi gọi là bug. Hệ thống có queue luôn eventual — câu hỏi đúng là "trễ bao lâu được chấp nhận", không phải "sao chưa thấy ngay".'
  },
  experiment: {
    goal: 'Dựng timeline của một vote từ HTTP POST đến Result UI, dùng log của 4 service song song.',
    setup: 'Stack Voting App đang chạy (từ bài 15). Mở 2 tab Terminal và 2 tab browser (Vote UI http://localhost:8080 và Result UI http://localhost:8081).',
    steps: [
      { do: 'Tab Terminal 1: chạy `docker compose logs -f --timestamps vote redis worker db result`.', expect: 'Log stream chạy, mỗi dòng có timestamp ISO và prefix tên service.', why: 'Có timestamp mới dựng được timeline chính xác. Thiếu nó, bạn chỉ đoán thứ tự.' },
      { do: 'Trên Vote UI, bấm Cats một lần.', expect: 'Browser nhận response gần như tức thì. Trong log thấy dòng mới từ `vote` kiểu `POST / 200`.', why: 'Đánh dấu T0 — thời điểm vote được submit.' },
      { do: 'Trong log, tìm dòng tiếp theo từ `redis` (có thể là `LPUSH` nếu Redis log verbose, hoặc không log gì mặc định).', expect: 'Redis mặc định không log từng command; có thể bạn chỉ thấy dòng "Ready to accept connections" ban đầu.', why: 'Biết giới hạn công cụ: Redis không log mỗi câu lệnh. Để quan sát, dùng `docker compose exec redis redis-cli MONITOR` trong tab khác.' },
      { do: 'Tab Terminal 2: chạy `docker compose exec redis redis-cli LRANGE votes 0 -1` (nhanh, trước khi worker kịp pop).', expect: 'Có thể thấy JSON vote vừa submit, hoặc rỗng nếu worker đã pop.', why: 'Chứng minh Vote UI đã ghi vào Redis. Nếu không thấy, worker quá nhanh — bình thường.' },
      { do: 'Trong log worker, tìm dòng "Processing vote" hoặc tương tự sau T0.', expect: 'Thấy worker log pick up vote, kèm giá trị cats/dogs. Delta thường 50-300ms sau T0.', why: 'Đây là khoảng trễ queue — không phải lỗi, là đặc tính.' },
      { do: 'Trên Result UI, quan sát số phiếu Cats tăng thêm 1.', expect: 'Số tăng sau khi worker đã INSERT. Delta tổng thường dưới 1 giây.', why: 'Khép vòng: vote → Redis → worker → Postgres → Result UI.' }
    ],
    verify: 'Bạn liệt kê được 4 mốc thời gian (vote 200, worker process, kết quả hiển thị trên Result UI) và thấy chúng cách nhau vài trăm ms, không phải instant.',
    cleanup: 'Ctrl-C để thoát log stream. Giữ stack chạy cho bài 17.'
  },
  pitfalls: [
    { symptom: 'Bấm vote, Result UI không cập nhật, nhưng Vote UI vẫn trả 200.', cause: 'Worker có thể đang dừng, hoặc kết nối Postgres hỏng. Vote vẫn vào Redis nhưng không được consume.', fix: 'Kiểm tra `docker compose ps worker` và `docker compose logs worker`. Vào bài 17 để thấy rõ cơ chế này.' },
    { symptom: 'Log hiển thị lộn xộn, không rõ thứ tự.', cause: 'Chạy `docker compose logs` không có `--timestamps`. Các dòng từ nhiều service đan nhau.', fix: 'Luôn thêm `--timestamps` khi làm timeline. Dùng `--since=5m` để giới hạn khoảng thời gian.' },
    { symptom: '`redis-cli MONITOR` không thấy LPUSH dù bấm vote.', cause: 'Vote app đang connect vào một Redis khác (sai tên service, hoặc stack khác đang chạy song song).', fix: 'Dùng `docker compose exec vote getent hosts redis` xem container Redis nào thật sự được kết nối. Chỉ nên có một stack chạy cùng lúc trên dự án.' }
  ],
  selfCheck: {
    question: 'Người dùng phàn nàn "vote xong mà kết quả không lên". Bạn kiểm tra điều gì theo thứ tự, và vì sao thứ tự đó?',
    answer: [
      'Thứ tự: (1) Vote UI có trả 200 không? Nếu không, lỗi ở frontend hoặc Redis connection. (2) Redis có message mới trong list `votes` không? Dùng `redis-cli LRANGE votes 0 -1`. (3) Worker có đang chạy và log có "Processing" không? (4) Postgres có row mới không? Dùng `docker compose exec db psql -U postgres -c "SELECT * FROM votes"`. (5) Result UI có nhận update không?',
      'Thứ tự này đi theo luồng dữ liệu, nên mỗi bước khoanh vùng được một đoạn: trả 200 → Vote UI OK, có message → Redis OK, worker log → worker OK, row mới → DB OK. Tìm nơi luồng đứt là tìm được vùng lỗi.'
    ]
  },
  prediction: {
    prompt: 'Bạn bấm vote 10 lần rất nhanh. Vote UI có thể trả 10 cái 200 gần như tức thì. Bạn nghĩ sẽ thấy gì trên Result UI?',
    outcomes: [
      ['Worker chạy khoẻ', 'Số phiếu tăng gần như đồng thời, trễ vài trăm ms so với HTTP POST cuối.'],
      ['Worker chậm hoặc nghẽn', 'Số phiếu tăng dần dần theo nhịp worker pop Redis. HTTP đã trả 200 từ lâu, kết quả vẫn đang chạy.']
    ]
  },
  references: [
    ['example-voting-app architecture', 'https://github.com/dockersamples/example-voting-app#architecture'],
    ['Redis LPUSH / LRANGE', 'https://redis.io/commands/lpush/'],
    ['Docker Compose logs', 'https://docs.docker.com/reference/cli/docker/compose/logs/']
  ]
};
lessonCommands[16] = `docker compose logs -f --timestamps vote redis worker db result
docker compose exec redis redis-cli LRANGE votes 0 -1
docker compose exec redis redis-cli MONITOR
docker compose exec db psql -U postgres -c "SELECT * FROM votes;"`;


curriculum[17] = {
  concept: {
    paragraphs: [
      '**Worker** là nơi mô hình eventual consistency của Voting App hiện rõ nhất. Worker đọc list `votes` trong Redis, mỗi vote nó UPSERT vào Postgres. Nếu worker dừng, Vote UI **vẫn hoạt động**: HTTP POST vẫn trả 200, message vẫn vào Redis. Nhưng Postgres **không nhận được gì mới**, nên Result UI không cập nhật. Đây là **backlog** — hàng tồn trong queue.',
      'Khi bạn khởi động lại worker, nó mở lại connection tới Redis và bắt đầu pop message. Vì Redis giữ message trong list cho tới khi worker lấy, **không có message nào mất**. Worker lần lượt xử lý từ đầu list, Postgres dần dần nhận đủ phiếu. Result UI tự cập nhật qua pub/sub. Sau một khoảng thời gian, trạng thái "đúng" — đây chính là eventual consistency.',
      'Nguyên tắc này có mặt tốt và mặt xấu. **Mặt tốt**: hệ thống chống lỗi tạm thời. Worker crash hay deploy lại không mất phiếu. **Mặt xấu**: trong khoảng backlog, Result UI nói sai sự thật. Nếu business logic phụ thuộc "số liệu real-time", bạn cần cơ chế khác (synchronous write, hoặc hiển thị "đang đồng bộ"). Với bài học QA, điểm cốt lõi là **phân biệt "chưa đồng bộ" với "mất dữ liệu"** — hai triệu chứng nhìn giống nhau nhưng nguyên nhân rất khác.',
      'Thí nghiệm "dừng worker, vote nhiều lần, khởi động lại worker, xem backlog tiêu hoá" **chứng minh** tính eventual consistency. Nhưng nó **không chứng minh** hệ thống không bao giờ mất phiếu. Nếu Redis mất dữ liệu (ví dụ container bị `docker rm` khi chưa có volume), phiếu trong queue mất luôn. Nếu worker crash giữa chừng, có thể một phiếu bị xử lý hai lần (nếu không có idempotent key). QA giỏi biết thí nghiệm của mình chứng minh gì và không chứng minh gì.'
    ],
    terms: [
      ['Worker', 'Process nền tiêu thụ queue. Trong Voting App là service .NET đọc Redis và ghi Postgres.'],
      ['Backlog', 'Lượng message chờ xử lý trong queue tại một thời điểm.'],
      ['Eventual consistency', 'Trạng thái cuối cùng sẽ đúng, nhưng có khoảng trễ trung gian.'],
      ['Idempotent', 'Xử lý nhiều lần cùng một message không gây tác dụng phụ (ví dụ UPSERT thay vì INSERT).'],
      ['Durability', 'Khả năng không mất message qua restart. Cần cấu hình persistence của Redis hoặc volume.']
    ],
    warnings: [
      { title: 'Không nhầm "chậm" với "mất"', body: 'Khi Result UI không update, phản xạ sai là "mất phiếu". Phản xạ đúng: kiểm tra Redis queue, worker log, Postgres. Chưa đủ bằng chứng thì chưa gọi tên vấn đề.' }
    ]
  },
  example: {
    title: 'Dừng worker 2 phút, vote 20 lần, khởi động worker lại',
    story: [
      'Hoàng muốn chứng minh "worker chết không mất phiếu" cho đồng nghiệp. Anh chạy `docker compose stop worker`, bấm Cats 20 lần trên Vote UI. Mỗi lần HTTP vẫn trả 200. Trên Result UI, con số Cats đứng im.',
      'Hoàng `docker compose exec redis redis-cli LLEN votes` — thấy 20. Hai mươi phiếu đang nằm trong queue, không phải đã mất. Anh chạy `docker compose start worker`. Trong log worker, dòng "Processing vote" chạy liên tiếp. Trong 2-3 giây, Result UI nhảy từ con số cũ lên con số cũ + 20.',
      'Hoàng kết luận: "Worker dừng không gây mất dữ liệu, chỉ gây trễ." Đồng nghiệp hỏi: "Nếu `docker compose down -v` thì sao?" Hoàng nghĩ một lúc rồi thừa nhận: "Mất hết, vì volume Redis bị xoá." Đó là ranh giới quan trọng: eventual consistency chỉ có nghĩa khi queue tồn tại.'
    ],
    insight: 'Thí nghiệm đúng chứng minh được điều đúng đắn, nhưng chỉ trong phạm vi nó test. "Dừng worker không mất phiếu" khác với "hệ thống không bao giờ mất phiếu".'
  },
  experiment: {
    goal: 'Chứng kiến backlog tích tụ khi worker dừng, và được xử lý hết khi worker chạy lại. Đo khoảng trễ eventual.',
    setup: 'Stack Voting App đang chạy. Mở Vote UI (localhost:8080) và Result UI (localhost:8081). Ghi lại số phiếu Cats hiện tại.',
    steps: [
      { do: 'Chạy `docker compose stop worker`.', expect: 'Worker container chuyển sang trạng thái Stopped. Vote UI và Result UI vẫn mở.', why: 'Tạo điều kiện backlog: dừng tiêu thụ, giữ sản xuất.' },
      { do: 'Bấm Cats 10 lần trên Vote UI (có thể giữ Enter sau khi submit).', expect: 'Mỗi lần HTTP vẫn 200. Result UI không thay đổi.', why: 'Chứng minh Vote UI độc lập với worker. Ghi dữ liệu vào Redis không phụ thuộc worker.' },
      { do: 'Chạy `docker compose exec redis redis-cli LLEN votes`.', expect: 'Một số nguyên dương, thường là 10 (hoặc nhỏ hơn nếu có tổng hợp per-session). Nếu là 0, worker đã ngẫu nhiên kịp xử lý trước khi stop; làm lại nhanh hơn.', why: 'Đây là bằng chứng phiếu đang chờ trong queue, không mất.' },
      { do: 'Chạy `docker compose start worker` và lập tức `docker compose logs -f --tail=0 worker`.', expect: 'Log worker nổi lên loạt dòng "Processing vote". Trong vòng vài giây, queue được tiêu hoá.', why: 'Xác nhận worker tiếp tục từ chỗ dừng, không mất phiếu.' },
      { do: 'Quay lại Result UI, so số Cats mới với số ban đầu.', expect: 'Tăng đúng 10 (hoặc đúng số bạn đã bấm).', why: 'Khép vòng: queue → worker → DB → UI. Bằng chứng eventual consistency.' },
      { do: 'Chạy `docker compose exec redis redis-cli LLEN votes` lần nữa.', expect: 'Trả về 0.', why: 'Queue trống = worker đã xử lý hết backlog.' }
    ],
    verify: 'Bạn có ba mốc đo: số Cats trước, LLEN = N khi worker stopped, số Cats sau = trước + N.',
    cleanup: 'Giữ stack chạy. Nếu muốn reset dữ liệu: `docker compose down -v && docker compose up -d`.'
  },
  pitfalls: [
    { symptom: 'Sau khi start worker, log kẹt ở "Connecting to db...".', cause: 'Postgres chưa healthy hoặc không reachable. Worker retry nhưng không consume được Redis.', fix: 'Kiểm tra `docker compose ps db` và `docker compose logs db`. Nếu DB đang khởi tạo (first-run), chờ thêm. Vào bài 18 về healthcheck.' },
    { symptom: 'LLEN trả về 0 ngay cả khi worker đang stopped.', cause: 'Vote UI có thể đang connect vào Redis khác (sai config), hoặc vote đã bị in-memory cache ở Vote UI mà không ghi Redis.', fix: 'Kiểm tra log Vote UI: `docker compose logs --tail=20 vote`. Xác nhận connection string trong env của vote là `REDIS_HOST=redis` hoặc tương đương.' },
    { symptom: '`docker compose down -v` rồi up lại, tất cả phiếu cũ mất.', cause: '`-v` xoá volume. Redis không có persistence qua restart nếu không có volume mapping.', fix: 'Dùng `docker compose down` (không `-v`) để giữ volume. Hoặc chấp nhận mất dữ liệu nếu đó là môi trường dev.' }
  ],
  deepDive: [
    'Redis mặc định ghi append-only file (AOF) hoặc RDB snapshot để persistent, nhưng chỉ khi image Redis được cấu hình và có volume mount. Trong docker-compose.yml mặc định của Voting App, Redis thường chạy không volume — nghĩa là container crash hay restart thường không mất, nhưng `docker rm` sẽ mất. Đây là trade-off của demo stack: đơn giản nhưng không durable.',
    'Mô hình "producer nhanh, consumer chậm, queue đệm" rất phổ biến (RabbitMQ, Kafka, SQS). Kỹ năng bạn học ở đây — dừng consumer, đo backlog, khởi động lại — chuyển trực tiếp sang các hệ thống đó. Chỉ khác lệnh: thay `LLEN` bằng `rabbitmqctl list_queues` hoặc Kafka `consumer lag`.'
  ],
  selfCheck: {
    question: 'Bạn chạy test "stop worker, vote 10 lần, start worker, đếm". Kết quả: sau khi start, Result UI tăng đúng 10. Bạn kết luận "worker không bao giờ mất phiếu". Kết luận này có chính xác không?',
    answer: [
      'Không chính xác. Bạn chỉ chứng minh được: trong điều kiện này (stop/start bình thường, Redis không bị xoá, Postgres healthy), không có phiếu nào bị mất.',
      'Bạn chưa chứng minh được điều gì về: worker crash giữa chừng khi đang xử lý một message, Redis mất dữ liệu, Postgres reject INSERT vì schema mismatch, hai worker chạy song song gây race. Mỗi kịch bản cần một test riêng. "Không mất" là một tuyên bố rộng cần nhiều bằng chứng.'
    ]
  },
  prediction: {
    prompt: 'Bạn dừng cả `worker` và `db`, vote 5 lần, rồi `docker compose start db worker`. Kết quả cuối thế nào?',
    outcomes: [
      ['Redis volume còn, DB khởi động nhanh', 'Worker chờ DB healthy, sau đó xử lý hết 5 phiếu. Result UI tăng đúng 5. Trễ hơn kịch bản chỉ dừng worker.'],
      ['DB khởi động chậm hoặc có lỗi migration', 'Worker retry nhiều lần, log đầy "Cannot connect to db". Sau khi DB OK, worker vẫn pick up được 5 phiếu từ Redis.']
    ]
  },
  references: [
    ['Redis Persistence', 'https://redis.io/docs/management/persistence/'],
    ['example-voting-app worker code', 'https://github.com/dockersamples/example-voting-app/tree/main/worker'],
    ['Eventual consistency explained', 'https://en.wikipedia.org/wiki/Eventual_consistency']
  ]
};
lessonCommands[17] = `docker compose stop worker
docker compose exec redis redis-cli LLEN votes
docker compose start worker
docker compose logs -f --tail=0 worker
docker compose exec redis redis-cli LLEN votes`;


curriculum[18] = {
  concept: {
    paragraphs: [
      'Một container ở trạng thái **running** chỉ có nghĩa là process entrypoint của nó chưa thoát. Nó **không** có nghĩa là service bên trong đã sẵn sàng nhận request. Postgres cần vài giây để load catalog. Redis cần vài trăm ms. Một web server có thể đang chạy nhưng DB connection pool chưa warm. **Running ≠ ready ≠ healthy.**',
      '**Healthcheck** là cơ chế Docker cho bạn khai một lệnh được chạy định kỳ bên trong container để kiểm tra service. Nếu lệnh trả 0, container healthy. Nếu khác 0 liên tiếp đủ số lần cấu hình, Docker đánh dấu container là **unhealthy**. Kết hợp với `depends_on: condition: service_healthy` trong Compose, bạn chặn worker/app khởi động trước khi DB thực sự sẵn sàng.',
      'Các tham số quan trọng: `test` (lệnh kiểm tra), `interval` (bao lâu chạy một lần), `timeout` (lệnh phải xong trong bao lâu), `retries` (bao nhiêu lần fail liên tiếp mới unhealthy), `start_period` (thời gian ân hạn đầu để service kịp khởi động). Thiếu `start_period`, Postgres có thể bị đánh unhealthy chỉ vì chậm boot.',
      'Để xem chi tiết, dùng `docker inspect --format="{{json .State.Health}}" <container>`. Trường `State.Health.Status` cho biết starting/healthy/unhealthy. `State.Health.Log` chứa output 5 lần probe gần nhất, cả stdout lẫn exit code. Đây là bằng chứng để trả lời câu hỏi "vì sao DB mãi chưa healthy" mà không cần đoán.'
    ],
    terms: [
      ['Healthcheck', 'Lệnh Docker chạy định kỳ trong container để xác định service có hoạt động không.'],
      ['Health status', 'starting / healthy / unhealthy. Lưu trong `State.Health.Status`.'],
      ['start_period', 'Khoảng ân hạn ban đầu, lỗi trong giai đoạn này không tính vào retries.'],
      ['depends_on + service_healthy', 'Cấu hình Compose chờ service khác healthy trước khi khởi động.'],
      ['Readiness', 'Trạng thái service có thể phục vụ request. Running là điều kiện cần, không đủ.']
    ],
    notes: [
      { title: 'Healthcheck khác readiness probe trên Kubernetes', body: 'Kubernetes có liveness/readiness/startup probe riêng rẽ. Docker healthcheck chỉ có một kênh. Khi chuyển stack sang K8s, bạn thường tách thành ít nhất liveness + readiness.' }
    ]
  },
  example: {
    title: 'Worker kẹt vì DB "running nhưng chưa ready"',
    story: [
      'Thu khai `depends_on: db` cho worker trong compose. Chạy `docker compose up -d`. Worker bật nhanh hơn Postgres, gọi connection ngay, nhận `Connection refused`. Worker crash, restart, lại crash. Sau 30 giây thì Postgres xong và worker start được. Thu nghĩ "do worker chậm" và cộng retry logic vào code.',
      'Giải pháp đúng không nằm ở code worker. Vấn đề là `depends_on: db` chỉ chờ Postgres **container running**, không chờ Postgres **service ready**. Thu sửa thành `depends_on: db: condition: service_healthy` và thêm healthcheck cho Postgres: `pg_isready -U postgres`. Giờ worker chờ cho tới khi `pg_isready` trả 0 mới start — không còn vòng crash-restart.',
      'Để kiểm chứng, Thu chạy `docker inspect --format="{{.State.Health.Status}}" voting-app-db-1`. Khi mới up, status là `starting`. Khoảng 5-8 giây sau, chuyển `healthy`. Đúng lúc đó, worker container mới chuyển từ "chờ" sang "running".'
    ],
    insight: 'Healthcheck biến "running" mơ hồ thành "ready" có bằng chứng. Thiếu nó, bạn phải viết retry trong mọi service — phức tạp hơn và vẫn không chính xác.'
  },
  experiment: {
    goal: 'Thêm healthcheck cho Postgres, quan sát State.Health, cố ý phá healthcheck để thấy unhealthy xảy ra thế nào.',
    setup: 'Stack Voting App đang chạy. Mở `docker-compose.yml` để sửa healthcheck của service `db`.',
    steps: [
      { do: 'Chạy `docker compose ps` và chú ý cột STATUS. Nếu có `(healthy)` sau tên container `db`, healthcheck đang bật. Nếu không, thêm vào service `db` trong compose:  `healthcheck: {test: ["CMD-SHELL", "pg_isready -U postgres"], interval: 5s, timeout: 3s, retries: 5, start_period: 10s}`.', expect: 'Sau khi `docker compose up -d db`, chạy `docker compose ps` sẽ thấy `(health: starting)` rồi chuyển `(healthy)`.', why: 'Chứng kiến vòng đời status: starting → healthy.' },
      { do: 'Chạy `docker inspect --format="{{json .State.Health}}" $(docker compose ps -q db) | jq`.', expect: 'JSON gồm `Status`, `FailingStreak`, `Log` (mảng 5 lần probe gần nhất, mỗi lần có `Start`, `End`, `ExitCode`, `Output`).', why: 'Đây là nguồn bằng chứng khi healthcheck không đúng. Log cho biết probe fail ở đâu, output gì.' },
      { do: 'Sửa healthcheck sai: đổi lệnh thành `pg_isready -p 9999` (cổng sai). `docker compose up -d db`.', expect: 'Status chuyển sang `starting`, chờ `start_period` rồi bắt đầu đếm `FailingStreak`. Sau `retries` lần, status thành `unhealthy`.', why: 'Chủ động phá để thấy cơ chế. Khi gặp unhealthy thật, bạn đã biết nguyên nhân có thể là test sai, không chỉ service sai.' },
      { do: 'Chạy lại `docker inspect --format="{{json .State.Health.Log}}" $(docker compose ps -q db) | jq`.', expect: 'Mỗi entry có `ExitCode: 2` hoặc khác 0, `Output` chứa thông báo không connect được port 9999.', why: 'Đọc Log là kỹ năng troubleshooting cốt lõi: nó nói chính xác lệnh probe đã trả gì.' },
      { do: 'Khôi phục healthcheck đúng (`pg_isready -U postgres`), `docker compose up -d db` lại.', expect: 'Status quay lại `healthy` sau khoảng `start_period` + 1-2 interval.', why: 'Chứng minh bạn vừa gây lỗi vừa sửa được, theo cách có thể lặp lại.' },
      { do: 'Nếu worker chưa khai `depends_on.db.condition: service_healthy`, thử thêm vào. `docker compose down && docker compose up -d`.', expect: 'Worker chỉ start sau khi db healthy. Log worker không còn vòng "Connection refused → restart".', why: 'Xác nhận lợi ích thực tế: dependency theo health, không phải theo running.' }
    ],
    verify: 'Bạn đã xem được State.Health.Status qua ít nhất một chu kỳ starting → healthy, chủ động phá thành unhealthy, và đọc được State.Health.Log như bằng chứng.',
    cleanup: 'Đảm bảo khôi phục healthcheck đúng trong `docker-compose.yml`. Chạy `docker compose up -d` để stack ổn định lại.'
  },
  pitfalls: [
    { symptom: 'Container bật rất nhanh nhưng mất 30s mới healthy.', cause: 'Service bên trong thật sự cần thời gian khởi động (Postgres init, Java warm JIT).', fix: 'Tăng `start_period`. Nó không tính fail vào streak trong giai đoạn này, giúp status chuyển mượt từ starting → healthy không ghé qua unhealthy.' },
    { symptom: 'Status luôn là `starting`, không chuyển `healthy`.', cause: '`test` không thực sự chạy được trong container (thiếu lệnh), hoặc thoát non-zero luôn.', fix: 'Dùng dạng `["CMD-SHELL", "..."]` thay vì `["CMD", "..."]` nếu cần shell. Chạy thử trực tiếp: `docker compose exec db pg_isready -U postgres` và kiểm tra exit code: `echo $?`.' },
    { symptom: '`depends_on: service_healthy` nhưng app khác vẫn start trước DB.', cause: 'Dùng cú pháp depends_on ngắn gọn (`depends_on: [db]`) không hỗ trợ condition. Cần dạng dài.', fix: 'Viết `depends_on: {db: {condition: service_healthy}}`. Yêu cầu Compose file format v2.1+ hoặc Compose Spec hiện đại.' }
  ],
  deepDive: [
    'Healthcheck chạy **trong container**, nên lệnh phải có sẵn trong image. Nếu image alpine không có `curl`, `test: ["CMD", "curl", ...]` sẽ luôn fail. Lựa chọn: cài curl trong Dockerfile, dùng `wget` (Alpine có), hoặc viết healthcheck bằng `nc`/`sh` chỉ dùng tool có sẵn.',
    'Healthcheck phí tài nguyên: lệnh chạy định kỳ đời đời. Với interval 1s, một container đứng im suốt đêm chạy 86400 probe. Chọn interval hợp lý (5-30s cho dev, 10-60s cho prod). Đồng thời, probe không nên nặng (đừng SELECT * FROM big_table) — chỉ cần một ping nhẹ chứng minh service phản hồi.'
  ],
  selfCheck: {
    question: 'Container `db` hiện `(health: unhealthy)` sau 2 phút. Bạn có hai hướng điều tra: "service hỏng" và "healthcheck sai". Làm sao biết hướng nào?',
    answer: [
      'Đọc `State.Health.Log` trước. Nếu output probe chứa lỗi hợp lý từ service (`FATAL: database system is starting up` hay `connection refused on 5432`), service là vấn đề. Nếu output là `pg_isready: command not found` hay `nc: bad port`, healthcheck sai.',
      'Thêm bước xác thực: `docker compose exec db sh` rồi gõ lệnh probe thủ công. Nếu tay chạy OK mà healthcheck fail, chắc chắn config healthcheck sai (thường do dạng CMD vs CMD-SHELL). Nếu tay chạy cũng fail, service là vấn đề thật.'
    ]
  },
  prediction: {
    prompt: 'Bạn sửa healthcheck của Postgres thành `pg_isready -p 9999` (port sai) rồi `docker compose up -d db`. Điều gì xảy ra trong 1 phút đầu?',
    outcomes: [
      ['start_period = 10s, retries = 5, interval = 5s', 'Giây 0-10 status starting, probe fail không tính. Giây 10-30 FailingStreak tăng. Khoảng giây 35-40 chuyển unhealthy.'],
      ['Không có start_period', 'Fail tính ngay. Có thể chuyển unhealthy trong khoảng 20-25s.']
    ]
  },
  references: [
    ['Docker Docs: HEALTHCHECK', 'https://docs.docker.com/reference/dockerfile/#healthcheck'],
    ['Compose Spec: depends_on with condition', 'https://docs.docker.com/compose/compose-file/05-services/#depends_on'],
    ['pg_isready reference', 'https://www.postgresql.org/docs/current/app-pg-isready.html']
  ]
};
lessonCommands[18] = `docker compose ps
docker inspect --format="{{json .State.Health}}" $(docker compose ps -q db) | jq
docker compose exec db pg_isready -U postgres
docker compose exec db sh
docker compose up -d db`;


curriculum[19] = {
  concept: {
    paragraphs: [
      'Log là bằng chứng chính của mọi cuộc điều tra. Nhưng log nguyên bản là một dòng chảy không có cấu trúc — nếu bạn chỉ `docker compose logs` và lướt mắt, bạn sẽ bỏ sót hoặc nhớ sai. **Đọc log có chiến lược** là áp đặt cấu trúc lên dòng chảy đó: giới hạn thời gian, chọn service liên quan, sắp xếp theo timeline, và tách bạch **quan sát** với **suy luận**.',
      'Ba flag quan trọng của `docker compose logs`. `--since=10m` giới hạn 10 phút gần nhất — giúp bạn chỉ xem khoảng liên quan tới sự cố, không phải mọi thứ từ lúc stack lên. `--timestamps` thêm ISO timestamp vào mỗi dòng — bắt buộc khi cần dựng timeline giữa nhiều service. `-f` follow để xem log realtime; không dùng khi đã biết khoảng sự cố, vì nó khoá terminal.',
      'Danh sách service đi sau `logs` giới hạn tiếng ồn. `docker compose logs vote worker db` chỉ ba service này, không in Redis hay Result UI. Chọn service theo **giả thuyết**: bạn đang nghi ngờ worker đi qua DB → chọn worker và db. Chọn tất cả service chỉ khi bạn chưa biết vùng lỗi — và biết rằng mình sẽ phải lọc.',
      'Kỹ năng khó nhất: **tách quan sát khỏi suy luận**. Quan sát là "lúc 10:31:02, worker log Connection refused". Suy luận là "nên worker không thấy DB". Hai câu đều có vẻ đúng, nhưng suy luận có thể sai: có thể DB OK, chỉ là password sai. Khi viết báo cáo, luôn ghi quan sát trước, suy luận sau. Khi debug, đừng để suy luận sớm làm bạn bỏ qua quan sát ngược.'
    ],
    terms: [
      ['--since', 'Giới hạn log theo khoảng thời gian (`10m`, `1h`) hoặc timestamp (`2026-12-12T10:00:00`).'],
      ['--timestamps / -t', 'Thêm ISO timestamp vào mỗi dòng. Bắt buộc khi dựng timeline đa service.'],
      ['--tail=N', 'Chỉ lấy N dòng cuối. Hữu ích khi log quá dài và bạn chỉ cần phần gần nhất.'],
      ['Timeline', 'Danh sách sự kiện theo thứ tự thời gian, dựng từ log nhiều service.'],
      ['Observation vs inference', 'Quan sát là điều bạn thấy; suy luận là điều bạn giải thích. Trộn hai thứ là nguồn sai sót.']
    ],
    warnings: [
      { title: 'Timestamp container, không phải timestamp Mac', body: 'Timestamp Docker in ra là UTC của Engine (OrbStack VM), không phải local time của Mac. Khi so với thời điểm bạn bấm vote trên UI, nhớ offset. Tốt nhất là ghi lại giờ UTC khi bắt đầu thí nghiệm.' }
    ]
  },
  example: {
    title: 'Sự cố "Result UI không update" — timeline nói sự thật',
    story: [
      'Khách báo "từ 10:30 sáng, bấm vote không lên kết quả". Nhung bắt đầu điều tra. Thay vì mở log tất cả service từ đầu ngày, cô chạy `docker compose logs --since=30m --timestamps vote redis worker db result | less`.',
      'Trong khoảng 10:28-10:32, cô thấy: `vote` log `POST / 200` liên tục. `worker` log `Connected to redis` và sau đó im lặng hoàn toàn từ 10:29:15. `db` log `could not accept new connection: too many connections` lúc 10:29:12. `result` log nhiều dòng `pool exhausted` từ 10:29:14.',
      'Timeline: 10:29:12 DB báo quá tải → 10:29:14 Result UI pool exhausted → 10:29:15 worker im lặng. Suy luận ban đầu "worker chết" sai; worker vẫn chạy nhưng không ghi được DB. Root cause nằm ở DB connection limit. Fix thực là tăng `max_connections` hoặc giảm pool size của các client.',
      'Nếu Nhung chỉ xem log worker, cô sẽ thấy nó "im lặng" và đoán worker crash. Timeline đa service cho thấy DB mới là tâm điểm. Đây là lý do strategic logging quan trọng: chọn đủ service để không hiểu sai.'
    ],
    insight: 'Một log stream đơn lẻ dễ dẫn tới sai hướng. Timeline nhiều service cùng khoảng thời gian cho bạn một bức tranh toàn cảnh nơi nguyên nhân thường hiện ra rõ ràng.'
  },
  experiment: {
    goal: 'Dựng một timeline sự cố sử dụng `--since` + `--timestamps` qua nhiều service, phân biệt quan sát và suy luận.',
    setup: 'Stack Voting App đang chạy. Chuẩn bị một khoảng "sự cố" nhân tạo: vote vài lần, dừng worker 1 phút, vote thêm, bật worker lại.',
    steps: [
      { do: 'Ghi lại thời điểm hiện tại (giờ UTC): `date -u`.', expect: 'Một chuỗi dạng `Fri Dec 12 03:15:22 UTC 2026`.', why: 'Để sau so với timestamp trong log, không bị nhầm giờ local.' },
      { do: 'Bấm Cats 3 lần. Chờ 5 giây. `docker compose stop worker`. Chờ 20 giây. Bấm Cats 5 lần. Chờ 5 giây. `docker compose start worker`.', expect: 'Tạo một kịch bản có 2 đợt vote và một đoạn backlog.', why: 'Bạn sẽ dựng timeline trên chính kịch bản này.' },
      { do: 'Chạy `docker compose logs --since=5m --timestamps vote worker redis db result`.', expect: 'Output có nhiều dòng, mỗi dòng có timestamp ISO. Các service đan xen.', why: 'Lấy toàn bộ dữ liệu cho khoảng thí nghiệm.' },
      { do: 'Chạy `docker compose logs --since=5m --timestamps vote | grep "POST"`.', expect: 'Danh sách các request POST lên Vote UI với timestamp.', why: 'Lọc riêng sự kiện vote. Đây là quan sát: "có N POST tại thời điểm T".' },
      { do: 'Chạy `docker compose logs --since=5m --timestamps worker | tail -40`.', expect: 'Thấy khoảng lặng của worker khi stopped, rồi loạt "Processing" khi start lại.', why: 'Quan sát khác: worker có dòng log liên tục khi chạy, không có khi dừng.' },
      { do: 'Viết ra giấy (hoặc notes): 3-5 mốc timeline dạng `T+00s: 3 POST → vote`, `T+08s: worker stop`, `T+28s: 5 POST → vote`, `T+33s: worker start`, `T+34s: worker "Processing" x5`. Tách riêng cột "Quan sát" và cột "Suy luận".', expect: 'Một bảng có hai cột, suy luận chỉ xuất hiện khi có quan sát hậu thuẫn.', why: 'Luyện kỹ năng tách bạch. Trong báo cáo thật, bạn sẽ gửi phần này cho dev.' }
    ],
    verify: 'Bạn có một bảng timeline với ít nhất 5 mốc, mỗi mốc có timestamp, service, dòng log cụ thể, và tách khỏi phần suy luận.',
    cleanup: 'Stack trở về trạng thái bình thường vì worker đã start. Không cần dọn gì.'
  },
  pitfalls: [
    { symptom: 'Log quá dài, scroll không xem nổi.', cause: 'Không dùng `--since` hoặc `--tail`. Lấy log từ đầu stack.', fix: 'Luôn khoanh vùng: `--since=10m` hoặc `--since=2026-12-12T10:00:00`. Nếu cần toàn bộ, pipe ra file: `... > /tmp/incident.log`.' },
    { symptom: 'Timestamp trong log không khớp với giờ Mac.', cause: 'Docker log dùng UTC. Mac có thể là giờ địa phương.', fix: 'Luôn ghi thời điểm sự cố bằng `date -u` khi bắt đầu. So UTC với UTC.' },
    { symptom: 'Chỉ xem log một service rồi kết luận nguyên nhân.', cause: 'Thiếu ngữ cảnh. Một service im lặng có thể do nó chết, do upstream, hoặc do nó chủ động không log.', fix: 'Luôn mở log của ít nhất 2 service: service nghi vấn + service liền trước nó trong luồng dữ liệu.' }
  ],
  deepDive: [
    'Khi log quá nhiều, chuyển sang công cụ chuyên dụng. `jq` để parse JSON log, `awk` để lọc theo cột, `multitail` để xem song song. Trong môi trường production, log thường vào Loki/Elasticsearch — kỹ năng `--since` và `grep` ở đây là bước nhỏ của tư duy log-driven debug nói chung.',
    'Mỗi service nên log có cấu trúc (JSON hoặc dạng `level=INFO ts=... msg=...`) để dễ lọc. Voting App demo không làm điều này, nhưng khi bạn viết service của mình, hãy chọn một format nhất quán. Grep trên JSON vẫn được, nhưng parse bằng `jq` chính xác hơn `grep` rất nhiều.'
  ],
  selfCheck: {
    question: 'Bạn chạy `docker compose logs worker` và thấy không có dòng nào trong 2 phút qua. Bạn có thể kết luận gì?',
    answer: [
      'Chưa kết luận được. "Không có log" có ba khả năng ít nhất: (1) worker chết, (2) worker còn chạy nhưng không có việc (Redis queue trống), (3) worker chạy nhưng process đang kẹt ở một chỗ không log.',
      'Để phân biệt: `docker compose ps worker` xem running hay exited; `docker compose exec worker ps aux` xem process còn không; `docker compose exec redis redis-cli LLEN votes` xem queue có message không. Chỉ khi có đủ ba thông tin, bạn mới chọn đúng trong ba khả năng.'
    ]
  },
  references: [
    ['Docker Compose logs reference', 'https://docs.docker.com/reference/cli/docker/compose/logs/'],
    ['Google SRE book: Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/'],
    ['jq tutorial', 'https://jqlang.github.io/jq/tutorial/']
  ]
};
lessonCommands[19] = `date -u
docker compose logs --since=10m --timestamps vote worker redis db result
docker compose logs --since=10m --timestamps vote | grep "POST"
docker compose logs --since=10m --timestamps worker | tail -40
docker compose logs --since=10m --timestamps --tail=50 db`;


curriculum[20] = {
  concept: {
    paragraphs: [
      '`docker inspect` trả về một JSON lớn mô tả **trạng thái tĩnh** của container: image gốc, environment, volume mount, network config, healthcheck, labels, lệnh entrypoint, trạng thái chạy. Đây là nguồn sự thật cho câu hỏi "container được cấu hình như thế nào". Nhưng JSON mặc định dài vài trăm dòng. Vũ khí quan trọng là **`--format`** với Go template — trích đúng trường bạn cần.',
      '`docker compose exec <service> <command>` chạy lệnh **bên trong container đang chạy**, dùng chính namespace của nó. Đây là nguồn sự thật cho câu hỏi "ngay bây giờ, bên trong container thấy gì" — process nào đang chạy, file nào tồn tại, resolve DNS ra sao, env thực tế là gì. Exec cho bạn con mắt ở thời điểm hiện tại; inspect cho bạn config đã được áp dụng.',
      'Khác biệt quan trọng: **inspect chạy được khi container đã stop**, exec thì không. Container exited, bạn vẫn `docker inspect` xem config, xem exit code (`State.ExitCode`), xem thời điểm chết (`State.FinishedAt`). Nhưng không thể `exec` — vì không có process để nhảy vào. Đây là lý do khi điều tra container crash, bước đầu luôn là inspect, không phải exec.',
      'Một pattern lặp lại: inspect để **lập giả thuyết**, exec để **xác minh**. Ví dụ: `inspect` cho thấy env có `REDIS_HOST=redis-cache`. Giả thuyết: app đang cố nối "redis-cache" thay vì "redis". `exec` vào container, gõ `getent hosts redis-cache` → không resolve. Giả thuyết đúng. Không có bước exec, bạn chỉ có cấu hình, chưa có bằng chứng tại hiện trường.'
    ],
    terms: [
      ['docker inspect', 'Lệnh trả JSON mô tả tĩnh của container, image, network, volume.'],
      ['--format', 'Flag dùng Go template để trích một trường cụ thể từ JSON, tránh scroll cả nghìn dòng.'],
      ['docker compose exec', 'Chạy lệnh bên trong container đang chạy. Cần container ở trạng thái running.'],
      ['State.ExitCode', 'Mã thoát của process entrypoint. 0 = ok, 137 = killed bởi OOM/SIGKILL, 1-125 = app error.'],
      ['Config vs State', 'Config là thứ bạn khai (image, env, volume). State là trạng thái hiện tại (running, health, exit code).']
    ],
    notes: [
      { title: 'Go template cheatsheet', body: '`{{.State.Status}}` lấy field. `{{json .State}}` in object thành JSON (dùng với `jq` hoặc `less`). `{{range .Mounts}}{{.Source}} -> {{.Destination}}{{"\\n"}}{{end}}` lặp qua mảng. Luôn nhớ dấu `.` đầu.' }
    ]
  },
  example: {
    title: 'Worker exit 137 lúc nửa đêm — inspect giải mã trước exec',
    story: [
      'An đến sáng, thấy worker dừng. `docker compose ps` hiển thị STATUS `Exited (137) 3 hours ago`. Phản xạ đầu tiên muốn `docker compose exec worker sh` — nhưng container đã stop, lệnh fail với "container is not running".',
      'An chuyển sang `docker inspect --format="{{.State.ExitCode}} {{.State.FinishedAt}} {{.State.OOMKilled}}" $(docker compose ps -aq worker)`. Output: `137 2026-12-12T02:14:33Z true`. Ba điều: exit 137, chết lúc 2h14 UTC, do OOM.',
      'Từ ba dữ liệu này, An suy ra giả thuyết: worker tăng dần memory (có thể do connection leak), đụng limit, kernel OOM kill. An `docker compose start worker` rồi `docker compose stats worker` theo dõi memory theo thời gian. 15 phút sau, memory tăng 50MB trong khi throughput không đổi — giả thuyết leak được xác nhận. An báo dev với: exit code, timestamp, OOMKilled flag, và chart memory.',
      'Nếu An cố `exec` vào container stopped, cô mất 5 phút lạc đường. Inspect tốt hơn exec khi hiện trường đã khép lại.'
    ],
    insight: 'Khi container còn sống, exec cho bằng chứng tức thời. Khi container đã chết, chỉ còn inspect. Biết cái nào áp dụng khi nào tiết kiệm nửa cuộc điều tra.'
  },
  experiment: {
    goal: 'Dùng `--format` để trích trường cụ thể từ inspect, dùng exec để xác minh, và so sánh khi container running vs stopped.',
    setup: 'Stack Voting App đang chạy. Chuẩn bị sẵn `jq` (đã có trên macOS hoặc `brew install jq`).',
    steps: [
      { do: 'Chạy `docker inspect --format="{{.State.Status}} {{.State.StartedAt}}" $(docker compose ps -q vote)`.', expect: 'In ra một dòng dạng `running 2026-12-12T03:15:00.123Z`.', why: 'Minh hoạ format cơ bản: trích 2 trường, tránh JSON dài.' },
      { do: 'Chạy `docker inspect --format="{{range .Config.Env}}{{println .}}{{end}}" $(docker compose ps -q vote)`.', expect: 'Danh sách env variables mỗi dòng một biến.', why: 'Env là nơi hay chứa config gây lỗi (sai host, sai user). Biết cách in ra nhanh.' },
      { do: 'Chạy `docker inspect --format="{{range .Mounts}}{{.Source}} -> {{.Destination}} ({{.Type}}){{println}}{{end}}" $(docker compose ps -q db)`.', expect: 'Mỗi dòng một mount, thấy volume Postgres data được mount vào `/var/lib/postgresql/data`.', why: 'Biết DB data lưu ở đâu là bắt đầu backup và restore.' },
      { do: 'Chạy `docker compose exec db sh -c "env | grep POSTGRES"`.', expect: 'Thấy `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` (hoặc chỉ một số nếu Compose chỉ set). So với output `--format` ở bước 2.', why: 'Chứng minh env từ inspect = env thực trong container. Hai nguồn khớp = dữ liệu tin cậy.' },
      { do: 'Chạy `docker compose exec db ps auxf` (hoặc `ps aux` nếu alpine).', expect: 'Thấy process `postgres` cha và các worker con. Chỉ có khi container running.', why: 'exec cho bạn ps thật thời điểm hiện tại — thứ inspect không có.' },
      { do: 'Dừng tạm worker: `docker compose stop worker`. Thử `docker compose exec worker sh`.', expect: 'Lỗi: `service "worker" is not running`.', why: 'Chứng minh giới hạn exec. Container stopped = không exec được.' },
      { do: 'Chạy `docker inspect --format="{{.State.Status}} exit={{.State.ExitCode}} finished={{.State.FinishedAt}}" $(docker compose ps -aq worker)`.', expect: 'Dạng `exited exit=0 finished=2026-12-12T03:20:00Z` (exit 0 vì bạn chủ động stop, không phải crash).', why: 'Dù container stopped, inspect vẫn trả metadata. Đây là cách "khám tử thi" container.' },
      { do: 'Khôi phục: `docker compose start worker`.', expect: 'Worker chạy lại, log có dòng mới.', why: 'Trả stack về trạng thái bình thường cho bài 21.' }
    ],
    verify: 'Bạn in được trường cụ thể qua `--format`, exec vào container đang chạy, thấy exec fail với container stopped, và trích được ExitCode/FinishedAt từ container stopped qua inspect.',
    cleanup: 'Worker đã start lại. Không cần dọn.'
  },
  pitfalls: [
    { symptom: '`docker inspect --format="{{.Config.Env}}"` in ra `[REDIS_HOST=redis POSTGRES_USER=postgres]` dính nhau.', cause: 'Trường là mảng, không format qua `range` nên in dạng Go slice.', fix: 'Dùng `{{range .Config.Env}}{{println .}}{{end}}` để mỗi phần tử một dòng. Hoặc `{{json .Config.Env}}` để in JSON.' },
    { symptom: '`docker compose exec vote curl ...` báo `curl: not found`.', cause: 'Image vote mỏng, không có curl.', fix: 'Cài tạm trong container: `docker compose exec vote apk add --no-cache curl` (nếu alpine) hoặc dùng công cụ sẵn có (`wget`, `python -c`). Ghi nhớ: cài trong container exec chỉ tồn tại tới khi container restart.' },
    { symptom: '`docker inspect` trả `[]` (array rỗng).', cause: 'Container name hoặc ID sai, Docker không tìm thấy.', fix: 'Kiểm tra `docker compose ps -aq <service>` trả về ID. Dùng `$(...)` để nội suy đúng ID vào lệnh inspect.' }
  ],
  deepDive: [
    '`docker inspect` dùng được cho nhiều object: container, image, network, volume. Mỗi loại có schema riêng. `docker network inspect <name>` liệt kê mọi container trong network, kèm IP — hữu ích khi debug "ai đang ở network này". `docker volume inspect` cho biết mount path trên VM.',
    'Khi scripting, `--format` + `jq` là bộ đôi mạnh: `docker inspect <ct> | jq ".[0].State.Health.Log[-1].Output"` lấy output probe gần nhất. Trong CI, dùng trick này để fail job khi healthcheck lỗi, kèm thông điệp rõ ràng.'
  ],
  selfCheck: {
    question: 'Container `worker` ở trạng thái `Exited (1)`. Bạn muốn biết tại sao. Inspect hay exec? Và dùng trường nào trước?',
    answer: [
      'Inspect, vì exec không chạy được với container stopped. Trước tiên xem `.State.ExitCode` (1 = app error) và `.State.FinishedAt` để biết chính xác giờ chết.',
      'Sau đó xem log của container ở khoảng thời điểm chết: `docker compose logs --since=<finished-5m> --timestamps worker`. Nếu cần xem lại cấu hình gây lỗi, inspect `.Config.Env` và `.Config.Cmd`. Chỉ khi start lại được container, bạn mới exec vào để điều tra sâu hơn.'
    ]
  },
  prediction: {
    prompt: 'Bạn chạy `docker compose exec vote env` và thấy `REDIS_HOST=cache` nhưng trong `docker-compose.yml` bạn khai `REDIS_HOST=redis`. Nguyên nhân có thể là gì?',
    outcomes: [
      ['Bạn đã `docker compose up -d` sau khi sửa compose', 'Container đã dùng env mới. Nếu vẫn hiển thị `cache`, nghĩa là compose chưa được apply hoặc có file override (docker-compose.override.yml) ghi đè.'],
      ['Bạn chưa recreate container', 'Container đang chạy với env cũ. Env chỉ áp dụng khi container được tạo mới. `docker compose up -d --force-recreate vote` để apply.']
    ]
  },
  references: [
    ['Docker Docs: docker inspect', 'https://docs.docker.com/reference/cli/docker/inspect/'],
    ['Go template package', 'https://pkg.go.dev/text/template'],
    ['Docker Docs: docker compose exec', 'https://docs.docker.com/reference/cli/docker/compose/exec/']
  ]
};
lessonCommands[20] = `docker inspect --format="{{.State.Status}} {{.State.StartedAt}}" $(docker compose ps -q vote)
docker inspect --format="{{range .Config.Env}}{{println .}}{{end}}" $(docker compose ps -q vote)
docker inspect --format="{{range .Mounts}}{{.Source}} -> {{.Destination}} ({{.Type}}){{println}}{{end}}" $(docker compose ps -q db)
docker compose exec db sh -c "env | grep POSTGRES"
docker compose exec db ps aux
docker inspect --format="{{.State.Status}} exit={{.State.ExitCode}} finished={{.State.FinishedAt}}" $(docker compose ps -aq worker)`;


curriculum[21] = {
  concept: {
    paragraphs: [
      'Bài này là một **bài tập chủ động**: bạn chọn một trong ba kịch bản phá hỏng Voting App, tự điều tra, viết báo cáo có bằng chứng, rồi mới so với đáp án. Nếu bạn nhìn đáp án trước, bài này mất giá trị. Troubleshooting là kỹ năng chỉ hình thành qua luyện tập trực tiếp — đọc hướng dẫn không thay thế được việc tự bị lạc và tự tìm đường ra.',
      'Nguyên tắc **hypothesis-driven**: bạn không mò mẫm từng lệnh ngẫu nhiên. Bạn viết ra một giả thuyết cụ thể ("tôi nghi Redis không nhận connection vì sai tên service"), chọn một lệnh **chứng minh hoặc bác bỏ** giả thuyết đó (`exec vote getent hosts redis`), rồi ghi lại kết quả. Mỗi vòng, bạn hoặc confirm giả thuyết (đi sâu), hoặc reject (đổi giả thuyết). Không có giả thuyết, bạn chỉ đang gõ lệnh random — kiểu "may thì ra".',
      '**Phân chia vùng theo luồng dữ liệu** của Voting App: (1) Vote UI (Python, 8080); (2) Redis queue; (3) Worker (.NET); (4) PostgreSQL; (5) Result UI (Node.js, 8081). Một lỗi rõ ràng ở Result UI có thể có gốc ở bất kỳ vùng nào trước đó. Chiến thuật hiệu quả là **binary search**: xác nhận hoạt động OK tới giữa luồng, rồi chia tiếp. Nếu Redis có message mới nhưng DB không có row mới → vùng lỗi nằm giữa Redis và DB (tức worker).',
      'Khi hoàn thành, báo cáo của bạn phải có: **triệu chứng** (user thấy gì), **timeline** (mốc thời gian + bằng chứng cho mỗi mốc), **root cause** (lý do thực sự, không phải triệu chứng), **fix** (lệnh đã áp dụng + bằng chứng vấn đề hết), **prevention** (healthcheck/monitoring để lần sau phát hiện sớm). Đây là cấu trúc incident report tiêu chuẩn — kỹ năng bạn sẽ dùng mỗi khi có sự cố production.'
    ],
    terms: [
      ['Hypothesis-driven debugging', 'Phương pháp: viết giả thuyết rõ ràng → test có mục tiêu → xác nhận hoặc bác bỏ.'],
      ['Binary search', 'Chia đôi luồng dữ liệu, xác định nửa nào còn hoạt động, tiếp tục chia đôi nửa còn lại.'],
      ['Root cause', 'Nguyên nhân gốc của sự cố. Khác với triệu chứng (symptom) và nguyên nhân gần (proximate cause).'],
      ['Incident report', 'Báo cáo chuẩn: triệu chứng, timeline, root cause, fix, prevention.'],
      ['Evidence', 'Dòng log, output lệnh, inspect cụ thể. "Có vẻ như" không phải bằng chứng.']
    ],
    warnings: [
      { title: 'Không nhìn đáp án trước khi tự điều tra', body: 'Bài này được thiết kế để bạn vật lộn. Cứ kẹt 15-20 phút là bình thường. Chỉ xem đáp án khi đã viết ít nhất một báo cáo đầy đủ (dù sai). So sánh báo cáo của bạn với đáp án là nơi học thật sự xảy ra.' }
    ]
  },
  example: {
    title: 'Thanh gặp "Result UI toàn 0%" — hành trình hypothesis-driven',
    story: [
      'Thanh nhận Voting App từ đồng nghiệp đã bị cài sẵn một lỗi. Kết quả trên Result UI là 0% Cats, 0% Dogs, dù cô vote nhiều lần. Phản xạ đầu là mở Result UI code — nhưng Thanh dừng lại, viết giả thuyết đầu: "Vote không đến được DB".',
      'Cô test: `docker compose exec db psql -U postgres -c "SELECT COUNT(*) FROM votes;"` → 0. Confirm phần sau: DB trống. Giả thuyết tiếp: "Redis có message hay không?" `docker compose exec redis redis-cli LLEN votes` → 0. Hoặc Vote không ghi, hoặc worker đã pop hết.',
      'Giả thuyết hẹp hơn: "Vote UI có đang ghi Redis không?" Cô bấm vote lần nữa và ngay lập tức LLEN — vẫn 0. Xem log vote: `docker compose logs --tail=20 vote` → thấy exception `redis.exceptions.ConnectionError: Error -2 connecting to redis-cache:6379`.',
      'Root cause lộ ra: env của vote bị đổi thành `REDIS_HOST=redis-cache` (có người đã sửa) nhưng service name vẫn là `redis`. DNS không resolve, exception trong code bị swallow, HTTP vẫn trả 200. Fix: sửa env, `docker compose up -d --force-recreate vote`. Verify: vote lại, LLEN tăng, DB có row, Result UI lên đúng.',
      'Báo cáo của Thanh đi theo đúng 5 mục: triệu chứng (0% hiển thị), timeline (3 mốc có bằng chứng), root cause (sai env REDIS_HOST), fix (sửa compose + recreate), prevention (thêm healthcheck cho vote kiểm tra Redis connection, hoặc raise alert khi exception vote-to-redis).'
    ],
    insight: 'Hypothesis-driven không khó — nó chỉ bắt bạn chậm lại một nhịp, viết ra câu hỏi trước khi gõ lệnh. Đổi lại, bạn không bao giờ bị lạc hướng, và có báo cáo rõ ràng ở cuối.'
  },
  experiment: {
    goal: 'Tự chọn một trong 3 lab, điều tra có cấu trúc, viết báo cáo, so với đáp án đóng ở phần Deep dive.',
    setup: 'Stack Voting App trong trạng thái sạch (down -v rồi up -d). Chuẩn bị notebook/file để ghi giả thuyết + bằng chứng.',
    steps: [
      { do: 'Chọn một lab và áp dụng (không nhìn 3 lab còn lại). LAB A: Trong compose, đổi `REDIS_HOST` của service `vote` thành `redis-wrong`, `docker compose up -d --force-recreate vote`. LAB B: `docker compose stop worker`, giả vờ bạn không biết. LAB C: Trong compose, đổi port publish của Result UI từ `8081:80` thành `8181:80`, up lại; triệu chứng: user báo "localhost:8081 không mở được Result UI".', expect: 'Hệ thống bắt đầu biểu hiện lỗi tương ứng.', why: 'Bạn phải chủ động phá để điều tra. Nếu đã biết lab nào, cố quên và đi theo quy trình.' },
      { do: 'Viết ra trước khi gõ lệnh: triệu chứng user báo là gì, và giả thuyết đầu tiên.', expect: 'Một câu dạng "Triệu chứng: ... Giả thuyết: ... Test bằng: ...".', why: 'Bắt buộc có giả thuyết trước lệnh — đây là lõi hypothesis-driven.' },
      { do: 'Áp dụng binary search theo luồng Vote → Redis → Worker → DB → Result. Với mỗi điểm, chọn một lệnh kiểm chứng: Vote log, `LLEN votes`, worker log, `SELECT COUNT(*) FROM votes`, Result UI HTTP response.', expect: 'Một trong các bước sẽ cho kết quả "không như kỳ vọng" — đó là vùng chứa root cause.', why: 'Thu hẹp vùng tìm kiếm bằng bằng chứng, không bằng linh cảm.' },
      { do: 'Khi khoanh vùng xong, xác nhận root cause bằng ít nhất 2 nguồn bằng chứng độc lập (ví dụ: log + inspect).', expect: 'Hai bằng chứng cùng chỉ về một nguyên nhân.', why: 'Một bằng chứng có thể trùng hợp. Hai nguồn độc lập giảm rủi ro kết luận sai.' },
      { do: 'Áp dụng fix. Verify bằng cách lặp lại test ban đầu và quan sát triệu chứng biến mất.', expect: 'Vote lại được, Result UI update đúng, LLEN quay về 0 theo nhịp worker.', why: 'Fix chưa verify không phải fix. Luôn quay lại triệu chứng ban đầu.' },
      { do: 'Viết incident report đầy đủ 5 mục. Dành 10 phút cho bước này.', expect: 'Một file text/markdown có: triệu chứng, timeline (mốc + bằng chứng), root cause, fix (lệnh cụ thể), prevention (ít nhất 1 ý).', why: 'Đây là output có giá trị chuyển giao được. Dev khác đọc là hiểu, không cần hỏi lại bạn.' },
      { do: 'Mở phần Deep dive bên dưới, so với lab bạn chọn.', expect: 'Lời giải chi tiết + báo cáo mẫu.', why: 'So sánh để thấy chỗ bạn thiếu bước, nhảy giả thuyết, hoặc kết luận không có bằng chứng.' }
    ],
    verify: 'Bạn có một báo cáo incident 5 mục, triệu chứng đã biến mất sau fix, và biết chính xác khoảng nào trong điều tra bạn làm tốt, chỗ nào chưa.',
    cleanup: 'Khôi phục compose về bản gốc, `docker compose down -v && docker compose up -d` để stack sạch cho các dự án tiếp theo.'
  },
  pitfalls: [
    { symptom: 'Bạn gõ 20 lệnh trong 5 phút mà không viết gì ra.', cause: 'Bỏ bước viết giả thuyết. Đang mò.', fix: 'Dừng. Viết: "Triệu chứng là X. Nghi Y. Test bằng Z". Chỉ gõ Z. Ghi kết quả. Lặp lại.' },
    { symptom: 'Fix xong không verify lại triệu chứng ban đầu.', cause: 'Thấy một indicator tốt (LLEN = 0, worker log OK) và kết luận xong.', fix: 'Luôn quay lại kịch bản user gặp. Mở Vote UI, bấm vote, mở Result UI xem số có tăng. Hoàn thành khi user flow chạy end-to-end.' },
    { symptom: 'Báo cáo chỉ ghi "DNS lỗi, đã fix". Không có bằng chứng.', cause: 'Thiếu timestamp, thiếu lệnh cụ thể, thiếu output.', fix: 'Mỗi dòng trong timeline: thời gian (UTC), service, lệnh đã chạy, output chính. Người đọc không cần chạy lại cũng tin được.' }
  ],
  deepDive: [
    '**ĐÁP ÁN LAB A** (sai env REDIS_HOST): Giả thuyết đúng là "vote không connect được Redis". Bằng chứng: log vote có `ConnectionError`, `docker inspect --format="{{range .Config.Env}}{{println .}}{{end}}" $(docker compose ps -q vote)` cho thấy `REDIS_HOST=redis-wrong`, `docker compose exec vote getent hosts redis-wrong` không resolve. Fix: sửa compose về `REDIS_HOST=redis`, `docker compose up -d --force-recreate vote`. Verify: vote lại, LLEN tăng, DB có row. Prevention: healthcheck cho vote kiểm tra connection tới Redis khi khởi động, hoặc CI test resolve tên.',
    '**ĐÁP ÁN LAB B** (worker stopped): Giả thuyết đúng là "worker không consume queue". Bằng chứng: LLEN votes > 0 và tăng khi vote; `docker compose ps` cho thấy worker STATUS `exited`; log worker không có dòng mới. Fix: `docker compose start worker`; theo dõi log để confirm xử lý. Verify: LLEN giảm về 0, Result UI update. Prevention: `restart: unless-stopped` trong compose cho worker, cộng monitoring alert khi worker không có log quá N phút.',
    '**ĐÁP ÁN LAB C** (port Result UI sai): Giả thuyết đúng là "port publish không đúng với URL user dùng". Bằng chứng: `curl -I http://localhost:8081` fail; `docker compose ps result` cho thấy `0.0.0.0:8181->80/tcp`. Fix: sửa compose về `8081:80`, `docker compose up -d --force-recreate result`. Verify: `curl -I http://localhost:8081` trả 200. Prevention: tài liệu hóa cổng công khai, thêm smoke test CI gọi đúng URL tài liệu.',
    'Cả ba lab đều là các "fault" bạn sẽ gặp trong công việc thật, chỉ khác bối cảnh. Khi lên production, kịch bản phức tạp hơn (nhiều service, nhiều network, nhiều instance) nhưng phương pháp giữ nguyên: giả thuyết, bằng chứng, chia đôi, xác nhận hai nguồn, verify end-to-end, viết báo cáo.'
  ],
  selfCheck: {
    question: 'Bạn fix xong và Result UI đã update. Nhưng khi viết báo cáo, bạn chỉ có 2 dòng: "Lỗi env. Fix env." Có đủ không? Thiếu gì?',
    answer: [
      'Không đủ. Thiếu: triệu chứng user thấy (không phải "lỗi env" — user không hiểu từ này); timeline có thời điểm và bằng chứng; lệnh fix cụ thể (ai đọc cũng áp dụng được); verify (bằng chứng triệu chứng đã biến mất); prevention (ngăn lần sau).',
      'Báo cáo tốt trả lời được 3 câu: "Chuyện gì đã xảy ra?", "Vì sao xảy ra?", "Làm sao để không xảy ra nữa?". Bản 2 dòng không trả lời câu nào trong ba câu đó một cách đầy đủ.'
    ]
  },
  prediction: {
    prompt: 'Bạn chọn LAB A (sai REDIS_HOST) nhưng chưa biết đáp án. Sau khi bấm vote và thấy Result UI không update, bạn chọn lệnh đầu tiên nào?',
    outcomes: [
      ['`docker compose logs --tail=20 vote`', 'Tốt. Log vote rất có thể chứa exception, dẫn thẳng tới DNS/Redis. Giả thuyết hẹp nhanh.'],
      ['`docker compose exec db psql -U postgres -c "SELECT COUNT(*) FROM votes"`', 'Cũng tốt, nhưng xa gốc hơn. DB = 0 chỉ xác nhận "vote không tới DB", chưa chỉ ra ở đâu. Cần thêm bước thu hẹp.']
    ]
  },
  references: [
    ['Google SRE: Effective troubleshooting', 'https://sre.google/sre-book/effective-troubleshooting/'],
    ['Postmortem template (Google)', 'https://sre.google/sre-book/example-postmortem/'],
    ['example-voting-app', 'https://github.com/dockersamples/example-voting-app']
  ]
};
lessonCommands[21] = `# Chọn một lab và áp dụng trước khi điều tra:
# LAB A: sửa REDIS_HOST=redis-wrong trong compose, up -d --force-recreate vote
# LAB B: docker compose stop worker
# LAB C: sửa port Result UI thành 8181:80 trong compose, up -d --force-recreate result

# Công cụ điều tra:
docker compose ps
docker compose logs --since=10m --timestamps vote worker redis db result
docker compose exec redis redis-cli LLEN votes
docker compose exec db psql -U postgres -c "SELECT COUNT(*) FROM votes;"
docker inspect --format="{{range .Config.Env}}{{println .}}{{end}}" $(docker compose ps -q vote)
docker compose exec vote getent hosts redis
curl -I http://localhost:8081`;
curriculum[22] = {
  concept: {
    paragraphs: [
      'Từ chương này trở đi bạn không còn chơi với demo app nữa. Bạn sẽ dựng **full-stack-fastapi-template** — một stack sản phẩm thật do đội FastAPI duy trì: frontend React, backend FastAPI, database PostgreSQL, migration bằng Alembic, reverse proxy Traefik và một worker pre-start. Mục tiêu bài này không phải chạy cho đẹp, mà là **vẽ dependency map** để biết QA cần quan sát ở đâu khi có sự cố.',
      'Một stack dài hạn luôn có ba lớp phân biệt rõ: lớp **network/proxy** nhận request từ bên ngoài, lớp **application** xử lý nghiệp vụ, và lớp **stateful** (DB, cache, queue) lưu dữ liệu. Giữa các lớp có service "bắc cầu" — ví dụ prestart container chạy migration xong rồi tự thoát. Khi debug, bạn phải biết request đi theo thứ tự nào và dừng lại ở service nào — không biết thì chỉ còn cách `docker compose logs` toàn bộ rồi đọc mò.',
      'Trước khi làm gì khác, bạn phải **stop stack cũ trên port 8080**. Chương 3 dùng port 8080 cho Voting App, chương 4 cần port đó cho Traefik dashboard hoặc frontend. Lệnh `lsof -i :8080` nói cho bạn biết tiến trình nào đang giữ port — thường là một project Compose cũ bạn quên tắt. Đừng `docker stop` theo tên container; `docker compose -p <tên project> down` là cách sạch hơn vì nó gỡ cả network và container dependency.',
      'QA cần quan sát ba điểm chính của stack FastAPI này: (1) **healthcheck của backend** — endpoint `/api/v1/utils/health-check/` trả 200 khi API sẵn sàng; (2) **log của prestart container** — nếu migration lỗi, backend sẽ không bao giờ healthy; (3) **log của frontend** khi build Vite — lỗi env var (ví dụ `VITE_API_URL` sai) không làm container crash mà chỉ làm UI gọi API sai URL, rất khó bắt. Biết ba điểm này bạn đã có 80% khả năng chẩn đoán stack.'
    ],
    terms: [
      ['Dependency map', 'Sơ đồ các service và hướng phụ thuộc. Vẽ tay cũng được, miễn là đủ để lần lỗi.'],
      ['Prestart', 'Container chạy trước backend, làm nhiệm vụ migration/seed rồi exit 0. Nếu nó fail, cả stack không ready.'],
      ['Traefik', 'Reverse proxy dynamic. Đọc label của container để tự route — không cần sửa config khi thêm service.'],
      ['Stateful service', 'Service có dữ liệu lâu dài (PostgreSQL, Redis). Khác với stateless, không thể restart tuỳ tiện.'],
      ['Observation point', 'Vị trí QA gắn log/healthcheck/metric để phát hiện lỗi sớm.']
    ],
    notes: [
      { title: 'Vì sao template này chứ không phải code công ty', body: 'Template công khai có schema ổn định, docs đầy đủ, và cộng đồng đã va chạm hầu hết lỗi. Bạn học quy trình QA stack phức tạp mà không bị phân tâm bởi nghiệp vụ nội bộ.' }
    ]
  },
  example: {
    title: 'Vì sao backend Running nhưng UI báo 500?',
    story: [
      'Nam clone template, chạy `docker compose up -d`, thấy `docker ps` có đủ 6 container ở trạng thái Up. Nam mở UI, đăng nhập — màn hình báo "Internal Server Error". Nam mặc định "backend chết", restart backend 3 lần, vẫn vậy.',
      'Nam mở `docker compose logs prestart` và thấy dòng cuối: `alembic.util.exc.CommandError: Can\'t locate revision identified by \'abc123\'`. Prestart đã fail ngay lần đầu, exit code 1. Backend container khởi động nhưng DB schema không có bảng `user`, nên mọi query đều 500.',
      'Bài học: `docker ps` chỉ cho biết container có process không, không cho biết logic khởi tạo đã xong chưa. Một stack có prestart luôn phải kiểm tra prestart trước khi kết luận gì về backend. Dependency map giúp bạn nhớ ra: prestart → backend → frontend, lỗi lan theo chuỗi.'
    ],
    insight: 'Trong stack có nhiều service, log của service "im lặng" (prestart exit nhanh, migration container, init job) thường chứa nguyên nhân sự cố mà backend log không bao giờ nhắc tới.'
  },
  experiment: {
    goal: 'Clone template FastAPI, dựng stack, và vẽ dependency map bằng chính dữ liệu Compose trả về.',
    setup: 'Terminal ở thư mục làm việc. Chưa clone gì. Chắc chắn không có stack nào đang chiếm port 8080.',
    steps: [
      { do: 'Chạy `lsof -i :8080` và `docker ps --filter publish=8080`.', expect: 'Nếu có stack cũ, bạn thấy container đang publish port. Dùng `docker compose -p <tên> down` để tắt. Nếu output rỗng, port sẵn sàng.', why: 'Port conflict là lỗi số một khi chuyển giữa các chương. Dọn trước, khỏi debug sau.' },
      { do: 'Chạy `git clone https://github.com/fastapi/full-stack-fastapi-template.git && cd full-stack-fastapi-template`.', expect: 'Thư mục mới xuất hiện với `docker-compose.yml`, `backend/`, `frontend/`, `.env.example`.', why: 'Lấy code gốc. Đừng sửa gì — đọc trước, sửa sau.' },
      { do: 'Chạy `cp .env.example .env` rồi mở `.env` xem 10 dòng đầu.', expect: 'File mẫu chứa `PROJECT_NAME`, `POSTGRES_PASSWORD`, `FIRST_SUPERUSER`. Giá trị mặc định là placeholder.', why: 'Bài 23 sẽ đi sâu phần này. Hôm nay chỉ cần biết template cần .env để chạy.' },
      { do: 'Chạy `docker compose config --services`.', expect: 'In ra danh sách service: `db`, `prestart`, `backend`, `frontend`, `proxy`, `adminer` (tuỳ phiên bản).', why: 'Đây là nguồn chính xác về các service, không cần đoán từ yaml.' },
      { do: 'Chạy `docker compose up -d --wait`.', expect: 'Docker pull/build các image, khởi động theo đúng thứ tự depends_on. Cờ `--wait` giữ terminal cho tới khi tất cả service có healthcheck chuyển sang healthy.', why: 'Dùng `--wait` để không đi tiếp khi chưa ready. Đây là thói quen cần tập ngay từ bài đầu chương 4.' },
      { do: 'Chạy `docker compose ps` và vẽ nháp sơ đồ: ai depends_on ai, ai publish port.', expect: 'Thấy prestart đã Exited (0), backend/frontend/db/proxy Up và healthy.', why: 'Prestart exit là đúng — nó là job chạy một lần. Đừng nhầm Exited với fail.' }
    ],
    verify: 'Bạn có một sơ đồ 1 trang: proxy → frontend & backend → db, prestart chạy trước backend. Bạn chỉ ra được 3 chỗ sẽ quan sát khi có lỗi: log prestart, health-check backend, log Vite build frontend.',
    cleanup: 'Giữ stack chạy để bài 23 dùng tiếp. Nếu cần nghỉ, chạy `docker compose stop` để tạm dừng mà không mất volume.'
  },
  pitfalls: [
    { symptom: '`docker compose up` báo `port is already allocated`.', cause: 'Stack cũ ở chương trước vẫn còn, hoặc một tool khác (ví dụ local nginx) đang giữ port.', fix: '`lsof -i :8080` để tìm PID, hoặc `docker compose -p <project cũ> down` để gỡ nguyên cả stack.' },
    { symptom: 'Tất cả service Up nhưng mở `http://localhost:8080` báo 502 Bad Gateway.', cause: 'Traefik proxy đã sẵn sàng nhưng backend/frontend chưa healthy. Traefik vẫn route request, nhận timeout, trả 502.', fix: 'Chờ thêm, hoặc dùng `docker compose up --wait`. Nếu quá 2 phút vẫn 502, kiểm tra `docker compose logs backend` xem có crash loop không.' },
    { symptom: 'Prestart báo `Exited (1)` thay vì `Exited (0)`.', cause: 'Migration fail, thường do DB chưa ready khi prestart chạy, hoặc có revision thiếu.', fix: '`docker compose logs prestart` đọc nguyên văn lỗi. Đừng restart cả stack, chỉ `docker compose up -d prestart` lại sau khi fix.' }
  ],
  deepDive: [
    'Template này dùng pattern **init container** (mượn từ Kubernetes): prestart không phải là một service "luôn chạy" mà là một job chạy một lần, xong thì exit 0. Compose không có khái niệm init container chính thức, nhưng thiết kế `restart: "no"` + `depends_on: service_completed_successfully` ở backend đạt hiệu quả tương tự.',
    'Traefik khác nginx ở chỗ nó đọc label của container tại runtime để sinh route, nên khi bạn thêm service mới không cần sửa nginx.conf. Đổi lại, debug Traefik khó hơn: bạn phải đọc `docker compose exec proxy traefik version` và dashboard của Traefik để thấy route nào đang active.'
  ],
  selfCheck: {
    question: '`docker ps` hiện backend Up nhưng UI báo 500 ở mọi API call. Bạn kiểm tra theo thứ tự nào?',
    answer: [
      'Thứ tự: (1) `docker compose ps` để thấy prestart có Exited (0) hay (1); (2) nếu prestart fail, `docker compose logs prestart` đọc migration error; (3) nếu prestart OK, `curl http://localhost:8000/api/v1/utils/health-check/` để tách frontend khỏi backend; (4) nếu health-check OK, lỗi nằm ở gọi API cụ thể — `docker compose logs backend` lọc theo timestamp của lần UI báo lỗi.',
      'Nguyên tắc: đi từ service "im lặng nhất" ra ngoài. Prestart im lặng nhất vì đã exit, nhưng chứa thông tin quan trọng nhất về trạng thái schema.'
    ]
  },
  references: [
    ['full-stack-fastapi-template', 'https://github.com/fastapi/full-stack-fastapi-template'],
    ['Docker Compose: depends_on with condition', 'https://docs.docker.com/compose/compose-file/05-services/#depends_on'],
    ['Traefik Docker provider', 'https://doc.traefik.io/traefik/providers/docker/']
  ]
};
lessonCommands[22] = `lsof -i :8080 || true
docker ps --filter publish=8080
git clone https://github.com/fastapi/full-stack-fastapi-template.git
cd full-stack-fastapi-template
cp .env.example .env
docker compose config --services
docker compose up -d --wait
docker compose ps`;


curriculum[23] = {
  concept: {
    paragraphs: [
      'Có hai loại biến môi trường mà người mới thường nhầm thành một. Loại thứ nhất là **biến dùng để substitute trong file Compose**: bạn viết `${POSTGRES_PASSWORD}` trong `docker-compose.yml`, Compose đọc file `.env` cùng thư mục và thay thế chuỗi trước khi parse yaml. Loại thứ hai là **biến đưa vào bên trong container** qua `environment:` hoặc `env_file:`. Hai loại này độc lập — bạn có thể substitute mà không truyền vào container, hoặc ngược lại.',
      'File `.env` ở thư mục Compose là **convention mặc định**, không phải tên bắt buộc. Nếu bạn đặt tên khác (ví dụ `.env.test`), phải gọi `docker compose --env-file .env.test up`. Nhầm lẫn này khiến nhiều team "override thành công" trên máy mình nhưng CI lại dùng default — rồi đổ lỗi "chạy máy mình thì OK".',
      'Secret (mật khẩu DB, API key) **không bao giờ commit** vào git. Nguyên tắc tối thiểu: `.env` nằm trong `.gitignore`, chỉ commit `.env.example` chứa placeholder. Trong CI, dùng secret store của nền tảng (GitHub Actions Secrets, Vault, AWS Secrets Manager) — không bao giờ hardcode trong yaml workflow. Khi debug mà cần dán giá trị, hãy chắc chắn terminal và screenshot không chụp trúng.',
      'Riêng cho lab, chúng ta dùng **fake value không nhạy cảm**. Password `changethis` là ký hiệu "placeholder — chưa production-ready". `FIRST_SUPERUSER=admin@example.com` chỉ dùng để test login lần đầu. Khi QA viết test, bạn nên tạo user test riêng với email format `qa-<timestamp>@test.local` để không đụng dữ liệu chung — đây là nguyên tắc dữ liệu test bạn sẽ thấy lại ở bài 24.'
    ],
    terms: [
      ['Variable substitution', 'Compose thay `${VAR}` trong yaml bằng giá trị từ shell env hoặc file .env trước khi parse.'],
      ['Container env', 'Biến truyền vào process bên trong container qua `environment:` hoặc `env_file:`.'],
      ['.env default', 'File mặc định Compose tự đọc, cùng thư mục với docker-compose.yml.'],
      ['Secret store', 'Dịch vụ lưu secret ngoài repo: GitHub Actions Secrets, Vault, AWS Secrets Manager.'],
      ['Placeholder value', 'Giá trị fake trong `.env.example`, đủ để chạy local nhưng không có ý nghĩa production.']
    ],
    warnings: [
      { title: 'Đừng commit .env', body: 'Dù bạn nghĩ "giá trị trong đó chỉ là local", lịch sử git lưu vĩnh viễn. Một commit lộ `POSTGRES_PASSWORD=real-prod-pass` phải rotate ngay, không chỉ xoá file.' }
    ]
  },
  example: {
    title: 'Vì sao đổi password trong .env mà DB vẫn nhận password cũ?',
    story: [
      'Linh đổi `POSTGRES_PASSWORD=newpass` trong `.env`, chạy `docker compose up -d`, thấy backend báo auth error. Cô nghĩ "chắc Compose chưa load lại env".',
      'Thật ra Compose đã load đúng: backend nhận được `POSTGRES_PASSWORD=newpass`. Nhưng container `db` lưu password **khi khởi tạo volume** — lần đầu `docker compose up`, PostgreSQL đọc `POSTGRES_PASSWORD` và set vào database cluster trong volume. Những lần `up` sau, nếu volume đã tồn tại, biến này bị bỏ qua.',
      'Backend gửi password mới, DB yêu cầu password cũ (lưu trong volume), auth fail. Fix: `docker compose down -v` (xoá cả volume) rồi `up` lại — DB sẽ init với password mới. Trong production đây không phải lựa chọn; phải `ALTER USER` trong SQL.'
    ],
    insight: 'Biến env chạy mới mỗi lần container start. Dữ liệu trong volume thì persist. Xung đột giữa hai nguồn này là nguồn lỗi "sửa config không có tác dụng" phổ biến.'
  },
  experiment: {
    goal: 'Phân biệt substitution vs container env, và xác nhận giá trị thực tế bên trong container trùng với .env.',
    setup: 'Vẫn ở thư mục `full-stack-fastapi-template` từ bài 22, stack đang chạy.',
    steps: [
      { do: 'Chạy `docker compose config | head -40`.', expect: 'Yaml đã resolve xong hiện trên terminal. Các `${...}` đã được thay bằng giá trị thực.', why: '`config` là lệnh "xem Compose hiểu file của bạn ra sao" — cách duy nhất chắc chắn biến substitution đã hoạt động.' },
      { do: 'Sửa `.env` đổi `PROJECT_NAME="Full Stack FastAPI Project"` thành `PROJECT_NAME="QA Lab Stack"`. Chạy `docker compose config | grep -i project_name`.', expect: 'Thấy giá trị mới xuất hiện trong config resolved.', why: 'Chứng minh file `.env` tác động tới Compose mà chưa cần restart container.' },
      { do: 'Chạy `docker compose exec backend env | grep -E "PROJECT_NAME|POSTGRES"`.', expect: 'In ra giá trị env bên trong container backend. `PROJECT_NAME` có thể vẫn là giá trị cũ vì container chưa restart.', why: 'Đây là bằng chứng substitution khác container env. Sửa `.env` không đổi env của container đang chạy.' },
      { do: 'Chạy `docker compose up -d backend` (không có `--force-recreate`).', expect: 'Compose nhận ra config thay đổi, recreate container backend.', why: '`up` so sánh config hiện tại với config đã apply. Khi khác, nó recreate — đó là cách Compose "apply" env mới.' },
      { do: 'Lặp lại `docker compose exec backend env | grep PROJECT_NAME`.', expect: 'Giá trị mới `QA Lab Stack` hiện trong env container.', why: 'Xác nhận vòng đời đầy đủ: sửa .env → config resolved đổi → recreate container → env mới đi vào process.' }
    ],
    verify: 'Bạn chỉ ra được trên cùng một thay đổi `.env`, `docker compose config` phản ánh ngay nhưng `docker compose exec env` chỉ phản ánh sau khi recreate.',
    cleanup: 'Đổi `PROJECT_NAME` lại giá trị cũ nếu muốn giữ nguyên trạng cho bài 24. Không cần `down -v` vì chưa đụng volume.'
  },
  pitfalls: [
    { symptom: 'Sửa `.env` xong `docker compose restart` nhưng biến mới không vào container.', cause: '`restart` chỉ dừng và bật lại container với cấu hình cũ. Nó không re-render env từ file.', fix: 'Dùng `docker compose up -d <service>` — Compose sẽ recreate khi phát hiện config thay đổi.' },
    { symptom: 'Chạy `docker compose --env-file .env.test up` nhưng Compose vẫn load `.env`.', cause: 'Vị trí flag sai: `--env-file` phải đứng trước subcommand `up`, không phải sau.', fix: 'Đúng cú pháp: `docker compose --env-file .env.test up -d`. Dùng `docker compose config` để xác minh file nào thực sự được load.' },
    { symptom: 'Secret như `OPENAI_API_KEY` bị in trong log CI public.', cause: 'Biến được echo hoặc một lệnh `env` được log lại. GitHub Actions có mask secret nhưng chỉ cho giá trị đã đăng ký; output từ `env` vẫn hiện nếu không đi qua `::add-mask::`.', fix: 'Không bao giờ `echo` hay `env` các biến chứa secret. Nếu phải debug, dùng workflow debug mode có kiểm soát, hoặc một ENV riêng non-secret.' }
  ],
  selfCheck: {
    question: 'Bạn đổi `POSTGRES_PASSWORD` trong .env. Những action nào cần thiết để cả backend và DB đều hiểu password mới?',
    answer: [
      'Backend: `docker compose up -d backend` để recreate với env mới. Chỉ `restart` không đủ.',
      "DB: phức tạp hơn. Nếu volume đã init, biến POSTGRES_PASSWORD không có tác dụng ở lần start sau. Hai cách: (a) `docker compose down -v` rồi `up -d` — xoá dữ liệu, chấp nhận được trong lab; (b) `docker compose exec db psql -U postgres -c \"ALTER USER postgres PASSWORD 'newpass';\"` — giữ dữ liệu, cách của production."
    ]
  },
  references: [
    ['Docker Compose: Environment variables', 'https://docs.docker.com/compose/environment-variables/'],
    ['GitHub Actions: Using secrets', 'https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions'],
    ['The Twelve-Factor App: Config', 'https://12factor.net/config']
  ]
};
lessonCommands[23] = `docker compose config | head -40
docker compose config | grep -i project_name
docker compose exec backend env | grep -E "PROJECT_NAME|POSTGRES"
docker compose up -d backend
docker compose exec backend env | grep PROJECT_NAME`;


curriculum[24] = {
  concept: {
    paragraphs: [
      'Schema của database có **version**. Alembic (migration tool chuẩn cho SQLAlchemy) lưu bảng `alembic_version` trong DB, chứa đúng một dòng — revision hiện tại. Mã nguồn repo chứa thư mục `alembic/versions/` với nhiều file, mỗi file là một bước migration. **`alembic current`** cho biết DB đang ở revision nào, **`alembic heads`** cho biết repo có bao nhiêu nhánh migration chưa merge. Khi `current` ≠ `heads`, nghĩa là có migration chưa apply.',
      'Prestart container trong template FastAPI chạy script `app/backend_pre_start.py` + `alembic upgrade head`. Nó là **điểm sinh ra dữ liệu ban đầu**: tạo superuser từ `FIRST_SUPERUSER`, seed role mặc định. Khi QA viết test, bạn muốn tránh phụ thuộc vào dữ liệu seed này — vì nó dễ bị thay đổi giữa các phiên bản template. Nguyên tắc: test tự tạo fixture của nó, test tự xoá fixture khi xong.',
      'Reproducible test data đòi hỏi mỗi test tạo dữ liệu với **identifier duy nhất**. Dùng timestamp + random suffix: `qa-20261212-153045-a3f2@test.local`. Không đặt tên "test1", "test2" — hai run song song sẽ xung đột. Không đặt "test@example.com" cố định — một lần test fail để lại dữ liệu, lần sau test tạo lại báo "email đã tồn tại".',
      'Có hai chiến lược dọn dữ liệu test. **Transactional rollback**: wrap mỗi test trong một DB transaction, rollback khi test xong — nhanh nhưng không hoạt động với test đi qua HTTP API (session khác). **Explicit teardown**: test chủ động DELETE fixture ở cuối. Với test API trong container, bạn dùng explicit teardown. Nếu teardown fail do bug, dữ liệu rác tích luỹ — đó là lý do identifier phải unique: rác không gây collision cho run sau.'
    ],
    terms: [
      ['Alembic revision', 'Mã định danh ngắn của một bước migration, ví dụ `abc123def456`.'],
      ['current', 'Revision database thực sự đang ở. Lưu trong bảng `alembic_version`.'],
      ['heads', 'Những revision mới nhất trong repo, chưa có migration nào kế tiếp.'],
      ['Seed data', 'Dữ liệu khởi tạo từ script, ví dụ superuser đầu tiên.'],
      ['Fixture', 'Dữ liệu test tạo ra riêng cho test case, có vòng đời ngắn.'],
      ['Unique identifier', 'Chuỗi đảm bảo không trùng giữa các run: timestamp + random.']
    ],
    notes: [
      { title: 'Vì sao không dùng "test@example.com"', body: 'Giá trị cố định chỉ an toàn khi test luôn chạy tuần tự trên DB riêng. Khi parallel hoặc có test fail để lại dữ liệu, collision làm test flaky. Một phút thêm timestamp tiết kiệm hàng giờ debug flaky test.' }
    ]
  },
  example: {
    title: 'Vì sao test tạo user "qa@test.local" fail sau 10 lần?',
    story: [
      'Ngọc viết test đăng ký user với email `qa@test.local`. Test có teardown gọi DELETE user. Chạy 9 lần OK, lần thứ 10 fail: "email already exists". Ngọc nghi flaky, retry — vẫn fail.',
      'Kiểm tra DB: user `qa@test.local` còn trong bảng. Teardown ở lần 9 đã không chạy vì test crash ở giữa — assertion fail ném exception, code teardown không trong `finally` hay fixture `yield`.',
      'Fix ngắn hạn: `DELETE FROM user WHERE email LIKE \'qa%@test.local\'`. Fix dài hạn: dùng pytest fixture với `yield` để teardown luôn chạy, và đổi email format thành `qa-<timestamp>-<rand>@test.local` để dù teardown fail, run sau không bị chặn.'
    ],
    insight: 'Test flaky thường không phải lỗi logic, mà do state ô nhiễm từ run trước. Unique identifier và teardown đảm bảo là hai lá chắn — một lá thủng, lá kia vẫn giữ.'
  },
  experiment: {
    goal: 'Đọc trạng thái Alembic, hiểu prestart đã chạy gì, và tạo một fixture user unique rồi dọn.',
    setup: 'Stack full-stack-fastapi-template đang chạy từ bài 23.',
    steps: [
      { do: 'Chạy `docker compose logs prestart | tail -30`.', expect: 'Thấy log Alembic `Running upgrade -> <revision>`, và một dòng tạo superuser.', why: 'Xác nhận prestart đã hoàn tất, DB có schema và superuser đầu tiên.' },
      { do: 'Chạy `docker compose exec backend alembic current`.', expect: 'In ra revision đang active trong DB, ví dụ `1a31ce608336 (head)`.', why: 'Biết DB đang ở đâu. Chữ `(head)` nghĩa là đã up-to-date.' },
      { do: 'Chạy `docker compose exec backend alembic heads`.', expect: 'In ra các head của repo. Khi `current` nằm trong `heads`, DB đã apply hết.', why: 'So sánh là bước kiểm tra "có migration nào chưa chạy" hay không.' },
      { do: 'Chạy `docker compose exec -T db psql -U postgres -d app -c "SELECT email FROM \\"user\\";"`.', expect: 'Hiện danh sách user, ít nhất có `admin@example.com` (superuser từ .env).', why: 'Xác nhận seed data từ prestart. `-T` để không cần TTY, dùng được trong script.' },
      { do: 'Tạo fixture: chạy `TS=$(date +%Y%m%d-%H%M%S) && docker compose exec -T db psql -U postgres -d app -c "INSERT INTO \\"user\\" (id, email, hashed_password, is_active, is_superuser, full_name) VALUES (gen_random_uuid(), \'qa-\'$TS\'@test.local\', \'x\', true, false, \'QA Test\');"`.', expect: 'DB báo `INSERT 0 1`. Email mới chứa timestamp.', why: 'Mô phỏng pattern unique identifier. Lần chạy sau có timestamp khác, không collision.' },
      { do: 'Dọn fixture: `docker compose exec -T db psql -U postgres -d app -c "DELETE FROM \\"user\\" WHERE email LIKE \'qa-%@test.local\';"`.', expect: 'Báo `DELETE N` với N là số fixture đã tạo.', why: 'Teardown bằng pattern match. Dù có nhiều fixture rác từ run cũ, lệnh này dọn sạch.' }
    ],
    verify: 'Bạn chỉ ra được `current` trùng `heads`, bạn tạo được user với email duy nhất, và DELETE dọn sạch mọi user có prefix `qa-`.',
    cleanup: 'Fixture đã dọn ở step cuối. Không cần `down -v`.'
  },
  pitfalls: [
    { symptom: '`alembic current` báo `(no current revision)` dù bảng có dữ liệu.', cause: 'DB đã được init bằng SQL dump thay vì qua migration, hoặc bảng `alembic_version` bị xoá.', fix: '`alembic stamp head` để đánh dấu DB ở revision hiện tại — nhưng chỉ làm khi bạn chắc schema đã khớp với revision đó.' },
    { symptom: '`alembic heads` trả về 2 revision khác nhau.', cause: 'Hai nhánh git tạo migration song song, chưa merge.', fix: 'Tạo migration merge: `alembic merge -m "merge" rev1 rev2`. Đây là việc của dev; QA chỉ cần phát hiện và báo cáo.' },
    { symptom: 'Test tạo user với email timestamp xong vẫn fail "already exists".', cause: 'Hai test chạy song song trong cùng second, timestamp trùng. Hoặc test lặp trong một loop quá nhanh.', fix: 'Thêm random suffix: `qa-<ts>-<6 ký tự random>@test.local`. Hoặc dùng UUID thay timestamp.' }
  ],
  selfCheck: {
    question: 'Bạn chạy `alembic current` trả về revision A, `alembic heads` trả về revision B (khác A). Chuyện gì xảy ra và bạn làm gì?',
    answer: [
      'DB đang ở revision A, nhưng repo có revision B mới hơn chưa apply. Nghĩa là migration mới được dev thêm vào mà prestart chưa chạy, hoặc chạy fail.',
      'Bước tiếp theo: `docker compose logs prestart` xem có lỗi. Nếu fail, đọc traceback. Nếu prestart thành công nhưng vẫn lệch, có thể prestart chạy với code cũ — rebuild image: `docker compose build backend && docker compose up -d`.'
    ]
  },
  references: [
    ['Alembic: Operating on a Single Branch', 'https://alembic.sqlalchemy.org/en/latest/branches.html'],
    ['full-stack-fastapi-template backend_pre_start', 'https://github.com/fastapi/full-stack-fastapi-template/blob/master/backend/app/backend_pre_start.py'],
    ['pytest fixtures with yield', 'https://docs.pytest.org/en/stable/how-to/fixtures.html#yield-fixtures-recommended']
  ]
};
lessonCommands[24] = `docker compose logs prestart | tail -30
docker compose exec backend alembic current
docker compose exec backend alembic heads
docker compose exec -T db psql -U postgres -d app -c 'SELECT email FROM "user";'
TS=\\$(date +%Y%m%d-%H%M%S)
docker compose exec -T db psql -U postgres -d app -c "INSERT INTO \\"user\\" (id, email, hashed_password, is_active, is_superuser, full_name) VALUES (gen_random_uuid(), 'qa-'\\$TS'@test.local', 'x', true, false, 'QA Test');"
docker compose exec -T db psql -U postgres -d app -c "DELETE FROM \\"user\\" WHERE email LIKE 'qa-%@test.local';"`;


curriculum[25] = {
  concept: {
    paragraphs: [
      'Khi test gọi backend từ **bên ngoài** Docker (từ terminal máy Mac), bạn dùng `http://localhost:8000`. Khi test gọi từ **bên trong một container** cùng Compose network, bạn dùng `http://backend:8000` — tên service là DNS name. Đây không phải chi tiết kỹ thuật thú vị, đây là **sự khác biệt sẽ làm hoặc phá** test của bạn khi chuyển sang CI. CI runner không có "localhost" trỏ về backend container; nó phải vào network.',
      'Cách tiếp cận đơn giản nhất cho smoke test là **chạy Python ngắn bên trong một container đã có sẵn** (ví dụ backend container đã có python). Bạn không cần image test riêng, không cần cài dependency. Pattern `docker compose exec -T backend python - <<\'PY\' ... PY` gửi script qua stdin, thực thi ngay. Cờ `-T` tắt TTY — bắt buộc khi dùng heredoc hoặc chạy từ CI.',
      'Smoke test ở level tối giản chỉ cần trả lời một câu: **service có sẵn sàng nhận request và trả 2xx không?**. Endpoint `/api/v1/utils/health-check/` của template FastAPI trả JSON `true` khi app ready. Đó là endpoint lý tưởng cho smoke — không cần auth, không đụng DB nặng, nhưng đi qua FastAPI routing nên chứng minh app layer sống.',
      'Dùng `urllib` thay vì `requests` để không cần cài gì thêm — urllib có sẵn trong Python stdlib. Code dài hơn một chút nhưng smoke test không nên có dependency. Khi test grow lên thành suite đầy đủ, bạn mới build image test riêng với pytest + httpx — đó là chuyện của bài sau hoặc project riêng.'
    ],
    terms: [
      ['Compose network', 'Mạng bridge mặc định Compose tạo cho mỗi project. Mọi service trong đó resolve nhau bằng tên service.'],
      ['Service DNS', 'Tên service trong docker-compose.yml trở thành DNS name trong network.'],
      ['Smoke test', 'Test tối thiểu chứng minh hệ thống "cháy được". Không bao phủ logic, chỉ kiểm tra khả dụng.'],
      ['exec -T', 'Chạy lệnh trong container đang chạy, không cấp TTY. Cần cho heredoc và CI.'],
      ['Heredoc', 'Cú pháp shell `<<EOF ... EOF` để truyền nhiều dòng qua stdin.']
    ],
    notes: [
      { title: 'Vì sao không curl từ bên ngoài', body: '`curl http://localhost:8000/...` từ Mac đi qua port mapping, kiểm tra cả host networking. Smoke test từ bên trong network loại bỏ yếu tố port mapping — khi fail bạn biết ngay là app layer, không phải networking Mac.' }
    ]
  },
  example: {
    title: 'Vì sao smoke test pass trên Mac nhưng fail trong GitHub Actions?',
    story: [
      'Dung viết smoke test `curl http://localhost:8000/api/v1/utils/health-check/`. Chạy trên Mac xanh, push lên CI đỏ: "Connection refused". Dung confuse — "code giống nhau mà".',
      'Trên Mac, Compose publish port 8000 ra localhost; curl từ Mac vào localhost:8000 đi qua port mapping tới backend. Trong GitHub Actions runner, test script chạy ngay trên runner (host), nhưng tuỳ cấu hình, port có thể bind vào interface khác, hoặc runner chạy test trong một job khác với job khởi stack.',
      'Fix: viết smoke test chạy **bên trong container**. `docker compose exec -T backend python -c "..."` chạy script trong backend container, dùng DNS service — đảm bảo chạy giống nhau trên Mac và CI. Code duy nhất, kết quả duy nhất.'
    ],
    insight: 'Khi test gọi service, câu hỏi "test chạy ở đâu" quan trọng bằng "test gọi cái gì". Chạy test trong network của stack loại bỏ cả một lớp biến số.'
  },
  experiment: {
    goal: 'Viết smoke test Python chạy trong backend container, gọi health-check qua tên service, xác nhận trả 200.',
    setup: 'Stack full-stack-fastapi-template đang up, backend healthy.',
    steps: [
      { do: 'Xác nhận backend healthy: `docker compose ps backend`.', expect: 'Cột STATUS hiện `Up ... (healthy)`. Nếu chỉ `Up`, chờ thêm hoặc kiểm tra healthcheck.', why: 'Test gọi backend khi chưa healthy sẽ 502/connection refused — đó là bug môi trường, không phải bug test.' },
      { do: 'Chạy smoke test bằng heredoc:\n```\ndocker compose exec -T backend python - <<\'PY\'\nimport urllib.request, json, sys\nurl = "http://backend:8000/api/v1/utils/health-check/"\ntry:\n    with urllib.request.urlopen(url, timeout=5) as r:\n        body = r.read().decode()\n        print(f"status={r.status} body={body}")\n        sys.exit(0 if r.status == 200 else 1)\nexcept Exception as e:\n    print(f"FAIL: {e}")\n    sys.exit(1)\nPY\n```', expect: 'In ra `status=200 body=true`, process exit 0.', why: 'Smoke test tối giản. Dùng DNS `backend`, timeout 5s, exit code phản ánh kết quả — pattern chuẩn cho CI.' },
      { do: 'Chạy `echo "exit code: $?"` ngay sau khi lệnh trên kết thúc.', expect: 'In `exit code: 0`.', why: 'Xác nhận exit code của script được propagate qua `docker compose exec`. Đây là điều kiện tiên quyết để CI biết test pass/fail.' },
      { do: 'Thử gọi URL sai: lặp lại lệnh trên nhưng đổi `health-check` thành `health-check-xxx`.', expect: 'In `FAIL: HTTP Error 404`, exit code 1.', why: 'Xác nhận test bắt lỗi đúng. Một test không bao giờ fail là test vô nghĩa.' },
      { do: 'Chạy từ bên ngoài để so sánh: `curl -sS -o /dev/null -w "%{http_code}\\n" http://localhost:8000/api/v1/utils/health-check/`.', expect: 'In `200`.', why: 'Chứng minh hai đường vào service — bên trong (DNS) và bên ngoài (localhost) — đều hoạt động, nhưng với lý do khác nhau.' }
    ],
    verify: 'Bạn có 2 bằng chứng: smoke test trả status 200 với URL đúng và exit 1 với URL sai. Exit code propagate đúng.',
    cleanup: 'Không có fixture — smoke test chỉ đọc. Không cần dọn.'
  },
  pitfalls: [
    { symptom: '`docker compose exec backend python - <<EOF ...` treo không in gì.', cause: 'Thiếu `-T`. exec cấp TTY, stdin không nhận được heredoc đúng cách.', fix: 'Luôn dùng `-T` khi pipe hoặc heredoc. Nhớ: `-T` = no-TTY.' },
    { symptom: 'Script chạy nhưng `urlopen` báo `Name or service not known: backend`.', cause: 'Container không ở trong Compose network (ví dụ chạy `docker run` thay vì `compose exec`), hoặc tên service viết sai.', fix: 'Kiểm tra `docker compose ps` để thấy tên service chính xác. Phải chạy qua `docker compose exec`, không phải `docker exec`.' },
    { symptom: 'Smoke test pass nhưng CI báo lỗi "command not found: python".', cause: 'Base image backend không có python. Template FastAPI có — nhưng nếu team chuyển sang Go, pattern này không áp dụng.', fix: 'Dùng container khác có python: `docker compose run --rm --entrypoint sh -T <một service python khác> -c "python -c \'...\'"`. Hoặc tạo service riêng cho test.' }
  ],
  deepDive: [
    'Khi smoke test grow lên thành suite đầy đủ, bạn sẽ muốn image test riêng với pytest, httpx, và một bộ fixture. Image này nằm trong `docker-compose.test.yml` — file override Compose chỉ load khi test. Pattern: `docker compose -f docker-compose.yml -f docker-compose.test.yml up -d && docker compose run --rm tests pytest`.',
    'Trên CI, một thủ thuật quan trọng là `--exit-code-from`: `docker compose up --abort-on-container-exit --exit-code-from tests` khiến Compose dừng khi container tests exit, và trả exit code của tests. Nhờ đó CI biết pass/fail mà không cần script phức tạp.'
  ],
  selfCheck: {
    question: 'Trên máy local smoke test với `http://localhost:8000` chạy OK. Trên CI thỉnh thoảng fail connection refused. Phân tích nguyên nhân và cách sửa kiến trúc.',
    answer: [
      'Nguyên nhân: test chạy trên host CI, phụ thuộc vào port mapping và timing giữa job start stack và job chạy test. Race condition: stack chưa healthy khi test bắn, hoặc network interface khác giữa job.',
      'Sửa: chuyển test vào bên trong Compose network. `docker compose exec -T backend python - <<EOF ... EOF` hoặc dùng một service test riêng trong Compose cùng network. Loại bỏ localhost khỏi kịch bản test — chỉ DNS service name.'
    ]
  },
  references: [
    ['Docker Compose: Networking', 'https://docs.docker.com/compose/networking/'],
    ['Python urllib.request', 'https://docs.python.org/3/library/urllib.request.html'],
    ['Docker Compose exec', 'https://docs.docker.com/reference/cli/docker/compose/exec/']
  ]
};
lessonCommands[25] = `docker compose ps backend
docker compose exec -T backend python - <<'PY'
import urllib.request, sys
url = "http://backend:8000/api/v1/utils/health-check/"
try:
    with urllib.request.urlopen(url, timeout=5) as r:
        body = r.read().decode()
        print(f"status={r.status} body={body}")
        sys.exit(0 if r.status == 200 else 1)
except Exception as e:
    print(f"FAIL: {e}")
    sys.exit(1)
PY
echo "exit code: \\$?"
curl -sS -o /dev/null -w "%{http_code}\\n" http://localhost:8000/api/v1/utils/health-check/`;


curriculum[26] = {
  concept: {
    paragraphs: [
      '**Playwright** là framework automation browser hiện đại, hỗ trợ Chromium, Firefox, WebKit. Image chính thức `mcr.microsoft.com/playwright:v1.64.1-noble` đã có sẵn Node.js, browsers, dependencies hệ thống. Dùng image này thay vì tự build đảm bảo browser **giống hệt nhau** trên máy bạn, máy đồng nghiệp, và CI runner — không còn chuyện "trên máy mình chrome version khác".',
      'Playwright container cần nhìn thấy app. Hai cách: (a) publish port app ra host, container Playwright gọi `http://host.docker.internal:8080`; (b) gắn container Playwright vào **cùng network namespace** với backend bằng `--network "container:<backend_id>"`. Cách (b) tốt hơn vì Playwright gọi `http://localhost:8000` trong network của backend — y hệt như test chạy từ chính backend container, loại bỏ phân biệt host/container.',
      'Cú pháp `--network "container:$(docker compose ps -q backend)"` sinh ra tự động container ID của backend trong project hiện tại. Khi bạn chạy stack trên project khác (ví dụ `-p docker-lab-b`), lệnh này vẫn hoạt động vì nó resolve theo thư mục cwd. Đây là mẹo quan trọng để test script không hard-code tên container.',
      'Mục tiêu bài này là **E2E smoke tối giản**: mở trang Swagger UI (`/docs`), xác nhận title đúng, chụp screenshot. Screenshot là **evidence chính** khi test fail — bạn mở ra thấy ngay trang bị gì (blank, error overlay, redirect loop). Lưu screenshot vào volume mount `./playwright-out:/out` để sau khi container tắt, file còn trên host.'
    ],
    terms: [
      ['Playwright', 'Framework test E2E browser, hỗ trợ Chromium/Firefox/WebKit. Cross-browser API đồng nhất.'],
      ['Image mcr.microsoft.com/playwright', 'Image chính thức có sẵn browsers và deps. Tag theo version Playwright + OS base.'],
      ['Shared network namespace', '`--network "container:<id>"` dùng chung network stack với container khác. `localhost` trỏ tới nhau.'],
      ['E2E smoke', 'Test kết thúc-tới-kết thúc tối giản: mở UI, xác nhận một indicator, chụp bằng chứng.'],
      ['Evidence screenshot', 'Ảnh lưu lại trạng thái UI khi test chạy. Không thể replay thì ảnh là lời khai.']
    ],
    warnings: [
      { title: 'Pin version Playwright', body: 'Dùng tag `latest` của image Playwright sẽ làm test đổi behavior theo thời gian. Luôn pin: `v1.64.1-noble`, cập nhật có kiểm soát.' }
    ]
  },
  example: {
    title: 'Vì sao test headless pass mà mở trình duyệt thấy trang trắng?',
    story: [
      'Phong viết Playwright test mở `http://localhost:8080`, assert có text "FastAPI". Test pass. Phong mở Chrome thật, thấy trang trắng tinh.',
      'Mở screenshot Playwright chụp — cũng trắng. Nhưng DOM có text "FastAPI" ẩn trong `<meta>` hoặc `<script>`. Playwright tìm thấy text, assert pass. Mắt người thấy trang trắng vì React chưa render.',
      'Bài học: assertion đơn thuần "có text" dễ false positive. Phải assert thứ người dùng thật sự thấy: một element visible (`page.locator("h1").isVisible()`), hoặc screenshot so sánh với baseline. Smoke test tối giản vẫn phải assert "visible", không chỉ "có trong DOM".'
    ],
    insight: 'Test green không đồng nghĩa feature correct. Luôn hỏi: assertion này có bao phủ trải nghiệm thật không? Screenshot vừa là evidence vừa là công cụ sanity check.'
  },
  experiment: {
    goal: 'Chạy Playwright container trong cùng network với backend, mở Swagger UI, xác nhận title, chụp screenshot, lấy file ra host.',
    setup: 'Stack full-stack-fastapi-template đang up, backend healthy. Thư mục hiện tại là thư mục Compose.',
    steps: [
      { do: 'Tạo thư mục output: `mkdir -p playwright-out`.', expect: 'Thư mục mới xuất hiện, trống.', why: 'Container Playwright sẽ ghi screenshot vào đây qua bind mount.' },
      { do: 'Xác nhận container ID của backend: `docker compose ps -q backend`.', expect: 'In ra một hash dài — container ID. Nếu rỗng, backend chưa chạy.', why: 'Đây là ID mà `--network "container:<id>"` sẽ dùng.' },
      { do: 'Chạy Playwright test:\n```\ndocker run --rm \\\n  --network "container:$(docker compose ps -q backend)" \\\n  -v "$PWD/playwright-out:/out" \\\n  mcr.microsoft.com/playwright:v1.64.1-noble \\\n  node -e "\n    const { chromium } = require(\'playwright\');\n    (async () => {\n      const b = await chromium.launch();\n      const p = await b.newPage();\n      await p.goto(\'http://localhost:8000/docs\', { waitUntil: \'networkidle\' });\n      const title = await p.title();\n      console.log(\'TITLE:\', title);\n      await p.screenshot({ path: \'/out/swagger.png\', fullPage: true });\n      await b.close();\n      if (!title.includes(\'Swagger\') && !title.includes(\'FastAPI\')) process.exit(1);\n    })();\n  "\n```', expect: 'Container Playwright chạy ~10-20 giây. In `TITLE: <title trang Swagger>`. Exit 0.', why: '`--network "container:..."` khiến Playwright gọi `localhost:8000` của backend. `networkidle` chờ network im lặng, tránh race với assets async.' },
      { do: 'Kiểm tra file: `ls -lh playwright-out/swagger.png && file playwright-out/swagger.png`.', expect: 'File tồn tại, kích thước vài trăm KB, type PNG.', why: 'Evidence đã lưu ra host. Screenshot còn khi container đã tự xoá.' },
      { do: 'Mở ảnh: `open playwright-out/swagger.png` (Mac).', expect: 'Preview mở, hiện trang Swagger UI đầy đủ với endpoint list.', why: 'Kiểm chứng bằng mắt: screenshot là trang thật, không phải error page.' },
      { do: 'Test failure path: lặp lại nhưng đổi URL sang `/docs-notexist`.', expect: 'Title khác, exit code 1, nhưng screenshot vẫn chụp được (trang 404).', why: 'Chứng minh kịch bản fail cũng để lại evidence. Khi CI báo đỏ, bạn có ảnh để xem ngay.' }
    ],
    verify: 'Bạn có file `playwright-out/swagger.png` hiện trang Swagger thật, và một run fail có exit code 1 + screenshot trang 404.',
    cleanup: 'Container Playwright tự xoá nhờ `--rm`. Giữ thư mục `playwright-out/` để tham khảo, hoặc `rm -rf playwright-out` nếu muốn dọn.'
  },
  pitfalls: [
    { symptom: 'Playwright báo `net::ERR_CONNECTION_REFUSED` khi gọi localhost.', cause: 'Không dùng `--network "container:..."`, nên `localhost` trong container Playwright trỏ về chính nó, không phải backend.', fix: 'Dùng đúng `--network "container:$(docker compose ps -q backend)"`. Hoặc dùng `http://host.docker.internal:<port>` nếu port đã publish.' },
    { symptom: 'Screenshot trong `/out` không xuất hiện trên host.', cause: 'Thiếu `-v` hoặc đường dẫn volume sai. Hoặc viết vào đường khác (`/tmp` thay vì `/out`).', fix: 'Kiểm tra `-v "$PWD/playwright-out:/out"` và đường ghi trong code `page.screenshot({ path: \'/out/swagger.png\' })` khớp nhau.' },
    { symptom: 'Test pass trên máy, fail trên CI với "browser closed before response".', cause: 'Image không có đủ deps hệ thống, hoặc dùng base khác (noble/jammy) giữa máy và CI.', fix: 'Luôn dùng chính xác tag `mcr.microsoft.com/playwright:v1.64.1-noble` trên cả hai nơi. Không tự build image Playwright trừ khi cần tuỳ biến.' }
  ],
  deepDive: [
    '`--network "container:X"` dùng chung không chỉ IP mà cả toàn bộ network namespace (interfaces, routes, iptables). Nghĩa là Playwright và backend "nhìn thấy" mạng giống hệt nhau — localhost, 127.0.0.1, và ngay cả port đã bind. Ngược lại, hai container không thể cùng bind một port.',
    'Khi test grow, bạn sẽ chuyển sang `playwright test` chạy file `.spec.ts` thay vì inline script. Pattern: viết test ở host trong `tests/`, mount `-v "$PWD/tests:/tests"`, chạy `npx playwright test /tests`. Report HTML cũng ghi ra volume để CI lưu artifact.'
  ],
  selfCheck: {
    question: 'Bạn muốn Playwright gọi API của stack. Hai lựa chọn: (a) publish port 8000 rồi gọi `host.docker.internal:8000`, (b) dùng `--network "container:$(docker compose ps -q backend)"`. Khác biệt vận hành là gì?',
    answer: [
      '(a) phụ thuộc port mapping. Nếu backend không publish port (production nội bộ), cách này không hoạt động. Khi hai stack cùng chạy, port conflict buộc phải đổi mapping — test cũng phải sửa URL.',
      '(b) không cần publish port. Playwright gọi `localhost:8000` trong network namespace của backend — y hệt internal request. Khi parallel hai stack với project name khác nhau, lệnh `docker compose ps -q backend` resolve đúng container theo cwd. Chọn (b) khi muốn test đi qua đúng đường mà client nội bộ đi.'
    ]
  },
  references: [
    ['Playwright Docker', 'https://playwright.dev/docs/docker'],
    ['Docker: --network container:<name>', 'https://docs.docker.com/engine/network/#container-networks'],
    ['Playwright page.screenshot()', 'https://playwright.dev/docs/api/class-page#page-screenshot']
  ]
};
lessonCommands[26] = `mkdir -p playwright-out
docker compose ps -q backend
docker run --rm \\
  --network "container:\\$(docker compose ps -q backend)" \\
  -v "\\$PWD/playwright-out:/out" \\
  mcr.microsoft.com/playwright:v1.64.1-noble \\
  node -e "
    const { chromium } = require('playwright');
    (async () => {
      const b = await chromium.launch();
      const p = await b.newPage();
      await p.goto('http://localhost:8000/docs', { waitUntil: 'networkidle' });
      const title = await p.title();
      console.log('TITLE:', title);
      await p.screenshot({ path: '/out/swagger.png', fullPage: true });
      await b.close();
      if (!title.includes('Swagger') && !title.includes('FastAPI')) process.exit(1);
    })();
  "
ls -lh playwright-out/swagger.png
file playwright-out/swagger.png`;


curriculum[27] = {
  concept: {
    paragraphs: [
      '**Project name** là namespace Compose dùng để phân biệt stack. Mặc định, Compose lấy tên thư mục làm project name. Mọi container, volume, network của project được prefix bằng tên này: `myapp_backend_1`, `myapp_db_data`, `myapp_default`. Flag `-p <name>` (hoặc biến `COMPOSE_PROJECT_NAME`) override mặc định — cho phép chạy **cùng một docker-compose.yml nhiều lần song song**, mỗi lần một namespace riêng.',
      'Ephemeral environment là ý tưởng: **mỗi run test được stack hoàn toàn mới**, không đụng dữ liệu run trước, dọn sạch khi xong. Pattern này loại bỏ cả một lớp lỗi "state ô nhiễm". Trong CI, mỗi PR có stack riêng theo `-p docker-lab-pr-123`. Trong lab local, bạn có thể bật hai stack song song để so sánh behavior giữa hai version config.',
      'Hai stack song song cần hai thứ: **project name khác** (để Docker phân biệt) và **port khác** (để không conflict trên host). Dùng variable substitution: `ports: ["${PORT:-8080}:80"]` trong Compose, rồi start với `PORT=8181 docker compose -p docker-lab-b up -d`. Stack A chạy ở 8080, stack B chạy ở 8181 — cùng một file yaml, không fork code.',
      'Khi cleanup, phải cleanup **theo project**. `docker compose -p docker-lab-b down -v` chỉ gỡ stack B, không đụng A. Nếu dùng `docker rm` theo tên container, bạn dễ xoá nhầm — đặc biệt khi hai container của hai stack có tên tương tự chỉ khác prefix. Luôn `-p` ở cả up và down.'
    ],
    terms: [
      ['Project name', 'Namespace Compose, prefix cho mọi resource. Mặc định là tên thư mục.'],
      ['COMPOSE_PROJECT_NAME', 'Biến env override tên project. Tương đương flag `-p`.'],
      ['Ephemeral environment', 'Stack dùng một lần: tạo khi cần, xoá khi xong, không chia sẻ state.'],
      ['Port substitution', 'Pattern `${PORT:-default}:container-port` trong compose yaml để truyền port qua env.'],
      ['Isolation', 'Hai stack cùng file yaml, cùng image, nhưng data/log/network tách biệt nhờ project name.']
    ],
    notes: [
      { title: 'Vì sao không clone repo hai lần', body: 'Clone thứ hai để chạy port khác là anti-pattern: tốn disk, khó sync. Project name cho phép một repo chạy nhiều lần, giữ single source of truth.' }
    ]
  },
  example: {
    title: 'A/B test hai version backend trên cùng máy',
    story: [
      'Thảo muốn so sánh behavior endpoint `/users` giữa branch `main` và `feature/new-auth`. Trước đây Thảo phải checkout qua lại, stop/start, chờ migration — mỗi vòng 5 phút.',
      'Với project name: `git worktree add ../lab-b feature/new-auth`, vào `../lab-b`, chạy `PORT=8181 docker compose -p lab-b up -d`. Stack A ở `localhost:8080` (main), stack B ở `localhost:8181` (feature). Thảo mở hai tab Postman, gửi cùng request, so sánh response side-by-side.',
      'Khi xong, `docker compose -p lab-b down -v` chỉ xoá stack B, stack A vẫn chạy. Toàn bộ workflow 3 phút. Đây là sức mạnh của ephemeral environment: so sánh không còn là "nhớ response cũ trong đầu".'
    ],
    insight: 'Khi cần so sánh hai trạng thái hệ thống, đừng tuần tự hoá — parallel hoá. Project name biến Compose thành multi-tenant trên máy bạn.'
  },
  experiment: {
    goal: 'Chạy hai stack docker-lab-a và docker-lab-b song song với port khác nhau, xác nhận chúng isolate.',
    setup: 'Vẫn ở thư mục full-stack-fastapi-template. Stack hiện tại (từ bài 22-26) đang chạy — coi như stack A, có port mặc định.',
    steps: [
      { do: 'Stop stack hiện tại và clean: `docker compose down`. Chạy lại với project name rõ ràng: `docker compose -p docker-lab-a up -d --wait`.', expect: 'Stack khởi động lại, tất cả container có prefix `docker-lab-a-`. `docker ps` hiện tên như `docker-lab-a-backend-1`.', why: 'Chuyển sang project name tường minh để lát so sánh. Không `-p` thì name mặc định theo tên thư mục.' },
      { do: 'Xác nhận port: `docker compose -p docker-lab-a ps --format "table {{.Service}}\\t{{.Publishers}}"`.', expect: 'Hiện bảng, backend có port 8000, proxy có port 8080 (hoặc 80, tuỳ config).', why: 'Biết chính xác port stack A dùng để tránh collide khi start stack B.' },
      { do: 'Start stack B trên port 8181 cho proxy, 8001 cho backend. Cách đơn giản: override qua env của Compose. Chạy `PROXY_PORT=8181 BACKEND_PORT=8001 docker compose -p docker-lab-b up -d --wait` (nếu template support env này; nếu không, dùng file override `.env.b` với `PORT=8181`).', expect: 'Stack B khởi động. `docker ps` giờ có cả container `docker-lab-a-*` và `docker-lab-b-*`.', why: 'Hai stack song song, mỗi stack namespace riêng, không chia sẻ volume.' },
      { do: 'Kiểm tra isolation: `docker volume ls | grep docker-lab`.', expect: 'Thấy volume của cả A và B, prefix khác nhau — ví dụ `docker-lab-a_db-data` và `docker-lab-b_db-data`.', why: 'DB của hai stack là hai volume khác nhau — sửa dữ liệu A không ảnh hưởng B.' },
      { do: 'Tạo user trong A: smoke-insert vào `docker-lab-a-db`. Kiểm tra trong B: cùng query sẽ không thấy user đó.', expect: 'User chỉ xuất hiện ở DB của stack A.', why: 'Chứng minh bằng dữ liệu rằng hai stack thực sự độc lập.' },
      { do: 'Cleanup stack B có target: `docker compose -p docker-lab-b down -v`. Xác nhận stack A vẫn chạy: `docker compose -p docker-lab-a ps`.', expect: 'Stack B biến mất (containers, volumes, network). Stack A nguyên vẹn, vẫn healthy.', why: 'Project-scoped cleanup là then chốt — nếu nhầm `docker system prune` thì stack A cũng bay.' }
    ],
    verify: 'Bạn đồng thời `curl localhost:8080/api/v1/utils/health-check/` và `curl localhost:8181/api/v1/utils/health-check/`, cả hai trả 200. Dữ liệu tạo ở A không xuất hiện ở B. Cleanup B không ảnh hưởng A.',
    cleanup: 'Giữ stack A chạy cho bài 28. `docker compose -p docker-lab-a down -v` nếu muốn reset hoàn toàn.'
  },
  pitfalls: [
    { symptom: 'Chạy `-p docker-lab-b` nhưng vẫn báo `port already allocated`.', cause: 'Chưa thay đổi port trong Compose. Project name chỉ tách namespace Docker, không tách port host.', fix: 'Dùng env var cho port: `ports: ["${PORT:-8080}:80"]`, start với `PORT=8181 docker compose -p docker-lab-b up -d`.' },
    { symptom: '`docker compose down` xoá cả stack khác.', cause: 'Chạy `down` mà không `-p`, Compose dùng tên project theo thư mục hiện tại — có thể trùng stack bạn đang có.', fix: 'Luôn `docker compose -p <name> down` khi làm việc với nhiều project. Hoặc set `COMPOSE_PROJECT_NAME` trong shell.' },
    { symptom: 'Hai stack chia sẻ một volume external.', cause: 'Compose yaml dùng `external: true` cho volume, cả hai project cùng mount volume đó.', fix: 'Với ephemeral, bỏ `external: true`. Mỗi project tự tạo volume riêng, cleanup gỡ luôn.' }
  ],
  deepDive: [
    'Trong CI, pattern phổ biến là `COMPOSE_PROJECT_NAME=ci-pr-${PR_NUMBER}-${RUN_ID}`. Mỗi lần CI chạy có project unique, kể cả khi hai PR chạy song song. Cleanup bắt buộc đặt trong `always()` block của GitHub Actions — bất kể test pass/fail, stack bị gỡ để runner không tích luỹ resource.',
    'Trên môi trường đa người dùng (dev server chung), bạn có thể prefix bằng username: `COMPOSE_PROJECT_NAME=qa-${USER}-feat123`. Khi quên cleanup, chí ít stack của người khác không bị đụng.'
  ],
  selfCheck: {
    question: 'Bạn chạy hai stack cùng file yaml, project name khác nhau. Cùng image backend. Hai DB có dữ liệu giống nhau không?',
    answer: [
      'Không, trừ khi bạn chủ động mount external volume chung. Mặc định, mỗi project tạo volume riêng với tên prefix bằng project name. Prestart chạy độc lập trong mỗi project, seed superuser từ env riêng.',
      'Bạn có thể xác nhận bằng `docker volume ls` — thấy hai volume khác nhau. Query DB của mỗi stack cho kết quả độc lập.'
    ]
  },
  references: [
    ['Docker Compose: Project name', 'https://docs.docker.com/compose/project-name/'],
    ['Docker Compose: Variable interpolation', 'https://docs.docker.com/compose/environment-variables/variable-interpolation/'],
    ['12-Factor: Dev/prod parity', 'https://12factor.net/dev-prod-parity']
  ]
};
lessonCommands[27] = `docker compose down
docker compose -p docker-lab-a up -d --wait
docker compose -p docker-lab-a ps --format "table {{.Service}}\\t{{.Publishers}}"
PORT=8181 docker compose -p docker-lab-b up -d --wait
docker volume ls | grep docker-lab
docker compose -p docker-lab-b down -v
docker compose -p docker-lab-a ps`;


curriculum[28] = {
  concept: {
    paragraphs: [
      'CI pipeline cho stack Docker tuân theo 5 giai đoạn cốt lõi: **(1) build** image nếu có code mới; **(2) start** stack với `--wait` để chờ healthy; **(3) test** chạy smoke + E2E; **(4) collect logs** luôn luôn, kể cả khi test pass; **(5) cleanup** gỡ stack xoá volume. Mỗi giai đoạn có trách nhiệm rõ, lỗi ở đâu biết ngay ở đó — không trộn lẫn "build fail" với "test fail".',
      'Cờ `--wait` trong `docker compose up --wait` là then chốt. Không có nó, lệnh `up -d` return ngay khi container start — nhưng container có thể chưa ready. Test chạy sớm sẽ gặp connection refused, tạo flaky. `--wait` khối lệnh cho tới khi tất cả service có healthcheck chuyển sang healthy, hoặc timeout. Thời gian chờ thêm vài giây, đổi lại ổn định lớn.',
      'Luôn collect logs **kể cả khi test pass**. Nghe nghịch lý, nhưng logs là tài liệu "stack trông như thế nào khi mọi thứ OK" — baseline để so sánh khi fail. GitHub Actions dùng step `if: always()` để guarantee collect chạy. Trong bash local, `trap "docker compose logs > logs.txt" EXIT` đạt hiệu quả tương tự.',
      '**Giữ exit code của test** là nguyên tắc dễ phá. Script bash có thói quen chạy `docker compose down` cuối cùng — mà `down` return 0 nếu cleanup OK. Nếu không lưu exit code của test trước đó, CI sẽ xanh dù test đỏ. Pattern đúng: `test_result=$?` ngay sau test, cleanup, rồi `exit $test_result` ở cuối.'
    ],
    terms: [
      ['Pipeline stage', 'Một giai đoạn của CI: build, start, test, collect, cleanup. Mỗi stage nên có lý do fail riêng.'],
      ['--wait', 'Flag của `docker compose up` chờ healthcheck pass trước khi return.'],
      ['Log artifact', 'File log được CI upload và lưu để debug sau. Luôn collect, dù pass.'],
      ['if: always()', 'GitHub Actions điều kiện: step chạy bất kể trạng thái job trước.'],
      ['Exit code preservation', 'Lưu exit code của test rồi exit lại ở cuối script để CI nhận đúng pass/fail.']
    ],
    warnings: [
      { title: 'Đừng dùng sleep thay cho --wait', body: '`sleep 30` là chống chỉ định: quá ngắn → flaky, quá dài → chậm. Healthcheck + `--wait` là cách duy nhất "chờ đủ, không chờ thừa".' }
    ]
  },
  example: {
    title: 'Vì sao CI luôn xanh dù test rõ ràng fail?',
    story: [
      'Khôi viết workflow: `docker compose up -d` → `pytest` → `docker compose down`. CI báo xanh. Khôi mở log step `pytest`, thấy `FAILED test_login: assertion error`. Nhưng status step là success.',
      'Lý do: workflow không dùng `set -e` hoặc không `|| exit 1`. Script shell mặc định tiếp tục chạy dù lệnh trước fail. `pytest` exit 1, bash chạy tiếp `docker compose down` (exit 0), script exit 0. GitHub Actions nhìn exit code cuối — xanh.',
      'Fix: `pytest || TEST_FAIL=$?; docker compose down; exit ${TEST_FAIL:-0}`. Hoặc tách step `pytest` thành step riêng — GitHub Actions tự fail step nếu exit ≠ 0, và cleanup đặt ở `if: always()` step sau.'
    ],
    insight: 'CI xanh không chứng minh code đúng — chỉ chứng minh exit code cuối là 0. Luôn xác minh pipeline thực sự fail khi test fail, bằng cách inject một test fail có chủ ý.'
  },
  experiment: {
    goal: 'Viết script bash local mô phỏng pipeline CI: build, start wait, test, collect logs, cleanup, giữ exit code.',
    setup: 'Thư mục full-stack-fastapi-template. Stack hiện có thể đang chạy — script sẽ down trước.',
    steps: [
      { do: 'Tạo file `ci-run.sh`:\n```\n#!/usr/bin/env bash\nset -u\nPROJECT="ci-local-$(date +%s)"\nmkdir -p ci-artifacts\n\n# Stage 1: build (nếu có Dockerfile riêng)\ndocker compose -p "$PROJECT" build || exit 10\n\n# Stage 2: start wait\ndocker compose -p "$PROJECT" up -d --wait || { \n  docker compose -p "$PROJECT" logs > ci-artifacts/start-fail.log\n  docker compose -p "$PROJECT" down -v\n  exit 20\n}\n\n# Stage 3: test\ndocker compose -p "$PROJECT" exec -T backend python - <<\'PY\'\nimport urllib.request, sys\nwith urllib.request.urlopen("http://backend:8000/api/v1/utils/health-check/", timeout=10) as r:\n    sys.exit(0 if r.status == 200 else 1)\nPY\nTEST_RC=$?\n\n# Stage 4: collect logs (always)\ndocker compose -p "$PROJECT" logs --no-color > ci-artifacts/run.log\ndocker compose -p "$PROJECT" ps > ci-artifacts/ps.txt\n\n# Stage 5: cleanup\ndocker compose -p "$PROJECT" down -v\n\necho "TEST exit code: $TEST_RC"\nexit $TEST_RC\n```', expect: 'File tạo xong.', why: 'Script thể hiện 5 stage rõ ràng. Mỗi stage có exit code riêng (10, 20, giá trị test) để debug nhanh "fail ở đâu".' },
      { do: 'Chạy `chmod +x ci-run.sh && ./ci-run.sh`.', expect: 'Script chạy qua các stage. Cuối cùng in `TEST exit code: 0`, script exit 0.', why: 'Chạy thử path "happy" để xác nhận pipeline xanh khi mọi thứ đúng.' },
      { do: 'Kiểm tra artifact: `ls ci-artifacts/ && head -20 ci-artifacts/run.log`.', expect: 'Thấy file `run.log` và `ps.txt`. Log có dữ liệu từ các service.', why: 'Log đã collect dù test pass — đúng nguyên tắc "collect always".' },
      { do: 'Inject fail: sửa script, đổi URL thành `/api/v1/utils/health-check-xxx/`. Chạy lại.', expect: 'Test fail (404). Script in exit code 1. `echo $?` ngay sau in `1`.', why: 'Chứng minh exit code của test được preserve qua cleanup.' },
      { do: 'Xem log của run fail: `grep -i "404\\|error" ci-artifacts/run.log | head`.', expect: 'Thấy log 404 từ backend hoặc proxy.', why: 'Log collect sau fail cho bằng chứng cụ thể. Trong CI, đây là artifact bạn download để debug.' }
    ],
    verify: 'Script exit 0 khi test pass, exit 1 khi test fail. Artifact log có mặt trong cả hai trường hợp. Cleanup gỡ sạch stack.',
    cleanup: 'Script tự cleanup stack trước khi exit. Xoá artifact nếu muốn: `rm -rf ci-artifacts/`.'
  },
  pitfalls: [
    { symptom: 'GitHub Actions report success nhưng test rõ ràng fail trong log.', cause: 'Thiếu preserve exit code. Cleanup step chạy sau test và return 0, override test exit code.', fix: 'Tách thành steps: `pytest` ở step riêng, `cleanup` ở step `if: always()`. GitHub Actions tự fail job nếu step test fail.' },
    { symptom: '`docker compose up --wait` timeout dù container thực sự healthy.', cause: 'Healthcheck interval/timeout không khớp. Ví dụ `start_period: 10s` nhưng service cần 30s để ready — healthcheck fail trong 10s đầu, `--wait` default timeout nhận fail.', fix: 'Tune `start_period` và healthcheck interval. Hoặc `--wait-timeout 180` tăng chờ tổng thể.' },
    { symptom: 'Pipeline cleanup fail, để lại container stuck trên runner.', cause: '`docker compose down` lỗi khi volume đang bị process khác giữ. Hoặc runner shared, container cũ của job trước chưa xoá.', fix: 'Dùng project name unique mỗi run (`PROJECT=ci-${{ github.run_id }}`), cleanup trong `if: always()`, thêm fallback `docker rm -f` trong else.' }
  ],
  deepDive: [
    'Skeleton GitHub Actions workflow:\n```yaml\nname: CI\non: [push]\njobs:\n  e2e:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Set project name\n        run: echo "COMPOSE_PROJECT_NAME=ci-${{ github.run_id }}" >> $GITHUB_ENV\n      - name: Build\n        run: docker compose build\n      - name: Start\n        run: docker compose up -d --wait\n      - name: Test\n        id: test\n        run: ./scripts/run-tests.sh\n      - name: Collect logs\n        if: always()\n        run: |\n          mkdir -p artifacts\n          docker compose logs --no-color > artifacts/stack.log\n          docker compose ps > artifacts/ps.txt\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: stack-logs\n          path: artifacts/\n      - name: Cleanup\n        if: always()\n        run: docker compose down -v\n```',
    'Chú ý `if: always()` ở cả step collect logs, upload artifact, và cleanup. Nếu không có, khi test fail step sau không chạy — mất log quý nhất đúng lúc cần.'
  ],
  selfCheck: {
    question: 'Pipeline bạn viết luôn xanh. Bạn nghi ngờ nó không bắt test fail. Kiểm chứng thế nào?',
    answer: [
      'Inject fail có chủ ý: sửa một assertion trong test case thành sai (`assert 1 == 2`), push nhánh riêng, trigger CI. Nếu pipeline vẫn xanh, có bug preserve exit code — fix ngay.',
      'Thực hành này gọi là "test the test infrastructure". Nên làm định kỳ vì CI config thay đổi theo thời gian, dễ regress. Lý tưởng: có một job "canary-fail" chạy hàng tuần với test fail chủ đích — nếu nó xanh, báo động.'
    ]
  },
  references: [
    ['Docker Compose: --wait', 'https://docs.docker.com/reference/cli/docker/compose/up/#options'],
    ['GitHub Actions: if conditions', 'https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_idstepsif'],
    ['GitHub Actions: upload-artifact', 'https://github.com/actions/upload-artifact']
  ]
};
lessonCommands[28] = `cat > ci-run.sh <<'SCRIPT'
#!/usr/bin/env bash
set -u
PROJECT="ci-local-\\$(date +%s)"
mkdir -p ci-artifacts

docker compose -p "\\$PROJECT" build || exit 10

docker compose -p "\\$PROJECT" up -d --wait || {
  docker compose -p "\\$PROJECT" logs > ci-artifacts/start-fail.log
  docker compose -p "\\$PROJECT" down -v
  exit 20
}

docker compose -p "\\$PROJECT" exec -T backend python - <<'PY'
import urllib.request, sys
with urllib.request.urlopen("http://backend:8000/api/v1/utils/health-check/", timeout=10) as r:
    sys.exit(0 if r.status == 200 else 1)
PY
TEST_RC=\\$?

docker compose -p "\\$PROJECT" logs --no-color > ci-artifacts/run.log
docker compose -p "\\$PROJECT" ps > ci-artifacts/ps.txt

docker compose -p "\\$PROJECT" down -v

echo "TEST exit code: \\$TEST_RC"
exit \\$TEST_RC
SCRIPT
chmod +x ci-run.sh
./ci-run.sh
echo "script exit code: \\$?"`;


curriculum[29] = {
  concept: {
    paragraphs: [
      'Capstone của chương là bài tập **inject failure** rồi viết **incident report**. Bạn quay về Voting App (chương 3) và chủ động phá hai thứ: (1) dừng worker, (2) sửa URL redis trong service vote thành sai. Mục tiêu không phải fix — fix dễ. Mục tiêu là tập **phát hiện, chẩn đoán, báo cáo** như một incident thật.',
      'Incident report có 4 phần không thể thiếu: **Timeline** (chuỗi sự kiện kèm timestamp), **Impact** (ai/chức năng nào bị ảnh hưởng, mức độ), **Root cause** (nguyên nhân kỹ thuật, kèm bằng chứng), **Prevention** (cách tránh tái diễn). Phần nào yếu nhất, report yếu nhất ở đó. Thường người mới mạnh Root cause (vì đã fix) nhưng yếu Timeline (vì không ghi lại trong lúc fire-fighting).',
      'Timeline phải ghi **ngay trong lúc điều tra**, không ghi sau. Mở một file `timeline.md`, mỗi lần chạy lệnh/quan sát/giả thuyết đều ghi 1 dòng kèm giờ: `15:03 - docker compose logs worker, thấy không có log mới từ 14:47`. Pattern này nhiều người ngại vì "chậm" — thực tế nó tăng tốc, vì bạn không lặp lại kiểm tra đã làm.',
      '**Impact** đo bằng góc nhìn người dùng, không phải kỹ thuật. "Worker container down" không phải impact — "user vote nhưng kết quả không cập nhật trong vài phút" mới là impact. Khi đi kèm số (bao nhiêu % request fail, bao nhiêu thời gian downtime), impact chuyển từ anecdote sang evidence.'
    ],
    terms: [
      ['Incident', 'Sự cố làm giảm chất lượng service. Không phải mọi bug — bug chỉ thành incident khi ảnh hưởng người dùng.'],
      ['Timeline', 'Chuỗi sự kiện có timestamp: khi nào phát hiện, khi nào bắt đầu điều tra, khi nào mitigate.'],
      ['Impact', 'Ảnh hưởng đo theo trải nghiệm người dùng: lỗi gì, bao nhiêu, bao lâu.'],
      ['Root cause', 'Nguyên nhân kỹ thuật thấp nhất giải thích được hiện tượng. Kèm bằng chứng (log, config).'],
      ['Prevention', 'Biện pháp kỹ thuật/quy trình khiến cùng sự cố không lặp lại. Không phải "cẩn thận hơn".']
    ],
    notes: [
      { title: 'Blameless', body: 'Incident report không đổ lỗi cá nhân. "Sysadmin triển khai sai" sai hướng; "quy trình triển khai không có validation" đúng hướng. Mục tiêu là cải thiện hệ thống, không trách móc người.' }
    ]
  },
  example: {
    title: 'Vote tăng nhưng kết quả không đổi',
    story: [
      'An đang vote trên UI Voting App. Nhấn Cats, nhấn Dogs, nhấn Cats liên tục. Trang result vẫn hiện 0% - 0%. Xoá cache browser, F5, vẫn 0%.',
      'An mở `docker compose ps`: tất cả service Up. An mở `docker compose logs vote`, thấy mỗi click vote có log "POST / 200". Vote đi vào hệ thống thành công — vấn đề không ở vote service.',
      'An mở `docker compose logs worker`, log cuối cách đây 15 phút — không có message mới nào được xử lý. An nhận ra: vote đẩy vào Redis, nhưng worker không consume. Impact: người dùng tin vote thành công nhưng kết quả mãi không cập nhật — tệ hơn cả báo lỗi, vì không có tín hiệu gì để biết sai.'
    ],
    insight: 'Impact lớn nhất không phải khi feature báo lỗi, mà khi feature "âm thầm sai". Incident report phải nêu rõ loại này — nó khó phát hiện và huỷ hoại niềm tin người dùng.'
  },
  experiment: {
    goal: 'Inject 2 failure vào Voting App, điều tra, viết incident report đầy đủ 4 phần.',
    setup: 'Clone Voting App nếu chưa có: `git clone https://github.com/dockersamples/example-voting-app.git && cd example-voting-app`. Start: `docker compose up -d --wait`. Vote vài lần để xác nhận result trang chạy đúng.',
    steps: [
      { do: 'Tạo file `timeline.md` trống. Ghi dòng đầu: timestamp + "Stack ready, baseline OK".', expect: 'File tồn tại.', why: 'Chuẩn bị nơi ghi. Mọi thao tác từ đây về sau đều ghi vào.' },
      { do: 'Inject failure 1: `docker compose stop worker`. Ghi vào timeline: `<giờ> - INJECT: stopped worker`.', expect: 'Worker Exited. `docker compose ps worker` xác nhận.', why: 'Đây là lỗi "âm thầm" — vote vẫn nhận nhưng result không cập nhật.' },
      { do: 'Inject failure 2: sửa env của service vote, đổi `REDIS_HOST=redis` thành `REDIS_HOST=redis-xxx` (sửa file compose tạm, hoặc `docker compose up -d vote` với override). Ghi vào timeline.', expect: 'Vote restart với URL sai, log sẽ hiện connection error.', why: 'Lỗi thứ hai lộ liễu — vote sẽ 500. Nhưng khi đồng thời với failure 1, bạn phải phân biệt nguyên nhân nào.' },
      { do: 'Đóng vai QA: vào UI vote vài lần. Ghi hiện tượng quan sát được vào timeline: "nhấn Cats, trang hiện lỗi 500" hoặc "kết quả không cập nhật".', expect: 'Quan sát từ góc nhìn người dùng, không kỹ thuật.', why: 'Đây là Impact — những gì user thấy. Ghi trước khi debug để không bias.' },
      { do: 'Điều tra: chạy tuần tự `docker compose ps`, `docker compose logs vote --tail 50`, `docker compose logs worker --tail 50`, `docker compose logs result --tail 50`. Ghi quan sát và giả thuyết sau mỗi lệnh vào timeline.', expect: 'Mỗi log cho 1 mảnh ghép. Vote log có connection error → suy worker ra khỏi vòng trực tiếp. Worker log im lặng → suy đoán worker dừng.', why: 'Tập thói quen ghi lại từng bước điều tra. Khi viết root cause, bạn có nguyên liệu.' },
      { do: 'Confirm root cause bằng bằng chứng cụ thể: lệnh nào + output nào chứng minh. Ghi vào section Root cause của report.', expect: 'Hai root cause: (a) worker down → result không update; (b) vote config REDIS_HOST sai → vote không ghi được vào Redis.', why: 'Root cause phải trả lời được "tại sao" đến cấp kỹ thuật, kèm commit/log/config.' },
      { do: 'Viết Prevention: ít nhất 2 biện pháp cho mỗi root cause. Ví dụ: (1) worker cần restart policy `unless-stopped`; (2) healthcheck cho worker để phát hiện down; (3) validation env REDIS_HOST khi start vote.', expect: 'Section Prevention có action items cụ thể, không phải lời khuyên chung chung.', why: 'Prevention là phần có giá trị nhất của report — nếu không có, incident dễ lặp lại.' }
    ],
    verify: 'Bạn có file `incident-report.md` với 4 section. Timeline có timestamp chi tiết. Impact nói ngôn ngữ user. Root cause có bằng chứng log. Prevention có action cụ thể.',
    cleanup: 'Revert config: start lại worker (`docker compose start worker`), sửa REDIS_HOST về đúng, `docker compose up -d`. Hoặc `docker compose down -v` reset hoàn toàn.'
  },
  pitfalls: [
    { symptom: 'Timeline chỉ có 2 dòng: "phát hiện lỗi" và "fix xong".', cause: 'Ghi sau khi fix, chứ không ghi trong lúc điều tra. Bộ não loại bỏ các bước thử sai.', fix: 'Mở `timeline.md` ngay khi phát hiện, ghi liên tục. Dùng `date +%H:%M` ở đầu mỗi dòng. Thậm chí lệnh gõ sai cũng ghi — nó là dữ liệu.' },
    { symptom: 'Root cause viết "worker chết".', cause: 'Dừng ở triệu chứng, chưa đào tới nguyên nhân cơ bản. "Worker chết" là observation, không phải root cause.', fix: 'Hỏi "tại sao" 3 lần: tại sao worker chết? → bị stop manual. Tại sao bị stop? → operator chạy nhầm lệnh. Tại sao chạy nhầm? → không có confirm trước khi stop production. Root cause nằm ở đó.' },
    { symptom: 'Prevention viết "cẩn thận hơn" hoặc "review kỹ hơn".', cause: 'Không phải prevention — là lời khuyên đạo đức. Hệ thống không cải thiện.', fix: 'Prevention phải là action cụ thể: thêm healthcheck, thêm validation, thêm alert, thêm test. Đo được: "ai sẽ làm, deadline nào, PR nào".' }
  ],
  deepDive: [
    'Template incident report tối thiểu:\n```\n# Incident: <title ngắn>\nDate: <ngày>\nAuthor: <bạn>\nSeverity: <P1/P2/P3>\n\n## Impact\n- User-facing symptoms: ...\n- Duration: <start> - <end>\n- Affected scope: <bao nhiêu user, feature nào>\n\n## Timeline (UTC+7)\n- 15:03 - Phát hiện: user báo vote không cập nhật\n- 15:05 - Mở docker compose logs, thấy ...\n- ...\n- 15:28 - Mitigation: restart worker, verify result page cập nhật\n\n## Root cause\n- Nguyên nhân kỹ thuật: ...\n- Bằng chứng: log `...`, config `...`\n\n## Prevention\n- [ ] Action 1: owner, deadline\n- [ ] Action 2: ...\n```',
    'Kỹ thuật "5 Whys" là tool phổ biến đào root cause. Hỏi "tại sao" mỗi lần tới khi câu trả lời chạm hệ thống/quy trình chứ không phải cá nhân. Thường dừng ở 3-5 lần là đủ.'
  ],
  selfCheck: {
    question: 'Bạn viết xong incident report. Làm sao biết report đủ chất lượng để gửi đồng nghiệp?',
    answer: [
      'Checklist: (1) Người ngoài cuộc đọc Timeline có thể tái hiện điều tra; (2) Impact có số và scope cụ thể, không mơ hồ; (3) Root cause có lệnh/log chứng minh, không giả định; (4) Prevention có action và owner, không lời khuyên.',
      'Test cuối: nếu cùng sự cố xảy ra lần hai, Prevention của bạn có thực sự ngăn chặn? Nếu answer là "có thể", thì chưa đủ — phải chắc chắn. Nếu không chắc, viết lại Prevention mạnh hơn.'
    ]
  },
  references: [
    ['Google SRE: Postmortem Culture', 'https://sre.google/sre-book/postmortem-culture/'],
    ['Example Voting App', 'https://github.com/dockersamples/example-voting-app'],
    ['Atlassian: Incident postmortem template', 'https://www.atlassian.com/incident-management/postmortem/templates']
  ]
};
lessonCommands[29] = `cd example-voting-app
docker compose up -d --wait
docker compose ps
# Inject failure 1
docker compose stop worker
# Inject failure 2 (sửa env REDIS_HOST tạm thời, hoặc dùng override file)
# Điều tra
docker compose ps
docker compose logs vote --tail 50
docker compose logs worker --tail 50
docker compose logs result --tail 50
# Sau khi viết report xong, revert
docker compose start worker
docker compose up -d
# Hoặc reset hoàn toàn
# docker compose down -v`;


curriculum[30] = {
  concept: {
    paragraphs: [
      'Sau 29 bài, bạn đã va chạm phần lớn các loại lỗi Docker/Compose/CI. **Playbook cá nhân** là tài liệu riêng — không phải để nộp, không phải để public — tóm tắt những kiểm tra bạn thực sự làm khi debug. Nó khác tutorial ở chỗ nó phản ánh thói quen của bạn, mức độ tin cậy của bạn với từng công cụ. Hai người QA cùng chương 4 nên có 2 playbook khác nhau.',
      'Playbook mạnh nhất là **checklist tuần tự**, không phải prose dài. Khi production đỏ lúc 2h sáng, bạn không đọc 3 trang văn — bạn chạy checklist. Mỗi mục là một lệnh + điều kỳ vọng. "Chạy `docker ps`, thấy bao nhiêu container ở trạng thái healthy?" cho câu trả lời rõ ràng — hoặc "đủ", hoặc "thiếu X". Không có hạng mục mơ hồ.',
      'Hai confusion cốt lõi mà playbook phải nhấn mạnh với context Mac + Docker: **(a) Running ≠ Healthy** — `docker ps` hiện Up không có nghĩa service sẵn sàng; luôn kiểm healthcheck hoặc gọi endpoint; **(b) Mac localhost ≠ container localhost** — khi đứng ở terminal Mac, `localhost:8000` là port đã publish; khi đứng trong container, `localhost:8000` là chính container đó. Nhầm hai thứ này là nguồn lớn nhất của "chạy máy mình thì OK".',
      '`docker system df` là lệnh ít dùng nhưng cực giá trị. Nó cho biết dung lượng image, container, volume, build cache đang chiếm. Mac dễ hết disk vì image Docker tích luỹ nhanh. Checklist nên có dòng "mỗi tuần chạy `docker system df`, nếu Reclaimable > 5GB thì `docker system prune`". Debug một stack "khởi động chậm lạ" đôi khi hoá ra Mac sắp hết disk.'
    ],
    terms: [
      ['Playbook', 'Tài liệu cá nhân chứa checklist, pattern lệnh, bài học rút ra từ sự cố đã gặp.'],
      ['Running', 'Container có process PID 1 đang chạy. Status `Up`.'],
      ['Healthy', 'Healthcheck (nếu có) đã pass. Status `Up (healthy)`.'],
      ['Mac localhost', 'Khi đứng ở terminal Mac: port đã publish ra host.'],
      ['Container localhost', 'Khi đứng trong container: loopback của chính container đó.'],
      ['docker system df', 'Lệnh hiển thị dung lượng chiếm bởi Docker resources, có cột Reclaimable.']
    ],
    notes: [
      { title: 'Playbook sống, không chết', body: 'Mỗi lần gặp lỗi mới hoặc fix một lỗi lạ, cập nhật playbook. Sau 3 tháng bạn có công cụ mạnh hơn mọi tutorial online — vì nó khớp với stack của bạn.' }
    ]
  },
  example: {
    title: 'Khi "Up" lừa bạn',
    story: [
      'Hoà debug một stack có 6 service. `docker ps` hiện tất cả Up. Hoà kết luận "stack OK, lỗi ở test". Dành 2h sửa test. Không fix được.',
      'Hoà chạy `docker compose ps` (khác `docker ps` ở chỗ hiện cột STATUS chi tiết với healthy/unhealthy). Thấy service `backend` status là `Up (unhealthy)`. Healthcheck đang fail — stack chưa ready từ đầu, test fail đúng.',
      'Bài học vào playbook: ô kiểm số 1 — luôn `docker compose ps` chứ không chỉ `docker ps`. Ghi kèm ví dụ cụ thể để lần sau không quên.'
    ],
    insight: 'Playbook mạnh nhất khi mục trong đó là "điều bạn đã từng quên và trả giá". Lý thuyết người khác viết không dính; bài học của chính bạn dính 10 năm.'
  },
  experiment: {
    goal: 'Viết playbook cá nhân với 10-step checklist, 3 pattern lệnh thường dùng, và section "my gotchas" từ bài học của bạn.',
    setup: 'Tạo file `playbook.md` ở thư mục bạn tiện mở. Có thể trong Obsidian vault nếu dùng. Terminal sẵn sàng để test từng mục.',
    steps: [
      { do: 'Viết header và checklist 10 bước debug một stack Compose bất kỳ. Ví dụ thứ tự:\n```\n## When a stack misbehaves\n1. `docker compose ps` - tất cả service có healthy không?\n2. `docker compose logs --tail 50` - có error gần nhất không?\n3. `docker compose logs <service nghi ngờ> --since 5m` - zoom vào service\n4. `docker compose exec -T <service> env | grep -i <key quan tâm>` - env đúng chưa?\n5. `docker compose config | less` - config resolved đúng chưa?\n6. `lsof -i :<port>` - port có bị process khác giữ không?\n7. `docker network inspect <project>_default` - service có trong network không?\n8. `docker volume ls | grep <project>` - volume có tồn tại không?\n9. `curl http://localhost:<port>/<healthcheck>` - gọi được từ host không?\n10. `docker compose exec -T <client> curl http://<service>:<port>/...` - gọi được từ trong network không?\n```', expect: 'Checklist 10 mục. Thứ tự từ cao xuống thấp: trạng thái → log → env → config → network → application.', why: 'Checklist cố định thứ tự giúp bạn không nhảy cóc. Mỗi mục có lệnh cụ thể.' },
      { do: 'Thêm section "Running vs Healthy":\n```\n## Running vs Healthy\n- `Up` = PID 1 còn sống. Không có nghĩa app ready.\n- `Up (healthy)` = healthcheck pass. Service thực sự nhận request.\n- `Up (unhealthy)` = healthcheck fail. Đừng gửi traffic vào.\n- Compose `--wait` chờ healthy, không chỉ Up.\n- Không có healthcheck trong yaml = không bao giờ "healthy" — chỉ "Up".\n```', expect: 'Section rõ 5 trạng thái.', why: 'Sự nhầm lẫn này đã tốn bạn và đồng nghiệp bạn nhiều giờ. Viết xuống để lần sau mở là nhớ.' },
      { do: 'Thêm section "Mac localhost vs container localhost":\n```\n## Mac localhost vs container localhost\n- Terminal Mac: `localhost:8000` = port publish của Docker. Cần có `-p 8000:8000`.\n- Trong container: `localhost:8000` = bản thân container đó. Service khác không trả lời.\n- Giữa 2 container cùng network: dùng tên service `http://backend:8000`.\n- Container Playwright share network namespace với backend: `localhost:8000` của Playwright = của backend.\n- Khi test không kết nối được: hỏi "test đang chạy ở đâu?" trước khi hỏi "service có live không?"\n```', expect: 'Section 5 gạch đầu dòng về network context.', why: 'Đây là confusion kinh điển. Giải thích ngắn gọn cho chính bạn lần sau.' },
      { do: 'Thêm pattern lệnh hay dùng:\n```\n## Quick patterns\n- Smoke endpoint từ trong network: `docker compose exec -T backend python -c "import urllib.request; print(urllib.request.urlopen(\'http://backend:8000/api/v1/utils/health-check/\').read())"`\n- Logs theo thời gian: `docker compose logs --since 2024-12-12T15:00:00 --until 2024-12-12T15:30:00`\n- Clean dọn tất cả stack cùng prefix: `for p in $(docker compose ls -q | grep ^qa-); do docker compose -p $p down -v; done`\n- Kiểm tra disk Docker: `docker system df`\n- Giải phóng nếu cần: `docker system prune --volumes` (CẨN THẬN)\n```', expect: 'Section 5 pattern có thể copy-paste.', why: 'Lệnh dài hay dùng cần có sẵn để copy. Gõ lại mỗi lần tốn thời gian và dễ sai.' },
      { do: 'Chạy `docker system df` xem hiện trạng Mac.', expect: 'Bảng 4 dòng: Images, Containers, Local Volumes, Build Cache. Cột RECLAIMABLE cho biết có bao nhiêu dung lượng xoá được.', why: 'Chạy thực tế một lần để quen output. Cập nhật playbook với số cụ thể của bạn.' },
      { do: 'Thêm section "My gotchas" ghi 3 lỗi bạn đã mất nhiều thời gian nhất trong khoá này. Mỗi gotcha: triệu chứng + nguyên nhân + fix trong 1-2 câu.', expect: 'Section cá nhân hoá. Ví dụ: "Compose up không recreate container khi sửa .env → cần `up -d <service>`, không phải `restart`".', why: 'Phần giá trị nhất của playbook. Chỉ bạn biết điểm mù của chính mình.' }
    ],
    verify: 'File `playbook.md` có ít nhất: 10-step checklist, Running vs Healthy, Mac vs container localhost, 5 pattern lệnh, section My gotchas. Bạn test thử 3 lệnh trong file — chúng chạy đúng.',
    cleanup: 'Lưu playbook ở chỗ bạn luôn mở được: Obsidian vault, GitHub repo riêng, hoặc `~/notes/`. Đừng để nó chìm trong `~/Downloads`.'
  },
  pitfalls: [
    { symptom: 'Playbook viết xong, 2 tuần sau không mở lại.', cause: 'Lưu chỗ khó tìm hoặc không link vào workflow thường ngày.', fix: 'Pin vào terminal: alias `pb="code ~/notes/playbook.md"`. Hoặc để shortcut trong Obsidian. Playbook không mở = không tồn tại.' },
    { symptom: 'Playbook sao chép y nguyên tutorial trên mạng.', cause: 'Chưa cá nhân hoá — mới chỉ sưu tầm, chưa tiêu hoá.', fix: 'Viết bằng ngôn ngữ của chính bạn, dùng ví dụ từ stack bạn làm. Nếu mục nào không áp dụng cho bạn, xoá — ngắn mà đúng hơn dài mà lạ.' },
    { symptom: '`docker system prune` xoá mất image mà team khác đang dùng chung trên server dev.', cause: 'Chạy prune mà không check context. Prune xoá tất cả image không tag cho container đang chạy.', fix: 'Trên máy cá nhân OK, trên server shared không bao giờ prune mà không thông báo. Playbook phải đánh dấu lệnh "nguy hiểm" bằng emoji/warning rõ.' }
  ],
  deepDive: [
    'Playbook nên có version — khi stack đổi version lớn (ví dụ Compose v2 → v3), review lại toàn bộ playbook để cập nhật syntax. Dùng git cho playbook cá nhân: commit mỗi lần sửa, lịch sử cho thấy knowledge của bạn phát triển thế nào.',
    'Cấp độ cao hơn: playbook team, có share bộ pattern lệnh. Khác playbook cá nhân ở chỗ nó cần review và consensus. Nhưng không thay thế playbook cá nhân — hai thứ tồn tại song song.'
  ],
  selfCheck: {
    question: 'Khi thử một pattern trong playbook mà nó không hoạt động như mô tả, bạn làm gì?',
    answer: [
      'Không "cho qua". Mở playbook, sửa ngay. Có thể: (a) pattern sai từ đầu — viết lại; (b) context đổi (ví dụ Compose v2 đổi flag) — note version; (c) môi trường của bạn khác — thêm điều kiện áp dụng.',
      'Playbook giảm giá trị rất nhanh nếu có mục không chạy. Giữ nó "chạy 100%" là bắt buộc. Thà có 5 mục đúng còn hơn 20 mục nửa đúng.'
    ]
  },
  references: [
    ['Docker Docs: docker system df', 'https://docs.docker.com/reference/cli/docker/system/df/'],
    ['Docker Compose: ps output format', 'https://docs.docker.com/reference/cli/docker/compose/ps/'],
    ['Google SRE: Playbooks', 'https://sre.google/sre-book/accelerating-sre-on-call/']
  ]
};
lessonCommands[30] = `# Tạo playbook ở chỗ bạn luôn truy cập
mkdir -p ~/notes
touch ~/notes/playbook.md

# Kiểm tra hiện trạng Docker
docker system df
docker compose ps
docker ps --format "table {{.Names}}\\t{{.Status}}"

# Pattern debug thường dùng
docker compose logs --tail 50
docker compose logs --since 10m <service>
docker compose exec -T <service> env

# Dọn khi an toàn (CẨN THẬN trên máy shared)
docker system df
# docker system prune --volumes`;
