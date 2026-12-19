# Chương trình tự học Folio

Chọn **Bắt đầu từ** theo kiến thức hiện có và **Mục tiêu học** theo đích muốn đạt. Ví dụ, chọn A1 và A2 để học A1 rồi chuyển sang A2. Chọn A2 ở cả hai ô để bắt đầu thẳng từ A2. Nhánh TOEIC Reading có thứ tự riêng. Có thể xem trước các cấp, đổi đích hoặc quay lại thư viện mà vẫn giữ lịch sử.

Mỗi cấp có một chuỗi Unit. Unit đầu mở ngay, mỗi Unit sau cần hoàn thành Unit ngay trước. Tất cả các thư viện vẫn mở để tra cứu. Folio dùng khung CEFR để chọn nhiệm vụ giao tiếp, đặt tiêu chí riêng cho tự học. Hoàn thành một cấp trong ứng dụng không cấp chứng chỉ hoặc xác nhận đủ năng lực nghe, nói, đọc, viết. Xem [kiểm toán và phạm vi nguồn](CONTENT_AUDIT.md).

## Học và tự đánh giá

1. **Kiểm tra nhanh** nếu đã biết chủ đề. Viết một từ từ gợi ý tiếng Việt, điền vào một câu khác và chọn cấu trúc. Đạt 3/3 để vượt Unit. Kết quả được ghi riêng, lịch ôn thẻ giữ nguyên. Bài sàng lọc ngắn có thể bỏ sót lỗ hổng.
2. **Học từ** bằng thẻ có IPA, ví dụ, nghĩa và cụm từ. Tự đánh giá sau khi lật để đặt lịch FSRS. Khi thiếu thời gian, học từng nhóm và làm bài cuối buổi tối đa 5 câu. Xem giới hạn và cách ưu tiên trong [thuật toán ôn](REVIEW_ALGORITHM.md).
3. **Viết từ theo nghĩa** cho đến khi từng từ trong Unit có ít nhất một lần viết đúng trong nhóm đã nộp. Có thể tích lũy qua nhiều buổi. Luyện riêng câu sai giúp ghi lại lỗi đã sửa. Khi quay lại kế hoạch, hãy nộp nhóm viết còn thiếu để cập nhật Unit.
4. **Ngữ pháp và bài tập** gồm phần giải thích tiếng Việt, mẫu, ví dụ, lỗi thường gặp, hai câu lựa chọn và một câu sắp xếp. Cần đạt ít nhất 60%, tức 2/3. Đã từng đạt 80% bài kiểm tra đầy đủ của cùng bài ngữ pháp ở thư viện cũng được tính.
5. **Đặt câu** gồm điền từ, chọn từ Anh và tự viết theo tình huống. Cần đạt ít nhất 2/3, trong đó câu tự viết phải được tự đánh giá đạt. Ứng dụng kiểm tra từ yêu cầu và tối thiểu hai từ. Người học đối chiếu nghĩa, chủ ngữ, động từ và mẫu với gợi ý. Có thể chọn **Sửa câu** hoặc **Cần luyện thêm**.
6. **Kiểm tra cuối Unit** gồm 5 câu về hai chiều nghĩa, chính tả, ngữ cảnh và ngữ pháp. Nhánh TOEIC thêm 2 câu Part 5. Nộp đủ đề và đạt ít nhất 80%, tương ứng 4/5 hoặc 6/7. Câu trống tính sai. Cần đạt cả phần viết từ, ngữ pháp và đặt câu ở trên, trừ trường hợp đã vượt kiểm tra nhanh.
7. **Tổng hợp cấp độ** mở khi hoàn thành mọi Unit. Mỗi Unit CEFR đóng góp một câu viết từ, một câu điền trong ngữ cảnh và một câu ngữ pháp riêng. Từ được lấy ngẫu nhiên trong Unit. Bài TOEIC gồm 6 câu Part 5 theo ba chủ điểm và 4 câu cùng một đoạn Part 6. Đạt ít nhất 80% để hoàn thành, so theo tỷ lệ gốc. Giữ lần đạt khi làm lại.

Bảng mỗi cấp ghi đúng thứ tự trong [path.js](../src/data/path.js). Cột cuối cho biết tình huống tự viết cụ thể. Bài tổng hợp và phần viết có mục đích khác nhau. Chỉ số kỹ năng trong **Chi tiết từ** dùng câu trả lời gần nhất của từng dạng, còn điểm Unit phản ánh kết quả từng đạt.

## A1 · Beginner

Tự giới thiệu, nói về gia đình, thói quen và nhu cầu đơn giản. Có thể bắt đầu chưa biết cấu trúc câu. Đi từ danh từ chỉ người và đồ vật sang động từ, mô tả và câu hỏi.

Điều kiện qua cấp gồm 8 Unit và ít nhất **20/24 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · Introductions**<br>Nói tên, quê quán và nghề nghiệp. | name, student, teacher, friend, country, city, new, hello, meet, from | To Be<br>*I am … / Are you …?* | Hãy giới thiệu mình là sinh viên, dùng dạng hiện tại của be. |
| **02 · Family & people**<br>Giới thiệu và đếm các thành viên trong gia đình. | family, mother, father, brother, sister, child, parent, baby, son, daughter | Nouns<br>*I have two …* | Nói bạn có một anh trai và hai chị em gái. |
| **03 · My things**<br>Cho biết đồ vật thuộc về ai. | bag, phone, pen, key, bike, watch, notebook, desk, umbrella, computer | Pronouns<br>*This is my … / It is mine.* | Nói chiếc túi này là của bạn bằng một đại từ sở hữu. |
| **04 · Daily routines**<br>Kể các việc thường làm từ sáng đến tối. | wake, walk, work, sleep, read, eat, morning, evening, breakfast, cook | Present Simple<br>*I … / She …s every day.* | Kể một việc thường làm liên quan đến đi bộ. |
| **05 · At the café**<br>Gọi món và nhắc lại món đã chọn. | apple, egg, sandwich, orange, cake, coffee, tea, milk, menu, table | Articles<br>*Can I have a / an …?* | Gọi một quả trứng cho bữa sáng. |
| **06 · Around town**<br>Mô tả nơi chốn bằng tính từ. | park, street, school, shop, library, small, big, quiet, busy, market | Adjectives<br>*The … is … / a quiet …* | Miêu tả công viên gần nhà bằng một tính từ. |
| **07 · At home**<br>Mô tả đồ đạc có trong nhà. | house, bed, chair, door, window, lamp, room, kitchen, garden, apartment | There is and there are<br>*There is … / There are …* | Dùng there is để nói trong nhà có đèn ở đâu. |
| **08 · Free time**<br>Nói về sở thích, khả năng và hỏi bạn cùng học. | swim, dance, sing, play, draw, run, music, game, weekend, exercise | Can for ability<br>*Can you …? / I can …* | Hỏi về khả năng bơi của một người. |

## A2 · Elementary

Sắp xếp cuộc hẹn, mua sắm, kể chuyện ngắn và giải thích lựa chọn. Giả định người học đã biết be, số nhiều và hiện tại đơn. Chuyển từ việc đang diễn ra sang kể lại, hẹn gặp và giải thích thay đổi.

Điều kiện qua cấp gồm 8 Unit và ít nhất **20/24 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · On the move**<br>Nhắn cho bạn biết mình đang làm gì. | wait, drive, ride, train, bus, passenger, station, platform, ticket, arrive | Present Continuous<br>*We are …ing now.* | Nhắn rằng bạn đang đợi xe buýt. |
| **02 · A day away**<br>Kể lại chuyến đi theo trình tự thời gian. | visit, travel, miss, enjoy, yesterday, beach, journey, flight, stay, luggage | Past Simple<br>*Yesterday we … / Did you …?* | Kể một việc đã làm ở bãi biển hôm qua. |
| **03 · At the market**<br>Hỏi số lượng và lập danh sách đồ ăn. | rice, water, bread, tomato, bottle, kilo, banana, fruit, groceries, fresh | Countable and Uncountable Nouns<br>*How much …? / How many …?* | Hỏi cần mua bao nhiêu gạo. |
| **04 · Making plans**<br>Hẹn giờ và chọn địa điểm gặp. | noon, tonight, tomorrow, Monday, entrance, corner, appointment, message, call, invite | Prepositions<br>*Meet me at … on …* | Hẹn gặp bạn vào trưa thứ Hai. |
| **05 · Choosing a gift**<br>So sánh hai món hàng rồi đưa ra lựa chọn. | cheap, expensive, light, heavy, gift, price, size, quality, sale, store | Comparatives and Superlatives<br>*… is cheaper than …* | So sánh giá của hai món quà. |
| **06 · Holidays ahead**<br>Trình bày dự định và hỏi về kế hoạch của bạn. | pack, leave, rent, hotel, map, suitcase, book, airport, passport, destination | Future plans with going to<br>*We are going to …* | Nói khi nào bạn định xếp đồ cho chuyến đi. |
| **07 · Feeling better**<br>Mô tả cảm giác và đưa ra lời khuyên đơn giản. | tired, sick, rest, headache, doctor, dentist, better, feel, hurt, early | Should for advice<br>*You should … / You should not …* | Khuyên một người bạn đang mệt nên nghỉ ngơi. |
| **08 · A change of plan**<br>Viết lời nhắn giải thích nguyên nhân và kết quả. | rain, late, change, forget, sorry, weather, cancel, traffic, delay, reply | Conjunctions<br>*… because … / …, so …* | Giải thích vì sao bạn đến muộn bằng because. |

## B1 · Intermediate

Nối ý khi kể trải nghiệm, giải thích kế hoạch và mô tả quy trình. Dựa trên khả năng kể chuyện và nêu lý do của A2. Nối thời điểm, mục đích và thông tin bổ sung.

Điều kiện qua cấp gồm 4 Unit và ít nhất **10/12 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · First experiences**<br>Hỏi về trải nghiệm và mô tả kết quả đến hiện tại. | experience, interview, training, apply, position, learn, abroad, volunteer, challenge, opportunity | Present Perfect<br>*Have you ever …?* | Hỏi ai đó đã từng đi nước ngoài chưa. |
| **02 · Learning goals**<br>Giải thích điều muốn làm và việc thích làm. | practice, improve, avoid, decide, goal, habit, course, skill, confident, progress | Gerunds and Infinitives<br>*I enjoy …ing but plan to …* | Dùng plan để nêu kỹ năng muốn cải thiện. |
| **03 · A helpful team**<br>Xác định vai trò của một người bằng mệnh đề quan hệ. | colleague, assistant, supervisor, customer, team, support, explain, reliable, prepare, achieve, advice | Relative Clauses<br>*The person who …* | Dùng who để giới thiệu một người trong nhóm. |
| **04 · How it works**<br>Mô tả các bước từ đặt hàng đến giao hàng. | package, delivery, warehouse, label, deliver, order, box, track | Passive Voice<br>*Each … is …ed before …* | Mô tả kiện hàng được xử lý ra sao bằng câu bị động. |

## B2 · Upper Intermediate

Phân tích phương án, tóm tắt quan điểm và báo cáo kết quả. Cần biết quan hệ giữa mệnh đề, thời và thể bị động. Tập giả định, rút gọn và tường thuật thay đổi quan điểm.

Điều kiện qua cấp gồm 3 Unit và ít nhất **8/9 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · Alternative budgets**<br>Đánh giá kết quả của một lựa chọn giả định. | budget, revenue, profit, expense, loan, invest, reduce, alternative, estimate, funding | Second conditional<br>*If … + past, … would …* | Nêu khoản muốn đầu tư nếu có thêm tiền. |
| **02 · Research notes**<br>Rút gọn mệnh đề để tóm tắt kết quả khảo sát. | data, survey, result, method, evidence, participant, analysis, publish, outcome, trend, evaluate | Reduced relative clauses<br>*Data collected … / People using …* | Dùng phân từ mô tả một cuộc khảo sát đã công bố. |
| **03 · Reporting decisions**<br>Tóm tắt phát biểu và yêu cầu của các bên. | proposal, approve, policy, suggest, postpone, feedback, claim, reject, recommend, impact, debate | Reported speech<br>*She said that … / asked if …* | Tường thuật câu hỏi về thời điểm duyệt đề xuất. |

## C1 · Advanced

Điều chỉnh sắc thái, nhấn mạnh và giới hạn kết luận khi lập luận. Dựa trên kỹ năng phân tích và tóm tắt ở B2. Từ thay đổi trọng tâm câu đến điều chỉnh độ chắc chắn của nhận định.

Điều kiện qua cấp gồm 3 Unit và ít nhất **8/9 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · Challenging assumptions**<br>Dùng đảo ngữ để nhấn mạnh giới hạn của một lập luận. | assumption, scrutiny, precedent, bias, undermine, concede, stance | Negative inversion<br>*Rarely has … / Only then did …* | Dùng Only later để nhấn mạnh lúc phát hiện thiên lệch. |
| **02 · Shifting the focus**<br>Nhấn mạnh yếu tố quyết định trong bài bình luận. | nuance, rationale, consensus, incentive, constraint, discrepancy | Cleft sentences<br>*It was … that … / What … was …* | Nhấn mạnh sự đồng thuận bằng câu chẻ với What. |
| **03 · Cautious conclusions**<br>Diễn đạt mức chắc chắn phù hợp với bằng chứng. | plausible, tentative, ambiguity, implication, correlation, inference, qualify | Hedging claims<br>*The findings appear to … / may have …* | Dùng might để giải thích thận trọng về một tương quan. |

## TOEIC · Reading

Đọc thư và thông báo công việc, chọn từ và hoàn thành đoạn văn ở Part 5–6. Nên đã đọc được câu đơn. Nhận ra vị trí từ trong câu rồi tìm chủ ngữ chính và quan hệ ý trong thư. Không quy đổi điểm thi.

Điều kiện qua cấp gồm 3 Unit và ít nhất **8/10 câu** tổng hợp.

| Unit và nhiệm vụ | Từ theo tình huống | Bài ngữ pháp và mẫu | Tự viết |
| --- | --- | --- | --- |
| **01 · Office requests**<br>Nhận ra từ loại trong yêu cầu phê duyệt. | approve, approval, request, document, file, submit, deadline, available, project, department | Word Forms<br>*Det + adjective + noun* | Viết yêu cầu xin phê duyệt bằng văn bản. |
| **02 · Staff notices**<br>Tìm danh từ chính để chia động từ trong thông báo. | staff, employee, manager, director, hire, salary, candidate, engineer, qualified, receptionist | Subject-Verb Agreement<br>*Each of … + singular verb* | Dùng Each để nêu quy định cho nhân viên. |
| **03 · Workplace updates**<br>Đọc thông báo thay đổi và liên kết các ý trong thư. | meeting, schedule, conference, email, notice, attend, contact, attach, agenda, presentation | Conjunctions<br>*Although …, … / … because …* | Dùng because để giải thích việc đổi cuộc họp. |

## Ví dụ sử dụng kế hoạch

Với hồ sơ A1 mới, buổi 30 phút và mục tiêu 30 từ/ngày, Unit 01 có 10 từ. Người học tự đánh giá 10 thẻ, viết 10 từ, luyện 3 câu ngữ pháp, 3 câu vận dụng và kiểm tra 5 câu. Nếu đạt các phần, lần bắt đầu tiếp theo chuyển sang gia đình. Nếu thiếu hai từ viết đúng, Folio ưu tiên chúng trong lượt viết kế. Những thẻ chưa đến hạn không bị lên lịch lại khi làm bài.

Ở buổi 10 phút không có bài cũ, hệ thống có thể chọn 5 từ rồi cho viết và kiểm tra chính nhóm đó. Khi số thẻ cần ôn cao hoặc điểm gần đây thấp, nhóm mới có thể nhỏ hơn. Mục tiêu ngày tích lũy qua nhiều buổi. **Bỏ qua mục** chỉ chuyển bước. **Tổng kết** phân biệt từ mới, thẻ ôn, ngữ pháp và câu cần sửa.

## Mở rộng

Thêm bậc CEFR sau C1 bằng cách khai báo cấp và danh sách Unit trong [path.js](../src/data/path.js), giữ ID đã phát hành. Thêm từ, bài, ví dụ và đề độc lập trước khi mở cấp cho người học. Xem [quy trình soạn và kiểm tra](CONTENT_GUIDE.md). Hiện A1 và A2 có chiều sâu lớn nhất. B1–C1 là các cụm bài khởi đầu để mở rộng.
