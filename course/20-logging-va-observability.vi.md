# 20. Logging và Observability

**Mục tiêu:** Sau module này, bạn **không còn** dùng `docker logs` tay để debug prod. Bạn hiểu **3 trụ cột observability** (logs, metrics, traces), biết **structured logging**, biết config **log driver** + **log rotation**, và dựng được stack **Loki + Grafana + cAdvisor** gom log tập trung + dashboard metrics. Bạn cũng biết **alert nào nên dựng** và cái gì là **alert fatigue** cần tránh.

Trước đây lab của bạn 3-5 container trên máy local, `docker compose logs` còn đọc nổi. Prod có **50-500 container** chạy 24/7, log vài GB/ngày, container chết là log biến mất. **Không thể** quản lý tay được nữa — phải có hạ tầng.

## 🤔 Các từ cần biết trước

| Từ | Nghĩa (plain language) |
| --- | --- |
| **Observability** | "Khả năng quan sát" — mức độ bạn **biết** hệ thống đang làm gì **chỉ bằng dữ liệu nó phát ra**, không cần đoán. |
| **3 pillars** (3 trụ cột) | **Logs** (sự kiện văn bản), **Metrics** (số đo theo thời gian), **Traces** (đường đi của 1 request qua nhiều service). |
| **Structured logging** | Log ở dạng JSON có field cố định (`timestamp`, `level`, `service`, `trace_id`), thay vì dòng text tự do. Máy đọc được, grep hiệu quả. |
| **Log aggregator** | Hệ thống **gom** log từ nhiều nguồn về một chỗ để tra cứu. Ví dụ: Loki, Elasticsearch, Splunk. |
| **Log driver** | Thành phần của Docker Engine quyết định **log container đi đâu**: file, syslog, cloud service. |
| **Log rotation** | Khi file log quá to, **cắt** thành nhiều file nhỏ, xoá file cũ. Tránh đầy ổ đĩa. |
| **12-factor** | Bộ 12 nguyên tắc viết app cloud-native. Factor 11 nói: log = stream, app in ra stdout/stderr, không tự ghi file. |
| **Cardinality** | Số lượng **giá trị khác nhau** của một field. `user_id` cao cardinality (triệu user), `log_level` thấp cardinality (5 giá trị). Cao quá → nổ storage của hệ thống metrics/log. |
| **Prometheus** | Hệ metrics phổ biến nhất. Scrape HTTP endpoint `/metrics` mỗi X giây, lưu time-series DB. |
| **cAdvisor** | Container Advisor — Google, chạy 1 container, thu metrics (CPU, RAM, I/O, network) của **tất cả container khác** trên host. |
| **Loki** | Log aggregator của Grafana Labs. Chỉ index **metadata** (labels), không index content → **nhẹ, rẻ** so với Elasticsearch. |
| **Grafana** | UI để xem metrics + logs từ nhiều nguồn (Loki, Prometheus, ...). Dashboard + alert. |
| **OpenTelemetry** (OTel) | Chuẩn **mở, vendor-neutral** để app phát logs/metrics/traces. Không khoá nhà cung cấp. |
| **SLO / SLI** | **S**ervice **L**evel **O**bjective — mục tiêu "99.9% request < 200ms". **I**ndicator — metric đo cái đó. |
| **Alert fatigue** | "Chai lì cảnh báo" — bạn alert quá nhiều → đội ngũ bỏ qua hết → alert quan trọng cũng bị bỏ qua. |

## 📖 Analogy — Nhật ký cá nhân vs Camera an ninh của toà nhà

> [!IMPORTANT]
> **`docker logs <container>`** = **đọc lại nhật ký của 1 người trong 1 ngày**.
> - Chỉ thấy **1 góc nhìn**.
> - Nếu người đó bị **tai nạn** (container die), sổ nhật ký **cháy theo** nếu không ai photocopy ra ngoài.
> - Không có timestamp đồng bộ với người khác → không biết "lúc A ngã, B đang làm gì".
>
> **Observability stack** (Loki + Grafana + Prometheus + cAdvisor) = **hệ thống an ninh toà nhà**:
> - **Camera** (logs) ghi mọi hành động, tự động **upload đám mây** — toà nhà cháy không mất.
> - **Cảm biến nhiệt độ, chuyển động, cửa** (metrics) phát số đo liên tục về trung tâm.
> - **Thẻ từ** (traces) ghi lại 1 khách đi qua **những cửa nào theo thứ tự gì**.
> - **Phòng điều khiển** (Grafana) có bảng điều khiển 24 màn hình, alert khi bất thường.
>
> Khi có sự cố, bạn **không chạy đến hỏi từng người**. Bạn vào phòng điều khiển, search theo thời gian + vị trí, dựng lại câu chuyện trong vài phút.

Chuyển sang mindset "phòng điều khiển" là **bước ngoặt** từ dev sang SRE/DevOps mindset.

## 🚫 Vấn đề #1 — `docker logs` không scale

**🎬 Scenario — "Prod có 40 container, user báo 'app chậm'"**

**WHO:** Bạn là QA on-call. **WHAT:** User báo "app chậm 2 tiếng rồi". **WHEN:** 10h sáng thứ Tư.

Bạn SSH vào server prod:

```bash
docker ps | wc -l
# 41

docker ps --format "{{.Names}}"
# backend-api-1, backend-api-2, backend-api-3, worker-1, worker-2, ...
# ... 40 dòng
```

Bạn muốn tìm error. Thử:

```bash
docker logs backend-api-1 --since 2h | grep ERROR
# (chạy 30 giây, in ra 1000 dòng)

docker logs backend-api-2 --since 2h | grep ERROR
# (chạy 30 giây, in ra 800 dòng)
```

40 container × 30 giây/container = **20 phút** chỉ để `logs | grep`. Mà bạn vẫn không biết **container nào bị trước**, **thời gian chính xác**, **có phải cùng user không**.

Chưa hết — có container đã **restart 3 lần**, log cũ **mất rồi** (mỗi restart Docker ghi file log mới, giữ hạn chế).

> [!CAUTION]
> `docker logs` tốt cho **1 container, 1 máy, debug nhanh**. Prod nhiều container nhiều máy → bạn cần **hạ tầng tập trung**. Không có nó, bạn đang chạy prod bằng niềm tin.

### Vấn đề cụ thể của `docker logs` tại prod

1. **Phân mảnh**: log nằm rải rác ở `/var/lib/docker/containers/<id>/<id>-json.log` của từng host. Có 5 host × 40 container = 200 file.
2. **Mất khi container die**: container bị `docker rm` → file log bị xoá cùng. Volume? Không mặc định.
3. **Không search cross-service**: `grep` chỉ 1 file. Muốn trace 1 request qua 5 service = pain.
4. **Không có timestamp chuẩn**: default log của app in theo giờ local của container (nhiều khi UTC, nhiều khi không) → khó align.
5. **Không giữ history**: muốn xem log 7 ngày trước? Default log rotation xoá rồi.

## 🧾 12-factor logs — in ra stdout/stderr, không ghi file

### Nguyên tắc

> [!IMPORTANT]
> Trong container, **app chỉ cần in log ra `stdout` và `stderr`**. Docker Engine tự thu lại, định tuyến đi đâu là **việc của infra**, không phải app.

**Tại sao?**
- Nếu app ghi `/var/log/myapp.log` **trong container** → container die, log die theo.
- Mount volume ra ngoài → được, nhưng **mỗi app tự quản** → không uniform, log aggregator khó thu.
- Mỗi app code riêng cách xoay log, nén log, upload → **duplicate work**.

Cách đúng: app chỉ `print()` / `logger.info()`. Docker Engine ghi vào `json-file` driver (mặc định) ở `/var/lib/docker/containers/<id>/<id>-json.log`. Agent thu log (Promtail, Fluent Bit, Vector) đọc từ đó → đẩy về Loki/Elasticsearch.

### Ví dụ — app Python đúng vs sai

**Sai** (ghi vào file trong container):
```python
import logging
logging.basicConfig(filename='/var/log/app.log', level=logging.INFO)
logging.info('Order created: %s', order_id)
```

→ File ở trong container → khó thu, mất khi container die.

**Đúng** (in stdout):
```python
import logging, sys
logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format='%(asctime)s %(levelname)s %(message)s')
logging.info('Order created: %s', order_id)
```

→ Log đi thẳng vào Docker log driver → aggregator thu được.

## 🧱 Structured logging — JSON thay vì text tự do

### Text log (khó máy đọc)

```
2026-12-13 10:22:15 INFO Order 1234 created for user alice, total $42.50
2026-12-13 10:22:16 ERROR Payment failed for order 1234: card declined
```

Grep "order 1234" được, nhưng muốn:
- "Đếm số lỗi payment hôm nay" → phải regex, dễ sai.
- "Tất cả order của alice" → regex phức tạp.
- "p95 thời gian xử lý order" → không có field thời gian xử lý.

### JSON log (có structure)

```json
{"ts":"2026-12-13T10:22:15Z","level":"info","event":"order_created","order_id":1234,"user":"alice","total":42.50,"trace_id":"abc123"}
{"ts":"2026-12-13T10:22:16Z","level":"error","event":"payment_failed","order_id":1234,"user":"alice","reason":"card_declined","trace_id":"abc123"}
```

Giờ query Loki/Elasticsearch:
- `{service="orders"} |= "payment_failed" | json | count_over_time(1h)` → đếm lỗi payment 1h.
- `{service="orders"} | json | user="alice"` → tất cả log của alice.
- Join 2 log bằng `trace_id="abc123"` → thấy "order created rồi payment failed" cùng 1 request.

### Field chuẩn nên có

| Field | Ví dụ | Vì sao |
| --- | --- | --- |
| `ts` / `timestamp` | `2026-12-13T10:22:15.123Z` | **UTC ISO-8601**, có ms. Để align cross-service. |
| `level` | `info` / `warn` / `error` | Filter theo severity. |
| `service` | `orders-api` | Ai log. |
| `event` | `order_created` | Loại event. Dễ count, group. |
| `trace_id` | `abc123` | Nối các log cùng 1 request qua nhiều service. |
| `user_id` | `alice` | Context user. |
| `duration_ms` | `142` | Để tính latency p50/p95/p99. |

> [!WARNING]
> **Cardinality**: field `trace_id`, `request_id` có **hàng triệu giá trị khác nhau** mỗi ngày. Nếu bạn dùng chúng làm **label** cho Loki/Prometheus → **nổ storage**. Chúng phải là **nội dung** log (searchable qua full-text), **không phải label**. Label chỉ dùng cho giá trị **thấp cardinality**: `service`, `env`, `level`, `region`.

## 🔌 Log drivers — Docker in log đi đâu

Docker Engine có nhiều **log driver** khác nhau:

| Driver | Mô tả | Khi dùng |
| --- | --- | --- |
| `json-file` | **Mặc định**. Ghi file JSON trên disk của host. | Dev, test, hoặc khi dùng agent (Promtail, Fluent Bit) đọc file. |
| `journald` | Gửi vào **systemd-journald** của host. | Linux host có systemd, muốn tận dụng `journalctl`. |
| `syslog` | Gửi tới **syslog** server. | Legacy infrastructure có syslog central. |
| `fluentd` | Gửi trực tiếp tới **Fluentd**. | Stack EFK, không cần agent trung gian. |
| `gelf` | Graylog Extended Log Format. | Dùng Graylog. |
| `awslogs` | **CloudWatch Logs** của AWS. | Chạy trên ECS/EC2 AWS. |
| `splunk` | Splunk HTTP Event Collector. | Enterprise có Splunk. |
| `none` | **Không log**. Discard. | Rất ít dùng. Trừ khi container cực noisy và bạn không care. |

Xem driver hiện tại:

```bash
docker info --format '{{.LoggingDriver}}'
# json-file
```

### Config trong Compose — log rotation

Mặc định `json-file` **không rotate** → file to dần đến khi đầy disk → sập host.

```yaml
services:
  backend:
    image: my-backend
    logging:
      driver: json-file
      options:
        max-size: "10m"      # mỗi file tối đa 10MB
        max-file: "3"        # giữ 3 file (tổng 30MB), file cũ bị xoá
        compress: "true"     # gzip file cũ, giảm dung lượng ~90%
```

**Giải thích:**
- `driver: json-file` = chọn log driver.
- `options.max-size: "10m"` = mỗi file log chứa tối đa 10MB. Khi đầy, Docker tự tạo file mới.
- `options.max-file: "3"` = giữ 3 file (file hiện tại + 2 file rotated). File cũ nhất bị xoá khi tạo file thứ 4.
- `options.compress: "true"` = nén file rotated bằng gzip. Tiết kiệm **90%** dung lượng.

> [!TIP]
> Không có log rotation = **bomb hẹn giờ**. Lab chaos dưới sẽ cho bạn thấy container buggy log 10000 dòng/giây đầy disk 10GB trong vài phút.

### Config global cho Docker daemon

Nếu muốn **mọi container trên host** có cùng setting, config daemon `/etc/docker/daemon.json`:

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3",
    "compress": "true"
  }
}
```

Restart Docker: `sudo systemctl restart docker`.

## 🏛 Centralized logging stack — 3 lựa chọn

### 1. ELK (Elasticsearch + Logstash + Kibana)

**Classic**, từ 2010s:
- **Elasticsearch**: lưu + index full-text log.
- **Logstash**: pipeline xử lý log (parse, enrich, filter).
- **Kibana**: UI search + dashboard.

**Ưu**: full-text search cực mạnh, mature ecosystem.
**Nhược**: **heavy** — Elasticsearch ăn RAM như hũ nút (8-16GB+), vận hành phức tạp, cost cao.

### 2. EFK (Elasticsearch + Fluentd + Kibana)

Giống ELK nhưng **Fluentd thay Logstash** — nhẹ hơn, tốt cho container.

### 3. Loki + Grafana + Promtail ⭐ (modern)

Grafana Labs làm, 2019+:
- **Loki**: log store, chỉ index **labels** (service, env, level) — không index content → **rẻ 10x** so với Elasticsearch.
- **Promtail** (hoặc Vector, Fluent Bit): agent đọc file log, đẩy lên Loki.
- **Grafana**: UI query + dashboard (dùng chung cho Loki, Prometheus).

**Ưu**: nhẹ, rẻ, tích hợp sẵn với Prometheus metrics trong cùng Grafana UI.
**Nhược**: full-text search chậm hơn Elasticsearch (vì không index content). Phải query theo label trước, rồi grep content.

**Khuyến nghị cho team nhỏ-vừa**: **Loki**. Course này dùng Loki.

### Vector — collector hiện đại

**Vector** (Datadog, Rust) = alternative cho Fluentd/Promtail. Cực nhanh, config dễ, output đi nhiều đích cùng lúc. Nếu team bạn pick agent mới, cân nhắc Vector.

## 📊 3 trụ cột observability — Logs vs Metrics vs Traces

```mermaid
flowchart LR
    App[App code] --> L[Logs<br/>events text/json<br/>Loki/ES]
    App --> M[Metrics<br/>numeric time-series<br/>Prometheus]
    App --> T[Traces<br/>request path<br/>Jaeger/Tempo]

    L --> G[Grafana<br/>unified UI]
    M --> G
    T --> G

    style App fill:#e2e3e5,stroke:#383d41,color:#000
    style L fill:#d1ecf1,stroke:#0c5460,color:#000
    style M fill:#d4edda,stroke:#155724,color:#000
    style T fill:#fff3cd,stroke:#856404,color:#000
    style G fill:#f8d7da,stroke:#721c24,color:#000
```

| Trụ cột | Trả lời câu hỏi | Ví dụ |
| --- | --- | --- |
| **Logs** | **Chuyện gì** đã xảy ra? Khi nào? | "10:22:15 order 1234 failed, reason card_declined" |
| **Metrics** | **Bao nhiêu**? Theo thời gian? | "request_rate=142/s, error_rate=0.5%, cpu=78%" |
| **Traces** | **Tại sao chậm**? Request đi qua đâu? | "req #abc: api 10ms → db 450ms → cache 2ms. DB là bottleneck." |

**Trong thực tế** bạn dùng cả 3:
1. **Alert** firing (từ metrics): "error rate > 1%".
2. Xem **metrics dashboard**: thấy spike 10:22.
3. Xem **traces** quanh 10:22: thấy 80% request chậm ở `payment-service`.
4. Xem **logs** `payment-service` 10:22: thấy "card_declined" nhiều.
5. → Nhà cung cấp payment đang có vấn đề.

## 📏 cAdvisor — metrics cho container

cAdvisor (Google) là 1 container thu metrics của tất cả container khác trên cùng host: CPU %, memory, network I/O, disk I/O, filesystem usage.

Chạy trong Compose:

```yaml
services:
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:v0.52.0
    container_name: cadvisor
    ports:
      - "8080:8080"
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
      - /dev/disk/:/dev/disk:ro
    devices:
      - /dev/kmsg
    privileged: true
```

**Giải thích mount:**
- `/:/rootfs:ro` = mount root filesystem host **read-only** để cAdvisor đọc `/proc`, `/sys`.
- `/var/run:/var/run:ro` = socket Docker.
- `/sys:/sys:ro` = kernel stats.
- `/var/lib/docker:/var/lib/docker:ro` = metadata container.
- `/dev/disk:/dev/disk:ro` = disk stats.
- `privileged: true` = cần để đọc kernel stats (không thích an ninh, nhưng cAdvisor cần).

Mở `http://localhost:8080` → UI của cAdvisor. Mở `http://localhost:8080/metrics` → text Prometheus-format, cho Prometheus scrape.

## 📈 Prometheus — scrape metrics

**Prometheus** là time-series DB + scraper. Cấu hình `prometheus.yml`:

```yaml
global:
  scrape_interval: 15s          # thu metrics mỗi 15 giây

scrape_configs:
  - job_name: 'cadvisor'
    static_configs:
      - targets: ['cadvisor:8080']

  - job_name: 'backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: /metrics        # endpoint app phát metrics
```

**Giải thích:**
- `scrape_interval: 15s` = Prometheus pull metrics mỗi 15s. Quá ngắn → tốn CPU; quá dài → bỏ sót spike.
- `targets: ['cadvisor:8080']` = Prometheus sẽ GET `http://cadvisor:8080/metrics` mỗi 15s.
- `metrics_path: /metrics` = path default. Nếu app expose ở `/stats`, đổi.

App của bạn phát metrics qua **prometheus_client** library (Python/Go/Java đều có). Chi tiết Prometheus sâu hơn sẽ ở **k8s-lab**.

## 🔗 OpenTelemetry — chuẩn mở

**OpenTelemetry (OTel)** là chuẩn CNCF cho phát telemetry (logs, metrics, traces) — **vendor-neutral**.

Thay vì app dùng SDK riêng của Datadog / NewRelic / Splunk (khoá nhà cung cấp), bạn:
1. App dùng **OpenTelemetry SDK** (có cho mọi ngôn ngữ).
2. Export qua **OTLP protocol** (chuẩn mở).
3. **OTel Collector** nhận, định tuyến đi đâu tuỳ bạn: Prometheus, Loki, Tempo, Jaeger, hoặc commercial SaaS.

**Lợi ích**: đổi nhà cung cấp observability → chỉ đổi config Collector, **không sửa app code**. Rất quan trọng cho production dài hạn.

Lab trong module này **chưa dùng OTel** (giữ đơn giản) nhưng bạn nên biết tên và vì sao dùng.

## 🚨 Alerting — ít mà đúng

### Nguyên tắc vàng

> [!IMPORTANT]
> **Alert phải actionable** — người nhận phải **làm gì đó** ngay. Alert chỉ để "thông báo" = spam.
>
> **Alert fatigue** = đội nhận alert mỗi 5 phút → chai lì → bỏ qua tất → alert thật cũng bỏ qua → outage.

### Alert nên có (SRE Google — Golden Signals)

| Signal | Alert khi | Vì sao quan trọng |
| --- | --- | --- |
| **Latency** | p95 > 500ms trong 5 phút | User **cảm nhận** chậm. |
| **Traffic** | Request rate drop > 50% so với baseline | App có thể đã chết hoặc load balancer sai. |
| **Errors** | Error rate > 1% trong 5 phút | User **thấy lỗi**. |
| **Saturation** | CPU > 80% hoặc memory > 90% trong 10 phút | Sắp OOM hoặc throttle. |

Plus:
- **OOMKilled** count > 0 → container bị kernel giết vì hết RAM.
- **Restart loop** → container restart > 3 lần/5 phút.
- **Disk > 85%** → sắp đầy, log rotation fail, DB fail.

### Alert KHÔNG nên có (noise)

- "CPU > 50%" → bình thường, app đang làm việc.
- "HTTP 404 > 10/phút" → bot quét, không phải lỗi.
- "Container restarted" (1 lần) → có thể là deploy.
- Mỗi error log → log level = ERROR có thể là retry, chưa phải lỗi final.

### Alert channel

- **Pager** (PagerDuty, Opsgenie) — chỉ cho **critical, actionable now**.
- **Slack/Email** — cho warning, review sau.
- **Dashboard** — cho trending, không cần ping ai.

## 🧪 Lab chaos — "Prod chật chội, log bùng nổ, disk sắp đầy"

**Bối cảnh:** Bạn vừa deploy FastAPI stack lên server QA dùng chung với team. Chưa config logging. Chiều thứ Sáu 4h, Slack ping "server báo disk 92%, team nào xả log kiểm tra giúp". Bạn mở terminal.

### Setup

```bash
mkdir -p ~/docker-lab-20 && cd ~/docker-lab-20
```

Tạo `docker-compose.yml`:

```yaml
services:
  backend:
    image: python:3.12-slim
    container_name: backend
    working_dir: /app
    command: |
      sh -c "pip install -q flask &&
             cat > /app/app.py <<'PY'
      import logging, sys, json, time, random
      from flask import Flask, request
      logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                          format='%(message)s')
      app = Flask(__name__)
      @app.route('/')
      def home():
          logging.info(json.dumps({
              'ts': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
              'level': 'info',
              'service': 'backend',
              'event': 'request',
              'path': '/',
              'duration_ms': random.randint(10, 100)
          }))
          return 'OK'
      @app.route('/error')
      def err():
          logging.info(json.dumps({
              'ts': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
              'level': 'error',
              'service': 'backend',
              'event': 'request',
              'path': '/error',
              'status': 500,
              'reason': 'synthetic'
          }))
          return 'ERR', 500
      app.run(host='0.0.0.0', port=8000)
      PY
             python app.py"
    ports:
      - "8000:8000"
```

Khởi động:

```bash
docker compose up -d
curl http://localhost:8000
# OK
curl http://localhost:8000/error
# ERR
```

### Act 1 — "Mất log sau khi down"

Bạn tạo vài request, rồi:

```bash
for i in {1..50}; do curl -s http://localhost:8000 > /dev/null; done
for i in {1..10}; do curl -s http://localhost:8000/error > /dev/null; done

docker compose logs backend | tail -20
# thấy 60 JSON log dòng
```

Giờ accidentally bạn (hoặc colleague) chạy:

```bash
docker compose down -v
```

```bash
docker compose logs backend
# no such service: backend
```

**Log biến mất hoàn toàn.** Không có way lấy lại — container xoá rồi.

**Bài học**: log trong Docker default = **ephemeral theo container**. Prod phải **ship log ra ngoài** trước khi container die.

### Act 2 — "Thêm Loki + Grafana + Promtail"

Dừng stack, viết lại `docker-compose.yml`:

```yaml
services:
  backend:
    image: python:3.12-slim
    container_name: backend
    working_dir: /app
    command: |
      sh -c "pip install -q flask &&
             cat > /app/app.py <<'PY'
      import logging, sys, json, time, random
      from flask import Flask
      logging.basicConfig(stream=sys.stdout, level=logging.INFO, format='%(message)s')
      app = Flask(__name__)
      @app.route('/')
      def home():
          logging.info(json.dumps({'ts': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
                                   'level':'info','service':'backend','event':'request',
                                   'path':'/','status':200,'duration_ms':random.randint(10,100)}))
          return 'OK'
      @app.route('/error')
      def err():
          logging.info(json.dumps({'ts': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
                                   'level':'error','service':'backend','event':'request',
                                   'path':'/error','status':500,'reason':'synthetic'}))
          return 'ERR', 500
      app.run(host='0.0.0.0', port=8000)
      PY
             python app.py"
    ports:
      - "8000:8000"
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
        compress: "true"
        tag: "{{.Name}}"

  loki:
    image: grafana/loki:3.4.1
    container_name: loki
    ports:
      - "3100:3100"
    command: -config.file=/etc/loki/local-config.yaml

  promtail:
    image: grafana/promtail:3.4.1
    container_name: promtail
    volumes:
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./promtail-config.yml:/etc/promtail/config.yml:ro
    command: -config.file=/etc/promtail/config.yml
    depends_on:
      - loki

  grafana:
    image: grafana/grafana:11.4.0
    container_name: grafana
    ports:
      - "3000:3000"
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_AUTH_ANONYMOUS_ORG_ROLE: "Admin"
      GF_AUTH_DISABLE_LOGIN_FORM: "true"
    depends_on:
      - loki

  cadvisor:
    image: gcr.io/cadvisor/cadvisor:v0.52.0
    container_name: cadvisor
    ports:
      - "8081:8080"
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    privileged: true
```

Tạo `promtail-config.yml`:

```yaml
server:
  http_listen_port: 9080

positions:
  filename: /tmp/positions.yaml

clients:
  - url: http://loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: docker
    docker_sd_configs:
      - host: unix:///var/run/docker.sock
        refresh_interval: 5s
    relabel_configs:
      - source_labels: ['__meta_docker_container_name']
        target_label: 'container'
      - source_labels: ['__meta_docker_container_log_stream']
        target_label: 'logstream'
```

**Giải thích promtail-config:**
- `clients.url` = Promtail đẩy log đến đâu (Loki endpoint `/loki/api/v1/push`).
- `docker_sd_configs` = service discovery qua Docker socket — Promtail tự thấy container mới.
- `relabel_configs` = chuyển metadata Docker → label Loki. `container` label sẽ dùng để filter.

Khởi động:

```bash
docker compose up -d
docker compose ps
# backend, loki, promtail, grafana, cadvisor đều Up
```

### Act 3 — "Query log trong Grafana"

Tạo traffic:

```bash
for i in {1..200}; do curl -s http://localhost:8000 > /dev/null; done
for i in {1..50}; do curl -s http://localhost:8000/error > /dev/null; done
```

Mở Grafana: `http://localhost:3000`.

Thêm data source Loki:
1. Menu trái → **Connections** → **Data sources** → **Add data source** → **Loki**.
2. URL: `http://loki:3100`.
3. Save & test → "Data source is working".

Vào **Explore** (icon compass trái):
1. Data source: **Loki**.
2. Label browser: `container` = `backend`.
3. Run query.

Thấy log JSON hiện ra. Thêm filter:

```logql
{container="backend"} | json | level="error"
```

**Giải thích:**
- `{container="backend"}` = chỉ log container backend.
- `| json` = parse log là JSON, auto-extract field.
- `| level="error"` = filter field `level` = error.

Thấy 50 dòng error. Perfect.

Thử count theo thời gian:

```logql
sum(count_over_time({container="backend"} | json | level="error" [1m]))
```

### Act 4 — "Dashboard top error code"

Tạo panel đơn giản:
1. **Dashboards** → **New** → **Add visualization** → Data source: **Loki**.
2. Query: `sum by (status) (count_over_time({container="backend"} | json [5m]))`.
3. Visualization: **Pie chart** hoặc **Bar chart**.
4. Save dashboard "Backend Overview".

Giờ bạn có **dashboard tồn tại qua restart** — không giống `docker logs` dùng xong là mất.

### Act 5 — "Container buggy, log 10000 dòng/giây, disk đầy"

Mô phỏng app buggy. Thêm service mới vào `docker-compose.yml`:

```yaml
  buggy:
    image: alpine:3.21
    container_name: buggy
    command: sh -c "while true; do echo 'buggy spam'; done"
    # KHÔNG CÓ logging config — dùng default (no rotation)
```

Chạy:

```bash
docker compose up -d buggy
```

Đợi 30 giây. Check size:

```bash
docker inspect buggy --format='{{.LogPath}}'
# /var/lib/docker/containers/<id>/<id>-json.log

sudo ls -lh $(docker inspect buggy --format='{{.LogPath}}')
# -rw-r----- 1 root root 450M 2026-12-13 14:30 ...-json.log
# !!! 450MB trong 30 giây
```

Cứ để chạy 5 phút nữa = **5GB**. Disk sập.

### Act 6 — "Cứu hoả: set log rotation"

Dừng ngay:

```bash
docker compose stop buggy
docker compose rm -f buggy
```

Sửa `docker-compose.yml`, thêm logging cho `buggy`:

```yaml
  buggy:
    image: alpine:3.21
    container_name: buggy
    command: sh -c "while true; do echo 'buggy spam'; done"
    logging:
      driver: json-file
      options:
        max-size: "5m"       # max 5MB/file
        max-file: "2"        # max 2 file = 10MB total
        compress: "true"
```

Chạy lại, đợi 1 phút, check:

```bash
docker compose up -d buggy
sleep 60
sudo ls -lh $(docker inspect buggy --format='{{.LogPath}}')*
# -rw-r--r-- ... 5.0M ...-json.log
# -rw-r--r-- ... 1.2M ...-json.log.1.gz
```

Total **~6MB** thay vì GB. Rotation hoạt động. Dừng và xoá buggy.

```bash
docker compose stop buggy && docker compose rm -f buggy
```

> [!WARNING]
> **Lesson**: mỗi service prod **phải có** `logging` config với `max-size` + `max-file`. Default = không rotation = disk bomb. Set 1 lần trong template Compose, không bao giờ quên.

### Act 7 — "Tìm service chậm bằng cAdvisor"

Mở `http://localhost:8081` → cAdvisor UI. Click **Docker Containers** → chọn `backend` → scroll xuống **Isolation** / **Usage** → thấy biểu đồ CPU, memory theo thời gian.

Gắn vào Grafana:
1. Grafana → Data sources → Add Prometheus (nếu có); hoặc tạm thời xem cAdvisor UI riêng.
2. (Production) chạy Prometheus scrape cAdvisor endpoint `http://cadvisor:8080/metrics`.

Trong bài tập này, mở cAdvisor UI đủ để thấy container nào ăn CPU/RAM nhiều.

**🎬 Scenario mini**: khi 1 request chậm, bạn:
1. Grafana Loki: `{container="backend"} | json | duration_ms > 500` → thấy request chậm.
2. cAdvisor: xem lúc đó CPU backend 95% → có nghĩa bottleneck ở app, không phải network.
3. Dùng trace (nếu có) để xem call nào trong request chậm nhất.

### Act 8 — "Verify log preserved across restart"

Restart backend:

```bash
docker compose restart backend
# Chạy thêm 100 request
for i in {1..100}; do curl -s http://localhost:8000 > /dev/null; done
```

Vào Grafana Explore → query:

```logql
{container="backend"} | json
```

Thấy **cả log trước restart lẫn log sau restart**. Loki lưu persistent.

Giờ `docker compose down` (KHÔNG `-v`):

```bash
docker compose down
docker compose up -d
```

Query lại Loki → **log vẫn còn**. Container mới, log cũ vẫn ở Loki store.

### Act 9 — Cleanup

```bash
docker compose down -v
# xoá hết, bao gồm Loki data
```

### Tóm tắt lab

| Act | Việc | Bài học |
| :---: | --- | --- |
| 1 | `docker compose down -v` → log mất | Default log = ephemeral |
| 2 | Deploy Loki + Grafana + Promtail + cAdvisor | Stack observability tối thiểu |
| 3 | Query Loki trong Grafana | `{label} | json | field=value` |
| 4 | Build dashboard | Dashboard persistent, chia sẻ được |
| 5 | Container spam log → disk đầy | Default **không** rotate |
| 6 | Set `max-size` / `max-file` | Mandatory trong Compose prod |
| 7 | cAdvisor xem CPU/RAM container | Metrics bổ sung cho logs |
| 8 | Restart container, log vẫn ở Loki | Centralized logging = sinh tử |
| 9 | Cleanup | – |

## 🧭 Checklist khi dựng observability cho stack mới

```mermaid
flowchart TD
    Start[Deploy stack mới lên prod] --> L1[Log driver rotation?<br/>max-size + max-file]
    L1 -->|Yes| L2[App log JSON structured?]
    L1 -->|No| Fix1[Thêm logging: trong Compose]
    Fix1 --> L2
    L2 -->|Yes| L3[Promtail ship Loki?]
    L2 -->|No| Fix2[Refactor app log JSON]
    Fix2 --> L3
    L3 -->|Yes| M1[cAdvisor metrics?]
    L3 -->|No| Fix3[Deploy Promtail agent]
    Fix3 --> M1
    M1 -->|Yes| A1[Alert: error rate, latency, saturation?]
    M1 -->|No| Fix4[Deploy cAdvisor]
    Fix4 --> A1
    A1 -->|Yes| Done[✅ Observable]
    A1 -->|No| Fix5[Set up 5 Golden Signal alerts]
    Fix5 --> Done

    style Start fill:#e2e3e5,stroke:#383d41,color:#000
    style L1 fill:#fff3cd,stroke:#856404,color:#000
    style L2 fill:#fff3cd,stroke:#856404,color:#000
    style L3 fill:#fff3cd,stroke:#856404,color:#000
    style M1 fill:#fff3cd,stroke:#856404,color:#000
    style A1 fill:#fff3cd,stroke:#856404,color:#000
    style Fix1 fill:#f8d7da,stroke:#721c24,color:#000
    style Fix2 fill:#f8d7da,stroke:#721c24,color:#000
    style Fix3 fill:#f8d7da,stroke:#721c24,color:#000
    style Fix4 fill:#f8d7da,stroke:#721c24,color:#000
    style Fix5 fill:#f8d7da,stroke:#721c24,color:#000
    style Done fill:#d4edda,stroke:#155724,color:#000
```

## ✅ Check — bạn đã sẵn sàng?

- [ ] Giải thích được vì sao `docker logs` không đủ cho prod (phân mảnh, mất khi die, không search cross).
- [ ] Phân biệt 3 trụ cột observability và mỗi cái trả lời câu hỏi gì.
- [ ] Biết 12-factor log — app in stdout/stderr, không ghi file trong container.
- [ ] Giải thích structured logging (JSON) + cardinality (vì sao `trace_id` không làm label).
- [ ] Config được `logging:` trong Compose với `max-size`, `max-file`, `compress`.
- [ ] Biết 3 log stack: ELK, EFK, Loki+Grafana — ưu nhược và khi nào dùng.
- [ ] Deploy được Loki + Promtail + Grafana + cAdvisor bằng Compose.
- [ ] Viết được query LogQL cơ bản (`{label} | json | field="x"`).
- [ ] Nêu được 4 Golden Signals của SRE: Latency, Traffic, Errors, Saturation.
- [ ] Biết alert fatigue là gì, alert nào nên tránh.

## 📚 Đọc thêm

- [12-factor app — Logs](https://12factor.net/logs) — tuyên ngôn gốc.
- [Grafana Loki docs](https://grafana.com/docs/loki/latest/) — reference chính.
- [LogQL — query language](https://grafana.com/docs/loki/latest/query/) — syntax chi tiết.
- [cAdvisor](https://github.com/google/cadvisor) — repo + docs.
- [Google SRE Book — Chapter 6: Monitoring](https://sre.google/sre-book/monitoring-distributed-systems/) — Golden Signals, SLO.
- [OpenTelemetry docs](https://opentelemetry.io/docs/) — chuẩn mở.
- Xem lại [Module 08 — Troubleshooting](08-troubleshooting.vi.md) cho mindset chẩn đoán.

---

**Tiếp theo:** [Module 21 — Debug prod container](21-debug-prod-container.vi.md)
