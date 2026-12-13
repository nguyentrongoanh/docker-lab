# Docker Lab — Course cho QA từ số 0

Course này dành cho **QA manual tester** (và người tương tự): bạn biết dùng máy tính, biết mở Terminal gõ vài lệnh, nhưng **chưa từng viết code** và **chưa biết Docker là gì**.

Không yêu cầu bạn biết Linux, không yêu cầu bạn hiểu network, không yêu cầu bạn đọc code sẵn. Mọi khái niệm technical đều được giải thích bằng **analogy đời thường** (nhà bếp, hộp đựng, thư viện, bản đồ, bưu điện) trước khi dùng.

## 🎯 Sau khoá này bạn sẽ

- Giải thích được Docker là gì và vì sao nhóm dev/QA cần nó, bằng lời không chuyên.
- Chạy được một container và truy cập được từ trình duyệt máy bạn.
- Dựng được môi trường test nhiều service (web + DB + queue) chỉ với **một file cấu hình**.
- Phân biệt được "service đang chạy" với "service sẵn sàng nhận request".
- Khoanh vùng được một sự cố ("tại sao trang không tải?") bằng **bằng chứng**, không phải đoán.
- Viết được test API và test E2E chạy **trong container** — kết quả giống nhau giữa máy bạn và máy đồng nghiệp.
- Hiểu được pipeline CI build → test → cleanup, biết tại sao cleanup phải chạy kể cả khi test fail.

## 🧰 Bạn cần có trước khi bắt đầu

- **Máy Mac** (Intel hoặc Apple Silicon đều được). Course viết cho macOS.
- **OrbStack** đã cài — xem [00-setup.vi.md](00-setup.vi.md) để cài.
- **Terminal** quen tay cơ bản: biết mở Terminal, biết `cd`, `ls`, biết copy-paste lệnh. Không cần biết gì xa hơn.
- **Trình duyệt web** bất kỳ (Chrome, Safari, Firefox…).
- **~15 GB** dung lượng trống cho image Docker trong 30 ngày học.

> [!NOTE]
> **Không** yêu cầu Docker Desktop hay Linux VM nào khác. OrbStack là đủ và nhẹ hơn Docker Desktop.

## 🗺 Lộ trình

Course chia **2 Phase**, tổng **23 module** + cheat sheet + ROADMAP. Thời gian 60-120 phút/module. Phase 1 ~20-25 giờ, Phase 2 ~25-30 giờ.

### Phase 1 — Nền tảng (module 00-12)

Sau Phase 1 bạn **đi làm được** vai trò QA/SDET có Docker làm tool.

| # | Module | Nội dung chính |
| :---: | --- | --- |
| 00 | [Setup OrbStack](00-setup.vi.md) | Cài OrbStack, xác nhận CLI nói chuyện được với Engine |
| 01 | [Docker là gì](01-docker-la-gi.vi.md) | Container, image, vì sao có Docker — bằng analogy đời thường |
| 02 | [Container đầu tiên](02-container-dau-tien.vi.md) | Chạy nginx, lifecycle (create/start/stop/rm), port mapping |
| 03 | [Dockerfile và build](03-dockerfile-va-build.vi.md) | Đọc Dockerfile, tự build image, build cache, multi-stage |
| 04 | [Compose — nhiều service](04-compose-nhieu-service.vi.md) | Mô tả hệ thống nhiều service bằng một file |
| 05 | [Volume và dữ liệu](05-volume-va-du-lieu.vi.md) | Giữ dữ liệu qua lần tạo lại container, backup & restore |
| 06 | [Mạng và DNS](06-mang-va-dns.vi.md) | Tên service thay IP, hai container tìm nhau thế nào |
| 07 | [Voting App tour](07-voting-app.vi.md) | Theo dấu một request qua 5 service, eventual consistency |
| 08 | [Troubleshooting](08-troubleshooting.vi.md) | Healthcheck, log có chiến lược, inspect & exec |
| 09 | [QA trong Docker](09-qa-trong-docker.vi.md) | FastAPI stack, env/secret, migration, API test |
| 10 | [Playwright và ephemeral](10-playwright-va-ephemeral.vi.md) | Browser test trong container, chạy song song nhiều stack |
| 11 | [CI pipeline](11-ci-pipeline.vi.md) | Build → start → test → cleanup trong GitHub Actions |
| 12 | [Capstone & Playbook](12-capstone-va-playbook.vi.md) | Phá rồi sửa, viết incident report, playbook cá nhân |

### Phase 2 — Production-grade (module 13-22)

Sau Phase 2 bạn **Docker expert level** — hiểu Docker trong production, không chỉ dev env.

| # | Module | Nội dung chính |
| :---: | --- | --- |
| 13 | [Image optimization sâu](13-image-optimization.vi.md) | Distroless, scratch, multi-stage advanced, `dive`, 2GB → 50MB |
| 14 | [BuildKit & buildx](14-buildkit-va-buildx.vi.md) | Cache mount, secret mount, multi-arch build (Mac M1 → x86 prod) |
| 15 | [Image security](15-image-security.vi.md) | Trivy/Grype CVE scan, SBOM, cosign signing, SLSA, supply chain |
| 16 | [Resource management](16-resource-management.vi.md) | CPU/memory limit, OOM debug (exit 137), cgroups, JVM gotcha |
| 17 | [Rootless & user namespace](17-rootless-va-user-namespace.vi.md) | Chạy container không root, UID mapping, cap_add/drop, no privileged |
| 18 | [Networking advanced](18-networking-advanced.vi.md) | Bridge vs host vs macvlan vs overlay, iptables, DNS deep, MTU debug |
| 19 | [Storage & volume driver](19-storage-va-volume-driver.vi.md) | tmpfs, SELinux `:Z/:z`, NFS/cloud volume, DB backup patterns |
| 20 | [Logging & observability](20-logging-va-observability.vi.md) | 12-factor logs, log driver, Loki + Grafana, cAdvisor, OpenTelemetry |
| 21 | [Debug prod container](21-debug-prod-container.vi.md) | Distroless không bash: netshoot, nsenter, tcpdump, strace, Wireshark |
| 22 | [CI/CD production-grade](22-ci-cd-production.vi.md) | OIDC auth, reusable workflow, matrix, cache sharing, canary/blue-green |

### Tài liệu bổ trợ

| File | Nội dung |
| --- | --- |
| [ROADMAP](ROADMAP.vi.md) | Bản đồ "từ docker-lab tới chuyên gia container" — gồm lộ trình Kubernetes, Platform, specialization |
| [Cheat sheet](cheat-sheet.vi.md) | Danh sách lệnh tra cứu nhanh, cây quyết định debug, bảng an toàn |

> [!TIP]
> Không cần làm đúng thứ tự tuyệt đối, nhưng khuyến nghị **đọc 00 → 01 → 02 theo thứ tự**. Từ module 03 trở đi mỗi module có phần "Cần biết trước" ở đầu — nếu chưa có cái đó, quay lại module tương ứng.

## 🧪 Lab chaos là gì?

Cuối mỗi module (từ 02 trở đi) có một phần **🧪 Lab chaos** — tình huống thực tế kiểu "chiều thứ Sáu 4 giờ prod có vấn đề, bạn vào ca trực". Lab chia thành nhiều **Act**, mỗi Act là một phase của tình huống (dev ổn → có sự cố → điều tra → khôi phục → dọn dẹp). Đây là chỗ bạn thực sự học được nhiều nhất — vì nó giống công việc hơn demo sạch sẽ.

Luôn làm Lab **sau khi** đọc hết phần khái niệm. Lab giả định bạn đã có mental model.

## 📂 Kho mã nguồn và dự án mẫu

Course dùng vài dự án mẫu mở miễn phí. Bạn **không cần** clone trước — module nào dùng dự án nào sẽ chỉ bạn clone lúc đó.

- **Awesome Compose** — mẫu Compose chính thức của Docker
- **Getting Started Todo App** — app học Docker (frontend + backend + DB)
- **Example Voting App** — hệ thống 5 service (Python + Node + .NET + Redis + PostgreSQL)
- **Full Stack FastAPI Template** — stack dài hạn để luyện QA/CI
- **Uptime Kuma** — dịch vụ monitoring thật để luyện persistence

## 🧭 Cách đọc module

Mỗi module có cấu trúc giống nhau:

1. **Mục tiêu** — sau module này bạn làm được gì
2. **🤔 Các từ cần biết trước** — bảng từ điển, tra cứu mỗi khi gặp từ lạ
3. **Khái niệm cốt lõi** — giải thích bằng analogy đời thường
4. **🎬 Scenario** — tình huống cụ thể áp dụng khái niệm
5. **🧪 Lab chaos** — làm tay, nhiều Act
6. **✅ Check** — tự kiểm tra bạn có hiểu không
7. **Đọc thêm** — link docs chính thức

Bạn không cần đọc hết một mạch. Mỗi section độc lập; đọc xong, nghỉ, làm Lab, quay lại.

## 🆘 Khi bị mắc kẹt

- Lệnh báo lỗi không hiểu? → copy nguyên dòng error, dán vào Google. Docker community rất lớn.
- Không chắc mình ở đâu trong lộ trình? → quay lại [cheat-sheet.vi.md](cheat-sheet.vi.md), tìm lệnh bạn đang dùng, đọc lại phần tương ứng.
- Lab chaos rối quá? → reset bằng `docker compose down -v` (cẩn thận mất data lab), rồi bắt đầu lại từ Act 1 của Lab đó.

> [!WARNING]
> Lệnh `docker compose down -v` **xoá cả volume**. Trong lab nó an toàn vì data chỉ là demo. Trong công việc thật, kiểm tra kỹ volume nào sắp bị xoá trước khi gõ.

---

**Bắt đầu:** [Module 00 — Setup OrbStack](00-setup.vi.md)
