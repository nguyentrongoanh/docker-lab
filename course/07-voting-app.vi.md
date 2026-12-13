# 7. Voting App tour

**Mục tiêu:** Sau module này, bạn **theo dấu được một lá vote** đi qua 5 service khác nhau (Python, Redis, .NET worker, PostgreSQL, Node.js) và hiểu vì sao "vote đã gửi thành công" **không có nghĩa là** "kết quả hiện ngay lập tức". Bạn thực hành pattern debug một hệ thống nhiều service bằng log, và sẵn sàng cho module 08 (troubleshooting có phương pháp).

Đây là module thực tế **đầu tiên** bạn chạm vào một hệ thống nhiều-service đúng nghĩa. Không viết code — bạn chỉ **chạy, quan sát, nghĩ như QA**.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Queue** (hàng chờ) | "Hàng xếp" nơi đẩy việc vào, worker lấy ra xử lý dần. Giống hàng người đợi quầy ngân hàng. |
| **Worker** | Service chạy nền, lấy việc từ queue và xử lý. Không có UI, không trả lời HTTP. |
| **Redis** | Cơ sở dữ liệu nhanh trong RAM. Ở app này dùng làm queue (lưu phiếu vote tạm thời). |
| **PostgreSQL** (viết tắt: Postgres) | Cơ sở dữ liệu quan hệ bền (lưu trên đĩa). Lưu kết quả vote chính thức. |
| **Eventual consistency** (nhất quán cuối cùng) | Dữ liệu sẽ đồng bộ **sau một khoảng thời gian**, không ngay lập tức. User vote xong, UI hiện kết quả sau vài giây/vài phút. |
| **Backlog** | Đống việc chưa xử lý đang chờ trong queue. |
| **Polyglot** (đa ngôn ngữ) | Hệ thống dùng nhiều ngôn ngữ lập trình (Python + Node + .NET). Mỗi service viết bằng ngôn ngữ phù hợp nhất. |
| **Stack** | Toàn bộ các service của một app chạy cùng nhau (ở đây = 5 service Voting App). |
| **Smoke test** | Test nhanh "khói" — kiểm tra "ít nhất không cháy" chứ chưa phải test đầy đủ. Vd: trang có mở không? API có trả 200 không? |
| **docker compose exec** | Chạy một lệnh **bên trong** container đang chạy (giống SSH). |
| **docker compose logs** | Xem log của service đang chạy. |

## 📋 Voting App là gì — giới thiệu nhanh

**Voting App** (`dockersamples/example-voting-app`) là app demo chính thức của Docker. Người dùng vote giữa 2 lựa chọn (Mèo hay Chó?), kết quả hiện real-time trên trang khác.

Tại sao nó quan trọng cho QA? Vì nó **nhỏ nhưng đủ phức tạp** để dạy pattern của hệ thống thật:
- Nhiều ngôn ngữ (polyglot).
- Có queue (Redis) tách phần nhận vote khỏi phần ghi DB.
- Có **eventual consistency** — QA test "vote xong có thấy kết quả không" phải nghĩ về thời gian.
- Có đủ các chủ đề bạn đã học: container, image, volume, network.

## 🧩 5 service — mỗi service làm 1 việc

| Service | Ngôn ngữ | Cổng | Vai trò |
| --- | --- | :---: | --- |
| `vote` | Python (Flask) | 8080 (ra Mac) | UI để user bấm Mèo / Chó. Đẩy vote vào Redis. |
| `redis` | Redis | 6379 (nội bộ) | Queue tạm giữ vote. |
| `worker` | .NET | – | Service nền. Lấy vote từ Redis, ghi vào PostgreSQL. **Không có UI**. |
| `db` | PostgreSQL | 5432 (nội bộ) | Lưu kết quả vote chính thức. |
| `result` | Node.js (Express) | 8081 (ra Mac) | UI đọc từ PostgreSQL, hiện kết quả real-time. |

### Luồng dữ liệu — theo dấu một lá vote

```mermaid
flowchart LR
    U[User<br/>trình duyệt] -->|1. POST vote| V[vote<br/>Python Flask<br/>:8080]
    V -->|2. LPUSH| R[(redis<br/>queue)]
    W[worker<br/>.NET] -->|3. BRPOP| R
    W -->|4. INSERT/UPDATE| D[(db<br/>PostgreSQL)]
    RS[result<br/>Node.js<br/>:8081] -->|5. SELECT| D
    U2[User<br/>trang result] -->|6. xem| RS

    style U fill:#e2e3e5,stroke:#383d41,color:#000
    style U2 fill:#e2e3e5,stroke:#383d41,color:#000
    style V fill:#d4edda,stroke:#155724,color:#000
    style R fill:#fff3cd,stroke:#856404,color:#000
    style W fill:#d1ecf1,stroke:#0c5460,color:#000
    style D fill:#f8d7da,stroke:#721c24,color:#000
    style RS fill:#d4edda,stroke:#155724,color:#000
```

**Giải thích từng bước:**
1. User ấn **Mèo** trên trang `localhost:8080`. Trình duyệt POST data đến `vote`.
2. `vote` nhận POST, **đẩy** phiếu vào Redis bằng lệnh `LPUSH votes`. Trả lại trang cho user **ngay** — "Vote recorded!"
3. `worker` chạy vòng lặp, **lấy** vote từ Redis bằng `BRPOP votes` (chặn chờ tới khi có việc).
4. `worker` chuyển vote thành bản ghi, **ghi** vào PostgreSQL (INSERT hoặc UPDATE count).
5. `result` liên tục đọc PostgreSQL, tính % Mèo vs Chó.
6. User mở `localhost:8081` → thấy biểu đồ cập nhật qua WebSocket.

### 🧠 Điểm quan trọng — "vote OK" ≠ "DB đã có"

**🎬 Scenario — "Trang vote hiện 'Thanks' mà DB trống rỗng"**

Giả sử worker chết âm thầm (crash, config sai). User vote 50 lần suốt buổi sáng. Mỗi lần:
- Trình duyệt gửi POST đến `vote`.
- `vote` đẩy vào Redis bằng `LPUSH` → **thành công ngay**.
- `vote` trả lời "Thanks for your vote!" — user vui vẻ.
- Worker không chạy → **không bản ghi nào** vào PostgreSQL.

Chiều, QA chạy query thủ công:
```
SELECT COUNT(*) FROM votes;
-- 0
```

0 vote. Nhưng user, trang vote, API log — tất cả **báo thành công**. 50 vote nằm trong Redis chờ worker. Nếu Redis chết trước khi worker quay lại, 50 vote **mất hẳn**.

Chú ý **bước 2 và bước 4 tách rời nhau**. `vote` trả lời user ngay ở bước 2 (vote vào Redis), nhưng bản ghi chỉ **thực sự** vào PostgreSQL ở bước 4 (sau khi worker xử lý).

> [!IMPORTANT]
> **Bài học #1 cho QA:** Trong hệ thống có queue, "API trả 200 OK" **không bằng** "dữ liệu đã vào DB". Phải test **cả hai**:
> - **Smoke test**: API response có đúng không?
> - **Verification test**: sau một thời gian hợp lý, DB có thật sự có bản ghi?
>
> Nếu worker chết, API vẫn trả 200 (vì Redis vẫn nhận), nhưng bản ghi **không bao giờ** vào DB. Test chỉ gọi API rồi báo pass là **sai**.

Đây chính là **eventual consistency** — hệ thống sẽ nhất quán, nhưng **không ngay**. Mô hình này phổ biến ở Twitter, Facebook, các hệ thống lớn — chấp nhận delay đổi lấy throughput cao hơn.

**🎬 Scenario — "QA thấy số vote khác nhau giữa 2 tab trình duyệt"**

Tình huống đời thực nữa. QA mở 2 tab result (`localhost:8081`) để test. Vote 10 lần. Tab 1 hiện "Cats 10, Dogs 0". Tab 2 hiện "Cats 7, Dogs 0". **Hai tab cùng URL, cùng data source, khác số**.

Vì sao? Vì **mỗi tab result mở một WebSocket** đến container `result`, và mỗi WebSocket poll DB độc lập. Tab 1 vừa poll xong, tab 2 chưa — trong khoảng đó worker đang tiếp tục ghi. **Eventual consistency** không chỉ giữa service, mà giữa **mỗi client** nhìn vào.

QA cần biết: so sánh snapshot cùng khoảnh khắc mới đáng tin. Refresh cả 2 tab, chờ 5-10 giây, mới so.

## 🍱 Analogy — Quán cơm hộp đông khách

> [!IMPORTANT]
> **Analogy — quán cơm hộp giờ cao điểm**
>
> - `vote` = **quầy nhận order**. Khách order → nhân viên **ghi vào sổ** (Redis), trả lời "ok, lấy số 42", quay lại nhận khách tiếp.
> - `redis` = **cuốn sổ order** treo trên vách. Chỉ lưu tạm.
> - `worker` = **bếp**. Đọc order từ sổ, nấu, đẩy ra quầy giao.
> - `db` = **sổ kế toán** — danh sách order đã giao, bền lâu.
> - `result` = **màn hình điện tử** phía ngoài — hiển thị "Hôm nay đã bán X suất cơm gà, Y suất cơm sườn".
>
> Khách order **ngay lập tức** (vote 200 OK). Nhưng món lên **vài phút sau** (worker xử lý). Nếu bếp nghỉ, quầy vẫn nhận order (sổ đầy dần), nhưng không món nào ra, màn hình ngoài **không đổi**.

Giữ analogy này trong đầu khi làm lab — nó cứu bạn khi hoảng vì "vote OK mà result không đổi".

## 🧪 Lab chaos — "Demo cho khách, worker chết giữa chừng"

Bối cảnh: Bạn QA Voting App. CEO sẽ demo cho khách đầu tư trong 1 giờ. Bạn cần:
1. Dựng stack từ zero.
2. Vote vài lần, kiểm tra kết quả.
3. Mô phỏng sự cố giữa lúc demo: worker chết.
4. **Không hoảng** — chẩn đoán bằng log, phục hồi.
5. Vote xong tồn đọng được xử lý.

### Setup — clone và chạy stack

Trước hết, cài `git` nếu chưa (OrbStack cài rồi thường kèm):

```bash
git --version
# git version 2.x.x — nếu có, tiếp; nếu không, cài: brew install git
```

Clone repo chính thức:

```bash
cd ~
git clone https://github.com/dockersamples/example-voting-app.git
cd example-voting-app
ls
# docker-compose.yml  vote/  worker/  result/  seed-data/  ...
```

> [!NOTE]
> Repo này do Docker maintain, nhiều nhánh demo. Nhánh mặc định `main` đủ cho lab.

Đọc nhanh file `docker-compose.yml`:

```bash
cat docker-compose.yml | head -60
# bạn sẽ thấy 5 service: vote, redis, worker, db, result
# cộng với network front-tier/back-tier và vài volume
```

> [!TIP]
> Mở file compose trong editor (VS Code, Sublime...) để nhìn cùng lúc. Chú ý các cụm:
> - `services.vote.ports` → 8080 (hoặc 5000 tuỳ branch).
> - `services.result.ports` → 8081.
> - `services.db.volumes` → named volume `db-data`.
> - `networks: front-tier, back-tier` (chính là ví dụ ở [Module 06](06-mang-va-dns.vi.md)).

Khởi động stack:

```bash
docker compose up -d
# [+] Running 5/5
#  ✔ Container example-voting-app-redis-1   Started
#  ✔ Container example-voting-app-db-1      Started
#  ✔ Container example-voting-app-vote-1    Started
#  ✔ Container example-voting-app-worker-1  Started
#  ✔ Container example-voting-app-result-1  Started
```

Lần đầu sẽ mất 2-5 phút để pull image và build. Lần sau chạy nhanh hơn nhiều.

Kiểm tra status:

```bash
docker compose ps
# NAME                              SERVICE   STATUS         PORTS
# example-voting-app-vote-1         vote      Up 30 seconds  0.0.0.0:8080->80/tcp
# example-voting-app-redis-1        redis     Up 30 seconds  6379/tcp
# example-voting-app-worker-1       worker    Up 30 seconds
# example-voting-app-db-1           db        Up 30 seconds  5432/tcp
# example-voting-app-result-1       result    Up 30 seconds  0.0.0.0:8081->80/tcp
```

Chú ý:
- `vote` và `result` có `0.0.0.0:xxxx->80/tcp` → có **published port**, Mac truy cập được.
- `redis`, `worker`, `db` không có published port — chỉ container khác gọi được. Đúng nguyên tắc ở [Module 06](06-mang-va-dns.vi.md): dependency nội bộ không expose.

### Act 1 — Smoke test "sạch sẽ": vote và xem kết quả

Mở 2 tab trình duyệt:
- Tab 1: `http://localhost:8080` → trang vote (Cats vs Dogs).
- Tab 2: `http://localhost:8081` → trang result.

Bấm **Cats** ở tab 1. Chuyển qua tab 2 → trong vòng vài giây, kết quả hiện 100% Cats, 1 vote.

Bấm **Dogs** 3 lần. Tab 2 cập nhật → 25% Cats, 75% Dogs.

> [!TIP]
> Trang result dùng WebSocket để tự cập nhật, không cần F5. Nếu không thấy đổi, F5 tay — WebSocket đôi khi bị cache.

**Ghi lại baseline** (QA mindset — luôn có baseline trước khi phá):
- Vote delay: < 1 giây.
- Result update delay: 1-3 giây sau vote.
- Mọi service `Up` trong `docker compose ps`.

### Act 2 — "Chaos: dừng worker giữa lúc demo"

Giả sử đang demo, CEO đang vote hăng say, bạn Slack notify: *"worker container restart loop trên prod"*. Mô phỏng:

```bash
docker compose stop worker
# [+] Stopping 1/1
#  ✔ Container example-voting-app-worker-1  Stopped
```

Giờ vote thêm 5 lần ở tab 1 (đều Cats). Quan sát:
- Trang vote **vẫn trả lời "Thanks for your vote!"** — vì Redis vẫn nhận.
- Trang result **không đổi** — vẫn 25% / 75% từ trước.

**Hoảng?** Không. **Bạn đã biết trước điều này**: vote OK không bằng DB có. Worker đứng = Redis đầy dần, DB không được ghi.

> [!CAUTION]
> Nếu bạn là QA ở team không hiểu kiến trúc này, bạn có thể "test pass" app (vote trả 200 OK, trang hiện "Thanks!") mà không phát hiện **worker đang chết và không bản ghi nào vào DB**. Hậu quả: 2 giờ sau, phát hiện toàn bộ vote ngày hôm nay **không có** trong DB — chỉ còn trong Redis — rồi Redis OOM crash → **mất hết**.
>
> Đó là lý do test **luôn phải verify end-to-end** (vote → DB → result UI), không chỉ "API 200 OK".

### Act 3 — "Điều tra bằng log"

Bật log cho các service nghi vấn:

```bash
docker compose logs -f --tail=20 vote worker
```

Giải thích:
- `-f` = follow (bám theo log mới, không exit).
- `--tail=20` = chỉ in 20 dòng cuối cho mỗi service, tránh tràn terminal.
- `vote worker` = chỉ 2 service này.

Output sẽ dạng:

```
example-voting-app-vote-1 | 192.168.x.x - - [13/Dec/2026 15:30:12] "POST / HTTP/1.1" 200 -
example-voting-app-vote-1 | 192.168.x.x - - [13/Dec/2026 15:30:15] "POST / HTTP/1.1" 200 -
```

Chỉ thấy log của `vote`, **không có log của `worker`** → vì worker đã stopped. Confirm:

```bash
docker compose ps
# worker  exited (0) hoặc không có trong list
```

Ctrl-C để thoát log stream.

Xem chi tiết worker đã log gì trước khi stop:

```bash
docker compose logs --tail=50 worker
# Worker started
# Processing vote: cats
# Processing vote: dogs
# (... và dừng ở đây — vì bị stop)
```

**Kết luận chẩn đoán** (viết ra giấy/Notes):
- Triệu chứng: vote nhận OK, result không đổi.
- Quan sát: `worker` không chạy (`docker compose ps`).
- Suy luận: worker dừng → vote tồn đọng trong Redis → không ghi DB → result không đổi.
- Giả thuyết cần kiểm tra: nếu khởi động lại worker, backlog trong Redis có được xử lý không?

### Act 4 — "Kiểm tra backlog trong Redis"

Trước khi start worker lại, thử nhìn vào Redis — xem có vote tồn đọng không:

```bash
docker compose exec redis redis-cli LLEN votes
# (integer) 5
```

Giải thích:
- `docker compose exec redis ...` = chạy lệnh bên trong container `redis`.
- `redis-cli` = công cụ CLI của Redis (có sẵn trong image).
- `LLEN votes` = "list length" của key `votes` — bao nhiêu phiếu đang trong queue.
- `(integer) 5` = có 5 vote chờ xử lý (đúng bằng số vote bạn bấm ở Act 2).

> [!TIP]
> Lệnh `exec` cực kỳ hữu ích cho QA. Bạn **vào trong** container, chạy bất kỳ công cụ nào service đó có sẵn — không cần cài gì trên Mac.

### Act 5 — "Khởi động worker lại, xem backlog được xử lý"

```bash
docker compose start worker
# [+] Starting 1/1
#  ✔ Container example-voting-app-worker-1  Started
```

Đợi vài giây, kiểm tra lại queue:

```bash
docker compose exec redis redis-cli LLEN votes
# (integer) 0
```

Queue đã **rỗng** → worker đã xử lý xong 5 vote tồn đọng.

Xem log worker đã làm gì:

```bash
docker compose logs --tail=20 worker
# Processing vote: cats
# Processing vote: cats
# Processing vote: cats
# Processing vote: cats
# Processing vote: cats
# (5 dòng — khớp với số vote tồn đọng)
```

Mở lại tab 2 (result) → kết quả đã cập nhật: Cats tăng thêm 5.

> [!IMPORTANT]
> **Bài học của Act 5:** Hệ thống có queue **tự khôi phục** khi worker trở lại — miễn là queue (Redis) **còn sống** trong lúc worker nghỉ. Đây là **ưu điểm** của kiến trúc queue-based: cô lập lỗi.
>
> Nhưng chỉ đúng khi **Redis không chết**. Nếu Redis cũng chết (và không có persistence), 5 vote kia mất vĩnh viễn.

### Act 6 — "Khó hơn: Redis cũng chết, mất data"

Thử mô phỏng kịch bản tệ hơn. Vote vài lần nữa (để có queue), rồi stop worker + xoá Redis (cả container + volume nếu có):

```bash
# vote thêm 3 lần ở tab 1

docker compose stop worker
docker compose exec redis redis-cli LLEN votes
# (integer) 3    ← có 3 vote chờ

# giờ xoá Redis
docker compose rm -sf redis
# -s = stop trước khi rm, -f = force
# Redis container chết hẳn

docker compose up -d redis
# Redis quay lại, nhưng dữ liệu (queue) đã mất
docker compose exec redis redis-cli LLEN votes
# (integer) 0    ← queue rỗng, 3 vote mất
```

Khởi động lại worker:

```bash
docker compose start worker
```

Mở tab 2 → kết quả **không có** 3 vote vừa rồi. Mất thật.

> [!CAUTION]
> Redis image mặc định ở Voting App **không persist** data ra disk. Container xoá = data trong RAM biến mất. Đây là **đánh đổi**: Redis nhanh vì ở RAM, nhưng mong manh. Hệ thống production thường bật **AOF** (Append-Only File) cho Redis, hoặc dùng persistence + replication.
>
> Bài học cho QA: đọc kỹ cấu hình. "Có queue" không bằng "data an toàn" — tuỳ cấu hình queue.

### Act 7 — Dọn dẹp

```bash
docker compose down
# KHÔNG -v — Voting App có volume db-data ở PostgreSQL
# giữ volume để sau quay lại thấy vote cũ
```

Nếu muốn dọn hẳn (cả volume):

```bash
docker compose down -v
# volume db-data bị xoá, lần sau up sẽ là DB trống
```

> [!TIP]
> Lab này kết thúc với `down` không `-v` — để lần sau vào bạn còn thấy vote cũ. Đây là thực hành an toàn (học từ [Module 05](05-volume-va-du-lieu.vi.md)).

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Smoke test sạch, ghi baseline | Luôn có baseline trước khi phá |
| 2 | Stop worker, vote vẫn OK | API 200 ≠ DB có |
| 3 | `docker compose logs` để debug | Đọc log có chủ đích, ít dòng, đúng service |
| 4 | `exec redis redis-cli LLEN votes` | Dùng tool trong container để kiểm tra queue |
| 5 | Start worker, backlog được xử lý | Queue cô lập lỗi, tự khôi phục |
| 6 | Redis chết → mất data trong queue | Queue cũng cần persistence tuỳ cấu hình |
| 7 | `down` không `-v`, giữ volume DB | Dọn dẹp an toàn |

## 🧭 Pattern QA rút ra từ Voting App

Tổng kết những gì QA học được:

### 1. End-to-end test, không chỉ API test

Không test "vote endpoint trả 200". Test: **vote endpoint trả 200 + đọc result trong 10 giây → thấy vote tăng 1**.

Pseudo-code test:
```
baseline = get("/result").cats_count
post("/vote", choice="cats")
sleep(5)           # chờ worker
new_count = get("/result").cats_count
assert new_count == baseline + 1
```

> [!TIP]
> Nếu không chờ được 5 giây mà vẫn fail → có thể worker thật sự có vấn đề, test đã bắt được bug. Nếu ngẫu nhiên khi pass khi fail → tăng timeout; nếu luôn fail → điều tra sâu.

### 2. Observability — biết chỗ nào nhìn

Checklist "nhìn vào đâu":

| Hỏi | Nhìn vào |
| --- | --- |
| Service có chạy không? | `docker compose ps` |
| Service log gì? | `docker compose logs <service>` |
| Service có DNS resolve service khác không? | `docker compose exec <a> getent hosts <b>` |
| Queue còn vote tồn đọng không? | `docker compose exec redis redis-cli LLEN votes` |
| DB có bản ghi vote không? | `docker compose exec db psql -U postgres -c "SELECT * FROM votes"` |

### 3. Phân biệt **triệu chứng** và **nguyên nhân**

Trong Act 3, triệu chứng là "result không đổi". Nguyên nhân là "worker stop". Giữa triệu chứng và nguyên nhân có thể có **nhiều tầng**:

```
Triệu chứng: result không đổi
  → không có vote mới trong DB
    → worker không ghi (hoặc không có gì để ghi)
      → kiểm tra: worker có chạy không? redis có vote không?
```

Mỗi câu hỏi **loại bỏ một giả thuyết** — thay vì đoán mò. Đây là chủ đề chính của [Module 08](08-troubleshooting.vi.md).

### 4. Test case cho hệ thống eventual-consistent

QA mới thường viết test kiểu:

```
POST /vote {"choice": "cats"}
assert response.status == 200
# → hết test, báo PASS
```

Test như vậy **không phát hiện** worker chết. Mẫu test đúng hơn:

```
# 1. snapshot trước
before = GET("/api/results").cats

# 2. hành động
POST /vote {"choice": "cats"}
assert response.status == 200

# 3. chờ eventual consistency (với giới hạn)
deadline = now + 10 seconds
while now < deadline:
    after = GET("/api/results").cats
    if after == before + 1:
        PASS; return
    sleep(0.5)

FAIL: "Vote not reflected in results within 10 seconds"
```

Ưu điểm:
- Fail nếu worker chết (sau 10s vẫn không ghi DB).
- Pass nếu worker chậm nhưng vẫn hoạt động (3-5s cũng OK).
- Thông báo lỗi **cụ thể** (không chỉ "fail", mà "không reflect trong 10s").

> [!TIP]
> Timeout `10s` chọn tuỳ context. Trong lab local, 2-5s đủ. Trong CI với machine chậm, tăng 15-30s. Không bao giờ dùng "sleep rồi assert" cứng — vì test dễ fake pass (sleep 10s chưa ghi gì nhưng assert pass vì sleep).

### 5. Logs lookup theo request-id / correlation-id

Hệ thống thật thường có **request ID** (một chuỗi UUID gắn vào mỗi request và pass qua mọi service). Khi vote fail, bạn:

```bash
docker compose logs --since 10m --no-color | grep "req-abc-123"
# ra tất cả dòng log có request-id "req-abc-123", từ mọi service
# → thấy cả hành trình của 1 request duy nhất
```

Voting App demo không có request-id (quá đơn giản). Nhưng trong app sản xuất, đây là **tool quan trọng nhất** cho QA debug.

## 🔬 Cách đọc một file `docker-compose.yml` lạ

Khi bạn vào một dự án mới (không chỉ Voting App), đọc file compose theo thứ tự:

1. **`services:`** — liệt kê. Có bao nhiêu service? Mỗi service làm gì? (Đọc tên + `image:` + `command:`.)
2. **`ports:`** — service nào ra Mac? Đó là **điểm vào** cho user (hoặc test).
3. **`environment:`** — mỗi service cần env gì? Thấy `DB_HOST`, `REDIS_URL` → service đó phụ thuộc DB/Redis.
4. **`depends_on:`** — ai chờ ai? Vẽ sơ đồ cây.
5. **`volumes:`** — có `named volume` nào? Volume đó lưu data **bền** (nhớ bài học Module 05).
6. **`networks:`** — mặc định cùng network, hay tách tier?
7. **`healthcheck:`** — có declare không? Service nào quan trọng cần healthcheck.

Áp dụng với Voting App:

```bash
cat docker-compose.yml | grep -E "^\s+(image|ports|depends_on|environment):" | head -40
# nhanh chóng thấy bộ khung
```

> [!NOTE]
> Đây là **thói quen** mà QA chuyên nghiệp có. Trước khi test, bạn hiểu stack. "Hiểu stack" không có nghĩa biết code, mà **biết cấu trúc**: có mấy service, ai gọi ai, data đi từ đâu đến đâu.

## ✅ Check — bạn đã hiểu Voting App chưa?

- [ ] Vẽ được sơ đồ 5 service và luồng dữ liệu (user → vote → redis → worker → db → result → user).
- [ ] Giải thích được **eventual consistency** bằng analogy quán cơm hoặc tương đương.
- [ ] Biết lệnh `docker compose logs -f --tail=N <service>` và vì sao giới hạn `--tail` quan trọng.
- [ ] Biết dùng `docker compose exec` để chạy `redis-cli`, `psql`, hay lệnh debug khác bên trong container.
- [ ] Hiểu vì sao test chỉ gọi API và kiểm tra HTTP status là **không đủ** cho hệ thống có queue.
- [ ] Nhớ `down` vs `down -v` (học từ Module 05) và chọn đúng khi dọn.

## 📚 Đọc thêm

- [Example Voting App — GitHub](https://github.com/dockersamples/example-voting-app) — repo gốc, branch khác nhau có cấu hình khác.
- [Docker Samples — Quickstart](https://docs.docker.com/get-started/workshop/) — workshop chính thức, dùng Voting App.
- [Martin Fowler — Eventual Consistency](https://martinfowler.com/articles/microservice-trade-offs.html#consistency) — bài tổng quan về eventual consistency ở microservice.

---

**Tiếp theo:** [Module 08 — Troubleshooting](08-troubleshooting.vi.md)
