# 21. Debug prod container (distroless, không shell)

**Mục tiêu:** Sau module này, bạn **không hoảng** khi gặp container prod không có shell, không có `curl`, `ps`, `netstat`. Bạn biết **4 cách** vào quan sát một container distroless: **mount tools**, **nsenter**, **ephemeral debug container** (netshoot), và **debug variant image**. Bạn biết dùng `tcpdump`, `strace`, đọc `/proc`, capture pcap mở Wireshark.

Trước đây lab của bạn dùng `python:3.12` / `node:20` — image full có `bash`, `curl`, `vim`. Prod thực tế dùng **distroless** hoặc **scratch** 10-20MB — không có gì cả. Khi crash, `docker exec -it container sh` báo `/bin/sh: no such file`. Bạn vẫn phải debug. Module này dạy cách.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Distroless** | Image **không có distribution** của Linux — không có `apt`, `sh`, `ls`. Chỉ có app binary + dependencies. Nhỏ, ít attack surface. Google maintain. |
| **Scratch** | Image **rỗng tuyệt đối** — 0 byte. Chỉ chứa thứ bạn `COPY` vào. Dùng cho Go/Rust binary static. |
| **Namespace** (Linux) | Cơ chế kernel chia **tầm nhìn**: process namespace, network namespace, filesystem namespace. Container = tập hợp các namespace. |
| **nsenter** | Lệnh "ns-enter" — **nhảy vào** namespace của process khác. Từ host nhảy vào container. |
| **PID** | Process ID. Mỗi container có process chính với PID trên host (ngoài) và PID trong container (thường = 1). |
| **chroot** | "change root" — đổi root filesystem thấy được của process. Hack để "giả vờ" vào filesystem distroless từ ngoài. |
| **Ephemeral container** | Container "dùng một lần" chạy cạnh container target, chia sẻ network/PID namespace để debug. |
| **netshoot** | Image debug nổi tiếng — `nicolaka/netshoot`, bên trong có `curl`, `dig`, `tcpdump`, `iperf3`, `ss`, `strace`, `mtr`... |
| **tcpdump** | Packet sniffer — bắt gói mạng đi qua interface. Output `.pcap` mở được Wireshark. |
| **pcap** | **P**acket **cap**ture file. File chứa gói mạng đã bắt. |
| **Wireshark** | GUI để phân tích file `.pcap` — xem từng gói, decode HTTP/TLS/DNS. |
| **strace** | **S**ystem call **trace**r — in ra mọi syscall app gọi (open, read, write, connect...). Bắt lỗi "silent" như file not found. |
| **syscall** | **Sys**tem **call** — lời gọi của app xuống kernel để làm I/O, network, process. |
| **`/proc`** | Filesystem ảo của kernel, mỗi process có thư mục `/proc/<pid>/` chứa info (environ, maps, fd, net). |
| **core dump** | Snapshot memory của process lúc crash. Mở bằng `gdb` để xem stack trace lúc chết. |
| **Debug variant** | Image có thêm `:debug` tag (vd `gcr.io/distroless/python3:debug`) — có busybox shell. Dùng tạm khi debug, **không deploy**. |

## 🏠 Analogy — Phòng trống chỉ có 1 cái ghế

> [!IMPORTANT]
> **Image full** (`python:3.12-slim`) = **nhà có đầy đủ đồ**: tủ dao, nồi niêu, kim chỉ, hộp công cụ. Bước vào là có đồ dùng.
>
> **Image distroless** = **phòng khách sạn 10m²**: chỉ có **1 cái ghế** (app binary) và tường trắng. Vào không có gì làm.
>
> Khi cần sửa chữa:
> 1. **Mang đồ nghề từ ngoài vào**: khoan tay từ nhà qua, tạm thời kéo cáp xuyên tường. Khó, dễ gãy.
> 2. **Nhảy qua tường từ phòng kế bên** (nsenter): cần có **chìa khoá chủ** (quyền root trên host).
> 3. **Dựng phòng kế** đầy đồ nghề, mở chung cửa sổ (ephemeral debug container + `--network=container:X --pid=container:X`): nhìn thấy cùng network + process, có đủ dao kéo.
> 4. **Đổi phòng tạm** sang phiên bản có đồ (`:debug` variant): dùng tạm trong lúc debug, xong trả lại phòng trống.
>
> Cách 3 (netshoot ephemeral) = **modern standard**. Cách 2 cần root host, cách 1 hack, cách 4 cần rebuild image.

## 🧱 Vì sao prod dùng distroless

### Image size

```
python:3.12          — 1.02 GB
python:3.12-slim     — 130 MB
distroless/python3   — 51 MB
scratch + Go binary  — 10 MB
```

→ Push/pull nhanh hơn 20-100 lần. Rất quan trọng khi deploy 100 pod/giờ.

### Attack surface

Full image có `bash`, `curl`, `wget`, `apt`. Nếu hacker RCE được vào container → có sẵn đồ nghề để **lateral move**. Distroless không có → hacker cần upload binary, khó hơn.

### CVE count

Alpine, slim có thể có 50-200 CVE (nhiều trong `libssl`, `glibc`, `bash`). Distroless chỉ ~5-10 CVE (vì ít package). Scan Trivy sạch hơn.

### Trade-off

**Debug khó**. Không có `cat`, `ls`, `curl`, `ps`. Khi fire, bạn khóc. Module này dạy để bạn **không khóc**.

## 🚫 Vấn đề — `docker exec` fail

**🎬 Scenario — "Container cứ restart, exec không vào được"**

**WHO:** Bạn là on-call QA. **WHAT:** Prod deploy, container `payment-api` cứ restart. **WHEN:** 2h sáng.

```bash
docker ps
# CONTAINER   IMAGE                    STATUS
# abc123      ghcr.io/co/payment:1.4   Restarting (1) 3 seconds ago

docker logs payment-api --tail 50
# (trống rỗng — app chưa kịp log)

docker exec -it payment-api sh
# OCI runtime exec failed: exec failed: unable to start container process:
# exec: "sh": executable file not found in $PATH: unknown
```

Bạn hoang mang. Thử:

```bash
docker exec -it payment-api /bin/sh
# cùng lỗi

docker exec -it payment-api /bin/bash
# cùng lỗi

docker exec -it payment-api ls
# cùng lỗi
```

**Nguyên nhân**: image build từ `gcr.io/distroless/python3` — không có `/bin/sh`, không có bất kỳ binary nào ngoài `python3` và app.

**Tệ hơn**: container `Restarting` liên tục → mỗi lần bạn gõ lệnh, container đã chết → chưa kịp exec.

> [!CAUTION]
> Đây là tình huống **rất thực tế** của prod hiện đại (Kubernetes + distroless + CrashLoopBackOff). Không biết cách → đứng nhìn. Biết cách → fix trong 10 phút.

## 🛠 4 cách debug — ưu nhược và khi nào dùng

### Cách 1 — Mount filesystem container ra, chroot vào

**Idea**: distroless container có rootfs **nằm trên host** (ở `/var/lib/docker/containers/<id>/`). Mount nó vào container alpine, chroot vào.

```bash
# Lấy merged dir (nơi rootfs của target đang mount)
TARGET_ID=$(docker inspect payment-api --format='{{.Id}}')
MERGED=$(docker inspect payment-api --format='{{.GraphDriver.Data.MergedDir}}')
echo $MERGED
# /var/lib/docker/overlay2/<hash>/merged

# Chạy alpine mount rootfs đó vào, chroot
docker run --rm -it \
  -v "$MERGED:/rootfs" \
  alpine:3.21 \
  sh -c "ls /rootfs/"
```

**Giải thích:**
- `-v "$MERGED:/rootfs"` = mount rootfs của target vào `/rootfs` của alpine.
- Bên trong alpine, bạn có `ls`, `cat`, `grep` — dùng chúng để xem file target.

**Ưu**: thấy file system target. Không cần target running.
**Nhược**: **không thấy process target, không thấy network target**. Chỉ xem file. Và cần **quyền root trên Docker host**.

**Khi dùng**: muốn đọc config file trong container exited, hoặc xem file sinh ra bởi app.

### Cách 2 — nsenter từ host

**Idea**: container = tập hợp Linux namespaces. `nsenter` nhảy vào tất cả namespace của PID target → bạn "trở thành" process trong container đó, thấy network/process/file của nó.

```bash
# Lấy PID host của container
TARGET_PID=$(docker inspect payment-api --format='{{.State.Pid}}')
echo $TARGET_PID
# 12345

# Nhảy vào tất cả namespace của PID đó
sudo nsenter -t $TARGET_PID -a
# giờ bạn là shell "trong" container
# nhưng... distroless không có shell → nsenter cũng fail nếu không thay shell
```

Chi tiết hơn — **nsenter với shell từ host**:

```bash
sudo nsenter -t $TARGET_PID -n -p ps aux
# -n = network namespace, -p = PID namespace
# chạy "ps aux" bên trong, dùng "ps" của HOST (không cần target có ps)
```

**Giải thích:**
- `-t $PID` = target PID.
- `-n` = enter network namespace (thấy interface, route, port).
- `-p` = enter PID namespace (thấy process).
- `-m` = mount namespace. `-u` = UTS (hostname). `-i` = IPC.
- `-a` = all namespaces.
- `ps aux` = lệnh chạy sau khi vào namespace. Dùng **binary của host**, không cần container có.

**Ưu**: không cần cài gì, có sẵn trên Linux host. Nhanh.
**Nhược**:
- **Chỉ Linux host** — Mac/OrbStack: có thể qua VM, nhưng phức tạp.
- **Cần quyền root** trên host.
- Không đẹp — "mix" tools host với namespace container có thể confuse.

**Khi dùng**: SSH vào Linux prod host, cần debug nhanh, có sudo.

### Cách 3 — Ephemeral debug container (netshoot) ⭐ RECOMMENDED

**Idea**: chạy **container debug riêng** nhưng **chia sẻ namespace** với container target. Container debug có đầy đủ tools; "chia sẻ" nghĩa là thấy cùng network interface, cùng PID.

```bash
docker run --rm -it \
  --name debug \
  --pid=container:payment-api \
  --network=container:payment-api \
  --cap-add=NET_ADMIN \
  --cap-add=SYS_PTRACE \
  nicolaka/netshoot:v0.14
```

**Giải thích từng flag:**
- `--rm` = tự xoá container sau khi exit.
- `-it` = interactive + TTY.
- `--pid=container:payment-api` = **share PID namespace** với `payment-api`. `ps aux` sẽ thấy process của app.
- `--network=container:payment-api` = **share network namespace**. `curl localhost:8000` sẽ gọi app.
- `--cap-add=NET_ADMIN` = cấp cap để chạy `tcpdump`.
- `--cap-add=SYS_PTRACE` = cấp cap để chạy `strace`.
- `nicolaka/netshoot` = image debug có đủ công cụ.

Vào shell netshoot, bạn có thể:

```bash
# Xem process của app
ps aux

# Xem port đang listen
ss -tlnp

# Test HTTP từ bên trong network của target
curl -v http://localhost:8000/health

# DNS lookup từ network của target
dig redis
nslookup db

# Bắt gói mạng
tcpdump -i any -w /tmp/dump.pcap

# Trace syscall của app PID 1
strace -p 1 -f -e trace=open,connect

# Xem env của app
cat /proc/1/environ | tr '\0' '\n'

# Xem limit của app
cat /proc/1/limits

# Xem socket đang mở
cat /proc/1/net/tcp
```

**Ưu**:
- **Không cần root host** (chỉ cần quyền docker).
- **Chạy trên bất kỳ Docker host** (Mac, Linux, OrbStack).
- **Không động vào target** — target chạy y nguyên.
- Có đầy đủ tool.

**Nhược**: target **phải đang running** (vì chia sẻ namespace). Target die → không join được.

**Khi dùng**: 90% case. Đây là **standard**.

### Cách 4 — Debug variant image

**Idea**: distroless Google có 2 tag: `:nonroot` (prod) và `:debug` (có busybox shell).

```
gcr.io/distroless/python3:nonroot     — prod, không shell
gcr.io/distroless/python3:debug       — có /busybox/sh
```

Tạm thời **rebuild image** với tag `:debug`:

```dockerfile
FROM gcr.io/distroless/python3:debug
COPY app.py /app.py
CMD ["/app.py"]
```

Hoặc **override entrypoint** để chạy shell:

```bash
docker run --rm -it --entrypoint=/busybox/sh gcr.io/distroless/python3:debug
```

**Ưu**: trong container target có shell → debug dễ. Dùng cho CI test image mới trước deploy.
**Nhược**: **không giúp được container prod đã chạy**. Phải rebuild + redeploy = chậm. Và debug image **không nên** deploy prod (có shell = tăng attack surface).

**Khi dùng**:
- Trong Dockerfile dev/test, dùng `:debug` để lúc build-test có shell.
- Khi debug local app, không chạy container prod thật.

### So sánh bảng

| Cách | Target running? | Có đồ nghề? | Cần root host? | Dễ dùng? |
| --- | :---: | :---: | :---: | --- |
| 1. Chroot rootfs | Không | Qua alpine | Có | Trung bình |
| 2. nsenter | Có | Qua host tools | Có | Linux only |
| 3. **netshoot ephemeral** ⭐ | Có | Full | Không | **Dễ** |
| 4. Debug variant | — | Trong image | Không | Phải rebuild |

**Khuyến nghị**: netshoot ephemeral cho 90% case.

## 🔎 netshoot deep dive — công cụ gì bên trong

`nicolaka/netshoot` là image Alpine + nhiều tool network/debug. ~400MB nhưng chỉ chạy khi cần.

**Danh sách tool chính:**

| Tool | Dùng để |
| --- | --- |
| `curl`, `wget` | HTTP request |
| `dig`, `nslookup`, `host` | DNS lookup |
| `ping`, `fping` | ICMP test |
| `tcpdump` | Bắt gói mạng |
| `tshark` | CLI Wireshark — decode pcap trong terminal |
| `iperf3` | Benchmark băng thông |
| `mtr` | traceroute + ping combo, liên tục |
| `ss`, `netstat` | List socket, port đang nghe |
| `nmap` | Scan port |
| `ngrep` | grep nội dung gói mạng |
| `strace`, `ltrace` | Trace syscall / lib call |
| `tcpflow` | Dump TCP stream theo flow |
| `nc` (netcat) | Test raw TCP/UDP |
| `htop`, `iotop` | Process monitor |
| `drill` | DNS debug chi tiết |
| `jq` | Query JSON |
| `vim`, `nano` | Edit file |
| `bash`, `zsh` | Shell đẹp |

## 📸 Capture tcpdump → mở Wireshark

### Capture trong container

```bash
# Trong netshoot shell (đã join target)
tcpdump -i any -w /tmp/dump.pcap
# -i any = tất cả interface
# -w /tmp/dump.pcap = ghi vào file

# Ctrl-C khi đủ (vài giây, vài phút)
```

**Filter capture** (giảm file size):

```bash
tcpdump -i any -w /tmp/dump.pcap 'port 5432'
# chỉ bắt gói port 5432 (postgres)

tcpdump -i any -w /tmp/dump.pcap 'host redis'
# chỉ bắt gói đi/đến host "redis"

tcpdump -i any -w /tmp/dump.pcap 'tcp[tcpflags] & (tcp-syn|tcp-rst) != 0'
# chỉ bắt gói SYN hoặc RST (connect/reject)
```

### Copy pcap ra host

```bash
# Trong 1 terminal khác (trên host)
docker cp debug:/tmp/dump.pcap ~/dump.pcap
```

Hoặc dùng `tshark` ngay trong netshoot:

```bash
tshark -r /tmp/dump.pcap -Y 'http'
# đọc pcap, filter chỉ HTTP, in ra terminal
```

### Mở trong Wireshark (Mac)

```bash
brew install --cask wireshark
open -a Wireshark ~/dump.pcap
```

Trong Wireshark:
- Filter bar: `http.response.code == 500` → chỉ response 500.
- Follow TCP stream → thấy toàn bộ conversation request/response.
- Xem timestamp từng gói → tính latency.

**🎬 Scenario — "App báo DB timeout, không biết tầng nào"**

App Python log `OperationalError: timeout`. Không biết:
- Network đến DB có vấn đề?
- DB chậm xử lý?
- App sai pool config?

Chạy netshoot, tcpdump port 5432:

```bash
tcpdump -i any -w /tmp/pg.pcap 'port 5432'
# đợi 30 giây trong lúc app chạy
# Ctrl-C
docker cp debug:/tmp/pg.pcap ~/pg.pcap
open -a Wireshark ~/pg.pcap
```

Wireshark cho thấy:
- SYN đi lúc 10:22:00.123.
- SYN-ACK về lúc 10:22:00.125 (**2ms RTT, network OK**).
- Query gửi lúc 10:22:00.130.
- Response lúc 10:22:**15**.420 (**15s để DB trả lời** — DB chậm, không phải network).

→ Fix hướng DB (missing index, lock, ...), không phải fix network.

Thấy chưa, Wireshark cho bằng chứng **không thể cãi**.

## 🧬 strace — bắt lỗi "silent"

Nhiều lỗi app **không log**: file not found, permission denied, config path sai. App chỉ exit silently. `strace` cho thấy syscall → bắt được "open(...) = -1 ENOENT".

```bash
# Trong netshoot (join target)
strace -p 1 -f -e trace=open,openat,connect,read -s 200 2>&1 | head -100
```

**Giải thích:**
- `-p 1` = attach vào PID 1 (process app, vì `--pid=container:X`).
- `-f` = follow fork (nếu app spawn thread/child).
- `-e trace=open,openat,connect,read` = chỉ trace các syscall này (tránh noise).
- `-s 200` = string arg tối đa 200 ký tự (default 32, bị cắt).
- `2>&1 | head -100` = redirect stderr (strace ghi stderr) vào stdout, lấy 100 dòng đầu.

Ví dụ output:

```
[pid 1] openat(AT_FDCWD, "/config/app.yaml", O_RDONLY) = -1 ENOENT (No such file or directory)
[pid 1] openat(AT_FDCWD, "/config/app.yml", O_RDONLY) = -1 ENOENT
[pid 1] openat(AT_FDCWD, "/app/config.yaml", O_RDONLY) = -1 ENOENT
```

→ App đang **tìm config ở 3 chỗ, không thấy**, nên chết. Không log gì trong `docker logs`. Chỉ `strace` thấy.

> [!TIP]
> `strace -c -p 1` chạy 30 giây rồi Ctrl-C → in **summary** số lần mỗi syscall + thời gian. Thấy app gọi `read()` 1 triệu lần hay `futex()` 10 triệu lần → biết bottleneck.

## 🗂 Đọc `/proc/<pid>/...`

Linux expose rất nhiều info qua `/proc`. Trong netshoot (join target), truy cập `/proc/1/*`:

```bash
# Environment variables của app
cat /proc/1/environ | tr '\0' '\n'
# PATH=/usr/local/bin:...
# DB_HOST=postgres
# SECRET_KEY=abc123       ← cẩn thận nhạy cảm

# Mở file (file descriptor)
ls -la /proc/1/fd/
# 0 -> /dev/null
# 1 -> pipe:[123]              ← stdout
# 2 -> pipe:[124]              ← stderr
# 3 -> socket:[456]            ← socket đang mở
# 4 -> /app/data/db.sqlite      ← file app đang mở

# Socket TCP đang mở
cat /proc/1/net/tcp
# sl  local_address  rem_address   st ...
# 0: 0100007F:1F90   00000000:0000  0A      ← listen 127.0.0.1:8080
# 1: 0100007F:1F90   0100007F:C3A4  01      ← established client

# Giới hạn resource (ulimit)
cat /proc/1/limits
# Max open files  1024    4096
# Max processes   1024    4096
# Max memory      unlimited unlimited

# Command line gốc
cat /proc/1/cmdline | tr '\0' ' '
# python3 /app/main.py --port 8000

# Memory map (thư viện nào đang load)
cat /proc/1/maps | head
# 55a3... r-xp ... /app/python3
# 7f12... r--p ... /lib/x86_64-linux-gnu/libc.so.6
```

**Hữu ích khi**:
- App log không in env → đọc `/proc/1/environ` để confirm env đúng.
- App treo → `/proc/1/fd/` xem file nào đang mở bị lock.
- Tràn fd → `ls /proc/1/fd/ | wc -l` đếm, so với `limits`.

## 📅 docker events — xem lifecycle

```bash
docker events --since 1h --filter 'event=die' --filter 'event=oom'
# 2026-12-13T10:22:15 container die abc123 (exitCode=137, ...)
# 2026-12-13T10:25:40 container oom abc124
```

**Giải thích:**
- `--since 1h` = event 1 giờ qua.
- `--filter 'event=die'` = chỉ event container chết.
- `--filter 'event=oom'` = chỉ event OOM killed.
- `exitCode=137` = SIGKILL (thường OOM).
- `exitCode=139` = SIGSEGV (segfault).
- `exitCode=143` = SIGTERM (graceful shutdown).

**Lifecycle events** Docker emit: `create`, `start`, `die`, `destroy`, `oom`, `health_status`, `exec_start`, ...

Hữu ích khi: "container đã restart mấy lần", "lần cuối OOM là khi nào".

## 💀 Core dump (brief)

Khi app crash hard (segfault), kernel ghi **core dump** = snapshot memory. Enable: `docker run --ulimit core=-1 ...`. Trong host set `core_pattern` để chỉ định nơi ghi. Mở bằng `gdb <binary> <core>` rồi `bt` để xem stack trace lúc chết. **Dùng cho**: lỗi C extension, native binary crash. Python/Node thường không cần.

> [!WARNING]
> Core dump có thể chứa **memory dump** gồm password, token, secret đang nằm trong RAM. Không upload core dump ra ngoài security boundary (vd public issue tracker) mà chưa redact. Treat chúng như secret.

## 🧪 Lab chaos — "Distroless Python crash, không shell, debug tối đa"

**Bối cảnh:** Deploy prod payment service distroless. Container crash loop. `docker logs` trống. `docker exec sh` fail. 1h sáng, cần fix trước khi giờ cao điểm 7h.

### Setup

```bash
mkdir -p ~/docker-lab-21 && cd ~/docker-lab-21
```

Tạo `app.py`:

```python
import os, time, yaml, logging, sys
from flask import Flask

logging.basicConfig(stream=sys.stdout, level=logging.INFO)
log = logging.getLogger('payment')

# CỐ Ý: đọc env lẫn config file
API_KEY = os.environ['PAYMENT_API_KEY']
with open('/config/payment.yaml') as f:
    cfg = yaml.safe_load(f)

app = Flask(__name__)

@app.route('/')
def home():
    return f'Payment OK, provider={cfg["provider"]}'

if __name__ == '__main__':
    log.info(f'Starting with provider={cfg["provider"]}')
    app.run(host='0.0.0.0', port=8000)
```

Tạo `Dockerfile`:

```dockerfile
FROM python:3.12-slim AS builder
WORKDIR /build
RUN pip install --target=/pkgs flask pyyaml

FROM gcr.io/distroless/python3-debian12:nonroot
WORKDIR /app
COPY --from=builder /pkgs /app
COPY app.py /app/app.py
ENV PYTHONPATH=/app
EXPOSE 8000
CMD ["/app/app.py"]
```

Tạo `docker-compose.yml`:

```yaml
services:
  payment:
    build: .
    image: payment:distroless
    container_name: payment
    ports:
      - "8000:8000"
    # CỐ Ý KHÔNG set env PAYMENT_API_KEY
    # CỐ Ý KHÔNG mount /config
    restart: on-failure:5
```

Build và chạy:

```bash
docker compose up -d --build
```

### Act 1 — "Container restart loop, logs trống"

```bash
docker compose ps
# NAME      STATUS
# payment   Restarting (1) 2 seconds ago

docker compose logs payment
# (có thể thấy KeyError: 'PAYMENT_API_KEY' nếu may)
# hoặc nothing
```

Thực tế distroless Python log stack trace có thể bị cắt nếu restart quá nhanh.

Timeline:

| 01:10 | `compose ps`: payment Restarting | Container chết ngay sau start |
| 01:10 | `logs`: KeyError hoặc trống | App crash lúc import |

### Act 2 — "Thử exec, fail"

```bash
docker exec -it payment sh
# OCI runtime exec failed: exec: "sh": executable file not found

docker exec -it payment /bin/sh
# cùng lỗi

docker exec -it payment ls /app
# cùng lỗi

docker exec -it payment /app/app.py
# container đang restart, chưa chắc exec vào lúc running
# nếu vào: thấy stack trace Python
```

**Vấn đề**: distroless, không shell. Restart loop, khó attach.

### Act 3 — "Thử debug variant"

Idea: tạm rebuild với `:debug` tag để có shell.

Sửa Dockerfile:

```dockerfile
FROM python:3.12-slim AS builder
WORKDIR /build
RUN pip install --target=/pkgs flask pyyaml

FROM gcr.io/distroless/python3-debian12:debug
WORKDIR /app
COPY --from=builder /pkgs /app
COPY app.py /app/app.py
ENV PYTHONPATH=/app
EXPOSE 8000
CMD ["/app/app.py"]
```

Chỉ đổi 1 dòng: `:nonroot` → `:debug`. Rebuild:

```bash
docker compose up -d --build
docker compose logs payment --tail 20
# KeyError: 'PAYMENT_API_KEY'
```

Giờ thấy stack trace rõ ràng.

Thử exec:

```bash
docker exec -it payment /busybox/sh
# / $                             ← có shell!

/ $ ls /app
app.py  flask/  pyyaml/
/ $ env | grep PAY
# (trống)                         ← confirm env không có
/ $ ls /config
# ls: /config: No such file or directory
/ $ exit
```

**Timeline:**

| 01:15 | Rebuild với `:debug`, có `/busybox/sh` | Tạm thời có shell |
| 01:16 | `env | grep PAY`: trống | Env `PAYMENT_API_KEY` thiếu |
| 01:16 | `ls /config`: không tồn tại | Mount config cũng thiếu |

### Act 4 — "Fix env, vẫn crash"

Sửa `docker-compose.yml`, thêm env:

```yaml
    environment:
      PAYMENT_API_KEY: "test-key-123"
```

Rebuild + up:

```bash
docker compose up -d
docker compose logs payment --tail 20
# FileNotFoundError: [Errno 2] No such file or directory: '/config/payment.yaml'
```

Env fix rồi, nhưng app vẫn crash — thiếu config file. Lỗi này **không hiện rõ ở lần chạy đầu** (vì chết ở env trước).

### Act 5 — "Dùng netshoot + strace để tìm lỗi silent"

App restart quá nhanh, khó attach. Tạm override entrypoint cho container ngủ:

```yaml
    entrypoint: ["/busybox/sleep", "3600"]
```

```bash
docker compose up -d
```

Bỏ override, up lại, attach netshoot nhanh:

```bash
docker compose up -d

# terminal khác, NHANH:
docker run --rm -it \
  --pid=container:payment \
  --cap-add=SYS_PTRACE \
  nicolaka/netshoot:v0.14 \
  sh -c "strace -p 1 -f -e trace=openat -s 200 2>&1 | head -50"
```

Output:

```
[pid 1] openat(AT_FDCWD, "/config/payment.yaml", O_RDONLY) = -1 ENOENT
```

→ Confirm app thiếu file `/config/payment.yaml`.

### Act 6 — "Fix config file, mount vào"

Tạo file config:

```bash
mkdir -p config
cat > config/payment.yaml <<'EOF'
provider: stripe
timeout: 30
EOF
```

Sửa `docker-compose.yml`:

```yaml
    volumes:
      - ./config:/config:ro
```

Rebuild/up, test:

```bash
docker compose up -d
docker compose logs payment
# INFO:payment:Starting with provider=stripe
# * Running on http://0.0.0.0:8000

curl http://localhost:8000
# Payment OK, provider=stripe
```

**Fixed!**

### Act 7 — "Debug DB issue bằng tcpdump → Wireshark"

Thêm DB service, attach netshoot với NET_ADMIN cap:

```bash
docker run --rm -it \
  --name debug \
  --pid=container:payment \
  --network=container:payment \
  --cap-add=NET_ADMIN \
  -v $(pwd):/host \
  nicolaka/netshoot:v0.14

# Trong netshoot:
tcpdump -i any -w /host/dump.pcap 'port 5432'
# Ctrl-C sau 30s
```

File pcap xuất hiện ngay trên host (nhờ mount `-v $(pwd):/host`). Mở:

```bash
open -a Wireshark ./dump.pcap
```

Wireshark: xem handshake, query, response, đo RTT, phát hiện retransmit.

> [!NOTE]
> Nếu không mount volume mà `docker cp debug:/tmp/dump.pcap .` thì **phải copy trước khi netshoot exit** — container ephemeral biến mất ngay sau exit.

### Act 8 — Đổi về distroless :nonroot cho prod, cleanup

Sửa Dockerfile lại: `:debug` → `:nonroot`:

```dockerfile
FROM gcr.io/distroless/python3-debian12:nonroot
```

Rebuild, verify app chạy:

```bash
docker compose up -d --build
docker compose logs payment
# Payment OK
```

Giờ không có shell, nhưng với env + config đã đúng → app chạy tốt. Debug variant chỉ dùng tạm khi fire.

Cleanup:

```bash
docker compose down -v
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Container restart loop, logs trống | Chuyện thường của distroless crash |
| 2 | `docker exec sh` fail | Distroless không có shell |
| 3 | Rebuild `:debug` variant | Hack có shell tạm thời |
| 4 | Fix env, app vẫn chết | Lỗi tiếp theo xuất hiện |
| 5 | netshoot + strace → bắt `openat ENOENT` | strace bắt lỗi "silent" |
| 6 | Mount config, fix | Hai nguyên nhân, fix cả hai |
| 7 | tcpdump → copy → Wireshark | Workflow pcap đầy đủ |
| 8 | Đổi lại `:nonroot` cho prod | Debug variant không deploy |

## 🧭 Flowchart ra quyết định — container prod có vấn đề

```mermaid
flowchart TD
    Start[Container prod có vấn đề] --> Q1{Container đang running?}
    Q1 -->|No, exited/restart loop| EX[Logs + inspect<br/>Rebuild :debug để shell<br/>Hoặc chroot rootfs]
    Q1 -->|Yes, running| Q2{Cần xem process/network?}
    Q2 -->|Có network/HTTP debug| NS[netshoot --network=container:X]
    Q2 -->|Có syscall debug| NSS[netshoot --pid=container:X<br/>--cap-add SYS_PTRACE<br/>strace -p 1]
    Q2 -->|Chỉ cần file| CR[Alpine mount rootfs<br/>hoặc docker cp]
    NS --> Collect[tcpdump -w, copy pcap<br/>Wireshark]
    NSS --> Collect
    EX --> Fix[Fix root cause,<br/>đổi lại :nonroot deploy]
    CR --> Fix
    Collect --> Fix

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style Q1 fill:#fff3cd,stroke:#856404,color:#000
    style Q2 fill:#fff3cd,stroke:#856404,color:#000
    style EX fill:#f8d7da,stroke:#721c24,color:#000
    style NS fill:#d1ecf1,stroke:#0c5460,color:#000
    style NSS fill:#d1ecf1,stroke:#0c5460,color:#000
    style CR fill:#d1ecf1,stroke:#0c5460,color:#000
    style Collect fill:#fff3cd,stroke:#856404,color:#000
    style Fix fill:#d4edda,stroke:#155724,color:#000
```

## 🔭 Teaser — kubectl debug

Trên Kubernetes, cùng concept nhưng tích hợp sẵn:

```bash
kubectl debug payment-abc123 -it --image=nicolaka/netshoot --target=payment
```

- `--image=nicolaka/netshoot` = image debug.
- `--target=payment` = share process namespace với container `payment` trong pod.

K8s tự tạo "ephemeral container" trong pod, share namespace. Không rebuild gì.

Chi tiết sẽ ở **k8s-lab** sau.

## ✅ Check — bạn đã sẵn sàng?

- [ ] Giải thích được vì sao prod dùng distroless (size, CVE, attack surface).
- [ ] Biết 4 cách debug distroless container + ưu nhược.
- [ ] Chạy được `netshoot` với `--pid=container:X --network=container:X`.
- [ ] Dùng được `tcpdump -w`, copy ra host, mở Wireshark.
- [ ] Dùng được `strace -p 1 -e trace=openat` để bắt file not found.
- [ ] Đọc được `/proc/1/environ`, `/proc/1/fd/`, `/proc/1/limits`.
- [ ] Biết `docker events --filter event=oom` để xem OOM history.
- [ ] Khi nào dùng image `:debug` variant (dev/test, không prod).
- [ ] Hiểu capability cần thiết: `SYS_PTRACE` cho strace, `NET_ADMIN` cho tcpdump.

## 📚 Đọc thêm

- [Google Distroless images](https://github.com/GoogleContainerTools/distroless) — repo + tag list.
- [nicolaka/netshoot](https://github.com/nicolaka/netshoot) — tool list full.
- [tcpdump filter syntax](https://www.tcpdump.org/manpages/pcap-filter.7.html) — BPF filter.
- [Wireshark tutorial](https://www.wireshark.org/docs/wsug_html_chunked/) — GUI chi tiết.
- [strace tutorial](https://strace.io/) — syscall tracer.
- [Linux namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html) — foundation của container.
- Xem lại [Module 08 — Troubleshooting](08-troubleshooting.vi.md) và [Module 20 — Logging & Observability](20-logging-va-observability.vi.md).

---

**Tiếp theo:** [Module 22 — CI/CD production-grade](22-ci-cd-production.vi.md)
