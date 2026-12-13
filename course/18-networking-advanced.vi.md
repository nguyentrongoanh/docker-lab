# 18. Networking advanced

**Mục tiêu:** Sau module này, bạn **không còn hoảng** khi gặp "container không gọi được nhau" ở tình huống phức tạp hơn 1 file Compose. Bạn biết các **network driver** của Docker (bridge, host, none, macvlan, overlay) và dùng cái nào khi nào. Bạn debug được DNS resolver chain bên trong container, hiểu **MTU** và vì sao packet lớn silent drop, và biết cách nối hai stack Compose khác project nói chuyện nhau qua **external network**.

Module này là bước nhảy từ "đọc hiểu network Docker" ([Module 06](06-mang-va-dns.vi.md)) sang "debug network production". Không phải lý thuyết — mọi thứ ở đây đều từ sự cố thật.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Network driver** | "Loại mạng" Docker dùng cho container. Mặc định `bridge`. |
| **Bridge network** | Mạng ảo nội bộ Docker. Các container trong cùng bridge thấy nhau. Mặc định. |
| **Host network** | Container **xài chung network stack của host** (Mac/Linux). Không NAT, không isolation. |
| **None network** | Container **không có network interface** nào. Hoàn toàn cô lập. |
| **Macvlan / Ipvlan** | Container có **địa chỉ MAC/IP riêng trên LAN thật**. Hiếm dùng dev. |
| **Overlay network** | Mạng ảo trải qua nhiều host (dùng với Swarm). |
| **iptables** | Firewall built-in của Linux. Docker tự thêm rule để `-p` publish port. |
| **NAT** | Network Address Translation — chuyển IP/port. Docker NAT port Mac → port container. |
| **MTU** | Maximum Transmission Unit — kích thước packet tối đa. Mặc định 1500. |
| **DNS resolver** | Service dịch hostname → IP. Trong container, Docker có DNS nhúng ở 127.0.0.11. |
| **`/etc/resolv.conf`** | File config của resolver trong container. Docker tự ghi. |
| **Published port** | Cổng của host được "mở" (map) vào cổng container (`-p 8080:80`). |
| **Exposed port** | `EXPOSE` trong Dockerfile — **chỉ metadata**, không publish. |
| **Network alias** | Tên "khác" cho một container trong network (ngoài tên service). |
| **External network** | Network **đã tồn tại** trước Compose — nhiều project join vào. |

## 🏘 Recap nhanh từ Module 06

- Compose tự tạo một **bridge network** tên `<project>_default` cho mỗi stack.
- Trong network đó, container gọi nhau bằng **service name** (`db`, `redis`, `vote`).
- `localhost` bên trong container = chính container đó.
- Mac truy cập container qua **published port** (`-p 8080:80`).

Nếu phần trên gợn, quay lại [Module 06](06-mang-va-dns.vi.md) ôn 10 phút trước khi đi tiếp.

## 🌉 Các network driver — khi nào dùng cái nào

Docker có 5 driver chính. Bảng chọn nhanh:

| Driver | Dùng khi | Analogy |
| --- | --- | --- |
| **bridge** | Hầu hết trường hợp. Container nhiều, nói chuyện nội bộ. | **Hành lang chung cư** — các căn gọi nhau được, có cổng chính ra ngoài. |
| **host** | Cần performance tối đa, không NAT. Linux only (Mac trick qua VM). | **Phá tường chung cư** — container xài trực tiếp network của host. |
| **none** | Cô lập tuyệt đối. Vd batch job xử lý file nội bộ. | **Phòng kín không cửa sổ** — không gọi được ai, không ai gọi được. |
| **macvlan** | Container cần IP thật trên LAN (giả lập "máy riêng"). Hiếm dev. | **Container có số nhà riêng trên phố**. |
| **overlay** | Multi-host (Swarm, Kubernetes). | **Hành lang nối nhiều toà chung cư**. |

### Analogy chi tiết — chung cư và các loại mạng

> [!IMPORTANT]
> **Analogy — chung cư 3 kiểu network**
>
> **Bridge** = chung cư bình thường. Mỗi căn hộ (container) có phòng riêng, nhưng dùng chung **hành lang**. Muốn gọi căn bên cạnh → bước ra hành lang gõ cửa (DNS resolve). Muốn ra phố → đi qua **cổng chính** (NAT). Cổng chính có bảo vệ ghi sổ ra vào.
>
> **Host** = **phá tường** giữa căn hộ và sảnh toà nhà. Căn hộ dùng chung sảnh với toàn bộ cư dân khác. Không cần cổng, nhưng cũng không còn riêng tư. Bạn cắm Wi-Fi của chung cư là dùng ngay. **Rủi ro**: cả toà nhà biết bạn làm gì.
>
> **None** = **bịt kín cửa, bịt kín cửa sổ**. Căn hộ sống tự lực hoàn toàn. Không ai gọi được, không gọi được ai. Dùng cho đồ nhạy cảm (xử lý file bí mật, batch job offline).
>
> **Macvlan** = cho phép căn hộ **có số nhà riêng** trên phố. Nhìn từ ngoài là một "nhà" độc lập, không phải "căn trong chung cư". Hữu ích khi hệ thống cũ chỉ biết IP cố định.

### `--network host` — container dùng chung network của host

```bash
# Linux: hoạt động trực tiếp
docker run --rm --network host nginx:alpine
# nginx nghe port 80 trực tiếp trên host — không cần -p
# Trình duyệt vào http://localhost:80 → đi thẳng vào nginx, không qua NAT
```

Ưu:
- **Nhanh nhất** — không NAT, không iptables cho container này.
- Cổng trong container = cổng host (không map).

Nhược:
- **Mất isolation** — container thấy mọi port host, host thấy mọi service container.
- **Dễ đụng port** — nếu host đã có 80, container không bind được.
- **Mac/Windows**: khác Linux. Trên OrbStack, `--network host` thực ra "host network của **VM Linux**", không phải Mac thật. Nên behavior khác.

> [!WARNING]
> Trên Mac với OrbStack, `--network host` **không** làm container share network stack của Mac bạn. Nó share của **VM Linux trong OrbStack**. Vậy nên `http://localhost:80` từ Mac vẫn cần cơ chế forward của OrbStack. Không giống hệt Linux prod.

### `--network none` — cô lập hoàn toàn

```bash
docker run --rm --network none alpine sh -c "ping -c 1 8.8.8.8 || echo 'no net'"
# ping: bad address '8.8.8.8'
# no net
```

Container không có `eth0`, không có DNS, không có gì. Chỉ có loopback `lo`.

Dùng khi:
- Batch xử lý file nội bộ (bind mount file, chạy, xuất file ra). Không cần internet.
- An toàn tuyệt đối — "biết chắc container này không gọi được ra ngoài".

## 🔢 Published port vs Exposed port — làm rõ lần cuối

Bảng này sẽ đuổi theo bạn trong mọi file Docker:

|  | `EXPOSE` (Dockerfile) / `expose:` (compose) | `-p host:container` / `ports:` (compose) |
| --- | --- | --- |
| **Là gì** | **Metadata** — "app này nghe cổng X" | **Thật sự publish** — map host port → container port |
| **Ai thấy** | Nhìn vào image/compose biết thôi | Mac/Linux truy cập được |
| **iptables rule** | Không | Có |
| **Cần không?** | Không bắt buộc (chỉ documentation) | Có, nếu cần truy cập từ ngoài |
| **Container khác gọi được?** | Có (nếu cùng network) — không cần EXPOSE | Có (nếu cùng network) — không cần -p |

**🎬 Scenario — "EXPOSE mà vẫn không vào được"**

Dev viết Dockerfile:
```dockerfile
FROM nginx
EXPOSE 80
```

Chạy:
```bash
docker build -t my-nginx .
docker run -d --name web my-nginx
curl http://localhost:80
# curl: (7) Failed to connect to localhost port 80: Connection refused
```

**Vì sao?** `EXPOSE 80` **không** mở cổng ra Mac. Nó chỉ là ghi chú. Phải thêm `-p 80:80`:

```bash
docker run -d --name web -p 80:80 my-nginx
curl http://localhost:80
# <html>Welcome to nginx!</html>
```

> [!IMPORTANT]
> `EXPOSE` **không** publish. Nó chỉ là tài liệu để người đọc image biết app nghe cổng nào. Nhiều người nhầm → đau đầu không hiểu "sao EXPOSE rồi mà không vào được". Chỉ `-p` (hoặc `ports:` trong compose) mới publish.

## 🛠 iptables — đằng sau `-p` có gì

Khi bạn `-p 8080:80`, Docker **thêm rule iptables** trên host để forward port 8080 → container. Xem (trên Linux, hoặc trong VM OrbStack):

```bash
sudo iptables -L -t nat -n | grep 8080
# DNAT       tcp  --  0.0.0.0/0  0.0.0.0/0  tcp dpt:8080 to:172.17.0.2:80
```

Giải thích:
- `DNAT` = Destination NAT — đổi đích của packet.
- `tcp dpt:8080` = packet đến cổng 8080.
- `to:172.17.0.2:80` = chuyển hướng tới IP container 172.17.0.2 cổng 80.

Khi bạn `docker stop` + `docker rm`, Docker **dọn rule** đi. Nhưng có bug hiếm (daemon crash, race condition) → rule còn sót. Triệu chứng: port vẫn **"chiếm"** trên host, start container mới không bind được.

Fix emergency:

```bash
sudo systemctl restart docker          # restart daemon, nó rebuild lại iptables rule
```

> [!NOTE]
> Trên OrbStack, iptables nằm trong VM Linux — bạn ít khi phải sờ đến. Nhưng nếu đi Linux prod, biết điều này giúp diagnose "sao port 80 báo in use mà không có container nào nghe".

## 🔍 DNS trong container — resolver chain

Mỗi container có `/etc/resolv.conf` do Docker tự ghi. Xem:

```bash
docker run --rm alpine cat /etc/resolv.conf
# Output trên Docker bridge network mặc định:
# nameserver 127.0.0.11
# options ndots:0
```

- `127.0.0.11` = **Docker embedded DNS server**. Chạy trong namespace của container. Nó:
  1. Nếu hostname là **service name** trong network cùng container → trả IP container đó.
  2. Nếu không → forward query lên **DNS của host** (hoặc Google DNS, tuỳ config).

Nghĩa là trong container, `nslookup redis` → 127.0.0.11 trả về IP container `redis`. `nslookup google.com` → 127.0.0.11 forward lên host DNS → trả về IP google.

### Lệnh debug DNS trong container

Ba lệnh hay dùng:

```bash
# 1. getent — luôn có trong alpine, không cần cài
docker compose exec app getent hosts redis
# 172.19.0.2      redis

docker compose exec app getent hosts google.com
# 142.250.x.x     google.com

# 2. nslookup — có trong busybox, python, một số image
docker compose exec app nslookup redis
# Server:    127.0.0.11
# Address:   127.0.0.11:53
# Name:      redis
# Address:   172.19.0.2

# 3. dig — chi tiết nhất, cần bind-tools (alpine: apk add bind-tools)
docker compose exec app dig redis
# ;; ANSWER SECTION:
# redis.    600  IN  A  172.19.0.2
```

### `nslookup` cho tên không resolve được

```bash
docker compose exec app nslookup unknownservice
# ** server can't find unknownservice: NXDOMAIN
```

`NXDOMAIN` = tên không tồn tại trong bất kỳ DNS zone nào. Nghĩa là service name sai hoặc container đích không ở cùng network.

### Kịch bản: thay DNS mặc định

Nếu container cần resolve qua DNS công ty (vd `*.corp.local`):

```yaml
services:
  app:
    image: my-app
    dns:
      - 10.0.0.53           # DNS công ty
      - 1.1.1.1             # fallback Cloudflare
    dns_search:
      - corp.local
```

Giải thích:
- `dns:` = ghi đè `/etc/resolv.conf` của container.
- `dns_search:` = ghi đè domain search. Khi query `jenkins` → Linux sẽ thử `jenkins.corp.local` trước.

> [!TIP]
> Khi debug "sao không resolve được domain X", đọc `/etc/resolv.conf` trong container **trước**. Thấy ngay nó dùng DNS nào. Nếu chỉ có `127.0.0.11`, mọi query ra ngoài sẽ phụ thuộc host DNS.

## 📏 MTU — kẻ thù thầm lặng

MTU = Maximum Transmission Unit — kích thước **packet tối đa** trên một network interface. Mặc định:
- Ethernet: 1500 bytes.
- Docker bridge: 1500 (khớp Ethernet).
- Docker overlay (VXLAN, Swarm): 1450 (nhỏ hơn vì phải thêm header).
- Một số cloud VM (AWS, GCP): 9000 (jumbo frame) hoặc 1450.

Khi 2 network có MTU khác nhau mà packet không được fragment đúng → **packet drop silent**. Triệu chứng kinh điển:

**🎬 Scenario — "Upload file nhỏ OK, file lớn fail"**

- **WHO**: dev deploy app upload file lên AWS EC2, dùng Docker Swarm overlay network.
- **WHAT**: user upload file 100 KB → OK. File 10 MB → connection hang, timeout.
- **WHEN**: chỉ fail trong Swarm. Local dev (bridge) OK.

Điều tra: ping bình thường OK. Curl `GET /small` OK. Curl `POST /upload` với file > 1 MB → hang. Thử small payload (vài trăm byte) → OK. Payload 1500+ byte → fail.

**Nguyên nhân**: AWS VPC MTU 9001, Docker overlay 1450. Packet 1500 byte → overlay thêm 50 byte header → > MTU đích → bị drop, không có ICMP báo lại (firewall AWS chặn ICMP fragment needed).

### Debug MTU

```bash
docker network inspect <network_id> | grep -i mtu
# "com.docker.network.driver.mtu": "1500"

docker exec <container> ip link show eth0
# eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc ...
```

Test với ping size cụ thể:

```bash
docker exec <container> ping -M do -s 1472 target
# -M do = don't fragment
# -s 1472 = payload size (+28 header = 1500 total)
# Nếu OK → MTU đích chấp nhận 1500
# Nếu "Frag needed and DF set" → MTU đích < 1500
```

Giảm MTU của Docker network:

```yaml
networks:
  app-net:
    driver: bridge
    driver_opts:
      com.docker.network.driver.mtu: 1450
```

### Binary search payload size (như scenario trên)

```bash
# Script test tìm MTU breaking point
for size in 500 1000 1200 1400 1450 1472 1500; do
  if docker exec app ping -c 1 -M do -s $size target >/dev/null 2>&1; then
    echo "size=$size OK"
  else
    echo "size=$size FAIL ← MTU breaking point around here"
  fi
done
```

> [!CAUTION]
> MTU mismatch là **bệnh thầm lặng** — không có error rõ ràng, chỉ hang. Nếu app "lúc được lúc không" với payload lớn, luôn nhớ check MTU.

## 🏷 Network alias — đặt nhiều tên cho một container

Mặc định container có 1 tên DNS = service name. Đôi khi cần nhiều tên:

- Legacy client gọi `legacy-db` nhưng service tên `postgres`.
- Test fake một service bằng alias.

```yaml
services:
  postgres:
    image: postgres:16
    networks:
      default:
        aliases:
          - db
          - legacy-db
          - primary-db
```

Giờ trong container khác, cả 4 tên đều resolve tới postgres:
```bash
getent hosts postgres     # 172.19.0.2
getent hosts db           # 172.19.0.2
getent hosts legacy-db    # 172.19.0.2
getent hosts primary-db   # 172.19.0.2
```

## 🔗 External network — nối 2 Compose project

Đây là lỗi hay gặp #1 trong production: 2 stack Compose tách biệt (vd stack chính + stack test runner), **không gọi nhau được**.

**🎬 Scenario — "Test runner không thấy service chính"**

- **WHO**: QA viết Playwright test, để test riêng trong `docker-compose.test.yml`. App chính ở `docker-compose.yml`.
- **WHAT**: test runner `curl http://web:8080/api/health` → `could not resolve host`.
- **WHEN**: cả 2 stack đang up.

Mặc định mỗi stack có network **riêng biệt**:
- `app_default` (từ `docker-compose.yml`)
- `test_default` (từ `docker-compose.test.yml`)

Container không ở cùng network → không thấy nhau. Fix: **external network**.

### Cách làm

Tạo network trước (một lần):

```bash
docker network create shared-net
```

Trong stack chính `docker-compose.yml`:

```yaml
services:
  web:
    image: my-web
    networks:
      - default
      - shared         # join thêm shared network

networks:
  shared:
    name: shared-net
    external: true     # không tự tạo — dùng cái đã có
```

Trong stack test `docker-compose.test.yml`:

```yaml
services:
  test-runner:
    image: playwright
    networks:
      - shared

networks:
  shared:
    name: shared-net
    external: true
```

Giải thích:
- `external: true` = Compose **không tạo** network, giả định đã tồn tại.
- `name: shared-net` = dùng đúng tên này (không prefix project).
- Mỗi container join cả `default` (network riêng của stack) và `shared` (network chung).

Giờ từ test runner:
```bash
docker compose -f docker-compose.test.yml exec test-runner curl http://web:8080/api/health
# {"status":"ok"}
```

## ⚠️ Checklist lỗi network thường gặp

Khi "service không gọi được":

| Triệu chứng | Nguyên nhân có thể | Lệnh kiểm tra |
| --- | --- | --- |
| `could not resolve host X` | Service X không ở cùng network, hoặc tên sai | `docker compose exec a getent hosts X` |
| `connection refused` | DNS OK, app đích không nghe port đó | `docker compose exec a curl -v http://X:PORT` |
| `connection timeout` (hang) | Firewall chặn, hoặc MTU mismatch | `docker compose exec a ping X`; check MTU |
| Port host `in use` | iptables rule sót, hoặc service khác chiếm | `lsof -i :8080`; `docker ps --format '{{.Ports}}'` |
| `docker run --network host` khác Linux | OrbStack VM, không phải Mac thật | Dùng `-p` bình thường, không rely vào host network |
| Upload nhỏ OK, lớn hang | MTU mismatch | `ping -M do -s 1472 target` |
| Container A thấy B từ ngoài, bên trong không | `/etc/resolv.conf` sai | `docker exec A cat /etc/resolv.conf` |

## 🗺 Sơ đồ — DNS resolver chain

```mermaid
flowchart TB
    App[App trong container<br/>gọi getaddrinfo 'redis.corp.local'] --> ResolvConf[Đọc /etc/resolv.conf<br/>nameserver 127.0.0.11]
    ResolvConf --> DockerDNS[Docker embedded DNS<br/>127.0.0.11:53]
    DockerDNS --> Q1{Tên có khớp<br/>container nào trong network?}
    Q1 -->|Có, vd 'redis'| Return1[Trả IP container redis<br/>vd 172.19.0.2]
    Q1 -->|Không, vd 'google.com'| ForwardHost[Forward query lên<br/>DNS của host<br/>vd 192.168.1.1]
    ForwardHost --> HostDNS[Host DNS resolver<br/>cache hoặc forward tiếp]
    HostDNS --> Return2[Trả IP public<br/>vd 142.250.x.x]

    style App fill:#d4edda,stroke:#155724,color:#000
    style DockerDNS fill:#fff3cd,stroke:#856404,color:#000
    style Q1 fill:#d1ecf1,stroke:#0c5460,color:#000
    style Return1 fill:#d4edda,stroke:#155724,color:#000
    style Return2 fill:#d4edda,stroke:#155724,color:#000
    style ForwardHost fill:#f8d7da,stroke:#721c24,color:#000
```

## 🧪 Lab chaos — "Test runner không thấy vote, DNS fail, upload hang"

Bối cảnh: bạn QA cho team Voting App. Dev đưa stack chính. Bạn viết test runner riêng trong Compose project khác. Chạy test → fail ngay từ setup. Sau khi fix DNS cross-project, bạn viết test upload file lớn → hang silent. Phải binary-search tìm MTU breaking point.

### Setup

```bash
mkdir -p ~/docker-lab-18 && cd ~/docker-lab-18
mkdir -p main test
```

**Stack chính** — `main/docker-compose.yml`:

```yaml
services:
  vote:
    image: python:3.12-slim
    working_dir: /app
    command: |
      sh -c "pip install -q flask &&
             cat > /app/app.py <<'PY'
      from flask import Flask, request
      app = Flask(__name__)
      votes = []
      @app.route('/')
      def home():
          return f'Vote count: {len(votes)}\n'
      @app.route('/vote', methods=['POST'])
      def vote():
          votes.append(request.data.decode())
          return 'OK\n'
      @app.route('/upload', methods=['POST'])
      def upload():
          return f'Received {len(request.data)} bytes\n'
      app.run(host='0.0.0.0', port=8080)
      PY
             python app.py"
    ports:
      - "8080:8080"
```

```bash
cd ~/docker-lab-18/main
docker compose up -d
curl http://localhost:8080
# Vote count: 0
```

**Stack test** — `test/docker-compose.yml`:

```yaml
services:
  runner:
    image: alpine
    command: sh -c "apk add -q curl bind-tools && sleep infinity"
```

```bash
cd ~/docker-lab-18/test
docker compose up -d
```

### Act 1 — "Test không thấy vote"

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  curl http://vote:8080
# curl: (6) Could not resolve host: vote
```

Mở Notes, bắt đầu timeline ([Module 08](08-troubleshooting.vi.md) pattern):

| Thời gian | Quan sát | Suy luận |
| :---: | --- | --- |
| 14:00 | `curl vote:8080` từ runner → "Could not resolve" | DNS không trả IP. Chưa rõ vì sao |

### Act 2 — "Liệt kê network, hiểu chuyện"

```bash
docker network ls
# NETWORK ID     NAME                 DRIVER    SCOPE
# ...            main_default         bridge    local
# ...            test_default         bridge    local
```

Hai network **tách biệt**. Container `vote` chỉ ở `main_default`, container `runner` chỉ ở `test_default`. Không thấy nhau.

```bash
docker network inspect main_default --format '{{range .Containers}}{{.Name}} {{end}}'
# main-vote-1

docker network inspect test_default --format '{{range .Containers}}{{.Name}} {{end}}'
# test-runner-1
```

Confirmed.

| 14:05 | `network ls` + `inspect` | 2 project → 2 network → không thấy nhau. Giả thuyết đã confirm |

### Act 3 — "Tạo external network, join cả hai"

```bash
docker network create shared-net
```

Sửa `main/docker-compose.yml`:

```yaml
services:
  vote:
    image: python:3.12-slim
    # ... (giữ nguyên command)
    ports:
      - "8080:8080"
    networks:
      - default
      - shared          # join thêm

networks:
  shared:
    name: shared-net
    external: true
```

Sửa `test/docker-compose.yml`:

```yaml
services:
  runner:
    image: alpine
    command: sh -c "apk add -q curl bind-tools && sleep infinity"
    networks:
      - shared

networks:
  shared:
    name: shared-net
    external: true
```

Recreate cả 2:

```bash
cd ~/docker-lab-18/main && docker compose up -d
cd ~/docker-lab-18/test && docker compose up -d
```

Test lại:

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  getent hosts vote
# 172.20.0.2      vote                      ← DNS OK

docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  curl http://vote:8080
# Vote count: 0                              ← HTTP OK
```

| 14:10 | Tạo `shared-net`, join cả 2 stack | Giờ runner gọi được vote |

### Act 4 — "Curl ra ngoài fail, DNS gì đây?"

Test thêm, gọi API ngoài internet:

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  curl -s https://api.github.com/zen
# (hang 10s, rồi) curl: (6) Could not resolve host: api.github.com
```

Lạ. DNS internal OK mà external fail?

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  cat /etc/resolv.conf
# nameserver 127.0.0.11
# options ndots:0
```

Resolver chỉ có 127.0.0.11 — Docker embedded. 127.0.0.11 **phải forward** ra ngoài — nếu không có host DNS tốt, external resolve fail.

Test:

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  nslookup api.github.com 127.0.0.11
# ;; connection timed out; no servers could be reached
```

Thấy rồi: forward fail. Thường vì Docker daemon không có DNS upstream config.

Fix: explicit DNS trong compose.

```yaml
services:
  runner:
    image: alpine
    command: sh -c "apk add -q curl bind-tools && sleep infinity"
    networks:
      - shared
    dns:
      - 1.1.1.1
      - 8.8.8.8
```

```bash
cd ~/docker-lab-18/test && docker compose up -d
docker compose exec runner cat /etc/resolv.conf
# nameserver 127.0.0.11       ← vẫn có (Docker giữ để internal work)
# nameserver 1.1.1.1          ← fallback bạn thêm
# nameserver 8.8.8.8

docker compose exec runner curl -s https://api.github.com/zen
# "Approachable is better than simple."    ← OK
docker compose exec runner getent hosts vote
# 172.20.0.2  vote                         ← internal vẫn OK
```

| 14:20 | Thêm `dns: 1.1.1.1` → external resolve OK, internal vẫn OK | Resolver chain: 127.0.0.11 first (internal), fallback upstream (external) |

### Act 5 — "Upload nhỏ OK, upload lớn hang"

Giả lập scenario MTU. Tạo một file lớn:

```bash
# File 2 MB random
dd if=/dev/urandom of=/tmp/big.bin bs=1M count=2
# File 1 KB
dd if=/dev/urandom of=/tmp/small.bin bs=1K count=1
```

Test từ runner tới vote (trên shared-net):

```bash
docker compose -f ~/docker-lab-18/test/docker-compose.yml cp /tmp/small.bin runner:/tmp/
docker compose -f ~/docker-lab-18/test/docker-compose.yml cp /tmp/big.bin runner:/tmp/

docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  curl -s --data-binary @/tmp/small.bin http://vote:8080/upload
# Received 1024 bytes             ← OK

docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner \
  curl -s --data-binary @/tmp/big.bin http://vote:8080/upload
# Received 2097152 bytes           ← OK trên bridge mặc định
```

Hmm, trên bridge local MTU match → không reproduce MTU issue tự nhiên. **Giả lập** bằng cách set MTU thấp cho shared network:

```bash
docker compose -f ~/docker-lab-18/main/docker-compose.yml down
docker compose -f ~/docker-lab-18/test/docker-compose.yml down
docker network rm shared-net

# Tạo lại với MTU 1200 — nhỏ hơn mặc định
docker network create --opt com.docker.network.driver.mtu=1200 shared-net

cd ~/docker-lab-18/main && docker compose up -d
cd ~/docker-lab-18/test && docker compose up -d
```

(Để simulate rõ ràng, chúng ta set MTU container `runner` cao hơn vote — làm packet lớn bị drop.)

Thực ra để MTU mismatch rõ, cần environment khác (overlay vs bridge). Lab này **demo cách debug** hơn là reproduce exactly. Chạy test tìm breaking point:

```bash
# Binary search payload size
docker compose -f ~/docker-lab-18/test/docker-compose.yml exec runner sh -c '
  for size in 100 500 1000 1172 1200 1500 2000; do
    if timeout 3 ping -c 1 -M do -s $size vote >/dev/null 2>&1; then
      echo "size=$size OK"
    else
      echo "size=$size FAIL ← breaking point around"
    fi
  done
'
# size=100 OK
# size=500 OK
# size=1000 OK
# size=1172 OK                 ← size + 28 = 1200 (MTU limit)
# size=1200 FAIL ← breaking point around
# size=1500 FAIL
# size=2000 FAIL
```

> [!IMPORTANT]
> **Pattern**: binary search payload size với `ping -M do -s N` (don't fragment). Khi size + 28 (header) vượt MTU → FAIL. Số FAIL đầu tiên = MTU đích - 28.
>
> Trong môi trường prod (overlay, cloud), nếu upload hang hoặc API request chỉ fail khi payload lớn, luôn nhớ ping test này.

Confirm MTU của network:

```bash
docker network inspect shared-net | grep -i mtu
# "com.docker.network.driver.mtu": "1200"
```

Sửa MTU lên 1500:

```bash
docker compose -f ~/docker-lab-18/main/docker-compose.yml down
docker compose -f ~/docker-lab-18/test/docker-compose.yml down
docker network rm shared-net
docker network create --opt com.docker.network.driver.mtu=1500 shared-net
# ... up lại 2 stack
```

| 14:30 | MTU `shared-net` = 1200 | Packet > 1200 drop silent |
| 14:31 | Ping binary search tìm breaking point | Phương pháp chuẩn chẩn đoán MTU |
| 14:32 | Set MTU 1500, test lại | Packet lớn OK |

### Act 6 — Dọn dẹp

```bash
docker compose -f ~/docker-lab-18/main/docker-compose.yml down
docker compose -f ~/docker-lab-18/test/docker-compose.yml down
docker network rm shared-net
rm -rf ~/docker-lab-18
rm /tmp/small.bin /tmp/big.bin
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | 2 project → DNS không resolve | Mỗi Compose có network riêng |
| 2 | `network ls` + `inspect` | Luôn verify "ai ở network nào" |
| 3 | `external: true` + shared-net | Pattern nối nhiều project |
| 4 | External DNS fail → thêm `dns:` | Resolver chain: 127.0.0.11 forward upstream |
| 5 | Binary search payload size | Phát hiện MTU mismatch |
| 6 | Dọn network external riêng | External network không bị `compose down` dọn |

## ✅ Check — bạn đã hiểu networking advanced chưa?

- [ ] Phân biệt được 5 network driver chính: bridge, host, none, macvlan, overlay — và biết khi nào dùng cái nào.
- [ ] Giải thích được `EXPOSE` khác `-p` ở chỗ nào — và vì sao `EXPOSE` không đủ để Mac truy cập.
- [ ] Biết cách Docker publish port bằng iptables NAT rule, và dấu hiệu rule còn sót.
- [ ] Nhớ `127.0.0.11` là Docker embedded DNS, biết resolver chain (internal first, forward upstream cho external).
- [ ] Hiểu MTU, biết cách binary-search payload size để tìm MTU breaking point.
- [ ] Viết được `external: true` + `networks: name:` để 2 Compose project cùng gọi nhau.
- [ ] Biết `--network host` trên Mac khác Linux (qua VM OrbStack).
- [ ] Thêm được `dns:` và `dns_search:` trong compose khi container cần resolve corp domain.

## 📚 Đọc thêm

- [Docker Docs — Networking overview](https://docs.docker.com/engine/network/) — tổng quan, các driver.
- [Docker Docs — Bridge network driver](https://docs.docker.com/engine/network/drivers/bridge/) — default driver, deep dive.
- [Docker Docs — Overlay networks](https://docs.docker.com/engine/network/drivers/overlay/) — multi-host, Swarm.
- [Docker Docs — Macvlan](https://docs.docker.com/engine/network/drivers/macvlan/) — khi container cần IP LAN thật.
- [Compose Specification — Networks](https://github.com/compose-spec/compose-spec/blob/master/spec.md#networks-top-level-element) — cú pháp `external`, `aliases`, `driver_opts`.
- Blog: "Container networking from scratch" của Brendan Gregg — cách Linux netns + veth hoạt động dưới capo.

---

**Tiếp theo:** [Module 19 — Storage & volume driver](19-storage-va-volume-driver.vi.md)
