# 4. Compose — Nhiều service bằng một file

**Mục tiêu:** Sau module này, bạn **chạy được một stack nhiều container** (web + API + database) chỉ bằng **một lệnh**, dùng Docker Compose. Bạn đọc hiểu được file `compose.yaml`, biết các khối `services`, `networks`, `volumes`, và dùng được các lệnh vòng đời của Compose: `up`, `down`, `ps`, `logs`, `exec`, `config`, `watch`. Bạn biết chẩn đoán lỗi stack qua `docker compose config` **trước khi** `up` — tiết kiệm thời gian khi file sai.

Đây là bước nhảy từ "chạy một container" sang "chạy một hệ thống". Trong thực tế, QA làm việc với stack nhiều hơn với container đơn lẻ.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Docker Compose** | Công cụ (đã tích hợp sẵn trong `docker` CLI) để chạy nhiều container cùng lúc theo một file YAML. |
| **Stack** | Tập hợp các container + network + volume do một file `compose.yaml` mô tả. |
| **Service** | Một "con" trong stack. Thường là một container (có thể nhiều replica). Ví dụ `web`, `api`, `db`. |
| **compose.yaml** | File YAML (text có cấu trúc) mô tả stack. Trước đây gọi là `docker-compose.yml`. |
| **YAML** | Định dạng file text dùng **indent (khoảng trắng)** để biểu thị cấu trúc. Rất nhạy với tab/space. |
| **Project name** | Tên "không gian riêng" của stack. Mặc định = tên thư mục chứa `compose.yaml`. |
| **Network** (mạng) | Kênh để các service nói chuyện với nhau. Compose tự tạo một mạng mặc định. |
| **DNS** | Hệ thống "sổ danh bạ": gõ tên (ví dụ `db`) → trả về địa chỉ (IP container). |
| **Volume** | Vùng lưu dữ liệu sống lâu hơn container. Chi tiết ở [Module 05](05-volume-va-du-lieu.vi.md). |
| **depends_on** | Khai báo "service A chờ service B start trước mới start". |
| **Hot reload** | Code trong editor đổi, container tự reload — không rebuild tay. |
| **docker compose watch** | Lệnh để Compose theo dõi filesystem và tự sync/rebuild khi file đổi. |

> [!NOTE]
> **`docker compose` (hai từ, có khoảng trắng)** chứ KHÔNG phải `docker-compose` (có dấu gạch nối). Lệnh cũ là binary Python riêng, đã deprecated từ 2023. Lệnh mới là plugin tích hợp sẵn — OrbStack cài sẵn.

## 🎯 Khái niệm cốt lõi — Tại sao cần Compose

### 😩 Vấn đề: chạy stack bằng `docker run` thủ công

Giả sử bạn test một web app có:
- **Frontend** (React) — port 3000
- **Backend API** (Node) — port 4000
- **Database** (Postgres) — port 5432
- **Cache** (Redis) — port 6379

Để chạy bằng `docker run`, bạn cần (ít nhất):

```bash
docker network create myapp-net

docker volume create myapp-pgdata

docker run -d --name myapp-db \
  --network myapp-net \
  -v myapp-pgdata:/var/lib/postgresql/data \
  -e POSTGRES_PASSWORD=lab \
  -e POSTGRES_DB=app \
  postgres:16

docker run -d --name myapp-cache \
  --network myapp-net \
  redis:7-alpine

docker run -d --name myapp-api \
  --network myapp-net \
  -e DATABASE_URL=postgres://postgres:lab@myapp-db:5432/app \
  -e REDIS_URL=redis://myapp-cache:6379 \
  -p 127.0.0.1:4000:4000 \
  myapp-api:latest

docker run -d --name myapp-web \
  --network myapp-net \
  -e API_URL=http://myapp-api:4000 \
  -p 127.0.0.1:3000:3000 \
  myapp-web:latest
```

**5 lệnh dài** chỉ để start. Chưa kể:
- Nếu bạn đặt sai thứ tự (API trước DB), API sẽ crash vì DB chưa sẵn sàng.
- Nếu đồng nghiệp muốn chạy, họ phải copy đúng 5 lệnh này — sai 1 dấu cách là hỏng.
- Muốn dọn? Phải `docker rm -f` 4 container + `docker network rm` + volume (hoặc không). **5-6 lệnh nữa**.
- File cấu hình (biến env) rải rác trong lệnh, không có bản "chính thức" check vào git được.

### 😌 Compose giải quyết: một file, một lệnh

Với Compose, bạn viết **một** file `compose.yaml`:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data

  cache:
    image: redis:7-alpine

  api:
    image: myapp-api:latest
    environment:
      DATABASE_URL: postgres://postgres:lab@db:5432/app
      REDIS_URL: redis://cache:6379
    ports:
      - "127.0.0.1:4000:4000"
    depends_on:
      - db
      - cache

  web:
    image: myapp-web:latest
    environment:
      API_URL: http://api:4000
    ports:
      - "127.0.0.1:3000:3000"
    depends_on:
      - api

volumes:
  pgdata:
```

Và chạy:

```bash
docker compose up -d
```

**Xong**. Một lệnh. Compose tự tạo network, volume, start container đúng thứ tự, gắn mạng chung cho các service gọi nhau bằng tên.

## 🍱 Analogy — Compose là "menu set meal" hoặc "bản nhạc trưởng"

### Analogy 1: Set meal

> [!IMPORTANT]
> **Nhà hàng kiểu `docker run`**: bạn gọi món lẻ: "1 cơm, 1 canh, 1 rau, 1 thịt, 1 trà" — 5 lần nói với nhân viên lễ tân, phải nhớ gọi canh trước thịt (nếu không canh ra sau khi mọi thứ nguội).
>
> **Nhà hàng kiểu Compose**: bạn gọi **"set menu A"** — nhân viên biết set gồm gì, nấu theo đúng thứ tự, mang ra cùng lúc. Bạn chỉ nói một câu.
>
> `compose.yaml` là **menu**. `docker compose up` là **"cho tôi set menu này"**.

### Analogy 2: Nhạc trưởng

> [!IMPORTANT]
> Một dàn nhạc có vĩ cầm, piano, trống, kèn. Mỗi người biết chơi nhạc cụ, nhưng cần **nhạc trưởng** điều khiển: ai vào trước, ai vào sau, lúc nào to nhỏ.
>
> Container = nhạc công. Compose = **nhạc trưởng** đọc bản tổng phổ (`compose.yaml`) và điều phối.

## 📄 Cấu trúc file `compose.yaml` cơ bản

File YAML dùng **indent** (2 khoảng trắng) để thể hiện cấp bậc. **Tuyệt đối không dùng tab** — YAML báo lỗi.

```yaml
# Khối services: liệt kê các container
services:
  web:                           # tên service (bạn tự đặt)
    image: nginx:alpine          # image dùng
    ports:
      - "127.0.0.1:8080:80"      # port mapping
    environment:                 # biến môi trường
      ENV_NAME: "value"
    volumes:                     # mount dữ liệu
      - ./html:/usr/share/nginx/html
    depends_on:                  # chờ service khác start trước
      - api

  api:
    image: my-api:v1
    # ... tương tự

# Khối volumes: khai báo named volume (chi tiết Module 05)
volumes:
  pgdata:

# Khối networks: khai báo mạng (nếu không ghi, Compose tự tạo mạng default)
networks:
  default:
    driver: bridge
```

### Giải thích từng khối

| Khối | Bắt buộc? | Ý nghĩa |
| --- | :---: | --- |
| `services:` | ✅ Có | Danh sách các container. Ít nhất 1 service. |
| `volumes:` | ❌ Không | Khai báo named volume dùng chung. Nếu không dùng volume, bỏ qua. |
| `networks:` | ❌ Không | Khai báo mạng tùy chỉnh. Nếu không khai, Compose tạo mạng `default` tự động. |

### Service có gì bên trong?

Mỗi service có các trường (field) phổ biến:

| Trường | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| `image` | Image dùng | `postgres:16` |
| `build` | Thay vì `image`, dùng để build từ Dockerfile | `build: ./backend` |
| `ports` | Port mapping (giống `-p` của `docker run`) | `- "127.0.0.1:8080:80"` |
| `environment` | Biến môi trường | Key-value pair |
| `env_file` | Đọc biến từ file `.env` | `- .env.local` |
| `volumes` | Mount (bind mount hoặc named volume) | `- pgdata:/var/lib/postgresql/data` |
| `depends_on` | Chờ service khác start trước | `- db` |
| `networks` | Gắn vào mạng nào (default = mạng default) | `- backend-net` |
| `restart` | Chính sách restart nếu container exit | `always`, `unless-stopped` |
| `command` | Override CMD trong Dockerfile | `["python", "-u", "app.py"]` |

> [!TIP]
> Dùng dấu `"..."` bao quanh giá trị có ký tự đặc biệt (`:`, `#`) hoặc số. YAML thỉnh thoảng "đoán nhầm" kiểu — `yes` thành boolean `true`, `3.12` thành float. Ghi `"3.12"` cho an toàn.

## 🌐 Network mặc định — tên service là DNS

Đây là **superpower** của Compose mà QA ít khi nhận ra.

Khi Compose tạo stack, nó tự tạo một **mạng ảo** riêng (tên `<project>_default`) và gắn mọi service vào đó. Trong mạng này:

- Mỗi service có **hostname = tên service** (ví dụ `db`, `api`, `web`).
- Container `api` gọi `db:5432` → Docker DNS resolve `db` thành IP của container `db` → kết nối thành công.
- **Không cần biết IP** — IP container có thể đổi mỗi lần restart, nhưng tên thì ổn định.

```mermaid
flowchart LR
    Web[web<br/>container] -->|HTTP api:4000| API[api<br/>container]
    API -->|SQL db:5432| DB[db<br/>container]
    API -->|cache:6379| Cache[cache<br/>container]

    subgraph Net["mạng project_default"]
        Web
        API
        DB
        Cache
    end

    style Web fill:#d4edda,stroke:#155724,color:#000
    style API fill:#d1ecf1,stroke:#0c5460,color:#000
    style DB fill:#fff3cd,stroke:#856404,color:#000
    style Cache fill:#f8d7da,stroke:#721c24,color:#000
    style Net fill:#ffffff,stroke:#333,color:#000
```

> [!IMPORTANT]
> **Trong `compose.yaml`, viết `db:5432` thay vì `localhost:5432`**. `localhost` trong container `api` chỉ về chính nó — không phải container `db`. Gọi `db` (service name) là cách đúng.
>
> Chi tiết cách DNS hoạt động được dạy ở [Module 06](06-mang-va-dns.vi.md).

## 🧰 Các lệnh Compose hay dùng

Cheat sheet — bookmark lại:

| Lệnh | Việc làm |
| --- | --- |
| `docker compose up -d` | Build (nếu có `build:`) + tạo + start toàn bộ stack (nền) |
| `docker compose up` | Giống trên nhưng foreground — log ra Terminal trực tiếp |
| `docker compose down` | Stop + xoá container + xoá network (🟢 **giữ volume**) |
| `docker compose down -v` | 🔴 Stop + xoá container + xoá network + **xoá volume** (mất data) |
| `docker compose ps` | Liệt kê container của stack hiện tại, trạng thái, port |
| `docker compose logs` | In log tất cả service |
| `docker compose logs -f api` | Follow log của service `api` realtime |
| `docker compose exec api sh` | Chạy shell trong container `api` đang chạy |
| `docker compose config` | 🟢 In ra YAML đã resolve (biến đã thay) — **debug trước khi `up`** |
| `docker compose build` | Chỉ build lại image (không start) |
| `docker compose pull` | Pull image mới nhất của mọi service |
| `docker compose restart api` | Restart riêng service `api` |
| `docker compose stop` | Dừng stack nhưng giữ container (có thể `start` lại) |
| `docker compose start` | Start lại stack đã stop |
| `docker compose watch` | Theo dõi filesystem, tự sync/rebuild khi file đổi |

> [!WARNING]
> `docker compose down -v` 🔴 xoá **tất cả volume** của stack — data mất vĩnh viễn. Trong lab không sao (data chỉ là demo). Trong công việc thật, **kiểm tra `compose.yaml` xem volume nào sẽ mất** trước khi gõ `-v`.

## 🎬 Scenario — "Clone và chạy Todo App chính thức của Docker"

**WHO:** Bạn, QA mới học Compose, muốn thấy stack thật chạy trước khi tự viết.
**WHAT:** Clone repo mẫu `docker/getting-started-todo-app` — app todo list có client + backend + database.
**WHEN:** Buổi học hôm nay.

### Bước 1 — Clone repo

Nếu chưa biết git, đây là lệnh tải mã nguồn về máy:

```bash
mkdir -p ~/docker-lab
cd ~/docker-lab
git clone https://github.com/docker/getting-started-todo-app.git
cd getting-started-todo-app
# git clone  = tải repo từ GitHub về
# cd ...     = vào thư mục vừa tải
```

> [!NOTE]
> Lần đầu bạn chạy `git clone`, macOS có thể hỏi cài `git`. Bấm **Install** — chờ vài phút. Hoặc tải trước qua `brew install git`.

### Bước 2 — Nhìn cấu trúc repo

```bash
ls
# backend/  client/  compose.yaml  README.md  ...
```

Thấy `compose.yaml` — đây là file Compose. Mở xem (bằng editor nào bạn thích: VSCode, TextEdit, `cat`):

```bash
cat compose.yaml
```

Bạn sẽ thấy khai báo nhiều service (backend, client, đôi khi database).

### Bước 3 — `docker compose config` TRƯỚC khi `up`

Đây là thói quen vàng. Lệnh này **không chạy stack** — chỉ in ra YAML đã resolve (biến `.env` đã thay, extends đã merge). Nếu có lỗi cú pháp YAML hay biến thiếu, bạn thấy ngay:

```bash
docker compose config
```

Nếu output là YAML đẹp đẽ in ra → 🟢 file hợp lệ.
Nếu báo lỗi như `missing environment variable` hay `invalid YAML` → fix trước khi `up`.

### Bước 4 — Up stack

```bash
docker compose up -d
```

Compose làm (theo thứ tự):
1. Đọc `compose.yaml`.
2. Build image nào có khối `build:` (nếu chưa có).
3. Pull image nào dùng `image:` từ Hub (nếu chưa có).
4. Tạo mạng `getting-started-todo-app_default`.
5. Tạo volume (nếu khai báo).
6. Tạo container theo đúng thứ tự `depends_on`.
7. Start container.

Output cuối (rút gọn):

```
 Network getting-started-todo-app_default  Created
 Volume "getting-started-todo-app_todo-db-data"  Created
 Container getting-started-todo-app-backend-1   Started
 Container getting-started-todo-app-client-1    Started
```

### Bước 5 — Verify

```bash
docker compose ps
# NAME                                     IMAGE          STATUS      PORTS
# getting-started-todo-app-backend-1       ...            running     3000
# getting-started-todo-app-client-1        ...            running     8080
```

Mở `http://localhost:8080` (hoặc port mà `ps` chỉ ra) — thấy UI Todo App.

Thêm vài task, refresh — thấy task giữ nguyên (nhờ volume database).

### Bước 6 — Xem log

```bash
docker compose logs -f
# -f = follow, log chạy liên tục. Ctrl+C để thoát.

docker compose logs -f backend
# chỉ log của service backend
```

Log stream từ **tất cả** container, prefix bằng tên service. Rất hữu ích khi debug: bạn thấy request đi qua client → backend → db trong cùng một stream.

### Bước 7 — Dọn

```bash
docker compose down
# Stop + xoá container + xoá network
# Volume vẫn còn (data task vẫn an toàn)

docker compose up -d                   # lên lại sau 10 giây — task cũ vẫn đó
```

Nếu muốn **reset data** hoàn toàn:

```bash
docker compose down -v
# Xoá luôn volume → lần up sau tạo DB trống
```

🎉 Bạn vừa chạy xong stack đa container đầu tiên.

## 🎬 Scenario — "YAML sai một dấu cách, stack không lên"

**WHO:** Bạn đang chỉnh `compose.yaml` thêm một service `cache`.
**WHAT:** Thêm block `cache:` nhưng indent lệch.
**WHEN:** Chiều thứ Năm, 4h, sắp giao bản test cho dev.

Bạn viết:

```yaml
services:
  backend:
    image: node:20-alpine
    ports:
      - "4000:4000"
   cache:                    # ← lệch 1 space (3 thay vì 2)
    image: redis:7-alpine
```

Chạy `docker compose up`:

```
yaml: line 6: did not find expected '-' indicator
```

Khó đọc nếu không quen YAML. **Dùng `docker compose config`**:

```bash
docker compose config
```

Lỗi hiện rõ hơn, kèm số dòng. Fix indent (dùng đúng 2 spaces, không dùng tab):

```yaml
services:
  backend:
    image: node:20-alpine
    ports:
      - "4000:4000"
  cache:                     # đúng — 2 space
    image: redis:7-alpine
```

Chạy `docker compose config` lại — không lỗi. `docker compose up -d` — stack lên.

> [!TIP]
> **Luôn dùng editor có YAML syntax highlighting** (VSCode với extension YAML). Nó tô đỏ ngay chỗ sai indent, không cần đợi Compose báo. Với ít nhất, đặt editor hiện "show invisibles" để thấy tab vs space.

## 🔥 `docker compose watch` — hot reload cho dev loop

Khi dev đang code, mỗi lần đổi 1 ký tự phải `docker compose build && docker compose up` — chậm (30s+). Compose 2.22+ có `watch`: khai báo rule "file này đổi thì làm gì", Compose tự thực hiện.

### Cú pháp trong `compose.yaml`

```yaml
services:
  client:
    build: ./client
    ports:
      - "127.0.0.1:3000:3000"
    develop:
      watch:
        - path: ./client/src
          action: sync              # copy file vào container
          target: /app/src
        - path: ./client/package.json
          action: rebuild           # build lại image khi deps đổi
```

Hai action chính:

| Action | Khi nào dùng | Tốc độ |
| --- | --- | --- |
| `sync` | Source code đổi (hot reload) | Rất nhanh (~200ms) |
| `rebuild` | Dependency manifest đổi (`package.json`, `requirements.txt`) | Chậm (build lại image) |
| `sync+restart` | Code đổi nhưng app không tự reload | Trung bình |

### Chạy

```bash
docker compose watch
# Compose up stack như bình thường, rồi đứng canh filesystem.
# Terminal này KHÔNG trả prompt — nó log realtime.
# Ctrl+C để dừng watch (container vẫn chạy).
```

Khi bạn sửa file trong editor:

```
Syncing "client" after changes were detected: ./client/src/App.jsx
Rebuilding "client" after changes were detected: ./client/package.json
```

> [!WARNING]
> Watch chỉ hoạt động nếu **process trong container cũng watch filesystem**. Ví dụ Vite dev server, nodemon, uvicorn với `--reload`. Nếu CMD trong image là `node server.js` (không auto-restart), sync file xong vẫn phải restart container bằng `sync+restart`.

Chi tiết về bind mount (nền tảng của watch) được dạy kỹ ở [Module 05](05-volume-va-du-lieu.vi.md).

## 🧪 Lab chaos — "Stack sập giữa demo, fix trong 10 phút"

Tình huống: 2h chiều thứ Sáu. Buổi demo stack Todo cho cả team lúc 3h. 2h30, bạn vào chỉnh một thứ "nhỏ nhỏ" trong `compose.yaml` — và tất cả sập.

### Act 1 — Baseline xanh

Clone và start sạch:

```bash
cd ~/docker-lab
# Xoá nếu còn từ scenario trước
rm -rf getting-started-todo-app
git clone https://github.com/docker/getting-started-todo-app.git
cd getting-started-todo-app

docker compose down -v 2>/dev/null   # dọn nếu có stack cũ
docker compose up -d

docker compose ps                     # mọi service running / healthy
```

Mở trang todo app. Thêm vài task. 🟢 Ổn.

### Act 2 — Bạn chỉnh "nhỏ nhỏ" (thực ra là phá)

Mở `compose.yaml` bằng editor. Ở service `backend` (hoặc service chính), bạn muốn đổi port từ 3000 sang 3005. Nhưng vô tình gõ:

```yaml
    ports:
     - "3005:3000"             # ← lệch indent (1 space thay vì 6)
```

Hoặc xoá một ký tự `:`:

```yaml
      POSTGRES_PASSWORD lab    # ← thiếu dấu ":" sau POSTGRES_PASSWORD
```

Save. `docker compose down && docker compose up -d`.

```
yaml: line 15: mapping values are not allowed in this context
```

Stack không lên. 2h45. Còn 15 phút.

### Act 3 — Dùng `docker compose config` thay vì đoán

**ĐỪNG** sửa mò. Chạy:

```bash
docker compose config
```

Compose in ra chính xác lỗi với số dòng:

```
yaml: line 15: mapping values are not allowed in this context
```

Mở file, tới dòng 15 — thấy ngay dấu `:` thiếu (hoặc indent lệch). Fix:

```yaml
      POSTGRES_PASSWORD: lab    # thêm dấu ":"
```

Chạy lại `docker compose config` — không lỗi. 2h48.

### Act 4 — Stack lên nhưng một service "lạ"

```bash
docker compose up -d
docker compose ps
```

Thấy backend running, client running, **db** có status `Exited (1)`. Không healthy.

Xem log:

```bash
docker compose logs db
# PostgreSQL log...
# FATAL:  password authentication failed for user "postgres"
```

Nhầm mật khẩu hay nhầm env? Kiểm tra service `backend` có biến `DATABASE_URL` trỏ đúng không:

```bash
docker compose config | grep -A 20 "backend:"
# Đọc output, thấy DATABASE_URL dùng password cũ
```

Bạn vừa đổi `POSTGRES_PASSWORD` trong db service nhưng chưa đổi cho backend. Fix:

```yaml
  backend:
    environment:
      DATABASE_URL: postgres://postgres:lab@db:5432/todo    # khớp password
```

Vì đã có data cũ trong volume từ password cũ, cần reset data:

```bash
docker compose down -v     # 🔴 mất data demo — chấp nhận
docker compose up -d
docker compose ps          # tất cả healthy
```

2h55. Còn 5 phút.

### Act 5 — "Cứu hỏa" — lỡ `down -v` trong Prod

Ở đây là lab nên `down -v` chỉ mất data demo. Nhưng tưởng tượng bạn vừa làm điều đó trên **production**:

> [!CAUTION]
> 🔴 **`docker compose down -v` trong Production = thảm họa**. Xoá volume = mất toàn bộ data database. **Không có undo**.
>
> Phòng ngừa:
> - Mọi môi trường prod/staging nên có backup định kỳ (dạy ở [Module 11](11-ci-pipeline.vi.md)).
> - Khi gõ lệnh có `-v`, **đọc kỹ 2 lần** trước khi Enter.
> - Luyện thói quen `docker compose down` (không `-v`) trước. Nếu cần xoá volume, làm tay riêng với `docker volume rm` sau khi đã backup.

### Act 6 — Demo thành công, dọn

Demo xong lúc 3h30, bạn dọn stack:

```bash
docker compose down            # giữ volume (nếu muốn demo lại tuần sau)
# hoặc
docker compose down -v         # dọn sạch (chấp nhận mất data demo)
```

Kiểm tra sạch:

```bash
docker ps -a | grep todo       # trống
docker network ls | grep todo  # trống (nếu đã down)
docker volume ls | grep todo   # trống nếu dùng down -v
```

### Act 7 — Reflection

Trong Notes:

1. Lệnh nào bạn sẽ dùng **ngay** khi `docker compose up` báo lỗi khó đọc?
2. Khác biệt giữa `docker compose down` và `docker compose down -v`? Khi nào bạn chọn cái nào?
3. Khi backend không connect được db, bạn kiểm tra ở đâu đầu tiên: log service nào? Lệnh gì?

## 💡 Tips QA thực chiến

### Tip 1 — Dùng `-p` để chạy 2 stack song song

Mặc định project name = tên thư mục. Nếu bạn muốn chạy **2 bản** cùng app (ví dụ test version 1 vs version 2):

```bash
cd ~/docker-lab/todo-v1
docker compose -p todo-v1 up -d          # project tên todo-v1

cd ~/docker-lab/todo-v2
docker compose -p todo-v2 up -d          # project tên todo-v2
```

Hai stack hoàn toàn tách biệt — network, volume, container đều prefix khác. Miễn là port host khác nhau.

### Tip 2 — `env_file` để tách secret khỏi YAML

Thay vì:

```yaml
environment:
  POSTGRES_PASSWORD: super-secret-123
```

Dùng:

```yaml
env_file:
  - .env.local
```

Và tạo `.env.local`:

```
POSTGRES_PASSWORD=super-secret-123
```

Add `.env.local` vào `.gitignore`. Không ai thấy secret trong git. Chi tiết hơn ở [Module 09](09-qa-trong-docker.vi.md).

### Tip 3 — `docker compose logs --timestamps` khi debug

Khi gỡ lỗi sự cố cross-service, thêm timestamp để biết chính xác lúc nào request đi tới đâu:

```bash
docker compose logs --timestamps -f
```

Tip này được khai thác sâu ở Module 08 (Troubleshooting).

## ✅ Check — bạn đã sẵn sàng cho Module 05?

- [ ] Bạn đọc hiểu được một `compose.yaml` 20-30 dòng, chỉ ra services, ports, environment, depends_on.
- [ ] Bạn chạy được todo-app bằng `docker compose up -d` và truy cập qua browser.
- [ ] Bạn phân biệt được `docker compose down` và `docker compose down -v` — và khi nào dùng cái nào.
- [ ] Bạn dùng `docker compose config` để verify YAML trước khi `up`.
- [ ] Bạn xem được log một service cụ thể với `docker compose logs -f <service>`.
- [ ] Bạn giải thích được vì sao trong compose service `api` có thể gọi `db:5432` thay vì localhost.
- [ ] Bạn biết `docker compose watch` để làm gì (không cần tự cấu hình rule).

Pass hết → Module 05. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [Docker Docs — Compose overview](https://docs.docker.com/compose/) — tài liệu tổng quan.
- [Compose Specification](https://github.com/compose-spec/compose-spec/blob/main/spec.md) — mọi trường YAML được chuẩn hoá.
- [Docker Docs — Compose Watch](https://docs.docker.com/compose/how-tos/file-watch/) — chi tiết watch rule.
- [getting-started-todo-app](https://github.com/docker/getting-started-todo-app) — repo mẫu đã dùng trong module.
- [Awesome Compose](https://github.com/docker/awesome-compose) — bộ sưu tập stack mẫu chính thức (Flask+Redis, React+Node+Postgres, Django+Postgres, v.v.).

---

**Tiếp theo:** [Module 05 — Volume và dữ liệu](05-volume-va-du-lieu.vi.md)
