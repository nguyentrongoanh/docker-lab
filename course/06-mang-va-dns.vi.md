# 6. Mạng và DNS

**Mục tiêu:** Sau module này, bạn **không còn nhầm `localhost` với "máy Mac"** khi làm việc bên trong container. Bạn biết vì sao hai container trong cùng Compose "gọi nhau bằng tên" được, biết lệnh để **kiểm tra** DNS hoạt động, và hiểu sự khác nhau giữa **cổng nội bộ** (chỉ container nói với nhau) và **cổng xuất bản** (Mac truy cập được).

Module này rất thực tế cho QA: 80% lỗi "không gọi được service" là do hiểu sai mạng Docker. Đọc kỹ scenario và lab.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Network** | "Đường đi" cho các container nói chuyện với nhau. Docker tạo network ảo bên trong VM Linux. |
| **Bridge network** | Loại network phổ biến nhất của Docker. Giống "mạng Wi-Fi nội bộ" — các container trong cùng một bridge thấy nhau. |
| **DNS** | Dịch tên sang địa chỉ IP. Ví dụ `google.com → 142.250.x.x`. Trong Docker, tên service được dịch sang IP của container. |
| **Service name** | Tên bạn đặt cho service trong `docker-compose.yml` (vd `redis`, `db`, `vote`). Dùng làm hostname để gọi service đó. |
| **Hostname** | Tên của một "máy" trong network. Container của bạn cũng là một "máy" ảo, có hostname riêng. |
| **Port** (cổng) | Một "cửa" trên máy để nhận kết nối. Vd web chạy ở cổng 80, PostgreSQL ở 5432. |
| **Internal port** | Cổng mà app bên trong container lắng nghe (vd Redis trong container lắng nghe 6379). |
| **Published port** | Cổng của Mac được "mở ra ngoài" và nối vào cổng internal (vd `-p 6379:6379`). |
| **localhost** | Tên đặc biệt nghĩa là "chính máy tôi đang đứng". Bên trong container, `localhost` = container đó, KHÔNG phải Mac. |
| **127.0.0.1** | Địa chỉ IP tương đương `localhost`. |
| **getent hosts** | Lệnh Linux hỏi hệ điều hành "cái tên này trỏ đến IP nào?". Hữu ích để test DNS trong container. |
| **curl** | Lệnh gọi HTTP. Giống mở trình duyệt vào URL, nhưng chạy từ Terminal. |

## 🏠 Vấn đề — hai container muốn nói chuyện

Hãy bắt đầu từ tình huống thực tế.

**🎬 Scenario — "App web muốn đọc Redis cache"**

Bạn có 2 container:
- `web` = app Python đọc data từ Redis rồi render HTML.
- `redis` = cache Redis.

Dev viết trong app Python:
```python
r = redis.Redis(host="localhost", port=6379)
r.get("hello")
```

App chạy trong container `web`. Redis chạy trong container `redis`. Kết quả:

```
ConnectionError: Error 111 connecting to localhost:6379. Connection refused.
```

**Vì sao?** Bên trong container `web`, `localhost` là **chính container `web`**, không phải container `redis`, không phải Mac. Trong container `web` **không có Redis chạy** → cổng 6379 của container `web` không có ai nghe → refused.

Phải viết:
```python
r = redis.Redis(host="redis", port=6379)
```

Tên `redis` chính là **service name** trong `docker-compose.yml`. Docker có DNS nội bộ, dịch `redis` thành IP của container `redis`.

> [!IMPORTANT]
> **Bài học #1:** `localhost` bên trong container = **chính container đó**, không phải Mac, không phải container khác.
>
> **Bài học #2:** Gọi service khác bằng **service name**, không bằng `localhost`, không bằng IP cứng.

## 🌐 Bridge network của Compose — "mạng Wi-Fi nội bộ"

Khi bạn chạy `docker compose up`, Compose **tự tạo một network** cho stack đó. Mọi service trong file Compose đó cùng ở trong network này → **thấy nhau** và gọi nhau bằng **tên**.

> [!IMPORTANT]
> **Analogy — chung cư và danh bạ nội bộ**
>
> Một stack Compose = một **tầng chung cư**. Các service trong stack = các **căn hộ** trên tầng đó. Tầng có **danh bạ nội bộ** (DNS) — bạn gõ số căn (service name), lễ tân chuyển tới đúng cửa (IP container).
>
> Căn `web` muốn gọi căn `redis`? Gõ số **`redis`**, lễ tân biết.
>
> Căn `web` gõ **`localhost`**? Lễ tân hiểu là "gọi chính căn mình đang đứng". Không gọi được căn khác.

Minh hoạ:

```mermaid
flowchart LR
    subgraph Net[Compose network: web-app_default]
        W[Container: web<br/>app Python]
        R[Container: redis<br/>cache]
        D[Container: db<br/>PostgreSQL]
    end
    W -->|redis:6379| R
    W -->|db:5432| D
    Mac[Mac của bạn] -.->|http://localhost:8000| W

    style W fill:#d4edda,stroke:#155724,color:#000
    style R fill:#fff3cd,stroke:#856404,color:#000
    style D fill:#d1ecf1,stroke:#0c5460,color:#000
    style Net fill:#f5f5f5,stroke:#333,color:#000
    style Mac fill:#e2e3e5,stroke:#383d41,color:#000
```

Trong network của Compose: `web` gọi `redis:6379` và `db:5432` trực tiếp bằng **tên service**. Mac truy cập `web` thông qua cổng được xuất bản (`-p 8000:...`).

### Lệnh xem network Docker

```bash
docker network ls
# NETWORK ID     NAME                 DRIVER    SCOPE
# 7b3f2a...      bridge               bridge    local       ← network mặc định của Docker
# a1c2d3...      host                 host      local
# e4f5a6...      none                 null      local
# f9b2c1...      my-app_default       bridge    local       ← network Compose tự tạo
```

- `bridge` = network mặc định. Container chạy bằng `docker run` **không có `--network`** sẽ vào đây — nhưng **DNS theo tên không hoạt động** trong bridge mặc định. Tránh dùng cho app thật.
- `my-app_default` = network **do Compose tạo** cho project `my-app`. Trong đây **DNS theo tên service hoạt động**.

```bash
docker network inspect my-app_default
# JSON dài. Section "Containers" liệt kê container đang ở trong network, cùng IP.
```

> [!TIP]
> Compose đặt tên network = `<tên project>_default`. Tên project mặc định = tên thư mục chứa file compose. Muốn đổi, dùng `docker compose -p <tên project>` hoặc đặt `name:` trong `docker-compose.yml`.

## 🔢 Internal port vs Published port — hai cổng khác nhau!

Đây là chỗ gây hiểu nhầm nhiều nhất cho QA mới. Phải tách rõ:

| | Internal port | Published port |
| --- | --- | --- |
| **Là gì** | Cổng app lắng nghe **trong container** | Cổng **trên Mac** được nối vào internal |
| **Do ai quyết** | App (vd Redis mặc định 6379) | Bạn (dùng `-p` hoặc `ports:`) |
| **Ai gọi được** | Chỉ container khác **trong cùng network** | Mac + bất cứ ai thấy Mac (nếu không firewall) |
| **Thấy trong `ps`** | Cột `PORTS` phần `:6379` bên phải | Cột `PORTS` phần `0.0.0.0:6379->` bên trái |
| **Cú pháp Compose** | `expose: ["6379"]` (tuỳ chọn) | `ports: ["6379:6379"]` |

Cú pháp `ports:` trong Compose:

```yaml
services:
  web:
    image: nginx
    ports:
      - "8080:80"      # Mac:8080 → container:80
```

Giải thích `"8080:80"`:
- Bên **trái** `8080` = cổng trên Mac (published). Mở trình duyệt `http://localhost:8080` trên Mac.
- Bên **phải** `80` = cổng trong container (internal). Nginx lắng nghe 80.

Hai bên có thể **khác nhau**. Thường dev chạy nhiều service trên Mac → đổi cổng bên trái để tránh đụng; cổng bên phải giữ nguyên (đúng cổng app chạy).

### Khi nào KHÔNG cần `ports:`?

**Rất quan trọng.** DB thường **không cần xuất bản cổng ra Mac**. Ví dụ:

```yaml
services:
  web:
    image: my-web
    ports:
      - "8080:80"            # cần — user vào trình duyệt
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: lab
    # KHÔNG có ports: → cổng 5432 của DB chỉ container khác gọi được
```

Vì sao? Vì **chỉ có `web` cần gọi DB**, mà `web` ở cùng network với `db`, gọi `db:5432` là đủ. Không cần Mac truy cập trực tiếp DB. Lợi:
- **An toàn hơn**: DB không "lộ" ra Mac, giảm bề mặt tấn công.
- **Tránh đụng cổng**: Mac có thể đã có PostgreSQL khác chạy 5432.

> [!TIP]
> **Nguyên tắc:** chỉ `ports:` cho service **cần truy cập từ ngoài** (web UI, API public). Dependency nội bộ (DB, cache, queue) **không `ports:`**.

Nếu lỡ cần debug — muốn mở DB client trên Mac vào DB container — thêm tạm `ports: ["5432:5432"]`, xong rồi xoá.

### `expose:` là gì?

```yaml
services:
  api:
    image: my-api
    expose:
      - "8000"           # "khai báo" cổng 8000 là internal — tài liệu hoá
```

`expose:` **không** xuất bản ra Mac. Nó chỉ là **ghi chú** — "service này mở cổng 8000 cho container khác trong network". Thực ra ngay cả không có `expose:`, nếu app lắng nghe 8000 thì container khác gọi `api:8000` vẫn được. Vậy nên `expose:` thường bỏ qua trong file Compose đơn giản.

## 🔍 Kiểm tra DNS hoạt động — `getent hosts`

Khi debug "tại sao web không gọi được db?", đầu tiên là **test DNS**: web có **biết `db` là IP nào không**?

```bash
docker compose exec web getent hosts db
# 172.19.0.3      db
```

Giải thích:
- `docker compose exec web ...` = chạy lệnh **bên trong container `web`**. (Giống SSH vào container.)
- `getent hosts db` = hỏi hệ điều hành "cái tên `db` trỏ đến IP nào?".
- Output `172.19.0.3  db` = DNS hoạt động, `db` trỏ đến IP `172.19.0.3`.

Nếu DNS **không hoạt động**:
```bash
docker compose exec web getent hosts db
# (không có output, exit code != 0)
```

→ `db` không resolve được. Thường vì:
- Service `db` không chạy (gõ `docker compose ps` kiểm tra).
- Hai service **ở network khác nhau** (hiếm, nhưng xem phần "nhiều network" bên dưới).
- Gõ sai tên service.

Lệnh tương đương nếu container có sẵn `nslookup`:
```bash
docker compose exec web nslookup db
```

Nếu không có `getent` cũng không có `nslookup` (image rất nhỏ), tạm cài:
```bash
docker compose exec web sh -c "apk add --no-cache bind-tools || apt-get update && apt-get install -y dnsutils"
```

> [!NOTE]
> Image `alpine` có sẵn `getent`. Image `busybox` thì có `nslookup`. Image `python:slim` có cả hai. Muốn chắc, thử cả 2 lệnh.

### Test kết nối thực sự với `curl`

DNS resolve được **chưa đảm bảo** app kia đang chạy. Test kết nối thật:

```bash
docker compose exec web curl -s http://api:8000/health
# {"status":"ok"}
# → kết nối OK và service api trả lời

docker compose exec web curl -v http://api:8000/health
# -v = verbose, in cả bước TCP connect, HTTP request, response
# → dùng khi debug: thấy chính xác bước nào fail
```

Nếu `curl: (7) Failed to connect to api port 8000: Connection refused` → DNS OK nhưng app không nghe cổng đó (có thể chưa start xong, có thể lắng nghe `127.0.0.1` nên không ai gọi vào được).

## 🏘 Nhiều network trong một stack — front-tier và back-tier

Một container có thể ở **nhiều network cùng lúc**. Đây là pattern thiết kế hệ thống nhiều tầng.

**🎬 Scenario — "Voting App: tách front và back"**

Voting App (bạn sẽ học ở [Module 07](07-voting-app.vi.md)) có 5 service:
- `vote` (web vote), `result` (web kết quả) — **front**.
- `redis`, `worker`, `db` — **back**.

Không muốn `vote` gọi trực tiếp `db` (vì data ngắn hạn qua `redis` là đủ). Tách 2 network:

```yaml
services:
  vote:
    networks:
      - front-tier
      - back-tier      # cần vào back để gọi redis

  result:
    networks:
      - front-tier
      - back-tier      # cần vào back để gọi db

  redis:
    networks:
      - back-tier      # chỉ back-tier thấy

  worker:
    networks:
      - back-tier

  db:
    networks:
      - back-tier

networks:
  front-tier:
  back-tier:
```

Hệ quả:
- `vote` thấy `redis` (cùng `back-tier`). `vote` thấy `result` (cùng `front-tier`).
- `vote` **không** thấy `db` trực tiếp — không được invite vào network với `db`.
- `redis` và `db` không nói chuyện với nhau được — trừ khi có `worker` làm cầu (worker ở `back-tier`).

Minh hoạ:

```mermaid
flowchart TB
    subgraph FT[front-tier network]
        V[vote]
        RS[result]
    end
    subgraph BT[back-tier network]
        V2[vote]
        RS2[result]
        R[redis]
        W[worker]
        D[db]
    end

    style FT fill:#d4edda,stroke:#155724,color:#000
    style BT fill:#fff3cd,stroke:#856404,color:#000
    style V fill:#e2f0d9,stroke:#155724,color:#000
    style RS fill:#e2f0d9,stroke:#155724,color:#000
    style V2 fill:#e2f0d9,stroke:#155724,color:#000
    style RS2 fill:#e2f0d9,stroke:#155724,color:#000
    style R fill:#fff9e6,stroke:#856404,color:#000
    style W fill:#fff9e6,stroke:#856404,color:#000
    style D fill:#fff9e6,stroke:#856404,color:#000
```

`vote` và `result` xuất hiện ở **cả hai** network (vì cả hai network tier). `redis`, `worker`, `db` chỉ ở `back-tier`.

> [!TIP]
> Trong công việc QA, bạn **thường không cần tự thiết kế** nhiều network. Nhưng khi đọc file Compose của dự án và thấy có `networks:` khai báo nhiều, bạn hiểu ý nghĩa — và khi debug "tại sao service A không gọi được B", nhớ **kiểm tra chúng có cùng network không**.

## 🚪 Truy cập từ Mac vào container — chỉ qua published port

Từ **Mac**, bạn **không** gọi `vote:80` được. `vote` là tên trong DNS nội bộ của Docker network, Mac không tham gia network đó.

Mac chỉ có một cách gọi container: qua **published port**. Nếu Compose có:

```yaml
    ports:
      - "8080:80"
```

Thì Mac vào `http://localhost:8080` → đi vào container port 80. Không có `ports:` → Mac không vào được (cố ý, DB chẳng hạn).

```mermaid
flowchart LR
    Mac[Mac<br/>trình duyệt] -->|localhost:8080| H[Host network<br/>Mac]
    H -->|forward:8080→80| C[Container: vote<br/>port 80]

    style Mac fill:#e2e3e5,stroke:#383d41,color:#000
    style H fill:#d1ecf1,stroke:#0c5460,color:#000
    style C fill:#d4edda,stroke:#155724,color:#000
```

## ⚠️ Những lỗi mạng thường gặp — checklist

Khi "service không gọi được":

| Triệu chứng | Nguyên nhân có thể | Cách kiểm tra |
| --- | --- | --- |
| Trong container: `curl localhost:6379` refused | `localhost` = container đó, không có Redis | `curl redis:6379` thay vào |
| Trong container: `curl db` không resolve | `db` không ở cùng network | `docker compose exec web getent hosts db` |
| Trên Mac: `curl localhost:5432` refused | DB không có `ports:` → không ai xuất bản | Thêm `ports: ["5432:5432"]` tạm, hoặc gọi từ container khác |
| `bind: address already in use` | Cổng Mac đã có service khác chiếm | `lsof -i :5432` tìm, hoặc đổi sang cổng khác |
| Hai container cùng project nhưng không thấy nhau | Chạy bằng `docker run` thay vì `compose` | Chuyển qua Compose, hoặc tạo network và `--network` cùng |

## 🧪 Lab chaos — "Tại sao vote không thấy redis?"

Bối cảnh: Bạn mới join team. Dev giao bạn demo stack vote-redis-worker. Bạn clone về, chạy, mở trình duyệt — service `vote` không gửi được vote. Log báo `Error connecting to localhost`. Bạn phải tìm ra vì sao và sửa.

### Setup

Tạo thư mục lab:

```bash
mkdir -p ~/docker-lab-06 && cd ~/docker-lab-06
```

Tạo file `docker-compose.yml` **cố ý có lỗi** để bạn debug:

```yaml
services:
  vote:
    image: python:3.12-slim
    working_dir: /app
    command: |
      sh -c "pip install -q redis flask &&
             cat > /app/app.py <<'PY'
      import os, redis
      from flask import Flask
      app = Flask(__name__)
      REDIS_HOST = os.environ.get('REDIS_HOST', 'localhost')
      r = redis.Redis(host=REDIS_HOST, port=6379, socket_connect_timeout=2)
      @app.route('/')
      def vote():
          try:
              r.incr('votes')
              return f\"OK, votes={r.get('votes').decode()}\"
          except Exception as e:
              return f\"FAIL: {type(e).__name__}: {e}\", 500
      app.run(host='0.0.0.0', port=8080)
      PY
             python app.py"
    environment:
      REDIS_HOST: localhost        # ← CỐ Ý SAI
    ports:
      - "8080:8080"

  redis:
    image: redis:7-alpine
```

Chạy:

```bash
docker compose up -d
docker compose ps
# cả 2 phải Running
```

### Act 1 — "Vote không được"

Mở trình duyệt `http://localhost:8080`:

```
FAIL: ConnectionError: Error 111 connecting to localhost:6379. Connection refused.
```

Hoặc gõ từ Mac:

```bash
curl http://localhost:8080
# FAIL: ConnectionError: ...
```

**Ghi lại triệu chứng** (QA mindset): app chạy, Mac vào được, app trả lỗi `ConnectionError localhost:6379`.

### Act 2 — "Thử sửa bằng cách sai: expose 6379 ra Mac"

Suy luận sai thường gặp: "chắc Redis không mở cổng ra ngoài — thêm `ports:` cho Redis thì chắc OK".

Sửa `docker-compose.yml`:

```yaml
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"      # thử xuất bản ra Mac
```

Restart:

```bash
docker compose up -d
```

Mở lại `http://localhost:8080` → **vẫn FAIL**.

> [!CAUTION]
> Thấy không? Xuất bản cổng Redis ra Mac **không giúp gì** — vì vấn đề không nằm ở Mac. Vấn đề nằm **bên trong container `vote`**: nó gọi `localhost:6379`, mà `localhost` bên trong `vote` là **container `vote`**, không có Redis.
>
> Khi debug, **đừng vội sửa**. Hiểu triệu chứng trước đã.

Xoá `ports:` thừa đi cho sạch:

```yaml
  redis:
    image: redis:7-alpine
    # không ports — Redis không cần Mac truy cập
```

### Act 3 — "Vào trong vote, kiểm tra DNS"

Mở shell trong container `vote`:

```bash
docker compose exec vote sh
```

Bên trong, test DNS:

```sh
# test localhost (không có gì ở 6379)
getent hosts localhost
# 127.0.0.1       localhost
curl -v http://localhost:6379 2>&1 | head -5
# Trying 127.0.0.1:6379...
# connect to 127.0.0.1 port 6379 failed: Connection refused     ← đúng như lỗi

# test redis (service name)
getent hosts redis
# 172.19.0.2      redis                                          ← resolve được!

curl -v http://redis:6379 2>&1 | head -5
# Trying 172.19.0.2:6379...
# Connected to redis (172.19.0.2) port 6379                     ← kết nối thành công
exit
```

**Khoảnh khắc "Aha!"**: `localhost` không trỏ tới Redis; `redis` thì có. Suy luận sai của ta ở Act 2 giờ rõ: không phải Mac thiếu đường, mà app trong `vote` **gọi sai tên**.

### Act 4 — Sửa: đổi env `REDIS_HOST` thành tên service

Sửa `docker-compose.yml`:

```yaml
  vote:
    ...
    environment:
      REDIS_HOST: redis          # ← đổi từ localhost
```

Restart:

```bash
docker compose up -d
```

Test:

```bash
curl http://localhost:8080
# OK, votes=1
curl http://localhost:8080
# OK, votes=2
curl http://localhost:8080
# OK, votes=3
```

Vote tăng lên → cả vote lẫn redis đã nói chuyện được.

### Act 5 — "Tách network front/back"

Giờ thử nâng cấp: tách 2 network, chỉ cho `vote` và `redis` nói chuyện qua `back-tier`; thêm một service `monitor` (giả) chỉ ở `front-tier`.

Cập nhật file:

```yaml
services:
  vote:
    ...
    environment:
      REDIS_HOST: redis
    ports:
      - "8080:8080"
    networks:
      - front-tier
      - back-tier

  redis:
    image: redis:7-alpine
    networks:
      - back-tier

  monitor:
    image: alpine
    command: sh -c "while true; do sleep 60; done"   # ngủ mãi, không làm gì
    networks:
      - front-tier

networks:
  front-tier:
  back-tier:
```

```bash
docker compose up -d
```

Test từ `monitor`:

```bash
docker compose exec monitor sh
```

```sh
# monitor ở front-tier, không ở back-tier
getent hosts redis
# (trống, exit code != 0)      ← không resolve được, cố ý

getent hosts vote
# 172.20.0.3      vote           ← resolve được, vì cùng front-tier

wget -qO- http://vote:8080
# OK, votes=4                    ← gọi được
exit
```

Test từ `vote`:

```bash
docker compose exec vote sh
```

```sh
getent hosts redis
# 172.21.0.2      redis          ← resolve được (back-tier)
getent hosts monitor
# 172.20.0.2      monitor        ← resolve được (front-tier)
exit
```

> [!NOTE]
> `vote` thấy **cả hai** vì nó ở cả 2 network. `monitor` không thấy `redis` vì không được invite vào `back-tier`. Đây là cách Docker **cô lập theo network** — không cần firewall phức tạp, chỉ cần khai báo trong Compose.

### Act 6 — Dọn dẹp

```bash
docker compose down
# KHÔNG -v — ở lab này không có volume, nhưng tập thói quen
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Gặp lỗi `ConnectionError localhost:6379` | Ghi lại triệu chứng trước khi suy luận |
| 2 | Thử sửa sai: xuất bản cổng Redis ra Mac | Mở ports ra Mac không giải quyết lỗi internal |
| 3 | `docker compose exec` + `getent` + `curl` | Lệnh chẩn đoán DNS và kết nối nội bộ |
| 4 | Sửa đúng: `REDIS_HOST: redis` | Gọi service bằng service name, không `localhost` |
| 5 | Tách 2 network, test cô lập | Network là ranh giới DNS và kết nối |
| 6 | `down` không `-v` | Mặc định an toàn (volume lab 05) |

## ✅ Check — bạn đã hiểu mạng Docker chưa?

- [ ] Giải thích được **vì sao** `localhost` trong container không phải Mac — bằng analogy chung cư hoặc tương đương.
- [ ] Hiểu Compose tự tạo network và service name làm DNS — gọi `redis:6379` thay vì IP.
- [ ] Phân biệt được **internal port** và **published port**, biết khi nào **không cần** `ports:`.
- [ ] Nhớ lệnh `docker compose exec <svc> getent hosts <target>` để test DNS.
- [ ] Hiểu một service có thể ở **nhiều network**, và network là ranh giới cô lập.
- [ ] Khi gặp lỗi "không gọi được", biết checklist: `ps`, `exec`, `getent`, `curl`.

## 📚 Đọc thêm

- [Docker Docs — Networking overview](https://docs.docker.com/engine/network/) — tổng quan mạng Docker.
- [Compose networking](https://docs.docker.com/compose/how-tos/networking/) — chi tiết về network trong Compose, cách tự tạo network custom.
- [Docker Docs — Container networking](https://docs.docker.com/engine/network/packet-filtering-firewalls/) — nâng cao: firewall và container.

---

**Tiếp theo:** [Module 07 — Voting App tour](07-voting-app.vi.md)
