# Lịch ôn và tiến độ

## Khi nào Folio ghi nhớ một lượt ôn

Folio gọi `DefaultScheduler()` của [ts-fsrs](https://open-spaced-repetition.github.io/ts-fsrs/guide/quick-start) 6.0.1. Đây là phiên bản gói JavaScript. Mô hình mặc định của gói này là FSRS-7. Mã kết nối ở [scheduler.js](../src/services/scheduler.js) và [reviews.js](../src/repositories/reviews.js).

1. Thẻ chưa có bản ghi được xem là mới. Mở thẻ, lật, xem nghĩa, trả lời trắc nghiệm hay nhập tệp đều giữ lịch cũ.
2. Khi hiện mặt sau, `preview` nhận trạng thái thẻ và thời gian hiện tại. Bốn nút hiển thị khoảng đến hạn sau khi làm tròn sang phút, giờ hoặc ngày. Không có bảng khoảng cách cố định.
3. Khi chọn mức nhớ cho thẻ mới hoặc đã đến hạn, `review` tính lại lịch ở thời điểm bấm. Ghi thẻ và nhật ký trong một transaction. Khóa lượt gồm ID lượt học và ID thẻ. Một lần trả lời chỉ thay lịch một lần.
4. Thẻ chưa đến hạn, thẻ đã đánh giá trong lượt đó và chế độ **Luyện thêm, giữ lịch ôn** đều giữ lịch chính. Chọn **Học lại** từ kết quả thẻ để luyện thêm.

| Phím | Mức | Khi dùng |
| --- | --- | --- |
| 1 | Chưa nhớ · Again | Không nhớ hoặc nhớ sai |
| 2 | Khó · Hard | Nhớ đúng sau nhiều cố gắng |
| 3 | Đã nhớ · Good | Nhớ đúng với nỗ lực thông thường |
| 4 | Dễ · Easy | Nhớ nhanh và chắc chắn |

Trạng thái thẻ gồm mới, đang học, đang ôn và học lại. Folio giữ các trường thư viện trả về như `difficulty`, `stability`, `stabilityFast`, `learningStep`, `scheduledDays`, `reps`, `lapses`, ngày ôn trước và ngày đến hạn. Mốc thời gian được đổi về số mili giây khi lưu và về Date khi tính. Không thay trọng số hoặc tự tính công thức FSRS.

## Kế hoạch trong ngày

[plan.js](../src/services/plan.js) chọn cấp đầu tiên chưa hoàn tất từ điểm bắt đầu tới đích. TOEIC có chuỗi riêng. [path.js](../src/services/path.js) xác định Unit còn thiếu và từng điều kiện đã đạt. Khi hết Unit, kế hoạch đề xuất bài tổng hợp. Người học chọn đích tiếp theo sau khi qua cấp cuối cùng của tuyến.

1. Xét thẻ có hạn không muộn hơn hiện tại. Ưu tiên thẻ học lại, thẻ quá hạn từ ngày trước rồi thẻ tới hạn trong ngày. Cùng nhóm xếp hạn sớm nhất trước. Sức chứa ước tính bằng phần nguyên của 1,5 × số phút. Trừ lượt ôn cũ đã thực hiện từ nửa đêm địa phương khỏi giới hạn ngày, mặc định 40. Lấy thẻ cũ trước theo giới hạn còn lại và sức chứa. Lượt đầu của thẻ từ và lượt ngữ pháp được tính riêng.
2. Xếp ôn ngữ pháp đến hạn và sửa lỗi trước từ mới. Số bài ngữ pháp tối đa bằng số phút chia 10, làm tròn lên. Số câu sửa lỗi dùng cùng cách tính và tối đa 5. Ưu tiên lỗi cùng bài, nhiều lần, gần đây, chưa đánh dấu hiểu và chưa trả lời đúng ở lần gần nhất. Câu dịch và tự viết cần tự chấm có thể ôn ở sổ lỗi.
3. Chỉ xét từ thuộc Unit còn thiếu bằng chứng viết. Từ đã có thẻ hoặc từng tự gõ đúng mặt chữ được đưa vào phần viết nếu còn thiếu, không gợi ý như thẻ mới. Trong Unit, ưu tiên từ sai lặp lại rồi tới bộ được chọn. Thẻ mới được tính vào chỉ tiêu khi lần đầu tự đánh giá thành công, kể cả trong thư viện.
4. Số từ mới tối đa bằng giá trị nhỏ nhất trong các mức sau, với giới hạn dưới bằng 0.

   - Mục tiêu ngày trừ số thẻ từ đã tự đánh giá lần đầu hôm nay. Hồ sơ mới mặc định **30 từ/ngày**, có thể chọn 0, 5, 10, 15, 20, 30 hoặc 50.
   - Phần nguyên của số phút chia 2, số từ còn lại trong Unit và số chỗ còn lại sau ôn cũ.
   - Khi có từ đến hạn, phần sức chứa dành cho từ mới bằng phần nguyên của sức chứa nhân với phần trăm còn lại sau tỷ lệ ưu tiên từ cũ. Mặc định ưu tiên 60% cho từ cũ.

5. Nếu trung bình tỷ lệ đúng của tối đa 3 lượt có điểm gần nhất dưới 60%, giảm một nửa nhóm mới sau các giới hạn, làm tròn lên. Nếu thẻ đến hạn đã chiếm hết sức chứa, dành buổi cho ôn tập. Các ước lượng này không điều chỉnh trọng số hoặc hạn của FSRS.
6. Khi nhóm viết đủ bao phủ phần từ còn thiếu, đề xuất ngữ pháp, đặt câu và kiểm tra Unit theo các phần chưa đạt. Khi mới học một phần, kiểm tra ngắn nhóm vừa học. Buổi dài từ 20 phút có thể thêm ngữ pháp trước khi học hết từ. Thời gian của từng bước được chia theo khối lượng, chỉ mang tính gợi ý.
7. Khi bắt đầu, lưu nhóm ID cụ thể. Tạm dừng giữ tiến độ qua tải lại và qua ngày. Thay đổi mục tiêu có hiệu lực ở buổi kế tiếp. Người học vẫn có thể học tự do ngoài chỉ tiêu.

Ví dụ, hồ sơ chưa có lịch, buổi A1 đầu tiên 10 phút thường nhận 5 từ. Nếu trung bình ba lượt có điểm gần đây dưới 60%, tối đa còn 3 từ mới. Nếu đã đánh giá 29 thẻ mới trong ngày và giữ mục tiêu 30, buổi kế tiếp chỉ còn tối đa 1 thẻ mới. Một Unit có thể kéo dài nhiều buổi.

## Bằng chứng học tập

- Với mỗi từ, xem lần trả lời gần nhất của từng dạng Anh → Việt, Việt → Anh, chính tả, ngữ cảnh và tự đặt câu trong **Chi tiết từ**. Có thể luyện đủ năm dạng khi từ có ví dụ tạo được chỗ trống và có bản dịch. Nhận ra một nghĩa chỉ ghi nhận một dạng.
- Câu viết từ và điền từ vựng so khớp mặt chữ sau khi chuẩn hóa Unicode, khoảng trắng, hoa thường và dấu nháy. Không tự mở rộng dạng rút gọn như khi chấm cả câu. Câu chọn đáp án chỉ chấp nhận lựa chọn đúng. Viết mở yêu cầu người học tự xác nhận sau khi đối chiếu.
- Mỗi bài nộp cập nhật câu trả lời, lỗi và điểm theo lượt. Bài đang làm, lượt ôn riêng một nhóm lỗi và thao tác bỏ qua không cấp điểm đạt toàn bài. Bài kiểm tra nhanh 3/3 có thể bỏ qua Unit, không cấp bằng chứng đủ năm dạng cho mọi từ. [Điều kiện chi tiết từng cấp](CURRICULUM.md).
- Chỉ `rate` thay lịch FSRS. Câu đúng, câu sai, bỏ trống, kết quả kiểm tra, tự chấm câu, ghép thẻ, lần nộp lại và điểm qua cấp không tự đổi hạn. Bằng chứng viết đúng có thể giúp tránh gợi ý học mới ngay cả khi từ chưa có thẻ.

## Ngữ pháp và sổ lỗi

Chọn **Ôn nhanh và đặt lịch** ở kết quả hoặc lịch sử bài học. Có thể thay đổi nội dung giữa công thức, cách dùng, dấu hiệu, lỗi, ví dụ và vận dụng. Mỗi bài có một lịch thẻ riêng. Lượt ôn kế tiếp thay dạng gợi ý theo số lượt và luân chuyển ví dụ, câu tập. Bấm mức nhớ để cập nhật lịch. Làm bài luyện cập nhật điểm độc lập với lựa chọn đó.

Bốn bước lý thuyết cần được xem đủ để ghi đã học lý thuyết. Bài tập dưới 60% được gợi ý ôn lại. Kết quả kiểm tra cuối bài từ 80% được ghi đã nắm vững. Điểm lần đầu, gần nhất, cao nhất và các lần làm bài đầy đủ được lưu riêng. Làm lại một nhóm câu sai không thay điểm toàn bài.

Bỏ trống hoặc trả lời sai được ghi cùng nội dung câu, đáp án, lời giải và câu trả lời. Khi luyện đúng, lịch sử được bổ sung. Người học có thể tự đánh dấu đã hiểu. Nếu lỗi tái diễn, câu trở lại nhóm cần ôn. Thống kê “Nhớ khi ôn lại” tính trên những lượt đánh giá từ sau lần đầu, lấy tỷ lệ Khó, Đã nhớ hoặc Dễ. Chưa có bằng chứng thì giao diện báo chưa đủ dữ liệu.

## Thời gian

Thời gian học được ghi theo ngày khi trang học hiện trên màn hình. Bộ đếm lấy mẫu khoảng 5 giây, ngắt sau 60 giây thiếu tương tác, bỏ khoảng trễ lớn và dừng khi tạm dừng hoặc ẩn trang. Có thể hụt phần giây cuối khi đóng trình duyệt đột ngột. Đồng hồ bài thi hoạt động theo hạn nộp tuyệt đối. Tạm rời bài thi không dừng hạn. Nếu quá hạn khi đã đóng trang, bài được xử lý khi mở lại.
