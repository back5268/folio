# Folio · Không gian học tiếng Anh cá nhân

Folio hướng dẫn từng buổi học tiếng Anh bằng tiếng Việt. Mở **Hôm nay** để biết nên ôn thẻ nào, học Unit nào và cần sửa lỗi gì. Bạn vẫn có thể tạo bộ từ, tra cứu ngữ pháp và luyện TOEIC riêng. Ứng dụng chạy trong trình duyệt, không cần tài khoản.

[Chương trình A1–C1 và TOEIC](docs/CURRICULUM.md) · [Nguồn và độ bao phủ](docs/CONTENT_AUDIT.md) · [Ảnh điện thoại](docs/today-mobile.png) · [Kết quả kiểm thử](DEVELOPMENT_PROGRESS.md#nâng-cấp-lộ-trình)

![Trang Hôm nay trên máy tính](docs/today-current.png)

## Chạy trên máy

Môi trường đã kiểm tra dùng Node.js 24.20 và npm. Trong thư mục dự án, dùng `npm ci` khi cài lần đầu rồi khởi động bằng lệnh sau.

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Mở [Folio](http://127.0.0.1:5173/). Hãy dùng cùng địa chỉ, cổng, trình duyệt và hồ sơ mỗi lần học. Thay `127.0.0.1` bằng `localhost` sẽ mở vùng lưu trữ khác. Nếu thư viện bỗng trống, hãy kiểm tra địa chỉ trước khi khôi phục.

**Bảo vệ tiến độ** bằng cách vào **Cài đặt → Nhập, xuất và sao lưu → Sao lưu toàn bộ**. Dữ liệu nằm trong IndexedDB trên thiết bị. Xóa dữ liệu trang web, mất hồ sơ hoặc đóng phiên duyệt riêng tư có thể làm mất dữ liệu. Nên giữ các tệp JSON theo ngày ở nơi riêng tư. Folio không có máy chủ lưu bản sao.

## Buổi đầu tiên

1. Tại **Hôm nay**, chọn điểm bắt đầu, mục tiêu và 10, 20, 30, 45 hoặc 60 phút. Chọn A1 → A2 để học lần lượt cả hai cấp. Đặt cả hai ô ở A2 nếu bạn muốn bắt đầu ngay tại A2. Chọn TOEIC để luyện Reading Part 5–6.
2. Nếu đã biết chủ đề, thử **Kiểm tra nhanh**. Đúng 3/3 giúp vượt Unit đó. Xem **Lộ trình** để biết nội dung, bài tiên quyết, phần đã qua và điều kiện mở bài tổng hợp.
3. Bấm **Bắt đầu học**. Khi có bài cũ, Folio ưu tiên thẻ đến hạn và lỗi cần sửa. Học từ, viết lại từ theo nghĩa, xem quy tắc, đặt câu rồi nộp bài. Mỗi màn hình kết quả có nút sang bước kế tiếp. **Bỏ qua mục** giữ phần đó chưa hoàn thành.
4. Dùng **Tạm dừng** để lưu chỗ. Sau khi quay lại, chọn **Tiếp tục học**. Cuối buổi xem số câu đúng, thẻ mới và cũ, chủ đề cần luyện rồi vào sổ lỗi để làm lại.
5. Trong **Cài đặt**, chọn mục tiêu từ mới, tải ôn cũ, âm lượng phản hồi, giọng phát âm, bảng màu và giảm chuyển động. Hồ sơ mới mặc định 30 từ/ngày và 30 phút/buổi. Hồ sơ cũ giữ cấu hình đã lưu. Mỗi buổi tập trung vào một Unit nên có thể cần nhiều buổi để đạt mục tiêu ngày.

## Thư viện và ôn tập

- **Lộ trình** có 26 Unit A1–C1 và 3 Unit TOEIC. A1 và A2 có 8 Unit mỗi cấp. B1–C1 hiện có các cụm bài khởi đầu. Kết quả dùng để định hướng tự học. Chưa có đánh giá chuẩn hóa nghe, nói và viết dài.
- **Từ vựng** có 17 bộ, 375 từ, 8 chế độ. Bạn có thể thêm nhanh từ và nghĩa, bổ sung IPA, ví dụ và ghi chú. Mở chi tiết để luyện 5 kỹ năng và xem lịch. Câu tự viết do bạn tự đối chiếu với gợi ý.
- **Ngữ pháp** có 32 bài, 160 câu luyện và 64 câu kiểm tra. Có 145 câu điền khuyết theo Unit, trong đó 20 câu dùng chung với bài trong thư viện.
- **Ôn tập** có lịch FSRS, lỗi sai, lịch sử, thống kê và **Luyện TOEIC** với 100 câu Part 5 cùng 10 đoạn Part 6, mỗi đoạn 4 câu. Nội dung tự biên soạn, chưa quy đổi ra điểm thi.
- **Dữ liệu của bạn** cho phép [nhập và sao lưu](docs/IMPORT_EXPORT_GUIDE.md). Xem [bảy tệp mẫu](templates/). Nội dung v5 dùng tiếp IndexedDB v2. Với hồ sơ đã có phiên bản khởi đầu cũ, dùng **Tải bản trước cập nhật** để lấy bản lưu nội bộ.

## Thao tác thường dùng

| Thao tác | Điều khiển |
| --- | --- |
| Lật thẻ | Chạm hoặc nhấn phím cách |
| Chuyển thẻ | Vuốt ngang hoặc dùng ← và → |
| Chọn đáp án hoặc mức nhớ | Phím 1–4 khi có lựa chọn |
| Kiểm tra hoặc sang câu tiếp | Enter trong bài luyện |
| Đóng hộp thoại | Escape |

Chọn mức nhớ sau khi lật mới đưa thẻ vào lịch. Các câu đố, lượt luyện thêm và thẻ chưa tới hạn giữ lịch hiện tại. Giọng đọc phụ thuộc Web Speech của trình duyệt và thiết bị. Một số giọng có thể cần mạng.

## Kiểm tra dự án

| Lệnh | Chức năng |
| --- | --- |
| `npm run validate` | Kiểm tra số lượng, ID, nội dung, đáp án và liên kết bài |
| `npm run lint` | Kiểm tra JavaScript, JSX, cấu hình và mã kiểm thử |
| `npm run test` | Chạy Vitest với IndexedDB thử nghiệm |
| `npm run format:check` | Kiểm tra định dạng Prettier. Dùng `npm run format` để sửa |
| `npm run build` | Tạo bản production tại `dist/` |
| `npm run test:e2e` | Chạy Playwright trên bản build ở cổng 4188 |
| `npm run preview` | Mở riêng bản build để xem thử |

Tạo bản build trước khi chạy Playwright. Cài Chromium bằng `npx playwright install --with-deps chromium` nếu máy chưa có. Có thể chỉ định đường dẫn Chromium bằng biến `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Mỗi bài kiểm tra trình duyệt mở một hồ sơ tách biệt.

## GitHub Pages

[Folio](https://back5268.github.io/folio/) dùng `HashRouter`. Khi chia sẻ liên kết, giữ cả dấu `#`, ví dụ [thẻ từ vựng](https://back5268.github.io/folio/#/tu-vung/office/the). Trình duyệt yêu cầu `/folio/` khi tải lại và React Router đọc phần sau `#`. Địa chỉ cũ dạng `/folio/tu-vung` không trỏ tới tệp trên GitHub Pages.

Vite dùng `/` khi chạy `npm run dev` và `/folio/` cho bản production. Workflow [GitHub Pages](.github/workflows/pages.yml) chạy khi đẩy lên `main` hoặc khởi chạy thủ công. Sau khi lint, Vitest, build và kiểm tra điều hướng bằng Playwright thành công, workflow xuất bản nội dung `dist/`.

Chạy riêng các kiểm tra điều hướng trên bản build, máy chủ phát triển hoặc trang đã triển khai bằng các lệnh sau.

```sh
npm run build && npm run test:e2e -- routing.e2e.js
FOLIO_DEV=1 npm run test:e2e -- routing.e2e.js
FOLIO_BASE_URL=https://back5268.github.io/folio/ npm run test:e2e -- routing.e2e.js
```

## Tài liệu

- [Kiến trúc và cấu trúc source](docs/ARCHITECTURE.md)
- [Các bảng, trường và phiên bản](docs/DATA_SCHEMA.md)
- [Thêm nội dung cá nhân và lộ trình](docs/CONTENT_GUIDE.md)
- [Cách xác định lịch ôn và tiến độ](docs/REVIEW_ALGORITHM.md)
- [Nguồn tranh và prompt tạo ảnh](docs/illustrations.md)
- [Tiến độ, các lỗi đã sửa và kết quả kiểm tra](DEVELOPMENT_PROGRESS.md)

## Giao diện

Bản React tiếp tục dùng logo hai thẻ, tranh phong cảnh, giấy trắng ấm và bốn bảng màu. Điều hướng ở trên cùng trên máy tính và dưới cùng trên điện thoại. Âm báo được tạo tại thiết bị sau tương tác, có thể tắt riêng trong Cài đặt.

| Màn hình | Máy tính | Điện thoại |
| --- | --- | --- |
| Hôm nay | [Kế hoạch](docs/today-current.png) | [Chọn mục tiêu](docs/today-mobile.png) |
| Lộ trình | [Các Unit A1](docs/path-desktop.png) | [Chọn cấp](docs/path-mobile.png) |
| Học và luyện | [Quy tắc và ví dụ](docs/lesson-desktop.png) | [Thẻ ghi nhớ](docs/cards-mobile.png) · [Phản hồi câu sai](docs/feedback-mobile.png) |

Xem [phạm vi khảo sát Nhai TOEIC và tài liệu tham khảo](docs/CONTENT_AUDIT.md). Tệp `Folio.html` được giữ làm bản lưu của giao diện cũ. Mã hiện hành khởi động từ `index.html` và `src/main.jsx`.

