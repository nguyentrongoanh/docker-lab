# Docker Lab

Khoá học Docker tiếng Việt cho người mới trên macOS với OrbStack. Có **hai phiên bản**, chọn theo trình độ:

## 📘 Beginner → Expert course — cho người chưa biết gì tới Docker production-grade

Nếu bạn là **QA manual tester** hoặc người **chưa từng code**, bắt đầu từ đây.

**→ [course/README.vi.md](course/README.vi.md)** — **23 module** chia 2 Phase:

- **Phase 1** (module 00-12): từ "Docker là gì" tới dùng Docker trong CI. Sau Phase 1 bạn đi làm QA/SDET có Docker làm tool.
- **Phase 2** (module 13-22): Docker production-grade — image security, BuildKit, resource limits, rootless, debug distroless, CI/CD advanced. Sau Phase 2 bạn **Docker expert level**.

Mọi thuật ngữ giải thích bằng analogy đời thường (hộp cơm, chung cư, công thức, hành lý máy bay, khách buffet). Scenario-first, lab chaos mô phỏng sự cố thực tế.

Thời gian: Phase 1 ~20-25 giờ, Phase 2 ~25-30 giờ. Tổng ~50 giờ nếu học đều.

**Muốn tiếp tục xa hơn (Kubernetes, Platform)?** Xem [course/ROADMAP.vi.md](course/ROADMAP.vi.md) — lộ trình đầy đủ từ docker-lab tới chuyên gia container.

## 🧪 Interactive web course — cho người đã quen command line

Nếu bạn muốn một UI web có progress tracker, lesson navigator, failure lab dạng card và có thể học rải rác:

**→ [https://nguyentrongoanh.github.io/docker-lab/](https://nguyentrongoanh.github.io/docker-lab/)** — 30 bài ngắn, mỗi bài có concept + ví dụ + thực hành + bẫy thường gặp + đào sâu + self-check.

Hoặc mở `index.html` tại chỗ trong trình duyệt.

## So sánh hai phiên bản

| | Beginner course (`course/*.vi.md`) | Interactive web (`index.html`) |
| --- | --- | --- |
| **Dành cho** | QA chưa biết code | Người đã quen Terminal cơ bản |
| **Dạy "Docker là gì"** | Có, module 01 dành riêng | Không — vào thẳng command |
| **Analogy đời thường** | Mọi concept đều có | Ít hơn |
| **Lab chaos** | Có, mô phỏng sự cố thực tế | Có bẫy thường gặp, ngắn hơn |
| **Thời gian** | 20-25 giờ, 14 module | Có thể lướt nhanh, 30 bài ngắn |
| **Format** | Markdown trên GitHub | Web app interactive |

Hai phiên bản **song song**, cùng kiến thức nhưng tiếp cận khác nhau. Có thể đọc beginner course cho cơ bản + dùng web như cheat-sheet khi làm việc.

## 📦 Các dự án mẫu dùng trong khoá

- [docker/awesome-compose](https://github.com/docker/awesome-compose)
- [docker/getting-started-todo-app](https://github.com/docker/getting-started-todo-app)
- [louislam/uptime-kuma](https://github.com/louislam/uptime-kuma)
- [dockersamples/example-voting-app](https://github.com/dockersamples/example-voting-app)
- [fastapi/full-stack-fastapi-template](https://github.com/fastapi/full-stack-fastapi-template)

## 🧰 Yêu cầu

- macOS (Intel hoặc Apple Silicon)
- OrbStack — [cài tại orbstack.dev](https://orbstack.dev/download)
- Terminal cơ bản (biết `cd`, `ls`, copy-paste)
- Trình duyệt web

## 🎓 Sister repo: k8s-lab

Sau khi hoàn thành Phase 1 docker-lab, nếu muốn học Kubernetes:

**→ [k8s-lab](https://github.com/nguyentrongoanh/k8s-lab)** — cùng format `.vi.md`, cùng style analogy + chaos lab. 12 module từ "K8s là gì" tới Helm, HPA, chuẩn bị CKAD.

## 📝 Giấy phép

Khoá học miễn phí để học và chia sẻ. Code các dự án mẫu theo license riêng của từng project.
