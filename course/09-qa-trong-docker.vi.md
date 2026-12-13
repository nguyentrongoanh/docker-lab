# 9. QA trong Docker — FastAPI stack thực tế

**Mục tiêu:** Sau module này, bạn **clone được một stack đa service thực tế** (FastAPI + React + PostgreSQL + Alembic), hiểu **env/secret** nào quan trọng, chạy được **migration** để database có cấu trúc đúng, và viết được một **API smoke test** chạy **từ bên trong** mạng Compose. Đây là module "QA đi làm" — bạn sẽ dùng chính xác những kỹ thuật này cho project QA thật.

Từ Module 02 → 08 bạn đã học cách dựng container, Compose, volume, network, troubleshoot. Module này gộp hết lại vào một stack thật — giống project QA bạn sẽ test ở công ty.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **FastAPI** | Một framework Python để viết API backend. "API" = cách app phục vụ data qua HTTP (giống menu order ở nhà hàng: khách gửi yêu cầu, bếp trả món). |
| **React** | Thư viện JavaScript để làm giao diện web (frontend). Trình duyệt chạy React, gọi API của backend. |
| **PostgreSQL** | Một loại database — nơi lưu dữ liệu lâu dài. Giống "kho lưu trữ" của app. |
| **Alembic** | Công cụ chạy **migration** cho PostgreSQL. **Migration** = chỉ dẫn "sửa cấu trúc database" (tạo bảng, thêm cột…). |
| **Migration** | Một bước thay đổi schema database. Giống "cải tạo nhà bếp": thêm tủ, dời bồn rửa. Mỗi migration có số thứ tự. |
| **Schema** | Cấu trúc database: có bảng gì, bảng có cột gì, cột kiểu dữ liệu nào. Khác với **data** (nội dung trong bảng). |
| **Prestart script** | Script chạy **trước khi** backend bắt đầu phục vụ request. Thường dùng để chạy migration + seed data. |
| **Fixture** | Dữ liệu test được tạo sẵn (user test, product test…) để test có cái mà làm việc. |
| **Smoke test** | Test "kiểu sơ sài nhất": kiểm tra app có **sống** không. Giống bật đèn thử bật tắt — không test full nhưng chắc chắn không chết hẳn. |
| **Env var** (environment variable) | Biến môi trường — giá trị mà OS truyền vào app lúc chạy. Dùng để cấu hình (DB host, password, log level) **không hard-code** trong code. |
| **Secret** | Env var **nhạy cảm** (password, API key, JWT secret). Không được push lên Git. |
| **`.env` file** | File text chứa env vars. Compose đọc file này để điền vào `docker-compose.yml`. |
| **JWT** (JSON Web Token) | Chuỗi mã hoá dùng để chứng minh "tôi đã đăng nhập". Backend ký JWT bằng một **secret key**; nếu secret lộ, kẻ xấu làm giả được JWT. |
| **Service name** (tên service trong Compose) | Tên bạn đặt cho service trong `docker-compose.yml`. Container khác trong cùng project gọi bằng tên này (vd `http://backend:8000`), xem [Module 06](06-mang-va-dns.vi.md). |
| **`docker compose config`** | Lệnh in ra cấu hình **sau khi** đã substitute env vars — biết được Compose thực sự "thấy" gì. |
| **`docker compose exec`** | Chạy một lệnh bên trong container đang chạy. Giống "SSH vào container" mà không cần SSH. |

## 🍲 Analogy — nhà hàng nhiều gian bếp

Trước khi vào stack thật, hãy tưởng tượng một **nhà hàng**:

> [!IMPORTANT]
> **Nhà hàng** = application stack
>
> - **Gian khách** (dining room) = **frontend** React, nơi người dùng tương tác.
> - **Gian bếp** (kitchen) = **backend** FastAPI, nơi xử lý yêu cầu.
> - **Kho lạnh** (cold storage) = **database** PostgreSQL, nơi giữ nguyên liệu lâu dài.
> - **Lễ tân** (host) = **proxy** (Traefik/nginx), chỉ khách vào đúng bàn.
> - **Hướng dẫn nấu** (recipe book) = **Alembic migrations**, chỉ bếp sắp xếp đồ dùng.
> - **Danh sách khách VIP** = **seed data** / **fixtures**, dữ liệu mẫu để test.

Khách không trực tiếp vào kho lấy đồ (frontend không gọi thẳng database). Khách gọi món qua lễ tân → bếp → kho. Mỗi gian có **cửa riêng** nhưng cùng chung một nhà hàng → trong Docker, mỗi service là container riêng nhưng cùng chung một Compose project.

## 🏗 Stack mình sẽ dùng — `full-stack-fastapi-template`

Dự án này là template chính thức của FastAPI, có sẵn:
- **Frontend** React (TypeScript + Chakra UI).
- **Backend** FastAPI (Python).
- **PostgreSQL** database.
- **Alembic** migration.
- **Traefik** làm proxy.
- **Adminer** để xem database trực tiếp (giống phpMyAdmin).

Nó phức tạp hơn các lab trước — **cố ý**. QA ở công ty hiếm khi được test một app đơn giản, thường sẽ là stack như thế này.

> [!NOTE]
> Template thật sẽ update theo thời gian. Lab này viết cho phiên bản gần nhất tại thời điểm học. Nếu khác biệt, ưu tiên hiểu **concept** (env, migration, exec) — command cụ thể có thể xê dịch.

## 📥 Clone stack từ zero

Mở Terminal, chuyển về thư mục làm việc của bạn:

```bash
cd ~/learning                                  # hoặc thư mục bạn thích
git clone https://github.com/fastapi/full-stack-fastapi-template.git
cd full-stack-fastapi-template
```

**Giải thích:**
- `git clone <URL>` = download toàn bộ repo từ GitHub về máy.
- `cd full-stack-fastapi-template` = chuyển vào thư mục vừa clone.

Kiểm tra bên trong:

```bash
ls
```

Bạn sẽ thấy đại loại:
```
backend/           frontend/          .env             docker-compose.yml
docker-compose.override.yml           deployment.md    scripts/
```

**Giải thích các file quan trọng:**
- `docker-compose.yml` = định nghĩa các service (backend, db, frontend, proxy…).
- `docker-compose.override.yml` = **override** khi chạy local — Compose tự merge với file chính. Dùng để bật hot-reload, mount code vào container.
- `.env` = chứa env vars mà Compose substitute vào `docker-compose.yml`.
- `backend/` = source code Python FastAPI.
- `frontend/` = source code React.

> [!TIP]
> Module 04 đã giải thích Compose. Module 09 chỉ dùng — không giảng lại. Nếu bí, mở [Module 04](04-compose-nhieu-service.vi.md).

## 🗺 Dependency map — service nào nói với service nào

Trước khi chạy, phải biết **ai gọi ai** — nếu không, khi lỗi không biết đổ đâu.

```mermaid
flowchart TB
    Browser[Trình duyệt<br/>người dùng] -->|HTTP| Proxy[Traefik<br/>proxy :80]
    Proxy -->|/api/*| Backend[Backend<br/>FastAPI :8000]
    Proxy -->|/| Frontend[Frontend<br/>React :80]
    Proxy -->|/adminer| Adminer[Adminer<br/>:8080]
    Backend -->|SQL :5432| DB[(PostgreSQL<br/>db)]
    Adminer -->|SQL :5432| DB

    style Browser fill:#d1ecf1,stroke:#0c5460,color:#000
    style Proxy fill:#fff3cd,stroke:#856404,color:#000
    style Frontend fill:#d4edda,stroke:#155724,color:#000
    style Backend fill:#d4edda,stroke:#155724,color:#000
    style Adminer fill:#d4edda,stroke:#155724,color:#000
    style DB fill:#f8d7da,stroke:#721c24,color:#000
```

**Đọc sơ đồ:**
- Khách mở trình duyệt → gửi request vào **Traefik** (proxy).
- Traefik đọc URL: `/api/*` thì chuyển sang **backend**; các URL khác chuyển sang **frontend**.
- Backend muốn đọc/ghi dữ liệu → nói với **PostgreSQL** qua port 5432 (cổng mặc định của Postgres).
- **Adminer** là tool xem database qua web — cũng kết nối thẳng vào Postgres.

> [!IMPORTANT]
> Nắm vững sơ đồ này. Khi "trang không load" bạn biết **điều tra chỗ nào**: proxy down? backend down? DB down? → Module 08 đã dạy cách check healthcheck từng service.

## 🔐 Env và secret — cái nào nhạy cảm?

Mở file `.env` trong editor:

```bash
code .env           # nếu bạn dùng VS Code
# hoặc cat .env     # chỉ xem
```

Bạn sẽ thấy đại loại:

```bash
DOMAIN=localhost
STACK_NAME=full-stack-fastapi-template
SECRET_KEY=changethis               # ← nhạy cảm
POSTGRES_PASSWORD=changethis        # ← nhạy cảm
FIRST_SUPERUSER=admin@example.com
FIRST_SUPERUSER_PASSWORD=changethis # ← nhạy cảm
SMTP_USER=
EMAILS_FROM_EMAIL=info@example.com
LOG_LEVEL=info                      # ← không nhạy cảm
POSTGRES_DB=app
POSTGRES_USER=postgres
```

**Phân loại:**

| Biến | Nhạy cảm? | Vì sao |
| --- | :---: | --- |
| `SECRET_KEY` | 🔴 | Backend dùng để ký JWT. Lộ = người xấu tạo JWT giả, giả làm bất kỳ user nào. |
| `POSTGRES_PASSWORD` | 🔴 | Password đăng nhập database. Lộ = đọc/ghi toàn bộ dữ liệu. |
| `FIRST_SUPERUSER_PASSWORD` | 🔴 | Password tài khoản admin đầu tiên. Lộ = chiếm quyền admin. |
| `SMTP_USER`, `SMTP_PASSWORD` | 🟡 | Nếu config email thật, lộ = gửi spam dưới tên bạn. |
| `LOG_LEVEL` | 🟢 | Chỉ ảnh hưởng mức độ chi tiết của log. Không nhạy cảm. |
| `POSTGRES_DB`, `POSTGRES_USER`, `DOMAIN` | 🟢 | Config chung, không giúp tấn công. |

> [!CAUTION]
> `.env` **không được commit** lên Git. Kiểm tra `.gitignore` — nếu `.env` không có trong đó → thêm ngay. Template này đã có sẵn. Nhưng **nhiều project** QA sẽ gặp tự viết ra, không có → bạn cần nhớ rule này.

## 🧐 Hai loại env khác nhau — dễ nhầm

Chỗ này **cực kỳ dễ nhầm** và là nguồn bug phổ biến trong CI.

### Loại 1 — Env để Compose **substitute** vào `docker-compose.yml`

Compose đọc `.env` **khi parse file YAML**. Mục đích: điền vào các chỗ `${VAR}` trong YAML.

Ví dụ trong `docker-compose.yml`:
```yaml
services:
  db:
    image: postgres:${POSTGRES_VERSION:-16}     # ${...} = substitute
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
```

→ Compose đọc `.env`, thấy `POSTGRES_VERSION=16`, thay vào thành `postgres:16`. Nếu `.env` không có `POSTGRES_VERSION`, dùng default `16` (nhờ cú pháp `:-16`).

### Loại 2 — Env để **truyền vào bên trong container**

Những biến dưới `environment:` trong YAML — Compose **truyền vào quá trình chạy bên trong container**. Backend đọc bằng `os.environ["POSTGRES_PASSWORD"]`.

**Hai loại này có thể trùng tên nhưng là 2 chuyện khác nhau:**
- Loại 1 = "điền vào file YAML" (chỉ Compose tool thấy).
- Loại 2 = "truyền vào process trong container" (app thấy).

**🎬 Scenario — "Env substitute được, nhưng app không thấy"**

Bạn thêm vào `.env`:
```bash
MY_NEW_FLAG=xyz
```

Rồi chạy `docker compose up -d`. Backend **không thấy** `MY_NEW_FLAG`. Vì sao?

→ Vì bạn mới thêm vào `.env` (nơi Compose đọc), nhưng **chưa thêm vào** `environment:` block của service backend. Compose sẵn sàng substitute nó vào YAML — nhưng không có `${MY_NEW_FLAG}` nào trong YAML để substitute. App trong container chỉ thấy env vars mà `environment:` liệt kê (cộng thêm env mặc định của container).

**Sửa:** thêm vào `docker-compose.yml`:
```yaml
services:
  backend:
    environment:
      MY_NEW_FLAG: ${MY_NEW_FLAG}         # bây giờ app sẽ thấy
```

### Tool để tự verify — `docker compose config`

Lệnh này **in ra YAML đã substitute**. Dùng để xem Compose thực sự thấy gì:

```bash
docker compose config
```

Output là YAML đã expand — mọi `${VAR}` bị thay bằng giá trị thật. **Đọc cái này trước khi `up -d`** nếu nghi ngờ env.

Để chỉ in env của một service cụ thể:
```bash
docker compose config --environment
# in ra mapping env var mà Compose sẽ truyền vào mỗi service
```

> [!TIP]
> Trước mỗi lần deploy stack ở project thật, QA nên `docker compose config | less` một lượt. Thấy `${SOMETHING}` còn chưa được thay = `.env` thiếu biến đó. Catch bug sớm trong 10 giây.

## 🚀 Khởi động stack lần đầu

```bash
docker compose watch
```

**Giải thích:**
- `docker compose watch` = template này dùng `watch` thay cho `up`. Nó build + start + mount source code + auto-reload khi bạn sửa code.
- Nếu `watch` lỗi hoặc chậm, dùng thuần:
  ```bash
  docker compose up -d --build
  ```
- `-d` = detached (chạy nền).
- `--build` = build image trước khi start (lần đầu cần, các lần sau không cần trừ khi Dockerfile đổi).

Đợi vài phút — build frontend/backend lần đầu tốn thời gian. Khi xong, check:

```bash
docker compose ps
```

Bạn sẽ thấy khoảng 5-6 service:
```
NAME                        STATUS         PORTS
fastapi-backend-1           Up (healthy)   8000/tcp
fastapi-db-1                Up (healthy)   5432/tcp
fastapi-adminer-1           Up             0.0.0.0:8080->8080/tcp
fastapi-frontend-1          Up             5173/tcp
fastapi-proxy-1             Up             0.0.0.0:80->80/tcp
```

> [!IMPORTANT]
> Chú ý cột **STATUS**. **`Up`** nghĩa là container đang chạy — không có nghĩa app sẵn sàng. **`Up (healthy)`** nghĩa là healthcheck pass → app thực sự nhận request. [Module 08](08-troubleshooting.vi.md) đã phân biệt kỹ "Running vs Healthy".

## 🗃 Migration — bước **bắt buộc** của FastAPI stack

Schema database **không** tự nhiên có. Phải chạy migration để tạo bảng (User, Item…). Alembic là công cụ làm việc này.

Template có **prestart script** tự chạy migration khi container backend start. Nhưng nếu:
- Bạn thêm migration mới mà quên chạy.
- Container backend crash trước khi prestart xong.
- Bạn skip prestart để test lỗi (lab chaos ở dưới sẽ làm vụ này).

→ Database bị **thiếu bảng** → mọi API trả 500.

**Kiểm tra migration hiện tại:**

```bash
docker compose exec backend alembic current
```

**Giải thích:**
- `docker compose exec backend` = chạy lệnh bên trong container tên `backend`. Giống SSH vào container.
- `alembic current` = hỏi Alembic "database đang ở migration nào". Trả về số hash của migration mới nhất đã apply.

Output mẫu:
```
abc123def (head)
```

→ `(head)` nghĩa là database đã apply đến migration mới nhất.

**Kiểm tra migration **mới nhất có sẵn**:**

```bash
docker compose exec backend alembic heads
```

→ Liệt kê migration **mới nhất trong code**. Nếu khác với `current` → database bị **lag**, cần chạy:

```bash
docker compose exec backend alembic upgrade head
```

**Giải thích:** `upgrade head` = apply tất cả migration còn thiếu để đến migration mới nhất.

> [!WARNING]
> Trong CI, luôn gọi `alembic upgrade head` **trước khi** chạy test. Nếu không, test đầu tiên tạo user sẽ fail với "relation user does not exist" — bạn tưởng app bug, thực ra là DB chưa có bảng.

## 🧪 Fixture — dữ liệu test lặp lại được

QA test thường cần **data mẫu**: user test, product test, order test. Có 2 cách tạo:

**Cách xấu:** hard-code `email="test@test.com"` → chạy test lần 2 báo "email đã tồn tại" → test fail giả.

**Cách tốt:** dùng ID **unique** cho mỗi lần chạy:

```python
import uuid
import time

# cách 1: uuid
email = f"test-{uuid.uuid4()}@test.com"

# cách 2: timestamp
email = f"test-{int(time.time())}@test.com"
```

Mỗi lần chạy → email khác nhau → không trùng.

**🎬 Scenario — "Fixture user cho test đăng ký"**

Bạn viết test "đăng ký user mới, kiểm tra API trả 201". Nếu hard-code email, chạy lần 2 API trả 409 Conflict → test "fail" nhưng không phải bug.

Cách đúng — tạo helper trong test:

```python
import uuid

def make_unique_email():
    return f"qa-{uuid.uuid4().hex[:8]}@example.com"

# trong test:
email = make_unique_email()
response = client.post("/api/v1/users/signup", json={
    "email": email,
    "password": "TestPass123!",
    "full_name": "QA Test"
})
assert response.status_code == 201
```

→ Chạy 100 lần vẫn pass vì mỗi lần email khác.

> [!TIP]
> Nguyên tắc: **test không được phụ thuộc vào trạng thái trước** của database. Hoặc bạn cleanup sau mỗi test, hoặc bạn dùng ID unique để không đụng data cũ. Cả 2 đều ok, unique ID đơn giản hơn.

## 🔥 API smoke test từ **bên trong** mạng Compose

Phần này quan trọng. QA hay bị nhầm.

### Vì sao chạy từ bên trong, không từ máy Mac?

Backend FastAPI expose port `8000` **bên trong container**. Compose network cho phép container khác gọi `http://backend:8000` (xem [Module 06](06-mang-va-dns.vi.md)).

Từ máy Mac của bạn, port có thể **không được publish** ra ngoài (backend chỉ expose nội bộ, proxy mới publish). Vì vậy:
- Gọi từ Mac: `curl http://localhost:8000` → **connection refused** (port không publish).
- Gọi từ backend container khác: `curl http://backend:8000` → OK.

**Giải pháp:** dùng `docker compose exec` để chạy test **bên trong** container backend. Bên trong container đó, `http://backend:8000` là reachable (và `http://localhost:8000` cũng reachable vì trong chính nó).

### Smoke test — kiểm tra health endpoint

FastAPI template có sẵn endpoint `/api/v1/utils/health-check/` trả về `true`. Gọi nó:

```bash
docker compose exec -T backend python - <<'PY'
from urllib.request import urlopen
import json
with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
    assert r.status == 200
    assert json.load(r) is True
print('Smoke test đạt')
PY
```

**Giải thích từng dòng:**

- `docker compose exec` = chạy lệnh trong container đang chạy.
- `-T` = **không** cấp TTY. Cần cho script chạy từ CI/pipe. (TTY = terminal giả lập; cần khi gõ tay, không cần khi feed script.)
- `backend` = tên service trong `docker-compose.yml`.
- `python - <<'PY'` = chạy Python và đọc code từ **heredoc**. Heredoc = cách shell truyền nhiều dòng text qua stdin. `'PY'` trong nháy đơn = **không** expand `$var` trong block.
- `from urllib.request import urlopen` = thư viện HTTP sẵn có trong Python, không cần cài gì.
- `http://backend:8000/...` = gọi chính service `backend` qua DNS của Compose network.
- `timeout=5` = tối đa chờ 5 giây.
- `assert r.status == 200` = kiểm tra HTTP status code. Nếu khác 200 → AssertionError → exit code != 0 → test fail.
- `assert json.load(r) is True` = kiểm tra body là `true`. FastAPI health-check endpoint trả về literal `true`.
- `print('Smoke test đạt')` = in ra output xác nhận. Nếu bất kỳ assert nào fail, line này **không chạy**.
- `PY` ở cuối = đóng heredoc.

**Chạy lần đầu, bạn nên thấy:**
```
Smoke test đạt
```

Exit code:
```bash
echo $?        # in exit code của lệnh cuối
# 0 = thành công
```

> [!IMPORTANT]
> Smoke test tốt phải **exit code 0 khi pass, != 0 khi fail**. Đó là cách CI biết test pass hay không. `print` chỉ để con người đọc; exit code mới là tín hiệu.

### Vì sao không dùng `curl` thẳng?

Có thể, nhưng `curl` không có trong image Python base (image slim). Dùng `urlopen` tận dụng Python có sẵn — không phải cài thêm gì.

Nếu muốn curl:
```bash
docker compose exec -T backend sh -c 'curl -fsS http://backend:8000/api/v1/utils/health-check/'
```
→ `-f` = fail nếu HTTP != 2xx, `-sS` = silent nhưng show error. Nhưng image slim thường không có `curl` → thường phải thêm Dockerfile line `apt install curl`, phiền.

## 🎬 Scenario — "Env sai làm app xoay vòng crash"

Giả sử sáng ra bạn thấy backend báo `Up` rồi `Exited` rồi `Up` liên tục. Bạn làm gì?

**Bước 1:** Xem log mới nhất.
```bash
docker compose logs --tail=50 backend
```

**Bước 2:** Nếu log có `KeyError: 'POSTGRES_PASSWORD'` hoặc `authentication failed` → env thiếu/sai.

**Bước 3:** Verify env Compose thấy:
```bash
docker compose config | grep -A 20 "backend:"
```
→ Nếu thấy `POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}` còn nguyên (không được thay) → `.env` của bạn không có biến đó hoặc trống.

**Bước 4:** Sửa `.env`, restart service:
```bash
docker compose up -d backend        # không cần restart cả stack
```

## 🧪 Lab chaos — "Thứ Hai sáng, stack chết đứ đừ"

**Kịch bản:** Bạn là QA, vừa vào phòng, mở laptop. Dev team để lại cho bạn stack `full-stack-fastapi-template`. Nhiệm vụ của bạn: dựng lên, verify, viết smoke test, rồi cố tình phá để chắc chắn test thật sự catch được lỗi.

### Setup

```bash
cd ~/learning
git clone https://github.com/fastapi/full-stack-fastapi-template.git fastapi-lab
cd fastapi-lab
```

### Act 1 — Dựng stack, ngắm cảnh

```bash
docker compose up -d --build
# lần đầu mất 3-10 phút, pha cà phê

docker compose ps
```

> [!NOTE]
> Kỳ vọng thấy tất cả service **Up**. Nếu service nào `Restarting` liên tục → đọc log ngay:
> ```bash
> docker compose logs --tail=100 <service-name>
> ```

Mở trình duyệt vào `http://localhost` (hoặc `http://localhost:8080` cho Adminer). Frontend load được = ổn.

### Act 2 — Phá có chủ ý: skip migration

Giờ mình giả lập một lỗi thật: **database không có bảng**.

```bash
# stop backend
docker compose stop backend

# reset DB về sạch
docker compose down -v           # -v = xoá volume (db data)

# start lại chỉ db và proxy
docker compose up -d db proxy adminer

# start backend NHƯNG skip prestart (lol) — đơn giản hơn:
# chúng ta sẽ start bình thường rồi "xoá" bảng
docker compose up -d backend frontend

# đợi vài giây cho backend prestart xong
sleep 5

# giờ xoá bảng user để giả lập "quên migration"
docker compose exec -T db psql -U postgres -d app -c 'DROP TABLE "user" CASCADE;'
```

**Giải thích:**
- `psql -U postgres -d app -c '<SQL>'` = chạy SQL command trong database.
- `DROP TABLE "user" CASCADE` = xoá bảng `user` (và các bảng phụ thuộc). Giờ DB thiếu bảng.

### Act 3 — Thử API, thấy 500

```bash
docker compose exec -T backend python - <<'PY'
from urllib.request import urlopen, Request
from urllib.error import HTTPError
try:
    req = Request('http://backend:8000/api/v1/users/',
                  headers={'Accept': 'application/json'})
    with urlopen(req, timeout=5) as r:
        print('status:', r.status)
except HTTPError as e:
    print('HTTP error:', e.code)
    print('body:', e.read().decode()[:300])
PY
```

Kỳ vọng output:
```
HTTP error: 500
body: ... relation "user" does not exist ...
```

**Chẩn đoán:** DB thiếu bảng. Giờ cứu hoả.

### Act 4 — Cứu hoả: chạy migration

```bash
docker compose exec backend alembic current
# có thể trả rỗng hoặc hash cũ

docker compose exec backend alembic heads
# cho biết migration mới nhất trong code

docker compose exec backend alembic upgrade head
# chạy tất cả migration còn thiếu
```

Giờ thử lại API:

```bash
docker compose exec -T backend python - <<'PY'
from urllib.request import urlopen
with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
    print('health:', r.status, r.read())
PY
```

Kỳ vọng:
```
health: 200 b'true'
```

OK, cứu được. Giờ viết smoke test chính thức.

### Act 5 — Viết smoke test tử tế, lưu vào file

Tạo file `smoke.sh`:

```bash
cat > smoke.sh <<'SH'
#!/bin/bash
set -e        # -e = thoát ngay nếu lệnh nào fail

docker compose exec -T backend python - <<'PY'
from urllib.request import urlopen
import json
with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
    assert r.status == 200, f"Expected 200, got {r.status}"
    body = json.load(r)
    assert body is True, f"Expected true, got {body}"
print("PASS: health-check")
PY

echo "All smoke tests passed"
SH

chmod +x smoke.sh
./smoke.sh
```

Output kỳ vọng:
```
PASS: health-check
All smoke tests passed
```

Check exit code:
```bash
echo $?        # 0 = pass
```

### Act 6 — Phá env để chắc chắn test thật sự catch được lỗi

Mở `.env`, sửa:
```bash
POSTGRES_PASSWORD=wrongpassword         # sai password
```

Restart backend:
```bash
docker compose up -d backend
sleep 5           # đợi backend start (sẽ fail connect DB)
docker compose ps
```

Kỳ vọng thấy backend `Restarting` hoặc `Exited`. Chạy smoke test:

```bash
./smoke.sh
```

Kỳ vọng fail với lỗi (connection error, hoặc container không chạy). Exit code != 0:
```bash
echo $?        # != 0 = fail
```

> [!IMPORTANT]
> Đây là bước quan trọng nhất — **xác nhận test thực sự fail khi nên fail**. Nhiều test "pass luôn" là test **giả**: cấu trúc sai, không bao giờ catch bug gì cả. Luôn phải **phá rồi thấy fail mới tin test là thật**.

### Act 7 — Dọn dẹp

Sửa `.env` về password đúng:
```bash
POSTGRES_PASSWORD=changethis        # hoặc giá trị ban đầu
```

Restart:
```bash
docker compose up -d backend
sleep 5
./smoke.sh
# PASS
```

Dọn stack:
```bash
docker compose down -v        # -v xoá volume DB (OK trong lab)
```

**Lab xong.** Bạn đã:
- Dựng stack đa service thật.
- Chẩn đoán lỗi migration thiếu.
- Chạy `alembic upgrade head` để cứu.
- Viết smoke test bằng Python heredoc.
- Phá env để verify test "thật".

## ✅ Check — bạn đã sẵn sàng cho Module 10?

- [ ] Bạn giải thích được vì sao smoke test chạy **bên trong** Compose network, không từ Mac.
- [ ] Bạn biết dùng `docker compose config` để verify env sau khi substitute.
- [ ] Bạn phân biệt được env **cho Compose** vs env **cho app**.
- [ ] Bạn biết chạy `alembic current`, `alembic heads`, `alembic upgrade head` và giải thích được từng cái.
- [ ] Bạn biết lý do dùng ID unique cho fixture (tránh collision).
- [ ] Bạn biết liệt kê 3 env nhạy cảm (SECRET_KEY, POSTGRES_PASSWORD, FIRST_SUPERUSER_PASSWORD) và 1 env không nhạy cảm (LOG_LEVEL).

Pass hết → chuyển sang Module 10. Chưa pass → quay lại scenario tương ứng, làm lại.

## 📚 Đọc thêm

- [Full Stack FastAPI Template](https://github.com/fastapi/full-stack-fastapi-template) — docs chính thức.
- [Alembic Tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html) — nếu bạn muốn hiểu sâu migration.
- [Docker Compose — environment variable precedence](https://docs.docker.com/compose/environment-variables/envvars-precedence/) — thứ tự ưu tiên env.

---

**Tiếp theo:** [Module 10 — Playwright trong container và Ephemeral environments](10-playwright-va-ephemeral.vi.md)
