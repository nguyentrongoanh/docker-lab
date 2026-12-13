# 17. Rootless Docker & User Namespace

**Mục tiêu:** Sau module này, bạn **hiểu vì sao container chạy as root là nguy hiểm** — cả bên trong lẫn bên ngoài container. Bạn biết cách chạy container as non-root user, cách bật **rootless Docker** để daemon không chạy quyền root, và cách dùng **capability** thay cho `--privileged`. Bạn đã thấy tận mắt một container `--privileged` làm được gì với host, và biết vì sao trong prod **gần như không bao giờ** dùng nó.

Đây là module **đầu tiên** của phần "production-grade". Từ đây trở đi, mọi thứ bạn học sẽ áp dụng được khi đưa Docker ra thật — nơi mà một sai lầm nhỏ về quyền có thể biến thành sự cố bảo mật.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **root / UID 0** | Người dùng "quyền cao nhất" trong Linux. Có thể làm **mọi thứ**: xoá file hệ thống, đọc file người khác, mount ổ đĩa. |
| **non-root user** | Người dùng bình thường (UID > 0, vd 1000). Chỉ làm được việc được phép. |
| **UID / GID** | User ID / Group ID — số định danh user/group trong Linux. `root` = UID 0; user Mac bạn thường UID 501. |
| **Docker daemon** | Process nền (`dockerd`) quản lý container. Mặc định chạy **as root** trên host. |
| **Rootful Docker** | Daemon chạy as root — mặc định. Mạnh nhưng rủi ro. |
| **Rootless Docker** | Daemon chạy as **non-root user**. Nếu bị hack, attacker không có root host. |
| **User namespace** | Kỹ thuật Linux: "ảo hoá" UID — UID 0 bên trong container map thành UID khác (vd 100000) trên host. |
| **userns-remap** | Config của Docker daemon để bật user namespace cho mọi container. |
| **Container escape** | Attacker lọt từ bên trong container ra ngoài host. Hiếm nhưng có xảy ra. |
| **Capability** | Chia nhỏ "quyền root" thành ~40 mảnh (`CAP_NET_ADMIN`, `CAP_SYS_ADMIN`, ...). Cho container đúng mảnh cần, không cho cả bộ. |
| **`--privileged`** | Flag "cho container toàn quyền root trên host". Nguy hiểm, gần như không bao giờ dùng prod. |
| **Bind mount** | Dán thư mục host vào container (đã học [Module 05](05-volume-va-du-lieu.vi.md)). |
| **Privileged port** | Cổng < 1024 (vd 80, 443). Linux yêu cầu root mới bind được. |
| **cap_net_bind_service** | Capability cho phép non-root bind cổng < 1024. |

## 🚪 Vấn đề — ai đang cầm chìa khoá?

Trước khi học cách sửa, phải thấy **rõ** đang sai ở đâu.

**🎬 Scenario — "Container escape ngày thứ Tư"**

- **WHO**: dev team của bạn triển khai stack Node.js lên VPS Ubuntu dùng Docker.
- **WHAT**: một bug trong app Node (dùng thư viện `node-serialize` cũ) cho phép RCE — attacker chạy shell command từ bên trong container.
- **WHEN**: 3h chiều thứ Tư. Monitoring báo: process lạ chạy từ host, không phải container.

Attacker làm được những bước sau:
1. RCE vào container Node → có shell as `root` **bên trong container**.
2. Container Node được chạy `-v /var/run/docker.sock:/var/run/docker.sock` (devops cũ tiện cho nó gọi lại docker API) → attacker có docker socket.
3. Attacker gõ: `docker run --privileged -v /:/host alpine chroot /host sh`.
4. Giờ attacker có **root shell trên host** — cả server của bạn.

Kết quả: SSH key của team bị đọc, /etc/shadow bị copy. Phải rebuild cả VPS, rotate mọi credential.

> [!CAUTION]
> Nguyên nhân gốc không phải "bug trong node-serialize". Nguyên nhân là:
> - **Container chạy as root** (UID 0 bên trong). Nếu chạy as `node` user thì attacker đã không ghi được vào nhiều chỗ.
> - **Daemon chạy as root trên host** (default). Container escape = full host.
> - **Mount docker.sock vào container** — đưa chìa khoá master vào trong.
>
> 3 chỗ sai cộng lại = toàn bộ VPS.

### Analogy — chìa master và chìa phòng

> [!IMPORTANT]
> **Analogy — bảo vệ công ty**
>
> **Default Docker** = công ty thuê **một bảo vệ cầm chìa master key**. Mọi phòng (container) đều mở được. Nếu kẻ xấu đánh lừa anh bảo vệ (container escape) → có chìa master → mở mọi phòng, vào két sắt, lấy sao cũng được.
>
> **Rootless Docker + non-root user** = mỗi nhân viên (container) chỉ có **chìa phòng của mình**. Nếu nhân viên bị đánh lừa, kẻ xấu chỉ vào được 1 phòng — chưa chạm được phòng khác, chưa chạm được két sắt.
>
> **Capability** = chia chìa master thành 40 chìa nhỏ: "chìa mở cửa chính", "chìa mở phòng server", ... Thay vì đưa cả bộ, đưa đúng chìa cần.
>
> **`--privileged`** = nhân viên này **đeo thêm chìa master** để "cho tiện". Đừng làm. Bao giờ cũng tìm chìa nhỏ hơn.

## 👤 Container chạy as root bên trong — vì sao mặc định như vậy?

Phần lớn image official (nginx, postgres, python, node) **mặc định chạy app as `root`** bên trong container. Lý do lịch sử:

1. **Bind cổng < 1024**: nginx mặc định nghe port 80 — Linux chỉ cho `root` mở cổng < 1024.
2. **Cài gói lúc runtime**: `apt-get install` cần root.
3. **Ghi vào thư mục hệ thống**: `/etc`, `/var` thường cần root.

Nhưng trong production:
- **Đừng cài gói runtime** — bake vào image lúc build.
- **Dùng cổng > 1024** trong container (vd 8080), map ra ngoài qua `-p 80:8080`.
- **Đừng ghi `/etc`** — app tự sinh file trong `/app` của user non-root.

Nghĩa là **không có lý do kỹ thuật nào** khiến app phải chạy as root. Đó chỉ là thói quen.

### Kiểm tra app trong container chạy as ai

```bash
docker run --rm nginx:alpine id
# uid=0(root) gid=0(root) groups=0(root)      ← chạy as root, mặc định
```

Giải thích:
- `docker run --rm nginx:alpine id` = chạy container nginx tạm, lệnh `id` in UID/GID của process đang chạy.
- `uid=0(root)` = UID 0 nghĩa là root. Tất cả process nginx trong container này chạy as root.

Giờ thử image "unprivileged":

```bash
docker run --rm nginxinc/nginx-unprivileged id
# uid=101(nginx) gid=101(nginx) groups=101(nginx)
```

Image `nginxinc/nginx-unprivileged` được maintain bởi team nginx chính thức, config sẵn để nghe port **8080** (không cần root). Process chạy as UID 101 — nếu bị hack, attacker chỉ có quyền của user 101 bên trong container, không phải root.

### `USER` directive trong Dockerfile

Để làm image non-root của riêng bạn:

```dockerfile
FROM node:20-alpine

# Tạo user "app" với UID cố định 1000, group 1000.
# Cố định UID để bind mount sau này khớp với host UID.
RUN addgroup -g 1000 app && adduser -D -u 1000 -G app app

WORKDIR /app
COPY --chown=app:app package*.json ./
RUN npm ci --production

COPY --chown=app:app . .

# Chuyển sang user "app" cho mọi lệnh sau (bao gồm CMD chạy container)
USER app

# Dùng cổng > 1024 để không cần root
EXPOSE 3000
CMD ["node", "server.js"]
```

Giải thích từng dòng:
- `RUN addgroup ... && adduser ...` = tạo group `app` (GID 1000) và user `app` (UID 1000), không có password (`-D`). UID 1000 là UID "đầu tiên" của user bình thường trên Linux.
- `COPY --chown=app:app ...` = copy file **và set chủ sở hữu** là user `app`. Nếu không có `--chown`, file sẽ owned by root → user `app` không ghi được.
- `USER app` = **từ dòng này trở đi**, mọi lệnh (`RUN`, `CMD`, `ENTRYPOINT`) chạy as `app`, không as root.
- `EXPOSE 3000` = tài liệu hoá (app nghe 3000) — không cần root vì > 1024.

### Run container as non-root — không cần build lại image

Nếu image bạn dùng chạy as root nhưng bạn muốn chạy as user khác:

```bash
docker run --rm --user 1000:1000 nginx:alpine id
# uid=1000 gid=1000 groups=1000
```

Flag `--user 1000:1000` = **override UID:GID** lúc chạy. Format: `UID:GID`. Có thể dùng tên (`--user app:app`) nếu user tồn tại trong image.

> [!WARNING]
> Override `--user` có thể **break app**. Vd nginx mặc định ghi PID file vào `/var/run/nginx.pid` (chỉ root ghi được). Chạy `--user 1000` → nginx không start. Image `nginx-unprivileged` đã sửa path, nên nó chạy OK.
>
> Khi gặp lỗi `permission denied` sau khi `--user 1000`, nghĩ: "image này có được design cho non-root không?". Nếu không, tìm biến thể unprivileged hoặc tự build.

## 🔁 Bind mount và UID mismatch — lỗi phổ biến

Đây là lỗi 90% dev gặp khi lần đầu dùng non-root container với bind mount.

**🎬 Scenario — "Mac của tôi không ghi được"**

- **WHO**: dev dùng Mac (UID 501) bind mount thư mục `~/code` vào container.
- **WHAT**: container chạy as UID 1000 (user `app`). Container muốn ghi log vào `/app/logs/app.log`.
- **WHEN**: container start, lỗi ngay lập tức.

```bash
docker run --rm \
  -v ~/code:/app \
  --user 1000:1000 \
  node:20-alpine \
  node -e "require('fs').writeFileSync('/app/logs/app.log', 'hi')"
# Error: EACCES: permission denied, open '/app/logs/app.log'
```

**Vì sao?** Thư mục `~/code` trên Mac thuộc UID 501. Container chạy as UID 1000 → UID 1000 không phải chủ của `~/code` → không ghi được.

> [!IMPORTANT]
> Bind mount **không đổi ownership** của file. File owned by UID X trên host sẽ xuất hiện trong container owned by **cùng UID X** (nhưng tên user có thể khác hoặc không có — Linux chỉ nhìn số).
>
> Nếu container user khác UID host user → **permission denied**.

### Cách fix

**Cách 1 — chạy container as UID của host user**:

```bash
docker run --rm \
  -v ~/code:/app \
  --user $(id -u):$(id -g) \
  node:20-alpine \
  node -e "require('fs').writeFileSync('/app/logs/app.log', 'hi')"
# OK, không lỗi
```

- `$(id -u)` = lấy UID của user Mac đang đăng nhập (thường 501).
- `$(id -g)` = lấy GID. Trên Mac, GID `staff` = 20.

**Cách 2 — đổi ownership thư mục host khớp UID container** (chỉ hợp Linux):

```bash
sudo chown -R 1000:1000 ~/code
docker run --rm -v ~/code:/app --user 1000:1000 node:20-alpine ...
```

Trên Mac **không nên** làm cách 2 — nó phá quyền thư mục cá nhân của bạn.

**Cách 3 — dùng named volume thay bind mount** (nếu không cần edit từ host):

```bash
docker volume create app-logs
docker run --rm -v app-logs:/app/logs --user 1000:1000 ...
# volume mới toanh → Docker tự tạo owned by UID 1000 → OK
```

> [!TIP]
> **Rule of thumb**: nếu bạn muốn dev hot reload (code trên Mac, container đọc) → dùng `--user $(id -u):$(id -g)`. Nếu là data runtime (log, upload) → dùng named volume, tránh bind mount.

## 🛡 Rootless Docker — daemon không chạy root

Trên cài đặt **mặc định**, process `dockerd` chạy as `root` trên host. Nhìn:

```bash
ps aux | grep dockerd | head -1
# root    1234  ... /usr/bin/dockerd ...        ← root
```

Rootless Docker đổi điều đó: `dockerd` chạy as **user bình thường** (vd UID 1000). Mọi container daemon này tạo ra nằm trong "world" của UID 1000.

### Lợi ích của rootless

| | Rootful (default) | Rootless |
| --- | --- | --- |
| Daemon chạy as | root | User thường |
| Container escape → attacker có | root host | quyền user đó, **không root** |
| Bind cổng < 1024 | OK | Mặc định KHÔNG (cần capability) |
| Performance | Tốt | Hơi chậm hơn (network via slirp4netns) |
| Storage driver | overlay2, btrfs, zfs, ... | overlay2 + fuse-overlayfs chủ yếu |

### OrbStack và rootless

Trên macOS, OrbStack cung cấp rootless mode cho user. Thực ra kiến trúc OrbStack đã cách ly VM — host Mac đã **không bao giờ** chạy container trực tiếp. Nhưng trong VM Linux của OrbStack, bạn vẫn có thể bật rootless daemon.

Enable rootless trong OrbStack:

1. Mở OrbStack app → **Settings** → **Docker** → **Rootless**.
2. Toggle "Enable rootless Docker".
3. OrbStack restart engine. Mọi `docker` CLI từ giờ nói chuyện với rootless daemon.

Xác nhận:

```bash
docker info 2>/dev/null | grep -i rootless
# rootless
```

Hoặc trên Linux thuần, cài rootless Docker tay:

```bash
# Script chính thức của Docker
curl -fsSL https://get.docker.com/rootless | sh

# Thêm vào ~/.bashrc:
export PATH=$HOME/bin:$PATH
export DOCKER_HOST=unix:///run/user/1000/docker.sock
```

### Trade-off thực tế của rootless

Không phải free lunch. Rootless có các giới hạn:

> [!WARNING]
> **Rootless Docker KHÔNG hỗ trợ:**
> - Bind cổng < 1024 mặc định (nginx port 80). Workaround: dùng `nginxinc/nginx-unprivileged` trên 8080, hoặc cấp `CAP_NET_BIND_SERVICE` cho binary `rootlesskit`.
> - Một số storage driver (btrfs, zfs). Chỉ overlay2 + fuse-overlayfs chạy tốt.
> - Overlay network cho Swarm (chỉ bridge).
> - `--net=host` hoạt động khác (chỉ truy cập được của user đó).
> - Network throughput **chậm hơn** rootful (~20-30% trong một số benchmark) vì phải đi qua slirp4netns.
>
> Với dev/QA → rootless là đủ và an toàn hơn. Với high-throughput prod (traffic lớn) → cân nhắc.

## 🔐 User namespace — "ảo hoá UID"

Rootless là "daemon không root". User namespace là **một kỹ thuật khác**: daemon vẫn chạy root, nhưng **UID bên trong container được map sang UID khác bên ngoài**.

Pattern:

```
Container UID 0 (root) ↔ Host UID 100000
Container UID 1 ↔ Host UID 100001
Container UID 1000 ↔ Host UID 101000
```

Hiệu quả: container tưởng nó là root (UID 0), làm được mọi thứ "bên trong". Nhưng nhìn từ host, process đó chỉ là UID 100000 — **không phải root host**. Nếu escape → attacker có UID 100000, không có quyền gì trên host.

### Bật user namespace trong daemon

Sửa `/etc/docker/daemon.json`:

```json
{
  "userns-remap": "default"
}
```

- `"default"` = Docker tự tạo user+group `dockremap` (UID offset 100000).
- Hoặc `"username"` = chỉ định user cụ thể.

Restart daemon:

```bash
sudo systemctl restart docker
```

Kiểm tra:

```bash
docker run --rm alpine sh -c "id && sleep 60" &
# container báo UID 0

# Từ host, trong terminal khác:
ps aux | grep "sleep 60"
# 100000  12345 ... sleep 60              ← nhìn từ host là UID 100000, không phải 0
```

> [!NOTE]
> **Rootless Docker đã bao gồm user namespace** — daemon chạy as user X, container's root map thành user X's sub-UID range. Nếu đã dùng rootless, không cần cấu hình `userns-remap` nữa.

## ⚠️ `--privileged` — đừng dùng nếu không chắc

`--privileged` là flag "cho container **toàn quyền**": nó có tất cả capability, truy cập mọi device, bypass AppArmor/SELinux.

### Demo: privileged container mount host filesystem

> [!CAUTION]
> Chỉ chạy demo này trên máy lab (OrbStack). **KHÔNG** chạy trên server prod có data.

```bash
# Container "bình thường" không mount được host disk
docker run --rm alpine sh -c "mkdir -p /mnt/host && mount /dev/sda1 /mnt/host"
# mount: /mnt/host: permission denied

# Container privileged: mount được
docker run --rm --privileged alpine sh -c "mkdir -p /mnt/host && mount /dev/sda1 /mnt/host && ls /mnt/host"
# (ra danh sách root filesystem của host)
```

(Trên OrbStack VM, `/dev/sda1` có thể là `/dev/vda1` — tuỳ môi trường.)

Container privileged + mount host = **đọc được mọi file host**, bao gồm `/etc/shadow`, SSH key, cert prod. Nếu container đó bị RCE → full host.

### Dùng capability thay cho privileged

Nếu container cần làm một việc mà non-root thường không được (vd mở raw socket cho ping), đừng `--privileged`. Cấp **đúng capability** cần:

```bash
# App cần ping — cần CAP_NET_RAW
docker run --rm --cap-add=NET_RAW alpine ping -c 1 8.8.8.8
# PING 8.8.8.8 (8.8.8.8): 56 data bytes
# 64 bytes from 8.8.8.8: seq=0 ttl=57 time=15.3 ms

# Hoặc giảm capability từ bộ mặc định — pattern an toàn nhất
docker run --rm --cap-drop=ALL --cap-add=NET_BIND_SERVICE nginx:alpine
# Chỉ cho CAP_NET_BIND_SERVICE (bind port < 1024), bỏ hết capability khác
```

Giải thích:
- `--cap-add=NET_RAW` = cấp **thêm** capability `CAP_NET_RAW` (mở raw socket).
- `--cap-drop=ALL --cap-add=X` = bỏ **tất cả** capability mặc định, chỉ cấp lại cái cần. Đây là pattern **principle of least privilege**.

### Bảng capability thường dùng

| Capability | Cho phép | Khi nào cần |
| --- | --- | --- |
| `NET_BIND_SERVICE` | Bind cổng < 1024 | nginx:80, httpd:443 |
| `NET_RAW` | Raw socket | ping, tcpdump |
| `NET_ADMIN` | Cấu hình network | tool VPN, firewall |
| `SYS_ADMIN` | Rất nhiều việc admin | Gần như không nên cho |
| `SYS_PTRACE` | Ptrace process khác | debugger (gdb, strace) |
| `CHOWN` | Đổi ownership file | Install script chạy chown |
| `DAC_OVERRIDE` | Bypass permission check | Script cần ghi file không phải của mình |

> [!TIP]
> Mặc định Docker cấp ~14 capability cho container. Xem list đầy đủ: [Docker docs — Runtime privilege](https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities). Trong prod, pattern tốt nhất là `--cap-drop=ALL` rồi add lại từng cái theo nhu cầu.

## 🗺 Sơ đồ trade-off

```mermaid
flowchart TB
    Start[App cần chạy trong container] --> Q1{App có cần bind port < 1024?}
    Q1 -->|Không| OK1[Dùng USER non-root trong Dockerfile<br/>Port 8080, map -p 80:8080]
    Q1 -->|Có| Q2{Có thể dùng image unprivileged?}
    Q2 -->|Có, vd nginx-unprivileged| OK2[Dùng image đó, non-root, port 8080]
    Q2 -->|Không| OK3[Cấp capability NET_BIND_SERVICE<br/>Không privileged]

    OK1 --> Q3{Daemon rootless được không?}
    OK2 --> Q3
    OK3 --> Q3
    Q3 -->|Dev, QA, small prod| ROOTLESS[Bật rootless Docker<br/>Attack surface nhỏ nhất]
    Q3 -->|High throughput prod| USERNS[Rootful + userns-remap<br/>Perf tốt, có isolation]

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style OK1 fill:#d4edda,stroke:#155724,color:#000
    style OK2 fill:#d4edda,stroke:#155724,color:#000
    style OK3 fill:#fff3cd,stroke:#856404,color:#000
    style ROOTLESS fill:#d4edda,stroke:#155724,color:#000
    style USERNS fill:#d1ecf1,stroke:#0c5460,color:#000
```

## 🧪 Lab chaos — "Container chạy root, Mac không ghi được, rồi học sửa đúng"

Bối cảnh: dev mới gửi bạn một stack web + log collector. Bạn clone về, chạy, lỗi permission liên tục. Rồi dev bảo "cứ `--privileged` đi cho nhanh" — bạn **không nghe theo**, học cách sửa đúng. Cuối cùng bật rootless Docker, thấy một attack vector trước đó không fix được giờ đã fix.

### Setup

```bash
mkdir -p ~/docker-lab-17 && cd ~/docker-lab-17
mkdir -p logs
```

Tạo file `app.py`:

```python
# app.py — mô phỏng web app ghi log
import os, time
from http.server import HTTPServer, BaseHTTPRequestHandler

LOG_PATH = "/app/logs/app.log"

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            with open(LOG_PATH, "a") as f:
                f.write(f"{time.time()} GET {self.path}\n")
            self.send_response(200); self.end_headers()
            self.wfile.write(b"OK, logged\n")
        except Exception as e:
            self.send_response(500); self.end_headers()
            self.wfile.write(f"FAIL: {type(e).__name__}: {e}\n".encode())

HTTPServer(("0.0.0.0", 8080), H).serve_forever()
```

Tạo `Dockerfile`:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY app.py .
# CỐ Ý: không set USER → container chạy as root
EXPOSE 8080
CMD ["python", "-u", "app.py"]
```

Tạo `docker-compose.yml`:

```yaml
services:
  web:
    build: .
    ports:
      - "8080:8080"
    volumes:
      - ./logs:/app/logs      # bind mount thư mục Mac vào container
```

### Act 1 — "Chạy thử, lỗi permission"

```bash
docker compose up -d --build
# ...build ok, container up

curl http://localhost:8080
# OK, logged

ls -la logs/
# -rw-r--r--  1 root  wheel  ...  app.log       ← file owned by root!
```

Để ý: container chạy as root (vì Dockerfile không có `USER`), nó ghi `app.log` → nhìn từ Mac file này owned by **root**. Bạn muốn `tail -f logs/app.log` từ Mac → được. Nhưng nếu muốn xoá file hoặc đổi:

```bash
rm logs/app.log
# rm: logs/app.log: Permission denied        ← bạn (UID 501) không xoá được
```

> [!CAUTION]
> Đây là **vấn đề thầm lặng** của container chạy as root + bind mount. File container tạo ra sẽ owned by UID 0 trên host. Trên Linux prod, nghĩa là app tạo được file mà user bình thường không dọn được. Trên Mac (OrbStack VM), nhìn từ host có thể "ok" vì OrbStack có tricks về UID — nhưng pattern là xấu.

Ghi lại timeline (QA mindset từ [Module 08](08-troubleshooting.vi.md)):

| Thời gian | Quan sát | Suy luận |
| :---: | --- | --- |
| 10:00 | `docker compose up -d --build` OK, `curl` OK | Chạy được nhưng chưa check quyền |
| 10:01 | `ls -la logs/`: `app.log` owned root | Container chạy as root → file ra owned root |
| 10:02 | `rm logs/app.log` → permission denied | Mac user không clean được file container tạo |

### Act 2 — "Thử sửa bằng `--user`"

Sửa `docker-compose.yml`:

```yaml
services:
  web:
    build: .
    ports:
      - "8080:8080"
    volumes:
      - ./logs:/app/logs
    user: "501:20"           # ← UID:GID của Mac user (501) và staff group (20)
```

> [!TIP]
> Trên Mac `id -u` cho ra UID bạn (thường 501), `id -g` thường 20 (`staff`). Thay số cho khớp máy bạn: `user: "${UID}:${GID}"` với export var trước — nhưng OrbStack VM map phức tạp hơn, nên hard-code đơn giản cho lab.

Dọn file cũ và chạy lại:

```bash
docker compose down
sudo rm logs/app.log           # cần sudo vì file owned root từ Act 1
docker compose up -d --build

curl http://localhost:8080
# OK, logged

ls -la logs/
# -rw-r--r--  1 <you>  staff  ...  app.log     ← giờ owned YOU, không root
rm logs/app.log                # OK, không cần sudo
```

Timeline cộng thêm:

| 10:10 | Đổi `user: "501:20"`, recreate | Container chạy as UID 501 |
| 10:11 | File mới owned bởi UID 501 | Mac user dọn được bình thường |

### Act 3 — "Dev bảo cứ `--privileged`" — và ta thử xem nó cho phép gì

Dev Slack: *"chơi `--privileged` đi, khỏi lăn tăn permission."* Bạn trả lời: *"để tôi test trước xem nó mở ra cái gì."*

Chạy một container test privileged:

```bash
docker run --rm --privileged alpine sh -c "
  echo '--- Test 1: list host block devices ---'
  ls -la /dev/ | grep -E 'sd|vd|nvme' | head -5
  echo '--- Test 2: can we see host processes? ---'
  ps auxf | head -3 2>/dev/null || echo '(ps restricted)'
  echo '--- Test 3: capabilities ---'
  cat /proc/self/status | grep Cap
"
```

Bạn sẽ thấy `CapEff: 0000003fffffffff` (tất cả bit bật) — nghĩa là container có **toàn bộ capability**. Tương đương root host.

So với container **không** privileged:

```bash
docker run --rm alpine sh -c "cat /proc/self/status | grep CapEff"
# CapEff: 00000000a80425fb     ← chỉ một phần nhỏ
```

> [!CAUTION]
> `--privileged` không chỉ "bỏ qua check permission". Nó cho container:
> - Mọi capability (bao gồm `CAP_SYS_ADMIN` — "cuasc root").
> - Access tất cả device under `/dev` (bao gồm ổ đĩa host).
> - Không bị AppArmor/SELinux chặn.
>
> Chỉ dùng khi **chắc chắn cần** (vd chạy Docker trong Docker cho CI builder). Và **không bao giờ** cho app business.

### Act 4 — "Thực sự cần cái gì — chỉ là bind port 80"

Giả sử yêu cầu thật: app phải nghe port **80** (không phải 8080) vì có legacy client gọi `http://host/`. Bạn cần container bind port 80 — mà port < 1024 cần root hoặc `CAP_NET_BIND_SERVICE`.

Sửa `app.py`: đổi port 8080 → 80. Sửa Dockerfile `EXPOSE 80`. Sửa compose:

```yaml
services:
  web:
    build: .
    ports:
      - "80:80"
    volumes:
      - ./logs:/app/logs
    user: "501:20"           # vẫn non-root
    cap_add:
      - NET_BIND_SERVICE     # ← cho phép bind port < 1024
    cap_drop:
      - ALL                   # ← bỏ hết capability khác
```

Giải thích:
- `cap_drop: - ALL` = bỏ toàn bộ capability mặc định Docker cấp.
- `cap_add: - NET_BIND_SERVICE` = cấp lại **đúng một** capability cần cho bind cổng thấp.
- `user: "501:20"` = vẫn chạy non-root.

Build và chạy:

```bash
docker compose down
docker compose up -d --build

curl http://localhost:80
# OK, logged
```

Container non-root, chỉ có 1 capability duy nhất, mà vẫn nghe được port 80. Đây là pattern **least privilege** đúng chuẩn.

Timeline:

| 10:25 | `cap_drop: ALL` + `cap_add: NET_BIND_SERVICE` | Chỉ cấp đúng chìa nhỏ cần |
| 10:26 | `curl :80` OK | Bind port thấp không cần root hay privileged |

### Act 5 — "Switch sang image unprivileged hoặc port > 1024"

Pattern thứ 3: **không cần capability nào** — dùng port > 1024 bên trong container, map ra port 80 bên ngoài (Docker daemon mở port ngoài, không phải container).

Sửa `app.py` port về 8080. Sửa Dockerfile. Sửa compose:

```yaml
services:
  web:
    build: .
    ports:
      - "80:8080"            # host 80 → container 8080
    volumes:
      - ./logs:/app/logs
    user: "501:20"
    cap_drop:
      - ALL                   # không cần NET_BIND_SERVICE nữa!
    read_only: true           # bonus: container filesystem read-only
    tmpfs:
      - /tmp                  # cho /tmp vẫn ghi được (RAM)
```

Giải thích thêm:
- `read_only: true` = filesystem của container read-only. App không ghi được bất cứ chỗ nào trong container trừ các mount cụ thể. Attack surface nhỏ nhất.
- `tmpfs: - /tmp` = `/tmp` được mount RAM-backed để app ghi tạm. Reset khi container stop.
- `volumes: - ./logs:/app/logs` = thư mục logs vẫn ghi được (bind mount).

```bash
docker compose down
docker compose up -d --build

curl http://localhost:80
# OK, logged
```

> [!IMPORTANT]
> Đây là config **production-grade** cho web app:
> - Non-root user
> - Filesystem read-only
> - Không capability nào
> - Chỉ ghi được ở mount cụ thể và /tmp RAM
>
> Nếu bị RCE, attacker không ghi được code backdoor vào image, không mở được cổng mới, không escape được.

### Act 6 — "Bật rootless Docker, thử privileged escape"

Bây giờ bật rootless Docker trong OrbStack (Settings → Docker → Rootless → ON). Đợi engine restart.

Verify:

```bash
docker info 2>/dev/null | grep -iE "rootless|security"
# ...
#  rootless                                    ← có dòng này nghĩa là đang rootless
```

Chạy lại demo privileged mount host:

```bash
docker run --rm --privileged alpine sh -c "
  ls /dev/ | grep -E 'sd|vd|nvme' | head -3
  mount 2>/dev/null | grep -c 'overlay'
"
```

Với rootless, dù `--privileged` thì container vẫn **không thấy block device thật của host** (vì daemon không chạy as root, không có quyền cấp). Attack vector "mount /dev/sda1" biến mất.

```bash
docker run --rm --privileged -v /:/host alpine ls /host/etc/shadow 2>&1 | head -3
# Rootless: bind mount / vào container → nhưng attacker đọc /etc/shadow trên host?
# Thực ra rootless chỉ cho đọc file mà user daemon có quyền → không đọc được /etc/shadow (chỉ root đọc)
```

> [!NOTE]
> Trade-off: với rootless, nếu dev quen `docker run -p 80:80 nginx` → **fail** vì rootless không bind port < 1024. Phải đổi sang 8080 hoặc dùng `nginx-unprivileged`. Đây là cái giá của an toàn.

Timeline cuối:

| 10:45 | Enable rootless Docker | Daemon không chạy as root |
| 10:46 | `--privileged` không mount được host disk | Attack vector biến mất |
| 10:47 | `docker run -p 80:80 nginx` fail | Cost of rootless — phải đổi port hoặc capability |

### Act 7 — Dọn dẹp

```bash
docker compose down
rm -rf logs
# Nếu muốn tắt rootless: OrbStack Settings → Docker → Rootless → OFF
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Container root tạo file owned root trên host | Default = nguy hiểm thầm lặng |
| 2 | `user: "501:20"` khớp UID Mac | Bind mount cần UID match |
| 3 | Demo `--privileged` cho thấy tất cả capability | Hiểu vì sao không dùng |
| 4 | `cap_drop: ALL` + `cap_add: NET_BIND_SERVICE` | Least privilege để bind port thấp |
| 5 | Port > 1024 + `read_only: true` + tmpfs | Config production-grade |
| 6 | Bật rootless → `--privileged` không escape được | Rootless chặn attack vector lớn |
| 7 | Dọn, tắt rootless nếu cần | Giữ môi trường sạch |

## 🧭 Checklist bảo mật container — in dán ở bàn

- [ ] Image **không** chạy as root (`USER` directive hoặc `--user`).
- [ ] Nếu phải bind port < 1024: dùng image unprivileged hoặc `cap_add: NET_BIND_SERVICE` (không `--privileged`).
- [ ] Bind mount: UID container khớp UID host (`--user $(id -u):$(id -g)` cho dev).
- [ ] `--privileged` **không bao giờ** cho app business.
- [ ] `cap_drop: ALL` + `cap_add: <chỉ cái cần>` là default.
- [ ] `read_only: true` cho container không cần ghi filesystem.
- [ ] `tmpfs` cho `/tmp` thay vì bind mount.
- [ ] Không mount `/var/run/docker.sock` vào container app thường.
- [ ] Rootless Docker nếu không bị throughput ép.
- [ ] Nếu rootful: `userns-remap` trong `daemon.json`.

## ✅ Check — bạn đã hiểu rootless & user namespace chưa?

- [ ] Giải thích được **vì sao** container chạy as root là nguy hiểm — cả bên trong và bên ngoài — bằng analogy chìa khoá.
- [ ] Phân biệt được **rootless Docker** (daemon non-root) và **user namespace** (UID remap).
- [ ] Viết được `Dockerfile` có `USER` directive, hoặc chạy `docker run --user UID:GID`.
- [ ] Biết lỗi `permission denied` trên bind mount thường do UID mismatch — và cách fix.
- [ ] Giải thích `--privileged` khác `cap_add: NET_BIND_SERVICE` ở chỗ nào, và vì sao pattern thứ 2 an toàn hơn.
- [ ] Biết các trade-off khi bật rootless (không bind port < 1024, slower network).
- [ ] Nhớ 3 pattern "bind port 80 mà non-root": (a) image unprivileged, (b) `cap_add: NET_BIND_SERVICE`, (c) port > 1024 + `-p 80:8080`.

## 📚 Đọc thêm

- [Docker Docs — Rootless mode](https://docs.docker.com/engine/security/rootless/) — hướng dẫn chính thức cài rootless.
- [Docker Docs — User namespace remapping](https://docs.docker.com/engine/security/userns-remap/) — chi tiết `userns-remap`.
- [Docker Docs — Runtime privilege and Linux capabilities](https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities) — bảng capability đầy đủ.
- [nginxinc/nginx-unprivileged](https://hub.docker.com/r/nginxinc/nginx-unprivileged) — image nginx chạy as UID 101, nghe 8080.
- OWASP — "Docker Security Cheat Sheet" — checklist khoảng 20 điểm cho container prod.

---

**Tiếp theo:** [Module 18 — Networking advanced](18-networking-advanced.vi.md)
