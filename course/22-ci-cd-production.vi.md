# 22. CI/CD production-grade

**Mục tiêu:** Sau module này, bạn **biến pipeline cơ bản ở Module 11** thành **pipeline production-grade** đầy đủ: multi-stage (build → test → scan → sign → push → deploy), reusable workflows, matrix builds, caching Docker layer, OIDC auth (không secret dài hạn), **Trivy scan**, **cosign sign**, **GHCR push**, **deploy có rollback**, và **chiến lược deploy** (rolling / blue-green / canary / feature flag). Bạn có mẫu YAML đầy đủ copy về tuỳ biến.

Trước đây pipeline của bạn test xong → cleanup → xong. Module này đi tiếp: **kết quả của pipeline là một image đã scan sạch, ký số, push lên registry, deploy ra server, verify, và có thể rollback trong 30 giây** nếu sai.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **CI** | Continuous Integration — tự build + test mỗi commit. |
| **CD** | Continuous **Delivery** (ready to deploy) hoặc **Deployment** (auto deploy). Phân biệt rõ. |
| **GHCR** | **G**itHub **C**ontainer **R**egistry — docker registry của GitHub (`ghcr.io/owner/image`). |
| **Reusable workflow** | File YAML có `on: workflow_call` — gọi được từ workflow khác. DRY cho pipeline. |
| **Matrix build** | Chạy **cùng 1 job** với nhiều **kết hợp** biến (Python 3.11/3.12/3.13 × Ubuntu/macOS × amd64/arm64). |
| **Composite action** | Action gộp nhiều step lại dùng chung, dạng mini-action trong repo. |
| **OIDC** | **O**pen**ID C**onnect — chuẩn auth. GitHub Actions cấp **token ngắn hạn** đến cloud (AWS/GCP/Azure) thay vì secret dài hạn. |
| **BuildKit** | Engine build Docker mới (mặc định 2023+), hỗ trợ cache advanced, multi-arch, secret mount. |
| **Trivy** | Scanner SBOM + CVE của Aqua Security. Scan image, filesystem, Git repo, SBOM, IaC. |
| **Cosign** | Tool ký và verify container image bằng chữ ký số (Sigstore). |
| **Sigstore** | Hệ sinh thái open source cho signing, bao gồm Cosign + Fulcio + Rekor. |
| **SBOM** | **S**oftware **B**ill **o**f **M**aterials — "danh sách nguyên vật liệu" của image: package nào, version nào. Cần cho supply chain security. |
| **Semver** | **Sem**antic **ver**sioning: `MAJOR.MINOR.PATCH`. Vd `1.4.2`. |
| **Rolling deploy** | Thay pod/container **từng cái một**, giữ service lên liên tục. |
| **Blue/green** | Dựng **2 stack đầy đủ** (blue cũ, green mới), switch load balancer tức thì. |
| **Canary** | Cho **X% traffic** vào version mới, monitor, nếu OK tăng dần. |
| **Feature flag** | Deploy code mới nhưng **ẩn sau 1 cờ**. Bật flag cho dần user. |
| **Self-hosted runner** | Máy **bạn tự quản** chạy GitHub Actions job (vs GitHub cung cấp sẵn Ubuntu/Mac). |

## 🏭 Analogy — Nhà máy ô tô hiện đại

> [!IMPORTANT]
> **Pipeline cơ bản Module 11** = **xưởng sửa xe tư nhân**: anh thợ lắp → test → giao. OK cho xe cá nhân.
>
> **Pipeline production-grade** = **dây chuyền Toyota**:
> 1. **Dập khung** (build image).
> 2. **Kiểm tra chất lượng linh kiện** (test unit/integration).
> 3. **Scan an toàn** — kiểm tra kim loại nứt, chip bị thu hồi (Trivy scan CVE).
> 4. **Đóng dấu nhà sản xuất** (cosign sign — không ai làm giả).
> 5. **Chuyển vào kho** đã dán tem (push GHCR với tag chuẩn).
> 6. **Giao xe** theo đơn (deploy staging, prod) **có bảo hành** (rollback plan).
> 7. **Hồ sơ nguyên vật liệu** (SBOM) để truy xuất khi CVE phát sinh sau.
>
> Mỗi bước đều có **điểm dừng** (gate) — nếu không qua thì **không được tiếp**. Và **có thể rollback** mỗi bước.

Course bạn đang dạy là để **chuyển mindset** từ "chạy tay, hy vọng không sai" sang "dây chuyền có checkpoint, có truy vết".

## 🧭 Pipeline mental model — production

```mermaid
flowchart LR
    C[Commit] --> B[1. Build image<br/>BuildKit + cache]
    B --> T[2. Test<br/>unit, integration, e2e]
    T --> S[3. Scan<br/>Trivy CVE + SBOM]
    S --> SG[4. Sign<br/>cosign]
    SG --> P[5. Push<br/>GHCR + tag chuẩn]
    P --> DS[6. Deploy Staging<br/>auto]
    DS --> SM[7. Smoke test<br/>staging]
    SM --> A[8. Approval<br/>human review]
    A --> DP[9. Deploy Prod<br/>rolling/canary]
    DP --> V[10. Verify<br/>health + metrics]
    V --> R{OK?}
    R -->|Yes| Done[Done]
    R -->|No| RB[Rollback<br/>previous image tag]

    style C fill:#e2e3e5,stroke:#383d41,color:#000
    style B fill:#d1ecf1,stroke:#0c5460,color:#000
    style T fill:#d1ecf1,stroke:#0c5460,color:#000
    style S fill:#fff3cd,stroke:#856404,color:#000
    style SG fill:#fff3cd,stroke:#856404,color:#000
    style P fill:#d4edda,stroke:#155724,color:#000
    style DS fill:#d4edda,stroke:#155724,color:#000
    style SM fill:#d4edda,stroke:#155724,color:#000
    style A fill:#fff3cd,stroke:#856404,color:#000
    style DP fill:#d4edda,stroke:#155724,color:#000
    style V fill:#d4edda,stroke:#155724,color:#000
    style R fill:#fff3cd,stroke:#856404,color:#000
    style Done fill:#d4edda,stroke:#155724,color:#000
    style RB fill:#f8d7da,stroke:#721c24,color:#000
```

Mỗi gate đều **có thể fail nhưng không mất data**: cleanup + log collection như Module 11.

**🎬 Scenario — "Hotfix lúc 3h sáng, pipeline cứu hay giết?"**

**WHO:** bạn, on-call DevOps. **WHAT:** user báo payment lỗi 500, cần hotfix gấp. **WHEN:** 3h sáng Chủ nhật.

Bạn commit fix, push main. Pipeline production-grade chạy:
1. Test (3 phút) → pass.
2. Build + scan + sign (5 phút) → Trivy phát hiện CVE CRITICAL trong `openssl` của base image → **fail**.
3. Pipeline **dừng** — image **không** push.

Bạn hoảng. Nhưng nghĩ lại: nếu không có scan, image có CVE đã lên prod. Tệ hơn: nếu không có **approval gate**, image sai đã deploy prod lúc 3h sáng, phá 10.000 user.

Fix base image, push lại. Lần này pass → staging deploy → smoke test → **approval required** cho prod. Sếp chưa online. Bạn gọi sếp, approve. Prod deploy. Verify. 3h30 fix xong, không user affected.

**Bài học**: pipeline production-grade = **phanh tay**. Nhiều gate = nhiều cơ hội phát hiện sai. Đau ngắn, không đau dài.

## 🔄 Recap Module 11 — pipeline cơ bản

Ở [Module 11](11-ci-pipeline.vi.md) bạn đã có:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Start stack
        run: docker compose up -d --build --wait
      - name: Run tests
        run: pytest tests/
      - name: Collect logs
        if: always()
        run: docker compose logs --no-color > ci.log
      - name: Upload logs
        if: always()
        uses: actions/upload-artifact@v4
        with: { name: logs, path: ci.log }
      - name: Cleanup
        if: always()
        run: docker compose down -v
```

Ổn cho project nhỏ. Thiếu: **scan, sign, push, deploy, rollback**. Module này bổ sung hết.

## 🧱 Reusable workflows — DRY cho pipeline

Khi có **5 service** (backend, worker, admin, mobile-api, cron) build/test/scan/push giống nhau → copy-paste 5 lần = **ác mộng**. Giải pháp: **reusable workflow** với `on: workflow_call`.

**File reusable** `.github/workflows/_build-scan-push.yml`:

```yaml
name: Build Scan Push (reusable)
on:
  workflow_call:                          # <-- biến thành reusable
    inputs:
      image_name: { required: true, type: string }
      context:    { required: true, type: string }
    secrets:
      GHCR_TOKEN: { required: true }

jobs:
  build-scan-push:
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write, id-token: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GHCR_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: ${{ inputs.context }}
          push: true
          tags: ghcr.io/${{ github.repository_owner }}/${{ inputs.image_name }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
      - uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: ghcr.io/${{ github.repository_owner }}/${{ inputs.image_name }}:${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: 1
```

**File gọi** `.github/workflows/ci.yml` — 3 service cùng 1 workflow:

```yaml
name: CI
on: { push: { branches: [main] } }
jobs:
  backend:
    uses: ./.github/workflows/_build-scan-push.yml
    with: { image_name: payment-backend, context: ./services/backend }
    secrets: { GHCR_TOKEN: "${{ secrets.GITHUB_TOKEN }}" }
  worker:
    uses: ./.github/workflows/_build-scan-push.yml
    with: { image_name: payment-worker, context: ./services/worker }
    secrets: { GHCR_TOKEN: "${{ secrets.GITHUB_TOKEN }}" }
  admin:
    uses: ./.github/workflows/_build-scan-push.yml
    with: { image_name: payment-admin, context: ./services/admin }
    secrets: { GHCR_TOKEN: "${{ secrets.GITHUB_TOKEN }}" }
```

**Giải thích:** `on: workflow_call` = biến workflow thành "function" gọi được; `inputs` = tham số; `secrets` phải truyền explicit (không auto-inherit); `uses: ./.github/workflows/<name>.yml` = path tương đối tới reusable.

## 🧮 Matrix builds — test song song nhiều combo

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false                    # 1 combo fail, combo khác vẫn chạy
      matrix:
        os: [ubuntu-latest, macos-latest]
        python: ["3.11", "3.12", "3.13"]
        exclude:
          - { os: macos-latest, python: "3.11" }    # skip combo
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "${{ matrix.python }}" }
      - run: pytest tests/
```

**Giải thích:** `strategy.matrix` = cartesian product → 2×3 - 1 exclude = **5 job song song**. `fail-fast: false` = 1 fail không hủy khác (để thấy hết bug).

Multi-arch build dùng buildx 1 step: `platforms: linux/amd64,linux/arm64` trong `docker/build-push-action`.

## 🧩 Composite actions

Khi có **5 step lặp lại** trong nhiều workflow, gom thành composite action tại `.github/actions/<name>/action.yml` với `runs: using: composite` + `steps:` (mỗi step cần `shell: bash`). Gọi bằng `- uses: ./.github/actions/<name>` + `with: { param: value }`. Khác reusable workflow ở chỗ: composite action = **chuỗi step** trong 1 job; reusable workflow = **job** riêng.

## 🔐 OIDC — không secret dài hạn

**Cách cũ**: lưu `AWS_ACCESS_KEY` + `AWS_SECRET` trong GitHub Secrets. Vấn đề:
- Secret **dài hạn** → nếu leak, kẻ gian có vĩnh viễn.
- Phải rotate thủ công.
- Chia sẻ cross team khó kiểm soát.

**Cách mới — OIDC**: GitHub Actions cấp **JWT ngắn hạn** (15 phút), bạn cấu hình AWS/GCP/Azure **tin GitHub** → cấp credential tạm thời.

### AWS OIDC example

Trong AWS:
1. Tạo **OIDC Identity Provider** trong IAM, URL `https://token.actions.githubusercontent.com`.
2. Tạo **IAM Role** với trust policy cho GitHub OIDC provider, điều kiện `repository:myorg/myrepo:ref:refs/heads/main`.
3. Attach policy (S3, ECS...) vào role.

Trong workflow:

```yaml
permissions:
  id-token: write                          # cần để yêu cầu OIDC token
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/GitHubActionsRole
          aws-region: ap-southeast-1
      - run: aws s3 ls                     # đã có credential, chạy luôn
```

**Lợi**:
- Không secret dài hạn trong GitHub.
- Credential tự hết hạn.
- Điều kiện `ref` giới hạn: chỉ main branch assume được.

## 💾 Caching deep — làm pipeline nhanh

### 1. Dependency cache — `actions/cache`

```yaml
- uses: actions/cache@v4
  with:
    path: ~/.cache/pip
    key: ${{ runner.os }}-pip-${{ hashFiles('requirements.txt') }}
    restore-keys: |
      ${{ runner.os }}-pip-
```

**Giải thích:**
- `path:` = thư mục cache (pip cache).
- `key:` = định danh cache. Dùng `hashFiles('requirements.txt')` → khi lockfile đổi, key mới → rebuild. Khi không đổi, hit cache.
- `restore-keys:` = fallback key nếu exact match fail — match prefix.

### 2. Docker layer cache via GHA

```yaml
- uses: docker/build-push-action@v6
  with:
    cache-from: type=gha
    cache-to: type=gha,mode=max
```

**Giải thích:**
- `type=gha` = dùng GitHub Actions cache service (10GB free).
- `mode=max` = cache tất cả layer intermediate, không chỉ final.

### 3. Registry cache

```yaml
- uses: docker/build-push-action@v6
  with:
    cache-from: type=registry,ref=ghcr.io/me/app:buildcache
    cache-to: type=registry,ref=ghcr.io/me/app:buildcache,mode=max
```

Cache ở chính registry → cross-repo, cross-runner cùng tận dụng.

### Key strategy

| File đổi | Hash key | Kết quả |
| --- | --- | --- |
| requirements.txt | `hash(requirements.txt)` | New key → rebuild deps |
| source code | `hash(Dockerfile)` + git sha | Cached deps, chỉ rebuild layer app |
| Dockerfile | `hash(Dockerfile)` | New key → rebuild toàn bộ |

Tốt nhất: **nhiều layer**, mỗi layer có invalidation condition riêng.

## 🔒 Secrets trong CI

**Repository secrets** (Settings → Secrets → Actions): `${{ secrets.DB_PASSWORD }}`. Dùng cho CI/test không nhạy cảm.

**Environment-scoped** (Settings → Environments → tạo `production` → add secret + **required reviewers**): job khai `environment: production` → GitHub chặn, chờ reviewer approve mới chạy → secret chỉ có trong job đó. Dùng cho prod credentials.

**Protected branches** (Settings → Branches → rule cho `main`): require PR review + status checks (CI pass) + signed commits + include administrators. Không ai push thẳng main được → mọi change qua PR có review + CI.

## 🚢 Chiến lược deploy — 4 kiểu

| Strategy | Mô tả | Downtime | Rollback | Resource | Complexity |
| --- | --- | :---: | :---: | :---: | :---: |
| **Rolling** | Thay từng pod một (v1 v1 v1 → v2 v1 v1 → v2 v2 v1 → v2 v2 v2) | 0 | Medium | +1 pod | Low |
| **Blue/Green** | Dựng stack v2 (green) song song v1 (blue), switch router | 0 | **Instant** | **2x** | Medium |
| **Canary** | Cho 5% traffic vào v2, monitor, tăng dần 10% → 25% → 100% | 0 | Fast | +canary% | High (LB logic) |
| **Feature flag** | Deploy code 100%, feature ẩn sau cờ, bật dần từ 1% user | 0 | **Instant (toggle)** | None extra | Medium (flag mgmt) |

**Chọn thế nào**:
- App internal, team nhỏ → **Rolling** (simple).
- App critical, cần rollback 10 giây → **Blue/Green** (tốn tiền hơn, worth).
- A/B test hoặc deploy risky → **Canary** (observability tốt).
- Separate deploy khỏi release, dev continuously merge main → **Feature flag** (tool: LaunchDarkly, Unleash, Flagsmith).

Feature flag đặc biệt mạnh — nó **tách deploy khỏi release**, giảm fear of merging.

## 🏷 Image tagging strategy

> [!CAUTION]
> **Không bao giờ** deploy `latest` ra prod. `latest` là **tham chiếu di động** — hôm nay là v1, mai là v2 → không reproducible.

### Tag theo chuẩn

| Tag | Khi dùng | Vd |
| --- | --- | --- |
| `<semver>` | Release chính thức | `1.4.2` |
| `<semver>-rc.N` | Release candidate | `1.5.0-rc.1` |
| `<git_sha>` | Mọi commit CI build | `abc1234` (short) hoặc `abc12345...` (full) |
| `<branch>-<sha>` | Branch build | `feature-x-abc1234` |
| `<env>-<timestamp>` | Env-specific | `staging-20261213` |
| `latest` | **Chỉ dev local** | — |

**Mẫu khuyên dùng**:

```yaml
tags: |
  ghcr.io/me/app:${{ github.sha }}
  ghcr.io/me/app:${{ github.ref_name }}      # branch name hoặc tag
  ghcr.io/me/app:${{ steps.meta.outputs.version }}
```

Mỗi image có **nhiều alias**: `sha` (unique), `semver` (human), `branch` (dev). Deploy theo `sha` → reproducible. Reference người theo `semver`.

### docker/metadata-action

```yaml
- id: meta
  uses: docker/metadata-action@v5
  with:
    images: ghcr.io/me/app
    tags: |
      type=ref,event=branch
      type=ref,event=tag
      type=semver,pattern={{version}}
      type=sha,prefix=,format=short
      type=raw,value=latest,enable=${{ github.ref == 'refs/heads/main' }}
```

Action này **tự generate** tag chuẩn dựa event (branch, tag, PR).

## 🔄 Rollback mechanism

### Nguyên tắc

> [!IMPORTANT]
> **Trước khi deploy, ghi lại image tag hiện tại**. Rollback = deploy lại tag đó. Keep ít nhất **5 image cuối** trong registry.

### Simple rollback script

```bash
#!/bin/bash
# deploy.sh
set -e

NEW_IMAGE="ghcr.io/me/app:${1:?need new image}"
STATE_FILE=~/.deploy-state

# Lưu image hiện tại trước khi deploy
CURRENT=$(docker inspect app --format='{{.Config.Image}}' 2>/dev/null || echo "none")
echo "PREVIOUS=$CURRENT" > $STATE_FILE
echo "CURRENT=$NEW_IMAGE" >> $STATE_FILE

# Deploy
docker pull $NEW_IMAGE
docker stop app || true
docker rm app || true
docker run -d --name app -p 8000:8000 $NEW_IMAGE

# Health check
sleep 10
if ! curl -fs http://localhost:8000/health; then
  echo "Health check FAIL, rolling back"
  docker stop app && docker rm app
  docker run -d --name app -p 8000:8000 $CURRENT
  exit 1
fi
echo "Deploy OK"
```

```bash
# rollback.sh
source ~/.deploy-state
echo "Rolling back from $CURRENT to $PREVIOUS"
docker stop app && docker rm app
docker run -d --name app -p 8000:8000 $PREVIOUS
```

**Giải thích:**
- `STATE_FILE` lưu state cuối cùng giữa các deploy.
- `docker pull` trước, nếu registry không reach → fail trước khi stop container cũ.
- Health check sau deploy, fail → auto rollback.

Prod thật dùng Kubernetes `kubectl rollout undo` tự động. Chi tiết **k8s-lab**.

## 📊 Observability của pipeline

Track: **pipeline duration** (build → deploy), **failure rate** theo step, **flaky test** detection, **cost** (GHA minutes). GitHub Actions UI có basic (duration per job). Advanced: **BuildPulse**, **Trunk**, hoặc self-host Prometheus scrape GHA API.

**Flaky test** retry 2 lần với `nick-fields/retry@v3` (`max_attempts: 2`, `command: pytest tests/`), hoặc pytest plugin `pytest-rerunfailures`. Quan trọng: **track retry** — nếu test retry nhiều lần = flaky, phải fix chứ không ignore.

## 📜 Full workflow YAML example

File `.github/workflows/production.yml` — pipeline đầy đủ 4 job (gom gọn):

```yaml
name: Production Pipeline

on:
  push:
    branches: [main]
    tags: ['v*']
  pull_request:

permissions:
  contents: read
  packages: write
  id-token: write                           # OIDC + cosign

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12', cache: pip }
      - run: pip install -e .[dev]
      - run: pytest tests/unit --junitxml=unit.xml
      - name: Integration
        run: |
          docker compose -f docker-compose.test.yml up -d --wait
          pytest tests/integration --junitxml=integ.xml
      - if: always()
        uses: actions/upload-artifact@v4
        with: { name: test-reports, path: '*.xml' }
      - if: always()
        run: docker compose -f docker-compose.test.yml down -v

  build:
    runs-on: ubuntu-latest
    needs: test
    outputs:
      image_tag: ${{ steps.meta.outputs.version }}
      image_digest: ${{ steps.build.outputs.digest }}
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha,prefix=,format=short
      - id: build
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          platforms: linux/amd64,linux/arm64
          cache-from: type=gha
          cache-to: type=gha,mode=max
      - uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}@${{ steps.build.outputs.digest }}
          severity: CRITICAL,HIGH
          exit-code: '1'
          ignore-unfixed: true
      - uses: sigstore/cosign-installer@v3
      - env: { COSIGN_EXPERIMENTAL: '1' }
        run: cosign sign --yes ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}@${{ steps.build.outputs.digest }}

  deploy-staging:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    environment: staging
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: deploy
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /opt/app
            bash deploy.sh ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ needs.build.outputs.image_tag }}
      - name: Smoke test
        run: |
          for i in {1..30}; do
            curl -fs https://staging.example.com/health && exit 0
            sleep 5
          done
          exit 1

  deploy-prod:
    runs-on: ubuntu-latest
    needs: [build, deploy-staging]
    if: startsWith(github.ref, 'refs/tags/v')
    environment: production                 # required reviewers
    steps:
      - env: { COSIGN_EXPERIMENTAL: '1' }
        run: |
          cosign verify \
            --certificate-identity-regexp "https://github.com/${{ github.repository }}/.*" \
            --certificate-oidc-issuer https://token.actions.githubusercontent.com \
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ needs.build.outputs.image_tag }}
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.PROD_HOST }}
          username: deploy
          key: ${{ secrets.PROD_SSH_KEY }}
          script: bash /opt/app/deploy.sh ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ needs.build.outputs.image_tag }}
```

**Đọc flow:** test mọi push/PR → build+scan+sign nếu test pass → deploy staging ở main → deploy prod chỉ khi tag `v*` + approval + signature verify.

## 🚀 Deploy to đâu — overview

| Target | Mô tả | Khi dùng |
| --- | --- | --- |
| **Docker Swarm** | Mode cluster có sẵn trong Docker. Legacy nhưng đơn giản. | Team nhỏ, infra đơn giản, không cần K8s power. |
| **Kubernetes** | Orchestrator chuẩn công nghiệp. | Project lớn, nhiều service, nhiều team. **k8s-lab** sâu hơn. |
| **AWS ECS / Fargate** | Managed container service. | AWS-first, muốn ít vận hành K8s. |
| **Google Cloud Run** | Serverless container. Scale 0 → N. | API HTTP, ít state. |
| **Azure Container Apps** | Giống Cloud Run, Azure. | Azure-first. |
| **Nomad** | Hashicorp orchestrator. Nhẹ hơn K8s. | Team quen Terraform/Consul. |

Course này deploy bằng **SSH + docker run** cho đơn giản. Thực tế production nên K8s hoặc managed service.

## 🧪 Lab chaos — "Pipeline cơ bản → production-grade"

**Bối cảnh**: Bạn có pipeline Module 11 cho FastAPI. Sếp nói "tuần sau go-live, pipeline phải scan, sign, push GHCR, deploy staging tự động, có rollback". Bạn làm.

### Setup

```bash
mkdir -p ~/docker-lab-22 && cd ~/docker-lab-22
git init
```

Tạo project tối thiểu:

```bash
mkdir -p app .github/workflows

cat > app/main.py <<'EOF'
from flask import Flask
import os
app = Flask(__name__)
VERSION = os.environ.get('VERSION', 'unknown')
@app.route('/')
def home():
    return f'App v{VERSION}'
@app.route('/health')
def health():
    return 'ok', 200
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000)
EOF

cat > app/requirements.txt <<'EOF'
flask==3.1.0
EOF

cat > Dockerfile <<'EOF'
FROM python:3.9-alpine                     # CỐ Ý CŨ: Python 3.9 EOL
WORKDIR /app
COPY app/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ .
EXPOSE 8000
CMD ["python", "main.py"]
EOF

cat > docker-compose.yml <<'EOF'
services:
  app:
    build: .
    ports:
      - "8000:8000"
EOF
```

### Act 1 — "Thêm Trivy scan — fail ngay"

Tạo `.github/workflows/ci.yml`:

```yaml
name: CI

on: workflow_dispatch

jobs:
  build-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3

      - name: Build image (local)
        run: docker build -t app:test .

      - name: Trivy scan
        uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: app:test
          severity: CRITICAL,HIGH
          exit-code: '1'
```

Push repo lên GitHub (giả sử bạn có repo `gh repo create`). Trigger:

```bash
gh workflow run ci.yml
```

Xem Actions tab — fail ở step **Trivy scan**:

```
CRITICAL: 3 vulnerabilities
HIGH: 12 vulnerabilities
```

Trivy phát hiện `python:3.9-alpine` có OpenSSL CVE, zlib CVE, ... (Python 3.9 EOL 2025-10).

### Act 2 — "Fix base image"

Sửa `Dockerfile`:

```dockerfile
FROM python:3.12-alpine                    # upgrade
...
```

Push commit mới. Trigger lại. Trivy scan **pass** (hoặc còn ít CRITICAL — thực tế sẽ biến đổi).

> [!TIP]
> Nếu còn CVE không có fix (unfixed), dùng `ignore-unfixed: true` trong Trivy để bỏ qua cái không sửa được. Chỉ fail khi có **CVE có patch mà bạn chưa apply**.

### Act 3 — "Mở rộng: login GHCR + push + cosign sign"

Mở rộng `ci.yml` thêm `permissions: packages: write, id-token: write`, step `docker/login-action` login GHCR bằng `secrets.GITHUB_TOKEN`, `docker/build-push-action@v6` với `push: true` + `tags: ghcr.io/<owner>/docker-lab-22:${{ github.sha }}` + `cache-from/cache-to: type=gha`, Trivy scan trên digest với `ignore-unfixed: true`, rồi `sigstore/cosign-installer@v3` + `cosign sign --yes <image>@<digest>` (env `COSIGN_EXPERIMENTAL=1`).

**Giải thích cosign keyless:**
- `COSIGN_EXPERIMENTAL=1` + `--yes` = **Sigstore keyless** signing.
- Không cần keypair — cosign dùng OIDC token GitHub Actions xin cert ngắn hạn từ Fulcio, sign, ghi vào Rekor transparency log.
- Mẫu YAML đầy đủ xem phần "Full workflow YAML example" ở trên.

Push. Actions xanh. **Packages** tab của repo → thấy image với `sha` tag.

### Act 4 — "Verify signature trên máy khác"

Trên local Mac:

```bash
brew install cosign

cosign verify \
  --certificate-identity-regexp "https://github.com/YOUR_USER/docker-lab-22/.*" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  ghcr.io/YOUR_USER/docker-lab-22:<sha>
```

Thấy JSON với `optional.Issuer`, `optional.Subject` → confirm image build từ **đúng workflow + đúng repo**. Nếu ai thay image bằng image khác không ký → verify fail.

### Act 5 — "Deploy script có auto-rollback"

Giả lập "remote server" = deploy local qua `deploy.sh` (production thực tế sẽ qua SSH action).

Tạo `deploy.sh` (xem lại section "Rollback mechanism" ở trên cho full script). Tóm tắt logic:
1. Lưu `CURRENT` image hiện tại vào `~/.deploy-state`.
2. `docker pull $IMAGE` → nếu fail dừng ngay, không stop container cũ.
3. Stop + rm container cũ, `docker run -d` container mới.
4. Vòng lặp 20 lần curl `/health` sleep 2s.
5. Nếu fail hết 20 lần → stop container mới, start lại `CURRENT` → exit 1.

```bash
chmod +x deploy.sh
```

Thêm vào workflow:

```yaml
      - name: Deploy (local sim)
        run: |
          ./deploy.sh ghcr.io/${{ github.repository_owner }}/docker-lab-22:${{ github.sha }}
```

(Thực tế production: SSH action như `appleboy/ssh-action`. Lab giả lập chạy trong runner.)

Push, verify deploy chạy, `curl http://localhost:9000/health` → ok.

### Act 6 — "Breaking change, rollback"

Sửa `app/main.py` — thêm bug:

```python
@app.route('/health')
def health():
    raise Exception('oops')          # cố ý break
```

Commit, push. CI chạy:
- Test (nếu có) sẽ fail ngay. Giả sử pass qua (chỉ test build).
- Build + scan + sign + push: pass.
- Deploy: `deploy.sh` pull image mới, start, **health check fail**, **auto rollback** về PREVIOUS image.

Verify local:

```bash
curl http://localhost:9000/health
# ok                  ← trả về OK vì rollback đã switch về image cũ
```

Rollback script hoạt động. CI báo **red** (exit 1 từ deploy.sh) nhưng **prod vẫn xanh** nhờ rollback.

> [!IMPORTANT]
> **Nguyên tắc vàng**: rollback phải **tự động trong pipeline**, không chờ người. Người là **last resort**.

### Act 7 — "Test fail không push image"

Sửa `ci.yml`, thêm step test trước build:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: pip install flask pytest
      - name: Fake failing test
        run: |
          echo 'def test_fail(): assert False' > test_fail.py
          pytest test_fail.py
      - name: Collect logs
        if: always()
        run: echo "collected"
      - name: Upload artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-log
          path: test_fail.py

  build-scan-sign-push:
    needs: test                             # chỉ chạy nếu test pass
    runs-on: ubuntu-latest
    # ... như trước
```

Commit, push. CI:
- Test **fail**.
- Build job **không chạy** (vì `needs: test`).
- Artifact test-log vẫn upload (`if: always()`).

Vào GHCR → không có image mới. **Fail-fast + artifact preserved** — giống Module 11, nhưng scale production.

Xoá test fail, push lại → pipeline xanh.

### Act 8 — Cleanup

```bash
docker rm -f app-prod 2>/dev/null || true
# xoá workflow nếu không cần giữ
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Trivy scan Python 3.9 → CRITICAL | Base image cũ = CVE bomb |
| 2 | Upgrade Python 3.12 → pass | Upgrade base thường fix hàng loạt CVE |
| 3 | Cosign keyless sign | OIDC = không cần keypair local |
| 4 | Verify signature local | Supply chain trust — ai cũng verify được |
| 5 | Deploy script auto-rollback | Rollback tự động khi health fail |
| 6 | Breaking change → rollback thành công | Pipeline cứu mình khỏi deploy fail |
| 7 | Test fail → image không push | `needs:` gate, `if: always()` artifact |
| 8 | Cleanup | – |

## 🧭 Checklist production-grade

Chuyển pipeline cơ bản (Module 11) sang production-grade — kiểm tra lần lượt, thiếu cái nào thêm cái đó:

1. **Test gate trước build** — `needs: test` → build không chạy nếu test fail.
2. **Trivy scan** — fail khi có CRITICAL/HIGH có patch (`ignore-unfixed: true`).
3. **Cosign sign** — keyless qua OIDC, không cần keypair.
4. **Tag strategy** — `sha` + `semver` qua `metadata-action`, không deploy `latest`.
5. **Deploy có health check + auto rollback** — deploy.sh pull → stop → run → curl /health → fail thì khôi phục previous.
6. **Prod approval gate** — `environment: production` với required reviewers.
7. **OIDC** — không secret dài hạn cho cloud auth.

Đi qua checklist 1→7. Thiếu cái nào sửa cái đó.

## ✅ Check — bạn đã sẵn sàng?

- [ ] Giải thích được khác biệt CI vs CD (Delivery vs Deployment).
- [ ] Viết được reusable workflow với `on: workflow_call`.
- [ ] Dùng được matrix build cho test cross version/OS.
- [ ] Config được OIDC cho AWS/GCP (ít nhất hiểu concept).
- [ ] Biết 3 loại Docker cache: actions/cache, GHA cache, registry cache.
- [ ] Thêm được Trivy scan vào pipeline, biết `ignore-unfixed` khi nào.
- [ ] Sign image bằng cosign keyless + verify.
- [ ] Phân biệt 4 chiến lược deploy (rolling, blue/green, canary, feature flag).
- [ ] Hiểu tag strategy: không deploy `latest`, luôn có sha + semver.
- [ ] Viết được deploy script với auto-rollback khi health check fail.
- [ ] Setup required reviewers cho prod environment.

## 📚 Đọc thêm

- [GitHub Actions — Reusable workflows](https://docs.github.com/en/actions/using-workflows/reusing-workflows) — chính thức.
- [docker/build-push-action](https://github.com/docker/build-push-action) — reference đầy đủ.
- [Trivy docs](https://aquasecurity.github.io/trivy/) — scanner reference.
- [Cosign — keyless signing](https://docs.sigstore.dev/signing/quickstart/) — Sigstore quickstart.
- [OIDC AWS setup](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services) — step by step.
- [SLSA framework](https://slsa.dev/) — chuẩn supply chain security, level 1-4.
- [Google SRE Workbook — Canarying releases](https://sre.google/workbook/canarying-releases/) — canary chi tiết.
- Xem lại [Module 11 — CI pipeline](11-ci-pipeline.vi.md) cho mental model cơ bản.
- Xem lại [Module 20 — Logging & Observability](20-logging-va-observability.vi.md) cho monitoring post-deploy.
- Xem lại [Module 21 — Debug prod container](21-debug-prod-container.vi.md) cho khi deploy xong gặp sự cố.

---

**Chúc mừng!** Bạn đã hoàn thành **Phase 2 — Production topics** của docker-lab. Bây giờ bạn có:
- Hiểu biết sâu về Docker single-host và Compose.
- Mindset chẩn đoán có hệ thống.
- Observability stack biết dựng.
- Kỹ năng debug distroless container.
- Pipeline production-grade đầy đủ.

Bước tiếp theo tự nhiên là **orchestration ở quy mô cluster** — Kubernetes.

**Tiếp theo:** [Về lại README](README.vi.md) · hoặc tiếp tục với [k8s-lab](https://github.com/nguyentrongoanh/k8s-lab)
