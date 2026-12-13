# 2. Container đầu tiên — Lifecycle và port mapping

**Mục tiêu:** Sau module này, bạn **chạy được một web server thật** (nginx) trong container, mở được trang nginx trên trình duyệt Mac của bạn, và **điều khiển vòng đời container**: tạo → chạy → dừng → chạy lại → xoá. Bạn hiểu vì sao `docker ps` đôi khi "không thấy" container của mình dù nó vẫn tồn tại, và bạn biết chủ động gây ra một lỗi "port đã bị chiếm" để biết lỗi đó trông như thế nào trong công việc thật.

Module này **gõ lệnh thật** — khác với [Module 01](01-docker-la-gi.vi.md) chỉ xây mental model. Mở Terminal, mở OrbStack, bắt đầu.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Container** | "Hộp" chứa app đang chạy. Xem lại [Module 01](01-docker-la-gi.vi.md). |
| **Image** | "Khuôn" để tạo container. Dùng `nginx:alpine` trong module này. |
| **nginx** | Một web server phổ biến. Trong lab, nó in ra trang "Welcome to nginx!" mặc định. |
| **Lifecycle** (vòng đời) | Các giai đoạn một container đi qua: `created`, `running`, `exited`... |
| **Running** | Container có process đang sống bên trong. Dùng được. |
| **Exited** | Process bên trong đã kết thúc. Container **vẫn tồn tại** trên disk, chỉ không chạy. |
| **Detached** (chạy nền) | Container chạy mà không giữ cửa sổ Terminal. Bật bằng cờ `-d`. |
| **Port** | Cánh cổng số (0-65535) mà một service nhận kết nối mạng. nginx mặc định ở port 80. |
| **Port mapping** | Ánh xạ một port trên máy Mac vào một port trong container. Cờ `-p`. |
| **127.0.0.1** | Địa chỉ **loopback** — chỉ chính máy bạn gọi tới. An toàn cho lab. |
| **0.0.0.0** | "Mọi interface" — cả wifi/LAN gọi vào được. Nguy hiểm nếu bạn ngồi cà phê. |
| **localhost** | Tên khác của `127.0.0.1`. Trình duyệt hiểu cả hai. |
| **SIGTERM / SIGKILL** | Hai tín hiệu hệ điều hành dùng để yêu cầu / ép process dừng. `stop` dùng SIGTERM; `kill` dùng SIGKILL. |
| **Name conflict** | Lỗi khi bạn tạo container với tên đã có container khác đang/đã dùng. |

> [!TIP]
> Bạn không cần thuộc tất cả từ ngay. Khi gặp lại ở đâu đó dưới, scroll lên bảng này tra cứu.

## 🎯 Khái niệm cốt lõi — Container không phải "bật/tắt" như app bình thường

Trước khi gõ lệnh, cần đập tan một hiểu nhầm phổ biến: container **không chỉ có 2 trạng thái** "đang chạy" và "đã tắt". Nó có **nhiều trạng thái**, và mỗi trạng thái cần một lệnh khác nhau để chuyển đi.

### 🍱 Analogy — Container giống hộp cơm trong tủ lạnh

> [!IMPORTANT]
> **Analogy — Vòng đời hộp cơm trong nhà hàng**
>
> Một hộp cơm (container) đi qua các giai đoạn:
>
> 1. **Đóng gói xong, chưa bật nắp** — hộp nằm trong tủ lạnh, nguyên seal (trạng thái `created`).
> 2. **Đang hâm trong lò vi sóng** — hộp đang được dùng, hơi nóng (trạng thái `running`).
> 3. **Tạm cất lại tủ lạnh** — hộp đã ăn một nửa, bạn cất đi để chiều ăn tiếp (trạng thái `exited`, lớp writable còn, có thể "hâm lại" = `start` lại).
> 4. **Vứt vào thùng rác** — hộp biến mất hẳn (`rm` = remove).
>
> Khi bạn gõ `docker ps` mà không thấy hộp cơm, không có nghĩa nó đã vào thùng rác — có thể nó đang trong tủ lạnh ở trạng thái "ăn dở". Phải mở tủ lạnh ra xem (`docker ps -a`) mới biết.

Đây là nguồn gốc của 90% lỗi "tại sao container biến mất" mà người mới gặp.

### Sơ đồ vòng đời

```mermaid
flowchart LR
    New[docker run] -->|tạo + start| Run[running]
    Run -->|docker stop| Exit[exited]
    Exit -->|docker start| Run
    Exit -->|docker rm| Gone[xoá hẳn]
    Run -->|docker rm -f| Gone

    style New fill:#d1ecf1,stroke:#0c5460,color:#000
    style Run fill:#d4edda,stroke:#155724,color:#000
    style Exit fill:#fff3cd,stroke:#856404,color:#000
    style Gone fill:#f8d7da,stroke:#721c24,color:#000
```

Chú ý:
- Từ `running` sang `exited` dùng **`stop`** (nhẹ nhàng, chờ graceful).
- Từ `exited` quay lại `running` dùng **`start`** (không phải `run` — `run` tạo container mới toanh).
- Muốn xoá **hẳn** phải dùng `rm`. `stop` chỉ dừng, không xoá.

> [!NOTE]
> Còn hai trạng thái phụ ít gặp: `paused` (process bị đóng băng bằng `docker pause` — vẫn trong RAM nhưng không chạy) và `created` (đã `docker create` nhưng chưa `start`). Trong module này bạn không cần quan tâm; biết có tồn tại là đủ.

## 🧰 `docker run` thực ra làm 2 việc

Khi bạn gõ `docker run nginx:alpine`, Docker làm **hai** bước liền nhau:

1. `docker create nginx:alpine` — cấp cho container một ID, một tên, và một **lớp writable** (vùng ghi riêng). Chưa chạy gì.
2. `docker start <id>` — khởi động process entrypoint bên trong container (với nginx là `nginx -g "daemon off;"`).

Hai bước này tách rời cho phép bạn `create` trước, inspect cấu hình, rồi `start` khi sẵn sàng — hữu ích trong pipeline. Nhưng trong công việc hàng ngày, bạn gần như luôn dùng `run` để làm cả hai cùng lúc.

## 🎬 Scenario — "Tôi chỉ muốn một trang nginx chạy ngay"

**WHO:** Bạn, một QA mới học Docker, đang ngồi trước máy Mac với OrbStack đã mở.
**WHAT:** Muốn chạy một web server để test một plugin browser mới của team.
**WHEN:** Ngay bây giờ, không muốn cài nginx vào Mac, không muốn file cấu hình lung tung.

Lệnh của bạn:

```bash
docker run -d --name web-dau-tien -p 127.0.0.1:8080:80 nginx:alpine
# -d                       = detached, chạy nền không giữ Terminal
# --name web-dau-tien      = đặt tên cho container, dễ nhớ (không có thì Docker sinh tên random)
# -p 127.0.0.1:8080:80     = port 8080 của Mac (bind loopback) → port 80 trong container
# nginx:alpine             = image + tag (alpine = bản Linux nhỏ ~8MB)
```

Trong 1-2 giây bạn thấy output:

```
Unable to find image 'nginx:alpine' locally
alpine: Pulling from library/nginx
...
Status: Downloaded newer image for nginx:alpine
a3f21b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2
```

Dòng hex dài cuối cùng là **container ID đầy đủ** (64 ký tự). Docker thường chỉ cần 12 ký tự đầu để identify.

Mở trình duyệt vào `http://127.0.0.1:8080` — thấy trang **"Welcome to nginx!"**. Xong. Một web server thật đang chạy trên Mac bạn trong vòng 10 giây.

> [!TIP]
> Nếu lần đầu chạy `nginx:alpine` thì Docker **pull** image từ Docker Hub về (mất vài giây). Lần sau nhanh hơn — image đã cache local.

## 🔍 `docker ps` vs `docker ps -a` — "container của tôi đâu rồi?"

Đây là chỗ QA mới hay hoảng. Chạy thử:

```bash
docker ps
# CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS         PORTS                      NAMES
# a3f21b0c9d8e   nginx:alpine   "/docker-entrypoint.…"   10 seconds ago  Up 10 seconds  127.0.0.1:8080->80/tcp     web-dau-tien
```

Thấy container `web-dau-tien` đang chạy. Bây giờ dừng nó:

```bash
docker stop web-dau-tien
# web-dau-tien
```

Chạy lại `docker ps`:

```bash
docker ps
# CONTAINER ID   IMAGE   COMMAND   CREATED   STATUS   PORTS   NAMES
# (trống)
```

**Không thấy nữa**. Container đã bốc hơi? **KHÔNG**. `docker ps` mặc định chỉ hiển thị container **đang running**. Thêm cờ `-a` (all):

```bash
docker ps -a
# CONTAINER ID   IMAGE          COMMAND                  CREATED              STATUS                      PORTS   NAMES
# a3f21b0c9d8e   nginx:alpine   "/docker-entrypoint.…"   About a minute ago   Exited (0) 15 seconds ago           web-dau-tien
```

**Nó vẫn còn**, ở trạng thái `Exited (0)`. Số `0` là exit code — `0` nghĩa là dừng bình thường, không lỗi.

> [!IMPORTANT]
> **Mental model quan trọng:**
> - `docker ps` = tủ lạnh **đang mở**, chỉ thấy hộp **đang hâm**.
> - `docker ps -a` = tủ lạnh **xem hết**, thấy cả hộp "ăn dở" đang cất.
> - **Container exited vẫn tồn tại** cho tới khi bạn `rm` nó. Khi chưa `rm`, tên của nó vẫn bị "giữ chỗ".

Bảng so sánh:

| Lệnh | Thấy gì |
| --- | --- |
| `docker ps` | Chỉ container `running` |
| `docker ps -a` | Tất cả: `running`, `exited`, `created`, `paused`, `dead` |
| `docker ps -q` | Chỉ ID (tiện cho script) |
| `docker ps -a --filter "status=exited"` | Chỉ container exited (dùng để dọn) |

### Khởi động lại container đã exited

Container exited giữ nguyên **lớp writable** — tức là mọi file nó đã ghi trong lúc chạy vẫn còn. Start lại nhanh hơn `run` mới toanh:

```bash
docker start web-dau-tien
# web-dau-tien

docker ps
# Thấy lại web-dau-tien, STATUS "Up X seconds"
```

Refresh trình duyệt `http://127.0.0.1:8080` — trang nginx lại hiện. Port mapping, tên, cấu hình — tất cả giữ y nguyên.

## 🗑 Xoá container — `rm` và cờ `--rm`

Khi không cần container nữa:

```bash
docker stop web-dau-tien      # dừng trước
docker rm web-dau-tien        # xoá hoàn toàn
# web-dau-tien
```

Hoặc gộp hai bước bằng `-f` (force):

```bash
docker rm -f web-dau-tien     # stop + rm trong 1 lệnh
```

> [!WARNING]
> `docker rm -f` 🟡 **không an toàn tuyệt đối**. Nó gửi `SIGKILL` ngay (không chờ graceful shutdown) — process trong container không có cơ hội flush data. Với nginx an toàn vì nginx không lưu state. Với **database đang chạy, đừng dùng `-f`** — nguy cơ corrupt data. Dùng `stop` trước, rồi `rm`.

### Cờ `--rm` — tự xoá khi container exit

Có thể gộp "tạo + chạy + tự xoá khi xong" vào `docker run` bằng `--rm`:

```bash
docker run --rm hello-world
# Container chạy, in thông điệp, exit. Docker tự xoá ngay — không để lại rác.
```

Dùng cho **container tạm** (smoke test, utility một lần).

**❌ Không dùng** khi:
- Muốn start lại container đó sau (vì `--rm` xoá ngay, không `start` lại được).
- Muốn giữ log sau khi container exit để đọc.

| Scenario | Dùng `--rm` không? |
| --- | --- |
| Smoke test: `docker run --rm alpine echo ok` | ✅ Có — tự dọn |
| Chạy web server lâu dài | ❌ Không — bạn sẽ muốn stop/start lại |
| Chạy một CLI tool một lần (`docker run --rm mysql mysqldump ...`) | ✅ Có |
| Database Postgres cho dev | ❌ Không — mất data khi exit |

## 🌐 Port mapping — cánh cổng từ Mac vào container

Đây là khái niệm QA cần hiểu kỹ. Mỗi container có **mạng riêng** — port 80 trong container không có nghĩa gì với Mac bạn trừ khi bạn **ánh xạ** (publish) nó ra.

### 🍱 Analogy — Chung cư và cửa ra ngoài

> [!IMPORTANT]
> **Analogy — Số phòng vs số căn hộ trên biển hiệu ngoài đường**
>
> Mỗi container là một căn hộ trong toà chung cư. Căn hộ có **số phòng nội bộ** của riêng nó: bếp phòng 101, phòng ngủ phòng 102, nhà tắm phòng 103. Những số này chỉ dùng trong căn hộ.
>
> Toà chung cư có **biển hiệu ngoài đường**: "Căn A1 — ấn chuông 8080", "Căn A2 — ấn chuông 8081". Đây là số khách bên ngoài dùng để tìm đúng căn.
>
> **Port mapping** = dán nhãn "khách gọi 8080 → vào phòng 80 của căn A1". Khách ngoài đường (trình duyệt Mac) gọi chuông 8080, hệ thống chuyển vào phòng 80 bên trong căn hộ — đúng chỗ nginx đang mở cửa đón.

### Cú pháp `-p HOST:CONTAINER`

```bash
-p 127.0.0.1:8080:80
# 127.0.0.1  = địa chỉ host để bind (loopback — chỉ máy Mac này gọi được)
# 8080       = port trên Mac
# 80         = port trong container (nơi nginx đang listen)
```

Đọc từ trái sang phải: "Bind vào 127.0.0.1:8080 của Mac, forward vào port 80 của container."

Các biến thể:

| Cú pháp | Ý nghĩa | Khi dùng |
| --- | --- | --- |
| `-p 127.0.0.1:8080:80` | 🟢 Bind loopback | **Mặc định cho lab** — chỉ máy Mac bạn gọi được |
| `-p 8080:80` | 🟡 Bind mọi interface (ngầm 0.0.0.0) | Khi bạn **cố ý** muốn chia sẻ với máy khác trong LAN |
| `-p 0.0.0.0:8080:80` | 🟡 Bind mọi interface (viết rõ) | Giống trên, viết tường minh |
| `-p 8080` | Random port host → 8080 container | Hiếm dùng — khó biết port nào |
| `-P` (chữ P hoa) | Tự publish mọi EXPOSE trong Dockerfile, random port | Tiện cho CI, khó debug tay |

### ⚠️ Vì sao `0.0.0.0` nguy hiểm trong lab

> [!CAUTION]
> Nếu bạn chạy `docker run -p 8080:80 nginx` (không có `127.0.0.1:` trước), container nginx **mở cho cả mạng wifi**. Ngồi cà phê? Tất cả khách cà phê có thể gõ `http://<IP-Mac-bạn>:8080` và thấy service của bạn.
>
> Nếu service đó là demo nginx thì không sao. Nếu service đó là database dev có data khách thật, hay file nội bộ công ty → **leak data ngay lập tức**.
>
> **Thói quen vàng:** luôn viết `-p 127.0.0.1:XXXX:YYYY` cho mọi lab trên máy cá nhân. Chỉ bỏ `127.0.0.1:` khi bạn **cố ý** muốn chia sẻ.

### Port host duy nhất, port container không

Đây là chi tiết quan trọng:

- **Port host** (ví dụ 8080 trên Mac) — chỉ **một** process được bind tại một thời điểm. Hệ điều hành chặn.
- **Port container** (ví dụ 80 bên trong) — có thể trùng giữa nhiều container, vì mỗi container có network riêng.

Nghĩa là bạn có thể chạy **nhiều container nginx** cùng lúc nếu mỗi container dùng port host khác nhau:

```bash
docker run -d --name web1 -p 127.0.0.1:8080:80 nginx:alpine
docker run -d --name web2 -p 127.0.0.1:8081:80 nginx:alpine
docker run -d --name web3 -p 127.0.0.1:8082:80 nginx:alpine
# Cả 3 cùng nginx trong container listen port 80, nhưng ra ngoài là 8080/8081/8082
```

Truy cập: `http://127.0.0.1:8080`, `:8081`, `:8082` — ba trang nginx khác nhau (dù nội dung giống vì cùng image).

```mermaid
flowchart LR
    Mac[Trình duyệt Mac] -->|http://127.0.0.1:8080| P1[Mac port 8080]
    Mac -->|http://127.0.0.1:8081| P2[Mac port 8081]
    Mac -->|http://127.0.0.1:8082| P3[Mac port 8082]
    P1 -->|forward| C1[container web1<br/>nginx port 80]
    P2 -->|forward| C2[container web2<br/>nginx port 80]
    P3 -->|forward| C3[container web3<br/>nginx port 80]

    style Mac fill:#d4edda,stroke:#155724,color:#000
    style P1 fill:#fff3cd,stroke:#856404,color:#000
    style P2 fill:#fff3cd,stroke:#856404,color:#000
    style P3 fill:#fff3cd,stroke:#856404,color:#000
    style C1 fill:#d1ecf1,stroke:#0c5460,color:#000
    style C2 fill:#d1ecf1,stroke:#0c5460,color:#000
    style C3 fill:#d1ecf1,stroke:#0c5460,color:#000
```

## 🎬 Scenario — "Lỗi `address already in use` nghĩa là gì?"

**WHO:** Linh, QA, vừa chạy xong lab cuối tuần, hôm nay thứ Hai vào làm lại.
**WHAT:** Chạy `docker run -d -p 127.0.0.1:8080:80 nginx:alpine` cho demo mới. Lỗi:
```
docker: Error response from daemon: driver failed programming external connectivity on
endpoint ... bind: address already in use.
```
**WHEN:** 9h sáng thứ Hai, máy chưa restart từ thứ Sáu.

**Nguyên nhân**: thứ Sáu Linh để lại một container nginx trên port 8080 và quên dọn. Container đó vẫn running trong background suốt cuối tuần.

**Điều tra nhanh**:

```bash
docker ps
# Thấy container cũ nào đang bind 8080

lsof -nP -iTCP:8080 -sTCP:LISTEN
# Trên Mac, lệnh này hỏi hệ điều hành: ai đang giữ port 8080?
# Thấy process com.docker.backend giữ port — chứng tỏ là Docker (OrbStack) đang giữ.
```

**Fix**:

```bash
docker stop web-dau-tien      # tên container cũ
docker rm web-dau-tien        # xoá luôn cho sạch
docker run -d -p 127.0.0.1:8080:80 nginx:alpine   # giờ chạy được
```

Hoặc, nếu không muốn đụng container cũ, dùng port khác:

```bash
docker run -d -p 127.0.0.1:8081:80 nginx:alpine   # port 8081 còn trống
```

> [!TIP]
> Quy trình điều tra port conflict chuẩn:
> 1. `docker ps` — có container Docker đang giữ không?
> 2. `lsof -nP -iTCP:<port> -sTCP:LISTEN` — process nào trên Mac giữ (có thể là app khác, không phải Docker).
> 3. Quyết định: stop con đang giữ, hay dùng port khác?

## 🎬 Scenario — "Name conflict: tại sao tên bị chiếm?"

Sau khi dọn xong port conflict ở trên, Linh chạy:

```bash
docker run -d --name web-dau-tien -p 127.0.0.1:8081:80 nginx:alpine
# docker: Error response from daemon: Conflict. The container name
# "/web-dau-tien" is already in use by container "a3f21b...".
# You have to remove (or rename) that container to be able to reuse that name.
```

**Lạ nhỉ?** `docker ps` trống. Vì sao tên vẫn bị chiếm?

Đáp án: container `web-dau-tien` đang ở trạng thái **exited** từ lần trước. `stop` **không** xoá, chỉ dừng. Kiểm tra:

```bash
docker ps -a
# Thấy web-dau-tien, STATUS Exited (0) 2 hours ago
```

Linh có 2 lựa chọn:

**Lựa chọn A** — dùng lại container cũ (giữ nguyên lớp writable):
```bash
docker start web-dau-tien
# Nhưng port mapping là từ lần tạo đầu tiên; không đổi được nếu container đã tồn tại.
```

**Lựa chọn B** — xoá đi tạo mới (sạch sẽ):
```bash
docker rm web-dau-tien
docker run -d --name web-dau-tien -p 127.0.0.1:8081:80 nginx:alpine
```

> [!NOTE]
> Trong lab và dev, **lựa chọn B** phổ biến hơn. Container nên dễ vứt, dễ tạo lại. Đừng gắn tình cảm với container cụ thể — gắn vào image và cấu hình mới đúng tinh thần Docker.

## ⚙️ `stop` graceful vs `kill` cưỡng bức

Khi `docker stop web-dau-tien`, Docker làm:

1. Gửi tín hiệu **`SIGTERM`** tới process chính trong container.
2. Chờ tối đa **10 giây** cho process tự dọn dẹp và exit.
3. Nếu sau 10 giây process chưa chết, gửi **`SIGKILL`** (giết thẳng).

Đây là **shutdown graceful** — process có cơ hội flush file, đóng connection, ghi log cuối. Với nginx: nhận SIGTERM, hoàn tất request đang xử lý, đóng listener, exit sạch.

`docker kill` thì khác — gửi `SIGKILL` **ngay** không chờ. Dùng khi container **treo không phản hồi**, không có cách khác.

| Lệnh | Tín hiệu | Thời gian | Process có kịp dọn? | Khi dùng |
| --- | --- | --- | --- | --- |
| `docker stop` | SIGTERM → (chờ 10s) → SIGKILL | ~1s nếu app ngoan, 10s nếu không | 🟢 Có | Mặc định, luôn ưu tiên |
| `docker kill` | SIGKILL ngay | Tức thì | 🔴 Không | Container treo, không phản hồi stop |
| `docker rm -f` | SIGKILL ngay + xoá | Tức thì | 🔴 Không | Dọn nhanh, chấp nhận mất state |

> [!CAUTION]
> Thói quen gõ `docker rm -f` cho nhanh có thể gây **mất data** trong công việc thật khi bạn chuyển sang chạy database/queue. Luyện thói quen `stop` trước, `rm` sau — ngay từ lab nginx này.

## 📊 Tổng kết các lệnh module này

Cheat sheet nhanh — bookmark lại:

| Việc muốn làm | Lệnh |
| --- | --- |
| Tạo + chạy container mới (nền) | `docker run -d --name NAME -p 127.0.0.1:HOST:CONTAINER IMAGE` |
| Xem container đang chạy | `docker ps` |
| Xem **tất cả** container (gồm exited) | `docker ps -a` |
| Dừng container (graceful) | `docker stop NAME` |
| Khởi động lại container đã exited | `docker start NAME` |
| Xoá container (phải stop trước) | `docker rm NAME` |
| Dừng + xoá cùng lúc (không graceful) | `docker rm -f NAME` |
| Tự xoá container khi exit | thêm `--rm` vào `docker run` |
| Xem log container | `docker logs NAME` |
| Theo dõi log realtime | `docker logs -f NAME` |
| Chạy lệnh trong container đang chạy | `docker exec -it NAME sh` |
| Xem ai giữ port host | `lsof -nP -iTCP:PORT -sTCP:LISTEN` |

## 🧪 Lab chaos — "Thứ Hai sáng, nginx không chịu lên"

Tình huống: bạn là QA, phải demo nginx cho sếp lúc 10h. Bạn mở Terminal lúc 9h45. Làm từng Act một, **không skip**.

### Act 1 — Khởi động an lành (trước khi bão tới)

Reset môi trường để bắt đầu sạch:

```bash
docker ps -a | grep web-lab          # có container cũ tên web-lab không?
# Nếu có: docker rm -f web-lab
```

Chạy nginx đầu tiên:

```bash
docker run -d --name web-lab -p 127.0.0.1:8080:80 nginx:alpine
docker ps                             # verify
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080
# Kỳ vọng: 200
```

Mở `http://127.0.0.1:8080` trong trình duyệt. Thấy trang nginx. 🟢 Ổn.

Bạn thở phào, đi pha cà phê.

### Act 2 — Quay lại thấy container biến mất

9h55. Bạn quay lại Terminal, muốn check lần cuối trước demo:

```bash
docker ps
# TRỐNG
```

**Hoảng?** Đừng. Áp dụng mental model vừa học:

```bash
docker ps -a
# Thấy web-lab, STATUS Exited (137) 2 minutes ago
```

Container exited với exit code **137**. Google: `137 = 128 + 9` = bị giết bởi signal 9 (SIGKILL). Có gì đó stop container trong lúc bạn pha cà phê.

Nguyên nhân có thể: OrbStack restart, macOS Sleep (OrbStack tạm pause máy ảo và giết container), đồng nghiệp đi ngang gõ nhầm `docker stop`, hoặc memory pressure.

**Fix nhanh**: khởi động lại:

```bash
docker start web-lab
docker ps                             # verify running lại
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080
# 200
```

Trang nginx lại hoạt động. 9h57, còn 3 phút tới demo.

### Act 3 — "Cứu hỏa" — lỡ gõ nhầm `docker rm -f`

9h58. Bạn muốn verify lại một lần nữa. Nhưng vô tình gõ:

```bash
docker rm -f web-lab          # 😱 lỡ tay
```

Terminal in ra `web-lab`. Container **bị xoá hẳn**. `docker ps -a` không còn.

Hít thở. Có cách khôi phục không?

**Không**, container đã xoá là xoá. Lớp writable cũng mất. Nhưng vì image `nginx:alpine` không có state (chỉ serve trang HTML tĩnh), ta tái tạo trong 5 giây:

```bash
docker run -d --name web-lab -p 127.0.0.1:8080:80 nginx:alpine
docker ps
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080
# 200 ✅
```

> [!IMPORTANT]
> **Bài học:** Với container stateless (nginx, redis không persist, API không state), `rm -f` là annoying nhưng không phá. Với container stateful (database), `rm -f` có thể là thảm họa. Trong [Module 05](05-volume-va-du-lieu.vi.md) bạn sẽ học cách tách data ra volume để `rm -f` không đụng tới data.

### Act 4 — Port conflict đột ngột

10h01 — sếp vào phòng. Bạn demo. 10h02 — IT chạy một update tự động khởi động một web server khác trên port 8080 của Mac bạn. 10h05 — máy bạn restart OrbStack để apply update. Bạn quay lại demo tiếp:

```bash
docker start web-lab
# Error response from daemon: driver failed programming external connectivity
# on endpoint web-lab: Bind for 127.0.0.1:8080 failed: port is already allocated
```

Sếp ngồi chờ. Áp dụng quy trình điều tra 2 bước:

```bash
docker ps                                            # container Docker giữ không?
# TRỐNG — không phải Docker

lsof -nP -iTCP:8080 -sTCP:LISTEN                     # ai trên Mac giữ?
# COMMAND     PID USER   NAME
# UpdaterGUI  9821 you   TCP 127.0.0.1:8080 (LISTEN)
```

Không phải Docker — là tool IT. Bạn không muốn tắt nó. Giải pháp: dùng port khác. Nhưng container `web-lab` đã có port mapping cũ, không đổi được. Phải tạo mới:

```bash
docker rm web-lab                                    # xoá bản cũ
docker run -d --name web-lab -p 127.0.0.1:8090:80 nginx:alpine   # port 8090
```

Mở `http://127.0.0.1:8090` cho sếp xem. 10h07, demo xong.

### Act 5 — Dọn dẹp sau cơn bão

Demo xong, ngồi lại dọn:

```bash
docker ps -a | grep web-lab          # còn gì không
docker stop web-lab
docker rm web-lab
docker ps -a | grep web-lab          # trống → sạch
```

**Kiểm tra bonus** — có container nào khác mồ côi từ thí nghiệm hôm trước không?

```bash
docker ps -a
# Nếu thấy container STATUS Exited nhiều ngày, cân nhắc:
docker container prune               # xoá tất cả container exited (hỏi xác nhận)
```

> [!WARNING]
> `docker container prune` 🔴 xoá **tất cả** container đã dừng. Đọc danh sách trước khi gõ `y`. Đừng gõ reflexively.

### Act 6 — Reflection

Trong Notes app, trả lời 3 câu:

1. **Lúc container biến mất khỏi `docker ps`**, lệnh đầu tiên bạn chạy là gì? Vì sao?
2. **Khi lỡ `rm -f`** container nginx, bạn mất gì? Nếu đó là Postgres chứa data khách, bạn mất gì?
3. **Trong 2 giải pháp cho port conflict** (stop container cũ vs dùng port mới), lúc nào chọn cái nào?

Nếu bạn viết trôi chảy, bạn đã thấm được module này.

## ✅ Check — bạn đã sẵn sàng cho Module 03?

- [ ] Bạn chạy được một container nginx chỉ bằng một lệnh, và truy cập được qua trình duyệt.
- [ ] Bạn giải thích được vì sao `docker ps` trống nhưng `docker ps -a` vẫn thấy container.
- [ ] Bạn phân biệt được `stop` và `rm` — khi dùng cái nào.
- [ ] Bạn biết `-d` và `--rm` khác nhau thế nào.
- [ ] Bạn giải thích được `-p 127.0.0.1:8080:80` từng phần, và vì sao `127.0.0.1:` an toàn hơn bỏ trống.
- [ ] Bạn chủ động tạo được lỗi `address already in use` và biết 2 cách fix.
- [ ] Bạn hiểu `rm -f` nguy hiểm với container stateful, an toàn với container stateless.

Pass hết → Module 03. Chưa pass 1-2 mục → quay lại scenario tương ứng, làm tay lần nữa.

## 📚 Đọc thêm

- [Docker Docs — Container lifecycle](https://docs.docker.com/engine/containers/run/) — tài liệu chính thức về `docker run`.
- [Docker Docs — Published ports](https://docs.docker.com/engine/network/#published-ports) — chi tiết cú pháp `-p`.
- [Docker Docs — nginx image](https://hub.docker.com/_/nginx) — mọi tag có sẵn (`nginx:1.27`, `nginx:alpine`, `nginx:stable`...).
- [Docker Docs — docker stop](https://docs.docker.com/reference/cli/docker/container/stop/) — cờ `--time` để đổi timeout SIGTERM.

---

**Tiếp theo:** [Module 03 — Dockerfile và build](03-dockerfile-va-build.vi.md)
