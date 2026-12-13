# 8. Troubleshooting

**Mục tiêu:** Sau module này, bạn **không còn hoảng** khi một stack Docker có vấn đề. Bạn có một bộ công cụ chẩn đoán có thứ tự (**health**, **log**, **inspect**, **exec**) và một phương pháp **giả thuyết có thể bác bỏ** để tìm nguyên nhân gốc — không phải đoán mò, không phải "service lỗi" chung chung.

Đây là module **kỹ năng cao nhất** trong phần cốt lõi của course. Bạn sẽ thấy thói quen đọc log, thu thập bằng chứng, dựng timeline — đúng những gì QA chuyên nghiệp làm khi xử lý sự cố.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Healthcheck** | Một lệnh Docker chạy định kỳ bên trong container để kiểm tra service "khoẻ không". Khác với "đang chạy". |
| **Health status** | Trạng thái của healthcheck: `starting`, `healthy`, `unhealthy`. |
| **Running** | Container process đang chạy. **Không** đảm bảo service sẵn sàng. |
| **Ready / Healthy** | Service đã khởi động đủ và trả lời đúng. Xác định bằng healthcheck. |
| **Hypothesis** (giả thuyết) | Một phỏng đoán **cụ thể, có thể kiểm chứng**. Vd "vote không ghi được vào Redis vì sai host". |
| **Falsifiable** (có thể bác bỏ) | Giả thuyết phải **có cách chứng minh là sai**. "Service lỗi" không falsifiable — quá chung. "Vote không gọi được `redis:6379`" là falsifiable (chạy `curl` test). |
| **Evidence** (bằng chứng) | Dữ liệu thực tế bạn **thu được** (log, output lệnh), khác với suy luận. |
| **Timeline** | Chuỗi sự kiện theo **thời gian** — giúp nhìn ra "trước lỗi, cái gì đã xảy ra?". |
| **Exited** | Container đã dừng (có thể do lỗi, có thể do hoàn thành). |
| **inspect** | Lệnh in metadata JSON của container (cấu hình, state, network, mount...). |
| **exec** | Lệnh chạy một process **bên trong** container đang running. |
| **Smoke test** | Test nhanh "còn sống chưa?" sau khi sửa. |

## ⚡ Vấn đề #1 — Running KHÔNG bằng Healthy

Đây là ngộ nhận phổ biến nhất của người mới. Hãy nhìn tình huống thật.

**🎬 Scenario — "DB đã Up, test vẫn fail"**

Bạn chạy `docker compose up -d`, đợi 10 giây, gõ `docker compose ps`:

```
NAME          STATUS
app-web-1     Up 10 seconds
app-db-1      Up 10 seconds
```

Cả hai `Up`. Bạn chạy test API, fail với:

```
psycopg2.OperationalError: could not connect to server: Connection refused
```

**Vì sao?** PostgreSQL container **running** (process `postgres` đã start), nhưng **chưa ready**: nó đang:
1. Khởi tạo data directory.
2. Load config.
3. Replay WAL (write-ahead log).
4. Mới bắt đầu nghe TCP port 5432.

Cả quá trình này mất 5-15 giây tuỳ máy. Trong lúc đó `web` cố connect → refused. Test fail.

> [!IMPORTANT]
> **"Running" = process đã bật. "Healthy" = service đã sẵn sàng trả lời đúng.** Hai khái niệm **khác nhau**. QA phải biết phân biệt, không test ngay khi `up -d` vừa xong.

### Giải pháp — thêm healthcheck

Trong `docker-compose.yml`:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: lab
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
      start_period: 10s

  web:
    image: my-web
    depends_on:
      db:
        condition: service_healthy
```

Giải thích từng dòng:
- `healthcheck.test` = lệnh Docker chạy định kỳ bên trong container để check. `pg_isready` là lệnh PostgreSQL cung cấp, trả về 0 khi ready, khác 0 khi chưa.
- `interval: 5s` = chạy check mỗi 5 giây.
- `timeout: 3s` = nếu check chạy quá 3 giây mà chưa xong → coi như fail lần này.
- `retries: 10` = fail 10 lần liên tiếp mới đánh dấu `unhealthy`. (Để dằn, DB khởi động chậm là bình thường.)
- `start_period: 10s` = trong 10 giây đầu kể từ lúc container start, fail **không tính** vào `retries`. (Thời gian "mềm" cho khởi động.)
- `depends_on.db.condition: service_healthy` = service `web` **chỉ start sau khi `db` healthy**. Không đơn thuần "db đã started".

> [!TIP]
> Mặc định (không có healthcheck) `depends_on` chỉ chờ `started` → giống `Up` ở trên — vẫn không đảm bảo ready. **Luôn ghép** healthcheck + `condition: service_healthy` cho dependency quan trọng.

### Xem health state

```bash
docker compose ps
# NAME         STATUS                   PORTS
# app-db-1     Up 30 seconds (healthy)   5432/tcp     ← có (healthy)!
# app-web-1    Up 15 seconds

docker inspect --format='{{json .State.Health}}' app-db-1 | jq
# {
#   "Status": "healthy",
#   "FailingStreak": 0,
#   "Log": [
#     {
#       "Start": "2026-12-13T15:30:10Z",
#       "End":   "2026-12-13T15:30:10Z",
#       "ExitCode": 0,
#       "Output": "127.0.0.1:5432 - accepting connections\n"
#     },
#     ...
#   ]
# }
```

Giải thích:
- `docker inspect --format='...'` = in metadata container, với template Go filter.
- `.State.Health` = section health trong state JSON.
- `jq` = tool format JSON đẹp (cài `brew install jq` nếu chưa).

Field quan trọng:
- `Status`: `starting` | `healthy` | `unhealthy`.
- `FailingStreak`: số lần fail liên tiếp.
- `Log[]`: lịch sử các lần check, mỗi check có `ExitCode` và `Output` → cực kỳ hữu ích khi `unhealthy` để biết **tại sao fail**.

### Thực hành — cố ý break healthcheck

Sửa `healthcheck.test` thành cổng sai:

```yaml
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -h localhost -p 9999"]    # port sai
```

Chạy lại, đợi 1 phút, kiểm tra:

```bash
docker compose ps
# app-db-1    Up 1 minute (unhealthy)       ← unhealthy sau khi retries hết

docker inspect --format='{{json .State.Health}}' app-db-1 | jq '.Log[-1]'
# {
#   "ExitCode": 2,
#   "Output": "no response\n"
# }
```

Đọc `Output` → biết ngay "pg_isready không nhận response ở port 9999" → fix lại cổng. Nếu không có healthcheck, bạn sẽ chỉ thấy `Up` và đoán tại sao test fail.

## 📜 Vấn đề #2 — Log vô định, không biết nhìn đâu

Log của một stack 5 service có thể chạy **hàng nghìn dòng mỗi phút**. Nhìn `docker compose logs` trống rỗng là choáng ngay.

### Nguyên tắc — **đọc có chủ đích, không đọc hết**

> [!IMPORTANT]
> **Không bao giờ** gõ `docker compose logs` không option. Luôn giới hạn:
> 1. **Service nào** (`logs vote worker` thay vì all).
> 2. **Khung giờ nào** (`--since 10m`).
> 3. **Bao nhiêu dòng** (`--tail 100`).
> 4. **Có timestamp** (`--timestamps` hay `-t`).
> 5. **Follow hay không** (`-f` nếu muốn live).

### Lệnh log "chiến lược"

```bash
docker compose logs --since=10m --timestamps vote worker db result
# Giải thích:
# --since=10m      → chỉ log trong 10 phút qua
# --timestamps     → thêm timestamp vào mỗi dòng (ĐẶC BIỆT quan trọng cho timeline)
# vote worker db result → chỉ 4 service này, không nhìn log stack khác
```

Ví dụ output:

```
db       | 2026-12-13T15:30:10Z LOG:  database system is ready to accept connections
vote     | 2026-12-13T15:30:12Z 192.168.x.x - - [13/Dec/2026 15:30:12] "POST / HTTP/1.1" 200
worker   | 2026-12-13T15:30:13Z Processing vote: cats
db       | 2026-12-13T15:30:13Z LOG:  INSERT INTO votes...
worker   | 2026-12-13T15:30:14Z Processing vote: dogs
```

Output sắp theo thời gian → bạn **đọc như kịch bản**: event nào trước, event nào sau.

### Flag hay dùng

| Flag | Dùng khi |
| --- | --- |
| `--tail 100` | Chỉ cần N dòng cuối |
| `--since 10m` | Chỉ log 10 phút qua. Cũng chấp nhận `1h`, `30s`, timestamp ISO. |
| `--until 5m` | Chỉ log trước 5 phút trước (kết hợp `--since`: khung thời gian) |
| `-f` / `--follow` | Bám theo log mới, giữ terminal mở |
| `-t` / `--timestamps` | Bật timestamp. Luôn dùng khi build timeline. |
| `--no-color` | Tắt màu, hữu ích khi pipe vào `grep` hay copy ra file |

### Grep thông minh

```bash
docker compose logs --since 1h --no-color | grep -iE "error|fail|refused|timeout"
# -i = case insensitive, -E = extended regex với |
# tìm các dòng có "error" / "fail" / "refused" / "timeout" bất kể viết hoa thường
```

> [!TIP]
> `grep -v "GET /health"` để **loại trừ** log polling lặp lại của healthcheck. Nếu healthcheck chạy mỗi 5s, trong 1 giờ có 720 dòng — ngập log cần đọc. Loại trừ ra để nhìn signal thật.

**🎬 Scenario — "Log trông đẹp, app vẫn fail"**

Bạn chạy `docker compose logs web --tail=20`. Toàn dòng `GET /health 200 OK, GET /health 200 OK, ...`. Có vẻ app khoẻ. Thực tế test vẫn fail 500 ở endpoint `/api/orders`.

Vì sao log trống thông tin? Vì mặc định chỉ thấy log request **gần nhất** — mà healthcheck poll 5 giây/lần đã **đè** request 500 ra khỏi 20 dòng cuối. Fix:

```bash
docker compose logs web --since=5m --no-color | grep -v "GET /health" | tail -30
# loại log healthcheck, giữ request thật, 30 dòng cuối
```

Giờ sẽ thấy dòng 500 kèm stack trace. **Bài học**: biết lọc log, nếu không bạn "nhìn" mà không "thấy".

## 🔬 Vấn đề #3 — "Service down" không phải nguyên nhân

Khi stack lỗi, câu đầu tiên của người mới thường là: *"service X lỗi, phải fix X"*. Đây là **mô tả triệu chứng**, không phải **nguyên nhân**. Phương pháp QA chuyên nghiệp:

### Giả thuyết có thể bác bỏ

Mỗi giả thuyết phải thoả:
1. **Cụ thể**: nêu rõ cái gì, ở đâu.
2. **Có thể kiểm chứng**: nghĩ ra ngay một lệnh/thao tác để test.
3. **Có thể SAI**: nếu test cho kết quả khác dự đoán → giả thuyết bị bác bỏ, loại nó ra.

Ví dụ:

| Mô tả tồi | Giả thuyết tốt |
| --- | --- |
| "Service `vote` lỗi" | "Service `vote` không resolve được DNS cho `redis` — kiểm tra bằng `docker compose exec vote getent hosts redis`." |
| "DB không chạy" | "DB container đang unhealthy vì password trong env sai — kiểm tra bằng `docker inspect db \| grep -A2 Health`." |
| "App chậm" | "App chậm vì connect pool đầy — kiểm tra bằng `docker compose logs app \| grep 'pool exhausted'`." |

Mỗi giả thuyết **dẫn tới một lệnh cụ thể** → chạy lệnh → có bằng chứng → giữ hoặc loại.

### Timeline — tách quan sát khỏi suy luận

Khi điều tra, viết ra giấy (hoặc Notes app). Chia 2 cột:

| Thời gian | Quan sát (bằng chứng) | Suy luận (giả thuyết) |
| --- | --- | --- |
| 15:30 | `docker compose ps` → `web` Up, `db` Up (healthy) | – |
| 15:31 | Trình duyệt mở `localhost:8080` → 500 error | App nhận request nhưng xử lý fail |
| 15:31 | `logs web --since 2m`: `psycopg2.OperationalError: FATAL password authentication failed for user "wrong"` | Env POSTGRES_USER sai ở `web` |
| 15:32 | `docker inspect web \| grep -A5 Env`: `POSTGRES_USER=wrong` | Confirm: env sai từ compose |

**Quan trọng**: cột "Quan sát" chỉ ghi **dữ liệu thực** (output lệnh, screenshot). Cột "Suy luận" ghi **giả thuyết** đang xét. Không trộn — vì sau này đọc lại, bạn phân biệt được "cái mình đã thấy" vs "cái mình đoán".

> [!TIP]
> Cột "Quan sát" là **audit log** của cuộc điều tra. Khi báo cáo cho dev hoặc viết incident report, chính xác đây là thứ bạn gửi. Không ai tranh cãi được bằng chứng cụ thể.

## 🧰 Toolbox — 4 lệnh chẩn đoán chính

### 1. `docker compose ps` — "ai đang sống"

```bash
docker compose ps
# NAME         STATUS                   PORTS
# app-db-1     Up 5 minutes (healthy)   5432/tcp
# app-web-1    Up 5 minutes             0.0.0.0:8080->8080/tcp
# app-worker-1 Exited (1) 2 minutes ago
```

Đọc cột `STATUS`:
- `Up X seconds/minutes` → đang chạy.
- `Up ... (healthy)` → có healthcheck và pass.
- `Up ... (unhealthy)` → đang chạy nhưng healthcheck fail.
- `Up ... (starting)` → trong start_period, chưa kết luận.
- `Exited (CODE) ...` → đã dừng. CODE 0 = thoát bình thường, khác 0 = lỗi.
- `Restarting (CODE) ...` → đang restart loop (cố start, fail, Docker tự restart). Dấu hiệu config sai.

### 2. `docker compose logs` — "nó nói gì trước khi chết"

Đã nói ở trên. Luôn `--since`, `--tail`, `--timestamps`.

### 3. `docker inspect` — "cấu hình, mount, network, env"

```bash
docker inspect app-web-1
# JSON rất dài. Dùng --format để lọc:

docker inspect --format='{{.State.Status}}' app-web-1
# running

docker inspect --format='{{json .State}}' app-web-1 | jq
# in cả object State đẹp

docker inspect --format='{{json .Config.Env}}' app-web-1 | jq
# [
#   "POSTGRES_USER=wrong",       ← phát hiện env sai
#   "POSTGRES_PASSWORD=lab",
#   ...
# ]

docker inspect --format='{{json .Mounts}}' app-db-1 | jq
# thấy volume nào đang mount vào đâu

docker inspect --format='{{json .NetworkSettings.Networks}}' app-web-1 | jq
# thấy container ở network nào, IP nào
```

Dùng inspect khi:
- Container **đã exited** — `logs` vẫn còn nhưng không `exec` được (vì process đã chết).
- Nghi ngờ env, mount, network **sai từ config**.
- Cần info "cứng" (IP, port mapping, image hash).

### 4. `docker compose exec` — "vào trong xem tận mắt"

```bash
docker compose exec web sh
# vào shell trong container web

docker compose exec web env | grep POSTGRES
# in các env bắt đầu bằng POSTGRES

docker compose exec web curl -v http://db:5432
# test kết nối từ web → db

docker compose exec db psql -U postgres -c "SELECT COUNT(*) FROM votes"
# chạy SQL trong container db
```

Dùng exec khi:
- Container **đang running** và bạn muốn xem/thử từ bên trong.
- Test DNS, kết nối, quyền file, process, ...

> [!CAUTION]
> `exec` **không dùng được** cho container đã exited. Nếu container crash ngay khi start, `exec` sẽ báo `is not running`. Lúc đó dùng `inspect` để đọc config, và `logs` để xem stdout/stderr nó in trước khi chết.

### Khi nào dùng inspect vs exec — bảng ra quyết định

| Tình huống | Dùng | Vì sao |
| --- | --- | --- |
| Container đang running, muốn xem env thực đang có | `exec ... env` | Thấy env đúng như lúc chạy |
| Container đã exited, muốn xem env đã set | `inspect ... Config.Env` | Metadata còn, process không còn |
| Muốn test kết nối từ A tới B | `exec a curl ...` | Chạy thật trong môi trường A |
| Muốn biết port mapping của container | `inspect ... NetworkSettings` | Metadata rõ ràng |
| Container restart loop, muốn tìm nguyên nhân | `logs --tail=50` + `inspect ... State.ExitCode` | Container không stable để exec |

## 🧪 Lab chaos — "Deploy chiều thứ Sáu, DB không lên"

Bối cảnh: 5h chiều thứ Sáu. Dev vừa merge PR, bạn deploy stack QA mới. Container `web` đỏ liên tục, không ai gọi được API. Bạn có 30 phút trước khi mọi người về — cần **chẩn đoán, không đoán mò**, đưa về xanh.

### Setup

Tạo thư mục lab:

```bash
mkdir -p ~/docker-lab-08 && cd ~/docker-lab-08
```

Tạo file `docker-compose.yml` **cố ý có lỗi**:

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: appuser
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: votes
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U appuser -d votes"]
      interval: 5s
      timeout: 3s
      retries: 10
      start_period: 10s

  web:
    image: python:3.12-slim
    working_dir: /app
    command: |
      sh -c "pip install -q psycopg2-binary flask &&
             cat > /app/app.py <<'PY'
      import os, time, psycopg2
      from flask import Flask
      app = Flask(__name__)
      DB_HOST = os.environ.get('DB_HOST', 'db')
      DB_USER = os.environ.get('DB_USER', 'appuser')
      DB_PASS = os.environ.get('DB_PASS', 'lab')
      DB_NAME = os.environ.get('DB_NAME', 'votes')
      @app.route('/')
      def home():
          try:
              conn = psycopg2.connect(host=DB_HOST, user=DB_USER, password=DB_PASS, dbname=DB_NAME, connect_timeout=3)
              conn.close()
              return 'OK: db reachable'
          except Exception as e:
              return f'FAIL: {type(e).__name__}: {e}', 500
      app.run(host='0.0.0.0', port=8080)
      PY
             python app.py"
    environment:
      DB_HOST: database        # ← CỐ Ý SAI: tên service là "db", không phải "database"
      DB_USER: appuser
      DB_PASS: lab
      DB_NAME: votes
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy
```

Khởi động:

```bash
docker compose up -d
```

### Act 1 — "App đỏ, bắt đầu điều tra"

Mở `http://localhost:8080`:

```
FAIL: OperationalError: could not translate host name "database" to address: Name or service not known
```

(Hoặc `curl http://localhost:8080`.)

**QA mindset** — mở Notes, bắt đầu timeline:

| Thời gian | Quan sát | Suy luận |
| --- | --- | --- |
| 17:00 | `curl localhost:8080` → 500, body `OperationalError: could not translate host name "database"` | App báo không resolve được tên `database` |

### Act 2 — "Kiểm tra container state"

```bash
docker compose ps
# NAME         STATUS                   PORTS
# app-db-1     Up 1 minute (healthy)    5432/tcp
# app-web-1    Up 50 seconds            0.0.0.0:8080->8080/tcp
```

Cả hai `Up`, DB `healthy`. Timeline:

| 17:01 | `compose ps`: db healthy, web up | Service chạy đủ; lỗi nằm ở kết nối/config |

> [!NOTE]
> Nếu dừng ở đây mà báo cáo "db ok, web ok, nhưng lỗi 500" là **thiếu bằng chứng**. Phải đào sâu hơn.

### Act 3 — "Test DNS từ web"

Suy luận: app báo "không resolve `database`". Thử DNS từ container `web`:

```bash
docker compose exec web getent hosts database
# (trống, exit code != 0)       ← không resolve

docker compose exec web getent hosts db
# 172.19.0.2      db              ← resolve được!
```

Timeline:

| 17:02 | `exec web getent hosts database` → trống. `exec web getent hosts db` → 172.19.0.2 | Service tên là `db`, không phải `database` |

**Giả thuyết**: env `DB_HOST` của `web` set sai thành `database`.

### Act 4 — "Confirm env sai từ cấu hình"

Kiểm tra env thực tế đang chạy:

```bash
docker compose exec web env | grep DB
# DB_HOST=database              ← đúng là sai
# DB_USER=appuser
# DB_PASS=lab
# DB_NAME=votes
```

Và đọc config từ inspect (để đảm bảo khớp):

```bash
docker inspect --format='{{json .Config.Env}}' $(docker compose ps -q web) | jq | grep DB
# "DB_HOST=database",
# "DB_USER=appuser",
# ...
```

Cả `exec` lẫn `inspect` đều confirm — env `DB_HOST=database` là sai.

Timeline:

| 17:03 | `exec web env`: DB_HOST=database. `inspect Config.Env`: giống vậy. | Giả thuyết đã confirm. Nguồn lỗi: docker-compose.yml, service `web`, env `DB_HOST`. |

### Act 5 — "Fix và smoke test"

Sửa `docker-compose.yml`:

```yaml
    environment:
      DB_HOST: db              # ← sửa từ "database"
      ...
```

Áp dụng:

```bash
docker compose up -d
# [+] Running 2/2
#  ✔ Container app-db-1    Running
#  ✔ Container app-web-1   Recreated
```

Compose thấy env đổi → recreate `web`. `db` không đụng.

**Smoke test ngay** (rất quan trọng — không "giả định đã fix"):

```bash
curl http://localhost:8080
# OK: db reachable                ← xanh
```

Timeline:

| 17:05 | Sửa DB_HOST → db, `compose up -d` recreate web | Apply fix |
| 17:05 | `curl localhost:8080` → "OK: db reachable" | Smoke test pass |

### Act 6 — "Làm khó hơn: cố ý break healthcheck"

Giờ thử tình huống "DB có vấn đề từ gốc". Sửa healthcheck sang port sai:

```yaml
  db:
    image: postgres:16
    ...
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U appuser -d votes -h localhost -p 9999"]
      interval: 5s
      timeout: 3s
      retries: 5
      start_period: 5s
```

Chạy lại:

```bash
docker compose down
docker compose up -d
```

Đợi ~30 giây, kiểm tra:

```bash
docker compose ps
# app-db-1     Up 30 seconds (unhealthy)
# app-web-1    Created                        ← web KHÔNG start vì depends_on service_healthy chờ db
```

Web **không start** vì `depends_on.condition: service_healthy` — tốt, không để user hit một app half-broken.

Đọc healthcheck log:

```bash
docker inspect --format='{{json .State.Health}}' $(docker compose ps -q db) | jq '.Log[-1]'
# {
#   "Start": "2026-12-13T17:10:30Z",
#   "ExitCode": 2,
#   "Output": "localhost:9999 - no response\n"
# }
```

Timeline:

| 17:10 | `compose ps`: db unhealthy, web Created (chưa start) | depends_on chặn web vì db không healthy |
| 17:10 | `inspect State.Health`: ExitCode 2, Output "9999 - no response" | Healthcheck kiểm port 9999 (sai) |

Fix healthcheck, apply:

```yaml
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U appuser -d votes"]
      ...
```

```bash
docker compose up -d
docker compose ps
# db healthy, web up
curl http://localhost:8080
# OK: db reachable
```

### Act 7 — Dọn dẹp

```bash
docker compose down
# KHÔNG -v — lab này có volume ngầm (postgres default)
# nếu muốn sạch hẳn: docker compose down -v
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | App 500, lỗi "name not known" | Đọc kỹ error message trước khi suy luận |
| 2 | `compose ps` — cả 2 Up | "Up" không đủ, phải đào sâu |
| 3 | `exec getent hosts` test DNS | DNS fail = tên service trong config sai |
| 4 | `exec env` + `inspect Config.Env` | 2 cách xem env, confirm giả thuyết |
| 5 | Sửa, recreate, smoke test | Luôn test sau khi fix, không giả định |
| 6 | Break healthcheck cố ý | `depends_on + service_healthy` chặn start |
| 7 | `down` không `-v` | Mặc định an toàn (bài học Module 05) |

## 🧭 Checklist chẩn đoán — in dán ở bàn

Trước khi liệt kê lệnh, đây là sơ đồ ra quyết định: bạn thấy gì ở `compose ps` → đi hướng nào.

```mermaid
flowchart TD
    Start[Stack có vấn đề<br/>docker compose ps] --> Q1{Container ở trạng thái gì?}
    Q1 -->|Running + healthy| RH[Vào trong test<br/>exec getent / curl]
    Q1 -->|Running + unhealthy| RU[Đọc healthcheck log<br/>inspect State.Health]
    Q1 -->|Restarting| RS[Container không stable<br/>logs --tail + inspect ExitCode]
    Q1 -->|Exited code != 0| EX[Process chết<br/>logs + inspect State.Error]
    Q1 -->|Up nhưng chưa healthy| ST[Chờ hoặc tăng start_period]

    RH --> H[Dựng giả thuyết cụ thể<br/>có thể test]
    RU --> H
    RS --> H
    EX --> H
    H --> F[Fix → smoke test → ghi timeline]

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style RH fill:#d4edda,stroke:#155724,color:#000
    style RU fill:#fff3cd,stroke:#856404,color:#000
    style RS fill:#f8d7da,stroke:#721c24,color:#000
    style EX fill:#f8d7da,stroke:#721c24,color:#000
    style ST fill:#d1ecf1,stroke:#0c5460,color:#000
    style H fill:#fff3cd,stroke:#856404,color:#000
    style F fill:#d4edda,stroke:#155724,color:#000
```

Khi stack có vấn đề, chạy theo thứ tự:

1. **`docker compose ps`** — service nào Up, nào Exited, nào unhealthy?
2. **`docker compose logs --since=10m --tail=50 --timestamps <service>`** — nó nói gì gần đây?
3. **Nếu có healthcheck**: `docker inspect --format='{{json .State.Health}}' <container> | jq '.Log[-1]'` — check cuối cùng fail như thế nào?
4. **Nếu service running**: `docker compose exec <service> ...` — vào trong test DNS, kết nối, env.
5. **Nếu service exited/restarting**: `docker inspect <container>` — đọc `State.ExitCode`, `State.Error`, `Config.Env`.
6. **Dựng giả thuyết cụ thể, có thể test** — không "service lỗi" chung chung.
7. **Ghi timeline** — tách quan sát khỏi suy luận.
8. **Sửa → smoke test** — không giả định "chắc đã fix".

## ✅ Check — bạn đã sẵn sàng tự chẩn đoán?

- [ ] Phân biệt được **Running** vs **Healthy** và biết cách thêm `healthcheck` trong Compose.
- [ ] Dùng được `docker inspect --format='{{json .State.Health}}' <c> | jq '.Log[-1]'` để đọc check cuối cùng.
- [ ] Biết 5 flag log quan trọng: `--since`, `--tail`, `--timestamps`, `-f`, `--no-color`, và vì sao chúng cần thiết.
- [ ] Giải thích được "giả thuyết có thể bác bỏ" khác "mô tả triệu chứng" ở chỗ nào.
- [ ] Biết khi nào dùng `exec` (container running) vs `inspect` (container exited hoặc cần metadata).
- [ ] Có thói quen ghi timeline (quan sát / suy luận tách cột) khi điều tra.
- [ ] Luôn smoke test sau khi fix.

## 📚 Đọc thêm

- [Docker Docs — Healthcheck](https://docs.docker.com/reference/dockerfile/#healthcheck) — syntax chi tiết, nơi declare.
- [Compose — depends_on with condition](https://docs.docker.com/compose/compose-file/05-services/#depends_on) — service_started vs service_healthy vs service_completed_successfully.
- [Docker Docs — docker inspect](https://docs.docker.com/reference/cli/docker/container/inspect/) — các template Go hay dùng.
- Blog post: "Debugging distributed systems" của Cindy Sridharan — không phải Docker-specific nhưng pattern giả thuyết/timeline giống hệt.

---

**Tiếp theo:** [Module 09 — QA trong Docker](09-qa-trong-docker.vi.md)
