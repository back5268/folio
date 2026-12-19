# Kiến trúc Folio

Ứng dụng React 19 và Vite chạy trên máy cá nhân. React Router chia màn hình theo tính năng. Các trang dùng chung Inter, Lora, Tailwind, biến CSS, Lucide, Motion và hiệu ứng lật CSS 3D của Phase 1. Bốn bảng màu là Xanh thông, Chàm, Đất nung và Xanh sương. Ảnh WebP, font và nội dung khởi đầu nằm trong dự án.

## Đường đi của dữ liệu

1. `src/main.jsx` gọi `bootstrap` để mở Dexie, cập nhật nội dung theo phiên bản và đọc tùy chọn, dấu trang. `resumeSession` đưa buổi đang học về trạng thái tạm dừng sau khi tải lại. Thời gian đóng trình duyệt không cộng vào buổi.
2. `src/hooks/useCatalog.jsx` dùng truy vấn trực tiếp của Dexie để cung cấp các bộ, từ và bài đang dùng. `readCatalog` nhóm theo bộ và lập chỉ mục ID cho tra cứu. Từ xóa mềm nằm ngoài kết quả.
3. `src/App.jsx` điều phối trang. Các màn hình Hôm nay, Lộ trình, hoạt động trong Unit, từ vựng, ngữ pháp, ôn tập và dữ liệu, cùng phần luyện TOEIC được tải theo nhu cầu. `src/components` chứa hộp thoại, biểu mẫu, tra từ và điều hướng.
4. Các mô-đun trong `src/features` nhận thao tác. `src/services` xử lý sinh đề, chuẩn hóa đáp án, chấm điểm, parser, validation, lịch FSRS, kế hoạch và báo cáo. `src/repositories` kiểm tra quan hệ giữa bản ghi và quản lý giao dịch ghi nhiều bảng. Một số truy vấn đọc trực tiếp ở màn hình dùng `useLiveQuery` để cập nhật tức thì.
5. Zustand trong `src/stores` giữ tùy chọn đang dùng, thông báo, dấu trang và buổi đang mở. Bản bền vững nằm trong IndexedDB. Có thể làm mới giao diện từ cơ sở dữ liệu sau khi nhập và khôi phục.

## Tính năng và đường dẫn

Các đường dẫn dưới đây là đường dẫn nội bộ của React Router. `HashRouter` đặt chúng sau dấu `#`, ví dụ `/folio/#/lo-trinh?bac=A2` trên GitHub Pages. Giữ nguyên đường dẫn nội bộ khi tạo liên kết, lưu dấu trang và so khớp bước học. Vite quản lý tiền tố tài nguyên tĩnh qua `base`.

| Đường dẫn | Mã phụ trách |
| --- | --- |
| `/` | `features/today`, kế hoạch, thẻ trong ngày, thời lượng, điều khiển buổi học |
| `/lo-trinh` | `features/path/LearningPath.jsx`, cấp, Unit, bài tiên quyết và điều kiện hoàn thành. Tham số `bac` và `unit` cho phép mở đúng mục |
| `/lo-trinh/:id/:stage` | `features/path/Activity.jsx`, bài theo Unit, tổng hợp theo cấp, sửa lỗi hoặc luyện 5 kỹ năng theo từ |
| `/tu-vung/:deckId?/:mode?` | `features/vocabulary`, quản lý bộ và từ, bộ lọc, thẻ, ghép cặp và luyện tập |
| `/ngu-phap/:lessonId?/:step?` | `features/grammar`, lộ trình, trình soạn, phân tích và từng bước |
| `/on-tap` | `features/review`, thẻ đến hạn, lỗi, ôn bài, lịch sử, thống kê |
| `/on-tap/toeic` | `features/practice`, chọn đề, bài kiểm tra, đồng hồ, lời giải |
| `/on-tap/tong-ket?id=…` | `features/today/Session.jsx`, tổng kết buổi học theo ID |
| `/du-lieu` | `features/exchange`, nhập, xem trước, xuất, sao lưu và khôi phục |

`features/settings` dùng chung trong hộp thoại cài đặt và tùy chọn thẻ. `Quiz` xử lý bài luyện thường và sổ lỗi. `Exam` dùng chung cho kiểm tra từ vựng và luyện TOEIC.

## Từ chương trình đến buổi học

- [path.js trong data](../src/data/path.js) khai báo cấp và Unit. Unit trỏ tới ID trong cùng danh mục với thư viện. Việc sửa từ trong thư viện có thể thay đổi đề tạo lần sau. Khi thiếu ID do xóa, màn hình Unit hướng dẫn khôi phục. Không tự tạo bản sao từ hay thẻ.
- [courseProgress](../src/services/path.js) tính phần còn thiếu từ những lần nộp và điểm ngữ pháp. Dùng cùng phép tính ở lộ trình, kiểm tra quyền mở bài và kế hoạch. [useDaily](../src/hooks/useDaily.js) đọc lịch, bài đã làm, lỗi và các lượt viết đúng theo chỉ mục ID từ trong Unit hiện hành. [dailyPlan](../src/services/plan.js) lập danh sách bước và ước lượng phút.
- [courseActivities.js](../src/services/courseActivities.js) chọn đề theo mục đích. `Quiz` phản hồi từng câu, `Exam` chấm bài sau khi nộp, `Flashcards` gọi lịch FSRS khi tự đánh giá. Dùng lại ba thành phần này giữ nhất quán cách lưu câu, lỗi và lịch ôn trong cả thư viện và Unit.
- [sessions.js](../src/repositories/sessions.js) chốt bước, ID và thời lượng lúc bắt đầu. [NextStep.jsx](../src/features/today/NextStep.jsx) chuyển bước và đến tổng kết. `completeActivity` chỉ đánh dấu khi hoạt động đúng đường dẫn của bước hiện hành đã kết thúc. Đạt Unit và hoàn tất hoạt động được tính riêng. Đổi mục tiêu giữa buổi có hiệu lực ở kế hoạch sau.
- Chương trình, ví dụ và ngân hàng câu theo Unit đi cùng mã nguồn. Tiến độ được tính lại từ ID đã lưu, không cần thêm bảng đồng bộ. Đánh đổi là khi đổi ID hoặc thứ tự phải kiểm tra lại lịch sử và dấu trang của các bản cũ.

## Phản hồi khi học

[feedback.js](../src/services/feedback.js) dùng Web Audio với các chuỗi nốt ngắn cho đúng, sai, thẻ, học xong, nộp bài và đạt mục tiêu từ mới. Chỉ chuẩn bị âm thanh sau tương tác con trỏ hoặc phím đáng tin cậy. Âm báo mục tiêu thay âm thẻ ở lượt đạt chỉ tiêu. Khi tắt, âm lượng bằng 0 hoặc thẻ trình duyệt bị ẩn, hàm phát bỏ qua tín hiệu. Giọng đọc dùng [speech.js](../src/services/speech.js) và Web Speech. Kết quả luôn có phản hồi bằng chữ.

Motion điều khiển chuyển trang. CSS xử lý chuyển động ngắn của hộp thoại, thẻ, đáp án và thanh tiến độ. Tùy chọn giảm chuyển động và `prefers-reduced-motion` tắt hiệu ứng. Giữ các tranh WebP có sẵn. Chỉ hiện trạng thái tải bằng chữ trong lúc chờ dữ liệu.

## Tính nhất quán và hiệu năng

- Mỗi lần đánh giá lưu thẻ và lượt ôn trong một transaction. Nộp bài thi ghi câu trả lời, lỗi, kết quả và gỡ dấu trang trong cùng transaction. Khóa lượt làm ngăn ghi trùng khi thử lại.
- Đổi thẻ chờ ghi xong vị trí. Khi kết thúc buổi, dấu trang của bộ cá nhân được giữ. Các hàng đợi tạm theo kế hoạch được tạo lại cho buổi mới.
- Nội dung v5 thêm học liệu còn thiếu theo ID, cập nhật bài tích hợp và điều chỉnh cấp của từ cũ khớp bản gốc chưa sửa. Xem [cách nâng phiên bản](DATA_SCHEMA.md). Sửa nội dung cá nhân không làm thay đổi ảnh chụp trong lịch sử. Khi chỉnh từ hoặc bài, lượt luyện dở dựa trên câu hỏi cũ có thể bị gỡ để tránh chấm theo đáp án cũ.
- Trang học nạp danh mục vào bộ nhớ và giới hạn số hàng dựng cùng lúc. Kế hoạch truy vấn lượt gần đây theo chỉ mục thời gian. Màn hình thống kê và sao lưu đọc nhiều bảng theo yêu cầu. Kiểm thử nhập 3.000 từ không phải là cam kết giới hạn bộ nhớ cho mọi thiết bị.
- Khi mở rộng sang dịch vụ ngoài, có thể thay repository và các truy vấn đọc bằng lớp đồng bộ theo ID. Cần giải quyết phiên bản, xung đột dữ liệu và bảo mật trước khi đồng bộ. Bản hiện tại trao đổi bằng tệp cục bộ.

## Kiểm chứng

Các kiểm thử logic nằm tại `src/services/practice.test.js` và `src/services/path.test.js`, kiểm thử tích hợp tại `src/tests/database.test.js` và kiểm thử Chromium trong `e2e/`. Xem [hướng dẫn chạy](../README.md) và [tiến độ](../DEVELOPMENT_PROGRESS.md).
