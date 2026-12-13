# 11. CI pipeline với Docker

**Mục tiêu:** Sau module này, bạn **hiểu mental model của một pipeline CI**: build → start → wait healthy → test → **collect logs (always)** → cleanup. Bạn viết được một workflow GitHub Actions skeleton, biết vì sao **cleanup phải chạy kể cả khi test fail**, và biết **giữ exit code của test** để CI báo đúng pass/fail.

Trước đây bạn chạy test bằng tay trên laptop. CI = **máy khác chạy tự động** mỗi khi có commit. Docker giúp CI chạy **giống y hệt** local — nhờ image chung.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **CI** (Continuous Integration) | "Tích hợp liên tục" — hệ thống tự chạy build và test mỗi khi dev push code. Phổ biến: GitHub Actions, GitLab CI, Jenkins. |
| **Pipeline** | Chuỗi các bước CI chạy tuần tự (build → test → deploy). Mỗi bước gọi là **step** hoặc **job**. |
| **Runner** | Máy (thật hoặc ảo) mà CI dùng để chạy job. GitHub Actions có runner Ubuntu/macOS/Windows hosted sẵn. |
| **Exit code** | Số mà một process trả về khi kết thúc. **0 = thành công**, khác 0 = fail. CI dựa vào exit code để biết step pass hay không. |
| **Artifact** | File do CI tạo ra (test report, log, screenshot) và lưu lại để bạn tải về sau. |
| **Workflow** | File YAML định nghĩa toàn bộ pipeline trong GitHub Actions. Thường ở `.github/workflows/<name>.yml`. |
| **Trigger** | Sự kiện kích hoạt workflow (push, pull_request, schedule…). |
| **`if: always()`** | Trong GitHub Actions: điều kiện "chạy step này **dù trước đó pass hay fail**". Dùng cho cleanup + log collection. |
| **`trap`** | Trong shell: "gài bẫy" — khi script exit (bất kỳ lý do gì), chạy một lệnh dọn dẹp. Giống `try/finally` trong code. |
| **`--wait`** | Flag của `docker compose up`: chờ đến khi **tất cả service có healthcheck pass** rồi mới trở về. Khác `-d` chỉ chờ container "started". |
| **Ephemeral** | "Phù du" — tồn tại rất ngắn. Mỗi lần CI chạy, dựng mới dọn ngay. Data không giữ qua lần chạy. |
| **Fail-fast** | "Fail sớm" — nếu bất kỳ bước nào sai, dừng pipeline ngay, không chạy tiếp các bước sau (trừ cleanup). |

## 🚒 Analogy — đội cứu hoả có SOP

Trước khi vào CI cụ thể:

> [!IMPORTANT]
> **Đội cứu hoả chuyên nghiệp** có SOP (Standard Operating Procedure) cứng nhắc:
>
> 1. **Chuẩn bị** xe, trang bị.
> 2. **Xuất phát**, tới hiện trường.
> 3. **Đánh giá** tình huống (chờ chỉ huy OK).
> 4. **Hành động** (dập lửa / cứu người).
> 5. **Thu dọn** bằng chứng, báo cáo. **Luôn luôn**, kể cả khi thất bại.
> 6. **Về trạm**, bảo dưỡng xe.
>
> Bước 5 (thu dọn) là **bắt buộc** — dù dập được lửa hay không, phải thu thập chứng cứ. Nếu thất bại, chứng cứ càng quan trọng để sau này phân tích.

CI pipeline cũng vậy:

1. **Build** image (chuẩn bị).
2. **Start** stack (xuất phát).
3. **Wait healthy** (đánh giá).
4. **Chạy test** (hành động).
5. **Collect logs** (thu dọn bằng chứng — LUÔN LUÔN).
6. **Cleanup** (về trạm — `docker compose down -v`).

Nhiều pipeline **sai ở bước 5-6** — test fail thì vỡ ngay, không có log → debug vô vọng. Module này dạy đúng pattern.

## 🧭 Pipeline mental model — 6 giai đoạn

```mermaid
flowchart LR
    B[1. Build image<br/>docker compose build] --> S[2. Start stack<br/>docker compose up -d]
    S --> W[3. Wait healthy<br/>--wait]
    W --> T[4. Chạy test<br/>pytest / playwright]
    T --> L[5. Collect logs<br/>LUÔN chạy]
    L --> C[6. Cleanup<br/>docker compose down -v]

    style B fill:#d1ecf1,stroke:#0c5460,color:#000
    style S fill:#d1ecf1,stroke:#0c5460,color:#000
    style W fill:#fff3cd,stroke:#856404,color:#000
    style T fill:#d4edda,stroke:#155724,color:#000
    style L fill:#f8d7da,stroke:#721c24,color:#000
    style C fill:#f8d7da,stroke:#721c24,color:#000
```

Màu đỏ (5, 6) = **phải chạy kể cả khi 4 fail**. Màu vàng (3) = nếu không pass trong timeout → fail nhưng vẫn tiếp tục xuống 5-6.

## 🚀 Bước 1-2-3 — `docker compose up -d --build --wait`

Lệnh này gộp cả 3 bước:

```bash
docker compose up -d --build --wait --wait-timeout 120
```

**Giải thích:**
- `up` = khởi động stack.
- `-d` = detached (chạy nền).
- `--build` = build image trước nếu Dockerfile đổi (hoặc image chưa có).
- `--wait` = **chờ** đến khi tất cả service có healthcheck pass. Nếu service không có healthcheck → chờ status `started` là đủ.
- `--wait-timeout 120` = tối đa chờ 120 giây. Vượt → exit code != 0 (CI fail step này).

> [!IMPORTANT]
> `--wait` là **gamechanger** cho CI. Nếu không có nó, bạn phải tự viết `sleep 30` rồi `curl healthcheck` loop — dễ sai, dễ flaky. `--wait` dùng chính healthcheck định nghĩa trong Compose, tin cậy hơn nhiều.

**Prerequisite:** mỗi service quan trọng phải có `healthcheck` trong `docker-compose.yml`:

```yaml
services:
  backend:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/v1/utils/health-check/"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
```

**Giải thích healthcheck:**
- `test:` = lệnh chạy để kiểm tra. Exit 0 = healthy, khác 0 = unhealthy.
- `interval` = chạy test mỗi 10s.
- `timeout` = mỗi lần test tối đa 5s.
- `retries` = fail 5 lần liên tiếp mới coi là unhealthy.
- `start_period` = cho app 10s khởi động trước khi tính fail. Quan trọng — app Python thường mất 5-10s start.

Xem lại [Module 08](08-troubleshooting.vi.md) nếu cần ôn healthcheck.

## 🧪 Bước 4 — Chạy test, giữ exit code

**Lỗi phổ biến:** pipeline chạy test, rồi chạy tiếp lệnh khác → exit code của test **bị đè** bởi exit code lệnh sau. CI nghĩ pass dù test fail.

**Ví dụ sai:**
```bash
pytest tests/                      # exit code 1 (test fail)
docker compose logs > logs.txt     # exit code 0
# → shell exit code = 0 vì lệnh cuối OK → CI nghĩ pass
```

### Giải pháp 1 — shell `trap`

```bash
#!/bin/bash
set -e            # exit ngay khi lệnh nào fail (trừ trap)

cleanup() {
  echo "=== Collecting logs ==="
  docker compose logs --no-color > ci.log
  echo "=== Cleanup ==="
  docker compose down -v
}
trap cleanup EXIT     # EXIT = sự kiện script kết thúc (vì bất kỳ lý do gì)

docker compose up -d --build --wait --wait-timeout 120

pytest tests/
# nếu pytest fail, set -e sẽ exit;
# nhưng trap vẫn chạy cleanup trước khi exit
```

**Giải thích:**
- `set -e` = "exit on error" — lệnh nào fail (exit != 0) → script dừng ngay.
- `cleanup()` = function định nghĩa các bước dọn dẹp.
- `trap cleanup EXIT` = "khi script exit (vì set -e trigger, vì xong bình thường, vì Ctrl-C), chạy cleanup trước".
- Exit code cuối cùng của script = exit code của lệnh **gây ra exit** (pytest nếu test fail).

→ Logs **luôn** được collect, cleanup **luôn** chạy, exit code pytest được **bảo toàn**.

### Giải pháp 2 — GitHub Actions `if: always()`

Trong YAML, dùng `if: always()`:

```yaml
- name: Run tests
  run: pytest tests/

- name: Collect logs
  if: always()                      # chạy dù step trước pass hay fail
  run: docker compose logs --no-color > ci.log

- name: Upload logs
  if: always()
  uses: actions/upload-artifact@v4
  with:
    name: compose-logs
    path: ci.log

- name: Cleanup
  if: always()
  run: docker compose down -v
```

**Giải thích:**
- `if: always()` = step này chạy **kể cả** step trước đó fail.
- `uses: actions/upload-artifact@v4` = upload file lên GitHub, sau đó có thể download.
- Thứ tự quan trọng: **upload trước, down sau**. Nếu `down` chạy trước, container biến mất, không còn log để upload.

> [!CAUTION]
> Mặc định GitHub Actions bỏ qua các step sau khi 1 step fail. **Phải có `if: always()`** cho cleanup và log collection. Nếu không, log collection bị skip → bạn mất bằng chứng duy nhất.

## 📥 Bước 5 — Collect logs trước khi cleanup

Thứ tự **cực kỳ quan trọng**:

1. Chạy test.
2. **Collect logs** (container vẫn còn).
3. **Upload artifact** (đẩy log ra khỏi runner).
4. Cleanup (`docker compose down -v`).

Nếu đảo 2-3 và 4 → container đã bị xoá → log mất → không debug được.

### Lệnh collect logs

```bash
docker compose logs --no-color > ci.log 2>&1
```

**Giải thích:**
- `logs` = xem log tất cả service.
- `--no-color` = **tắt ANSI color code** — nếu không tắt, file log đầy ký tự `\e[31m...` rác.
- `> ci.log` = ghi stdout vào file.
- `2>&1` = ghi cả stderr vào cùng file.

### Log chi tiết hơn

```bash
# Log riêng từng service
docker compose logs --no-color backend > backend.log
docker compose logs --no-color db > db.log

# Trạng thái cuối cùng của container
docker compose ps > ps.log

# Thông tin inspect (resource usage, exit code...)
docker inspect $(docker compose ps -q) > inspect.json
```

Thu thập nhiều, upload hết — khi fail, bạn ngồi debug với bằng chứng đầy đủ.

## 🧹 Bước 6 — `docker compose down -v` trong CI

Trong CI, data là **ephemeral** — không cần giữ qua lần chạy. Cho nên `down -v` (xoá cả volume) là an toàn và cần thiết.

```bash
docker compose down -v
```

**Giải thích:**
- `down` = stop và xoá container + network.
- `-v` = xoá cả **volume** (data).

> [!WARNING]
> Trên **máy local** hoặc **production**, `-v` **xoá data** → nguy hiểm. Nhưng trong **CI**, mỗi run là một runner mới, không ai giữ data → `-v` an toàn + quan trọng (nếu không xoá, runner sau có thể bị data cũ).

Thực tế CI hosted (GitHub Actions) tự xoá cả runner sau mỗi job → `down -v` chỉ cho "sạch tâm hồn" + đảm bảo nếu runner self-hosted vẫn sạch.

## 🎬 Scenario — "Script CI không giữ exit code"

Bạn viết:
```bash
#!/bin/bash
docker compose up -d --build
pytest tests/
docker compose down -v
```

Test fail. Nhưng CI báo **pass**. Vì sao?

**Chẩn đoán:**
- Không có `set -e` → shell chạy tiếp dù pytest fail.
- `docker compose down -v` ở cuối pass → exit code của script = 0 → CI "pass".

**Sửa:** thêm `set -e` + dùng `trap`:
```bash
#!/bin/bash
set -e

trap 'docker compose down -v' EXIT

docker compose up -d --build --wait
pytest tests/
```

Giờ pytest fail → `set -e` trigger exit → trap chạy `down -v` → script exit với code của pytest → CI fail đúng.

## 🧾 Workflow GitHub Actions — skeleton đầy đủ

Tạo file `.github/workflows/test.yml`:

```yaml
name: Test                            # tên workflow, hiện trên UI GitHub

on:                                    # trigger
  push:
    branches: [main]                   # mỗi push vào main
  pull_request:                        # mỗi PR
  workflow_dispatch:                   # cho phép chạy tay từ UI

jobs:
  integration:
    runs-on: ubuntu-latest             # chạy trên runner Ubuntu hosted
    timeout-minutes: 30                # tối đa 30 phút, tránh treo

    steps:
      - name: Checkout code
        uses: actions/checkout@v4      # clone repo về runner

      - name: Create .env from template
        run: |
          cp .env.example .env
          # trong CI, generate secret giả
          sed -i 's/changethis/ci-random-secret/g' .env

      - name: Start stack
        run: |
          docker compose up -d --build --wait --wait-timeout 180

      - name: Check service status
        run: docker compose ps

      - name: Run API smoke test
        run: |
          docker compose exec -T backend python - <<'PY'
          from urllib.request import urlopen
          import json
          with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
              assert r.status == 200
              assert json.load(r) is True
          print('Smoke: PASS')
          PY

      - name: Run Playwright E2E
        run: |
          docker run --rm \
            --network "container:$(docker compose ps -q backend)" \
            -v "$(pwd)/e2e:/work" \
            -w /work \
            mcr.microsoft.com/playwright:v1.64.1-noble \
            sh -c 'npm install --silent && npx playwright test'

      # ========== các step dưới đây LUÔN chạy ==========

      - name: Collect compose logs
        if: always()
        run: |
          docker compose logs --no-color > compose.log 2>&1 || true
          docker compose ps > ps.log || true

      - name: Upload logs artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: ci-logs
          path: |
            compose.log
            ps.log
            e2e/test-results/
          retention-days: 7            # giữ 7 ngày, tiết kiệm storage

      - name: Upload Playwright screenshots
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-screenshots
          path: e2e/screenshots/
          retention-days: 7

      - name: Cleanup
        if: always()
        run: docker compose down -v
```

**Đi qua từng section:**

### Header (name, on)
- `name:` = tên hiện trên tab Actions của repo.
- `on:` = khi nào trigger. `push` main, mọi PR, hoặc chạy tay.

### Job
- `runs-on: ubuntu-latest` = Ubuntu runner mới nhất (hiện là Ubuntu 24.04).
- `timeout-minutes: 30` = nếu job treo quá 30 phút, GitHub tự kill. Bảo vệ khỏi vòng lặp vô hạn.

### Checkout
- `actions/checkout@v4` = action chính thức, clone repo về runner.

### .env
- Template dùng `.env.example` (checked in) → copy thành `.env`.
- `sed` thay placeholder `changethis` bằng secret giả cho CI. Không cần real secret.

> [!TIP]
> Nếu CI cần **real secret** (vd API key production), dùng **GitHub Secrets**: Settings > Secrets > Actions. Trong YAML: `${{ secrets.MY_API_KEY }}`. Secret được mask trong log.

### Start stack
- `--wait --wait-timeout 180` = chờ healthy, timeout 180s (cho build + warmup).

### Smoke test
- Dùng pattern Module 09: `exec -T backend python - <<'PY'`.
- Exit code của smoke test được bubble lên; nếu fail, step này fail → `if: always()` steps vẫn chạy.

### E2E Playwright
- Pattern Module 10: `--network container:` + mount `e2e/` vào `/work`.

### Collect logs (`if: always()`)
- `|| true` = nếu `logs` fail (vd container đã down), không fail cả step. Chỉ log best-effort.

### Upload artifact
- `path:` nhận nhiều dòng. File + folder đều được.
- `retention-days: 7` = tránh ngốn storage GitHub (free tier có giới hạn).

### Cleanup
- `down -v` an toàn trong CI.

## 📊 Tại sao thứ tự này là chuẩn

```mermaid
flowchart TD
    T[Test] -->|pass| L1[Collect logs]
    T -->|fail| L2[Collect logs]
    L1 --> U1[Upload artifact]
    L2 --> U2[Upload artifact]
    U1 --> C1[Cleanup]
    U2 --> C2[Cleanup]
    C1 --> R1[✅ CI xanh]
    C2 --> R2[❌ CI đỏ<br/>nhưng có log]

    style T fill:#fff3cd,stroke:#856404,color:#000
    style L1 fill:#d1ecf1,stroke:#0c5460,color:#000
    style L2 fill:#d1ecf1,stroke:#0c5460,color:#000
    style U1 fill:#d1ecf1,stroke:#0c5460,color:#000
    style U2 fill:#d1ecf1,stroke:#0c5460,color:#000
    style C1 fill:#d4edda,stroke:#155724,color:#000
    style C2 fill:#d4edda,stroke:#155724,color:#000
    style R1 fill:#d4edda,stroke:#155724,color:#000
    style R2 fill:#f8d7da,stroke:#721c24,color:#000
```

Dù test pass hay fail, bạn luôn có **log + cleanup**. Khi fail, download artifact → debug offline.

## 🎬 Scenario — "Test fail, không có log, debug 2 tiếng"

Workflow sai:

```yaml
- name: Test
  run: docker compose up -d && pytest && docker compose down -v
```

Test fail. CI đỏ. Bạn muốn xem log:
- Container đã bị `down` → log không còn.
- Không có upload artifact → không gì để download.
- UI GitHub Actions chỉ cho thấy output stdout của lệnh — nhưng `docker compose up -d` chạy nền, log backend không in ra.

Bạn phải:
- Reproduce local → chạy lại từ đầu, hy vọng fail cùng kiểu (flaky test = không reproduce được).
- Ngồi đoán.

**Pattern đúng (như skeleton trên)** cứu bạn khỏi scenario này.

## 🧪 Lab chaos — "Thứ Tư, CI báo đỏ, mình lên điều tra"

**Kịch bản:** Bạn vừa thêm workflow CI cho dự án FastAPI. Chạy lần đầu — fail. Bạn phải: đọc log artifact, xác định nguyên nhân, sửa, chạy lại cho pass.

### Setup

Giả sử bạn đã có repo local với FastAPI stack (từ Module 09). Tạo thư mục workflow:

```bash
cd ~/learning/fastapi-lab
mkdir -p .github/workflows
```

Tạo `.github/workflows/test.yml`:

```yaml
name: CI Test

on:
  workflow_dispatch:
  push:
    branches: [main, 'ci/*']

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - uses: actions/checkout@v4

      - name: Setup env
        run: |
          cp .env .env.ci || cp .env.example .env
          sed -i 's/changethis/ci-secret-123/g' .env

      - name: Start stack
        run: docker compose up -d --build --wait --wait-timeout 180

      - name: Service status
        run: docker compose ps

      - name: Smoke test
        run: |
          docker compose exec -T backend python - <<'PY'
          from urllib.request import urlopen
          import json
          with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
              assert r.status == 200
              assert json.load(r) is True
          print('PASS')
          PY

      - name: Collect logs
        if: always()
        run: |
          docker compose logs --no-color > compose.log 2>&1 || true
          docker compose ps > ps.log || true

      - name: Upload logs
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: ci-logs-${{ github.run_id }}
          path: |
            compose.log
            ps.log

      - name: Cleanup
        if: always()
        run: docker compose down -v
```

### Act 1 — Commit và push, xem workflow

```bash
git checkout -b ci/add-workflow
git add .github/
git commit -m "ci: add test workflow"
git push origin ci/add-workflow
```

Mở GitHub repo → tab **Actions** → thấy workflow đang chạy.

### Act 2 — Phá có chủ ý: smoke test URL sai

Sửa `test.yml`, trong step "Smoke test":
```python
with urlopen('http://backend:8000/api/v1/utils/health-chek/', timeout=5) as r:   # typo: chek
```

Commit + push:
```bash
git add .github/workflows/test.yml
git commit -m "ci: oops introduce typo"
git push
```

Đợi CI chạy. Kỳ vọng **fail** ở step "Smoke test".

### Act 3 — Download log, chẩn đoán

Trên UI GitHub Actions:
1. Vào run đó.
2. Scroll xuống cuối → section **Artifacts** → `ci-logs-<run_id>` → **Download**.
3. Unzip → mở `compose.log`.

Kỳ vọng thấy backend ghi:
```
INFO: 127.0.0.1:... - "GET /api/v1/utils/health-chek/ HTTP/1.1" 404 Not Found
```

→ Backend ghi rõ **URL không tồn tại**. Chẩn đoán: typo URL.

> [!IMPORTANT]
> Chú ý **flow debug**: test fail trên runner CI (không có SSH được vào) → upload artifact → bạn tải về → đọc offline. Đây là lý do `if: always()` + upload logs là **sinh tử**. Không có nó, bạn mù.

### Act 4 — Sửa, chạy lại

Sửa `test.yml`, bỏ typo (`health-check/`). Commit + push:
```bash
git add .github/workflows/test.yml
git commit -m "ci: fix smoke test URL typo"
git push
```

CI chạy lại → kỳ vọng **pass**.

### Act 5 — Verify cleanup đã chạy

Trên UI, click vào run pass → expand step "Cleanup" → thấy output:
```
[+] Running 7/7
 ✔ Container ... Removed
 ✔ Volume ... Removed
 ✔ Network ... Removed
```

Cleanup chạy. Runner sạch sẽ.

### Act 6 — Phá kiểu khác: healthcheck timeout

Sửa `docker-compose.yml`, set healthcheck backend thành URL sai:
```yaml
backend:
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:8000/this-does-not-exist"]
    interval: 5s
    timeout: 3s
    retries: 3
```

Commit + push. CI sẽ fail ở step "Start stack" với `--wait-timeout 180` hết thời gian.

**Chẩn đoán từ log:**
- Download `compose.log` + `ps.log`.
- `ps.log` sẽ thấy backend `Up` nhưng status `(unhealthy)`.
- `compose.log` backend ghi log bình thường — nhưng healthcheck fail.

→ Bài học: `--wait` cứu bạn khỏi scenario "container up nhưng app die". Nếu không có `--wait`, pipeline chạy test ngay, fail với connection error — ít thông tin hơn.

**Sửa** healthcheck về URL đúng. Push. Pass.

### Act 7 — Dọn dẹp

Tạo PR, merge vào main (hoặc close). Xoá branch local:
```bash
git checkout main
git branch -D ci/add-workflow
```

**Lab xong.** Bạn đã:
- Viết workflow GitHub Actions dùng Docker.
- Trải qua test fail → tải log artifact → debug.
- Confirm cleanup chạy kể cả khi fail.
- Trải qua healthcheck timeout → thấy giá trị của `--wait`.

## ✅ Check — bạn đã sẵn sàng cho Module 12?

- [ ] Bạn vẽ được 6-step pipeline mental model không nhìn sách.
- [ ] Bạn giải thích được vì sao `collect logs` phải chạy **trước** `cleanup`.
- [ ] Bạn biết dùng `--wait` + `--wait-timeout` thay cho `sleep` thủ công.
- [ ] Bạn biết `if: always()` trong GitHub Actions và `trap` trong shell dùng để làm gì.
- [ ] Bạn biết `down -v` an toàn trong CI nhưng nguy hiểm trên local/prod.
- [ ] Bạn biết upload artifact để download log sau khi runner đã dọn.

Pass hết → chuyển sang Module 12 (capstone). Chưa pass → quay lại Act tương ứng.

## 📚 Đọc thêm

- [GitHub Actions — Expression `if: always()`](https://docs.github.com/en/actions/learn-github-actions/expressions#always) — chính thức.
- [Docker Compose — `up --wait`](https://docs.docker.com/reference/cli/docker/compose/up/) — các option đầy đủ.
- [Bash `trap` tutorial](https://www.gnu.org/software/bash/manual/html_node/Signals.html) — dùng cho cleanup robust.

---

**Tiếp theo:** [Module 12 — Capstone và Playbook](12-capstone-va-playbook.vi.md)
