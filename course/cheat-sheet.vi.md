# Cheat Sheet — Tra cứu lệnh Docker nhanh

Tra cứu theo **việc cần làm**, không theo chữ cái lệnh. Mỗi lệnh có: syntax, giải thích 1 dòng, ví dụ.

> [!TIP]
> Cách dùng cheat sheet: không cố nhớ hết. Khi gặp task → Cmd+F tìm keyword → copy lệnh → đọc giải thích. Dùng vài lần là tự nhớ.

## 📑 Mục lục

- [Verify setup](#-verify-setup)
- [Image](#-image)
- [Container](#-container)
- [Compose](#-compose)
- [Volume](#-volume)
- [Network](#-network)
- [Debug / Inspect](#-debug--inspect)
- [Logs](#-logs)
- [Exec vào container](#-exec-vào-container)
- [Cleanup](#-cleanup)
- [Cây quyết định debug](#-cây-quyết-định-debug)
- [Bảng an toàn lệnh](#-bảng-an-toàn-lệnh)

---

## ✅ Verify setup

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker version` | Hiện version Docker client + engine | `docker version` |
| `docker info` | Thông tin chi tiết Docker daemon (số container, image, driver...) | `docker info \| head -30` |
| `docker ps` | Liệt kê container **đang chạy** | `docker ps` |
| `docker ps -a` | Liệt kê **tất cả** container (kể cả stopped) | `docker ps -a` |

**Chi tiết:** xem [Module 00 — Setup](00-setup.vi.md).

---

## 📦 Image

### Xem image

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker images` | Liệt kê image local | `docker images` |
| `docker images -q` | Chỉ in image ID (dùng cho pipe) | `docker rmi $(docker images -q)` |
| `docker image ls --filter dangling=true` | Image mồ côi (không có tag) | ... |

### Pull / Build / Push

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker pull <image>:<tag>` | Download image từ registry | `docker pull nginx:alpine` |
| `docker build -t <name>:<tag> <path>` | Build image từ Dockerfile. `-t` = gắn tag | `docker build -t my-app:1.0 .` |
| `docker build -f <dockerfile> -t <name> .` | Chỉ định Dockerfile khác tên mặc định | `docker build -f Dockerfile.prod -t app .` |
| `docker push <name>:<tag>` | Upload image lên registry | `docker push myuser/app:1.0` |
| `docker tag <src> <dst>` | Gắn tag mới cho image có sẵn | `docker tag app:1.0 app:latest` |

### Xoá image

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker rmi <image>` | Xoá 1 image | `docker rmi nginx:alpine` |
| `docker rmi -f <image>` | Xoá cả khi có container dùng | `docker rmi -f my-app` |
| `docker image prune` | Xoá image dangling (không tag) | `docker image prune` |
| `docker image prune -a` | Xoá mọi image không có container nào dùng | `docker image prune -a` |

**Chi tiết:** xem [Module 03 — Dockerfile và build](03-dockerfile-va-build.vi.md).

---

## 📦 Container

### Tạo / chạy

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker run <image>` | Tạo + start container | `docker run hello-world` |
| `docker run -d <image>` | Chạy nền (detached) | `docker run -d nginx` |
| `docker run --name <name> <image>` | Đặt tên dễ nhớ | `docker run --name web nginx` |
| `docker run -p <host>:<container> <image>` | Map port | `docker run -p 8080:80 nginx` |
| `docker run -e KEY=value <image>` | Set env var | `docker run -e POSTGRES_PASSWORD=lab postgres:16` |
| `docker run -v <host>:<container> <image>` | Mount volume/thư mục | `docker run -v $(pwd):/data ubuntu` |
| `docker run --rm <image>` | Tự xoá sau khi container exit | `docker run --rm hello-world` |
| `docker run -it <image> <cmd>` | Interactive + TTY (gõ tay) | `docker run -it ubuntu bash` |

### Lifecycle

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker start <container>` | Start container đã stop | `docker start web` |
| `docker stop <container>` | Stop container (SIGTERM, 10s rồi SIGKILL) | `docker stop web` |
| `docker restart <container>` | Stop + start | `docker restart web` |
| `docker pause <container>` | Treo container (freeze process) | `docker pause web` |
| `docker unpause <container>` | Bỏ treo | `docker unpause web` |
| `docker kill <container>` | SIGKILL ngay (không grace period) | `docker kill web` |
| `docker rm <container>` | Xoá container (phải stop trước) | `docker rm web` |
| `docker rm -f <container>` | Force: stop + rm trong 1 lệnh | `docker rm -f web` |

### Quan sát

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker ps` | Container đang chạy | `docker ps` |
| `docker ps -a` | Tất cả container | `docker ps -a` |
| `docker ps -q` | Chỉ container ID | `docker rm $(docker ps -aq)` |
| `docker stats` | CPU/RAM/network real-time | `docker stats` |
| `docker top <container>` | Process trong container | `docker top web` |

**Chi tiết:** xem [Module 02 — Container đầu tiên](02-container-dau-tien.vi.md).

---

## 🎭 Compose

### Khởi động / dừng

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker compose up` | Start stack (foreground, log stream) | `docker compose up` |
| `docker compose up -d` | Start nền | `docker compose up -d` |
| `docker compose up -d --build` | Build image trước nếu Dockerfile đổi | `docker compose up -d --build` |
| `docker compose up -d --wait` | Chờ healthcheck pass rồi mới trở về | `docker compose up -d --wait --wait-timeout 120` |
| `docker compose up -d <service>` | Chỉ start 1 service | `docker compose up -d backend` |
| `docker compose down` | Stop + xoá container + network (giữ volume) | `docker compose down` |
| `docker compose down -v` | Xoá cả volume (🔴 mất data) | `docker compose down -v` |
| `docker compose stop` | Stop container, giữ nguyên để start lại | `docker compose stop` |
| `docker compose restart <service>` | Restart service | `docker compose restart backend` |

### Project (nhiều stack)

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker compose -p <name> up -d` | Chạy với project name riêng | `docker compose -p lab-a up -d` |
| `docker compose ls` | Liệt kê project đang chạy | `docker compose ls` |
| `docker compose -p <name> down` | Dọn project cụ thể | `docker compose -p lab-a down -v` |

### Quan sát

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker compose ps` | Trạng thái service | `docker compose ps` |
| `docker compose config` | In YAML đã substitute env (verify) | `docker compose config \| less` |
| `docker compose config --services` | Chỉ liệt kê tên service | `docker compose config --services` |
| `docker compose top` | Process trong mỗi service | `docker compose top` |

### File / override

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker compose -f <file> up` | Chỉ định file khác `docker-compose.yml` | `docker compose -f stack.yml up` |
| `docker compose -f a.yml -f b.yml up` | Merge nhiều file (sau override trước) | `docker compose -f base.yml -f prod.yml up` |

**Chi tiết:** xem [Module 04 — Compose](04-compose-nhieu-service.vi.md).

---

## 💾 Volume

### CRUD

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker volume ls` | Liệt kê volume | `docker volume ls` |
| `docker volume create <name>` | Tạo volume named | `docker volume create db-data` |
| `docker volume inspect <name>` | Xem chi tiết (mount point, driver...) | `docker volume inspect db-data` |
| `docker volume rm <name>` | Xoá volume (phải không container nào dùng) | `docker volume rm db-data` |
| `docker volume prune` | Xoá mọi volume không gắn container | `docker volume prune` |

### Mount

| Syntax | Loại mount | Giải thích |
| --- | --- | --- |
| `-v name:/path` | **Named volume** | Docker quản, data lưu trong Docker storage |
| `-v $(pwd):/path` | **Bind mount** | Map thư mục trên Mac vào container |
| `--mount type=volume,source=name,target=/path` | Verbose named volume | Rõ ràng hơn `-v` |
| `--mount type=bind,source=$(pwd),target=/path` | Verbose bind | Rõ ràng hơn `-v` |

### Backup / Restore

```bash
# Backup volume tên 'db-data' ra file tar
docker run --rm -v db-data:/data -v $(pwd):/backup ubuntu \
  tar czf /backup/db-backup.tar.gz -C /data .

# Restore vào volume mới
docker volume create db-data-new
docker run --rm -v db-data-new:/data -v $(pwd):/backup ubuntu \
  tar xzf /backup/db-backup.tar.gz -C /data
```

**Chi tiết:** xem [Module 05 — Volume](05-volume-va-du-lieu.vi.md).

---

## 🌐 Network

### CRUD

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker network ls` | Liệt kê network | `docker network ls` |
| `docker network create <name>` | Tạo network bridge mới | `docker network create my-net` |
| `docker network inspect <name>` | Xem container nào trong network | `docker network inspect my-net` |
| `docker network rm <name>` | Xoá network | `docker network rm my-net` |
| `docker network prune` | Xoá network không dùng | `docker network prune` |

### Connect / Disconnect

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker run --network <name> <image>` | Chạy container trong network | `docker run --network my-net nginx` |
| `docker network connect <net> <container>` | Thêm container đang chạy vào network | `docker network connect my-net web` |
| `docker network disconnect <net> <container>` | Gỡ khỏi network | `docker network disconnect my-net web` |
| `docker run --network host <image>` | Dùng network host (không cô lập) | `docker run --network host nginx` |
| `docker run --network "container:<name>" <image>` | Dùng chung namespace với container khác (trick Playwright) | `docker run --network container:backend playwright` |

**Chi tiết:** xem [Module 06 — Mạng và DNS](06-mang-va-dns.vi.md).

---

## 🔍 Debug / Inspect

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker inspect <container>` | Toàn bộ metadata JSON | `docker inspect web` |
| `docker inspect <container> --format '{{.State.Status}}'` | Trích 1 field | xem status |
| `docker inspect <container> --format '{{.State.Health.Status}}'` | Trạng thái health | healthy/unhealthy/starting |
| `docker inspect <container> --format '{{.RestartCount}}'` | Số lần restart (loop?) | xem crash loop |
| `docker diff <container>` | File nào bị thay đổi vs image | `docker diff web` |
| `docker events` | Stream event real-time (debug lifecycle) | `docker events --filter type=container` |
| `docker port <container>` | Port mapping | `docker port web` |

### `docker stats` filter

```bash
docker stats --no-stream             # chụp 1 phát, không stream
docker stats web backend             # chỉ 2 container
```

**Chi tiết:** xem [Module 08 — Troubleshooting](08-troubleshooting.vi.md).

---

## 📜 Logs

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker logs <container>` | In toàn bộ log | `docker logs web` |
| `docker logs --tail=50 <container>` | 50 dòng cuối | `docker logs --tail=50 web` |
| `docker logs -f <container>` | Follow (stream real-time) | `docker logs -f web` |
| `docker logs --since 10m <container>` | Log 10 phút gần đây | `docker logs --since 10m web` |
| `docker logs --timestamps <container>` | Thêm timestamp mỗi dòng | `docker logs -t web` |
| `docker compose logs` | Log tất cả service | `docker compose logs` |
| `docker compose logs --no-color` | Tắt ANSI color (lưu file) | `docker compose logs --no-color > ci.log` |
| `docker compose logs <service>` | Log 1 service | `docker compose logs backend` |
| `docker compose logs -f backend worker` | Follow 2 service | ... |

**Chi tiết:** xem [Module 08 — Troubleshooting](08-troubleshooting.vi.md).

---

## 🚪 Exec vào container

| Lệnh | Giải thích | Ví dụ |
| --- | --- | --- |
| `docker exec -it <container> <cmd>` | Chạy lệnh interactive | `docker exec -it web bash` |
| `docker exec -T <container> <cmd>` | Không TTY (cho pipe/CI) | `docker exec -T db psql -U postgres` |
| `docker compose exec <service> <cmd>` | Qua Compose (tự resolve container) | `docker compose exec backend bash` |
| `docker compose exec -T <service> <cmd>` | Không TTY | `docker compose exec -T backend pytest` |

### Chạy script Python qua heredoc (smoke test)

```bash
docker compose exec -T backend python - <<'PY'
from urllib.request import urlopen
import json
with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as r:
    assert r.status == 200
    assert json.load(r) is True
print('PASS')
PY
```

### Chạy SQL qua heredoc

```bash
docker compose exec -T db psql -U postgres -d app <<'SQL'
SELECT COUNT(*) FROM "user";
SQL
```

**Chi tiết:** xem [Module 09 — QA trong Docker](09-qa-trong-docker.vi.md).

---

## 🧹 Cleanup

### Prune — xoá đồ không dùng

| Lệnh | Giải thích |
| --- | --- |
| `docker container prune` | Xoá container stopped |
| `docker image prune` | Xoá image dangling |
| `docker image prune -a` | Xoá image không có container dùng |
| `docker volume prune` | Xoá volume không gắn container |
| `docker network prune` | Xoá network không dùng |
| `docker builder prune` | Xoá build cache |
| `docker system prune` | Combo: container + network + dangling images + build cache |
| `docker system prune -a` | Thêm image không dùng |
| `docker system prune -a --volumes` | 🔴 Xoá hết, bao gồm volume |

### Xem dung lượng

```bash
docker system df                    # tổng quan
docker system df -v                 # chi tiết từng item
```

**Chi tiết:** xem [Module 12 — Capstone](12-capstone-va-playbook.vi.md).

---

## 🧭 Cây quyết định debug

```mermaid
flowchart TD
    A[Lỗi: app không hoạt động đúng] --> B{docker compose ps<br/>- có service nào không Up?}

    B -->|Có service Exited/Restarting| C[docker compose logs --tail=100 service]
    C --> C1{Error gì trong log?}
    C1 -->|"Permission denied"| C2[Check volume permission<br/>hoặc user trong Dockerfile]
    C1 -->|"Connection refused DB"| C3[Check healthcheck DB<br/>service có depends_on không]
    C1 -->|"KeyError env var"| C4[docker compose config<br/>verify env có thật không]
    C1 -->|Khác| C5[Google exact error message]

    B -->|Tất cả Up healthy| D{App trả 500/404?}
    D -->|500| D1[docker compose logs app<br/>tìm stack trace]
    D1 --> D11{Lỗi DB?}
    D11 -->|Yes| D12[alembic current<br/>alembic upgrade head]
    D11 -->|No| D13[Check env, dependency]

    D -->|404| D2[Check URL đúng không<br/>Check routing/proxy]

    B -->|App hoạt động nhưng sai data| E[docker compose exec db psql...<br/>query trực tiếp]
    E --> E1{Data đúng không?}
    E1 -->|Sai| E2[Bug ở backend/worker<br/>debug business logic]
    E1 -->|Đúng| E3[Bug ở frontend<br/>check API response]

    style A fill:#f8d7da,stroke:#721c24,color:#000
    style B fill:#fff3cd,stroke:#856404,color:#000
    style C fill:#d1ecf1,stroke:#0c5460,color:#000
    style D fill:#d1ecf1,stroke:#0c5460,color:#000
    style E fill:#d1ecf1,stroke:#0c5460,color:#000
```

> [!TIP]
> In cây này ra, gắn cạnh máy. Khi hoảng, mắt tìm nhánh phù hợp → bớt panic.

---

## 🚦 Bảng an toàn lệnh

| Lệnh | Mức độ | Giải thích |
| --- | :---: | --- |
| `docker ps` | 🟢 | Chỉ đọc, an toàn tuyệt đối |
| `docker images` | 🟢 | Chỉ đọc |
| `docker logs` | 🟢 | Chỉ đọc |
| `docker inspect` | 🟢 | Chỉ đọc |
| `docker stats` | 🟢 | Chỉ đọc |
| `docker version` / `info` | 🟢 | Chỉ đọc |
| `docker compose ps` / `config` | 🟢 | Chỉ đọc |
| `docker compose logs` | 🟢 | Chỉ đọc |
| `docker exec -it ... bash` | 🟡 | Trong container có thể chạy lệnh destructive, cẩn thận |
| `docker pull` | 🟢 | Download thêm, không mất gì |
| `docker build` | 🟢 | Tạo image mới, không đụng container |
| `docker run` | 🟡 | Tạo container mới. Nếu dùng `-v` sai có thể overwrite file Mac |
| `docker start` / `stop` / `restart` | 🟡 | Có thể làm gián đoạn service đang dùng |
| `docker compose up -d` | 🟡 | Nếu có service cũ, replace. Verify trước bằng `config` |
| `docker rm <container>` | 🟡 | Mất container (và data chưa persist vào volume) |
| `docker rmi <image>` | 🟡 | Mất image, phải pull/build lại |
| `docker compose down` | 🟡 | Dừng stack (giữ volume) |
| `docker network rm` | 🟡 | Mất network, nếu container đang dùng sẽ lỗi |
| `docker kill` | 🟡 | SIGKILL ngay — process không kịp cleanup |
| `docker rm -f` | 🟡 | Force stop + rm |
| `docker volume rm` | 🔴 | **Mất data trong volume** |
| `docker volume prune` | 🔴 | **Mất mọi volume không gắn container** |
| `docker compose down -v` | 🔴 | **Mất cả volume data của stack** |
| `docker image prune -a` | 🔴 | Mất mọi image không có container (phải pull/build lại) |
| `docker system prune` | 🔴 | Dọn tổng hợp (container + network + dangling images + cache) |
| `docker system prune -a` | 🔴 | Thêm mọi image không dùng |
| `docker system prune -a --volumes` | 🔴🔴 | **Nuclear: mất mọi thứ không active** |
| `docker push <private-image>` | 🔴 | Nếu image chứa secret hoặc image public → leak |

### Nguyên tắc an toàn

> [!CAUTION]
> Trước mỗi lệnh 🔴, trả lời 3 câu:
> 1. **Tôi đang ở project nào?** (`docker compose ls`, `pwd`)
> 2. **Volume/image này còn ai dùng không?** (`docker volume inspect`, `docker ps -a`)
> 3. **Có backup chưa?** (nếu volume quan trọng)
>
> Nếu trả lời "không chắc" bất kỳ câu nào → **đừng gõ `-v` hay `--volumes`**. Dùng `docker compose down` không `-v` trước, nghĩ lại.

---

## 📚 Link tới các module chi tiết

| Việc | Module |
| --- | --- |
| Setup OrbStack | [00](00-setup.vi.md) |
| Hiểu Docker là gì | [01](01-docker-la-gi.vi.md) |
| Run container cơ bản | [02](02-container-dau-tien.vi.md) |
| Dockerfile và build | [03](03-dockerfile-va-build.vi.md) |
| Compose multi-service | [04](04-compose-nhieu-service.vi.md) |
| Volume và persistence | [05](05-volume-va-du-lieu.vi.md) |
| Network và DNS | [06](06-mang-va-dns.vi.md) |
| Voting App tour | [07](07-voting-app.vi.md) |
| Troubleshooting | [08](08-troubleshooting.vi.md) |
| QA với FastAPI stack | [09](09-qa-trong-docker.vi.md) |
| Playwright + ephemeral | [10](10-playwright-va-ephemeral.vi.md) |
| CI pipeline | [11](11-ci-pipeline.vi.md) |
| Capstone + playbook | [12](12-capstone-va-playbook.vi.md) |

---

**Về trang chính:** [README](README.vi.md)
