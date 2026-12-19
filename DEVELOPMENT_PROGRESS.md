# Tiến độ Folio

**Bản học liệu v5 · 18/12/2026**. Đã hoàn thành bảy giai đoạn nâng cấp lộ trình. Xem [nhật ký, các lỗi và cách sửa](#nâng-cấp-lộ-trình), [kết quả cuối](#nghiệm-thu-v5), [chương trình](docs/CURRICULUM.md) và [kiểm toán nội dung](docs/CONTENT_AUDIT.md).

## Nhật ký trước v5

Các ghi chép bên dưới trước mục **Nâng cấp lộ trình** mô tả những bản trước đây.

- [Mở Folio](http://127.0.0.1:5173/) và [trang dữ liệu](http://127.0.0.1:5173/du-lieu)
- [Hướng dẫn sử dụng và kiểm thử](README.md)
- [Cách nhập và sao lưu](docs/IMPORT_EXPORT_GUIDE.md)

## Khảo sát trước khi triển khai

Đã đọc lại Master Prompt, yêu cầu Phase 2–5 và source React hiện có. Không có AGENTS.md riêng. Kiểm thử nền đạt 13/13.

- Giữ giao diện, thẻ 3D, thao tác bàn phím và cảm ứng, Web Speech, bốn theme, ảnh, React Router, thành phần dùng chung và nội dung tốt của Phase 1. Giữ nguyên Folio.html.
- Trước thay đổi, 8 chế độ dùng mảng tĩnh. Chủ đề, từ và bài học chưa sửa được. Câu điền từ giả định luôn có ví dụ. Lịch sử và hàng đợi hôm nay có dữ liệu minh họa. Điểm, câu sai và vị trí học trong Zustand chưa lưu qua reload. Đúng một lần sẽ xóa lỗi. Chưa có FSRS, phân tích, luyện TOEIC hoặc trao đổi dữ liệu.
- Đang làm Phase 2. Tách dữ liệu gốc khỏi tiến độ theo ID. Dexie quản lý transaction. Tách riêng dữ liệu nội dung, phiên học, sự kiện, trạng thái ôn và tùy chọn. Ưu tiên xóa mềm, nhập có xem trước, khôi phục có kiểm tra và rollback.
- Còn lại Phase 3, Phase 4, Phase 5, bộ nội dung, kiểm thử hành trình và tài liệu.

## Phase 2

- Đã nối thư viện và 8 chế độ với Dexie. Tạo và sửa nhanh, chọn bìa, danh sách phân trang, chọn nhiều, tìm không dấu, thùng rác, lưu giọng thực có trên thiết bị. Thẻ thiếu ví dụ được loại khỏi điền từ. Từ trùng nghĩa được loại khỏi ghép cặp.
- Đã có nhập CSV, TSV, Anki, JSON, dán, xem trước, kiểm tra trùng, xuất và khôi phục có transaction. Bản sao lưu không hợp lệ bị từ chối trước khi thay thế. Không ghi lại dữ liệu nguồn của Folio.html.
- Build, lint và 19/19 kiểm thử đạt. Đã mở thư viện, thẻ và trao đổi dữ liệu bằng Chromium trong hồ sơ trống. Các kiểm tra trình duyệt đầy đủ, lịch thật, nội dung bổ sung và phần trao đổi bài học, TOEIC sẽ tiếp tục ở các bước sau.
- Đang làm Phase 3, bổ sung tiến độ từng bước và nội dung có cấu trúc.

## Phase 3

- Đã thêm lộ trình, bài cá nhân, tiến độ từng bước, ví dụ và thành phần câu có chú giải, tra từ, bài tập và kiểm tra cuối bài, tự đánh giá dịch và viết lại câu. Nhập JSON bài học và bài tập, giữ bài tích hợp khi tạo bản cá nhân.
- Build, lint, 20/20 kiểm thử đạt. Đã mở thư viện và bài Word Forms trong Chromium. Việc biên soạn thêm bài và kiểm tra liên kết toàn thư viện nằm ở bước bổ sung nội dung.
- Phase 4 bắt đầu với API chính thức của ts-fsrs 6.0.1. Phiên bản thư viện và phiên bản mô hình khác nhau. Dùng DefaultScheduler mặc định FSRS-7, preview trước khi chọn và review khi ghi.

## Phase 4

- Thẻ và lịch sử FSRS được ghi cùng transaction, khóa theo lượt và ID. Quiz và luyện trước hạn không thay lịch. Đã thay toàn bộ lịch sử minh họa bằng dữ liệu thực. Hàng đợi, ôn nhanh ngữ pháp, buổi học, báo cáo, sổ lỗi có lọc và phân tích đã kết nối.
- Kiểm thử 23/23, build và lint đạt. Chromium xác nhận đánh giá, tạm dừng, tải lại, quay đúng thẻ 2/10 và tổng kết ghi nhận 1 từ mới. Đã bổ sung ghi thời gian ngay trước tạm dừng để tránh hụt phần dưới 5 giây. Build có cảnh báo kích thước gói chính, sẽ xử lý khi hoàn tất nội dung.
- Đang triển khai Phase 5 rồi bổ sung và kiểm định nội dung.

## Phiên tiếp tục ngày 18/12

- Đã đọc lại Master Prompt và đối chiếu yêu cầu Phase 2–5 với mã nguồn. 23 kiểm thử và lint đạt khi bắt đầu. Mã giao diện TOEIC đã có nhưng chưa có nội dung trong database. 30 từ, 3 bài và 5 tệp mẫu hiện hữu. File Folio.html gốc có SHA-256 7a002931ea0b60058314c51acfeff8340a9afe5a347c6bdee0bc552961c3ee1c.
- Ưu tiên hoàn tất ngân hàng bài học và kiểm định trước khi cập nhật thư viện bằng ID. Sau đó kiểm thử khôi phục, các chế độ học, buổi học, giao diện, tải lớn và hoàn thiện tài liệu.
- Đã biên soạn 200 từ, 10 bộ, 22 bài ngữ pháp, 110 câu luyện và 44 câu cuối bài. Đã kiểm tra IPA với IPA Dictionary và đối chiếu 20 mục Anh thiếu bằng eSpeak NG. Tạo 7 bìa mới và một bìa tùy chọn. Kiểm tra sao lưu phát hiện trùng lựa chọn khác hoa thường ở bài so sánh. Đã sửa, 23/23 đạt.

## Phase 5 và kiểm tra trình duyệt

- Ngân hàng câu hỏi gồm 100 câu Part 5 thuộc 14 chủ điểm và 10 đoạn Part 6 với 40 câu. Đã nối bài học, từ, luyện, thi, đếm ngược, lưu câu, phân tích kết quả và sổ lỗi. Bổ sung hai tệp mẫu TOEIC và dùng chung cơ chế làm bài có thời gian cho kiểm tra từ vựng.
- Kiểm tra nội dung bằng npm run validate đã phát hiện và sửa ID bộ từ trùng từ delivery. Tách nội dung tải lần đầu thành các gói riêng. Build không còn cảnh báo kích thước.
- Lần chạy Playwright đầu phát hiện điều hướng trước khi Dexie cập nhật, ghi điểm muộn so với màn hình kết quả và hai vấn đề đợi trạng thái trong kiểm thử. Sau khi sửa, cả sáu hành trình đạt trong Chromium ở địa chỉ thử độc lập.
- Đang kiểm tra responsive, các tệp mẫu, dữ liệu không hợp lệ, độ bền và hiệu năng thư viện lớn. Tài liệu và kiểm thử cuối đang chờ.

## Kiểm tra chéo và hoàn thiện luồng học

- Chạy riêng các nhóm Playwright, 6 hành trình, 5 bài kiểm tra chế độ và 7 kích thước màn hình đều đạt. Các hồ sơ Chromium và bản IndexedDB giả lập dành riêng cho kiểm thử. Xác nhận cả 8 chế độ từ vựng, Anki, HTML dưới dạng văn bản, các mẫu JSON, thi hết giờ, tự đánh giá ngữ pháp và Web Speech mô phỏng. Máy chạy Chromium chưa có giọng tiếng Anh.
- Thử nhập 3.000 từ vào thư viện khởi đầu, phát hiện trùng khi nhập lần hai. Kiểm tra chuyển database v1 lên v2, cập nhật nội dung và khôi phục thất bại giữa transaction. Dữ liệu gốc vẫn còn.
- Sửa tình huống mở thẳng bài tập được coi là đã đọc lý thuyết. Ghi các bước riêng biệt, giữ ảnh chụp câu sai khi luyện đúng, đưa người học từ kết quả sang đúng bài ôn. Tách liên kết gợi ý trong đề thi khỏi số từ và bài đã học thực tế.
- Sửa trường hợp hàng đợi của buổi trước ảnh hưởng đến buổi tiếp theo. Kiểm tra riêng việc giữ vị trí ở bộ từ cá nhân. Bổ sung các nhóm từ chưa nhớ, từ thường sai và kiểm tra tổng hợp. Giữ IPA Anh khi chỉ cập nhật IPA Mỹ. Bảo vệ dữ liệu khi nhập từ trùng nghĩa và nhập thêm bài tập.
- Đã đạt 40/40 kiểm thử Vitest. Đang chạy gộp Playwright, bổ sung kiểm tra tạo và sửa bài cá nhân, mở phiên tiếp theo, hoàn thiện hướng dẫn và kiểm tra định dạng.

## Nghiệm thu ngày 18/12/2026

- Kiểm tra mới phát hiện đổi trang ngay sau khi chuyển thẻ có thể xảy ra trước lúc IndexedDB ghi xong dấu trang. Đã chờ giao dịch hoàn thành rồi mới đổi thẻ. Kiểm tra lại độc lập 5/5 lần đạt. Đã thêm kiểm thử đóng hẳn tiến trình Chromium, chạy lại trên cùng hồ sơ thử nghiệm và xác nhận tiếp tục ở thẻ thứ hai, giữ đúng lịch ôn lẫn tổng kết.
- Phiên bản bộ khởi đầu 4 có liên kết từ theo ngữ cảnh bài tập, bổ sung liên kết của approve và approval. Hai thẻ cùng cách viết có thể nhập cập nhật theo đúng nghĩa. Dòng chưa xác định được thẻ đích sẽ báo lỗi. Báo cáo ngày tính cả bài lý thuyết tự học, lưu ngày theo thiết bị.
- Đã cập nhật README, ảnh trang Hôm nay và 5 tài liệu về kiến trúc, dữ liệu, trao đổi tệp, biên soạn nội dung và lịch ôn. 31 liên kết nội bộ trong các tài liệu đều có đích. Bảy mẫu tại `templates/` đã qua kiểm tra nhập.
- Lượt chạy gộp trước đó bị ngắt khi đã có 17 bài đạt. Cấu hình Playwright hiện chạy các hồ sơ độc lập trên 3 worker. Đã chạy lại từ đầu và hoàn tất toàn bộ. Không có lỗi console nghiêm trọng trong các luồng đã kiểm tra. Cảnh báo NO_COLOR của tiến trình Node chỉ liên quan màu chữ trong terminal.

| Kiểm tra cuối | Kết quả |
| --- | --- |
| `npm run format:check`, `npm run lint` | Đạt |
| `npm run validate` | 10 bộ × 20 từ, 22 bài ngữ pháp với 110 câu luyện và 44 câu kiểm tra, 100 câu Part 5 và 10 đoạn × 4 câu Part 6 |
| `npm run test` | 42/42 đạt |
| `npm run build` | Đạt, Vite 8.4.4, gói chính 485,05 kB trước nén |
| `npm run test:e2e` | 21/21 đạt trong Chromium, 34,1 giây. Dùng Chromium đã có tại máy và các thư viện hệ thống trong thư mục tạm riêng |
| `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` | HTTP 200. Đã mở trang Hôm nay, đánh giá thẻ, xem trang luyện TOEIC và bảy mẫu tại trang dữ liệu |
| Bảo toàn bản gốc | SHA-256 của Folio.html trùng giá trị ban đầu |

Kiểm tra responsive đạt ở 1920 × 1080, 1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844 và 360 × 800. Phân bổ cả bốn theme và hai chế độ sáng tối của hệ điều hành. Có thử rút chiều cao vùng nhập xuống 430 px khi đang nhập trên hai kích thước điện thoại.

## Phạm vi còn lại

Không còn hạng mục triển khai mở trong phạm vi Phase 2–5 đã yêu cầu. Lộ trình ghi các chủ điểm ngoài 22 bài hoàn chỉnh trong [CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md). Nội dung TOEIC tự biên soạn, không quy đổi điểm thi. Dịch và viết mở có đáp án gợi ý để tự đánh giá. Chưa kiểm chứng bằng thiết bị di động và giọng đọc thật hoặc qua thẩm định ngôn ngữ độc lập. Dữ liệu thuộc từng hồ sơ trình duyệt và địa chỉ chạy, cần chủ động tải bản sao lưu.

## Nâng cấp lộ trình

### 1 · Khảo sát sản phẩm, trải nghiệm và nội dung

Đã rà source, tài liệu, tệp mẫu và dữ liệu. Kiểm tra bản v4 đạt validate, 42/42 Vitest và 21/21 Playwright. Mở thêm Chromium desktop và điện thoại mô phỏng, thử vào buổi đầu, lật, đánh giá, tạm dừng, tải lại, xem ngữ pháp và lịch. Học viên mới nhận “approve”, chưa chọn trình độ, danh sách ngữ pháp và kế hoạch không cùng chủ đề. Nút hoàn tất chưa đòi hỏi bài làm. Có hai nút tiếp tục khi tạm dừng. Xem [kiểm toán nội dung](docs/CONTENT_AUDIT.md).

### 2 · Khung chương trình

Đã dựng 26 Unit A1–C1 cùng 3 Unit TOEIC, mục tiêu, thứ tự, điều kiện chuyển bậc và màn hình lộ trình. Kiểm tra 45/45 Vitest. Đã mở A1, A2 và C1 trong Chromium, xem desktop 1440 và mobile 360. Danh sách ID học liệu cần được bổ sung và xác thực ở bước 3.

### 3 · Học liệu

Thêm 175 từ có IPA, câu song ngữ và cụm từ, 10 bài, 145 câu theo Unit. Hai ID travel và hotel trùng ID bộ, đã tách. Đánh giá lại cấp từng nghĩa trong 200 từ cũ và lọc liên kết ngữ pháp ngoài ngữ cảnh. Giữ nguyên schema v2, thêm bản lưu trước khi nâng cấp nội dung, xử lý khôi phục bản v2 thiếu học liệu. Validate và 46/46 Vitest đạt. Đã mở lộ trình, thẻ name và phân tích đảo ngữ trên Chromium.

### 4 · Buổi học cá nhân

Nối tiến độ Unit với mục tiêu và kế hoạch, ôn FSRS, bài viết, vận dụng, kiểm tra nhanh, cuối buổi, cuối Unit và tổng hợp. Theo dõi năm dạng bằng chứng ở chi tiết từ. Phát hiện quên giảm tải khi số từ còn lại ít hơn sức chứa, đã điều chỉnh. 49/49 Vitest, 21/21 Playwright đạt, build và lint đạt. Thử thêm A1 → A2 → TOEIC ở 390 px, tạm dừng câu 2, trở lại, nộp bài và xem lỗi. Còn cảnh báo kích thước gói chính ở bước này.

### 5 · Giao diện, chuyển động và âm thanh

Giữ bộ tranh và 4 bảng màu. Điều chỉnh lớp giấy, bóng, trạng thái focus, chuyển động phản hồi và thêm sáu tín hiệu Web Audio có âm lượng riêng. Trên 360 × 800, đã thu gọn điều hướng trong lượt thẻ của kế hoạch để cả bốn nút tự đánh giá hiện trong màn hình. Đã xác nhận tải lại đúng URL khi tạm dừng không cho trả lời ngoài buổi, kiểm tra phản hồi sai và phát thử/tắt âm bằng Chromium. Lint, build, 49/49 Vitest và 8/8 Playwright về khôi phục và kích thước đạt. Tải trang Hôm nay khi cần giúp gói chính dưới ngưỡng cảnh báo 500 kB.

### 6 · Kiểm tra chức năng và sửa lỗi

Kết quả lần chạy đủ đầu tiên là 29/29 Playwright trên Chromium. Đã xem ảnh desktop và mobile, chạy luồng ngoài bộ kiểm thử và kiểm tra cỡ chữ 110% tại 320, 360, 390, 740, 768, 861, 960, 1.024 và 1.190 px. Không thấy tràn ngang ở Hôm nay, Lộ trình, bài ngữ pháp và kiểm tra nhanh trong mẫu này. Có thêm 8 kịch bản tại [course.e2e.js](e2e/course.e2e.js).

| Phát hiện | Đã sửa và kiểm tra |
| --- | --- |
| Kế hoạch lấy từ văn phòng dù mới bắt đầu, thứ tự ngữ pháp độc lập | Chọn Unit còn thiếu theo điểm xuất phát, đích học và tiến độ. Hồ sơ mới bắt đầu bằng name. Thư viện hiển thị phần luyện trong Unit đã đạt |
| Có thể bấm xong khi chưa làm, hoặc dùng URL để vào bài tổng hợp sớm | Chỉ ghi hoàn thành khi nộp hoạt động. Bỏ qua không cộng tiến độ. Kiểm tra điều kiện ngay khi mở URL |
| Hàng đợi cũ có thể khác số từ của buổi ngắn | Kiểm tra ID của nhóm tạm trước buổi mới. Giữ dấu trang của bộ riêng. Thử đổi thời lượng, đổi đích, tạm dừng và khôi phục từ tệp |
| Trang đang dừng có hai nút tiếp tục và có thể tương tác sau tải lại | Chỉ một nút tiếp tục tại Hôm nay. Chặn trả lời ở URL bước đang dừng. Kiểm tra bản nháp còn nguyên sau khôi phục |
| Nút đánh giá nằm dưới thanh điều hướng ở 360 px | Thu gọn đầu trang ở lượt thẻ có hướng dẫn. Kiểm tra vị trí thực tế của bốn nút sau lật. Đưa kiểm tra nhanh lên cạnh lựa chọn cấp trên điện thoại |
| Dễ nhầm chính tả với biến thể của câu. Ví dụ xếp từ có thể lộ mẫu tự viết | Chấm chính tả riêng. Tách ví dụ dạy, xếp từ và đặt câu. Ràng buộc trật tự, thêm nút sửa câu, gợi ý vị trí always và kiểm tra từ bắt buộc |
| Điểm thư viện mới thấp hơn có thể khóa lại Unit | Tra các lần kiểm tra đầy đủ từng đạt, giữ trạng thái ôn lại ở thư viện. Thêm kiểm thử, đạt 53/53 Vitest |
| Ôn ngữ pháp đến hạn có thể tiếp tục ngoài số bài đã chọn | Chốt nhóm ID khi bắt đầu, hiện bước tiếp theo sau lượt đánh giá cuối cùng |
| Sao lưu thiếu kiểm tra liên kết mới, báo cáo riêng thiếu một số thông tin | Kiểm tra ID Unit, từ, điểm và giới hạn câu. Thêm lịch sử lỗi đầy đủ và các lần làm theo Unit vào mục xuất tương ứng |

Hai kịch bản lúc đầu chọn sai nhãn của hộp chọn và một kịch bản tải lại khi thao tác tắt âm chưa ghi xong. Đã chuyển sang tên truy cập của điều khiển, kiểm tra trạng thái giao diện và bản ghi IndexedDB trước khi kiểm tra độ bền sau tải lại. Trình duyệt chỉ đọc dữ liệu bài sinh ngẫu nhiên để chọn đáp án, nhập và nộp qua giao diện.

### 7 · Rà soát và tài liệu

Cập nhật [README](README.md), [kiến trúc](docs/ARCHITECTURE.md), [dữ liệu](docs/DATA_SCHEMA.md), [hướng dẫn nội dung](docs/CONTENT_GUIDE.md), [kiểm toán](docs/CONTENT_AUDIT.md), [chương trình](docs/CURRICULUM.md), [quy tắc ôn](docs/REVIEW_ALGORITHM.md), [nhập và xuất](docs/IMPORT_EXPORT_GUIDE.md) cùng nhật ký này. Đã xem bảy ảnh chụp từ bản production và kiểm tra các liên kết tệp nội bộ.

Thử thêm ngoài bộ Playwright tự động bằng cách build bản gốc v4, dùng Chromium với hồ sơ tách biệt và mở v5 cùng origin. Ở v4, đổi sang Chàm, chọn 20 phút, đánh giá approve, dừng tại meeting và xuất bản đầy đủ. Ở v5, bản trước cập nhật khớp từng bản ghi cả 13 bảng. Bản sau cập nhật có 375 từ và 32 bài. Đối chiếu các bảng thẻ, lượt ôn, buổi học, dấu trang, cấu hình, tiến độ, kết quả, câu trả lời và lỗi, tất cả giữ nguyên. Tiếp tục được tại meeting. Sau kết thúc, kế hoạch A1 còn 9 từ mới theo giới hạn cũ 10 và một thẻ đã học trong ngày. Tệp Folio.html giữ nguyên.

## Nghiệm thu v5

| Kiểm tra | Kết quả ngày 18/12/2026 |
| --- | --- |
| Kiểm tra nội dung | Đạt. 17 bộ, 375 từ, 32 bài, 224 câu ngữ pháp, 29 Unit, 145 câu theo Unit, 140 câu TOEIC. Đã trừ 20 câu dùng chung khi thống kê gộp |
| Vitest | 53/53. Hai tệp kiểm tra logic và dữ liệu có 22 ca. Tệp kiểm tra cơ sở dữ liệu và tích hợp có 31 ca, dùng fake-indexeddb |
| Playwright | 29/29 trên Chromium, gồm 8 ca lộ trình, 8 luồng thư viện và dữ liệu, 5 ca chế độ học, 1 ca đóng mở hồ sơ, 7 kích thước màn hình |
| Build, lint, Prettier | Đạt. Bản production tạo được, gói chính khoảng 494 kB trước nén |
| Sao lưu và FSRS | Thử nâng từ bản gốc, khôi phục phiên dở, từ chối bản sai ID, thử tình huống hoàn tác. Sau 10 thẻ và 21 câu A1 có đúng 10 lịch và 10 lượt ôn. Kiểm tra đến hạn dùng đồng hồ Chromium giả lập |
| Âm báo | Kiểm tra phát nốt qua Web Audio cho đúng, sai, thẻ, bài học, bài thi và mục tiêu ngày, không phát lúc mở, tắt và lưu âm lượng. Web Speech có kiểm thử mô phỏng |

**Ảnh chụp** dùng cửa sổ desktop 1440 × 900, có ảnh cuộn toàn trang, và điện thoại mô phỏng 390 × 844. Hồ sơ mới, nội dung khởi đầu và thao tác qua giao diện. Ảnh phản hồi cố ý chọn sai để xem giải thích.

| Màn hình | Máy tính | Điện thoại |
| --- | --- | --- |
| Hôm nay | [Buổi đầu](docs/today-current.png) | [Mục tiêu và kiểm tra nhanh](docs/today-mobile.png) |
| Lộ trình | [Toàn bộ A1](docs/path-desktop.png) | [Chọn cấp và xem tiến độ](docs/path-mobile.png) |
| Trong buổi | [Ngữ pháp](docs/lesson-desktop.png) | [Đánh giá thẻ](docs/cards-mobile.png) · [Sửa câu sai](docs/feedback-mobile.png) |

### Giới hạn và ưu tiên tiếp theo

1. A1 và A2 có 8 Unit mỗi cấp. B1, B2 và C1 có 4, 3 và 3 Unit. Bài ngắn đánh giá một phần kiến thức. Chưa có kết quả chuẩn hóa CEFR hoặc quy đổi điểm TOEIC. Ưu tiên duyệt song ngữ từng mục A1–A2 và thử với người học mới trước khi mở rộng.
2. Câu tự viết do người học tự đánh giá, còn phần kiểm tra nhanh có 3 câu cố định về nội dung. Cần nhiều đề tương đương, viết đoạn và phản hồi chuyên môn. TOEIC hiện giới hạn Part 5–6. Chưa có đánh giá nói và nghe.
3. Đã kiểm tra Chromium trên Linux và viewport điện thoại mô phỏng. Chưa kiểm tra thiết bị cầm tay thực, Safari, Firefox, giọng đọc thật hoặc mức dễ chịu của âm thanh trong buổi dài.
4. Dữ liệu chỉ nằm trong trình duyệt, bản trước cập nhật cùng nơi lưu trữ. Cần giữ bản tải xuống riêng. Lịch sử lớn có thể tăng thời gian tổng hợp và dung lượng bản sao. Cần đo với hồ sơ học nhiều tháng.
