# 12. Capstone và Playbook cá nhân

**Mục tiêu:** Đây là **bài thi cuối khoá** — không có hướng dẫn chi tiết. Bạn nhận một stack **đã bị phá** (2 lỗi chồng lên nhau), dùng toàn bộ bộ công cụ học được để tìm ra, sửa, và **viết incident report**. Cuối module bạn tự xây **playbook debug cá nhân** để dùng đi làm.

Nếu 11 module trước là **học lái xe trong sân tập**, module này là **đi đường thật buổi tối trời mưa**.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Capstone** | Bài tập tổng hợp cuối khoá, dùng mọi thứ đã học. |
| **Incident** | Sự cố — hệ thống hoạt động sai so với mong đợi. Mỗi incident thường cần một **report** để team học từ đó. |
| **Timeline** | Trình tự thời gian sự kiện: "14:03 phát hiện, 14:05 bắt đầu điều tra…". Quan trọng cho report. |
| **Root cause** | Nguyên nhân **gốc rễ**. Khác **symptom** (triệu chứng). VD: symptom "web 500", root cause "database password sai". |
| **Prevention** | Biện pháp **ngăn tái diễn**. Phần quan trọng nhất của report — không có thì lần sau lại đúng bug đó. |
| **Playbook** | Sổ tay gồm các bước làm theo khi gặp tình huống cụ thể. QA có playbook = debug nhanh gấp 3 lần. |
| **Compounded failure** | 2+ lỗi chồng lên nhau. Khó debug vì sửa 1 vẫn fail → tưởng chưa đúng, thực ra có lỗi thứ 2 che. |
| **Blast radius** | "Bán kính ảnh hưởng" — bao nhiêu user bị ảnh hưởng, service nào gãy, tiền mất bao nhiêu. |
| **MTTR** (Mean Time To Recover) | Thời gian trung bình từ lúc phát hiện đến lúc fix. Metric KPI của team ops. |
| **Postmortem** | Buổi review sau incident — team ngồi lại phân tích, học bài học. Dựa trên report. |

## 🗺 Flow của một incident

```mermaid
flowchart TD
    A[User complaint / alert] --> B[Observe<br/>docker compose ps + logs]
    B --> C{Hypothesize<br/>Nghi ngờ root cause?}
    C -->|Service down| D[Check logs, restart]
    C -->|Env/config| E[docker compose config]
    C -->|DB/data| F[exec psql, query]
    C -->|Network| G[exec ping/curl giữa service]
    D --> H[Verify end-to-end]
    E --> H
    F --> H
    G --> H
    H -->|Vẫn fail| C
    H -->|Pass| I[Document<br/>Incident report]
    I --> J[Prevention actions]

    style A fill:#f8d7da,stroke:#721c24,color:#000
    style C fill:#fff3cd,stroke:#856404,color:#000
    style H fill:#d1ecf1,stroke:#0c5460,color:#000
    style I fill:#d4edda,stroke:#155724,color:#000
    style J fill:#d4edda,stroke:#155724,color:#000
```

## 📖 Analogy — bác sĩ ca trực đêm

> [!IMPORTANT]
> **Bệnh nhân vào ER lúc 2 giờ sáng.** Triệu chứng: sốt cao, đau bụng, chóng mặt. Bác sĩ trực không biết trước bệnh gì.
>
> Bác sĩ **không được đoán bừa**. Phải:
> 1. **Observe** — thăm khám, đo nhiệt, đo huyết áp (= `docker ps`, `docker logs`, `docker inspect`).
> 2. **Hypothesize** — nghi ngờ A, B, C (= "chắc là DB chết" hay "network vấn đề").
> 3. **Test** — làm xét nghiệm (= `docker compose exec` chạy query, curl endpoint).
> 4. **Treat** — chữa dựa trên bằng chứng (= restart service, sửa env, chạy migration).
> 5. **Document** — ghi hồ sơ bệnh án (= incident report).
>
> Sáng mai, bác sĩ khác đọc hồ sơ, hiểu ngay chuyện đêm qua. Không có hồ sơ = tri thức mất, lần sau cả khoa lặp lại.

Capstone này bạn đóng vai bác sĩ.

## 🏥 Capstone — Voting App "bệnh nhân"

Mình dùng **Example Voting App** của Docker (bạn đã gặp ở Module 07). Stack 5 service:
- `vote` — frontend Python Flask (cho user bầu).
- `redis` — queue tạm.
- `worker` — .NET app, lấy phiếu từ redis, ghi vào DB.
- `db` — PostgreSQL.
- `result` — frontend Node.js (hiển thị kết quả).

### Setup

Nếu chưa clone (hoặc muốn làm sạch):

```bash
cd ~/learning
rm -rf example-voting-app       # xoá nếu có cũ
git clone https://github.com/dockersamples/example-voting-app.git
cd example-voting-app
```

Dựng stack:
```bash
docker compose up -d --build
docker compose ps
```

Kỳ vọng thấy 6 service (5 service trên + có thể thêm `seed` hoặc tương tự) đều `Up`.

Mở 2 tab trình duyệt:
- `http://localhost:8080` = vote (Cats / Dogs).
- `http://localhost:8081` = result (biểu đồ cập nhật).

Bấm vote vài lần → chờ 1-2 giây → result cập nhật. Stack hoạt động.

### Phá stack (bạn tự tay làm, biết đáp án trước) — không nhìn phần "chẩn đoán"

Mình sẽ **chủ động** chèn 2 lỗi, rồi giả vờ không biết chúng. Mục tiêu: luyện dò.

```bash
# Lỗi 1: stop worker
docker compose stop worker

# Lỗi 2: đổi env vote app thành redis host sai
# (mình sẽ sửa compose file)
```

Mở `compose.yml` (hoặc `docker-compose.yml`). Tìm service `vote`, section `environment` (có thể chưa có — thêm vào):

```yaml
services:
  vote:
    # ... phần có sẵn ...
    environment:
      REDIS_HOST: rediss          # ← sai: thêm 1 chữ 's', phải là 'redis'
```

> [!NOTE]
> Nếu service `vote` đã có `REDIS_HOST` ở env, đổi nó. Nếu chưa, thêm vào. Mỗi phiên bản repo hơi khác — mục tiêu là **vote app gọi sai hostname**.

Apply thay đổi:
```bash
docker compose up -d vote        # restart chỉ service vote với config mới
```

Giờ bạn có 2 lỗi chồng:
1. Vote app không gửi được phiếu lên redis (hostname sai).
2. Dù có gửi được, worker cũng không chạy để chuyển vào DB.

### Act 1 — Điều tra ban đầu (bạn, không nhìn hint)

**Mô phỏng:** 10:00 sáng, user complaint "vote bấm không thấy kết quả cập nhật".

Bạn vào. Mở `http://localhost:8080` → bấm vote. Mở `http://localhost:8081` → biểu đồ không thay đổi.

**Dùng công cụ Module 02-08 để điều tra. Dừng đọc, thử trước. Hint dưới.**

Suggested flow:

```bash
# 1. Service nào còn chạy?
docker compose ps
# → vote: Up, redis: Up, worker: Exited, db: Up, result: Up
# PHÁT HIỆN 1: worker EXITED

# 2. Tại sao worker exited?
docker compose logs --tail=50 worker
# → có thể thấy stop message (vì mình stop nó) hoặc log cũ
# → không có lỗi crash — do mình stop

# 3. Thử restart worker
docker compose start worker
docker compose ps
# → worker giờ Up

# 4. Vote lại. Result cập nhật? Thử.
# → VẪN KHÔNG CẬP NHẬT
# → có lỗi thứ 2 — đây là "compounded failure"

# 5. Xem log vote app
docker compose logs --tail=30 vote
# → có thể thấy: "redis.exceptions.ConnectionError: Error -2 connecting to rediss:6379. Name or service not known"
# PHÁT HIỆN 2: vote không connect được redis

# 6. Vì sao? Tên host: rediss (sai!)
docker compose config | grep -A 10 "vote:"
# → thấy REDIS_HOST: rediss

# 7. Sửa compose, đổi lại redis
# 8. Apply
docker compose up -d vote

# 9. Verify
# → vote bấm → result cập nhật trong 1-2 giây → PASS
```

> [!TIP]
> **Bài học về compounded failure:** Sửa lỗi 1 xong, **phải verify end-to-end** trước khi kết luận "xong rồi". Rất dễ "tưởng xong" vì logs sạch, nhưng user vẫn gặp lỗi do lỗi 2 che bên dưới.

**🎬 Scenario — "Sửa 1 lỗi tưởng xong, user vẫn complaint"**

Bạn thấy worker exited → start lại → `docker compose ps` thấy tất cả Up → báo team "fixed". 10 phút sau user complain tiếp. Vì sao?

→ **Compounded failure**. Sửa 1 lớp không đủ. Phải **verify end-to-end** (bấm vote → thấy result cập nhật) **trước khi** tuyên bố xong. Bài học: log sạch + service Up ≠ app đúng. Luôn test full user journey.

### Act 2 — Verify fix bằng evidence, không bằng cảm giác

Đừng tin "chắc xong rồi". Phải có bằng chứng:

```bash
# 1. Trạng thái service
docker compose ps
# → tất cả Up (healthy nếu có healthcheck)

# 2. Log sạch
docker compose logs --tail=20 vote worker
# → không còn error

# 3. Vote 1 lần, kiểm tra data vào redis
docker compose exec redis redis-cli LRANGE votes 0 -1
# → thấy phiếu trong queue (nếu chưa worker process)
# → hoặc trống nếu worker đã process xong

# 4. Query DB trực tiếp
docker compose exec -T db psql -U postgres -d postgres -c 'SELECT * FROM votes;'
# → thấy row phiếu vừa vote

# 5. Mở 2 tab trình duyệt, vote + thấy update
# → confirmed
```

Giờ bạn **có bằng chứng**, không đoán.

### Act 3 — Viết incident report

Trong khi còn nhớ chi tiết, viết report **ngay**. Sau 1 giờ sẽ quên tiểu tiết.

**🎬 Scenario — "Viết report ngay trong lúc còn nhớ"**

Fix xong lúc 10:17. Bạn nghĩ "để chiều viết report, giờ đi ăn trưa". Chiều 15:00 ngồi lại — chỉ nhớ "có lỗi gì đó với redis". Timeline mơ hồ, lệnh đã gõ không nhớ hết, không viết được prevention cụ thể.

→ **Quy tắc:** fix xong, mở Notes **ngay**, dán lệnh đã gõ (Terminal `history | tail -30` giúp), ghi timeline sơ bộ. Chi tiết trau chuốt sau được, nhưng **bằng chứng sơ cấp phải thu ngay**. Giống bác sĩ ghi hồ sơ bệnh án ngay sau ca mổ, không để tuần sau viết.

## 📄 Template Incident Report

Copy template này vào file `.md`, điền vào:

```markdown
# Incident Report — [Tên ngắn gọn, vd "Vote app không cập nhật result — 2025-12-13"]

## Tóm tắt (TL;DR)

[1-2 câu. VD: "Hôm nay 10:00, phát hiện vote app không gửi phiếu tới redis vì
hostname sai (`rediss` thay `redis`), đồng thời worker bị stop. Sửa trong 20 phút."]

## Impact (Blast radius)

- Users ảnh hưởng: [số lượng / % / all]
- Service gãy: [vote, worker]
- Thời gian down: [từ … đến …] = [bao lâu]
- Tiền / dữ liệu mất: [có/không, bao nhiêu]
- Phát hiện bởi: [user complaint / monitoring / QA dò]

## Timeline

| Thời gian | Sự kiện |
| --- | --- |
| 10:00 | User complaint vote không update result |
| 10:02 | QA vào điều tra, `docker compose ps` → worker Exited |
| 10:04 | Start worker, verify, vẫn không update |
| 10:08 | Check log vote → thấy connection error tới `rediss` |
| 10:10 | Grep config → tìm ra `REDIS_HOST: rediss` (typo) |
| 10:15 | Sửa compose.yml, `docker compose up -d vote` |
| 10:17 | Verify end-to-end — pass |
| 10:20 | Viết report |

## Root cause

[Nguyên nhân gốc, không symptom. Format: "Vì X, nên Y, nên user thấy Z"]

VD:
- **Primary:** Config env `REDIS_HOST` bị typo `rediss` (thừa chữ s) trong commit
  `abc123` — vote app không resolve được hostname → không gửi được phiếu.
- **Secondary:** Worker bị stop (có thể do nhân viên khác test — chưa xác nhận).
  Che lỗi primary vì nếu worker chạy, data vẫn kẹt ở redis.
- **Compounded:** Cả 2 cùng lúc → debug khó hơn. Mỗi bug độc lập đã khó phát hiện.

## Detection

Làm thế nào phát hiện, có phải đã có monitoring không?
- Phát hiện bằng user complaint — **không có alerting** cho vote → worker silence.
- Nếu có Prometheus alert "worker queue length > N trong > 5 phút" → phát hiện sớm 10 phút.

## Fix (what we did)

1. `docker compose start worker` → worker chạy lại.
2. Sửa `REDIS_HOST: rediss` → `REDIS_HOST: redis` trong compose.yml.
3. `docker compose up -d vote` để apply.
4. Verify bằng vote + check DB.

## Prevention (quan trọng nhất)

- [ ] **Add healthcheck cho worker** trong compose.yml — nếu chết thì thấy ngay.
- [ ] **Add healthcheck cho vote** gọi `GET /` + check redis reachable.
- [ ] **Add linting cho compose.yml** — vd dùng `yamllint` + regex catch
      hostname sai (biết trước hostname cho phép: redis, db, worker…).
- [ ] **Add smoke test CI** — bấm vote tự động + check result update trong 5s.
- [ ] **Alert khi worker queue > 100 trong > 2 phút**.
- [ ] **Update runbook** — thêm lesson "nếu result không cập nhật, check 3 thứ:
      worker status, vote env REDIS_HOST, redis reachable".

## Lessons learned

1. **Compounded failure cần verify end-to-end** sau mỗi fix, không stop ở "log sạch".
2. **Config typo không bị compiler catch** → cần runtime validation (vd app ping redis
   lúc startup, exit nếu fail).
3. **Monitoring queue length** phát hiện nhiều loại bug im lặng hơn CPU/RAM.

## Follow-up actions

| Action | Owner | Due |
| --- | --- | --- |
| Add worker healthcheck | DevOps | 2025-12-20 |
| Add vote smoke test | QA (tôi) | 2025-12-18 |
| Add alerting on queue length | SRE | 2026-01-05 |

## Appendix — bằng chứng

- `docker compose ps` output: [paste]
- `docker compose logs vote` snippet: [paste chỗ error]
- Git commit đưa bug vào: `abc123` (link PR nếu có)
```

> [!IMPORTANT]
> Template này không phải để làm đẹp. **Prevention + follow-up actions** là cái khiến report có giá trị. Nếu bỏ 2 section đó, bạn vừa làm một ca cấp cứu không có bài học — lần sau lại y hệt.

## 🧪 Playbook cá nhân — 10 bước debug (soạn cho bản thân)

Mỗi QA giỏi đều có playbook cá nhân. Đây là template — bạn **sửa** cho hợp bạn.

### Playbook debug Docker stack — khi "có vấn đề"

**Bước 1: Dừng, hít thở, mở Notes app ghi thời gian bắt đầu.**
> Giúp viết timeline sau này, và tránh "panic click" thêm hư thứ khác.

**Bước 2: Reproduce lỗi — chính xác bước làm để thấy lỗi.**
> Nếu không reproduce được = flaky → ghi lại thời điểm, điều kiện. Có thể do data state.

**Bước 3: `docker compose ps` — service nào đang chạy, trạng thái gì.**
> Phân biệt `Up` (chạy) vs `Up (healthy)` (chạy + healthcheck pass) vs `Restarting` vs `Exited`.

**Bước 4: Nếu có service không `Up` — `docker compose logs --tail=100 <service>`.**
> Nhìn 20 dòng cuối trước khi crash. Thường có stack trace hoặc error message.

**Bước 5: Nếu mọi service `Up` nhưng app sai — xem log của service liên quan.**
> Vote app sai → log `vote` + `redis`. Result sai → log `result` + `db`. Follow dependency map.

**Bước 6: Verify env với `docker compose config`.**
> Env bị thiếu? Hostname sai (vd `rediss` không `redis`)? Compose config in ra giá trị thật đã substitute.

**Bước 7: Nếu nghi DB/data — `docker compose exec <db-service> psql ...`.**
> Query trực tiếp DB xem data có / không, bảng có / không. Alembic lag là lỗi phổ biến.

**Bước 8: Nếu nghi network — `docker compose exec <service> ping <other-service>`.**
> Kiểm tra DNS + reachability giữa container. Image slim có khi không có `ping`, dùng `getent hosts` hoặc `python -c 'import socket; print(socket.gethostbyname("redis"))'`.

**Bước 9: Khi tìm ra root cause — **verify end-to-end** sau fix.**
> Compounded failure luôn ẩn phía dưới. Log sạch ≠ app đúng.

**Bước 10: Viết report trong khi còn nhớ.**
> Dùng template Incident Report ở trên. Lưu vào `incidents/YYYY-MM-DD-<slug>.md` của team.

> [!TIP]
> In playbook này ra giấy / gắn sticky note. Khi "sập prod lúc 4 giờ chiều thứ Sáu", não bạn **không nhớ** được 10 bước. Phải đọc từ giấy.

## ⚠️ Common gotcha reminders — cheat sheet trong đầu

Tổng kết các cạm bẫy từ 11 module trước, QA hay quên:

### 1. Running ≠ Healthy

`docker compose ps` thấy `Up` **không** đồng nghĩa app sẵn sàng nhận request. App có thể đang khởi động, đang restart liên tục, hoặc crash loop. Luôn check `Up (healthy)` nếu service có healthcheck. (Module 08.)

### 2. Mac `localhost` ≠ container `localhost`

Trong container, `localhost` = **chính container đó**, không phải Mac. Để gọi service khác, dùng **tên service** (`http://backend:8000`). Để gọi Mac từ container, dùng `host.docker.internal` (OrbStack hỗ trợ). (Module 06.)

### 3. `down` vs `down -v`

- `docker compose down` = xoá container + network, **giữ volume** (data an toàn).
- `docker compose down -v` = xoá luôn **volume** = **mất data**.

Trong CI an toàn, trên local/prod → **đọc kỹ trước khi gõ `-v`**.

### 4. `restart: always` che bug

Service có `restart: always` → container chết → Docker tự restart → `ps` thấy `Up` → tưởng ổn. Thực ra crash loop. Luôn check log + `docker inspect <container>` xem `RestartCount`. (Module 08.)

### 5. `.env` có thể bị `.env.local` override

Compose đọc `.env`. Nhưng nếu bạn có `.env.local` hoặc shell env export (`export FOO=bar`), **shell env thắng**. Luôn `docker compose config | grep FOO` xem value thật.

### 6. Image `latest` thay đổi âm thầm

`postgres:latest` hôm nay có thể là PG 17, tuần sau là PG 18 → migration nhảy ngược. **Luôn pin version** trong Compose (`postgres:16.4`). (Module 03.)

### 7. Volume mount đè file image

Nếu bạn mount `-v $(pwd):/app`, nội dung thư mục Mac **đè** lên `/app` trong image. Nếu Dockerfile copy `node_modules` vào `/app/node_modules`, mount có thể làm biến mất `node_modules` (nếu Mac không có). Giải pháp: anonymous volume cho `/app/node_modules`. (Module 05.)

### 8. `exec -T` khác `exec`

Có `-T` = không cấp TTY, dùng cho pipe/CI. Thiếu `-T` trong CI → script treo hoặc lỗi "input device is not a TTY".

## 🧹 `docker system df` — kiểm tra dung lượng

Sau 30 ngày học, máy bạn tích tụ nhiều image / volume cũ. Check:

```bash
docker system df
```

Output mẫu:
```
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          42        12        18.4GB    12.1GB (65%)
Containers      15        5         1.2GB     900MB (75%)
Local Volumes   28        10        3.1GB     2.0GB (64%)
Build Cache     200       0         4.5GB     4.5GB (100%)
```

**Giải thích cột:**
- `TOTAL` = số item có.
- `ACTIVE` = đang được dùng.
- `SIZE` = dung lượng chiếm.
- `RECLAIMABLE` = có thể xoá được bao nhiêu.

Dọn:
```bash
docker system prune                # xoá container stopped + network không dùng + build cache
docker system prune -a             # thêm -a = xoá cả image không dùng
docker system prune -a --volumes   # thêm --volumes = xoá cả volume không gắn container nào
```

> [!WARNING]
> `--volumes` **destructive**. Trong lab OK vì data là demo; trên máy work, review `docker volume ls` trước.

## 🎓 Graduation — xong khoá rồi, giờ làm gì?

Chúc mừng. 12 module + cheat sheet là **nền tảng Docker cho QA**. Giờ bạn có thể:

- Dựng stack test tại công ty mà không phải chờ DevOps.
- Debug lỗi "trên máy em chạy được mà" bằng bằng chứng, không đoán.
- Viết CI pipeline chạy test tự động mỗi commit.
- Viết incident report tử tế sau mỗi sự cố.

### "What next" — lộ trình học tiếp (tuỳ chọn)

#### 1. **Kubernetes (K8s)** — khi scale lên production

Docker Compose tốt cho dev & test. **Kubernetes** là lớp trên — orchestrate hàng trăm container qua nhiều máy. Phức tạp hơn nhiều, nhưng hầu hết company trung-lớn dùng K8s cho prod.

- **Bắt đầu:** [Kubernetes the Hard Way](https://github.com/kelseyhightower/kubernetes-the-hard-way) hoặc kool-aid version: [KillerCoda interactive playground](https://killercoda.com/).
- **Local K8s:** OrbStack cũng chạy được K8s local, nhẹ.

#### 2. **Production hardening** — Docker ở prod khác lab

- **Non-root user** trong Dockerfile (security).
- **Read-only filesystem** cho container (giảm blast radius khi bị hack).
- **Resource limits** (`mem_limit`, `cpus:`) — tránh 1 container ăn hết máy.
- **Logging driver** gửi log ra ELK/Datadog, không giữ trong container.
- **Secret management** — không dùng `.env`, dùng Docker Secrets / Vault / cloud KMS.

#### 3. **Security scanning** — biết image có lỗ hổng gì

- **`docker scout`** — built-in, scan image free.
- **Trivy** (Aqua Security) — open source, nhanh, chi tiết.
- **Snyk** — SaaS, tích hợp CI dễ.

Chạy mỗi commit → bạn sẽ thấy "image `python:3.11` có 47 CVE" → cập nhật base image kịp thời.

#### 4. **Performance & observability**

- **Prometheus + Grafana** — metric cho container (CPU, RAM, request rate).
- **OpenTelemetry** — distributed tracing qua nhiều service.
- **cAdvisor** — monitoring resource container built-in.

## 🧪 Lab chaos IS the capstone

Lab đã nằm ngay trong "Capstone — Voting App" ở đầu module. Bạn làm xong = pass.

Tự đánh giá:
- [ ] Bạn phát hiện cả 2 lỗi (worker stop + env typo) không nhìn hint quá 2 lần.
- [ ] Bạn dùng ≥ 5 lệnh khác nhau trong quá trình debug (`ps`, `logs`, `config`, `exec`, `inspect`...).
- [ ] Bạn verify fix bằng end-to-end, không stop ở "log sạch".
- [ ] Bạn viết incident report theo template, có cả **prevention** + **follow-up actions**.
- [ ] Bạn soạn playbook cá nhân riêng cho mình (có thể dựa trên template trên).

## ✅ Check tổng quan khoá học

- [ ] Giải thích Docker bằng analogy đời thường cho người ngoài ngành.
- [ ] Đọc hiểu `docker-compose.yml` cơ bản, biết sửa env an toàn.
- [ ] Phân biệt image vs container, volume vs bind mount, network bridge vs host.
- [ ] Debug lỗi "connection refused" giữa 2 container bằng bằng chứng.
- [ ] Viết API smoke test chạy trong Compose network.
- [ ] Chạy Playwright E2E từ container với trick `--network container:`.
- [ ] Dựng nhiều stack song song bằng project name.
- [ ] Viết GitHub Actions workflow với cleanup + collect logs.
- [ ] Debug compounded failure qua Voting App capstone.
- [ ] Viết incident report + playbook cá nhân.

Pass 8/10 trở lên → bạn đã là **Docker-literate QA**. Chúc mừng.

## 📚 Đọc thêm — resource tốt sau khoá

- [Docker official docs](https://docs.docker.com/) — tham chiếu chính thức.
- [Play with Docker](https://labs.play-with-docker.com/) — Docker sandbox free online, không cần cài.
- [Awesome Docker (GitHub)](https://github.com/veggiemonk/awesome-docker) — curated list resource.
- [SRE Book — Managing Incidents](https://sre.google/sre-book/managing-incidents/) — Google's SRE book, miễn phí online.
- [Postmortem Templates](https://github.com/dastergon/postmortem-templates) — nhiều template khác nhau cho mỗi kiểu team.

---

**Tiếp theo:** [Cheat sheet — tra cứu lệnh nhanh](cheat-sheet.vi.md)
