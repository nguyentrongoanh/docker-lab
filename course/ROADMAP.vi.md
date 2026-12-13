# Roadmap — Từ "biết Docker" tới "chuyên gia container"

Course docker-lab này cover đến đâu? Còn gì phải học? Đây là **bản đồ thẳng thắn** — không thổi phồng, không giấu lỗ hổng.

## 🎯 3 mức "chuyên gia"

| Mức | Role tương ứng | Bạn làm được gì | Cần học gì ngoài docker-lab |
|---|---|---|---|
| **Operator** | QA/SDET senior, Dev dùng Docker thành thạo | Dockerize app, debug container, dựng test env, viết CI đơn giản | ✅ docker-lab Phase 1 + Phase 2 |
| **Engineer** | DevOps Engineer, Platform junior | Deploy multi-service lên cluster, scale, HA, CI/CD production | ✅ + Kubernetes + 1 cloud |
| **Architect** | Platform/SRE senior, Principal | Thiết kế platform, chuẩn hoá cho team, cost + security + perf | ✅ + Service mesh, eBPF, GitOps, policy, chaos eng |

docker-lab cover **~90% mức Operator** (sau Phase 2) + **phần container-related của mức Engineer**. Mức Architect cần nhiều năm làm thật, không khoá học nào thay được.

## 📦 docker-lab chia 2 Phase

### Phase 1 — Docker cho QA/Dev (module 00-12)

Đã viết. Nền tảng. Bạn ra đi làm với "biết Docker" cho vai trò QA/SDET.

| Module | Gì |
|:---:|---|
| 00-01 | Setup, Docker là gì |
| 02-04 | Container, Dockerfile, Compose |
| 05-07 | Volume, network, Voting App tour |
| 08-09 | Troubleshooting, QA FastAPI stack |
| 10-11 | Playwright + ephemeral env, CI pipeline |
| 12 | Capstone phá-rồi-sửa + playbook |

**Hoàn thành Phase 1 = tự tin vai trò QA/SDET có Docker làm tool.**

### Phase 2 — Docker production-grade (module 13-22)

Đã viết. Nâng từ "dùng Docker ở dev" tới "hiểu Docker trong production".

| Module | Gì |
|:---:|---|
| 13 | Image optimization (distroless, scratch, multi-stage advanced, dive) |
| 14 | BuildKit & buildx (cache mount, secret mount, multi-arch) |
| 15 | Image security (Trivy, SBOM, cosign, SLSA, CVE scanning) |
| 16 | Resource management (CPU/mem limit, OOM debug, cgroups) |
| 17 | Rootless Docker & user namespace |
| 18 | Networking advanced (bridge/host/overlay/macvlan, iptables, DNS deep) |
| 19 | Storage & volume driver (tmpfs, SELinux, NFS, DB backup patterns) |
| 20 | Logging & observability (12-factor, Loki, Prometheus teaser) |
| 21 | Debug prod container (distroless, netshoot, nsenter, tcpdump) |
| 22 | CI/CD production-grade (OIDC, cache, signing, blue/green, canary) |

**Hoàn thành Phase 2 = Docker expert level.** Bạn trả lời được 80% câu phỏng vấn Docker ở senior QA / SDET / DevOps junior role.

## 🚀 Sau docker-lab — học tiếp gì?

### k8s-lab (sister repo, 14 module)

**→ https://github.com/nguyentrongoanh/k8s-lab**

Cùng format `.vi.md`, cùng style analogy + chaos lab. Dạy Kubernetes từ zero (giả định đã xong docker-lab Phase 1).

| Phase | Nội dung | Thời gian |
|:---:|---|---|
| 1 | Pod, Deployment, Service, Ingress, ConfigMap/Secret, Volume, Probe, Debug | ~2 tháng |
| 2 | Helm, RBAC, HPA, Job/CronJob | ~1 tháng |

Sau k8s-lab: bạn deploy app lên cluster thật, scale, update zero-downtime, debug được Pod. **Sẵn sàng thi CKAD** nếu muốn chứng chỉ.

### Platform & DevOps (repo tương lai, hoặc tự học)

Khi đã vững Docker + K8s, bước lên Platform Engineering. Chưa viết repo riêng, dùng resource external:

| Chủ đề | Resource đề xuất |
|---|---|
| **IaC** (Terraform/Pulumi) | [HashiCorp Learn](https://developer.hashicorp.com/terraform/tutorials) |
| **GitOps** (ArgoCD/Flux) | [ArgoCD docs](https://argo-cd.readthedocs.io/) + [OpenGitOps](https://opengitops.dev/) |
| **Service Mesh** (Istio/Linkerd) | [Istio docs](https://istio.io/latest/docs/) — chọn 1 service mesh, không học cả 2 |
| **Observability** (Prometheus + Grafana + Loki + OTel) | [Grafana Labs tutorials](https://grafana.com/tutorials/) |
| **Cloud** (AWS/GCP/Azure) | Chọn 1 cloud chính. AWS phổ biến nhất ở VN; EKS tutorial của AWS |
| **Security** (Falco, OPA, Kyverno) | [Falco docs](https://falco.org/docs/) + [OPA Gatekeeper](https://open-policy-agent.github.io/gatekeeper/) |

~6-9 tháng vừa học vừa áp dụng. **Cần có project thật** — học lý thuyết sẽ quên trong vài tháng.

### Specialization (sau khi đã Engineer level)

Chọn **1** hướng sâu, không ôm cả 5:

| Hướng | Core topic | Role cuối |
|---|---|---|
| **Security** | eBPF/Falco/Tracee, OPA/Kyverno, SLSA, supply chain, zero-trust | Container Security Engineer |
| **SRE** | Chaos engineering, SLO/SLI, incident mgmt, capacity planning | Senior SRE |
| **Platform** | Backstage, internal dev platform, golden paths, developer productivity | Platform Engineer |
| **Networking** | Cilium advanced, Istio multi-cluster, WAN overlay | Network Engineer |
| **Build systems** | Bazel + remote cache, Nix, hermetic builds, monorepo | Build Engineer |

## 📅 Roadmap có thời gian thật

Giả sử bạn học 10-15h/tuần (part-time bên công việc QA):

```
Tháng 0-1    docker-lab Phase 1  (biết Docker làm việc được)
Tháng 2-4    docker-lab Phase 2  (Docker expert)
Tháng 5-7    k8s-lab Phase 1     (biết K8s deploy được)
Tháng 8-9    k8s-lab Phase 2 + CKAD prep (nếu muốn cert)
Tháng 10-15  Platform & DevOps (Terraform + GitOps + Cloud)
Tháng 16-24  Specialization — chọn 1 hướng sâu
```

**Tổng ~2 năm** để từ QA biết Docker → Platform Engineer senior. Nếu full-time: cắt một nửa.

Hoặc nếu chỉ muốn dừng ở "Docker expert" (vai trò QA/SDET senior): hết Phase 2. **3-4 tháng là xong.**

## 🚦 Đo tiến độ

Sau mỗi giai đoạn, bạn nên **tự interview chính mình**. Câu hỏi mẫu:

### Sau docker-lab Phase 1
- Khác biệt image vs container? Lớp writable là gì?
- Khi nào dùng named volume vs bind mount?
- Tại sao `localhost` trong container không gọi được Mac?
- Container running != ready. Làm sao phân biệt?

**Pass hết = Phase 1 OK.**

### Sau docker-lab Phase 2
- Image 2GB, giảm xuống dưới 100MB bằng cách nào? Chỉ ra 5 kỹ thuật.
- `--privileged` làm gì? Tại sao prod không nên dùng?
- Container OOM-kill, exit code 137 — debug thế nào? Dmesg có gì?
- Mac M1 build image → chạy trên AWS ECS x86 báo "exec format error". Fix?
- Secret trong Dockerfile vs runtime env — khác nhau an toàn chỗ nào?
- BuildKit cache mount vs `--cache-from` registry — khi nào dùng cái gì?
- Trivy scan thấy CVE CRITICAL, bạn phải làm gì trước khi deploy?

**Pass 5/7 trở lên = Phase 2 OK.**

### Sau k8s-lab
- Rolling update khác blue/green khác canary — khi nào dùng cái nào?
- Pod stuck `Pending` 5 phút. Debug tuần tự thế nào?
- ClusterIP vs NodePort vs LoadBalancer vs Ingress — khi nào dùng cái gì?
- Liveness vs readiness probe — chuyện gì xảy ra nếu đổi chỗ?
- ConfigMap vs Secret — khác nhau thực tế thế nào?

### Sau Platform & DevOps
- Terraform state bị corrupt. Recovery?
- GitOps vs push-based CD — trade-off?
- Service mesh — khi nào thực sự cần, khi nào over-engineer?
- Prometheus cardinality explosion — debug và prevent?

## 🎓 Chứng chỉ nếu muốn

Không bắt buộc, nhưng thị trường Việt Nam hiện tại:

| Cert | Cho ai | Khó | Giá | ROI |
|---|---|---|---|---|
| **CKAD** (Certified Kubernetes Application Developer) | Dev dùng K8s, SDET | Trung | $395 | ⭐⭐⭐⭐ — recognized global |
| **CKA** (Certified Kubernetes Administrator) | DevOps/Platform | Khó | $395 | ⭐⭐⭐⭐⭐ — DevOps level up |
| **AWS Solutions Architect Associate** | Cloud generalist | Trung | $150 | ⭐⭐⭐⭐ — AWS phổ biến VN |
| **HashiCorp Terraform Associate** | IaC practitioner | Dễ-Trung | $70.50 | ⭐⭐⭐ — nice to have |
| **Docker Certified Associate** | — | — | — | ⭐ — gần như không ai ở VN hỏi |

**Chiến lược**: học docker-lab + k8s-lab + CKAD → thi CKAD → tự tin phỏng vấn SDET/Platform junior ở công ty mid-up.

## 🛑 Red flags — dấu hiệu bạn đang học sai hướng

- **Học 10 công nghệ mỗi tuần, không áp dụng cái nào** → quên hết trong 2 tháng. Chọn 1-2 thứ, làm project thật.
- **Theo tutorial mù, không hiểu tại sao làm vậy** → chép code không = kiến thức. Dừng lại, đọc docs.
- **Chỉ xem video, không tự gõ lệnh** → kiến thức không lưu. Gõ ít nhất 1 lệnh cho mỗi khái niệm.
- **Né lab chaos vì "lỡ phá cái gì"** → không bao giờ debug được trong công việc thật.
- **Dành 6 tháng cho 1 cert mà chưa deploy 1 app lên cluster thật** → cert thi xong rồi cũng quên.

## 💡 Lời khuyên cuối

**Học kỹ năng ≠ đọc docs**. Kỹ năng được xây bằng cách:
1. Đọc concept (1 lần, không cần nhớ hết)
2. Gõ lab tay (2-3 lần, bắt đầu nhớ)
3. **Phá lab rồi tự fix** (ấn tượng sâu, không quên)
4. Giải thích cho người khác nghe (để biết lỗ hổng của mình)
5. Áp dụng vào project thật (lưu kiến thức dài hạn)

Bước 4-5 quan trọng nhất. Course này không thay được. Hãy tìm project thật — ở Supermomos, open source, hoặc tự làm — để áp dụng mỗi phase bạn học.

---

**Trở về:** [README](README.vi.md)
