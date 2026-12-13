# 13. Image optimization sâu — Từ 1.8GB về 85MB

**Mục tiêu:** Sau module này, bạn **đo được** kích thước image chính xác (không chỉ `docker images`), biết dùng công cụ **dive** để nhìn từng layer, hiểu trade-off giữa `python:3.12` vs `slim` vs `alpine` vs **distroless** vs `scratch`, và áp dụng được **multi-stage nâng cao** + `.dockerignore` chuẩn production để đưa một image Python 1.8GB về **dưới 100MB** — mà app vẫn chạy y nguyên.

Đây là module **đầu tiên của phần production-grade**. Bạn đã có mental model Docker (Module 00-12). Giờ là lúc làm cho image "đi được máy bay" — gọn, nhẹ, nhanh.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Image size** | Dung lượng image khi lưu trên disk. `docker images` in ra cột `SIZE`. |
| **Layer** | Một "lát bánh" của image. Mỗi `RUN`/`COPY`/`ADD` tạo một layer. Xem lại [Module 03](03-dockerfile-va-build.vi.md). |
| **Cold start** | Thời gian từ lúc `docker run` tới lúc container trả lời request đầu tiên. Image to → cold start chậm. |
| **Pull time** | Thời gian tải image từ registry (Docker Hub, ECR, GCR) về máy chạy. 1GB qua mạng 100Mbps ≈ 80 giây. |
| **Attack surface** | Tổng các thành phần có thể bị tấn công. Image có nhiều package → nhiều CVE tiềm tàng. Module [15](15-image-security.vi.md) sâu hơn. |
| **Base image** | Image khởi điểm, chọn bằng `FROM`. Cùng app, đổi base → size khác nhau 10-100 lần. |
| **slim** | Biến thể "gọn" của image chính thức. Ví dụ `python:3.12-slim` = Debian bỏ các gói không cần. |
| **alpine** | Linux distro cực nhỏ (~5MB), dùng **musl libc** thay vì **glibc** — nguồn gốc của nhiều lỗi tương thích. |
| **distroless** | Image từ Google: **không có shell**, **không có package manager**, chỉ app + runtime. An toàn + nhỏ. |
| **scratch** | "Base image rỗng" — không có gì cả. Dùng cho Go/Rust binary tĩnh. |
| **Multi-stage** | Dockerfile có nhiều `FROM`. Stage cuối chỉ lấy binary, bỏ compiler. Xem lại [Module 03](03-dockerfile-va-build.vi.md). |
| **.dockerignore** | File loại trừ, giống `.gitignore`. Chặn file rác vào build context. |
| **dive** | Tool CLI phân tích layer — cho bạn thấy "layer nào to, chứa gì". |
| **musl vs glibc** | Hai thư viện C khác nhau. Alpine dùng musl → một số thư viện Python/Node compile cho glibc không chạy. |
| **Squash** | Gộp nhiều layer thành 1. Thực tế production ít dùng — multi-stage tốt hơn. |
| **BuildKit cache mount** | Cơ chế BuildKit cache package manager giữa các lần build. Teaser cho [Module 14](14-buildkit-va-buildx.vi.md). |

> [!TIP]
> Chưa quen distroless/scratch? Bình thường. Course này dạy bạn **từ smallest to smallest**: bắt đầu với slim (dễ), lên distroless (khó hơn), scratch (cuối cùng).

## 🎯 Khái niệm cốt lõi — Vì sao size quan trọng?

Người mới hay nghĩ: "Disk rẻ, image 2GB thì sao?". Trong production, size ảnh hưởng **4 thứ cụ thể**, có thể đo được bằng đồng hồ.

### 🧳 Analogy — Image là hành lý lên máy bay

> [!IMPORTANT]
> **Analogy — Hành lý quá cước**
>
> Mỗi lần deploy app = một lần check-in bay. Image của bạn = vali bạn mang.
>
> - **Vali 50kg**: trả thêm phí quá cước (storage cost), check-in lâu (pull time), kéo mỏi tay (slow cold-start), và **càng nhiều đồ càng nhiều thứ dễ hỏng** (attack surface).
> - **Vali 5kg**: check-in nhanh, không phí, dễ di chuyển.
>
> Bạn **có thể** mang 50kg — nhưng mỗi lần đi lại nhà bạn phải cân nhắc. 100 lần deploy/ngày × 2GB = 200GB băng thông/ngày chỉ để "chuyển vali".

### 4 chi phí cụ thể của image to

| Chi phí | 2GB image | 50MB image | Tác động |
| --- | --- | --- | --- |
| **Pull time CI** (qua mạng 100Mbps) | ~170 giây | ~4 giây | 40 lần nhanh hơn. CI build chạy 50 lần/ngày = tiết kiệm 2 giờ. |
| **Cold start** (container first run) | 8-15s | 1-2s | Autoscale lên nhanh, serverless bật nhanh. |
| **Registry storage** | $0.10/GB/tháng × 2 = $0.20/image | $0.005 | 100 image trong registry = $20 vs $0.50/tháng. |
| **Attack surface** | Hàng trăm package | Vài chục | Bề mặt CVE giảm 10-100 lần (sâu hơn ở [Module 15](15-image-security.vi.md)). |

> [!NOTE]
> Trong lab bạn chỉ thấy "pull 2GB mất 30 giây" — vì OrbStack cache sẵn. Trong CI thật, mỗi job là máy mới toanh — **phải pull lại từ zero mỗi lần**.

## 📏 Measure first — "đừng tối ưu cái bạn chưa đo"

### Công cụ 1 — `docker images` — size tổng

```bash
docker images myapp
# REPOSITORY   TAG   IMAGE ID       CREATED        SIZE
# myapp        v1    a1b2c3d4e5f6   2 minutes ago  1.82GB
```

**Cảnh báo**: cột `SIZE` là size **sau khi giải nén**. Size khi transfer qua mạng (compressed) thường bằng ~40-60% con số này. Nhưng bạn vẫn cần quan tâm size này vì nó = dung lượng disk của node chạy container.

### Công cụ 2 — `docker history` — size per layer

```bash
docker history --no-trunc --human myapp:v1
# IMAGE          CREATED       CREATED BY                              SIZE
# a1b2c3d4e5f6   2 min ago     CMD ["python" "app.py"]                 0B
# <missing>      2 min ago     COPY . .                                45MB
# <missing>      2 min ago     RUN pip install -r requirements.txt     890MB   ← 🚨
# <missing>      2 min ago     COPY requirements.txt .                 2kB
# <missing>      2 min ago     WORKDIR /app                            0B
# <missing>      3 days ago    /bin/sh -c #(nop) CMD ...               0B
# ...            ...           (python:3.12 base)                      900MB   ← 🚨
```

Đọc từ dưới lên = thứ tự build. Hai thủ phạm lớn:
1. **`python:3.12` base** = 900MB (chứa cả gcc, dev headers, docs...).
2. **`pip install`** = 890MB (gồm numpy, pandas, torch... + file `.pyc` nấu sẵn).

Flag giải thích:
- `--no-trunc` = không cắt ngắn dòng `CREATED BY` (mặc định cắt ~60 ký tự → không đọc được lệnh gì).
- `--human` = format size dễ đọc (`890MB` thay vì `934212345`).

### Công cụ 3 — `dive` — nhìn file trong từng layer

`dive` là tool CLI **cực hữu ích** — nó mở image ra như archive, cho bạn xem layer nào thêm file nào, ở path nào, size bao nhiêu.

Cài:

```bash
brew install dive
# hoặc trên Linux: xem https://github.com/wagoodman/dive
```

Chạy:

```bash
dive myapp:v1
```

Giao diện 3 pane:
- **Trái**: danh sách layer, kèm size.
- **Giữa**: khi chọn layer → thấy cây file **thêm/sửa/xoá** trong layer đó.
- **Phải**: metric tổng — "efficiency score" (càng cao càng ít duplicate giữa layer).

> [!TIP]
> Trong `dive` bấm `Tab` để chuyển pane, `Space` để toggle modified-only, `Ctrl+F` để tìm file. Thử ngay trên image bạn có — bạn sẽ bất ngờ với số file `.pyc`, `__pycache__`, `*.md`, `locale/` nằm trong `/usr/lib/python3.12/`.

### Công cụ 4 — `docker buildx du` — disk usage của builder

BuildKit builder giữ cache. Dùng lâu → cache phình.

```bash
docker buildx du
# ID                   RECLAIMABLE  SIZE       LAST ACCESSED
# ...                  true         12.4GB     2 days ago
# ...                  false        890MB      5 minutes ago
```

Nếu cache > 20GB, dọn:

```bash
docker buildx prune --keep-storage 5GB
# Giữ tối đa 5GB cache, xoá phần cũ hơn
```

## 🎬 Scenario — "Image Python 1.8GB — sếp bảo giảm dưới 200MB"

**WHO:** Bạn, QA engineer, vừa được team lead giao điều tra CI chậm. Pipeline đang mất 8 phút chỉ cho bước "pull image" ở 3 jobs song song.
**WHAT:** Image `qa-tools:v1` = 1.82GB. Bên trong có pytest, playwright, requests, httpx, boto3, pandas... (rất nhiều tool QA).
**WHEN:** Thứ Ba sáng, có 2 giờ trước đứng standup — cần có đo đạc và plan.

Mở `dive qa-tools:v1`, bạn thấy:

```
Layer sizes:
  1.1GB  python:3.12 base
  450MB  apt-get install -y gcc g++ make libpq-dev ...   ← dev toolchain
  220MB  pip install -r requirements.txt
   45MB  COPY . .
```

Thấy ngay: **dev toolchain 450MB trong runtime image** — không cần. Compiler chỉ cần lúc build psycopg2/numpy, chạy xong có thể bỏ. Đây chính là **sân chơi của multi-stage build**.

## 🏔 Base image — chọn cho đúng

Cùng một app Python, 4 base khác nhau cho 4 kết quả rất khác:

| Base | Size | Có shell | Có package mgr | Compat | Dùng khi |
| --- | --- | --- | --- | --- | --- |
| `python:3.12` | ~1.0GB | ✅ bash | ✅ apt | 🟢 Mọi gói | Dev/debug local |
| `python:3.12-slim` | ~130MB | ✅ bash | ✅ apt | 🟢 Hầu hết | **Mặc định prod cho Python** |
| `python:3.12-alpine` | ~55MB | ✅ sh | ✅ apk | 🟡 musl — một số gói fail | Khi cần thật nhỏ, test kỹ |
| `gcr.io/distroless/python3-debian12` | ~50MB | ❌ không | ❌ không | 🟢 glibc | Production security-focus |
| `FROM scratch` | 0MB | ❌ | ❌ | – | Chỉ cho Go/Rust static binary |

### Alpine pitfall — musl vs glibc

Alpine dùng **musl libc** (một bản implementation C library khác). Khi bạn `pip install numpy`, pip tìm wheel (pre-compiled binary) cho `linux_x86_64` — wheel đó thường compile cho **glibc**, không chạy trên musl.

Kết quả: pip **tự build từ source** → cần gcc, headers, Fortran compiler → build mất 10-20 phút, image to hơn cả slim version.

> [!WARNING]
> **Đừng dùng alpine cho Python/Node/Ruby chỉ vì nó "nhỏ"**. Với Python: `slim` (130MB) build trong 30s, `alpine` có thể mất 15 phút + sinh ra image 400MB. Alpine chỉ thực sự nhỏ cho **Go binary** hoặc **shell script**.

### Distroless — không shell, không ai

Google publish bộ image `gcr.io/distroless/*`. Chúng chỉ chứa:
- Runtime (Python/Java/Node/CA certs).
- Thư viện dynamic linker.
- **KHÔNG** có `sh`, `bash`, `apt`, `curl`, `ls`.

Pros:
- **Size nhỏ** (50-80MB cho Python).
- **Attack surface cực nhỏ** — không shell nghĩa là attacker có RCE cũng không gọi được `curl evil.com`.
- **Scan CVE sạch** (xem [Module 15](15-image-security.vi.md)).

Cons:
- **Debug khó**: không `docker exec -it container sh` được. Phải dùng image debug variant `:debug` (có busybox) hoặc `kubectl debug` trong Kubernetes.
- **Luôn phải multi-stage**: distroless không có pip/npm — phải cài ở stage trước, copy output sang.

### Scratch — base zero

Dành cho binary **static** (Go, Rust compiled với `--release`, C linking tĩnh).

```dockerfile
# Stage 1: build
FROM golang:1.22 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app .
# CGO_ENABLED=0 = compile tĩnh, không phụ thuộc libc

# Stage 2: scratch
FROM scratch
COPY --from=build /out/app /app
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
# cần CA cert nếu app gọi HTTPS; scratch không có sẵn
ENTRYPOINT ["/app"]
```

Image cuối: **chỉ size của binary**, thường 5-30MB.

> [!CAUTION]
> `FROM scratch` không có `/tmp`, không có `/etc/passwd`, không có timezone data. App nào cần những thứ này → copy thủ công từ build stage. Đừng dùng scratch cho Python/Node — chúng cần libc dynamic.

## 🏗 Multi-stage build nâng cao

Ở [Module 03](03-dockerfile-va-build.vi.md) bạn đã làm multi-stage cơ bản (`FROM X AS build` + `FROM Y`). Production có vài pattern nâng cao.

### Pattern 1 — Build + Test + Runtime (3 stage)

```dockerfile
# ============ STAGE 1: BUILD ============
FROM python:3.12 AS build
# dùng full python để có đủ toolchain

WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt
# --user   = cài vào /root/.local, dễ copy sang stage sau
# --no-cache-dir = không giữ cache pip wheel (giảm size ngay stage này)

COPY . .

# ============ STAGE 2: TEST ============
FROM build AS test
# kế thừa build — có code + deps

RUN pip install --user pytest pytest-cov
RUN python -m pytest tests/ --cov=app
# nếu test fail, build fail — không ra được stage runtime

# ============ STAGE 3: RUNTIME ============
FROM python:3.12-slim AS runtime
# slim cho runtime — gọn, không có toolchain

WORKDIR /app

# Copy deps đã cài từ stage build (không chạy pip lại)
COPY --from=build /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

# Copy code
COPY --from=build /app /app

CMD ["python", "app.py"]
```

Build mặc định chạy đến stage cuối (`runtime`):

```bash
docker build -t myapp:v1 .
```

Chỉ build tới stage test (debug test fail):

```bash
docker build --target test -t myapp:test .
docker run --rm myapp:test
# → chạy pytest tương tác
```

> [!TIP]
> `--target` cực hữu ích khi debug. "Build chậm, không biết stage nào fail?" → `--target build` dừng sau build, exec vào xem.

### Pattern 2 — Shared base stage

Khi có nhiều app cùng base, extract chung:

```dockerfile
# Base chung
FROM python:3.12-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# App 1
FROM base AS app1
COPY app1/ /app/
CMD ["python", "/app/main.py"]

# App 2
FROM base AS app2
COPY app2/ /app/
CMD ["python", "/app/main.py"]
```

Build riêng:
```bash
docker build --target app1 -t myorg/app1 .
docker build --target app2 -t myorg/app2 .
```

### Pattern 3 — Copy từ image external

```dockerfile
FROM python:3.12-slim

# Copy binary từ image khác (không phải stage cùng Dockerfile)
COPY --from=golang:1.22 /usr/local/go/bin/go /usr/local/bin/go
```

Hữu ích khi bạn cần 1-2 file từ image lớn mà không muốn kéo cả image đó.

## 🚫 .dockerignore — chuẩn production

`.dockerignore` chuẩn cho dự án Python QA của bạn:

```gitignore
# Git / VCS
.git
.gitignore
.github

# Python
__pycache__
*.pyc
.pytest_cache/
.mypy_cache/
.ruff_cache/
.coverage
htmlcov/
.venv
venv/

# Node
node_modules
npm-debug.log*

# IDE / OS
.vscode
.idea
*.swp
.DS_Store

# Env & secret
.env
.env.*
!.env.example      # giữ file example
*.pem
*.key

# Build output
dist/
build/
*.egg-info/

# Test artifact
.tox/
test-results/
screenshots/
videos/
*.log

# Docker meta
Dockerfile*
docker-compose*.yml
.dockerignore

# Doc / media
*.md
docs/
*.mp4
```

> [!IMPORTANT]
> Dòng `!.env.example` quan trọng: pattern có dấu `!` = **đảo ngược**, "loại trừ khỏi loại trừ". Dùng khi bạn muốn ignore `.env.*` chung nhưng vẫn giữ `.env.example` làm template.

Kiểm tra nhanh context size trước khi build:

```bash
docker build --no-cache --progress=plain -t test . 2>&1 | head -20
# Dòng "transferring context: ..." cho biết đang gửi bao nhiêu
```

Nếu thấy `transferring context: 1.2GB` → có cái gì đó bị quên trong `.dockerignore`.

## 🗜 Squash — và vì sao không còn cần

`docker build --squash` gộp mọi layer thành 1. Ưu: image "sạch", không layer thừa. Nhược:
- **Mất cache layer** — mỗi build tải lại từ đầu.
- **Không share layer base** với image khác cùng base.
- **Khó debug** — `dive` chỉ thấy 1 layer khổng lồ.

**Modern practice**: dùng **multi-stage** + **`--no-install-recommends`** + **cleanup trong cùng `RUN`** để tránh layer rác:

```dockerfile
# ❌ Để lại rác
RUN apt-get update
RUN apt-get install -y curl
RUN apt-get clean               # layer này không xoá được size của 2 layer trên

# ✅ Cùng layer, sạch ngay
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
```

> [!NOTE]
> `rm` ở layer sau **không giảm size**: layer trước đã ghi file, layer sau chỉ thêm metadata "đã xoá". File vẫn chiếm chỗ trong layer cũ. Phải xoá trong **cùng `RUN`** mới hiệu quả.

## 🔮 BuildKit cache mount — teaser

BuildKit (mặc định từ Docker 23+) cho phép mount **cache persistent** vào `RUN`:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt
# --mount=type=cache,target=... = cache pip wheel giữa các build
# Cache nằm ngoài image → không tăng size, nhưng tăng tốc build
```

Build lần đầu: tải wheel từ PyPI (chậm). Lần sau: pip dùng wheel từ cache local → nhanh 10x.

Chi tiết + nhiều cache mount pattern khác → [Module 14](14-buildkit-va-buildx.vi.md).

## 🎬 Scenario — "Dev chọn alpine 'vì nhỏ', build 15 phút và image to hơn slim"

**WHO:** Nam, dev vừa học Docker, đọc blog "alpine = smallest base" → đổi base image dự án Python từ `python:3.12-slim` sang `python:3.12-alpine`.
**WHAT:** PR CI chạy 20 phút rồi fail timeout. Local build 15 phút. Image kết quả 480MB (lớn hơn slim 130MB).
**WHEN:** Standup thứ Tư, Nam hỏi "sao alpine lại chậm thế?".

Dockerfile Nam viết:

```dockerfile
FROM python:3.12-alpine
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt    # requirements có numpy, pandas, psycopg2-binary
COPY . .
CMD ["python", "main.py"]
```

**Chẩn đoán**:

```bash
docker build -t nam-app:alpine . --progress=plain 2>&1 | tail -40
# Thấy dòng:
#   Building wheel for numpy (pyproject.toml): started
#   Building wheel for pandas (pyproject.toml): started
#   Building wheel for psycopg2-binary (setup.py): started
#   ... (15 phút sau)
```

**Nguyên nhân**: numpy/pandas/psycopg2-binary trên PyPI chỉ có wheel `manylinux_x86_64` (compile cho **glibc**). Alpine dùng **musl libc** — pip không thấy wheel phù hợp → **tự build từ source** → cần gcc, g++, gfortran, OpenBLAS headers → image kết quả có cả toolchain.

**Fix** — quay về slim:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]
```

Build lại:

```bash
docker build -t nam-app:slim .
# ~30 giây
docker images | grep nam-app
# nam-app slim    130MB
# nam-app alpine  480MB
```

**130MB slim < 480MB alpine** — rõ ràng. Thời gian build 30s < 15min.

> [!TIP]
> Nhớ quy tắc: **alpine chỉ thực sự nhỏ cho Go/Rust binary hoặc shell script**. Cho Python/Node có native deps, **luôn thử slim trước**. Chỉ dùng alpine khi đã test kỹ mọi dep đều có wheel/binary musl-compatible.

## 🧪 Lab chaos — "Image Python 1.8GB — từng bước xuống 85MB"

Tình huống: team đã giao bạn đưa image CI test từ 1.8GB về **dưới 100MB**. Bạn có buổi chiều.

### Setup

```bash
mkdir -p ~/docker-lab-13 && cd ~/docker-lab-13
```

Tạo app giả:

```bash
cat > app.py <<'EOF'
from flask import Flask, jsonify
import platform, sys
app = Flask(__name__)

@app.route("/")
def home():
    return jsonify({
        "python": sys.version,
        "platform": platform.platform(),
        "msg": "qa tools api"
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
EOF
```

```bash
cat > requirements.txt <<'EOF'
flask==3.0.3
requests==2.32.3
EOF
```

### Act 1 — Baseline "ngây thơ" (dev viết Dockerfile đầu tiên)

```bash
cat > Dockerfile <<'EOF'
FROM python:3.12

WORKDIR /app
COPY . .
RUN apt-get update && apt-get install -y gcc g++ make curl vim git
RUN pip install -r requirements.txt

EXPOSE 8000
CMD ["python", "app.py"]
EOF
```

```bash
docker build -t qa-api:v1 .
docker images qa-api:v1
# SIZE: ~1.4-1.8GB
```

Đo cold start:

```bash
time docker run --rm -d --name warm -p 127.0.0.1:8000:8000 qa-api:v1
# Đợi vài giây
until curl -sf http://127.0.0.1:8000/ > /dev/null; do sleep 0.2; done && echo "ready"
docker stop warm
# Ghi lại thời gian từ run → ready (có thể 3-5s trên Mac)
```

### Act 2 — Dive để nhìn thủ phạm

```bash
dive qa-api:v1
```

Trong dive:
- Layer `FROM python:3.12` → **~1050MB**.
- Layer `apt-get install gcc g++ ...` → **~400MB**.
- Layer `pip install` → **~20MB** (chỉ Flask + requests).

Thoát dive (`Q`). **Kết luận**: base image + apt tools là 90% size, pip chỉ 20MB.

### Act 3 — Fix 1: .dockerignore + bỏ apt tools runtime

Giả sử bạn đang có `__pycache__`, `.venv` trong folder:

```bash
mkdir -p __pycache__ .venv
dd if=/dev/zero of=.venv/big.bin bs=1M count=50 2>/dev/null
# giả lập .venv to 50MB
```

Tạo `.dockerignore`:

```bash
cat > .dockerignore <<'EOF'
.git
.venv
venv/
__pycache__
*.pyc
.pytest_cache
.coverage
.DS_Store
Dockerfile*
.dockerignore
*.md
EOF
```

Sửa Dockerfile — bỏ các tool dev runtime không cần:

```bash
cat > Dockerfile <<'EOF'
FROM python:3.12

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["python", "app.py"]
EOF
```

Thay đổi:
- Bỏ `apt-get install gcc g++ make curl vim git` — app runtime không cần.
- `--no-cache-dir` cho pip — không giữ wheel cache.
- `COPY requirements.txt` **trước** `COPY . .` → cache pip install.

```bash
docker build -t qa-api:v2 .
docker images qa-api:v2
# SIZE: ~1.05GB (chỉ còn base + pip)
```

Tiết kiệm ~400MB. Tiến bộ, nhưng vẫn to.

### Act 4 — Fix 2: Đổi base sang slim

```bash
sed -i.bak 's/python:3.12$/python:3.12-slim/' Dockerfile
# Đổi FROM python:3.12 → python:3.12-slim
cat Dockerfile | head -1
# FROM python:3.12-slim
```

```bash
docker build -t qa-api:v3 .
docker images qa-api:v3
# SIZE: ~160MB
```

**Từ 1.05GB xuống 160MB** — giảm 85%. Test chạy OK:

```bash
docker run --rm -d --name test3 -p 127.0.0.1:8000:8000 qa-api:v3
curl -s http://127.0.0.1:8000/ | head -c 100
docker stop test3
```

### Act 5 — Fix 3: Multi-stage (bếp sơ chế + bếp phục vụ)

Dùng full python để pip install (có toolchain nếu cần compile), copy sang slim runtime:

```bash
cat > Dockerfile <<'EOF'
# ============ STAGE 1: BUILD ============
FROM python:3.12 AS build

WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt
# --user = cài vào /root/.local (dễ copy)

# ============ STAGE 2: RUNTIME ============
FROM python:3.12-slim AS runtime

WORKDIR /app

# Copy deps đã cài từ stage build
COPY --from=build /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

COPY app.py .

EXPOSE 8000
CMD ["python", "app.py"]
EOF
```

```bash
docker build -t qa-api:v4 .
docker images qa-api:v4
# SIZE: ~140MB
```

Nhỏ hơn v3 một chút. Giá trị thực sự của multi-stage ở đây là **không có pip + wheel cache** trong image cuối. Nếu requirements có numpy/pandas (cần compile), lợi ích sẽ rõ hơn nhiều.

### Act 6 — Fix 4: Distroless (phải thận trọng)

```bash
cat > Dockerfile <<'EOF'
# ============ STAGE 1: BUILD ============
FROM python:3.12 AS build

WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

COPY app.py .

# ============ STAGE 2: DISTROLESS RUNTIME ============
FROM gcr.io/distroless/python3-debian12:nonroot

WORKDIR /app

# Copy deps và code
COPY --from=build /root/.local /home/nonroot/.local
COPY --from=build /app/app.py /app/app.py

ENV PATH=/home/nonroot/.local/bin:$PATH
ENV PYTHONPATH=/home/nonroot/.local/lib/python3.12/site-packages

EXPOSE 8000

# Distroless không có shell → phải dùng exec form
ENTRYPOINT ["python3", "/app/app.py"]
EOF
```

```bash
docker build -t qa-api:v5 .
docker images qa-api:v5
# SIZE: ~85MB   ← 🎯 dưới 100MB!
```

**Từ 1.8GB xuống 85MB** — giảm ~21 lần.

Test:

```bash
docker run --rm -d --name test5 -p 127.0.0.1:8000:8000 qa-api:v5
sleep 2
curl -s http://127.0.0.1:8000/ | head -c 200
docker stop test5
```

Hoạt động y nguyên.

> [!WARNING]
> Thử `docker exec -it test5 sh` — bạn sẽ được chào bằng:
> ```
> OCI runtime exec failed: exec: "sh": executable file not found in $PATH
> ```
> Distroless không có shell. Debug bằng image `:debug` variant:
> ```bash
> # trong lab
> docker run --rm -it --entrypoint sh gcr.io/distroless/python3-debian12:debug-nonroot
> ```

### Act 7 — "Cứu hỏa" — distroless không chạy được app sau upgrade

Giả sử bạn thêm lib cần C extension vào requirements:

```bash
cat >> requirements.txt <<'EOF'
psycopg2-binary==2.9.9
EOF
```

Rebuild:

```bash
docker build -t qa-api:v6 . 2>&1 | tail -20
```

Có thể thấy warning hoặc build pass nhưng runtime fail:

```bash
docker run --rm qa-api:v6 python3 -c "import psycopg2"
# Có thể thấy: ImportError: libpq.so.5: cannot open shared object file
```

**Nguyên nhân**: distroless có glibc nhưng không có `libpq5` (lib PostgreSQL client dynamic). psycopg2-binary cần nó.

**Fix**: copy `libpq5.so` từ stage build sang, hoặc chuyển về `python:3.12-slim` + cài `libpq5`:

```dockerfile
# Phương án đơn: dùng slim thay distroless cho app cần nhiều system lib
FROM python:3.12-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends libpq5 \
    && rm -rf /var/lib/apt/lists/*
# ... phần còn lại giữ nguyên
```

Hoặc nếu muốn giữ distroless:

```dockerfile
FROM gcr.io/distroless/python3-debian12:nonroot
COPY --from=build /usr/lib/x86_64-linux-gnu/libpq.so.5 /usr/lib/x86_64-linux-gnu/
# copy libpq5 từ stage build (debian) sang distroless (cũng debian) — cùng glibc → OK
```

> [!CAUTION]
> Trước khi push distroless image cho prod, **luôn** chạy smoke test end-to-end (import mọi module, gọi mọi endpoint quan trọng). Distroless bỏ nhiều thứ ngầm — lỗi chỉ hiện ra lúc runtime, không lúc build.

### Act 8 — Đo lại pull time thực tế

```bash
# Giả lập pull từ remote
docker save qa-api:v1 -o /tmp/v1.tar
docker save qa-api:v5 -o /tmp/v5.tar
ls -lh /tmp/v1.tar /tmp/v5.tar
# -rw-r--r-- ... 1.5G v1.tar
# -rw-r--r-- ... 85M  v5.tar
```

Trên mạng 100Mbps:
- v1 = 1.5GB → ~120 giây để pull
- v5 = 85MB → ~7 giây để pull

CI build 10 lần/ngày × 3 service = 30 pull → **(120−7) × 30 = 3390 giây = 56 phút tiết kiệm/ngày**.

### Act 9 — Dọn dẹp

```bash
docker image rm qa-api:v1 qa-api:v2 qa-api:v3 qa-api:v4 qa-api:v5
docker image rm qa-api:v6 2>/dev/null || true
docker image prune -f
rm -f /tmp/v1.tar /tmp/v5.tar
cd ~ && rm -rf ~/docker-lab-13
```

### Act 10 — Reflection

Trong Notes:
1. Nếu chỉ được áp dụng **MỘT** optimization (trong 4: dockerignore, no-apt-tools, slim, multi-stage, distroless), chọn cái nào? Vì sao?
2. Đồng nghiệp kêu "em thử alpine, image to hơn và build 15 phút" — giải thích bằng 2 câu.
3. Distroless không có shell. QA của bạn thường debug container bằng `docker exec`. Plan B để debug distroless là gì?

## 📊 Sơ đồ ra quyết định base image

```mermaid
flowchart TD
    Start[Chọn base image cho app mới] --> Lang{Ngôn ngữ?}
    Lang -->|Go / Rust static| Scratch[FROM scratch<br/>hoặc distroless/static]
    Lang -->|Python / Node / Ruby| Prod{Môi trường?}
    Prod -->|Dev / local| Full[python:3.12 / node:20]
    Prod -->|Production| Sec{Cần debug container?}
    Sec -->|Có, thường xuyên| Slim[python:3.12-slim]
    Sec -->|Ít, chủ yếu monitoring| Distro[distroless / python3]
    Lang -->|Java| JVM{JDK vs JRE?}
    JVM -->|App chạy| JRE[eclipse-temurin:21-jre-alpine]
    JVM -->|Cần compile runtime| JDK[eclipse-temurin:21-jdk-alpine]

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style Scratch fill:#d4edda,stroke:#155724,color:#000
    style Full fill:#fff3cd,stroke:#856404,color:#000
    style Slim fill:#d1ecf1,stroke:#0c5460,color:#000
    style Distro fill:#d4edda,stroke:#155724,color:#000
    style JRE fill:#d1ecf1,stroke:#0c5460,color:#000
    style JDK fill:#fff3cd,stroke:#856404,color:#000
```

## 📋 Checklist tối ưu image (dán ở bàn)

- [ ] Có `.dockerignore` loại `__pycache__`, `.venv`, `node_modules`, `.git`, `.env`?
- [ ] `FROM` dùng tag cụ thể (`:3.12-slim`), không phải `:latest`?
- [ ] Đã chọn base nhẹ nhất mà app vẫn chạy được (slim/distroless/scratch)?
- [ ] Multi-stage nếu có bước build/compile?
- [ ] `COPY` manifest (requirements/package.json) **trước** code, để cache deps?
- [ ] Cleanup trong cùng `RUN` (`rm -rf /var/lib/apt/lists/*`)?
- [ ] Dùng `--no-install-recommends` cho apt?
- [ ] Dùng `--no-cache-dir` cho pip / `npm ci --production` cho Node?
- [ ] Không có secret, key, .env trong image?
- [ ] Đã chạy `dive` để verify không có file rác?

## ✅ Check — bạn đã sẵn sàng cho Module 14?

- [ ] Giải thích được 4 chi phí cụ thể của image to (pull, cold start, storage, CVE).
- [ ] Biết dùng `docker history --no-trunc --human` và đọc được layer nào to.
- [ ] Cài và dùng được `dive` trên 1 image để nhìn file từng layer.
- [ ] Phân biệt được `python:3.12` / `-slim` / `-alpine` / distroless / scratch — biết khi nào chọn cái nào.
- [ ] Giải thích được pitfall alpine musl với Python.
- [ ] Viết được multi-stage Dockerfile 2-3 stage với `COPY --from=build`.
- [ ] Biết `.dockerignore` tiêu chuẩn cho dự án Python QA.
- [ ] Hiểu vì sao `--squash` không còn phổ biến.

Pass hết → Module 14. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [Docker Docs — Build best practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/) — tài liệu chính thức.
- [dive](https://github.com/wagoodman/dive) — repo + hướng dẫn phím tắt.
- [Distroless images](https://github.com/GoogleContainerTools/distroless) — danh sách variant (static, base, python, java, node).
- [Google Cloud — Choosing a base image](https://cloud.google.com/architecture/best-practices-for-building-containers#choose_the_right_base_image) — comparison guide.
- [Snyk — Python container image optimization](https://snyk.io/blog/choosing-the-best-node-js-docker-image/) — case study node, áp dụng tương tự Python.

---

**Tiếp theo:** [Module 14 — BuildKit và buildx](14-buildkit-va-buildx.vi.md)
