# ENGLISH 8 MASTER (`ENG8`)

Ứng dụng học tiếng Anh lớp 8 dạng **Progressive Web App (PWA)** tối ưu cho điện thoại Android và máy tính, hỗ trợ cài đặt trực tiếp lên màn hình chính và học hoàn toàn **offline** sau lần truy cập đầu tiên.

---

## 1. Giới thiệu & Mục đích sử dụng

**ENGLISH 8 MASTER** dành cho học sinh lớp 8: luyện đề, học từ vựng, ngữ pháp, nghe chép, luyện nói, và nhập đề của riêng mình từ Word, PDF, Excel, ảnh chụp hoặc chữ dán.

Phần đề gốc gồm 3 dạng bài:

- **Pronunciation (Phát âm):** 10 câu hỏi trắc nghiệm có **gạch chân chính xác** nhóm chữ cái cần kiểm tra phát âm theo tài liệu gốc, kèm phiên âm IPA chuẩn và giải thích tiếng Việt.
- **Word Stress (Nhấn âm):** 10 câu hỏi trắc nghiệm trọng âm kèm phiên âm IPA có dấu trọng âm chính `ˈ` và giải thích ngắn gọn bằng tiếng Việt.
- **Word Form (Biến đổi từ):** 21 câu hỏi tự luận điền từ trực tiếp, chấm đáp án không phân biệt chữ hoa/thường, tự động loại bỏ khoảng trắng thừa, không chấp nhận sai chính tả, kèm giải thích từ loại, cách biến đổi và nghĩa tiếng Việt.

> **Nguồn dữ liệu của phần đề gốc:** Toàn bộ 41 câu hỏi và đáp án được trích xuất 100% nguyên văn từ tài liệu `supernigga.docx` (đối chiếu cả văn bản và hình ảnh gốc). Không thay đổi đáp án gốc. Phần từ vựng, ngữ pháp theo 12 chủ đề do ứng dụng tự soạn và để riêng, không trộn vào 41 câu này.

---

## 2. Tính năng

### 5 tab
| Tab | Có gì |
|---|---|
| Trang chủ | Thẻ từ cần ôn hôm nay, 12 chủ đề lớp 8, 3 chuyên đề của đề gốc, bài đang làm dở |
| Luyện tập | Tạo đề theo ý, trộn nhanh 20 câu, luyện và thi 41 câu gốc, Lỗi sai, Yêu thích |
| Tiện ích | Các công cụ học ở bảng dưới |
| Tài liệu | Nhập đề, danh sách từ của riêng bạn |
| Thống kê | Điểm từng phần, lịch sử làm bài, số từ đã nhớ |

### Tiện ích
- **Thẻ từ vựng:** 192 từ theo 12 chủ đề, tự nhắc ngày ôn (1, 2, 4, 8, 16, 32 ngày).
- **Từ điển:** tra Anh – Việt trong kho lớp 8, có phiên âm, câu ví dụ, nút nghe; từ ngoài kho có nút mở Google Dịch.
- **Ngữ pháp:** 12 bài giảng ngắn, 96 câu bài tập có giải thích.
- **Động từ bất quy tắc:** 93 động từ, che cột để tự thử, làm bài 20 câu.
- **Họ từ:** danh từ, động từ, tính từ, trạng từ của từ trong đề gốc.
- **Nghe chép:** nghe từ hoặc câu rồi gõ lại, chỉ ra chỗ sai.
- **Luyện nói:** đọc to, ứng dụng chấm từng từ (cần mạng, micro và Google Chrome).
- **Tạo đề & in:** chọn phần, chủ đề, số câu; làm trên máy hoặc in A4 kèm đáp án.
- **Đồng hồ học tập.**

### Nguồn tài liệu đầu vào
| Nguồn | Ghi chú |
|---|---|
| Dán chữ | Đề trắc nghiệm, biến đổi từ, danh sách từ; bảng đáp án để cuối cũng được |
| Word `.docx` | Nhận số thứ tự tự động, phần gạch chân, đáp án tô đỏ hoặc gạch chân |
| PDF | Bản có chữ đọc ngay, bản quét thì nhận dạng chữ |
| Excel `.xlsx`, `.csv` | Theo cột, có nút tải tệp mẫu |
| Ảnh chụp | Nhận dạng chữ ngay trên máy, tiếng Anh và tiếng Việt |
| Nhờ Gemini | Ứng dụng chép sẵn câu lệnh và mở Gemini, dán câu trả lời về; không cần khóa API |

Mọi tệp chỉ đọc trên thiết bị, không gửi lên máy chủ nào. Sau khi nhập có màn xem lại để sửa câu, chọn đáp án rồi mới lưu.
Mẫu chữ: `[oo]` là phần gạch chân (`c[oo]k`), `____` là chỗ trống, `*B.` là đáp án đúng.

### Khác
Chấm thang 10, xem lại đáp án, tiếp tục bài dở, sáng/tối, 3 cỡ chữ, sao lưu và khôi phục dữ liệu bằng một tệp, dùng không cần mạng.

---

## 3. Cấu trúc thư mục dự án

```text
Hoc-anh-van/
├── index.html                      # Khung giao diện PWA mobile-first
├── manifest.json                   # Cấu hình Web App Manifest (ENG8, standalone)
├── service-worker.js               # Service Worker cache offline App Shell
├── README.md                       # Tài liệu hướng dẫn dự án
├── assets/
│   └── icons/
│       ├── icon-192.png            # Biểu tượng PWA 192x192
│       ├── icon-512.png            # Biểu tượng PWA 512x512
│       ├── icon-maskable-192.png   # Biểu tượng Android adaptive 192x192
│       ├── icon-maskable-512.png   # Biểu tượng Android adaptive 512x512
│       ├── apple-touch-icon.png    # Biểu tượng iOS 180x180
│       ├── favicon.ico             # Favicon trình duyệt
│       └── favicon.svg             # Biểu tượng vector SVG
├── css/
│   └── style.css                   # Giao diện Light/Dark Mode, safe-area Android
├── lib/                            # Thư viện chỉ tải khi cần
│   ├── pdf/                        # pdf.js 6.5 (Mozilla, Apache-2.0): đọc PDF
│   └── ocr/                        # tesseract.js 7 (Apache-2.0): nhận dạng chữ trong ảnh
└── js/
    ├── questions.js                # Ngân hàng 41 câu hỏi gốc, IPA, giải thích, Word Family
    ├── vocab8.js                   # 192 từ vựng theo 12 chủ đề
    ├── grammar8.js                 # 12 bài ngữ pháp, 96 câu, 93 động từ bất quy tắc
    ├── bank.js                     # Kho câu hỏi chung, bộ tài liệu, lịch ôn thẻ từ
    ├── importer.js                 # Đọc Word, PDF, Excel, ảnh và tách câu hỏi
    ├── tools.js                    # Các tiện ích, tạo đề và in
    ├── docs.js                     # Tab Tài liệu: nhập, xem lại, sửa, chia sẻ
    ├── storage.js                  # Quản lý dữ liệu học tập bằng localStorage
    ├── statistics.js               # Tính toán thống kê & điểm thang 10
    ├── quiz.js                     # Bộ máy chấm điểm, xáo trộn & quản lý phiên làm bài
    ├── install.js                  # Đăng ký Service Worker & cài đặt PWA thực tế
    └── app.js                      # Điều hướng, trang chủ, làm bài, thống kê, cài đặt
```

---

## 4. Hướng dẫn chạy cục bộ (Local)

Để kiểm tra đầy đủ tính năng PWA và Service Worker trên máy tính, cần chạy qua một HTTP server cục bộ (không mở trực tiếp bằng `file://`):

```bash
# Cách 1: Dùng Python 3
python3 -m http.server 8080

# Cách 2: Dùng Node.js (npx)
npx serve .
```

Sau đó mở trình duyệt tại `http://localhost:8080`.

---

## 5. Hướng dẫn cập nhật câu hỏi

Từ vựng nằm ở `js/vocab8.js`, ngữ pháp ở `js/grammar8.js`, mỗi dòng một mục theo mẫu ghi đầu tệp. 41 câu gốc nằm trong tệp `js/questions.js`:
- Mảng `PRONUNCIATION_QUESTIONS`: Mỗi phương án có `{ label, word, before, underlined, after, ipa, meaning }` để đảm bảo gạch chân chính xác vị trí chữ cái cần kiểm tra.
- Mảng `STRESS_QUESTIONS`: Mỗi phương án có `{ label, word, ipa, stress, syllables, meaning }`.
- Mảng `WORD_FORM_QUESTIONS`: Mỗi câu gồm `{ id, number, sentence, hint, answer, wordType, explanation, meaning }`.

Sau khi cập nhật nội dung, hãy tăng phiên bản `CACHE_VERSION` trong `service-worker.js` (ví dụ từ `eng8-master-v2.0.0` lên `eng8-master-v2.0.1`) và `APP_VERSION` trong `js/app.js` để thiết bị người dùng tự động tải bản mới.

---

## 6. Triển khai lên GitHub Pages

Repository mục tiêu: `https://github.com/nnnamgimini5/Hoc-anh-van`

1. Tải lên nhánh `main` và **giữ nguyên thư mục** `css`, `js`, `lib`, `assets/icons`. Trên trang tải lên của GitHub, kéo thả cả thư mục từ máy tính; nếu chọn từng tệp thì GitHub bỏ mất thư mục và ứng dụng chỉ hiện khung trắng.
2. Vào **Settings → Pages**, mục **Source** chọn **Deploy from a branch** → nhánh `main`, thư mục `/ (root)`.
3. Chờ khoảng 1–2 phút để GitHub đưa bản mới lên.
4. Truy cập ứng dụng tại:
   `https://nnnamgimini5.github.io/Hoc-anh-van/`

---

## 7. Hướng dẫn cài đặt lên màn hình chính Android (PWA)

1. Mở đường dẫn `https://nnnamgimini5.github.io/Hoc-anh-van/` bằng **Google Chrome** trên điện thoại Android.
2. **Cách 1 (Một chạm):** Nhấn nút **Cài đặt ứng dụng** trên thanh tiêu đề hoặc trong trang chủ ứng dụng → chọn **Cài đặt (Install)**.
3. **Cách 2 (Thủ công):** Nhấn biểu tượng **ba chấm (⋮)** ở góc trên bên phải Chrome → chọn **Thêm vào màn hình chính (Add to Home screen)** hoặc **Cài đặt ứng dụng (Install app)** → xác nhận **Cài đặt**.
4. Biểu tượng **ENG8** sẽ xuất hiện trên màn hình chính và mở toàn màn hình như ứng dụng gốc (`standalone`).

---

## 8. Sử dụng chế độ Offline & Cập nhật ứng dụng

- **Dùng Offline:** Chỉ cần mở ứng dụng 1 lần khi có Wi-Fi/4G để Service Worker lưu toàn bộ tài nguyên vào bộ nhớ đệm. Từ lần sau, bạn có thể tắt mạng/bật chế độ máy bay và vẫn làm bài, xem giải thích, thống kê, sổ tay lỗi sai bình thường. Dữ liệu học tập được lưu cục bộ trong `localStorage` của thiết bị.
- **Cập nhật phiên bản mới:** Khi có bản cập nhật trên GitHub Pages và máy có mạng trở lại, Service Worker sẽ tự động tải bản mới ở chế độ nền và áp dụng ở lần mở tiếp theo mà **không làm mất dữ liệu học tập đã lưu**.

---

## 9. Khắc phục sự cố khi không hiện nút cài đặt

- Đảm bảo đang mở bằng **Google Chrome** (không phải trình duyệt nhúng trong Zalo/Facebook/Messenger).
- Đảm bảo đang truy cập qua đường dẫn **HTTPS** (`https://nnnamgimini5.github.io/Hoc-anh-van/`).
- Nếu ứng dụng đã được cài đặt trước đó hoặc đang chạy ở chế độ `standalone`, nút **Cài đặt ứng dụng** sẽ tự động ẩn đi.
- Nếu trình duyệt chưa kích hoạt sự kiện `beforeinstallprompt`, nhấn vào nút cài đặt sẽ hiển thị hướng dẫn cài đặt thủ công từng bước trên Chrome Android.

---

## 10. Giới hạn dữ liệu & Ghi chú kiểm chứng

- **Câu 22 phần Word Form (`perform`):** Trong hình ảnh bảng đáp án gốc (`image3.jpg`) của tài liệu `supernigga.docx` có ghi đáp án `22. perform`, nhưng trong hình ảnh đề bài gốc (`image2.jpg`) phần Word Form chỉ có từ câu 1 đến câu 21, không có câu hỏi gốc cho câu 22. Theo đúng yêu cầu không tự sáng tác câu hỏi, ứng dụng chỉ đưa vào đúng **41 câu hỏi có đầy đủ đề bài và đáp án** (10 Pronunciation + 10 Word Stress + 21 Word Form).
- **Text-to-Speech (Đọc phát âm):** Phụ thuộc vào bộ giọng đọc tiếng Anh (`en-GB` / `en-US`) được cài sẵn trên hệ điều hành Android/trình duyệt của thiết bị.
