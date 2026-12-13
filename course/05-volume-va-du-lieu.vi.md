# 5. Volume và dữ liệu

**Mục tiêu:** Sau module này, bạn **không còn mất dữ liệu** khi xoá container. Bạn phân biệt được **named volume** với **bind mount**, biết khi nào dùng cái nào. Bạn backup được một volume ra file tar rồi restore vào volume mới, và hiểu vì sao `docker compose down -v` là một lệnh **nguy hiểm** cần đọc kỹ trước khi gõ.

Module này **chạm vào dữ liệu**. Dữ liệu mất là mất thật — khác với image hay container, Docker không có "reflog" cho volume. Hãy đọc cả **cảnh báo** trong các khung `[!WARNING]` / `[!CAUTION]`, đừng bỏ qua.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Container writable layer** | Lớp "ghi tạm" riêng của mỗi container. Container ghi file ở đây, nhưng **mất hẳn** khi container bị xoá. |
| **Volume** | "Hộc đồ chung" do Docker tự quản lý. Container đến mount vào, container đi, volume **ở lại**. Mặc định lưu trong VM Linux của OrbStack. |
| **Named volume** | Volume có **tên** (vd `pg-data`). Bạn tham chiếu bằng tên — không cần biết file nằm đâu trên đĩa. |
| **Bind mount** | "Dán" một thư mục trên **Mac của bạn** vào một đường dẫn trong container. Bạn sửa file trên Mac, container thấy ngay. |
| **Mount** | "Gắn" một hộc chứa vào một **vị trí** trong container (vd gắn volume `pg-data` vào `/var/lib/postgresql/data`). |
| **tmpfs** | "Ghi tạm vào RAM" — nhanh nhưng mất khi container stop. Không học kỹ ở module này. |
| **Persistent** (bền) | Dữ liệu sống qua lần tạo lại container. Volume là persistent, container writable layer thì không. |
| **Backup** | Chép dữ liệu ra một nơi khác để nhỡ hỏng còn khôi phục được. |
| **Restore** | Đưa dữ liệu từ bản backup vào chỗ mới (hoặc chỗ cũ). |
| **Hot reload** | Tính năng của dev server: bạn sửa code trên máy, app trong container tự nhận code mới mà không cần build lại. |
| **tar** | Lệnh Linux gói nhiều file thành **một** file `.tar` (hoặc nén thành `.tar.gz`). Giống file zip nhưng đơn giản hơn. |
| **Sentinel file** | File "cờ đánh dấu" để kiểm tra một việc đã làm xong. Ví dụ tạo file `backup-ok` nghĩa là bản backup đã hoàn thiện. |

## 🔥 Vấn đề — container bị xoá, dữ liệu bay theo

Trước khi học volume, phải **thấy đau** mới nhớ. Hãy nhìn tình huống này:

**🎬 Scenario — "Mất todo list sau 10 phút gõ"**

Bạn chạy một app todo chạy trong container. Mở trình duyệt, gõ 10 todo quan trọng. App lưu dữ liệu vào file SQLite bên trong container ở đường dẫn `/etc/todos/todo.db`. Bạn hài lòng:

```bash
docker rm -f todo-app
# container bị xoá, DB mất theo luôn
docker run -d --name todo-app -p 3000:3000 getting-started-todo
# container MỚI, DB rỗng
```

Mở lại trang → **todo list trống trơn**. Bạn không hề "chạm" vào DB, chỉ xoá container và tạo container mới từ **cùng image**. Dữ liệu vẫn mất.

> [!IMPORTANT]
> **Nguyên nhân gốc:** mỗi container có một "lớp writable" **riêng, ngắn ngày**. Container xoá = lớp writable xoá = file trong lớp đó xoá.
>
> Image chỉ chứa code + thư viện (read-only). DB bạn tạo ra lúc chạy không nằm trong image — nó nằm trong lớp writable của **container cụ thể** vừa bị xoá.

Vậy nên **không nên** lưu dữ liệu quan trọng trong container writable layer. Cần một "hộc đồ" riêng, **sống bên ngoài** container. Đó chính là **volume**.

## 📦 Named volume — "hộc đồ chung" do Docker quản lý

Analogy đơn giản nhất:

> [!IMPORTANT]
> **Analogy — hộc đồ chung trong phòng ký túc xá**
>
> Tưởng tượng ký túc xá nhiều phòng (các container). Mỗi phòng có **đồ cá nhân riêng** (writable layer). Khi sinh viên ra trường (container bị xoá), đồ trong phòng bị dọn.
>
> Nhưng ký túc xá có **hộc đồ chung ngoài hành lang** — nhà trường quản lý. Sinh viên gửi đồ quan trọng vào đó (sách giáo khoa, kỷ niệm chương). Sinh viên này ra trường, hộc vẫn còn. Sinh viên mới vào phòng, mở hộc, thấy đồ cũ còn nguyên.
>
> **Named volume = hộc đồ chung đó.** Nó sống độc lập với container. Container chỉ **mount vào** để đọc/ghi.

Lưu ý: hộc đồ là **của Docker quản lý**, không phải của bạn — bạn không cần biết file nằm đâu trên đĩa (thực ra nằm trong VM Linux của OrbStack).

```mermaid
flowchart LR
    C1[Container<br/>todo-app v1] -->|mount vào<br/>/etc/todos| V[(Volume:<br/>todo-data)]
    C2[Container<br/>todo-app v2<br/>vừa tạo lại] -->|mount cùng<br/>/etc/todos| V
    V -.->|lưu trữ thật trên| D[VM Linux<br/>của OrbStack]

    style C1 fill:#d4edda,stroke:#155724,color:#000
    style C2 fill:#d4edda,stroke:#155724,color:#000
    style V fill:#fff3cd,stroke:#856404,color:#000
    style D fill:#d1ecf1,stroke:#0c5460,color:#000
```

Container v1 bị xoá, volume `todo-data` vẫn còn. Container v2 mount vào cùng volume → thấy đủ dữ liệu cũ.

### Lệnh làm việc với volume

```bash
docker volume create todo-data
# tạo volume tên "todo-data"; Docker tự quản lý vị trí trên đĩa

docker volume ls
# liệt kê tất cả volume hiện có trên máy
# DRIVER    VOLUME NAME
# local     todo-data

docker volume inspect todo-data
# in ra JSON mô tả volume: ngày tạo, driver, Mountpoint (đường dẫn thật trong VM Linux)

docker volume rm todo-data
# xoá volume; CẢNH BÁO: dữ liệu bên trong mất luôn, không undo
```

> [!TIP]
> Không cần `docker volume create` trước. Nếu bạn `docker run -v todo-data:/etc/todos ...` mà `todo-data` chưa tồn tại, Docker **tự tạo** volume đó. Lệnh `create` chỉ hữu ích khi muốn tạo trước để kiểm tra.

### Cú pháp mount volume vào container

```bash
docker run -d --name todo-app \
  -p 3000:3000 \
  -v todo-data:/etc/todos \
  getting-started-todo
```

Giải thích từng flag:
- `-d` = chạy nền (detached).
- `--name todo-app` = đặt tên dễ nhớ cho container.
- `-p 3000:3000` = chuyển cổng 3000 máy Mac vào cổng 3000 trong container.
- `-v todo-data:/etc/todos` = **mount** volume tên `todo-data` vào đường dẫn `/etc/todos` **bên trong** container. Bây giờ mọi file app ghi vào `/etc/todos` thực ra ghi vào volume `todo-data`.
- `getting-started-todo` = image chạy.

Dấu `:` chia 2 phần. **Bên trái** `todo-data` là tên volume (Docker quản lý); **bên phải** `/etc/todos` là đường dẫn trong container.

### Scenario — "Volume cứu todo list"

**🎬 Scenario — "Làm lại cảnh mất data, lần này có volume"**

```bash
docker run -d --name todo-app -p 3000:3000 \
  -v todo-data:/etc/todos \
  getting-started-todo
# gõ 10 todo vào trình duyệt...

docker rm -f todo-app
# container bị xoá; nhưng volume todo-data vẫn còn

docker volume ls
# volume todo-data còn nguyên

docker run -d --name todo-app -p 3000:3000 \
  -v todo-data:/etc/todos \
  getting-started-todo
# container MỚI, nhưng mount LẠI vào volume cũ
# → mở trình duyệt, 10 todo còn nguyên
```

Khác biệt duy nhất so với scenario trước: thêm `-v todo-data:/etc/todos`. Dữ liệu được cứu.

## 🧷 Bind mount — "dán" thư mục Mac vào container

Named volume do **Docker quản lý**. Có trường hợp bạn muốn **tự quản lý**: dùng thư mục của Mac bạn, container "thấy" thư mục đó. Đây là **bind mount**.

> [!IMPORTANT]
> **Analogy — gửi hộc đồ cá nhân của mình vào ký túc xá**
>
> Named volume = hộc đồ của nhà trường. Bạn gửi vào, nhà trường quản lý.
>
> Bind mount = bạn mang **tủ đồ nhà mình** vào phòng ký túc. Bạn vẫn sở hữu tủ, bạn biết nó ở đâu, bạn sửa đồ bên trong bất cứ lúc nào từ bên ngoài. Container nhìn thấy đúng cái tủ đó.

Khi nào dùng bind mount?
- **Dev hot reload**: sửa file code trên Mac bằng VS Code, app Python/Node trong container thấy ngay, reload.
- **Cần vào file từ Mac**: xem log, kiểm tra config.

Khi nào **không** dùng bind mount?
- Database production (postgres, mysql). Vì sao? Vì OS của Mac khác OS Linux trong container → permission, lock file đôi khi lệch, DB dễ corrupt. Dùng **named volume** cho DB.

### Cú pháp bind mount

```bash
docker run -d --name web \
  -p 8080:80 \
  -v /Users/ban/my-site:/usr/share/nginx/html \
  nginx:alpine
```

- `-v /Users/ban/my-site:/usr/share/nginx/html` = **bind mount** thư mục `/Users/ban/my-site` **trên Mac** vào `/usr/share/nginx/html` **trong container**.

Cách Docker phân biệt bind mount với named volume: nếu phần bên trái bắt đầu bằng `/` hoặc `./` → bind mount; nếu không → named volume.

| Cú pháp | Loại | Ghi chú |
| --- | --- | --- |
| `-v todo-data:/etc/todos` | Named volume | `todo-data` là tên, Docker quản lý |
| `-v /Users/ban/x:/app` | Bind mount | đường dẫn tuyệt đối trên Mac |
| `-v ./site:/html` | Bind mount | đường dẫn tương đối (từ thư mục đang đứng) |
| `-v $(pwd)/app:/app` | Bind mount | thư mục hiện tại |

> [!TIP]
> Trong Compose (học ở [Module 04](04-compose-nhieu-service.vi.md)), cú pháp giống. Named volume phải khai báo trong block `volumes:` ở cuối file; bind mount không cần.

### Bảng so sánh — hãy thuộc

| | Named volume | Bind mount |
| --- | --- | --- |
| **Ai quản lý** | Docker | Bạn (Mac) |
| **File nằm đâu** | Trong VM Linux của OrbStack (ẩn) | Thư mục Mac bạn chọn |
| **Dùng cho** | DB, data persistence | Dev code (hot reload), xem log từ host |
| **Portable** (chuyển máy) | Có (export/import volume) | Phải chép thư mục Mac qua |
| **Performance trên Mac** | Tốt | Tương đối, lớn thì chậm |
| **Rủi ro lệch permission** | Thấp | Cao hơn (OS khác nhau) |

## 📝 Compose và volume — nhanh gọn

Trong `docker-compose.yml`, khai báo named volume như sau:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: lab
    volumes:
      - pg-data:/var/lib/postgresql/data   # named volume
  web:
    image: my-site
    volumes:
      - ./site:/usr/share/nginx/html       # bind mount (đường dẫn tương đối)

volumes:
  pg-data:                                  # khai báo named volume ở cuối
```

Giải thích:
- Block `services.db.volumes` liệt kê các mount cho service `db`. `pg-data:/var/lib/postgresql/data` mount volume `pg-data` vào đường dẫn data mặc định của PostgreSQL.
- Service `web` bind mount thư mục `./site` (cùng thư mục với file compose) vào `/usr/share/nginx/html`.
- Block `volumes:` ở **cuối file** khai báo `pg-data` là named volume. **Phải có** dòng này, nếu không Compose báo lỗi "volume not declared".

### `docker compose down` vs `docker compose down -v` — ĐỌC KỸ

> [!CAUTION]
> **Đây là chỗ dễ mất data nhất.** Đọc 2 lần:
>
> - `docker compose down` → **dừng + xoá container**, **GIỮ** volume (dữ liệu an toàn).
> - `docker compose down -v` → **dừng + xoá container + XOÁ VOLUME** (dữ liệu **mất vĩnh viễn**).

Flag `-v` (viết tắt của `--volumes`) rất nhỏ mà hậu quả rất lớn. Trong lab cho phép dùng vì data chỉ là demo; **trong công việc thật**, hiếm khi cần `-v`.

> [!WARNING]
> Lệnh `docker compose down -v` **không hỏi lại**, không undo. Volume bị xoá là **mất**. Trước khi gõ, trả lời: "Nếu volume này mất, có ai cần nó không?" Nếu không chắc → **đừng gõ `-v`**.

Minh hoạ:

```mermaid
flowchart TD
    Start[Stack đang chạy<br/>service + volume] --> Q{Lệnh gì?}
    Q -->|docker compose down| A[Container bị xoá<br/>Volume CÒN NGUYÊN]
    Q -->|docker compose down -v| B[Container bị xoá<br/>Volume BỊ XOÁ<br/>Data MẤT]
    A -->|docker compose up -d| C[Container mới mount volume cũ<br/>Data còn]
    B -->|docker compose up -d| D[Container mới mount volume RỖNG<br/>Data không còn]

    style A fill:#d4edda,stroke:#155724,color:#000
    style B fill:#f8d7da,stroke:#721c24,color:#000
    style C fill:#d4edda,stroke:#155724,color:#000
    style D fill:#f8d7da,stroke:#721c24,color:#000
```

## 💾 Backup và restore volume — pattern tar round-trip

Volume là nơi lưu data quan trọng → cần biết cách **backup**. Docker không có lệnh "backup volume" riêng. Ta dùng mẹo: **chạy một container tạm** mount volume đó + mount thư mục Mac → dùng lệnh `tar` gói data ra file.

### Pattern — backup

```bash
docker run --rm \
  -v docker-lab-backup-source:/data \
  -v $(pwd)/backup:/backup \
  alpine \
  tar czf /backup/data.tar.gz -C /data .
```

Giải thích từng flag (chậm thôi):
- `docker run` = chạy container.
- `--rm` = tự xoá container khi xong. Vì đây là container **chỉ dùng 1 lần** để backup, không cần giữ.
- `-v docker-lab-backup-source:/data` = mount volume cần backup (tên `docker-lab-backup-source`) vào `/data` trong container.
- `-v $(pwd)/backup:/backup` = bind mount thư mục `./backup` trên Mac (tạo trước nếu chưa có) vào `/backup` trong container. Đây là nơi file tar sẽ xuất ra.
- `alpine` = image Linux rất nhẹ (vài MB), có sẵn lệnh `tar`.
- `tar czf /backup/data.tar.gz -C /data .` = lệnh chạy trong container:
  - `tar` = lệnh nén/gói.
  - `c` = create (tạo archive mới).
  - `z` = gzip (nén).
  - `f /backup/data.tar.gz` = xuất ra file `data.tar.gz` trong `/backup` (= `./backup` trên Mac).
  - `-C /data` = "đổi thư mục sang `/data` trước khi gói" (để trong tar không có path lồng nhiều cấp).
  - `.` = gói **tất cả** trong thư mục đó.

Xong lệnh → trên Mac có file `./backup/data.tar.gz`. Đó là bản backup.

### Pattern — restore vào volume mới

```bash
docker volume create docker-lab-backup-restored

docker run --rm \
  -v docker-lab-backup-restored:/data \
  -v $(pwd)/backup:/backup \
  alpine \
  sh -c "cd /data && tar xzf /backup/data.tar.gz && touch /data/docker-lab-backup-ok"
```

Giải thích:
- Tạo volume **mới** `docker-lab-backup-restored` để restore vào. Giữ volume cũ không động — đây là **nguyên tắc**: restore vào nơi khác, verify, mới chuyển đổi.
- Container tạm mount cả volume mới và thư mục backup trên Mac.
- `sh -c "..."` = chạy một chuỗi lệnh shell:
  - `cd /data` = vào thư mục volume mới.
  - `tar xzf /backup/data.tar.gz` = `x` = extract (giải nén).
  - `touch /data/docker-lab-backup-ok` = tạo **sentinel file** tên `docker-lab-backup-ok` → nếu file này có trong volume, nghĩa là restore đã chạy xong. Lần sau chỉ cần `ls` thấy file này là biết "ok, đã restore".

> [!TIP]
> **Sentinel file** là mẹo nhỏ nhưng cứu mạng. Nếu restore fail giữa chừng (tar đổ lỗi, hết dung lượng), file sentinel **không được tạo** → bạn biết ngay là restore chưa hoàn thiện. Đừng rely vào "lệnh chạy xong là ổn" — kiểm tra bằng bằng chứng.

### Verify restore

```bash
docker run --rm \
  -v docker-lab-backup-restored:/data \
  alpine \
  ls -la /data
# trong danh sách phải thấy docker-lab-backup-ok
# và các file data gốc
```

### Sơ đồ round-trip

```mermaid
flowchart LR
    V1[(Volume gốc:<br/>docker-lab-<br/>backup-source)]
    TAR[./backup/<br/>data.tar.gz<br/>trên Mac]
    V2[(Volume mới:<br/>docker-lab-<br/>backup-restored)]

    V1 -->|container tạm +<br/>tar czf| TAR
    TAR -->|container tạm +<br/>tar xzf + sentinel| V2

    style V1 fill:#fff3cd,stroke:#856404,color:#000
    style TAR fill:#d1ecf1,stroke:#0c5460,color:#000
    style V2 fill:#d4edda,stroke:#155724,color:#000
```

### ⚠️ Backup file thô của DB đang chạy — KHÔNG đáng tin

> [!CAUTION]
> Nếu volume bạn đang backup là của **database** (PostgreSQL, MySQL, Redis snapshot đang bật), và **DB đang chạy** lúc backup:
>
> - DB có thể đang ghi dở file (transaction nửa chừng, WAL chưa flush).
> - Bản tar bạn có được có thể **corrupt** (không mở được, mất dữ liệu).
>
> **Đúng cách:** dùng công cụ backup **chuyên của DB** đó:
> - PostgreSQL → `pg_dump` hoặc `pg_basebackup`.
> - MySQL → `mysqldump` hoặc `mysqlbackup`.
> - Redis → `BGSAVE` rồi mới chép `dump.rdb`.
>
> Pattern tar ở trên **chỉ an toàn** khi DB **đã stop** hoặc khi dữ liệu không phải DB (vd file upload, log).

## 🔄 Hot reload — bind mount cho dev workflow

Khi bạn code Python/Node và chạy trong container, bạn **không muốn** build image mỗi lần sửa 1 dòng. Dùng bind mount:

```yaml
services:
  api:
    image: python:3.12-slim
    working_dir: /app
    command: python -u app.py       # chạy app python
    volumes:
      - ./src:/app                   # bind mount code từ Mac vào container
    ports:
      - "8000:8000"
```

Giải thích:
- `working_dir: /app` = khi container khởi động, nó ở trong thư mục `/app`.
- `command: python -u app.py` = chạy file `app.py`. Flag `-u` = unbuffered output, để `print()` hiện ra log ngay.
- `volumes: - ./src:/app` = **bind mount** thư mục `./src` của Mac vào `/app`. Bạn sửa `./src/app.py` trên Mac → container thấy `/app/app.py` thay đổi ngay.

Framework như FastAPI, Flask, Express thường có cờ "auto reload" (`--reload`). Kết hợp:

```yaml
    command: uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

Sửa code Mac → uvicorn tự khởi động lại → test lại luôn.

### `docker compose watch` — bản nâng cấp

Compose có tính năng `watch`: theo dõi file trên Mac, tự rebuild hoặc tự sync khi thay đổi. Khai báo:

```yaml
services:
  api:
    build: ./api
    develop:
      watch:
        - action: sync
          path: ./api/src
          target: /app/src
        - action: rebuild
          path: ./api/requirements.txt
```

- `action: sync` = chép file Mac → container (nhanh, không rebuild).
- `action: rebuild` = nếu file này đổi (vd requirements.txt), rebuild lại image.

Chạy: `docker compose up --watch` (hoặc `docker compose watch` song song với `up`).

> [!NOTE]
> Hot reload và `watch` là chủ đề dev-side, QA ít dùng. Nhưng biết chúng tồn tại giúp bạn đọc được `docker-compose.yml` của dev và không ngạc nhiên khi thấy block `develop: watch:`.

## 🧪 Lab chaos — "Mất todo list vào chiều thứ Sáu rồi cứu lại"

Bối cảnh: Bạn QA app todo. Vừa gõ 10 test case vào todo list để chuẩn bị cho demo đầu tuần. Sếp Slack: "clean môi trường trước demo nhé". Bạn gõ lệnh dọn — và dữ liệu demo bay sạch. Lab này mô phỏng toàn bộ chuỗi: tạo → mất → điều tra → backup → restore vào volume mới → verify.

### Setup

Tạo thư mục lab và một file Compose nhỏ.

```bash
mkdir -p ~/docker-lab-05 && cd ~/docker-lab-05
```

Tạo file `docker-compose.yml`:

```yaml
services:
  todo:
    image: docker/getting-started
    ports:
      - "3000:80"
    volumes:
      - docker-lab-backup-source:/etc/todos

volumes:
  docker-lab-backup-source:
```

> [!NOTE]
> Image `docker/getting-started` lưu todo ở `/etc/todos/todo.db` (SQLite). Chúng ta mount volume `docker-lab-backup-source` vào đó.

Chạy:

```bash
docker compose up -d
# [+] Running 2/2
#  ✔ Volume "docker-lab-05_docker-lab-backup-source" Created
#  ✔ Container docker-lab-05-todo-1   Started
```

> [!TIP]
> Compose tự prefix tên volume bằng tên project (`docker-lab-05_...`). Đây là bình thường — tránh đụng nhau giữa project.

Mở trình duyệt `http://localhost:3000`, gõ vài todo:
- "Chuẩn bị slide demo"
- "Test case form login"
- "Check Jira sprint"
- "Review PR #412"
- "Backup DB QA"

### Act 1 — "Sếp bảo clean"

Sếp Slack: *"Chiều thứ 2 demo cho CEO. Dọn môi trường cho sạch nhé."*

Bạn gõ nhanh:

```bash
docker compose down -v
# [+] Running 2/2
#  ✔ Container docker-lab-05-todo-1   Removed
#  ✔ Volume "docker-lab-05_docker-lab-backup-source"   Removed
```

Rồi tạo lại để kiểm tra:

```bash
docker compose up -d
```

Mở lại `http://localhost:3000` → **todo list TRỐNG**. 😱

> [!CAUTION]
> Đây là scenario thường gặp nhất. `-v` không có popup "bạn chắc chứ?", không có undo. Volume bị xoá là **mất vĩnh viễn**. Nếu không có backup, dừng ở đây — không có gì cứu.

### Act 2 — "Thở ra, điều tra" — hiểu chuyện gì vừa xảy ra

Trước khi tiếp tục lab, **gõ** và **đọc** đầu ra để hiểu khác biệt giữa `down` và `down -v`:

```bash
# tạo lại data để demo
docker compose down -v
docker compose up -d
# mở localhost:3000, gõ 3 todo

# thử lệnh KHÔNG -v
docker compose down
docker volume ls | grep backup
# vẫn thấy docker-lab-05_docker-lab-backup-source → volume CÒN

docker compose up -d
# mở localhost:3000, 3 todo kia CÒN NGUYÊN
```

> [!IMPORTANT]
> **Bài học của Act 2:** `docker compose down` **không** xoá volume. Chỉ cần nhớ **thêm 2 ký tự `-v`** mới xoá. Khi dọn môi trường, **mặc định** dùng `down` thường, chỉ thêm `-v` khi bạn thật sự muốn data biến mất.

### Act 3 — "Rồi, giờ làm thật: backup trước khi làm gì liều"

Thêm vào mấy todo mới để có data để backup:

```bash
# mở localhost:3000, gõ 5 todo: "demo slide", "test login", "jira sprint", "review PR", "backup QA db"
```

Tạo thư mục backup trên Mac:

```bash
mkdir -p ~/docker-lab-05/backup
```

Chạy container tạm để backup. Vì Compose đã prefix volume bằng `docker-lab-05_`, tên đầy đủ là `docker-lab-05_docker-lab-backup-source`:

```bash
cd ~/docker-lab-05
docker run --rm \
  -v docker-lab-05_docker-lab-backup-source:/data \
  -v $(pwd)/backup:/backup \
  alpine \
  tar czf /backup/data.tar.gz -C /data .
# không có output = thành công
```

Kiểm tra:

```bash
ls -lh ~/docker-lab-05/backup
# -rw-r--r--  1 ban  staff   8.5K Dec 13 15:20 data.tar.gz
```

File tar có kích thước > 0 → backup OK.

> [!TIP]
> Nếu file `data.tar.gz` có kích thước **0 bytes** hoặc rất nhỏ (< 1KB cho DB thật), coi lại: có thể container không thấy volume (gõ sai tên), hoặc volume thật sự rỗng.

### Act 4 — "Giả sử disaster: volume gốc chết, restore vào volume mới"

Giờ mô phỏng thảm hoạ: xoá volume gốc.

```bash
docker compose down -v
# volume docker-lab-05_docker-lab-backup-source bị xoá
```

**Đừng hoảng** — ta có bản backup. Tạo volume mới và restore vào:

```bash
docker volume create docker-lab-backup-restored

docker run --rm \
  -v docker-lab-backup-restored:/data \
  -v $(pwd)/backup:/backup \
  alpine \
  sh -c "cd /data && tar xzf /backup/data.tar.gz && touch /data/docker-lab-backup-ok"
```

Verify sentinel:

```bash
docker run --rm \
  -v docker-lab-backup-restored:/data \
  alpine \
  ls -la /data
# -rw-r--r--    1 root     root             0 Dec 13 15:30 docker-lab-backup-ok
# -rw-r--r--    1 root     root         12288 Dec 13 15:18 todo.db
```

Có `docker-lab-backup-ok` → restore hoàn thiện. Có `todo.db` → data còn.

### Act 5 — "Chuyển stack sang volume đã restore"

Sửa `docker-compose.yml`, trỏ service `todo` sang volume mới:

```yaml
services:
  todo:
    image: docker/getting-started
    ports:
      - "3000:80"
    volumes:
      - docker-lab-backup-restored:/etc/todos

volumes:
  docker-lab-backup-restored:
    external: true           # báo Compose: volume này tạo ngoài, không tự tạo
```

Giải thích `external: true`:
- Mặc định Compose tự prefix tên volume (`docker-lab-05_...`). Với `external: true`, Compose dùng **đúng tên bạn ghi**, không prefix, và không tạo mới — nó giả định volume đã tồn tại.

Khởi động lại:

```bash
docker compose up -d
```

Mở `http://localhost:3000` → **5 todo quay lại**. 🎉

### Act 6 — Dọn dẹp (dùng `down` KHÔNG `-v`!)

```bash
docker compose down            # KHÔNG -v → volume còn
docker volume ls | grep backup
# docker-lab-backup-restored còn — an toàn

# nếu muốn dọn thật (sau khi chắc chắn không dùng nữa):
# docker volume rm docker-lab-backup-restored
# rm -rf ~/docker-lab-05/backup
```

> [!NOTE]
> Lab này **không** xoá volume ở bước cuối — để bạn có thể quay lại review. Khi học xong, có thể gõ `docker volume rm docker-lab-backup-restored` để dọn.

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | `down -v` nhầm, mất data | `-v` xoá volume, không undo |
| 2 | So `down` vs `down -v` | Mặc định dùng `down` thường |
| 3 | Backup volume ra file tar | Pattern container tạm + `-v` 2 mount |
| 4 | Restore vào volume mới, sentinel file | Tạo file cờ để biết restore xong |
| 5 | Trỏ stack sang volume mới (`external: true`) | Compose có thể dùng volume do mình tạo |
| 6 | Dọn bằng `down`, không `-v` | Mặc định an toàn |

## ✅ Check — bạn đã hiểu volume chưa?

- [ ] Giải thích được **vì sao** container bị xoá thì file ghi trong container mất, nhưng file trong volume vẫn còn — bằng analogy ký túc xá hoặc tương đương.
- [ ] Phân biệt được **named volume** và **bind mount** — biết khi nào dùng cái nào.
- [ ] Đọc được 1 dòng `-v ...:/...` và nói ra "đây là named volume hay bind mount".
- [ ] Nhớ `docker compose down` vs `docker compose down -v` khác nhau ở chỗ nào, và vì sao `-v` nguy hiểm.
- [ ] Viết được pattern backup volume ra file tar (có thể tra cheatsheet, nhưng hiểu từng flag).
- [ ] Biết **không** backup DB đang chạy bằng tar — phải dùng `pg_dump` / `mysqldump`.

Nếu còn mục chưa chắc → quay lại section tương ứng, hoặc làm lại Act của lab.

## 📚 Đọc thêm

- [Docker Docs — Volumes](https://docs.docker.com/engine/storage/volumes/) — tài liệu chính thức về volume.
- [Docker Docs — Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/) — chi tiết về bind mount.
- [Docker Docs — Backup, restore volumes](https://docs.docker.com/engine/storage/volumes/#backup-restore-or-migrate-data-volumes) — pattern tar round-trip chính thức.
- [Compose develop/watch](https://docs.docker.com/compose/how-tos/file-watch/) — hot reload pattern cho dev.

---

**Tiếp theo:** [Module 06 — Mạng và DNS](06-mang-va-dns.vi.md)
