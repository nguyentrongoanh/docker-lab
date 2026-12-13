# 3. Dockerfile và build — Tự "nấu" image của bạn

**Mục tiêu:** Sau module này, bạn **đọc được một Dockerfile thật từ trên xuống**, hiểu mỗi chỉ thị (`FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD`) làm gì **lúc build vs lúc run**, tự build được image từ Dockerfile, và biết **thứ tự dòng** trong Dockerfile ảnh hưởng thời gian build thế nào (build cache). Cuối cùng bạn biết dùng **multi-stage build** để image cuối gọn chỉ còn phần chạy, không kéo theo compiler.

Đây là module đầu tiên bạn tạo image "của riêng bạn" — không chỉ chạy image người khác.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Dockerfile** | File text tên **đúng là `Dockerfile`** (không đuôi), ghi cách build một image. Giống công thức nấu ăn. |
| **Image** | Kết quả cuối của build. Dùng để tạo container (xem [Module 01](01-docker-la-gi.vi.md)). |
| **Instruction** (chỉ thị) | Một dòng trong Dockerfile viết hoa (`FROM`, `COPY`...). Mỗi dòng làm một việc. |
| **Layer** (tầng) | Một "lát bánh" của image. Mỗi chỉ thị thường tạo một layer. |
| **Base image** | Image khởi điểm, chọn bằng `FROM`. Ví dụ `python:3.12-slim`, `node:20-alpine`, `nginx:alpine`. |
| **Build context** | Thư mục bạn truyền cho `docker build` (thường là `.` — thư mục hiện tại). Mọi `COPY` lấy file từ đây. |
| **Tag** | Nhãn gắn với image, dạng `name:version`. Ví dụ `my-app:v1`. Thiếu `:tag` thì Docker đặt mặc định `:latest`. |
| **Build cache** | Cơ chế Docker **nhớ** layer đã build. Nếu input không đổi, Docker tái dùng layer cũ — nhanh gấp 10-100 lần. |
| **Cache hit / Cache miss** | Hit = tái dùng được layer cũ. Miss = phải build lại layer đó. |
| **.dockerignore** | File tên **đúng là `.dockerignore`** (có dấu chấm đầu), liệt kê file/thư mục **không** gửi vào build context. Giống `.gitignore`. |
| **Multi-stage** | Dockerfile có **nhiều `FROM`**, mỗi `FROM` là một "giai đoạn". Image cuối chỉ lấy phần cần. |
| **Build time vs Run time** | Build time = lúc `docker build` chạy. Run time = lúc container chạy từ image. Hai thế giới tách biệt. |
| **ENTRYPOINT / CMD** | Hai chỉ thị xác định "container chạy lệnh gì khi start". CMD dễ hơn, dùng trước. |

## 🎯 Khái niệm cốt lõi — Dockerfile là "công thức nấu ăn"

### 🍱 Analogy — Dockerfile = công thức món ăn

> [!IMPORTANT]
> **Analogy — Dockerfile và nhà bếp**
>
> Bạn muốn làm 1000 hộp cơm bò kho giống hệt nhau, giao cho 10 nhà hàng. Mỗi lần có người order "cho tôi hộp cơm đó" bạn phải nấu ra đúng y hệt.
>
> Giải pháp: viết một **công thức** chi tiết:
> 1. Bắt đầu với **nồi và bếp sạch** (base image = `FROM`).
> 2. **Vào bếp số 3** (`WORKDIR`).
> 3. **Lấy nguyên liệu từ tủ** (COPY — mang nguyên liệu từ tủ lạnh nhà bạn vào bếp).
> 4. **Nấu theo các bước** (RUN — thao tác trong bếp, lúc chuẩn bị).
> 5. **Dặn người nhận**: "Khi bạn hâm hộp này, nhớ hâm trong 2 phút" (CMD — dặn lúc "chạy").
>
> **Image** là **hộp cơm đã đóng gói** (sản phẩm từ công thức). **Container** là **hộp cơm đang được hâm** (một lần chạy của image).

Điểm quan trọng nhất: **công thức đọc một lần để làm ra hộp cơm**. Khách ăn hộp cơm không đọc lại công thức. Tương tự:

- **Dockerfile đọc một lần lúc `docker build`** → sinh ra image.
- **Container chạy image** không đọc Dockerfile — chỉ chạy `CMD`.

## 📜 5 chỉ thị cốt lõi — giải thích từng cái

Tất cả Dockerfile bạn sẽ gặp đều xoay quanh 5 chỉ thị này. Học thuộc nghĩa trước khi viết.

### `FROM image:tag` — chọn "nền bếp"

```dockerfile
FROM python:3.12-slim
```

**Nghĩa**: bắt đầu với image `python:3.12-slim` làm nền. Mọi thứ phía dưới xây lên trên nó.

**Analogy**: thay vì "mua nồi, mua bếp, đi học nấu ăn Thái"... bạn **thuê sẵn một nhà bếp Thái đã trang bị đầy đủ** rồi chỉ việc nêm nếm.

Các base image phổ biến:

| Image | Chứa gì | Size | Dùng khi |
| --- | --- | --- | --- |
| `alpine:3.22` | Linux tối giản | ~8 MB | Base cực nhẹ, phải tự cài gì cần |
| `debian:slim` | Debian gọn | ~30 MB | Trung tính, nhiều package |
| `ubuntu:24.04` | Ubuntu đầy đủ | ~80 MB | Khi cần hệ sinh thái Ubuntu |
| `python:3.12-slim` | Debian + Python 3.12 | ~50 MB | App Python |
| `node:20-alpine` | Alpine + Node 20 | ~45 MB | App Node.js |
| `nginx:alpine` | Alpine + nginx | ~20 MB | Serve static files |

> [!TIP]
> **Luôn ghi tag cụ thể**, không dùng `python` trần (ngầm `:latest`). `latest` di động — hôm nay là 3.12, mai có thể là 3.13 → build không reproducible. `python:3.12-slim` thì giữ ổn định.

### `WORKDIR /path` — đổi thư mục làm việc

```dockerfile
WORKDIR /app
```

**Nghĩa**: từ đây về sau, mọi lệnh trong Dockerfile chạy với thư mục hiện tại là `/app`. Nếu `/app` chưa có, tự tạo.

**Analogy**: "chuyển sang bàn số 3 trong bếp, mọi việc tiếp theo làm trên bàn đó".

Tương đương `cd /app` nhưng áp dụng cho các chỉ thị sau — **và cho cả process khi container chạy**. Nghĩa là khi container start, nó đang ở `/app`.

> [!NOTE]
> Đừng viết `RUN mkdir -p /app && cd /app`. Dùng `WORKDIR /app` — ngắn hơn, đúng pattern.

### `COPY nguồn đích` — mang file từ máy bạn vào image

```dockerfile
COPY requirements.txt /app/requirements.txt
COPY ./src /app/src
COPY . .
```

**Nghĩa**: sao chép file/thư mục **từ build context** (xem phần dưới) **vào image**. Chỉ chạy lúc build.

**Analogy**: "lấy túi nguyên liệu từ nhà bạn, đặt lên bàn bếp".

Cú pháp: `COPY <nguồn trên host> <đích trong image>`. Đích là tuyệt đối hoặc tương đối với `WORKDIR`.

Ví dụ `COPY . .` (hai dấu chấm) nghĩa là: "copy mọi thứ trong build context (`.`) vào thư mục hiện tại trong image (`.`)" — thường là `WORKDIR`.

### `RUN lệnh` — thực thi lệnh **lúc build**

```dockerfile
RUN pip install -r requirements.txt
RUN apt-get update && apt-get install -y curl
```

**Nghĩa**: chạy một lệnh shell **khi build**. Kết quả (file mới, package mới cài) nằm vĩnh viễn trong image.

**Analogy**: "nấu bò kho trên bếp" — sau khi xong, bò kho nằm trong hộp cơm sẵn sàng.

> [!IMPORTANT]
> `RUN` chạy **MỘT LẦN** lúc build, không chạy khi container start. Đây là lỗi nhầm lẫn #1 của người mới.

### `CMD ["executable", "arg1", "arg2"]` — lệnh mặc định lúc chạy

```dockerfile
CMD ["python", "app.py"]
CMD ["nginx", "-g", "daemon off;"]
```

**Nghĩa**: **ghi chú** lệnh mặc định khi container start. Không chạy lúc build.

**Analogy**: dán giấy trên nắp hộp cơm: "Hướng dẫn hâm: lò vi sóng 2 phút, lửa vừa". Giấy không tự hâm cơm — chỉ là hướng dẫn cho người sẽ hâm.

Khi `docker run image`, Docker đọc CMD và thực thi. Có thể override:
```bash
docker run my-app                     # chạy CMD mặc định (python app.py)
docker run my-app python --version    # override thành "python --version"
```

> [!TIP]
> **Luôn dùng dạng array** `CMD ["cmd", "arg"]` (JSON array), KHÔNG dùng `CMD cmd arg` dạng string. Dạng string chạy qua shell và SIGTERM không tới được process — khi `docker stop` nó sẽ phải chờ đủ 10 giây rồi SIGKILL.

### Bảng tổng kết — chỉ thị nào "khi nào"

| Chỉ thị | Chạy lúc build | Chạy lúc run | Để làm gì |
| --- | :---: | :---: | --- |
| `FROM` | ✅ | ❌ | Chọn base image |
| `WORKDIR` | ✅ (tạo folder) | ✅ (process start ở đây) | Đổi "cwd" cho các chỉ thị sau |
| `COPY` | ✅ | ❌ | Mang file vào image |
| `RUN` | ✅ | ❌ | Chạy lệnh để sửa image (cài package, biên dịch) |
| `CMD` | ❌ (chỉ metadata) | ✅ | Lệnh mặc định khi `docker run` |
| `ENV` | ✅ (set biến) | ✅ (biến có trong container) | Biến môi trường |
| `EXPOSE` | ❌ (chỉ ghi chú) | ❌ | Tài liệu: container listen port nào |

Nhớ cột **"Chạy lúc build"** — đây là ranh giới quan trọng nhất.

## 🧰 `docker build` — biến Dockerfile thành image

Cú pháp:

```bash
docker build -t my-app:v1 .
# -t my-app:v1    = đặt tag cho image (name:version)
# .               = build context (thư mục hiện tại — mọi COPY lấy file từ đây)
```

### Build context — dấu `.` ở cuối là gì?

Đây là chỗ nhiều người bối rối. `.` **không** phải "chạy Dockerfile trong thư mục hiện tại". Nó là **đường dẫn tới build context** — thư mục Docker sẽ đóng gói (tar) và gửi cho Engine.

```mermaid
flowchart LR
    DF[Dockerfile<br/>trên Mac] --> CLI[docker build -t app .]
    Ctx[Build context<br/>thư mục .] -->|tar + gửi| Eng[Engine]
    CLI -->|hướng dẫn build| Eng
    Eng -->|tạo| IMG[Image: app:latest]

    style DF fill:#fff3cd,stroke:#856404,color:#000
    style Ctx fill:#d1ecf1,stroke:#0c5460,color:#000
    style Eng fill:#d4edda,stroke:#155724,color:#000
    style IMG fill:#f8d7da,stroke:#721c24,color:#000
```

Mọi `COPY` trong Dockerfile chỉ lấy file **nằm trong build context**. Nếu file bạn cần nằm ngoài, `COPY` sẽ lỗi `no such file or directory`.

> [!CAUTION]
> Nếu build context là `.` và thư mục hiện tại chứa `node_modules` (vài trăm MB), `.git` (vài GB history), hoặc video test — Docker **gửi hết vào daemon**. Build chậm kinh khủng. Output sẽ in `transferring context: 2.3GB` — đó là tín hiệu **ĐỎ**. Sửa bằng `.dockerignore` (phần dưới).

### `.dockerignore` — loại file khỏi build context

Tạo file tên `.dockerignore` (dấu chấm đầu) ngang hàng Dockerfile:

```
node_modules
.git
*.log
dist/
.env
.env.local
__pycache__
*.pyc
.DS_Store
.vscode
test-data/
*.mp4
```

Cú pháp y hệt `.gitignore`. Mọi file match pattern sẽ **không** vào build context — không tốn thời gian transfer, không làm bẩn cache.

> [!TIP]
> Mọi dự án Docker **luôn** có `.dockerignore`. Tạo ngay sau khi tạo Dockerfile, đừng chờ build chậm mới thêm.

## 🎬 Scenario — "Dockerfile đầu tiên cho một trang web tĩnh"

**WHO:** Bạn, QA, muốn đóng gói một trang HTML tĩnh để test team design responsive.
**WHAT:** Một thư mục `my-site/` có file `index.html` và `style.css`.
**WHEN:** Thứ Ba chiều, chuẩn bị cho buổi review thứ Tư.

Tạo thư mục và file giả:

```bash
mkdir -p ~/docker-lab/my-site && cd ~/docker-lab/my-site
```

Tạo `index.html`:

```bash
cat > index.html <<'EOF'
<!doctype html>
<html>
  <head><title>Lab Site</title><link rel="stylesheet" href="style.css"></head>
  <body><h1>Chào từ container!</h1></body>
</html>
EOF
```

Tạo `style.css`:

```bash
cat > style.css <<'EOF'
body { font-family: sans-serif; padding: 2rem; background: #fef9e7; }
h1   { color: #b7950b; }
EOF
```

Tạo `Dockerfile`:

```bash
cat > Dockerfile <<'EOF'
FROM nginx:alpine
# dùng nginx nhẹ để serve file tĩnh

WORKDIR /usr/share/nginx/html
# nginx mặc định serve thư mục này

COPY index.html .
COPY style.css .
# mang 2 file từ build context vào thư mục nginx serve

EXPOSE 80
# ghi chú: container sẽ listen port 80 (nginx mặc định)

# Không cần CMD — image nginx:alpine đã có CMD ["nginx", "-g", "daemon off;"] sẵn
EOF
```

Tạo `.dockerignore`:

```bash
cat > .dockerignore <<'EOF'
Dockerfile
.dockerignore
.git
*.log
.DS_Store
EOF
```

Build:

```bash
docker build -t my-site:v1 .
# -t my-site:v1  = tag
# .              = build context (thư mục hiện tại)
```

Output (rút gọn):

```
[+] Building 2.3s (9/9) FINISHED
 => [internal] load build definition from Dockerfile              0.0s
 => [internal] load .dockerignore                                 0.0s
 => [internal] load metadata for docker.io/library/nginx:alpine   1.1s
 => [1/4] FROM docker.io/library/nginx:alpine                     0.8s
 => [internal] load build context                                 0.0s
 => => transferring context: 253B
 => [2/4] WORKDIR /usr/share/nginx/html                           0.1s
 => [3/4] COPY index.html .                                       0.1s
 => [4/4] COPY style.css .                                        0.0s
 => exporting to image                                            0.1s
 => => writing image sha256:abc123...                             0.0s
 => => naming to docker.io/library/my-site:v1                     0.0s
```

**Đọc output**: Docker chạy từng chỉ thị theo thứ tự `[1/4]`, `[2/4]`... Mỗi bước sinh ra một layer. Số `253B` là build context size — nhỏ xíu vì chỉ 2 file HTML/CSS + Dockerfile (đã bị `.dockerignore` loại bỏ).

Chạy thử:

```bash
docker run -d --rm --name site-test -p 127.0.0.1:8080:80 my-site:v1
# Mở http://127.0.0.1:8080 → thấy trang "Chào từ container!" với nền vàng
docker stop site-test
```

🎉 **Bạn vừa tạo image của riêng bạn**. Không chỉ dùng image người khác.

## 🔍 `docker images` và `docker history`

Xem danh sách image local:

```bash
docker images
# REPOSITORY   TAG       IMAGE ID       CREATED        SIZE
# my-site      v1        a1b2c3d4e5f6   30 seconds ago 23MB
# nginx        alpine    9f8e7d6c5b4a   2 weeks ago    23MB
```

Chú ý `my-site:v1` chỉ **23MB** — bằng `nginx:alpine` cộng vài KB (2 file HTML/CSS). Docker chia sẻ layer giữa image có chung base.

Xem layer của một image:

```bash
docker history my-site:v1
# IMAGE          CREATED          CREATED BY                                      SIZE
# a1b2c3d4e5f6   30 seconds ago   COPY style.css . # buildkit                     120B
# <missing>      30 seconds ago   COPY index.html . # buildkit                    200B
# <missing>      30 seconds ago   WORKDIR /usr/share/nginx/html                   0B
# <missing>      2 weeks ago      CMD ["nginx" "-g" "daemon off;"]                0B
# <missing>      2 weeks ago      EXPOSE map[80/tcp:{}]                           0B
# ... (các layer của nginx:alpine)
```

Đọc từ **dưới lên** = thứ tự build gốc. Layer trên cùng = layer mới nhất bạn thêm (COPY style.css). Dùng để debug: "image sao to thế?" — tìm layer size lớn bất thường.

## ⚡ Build cache — vì sao build lần 2 nhanh gấp 100 lần

Chạy lại `docker build -t my-site:v1 .` ngay — không đổi gì. Output:

```
[+] Building 0.4s (9/9) FINISHED
 => [1/4] FROM docker.io/library/nginx:alpine                     0.0s
 => CACHED [2/4] WORKDIR /usr/share/nginx/html                    0.0s
 => CACHED [3/4] COPY index.html .                                0.0s
 => CACHED [4/4] COPY style.css .                                 0.0s
```

Chú ý từ **`CACHED`** — Docker nhận ra input không đổi, dùng lại layer cũ. Build xong trong 0.4 giây thay vì 2.3.

### Cơ chế: hash input của mỗi chỉ thị

Với mỗi chỉ thị Docker tính **hash**:
- `FROM nginx:alpine` → hash của image base
- `WORKDIR /xxx` → hash của chuỗi chỉ thị
- `COPY file đích` → hash của **nội dung file nguồn**
- `RUN lệnh` → hash của chuỗi lệnh

Nếu hash khớp với lần build trước → **cache hit**, dùng lại layer.
Nếu hash khác → **cache miss**, build lại layer đó **VÀ mọi layer phía dưới**.

> [!IMPORTANT]
> **Cache miss lan xuống dưới**, không lan lên trên. Thay đổi `COPY . .` ở cuối chỉ invalidate layer cuối. Thay đổi `FROM` invalidate tất cả.

### 🍱 Analogy — Dây chuyền nấu ăn

> [!IMPORTANT]
> Hình dung dây chuyền 5 bước nấu bò kho: rửa thịt → ướp → xào → hầm → nêm.
>
> Nếu bạn đổi **cách nêm** (bước 5), bạn không phải rửa lại thịt — chỉ cần nấu lại từ bước nêm. 4 bước đầu "cache hit".
>
> Nhưng nếu đổi **cách ướp** (bước 2), bạn phải xào lại, hầm lại, nêm lại — mọi bước **sau** ướp đều phải làm lại. 3 bước cuối "cache miss".

**Hệ quả**: đặt việc **ít thay đổi** lên trên, việc **hay thay đổi** xuống dưới.

## ❌ Dockerfile ordering kém vs ✅ ordering tốt

Đây là pattern bạn PHẢI biết nếu sau này viết Dockerfile cho app Python/Node.

### ❌ Phiên bản kém

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY . .                             # copy mọi thứ TRƯỚC
RUN pip install -r requirements.txt  # rồi mới cài deps
CMD ["python", "app.py"]
```

**Vấn đề**: mỗi lần bạn sửa 1 dòng trong `app.py`, layer `COPY . .` invalidate → layer `RUN pip install` cũng invalidate theo → pip phải tải và cài lại **tất cả** dependency dù `requirements.txt` không hề đổi. Build mất 60-120 giây mỗi lần.

### ✅ Phiên bản tốt

```dockerfile
FROM python:3.12-slim
WORKDIR /app

# Copy manifest TRƯỚC (ít đổi)
COPY requirements.txt .

# Cài deps TRƯỚC (kết quả cache được)
RUN pip install -r requirements.txt

# Copy code SAU (hay đổi)
COPY . .

CMD ["python", "app.py"]
```

**Lợi ích**: sửa `app.py` chỉ invalidate layer `COPY . .` cuối. `requirements.txt` không đổi → `pip install` giữ cache. Build chỉ mất 2-3 giây.

Quy tắc chung:

```mermaid
flowchart TD
    A[FROM base image] --> B[WORKDIR]
    B --> C[Cài system packages<br/>apt-get / apk]
    C --> D[Copy MANIFEST dependency<br/>requirements.txt / package.json]
    D --> E[Cài dependency<br/>pip install / npm ci]
    E --> F[Copy CODE<br/>COPY . .]
    F --> G[CMD]

    style A fill:#d1ecf1,stroke:#0c5460,color:#000
    style C fill:#d4edda,stroke:#155724,color:#000
    style E fill:#d4edda,stroke:#155724,color:#000
    style F fill:#fff3cd,stroke:#856404,color:#000
    style G fill:#f8d7da,stroke:#721c24,color:#000
```

Mô thức này gọi là **"dependency layer separation"** — và nó là đáp án cho 90% câu hỏi "vì sao Docker build chậm thế".

## 🎬 Scenario — "Dockerfile Python cho API đơn giản"

**WHO:** Bạn, QA, cần đóng gói script Python nhỏ (không phải code chính thức — chỉ mock service để test).
**WHAT:** API đơn giản trả về `{"status": "ok"}`.
**WHEN:** Dựng service mock trong 10 phút trước buổi họp.

Tạo thư mục:

```bash
mkdir -p ~/docker-lab/mock-api && cd ~/docker-lab/mock-api
```

Tạo `app.py`:

```bash
cat > app.py <<'EOF'
from flask import Flask
app = Flask(__name__)

@app.route("/health")
def health():
    return {"status": "ok"}, 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
EOF
```

> [!NOTE]
> Chú ý `host="0.0.0.0"` — bind vào mọi interface **bên trong container**. Nếu bind `127.0.0.1` thì port mapping ra Mac không hoạt động — đây là pitfall phổ biến.

Tạo `requirements.txt`:

```bash
cat > requirements.txt <<'EOF'
flask==3.0.0
EOF
```

Tạo `Dockerfile` (theo pattern ordering tốt):

```bash
cat > Dockerfile <<'EOF'
FROM python:3.12-slim

WORKDIR /app

# 1. Copy manifest TRƯỚC (ít đổi)
COPY requirements.txt .

# 2. Cài deps TRƯỚC (cache được)
RUN pip install --no-cache-dir -r requirements.txt

# 3. Copy code SAU (hay đổi)
COPY app.py .

EXPOSE 8000

CMD ["python", "app.py"]
EOF
```

Tạo `.dockerignore`:

```bash
cat > .dockerignore <<'EOF'
__pycache__
*.pyc
.venv
.env
Dockerfile
EOF
```

Build:

```bash
docker build -t mock-api:v1 .
# Build lần đầu: ~30-40 giây (pull python:3.12-slim + pip install flask)
```

Chạy:

```bash
docker run -d --rm --name mock -p 127.0.0.1:8000:8000 mock-api:v1
curl -i http://127.0.0.1:8000/health
# HTTP/1.1 200 OK
# {"status":"ok"}
docker stop mock
```

🎉 Bạn có API mock dùng được. Mỗi đồng nghiệp có thể `docker run mock-api:v1` để chạy y hệt — không ai phải cài Python hay Flask.

### Chứng minh cache hoạt động

Sửa `app.py` thêm một endpoint:

```bash
cat >> app.py <<'EOF'

@app.route("/ping")
def ping():
    return "pong", 200
EOF
```

Build lại:

```bash
docker build -t mock-api:v1 .
```

Output (rút gọn):

```
 => CACHED [1/5] FROM python:3.12-slim
 => CACHED [2/5] WORKDIR /app
 => CACHED [3/5] COPY requirements.txt .
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt
 => [5/5] COPY app.py .                                           0.1s
```

Chỉ layer **5/5** chạy lại — `pip install` được cache. Build trong **2 giây** thay vì 30-40.

## 🧪 Thí nghiệm — Phá cache deliberately

Bây giờ **cố ý** đổi ordering kém để tận mắt thấy cache miss:

Tạo `Dockerfile.bad` ngang `Dockerfile`:

```bash
cat > Dockerfile.bad <<'EOF'
FROM python:3.12-slim
WORKDIR /app
COPY . .                               # copy mọi thứ TRƯỚC
RUN pip install --no-cache-dir -r requirements.txt   # cài SAU
EXPOSE 8000
CMD ["python", "app.py"]
EOF
```

Build phiên bản xấu:

```bash
docker build -f Dockerfile.bad -t mock-api:bad .
# -f Dockerfile.bad  = dùng file cụ thể, không phải Dockerfile mặc định
```

Sửa `app.py` lần nữa:

```bash
echo "# dummy comment" >> app.py
```

Build lại phiên bản xấu:

```bash
docker build -f Dockerfile.bad -t mock-api:bad .
```

Output: layer `COPY . .` miss (vì app.py đổi), kéo theo `RUN pip install` miss → cài lại flask. Mất 30-40 giây cho một dòng comment thêm vào.

Build phiên bản tốt:

```bash
docker build -t mock-api:v1 .
```

Chỉ layer cuối miss. 2 giây xong.

> [!TIP]
> Mỗi lần bạn thấy build Docker chậm bất thường, chạy `docker build --progress=plain` để xem dòng `CACHED` hay không. Layer nào không `CACHED` mà bạn nghĩ nó phải cache được → **ordering sai**.

## 🏗 Multi-stage build — "bếp sơ chế + bếp phục vụ"

Nhiều app cần **công cụ build** (compiler, bundler, dev tools) khác với **thứ cần để chạy** (chỉ runtime + binary cuối). Dockerfile một tầng kéo cả hai vào image — image cuối 1.2GB cho một app React 500KB.

### 🍱 Analogy — Bếp sơ chế và bếp phục vụ

> [!IMPORTANT]
> **Nhà hàng tốt có 2 khu bếp:**
>
> - **Bếp sơ chế** (back of house): to, bừa bộn, đầy đủ máy xay, máy nhào, lò nướng. Chỉ nhân viên bếp vào. Sau khi làm xong món, món được chuyển ra bếp phục vụ.
> - **Bếp phục vụ** (front of house): gọn, sạch, chỉ có lò hâm và bàn trang trí. Khách thấy đồ ăn ở đây.
>
> **Multi-stage Dockerfile** = 2 bếp. Stage đầu có full compiler (to, bừa); build xong lấy output chuyển sang stage runtime gọn gàng. Khách (end user) chỉ thấy stage runtime.

### Cú pháp

```dockerfile
# Stage 1: BUILD (bếp sơ chế)
FROM node:20 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
# → sinh ra /app/dist với HTML/CSS/JS tĩnh

# Stage 2: RUNTIME (bếp phục vụ)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# --from=build  = lấy file từ stage tên "build" (khai báo bởi AS build)
EXPOSE 80
# Không cần CMD — nginx:alpine đã có sẵn
```

**Image cuối** chỉ có `nginx:alpine` + file `dist` → ~25-50MB. Không có Node, không có npm, không có node_modules, không có source code. Gọn.

### So sánh

| | Single-stage | Multi-stage |
| --- | --- | --- |
| Size image | 1.2GB | 50MB |
| Thời gian pull trên CI/prod | 30s | 2s |
| Chứa gì | Node + npm + source + node_modules + dist | nginx + dist |
| Lộ source code? | ❌ Có | ✅ Không |
| Bề mặt tấn công (CVE) | Lớn | Nhỏ |

Áp dụng tốt cho: React/Vue/Angular build, Go binary, Rust binary, Java JAR, bất cứ thứ gì có bước compile/bundle.

## 🧪 Lab chaos — "Dockerfile sinh ra image to vô lý, tại sao?"

Tình huống: bạn team-lead vừa push một app React mới. Image build ra **1.5GB**. CI build lâu. Bạn được giao điều tra và fix.

### Setup

```bash
mkdir -p ~/docker-lab/chaos03 && cd ~/docker-lab/chaos03
```

Tạo project giả (như React build):

```bash
cat > package.json <<'EOF'
{
  "name": "chaos-app",
  "version": "1.0.0",
  "scripts": {
    "build": "mkdir -p dist && echo '<h1>Hello from chaos lab</h1>' > dist/index.html"
  }
}
EOF

echo 'console.log("source code — không nên vào image final")' > app.js
mkdir -p big-dev-asset && dd if=/dev/zero of=big-dev-asset/sample.bin bs=1M count=20 2>/dev/null
# Giả lập asset dev to 20MB (trong thực tế là node_modules vài trăm MB)
```

### Act 1 — Dev viết Dockerfile "hồn nhiên"

Tạo `Dockerfile` phiên bản hồn nhiên:

```bash
cat > Dockerfile <<'EOF'
FROM node:20
WORKDIR /app
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npx", "serve", "-s", "dist", "-l", "8080"]
EOF
```

Build:

```bash
docker build -t chaos-app:v1 .
docker images chaos-app:v1
# REPOSITORY   TAG   SIZE
# chaos-app    v1    ~1.1GB
```

Hơn 1GB cho một trang HTML 30 bytes. **Tại sao?**

### Act 2 — Điều tra

```bash
docker history chaos-app:v1
# IMAGE   CREATED          CREATED BY                   SIZE
# xxxxxx  10 seconds ago   CMD ["npx" "serve" ...]      0B
# xxxxxx  10 seconds ago   EXPOSE map[8080/tcp:{}]      0B
# xxxxxx  10 seconds ago   RUN npm run build            100B
# xxxxxx  12 seconds ago   COPY . .                     ~21MB    ← asset to đi theo
# xxxxxx  2 weeks ago      /bin/sh -c #(nop)  CMD ...   0B
# xxxxxx  2 weeks ago      ...node install              ~1.1GB   ← node:20 base to
```

Hai thủ phạm:

1. **Base `node:20`** rất to (~1.1GB) — chứa cả Debian + npm + đủ thứ cho dev.
2. **`COPY . .`** kéo cả `big-dev-asset/` (20MB) vào image dù image final không cần.

### Act 3 — Fix bằng `.dockerignore` (bước 1)

Loại asset dev khỏi build context:

```bash
cat > .dockerignore <<'EOF'
big-dev-asset
node_modules
*.log
.git
Dockerfile
.dockerignore
EOF
```

Build lại:

```bash
docker build -t chaos-app:v2 .
docker images chaos-app:v2
# SIZE: ~1.1GB — vẫn to vì base image to
```

20MB bớt được là nhỏ so với 1.1GB base. Cần đổi base.

### Act 4 — Fix bằng multi-stage (bước 2)

Viết lại Dockerfile dùng multi-stage:

```bash
cat > Dockerfile <<'EOF'
# Stage 1: build (bếp sơ chế)
FROM node:20 AS build
WORKDIR /app
COPY package.json ./
# COPY package-lock.json ./  — có thì copy, không có bỏ qua
COPY . .
RUN npm run build

# Stage 2: runtime (bếp phục vụ)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
EOF
```

Build:

```bash
docker build -t chaos-app:v3 .
docker images chaos-app:v3
# SIZE: ~23MB
```

**Từ 1.1GB xuống 23MB** — giảm 50 lần. Chạy thử:

```bash
docker run -d --rm --name chaos-test -p 127.0.0.1:8080:80 chaos-app:v3
curl -s http://127.0.0.1:8080
# <h1>Hello from chaos lab</h1>
docker stop chaos-test
```

Vẫn hoạt động — mà image gọn.

### Act 5 — "Cứu hỏa" — lỡ xoá Dockerfile nhầm

Bạn tự tin, định dọn chaos-app:v1 và v2:

```bash
docker image rm chaos-app:v1 chaos-app:v2
```

Nhưng gõ nhầm:

```bash
rm Dockerfile         # 😱 xoá file source của Dockerfile
```

Có cứu được không?

Image `chaos-app:v3` vẫn còn (ở Docker). Nhưng Dockerfile source (text) mất. Nếu bạn cần build lại hay chia sẻ Dockerfile cho đồng nghiệp:

```bash
docker image history --no-trunc chaos-app:v3
# In ra mọi CMD + chỉ thị tạo image, dưới dạng raw
```

Dòng `CREATED BY` chứa (gần như) nguyên văn các chỉ thị — bạn có thể **reconstruct** Dockerfile từ đây. Không hoàn hảo (mất comment, mất format) nhưng đủ để khôi phục cú pháp cốt lõi.

> [!CAUTION]
> `docker image history` 🟡 khôi phục được **cú pháp** nhưng không có `COPY` detail đầy đủ (chỉ hiện "COPY file:abc123..." với hash). Bài học: **Dockerfile phải nằm trong git**. Mất file source là mất kiến thức, không khôi phục được qua Docker.

### Act 6 — Dọn dẹp

```bash
docker image rm chaos-app:v3
docker image prune                   # dọn image dangling (layer mồ côi)
cd ~ && rm -rf ~/docker-lab/chaos03
```

### Act 7 — Reflection

Trong Notes:

1. Nếu bạn chỉ có thời gian **một** fix (dockerignore HOẶC multi-stage), chọn cái nào? Vì sao?
2. Khi `COPY . .` chạy mỗi build, cache miss ngay cả khi code không đổi. Thủ phạm thường là gì? (Gợi ý: file nào Docker thấy là "mới" mỗi lần `ls`?)
3. Multi-stage build có làm **build lần đầu** chậm hơn single-stage không? Sao?

## ✅ Check — bạn đã sẵn sàng cho Module 04?

- [ ] Bạn viết được một Dockerfile 5-10 dòng cho một app Python/Node đơn giản.
- [ ] Bạn giải thích được mỗi chỉ thị (`FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD`) chạy lúc build hay lúc run.
- [ ] Bạn tạo được `.dockerignore` để loại `node_modules`, `.git`, log khỏi build context.
- [ ] Bạn chỉ ra được vì sao `COPY requirements.txt` trước `COPY . .` quan trọng cho cache.
- [ ] Bạn đọc được output `docker build` và nhận ra dòng `CACHED`.
- [ ] Bạn giải thích được multi-stage build bằng analogy "bếp sơ chế + bếp phục vụ".
- [ ] Bạn biết `docker history` dùng để debug kích thước image và cache.

Pass hết → Module 04. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) — tài liệu chính thức mọi chỉ thị.
- [Docker Docs — Build cache](https://docs.docker.com/build/cache/) — chi tiết cơ chế cache và best practice.
- [Docker Docs — Multi-stage builds](https://docs.docker.com/build/building/multi-stage/) — nâng cao hơn với `--target`, named stage.
- [Docker Docs — .dockerignore](https://docs.docker.com/build/concepts/context/#dockerignore-files) — cú pháp đầy đủ.

---

**Tiếp theo:** [Module 04 — Compose, nhiều service](04-compose-nhieu-service.vi.md)
