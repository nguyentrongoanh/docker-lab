# 14. BuildKit và buildx — Build nhanh, đa kiến trúc, không leak secret

**Mục tiêu:** Sau module này, bạn **hiểu BuildKit khác builder cổ điển ở đâu**, dùng được **cache mount** (`--mount=type=cache`) để tăng tốc build pip/npm/go 10x, truyền **secret an toàn** vào build mà không leak vào layer, build **image đa kiến trúc** (amd64 + arm64) từ máy Mac M-series, và chia sẻ cache qua **registry** để cả team + CI cùng hưởng.

Module này giải quyết 2 nỗi đau production thật: **"build chậm mỗi lần CI"** và **"em build trên Mac M1, chạy trên server x86 thì crash exec format error"**.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Builder** | Thành phần của Docker Engine thực hiện `docker build` — biến Dockerfile → image. |
| **Builder cổ điển** (legacy) | Builder có từ ngày đầu Docker. Chạy tuần tự, không song song, không cache mount. Đã deprecated. |
| **BuildKit** | Builder thế hệ mới (từ 2018). **Mặc định từ Docker 23+**. Song song, cache mount, secret mount. |
| **buildx** | Plugin CLI mở rộng cho BuildKit. Thêm multi-platform, remote builder, bake. `docker buildx` = lệnh. |
| **Builder instance** | Một "instance" BuildKit cụ thể. Có thể local (OrbStack), remote (server khác), hay nhiều node. |
| **Platform / arch** | Kiến trúc CPU: `amd64` (Intel/AMD), `arm64` (M1/M2/M3, AWS Graviton, Raspberry Pi 4+). Image khác platform **không chạy chéo** được. |
| **Cache mount** | Thư mục cache persistent **ngoài layer**, Docker giữ qua các build. Tăng tốc `pip install`, `npm ci`, `go build`. |
| **Secret mount** | Cách truyền secret (token, API key) vào `RUN` **không ghi vào layer**. An toàn hơn ENV/ARG. |
| **SSH mount** | Mount SSH agent của bạn vào build để `git clone` repo private. |
| **Registry cache** | Lưu BuildKit cache như một image trên registry. Team/CI chia sẻ. |
| **Bake** | File `docker-bake.hcl/json/yaml` mô tả nhiều image build cùng lúc (giống Compose nhưng cho build). |
| **exec format error** | Lỗi runtime khi chạy image có arch khác CPU host. `linux/amd64` chạy trên arm64 → báo lỗi này. |
| **QEMU** | Emulator CPU. BuildKit dùng QEMU để build cross-arch (emulate arm64 trên máy amd64 hoặc ngược lại). |
| **Manifest list** | "Danh sách" các image biến thể cùng tag, khác platform. Khi pull, Docker tự chọn đúng platform. |

## 🎯 Khái niệm cốt lõi — BuildKit khác gì builder cũ?

### 🔨 Analogy — Thợ xây tuần tự vs đội thợ song song

> [!IMPORTANT]
> **Analogy — Công trường xây nhà**
>
> **Builder cổ điển** = **một bác thợ làm tuần tự**. Đổ móng → chờ khô → xây tường → chờ vữa khô → lợp mái. Mỗi bước chờ bước trước. Dụng cụ dùng xong vứt đi, sau cần lại mua mới.
>
> **BuildKit** = **đội thợ chuyên nghiệp**:
> - Nhìn bản vẽ trước (DAG — dependency graph), biết việc nào song song được (đổ móng khu A + chở gạch khu B cùng lúc).
> - Có **nhà kho** (cache mount) giữ dụng cụ: khoan, thang, máy trộn. Dự án sau dùng lại.
> - Có **két sắt** (secret mount) giữ chìa khoá tạm thời — thợ mượn rồi trả, không khóa vĩnh viễn trong tường.

### 4 khả năng mới của BuildKit

| Khả năng | Builder cổ điển | BuildKit |
| --- | :---: | :---: |
| Song song các stage độc lập | ❌ | ✅ |
| Cache mount (pip/npm/go) | ❌ | ✅ |
| Secret mount | ❌ (dùng ARG, leak) | ✅ |
| SSH mount cho git clone private | ❌ | ✅ |
| Multi-platform build | ❌ | ✅ (via buildx) |
| Chỉ build stage cần (`--target`) | ⚠️ Chậm | ✅ Pruning thông minh |
| Build từ URL/stdin | ❌ | ✅ |

> [!NOTE]
> **Docker 23+ dùng BuildKit mặc định**. Bạn không cần `DOCKER_BUILDKIT=1` nữa (đó là flag cũ thời 2019-2022). OrbStack luôn dùng BuildKit.
>
> Kiểm tra: `docker version` → nếu Client/Server ≥ 23 là BuildKit đã active.

### Enable `# syntax` để dùng feature mới

Để dùng cache mount, secret mount phải khai báo syntax ở **dòng đầu Dockerfile**:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
...
```

Dòng này báo BuildKit: "dùng frontend Dockerfile version 1.7 hoặc mới hơn". Bỏ nó → các feature mới vẫn parse nhưng có thể sai cú pháp hoặc không work.

## 🚀 Cache mount — "giữ nhà kho dụng cụ"

Vấn đề kinh điển: mỗi lần `docker build`, pip/npm tải lại package từ internet. Mạng chậm → build 5 phút chỉ để tải lại cùng những wheel đã có từ lần trước.

### Cú pháp

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt
# --mount=type=cache      = loại mount "cache"
# target=/root/.cache/pip = mount vào path này trong container build
# Cache nằm BÊN NGOÀI image, BuildKit giữ qua các build
```

Build lần đầu: pip tải wheel từ PyPI, cache vào `/root/.cache/pip` (cache mount) — mất 30s.
Build lần sau: pip tìm thấy wheel trong cache mount, không cần tải → mất 3s.

**Quan trọng**: cache mount **không nằm trong image**. Image size không tăng. Cache chỉ sống trên builder instance.

### Cache mount cho các tool khác

| Tool | Path cache | Dockerfile |
| --- | --- | --- |
| pip | `/root/.cache/pip` | `--mount=type=cache,target=/root/.cache/pip pip install ...` |
| npm | `/root/.npm` | `--mount=type=cache,target=/root/.npm npm ci` |
| yarn | `/root/.cache/yarn` | `--mount=type=cache,target=/root/.cache/yarn yarn install` |
| pnpm | `/root/.local/share/pnpm/store` | tương tự |
| apt | `/var/cache/apt` + `/var/lib/apt` | cần 2 mount + disable auto-clean |
| go build | `/root/.cache/go-build` + `/go/pkg/mod` | 2 mount |
| cargo (Rust) | `/usr/local/cargo/registry` + `/usr/local/cargo/git` | 2 mount |
| Maven | `/root/.m2` | 1 mount |

Ví dụ Node:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline --no-audit

COPY . .
RUN npm run build
```

Ví dụ Go (phức tạp hơn, 2 cache):

```dockerfile
# syntax=docker/dockerfile:1.7
FROM golang:1.22 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download

COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -o /out/app .

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/app /app
ENTRYPOINT ["/app"]
```

> [!TIP]
> **Nguyên tắc**: cache mount dành cho thứ **tải/compute được tái tạo** — không bao giờ dùng cho data runtime. Cache có thể bị prune bất cứ lúc nào bởi `docker buildx prune` — app phải hoạt động được dù cache trống.

### APT cache (cần `sharing=locked`)

```dockerfile
# syntax=docker/dockerfile:1.7
FROM debian:bookworm-slim

RUN rm -f /etc/apt/apt.conf.d/docker-clean
# Mặc định image Debian xoá cache sau install → tắt để cache sống

RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt,sharing=locked \
    apt-get update && apt-get install -y --no-install-recommends curl
# sharing=locked = khoá khi build song song (apt không thread-safe)
```

## 🔐 Secret mount — truyền token không leak

Vấn đề: bạn cần `GITHUB_TOKEN` hoặc `AWS_SECRET_ACCESS_KEY` trong lúc build (để `pip install` từ private PyPI, hay `git clone` repo riêng). Dùng `ARG` thì **leak vào layer**:

```dockerfile
# ❌ Cách CỰC KỲ SAI
ARG GITHUB_TOKEN
RUN git clone https://${GITHUB_TOKEN}@github.com/myorg/private.git /src
```

Build: `docker build --build-arg GITHUB_TOKEN=abc123 ...`

Token nằm trong `docker history`:

```bash
docker history myimage
# RUN git clone https://abc123@github.com/myorg/private.git    ← LEAK!
```

Bất cứ ai `docker pull` image này đọc được token.

### Cú pháp secret mount

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app

RUN --mount=type=secret,id=github_token \
    GITHUB_TOKEN=$(cat /run/secrets/github_token) && \
    git clone https://${GITHUB_TOKEN}@github.com/myorg/private.git /src
# Secret mount vào /run/secrets/github_token
# Trong RUN: đọc nó ra biến tạm, dùng, hết RUN thì biến mất
# Không ghi vào layer
```

Build và truyền secret:

```bash
export GITHUB_TOKEN=ghp_xxxxx
docker build --secret id=github_token,env=GITHUB_TOKEN -t myapp .
# --secret id=github_token,env=GITHUB_TOKEN
#   id = định danh (khớp với id trong Dockerfile)
#   env = đọc giá trị từ env var GITHUB_TOKEN của shell hiện tại
```

Hoặc từ file:

```bash
docker build --secret id=aws,src=$HOME/.aws/credentials -t myapp .
# src = đường dẫn file trên Mac
```

Trong image cuối: **không có token**. `docker history` sạch.

> [!IMPORTANT]
> Secret mount **chỉ sống trong RUN đó**. Nếu bạn `cp /run/secrets/github_token /some/file` rồi RUN khác đọc → file đó nằm trong layer → leak. **Đừng ghi secret vào disk trong RUN.** Chỉ dùng để gọi API/git clone/pip install, xong.

### Common pattern: pip với private index

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
COPY requirements.txt .

RUN --mount=type=secret,id=pypi_token \
    PIP_INDEX_URL="https://__token__:$(cat /run/secrets/pypi_token)@pypi.myorg.com/simple" \
    pip install --no-cache-dir -r requirements.txt
```

## 🔑 SSH mount — git clone repo private

Nếu bạn dùng SSH key để clone git:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
RUN apt-get update && apt-get install -y openssh-client git && \
    mkdir -p /root/.ssh && \
    ssh-keyscan github.com >> /root/.ssh/known_hosts

RUN --mount=type=ssh \
    git clone git@github.com:myorg/private.git /src
```

Build:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
docker build --ssh default -t myapp .
# --ssh default = mount SSH agent default
```

SSH agent "hộ tống" build nhưng key không bao giờ vào image.

## 🌍 Multi-platform build với buildx

Vấn đề kinh điển năm 2026: Mac M-series là arm64, server Linux thường amd64. Build image trên Mac M → pull về server → `exec /app: exec format error`.

### 🗺 Analogy — ổ cắm điện mỗi nước một kiểu

> [!IMPORTANT]
> **Analogy — Ổ cắm điện quốc tế**
>
> Bạn mua máy sấy tóc ở Mỹ (plug type A). Mang sang Việt Nam (type A/C hybrid) → có thể dùng được. Mang sang Anh (type G, 3 chấu to) → không cắm được.
>
> Image amd64 = plug type A. Image arm64 = plug type G. Container runtime = ổ cắm.
>
> **Multi-platform build** = sản xuất máy sấy tóc kèm **hộp adapter đa quốc gia**. Khách mua một cái dùng được khắp nơi.

### Cài đặt buildx builder

OrbStack đã bật buildx sẵn. Kiểm tra:

```bash
docker buildx version
# github.com/docker/buildx v0.14.0 ...

docker buildx ls
# NAME/NODE       DRIVER/ENDPOINT   STATUS    PLATFORMS
# default*        docker            running   linux/amd64, linux/arm64, ...
# orbstack        docker            running   linux/amd64, linux/arm64
```

Nếu `PLATFORMS` chỉ có 1 arch → cần tạo builder với QEMU emulation:

```bash
docker buildx create --name multiarch --driver docker-container --use --bootstrap
# --name multiarch         = đặt tên
# --driver docker-container = chạy builder trong container riêng (hỗ trợ multi-arch)
# --use                    = set thành builder mặc định ngay
# --bootstrap              = pull image builder về và start luôn

docker buildx ls
# NAME/NODE       DRIVER             STATUS    PLATFORMS
# multiarch*      docker-container   running   linux/amd64, linux/arm64, linux/arm/v7, ...
```

### Build image cho 2 platform cùng lúc

```bash
docker buildx build \
    --platform linux/amd64,linux/arm64 \
    -t myregistry/myapp:v1 \
    --push \
    .
# --platform linux/amd64,linux/arm64 = build cho 2 arch, song song
# --push                              = push lên registry (local không giữ được manifest list)
```

> [!WARNING]
> Multi-platform build **không thể load vào local Docker** (`--load`). Vì local chỉ giữ 1 image per tag. Phải `--push` lên registry, hoặc `--output type=oci,dest=myapp.tar` để export.

Build **chỉ 1 platform**, giữ local:

```bash
docker buildx build \
    --platform linux/arm64 \
    -t myapp:arm \
    --load \
    .
# --load = nạp vào docker images local
```

### Pull image multi-arch — tự chọn đúng

Khi `docker pull nginx:alpine` trên Mac M, Docker đọc manifest list, thấy có cả `linux/amd64` và `linux/arm64`, tự pull `arm64`. Trên server x86 cùng tag → pull `amd64`. **Cùng một tag, khác image dưới mui**.

Kiểm tra manifest list:

```bash
docker buildx imagetools inspect nginx:alpine
# Name:      docker.io/library/nginx:alpine
# MediaType: application/vnd.oci.image.index.v1+json
#
# Manifests:
#   Name:        docker.io/library/nginx:alpine@sha256:...
#   Platform:    linux/amd64
#   ...
#   Name:        docker.io/library/nginx:alpine@sha256:...
#   Platform:    linux/arm64
#   ...
```

### QEMU emulation cost

Build `linux/amd64` trên Mac M (arm64) → BuildKit dùng QEMU để emulate CPU x86. Chạy **chậm 3-10 lần** so với native.

Ví dụ: build Python image cho arm64 trên Mac M mất 30s. Build amd64 cùng Dockerfile trên Mac M mất 2-5 phút. Build amd64 + arm64 cùng lúc → thời gian tối đa của 2.

> [!TIP]
> Trong CI, dùng **native runner cho mỗi arch** (GitHub Actions có `ubuntu-latest` cho amd64, `ubuntu-24.04-arm` cho arm64) thay vì emulate. Nhanh hơn 10 lần. Sau đó dùng `buildx imagetools create` ghép manifest list.

## 💾 Remote cache — team + CI chia sẻ

Cache mount nằm trên builder instance local. Nếu CI mỗi job chạy máy mới → không có cache → build từ đầu mỗi lần.

**Remote cache** = lưu cache như một image/artifact trên registry. CI pull cache trước build → tăng tốc.

### Cache to/from registry

```bash
docker buildx build \
    -t myregistry/myapp:v1 \
    --cache-to type=registry,ref=myregistry/myapp:buildcache,mode=max \
    --cache-from type=registry,ref=myregistry/myapp:buildcache \
    --push .
# --cache-to type=registry       = đích lưu cache
# ref=.../buildcache             = tag cache (khác với tag app)
# mode=max                       = lưu tất cả layer intermediate (nặng, nhưng cache tối đa)
# --cache-from                   = nguồn cache để restore
```

Lần đầu CI chạy: không có cache remote → build full → push cache lên `myapp:buildcache`.
Lần sau CI chạy: pull cache từ `myapp:buildcache` → build nhanh gấp 5-10 lần.

### Cache backends

| Backend | Cú pháp | Khi dùng |
| --- | --- | --- |
| `inline` | `--cache-to type=inline` | Nhúng cache vào chính image. Đơn giản, chỉ cache layer của tag chính. |
| `registry` | `--cache-to type=registry,ref=...` | Lưu cache thành image riêng. Full layer cache. **Mặc định cho CI**. |
| `gha` | `--cache-to type=gha,mode=max` | GitHub Actions cache (free 10GB/repo). Nhanh. |
| `s3` | `--cache-to type=s3,bucket=...` | AWS S3. Scalable, cho org lớn. |
| `local` | `--cache-to type=local,dest=./cache` | Folder trên máy. Cho dev local, CI runner self-hosted. |

> [!TIP]
> Với GitHub Actions: `--cache-to type=gha,mode=max --cache-from type=gha` là lựa chọn mặc định rất tốt — free, nhanh, không phải setup registry.

## 🍞 Bake — build nhiều image bằng 1 config

Nếu project có nhiều image (api, worker, admin), gõ `docker build` nhiều lần phiền. **Bake** mô tả tất cả trong 1 file `docker-bake.hcl`:

```hcl
group "default" { targets = ["api", "worker"] }
variable "VERSION" { default = "dev" }

target "api" {
  context = "./api"
  tags = ["myorg/api:${VERSION}"]
  platforms = ["linux/amd64", "linux/arm64"]
  cache-from = ["type=registry,ref=myorg/api:buildcache"]
  cache-to = ["type=registry,ref=myorg/api:buildcache,mode=max"]
}

target "worker" {
  context = "./worker"
  tags = ["myorg/worker:${VERSION}"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

```bash
VERSION=v1.2 docker buildx bake --push     # build tất cả
docker buildx bake api                     # chỉ 1 target
```

> [!NOTE]
> Bake hỗ trợ HCL/JSON/YAML. HCL linh hoạt nhất (biến, matrix, inheritance). Dùng khi project có từ 3+ image.

## 🎬 Scenario — "Mac M1 build xong, server crash exec format error"

**WHO:** Minh, QA lead, build image API trên MacBook M1, push lên registry nội bộ, deploy lên server EC2 x86.
**WHAT:** Container start → `exec /app/server: exec format error` ngay lập tức. Exit code 1.
**WHEN:** Chiều thứ Năm, demo stakeholder sáng mai.

Chẩn đoán:

```bash
docker pull myregistry/api:v1
docker image inspect myregistry/api:v1 --format '{{.Architecture}}'
# arm64         ← PHÁT HIỆN

# Server EC2
uname -m
# x86_64        ← không khớp
```

Image là `arm64`, server là `amd64` — **exec format error** là triệu chứng điển hình.

**Fix nhanh** — build cross-platform cho server:

```bash
docker buildx build --platform linux/amd64 -t myregistry/api:v1 --push .
# Chỉ build cho amd64 (đủ cho server, Mac M vẫn pull emulate chạy được nếu cần)
```

**Fix tốt hơn** — build cả 2 arch:

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t myregistry/api:v1 --push .
```

Giờ Mac M (arm64 native) và server EC2 (amd64 native) đều pull được image phù hợp.

## 🎬 Scenario — "Build 8 phút → 90 giây sau khi thêm cache mount"

**WHO:** Linh, QA engineer, viết Dockerfile cho stack test chứa pytest + playwright + 40 deps.
**WHAT:** CI build mất **8 phút mỗi lần** vì pip phải tải lại hết wheel từ PyPI. Mỗi PR chạy 3 jobs → 24 phút pending.
**WHEN:** Team kêu "CI chậm quá, không iterate nổi".

Dockerfile cũ:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["pytest"]
```

Dockerfile mới — thêm cache mount + remote cache:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

COPY . .
CMD ["pytest"]
```

CI build command:

```bash
docker buildx build \
    --cache-from type=gha \
    --cache-to type=gha,mode=max \
    -t test-img \
    --load .
```

Kết quả:
- **Lần đầu CI**: 7 phút (tải wheel + push cache).
- **Lần 2 CI cùng branch**: 90 giây (cache hit từ GHA).
- **Lần đổi 1 dòng code** (`requirements.txt` không đổi): 85 giây — `pip install` layer cache hit.

**8 phút → 90 giây = 5x nhanh hơn**.

## 🧪 Lab chaos — "Build chậm, leak secret, crash arch — 3 chaos trong 1"

### Setup

```bash
mkdir -p ~/docker-lab-14 && cd ~/docker-lab-14
```

Tạo app test:

```bash
cat > app.py <<'EOF'
import os, sys
print(f"Hello from {sys.platform}")
print(f"Running on {os.uname().machine}")
EOF

cat > requirements.txt <<'EOF'
flask==3.0.3
requests==2.32.3
httpx==0.27.0
pandas==2.2.2
numpy==1.26.4
boto3==1.34.131
EOF
```

### Act 1 — Baseline chậm

```bash
cat > Dockerfile <<'EOF'
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
EOF
```

Build lần đầu:

```bash
time docker build --no-cache -t chaos14:v1 .
# Thời gian: 60-120 giây (phần lớn là pip tải wheel)
```

Build lại ngay (cache hit layer):

```bash
time docker build -t chaos14:v1 .
# Thời gian: <2 giây (toàn CACHED)
```

Giờ đổi app.py (invalidate layer cuối, nhưng không đụng requirements):

```bash
echo "# bump $(date)" >> app.py
time docker build -t chaos14:v1 .
# ~1-2 giây — pip install vẫn cache. Cache layer vẫn hoạt động ở mức này.
```

Giờ đổi requirements (thêm 1 lib):

```bash
echo "pydantic==2.8.2" >> requirements.txt
time docker build --no-cache -t chaos14:v1 .
# ~60-120 giây — pip tải lại TẤT CẢ wheel, không chỉ pydantic
```

**Đây là vấn đề**: thêm 1 lib → tải lại hết 7 lib kia. Trong CI mỗi job là máy mới, vấn đề này lặp lại mỗi lần.

### Act 2 — Fix bằng cache mount

```bash
cat > Dockerfile <<'EOF'
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

COPY . .
CMD ["python", "app.py"]
EOF
```

Build full:

```bash
time docker build --no-cache -t chaos14:v2 .
# 60-120 giây — lần đầu cache rỗng
```

Đổi requirements (xoá cache layer):

```bash
echo "sqlalchemy==2.0.31" >> requirements.txt
time docker build --no-cache -t chaos14:v2 .
# 15-30 giây! Cache mount giữ wheel đã tải, pip chỉ tải sqlalchemy mới
```

**~5x nhanh hơn**. Lý do: mặc dù `--no-cache` xoá layer cache, **cache mount nằm ngoài layer** nên không bị xoá.

Verify cache mount hoạt động:

```bash
docker buildx du --filter type=exec.cachemount | head
# Thấy entry cache mount, có SIZE lớn (vài trăm MB wheel)
```

### Act 3 — "Cứu hỏa 1" — leak secret trong ENV

Giả sử app cần GitHub token để pip install từ private index:

```bash
cat > Dockerfile <<'EOF'
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app

ARG GITHUB_TOKEN
ENV GH_TOKEN=${GITHUB_TOKEN}

COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

COPY . .
CMD ["python", "app.py"]
EOF
```

Build với ARG:

```bash
docker build --build-arg GITHUB_TOKEN=ghp_FAKESECRET123 -t chaos14:leak .
```

Kiểm tra leak:

```bash
docker history chaos14:leak --no-trunc | grep -i token
# ... ENV GH_TOKEN=ghp_FAKESECRET123   ← LEAK!

docker inspect chaos14:leak | grep -i token
# "GH_TOKEN=ghp_FAKESECRET123"           ← LEAK trong config env
```

Token nằm trong image. **Bất cứ ai pull image đọc được.**

**Fix bằng secret mount:**

```bash
cat > Dockerfile <<'EOF'
# syntax=docker/dockerfile:1.7
FROM python:3.12-slim
WORKDIR /app

COPY requirements.txt .

RUN --mount=type=cache,target=/root/.cache/pip \
    --mount=type=secret,id=github_token \
    GH_TOKEN=$(cat /run/secrets/github_token) && \
    echo "Would use token ${GH_TOKEN:0:4}..." && \
    pip install -r requirements.txt

COPY . .
CMD ["python", "app.py"]
EOF
```

Build với secret:

```bash
export GITHUB_TOKEN=ghp_FAKESECRET123
docker build --secret id=github_token,env=GITHUB_TOKEN -t chaos14:safe .
```

Verify không leak:

```bash
docker history chaos14:safe --no-trunc | grep -i token
# (trống — secret không ghi vào layer)

docker inspect chaos14:safe | grep -i token
# (trống)
```

Token không leak. Build output có thể show `Would use token ghp_...` nhưng đó chỉ là log stdout, không nằm trong image layer.

> [!CAUTION]
> Dù secret không leak vào image, **BuildKit history** (`docker buildx du`) có thể giữ log RUN. Nếu bạn `echo $SECRET` trong RUN → giá trị hiện trong build log. **Đừng echo secret** — kể cả truncated.

### Act 4 — "Cứu hỏa 2" — build trên Mac, crash trên server

Giả sử bạn muốn test image cho cả 2 arch. Xem builder hiện tại hỗ trợ gì:

```bash
docker buildx ls
# NAME/NODE    DRIVER   STATUS    PLATFORMS
# default*     docker   running   linux/amd64, linux/arm64*  ← Mac M có cả 2 nhờ Rosetta
```

Build riêng cho amd64 (giả lập "build cho server"):

```bash
docker buildx build --platform linux/amd64 -t chaos14:amd64 --load .
# Sẽ chậm hơn vì emulate (nếu trên Mac M)

docker run --rm chaos14:amd64
# Hello from linux
# Running on x86_64
```

Trên Mac M, Docker dùng Rosetta/QEMU để chạy amd64. Trên server amd64 real, chạy native.

Thử build cả 2:

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t chaos14:multi --push . 2>&1 | tail -5
# Error: multi-platform build không load được vào local images
# Muốn multi-platform phải --push lên registry
```

Để lab, dùng local registry giả lập:

```bash
docker run -d -p 127.0.0.1:5000:5000 --name registry registry:2
docker buildx build \
    --platform linux/amd64,linux/arm64 \
    -t 127.0.0.1:5000/chaos14:multi \
    --push .

docker buildx imagetools inspect 127.0.0.1:5000/chaos14:multi
# Name: 127.0.0.1:5000/chaos14:multi
# Manifests:
#   Platform: linux/amd64
#   Platform: linux/arm64
```

Image giờ có cả 2 arch. Mac M pull → arm64. Server pull → amd64. **Không còn `exec format error`**.

Cleanup registry:

```bash
docker rm -f registry
```

### Act 5 — Remote cache qua registry

Tiếp tục với local registry:

```bash
docker run -d -p 127.0.0.1:5000:5000 --name registry registry:2

# Build lần đầu, push cache
docker buildx build \
    --cache-to type=registry,ref=127.0.0.1:5000/chaos14:buildcache,mode=max \
    -t 127.0.0.1:5000/chaos14:v1 \
    --push .

# Giả lập CI runner mới — xoá cache local
docker buildx prune -f

# Build lại, dùng remote cache
time docker buildx build \
    --cache-from type=registry,ref=127.0.0.1:5000/chaos14:buildcache \
    -t 127.0.0.1:5000/chaos14:v2 \
    --push .
# Nhanh hơn build-from-zero
```

Cleanup:

```bash
docker rm -f registry
docker buildx prune -f
```

### Act 6 — Bake file (bonus)

```bash
cat > docker-bake.hcl <<'EOF'
variable "VERSION" { default = "dev" }

group "default" { targets = ["app", "worker"] }

target "common" {
  context = "."
  dockerfile = "Dockerfile"
  platforms = ["linux/amd64", "linux/arm64"]
}

target "app" {
  inherits = ["common"]
  tags = ["chaos14-app:${VERSION}"]
  args = { VARIANT = "app" }
}

target "worker" {
  inherits = ["common"]
  tags = ["chaos14-worker:${VERSION}"]
  args = { VARIANT = "worker" }
}
EOF
```

Preview config:

```bash
docker buildx bake --print
# In ra JSON đầy đủ target, args, platforms
```

(Không build thật vì cần registry — nhưng bạn thấy cấu trúc file.)

### Act 7 — Dọn dẹp

```bash
docker image rm chaos14:v1 chaos14:v2 chaos14:leak chaos14:safe chaos14:amd64 chaos14:multi 2>/dev/null
docker image rm 127.0.0.1:5000/chaos14:v1 127.0.0.1:5000/chaos14:v2 127.0.0.1:5000/chaos14:multi 127.0.0.1:5000/chaos14:buildcache 2>/dev/null
docker buildx prune -f
cd ~ && rm -rf ~/docker-lab-14
```

### Act 8 — Reflection

1. Bạn có `pip install -r requirements.txt` với 20 lib. Mỗi lần đổi 1 lib, bạn mất bao lâu build lại? Cache mount cải thiện bao nhiêu?
2. Dev team vẫn hay `ARG SECRET_KEY` + `ENV SECRET_KEY=${SECRET_KEY}` trong Dockerfile. Bạn giải thích rủi ro bằng 2 câu, và đề xuất fix bằng 1 câu.
3. Tại sao multi-platform build không `--load` local được?

## 📊 Sơ đồ — Khi nào dùng mount nào

```mermaid
flowchart TD
    Start[RUN cần gì?] --> Q1{Loại input?}
    Q1 -->|Package tải từ internet<br/>pip/npm/go/apt| Cache[--mount=type=cache]
    Q1 -->|Token/key tạm thời<br/>github/aws/pypi private| Secret[--mount=type=secret]
    Q1 -->|SSH key clone git private| SSH[--mount=type=ssh]
    Q1 -->|File đọc 1 lần, không giữ| Bind[--mount=type=bind]

    Cache --> CachePath[target=/root/.cache/pip<br/>target=/root/.npm<br/>target=/go/pkg/mod]
    Secret --> SecPath[Đọc từ /run/secrets/ID<br/>KHÔNG ghi vào file]
    SSH --> SSHPath[Build với --ssh default]
    Bind --> BindPath[from=context,source=...]

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style Cache fill:#d4edda,stroke:#155724,color:#000
    style Secret fill:#f8d7da,stroke:#721c24,color:#000
    style SSH fill:#fff3cd,stroke:#856404,color:#000
    style Bind fill:#d1ecf1,stroke:#0c5460,color:#000
```

## 📋 Checklist Dockerfile production (BuildKit)

- [ ] Dòng đầu `# syntax=docker/dockerfile:1.7` để enable feature mới?
- [ ] Mỗi lệnh `pip install` / `npm ci` / `go build` có `--mount=type=cache`?
- [ ] Secret truyền qua `--mount=type=secret`, không qua `ARG`/`ENV`?
- [ ] Multi-stage để phân tách build vs runtime (xem [Module 13](13-image-optimization.vi.md))?
- [ ] Nếu deploy cross-arch, có `buildx build --platform linux/amd64,linux/arm64`?
- [ ] CI có `--cache-from` + `--cache-to` dùng GHA cache hoặc registry?
- [ ] Nếu nhiều image, cân nhắc `docker-bake.hcl` để quản lý tập trung?

## ✅ Check — bạn đã sẵn sàng cho Module 15?

- [ ] Phân biệt được builder cổ điển vs BuildKit vs buildx.
- [ ] Viết được Dockerfile với `# syntax=` + cache mount cho pip hoặc npm.
- [ ] Giải thích được vì sao `ARG SECRET` leak và `--mount=type=secret` không.
- [ ] Build được image multi-platform `linux/amd64,linux/arm64` (dù chỉ push vào local registry).
- [ ] Hiểu `exec format error` nghĩa là gì và sửa thế nào.
- [ ] Biết `--cache-to type=registry` để chia sẻ cache CI.
- [ ] Biết `docker buildx bake` dùng khi nào.

Pass hết → Module 15. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [BuildKit documentation](https://docs.docker.com/build/buildkit/) — tài liệu chính thức đầy đủ.
- [Dockerfile frontend syntax](https://docs.docker.com/reference/dockerfile/) — mọi cú pháp `--mount=`.
- [buildx reference](https://docs.docker.com/reference/cli/docker/buildx/) — mọi lệnh buildx.
- [docker/build-push-action](https://github.com/docker/build-push-action) — action GitHub Actions chuẩn, hỗ trợ cache gha.
- [Awesome BuildKit](https://github.com/moby/buildkit/tree/master/docs) — ví dụ nâng cao (custom frontend, LLB).

---

**Tiếp theo:** [Module 15 — Image security](15-image-security.vi.md)
