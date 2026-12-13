# 16. Resource management & limits — CPU, RAM, OOM-kill

**Mục tiêu:** Sau module này, bạn **đặt được limit CPU/RAM** cho container (`--cpus`, `-m`), hiểu **cgroups** làm gì dưới mui, đọc được **exit code 137** và biết nó là OOM-kill, nhìn `docker stats` để monitoring real-time, và tránh pitfall kinh điển "JVM/Node/Python không tự biết limit nên ăn hết RAM rồi bị giết". Bạn cũng viết được `deploy.resources.limits` trong Compose và biết dùng `--ulimit` cho app mở nhiều file.

Đây là module **cuối của phần 13-16**. Nếu Module 13 dạy image gọn, Module 14 dạy build nhanh, Module 15 dạy build an toàn — thì Module 16 dạy **chạy container không phá hàng xóm**.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Resource limit** | Giới hạn CPU/RAM/IO mà một container được dùng. Hệ điều hành enforce. |
| **cgroups** | Control Groups — cơ chế Linux kernel để cấp phát và giới hạn tài nguyên cho process group. Docker dùng cgroups ngầm. |
| **CPU core** | "Lõi" CPU. Mac M2 Pro có 10-12 core. `--cpus=1.5` = 1.5 core. |
| **CPU share** | Trọng số (weight) chia CPU khi contention. Mặc định 1024. Không phải hard limit. |
| **RAM / Memory** | Bộ nhớ RAM container được cấp. `-m 512m` = 512MB hard limit. |
| **Soft limit** (reservation) | "Yêu cầu tối thiểu" — Docker cố cấp đủ, nhưng không hard. |
| **Hard limit** | "Tuyệt đối không vượt". Container vượt → OOM-killed. |
| **OOM** | Out Of Memory — kernel hết RAM, phải giết process. |
| **OOM-kill** | Kernel chọn process để giết (dựa trên OOM score). Container bị kill → exit code 137. |
| **Exit code 137** | 128 + 9 (SIGKILL). Thường = OOM-killed. |
| **Exit code 143** | 128 + 15 (SIGTERM). Container bị stop graceful. |
| **ulimit** | Giới hạn resource OS-level (số file open, số process, stack size). Khác cgroup. |
| **nofile** | Số file descriptor max process mở được cùng lúc. Node/Elasticsearch cần cao. |
| **docker stats** | Lệnh real-time xem CPU/RAM/network/disk IO của container. |
| **cAdvisor** | Tool Google thu thập metric container, feed cho Prometheus. |
| **swap** | Bộ nhớ ảo dùng disk khi RAM đầy. Chậm. Docker mặc định bật swap trong limit. |
| **stress** | CLI tool giả lập tải CPU/RAM/IO để test limit. |

## 🎯 Khái niệm cốt lõi — Vì sao phải limit?

### 🍽 Analogy — Container không limit = khách ăn buffet không giới hạn

> [!IMPORTANT]
> **Analogy — Buffet nhà hàng**
>
> Nhà hàng buffet có **100 suất cua**. 50 khách đặt chỗ.
>
> - **Không giới hạn mỗi khách**: khách VIP đầu tiên ăn 80 con. 49 khách sau ăn 20 con. Nhiều khách ra về bực bội.
> - **Giới hạn 2 con/khách**: ai cũng được 2 con. Hết suất thì hết, không ai bị ép phần của người khác.
>
> Container = khách. RAM/CPU máy = suất cua. Limit = "mỗi khách chỉ được 2 con".
>
> **Container không limit** = một container Python ăn 16GB RAM → kernel hết RAM → giết đại 1 container khác (có thể là database bạn cần!) → stack sập đổ dây chuyền.

### Hậu quả cụ thể của "không limit"

| Tình huống | Kết quả |
| --- | --- |
| Container Node bị memory leak | Ăn hết 16GB RAM máy → kernel OOM-killer bắn đại một process → có thể giết container Postgres neighbor |
| Container test chạy pytest song song | Fork 200 process → ăn hết CPU → container Grafana không trả lời → alert spam |
| Container crawler mở 10k socket | Cạn file descriptor toàn máy → mọi app khác không mở nổi socket mới |
| Container build image | `go build` dùng tất cả core → container database latency tăng 10x |

Bài học: **mọi container production đều cần limit**. Dev local có thể lỏng lẻo — prod thì không.

## 🧠 cgroups — nghe tên, không cần hiểu sâu

**Control Groups** (cgroups) là cơ chế Linux kernel từ 2007. Nó cho phép:
- Group process lại với nhau.
- Áp dụng limit (CPU share, memory max, IO bandwidth).
- Thống kê usage.

Docker dùng cgroups ngầm. Khi bạn `docker run -m 512m`, Docker tạo một cgroup cho container, set `memory.max=512M`. Kernel enforce — container cố alloc 600MB → `ENOMEM` hoặc OOM-kill.

Bạn **không cần gõ cgroup trực tiếp** — Docker làm giúp. Nhưng biết tên để Google khi đọc kernel log.

> [!NOTE]
> Linux hiện đại (kernel 5.0+) dùng **cgroups v2** (unified hierarchy). Cũ hơn là **v1**. Docker hỗ trợ cả hai. OrbStack dùng v2.

## 💾 Memory limit

### Cú pháp cơ bản

```bash
docker run -m 512m nginx:alpine
# -m 512m  = hard limit 512 megabyte
```

Đơn vị: `b`, `k`, `m`, `g`. Phổ biến dùng `m` (MB) hoặc `g` (GB).

### Reservation (soft limit)

```bash
docker run --memory=1g --memory-reservation=256m nginx:alpine
# --memory=1g              = hard limit 1GB (không vượt được)
# --memory-reservation=256m = yêu cầu tối thiểu 256MB (Docker ưu tiên)
```

Reservation hữu ích khi server có nhiều container: Docker scheduler biết container nào "quan trọng" phải đảm bảo RAM.

### OOM-kill — khi vượt limit

```bash
docker run -d --name hungry -m 128m polinux/stress \
    stress --vm 1 --vm-bytes 500M --vm-hang 0
# Container cố alloc 500MB, limit 128MB → kernel kill
```

Kiểm tra sau vài giây:

```bash
docker ps -a | grep hungry
# CONTAINER ID  IMAGE           ...   STATUS                    NAMES
# ...           polinux/stress  ...   Exited (137) 2 seconds ago hungry
#                                                 ^^^
```

**Exit code 137 = 128 + 9 (SIGKILL)** = OOM-kill.

Chi tiết hơn:

```bash
docker inspect hungry --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
# true 137
```

`OOMKilled: true` là bằng chứng chắc chắn — kernel đã OOM-kill.

Trong kernel log (Linux host):

```bash
dmesg | grep -i "killed process"
# [...] Out of memory: Killed process 12345 (stress) ...
```

Trên Mac với OrbStack:

```bash
orb logs system | grep -i oom
# tương tự
```

> [!IMPORTANT]
> **Exit code 137 không LUÔN là OOM**. Nó chỉ nói "process bị SIGKILL". Có thể do `docker kill`, `kubectl delete --force`, hay OOM. Check `State.OOMKilled` để confirm.

### Swap — đừng để container dùng swap

Mặc định Docker cho container dùng swap gấp 2 memory limit. Nghĩa là `-m 512m` → có thể dùng tới 1GB RAM + swap.

Swap trên disk = chậm. Container "sống" nhưng app latency tăng 100x.

Tắt swap:

```bash
docker run -m 512m --memory-swap=512m nginx:alpine
# --memory-swap=512m == memory → không có swap
```

Hoặc:

```bash
docker run -m 512m --memory-swap=-1 nginx:alpine
# -1 = unlimited swap (hiếm dùng)
```

> [!TIP]
> Production best practice: `--memory-swap=<same as memory>` để **tắt swap**. Thà OOM-kill cho biết (bạn fix leak) còn hơn app chạy chậm âm thầm vì swap.

## ⚡ CPU limit

### `--cpus=N` — hard limit

```bash
docker run --cpus=1.5 nginx:alpine
# Container dùng tối đa 1.5 CPU core
```

Trên máy 8 core: container chỉ "nhìn thấy" 1.5 core — kể cả khi 6.5 core khác đang rảnh.

Có thể lẻ: `--cpus=0.5` (nửa core), `--cpus=2.75`.

### `--cpu-shares=N` — weight

```bash
docker run --cpu-shares=512 nginx:alpine
# Weight 512. Mặc định 1024.
```

Khi 2 container cùng muốn CPU, kernel chia theo tỷ lệ share:
- Container A: share=1024, Container B: share=512 → A được 2/3 CPU, B được 1/3.

**Khác hard limit**: khi chỉ 1 container cần CPU, nó dùng được full dù share nhỏ.

### Khi dùng cpus vs cpu-shares

| Scenario | Dùng | Vì sao |
| --- | --- | --- |
| Predictable throughput (SLA) | `--cpus=2` | Cố định, app không "bất ngờ" được boost |
| Multi-tenant, workload burst | `--cpu-shares=512` | Flexible, tận dụng CPU rảnh |
| CI runner cho 10 jobs song song | `--cpu-shares` cho fairness | Mọi job được chia đều |
| Serverless-style, autoscale | `--cpus=1` hard | Billing dễ, scale ngang |

### CPU affinity (pin core)

```bash
docker run --cpuset-cpus="0,1" nginx:alpine
# Container chỉ chạy trên core 0 và 1
```

Hữu ích khi cần NUMA affinity (database, HFT). Ít dùng trong QA.

## 📝 Compose equivalent

Trong `docker-compose.yml`:

```yaml
services:
  api:
    image: myapp:v1
    deploy:
      resources:
        limits:
          cpus: '1.5'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 128M
```

Giải thích:
- `deploy.resources.limits` = hard limit (giống `--cpus`, `-m`).
- `deploy.resources.reservations` = soft limit (giống `--memory-reservation`).

> [!WARNING]
> Trong Compose **v2 standalone**, `deploy.resources` **chỉ có hiệu lực** khi dùng Swarm (`docker stack deploy`), KHÔNG tự động apply cho `docker compose up`. Để Compose apply limit, Docker Compose v2.x mới (≥ 2.20) đã hỗ trợ — nhưng vẫn kiểm tra:
>
> ```bash
> docker compose up -d
> docker inspect app-api-1 --format '{{.HostConfig.Memory}}'
> # Nếu 0 → limit không apply. Dùng cú pháp cũ:
> ```
>
> Cú pháp cũ v1 (fallback):
>
> ```yaml
> services:
>   api:
>     image: myapp:v1
>     mem_limit: 512m
>     cpus: 1.5
> ```

Test nhanh xem apply hay không:

```bash
docker inspect <container> --format '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}}'
# 536870912 1500000000     ← 512MB + 1.5 CPU đã apply
# 0 0                      ← chưa apply
```

## 📂 ulimit — số file open

Khác resource limit (CPU/RAM) — **ulimit** là OS-level, giới hạn:
- `nofile` — số file descriptor (socket, file open).
- `nproc` — số process con fork.
- `stack` — kích thước stack.

### Khi nào cần tăng nofile

| App | Lý do |
| --- | --- |
| **Elasticsearch** | Mở nhiều file index + socket. Default 1024 không đủ. |
| **Node.js server** | Mỗi connection = 1 socket = 1 fd. High-traffic → vượt 1024. |
| **Nginx** | Tương tự Node. |
| **Postgres** | Nhiều connection + file WAL. |

### Cú pháp

```bash
docker run --ulimit nofile=65536:65536 elasticsearch:8
# soft:hard — cả hai cùng 65536
```

Compose:

```yaml
services:
  es:
    image: elasticsearch:8
    ulimits:
      nofile:
        soft: 65536
        hard: 65536
      memlock:
        soft: -1
        hard: -1
```

`memlock: -1` = unlimited — ES cần lock memory không swap.

### Check ulimit trong container

```bash
docker exec <container> sh -c 'ulimit -n'
# 65536   ← ok

docker exec <container> sh -c 'ulimit -a'
# core file size, data seg size, nofile, nproc ... đầy đủ
```

Nếu app báo `EMFILE: too many open files` → tăng ulimit nofile.

## 📊 docker stats — monitoring real-time

```bash
docker stats
# CONTAINER ID  NAME       CPU %    MEM USAGE / LIMIT  MEM %  NET I/O         BLOCK I/O
# abc123        myapi      23.45%   256MiB / 512MiB    50.0%  1.2MB / 800kB   10MB / 2MB
# def456        mydb       5.21%    1.5GiB / 2GiB      75.0%  500kB / 1.2MB   50MB / 100MB
```

Flag hay dùng:

```bash
docker stats --no-stream
# Snapshot 1 lần, không realtime (dùng trong script)

docker stats myapi mydb
# Chỉ 2 container cụ thể

docker stats --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
# Custom format

docker stats --no-stream --format "{{.MemUsage}}" myapi
# "256MiB / 512MiB"
```

### Đọc output

- **CPU %** — % của 1 core. Trên máy 8 core, container dùng 4 core → hiện `400%`.
- **MEM USAGE / LIMIT** — "đang dùng / được phép". Gần LIMIT → nguy cơ OOM.
- **MEM %** — tỷ lệ usage/limit.
- **NET I/O** — tổng bytes nhận/gửi từ khi start.
- **BLOCK I/O** — tổng bytes đọc/ghi disk.

> [!TIP]
> Khi debug "app chậm", chạy `docker stats` 1 phút để xem. Nếu CPU% chạm 100% của limit → bottleneck CPU. Nếu MEM% chạm 95% → có thể đang swap. NET I/O cao → network bound.

## 🔬 cAdvisor — metric cho production

`docker stats` thủ công. Production cần metric persistent + alert.

**cAdvisor** (Container Advisor) của Google thu thập metric tất cả container, expose Prometheus format:

```bash
docker run -d \
    --name cadvisor \
    --volume=/:/rootfs:ro \
    --volume=/var/run:/var/run:ro \
    --volume=/sys:/sys:ro \
    --volume=/var/lib/docker/:/var/lib/docker:ro \
    --publish=8080:8080 \
    gcr.io/cadvisor/cadvisor:latest
```

Mở `http://localhost:8080` → UI với CPU/RAM từng container. Scrape `/metrics` bằng Prometheus → Grafana dashboard.

Đây là teaser cho module observability (module tương lai). Trong lab QA: `docker stats` đủ.

## ⚠️ Pitfall — JVM/Node/Python không tự biết limit

Đây là **bẫy production phổ biến nhất 2026**.

### JVM

JVM mặc định query `/proc/meminfo` → thấy RAM host (ví dụ 64GB) → set heap max = 16GB (1/4 host). Container limit 512MB → JVM cố alloc 2GB → **OOM-killed**.

**Fix**: set heap bằng flag `-Xmx`:

```dockerfile
FROM eclipse-temurin:21-jre-alpine
COPY app.jar /app.jar
ENV JAVA_OPTS="-Xms128m -Xmx400m"
CMD ["sh", "-c", "java $JAVA_OPTS -jar /app.jar"]
```

JVM 10+ hỗ trợ `+UseContainerSupport` (mặc định ON) — tự detect cgroup limit:

```bash
java -XX:MaxRAMPercentage=75 -jar app.jar
# Dùng 75% container memory limit làm heap max
```

> [!IMPORTANT]
> `-Xmx` phải **nhỏ hơn** container limit, không bằng. JVM còn cần RAM cho metaspace, thread stack, direct memory. Rule of thumb: `-Xmx = 70-80% container limit`. Container 512MB → `-Xmx400m`.

### Node.js

Node V8 heap mặc định ~1.5GB (64-bit). Container limit 512MB → Node cố grow heap → OOM.

**Fix**:

```dockerfile
FROM node:20-alpine
COPY . /app
WORKDIR /app
ENV NODE_OPTIONS="--max-old-space-size=400"
CMD ["node", "server.js"]
```

`--max-old-space-size=400` = heap max 400MB (cho container 512MB).

### Python

Python không có "heap max" tường minh — nó alloc theo nhu cầu. Nhưng:
- **Multiprocessing / gunicorn workers** không biết cgroup, fork theo `os.cpu_count()` (= CPU host, không phải container).

Container limit `--cpus=2` → `os.cpu_count()` vẫn trả 8 (CPU máy) → gunicorn fork 17 worker (2×CPU+1) → ăn hết RAM.

**Fix**:

```python
# gunicorn config
import os
workers = int(os.getenv("WEB_CONCURRENCY", "4"))  # set explicit
```

```dockerfile
ENV WEB_CONCURRENCY=4
CMD ["gunicorn", "-w", "4", "main:app"]
```

Hoặc dùng lib `psutil` + đọc cgroup:

```python
from pathlib import Path
# cgroup v2
cpu_limit = Path("/sys/fs/cgroup/cpu.max").read_text().split()[0]
if cpu_limit != "max":
    cpus = int(cpu_limit) / 100000  # quota/period
```

### Go

Go runtime 1.19+ hỗ trợ `GOMEMLIMIT` env:

```dockerfile
ENV GOMEMLIMIT=400MiB
ENV GOMAXPROCS=2
```

`GOMAXPROCS` tự detect cgroup trong Go 1.21+. Trước đó phải set thủ công.

## 🎬 Scenario — "Container memory bomb làm Mac bị lag"

**WHO:** Linh, QA, test một script Python mới của dev — nghi ngờ nó memory leak.
**WHAT:** Chạy container không limit, quạt Mac kêu, mọi app khác giật.
**WHEN:** Chiều thứ Ba, đang có meeting Zoom.

Chạy không limit:

```bash
docker run --rm polinux/stress stress --vm 1 --vm-bytes 4G --vm-hang 10
# Cố alloc 4GB
```

Mac bắt đầu swap. Zoom lag. Bạn hoảng → Ctrl+C.

**Fix** — luôn limit khi test unknown workload:

```bash
docker run --rm -m 256m polinux/stress stress --vm 1 --vm-bytes 4G --vm-hang 10
# Limit 256MB → container bị OOM-kill sau vài giây
# Mac KHÔNG bị ảnh hưởng
```

Verify OOM:

```bash
docker run -d --name bomb -m 256m polinux/stress stress --vm 1 --vm-bytes 4G --vm-hang 0
sleep 3
docker inspect bomb --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
# true 137
docker rm bomb
```

**Bài học**: mọi `docker run` thử nghiệm → thêm `-m` ít nhất.

## 🎬 Scenario — "Node app bị OOM-kill dù limit 512M và usage 'chỉ 300M'"

**WHO:** Minh, QA, test container Node API với limit 512M.
**WHAT:** `docker stats` thấy mem usage ~300M. Nhưng container cứ bị restart mỗi 2-3 phút.
**WHEN:** Monday morning, trước demo.

Kiểm tra:

```bash
docker inspect app-api-1 --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.RestartCount}}'
# true 137 15
```

OOM-killed 15 lần. Nhưng `docker stats` chỉ thấy 300M?

**Lý do**: `docker stats` lấy snapshot định kỳ. Giữa 2 snapshot, Node V8 có thể spike heap (garbage collection trigger) lên 550M → OOM → restart → về 50M.

**Fix** — set `--max-old-space-size`:

```yaml
services:
  api:
    image: myapi:v1
    environment:
      NODE_OPTIONS: "--max-old-space-size=400"
    deploy:
      resources:
        limits:
          memory: 512M
```

Node sẽ GC aggressive ở 400M, không bao giờ chạm 512M. Container ổn định.

Verify:

```bash
docker compose up -d
sleep 60
docker inspect app-api-1 --format '{{.RestartCount}}'
# 0   ← không restart nữa
```

## 🧪 Lab chaos — "Container ăn hết máy, debug, fix, monitoring"

### Setup

```bash
mkdir -p ~/docker-lab-16 && cd ~/docker-lab-16
```

### Act 1 — Memory bomb không limit

```bash
docker run -d --name bomb-free polinux/stress stress --vm 1 --vm-bytes 2G --vm-hang 0
```

Watch `docker stats` 15 giây:

```bash
docker stats --no-stream bomb-free
# MEM USAGE sẽ tăng dần đến ~2GB
```

Trên Mac: quạt kêu, Activity Monitor báo OrbStack dùng nhiều RAM.

> [!NOTE]
> OrbStack cô lập VM, nên Mac host không crash. Trên Linux server thật, một container no-limit có thể làm server chết.

Dọn:

```bash
docker rm -f bomb-free
```

### Act 2 — Thêm limit, quan sát OOM-kill

```bash
docker run -d --name bomb-limit -m 128m polinux/stress stress --vm 1 --vm-bytes 500M --vm-hang 0
sleep 5
docker ps -a | grep bomb-limit
# STATUS: Exited (137)
docker inspect bomb-limit --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
# true 137
```

OOM-killed như mong đợi. Dọn:

```bash
docker rm bomb-limit
```

### Act 3 — Compose với limit + reservation

```bash
cat > docker-compose.yml <<'EOF'
services:
  api:
    image: python:3.12-slim
    command: >
      python -c "
      import time
      data = []
      for i in range(1000):
          data.append(bytearray(10*1024*1024))  # 10MB mỗi lần
          print(f'allocated {(i+1)*10}MB', flush=True)
          time.sleep(0.5)
      "
    deploy:
      resources:
        limits:
          memory: 128M
        reservations:
          memory: 64M
    mem_limit: 128m   # fallback cho compose non-swarm
EOF
```

```bash
docker compose up -d
sleep 15
docker compose ps
# STATE có thể "restarting" vì container OOM rồi Docker restart loop
```

Theo dõi log:

```bash
docker compose logs api | tail -20
# ...
# allocated 110MB
# allocated 120MB
# (biến mất — bị kill)
```

Inspect:

```bash
docker inspect $(docker compose ps -q api) --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
# true 137
```

Dọn:

```bash
docker compose down
```

### Act 4 — "Cứu hỏa 1" — Node app cứ OOM-kill

Giả lập Node app:

```bash
cat > server.js <<'EOF'
const http = require('http');
const data = [];

http.createServer((req, res) => {
    // Mỗi request giữ 5MB (giả lập leak)
    data.push(Buffer.alloc(5 * 1024 * 1024));
    res.end(`allocated ${data.length * 5}MB`);
}).listen(3000, () => console.log('ready on 3000'));
EOF

cat > Dockerfile <<'EOF'
FROM node:20-alpine
WORKDIR /app
COPY server.js .
CMD ["node", "server.js"]
EOF

docker build -t leaky-node:v1 .
docker run -d --name leaky -m 256m -p 127.0.0.1:3000:3000 leaky-node:v1
```

Spam request:

```bash
for i in $(seq 1 60); do curl -s http://127.0.0.1:3000/ > /dev/null; sleep 0.3; done
# Tới request thứ 40-50, container sẽ bị OOM
```

Kiểm tra:

```bash
docker inspect leaky --format '{{.State.OOMKilled}} {{.RestartCount}}'
# true 0  (nếu không có restart policy)
```

**Fix**: thêm `--max-old-space-size` để Node GC trước khi chạm limit:

```bash
docker rm -f leaky
docker run -d --name leaky-fixed -m 256m -e NODE_OPTIONS="--max-old-space-size=200" \
    -p 127.0.0.1:3000:3000 leaky-node:v1

for i in $(seq 1 100); do curl -s http://127.0.0.1:3000/ > /dev/null; sleep 0.2; done
# Giờ khi chạm 200MB, Node throw "heap out of memory" trong app
# Container vẫn chạy (Node process có thể tự recover hoặc crash gracefully — tuỳ handler)
```

Verify:

```bash
docker logs leaky-fixed 2>&1 | tail -10
# Có thể thấy "JavaScript heap out of memory" — nhưng là lỗi app level, không phải SIGKILL từ kernel
# Container KHÔNG bị OOM-kill (exit code != 137)
```

> [!IMPORTANT]
> Khác biệt quan trọng:
> - **Kernel OOM-kill (exit 137)**: container chết đột ngột, không log cuối. Khó debug.
> - **App heap OOM**: Node throw exception, có stack trace. Debug dễ hơn, có thể catch được.
>
> Set `--max-old-space-size` thấp hơn limit container → chuyển từ (1) sang (2).

Dọn:

```bash
docker rm -f leaky-fixed
```

### Act 5 — "Cứu hỏa 2" — CPU limit làm Playwright test chậm

Tạo stack test Playwright giả:

```bash
cat > Dockerfile.pw <<'EOF'
FROM mcr.microsoft.com/playwright:v1.45.0-jammy
WORKDIR /app
RUN echo "setTimeout(() => process.exit(0), 100)" > test.js
CMD ["node", "test.js"]
EOF

docker build -f Dockerfile.pw -t pw-test:v1 . 2>/dev/null || echo "Skip if no network"
```

Chạy với CPU limit thấp:

```bash
# Baseline không limit
time docker run --rm pw-test:v1 2>/dev/null || echo "image build may be skipped"
```

Với limit:

```bash
time docker run --rm --cpus=0.25 -m 512m pw-test:v1 2>/dev/null || true
# Chậm hơn vì chỉ 0.25 core (dù app chỉ sleep 100ms, container startup nặng)
```

**Bài học**: test container (đặc biệt browser-based) cần **CPU đủ**. Trong CI, đừng set `--cpus=0.5` cho Playwright — minimum 2 CPU.

### Act 6 — Monitoring với docker stats + cAdvisor

Chạy stack nhiều container:

```bash
docker run -d --name web1 --cpus=0.5 -m 128m nginx:alpine
docker run -d --name web2 --cpus=1 -m 256m nginx:alpine
docker run -d --name redis-lab -m 64m redis:7-alpine
```

Xem stats:

```bash
docker stats --no-stream
# Cả 3 container — thấy CPU%, MEM% rõ ràng
```

Chạy cAdvisor:

```bash
docker run -d --name cadvisor \
    --volume=/:/rootfs:ro \
    --volume=/var/run:/var/run:ro \
    --volume=/sys:/sys:ro \
    --volume=/var/lib/docker/:/var/lib/docker:ro \
    --publish=127.0.0.1:8888:8080 \
    --privileged \
    gcr.io/cadvisor/cadvisor:v0.49.1

sleep 5
# Mở http://127.0.0.1:8888 trong trình duyệt
# Thấy UI web với mọi container, CPU/RAM chart theo thời gian
```

> [!TIP]
> cAdvisor chạy standalone đủ cho lab. Production: dùng cAdvisor + Prometheus + Grafana — metric 30 ngày lịch sử, alert theo threshold.

Dọn:

```bash
docker rm -f web1 web2 redis-lab cadvisor
```

### Act 7 — ulimit cho app cần nhiều file descriptor

```bash
cat > check-fd.sh <<'EOF'
#!/bin/sh
echo "ulimit -n: $(ulimit -n)"
echo "ulimit -u: $(ulimit -u)"
EOF
chmod +x check-fd.sh

cat > Dockerfile.fd <<'EOF'
FROM alpine
COPY check-fd.sh /check.sh
CMD ["/check.sh"]
EOF
docker build -f Dockerfile.fd -t check-fd:v1 .
```

Default:

```bash
docker run --rm check-fd:v1
# ulimit -n: 1048576  (hoặc một số khác tuỳ host)
```

Giới hạn:

```bash
docker run --rm --ulimit nofile=1024:1024 check-fd:v1
# ulimit -n: 1024
```

Tăng cho ES-style:

```bash
docker run --rm --ulimit nofile=65536:65536 check-fd:v1
# ulimit -n: 65536
```

### Act 8 — Dọn dẹp toàn bộ

```bash
docker image rm leaky-node:v1 check-fd:v1 pw-test:v1 2>/dev/null
docker image prune -f
cd ~ && rm -rf ~/docker-lab-16
```

### Act 9 — Reflection

1. Container exit code 137 **chắc chắn** là OOM-kill? Giải thích.
2. Bạn thấy `docker stats` MEM = 300M / 512M, ổn định suốt 5 phút. Nhưng container vẫn restart. Checklist 3 bước bạn làm?
3. Compose `deploy.resources.limits` set 512M nhưng `docker inspect ... HostConfig.Memory` ra 0. Vì sao? Fix thế nào?
4. Khi nào dùng `--cpus=N` vs `--cpu-shares=N`?

## 📊 Sơ đồ — Quyết định khi container cứ OOM-kill

```mermaid
flowchart TD
    Start[Container OOM-killed<br/>exit 137, OOMKilled=true] --> Q1{App type?}
    Q1 -->|JVM| JVM[Set -Xmx = 70-80% limit<br/>Hoặc -XX:MaxRAMPercentage=75]
    Q1 -->|Node.js| Node[Set NODE_OPTIONS<br/>--max-old-space-size=80%limit]
    Q1 -->|Python gunicorn| Py[Set WEB_CONCURRENCY<br/>explicit worker count]
    Q1 -->|Go| Go[Set GOMEMLIMIT<br/>GOMAXPROCS]
    Q1 -->|Khác / unknown| Other[Tăng limit tạm<br/>+ profile app]

    JVM --> Verify[Verify: docker stats<br/>MEM% không chạm 95%]
    Node --> Verify
    Py --> Verify
    Go --> Verify
    Other --> Verify

    Verify -->|OK| Done[Ổn định]
    Verify -->|Vẫn OOM| Leak[Memory leak?<br/>Profile heap dump]

    style Start fill:#f8d7da,stroke:#721c24,color:#000
    style JVM fill:#fff3cd,stroke:#856404,color:#000
    style Node fill:#fff3cd,stroke:#856404,color:#000
    style Py fill:#fff3cd,stroke:#856404,color:#000
    style Go fill:#fff3cd,stroke:#856404,color:#000
    style Other fill:#fff3cd,stroke:#856404,color:#000
    style Verify fill:#d1ecf1,stroke:#0c5460,color:#000
    style Done fill:#d4edda,stroke:#155724,color:#000
    style Leak fill:#f8d7da,stroke:#721c24,color:#000
```

## 📋 Checklist resource cho container production

- [ ] Mọi container prod có `-m` / `deploy.resources.limits.memory`?
- [ ] Mọi container prod có `--cpus` / `deploy.resources.limits.cpus`?
- [ ] App runtime được config để **tôn trọng limit** (Xmx, max-old-space-size, GOMEMLIMIT)?
- [ ] `--memory-swap` = `--memory` để tắt swap trong prod?
- [ ] App cần nhiều fd (ES, Node, nginx) → set `--ulimit nofile=65536`?
- [ ] Verify limit apply bằng `docker inspect ... HostConfig.Memory/NanoCpus`?
- [ ] Có monitoring (docker stats, cAdvisor, Prometheus)?
- [ ] Alert khi MEM% > 85% hoặc CPU% > 90% sustained?
- [ ] Reservation set cho container quan trọng (DB, broker)?

## ✅ Check — bạn đã sẵn sàng cho Module 17?

- [ ] Phân biệt được hard limit (`-m`, `--cpus`) vs soft (`--memory-reservation`, `--cpu-shares`).
- [ ] Đọc được exit code 137 và biết check `State.OOMKilled`.
- [ ] Giải thích được vì sao JVM/Node/Python cần set heap size tường minh trong container.
- [ ] Viết được Compose `deploy.resources.limits` + biết verify nó apply.
- [ ] Dùng được `docker stats` để xem CPU%/MEM% real-time.
- [ ] Biết `--ulimit nofile=N` dùng khi nào.
- [ ] Giải thích cgroups ở mức khái niệm (không cần đọc file system).
- [ ] Biết cAdvisor làm gì (teaser observability).

Pass hết → Module 17. Chưa pass 1-2 → quay lại scenario tương ứng.

## 📚 Đọc thêm

- [Docker Docs — Runtime options with Memory, CPUs, GPUs](https://docs.docker.com/config/containers/resource_constraints/) — reference chính thức mọi flag.
- [Compose deploy.resources](https://docs.docker.com/compose/compose-file/deploy/#resources) — syntax đầy đủ.
- [cgroups v2 kernel docs](https://docs.kernel.org/admin-guide/cgroup-v2.html) — đọc khi muốn deep dive.
- [cAdvisor](https://github.com/google/cadvisor) — monitoring open-source.
- [Java container support](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html) — flag JVM container-aware.
- [Node.js heap behavior](https://nodejs.org/api/cli.html#--max-old-space-sizesize-in-megabytes) — official docs.

---

**Tiếp theo:** [Module 17 — Rootless & user namespace](17-rootless-va-user-namespace.vi.md)
