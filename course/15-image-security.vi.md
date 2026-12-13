# 15. Image security — Scan CVE, SBOM, sign, không leak secret

**Mục tiêu:** Sau module này, bạn **scan được** image cho CVE bằng Trivy/Grype, **sinh SBOM** (danh sách phần mềm trong image), **ký image** với Cosign để chứng minh nguồn gốc, và **không bao giờ** nhốt secret vào image. Bạn biết đọc output scan — phân biệt CRITICAL thực sự cần fix với noise, và biết áp dụng SLSA level 1-2 cho pipeline nhỏ.

Module này xuất phát từ 2 nỗi đau production thật: **supply chain attack** (SolarWinds, Log4Shell, event-stream npm) và **compliance** (SOC2, HIPAA, ISO 27001 đều yêu cầu scan + SBOM).

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **CVE** | Common Vulnerabilities and Exposures — mã số chuẩn cho một lỗ hổng đã công khai. Ví dụ `CVE-2021-44228` = Log4Shell. |
| **CVSS score** | Điểm nghiêm trọng của CVE, 0.0-10.0. Chia thang: 0-3.9 LOW, 4.0-6.9 MEDIUM, 7.0-8.9 HIGH, 9.0-10.0 CRITICAL. |
| **Trivy** | Scanner open-source phổ biến nhất (Aqua Security). Scan image, filesystem, repo, Kubernetes manifest. |
| **Grype** | Scanner của Anchore. Alternative Trivy. |
| **Docker Scout** | Scanner tích hợp sẵn trong Docker Desktop/CLI. `docker scout cves`. |
| **SBOM** | Software Bill of Materials — danh sách MỌI package/lib trong image, kèm version + license. Giống tờ khai hải quan. |
| **Syft** | Tool sinh SBOM của Anchore. `syft nginx:alpine -o json`. |
| **SPDX / CycloneDX** | 2 format SBOM phổ biến. Industry standard. |
| **Cosign** | Tool ký và verify artifact (image, SBOM, attestation). Của Sigstore project. |
| **OIDC keyless signing** | Ký không cần quản lý private key — dùng identity token từ Google/GitHub/AWS. Dễ hơn. |
| **Attestation** | "Lời khai có chữ ký" — ví dụ "image này được build từ commit abc123 bởi GitHub Actions xyz". |
| **SLSA** | Supply-chain Levels for Software Artifacts. Framework 4 cấp (1-4) chuẩn hoá bảo mật supply chain. |
| **Digest / sha256** | Hash cố định của image. `nginx@sha256:abc...` → cùng hash luôn = cùng image. Tag có thể thay đổi, digest thì không. |
| **Pin** | "Khoá" image bằng digest để đảm bảo bất biến. `FROM nginx@sha256:abc123` thay vì `FROM nginx:alpine`. |
| **Supply chain attack** | Tấn công bằng cách nhiễm mã độc vào upstream (dependency, base image, tool build) — bạn pull về mà không biết. |
| **Non-root USER** | App chạy bằng user không phải root trong container. Giới hạn thiệt hại nếu bị RCE. |

## 🎯 Khái niệm cốt lõi — Supply chain và vì sao nên lo

### 📦 Analogy — Image là gói hàng từ chợ không rõ nguồn

> [!IMPORTANT]
> **Analogy — Mua gói thức ăn ở chợ**
>
> Bạn vào Docker Hub pull `some-user/some-image`. Giống như vào chợ mua gói thức ăn đóng sẵn:
>
> - **Có hạn sử dụng không?** (Image update bao giờ, có CVE chưa fix không?)
> - **Nguyên liệu gì bên trong?** (Image chứa package nào — SBOM trả lời)
> - **Ai đóng gói?** (Publisher có uy tín không — Docker Official vs user random)
> - **Dấu niêm phong còn nguyên?** (Có chữ ký cryptographic chứng minh không bị thay thế — Cosign)
>
> Supply chain attack = ai đó **đánh tráo gói hàng** trên đường vận chuyển. Bạn ăn mà không biết.

### Những vụ supply chain nổi tiếng

| Năm | Vụ | Impact |
| --- | --- | --- |
| 2020 | **SolarWinds Orion** | Update tool mạng bị nhiễm backdoor → 18k khách hàng chính phủ/doanh nghiệp bị compromise. |
| 2021 | **Log4Shell (CVE-2021-44228)** | Lib log phổ biến có RCE, CVSS 10.0. Hàng triệu app vulnerable qua đêm. |
| 2018 | **event-stream (npm)** | Maintainer bàn giao cho hacker → inject code trộm Bitcoin wallet của Copay. |
| 2022 | **PyTorch nightly** | Dependency confusion attack → tải nhầm package malicious cùng tên từ PyPI. |
| 2024 | **XZ Utils backdoor (CVE-2024-3094)** | 2 năm xã hội kỹ thuật, suýt nhiễm backdoor vào SSH toàn thế giới. |

Bài học: **mọi image bạn pull đều có thể có CVE hoặc bị nhiễm**. Phải scan, phải verify, phải track.

## 🔍 Trivy — scanner mặc định

Trivy là scanner open-source phổ biến nhất năm 2026. Fast, maintained tốt, false-positive thấp.

### Cài

```bash
brew install trivy
# Hoặc Linux: xem https://aquasecurity.github.io/trivy/
```

### Scan cơ bản

```bash
trivy image nginx:alpine
# ... in bảng summary CRITICAL / HIGH / MEDIUM / LOW count
# ... in chi tiết mỗi CVE: ID, Package, Installed version, Fixed version
```

Output mẫu:

```
nginx:alpine (alpine 3.20.0)
===========================
Total: 12 (UNKNOWN: 0, LOW: 3, MEDIUM: 6, HIGH: 2, CRITICAL: 1)

┌───────────────┬────────────────┬──────────┬──────────┬───────────────────┐
│ Library       │ Vulnerability  │ Severity │ Installed│ Fixed             │
├───────────────┼────────────────┼──────────┼──────────┼───────────────────┤
│ openssl       │ CVE-2024-4741  │ HIGH     │ 3.3.0-r1 │ 3.3.0-r2          │
│ busybox       │ CVE-2024-xxxx  │ MEDIUM   │ 1.36.1-r0│ (no fix yet)      │
│ libcrypto3    │ CVE-2024-4741  │ HIGH     │ 3.3.0-r1 │ 3.3.0-r2          │
│ ...           │                │          │          │                   │
└───────────────┴────────────────┴──────────┴──────────┴───────────────────┘
```

### Đọc output — phân biệt action vs noise

Không phải mỗi CRITICAL đều cần fix ngay. Hỏi 3 câu:

1. **App có dùng package đó không?** (App Python có `openssl` lib trong base image, nhưng chỉ dùng cho TLS — nếu attack vector là parse ASN.1, app bạn có parse ASN.1 không?)
2. **Có fix không?** (Cột `Fixed`. `(no fix yet)` → không thể upgrade, phải mitigate khác.)
3. **Attack vector có đến được không?** (RCE qua HTTP header → cần API expose public mới nguy hiểm.)

### Flag thường dùng

```bash
# Chỉ hiện CRITICAL + HIGH
trivy image --severity CRITICAL,HIGH nginx:alpine

# Chỉ hiện CVE CÓ FIX
trivy image --ignore-unfixed nginx:alpine

# Output JSON để parse trong CI
trivy image --format json -o report.json nginx:alpine

# Exit code != 0 nếu tìm thấy CRITICAL — dùng để fail CI
trivy image --exit-code 1 --severity CRITICAL nginx:alpine

# Scan nhanh, bỏ qua secret scan (secret scan riêng ở bước khác)
trivy image --scanners vuln nginx:alpine

# Scan cả secret và misconfig
trivy image --scanners vuln,secret,misconfig nginx:alpine
```

### Ignore file

Khi một CVE được xác định không áp dụng cho bạn (false positive hoặc không reachable), ignore:

```yaml
# .trivyignore.yaml
vulnerabilities:
  - id: CVE-2024-4741
    paths:
      - "usr/lib/libssl.so.3"
    statement: "Not reachable — app không dùng OpenSSL server mode"
    expired_at: 2026-06-30
```

```bash
trivy image --ignorefile .trivyignore.yaml nginx:alpine
```

> [!TIP]
> Mỗi ignore **phải có lý do viết ra** (`statement`) và **expired_at** để review lại. Không được "silent ignore" mãi mãi — CVE context có thể thay đổi.

### Trivy cho filesystem (local source)

```bash
trivy fs .
# Scan requirements.txt, package.json, go.sum — tìm vuln dep trước khi build
```

## 🔬 Grype & Docker Scout — alternatives

**Grype** (Anchore, cùng hệ với Syft) — database khác Trivy → đôi khi tìm CVE mà Trivy miss:

```bash
brew install grype
grype nginx:alpine
grype nginx:alpine --fail-on high    # exit != 0 nếu có HIGH/CRITICAL
```

**Docker Scout** — tích hợp sẵn trong Docker CLI 23+, liên kết sâu với Docker Hub:

```bash
docker scout cves nginx:alpine       # chi tiết CVE + gợi ý upgrade base
docker scout quickview nginx:alpine  # overview policy + SBOM presence
```

### Bảng so sánh Trivy / Grype / Docker Scout

| | Trivy | Grype | Docker Scout |
| --- | --- | --- | --- |
| **License** | Apache 2.0 (open) | Apache 2.0 (open) | Mixed (có free + paid) |
| **Speed** | Rất nhanh | Nhanh | Trung bình |
| **DB update** | Mỗi 6-12 giờ | Mỗi ngày | Real-time (cloud) |
| **IaC/misconfig scan** | ✅ | ❌ | ⚠️ (paid) |
| **SBOM gen built-in** | ✅ | ⚠️ (dùng Syft) | ✅ |
| **CI integration** | Rất tốt (action sẵn) | Tốt | Tốt |
| **Khi nào dùng** | **Mặc định**, OSS-first | Khi muốn second opinion | Khi dùng Docker Desktop, team nhỏ |

> [!NOTE]
> Trong lab và dự án nhỏ: dùng **Trivy**. Enterprise lớn: thường chạy **cả 2** + Docker Scout, cross-check kết quả — không scanner nào có DB 100%.

## 📜 SBOM — "tờ khai hải quan" cho image

SBOM liệt kê MỌI package trong image: tên, version, license, source. Dùng để:
- Audit compliance (SOC2 yêu cầu).
- Tra nhanh khi có CVE mới công bố ("có log4j trong image nào không?").
- Chia sẻ với khách hàng/vendor yêu cầu.

### Sinh SBOM bằng Syft

```bash
brew install syft

syft nginx:alpine -o cyclonedx-json > sbom.cdx.json   # CycloneDX (phổ biến)
syft nginx:alpine -o spdx-tag-value                   # SPDX (compliance)
syft nginx:alpine -o table                            # xem terminal nhanh
# NAME                    VERSION       TYPE
# nginx                   1.27.0-r0     apk
# openssl                 3.3.1-r0      apk
# ca-certificates-bundle  20240226-r0   apk
# ...
```

### Trivy cũng sinh SBOM

```bash
trivy image --format cyclonedx --output sbom.cdx.json nginx:alpine
trivy image --format spdx-json --output sbom.spdx.json nginx:alpine
```

### Lưu SBOM như artifact

Trong CI, upload SBOM cùng với image. Khi có CVE công bố năm sau, grep SBOM cũ:

```bash
jq '.components[] | select(.name | contains("log4j"))' sbom.cdx.json
# Nhanh biết image nào có log4j
```

## ✍️ Cosign — ký image

Ký image = tạo chữ ký cryptographic chứng minh "image này do tôi build, không bị thay thế giữa đường". Verify bằng public key của bạn.

### Cài

```bash
brew install cosign
cosign version
```

### Ký với key tạo tại chỗ

```bash
cosign generate-key-pair                              # → cosign.key (private) + cosign.pub (public)
cosign sign --key cosign.key myregistry/myapp:v1      # push chữ ký lên registry dưới tag :sha256-xxx.sig
cosign verify --key cosign.pub myregistry/myapp:v1    # verify
```

> [!CAUTION]
> `cosign.key` là private key. **Không commit vào git**. Lưu trong secret manager (AWS Secrets Manager, Vault, GitHub Secret). Mất key = ai lấy có thể ký mạo danh.

### Keyless signing với OIDC (modern)

Không cần quản lý key — dùng identity từ CI (GHA, GitLab, Google Cloud):

```bash
# Trong GitHub Actions
cosign sign myregistry/myapp:v1
# Cosign tự lấy OIDC token từ GHA, ký, lưu chữ ký vào Sigstore Rekor (public log)

# Verify từ bất kỳ máy nào
cosign verify \
    --certificate-identity-regexp "https://github.com/myorg/.*" \
    --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
    myregistry/myapp:v1
```

Ưu điểm: không có key quản lý; chữ ký liên kết identity cụ thể (workflow GHA, email Google); Rekor log public.

### Sign SBOM như attestation

```bash
cosign attest --key cosign.key --predicate sbom.cdx.json --type cyclonedx myregistry/myapp:v1
cosign verify-attestation --key cosign.pub --type cyclonedx myregistry/myapp:v1
```

Attestation = "lời khai có chữ ký" (standard **in-toto**). Dùng cho SBOM, build provenance (image build từ commit nào), test result.

## 🏅 SLSA — framework supply chain

SLSA (Supply-chain Levels for Software Artifacts) là framework của Google + CNCF. 4 cấp:

| Level | Yêu cầu | Effort |
| --- | --- | --- |
| **SLSA 1** | Build từ script (không build tay), có provenance record. | Thấp |
| **SLSA 2** | Build service có authentication, provenance signed. | Trung bình |
| **SLSA 3** | Build trong môi trường isolated, source + build verified. | Cao |
| **SLSA 4** | Two-party review, hermetic + reproducible build. | Rất cao |

Thực tế production hiện tại (2026):
- Team nhỏ → **SLSA 1** (dùng CI, có SBOM) là đủ.
- Enterprise → **SLSA 2-3**.
- SLSA 4 rất ít tổ chức đạt được.

GitHub Actions + reusable workflow + attestation = gần như "free SLSA 2":

```yaml
# .github/workflows/release.yml (simplified)
jobs:
  build:
    permissions:
      id-token: write          # cần cho OIDC
      contents: read
      packages: write
      attestations: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/myorg/myapp:v1
      - uses: actions/attest-build-provenance@v1
        with:
          subject-name: ghcr.io/myorg/myapp
          subject-digest: ${{ steps.build.outputs.digest }}
```

## 📌 Pin base image bằng digest

Tag di động. `python:3.12-slim` hôm nay là một image, tuần sau rebuild → khác image. Để reproducible build + ngăn supply chain:

```dockerfile
# ❌ Di động, có thể đổi
FROM python:3.12-slim

# ✅ Khoá bằng digest
FROM python:3.12-slim@sha256:a7b2c3d4e5f6...
```

Lấy digest:

```bash
docker pull python:3.12-slim
docker inspect --format='{{index .RepoDigests 0}}' python:3.12-slim
# python@sha256:a7b2c3d4e5f6...
```

Hoặc dùng `docker buildx imagetools inspect`:

```bash
docker buildx imagetools inspect python:3.12-slim --format "{{.Manifest.Digest}}"
```

> [!IMPORTANT]
> Pin digest = reproducible. Nhưng bạn phải **chủ động update** digest khi có CVE fix mới (không tự lên như tag di động). Dùng bot như Dependabot / Renovate để auto PR update.

### Base image policy — "chỉ dùng publisher tin cậy"

| Loại publisher | Dùng được không? | Ví dụ |
| --- | :---: | --- |
| **Docker Official Images** | 🟢 Luôn OK | `python`, `node`, `nginx`, `postgres`, `redis` |
| **Verified Publisher** (gạch tick xanh trên Hub) | 🟢 OK | `bitnami/*`, `datadog/*`, `grafana/*` |
| **Vendor chính thức** (GCR, ECR Public, Quay) | 🟢 OK | `gcr.io/distroless/*`, `cgr.dev/chainguard/*` |
| **Image từ user cá nhân, ít star** | 🔴 Tránh | `somerandomuser/best-image-ever:latest` |
| **Image không có Dockerfile public** | 🔴 Tránh | Không verify được build gì |

## 🔒 Dockerfile security checklist

### 1. Chạy bằng non-root user

```dockerfile
FROM python:3.12-slim

# Tạo user non-root
RUN groupadd --system app && useradd --system --gid app --no-create-home --uid 1001 app

WORKDIR /app
COPY --chown=app:app . .

USER app                      # chuyển sang user non-root cho mọi RUN/CMD sau

CMD ["python", "main.py"]
```

Nếu app bị RCE (remote code execution), attacker chỉ có quyền user `app`, không root → không `apt install` được malware, không ghi được vào `/etc`.

Nhiều official image đã có user non-root sẵn (`node` user cho `node:20`, `nonroot` cho distroless). Dùng:

```dockerfile
FROM node:20-alpine
USER node
WORKDIR /home/node/app
COPY --chown=node:node . .
CMD ["node", "server.js"]
```

### 2. Không ADD secret bằng bất kỳ cách nào

```dockerfile
# ❌ CẤM
COPY .env /app/.env
ARG DB_PASSWORD
ENV API_KEY=xxx
RUN wget https://user:password@private.com/file

# ✅ Dùng BuildKit secret mount hoặc inject at runtime
RUN --mount=type=secret,id=db_password \
    DB=$(cat /run/secrets/db_password) && pip install --index-url "https://${DB}@private.com"
```

Runtime: dùng Docker secret, env file, hoặc secret manager (xem [Module 09](09-qa-trong-docker.vi.md)).

### 3. Pin tag/digest

Đã nói ở trên.

### 4. Không `latest` trong prod

```dockerfile
# ❌ latest có thể đổi bất cứ lúc nào
FROM python:latest

# ✅ Pin version
FROM python:3.12.5-slim
```

### 5. Minimize layer — ít RUN lớn hơn nhiều RUN nhỏ

Xem lại [Module 13](13-image-optimization.vi.md).

### 6. Không `curl | bash`

```dockerfile
# ❌ Tải script từ internet chạy ngay — attacker MITM
RUN curl -sSL https://get.something.com/install.sh | bash

# ✅ Verify checksum
RUN curl -sSL -o install.sh https://get.something.com/install.sh \
    && echo "abc123...sha256sum  install.sh" | sha256sum -c \
    && bash install.sh && rm install.sh
```

### 7. Healthcheck + readonly rootfs (production)

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s CMD curl -f http://localhost/ || exit 1
```

```bash
docker run --read-only --tmpfs /tmp myapp     # không ghi được filesystem (trừ /tmp tmpfs) → RCE khó persistent
```

## 🎬 Scenario — "Pull image Docker Hub, bị RCE"

**WHO:** Minh, dev team, cần image `redis` để test queue.
**WHAT:** Thay vì `redis:7-alpine` (official), gõ nhầm `redis-server:latest` (một user ngẫu nhiên publish).
**WHEN:** Chiều thứ Sáu, vội.

Pull + chạy:

```bash
docker pull redis-server:latest
docker run -d --name redis-test -p 127.0.0.1:6379:6379 redis-server:latest
```

Vài giờ sau: Mac chạy chậm bất thường, quạt kêu. Kiểm tra:

```bash
docker exec redis-test ps aux
# PID  COMMAND
# 1    redis-server
# 42   xmrig --threads=4 --url=...pool...     ← CRYPTOMINER!
```

Image bị compromise, chứa cryptominer chạy ngầm.

**Bài học**:
1. **Luôn verify publisher** — official (`redis`) vs random user (`someone/redis-server`).
2. **Scan trước khi chạy**: `trivy image redis-server:latest` sẽ thấy binary lạ.
3. **Watch CPU bất thường** sau pull image mới.

Dọn:

```bash
docker rm -f redis-test
docker image rm redis-server:latest
```

## 🎬 Scenario — "docker inspect lộ API key trong ENV"

**WHO:** Linh, QA, deploy stack dev có `AWS_SECRET_ACCESS_KEY` set qua `ENV` trong Dockerfile.
**WHAT:** Image push lên internal registry. Intern mới join `docker inspect`, nhìn thấy key.
**WHEN:** Tuần đầu intern.

Dockerfile sai:

```dockerfile
FROM python:3.12-slim
ENV AWS_SECRET_ACCESS_KEY=SECRET_xxx_yyy_zzz
COPY . /app
CMD ["python", "/app/worker.py"]
```

Intern chạy:

```bash
docker pull internal.registry/worker:v1
docker inspect worker:v1 | grep -i AWS
# "AWS_SECRET_ACCESS_KEY=SECRET_xxx_yyy_zzz"      ← LỘ
```

**Fix** — bỏ secret khỏi image, inject at runtime:

```dockerfile
FROM python:3.12-slim
COPY . /app
CMD ["python", "/app/worker.py"]
# AWS_SECRET_ACCESS_KEY sẽ được truyền lúc docker run / compose
```

```yaml
# docker-compose.yml
services:
  worker:
    image: internal.registry/worker:v1
    env_file: .env.local        # KHÔNG commit vào git
```

Nhưng key cũ đã bị lộ → **rotate ngay** (tạo key mới, disable key cũ).

> [!IMPORTANT]
> Một khi secret vào image và đã push → coi như đã lộ, dù bạn xoá image sau. Registry có thể cache, dev local có thể đã pull về. **Rotate ngay** — đừng chỉ "sửa Dockerfile và build lại".

## 🧪 Lab chaos — "FastAPI image: 23 CRITICAL → 0 CRITICAL, có SBOM + chữ ký"

Bạn tiếp quản image từ Module 09 (`fastapi-template`). Security team chạy audit → báo 23 CRITICAL CVE. Yêu cầu fix trong ngày + cung cấp SBOM + ký image.

### Setup

```bash
mkdir -p ~/docker-lab-15 && cd ~/docker-lab-15
```

Tạo app FastAPI giả (giống Module 09):

```bash
cat > main.py <<'EOF'
from fastapi import FastAPI
app = FastAPI()

@app.get("/")
def root():
    return {"msg": "hello"}

@app.get("/health")
def health():
    return {"status": "ok"}
EOF

cat > requirements.txt <<'EOF'
fastapi==0.95.0
uvicorn==0.21.0
pydantic==1.10.0
EOF
```

### Act 1 — Baseline + scan

Dockerfile cố ý "hồn nhiên":

```bash
cat > Dockerfile <<'EOF'
FROM python:3.9

WORKDIR /app
COPY . .
RUN pip install -r requirements.txt

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
EOF
```

```bash
docker build -t fastapi-chaos:v1 .
docker images fastapi-chaos:v1
# SIZE: ~1GB (python:3.9 full là base cực to)
```

Cài Trivy nếu chưa:

```bash
brew install trivy 2>/dev/null || true
trivy --version
```

Scan:

```bash
trivy image --severity CRITICAL,HIGH fastapi-chaos:v1 | head -50
# Thấy nhiều CVE, một số CRITICAL ở glibc, zlib, openssl, pip packages cũ
```

Count nhanh:

```bash
trivy image -f json fastapi-chaos:v1 | jq '[.Results[]?.Vulnerabilities[]? | select(.Severity=="CRITICAL")] | length'
# Ví dụ: 15 (số thực tùy database Trivy khi bạn chạy)
```

> [!NOTE]
> Con số CVE **không cố định** — thay đổi theo database Trivy update. Mục tiêu: thấy xu hướng, không phải con số chính xác.

### Act 2 — Fix lần 1: upgrade Python + slim

```bash
cat > Dockerfile <<'EOF'
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
EOF
```

```bash
docker build -t fastapi-chaos:v2 .
trivy image --severity CRITICAL,HIGH fastapi-chaos:v2 | head -30
# CRITICAL giảm nhiều (có thể từ 15 → 2-5)
```

Bớt được nhờ:
- Python 3.9 → 3.12 (vá nhiều CVE cũ).
- `python:3.12` → `-slim` (bỏ các package không cần, bớt attack surface).

### Act 3 — Fix lần 2: upgrade pip deps

Những CVE còn lại thường nằm ở pip package cũ (`fastapi==0.95`, `pydantic==1.10`):

```bash
cat > requirements.txt <<'EOF'
fastapi==0.112.0
uvicorn==0.30.0
pydantic==2.8.0
EOF
```

```bash
docker build -t fastapi-chaos:v3 .
trivy image --severity CRITICAL,HIGH fastapi-chaos:v3 | head -20
# CRITICAL có thể về 0 hoặc 1-2 còn lại ở base image
```

### Act 4 — Fix lần 3: Distroless (nếu còn CRITICAL ở base)

```bash
cat > Dockerfile <<'EOF'
# Stage 1: build
FROM python:3.12 AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt
COPY . .

# Stage 2: runtime - distroless
FROM gcr.io/distroless/python3-debian12:nonroot
WORKDIR /app

COPY --from=build --chown=nonroot:nonroot /root/.local /home/nonroot/.local
COPY --from=build --chown=nonroot:nonroot /app /app

ENV PATH=/home/nonroot/.local/bin:$PATH
ENV PYTHONPATH=/home/nonroot/.local/lib/python3.12/site-packages

EXPOSE 8000
ENTRYPOINT ["python3", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
EOF
```

```bash
docker build -t fastapi-chaos:v4 .
trivy image --severity CRITICAL,HIGH fastapi-chaos:v4
# Lý tưởng: 0 CRITICAL. Có thể còn vài MEDIUM/LOW
```

Verify app vẫn chạy:

```bash
docker run --rm -d --name ft -p 127.0.0.1:8000:8000 fastapi-chaos:v4
sleep 2
curl -s http://127.0.0.1:8000/health
# {"status":"ok"}
docker stop ft
```

### Act 5 — Sinh SBOM

```bash
brew install syft 2>/dev/null || true
syft version

syft fastapi-chaos:v4 -o cyclonedx-json > sbom.cdx.json
jq '.components | length' sbom.cdx.json
# Số component, ví dụ 40

jq '.components[] | .name' sbom.cdx.json | sort -u | head -20
# Danh sách lib
```

Trivy cũng sinh SBOM:

```bash
trivy image --format cyclonedx -o sbom-trivy.cdx.json fastapi-chaos:v4
```

Giả lập năm sau có CVE log4j-like công bố cho `starlette` — grep SBOM:

```bash
jq '.components[] | select(.name=="starlette")' sbom.cdx.json
# {
#   "name": "starlette",
#   "version": "0.37.2",
#   ...
# }
# → biết ngay image có starlette version nào, cần upgrade không
```

### Act 6 — Ký image với cosign (key-based)

```bash
brew install cosign 2>/dev/null || true

# Dùng local registry để lab
docker run -d -p 127.0.0.1:5000:5000 --name reg registry:2
docker tag fastapi-chaos:v4 127.0.0.1:5000/fastapi-chaos:v4
docker push 127.0.0.1:5000/fastapi-chaos:v4

# Tạo keypair (password: để trống cho lab)
COSIGN_PASSWORD="" cosign generate-key-pair
# → cosign.key + cosign.pub

# Ký
COSIGN_PASSWORD="" cosign sign --key cosign.key --tlog-upload=false 127.0.0.1:5000/fastapi-chaos:v4
# --tlog-upload=false vì local registry không reach Sigstore Rekor

# Verify
cosign verify --key cosign.pub --insecure-ignore-tlog 127.0.0.1:5000/fastapi-chaos:v4
# ✅ Valid signatures
```

### Act 7 — Attach SBOM như attestation

```bash
COSIGN_PASSWORD="" cosign attest \
    --key cosign.key \
    --predicate sbom.cdx.json \
    --type cyclonedx \
    --tlog-upload=false \
    127.0.0.1:5000/fastapi-chaos:v4

# Verify + download SBOM
cosign verify-attestation \
    --key cosign.pub \
    --type cyclonedx \
    --insecure-ignore-tlog \
    127.0.0.1:5000/fastapi-chaos:v4 > verified.json

# Trích SBOM từ attestation
jq -r '.payload' verified.json | base64 -d | jq '.predicate | keys'
```

Giờ image có: chữ ký + SBOM attestation liên kết với chữ ký đó. Ai verify được public key → biết SBOM chưa bị thay đổi.

### Act 8 — "Cứu hỏa" — image lỡ push với secret trong ENV

Giả lập chaos: build image có secret trong ENV:

```bash
cat > Dockerfile.leak <<'EOF'
FROM python:3.12-slim
ENV API_KEY=sk_live_SUPER_SECRET_FAKE
COPY main.py /app/
CMD ["python", "/app/main.py"]
EOF

docker build -f Dockerfile.leak -t fastapi-chaos:leak .
docker tag fastapi-chaos:leak 127.0.0.1:5000/fastapi-chaos:leak
docker push 127.0.0.1:5000/fastapi-chaos:leak
```

Verify leak:

```bash
docker inspect fastapi-chaos:leak | grep API_KEY
# "API_KEY=sk_live_SUPER_SECRET_FAKE"

trivy image --scanners secret fastapi-chaos:leak
# Secret scanner cũng có thể báo (tuỳ pattern)
```

**Fix đầy đủ** (không chỉ sửa Dockerfile):

1. **Rotate key ngay** — key đã trong image = coi như lộ, dù image sau xoá.
2. **Sửa Dockerfile** — bỏ ENV, inject runtime:

```bash
cat > Dockerfile.safe <<'EOF'
FROM python:3.12-slim
COPY main.py /app/
CMD ["python", "/app/main.py"]
# API_KEY sẽ truyền qua docker run -e API_KEY=... hoặc env_file compose
EOF

docker build -f Dockerfile.safe -t fastapi-chaos:safe .
docker inspect fastapi-chaos:safe | grep API_KEY
# (trống)
```

3. **Xoá image cũ khỏi registry** — giảm bề mặt:

```bash
# Local registry demo
curl -X DELETE "http://127.0.0.1:5000/v2/fastapi-chaos/manifests/..."
# Production: AWS ECR / Docker Hub có API xoá riêng
```

4. **Scan git history** cho secret bằng `gitleaks`:

```bash
# brew install gitleaks
# gitleaks detect --source . --no-git
```

### Act 9 — Dọn dẹp

```bash
docker rm -f reg
docker image rm fastapi-chaos:v1 fastapi-chaos:v2 fastapi-chaos:v3 fastapi-chaos:v4 fastapi-chaos:leak fastapi-chaos:safe 2>/dev/null
docker image rm 127.0.0.1:5000/fastapi-chaos:v4 127.0.0.1:5000/fastapi-chaos:leak 2>/dev/null
rm -f cosign.key cosign.pub sbom.cdx.json sbom-trivy.cdx.json verified.json
cd ~ && rm -rf ~/docker-lab-15
```

### Act 10 — Reflection

1. Image bạn vừa fix từ 15+ CRITICAL về 0. Bạn **report** cho security team như thế nào? (Hint: nói về approach, không chỉ "fixed 15 CVE".)
2. SBOM sinh lúc build vs sinh lúc deploy — khác nhau chỗ nào? Dùng cái nào?
3. Secret đã lộ trong ENV của image push lên registry. Bạn làm 4 việc gì, theo thứ tự?

## 📊 Sơ đồ — Security pipeline cho image production

```mermaid
flowchart LR
    Src[Source code<br/>+ Dockerfile] --> Scan1[Scan deps<br/>trivy fs .]
    Scan1 -->|Pass| Build[docker buildx build<br/>+ secret mount]
    Build --> ScanImg[Scan image<br/>trivy image]
    ScanImg -->|Pass| SBOM[Sinh SBOM<br/>syft]
    SBOM --> Sign[Ký<br/>cosign sign]
    Sign --> Attest[Attest SBOM<br/>cosign attest]
    Attest --> Push[Push registry]
    Push --> Deploy[Deploy<br/>verify signature]

    ScanImg -->|Fail CRITICAL| Fix[Fix: upgrade base/deps]
    Fix --> Build

    style Src fill:#e2e3e5,stroke:#383d41,color:#000
    style Scan1 fill:#fff3cd,stroke:#856404,color:#000
    style Build fill:#d1ecf1,stroke:#0c5460,color:#000
    style ScanImg fill:#fff3cd,stroke:#856404,color:#000
    style SBOM fill:#d4edda,stroke:#155724,color:#000
    style Sign fill:#d4edda,stroke:#155724,color:#000
    style Attest fill:#d4edda,stroke:#155724,color:#000
    style Push fill:#d4edda,stroke:#155724,color:#000
    style Deploy fill:#d4edda,stroke:#155724,color:#000
    style Fix fill:#f8d7da,stroke:#721c24,color:#000
```

## 📋 Checklist security image production

- [ ] Base image từ publisher tin cậy (Official / Verified / Chainguard / Distroless)?
- [ ] Pin tag CỤ THỂ (không `latest`), tốt nhất `@sha256:...`?
- [ ] Multi-stage, image cuối chỉ có runtime (không toolchain)?
- [ ] `USER` non-root?
- [ ] KHÔNG có `ENV SECRET=`, `ARG SECRET=`, `COPY .env` trong Dockerfile?
- [ ] Dùng `--mount=type=secret` cho secret build-time?
- [ ] Trivy scan trong CI, fail nếu có CRITICAL (hoặc đã ignore có lý do)?
- [ ] SBOM sinh + lưu cùng image?
- [ ] Image ký bằng Cosign (key hoặc keyless)?
- [ ] Healthcheck declared?
- [ ] Prod container chạy `--read-only` nếu app không cần write?

## ✅ Check — bạn đã sẵn sàng cho Module 16?

- [ ] Giải thích được CVE / CVSS score / fixed vs no-fix.
- [ ] Dùng được Trivy scan + đọc output, biết `--ignore-unfixed`, `--exit-code 1`.
- [ ] Sinh được SBOM bằng Syft hoặc Trivy, format CycloneDX.
- [ ] Giải thích được Cosign keyless là gì (OIDC), ưu điểm so với key-based.
- [ ] Biết 5 lỗi security phổ biến trong Dockerfile (ENV secret, root user, latest tag, curl|bash, add .env).
- [ ] Hiểu "pin digest vs pin tag" — khi nào dùng cái gì.
- [ ] Biết SLSA level 1-2 có nghĩa gì ở thực tế team nhỏ.

Pass hết → Module 16. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [Trivy documentation](https://aquasecurity.github.io/trivy/) — chính thức.
- [Syft + Grype](https://github.com/anchore/syft) — Anchore ecosystem.
- [Cosign docs](https://docs.sigstore.dev/cosign/overview/) — ký và verify artifact.
- [SLSA specification](https://slsa.dev/) — framework chi tiết.
- [CNCF Supply Chain Security](https://github.com/cncf/tag-security/tree/main/supply-chain-security) — best practices.
- [OWASP Top 10 for Docker](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html) — checklist mở rộng.

---

**Tiếp theo:** [Module 16 — Resource management & limits](16-resource-management.vi.md)
