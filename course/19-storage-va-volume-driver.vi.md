# 19. Storage & volume driver

**Mục tiêu:** Sau module này, bạn **không còn nhầm** "chép file ra là backup" khi làm với database. Bạn phân biệt được **storage driver** (chuyện image layer, overlay2) với **volume driver** (chuyện mount data vào container), biết khi nào dùng `tmpfs` thay bind mount, hiểu vì sao bind mount chạy trên Linux prod lại fail dù trên Mac dev OK (SELinux), và có **3 pattern backup DB** để chọn tuỳ tình huống.

Module này **chạm vào dữ liệu production**. Dữ liệu sai cách = mất thật, không có undo. Đọc kỹ các `[!CAUTION]`.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Storage driver** | Cách Docker **lưu image layers** trên đĩa host. Mặc định `overlay2`. Người dùng ít khi đụng. |
| **Volume driver** | Cách Docker **mount volume** vào container. Mặc định `local` (đĩa host). Có plugin `nfs`, `cifs`, `ebs`... |
| **overlay2** | Storage driver hiện đại — xếp chồng layer read-only + writable layer. Nhanh, tốn ít đĩa. |
| **tmpfs** | Mount RAM-backed — data trong RAM, biến mất khi container stop. |
| **Bind mount** | Dán thư mục host vào container (đã học [Module 05](05-volume-va-du-lieu.vi.md)). |
| **Named volume** | Hộc Docker tự quản lý (đã học [Module 05](05-volume-va-du-lieu.vi.md)). |
| **SELinux** | Lớp bảo mật bổ sung trên RHEL/Fedora/CentOS. "Mandatory Access Control" — còn chặt hơn chmod/chown. |
| **AppArmor** | Lớp bảo mật tương tự SELinux, trên Ubuntu/Debian. |
| **SELinux context** | "Nhãn bảo mật" gắn vào file (vd `svirt_sandbox_file_t` cho file container access). |
| **`:Z` / `:z`** | Suffix sau bind mount — bảo Docker **tự set** SELinux label. `Z` = private; `z` = shared. |
| **pg_dump** | Tool PostgreSQL export DB thành file SQL. Consistent dù DB đang chạy. |
| **mysqldump** | Tương đương `pg_dump` cho MySQL. |
| **Snapshot** | "Chụp ảnh" filesystem tại 1 thời điểm. ZFS/LVM/EBS làm được instant. |
| **Volume plugin** | Chương trình thêm driver mới cho volume (vd NFS, S3). |
| **`docker system df`** | Lệnh xem Docker chiếm bao nhiêu đĩa (image, container, volume, cache). |

## 📀 Recap nhanh từ Module 05

Nhanh trong 30 giây:
- **Named volume** = hộc Docker tự quản lý. `-v todo-data:/etc/todos`.
- **Bind mount** = dán thư mục host vào container. `-v ~/code:/app`.
- `docker compose down` giữ volume. `down -v` xoá.
- Pattern backup: `docker run --rm -v vol:/data -v $(pwd)/backup:/backup alpine tar czf /backup/x.tar.gz -C /data .`

Nếu phần trên gợn → ôn [Module 05](05-volume-va-du-lieu.vi.md) 10 phút trước khi đi tiếp.

## 🖥 Mac vs Linux — volume lưu ở đâu?

Đây là chỗ nhiều dev "chạy local OK, lên staging fail". Khác nhau cơ bản:

| Nền tảng | Named volume lưu đâu | Bind mount hoạt động thế nào |
| --- | --- | --- |
| **Linux native** | `/var/lib/docker/volumes/<name>/_data/` trên host filesystem. **Nhanh, native**. | File thật trên host, container đọc/ghi trực tiếp. Native speed. |
| **Mac + OrbStack** | Trong filesystem của **VM Linux** của OrbStack. Performance OK. | Mac filesystem → **sync xuyên VM boundary** → chậm hơn native. |
| **Mac + Docker Desktop** | Trong VM `com.docker.docker`. | Bind mount xuyên VM → **rất chậm** cho project nhiều file nhỏ. |

### Bind mount trên Mac — performance tips

Khi bạn `-v ./node_modules:/app/node_modules` với 40k file nhỏ, mỗi file phải sync qua VM boundary → chậm thấy rõ. 3 cách giảm đau:

**Cách 1 — Dùng named volume cho các thư mục nhiều file nhỏ**:

```yaml
services:
  app:
    volumes:
      - ./src:/app/src         # bind mount CODE (ít file, cần hot reload)
      - node_modules:/app/node_modules    # named volume cho node_modules
volumes:
  node_modules:
```

node_modules không cần edit từ Mac → named volume nhanh hơn.

**Cách 2 — Dùng `:cached` / `:delegated` mode** (chỉ Docker Desktop, không OrbStack):

```yaml
    volumes:
      - ./src:/app/src:cached
```

- `:cached` = host là authoritative, container chịu lag read.
- `:delegated` = container là authoritative, host chịu lag read. Nhanh hơn nhưng **nếu container ghi, host chưa thấy ngay** → không hợp nếu bạn edit từ cả 2 bên.

> [!NOTE]
> OrbStack mặc định đã optimize bind mount tốt hơn Docker Desktop. `:cached` trên OrbStack **không có tác dụng** (bị bỏ qua, không lỗi).

**Cách 3 — Chỉ bind mount phần cần thiết**. Đừng bind cả `/Users/you/project` nếu chỉ cần `./src`.

### Linux prod — volume ở đâu

```bash
# Trên Linux
sudo ls /var/lib/docker/volumes/
# metadata.db   my-app_pg-data   my-app_redis-data   ...

sudo ls /var/lib/docker/volumes/my-app_pg-data/_data/
# base  global  pg_commit_ts  pg_dynshmem  ...     ← file PostgreSQL thật
```

Volume là **thư mục trên host**. Có thể `cd` vào, `tar` ra, `cp -a` — nhưng **đừng làm khi container đang chạy** (xem phần backup DB bên dưới).

## 🧱 Storage driver — `overlay2` dưới capo

Khi bạn `docker pull nginx`, Docker tải các **layer** (mỗi layer là 1 thư mục file). Storage driver `overlay2` xếp các layer theo thứ tự → nhìn thấy như 1 filesystem thống nhất.

```bash
docker info | grep "Storage Driver"
# Storage Driver: overlay2
```

Xem cấu trúc:

```bash
sudo ls /var/lib/docker/overlay2/ | head
# 0a1b2c...   (một thư mục cho mỗi layer)
# 1d2e3f...
# l           (symlink shortcut)
```

Mỗi container có **lower dirs** (layer image, read-only) + **upper dir** (writable layer) → hợp nhất thành **merged view** (`/`).

```mermaid
flowchart BT
    L1[Layer 1-3: image<br/>read-only] --> M[Merged view: /]
    U[Upper dir: writable<br/>chết khi rm container] --> M

    style L1 fill:#d1ecf1,stroke:#0c5460,color:#000
    style U fill:#fff3cd,stroke:#856404,color:#000
    style M fill:#d4edda,stroke:#155724,color:#000
```

Lợi của overlay2:
- **Share layer** giữa nhiều container cùng image → không tốn đĩa.
- **Copy-on-write**: container ghi file → copy vào upper dir, không đụng lower.

> [!TIP]
> Bạn **rất hiếm khi** cần đổi storage driver. Default overlay2 chạy tốt cho 99% case. Chỉ đổi khi chạy btrfs/zfs filesystem và muốn tích hợp snapshot — việc của sysadmin, không phải dev/QA.

## 🔌 Volume driver — plugin cho mount lạ

`local` là driver mặc định (lưu trên host). Có **plugin** để mount cloud storage trực tiếp:

| Plugin | Dùng cho |
| --- | --- |
| `local` | Mặc định — host filesystem |
| `nfs` | Mount NFS share (file server mạng) |
| `cifs` / `smb` | Mount Windows share |
| `rexray/ebs` | Mount AWS EBS volume |
| `azure-file` | Mount Azure File Share |
| `s3fs` | Mount S3 bucket như filesystem |
| `rclone` | Mount Google Drive, Dropbox, ... |

Ví dụ mount NFS:

```yaml
volumes:
  shared-data:
    driver: local
    driver_opts:
      type: nfs
      o: addr=10.0.0.5,rw,nfsvers=4
      device: ":/export/shared"
```

Giải thích: `driver: local` + `driver_opts.type: nfs` = dùng mount syscall Linux với NFS protocol; `addr=10.0.0.5` = IP file server; `device: ":/export/shared"` = path NFS export. Container nào mount `shared-data` thực ra đang đọc/ghi lên file server mạng.

> [!WARNING]
> Volume plugin tiện nhưng **thêm điểm failure**. Nếu NFS server down → container app hang khi đọc. Luôn có retry logic trong app, hoặc timeout mount.

## 💾 tmpfs — RAM-backed, không chạm đĩa

`tmpfs` là mount **vào RAM**. Nhanh nhất, nhưng:
- Data mất khi container stop.
- Giới hạn bởi RAM host (mặc định 64 MB nếu không set).

```bash
docker run --rm --tmpfs /tmp alpine sh -c "
  echo hello > /tmp/foo
  ls -la /tmp/foo
  df -h /tmp
"
# -rw-r--r--    1 root     root             6 Dec 13 15:00 /tmp/foo
# Filesystem                Size      Used Available Use% Mounted on
# tmpfs                    64.0M      4.0K     64.0M   0% /tmp
```

Trong Compose:

```yaml
services:
  app:
    image: my-app
    tmpfs:
      - /tmp
      - /run:size=10m           # size tuỳ chỉnh
```

### Khi nào dùng tmpfs

| Trường hợp | Vì sao tmpfs |
| --- | --- |
| **`/tmp` app sinh file tạm** | Nhanh hơn, không rác đĩa |
| **Secret ngắn hạn** | Không bao giờ ghi đĩa (an toàn hơn — reboot mất) |
| **Cache build process** | Tốc độ, không cần persist |
| **Container `read_only: true`** | Vẫn cần vài chỗ ghi được → tmpfs cho `/tmp`, `/run` |

> [!IMPORTANT]
> tmpfs **không bao giờ** cho data cần giữ. Container stop → mất sạch. Dùng cho **ephemeral** work only.

## 🛡 SELinux / AppArmor — "bind mount OK trên Mac, FAIL trên Linux"

Đây là lỗi hay gặp **rất** nhiều khi chuyển từ Mac dev sang Linux prod (RHEL/CentOS/Fedora).

**🎬 Scenario — "Config file đọc được trên Mac, Permission denied trên RHEL"**

- **WHO**: dev viết compose trên Mac, QA test OK. DevOps deploy lên RHEL 8 prod.
- **WHAT**: container start, log: `cannot open config file /etc/app/config.yaml: Permission denied`.
- **WHEN**: ngay khi `compose up` trên prod. DevOps verify `chmod 644`, file owner đúng, chmod đúng, nhưng container vẫn không đọc được.

```yaml
services:
  app:
    image: my-app
    volumes:
      - ./config:/etc/app          # bind mount config
```

File trên host:
```bash
ls -laZ ./config/config.yaml
# -rw-r--r--  1 appuser appgroup system_u:object_r:user_home_t:s0  120 Dec 13 15:00 config.yaml
```

Thấy `system_u:object_r:user_home_t:s0` — đó là **SELinux context**. SELinux chỉ cho process container đọc file có context `container_file_t` (hoặc `svirt_sandbox_file_t`). Mặc định file bạn tạo có context khác → container bị chặn **dù chmod 777**.

### Fix: suffix `:Z` hoặc `:z`

```yaml
    volumes:
      - ./config:/etc/app:Z        # ← :Z (hoa) = private, single-container
      - ./shared:/shared:z         # ← :z (thường) = shared, nhiều container
```

Giải thích:
- `:Z` (private) = Docker **tự chạy** `chcon -Rt container_file_t ./config` → set SELinux label. Chỉ container này đọc được.
- `:z` (shared) = label shared, nhiều container cùng đọc được.
- Cả 2 **chỉ work trên hệ SELinux**. Trên Mac/Ubuntu (không SELinux) → bị **bỏ qua silent**, không lỗi.

> [!CAUTION]
> `:Z` **thay đổi label của file trên host** vĩnh viễn. Nếu bind mount `/home/user` với `:Z`, nó relabel toàn bộ home directory → có thể **phá SSH** (cần `ssh_home_t`), **phá systemd**, ...
>
> **Chỉ dùng `:Z`** cho thư mục **tạo riêng cho container**. Không bao giờ `:Z` cho system path (/etc, /var, /home).

### Check context và debug

```bash
# RHEL/CentOS/Fedora
ls -laZ /path/to/dir
# -rw-r--r--  1 root root system_u:object_r:container_file_t:s0  120 Dec 13 ... file

# Nếu context KHÔNG phải container_file_t, container không đọc được
# Fix thủ công (không dùng :Z):
chcon -Rt container_file_t /path/to/dir

# Hoặc disable SELinux tạm thời (chỉ để test, KHÔNG trong prod):
setenforce 0        # permissive mode
# ...test...
setenforce 1        # bật lại enforcing
```

### AppArmor (Ubuntu)

AppArmor nhẹ hơn SELinux, mặc định profile `docker-default` cho phép bind mount OK trong hầu hết trường hợp. Kiểm tra: `docker inspect <container> | grep -i apparmor`. Debug: `docker run --security-opt apparmor=unconfined ...` (chỉ debug, không prod).

### UID mapping — link với Module 17

Nhắc lại: dù SELinux pass, nếu UID container ≠ UID chủ file → vẫn `permission denied` theo chmod bình thường. Xem [Module 17 — UID mismatch](17-rootless-va-user-namespace.vi.md#-bind-mount-và-uid-mismatch--lỗi-phổ-biến) để fix.

Checklist khi bind mount fail trên Linux:
1. `ls -la` → chmod có đúng không?
2. `ls -laZ` → SELinux context đúng không? Thử `:Z` hoặc `chcon`.
3. `docker inspect` xem AppArmor profile.
4. UID container (`docker exec X id`) khớp UID file không?

## 💿 Backup pattern DB — 3 cách, tuỳ tình huống

Đây là phần **quan trọng nhất** của module. Backup DB sai = mất dữ liệu prod. Có 3 cách chính, mỗi cách trade-off khác nhau.

### Cách 1 — Logical dump (`pg_dump`, `mysqldump`) — RECOMMENDED

Chạy trên DB **đang live**. Tool DB tự lo consistency (transaction isolation).

**PostgreSQL**:

```bash
# Backup — chạy từ host, exec vào container
docker exec postgres pg_dump -U appuser -d mydb -F c -f /tmp/mydb.dump
docker cp postgres:/tmp/mydb.dump ./backups/mydb-$(date +%F).dump

# Hoặc stream thẳng ra host (không cần disk trong container):
docker exec postgres pg_dump -U appuser -d mydb -F c > ./backups/mydb-$(date +%F).dump
```

Giải thích: `pg_dump -U appuser -d mydb` dump DB `mydb`; `-F c` = custom format (nén, có thể restore partial, khác `-F p` plain SQL); `-f ...` ghi ra file; `docker cp` copy từ container ra host.

Restore:

```bash
docker exec -i postgres pg_restore -U appuser -d mydb < ./backups/mydb-2026-12-13.dump
```

**MySQL**:

```bash
docker exec mysql mysqldump -u appuser -p$DB_PASS --single-transaction mydb \
  > ./backups/mydb-$(date +%F).sql

# Restore
docker exec -i mysql mysql -u appuser -p$DB_PASS mydb < ./backups/mydb-2026-12-13.sql
```

`--single-transaction` = InnoDB cho dump consistent không khoá bảng.

Ưu điểm cả 2:
- DB vẫn chạy, service không down.
- File **có thể restore vào DB version khác** (vd backup PG 15, restore sang PG 16).
- File SQL người đọc được (plain) hoặc nén (custom format).

Nhược:
- Chậm với DB lớn (hàng GB — mất phút đến giờ).
- Không grab được **extensions custom**, **tablespace lạ** (hiếm).

> [!TIP]
> **Mặc định dùng cách này** cho hầu hết tình huống. 95% backup DB nên là logical dump.

### Cách 2 — Cold backup (tar volume khi DB stop)

Stop container, tar thư mục data, start lại. Consistency đảm bảo vì DB không ghi gì.

```bash
# Stop
docker compose stop postgres

# Tar volume (named volume lưu ở /var/lib/docker/volumes/... trên Linux)
docker run --rm \
  -v mystack_pg-data:/data \
  -v $(pwd)/backups:/backup \
  alpine \
  tar czf /backup/pg-data-$(date +%F).tar.gz -C /data .

# Start lại
docker compose start postgres
```

Ưu:
- Nhanh (tar cả thư mục).
- Byte-exact copy → restore rất nhanh.

Nhược:
- **Phải downtime** (có khi vài phút).
- Restore phải **cùng version DB** (binary layout có thể đổi giữa version).

Khi dùng: maintenance window, DB không chịu được pg_dump overhead (hiếm).

### Cách 3 — Snapshot filesystem (ZFS, LVM, EBS)

Snapshot thư mục/volume ở mức filesystem. Gần như instant.

**ZFS**:
```bash
sudo zfs snapshot zpool/docker-volumes@$(date +%F-%H%M)
# Volume vẫn hot — snapshot nhìn thấy trạng thái tại thời điểm đó
```

**LVM**:
```bash
sudo lvcreate --snapshot --size 10G --name backup-snap /dev/vg0/docker-volumes
```

**AWS EBS**:
```bash
aws ec2 create-snapshot --volume-id vol-abc123 --description "docker volume backup"
```

Ưu:
- **Instant**, không downtime.
- Grab mọi file (kể cả config, log, cache).

Nhược:
- **Có thể không consistent nếu DB chưa flush**. PostgreSQL có `pg_start_backup()` / `pg_stop_backup()` để quiesce writes trước snapshot — nếu không gọi, snapshot có thể chứa trạng thái không nhất quán (WAL chưa replay xong).
- Cần infra hỗ trợ (ZFS, LVM, cloud block storage).

Pattern đúng với PG + snapshot:
```bash
docker exec postgres psql -U appuser -c "SELECT pg_start_backup('snap1');"
sudo zfs snapshot zpool/docker-volumes@snap1
docker exec postgres psql -U appuser -c "SELECT pg_stop_backup();"
```

### Bảng so sánh 3 cách

| | Logical dump | Cold backup | Snapshot |
| --- | --- | --- | --- |
| **Downtime** | 0 | Vài phút | 0 (nếu có quiesce) |
| **Restore speed** | Chậm (replay SQL) | Nhanh (unpack tar) | Instant (revert snapshot) |
| **Cross-version restore** | ✅ | ❌ | ❌ |
| **Setup phức tạp** | Thấp | Thấp | Cao (ZFS/LVM) |
| **Cho DB nhỏ-vừa** | ✅ | ✅ | overkill |
| **Cho DB lớn (> 100 GB)** | Chậm | OK | ✅ |

### ❌ Cách KHÔNG được: tar volume khi DB đang chạy

```bash
# ĐỪNG LÀM:
docker run --rm \
  -v mystack_pg-data:/data \
  -v $(pwd)/backup:/backup \
  alpine \
  tar czf /backup/pg-data.tar.gz -C /data .
# ← trong khi postgres container đang chạy
```

> [!CAUTION]
> **Pattern tar volume khi DB running = data race**. Trong lúc tar đang chạy:
> - Postgres có thể đang ghi dở page.
> - WAL (write-ahead log) có thể chưa flush.
> - File `pg_control` có thể bị đọc giữa 2 lần ghi atomic.
>
> Tar xong → file `.tar.gz` nhìn "có vẻ ok". Restore vào volume mới → start container → **DB có thể**:
> - Start bình thường (lucky).
> - Start fail với `could not read database system identifier`.
> - Start OK nhưng **data corrupt silently** — đọc row bị crash sau 1 tuần.
>
> **Pattern tar chỉ an toàn** khi container DB đã **stop** (cách 2 — cold backup).

## 🔄 Data migration giữa environments

Vd: copy data từ staging volume sang dev volume.

Pattern container tạm:

```bash
docker run --rm \
  -v staging_pg-data:/from \
  -v dev_pg-data:/to \
  alpine \
  cp -a /from/. /to/
# -a = archive mode: preserve owner, permission, timestamp
```

Giải thích:
- `-v staging_pg-data:/from -v dev_pg-data:/to` = mount cả 2 volume vào container tạm.
- `cp -a /from/. /to/` = copy hết nội dung, `-a` giữ metadata.

> [!WARNING]
> Pattern này giả định cả 2 volume **không có container đang ghi**. Stop services trước khi copy. Sau copy, start lại.
>
> Với DB → dùng `pg_dump` / `mysqldump` thay vì raw copy (như warning ở trên).

Để chia sẻ volume giữa 2 máy, pattern y hệt backup/restore của [Module 05](05-volume-va-du-lieu.vi.md): máy A `tar czf` ra file, `scp` sang máy B, máy B tạo volume mới và `tar xzf` vào. Vẫn phải **stop container** trước — pattern cold backup.

## 📊 Disk usage — `docker system df`

```bash
docker system df
# TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
# Images          15        8         4.2GB     1.8GB (42%)
# Containers      12        5         245MB     120MB (48%)
# Local Volumes   8         5         3.1GB     1.2GB (38%)
# Build Cache     124       0         2.5GB     2.5GB (100%)
```

Giải thích cột:
- `TOTAL` = tổng items.
- `ACTIVE` = đang dùng (image có container chạy, volume có container mount).
- `SIZE` = tổng size.
- `RECLAIMABLE` = có thể xoá an toàn (không ảnh hưởng container đang chạy).

Chi tiết:

```bash
docker system df -v | less
# Liệt kê TỪNG image, container, volume + size
```

### Dọn — các lệnh prune

```bash
docker image prune -a         # image không dùng (có tag + không container)
docker container prune        # container stopped
docker volume prune           # volume không mount — CẨN THẬN (xem cảnh báo)
docker builder prune          # build cache
docker system prune -a --volumes   # TẤT CẢ (nguy hiểm nhất)
```

> [!CAUTION]
> **`docker volume prune`** xoá mọi volume không có container đang chạy mount. Nghĩa là:
> - Nếu bạn `docker compose down` (stop container nhưng volume còn) → chạy `prune` → **volume bị xoá**.
> - Backup volume lưu để lâu không mount → bị xoá.
>
> **Luôn** `docker volume ls` trước và đọc kỹ danh sách. Volume mất = data mất, không undo.

## 🗺 Sơ đồ ra quyết định — storage type

```mermaid
flowchart TD
    Start[Container cần lưu/mount gì?] --> Q1{Data loại gì?}
    Q1 -->|Code dev, config file| BIND[Bind mount<br/>-v ./src:/app]
    Q1 -->|DB, upload user, log quan trọng| NV[Named volume<br/>-v mydata:/var/lib/pg]
    Q1 -->|Cache, tmp file, secret ngắn hạn| TMP[tmpfs<br/>--tmpfs /tmp]
    Q1 -->|Mount NFS/S3/EBS| PLUGIN[Volume driver plugin<br/>driver: local<br/>driver_opts: type=nfs]

    BIND --> Q2{OS target?}
    Q2 -->|Linux prod RHEL/CentOS| ZSUFFIX[Thêm :Z suffix<br/>SELinux context]
    Q2 -->|Linux Ubuntu / Mac / Dev| PLAIN[Không cần suffix]

    NV --> Q3{Cần backup?}
    Q3 -->|DB| DUMP[pg_dump / mysqldump<br/>cold backup khi DB stop<br/>snapshot nếu có ZFS]
    Q3 -->|File data| TAR[Tar container tạm<br/>pattern Module 05]

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style BIND fill:#fff3cd,stroke:#856404,color:#000
    style NV fill:#d4edda,stroke:#155724,color:#000
    style TMP fill:#d1ecf1,stroke:#0c5460,color:#000
    style PLUGIN fill:#f8d7da,stroke:#721c24,color:#000
    style ZSUFFIX fill:#fff3cd,stroke:#856404,color:#000
    style DUMP fill:#d4edda,stroke:#155724,color:#000
```

## 🧪 Lab chaos — "Backup sai cách, data corrupt, rồi SELinux chặn, rồi tmpfs cứu secret"

Bối cảnh: bạn QA cho team đang chuyển stack từ Mac dev lên Linux staging. Yêu cầu: backup DB production trước deploy. Bạn backup kiểu tar volume → nghĩ là xong. Restore lên staging → DB corrupt. Sau khi học bài, fix với `pg_dump`. Move stack sang Linux → bind mount fail (SELinux). Cuối cùng test `tmpfs` cho secret.

### Setup

```bash
mkdir -p ~/docker-lab-19 && cd ~/docker-lab-19
mkdir -p backups config
```

Tạo config file:

```bash
cat > config/app.yaml <<'EOF'
app_name: lab19
log_level: debug
db_host: postgres
EOF
```

Tạo `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: appuser
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: mydb
    volumes:
      - pg-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U appuser -d mydb"]
      interval: 3s
      retries: 10

  app:
    image: alpine
    command: sh -c "apk add -q postgresql-client && while true; do sleep 60; done"
    volumes:
      - ./config:/etc/app          # bind mount config
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  pg-data:
```

Chạy:

```bash
docker compose up -d
```

Thêm vài row để có data:

```bash
docker compose exec postgres psql -U appuser -d mydb -c "
  CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT);
  INSERT INTO users (name) SELECT 'user_' || i FROM generate_series(1, 10000) i;
"
docker compose exec postgres psql -U appuser -d mydb -c "SELECT COUNT(*) FROM users;"
#  count
# -------
#  10000
```

### Act 1 — "Backup tar volume khi DB đang chạy" (SAI)

Làm theo trực giác sai:

```bash
# postgres đang chạy
docker run --rm \
  -v docker-lab-19_pg-data:/data \
  -v $(pwd)/backups:/backup \
  alpine \
  tar czf /backup/pg-wrong-way.tar.gz -C /data .

ls -lh backups/
# -rw-r--r--  1 you  staff   22M Dec 13 15:00 pg-wrong-way.tar.gz
```

File .tar.gz có. "Backup xong!" — bạn nghĩ vậy.

Timeline (theo [Module 08](08-troubleshooting.vi.md) pattern):

| Thời gian | Quan sát | Suy luận |
| :---: | --- | --- |
| 15:00 | Tar volume pg-data khi postgres running → file 22 MB | Nghĩ là backup OK (chưa verify restore) |

### Act 2 — "Restore vào volume mới, test"

Mô phỏng "disaster": xoá stack cũ, dựng mới với volume từ backup.

```bash
docker compose down -v        # xoá volume cũ

docker volume create docker-lab-19_pg-restored
docker run --rm \
  -v docker-lab-19_pg-restored:/data \
  -v $(pwd)/backups:/backup \
  alpine \
  sh -c "cd /data && tar xzf /backup/pg-wrong-way.tar.gz"
```

Sửa compose dùng volume restored:

```yaml
services:
  postgres:
    # ... giữ nguyên
    volumes:
      - pg-restored:/var/lib/postgresql/data

volumes:
  pg-restored:
    external: true
    name: docker-lab-19_pg-restored
```

```bash
docker compose up -d
docker compose logs postgres --tail=30
# Tuỳ môi trường:
# - Case A: DB start OK, SELECT OK — "may mắn" nhưng vẫn risky
# - Case B: PANIC: could not locate a valid checkpoint record
# - Case C: start OK nhưng vài query lỗi weirdly
```

Nếu lucky (case A):

```bash
docker compose exec postgres psql -U appuser -d mydb -c "SELECT COUNT(*) FROM users;"
# Thường vẫn ra 10000 — nhưng đừng để lucky đánh lừa bạn
```

> [!CAUTION]
> **Dù count ra 10000**, vẫn **không an toàn**. Postgres có thể đã skip một row corrupt mà không báo. Hoặc transaction đang chạy lúc tar bị cắt giữa chừng → inconsistency silent.
>
> Trong prod, 1 trong 100 lần restore kiểu này sẽ fail khó chịu — và bạn không bao giờ biết lần nào.

| 15:05 | Restore từ tar wrong → có thể start OK | May mắn, nhưng không trust được |

### Act 3 — "Làm đúng: pg_dump"

Quay về compose original (giữ nguyên nội dung ban đầu — xoá dòng `external: true` ở volume `pg-restored`, trỏ postgres về `pg-data:`). Dọn, up lại, và tạo lại data:

```bash
docker compose down
# ... sửa docker-compose.yml về bản original ...
docker compose up -d

docker compose exec postgres psql -U appuser -d mydb -c "
  CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT);
  INSERT INTO users (name) SELECT 'user_' || i FROM generate_series(1, 10000) i;
"
```

**Backup đúng cách:**

```bash
docker compose exec postgres pg_dump -U appuser -d mydb -F c -f /tmp/mydb.dump
docker compose cp postgres:/tmp/mydb.dump ./backups/mydb-$(date +%F).dump

ls -lh backups/
# -rw-r--r--  1 you  staff   180K Dec 13 15:15 mydb-2026-12-13.dump
```

File nhỏ hơn nhiều (vì `pg_dump` dump schema + data, không dump binary). Consistency guaranteed bởi PG.

**Restore vào DB rỗng:**

```bash
docker compose down -v        # wipe volume cũ
docker compose up -d
# đợi postgres healthy

# DB mới rỗng → restore
docker compose cp ./backups/mydb-2026-12-13.dump postgres:/tmp/mydb.dump
docker compose exec postgres pg_restore -U appuser -d mydb /tmp/mydb.dump

docker compose exec postgres psql -U appuser -d mydb -c "SELECT COUNT(*) FROM users;"
#  count
# -------
#  10000             ← đúng, consistent, không lucky
```

| 15:15 | `pg_dump -F c` → file 180 KB | Nén, consistent, trustable |
| 15:20 | Restore vào DB mới, COUNT = 10000 | DB intact |

### Act 4 — "Move sang Linux — bind mount fail"

Giả lập: bạn ssh vào VM RHEL 8 staging, chạy compose. Config bind mount `./config:/etc/app` → container start, log:

```
ERROR: cannot open '/etc/app/app.yaml': Permission denied
```

(Trên OrbStack Mac không reproduce được — nhưng đây là lỗi **chắc chắn gặp** trên RHEL/CentOS/Fedora khi đi prod. Lab giả định RHEL.)

Debug (giả lập):

```bash
# Trên RHEL host:
ls -laZ ./config/
# drwxr-xr-x. 2 user user unconfined_u:object_r:user_home_t:s0  40 Dec 13 app.yaml
#                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
#                          SELinux label "user_home_t" — container không đọc được
```

Fix cách 1 — `:Z` trong compose:

```yaml
  app:
    volumes:
      - ./config:/etc/app:Z        # ← thêm :Z
```

```bash
docker compose up -d --force-recreate
# Docker chạy chcon -Rt container_file_t ./config
# Giờ container đọc được
```

Verify:

```bash
ls -laZ ./config/
# drwxr-xr-x. 2 user user system_u:object_r:container_file_t:s0  40 Dec 13 app.yaml
#                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
#                          label đã đổi thành container_file_t
```

| 15:30 | Bind mount fail trên RHEL, `ls -laZ` cho thấy label sai | SELinux chặn, không phải chmod |
| 15:31 | Thêm `:Z` suffix → Docker tự relabel | Fix đúng cách |

### Act 5 — "tmpfs cho secret ngắn hạn"

Yêu cầu mới: app cần đọc API key từ file, nhưng file này **không bao giờ được ghi xuống đĩa** (lọt leak nếu disk bị stolen).

Sửa compose:

```yaml
  app:
    image: alpine
    command: sh -c "apk add -q postgresql-client && while true; do sleep 60; done"
    volumes:
      - ./config:/etc/app
    tmpfs:
      - /run/secrets:size=1m        # 1 MB RAM mount
    depends_on:
      postgres:
        condition: service_healthy
```

```bash
docker compose up -d --force-recreate

# Ghi secret vào tmpfs
docker compose exec app sh -c "echo 'api-key-12345' > /run/secrets/api_key && cat /run/secrets/api_key"
# api-key-12345

# Verify tmpfs (RAM, không disk)
docker compose exec app mount | grep /run/secrets
# tmpfs on /run/secrets type tmpfs (rw,nosuid,nodev,size=1024k)
```

Stop và start lại:

```bash
docker compose stop app
docker compose start app
docker compose exec app cat /run/secrets/api_key
# cat: can't open '/run/secrets/api_key': No such file or directory      ← mất rồi (RAM reset)
```

> [!IMPORTANT]
> `tmpfs` = container stop → data biến mất. Đúng mục tiêu bảo mật: secret **chỉ sống trong RAM**, không bao giờ chạm đĩa. Combo với Docker secret / Kubernetes secret để inject key lúc runtime.

| 15:40 | `tmpfs: /run/secrets` | Mount RAM, secret không chạm đĩa |
| 15:41 | Stop + start → data mất | Confirm RAM-only behavior |

### Act 6 — "`docker system df` và dọn sạch"

```bash
docker system df
# TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
# Images          3         2         420MB     200MB (47%)
# Containers      2         2         50MB      0B
# Local Volumes   2         1         150MB     120MB (80%)
# Build Cache     5         0         40MB      40MB (100%)
```

Có 1 volume `docker-lab-19_pg-restored` leftover từ Act 2 — "reclaimable 80%" cảnh báo.

Kiểm tra trước khi xoá:

```bash
docker volume ls
# DRIVER    VOLUME NAME
# local     docker-lab-19_pg-data          (đang mount vào postgres)
# local     docker-lab-19_pg-restored      (không mount — reclaimable)

docker volume inspect docker-lab-19_pg-restored
# ... xem có giá trị gì không. Nếu chỉ là lab → xoá
```

Nếu chắc:

```bash
docker volume rm docker-lab-19_pg-restored
```

> [!WARNING]
> **KHÔNG** gõ `docker volume prune` theo quán tính. Nó xoá **mọi** volume không mount — bao gồm backup volume bạn đang giữ. Luôn `volume ls` → inspect → `volume rm <name>` cụ thể.

### Act 7 — Dọn dẹp

```bash
docker compose down            # KHÔNG -v nếu muốn giữ pg-data
# Nếu muốn dọn sạch lab:
docker compose down -v
docker volume rm docker-lab-19_pg-restored 2>/dev/null
rm -rf ~/docker-lab-19
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | Tar volume khi DB running | Data race, không trust được |
| 2 | Restore → có thể start OK nhưng risky | Backup "trông ok" ≠ consistent |
| 3 | `pg_dump` → consistent, nhẹ hơn | Luôn ưu tiên logical dump cho DB |
| 4 | Bind mount fail RHEL → `:Z` suffix | SELinux label, không phải chmod |
| 5 | tmpfs cho secret | RAM-only, chạm đĩa = leak risk |
| 6 | `system df` + xoá volume cụ thể | Không prune bừa |
| 7 | `down` không `-v` mặc định | Nhắc lại từ Module 05 |

## 🧭 Checklist storage — in dán ở bàn

- [ ] DB → **named volume**, không bind mount.
- [ ] Code dev → bind mount cho hot reload, kèm named volume cho `node_modules`/`.venv`.
- [ ] Secret / cache tạm → `tmpfs`.
- [ ] Mount NFS/cloud → `driver_opts` với plugin phù hợp.
- [ ] Backup DB → **`pg_dump` / `mysqldump`** (hoặc cold backup khi stop được).
- [ ] **KHÔNG** tar volume DB khi container đang chạy.
- [ ] Bind mount trên RHEL/CentOS → `:Z` suffix hoặc `chcon`.
- [ ] `docker volume prune` → đọc kỹ danh sách; thường **xoá từng volume cụ thể** an toàn hơn.
- [ ] `docker system df` định kỳ xem Docker chiếm bao nhiêu đĩa.
- [ ] Trước khi migrate data giữa env → stop container ghi, dùng `cp -a` hoặc dump tool.

## ✅ Check — bạn đã hiểu storage sâu chưa?

- [ ] Phân biệt được **storage driver** (overlay2 cho image layer) và **volume driver** (local/nfs/... cho mount data).
- [ ] Biết `tmpfs` không giữ data qua stop, và khi nào nên dùng (secret, cache, /tmp).
- [ ] Giải thích được vì sao bind mount **OK trên Mac** mà **fail trên RHEL** (SELinux), và cách fix bằng `:Z`.
- [ ] Nhớ 3 pattern backup DB và trade-off: logical dump (default), cold backup (downtime), snapshot (cần ZFS/LVM).
- [ ] Biết **vì sao** tar volume DB khi running có thể corrupt — kể cả "trông OK".
- [ ] Hiểu Mac bind mount chậm hơn Linux native (sync xuyên VM), và cách giảm (named volume cho `node_modules`).
- [ ] Đọc được output `docker system df` — biết cột `RECLAIMABLE` và cảnh giác `volume prune`.
- [ ] Viết được pattern migrate data: `docker run --rm -v src:/from -v dst:/to alpine cp -a /from/. /to/`.

## 📚 Đọc thêm

- [Docker Docs — Storage overview](https://docs.docker.com/engine/storage/) — volume, bind mount, tmpfs.
- [Docker Docs — Storage drivers](https://docs.docker.com/engine/storage/drivers/) — overlay2 deep dive.
- [Docker Docs — Volume plugins](https://docs.docker.com/engine/extend/legacy_plugins/) — danh sách plugin + cách cài.
- [PostgreSQL Docs — Backup and Restore](https://www.postgresql.org/docs/current/backup.html) — pg_dump, pg_basebackup, PITR.
- [SELinux Project — Container context](https://selinuxproject.org/page/NB_Docker) — giải thích label `container_file_t`.
- Blog: "The hidden costs of Docker Desktop on Mac" — benchmark bind mount các cách khác nhau.

---

**Tiếp theo:** [Module 20 — Logging & observability](20-logging-va-observability.vi.md)
