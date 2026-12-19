# Nhập, xuất và sao lưu

Mở **Từ vựng → Nhập và xuất** hoặc **Cài đặt → Nhập, xuất và sao lưu**. Mục **Tệp mẫu** ở cuối trang cho tải từng mẫu. Có thể chỉnh tệp bên ngoài Folio bằng trình soạn văn bản hoặc bảng tính rồi lưu UTF-8.

## Nhập nhanh

1. Chọn tệp hoặc dán vào **Hoặc dán dữ liệu**. Đoạn dưới dùng ký tự Tab thật.
2. Kiểm tra dòng tiêu đề, dấu phân cách và cột nhận dữ liệu. Mỗi trường chỉ nên nhận một cột. Có thể bỏ qua cột phụ.
3. Chọn bộ đích, tạo bộ mới hoặc dùng tên bộ trong tệp. Khi tự chọn đích, Folio ưu tiên `deck`, sau đó `topic`, tiếp đến bộ đầu tiên hoặc bộ “Từ mới” nếu thư viện trống.
4. Kiểm tra **Xem trước** và mở **Chi tiết** từng từ. Dùng **Chỉ xem lỗi** để tìm dòng thiếu nghĩa, sai số cột hoặc trùng trong tệp. Dòng lỗi sẽ bị bỏ qua. Sửa dữ liệu rồi dán lại nếu cần.
5. Từ trùng trong cùng bộ được bỏ qua mặc định. Chỉ bật **Cập nhật từ trùng** khi muốn dùng nội dung mới. Chọn **Xác nhận nhập** và đối chiếu số mục đã nhập.

```tsv
word	meaning	ipa	partOfSpeech	example	translation	collocation	topic
employee	nhân viên	/ɪmˈplɔɪiː/	noun	She is an employee.	Cô ấy là nhân viên.	full-time employee	People & Jobs
```

Chỉ cần hai cột `word` và `meaning` khi thêm nhanh. Các cột còn lại được dùng nếu có. Dùng dấu chấm phẩy giữa nhiều nghĩa, từ cùng họ, từ đồng nghĩa hoặc trái nghĩa. Cột `examples` trong CSV hoặc TSV chứa mảng JSON các cặp câu và bản dịch. Trong CSV, bao nội dung có dấu phẩy hoặc xuống dòng bằng dấu ngoặc kép.

**Nhận diện trùng khi nhập tệp** dùng bộ và từ tiếng Anh đã chuẩn hóa chữ hoa thường, Unicode và khoảng trắng. Với từ có nhiều nghĩa, hãy dùng `meanings`. Tránh bật cập nhật khi đã lưu nhiều thẻ cùng cách viết trong một bộ. Cập nhật giữ ID, dấu sao, lịch sử, lịch ôn và trường trống chưa được cung cấp. Nhãn được gộp. Từ mới bắt đầu với trạng thái chưa học.

## Chọn định dạng

| Tệp mẫu | Cách dùng |
| --- | --- |
| [vocabulary-template.tsv](../templates/vocabulary-template.tsv) | Sao chép từ bảng tính, các cột ngăn bằng Tab |
| [vocabulary-template.csv](../templates/vocabulary-template.csv) | Dòng tiêu đề và các cột dùng dấu phẩy |
| [vocabulary-template.json](../templates/vocabulary-template.json) | Một từ, mảng từ, đối tượng `words` hoặc nhiều bộ `decks` có `title` và `words` |
| [grammar-template.json](../templates/grammar-template.json) | Một bài hoặc mảng `lessons`. Chọn ID mới cho bài và các câu của mình |
| [exercises-template.json](../templates/exercises-template.json) | `lessonId` chỉ định bài nhận `exercises`. Với bài có sẵn Folio tạo bản cá nhân có đuôi `-personal`. Bật cập nhật để bổ sung vào bản cá nhân đã có |
| [toeic-part5-template.json](../templates/toeic-part5-template.json) | Mảng `questions` gồm các câu có bốn lựa chọn |
| [toeic-part6-template.json](../templates/toeic-part6-template.json) | Bốn câu cùng đoạn và mã đoạn. Gửi đủ bốn khi cập nhật |

Folio giữ bài và câu tích hợp. Với nội dung cá nhân, bật cập nhật để sửa theo ID. Hãy nhập bài trước nếu câu TOEIC cần tham chiếu đến bài mới. Xem [cách tìm ID và soạn nội dung](CONTENT_GUIDE.md).

### Thẻ Anki

Xuất từ Anki ở dạng văn bản phân cách bằng Tab. Dữ liệu có thể gồm các cột `Front`, `Back`, `Tags`, `Deck` cùng khai báo như dưới đây.

```text
#separator:Tab
#html:true
#notetype:Basic
#tags column:3
#deck column:4
#columns:Front	Back	Tags	Deck
desk	/desk/<br>noun<br>bàn làm việc<br>Example: My desk is near the door.<br>Dịch: Bàn tôi gần cửa.<br>Collocation: office desk	work office	Bàn làm việc
```

Nếu cột Back phức tạp, chọn ánh xạ **Back của Anki** và kiểm tra ví dụ sau khi tách. Folio lưu Back gốc dưới dạng văn bản trong ghi chú. Thẻ HTML trong nội dung nhập không được thực thi. Tệp nhị phân `.apkg`, âm thanh và hình ảnh đính kèm của Anki nằm ngoài định dạng nhập này.

## Xuất riêng và chuyển thiết bị

- **Xuất dữ liệu** cho chọn từ, một bộ, từ chưa nhớ hoặc từng sai dưới dạng JSON, CSV hoặc TSV. Các nhóm bài ngữ pháp, câu TOEIC, tiến độ, lịch sử, lịch ôn và báo cáo ngày dùng JSON.
- Tệp **Lịch ôn và lượt ôn** có hai mảng `cards` và `reviews`. Chỉ nhập với ID từ và bài tương ứng đã tồn tại. Thẻ có lịch được bỏ qua. Tệp báo cáo, lịch sử và tiến độ riêng phục vụ tra cứu.
- Nhập từ bằng tệp nội dung tạo ID cục bộ mới cho các từ mới. Để di chuyển cả thư viện, các liên kết, điểm và lịch ôn sang trình duyệt khác, hãy dùng **Sao lưu toàn bộ**.

## Chuyển từ bộ khởi đầu cũ

- Trước khi nâng phiên bản hoặc đổi thiết bị, tải **Sao lưu toàn bộ**. Với hồ sơ đã có dấu phiên bản khởi đầu cũ, Folio v5 cũng lưu một bản cục bộ trước khi cập nhật nội dung. Nếu thấy **Tải bản trước cập nhật**, có thể tải tệp này bên cạnh bản hiện tại. Cả hai cùng mất khi xóa dữ liệu trang. Lần cập nhật kế tiếp có thể ghi đè bản cục bộ.
- Tệp đầy đủ vẫn là `folio-backup` v2, có thêm `contentVersion`. Khi **Thay thế toàn bộ** bằng bản cũ thiếu trường này hoặc có phiên bản nội dung thấp hơn 5, Folio bổ sung các ID học liệu mới khi mở lại. Vì vậy số mục có thể tăng. Bản trước cập nhật trong `meta` không nằm trong tệp và được xóa khi thay toàn bộ. Hãy tải nó trước khi khôi phục nếu cần giữ.
- Để kiểm tra sau khôi phục, so sánh một thẻ đã ôn theo ID và hạn kế tiếp, một từ đã sửa, mục tiêu từ mới, kết quả Unit và bản nháp của buổi đang dừng. Với dữ liệu cũ chưa có Unit, điểm ngữ pháp và lịch ôn vẫn có thể được dùng để điều chỉnh kế hoạch.
- Xuất **Tiến độ** có thêm mảng `course` chứa các lượt có ID Unit hoặc cấp. **Lịch sử** có buổi, câu trả lời, kết quả và sổ lỗi. Hai tệp này phục vụ phân tích. Dùng bản đầy đủ để khôi phục cả kế hoạch và cấu hình.

## Sao lưu và khôi phục an toàn

1. Nhấn **Sao lưu toàn bộ**. Đảm bảo đã tải được `folio-YYYY-MM-DD.json`. Lưu ở nơi riêng tư, giữ nhiều phiên bản khi có thay đổi lớn.
2. Trên trình duyệt đích, mở trang dữ liệu và chọn tệp đó. Kiểm tra phiên bản và số bản ghi từng bảng trong phần xem trước.
3. **Hợp nhất** thêm các ID chưa có, giữ nguyên từng bản ghi trùng ID ở máy đích. Đây là lựa chọn mặc định. Nếu cả hai bên đều có buổi chưa kết thúc, hãy kết thúc buổi hiện tại trước khi hợp nhất.
4. **Thay thế toàn bộ** đưa dữ liệu người học về đúng bản đã chọn. Nhấn **Khôi phục**, chọn **Tải bản hiện tại** để có đường quay lại rồi mới nhấn **Tôi xác nhận thay thế toàn bộ**.
5. Khi trang tải lại, kiểm tra số từ trong thư viện, bài cá nhân, lịch ôn và lịch sử. Nếu nhập lỗi, kiểm tra tệp gốc, phiên bản, liên kết ID và dung lượng trình duyệt. Giao dịch lỗi sẽ hoàn tác. Giữ nguyên dữ liệu trang web khi xử lý sự cố.

Trước khi khôi phục, nên đóng các thẻ Folio khác để tránh hai cửa sổ cùng ghi. Không chia sẻ bản sao lưu chứa lịch sử và ghi chú cá nhân nếu chưa xem kỹ.
