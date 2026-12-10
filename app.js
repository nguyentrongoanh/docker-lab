const lessons=[
{d:1,w:1,t:'OrbStack & Docker context',s:'Xác nhận CLI đang nói chuyện với OrbStack.',cmd:'docker context ls\ndocker info',out:'Chỉ ra context hiện tại và nơi Docker Engine đang chạy.',task:'Mở OrbStack, chạy 4 lệnh kiểm tra và lưu output vào ghi chú.'},
{d:2,w:1,t:'Image khác container thế nào?',s:'Tách bản thiết kế bất biến khỏi process đang chạy.',cmd:'docker pull nginx:alpine\ndocker image inspect nginx:alpine',out:'Giải thích image layer và writable layer bằng lời của bạn.',task:'Pull nginx:alpine, inspect và tìm architecture, OS, entrypoint.'},
{d:3,w:1,t:'Container lifecycle',s:'Create, start, stop, remove và trạng thái.',cmd:'docker run -d --name web -p 8080:80 nginx:alpine\ndocker ps -a',out:'Dự đoán trạng thái trước khi chạy docker ps.',task:'Chạy nginx, dừng, start lại rồi xóa container.'},
{d:4,w:1,t:'Port mapping',s:'Từ localhost macOS vào port trong container.',cmd:'docker run --rm -p 8080:80 nginx:alpine',out:'Giải thích ý nghĩa 8080:80 và thử gây port conflict.',task:'Chạy hai container cùng host port và đọc lỗi.'},
{d:5,w:1,t:'Đọc Dockerfile',s:'FROM, WORKDIR, COPY, RUN, CMD.',cmd:'git clone https://github.com/docker/awesome-compose.git\ncd awesome-compose/flask-redis',out:'Đọc Dockerfile từ trên xuống và dự đoán image.',task:'Clone Awesome Compose, chọn Flask + Redis và chú thích từng dòng.'},
{d:6,w:1,t:'Tự build image',s:'Build context, tag và cache cơ bản.',cmd:'docker build -t my-flask:day6 .\ndocker history my-flask:day6',out:'Tự build image và chỉ ra layer nào thay đổi.',task:'Sửa một dòng code, build lại và quan sát cache.'},
{d:7,w:1,t:'Mini project: Python API',s:'Viết Dockerfile không nhìn mẫu.',cmd:'docker run --rm -p 8000:8000 my-api:week1',out:'Một API chạy trong container với README ngắn.',task:'Containerize API Python nhỏ, mở trên localhost và ghi lại lệnh.'},
{d:8,w:2,t:'Compose là gì?',s:'Mô tả nhiều service như một hệ thống.',cmd:'docker compose config\ndocker compose up -d',out:'Đọc được services, networks và volumes.',task:'Khởi động Todo App và xem cấu hình Compose đã resolve.'},
{d:9,w:2,t:'Bind mount & hot reload',s:'Code host phản ánh ngay vào container.',cmd:'docker compose watch\ndocker inspect <container>',out:'Phân biệt bind mount với COPY lúc build.',task:'Sửa UI, xác nhận thay đổi mà không rebuild toàn bộ.'},
{d:10,w:2,t:'Named volume',s:'Dữ liệu sống lâu hơn container.',cmd:'docker volume ls\ndocker volume inspect <volume>',out:'Chứng minh xóa container không làm mất dữ liệu.',task:'Tạo dữ liệu, down rồi up lại và kiểm tra.'},
{d:11,w:2,t:'Backup & restore',s:'Sao lưu volume theo cách có thể kiểm chứng.',cmd:'docker run --rm -v app_data:/data -v "$PWD":/backup alpine tar czf /backup/data.tgz /data',out:'Có file backup và bước restore đã thử.',task:'Backup dữ liệu Todo App rồi phục hồi vào volume mới.'},
{d:12,w:2,t:'Build cache',s:'Thứ tự COPY ảnh hưởng thời gian build.',cmd:'docker build --progress=plain -t cache-lab .',out:'Thiết kế Dockerfile để dependency layer được reuse.',task:'Đổi thứ tự COPY và so sánh log build.'},
{d:13,w:2,t:'Multi-stage build',s:'Tách tool build khỏi runtime image.',cmd:'docker build -t todo:multi .\ndocker images todo:multi',out:'Giải thích vì sao image cuối nhỏ hơn.',task:'So sánh size image single-stage và multi-stage.'},
{d:14,w:2,t:'Uptime Kuma & restart',s:'Lifecycle, persistence và monitoring.',cmd:'docker run -d --restart unless-stopped -p 3001:3001 -v uptime-kuma:/app/data louislam/uptime-kuma:1',out:'Monitor một service và phục hồi sau restart.',task:'Tạo monitor, restart container và xác nhận cấu hình còn.'},
{d:15,w:3,t:'Bridge network & DNS',s:'Tên service thay cho IP động.',cmd:'docker network ls\ndocker compose exec vote getent hosts redis',out:'Giải thích service discovery không cần hard-code IP.',task:'Inspect network của Voting App và tìm container membership.'},
{d:16,w:3,t:'Luồng Vote → Redis',s:'Quan sát request đi qua frontend vào queue.',cmd:'docker compose logs -f vote redis',out:'Nối hành động trên UI với log tương ứng.',task:'Vote 5 lần, theo dõi log và mô tả luồng.'},
{d:17,w:3,t:'Worker & eventual consistency',s:'Background worker chuyển message vào PostgreSQL.',cmd:'docker compose logs -f worker',out:'Dự đoán điều gì xảy ra khi worker dừng.',task:'Stop worker, vote thêm, start lại và quan sát kết quả.'},
{d:18,w:3,t:'Healthcheck & dependency',s:'Running không có nghĩa là ready.',cmd:'docker inspect --format="{{json .State.Health}}" <container>',out:'Phân biệt process alive với service healthy.',task:'Tạo healthcheck sai rồi tìm dấu hiệu trong inspect.'},
{d:19,w:3,t:'Đọc log có chiến lược',s:'Theo service, timestamp và khoảng thời gian.',cmd:'docker compose logs --since=10m --timestamps worker',out:'Tạo timeline sự cố từ nhiều log stream.',task:'Gây lỗi DB hostname, thu thập log và lập timeline.'},
{d:20,w:3,t:'Inspect & exec',s:'Nhìn vào config và runtime mà không phỏng đoán.',cmd:'docker inspect <container>\ndocker compose exec db sh',out:'Tìm env, mount, network và process thực tế.',task:'Trả lời 5 câu hỏi config chỉ bằng inspect.'},
{d:21,w:3,t:'Troubleshooting challenge',s:'Khoanh vùng frontend, network, worker hay database.',cmd:'docker compose ps\ndocker compose logs --tail=100',out:'Báo cáo root cause có bằng chứng.',task:'Chọn ngẫu nhiên một failure lab và không xem đáp án.'},
{d:22,w:4,t:'FastAPI stack tour',s:'Frontend, API, DB, migration và proxy.',cmd:'git clone https://github.com/fastapi/full-stack-fastapi-template.git',out:'Vẽ lại dependency map của stack.',task:'Clone repo, đọc compose.yml và đánh dấu data flow.'},
{d:23,w:4,t:'Environment & secrets',s:'Cấu hình khác code; secret không commit.',cmd:'docker compose config --environment',out:'Biết giá trị nào an toàn trong .env và giá trị nào không.',task:'Liệt kê biến môi trường và phân loại mức nhạy cảm.'},
{d:24,w:4,t:'Migration & test data',s:'Schema có version, dữ liệu test có vòng đời.',cmd:'docker compose exec backend alembic upgrade head',out:'Tạo dataset test lặp lại được.',task:'Reset DB, chạy migration và seed dữ liệu.'},
{d:25,w:4,t:'API test trong container',s:'Test chạy cùng network với hệ thống.',cmd:'docker compose run --rm backend pytest',out:'Test gọi service name thay vì localhost.',task:'Viết một API smoke test và chạy trong container.'},
{d:26,w:4,t:'Playwright container',s:'Browser automation nhất quán giữa máy và CI.',cmd:'docker run --rm --network host mcr.microsoft.com/playwright:v1.57.0-noble npx playwright test',out:'Có report test độc lập với máy local.',task:'Chạy một E2E test và lưu artifact report.'},
{d:27,w:4,t:'Ephemeral environment',s:'Mỗi run một project name, không đụng dữ liệu.',cmd:'docker compose -p test-$RANDOM up -d',out:'Chạy hai stack độc lập trên cùng máy.',task:'Khởi động hai project Compose và so sánh resource names.'},
{d:28,w:4,t:'CI pipeline',s:'Build → start → wait healthy → test → cleanup.',cmd:'docker compose up -d --wait\ndocker compose down -v',out:'Pipeline luôn cleanup kể cả test fail.',task:'Viết skeleton GitHub Actions cho integration test.'},
{d:29,w:4,t:'Capstone: phá rồi sửa',s:'Một sự cố xuyên nhiều service.',cmd:'docker stats\ndocker events --since 10m',out:'Incident report có timeline, impact, root cause và prevention.',task:'Gây 2 lỗi kết hợp, debug và viết postmortem.'},
{d:30,w:4,t:'Playbook cá nhân',s:'Đóng gói kiến thức thành checklist tái sử dụng.',cmd:'docker system df\ndocker compose down --remove-orphans',out:'Một playbook debug và template môi trường test.',task:'Tổng hợp checklist 10 bước, câu lệnh và bài học quan trọng.'}
];
// Each entry follows the same teaching sequence: concept, experiment, question, feedback.
const curriculum = {
  1: [
    'Terminal chạy Docker CLI. CLI gửi yêu cầu tới Docker Engine, nơi thực sự tạo và quản lý container. Trên macOS, OrbStack cung cấp môi trường Linux để chạy container Linux. Docker context là cấu hình chỉ đường cho CLI: đổi context có thể khiến cùng lệnh docker ps nhìn thấy một bộ container khác.',
    'Mở OrbStack và chạy từng lệnh. Hai dòng version kiểm tra CLI và Compose. Dấu * trong danh sách context xác định context hiện tại. docker info phải có phần Server. Nếu thấy “Cannot connect”, kiểm tra OrbStack đang chạy và context trước khi cài lại gì.',
    'docker --version chạy được nhưng docker info báo không kết nối. Bạn đã xác nhận được gì?',
    'CLI đã cài. Hãy kiểm tra Engine và context vì việc in phiên bản CLI không cần liên hệ Engine.'
  ],
  2: [
    'Image đóng gói filesystem và cấu hình khởi động, gồm các lớp có thể dùng chung. Container là một phiên bản được tạo từ image, có cấu hình chạy và lớp ghi riêng. Tag như alpine là nhãn có thể đổi. Registry là nơi phân phối image.',
    'Pull image, xem Architecture, Os và Config trong inspect. Chạy hai container cùng image. Container đầu ghi file vào /tmp, container thứ hai tìm file đó. Dự kiến file chỉ tồn tại ở container đầu.',
    'Hai container dùng chung image. Nếu một container ghi vào /tmp thì container kia có đọc được không?',
    'Không, trừ khi bạn chủ động chia sẻ storage. Mỗi container có lớp ghi riêng.'
  ],
  3: [
    'Trạng thái container phụ thuộc vào process chính. Khi process thoát, container chuyển sang Exited. stop yêu cầu process dừng, start dùng lại container đã có, còn run tạo một container mới từ image.',
    'Chạy Nginx, kiểm tra bằng curl, rồi stop. So sánh docker ps với docker ps -a. Start lại và kiểm tra tên, trạng thái. Cuối bài, dọn đúng container docker-lab-web.',
    'Tại sao container biến mất khỏi docker ps sau stop nhưng vẫn xuất hiện với -a?',
    'docker ps mặc định chỉ liệt kê container đang chạy. Container đã dừng vẫn tồn tại cho tới khi bị xóa.'
  ],
  4: [
    'Nginx nghe cổng 80 bên trong container. Tham số -p 127.0.0.1:8080:80 công bố cổng 8080 ở máy Mac và dẫn yêu cầu tới cổng 80 của container. Hai container có thể cùng nghe cổng 80 bên trong, nhưng không thể cùng chiếm một địa chỉ và cổng host.',
    'Chạy lần lượt hai container trong khối lệnh. Dòng thứ hai được thiết kế để lỗi. Lặp lại với host port 8082 và quan sát cả hai URL trả về trang Nginx. Nếu ngay dòng đầu đã lỗi, chọn hai cổng khác đang rảnh.',
    'Nếu đổi 8080:80 thành 8082:80, bạn cần sửa gì trong Nginx?',
    'Không cần sửa Nginx. Bạn chỉ đổi cổng ở phía macOS. Cổng đích bên trong container vẫn là 80.'
  ],
  5: [
    'Dockerfile mô tả cách tạo image. FROM chọn image nền. WORKDIR đặt thư mục làm việc. COPY đưa file trong build context vào image. RUN chạy lúc build. CMD cung cấp lệnh mặc định lúc container khởi động.',
    'Trong ví dụ Flask + Redis, mở compose.yaml để tìm thư mục build của Flask. Mở Dockerfile ở đó và phân loại từng dòng theo hai thời điểm: build image hoặc khởi động container. Chạy ứng dụng, tìm cổng được công bố trong docker compose ps.',
    'Bạn muốn cài thư viện Python lúc build và khởi động Flask lúc chạy. Chọn RUN hay CMD cho từng việc?',
    'Dùng RUN lúc cài thư viện. Dùng CMD để chỉ định lệnh khởi động mặc định.'
  ],
  6: [
    'Dấu chấm cuối docker build xác định build context. COPY chỉ lấy được file trong context, sau khi áp dụng .dockerignore. Tag giúp bạn gọi image dễ hơn. docker history liệt kê các lớp và bước tạo image.',
    'Từ thư mục chứa Dockerfile Flask của ngày 5, build lần đầu rồi build lại khi chưa đổi gì. Sau đó sửa một dòng mã nguồn và build lần ba. So sánh bước nào xuất hiện CACHED trong log.',
    'Dockerfile nằm ở thư mục con. Chỉ định -f có tự thay đổi build context không?',
    'Không. -f chọn Dockerfile, còn đối số cuối chọn thư mục context.'
  ],
  7: [
    'Một Dockerfile chạy được trả lời ba câu hỏi: cần runtime gì, cần đưa file nào vào image và process nào sẽ chạy. Server bên trong container phải lắng nghe trên địa chỉ phù hợp để cổng được công bố có thể chuyển tiếp vào.',
    'Trong thư mục mới, tạo api.py dùng http.server của Python với GET /health trả về 200 và JSON. Cho server lắng nghe 0.0.0.0:8000. Viết Dockerfile từ python:3.12-slim, đặt WORKDIR, COPY api.py và dùng CMD dạng mảng để chạy python api.py. Build rồi kiểm tra từ Terminal khác.',
    'Container đang chạy nhưng curl từ Mac không vào được. Hai nơi nào cần kiểm tra trước?',
    'Kiểm tra cổng được công bố bằng docker ps và địa chỉ/cổng server đang lắng nghe từ log ứng dụng.'
  ],
  8: [
    'Compose đọc mô tả nhiều service trong YAML và dùng nó để tạo container, mạng và volume của một project. Service là bản mô tả vai trò, chẳng hạn backend. Container là đối tượng chạy của vai trò đó.',
    'Mở repo Todo App. Đọc cấu hình đã xử lý để tìm frontend, backend và database. Sau khi khởi động, dùng docker compose ps để đối chiếu service nào chạy và cổng nào được mở. Mở trang web rồi tạo một việc mẫu.',
    'Lệnh config chạy thành công. Điều đó chứng minh database đã sẵn sàng chưa?',
    'Chưa. config cho biết cấu hình có thể được xử lý. Trạng thái runtime và readiness cần kiểm tra riêng.'
  ],
  9: [
    'COPY tạo bản chụp mã nguồn tại thời điểm build. Bind mount cung cấp đường dẫn từ máy Mac khi container chạy. Compose Watch cũng có thể đồng bộ file vào container nhưng đọc quy tắc develop.watch để biết hành động sync, restart hay rebuild.',
    'Trong Todo App, dừng chế độ chạy cũ bằng docker compose stop nếu cần rồi mở Compose Watch. Sửa một nhãn giao diện và đọc log. Kỳ vọng thấy một hành động khớp cấu hình watch. Khi sửa xong, hoàn nguyên nội dung nhãn.',
    'Nếu thay file trên Mac mà không có bind mount hoặc Watch, container có thấy nội dung mới không?',
    'Container tiếp tục dùng bản trong image. Bạn cần rebuild và tạo lại container hoặc cấu hình đồng bộ file phù hợp.'
  ],
  10: [
    'Named volume là nơi lưu do Docker quản lý. Gắn cùng volume vào container mới cho phép lấy lại file cũ. Nếu chỉ ghi vào lớp ghi của container, xóa container cũng xóa phần dữ liệu đó.',
    'Tạo việc mẫu trong Todo App. Ghi lại volume thực tế từ docker volume ls. Chạy down rồi up lại, giữ nguyên thư mục và tên project. Việc mẫu phải còn. Nếu không còn, đối chiếu đích mount và nơi database ghi dữ liệu.',
    'Tại sao down rồi up vẫn thấy dữ liệu nhưng chạy với project name khác có thể thấy database trống?',
    'Compose thường tạo tên volume theo project. Stack mới có thể đang dùng một volume khác.'
  ],
  11: [
    'Backup chỉ đáng tin khi có thể restore và đọc lại. Bài này dùng volume riêng chứa một tệp để kiểm tra nguyên lý. Với database đang chạy, dùng công cụ backup của database hoặc quy trình snapshot nhất quán vì sao chép file thô có thể bắt gặp dữ liệu đang ghi.',
    'Trong thư mục lab trống, chạy khối lệnh để ghi một dòng mẫu, tạo file tar, khôi phục vào volume mới rồi đọc tệp. Kết quả mong đợi là docker-lab-backup-ok. Phân biệt /backup là thư mục của bạn và /data là dữ liệu trong volume.',
    'File .tgz có tồn tại là đủ để coi backup thành công chưa?',
    'Chưa. Restore vào volume độc lập rồi so sánh nội dung với dữ liệu gốc.'
  ],
  12: [
    'Khi đầu vào của một bước build thay đổi, cache của bước đó và các bước phụ thuộc có thể mất hiệu lực. Tách file khai báo dependency ra khỏi mã nguồn để giữ bước cài thư viện khi chỉ sửa một file code.',
    'Trong bản sao Dockerfile Flask, đặt COPY file dependency và RUN cài dependency trước COPY mã nguồn. Build hai lần, chỉ sửa source giữa hai lần. So sánh dòng CACHED của bước cài thư viện. Tiếp theo sửa file dependency để thấy điểm mất cache.',
    'Vì sao COPY . . trước RUN cài dependency thường làm vòng lặp sửa code chậm hơn?',
    'Mỗi thay đổi trong những file được COPY có thể làm bước cài dependency phía sau phải chạy lại.'
  ],
  13: [
    'Mỗi FROM bắt đầu một stage. Stage build có thể chứa compiler và dependency phát triển. Stage runtime chỉ nhận artifact cần chạy qua COPY --from. So sánh image dựa trên cùng ứng dụng và chức năng.',
    'Đọc Dockerfile frontend của Todo App, xác định stage dùng lúc phát triển và artifact cần trong bản chạy cuối. Nếu repo đã có stage cho production, chọn đúng target. Nếu chưa, thử frontend tĩnh đơn giản: build với Node, rồi copy thư mục kết quả vào Nginx. So sánh kích thước và kiểm tra cùng một trang HTML.',
    'Stage build có 500 MB thư viện. Image runtime có nhất thiết mang theo 500 MB đó không?',
    'Không. Stage runtime chỉ có các lớp của nó và những artifact bạn copy từ stage trước.'
  ],
  14: [
    'Restart policy quyết định Docker xử lý việc container dừng như thế nào. Persistence là việc dữ liệu còn qua lần tạo lại container. Uptime Kuma dùng ứng dụng monitoring để quan sát tính sẵn sàng của một dịch vụ theo thời gian.',
    'Mở Kuma tại localhost:3001 và thêm một monitor loại HTTP tới dịch vụ test mà container truy cập được. Restart Kuma và kiểm tra monitor còn tồn tại. Từ trong Kuma, localhost là chính container Kuma. Muốn quan sát dịch vụ ở Mac qua OrbStack, xem hostname truy cập host trong tài liệu OrbStack.',
    'Bạn cấu hình restart policy mà không có volume. Chính sách đó có thay thế backup được không?',
    'Không. Restart policy xử lý việc khởi động lại process. Volume và backup phục vụ mục tiêu lưu giữ dữ liệu.'
  ],
  15: [
    'Trên mạng Compose, các container cùng mạng tìm nhau bằng tên service. IP container có thể đổi sau khi tạo lại. Trong Voting App, Redis, worker và PostgreSQL thuộc mạng back-tier. Vote và Result có mặt ở cả hai mạng trong cấu hình mẫu.',
    'Khởi động Voting App. Từ vote, thử tra địa chỉ redis và db. Cả hai có thể phân giải qua back-tier. Đối chiếu với networks trong cấu hình Compose. Mở Vote ở localhost:8080 và Result ở localhost:8081 để phân biệt đường vào từ Mac với giao tiếp nội bộ.',
    'Mac dùng localhost:8080 vào Vote. Từ Vote gọi Redis bằng localhost:6379 có đúng không?',
    'Không. Dùng redis:6379 từ container cùng mạng. localhost trong Vote gọi chính Vote.'
  ],
  16: [
    'Bấm vote tạo một yêu cầu HTTP tới Vote UI. Vote chuyển dữ liệu qua Redis để worker xử lý sau. Phản hồi HTTP và kết quả cập nhật là hai thời điểm khác nhau.',
    'Trong Voting App đang chạy, theo dõi log rồi bỏ một phiếu từ cửa sổ riêng tư mới. Ghi giờ bấm, mã phản hồi HTTP trong DevTools và lúc giao diện Result đổi. Log Redis mặc định có thể không liệt kê từng message. Hãy ghi rõ tín hiệu nào bạn thực sự quan sát được.',
    'HTTP thành công có tự chứng minh phiếu đã lưu trong PostgreSQL không?',
    'Chưa. Kiểm tra quan sát ở Result hoặc đọc dữ liệu thử trong PostgreSQL để chứng minh bước cuối.'
  ],
  17: [
    'Worker nhận việc từ Redis rồi ghi PostgreSQL. Khi worker tạm dừng, vote có thể vẫn được nhận và kết quả chậm cập nhật. Khi worker trở lại, backlog trong Redis có thể được xử lý. Tình huống này không chứng minh mọi phiếu luôn được bảo toàn nếu Redis cũng hỏng.',
    'Dừng worker. Bỏ phiếu từ cửa sổ riêng tư mới để có voter ID khác. Quan sát Result, sau đó chạy lại worker và kiểm tra log. So sánh trạng thái trước lỗi, trong lỗi và sau phục hồi.',
    'Vote trả thành công nhưng Result đứng yên. Bằng chứng nào giúp phân biệt lỗi worker với lỗi giao diện Result?',
    'Kiểm tra trạng thái và log worker, rồi đối chiếu dữ liệu PostgreSQL. Nếu DB đã đổi mà giao diện chưa đổi, tập trung điều tra Result.'
  ],
  18: [
    'Running nói process chính còn sống. Healthy nói phép đo healthcheck gần nhất đạt tiêu chí. Kiểm tra tốt phải đại diện cho khả năng phục vụ, chẳng hạn trả lời một endpoint readiness trên đúng cổng.',
    'Trong bản lab, sao lưu cấu hình, cho healthcheck của vote gọi cổng 1, rồi tạo lại riêng service vote. Đợi đủ số lần retry. Quan sát docker compose ps và State.Health.Log. Hoàn nguyên cấu hình, tạo lại vote và đợi trạng thái healthy.',
    'Nếu ứng dụng mở trang bình thường nhưng healthcheck báo unhealthy, điều tra gì trước?',
    'Đọc lệnh probe cùng phần output của lần kiểm tra, rồi xác nhận cổng, đường dẫn và công cụ có sẵn trong container.'
  ],
  19: [
    'Log có ý nghĩa khi gắn với thời điểm và service. Lỗi ở giao diện thường xuất hiện sau sự kiện gốc. Dùng mốc thời gian thống nhất để dựng lại chuỗi sự kiện và phân biệt quan sát với suy luận.',
    'Sau khi tái hiện lần dừng worker của ngày 17, tải log gần đây của vote, worker, db và result. Nối ba mốc bấm vote, worker hoạt động trở lại và Result cập nhật. Nếu log thiếu bằng chứng, ghi rõ phần nào phải lấy từ trình duyệt.',
    'Tại sao tìm chữ ERROR từ bốn service rồi chọn dòng cuối không đủ?',
    'Dòng cuối có thể là hậu quả. Cần sắp theo thời gian, ghép với hành động của bạn và kiểm tra mặt cắt từng service.'
  ],
  20: [
    'inspect đọc metadata của Docker, chẳng hạn image, mount và network. exec chạy một process phụ trong container đang hoạt động để nhìn từ môi trường của container. Dùng inspect trước để biết sẽ quan sát gì bằng exec.',
    'Với Voting App đang chạy, tìm image, trạng thái, mount, network và thư mục hiện tại của db. Dùng lệnh định dạng thay vì in toàn bộ Env. Ghi tên project nếu trên máy có nhiều bản chạy.',
    'Khi container đã Exited, inspect và exec khác nhau ra sao?',
    'inspect vẫn đọc được metadata nếu container chưa bị xóa. exec cần container đang chạy.'
  ],
  21: [
    'Điều tra hiệu quả bằng cách đặt một giả thuyết có thể bác bỏ. “Service lỗi” quá rộng. “Worker không ghi được xuống DB” có thể kiểm tra bằng log worker, kết nối phía database và một phiếu thử.',
    'Chọn một Failure Lab trong môi trường học đã dựng. Ghi trạng thái bình thường và điều kiện tái hiện. Thu thập trạng thái, log, rồi thực hiện một thay đổi nhỏ để kiểm chứng. Khôi phục trạng thái ban đầu và chạy lại luồng thành công.',
    'Khởi động lại làm lỗi biến mất. Bạn sẽ viết gì trong báo cáo?',
    'Ghi restart là biện pháp khôi phục. Nếu chưa có bằng chứng xác định nguyên nhân, ghi rõ nguyên nhân còn chưa xác định.'
  ],
  22: [
    'Full Stack FastAPI Template đưa frontend, backend, database và các bước chuẩn bị vào cùng môi trường phát triển. Cần hiểu quan hệ giữa service để biết chỗ nào thực thi logic, chỗ nào giữ dữ liệu và chỗ nào một QA nên quan sát.',
    'Làm theo mục Full Stack with Docker Compose trong development.md. Đọc các file Compose và chạy bước prestart để chuẩn bị database. Giữ Compose Watch chạy ở một Terminal, dùng Terminal khác cho bài tiếp theo. Mở localhost:8000/docs, chọn một request mẫu và đối chiếu nơi dữ liệu được truy cập. Dừng Voting App trước nếu cổng 8080 đang bị chiếm.',
    'API docs tải được có chứng minh migration đã chạy thành công không?',
    'Chưa. Đọc log bước chuẩn bị và thử một chức năng cần truy cập database.'
  ],
  23: [
    'Compose có thể dùng .env để thay biến trong YAML. Một giá trị chỉ có trong môi trường của container nếu cấu hình hoặc cách chạy đưa nó vào. CI thường truyền bí mật từ kho secret riêng. Bài này chỉ dùng giá trị giả.',
    'Liệt kê tên service và tìm phần environment, env_file trong bản template. Thử đổi một biến cấu hình không nhạy cảm dưới project lab, tạo lại service và so sánh hành vi. Giữ đầu ra chứa giá trị cấu hình thật trên máy.',
    'Đã thêm biến vào .env nhưng app không thấy. Hai nơi đầu tiên cần nhìn là gì?',
    'Kiểm tra YAML có truyền biến vào đúng service không và container đã được tạo lại với cấu hình mới chưa.'
  ],
  24: [
    'Migration thay đổi cấu trúc database theo phiên bản. Seed tạo dữ liệu mẫu. Với test lặp lại được, cần kiểm soát cả schema lẫn dữ liệu ban đầu, ưu tiên database riêng cho môi trường test.',
    'Trong stack lab, dùng các lệnh kiểm tra revision Alembic đã áp dụng và revision mới nhất. Đọc script prestart của repo để tìm bước migration. Tạo fixture có mã định danh riêng rồi chạy hai lần, xác nhận test không phụ thuộc dữ liệu người dùng cũ.',
    'Health endpoint trả 200 nhưng test tạo bản ghi lỗi vì thiếu cột. Bằng chứng nào cần thu thập?',
    'So sánh alembic current với alembic heads và kiểm tra log của bước migrate trên đúng database.'
  ],
  25: [
    'Smoke test API kiểm tra một hành vi có ý nghĩa bằng ít bước. Với endpoint health-check của backend, xác nhận status và payload. Trong mạng Compose, runner gọi backend bằng tên service và cổng nội bộ.',
    'Từ repo FastAPI đang chạy, gọi endpoint health-check qua tên backend ở trong mạng Compose. Đọc assert trong khối lệnh, đổi expected thành False để thấy case đỏ rồi đổi lại. Sau đó chọn một API có business logic và viết expected status lẫn JSON.',
    'Vì sao một test status 200 vẫn có thể bỏ sót lỗi nghiệp vụ?',
    'HTTP 200 chỉ báo request được xử lý thành công theo giao thức. Cần kiểm tra dữ liệu và tác động đúng yêu cầu nghiệp vụ.'
  ],
  26: [
    'Playwright điều khiển trình duyệt thật. Image Playwright cung cấp browser binaries và thư viện hệ thống. Phiên bản package trong dự án cần khớp tag image. Test phải chọn baseURL nhìn được từ runner.',
    'Giữ stack FastAPI ngày 22 đang chạy. Lệnh dưới đây cho runner dùng chung ngăn mạng với backend, nên Chromium có thể mở cổng 8000 ở 127.0.0.1. Test xác nhận trang tài liệu API tải thành công rồi chụp ảnh ở thư mục hiện tại. Đổi URL thành một đường dẫn sai để thấy lỗi và so sánh với lần chạy đạt.',
    'Báo browser executable không tồn tại ngay khi test bắt đầu. Nên kiểm tra gì trước khi sửa selector?',
    'Kiểm tra phiên bản package và browser binaries trong môi trường runner, đặc biệt khi dùng image Playwright.'
  ],
  27: [
    'Project name khác nhau tách tên network, container và volume mặc định. Host port là tài nguyên dùng chung trên máy. Nếu file Compose có port hoặc tên resource cố định, cần xử lý riêng để chạy song song.',
    'Dùng Python và ví dụ tối giản trong thư mục lab để tạo hai project, đưa ra hai host port. Đối chiếu project bằng docker compose ls rồi gọi cả hai URL. Có thể xóa hai project bài tập bằng đúng tên đã tạo.',
    'Chỉ thay -p projectA thành -p projectB có giải quyết được cổng host cố định giống nhau không?',
    'Không. Hãy cấp cổng host khác nhau hoặc để các runner gọi service chỉ qua mạng bên trong từng stack.'
  ],
  28: [
    'Pipeline integration tạo môi trường, đợi service sẵn sàng, chạy test, giữ bằng chứng và dọn tài nguyên. Cần giữ exit code của test. Log và cleanup nên chạy cả khi test thất bại.',
    'Viết một workflow trong repo lab dựa vào stack bạn đã chạy. Tách riêng bước khởi động có --wait, bước chạy test và bước lưu log. Thử một assertion sai và kiểm tra test vẫn báo đỏ, log được tạo, cleanup có if: always(). Không dùng down -v trên môi trường có dữ liệu cần giữ.',
    'Pipeline báo pass dù một test fail. Bạn kiểm tra gì?',
    'Xem runner có trả exit code khác 0 không, có bước nào nuốt lỗi và bước cleanup có ghi đè mã lỗi của test không.'
  ],
  29: [
    'Một sự cố có thể đi qua nhiều tầng. Giảm biến số bằng cách kiểm tra một giả thuyết mỗi lần. Timeline tốt ghi trạng thái bình thường, dấu hiệu đầu tiên, tác động, cách phục hồi và lý do chắc chắn về nguyên nhân.',
    'Dùng Voting App, dừng worker và mở nhầm cổng Result trong browser. Bắt đầu từ báo cáo “không thấy kết quả”. Kiểm tra URL, cổng được công bố và pipeline xử lý vote. Khôi phục từng vấn đề rồi chứng minh bằng một lượt bỏ phiếu mới.',
    'Sửa đúng URL nhưng Result vẫn không đổi. Tại sao cần chạy lại phép thử thay vì đóng sự cố?',
    'Một triệu chứng có thể bao gồm nhiều lỗi độc lập. Kiểm tra luồng hoàn chỉnh để chứng minh cả giao diện lẫn xử lý dữ liệu đã phục hồi.'
  ],
  30: [
    'Playbook tốt ghi câu hỏi, quan sát mong đợi và bước tiếp theo khi kết quả lệch. Bắt đầu từ cấu hình, trạng thái, log, network và storage. Chỉ chọn lệnh khi bạn biết lệnh đó giúp phân biệt cái gì.',
    'Viết playbook một trang từ incident ngày 29. Đưa hai ví dụ về dấu hiệu dễ nhầm, như Running với Healthy và localhost Mac với localhost container. Nhờ người khác chạy bài với README, hoặc thử ở thư mục lab mới và ghi bước còn thiếu.',
    'Nếu chỉ chọn một tiêu chí để đánh giá playbook, bạn chọn gì?',
    'Người khác dùng nó có thể tái hiện, khoanh vùng và xác nhận phục hồi dựa trên bằng chứng, với cùng điều kiện ban đầu.'
  ]
};

const lessonCommands = {
  1: 'docker --version\ndocker compose version\ndocker context ls\ndocker info',
  2: 'docker pull alpine:3.22\ndocker image inspect alpine:3.22\ndocker run --rm alpine:3.22 sh -c "echo lab > /tmp/demo; ls /tmp/demo"\ndocker run --rm alpine:3.22 sh -c "test ! -e /tmp/demo && echo isolated"',
  3: 'docker run -d --name docker-lab-web -p 127.0.0.1:8080:80 nginx:alpine\ncurl -I http://localhost:8080\ndocker stop docker-lab-web\ndocker ps\ndocker ps -a\ndocker start docker-lab-web\ncurl -I http://localhost:8080\ndocker stop docker-lab-web\ndocker rm docker-lab-web',
  4: 'docker run -d --rm --name docker-lab-port -p 127.0.0.1:8080:80 nginx:alpine\ndocker run --rm -p 127.0.0.1:8080:80 nginx:alpine\n# Sau thử nghiệm: docker stop docker-lab-port',
  5: 'git clone https://github.com/docker/awesome-compose.git\ncd awesome-compose/flask-redis\ndocker compose config --services\ndocker compose up --build -d\ndocker compose ps',
  7: 'docker build -t my-api:week1 .\ndocker run --rm -p 127.0.0.1:8000:8000 my-api:week1\n# Trong Terminal khác: curl -i http://localhost:8000/health',
  8: 'git clone https://github.com/docker/getting-started-todo-app.git\ncd getting-started-todo-app\ndocker compose config --services\ndocker compose up --build -d\ndocker compose ps',
  9: 'docker compose watch',
  10: 'docker volume ls\ndocker compose down\ndocker compose up -d\ndocker volume ls',
  11: `docker volume create docker-lab-backup-source
docker volume create docker-lab-backup-restored
docker run --rm -v docker-lab-backup-source:/data alpine sh -c 'echo docker-lab-backup-ok > /data/example.txt'
docker run --rm -v docker-lab-backup-source:/data:ro -v "$PWD":/backup alpine tar -czf /backup/docker-lab-demo.tgz -C /data .
docker run --rm -v docker-lab-backup-restored:/data -v "$PWD":/backup:ro alpine tar -xzf /backup/docker-lab-demo.tgz -C /data
docker run --rm -v docker-lab-backup-restored:/data:ro alpine cat /data/example.txt`,
  13: 'docker compose config --services\ndocker image ls',
  14: 'docker run -d --name docker-lab-kuma --restart unless-stopped -p 127.0.0.1:3001:3001 -v docker-lab-kuma:/app/data louislam/uptime-kuma:2\n# Sau khi tạo monitor trên giao diện:\n# docker restart docker-lab-kuma',
  15: 'git clone https://github.com/dockersamples/example-voting-app.git\ncd example-voting-app\ndocker compose up --build -d\ndocker compose ps\ndocker compose exec vote python -c "import socket; print(socket.gethostbyname(\'redis\'), socket.gethostbyname(\'db\'))"',
  17: 'docker compose stop worker\n# Bỏ phiếu và kiểm tra Result trước khi tiếp tục.\n# docker compose start worker\n# docker compose logs --tail=30 worker',
  18: 'docker compose ps\ndocker inspect --format="{{json .State.Health}}" "$(docker compose ps -q vote)"',
  19: 'docker compose logs --since=10m --timestamps vote worker db result',
  20: 'docker inspect --format="{{.Config.Image}} {{.State.Status}} {{json .Mounts}} {{json .NetworkSettings.Networks}}" "$(docker compose ps -q db)"\ndocker compose exec db pwd',
  22: 'git clone https://github.com/fastapi/full-stack-fastapi-template.git\ncd full-stack-fastapi-template\ndocker compose config --services\ndocker compose run --rm backend bash scripts/prestart.sh\ndocker compose watch',
  23: 'docker compose config --services',
  24: 'docker compose exec backend alembic current\ndocker compose exec backend alembic heads',
  25: `docker compose exec -T backend python - <<'PY'
import json
from urllib.request import urlopen

with urlopen('http://backend:8000/api/v1/utils/health-check/', timeout=5) as response:
    assert response.status == 200, response.status
    assert json.load(response) is True
print('Smoke test đạt')
PY`,
  26: `docker run --rm --init -i --network "container:$(docker compose ps -q backend)" \\
  -v "$PWD":/report mcr.microsoft.com/playwright:v1.64.1-noble \\
  sh -c 'cd /tmp && npm install --no-save playwright@1.64.1 >&2 && node' <<'JS'
const { chromium } = require('playwright');

async function checkDocs() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto('http://127.0.0.1:8000/docs');
    if (!response.ok()) throw new Error('HTTP ' + response.status());
    await page.locator('#swagger-ui .info').waitFor();
    await page.screenshot({ path: '/report/docker-lab-docs.png' });
    console.log('Đạt: trang Swagger UI đã hiển thị');
  } finally {
    await browser.close();
  }
}

checkDocs().catch((error) => { console.error(error); process.exitCode = 1; });
JS`,
  27: `# Chạy trong một thư mục lab trống. Biến PORT được Compose đọc từ từng lệnh.
cat > compose.yaml <<'YAML'
services:
  web:
    image: python:3.12-alpine
    command: [python, -m, http.server, '8000']
    ports:
      - '127.0.0.1:\${PORT:-8181}:8000'
YAML
PORT=8181 docker compose -p docker-lab-a up -d
PORT=8182 docker compose -p docker-lab-b up -d
docker compose ls
# Sau khi cả hai container sẵn sàng:
curl -I http://localhost:8181
curl -I http://localhost:8182
# Dọn lab: docker compose -p docker-lab-a down
# Dọn lab: docker compose -p docker-lab-b down`,
  28: 'docker compose up -d --build --wait\n# Chạy bộ test của dự án. Giữ lại exit code và thu thập log.\ndocker compose logs --no-color > docker-lab-ci.log\ndocker compose down',
  29: 'docker compose ps\ndocker compose logs --since=10m --timestamps worker result',
  30: 'docker compose config --services\ndocker compose ps\ndocker compose logs --tail=50\ndocker system df'
};

const lessonSources = {
  1: ['OrbStack Docs: Docker containers', 'https://docs.orbstack.dev/docker/'],
  2: ['Docker Learn: Containers và images', 'https://docs.docker.com/learn/content/what-is-a-container/'],
  5: ['Awesome Compose: Flask và Redis', 'https://github.com/docker/awesome-compose/tree/master/flask-redis'],
  8: ['Getting Started Todo App', 'https://github.com/docker/getting-started-todo-app'],
  10: ['Docker Docs: Volumes', 'https://docs.docker.com/engine/storage/volumes/'],
  14: ['Uptime Kuma: Hướng dẫn dự án', 'https://github.com/louislam/uptime-kuma'],
  15: ['Docker Docs: Networking in Compose', 'https://docs.docker.com/compose/how-tos/networking/'],
  22: ['FastAPI Template: Local development', 'https://github.com/fastapi/full-stack-fastapi-template/blob/master/development.md'],
  26: ['Playwright Docs: Docker', 'https://playwright.dev/docs/docker']
};

const labs=[
['Port đã bị chiếm','Container không start; lỗi “address already in use”.','Đổi host port thành port đang được một service khác dùng.','Dùng lsof hoặc docker ps để tìm process/container giữ port; đổi host port, không đổi port nội bộ.'],
['Sai service hostname','Frontend trả 500 hoặc connection refused đến DB.','Đổi DB_HOST từ db thành localhost.','Bên trong container, localhost là chính container đó. Dùng tên service db qua Compose DNS.'],
['Volume bị “mất” dữ liệu','App khởi động như mới dù volume vẫn tồn tại.','Đổi mount target sang một path khác.','Inspect Mounts và kiểm tra ứng dụng thật sự ghi vào path nào. Volume đúng tên nhưng gắn sai chỗ vẫn vô dụng.'],
['Worker bị dừng','Vote nhận thành công nhưng trang kết quả không đổi.','docker compose stop worker','Kiểm tra ps và worker logs. Redis giữ queue; khi worker chạy lại, backlog được xử lý.'],
['Healthcheck sai port','Container running nhưng unhealthy.','Cho healthcheck gọi nhầm port.','Inspect State.Health.Log; chạy chính command healthcheck trong container và sửa port/path.'],
['Database chưa ready','Backend crash lặp lại lúc startup.','Bỏ health condition và khởi động sạch stack.','depends_on chỉ đảm bảo thứ tự start nếu không có health condition; thêm healthcheck/retry có backoff.'],
['Secret không được truyền','API báo authentication/config error.','Xóa một biến bắt buộc khỏi .env.','Dùng docker compose config và inspect Env; tránh in secret vào log khi điều tra.'],
['Image cũ do cache','Code đã sửa nhưng container vẫn chạy hành vi cũ.','Khởi động lại mà không rebuild image.','Phân biệt restart với rebuild; kiểm tra image ID và chạy docker compose up --build.'],
['Network bị tách','Hai service cùng máy nhưng không resolve nhau.','Gắn một service vào network khác.','docker network inspect cho biết membership; hai container cần chung network hoặc network được khai báo đúng.'],
['Disk tăng bất thường','Build chậm, máy hết dung lượng.','Lặp build và giữ nhiều image/container dừng.','docker system df để đo trước; prune có chọn lọc sau khi hiểu resource nào còn cần.']
];
const commands=[
['docker context ls','Xem context và xác nhận OrbStack đang active'],['docker ps -a','Liệt kê cả container đang chạy và đã dừng'],['docker compose up --build -d','Build rồi khởi động stack ở background'],['docker compose ps','Xem trạng thái các service trong project'],['docker compose config','Render cấu hình Compose cuối cùng sau khi merge biến'],['docker compose logs -f --tail=100','Theo dõi 100 dòng log mới nhất'],['docker inspect <container>','Xem config, network, mounts và state chi tiết'],['docker compose exec <service> sh','Mở shell trong service đang chạy'],['docker network inspect <network>','Xem container nào cùng tham gia network'],['docker volume inspect <volume>','Xem metadata và mountpoint của volume'],['docker stats','Theo dõi CPU, RAM và network I/O'],['docker events --since 10m','Xem các sự kiện lifecycle gần đây'],['docker compose down','Dừng và xóa container/network của project'],['docker compose down -v','Dọn cả named volume — cẩn thận mất dữ liệu'],['docker system df','Đo dung lượng Docker đang sử dụng']
];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={done:new Set(JSON.parse(localStorage.getItem('dockerLabDone')||'[]')),notes:localStorage.getItem('dockerLabNotes')||'',theme:localStorage.getItem('dockerLabTheme')||'light'};
function save(){localStorage.setItem('dockerLabDone',JSON.stringify([...state.done]));updateProgress()}
function renderLessons(filter='all'){const grid=$('#lessonGrid');grid.innerHTML='';lessons.filter(x=>filter==='all'||x.w==filter).forEach(x=>{const b=document.createElement('button');b.className='lesson-card'+(state.done.has(x.d)?' completed':'');b.innerHTML=`<span class="day">NGÀY ${String(x.d).padStart(2,'0')}</span><h3>${x.t}</h3><p>${x.s}</p><span class="week-label">TUẦN ${x.w}</span>`;b.onclick=()=>openLesson(x);grid.appendChild(b)})}
function openLesson(lesson) {
  const [concept, experiment, question, answer] = curriculum[lesson.d];
  const command = lessonCommands[lesson.d] ?? lesson.cmd;
  const source = lessonSources[lesson.d];
  const title = `NGÀY ${String(lesson.d).padStart(2, '0')} · TUẦN ${lesson.w}`;
  const completion = state.done.has(lesson.d) ? 'Đánh dấu chưa hoàn thành' : 'Hoàn thành ngày này';

  $('#lessonContent').innerHTML = `
    <article class="lesson-detail">
      <span class="day-large">${title}</span>
      <h2 id="lessonTitle">${lesson.t}</h2>
      <p><strong>Mục tiêu.</strong> ${lesson.out}</p>
      <h3>Docker đang làm gì?</h3>
      <p>${concept}</p>
      <h3>Thực hành và đọc kết quả</h3>
      <p>${experiment}</p>
      <pre><code id="lessonCommand"></code></pre>
      <button class="copy-btn" data-copy-target="lessonCommand">Sao chép lệnh</button>
      <h3>Tự kiểm tra</h3>
      <p>${question}</p>
      <details><summary>Xem lời giải</summary><p>${answer}</p></details>
      ${source ? `<p><a href="${source[1]}" target="_blank" rel="noopener">${source[0]}</a></p>` : ''}
      <button class="button primary complete-button" data-day="${lesson.d}">${completion}</button>
    </article>`;

  $('#lessonCommand').textContent = command;
  const dialog = $('#lessonDialog');
  dialog.setAttribute('aria-labelledby', 'lessonTitle');
  dialog.showModal();
  dialog.scrollTop = 0;
}
function updateProgress(){const n=state.done.size,p=Math.round(n/30*100);$('#doneCount').textContent=n;$('#progressPercent').textContent=p+'%';$('#progressBar').style.width=p+'%';$('#progressRing').style.background=`conic-gradient(var(--green) ${p}%,#23302c ${p}%)`;const next=lessons.find(x=>!state.done.has(x.d));$('#nextLesson').textContent=next?`Tiếp theo: Ngày ${String(next.d).padStart(2,'0')} — ${next.t}`:'Bạn đã hoàn thành 30 ngày. Hãy viết playbook của riêng mình!';renderLessons($('.filter .active')?.dataset.week||'all')}
function renderLabs(){labs.forEach((x,i)=>{$('#labGrid').insertAdjacentHTML('beforeend',`<article class="lab-card"><header><b>LAB ${String(i+1).padStart(2,'0')}</b><span>FAILURE INJECTION</span></header><h3>${x[0]}</h3><p><strong>Triệu chứng:</strong> ${x[1]}</p><p><strong>Cách tạo lỗi:</strong> ${x[2]}</p><details><summary>MỞ GỢI Ý & ĐÁP ÁN</summary><p>${x[3]}</p></details></article>`)})}
function renderCommands(q=''){const list=$('#commandList');list.innerHTML='';commands.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase())).forEach(x=>list.insertAdjacentHTML('beforeend',`<div class="command-row"><code>${x[0]}</code><p>${x[1]}</p><button class="copy-btn" data-value="${encodeURIComponent(x[0])}">Sao chép</button></div>`))}
const nodeData={vote:['PYTHON · WEB','Vote UI','Nhận lựa chọn của người dùng rồi đẩy message vào Redis. Đây là nơi quan sát port mapping từ macOS vào container.','docker compose logs -f vote'],redis:['REDIS · QUEUE','Redis','Giữ vote tạm thời. Worker dừng không đồng nghĩa message biến mất; đây là lab tốt về eventual consistency.','docker compose exec redis redis-cli MONITOR'],worker:['.NET · BACKGROUND','Worker','Đọc message từ Redis rồi ghi vào PostgreSQL. Không có port public vì không phục vụ browser.','docker compose logs -f worker'],db:['POSTGRESQL · DATA','PostgreSQL','Lưu kết quả bền vững bằng named volume. Các service gọi db:5432 qua mạng nội bộ.','docker compose exec db psql -U postgres'],result:['NODE.JS · WEB','Result UI','Đọc kết quả từ PostgreSQL và stream thay đổi ra giao diện ở host port 8081.','docker compose logs -f result']};
function toast(msg='Đã sao chép'){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}
document.addEventListener('click',async e=>{const copy=e.target.closest('[data-value], [data-copy-target]');if(copy){const val=copy.dataset.value?decodeURIComponent(copy.dataset.value):$('#'+copy.dataset.copyTarget).textContent;await navigator.clipboard.writeText(val);toast()}const c=e.target.closest('.complete-button');if(c){const d=+c.dataset.day;state.done.has(d)?state.done.delete(d):state.done.add(d);save();$('#lessonDialog').close();toast(state.done.has(d)?'Đã lưu tiến độ':'Đã bỏ đánh dấu')}const n=e.target.closest('.node');if(n){$$('.node').forEach(v=>v.classList.remove('active'));n.classList.add('active');const a=nodeData[n.dataset.node];$('#nodeType').textContent=a[0];$('#nodeTitle').textContent=a[1];$('#nodeDescription').textContent=a[2];$('#nodeCommand').textContent=a[3]}});
$$('.filter button').forEach(b=>b.onclick=()=>{$$('.filter button').forEach(v=>v.classList.remove('active'));b.classList.add('active');renderLessons(b.dataset.week)});
$('.dialog-close').onclick=()=>$('#lessonDialog').close();$('#lessonDialog').addEventListener('click',e=>{if(e.target===$('#lessonDialog'))$('#lessonDialog').close()});
$('#commandSearch').oninput=e=>renderCommands(e.target.value);
$('#notesArea').value=state.notes;let noteTimer;$('#notesArea').oninput=e=>{$('#saveStatus').textContent='Đang lưu…';clearTimeout(noteTimer);noteTimer=setTimeout(()=>{state.notes=e.target.value;localStorage.setItem('dockerLabNotes',state.notes);$('#saveStatus').textContent='Đã lưu'},400)};
$$('.note-prompts button').forEach(b=>b.onclick=()=>{const ta=$('#notesArea');ta.value+=(ta.value?'\n\n':'')+b.dataset.prompt;ta.dispatchEvent(new Event('input'));ta.focus()});
$('#exportNotes').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#notesArea').value],{type:'text/plain'}));a.download='docker-lab-notes.txt';a.click();URL.revokeObjectURL(a.href)};
$('#resumeBtn').onclick=()=>{const next=lessons.find(x=>!state.done.has(x.d))||lessons[29];openLesson(next)};
$('#resetProgress').onclick=()=>{if(confirm('Đặt lại toàn bộ tiến độ? Ghi chú vẫn được giữ.')){state.done.clear();save();toast('Đã đặt lại tiến độ')}};
function setTheme(t){state.theme=t;document.body.classList.toggle('dark-mode',t==='dark');localStorage.setItem('dockerLabTheme',t)}$('#themeToggle').onclick=()=>setTheme(state.theme==='dark'?'light':'dark');setTheme(state.theme);
renderLessons();renderLabs();renderCommands();updateProgress();

const startLesson = $('#top .hero-actions a');
$('#roadmap .eyebrow').textContent = 'GIÁO TRÌNH 30 NGÀY';
startLesson.addEventListener('click', event => {
  event.preventDefault();
  openLesson(lessons[0]);
});

const linkedDay = Number(new URLSearchParams(location.search).get('day'));
const linkedLesson = lessons.find(lesson => lesson.d === linkedDay);
if (linkedLesson) openLesson(linkedLesson);
