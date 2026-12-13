# 1. Docker là gì và vì sao bạn cần biết

**Mục tiêu:** Sau module này, bạn **giải thích được Docker là gì bằng lời thường** cho một đồng nghiệp chưa biết gì. Bạn phân biệt được **container** với **image**, hiểu vì sao developer chuyển sang dùng Docker, và biết chỗ Docker giúp công việc QA của bạn.

Module này **không** gõ nhiều lệnh. Mục đích là xây **mental model** vững trước khi vào thực hành. Hãy đọc chậm, suy nghĩ các analogy.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Container** | Một "hộp" chứa app và tất cả thứ app cần để chạy (code, thư viện, cấu hình). App trong hộp không thấy app ngoài hộp. |
| **Image** | "Khuôn" để tạo container. Giống công thức nấu ăn — từ 1 công thức có thể làm nhiều mẻ bánh (container). |
| **Dockerfile** | File text ghi hướng dẫn tạo image. Giống công thức viết tay: "lấy bột mì, cho đường, nướng 180°C 20 phút". |
| **Registry** | "Siêu thị" chứa image. Bạn download image từ registry (giống download app từ App Store). Phổ biến nhất: Docker Hub. |
| **Pull** | Download một image từ registry về máy. |
| **Build** | Tạo một image mới từ Dockerfile. |
| **Run** | Tạo một container từ image và cho nó chạy. |
| **Host** | Máy đang chạy Docker. Ở lab này, "host" = máy Mac của bạn. |
| **Isolation** (cô lập) | Container A không thấy file/process/network của container B. Mỗi container như sống trong "phòng riêng". |
| **Dependency** (phụ thuộc) | Thư viện/phần mềm mà app cần có để chạy. Ví dụ: app Python cần Python 3.12, cần thư viện `requests`. |
| **VM** (virtual machine) | Máy ảo — một máy tính "ảo" chạy bên trong máy thật. Nặng (chiếm GB RAM). Container nhẹ hơn nhiều. |

## 🎭 Vấn đề mà Docker giải quyết

Hãy bắt đầu từ **vấn đề thật**, không từ công nghệ. Docker được phát minh để giải quyết mấy tình huống đau đầu kiểu này:

### Vấn đề 1 — "Trên máy em chạy được mà!"

Dev viết xong một tính năng. Push code. QA pull về chạy — lỗi. Dev check — "Lạ, trên máy anh chạy ngon". Hai người ngồi so sánh phiên bản Python, phiên bản thư viện, biến môi trường. Mất 2 tiếng tìm ra: dev cài Python 3.12, QA cài Python 3.10. Thư viện có behavior khác nhau giữa 2 phiên bản.

> [!IMPORTANT]
> **Nguyên nhân gốc:** mỗi người cài phần mềm trên máy riêng, phiên bản khác nhau, cấu hình khác nhau. App phụ thuộc vào môi trường vô hình mà không ai ghi chép lại đầy đủ.

### Vấn đề 2 — "Cài QA environment mới mất 3 ngày"

Team có nhân viên mới. Để họ chạy được dự án, cần cài: Python, Node.js, PostgreSQL, Redis, nginx, 10 thư viện Python, 20 thư viện Node, cấu hình database, setup user, seed data… Hướng dẫn trên wiki có nhưng cũ 6 tháng. Nhân viên mới mất 3 ngày để môi trường "chạy", nửa số đó là debug cài đặt.

### Vấn đề 3 — "Thử 2 phiên bản PostgreSQL cùng lúc"

QA muốn test app trên PostgreSQL 14 và PostgreSQL 16 song song. Cài cả 2 phiên bản trên cùng máy Mac = trial by fire: cùng port, cùng data folder, service nào chiếm trước thắng. Gỡ cũng khó: file config, user, log rải khắp nơi.

### Vấn đề 4 — "QA và CI chạy test khác nhau"

Trên máy QA test pass. Trên CI (máy build tự động) test fail. CI dùng Ubuntu 22.04, máy QA dùng Mac. Vài test dính time zone, locale, phiên bản OpenSSL. Phải sửa test cho "chạy ở cả 2 nơi" — code đầy `if platform == ...`.

**Tất cả 4 vấn đề** đều có cùng nguyên nhân gốc: **môi trường chạy không nhất quán và không được ghi lại một cách có thể lặp lại**.

Docker giải quyết bằng một ý tưởng đơn giản: **đóng gói app CÙNG VỚI môi trường của nó**, vào một "hộp" tiêu chuẩn mà máy nào cũng chạy được giống y hệt.

## 🍱 Analogy quan trọng nhất — Hộp cơm công nghiệp

Đây là analogy mental model bạn cần nhớ. Mọi khái niệm Docker sau này đều quy về đây được.

> [!IMPORTANT]
> **Trước Docker**: giống như mỗi người tự nấu cơm ở nhà. Nguyên liệu khác nhau (mẹ nấu bằng gạo tấm, bạn nấu bằng gạo lứt), bếp khác nhau (gas / điện / cảm ứng), nêm nếm theo khẩu vị. Gửi hộp cơm qua bên kia thành phố → tới nơi không giống món bên đây làm.
>
> **Có Docker**: giống như **hộp cơm công nghiệp đóng gói sẵn**. Nhà máy làm theo công thức chuẩn, đóng vào hộp niêm phong. Bạn nhận hộp, hâm trong lò vi sóng 2 phút — **ở Hà Nội, Sài Gòn, hay Tokyo, hộp đó cho ra cùng một bữa ăn**.

Trong analogy này:

| Docker | Hộp cơm |
| --- | --- |
| **Image** | Hộp cơm **chưa hâm** — đóng gói sẵn, có thể cất tủ lạnh, copy cho người khác. |
| **Container** | Hộp cơm **đang hâm/đang ăn** — một phiên bản cụ thể của hộp cơm đó. |
| **Dockerfile** | **Công thức chế biến** — tài liệu nhà máy dùng để làm ra hộp cơm. |
| **Registry** (Docker Hub) | **Siêu thị** — nơi mua các loại hộp cơm có sẵn. |
| **Docker Engine** | **Nhà máy + dây chuyền hâm cơm** — hạ tầng để làm và hâm hộp cơm. |

Từ một **image** (hộp cơm chưa hâm), bạn có thể tạo ra nhiều **container** (nhiều hộp đang ăn). Bạn ăn xong hộp này (container stop), hộp cơm nguyên gốc (image) vẫn còn trong tủ lạnh — mai hâm hộp mới.

## 🆚 Image vs Container — đừng nhầm

Lỗi hiểu phổ biến của người mới. Hãy so sánh rõ:

| | Image | Container |
| --- | --- | --- |
| **Là gì** | Bản chụp bất biến (read-only) | Instance đang chạy từ image |
| **Analogy** | Công thức / hộp cơm chưa hâm | Mẻ bánh đang nướng / hộp cơm đang ăn |
| **Số lượng** | Thường 1 image | Từ 1 image có thể tạo **nhiều container** |
| **Thay đổi được không** | Không (muốn đổi phải build image mới) | Có (process trong container ghi file, log) |
| **Chiếm chỗ** | Tính trên disk | Tính trên RAM (khi đang chạy) |
| **Lệnh làm việc với** | `docker pull`, `docker build`, `docker images` | `docker run`, `docker stop`, `docker ps` |

> [!TIP]
> **Mental model nhanh:** Image là **danh từ**. Container là **động từ của image đó đang xảy ra**.

```mermaid
flowchart LR
    DH[Docker Hub<br/>registry] -->|pull| IMG[Image<br/>nginx:alpine<br/>trên máy bạn]
    IMG -->|run| C1[Container 1<br/>đang chạy]
    IMG -->|run| C2[Container 2<br/>đang chạy]
    IMG -->|run| C3[Container 3<br/>đang chạy]

    style DH fill:#d1ecf1,stroke:#0c5460,color:#000
    style IMG fill:#fff3cd,stroke:#856404,color:#000
    style C1 fill:#d4edda,stroke:#155724,color:#000
    style C2 fill:#d4edda,stroke:#155724,color:#000
    style C3 fill:#d4edda,stroke:#155724,color:#000
```

Một image `nginx:alpine` có thể tạo ra 3 container cùng lúc trên máy bạn, mỗi container phục vụ một trang web khác nhau — không đụng nhau vì **mỗi container cách ly**.

## 🏠 Cô lập — vì sao container "không thấy nhau"

Hai container cùng image nghĩa là chúng có cùng "nội dung gốc", nhưng **mỗi container có một ngăn ghi riêng**. Analogy:

> [!IMPORTANT]
> **Analogy — hai căn hộ chung cư**
>
> Hai căn 10A và 10B có cùng **thiết kế gốc** (cùng floorplan, cùng tường, cùng cửa — đây là "image"). Nhưng 10A sơn tường xanh, bày ghế sofa; 10B sơn tường vàng, bày bàn làm việc. Nhà 10A không thấy đồ nhà 10B. Mỗi căn có **cửa riêng** (network riêng), **điện nước riêng** (process riêng), **nội thất riêng** (filesystem riêng).

Trong Docker:

- Container A ghi file vào `/tmp/demo` — chỉ A thấy.
- Container B chạy cùng image, tìm `/tmp/demo` — **không có**.
- Container A mở port 80 nội bộ — B cũng có thể mở port 80 nội bộ, không xung đột, vì mỗi bên có network namespace riêng.
- Container A chạy process ID 1 là nginx — B cũng có PID 1 là nginx, không trùng, vì PID của A và B tách biệt.

Nghe như VM? Khác ở chỗ container **nhẹ hơn VM rất nhiều**. Xem phần dưới.

## 🪶 Container vs VM — khác nhau thế nào

Nhiều người tưởng Docker là "VM nhẹ". Không đúng. Cơ chế dưới khác hẳn:

| | VM (Virtual Machine) | Container |
| --- | --- | --- |
| **Chứa gì** | Cả hệ điều hành (kernel + userland) | Chỉ app + thư viện cần |
| **Chia sẻ** | Mỗi VM có kernel riêng | Các container **dùng chung kernel** của host |
| **Dung lượng** | GB (vài chục) | MB (vài trăm — vài trăm MB) |
| **Khởi động** | Vài phút (boot OS) | Vài giây hoặc mili-giây |
| **Cô lập** | Rất mạnh (kernel tách biệt) | Mạnh nhưng chia sẻ kernel |
| **Dùng khi nào** | Chạy OS khác hẳn, security cực cao | App có cùng OS family (Linux), ưu tiên tốc độ & dung lượng |

> [!NOTE]
> Trên Mac, như bạn đã biết từ [module 00](00-setup.vi.md), OrbStack chạy **một VM Linux** làm nền, sau đó các container chạy trong VM đó. Vậy nên trên Mac, Docker thực ra là "VM-trong-đó-có-nhiều-container" — nhưng bạn không thấy VM đó.

```mermaid
flowchart TB
    subgraph VM["Cách VM"]
        H1[Host OS] --> HV[Hypervisor]
        HV --> VM1[VM 1: full OS]
        HV --> VM2[VM 2: full OS]
        VM1 --> A1[App 1]
        VM2 --> A2[App 2]
    end
    subgraph CT["Cách Container"]
        H2[Host OS + Kernel] --> ENG[Docker Engine]
        ENG --> C1[Container 1<br/>App + thư viện]
        ENG --> C2[Container 2<br/>App + thư viện]
        ENG --> C3[Container 3<br/>App + thư viện]
    end

    style VM fill:#f8d7da,stroke:#721c24,color:#000
    style CT fill:#d4edda,stroke:#155724,color:#000
```

Bên trái (VM): 3 OS chạy chồng lên nhau — nặng. Bên phải (Container): 1 OS, nhiều app cách ly dùng chung kernel — nhẹ.

## 🧑‍🍳 Mình làm việc với Docker qua ba "đối tượng"

Hầu hết các lệnh Docker xoay quanh 3 đối tượng:

### 1. Image

```mermaid
flowchart LR
    Hub[Docker Hub] -->|docker pull| Local[Image trên máy]
    DF[Dockerfile] -->|docker build| Local
    Local -->|docker push| Hub

    style Hub fill:#d1ecf1,stroke:#0c5460,color:#000
    style DF fill:#fff3cd,stroke:#856404,color:#000
    style Local fill:#d4edda,stroke:#155724,color:#000
```

- **Pull** image từ Docker Hub về (ví dụ `docker pull nginx:alpine`).
- **Build** image mới từ Dockerfile (ví dụ `docker build -t my-app .`).
- **Push** image lên Hub để chia sẻ (ví dụ `docker push my-company/my-app`).

### 2. Container

```mermaid
flowchart LR
    I[Image] -->|docker run| Running[Container running]
    Running -->|docker stop| Stopped[Container exited<br/>vẫn tồn tại]
    Stopped -->|docker start| Running
    Stopped -->|docker rm| Gone[Xoá hẳn]

    style I fill:#fff3cd,stroke:#856404,color:#000
    style Running fill:#d4edda,stroke:#155724,color:#000
    style Stopped fill:#d1ecf1,stroke:#0c5460,color:#000
    style Gone fill:#f8d7da,stroke:#721c24,color:#000
```

- **Run** tạo container mới từ image.
- **Stop** dừng container (nhưng vẫn giữ — có thể start lại).
- **Start** khởi động lại container đã dừng.
- **Rm** xoá container (mất hẳn).

### 3. Volume (bài sau)

Nơi container lưu dữ liệu không mất khi container bị xoá. Chi tiết ở [module 05](05-volume-va-du-lieu.vi.md).

Ba đối tượng này là 80% công việc hàng ngày. Các thứ khác (network, compose, secret) xây lên trên.

## 🎬 Scenario — QA test app Python trên 2 phiên bản database

Giả sử bạn là QA tester app bán vé. App dùng PostgreSQL. Bạn cần test:
- Trên PostgreSQL **14** (phiên bản đang chạy production)
- Trên PostgreSQL **16** (phiên bản dev team đang muốn nâng cấp)

**Cách cũ, không Docker:**
1. Cài PostgreSQL 14 trên Mac. Tạo database. Load seed data. Chạy test suite → ghi kết quả.
2. Gỡ PostgreSQL 14 (hoặc stop service — mà vẫn chiếm port).
3. Cài PostgreSQL 16. Lại tạo database, lại load seed. Chạy test → ghi kết quả.
4. 2 hôm sau có patch cho PG 14, muốn test lại → cài lại từ đầu.

Thời gian tiêu tốn: **nửa ngày** chỉ để setup, chưa test gì.

**Cách Docker:**
```bash
# PostgreSQL 14 chạy trên port 5432 của Mac
docker run -d --name pg14 -e POSTGRES_PASSWORD=lab -p 5432:5432 postgres:14
# PostgreSQL 16 chạy trên port 5433 của Mac
docker run -d --name pg16 -e POSTGRES_PASSWORD=lab -p 5433:5432 postgres:16
```

**Giải thích cờ** (chưa cần hiểu hết, module sau dạy kỹ):
- `-d` = chạy nền (detached), không giữ Terminal.
- `--name pg14` = đặt tên dễ nhớ cho container.
- `-e POSTGRES_PASSWORD=lab` = đặt biến môi trường `POSTGRES_PASSWORD`. Image postgres yêu cầu cái này.
- `-p 5432:5432` = chuyển cổng 5432 máy Mac vào cổng 5432 trong container. Với PG 16, ta dùng `5433:5432` — cổng 5433 trên Mac (khác với PG 14) nhưng vẫn vào cổng 5432 bên trong (PostgreSQL mặc định chạy ở 5432 trong container).
- `postgres:14` = tên image + tag (phiên bản).

Giờ bạn có **2 PostgreSQL chạy cùng lúc**, không đụng nhau. Test xong, dọn trong 10 giây:

```bash
docker rm -f pg14 pg16        # -f = force, stop và rm trong 1 lệnh
```

Không có file rác, không có service còn chạy nền. Hôm sau cần lại, chạy đúng 2 lệnh `docker run` trên — 10 giây có môi trường.

**Thời gian tiêu tốn với Docker:** **~1 phút**.

> [!TIP]
> Đây là lý do QA ở nhiều team hiện nay **bắt buộc** biết Docker cơ bản — không phải để code, mà để tự dựng môi trường test, giảm thời gian "chờ dev setup cho".

## 🏢 Docker giúp gì cho công việc QA cụ thể

Tổng kết các kịch bản QA hưởng lợi từ Docker:

| Việc QA | Trước Docker | Với Docker |
| --- | --- | --- |
| Test trên nhiều phiên bản DB | Cài đi cài lại, nửa ngày | 2 lệnh, 1 phút |
| Reset môi trường về trạng thái sạch | Khó, sợ còn sót dữ liệu | `docker compose down -v && up -d` |
| Dựng lại môi trường test từ zero | Đọc wiki cài 10 thứ | 1 lệnh `docker compose up` |
| Chạy test song song, không đụng data | Rất khó | Mỗi stack 1 project name, parallel vô tư |
| Chạy E2E test (Playwright) giống hệt trên máy & CI | Cài browser bản khác là test khác | Dùng chung image Playwright |
| Debug "tại sao trên máy anh chạy mà em không" | Mất hàng tiếng | Container cùng image = cùng behavior |

Không phải việc nào QA cũng cần Docker. Nhưng khi gặp 1 trong các kịch bản trên, Docker **rút ngắn giờ xuống phút**.

## 🧪 Lab chaos — "Biết Docker là gì rồi, thử giải thích cho sếp xem"

Lab này không có lệnh gõ — là lab **tư duy**. Mục đích: xem bạn có mental model đủ vững để **giải thích lại không**.

### Act 1 — Sếp hỏi: "Docker là gì?"

Giả sử sếp (không technical lắm) hỏi bạn trong giờ nghỉ cà phê: "Nghe mọi người nói Docker suốt, thực ra Docker là cái gì?"

Bạn có **30 giây** để trả lời bằng lời thường, không dùng từ "container" hay "image".

> [!NOTE]
> **Gợi ý câu trả lời** (dạng analogy):
> "Docker là cách đóng gói một app cùng với mọi thứ nó cần để chạy — thư viện, cấu hình, phiên bản phần mềm — vào một 'hộp' tiêu chuẩn. Giống hộp cơm đóng gói sẵn: ở đâu cũng hâm là ra cùng một bữa. Nhờ đó, dev đưa app cho QA/ops, mọi người chạy giống hệt nhau, không còn 'trên máy em chạy được'."

### Act 2 — Sếp hỏi tiếp: "Khác VM ở chỗ nào?"

Hồi trước sếp làm IT, biết VM. Giờ muốn hiểu vì sao Docker khác.

> [!NOTE]
> **Gợi ý câu trả lời**:
> "VM giống chung cư mà mỗi căn có **hạ tầng điện nước tủ lạnh riêng từ đầu** — nặng. Container giống chung cư mà các căn **dùng chung hạ tầng tòa nhà** (kernel của hệ điều hành) nhưng mỗi căn vẫn đóng cửa riêng, đồ đạc riêng. Vì dùng chung hạ tầng, container nhẹ hơn, khởi động trong vài giây, 1 máy chạy được nhiều chục container."

### Act 3 — Đồng nghiệp QA hỏi: "Em có cần học Docker không? Em chỉ test UI thôi."

Đồng nghiệp ngồi cạnh, cũng QA, hơi ngại học thêm thứ mới.

> [!NOTE]
> **Gợi ý câu trả lời**:
> "Có, học cơ bản thôi — không cần sâu. Lý do chính không phải để code, mà để **tự dựng môi trường test** mà không phải chờ dev. Ví dụ, em cần test app trên PostgreSQL 14 và 16 song song — không Docker thì mất nửa ngày cài đặt, với Docker thì 1 phút. Hay khi env test bị hỏng dữ liệu, không Docker em phải báo DevOps, với Docker em tự reset `docker compose down -v && up -d`, 10 giây có env sạch. Giúp em **chủ động hơn trong công việc**, không bị ách tắc."

### Act 4 — Tự kiểm tra bằng viết

Mở Notes app (hoặc giấy). Viết câu trả lời của **bản thân bạn** cho 3 câu trên — không nhìn gợi ý. Nếu viết ra mà có từ "thuật ngữ không chắc" hoặc "phải tra lại" — quay lên đầu module, đọc lại phần tương ứng.

> [!IMPORTANT]
> **Nguyên tắc học tốt:** bạn chưa thực sự hiểu một khái niệm cho tới khi **giải thích được bằng lời cho người ngoài ngành**. Nếu phải dùng thuật ngữ chuyên môn mới nói được, bạn đang nhắc lại, chưa hiểu.

## ✅ Check — bạn đã sẵn sàng cho Module 02?

- [ ] Bạn giải thích được "image khác container ở chỗ nào" bằng analogy (hộp cơm, chung cư, công thức…) không dùng từ chuyên môn Docker.
- [ ] Bạn hiểu vì sao từ **một** image có thể tạo **nhiều** container, và chúng cô lập nhau.
- [ ] Bạn phân biệt được container với VM (ít nhất 2 điểm khác biệt).
- [ ] Bạn liệt kê được ít nhất 2 kịch bản QA mà Docker có ích thật sự.
- [ ] Bạn hiểu 3 đối tượng chính bạn làm việc với trong Docker: image, container, volume (volume học sau).

Pass hết → chuyển sang Module 02. Chưa pass 1-2 mục → quay lại đọc section tương ứng, hoặc tìm bạn kể cho họ nghe.

## 📚 Đọc thêm

- [Docker Docs — What is a container](https://docs.docker.com/learn/content/what-is-a-container/) — chính thức, cô đọng.
- [Docker Docs — Docker overview](https://docs.docker.com/get-started/overview/) — kiến trúc tổng quan.
- Video YouTube: *"Docker in 100 Seconds"* của Fireship — hình dung nhanh.

---

**Tiếp theo:** [Module 02 — Container đầu tiên](02-container-dau-tien.vi.md)
