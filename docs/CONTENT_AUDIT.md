# Kiểm toán nội dung Folio

Khảo sát ngày 18/12/2026 trên bộ khởi đầu v4, hồ sơ Chromium mới, không có dữ liệu học. Số liệu dưới đây đếm ID phân biệt trong bản phát hành, không tính mẫu nhập, từ cá nhân hay câu được sinh lại. Không có mẫu số “toàn bộ CEFR”.

## Trước thay đổi

| Nhãn | Từ theo bộ | Bài ngữ pháp | Luyện + kiểm tra | Câu TOEIC 5–6 |
| --- | ---: | ---: | ---: | ---: |
| A1 | 40 | 7 | 35 + 14 | 0 |
| A2 | 100 | 10 | 50 + 20 | 49 |
| B1 | 60 | 5 | 25 + 10 | 69 |
| B2 | 0 | 0 | 0 | 22 |
| C1 | 0 | 0 | 0 | 0 |

- [vocabulary.js](../src/data/vocabulary.js) có 30 mục viết trong JS, [terms.json](../src/data/terms.json) thêm 170 mục. Đối chiếu mảng mặc định của Folio.html thấy 11 từ trùng mặt chữ, bốn ví dụ trùng. Dự án ghi nhận tự biên soạn. Không có hồ sơ tác giả, nguồn theo nghĩa hay bằng chứng từng mục đã được giáo viên duyệt. Không thể phân biệt chắc chắn tỷ lệ AI và người viết trong dữ liệu cũ.
- [grammar.js](../src/data/grammar.js) có ba bài gốc, [lessons.json](../src/data/lessons.json) có 19 bài. [curriculum.js](../src/data/curriculum.js) bổ sung ví dụ, ID, chỉ dẫn và sơ đồ chủ điểm. Các bài theo lối giải thích quy tắc, phân tích câu, sửa lỗi, luyện và kiểm tra. Chưa có đối chiếu CEFR theo từng bài. Tên chủ điểm trong danh sách dự kiến không được tính là bài.
- [toeic.json](../src/data/toeic.json) có 100 câu Part 5 và 10 đoạn × 4 câu Part 6. Nhãn là độ khó dự kiến của tác giả. Đối chiếu [cấu trúc do ETS công bố](https://www.ets.org/toeic/about/listening-reading.html) về câu và đoạn điền khuyết. Chưa hiệu chuẩn độ khó hoặc điểm. Thiếu nghe và Part 7.
- Nhật ký v4 ghi đối chiếu IPA bằng [IPA Dictionary](https://github.com/open-dict-data/ipa-dict) và eSpeak NG. Kiểm lại theo khóa đúng chính tả trong hai tệp tham khảo cục bộ tìm được 200/200 mục Mỹ, 180/200 mục Anh. Có khóa không bảo đảm khớp cách phát âm, trọng âm hoặc nghĩa.
- V4 ghi cấp độ của bộ lên mọi từ. Ví dụ “approve” theo nghĩa phê duyệt bị xếp A2 vì nằm trong Office. [Cambridge Learner’s Dictionary](https://dictionary.cambridge.org/dictionary/learner-english/approve) gắn B1 cho nghĩa này, B2 cho nghĩa tán thành. Nhãn một chủ đề không đủ để suy ra cấp của từng nghĩa.

## Cơ sở thiết kế và phạm vi kiểm chứng

| Tài liệu đã tham khảo | Áp dụng cho Folio | Giới hạn |
| --- | --- | --- |
| [Council of Europe, CEFR Companion Volume 2020, tr. 86 và 131](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4#page=131) | Chọn nhiệm vụ cụ thể từ giới thiệu và giao dịch quen thuộc đến lập luận, diễn đạt sắc thái. Phân biệt tiếp nhận với sản sinh | Không đặt định mức từ, số Unit hoặc điểm đỗ theo CEFR |
| [Oxford 3000 và 5000, giải thích của OUP](https://teachingenglishwithoxford.oup.com/2022/09/13/oxford-advanced-learners-dictionary-now-and-then/) | Cân nhắc tần suất và tính hữu ích cho tình huống thay vì mở đầu bằng thuật ngữ văn phòng | Chưa đo độ giao với hai danh sách |
| [Cambridge, English Vocabulary Profile](https://assets.cambridge.org/97811074/93988/excerpt/9781107493988_excerpt.pdf#page=7) | Chọn theo nghĩa, từ loại, kết hợp từ và ngữ cảnh. Kiểm tra mẫu [student](https://dictionary.cambridge.org/dictionary/english/student) nghĩa người học A1 và approve ở trên | Không nhập kho từ của EVP hay Cambridge |
| [British Council, be](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple-be), [danh từ đếm được](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/nouns-countable-uncountable), [nhấn mạnh](https://learnenglish.britishcouncil.org/free-resources/grammar/c1/emphasis-cleft-sentences-inversion-auxiliaries) | Kiểm tra hòa hợp am/is/are và đảo khi hỏi, much/many và ngoại lệ của some trong câu hỏi, đảo trợ động từ sau trạng ngữ phủ định | Kiểm tra quy tắc mẫu. Việc tách dải A1–A2 thành từng Unit là quyết định biên soạn |
| [Cambridge, English Grammar in Use](https://shop.cambridge.org/english/product/2700199289) | Tham khảo phạm vi trung cấp B1–B2 cho tự học | Chỉ xem thông tin của nhà xuất bản. Không dùng sách làm nguồn câu hỏi |
| [Nhai TOEIC](https://nhaitoeic.com/), [lộ trình](https://nhaitoeic.com/roadmap), [giới thiệu](https://nhaitoeic.com/about) | Phân biệt lộ trình, sổ từ cá nhân và ôn tập. Cho dùng một từ qua nhiều hoạt động | Chỉ khảo sát điều hướng và mô tả công khai. Không xác nhận số từ, nội dung sau đăng nhập hay thuật toán |

## Khoảng trống phát hiện

A1 thiếu chào hỏi, gia đình, giờ giấc, địa điểm và nhu cầu thiết yếu. A2 thiếu chuỗi tình huống từ đặt lịch đến thay đổi kế hoạch, kể lại trải nghiệm và xử lý vấn đề. B1 có một số thì và mệnh đề nhưng ít viết liên kết. B2 chỉ có nhãn câu thi. C1 chưa có học liệu. Chưa có kiểm tra đầu vào, đầu ra theo năng lực hay bằng chứng dùng từ độc lập. Thư viện thiên về công việc, chưa có chuỗi nghe, nói, viết dài và phản hồi của người chấm.

Kiểm tra tự động ban đầu phát hiện các liên kết từ lấy mặc định từ ví dụ phân tích, kể cả khi câu hỏi đổi chủ đề. Một số câu xếp từ có thể đảo trạng ngữ, ví dụ “She is always polite” cần gợi ý vị trí hoặc chấp nhận cách diễn đạt tương đương. Các bài điền vào câu cần ngữ cảnh hoặc ràng buộc hình thức. Kiểm tra ID, từ có trong câu và đáp án phân biệt chỉ phát hiện được một phần lỗi ngữ nghĩa.

## Sau thay đổi, nội dung v5

Folio hiện có **375 mục từ**, **32 bài ngữ pháp** và **29 Unit**. Mười sáu Unit đầu đi từ làm quen đến nhắn đổi lịch hẹn. Ba Unit TOEIC tạo một nhánh Reading riêng. Bảng dưới đây đếm theo hai cách. Cột thư viện dùng cấp gán cho nghĩa đang dạy. Cột lộ trình đếm từ dùng trong các Unit của cấp đó, kể cả ôn lại và từ cần cho tình huống cụ thể.

| Cấp | Từ thư viện | Bài ngữ pháp | Câu luyện + cuối bài | Câu TOEIC theo độ khó dự kiến | Unit | Từ trong Unit | Câu ngữ pháp theo Unit | Câu tổng hợp mỗi lượt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A1 | 96 | 9 | 45 + 18 | 0 | 8 | 80 | 40 | 24 |
| A2 | 118 | 12 | 60 + 24 | 49 | 8 | 80 | 40 | 24 |
| B1 | 101 | 5 | 25 + 10 | 69 | 4 | 39 | 20 | 12 |
| B2 | 40 | 3 | 15 + 6 | 22 | 3 | 32 | 15 | 9 |
| C1 | 20 | 3 | 15 + 6 | 0 | 3 | 20 | 15 | 9 |
| TOEIC Reading | dùng chung | dùng chung | dùng chung | 140 câu của các hàng trên | 3 | 30 | 15 | 10 |

- So với v4, thêm 7 bộ, 175 mục từ, 10 bài ngữ pháp và 70 câu trong thư viện ngữ pháp. Mức tăng mỗi cấp còn chịu ảnh hưởng của việc thay nhãn theo bộ bằng nhãn theo nghĩa cho 200 từ cũ.
- 26 Unit CEFR dùng 251 ID. Nhánh TOEIC dùng 30, trong đó *approve* dùng lại ở B2. Cả hai nhánh dùng **280/375 ID khác nhau**. 95 từ còn lại để tra cứu và học tự do. Ví dụ A1 gặp *exercise* xếp A2 trong ngữ cảnh sở thích. A2 gặp *quality*, *destination* và *delay* xếp B1 khi chọn hàng và sắp xếp chuyến đi. Người học có thể tra cứu trước khi tự dùng từ.
- 224 đề bài trong thư viện ngữ pháp và 145 câu điền khuyết theo Unit có 20 đề dùng chung để luyện cùng quy tắc. Có **349 đề phân biệt** sau khi bỏ khoảng trắng thừa và không phân biệt hoa thường. Ngoài hai nhóm này còn có 29 mẫu xếp từ, 29 tình huống tự viết, 29 ví dụ giảng bài song ngữ và các câu sinh từ thẻ. Không cộng mỗi lần trộn đề thành nội dung mới. Ngân hàng TOEIC giữ 140 câu ban đầu.
- Có thể tái lập số liệu bằng `npm run validate`. Kiểm tra tự động yêu cầu ID, liên kết, IPA đủ hai trường, ví dụ tạo được đúng một chỗ trống, lựa chọn phân biệt và đáp án thuộc danh sách. Đã rà các lựa chọn của 145 câu theo Unit. Thử sinh đề cho tất cả Unit và cấp tại [path.test.js](../src/services/path.test.js). Các kiểm tra này vẫn có thể bỏ sót hai cách hiểu hợp lý của cùng một câu.

### Tác giả, đối chiếu và độ tin cậy

Toàn bộ phần bổ sung v5 do trợ lý AI biên soạn cho Folio, gồm [khung Unit](../src/data/path.js), [từ mới](../src/data/pathWords.json), [nhãn nghĩa cũ](../src/data/wordLevels.js), [bài ngữ pháp](../src/data/pathGrammar.js), [câu hỏi](../src/data/unitQuestions.json) và [tình huống](../src/data/scenarios.js). Chưa có giáo viên độc lập duyệt toàn bộ. Không chép danh sách từ, nội dung sách hoặc đề thi từ nguồn tham khảo.

- Khi chọn cấp, xét nghĩa cụ thể, độ quen thuộc của tình huống, số mệnh đề, mức tự chủ khi tạo câu và độ tinh tế của ý cần diễn đạt. Giới thiệu bản thân bằng câu ngắn đặt ở A1. Viết lời nhắn có lý do đặt ở A2. Nối ý và kể trải nghiệm đặt ở B1. Phân tích giả định và tường thuật ở B2. Giới hạn độ chắc chắn của nhận định ở C1. Nhãn và tiêu chí qua bài là quyết định biên soạn, chưa qua thử nghiệm chuẩn hóa.
- Đối chiếu thêm cách chọn số ít và số nhiều với [British Council, there is và there are](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/using-there-there-are), động từ sau can và should với [modal verbs](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/modal-verbs), cách kết hợp giả định và kết quả với [second conditional](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/conditionals-zero-first-second). [Dạng bài A2 Key của Cambridge](https://www.cambridgeenglish.org/exams-and-tests/qualifications/key/format/) gợi ý nhiệm vụ lời nhắn ngắn. Folio hiện chỉ yêu cầu một câu trong nhiệm vụ tự viết.
- Kiểm tra thêm 175 từ mới theo khóa tiếng Anh viết thường trong bản IPA Dictionary cục bộ tìm thấy 175 khóa Mỹ và 164 khóa Anh. Đã xem khác biệt cách ghi nguyên âm, âm r và dấu trọng âm. Số khóa tìm được không phải số phiên âm đã xác thực. Chưa đối chiếu từng nghĩa, giọng vùng miền hay các biến thể phát âm với người có chuyên môn.
- Các liên kết từ trong câu ngữ pháp nay được lọc theo từ xuất hiện trong đề hoặc đáp án. Điều này có thể bỏ qua liên hệ với một dạng biến tố. Thẻ từ và bài trong cùng Unit vẫn liên kết được qua ID. Ví dụ xếp từ có gợi ý về từ đầu hoặc trật tự, bài viết mở có tiêu chí tự đối chiếu.

## Lộ trình bổ sung theo khoảng trống

| Ưu tiên | Nội dung đã có | Phần cần bổ sung và cách kiểm tra |
| --- | --- | --- |
| A1 | Làm quen, gia đình, đồ dùng, thói quen, ăn uống, phố phường, nhà ở, sở thích | Số đếm, giá, giờ, hỏi đường, đánh vần tên và hỏi lại. Thử hội thoại mua món ăn, nghe địa chỉ và điền biểu mẫu |
| A2 | Đi lại, mua sắm, hẹn gặp, dự định, sức khỏe, thay đổi lịch | Câu chuyện ngắn ở quá khứ tiếp diễn, so sánh lựa chọn, trả hàng, viết tin 3–5 câu. Thử đề tương đương sau một tuần |
| B1 | Trải nghiệm, mục tiêu, đồng đội, quy trình | Kể lại sự cố, nêu quan điểm, viết đoạn có kết nối và giải thích lựa chọn |
| B2 | Giả định, tóm tắt nghiên cứu, tường thuật | Bổ sung phản biện, quan hệ nguyên nhân, bài đọc nhiều đoạn, tóm tắt hai nguồn và thang chấm |
| C1 | Đảo ngữ, câu chẻ, diễn đạt thận trọng | Thử thay đổi văn phong, xử lý hàm ý, tổng hợp bằng chứng và phản hồi từ người chấm độc lập |
| TOEIC | Dạng điền khuyết Part 5–6 | Kiểm tra độ phân biệt của phương án nhiễu, thêm ngữ cảnh Part 7 và âm thanh có quyền sử dụng |

Ưu tiên tiếp theo là nhờ giáo viên song ngữ duyệt A1–A2 theo từng nghĩa và bài, lưu ngày, nguồn, người duyệt và sửa đổi. Sau đó thử với người học mới, đo tỷ lệ tự viết đúng sau 1 và 7 ngày, tỷ lệ bỏ dở và các câu hay bị phản hồi mơ hồ. Cần nhiều đề tương đương trước khi dùng điểm để suy luận về năng lực bên ngoài Folio. Xem [chương trình chi tiết](CURRICULUM.md).
