# Dữ liệu và phiên bản

Cơ sở dữ liệu IndexedDB tên `folio-learning`. Định nghĩa chỉ mục và bước nâng cấp nằm tại [db.js](../src/database/db.js). Lược đồ hiện là phiên bản 2. Bản thứ hai thêm chỉ mục `updatedAt` cho từ, `sessionId` cho lượt ôn và câu trả lời, điền ngày cập nhật và danh sách nhãn còn thiếu. Phiên bản nội dung khởi đầu và phiên bản tệp sao lưu được quản lý riêng.

## Quy ước chung

- ID nội dung là chuỗi dài 1–200 ký tự, bắt đầu bằng chữ cái tiếng Anh hoặc số. Các ký tự tiếp theo có thể thêm dấu chấm, gạch nối hoặc gạch dưới. Tránh tên thuộc tính có sẵn của Object. Từ và bài học dùng chung miền ID thẻ. Mỗi câu cần ID riêng trong ngân hàng ngữ pháp và TOEIC.
- Folio sinh UUID cho nội dung mới do người dùng tạo. ID dùng trong câu luyện từ vựng được ghép từ dạng câu và ID từ. Khóa lịch sử có thể gồm cả ID lượt làm và dấu phân cách.
- Thời điểm trong cơ sở dữ liệu là số mili giây tính từ Unix epoch. `createdAt`, `updatedAt` dùng cho nội dung có thể sửa. `at` dùng cho sự kiện. Báo cáo ngày dùng ngày địa phương `YYYY-MM-DD`. `position` xác định thứ tự trình bày khi có.
- `deletedAt` đánh dấu chuyển vào thùng rác. `deletedWith` ghi bộ từ bị xóa cùng để khôi phục đúng nhóm. Lịch sử vẫn tham chiếu đến ID cũ. Chuyển một từ giữ ID, sao chép tạo ID mới.

## Các bảng

| Bảng | Khóa và nội dung |
| --- | --- |
| `decks` | `id`, tên `title`, mô tả `subtitle`, `level`, mã ảnh `cover` |
| `words` | `id`, `deckId`, `en`, `meaning`, `meanings`, `part`, `ipa.us`, `ipa.uk`, `definition`, `example`, `translation`, `examples`, `collocation`, `family`, `synonyms`, `antonyms`, `notes`, `topic`, `tags`, `level`, `favorite` |
| `lessons` | `id`, `title`, `subtitle`, `group`, `level`, `minutes`, `prerequisite`, `goal`, `theory`, `formula`, `use`, `cue`, `comparison`, `example`, `examples`, `parts`, `translation`, `mistake`, `questions`, `final`, `summary`, `builtin` |
| `questions` | Câu TOEIC với `id`, `part`, `topic`, `level`, `options`, `answer`, `lessonId`, `wordId`, lời giải và bản dịch. Part 6 thêm `passageId`, `passage` và `number` |
| `cards` | ID từ hoặc bài, cờ `grammar`, trạng thái và các trường nguyên gốc của ts-fsrs. `due` và `last_review` tương ứng `dueAt` và `lastReviewAt` |
| `reviews` | Khóa lượt và ID thẻ, `cardId`, `at`, `rating`, `due`, `grammar`, `first`, `sessionId`, nhật ký thuật toán `log` |
| `answers` | Câu ở thời điểm trả lời trong `question`, `questionId`, lựa chọn `value`, `correct`, chủ đề, thời điểm và liên kết buổi học nếu có |
| `attempts` | Kết quả hoàn tất theo lượt. Các trường tùy dạng bài gồm `kind`, `title`, `detail`, `lessonId`, `correct`, `total`, `seconds`, `groups`, `flags` |
| `progress` | Khóa ID bài. Bước gần nhất `step`, các bước đã xem `visited`, ngày học `studiedOn`, `theory`, `practiced`, điểm `first`, `last`, `best`, `final`, bộ đếm, ghi chú và yêu thích |
| `mistakes` | Khóa ID câu. Giữ câu và đáp án người dùng ở lần sai gần nhất, `count`, `topic`, `at`, `resolved` và `history` gồm cả lượt luyện lại đúng |
| `sessions` | Buổi có `plan`, `index`, `path`, `completed`, thời điểm, `seconds`, `days`, trạng thái `active`, `paused` hoặc `done`. Tự học lưu theo ngày với `free` |
| `bookmarks` | Khóa là đường dẫn học, `value` lưu vị trí thẻ, lượt ghép, bản nháp câu hỏi, bài kiểm tra và thời hạn tùy chế độ |
| `settings` | `preferences` chứa cấu hình. `savedQuestions` chứa ID câu TOEIC đã lưu |
| `meta` | Dấu phiên bản nội dung `starter` và bản lưu nội bộ `before-update`. Không đưa bảng này vào bản sao lưu của người học |

Chủ đề, nhãn và bài tập ngữ pháp đi cùng bản ghi nội dung. Ví dụ song ngữ là cặp chuỗi tiếng Anh và tiếng Việt. Xem [quy ước soạn bài](CONTENT_GUIDE.md).

## Học liệu v5 trên IndexedDB v2

Bản này giữ các bảng và chỉ mục v2. Khi mở hồ sơ có phiên bản `starter` trước v5, [seed](../src/repositories/catalog.js) lưu 13 bảng vào `meta.before-update.backup` trước khi thêm học liệu, trong cùng giao dịch. Bản lưu cần thêm dung lượng. Nếu ghi lỗi, giao dịch hoàn tác và ứng dụng báo lỗi mở dữ liệu. Không xóa database hoặc tạo tiến độ mẫu. Bản sao này cùng nằm trong hồ sơ và có thể được tải xuống tại **Dữ liệu của bạn**.

Bộ, từ, bài và câu TOEIC được bổ sung theo ID còn thiếu. Bài `builtin` có thể nhận nội dung mới cùng ID. Chỉ điều chỉnh cấp của từ có mốc sửa bằng mốc tạo, đúng bộ, mặt chữ, nghĩa và nhãn gốc của bộ. Các từ cá nhân, thẻ, lịch sử và ngày đến hạn được giữ lại. Từ có sửa đổi trước đó có thể giữ nhãn cũ.

| Vị trí | Dữ liệu mở rộng |
| --- | --- |
| `settings.preferences` | `start` trong A1–C1, `target` thêm TOEIC, `sound` mặc định bật, `volume` từ 0–100 mặc định 35. Hồ sơ mới có `newLimit=30`. Khi nạp, cấu hình cũ ghi đè từng giá trị mặc định |
| `sessions.plan[]` | `courseId` là ID Unit hoặc cấp. `ids` có thể là từ, ngữ pháp hay lỗi tùy bước. `completed` lưu chỉ số bước đã nộp, bắt đầu từ 0 |
| `attempts` | `courseId`, `kind` gồm `recall`, `rule`, `sentence`, `unit`, `exit`, `placement`, `level`. `recalled` chứa ID đã viết đúng. `produced` ghi tự đánh giá câu bắt buộc. `subset` phân biệt lượt làm lại một phần. Bài luyện riêng kỹ năng và sửa lỗi có thể thiếu `courseId` |
| `answers.question` | `requiredWord` dùng cho câu tự viết. `wordId`, `type`, `lessonId` và `at` của lượt trả lời giúp tách năm kỹ năng khỏi điểm ngữ pháp |
| `bookmarks` | Chấp nhận đường dẫn `/lo-trinh/…`, danh sách câu đã trộn và bản nháp, hoặc đề thi có chỉ số, đáp án tạm, cờ và hạn nộp |

Các trường mới là tùy chọn để đọc được tệp cũ. Khi có `courseId`, kiểm tra ID tồn tại, điểm là số nguyên từ 0 đến tổng, nhóm từ viết đúng thuộc Unit và có trong bảng từ. [Định nghĩa chương trình](../src/data/path.js) nằm trong ứng dụng. Không lưu phần trăm hoàn thành như một số độc lập.

## Tệp trao đổi

Bản sao lưu có `format` bằng `folio-backup`, `version` bằng số 2, `contentVersion` bằng 5 với bản xuất mới, `exportedAt` và `tables` gồm 13 mảng dữ liệu người dùng. Mỗi mảng xuất hiện cả khi trống. Tệp có thể chứa ghi chú tự do và lịch sử, được lưu ở dạng văn bản JSON. Kiểm tra kiểu và liên kết trong [validation.js](../src/services/validation.js). Đọc tệp, kiểm tra và xem trước tách biệt với ghi vào IndexedDB.

Báo cáo ngày có `day`, `topics`, `added`, `learned`, `weak`, `repeated`, `lessons`, `errors`, `answers`, `attempts`, `reviews`, `progress`, `upcoming`. Các sự kiện được lọc theo ngày. Thông tin nội dung, tiến độ, mức nhớ và lịch tiếp theo lấy theo thời điểm xuất. Mục thêm trong ngày có thể bao gồm dữ liệu khởi đầu. Liên kết giải thích trong một câu TOEIC không tự tạo lượt học từ hay bài.

`localStorage` giữ bộ đệm giao diện `folio.ui.v2`. Ứng dụng có thể đọc tùy chọn và sao của Phase 1 tại `folio.preferences.v1`. Nếu tìm thấy các bộ tiếng Anh cũ tại `folio.offline.v2`, trang dữ liệu cho phép xem trước để nhập. Ứng dụng giữ nguyên hai khóa cũ. `sessionStorage` chỉ dùng cho thông báo tạm sau khi khôi phục.
