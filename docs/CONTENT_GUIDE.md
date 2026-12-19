# Soạn và mở rộng nội dung

Dùng biểu mẫu trong Folio cho thay đổi hằng ngày. Dùng [tệp mẫu](../templates/) để chuẩn bị nhiều nội dung bên ngoài. Bạn có thể xuất một bộ từ, bài ngữ pháp hoặc ngân hàng đề sang JSON rồi tìm trường `id` để liên kết nội dung mới.

## Bộ từ và từ vựng

- Vào **Từ vựng → Tạo bộ từ**. Đặt tên, chọn bìa, trình độ và mô tả. Mở bộ và chọn **Thêm từ**. Từ tiếng Anh và nghĩa tiếng Việt là hai trường bắt buộc.
- Trong **Thông tin chi tiết**, bổ sung từ loại, định nghĩa, IPA Mỹ và Anh, ví dụ, bản dịch, cụm từ, ghi chú, chủ đề, nhãn và CEFR. Dùng dấu chấm phẩy giữa các nghĩa phụ hoặc thành viên của họ từ. Mỗi ví dụ phụ viết trên một dòng theo mẫu `I have a ticket. | Tôi có vé.`
- Viết ví dụ chính chứa nguyên từ hoặc cụm từ đúng một lần và có ngữ cảnh xung quanh. Khi thiếu câu phù hợp, Folio bỏ qua từ đó ở chế độ điền từ. Với cụm từ nhiều cách hiểu, ghi chú rõ nghĩa cần học. Không dùng hai đáp án đồng nghĩa trong cùng một câu trắc nghiệm.
- Chọn từ trong danh sách để xem chi tiết, lịch ôn và sửa. **Chọn nhiều** để chuyển, sao chép, gắn nhãn, đánh sao hoặc xóa. Sau xác nhận xóa, có thể khôi phục ở **Từ vựng → Thùng rác**.

## Bài ngữ pháp

Vào **Ngữ pháp → Tạo bài học**. Nhập lý thuyết, công thức, cách dùng, dấu hiệu, cấu trúc dễ nhầm, ví dụ song ngữ, lỗi mẫu và tổng kết. Chọn **Thêm bài tập** để tạo câu luyện hoặc kiểm tra. Cần ít nhất một câu luyện. Muốn sửa, mở bài cá nhân và chọn **Sửa bài**.

Khi soạn JSON, bắt đầu từ [grammar-template.json](../templates/grammar-template.json). Tạo ID bài mới, sửa các `lessonId` cho khớp và đổi ID của từng câu. Trường `example` là ví dụ chính. Trường `examples` chứa các cặp câu và bản dịch. Trường `mistake` chứa câu sai, câu đúng và lý do. Dùng `questions` cho phần luyện, `final` cho kiểm tra cuối bài. Khi bổ sung vào bài có sẵn, dùng [exercises-template.json](../templates/exercises-template.json).

### Phân tích câu

Mỗi phần tử của `parts` gồm cụm tiếng Anh, mã vai trò, giải thích, ID từ hoặc `null`, rồi nghĩa cụm tiếng Việt. `translation` ở cấp bài chứa bản dịch cả câu. Mẫu sau sử dụng các từ trong thư viện khởi đầu.

```json
[
  ["The manager", "S", "Cụm danh từ chỉ người thực hiện hành động.", "manager", "người quản lý"],
  ["approved", "V", "Động từ ở quá khứ đơn.", "approve", "đã phê duyệt"],
  ["the proposal.", "O", "Đối tượng được phê duyệt.", "proposal", "bản đề xuất"]
]
```

| Mã | Vai trò |
| --- | --- |
| `S`, `V`, `O`, `C` | Chủ ngữ, động từ, tân ngữ, bổ ngữ |
| `Adj`, `AdvWord`, `Adv` | Tính từ, trạng từ, trạng ngữ |
| `Prep`, `Clause`, `N`, `Det` | Giới từ, mệnh đề, danh từ, từ hạn định |

Để `parts` là mảng rỗng nếu chưa có phân tích. Giao diện sẽ hiện ví dụ. Phân tích dựa trên dữ liệu do tác giả soạn. Để thêm các thành phần này cho bài cá nhân, xuất bài, sửa JSON, nhập lại và chọn cập nhật ID trùng.

### Câu hỏi

| `type` | Cách soạn |
| --- | --- |
| `choice`, `form`, `completion` | Trắc nghiệm, dạng từ, hoàn thành câu. Dùng `options` riêng biệt và `answer` trùng chính xác một lựa chọn |
| `fill`, `verb` | Điền từ hoặc chia động từ. Nêu ngữ cảnh và từ gợi ý, thêm `alternatives` cho cách viết tương đương |
| `order` | Phân tách cụm từ trong `prompt` bằng dấu `/`. Ghi câu hoàn chỉnh ở đáp án |
| `error` | Chỉ có một phần sai. Các lựa chọn là phần cần kiểm tra, lời giải nêu cách sửa |
| `translation`, `transform` | Dịch hoặc viết lại. Không điền lựa chọn. Cung cấp câu tham khảo và tiêu chí để tự đánh giá |

Từng câu cần lời giải `explanation`. Gắn `topic`, `level`, `instruction` và `wordId` phù hợp. Bài tích hợp có ít nhất 3 ví dụ song ngữ, 5 câu thực hành, 2 câu kiểm tra và phân tích câu. Bài cá nhân cho phép bắt đầu ngắn hơn.

## TOEIC Part 5 và Part 6

Sao chép [mẫu Part 5](../templates/toeic-part5-template.json) hoặc [mẫu Part 6](../templates/toeic-part6-template.json). Mỗi câu cần bốn lựa chọn, một đáp án đúng, bản dịch tiếng Việt, giải thích, chủ điểm, độ khó, ID từ và bài có trong thư viện. Chỉ dùng văn bản tự biên soạn hoặc nội dung bạn có quyền sử dụng.

Part 6 cần đúng bốn câu có chung `passageId` và cùng chuỗi `passage`. Trong đoạn ghi các vị trí `[1]`, `[2]`, `[3]`, `[4]` mỗi vị trí một lần. Trường `number` từ 1 đến 4 tương ứng chỗ trống cần trả lời. Nên có cả câu về từ nối và một lựa chọn hoàn chỉnh theo mạch văn.

## Soạn Unit trong bộ khởi đầu

Bộ v5 có 32 bài. **Ngữ pháp → Mục lục ngữ pháp và chủ điểm dự kiến** liệt kê các bài và hướng phát triển. **Lộ trình** là chuỗi học riêng có tiên quyết và kiểm tra. Nội dung người dùng tự soạn hoặc nhập thuộc thư viện cá nhân. Các bước sau dùng cho người phát triển bổ sung học liệu đóng gói.

1. Viết mục tiêu có thể quan sát, chẳng hạn người học nhắn đổi giờ hẹn và nêu lý do. Đối chiếu mô tả năng lực và các nguồn trong [kiểm toán](CONTENT_AUDIT.md). Ghi nguồn, nghĩa, tình huống, tình trạng duyệt và phần có AI tham gia. Không lấy nguyên văn bài tập từ giáo trình khác.
2. Kiểm tra ID ở [vocabulary.js](../src/data/vocabulary.js), [terms.json](../src/data/terms.json) và [pathWords.json](../src/data/pathWords.json). Dùng lại ID khi cùng nghĩa. Chọn cấp theo nghĩa và từ loại. [wordLevels.js](../src/data/wordLevels.js) giữ nhãn của 200 mục cũ. Từ mới có trường `level` riêng. Kiểm tra IPA, nghĩa, ví dụ song ngữ, cụm từ và tính đơn nghĩa của bài điền.
3. Liên kết một bài ở [grammar.js](../src/data/grammar.js), [lessons.json](../src/data/lessons.json) hoặc [pathGrammar.js](../src/data/pathGrammar.js). Mỗi bài đóng gói có lý thuyết, ví dụ, phân tích, lỗi, 5 câu luyện và 2 câu kiểm tra. [curriculum.js](../src/data/curriculum.js) chuẩn hóa câu hỏi và mục lục thư viện.
4. Trong [path.js](../src/data/path.js), khai báo cấp, chủ đề, mục tiêu, ID bài, mẫu câu và mảng từ theo thứ tự dạy. Hiện đề dùng các vị trí 0 đến 5 nên mỗi Unit cần ít nhất 6 từ phân biệt. Đây là ràng buộc của cách sinh đề. Giữ nguyên thứ tự và ID đã phát hành. Nếu cần chèn vào giữa, hãy tách ID bền vững khỏi vị trí và viết chuyển đổi cho lịch sử, phiên và dấu trang trước khi đổi thứ tự.
5. Trong [unitQuestions.json](../src/data/unitQuestions.json), mỗi câu gồm đề có một `___`, lời giải, đáp án đúng rồi các phương án nhiễu. Câu 1–2 dùng khi học, câu 3 khi kiểm tra Unit, câu 4 để thử nhanh, câu 5 cho tổng hợp CEFR. Bài tổng hợp TOEIC dùng [toeic.json](../src/data/toeic.json). Không đặt hai đáp án đều đúng ở các phương ngữ thông dụng.
6. Trong [scenarios.js](../src/data/scenarios.js), tạo ví dụ song ngữ để giảng, mẫu xếp từ có dịch và tình huống tự viết có từ bắt buộc. Từ yêu cầu của phần viết dùng cùng ID và mặt chữ trong các Unit hiện hành. Không tiết lộ câu gợi ý trong hai phần trước. Với câu có thể đảo trạng ngữ, ràng buộc trật tự hoặc thêm đáp án tương đương.
7. Chạy `npm run validate` và `npm run test`, kiểm tra thủ công các cách hiểu khác, rồi build và chạy Playwright. Kiểm tra dữ liệu từ phiên bản trước, nâng `contentVersion` trong [catalog.js](../src/repositories/catalog.js) khi phát hành, cập nhật [chương trình](CURRICULUM.md) và bảng độ bao phủ.

Kiểm tra tự động giúp tìm ID sai, lỗi định dạng, câu thiếu dữ liệu và trùng lựa chọn. Vẫn cần người có chuyên môn duyệt các đáp án mở, độ khó, phiên âm, nghĩa và phương án nhiễu. Xem các phần còn thiếu theo cấp trong [kế hoạch bổ sung](CONTENT_AUDIT.md#lộ-trình-bổ-sung-theo-khoảng-trống).

