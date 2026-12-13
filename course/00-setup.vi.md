# 0. Setup — Cài OrbStack và chạy container đầu tiên

**Mục tiêu:** Có OrbStack chạy trên máy Mac. Xác nhận Terminal của bạn "nói chuyện được" với Docker. Chạy container `hello-world` để chắc chắn mọi thứ sẵn sàng cho các module sau.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Terminal** | Cửa sổ gõ lệnh trên Mac. Bật bằng Spotlight → gõ "Terminal" → Enter. |
| **CLI** | Command Line Interface — chương trình nhận lệnh gõ tay. Docker có CLI tên là `docker`. |
| **Docker** | Phần mềm chạy ứng dụng trong "hộp cách ly" gọi là container. Module 01 sẽ giải thích kỹ. |
| **Container** | Một "hộp" chứa app và tất cả thứ app cần để chạy. Module 01 giải thích đầy đủ. |
| **Engine** | Phần Docker chạy nền, thực sự tạo và quản lý container. Khác với CLI (chỉ nhận lệnh). |
| **OrbStack** | Phần mềm chạy Docker Engine trên Mac. Thay cho Docker Desktop, nhẹ hơn. |
| **Image** | "Khuôn" để tạo container. Module 01 giải thích. Bây giờ cứ coi như file cài đặt. |
| **PATH** | Danh sách thư mục mà Terminal tìm chương trình trong đó. Cài đặt đúng thì gõ `docker` chạy được ngay. |

## 🧠 Hiểu "CLI và Engine" trước khi cài

Đây là chỗ nhiều người mới nhầm. Hãy dùng analogy đơn giản:

> [!IMPORTANT]
> **Analogy — Nhân viên lễ tân và nhà bếp**
>
> Bạn vào một nhà hàng. Nhân viên lễ tân ra đón, nhận gọi món. Nhưng **nhân viên lễ tân không nấu**. Họ ghi order, chuyển vào nhà bếp. **Nhà bếp** mới là chỗ thức ăn được làm ra.
>
> Docker CLI (`docker` trong Terminal) = **nhân viên lễ tân**. Nhận lệnh bạn gõ.
> Docker Engine = **nhà bếp**. Thực sự tạo container, pull image, chạy process.
>
> Nếu nhà bếp đóng cửa (Engine không chạy), lễ tân vẫn đứng đó, vẫn nói chuyện được — nhưng gọi món thì không có.

Trên **Linux**, nhà bếp (Engine) chạy thẳng trong máy — không có lớp ngăn cách.

Trên **Mac**, nhà bếp cần kernel Linux để chạy, mà Mac không có kernel Linux. Nên ta cần một **máy ảo Linux nhỏ** làm "nhà bếp". **OrbStack** làm việc đó — nó bật máy ảo Linux lên, đặt Docker Engine vào đó, và kết nối CLI trên Mac với Engine trong máy ảo. Bạn không thấy máy ảo, cứ gõ lệnh như bình thường.

```mermaid
flowchart LR
    U[Bạn gõ lệnh] --> CLI[Docker CLI<br/>trên Mac]
    CLI -->|qua socket| Eng[Docker Engine<br/>trong máy ảo Linux]
    OrbStack(((OrbStack<br/>máy ảo Linux))) -.chứa.- Eng
    Eng --> C[Container<br/>thực sự chạy]

    style U fill:#d4edda,stroke:#155724,color:#000
    style CLI fill:#d1ecf1,stroke:#0c5460,color:#000
    style Eng fill:#fff3cd,stroke:#856404,color:#000
    style C fill:#f8d7da,stroke:#721c24,color:#000
```

## 📥 Cài OrbStack

### Bước 1 — Tải và cài

Vào [orbstack.dev](https://orbstack.dev/download) → bấm **Download for Mac** → chạy file `.dmg` → kéo icon OrbStack vào Applications. Y như cài app Mac bình thường.

> [!NOTE]
> Nếu bạn dùng Homebrew (chưa biết là gì cũng không sao, bỏ qua), có thể cài nhanh bằng `brew install orbstack`. Kết quả tương đương.

### Bước 2 — Mở OrbStack lần đầu

Mở Launchpad → bấm vào biểu tượng OrbStack. Lần đầu, OrbStack hỏi mấy câu setup:

- Chọn **Docker** (không cần Linux machines nếu bạn chỉ học Docker).
- Có thể bỏ qua các mục Pro/subscription — phần free đủ cho toàn course.
- OrbStack tự thêm `docker` vào PATH. Nếu nó hỏi quyền sửa shell config, đồng ý.

Chờ icon trên menu bar (góc phải trên màn hình) chuyển sang trạng thái sẵn sàng (biểu tượng không còn quay). Mất ~10-30 giây lần đầu.

### Bước 3 — Mở Terminal

Nếu chưa biết cách:

- Nhấn `⌘ + Space` (Spotlight) → gõ `Terminal` → Enter.
- Một cửa sổ đen (hoặc trắng, tuỳ theme Mac của bạn) mở ra, có dấu nhắc kiểu `username@MacBook ~ %`. Đây là chỗ bạn gõ lệnh.

> [!TIP]
> Suốt course, khi tôi viết "chạy `docker info`", nghĩa là: trong Terminal, gõ `docker info` rồi Enter.

## ✅ Xác nhận CLI nói chuyện được với Engine

Đây là bước **quan trọng nhất** trước khi học bất cứ thứ gì. Nếu bước này không pass, mọi bài sau sẽ lỗi.

### Lệnh 1 — Phiên bản CLI

```bash
docker --version
# Docker version 26.1.0, build XXXXXX
```

Giải thích: `docker --version` chỉ đọc chuỗi version được **nhúng trong file `docker`**. Nó **không cần** Engine. Lệnh này in version thành công không có nghĩa là Docker hoạt động — chỉ có nghĩa là bạn cài CLI đúng chỗ.

> [!WARNING]
> Đừng dừng ở đây. Nhiều người thấy `docker --version` chạy được là nghĩ "xong rồi" — xong chạy `docker run` thì treo. Phải làm tiếp 2 lệnh dưới.

### Lệnh 2 — Context (đường chỉ CLI tới Engine)

```bash
docker context ls
# NAME       DESCRIPTION                              DOCKER ENDPOINT
# default    Current DOCKER_HOST based configuration  unix:///var/run/docker.sock
# orbstack * OrbStack                                 unix:///Users/.../orbstack.sock
```

Giải thích từng cột:
- **NAME** — tên context. `*` là context đang được dùng.
- **DESCRIPTION** — chú thích.
- **DOCKER ENDPOINT** — địa chỉ socket (kênh để CLI gửi lệnh tới Engine). Với OrbStack, là một file socket trong thư mục home của bạn.

**Kỳ vọng:** dấu `*` ở dòng `orbstack`. Nếu dấu `*` ở `default`, OrbStack chưa set làm mặc định — sửa bằng:

```bash
docker context use orbstack
```

> [!NOTE]
> **Context** = cài đặt chỉ cho CLI biết Engine ở đâu. Bạn có thể có nhiều context (một cho OrbStack, một cho server công ty, một cho máy đồng nghiệp). Đổi context = đổi "nhà bếp" mà CLI gửi order tới. Mọi bài trong course dùng context `orbstack`.

### Lệnh 3 — Engine thực sự trả lời

```bash
docker info
```

Lệnh này **hỏi Engine** và in ra rất nhiều thông tin. Bạn cần nhìn thấy **phần Server**:

```
Client:
 Version: 26.1.0
 Context: orbstack
 ...

Server:                                   # ← quan trọng: phần này phải có
 Server Version: 26.1.0
 Storage Driver: overlayfs
 Operating System: OrbStack
 Kernel Version: 6.10.x-orbstack
 ...
```

**Nếu bạn thấy phần `Server` với `Operating System: OrbStack`** → CLI đã nói chuyện được với Engine. ✅ Pass.

**Nếu bạn thấy** `Cannot connect to the Docker daemon` hoặc tương tự → không pass, xem phần troubleshoot dưới.

### Lệnh 4 — Smoke test end-to-end

```bash
docker run --rm hello-world
```

Giải thích cờ:
- `run` = tạo container mới từ image và chạy.
- `--rm` = tự xoá container khi chạy xong, không để lại rác.
- `hello-world` = tên image (một image chính thức của Docker chỉ in thông điệp chào).

Nếu mọi thứ ổn, bạn thấy:

```
Unable to find image 'hello-world:latest' locally     # chưa có → pull về
latest: Pulling from library/hello-world
...
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.
...
```

🎉 Nếu thấy `Hello from Docker!` → setup hoàn tất. Chuyển qua [01-docker-la-gi.vi.md](01-docker-la-gi.vi.md).

## 🚑 Troubleshoot: 3 lỗi phổ biến nhất

### Lỗi A — `command not found: docker`

**Triệu chứng:**
```
zsh: command not found: docker
```

**Nghĩa:** Terminal không biết file `docker` nằm đâu — PATH chưa có.

**Fix:**
- Đóng Terminal, mở lại (PATH chỉ được cập nhật khi Terminal mới bật).
- Nếu vẫn lỗi, mở OrbStack → Settings → System → đảm bảo "Use OrbStack as default Docker" được bật.
- Nếu vẫn lỗi, thử đường dẫn tuyệt đối: `/Applications/OrbStack.app/Contents/MacOS/xbin/docker --version`. Nếu lệnh này chạy, chứng tỏ OrbStack cài rồi nhưng PATH chưa thêm — khởi động lại Mac là xong.

### Lỗi B — `Cannot connect to the Docker daemon`

**Triệu chứng:**
```
Cannot connect to the Docker daemon at unix:///var/run/docker.sock.
Is the docker daemon running?
```

**Nghĩa:** CLI đã tìm được chương trình `docker` nhưng không kết nối được tới Engine. Thường do một trong hai:

**Fix 1 — OrbStack chưa chạy:**
Mở app OrbStack, chờ icon menu bar sẵn sàng. Thử lại.

**Fix 2 — Context sai (hay gặp nhất):**
`unix:///var/run/docker.sock` là socket của Docker Desktop, không phải OrbStack. Nghĩa là context đang trỏ sai.

```bash
docker context ls              # xem dấu * đang ở đâu
docker context use orbstack    # chuyển về OrbStack
docker info                    # thử lại
```

### Lỗi C — Server thấy `Operating System: Docker Desktop` không phải `OrbStack`

**Triệu chứng:** `docker info` chạy, có Server, nhưng OS lại là `Docker Desktop` dù bạn đang mở OrbStack.

**Nghĩa:** Docker Desktop cũ còn chạy ở đâu đó, hoặc PATH ưu tiên Docker Desktop.

**Fix:**
- Quit hoàn toàn Docker Desktop (icon menu bar → Quit).
- `docker context use orbstack`.
- Nếu cài cả hai và muốn gỡ Docker Desktop: Applications → Docker → kéo vào Trash. OrbStack sẽ tự thành mặc định.

## 🧪 Lab chaos — Thứ Hai sáng, Docker "tự dưng hỏng"

Tình huống: thứ Hai sáng, bạn mở Mac sau cuối tuần. Terminal cũ còn mở từ Chủ Nhật. Gõ `docker ps` — báo lỗi. Hoảng? Đừng. Đây là bài luyện thói quen debug.

### Act 1 — Quan sát trước, đoán sau

Đừng vội chạy `brew reinstall docker` hay "cài lại cho chắc". Thu thập bằng chứng:

```bash
docker --version       # CLI còn không?
docker context ls      # context nào đang active?
docker info            # Engine trả lời không?
```

Chỉ cần 3 lệnh này là biết vấn đề ở đâu. Ghi lại output cho mỗi lệnh (copy vào Notes app).

### Act 2 — Xác định tầng lỗi

Căn cứ output, tick vào bảng:

| Triệu chứng | Tầng lỗi | Fix nhanh |
| --- | --- | --- |
| `docker --version` lỗi `command not found` | PATH / cài đặt | Mở Terminal mới, hoặc restart Mac |
| `docker --version` OK, `docker info` báo không kết nối | OrbStack chưa chạy | Mở OrbStack, chờ sẵn sàng |
| `docker info` OK nhưng `OS: Docker Desktop` | Context sai | `docker context use orbstack` |
| Tất cả OK, nhưng `docker ps` báo container lạ | Context trỏ máy khác | Chắc chắn bạn dùng context đúng |

### Act 3 — Khôi phục có kiểm chứng

Sửa xong, **không** tuyên bố "fixed" ngay. Chạy smoke test lại:

```bash
docker run --rm hello-world
```

Thấy `Hello from Docker!` → mới coi là xong. Thấy lỗi khác → quay lại Act 1 cho vòng debug mới.

> [!TIP]
> Mỗi lần "Docker tự dưng hỏng" trong công việc thật, hãy làm đúng 3 Act này. Trong 95% trường hợp, bạn fix được trong 2 phút mà không cần cài lại.

## ✅ Check — bạn đã sẵn sàng cho Module 01?

Tick từng dòng:

- [ ] `docker --version` in ra một số version.
- [ ] `docker context ls` có dòng `orbstack` với dấu `*`.
- [ ] `docker info` in ra phần `Server` với `Operating System: OrbStack`.
- [ ] `docker run --rm hello-world` in ra `Hello from Docker!`.
- [ ] Bạn giải thích được (bằng lời thường) khác biệt giữa **CLI** và **Engine**.
- [ ] Bạn biết **context** là gì và lệnh nào đổi context.

4 dòng đầu PASS = thiết bị sẵn sàng. 2 dòng cuối PASS = tư duy sẵn sàng.

## 📚 Đọc thêm

- [OrbStack Docs — Docker containers](https://docs.orbstack.dev/docker/) — cách OrbStack chạy Docker.
- [Docker Docs — Install Docker Engine](https://docs.docker.com/engine/install/) — cài trên Linux/Windows nếu bạn chuyển sang OS khác.
- [Docker Docs — Context](https://docs.docker.com/engine/manage-resources/contexts/) — nâng cao: dùng SSH context để quản lý server xa.

---

**Tiếp theo:** [Module 01 — Docker là gì](01-docker-la-gi.vi.md)
