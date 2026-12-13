# 10. Playwright trong container và Ephemeral environments

**Mục tiêu:** Sau module này, bạn **chạy được Playwright E2E test từ container** (không phụ thuộc trình duyệt cài trên máy), hiểu **tại sao phải pin version image** của Playwright, và biết cách dựng **nhiều stack cùng lúc** để chạy test song song không đụng nhau. Gọi chung là "ephemeral environment" — môi trường tạm thời, dựng nhanh dẹp nhanh.

Trước đây QA chạy E2E trên máy thật: cài Chrome, Firefox, Safari — mỗi máy một phiên bản → test fail lung tung. Chạy E2E trong container giải quyết: ai cũng chung một browser, chung một hệ điều hành, kể cả CI.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Playwright** | Thư viện Microsoft để viết **browser automation**. Mở Chrome/Firefox giả lập, click, gõ, chụp screenshot. Dùng cho E2E test (end-to-end). |
| **E2E test** | Test "từ đầu đến cuối" — mở trình duyệt thật, điều khiển như user thật. Khác với API test (chỉ gọi HTTP). |
| **Headless** | Trình duyệt chạy **không hiện cửa sổ**. Nhanh hơn, dùng cho CI. Ngược lại: **headed** = thấy cửa sổ. |
| **Selector** | Cách Playwright "chỉ đích" element trên trang (`"button#login"`, `"text=Đăng nhập"`). |
| **Project** (trong Compose) | Tên nhóm service. Compose dùng project name làm **prefix** cho container, network, volume. Mặc định = tên thư mục. |
| **`-p`** (trong `docker compose`) | Flag chỉ định project name. Cho phép **nhiều instance** stack chạy song song. |
| **Host port** | Port trên máy Mac. Chỉ **một** process chiếm một host port một lúc. |
| **Container port** | Port **bên trong** container. Hai container có thể dùng cùng port container vì chúng cô lập nhau. |
| **`--network container:<name>`** | Trick: container mới **dùng chung network namespace** với container đã có. Giống như "chui vào network" của container kia. |
| **Swagger UI** | Trang HTML tự sinh từ API spec, cho phép xem và test API bằng click. FastAPI mở sẵn ở `/docs`. |
| **Screenshot** (trong Playwright) | File PNG chụp lại trang web. Khi test fail, screenshot là **bằng chứng** quý giá hơn log. |
| **Pin version** | Ghi rõ **phiên bản chính xác** (vd `v1.64.1`), không dùng `latest`. Đảm bảo lần sau pull vẫn ra cùng kết quả. |

## 🏭 Analogy — thợ sửa xe mang hộp dụng cụ riêng

Trước khi vào code:

> [!IMPORTANT]
> **Trước Docker:** Mỗi thợ sửa xe dùng hộp dụng cụ riêng (cờ-lê inch khác metric, tua-vít thương hiệu khác). Khách mang xe tới, mỗi thợ sửa ra kết quả khác nhau — do dụng cụ, không phải do xe.
>
> **Có Docker (Playwright image):** Mỗi thợ mang **cùng một hộp dụng cụ tiêu chuẩn** đóng dấu nhà sản xuất. Cờ-lê, tua-vít, đồng hồ đo — tất cả cùng model, cùng calibrate. Khách mang xe tới bất kỳ thợ nào — kết quả giống hệt.

Trong Playwright, "hộp dụng cụ" là image `mcr.microsoft.com/playwright:<version>` — chứa Chromium + Firefox + WebKit **chính xác** phiên bản tương ứng, cộng với system dependencies cần thiết. Chạy test trong image này = mọi máy cùng kết quả.

## 📦 Image Playwright — pin version là bắt buộc

Microsoft publish image Playwright ở `mcr.microsoft.com/playwright`. Mỗi phiên bản Playwright có một tag image tương ứng:

```
mcr.microsoft.com/playwright:v1.64.1-noble
```

**Phân tích tag:**
- `v1.64.1` = phiên bản Playwright (match với npm package `@playwright/test@1.64.1`).
- `-noble` = tên code Ubuntu 24.04 (Noble Numbat). Trước đây có `-jammy` (22.04), `-focal` (20.04).

> [!WARNING]
> **Pitfall cực phổ biến:** Phiên bản npm package phải **khớp chính xác** với phiên bản browser trong image. Playwright npm `1.64.1` **chỉ chạy** với browser trong image `v1.64.1-*`. Nếu dùng image `v1.63.0` + npm `1.64.1` → runtime error: "Executable doesn't exist" hoặc version mismatch.

**Vì sao?** Playwright khi cài bản npm 1.64.1, nó biết đi tìm Chromium **build hash cụ thể** (ví dụ `chromium-1180`). Image `v1.63.0` chứa `chromium-1170` → Playwright không tìm thấy.

**Rule:** Luôn **pin cùng version** cho:
- `@playwright/test` trong `package.json`
- Image Playwright trong lệnh Docker / Compose

## 🌐 Trick network — browser gọi backend bằng cách nào?

Đây là phần "ảo thuật". Playwright chạy trong container riêng, backend chạy trong Compose stack. Làm sao Chromium gọi được `http://localhost:8000` của backend?

**Vấn đề:**
- Trong container Playwright, `http://localhost:8000` = loopback **của chính container Playwright** → không có app nào ở đó.
- `http://backend:8000` = cần ở trong **Compose network** của backend mới resolve được.

**Giải pháp 1 — join cùng network của Compose:**
```bash
docker run --network fastapi-lab_default ...
```
→ `fastapi-lab_default` = tên network mặc định Compose tạo cho project `fastapi-lab`. Giờ container Playwright thấy `backend` qua DNS. Nhưng tên network phụ thuộc project name, hơi dài dòng.

**Giải pháp 2 — dùng chung network namespace với container backend:**
```bash
docker run --network "container:$(docker compose ps -q backend)" ...
```

**Giải thích:**
- `$(docker compose ps -q backend)` = lấy **container ID** của service `backend`. `-q` = quiet, chỉ in ID.
- `--network container:<ID>` = container mới **dùng chung network namespace** với container `<ID>`. Nghĩa là **cùng** IP, **cùng** port, **cùng** DNS view.
- Hệ quả: trong container Playwright, `http://localhost:8000` = backend luôn, vì chúng chia sẻ loopback.
- Hệ quả 2: `http://localhost` (port 80) = proxy Traefik — cũng reachable.

> [!TIP]
> Trick này **mạnh hơn** giải pháp 1 vì:
> - Không cần nhớ tên network.
> - Playwright gọi `localhost` giống hệt khi dev chạy local → test URL không đổi giữa local và CI.
> - Works với bất kỳ project name nào.

Downside: không gọi được service khác (chỉ reachable service mà `backend` thấy, nhưng vì `backend` ở trong network Compose nên nó thấy tất cả service cùng project).

## 🎬 Scenario — "Verify Swagger UI load được"

Đây là smoke test E2E cơ bản nhất: mở `/docs` của FastAPI, chụp screenshot, kiểm tra title.

### Setup

Giả sử stack FastAPI (từ Module 09) đang chạy:
```bash
cd ~/learning/fastapi-lab
docker compose up -d
docker compose ps        # backend Up (healthy)
```

### Tạo test file

Trong thư mục mới `~/learning/pw-smoke`:

```bash
mkdir -p ~/learning/pw-smoke
cd ~/learning/pw-smoke
```

Tạo `swagger.spec.ts`:

```typescript
// swagger.spec.ts
import { test, expect } from '@playwright/test';

test('Swagger UI loads', async ({ page }) => {
  // mở trang /docs của backend
  // vì chạy chung network namespace với backend, localhost:8000 = backend
  await page.goto('http://localhost:8000/docs', { timeout: 10000 });

  // kiểm tra title trang có chữ "Swagger"
  await expect(page).toHaveTitle(/Swagger|FastAPI/);

  // chụp screenshot làm bằng chứng — luôn chụp, pass hay fail
  await page.screenshot({ path: '/work/screenshots/swagger.png', fullPage: true });
});
```

**Giải thích từng dòng:**
- `import { test, expect } from '@playwright/test'` = import Playwright test runner.
- `test('name', async ({ page }) => {...})` = định nghĩa test. `page` là tab trình duyệt tự động inject.
- `page.goto(url, {timeout})` = mở URL. Mặc định Playwright chờ load xong rồi mới tiếp. `timeout: 10000` = tối đa chờ 10s.
- `expect(page).toHaveTitle(/.../)` = assertion. Regex `/Swagger|FastAPI/` = title chứa một trong 2 chữ.
- `page.screenshot({ path, fullPage: true })` = chụp cả trang (không chỉ viewport). Lưu vào `/work/screenshots/...` — path này nằm **bên trong** container; mình sẽ mount volume để lấy ra Mac.

Tạo `package.json` tối thiểu:
```json
{
  "name": "pw-smoke",
  "version": "1.0.0",
  "devDependencies": {
    "@playwright/test": "1.64.1"
  }
}
```

> [!WARNING]
> Version `1.64.1` ở đây **phải** khớp với tag image Docker. Nếu bạn dùng image `v1.63.0-noble` → đổi thành `"1.63.0"`.

Tạo `playwright.config.ts`:
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 30000,
  use: {
    screenshot: 'only-on-failure',     // chụp auto khi fail
    video: 'retain-on-failure',         // quay video khi fail
  },
});
```

### Chạy test

```bash
mkdir -p screenshots       # thư mục để Playwright xuất ảnh ra

docker run --rm \
  --network "container:$(docker compose -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" \
  -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c 'npm install --silent && npx playwright test'
```

**Giải thích từng flag:**
- `docker run` = chạy container mới.
- `--rm` = tự xoá container sau khi chạy xong (không để rác).
- `--network "container:$(...)"` = chia sẻ network với container backend.
  - `docker compose -f ... ps -q backend` = lấy container ID của backend trong stack FastAPI.
  - `-f` = chỉ file compose (vì mình đang ở `pw-smoke`, không ở `fastapi-lab`).
- `-v "$(pwd):/work"` = **mount** thư mục hiện tại (pw-smoke) vào `/work` trong container. Nhờ đó:
  - Test file + package.json từ Mac → container đọc được.
  - Screenshot container ghi → Mac đọc được.
- `-w /work` = đặt working directory trong container là `/work`.
- `mcr.microsoft.com/playwright:v1.64.1-noble` = image Playwright.
- `sh -c '...'` = chạy shell và truyền command.
- `npm install --silent` = cài dependency (chỉ `@playwright/test`).
- `npx playwright test` = chạy Playwright.

**Output kỳ vọng:**
```
Running 1 test using 1 worker
  ✓  swagger.spec.ts:3:1 › Swagger UI loads (1.2s)

  1 passed (2s)
```

Mở `screenshots/swagger.png` trên Mac — thấy trang Swagger UI chụp thật.

> [!IMPORTANT]
> Lần đầu `npm install` mất 30-60s. Để tăng tốc trong CI, bạn có thể build image riêng từ Playwright image có sẵn `node_modules`. Chi tiết trong [Module 11](11-ci-pipeline.vi.md).

## 🎭 Nhiều stack song song — "ephemeral environments"

### Vấn đề

Bạn đang chạy test suite A (chậm, 10 phút). Đồng nghiệp QA cần test suite B ngay. Nếu cả 2 cùng dùng stack `fastapi-lab` → data đụng nhau, test fail giả.

**Giải pháp xưa:** chờ xong, hoặc tốn 1 môi trường khác hẳn.

**Giải pháp Docker:** dựng **nhiều stack song song**, mỗi stack **tên project khác** → container, network, volume **tách biệt**.

### Project name — `-p`

Mặc định project name = **tên thư mục chứa `docker-compose.yml`**. Ghi đè bằng `-p`:

```bash
docker compose -p docker-lab-a up -d
docker compose -p docker-lab-b up -d
```

→ 2 stack hoàn toàn độc lập. Container name: `docker-lab-a-backend-1`, `docker-lab-b-backend-1`. Network: `docker-lab-a_default`, `docker-lab-b_default`. Volume: `docker-lab-a_db-data`, `docker-lab-b_db-data`.

### Nhưng… host port vẫn phải khác!

Container port tách biệt, **host port thì không**.

Nếu `docker-compose.yml` có:
```yaml
proxy:
  ports:
    - "80:80"
```

→ Cả 2 stack đều muốn chiếm port 80 của Mac → stack thứ hai fail với lỗi `bind: address already in use`.

**Giải pháp:** dùng env var cho host port:
```yaml
proxy:
  ports:
    - "${PORT:-80}:80"       # default 80, override được
```

Rồi:
```bash
PORT=8181 docker compose -p docker-lab-a up -d
PORT=8182 docker compose -p docker-lab-b up -d
```

→ Stack A ở `http://localhost:8181`, Stack B ở `http://localhost:8182`.

> [!NOTE]
> Template `full-stack-fastapi-template` thường để `${DOMAIN}` + proxy routing theo subdomain. Cách đó hay hơn nhưng phức tạp hơn. Dùng host port riêng là cách đơn giản nhất để demo.

### Xem project nào đang chạy

```bash
docker compose ls
```

Output mẫu:
```
NAME               STATUS         CONFIG FILES
docker-lab-a       running(5)     /Users/.../docker-compose.yml
docker-lab-b       running(5)     /Users/.../docker-compose.yml
```

→ Cả 2 project đang chạy, 5 service mỗi project.

Dọn **chỉ một** project:
```bash
docker compose -p docker-lab-a down -v        # chỉ xoá project A
```

> [!CAUTION]
> `docker compose down` **không** chỉ định project → dùng project name mặc định (thường là tên thư mục). Nếu bạn chạy stack qua `-p docker-lab-a` và quên `-p` khi dọn → bạn **không dọn được** cái bạn vừa start. Luôn giữ `-p` đồng bộ.

```mermaid
flowchart TB
    subgraph A["Project: docker-lab-a (host port 8181)"]
        BA[backend A]
        DA[(db A)]
        PA[proxy A]
    end
    subgraph B["Project: docker-lab-b (host port 8182)"]
        BB[backend B]
        DB[(db B)]
        PB[proxy B]
    end
    M1[Mac :8181] -->|HTTP| PA
    M2[Mac :8182] -->|HTTP| PB

    style A fill:#d1ecf1,stroke:#0c5460,color:#000
    style B fill:#fff3cd,stroke:#856404,color:#000
    style M1 fill:#d4edda,stroke:#155724,color:#000
    style M2 fill:#d4edda,stroke:#155724,color:#000
```

Hai project **hoàn toàn tách biệt** — data, network, container không đụng nhau.

## 🎬 Scenario — "Chạy 2 suite test song song"

Suite A test chức năng **đăng ký**. Suite B test chức năng **đăng nhập**. Mỗi suite tạo nhiều user test → nếu chung DB, dễ đụng nhau.

```bash
# Terminal 1 — stack A cho suite A
cd ~/learning/fastapi-lab
PORT=8181 docker compose -p lab-signup up -d
# ... chạy test suite A ...

# Terminal 2 — stack B cho suite B
cd ~/learning/fastapi-lab
PORT=8182 docker compose -p lab-login up -d
# ... chạy test suite B ...

# Kiểm tra cả 2 đang chạy
docker compose ls

# Dọn sau khi xong
docker compose -p lab-signup down -v
docker compose -p lab-login down -v
```

Mỗi suite có DB riêng, user riêng, hoàn toàn không ảnh hưởng nhau.

## 🧪 Lab chaos — "Thứ Ba chiều, hai bug song song"

**Kịch bản:** PM báo 2 bug cần verify gấp:
- **Bug 1:** Swagger UI báo sai tiêu đề trên staging.
- **Bug 2:** Form đăng ký không nhận ký tự đặc biệt.

Bạn cần dựng 2 môi trường song song: một để verify bug 1 (dùng stack production-like), một để verify bug 2 (stack có patch dev team đang thử).

### Setup

```bash
cd ~/learning
mkdir -p pw-chaos && cd pw-chaos
```

Tạo `swagger.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';

test('Swagger UI title đúng', async ({ page }) => {
  const url = process.env.BASE_URL || 'http://localhost:8000';
  await page.goto(`${url}/docs`, { timeout: 15000 });
  await expect(page).toHaveTitle(/Swagger UI/);
  await page.screenshot({ path: '/work/screenshots/swagger.png', fullPage: true });
});
```

Tạo `package.json`:
```json
{
  "name": "pw-chaos",
  "devDependencies": { "@playwright/test": "1.64.1" }
}
```

Tạo `playwright.config.ts`:
```typescript
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  timeout: 30000,
  use: { screenshot: 'only-on-failure' },
});
```

### Act 1 — Dựng stack A, chạy test

```bash
cd ~/learning/fastapi-lab
PORT=8181 docker compose -p lab-a up -d
docker compose -p lab-a ps       # chờ backend Up (healthy)

cd ~/learning/pw-chaos
mkdir -p screenshots

docker run --rm \
  --network "container:$(docker compose -p lab-a -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" \
  -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c 'npm install --silent && npx playwright test'
```

Kỳ vọng:
```
  ✓  swagger.spec.ts:3:1 › Swagger UI title đúng (1s)
  1 passed
```

Mở `screenshots/swagger.png` — nhưng… trống? Vì `screenshot: 'only-on-failure'` + test pass → không có screenshot. Đổi config nếu muốn chụp luôn:

```typescript
use: { screenshot: 'on' },     // chụp mọi test
```

### Act 2 — Phá có chủ ý: đổi URL sai

Sửa `swagger.spec.ts`:
```typescript
await page.goto(`${url}/d0cs`, { timeout: 15000 });    // typo: /d0cs thay vì /docs
```

Chạy lại test:
```bash
docker run --rm \
  --network "container:$(docker compose -p lab-a -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" \
  -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c 'npx playwright test'
```

Kỳ vọng:
```
  ✘  swagger.spec.ts:3:1 › Swagger UI title đúng (3s)
     Error: expect(page).toHaveTitle(...) ... FastAPI/Error 404
  1 failed
```

Mở `screenshots/` — Playwright **tự chụp** vì `only-on-failure`. Xem ảnh = trang 404 → chẩn đoán là URL sai.

**Sửa:** đổi lại `/docs`. Chạy lại → pass.

### Act 3 — Dựng stack B song song

Mở Terminal mới (giữ stack A chạy):
```bash
cd ~/learning/fastapi-lab
PORT=8182 docker compose -p lab-b up -d
docker compose ls
```

Kỳ vọng thấy cả `lab-a` và `lab-b` đang chạy.

### Act 4 — Chạy test cùng lúc trên 2 stack

```bash
# Terminal 1 — test trên stack A
cd ~/learning/pw-chaos
docker run --rm --name pw-a \
  --network "container:$(docker compose -p lab-a -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c 'npx playwright test'

# Terminal 2 (song song) — test trên stack B
cd ~/learning/pw-chaos
docker run --rm --name pw-b \
  --network "container:$(docker compose -p lab-b -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble \
  sh -c 'npx playwright test'
```

> [!WARNING]
> Hai lệnh cùng mount `/work`. Nếu cả 2 cùng ghi vào `screenshots/swagger.png` → đè nhau. Trong CI nên tách thư mục screenshot theo project. Ở lab nhỏ, chạy tuần tự là OK.

### Act 5 — Verify tách biệt

Vào Adminer (nếu stack expose) hoặc dùng `psql`:
```bash
# DB của stack A — có user nào?
docker compose -p lab-a exec db psql -U postgres -d app -c 'SELECT COUNT(*) FROM "user";'

# DB của stack B — có user nào?
docker compose -p lab-b exec db psql -U postgres -d app -c 'SELECT COUNT(*) FROM "user";'
```

Hai số đếm khác nhau = hai DB riêng biệt → confirmed.

### Act 6 — Pitfall: quên pin version

Thử đổi image thành phiên bản khác npm:
```bash
docker run --rm \
  --network "container:$(docker compose -p lab-a -f ~/learning/fastapi-lab/docker-compose.yml ps -q backend)" \
  -v "$(pwd):/work" -w /work \
  mcr.microsoft.com/playwright:v1.50.0-noble \
  sh -c 'npx playwright test'
```

Kỳ vọng lỗi kiểu:
```
Error: Executable doesn't exist at /ms-playwright/chromium-XXXX/chrome-linux/chrome
```

→ npm package `1.64.1` (từ `package.json`) không tương thích browser trong image `1.50.0`. **Đây là bài học "pin version"** — luôn đồng bộ.

### Act 7 — Dọn dẹp

```bash
docker compose -p lab-a down -v
docker compose -p lab-b down -v
docker compose ls          # trống
```

**Lab xong.** Bạn đã:
- Chạy Playwright E2E từ container, dùng trick `--network container:`.
- Verify trang Swagger UI bằng screenshot.
- Fail có chủ ý để confirm test "thật".
- Dựng 2 stack song song với project name khác.
- Trải qua version mismatch để nhớ rule pin version.

## ✅ Check — bạn đã sẵn sàng cho Module 11?

- [ ] Bạn giải thích được vì sao chạy Playwright trong container ổn định hơn chạy local.
- [ ] Bạn biết dùng `--network "container:$(docker compose ps -q backend)"` và giải thích được nó làm gì.
- [ ] Bạn biết vì sao phải pin version (npm package + image).
- [ ] Bạn biết chạy 2 stack song song bằng `-p projectname` + host port khác nhau.
- [ ] Bạn biết `docker compose ls` để xem project nào đang chạy.
- [ ] Bạn biết screenshot `only-on-failure` là bạn đồng hành của QA — luôn bật.

Pass hết → chuyển sang Module 11. Chưa pass → quay lại Act tương ứng.

## 📚 Đọc thêm

- [Playwright Docker image docs](https://playwright.dev/docs/docker) — chính thức.
- [Playwright screenshot options](https://playwright.dev/docs/screenshots) — chi tiết các option chụp.
- [Docker Compose — multiple projects](https://docs.docker.com/compose/intro/features-uses/) — scale với project name.

---

**Tiếp theo:** [Module 11 — CI pipeline với Docker](11-ci-pipeline.vi.md)
