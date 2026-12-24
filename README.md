# ENGLISH 8 MASTER (`ENG8`)

Ứng dụng học tiếng Anh lớp 8 dạng **Progressive Web App (PWA)** tối ưu cho điện thoại Android và máy tính, hỗ trợ cài đặt trực tiếp lên màn hình chính và học hoàn toàn **offline** sau lần truy cập đầu tiên.

---

## 1. Giới thiệu & Mục đích sử dụng

**ENGLISH 8 MASTER** được xây dựng chuyên biệt cho học sinh lớp 8 ôn luyện 3 dạng bài trọng tâm:

- **Pronunciation (Phát âm):** 10 câu hỏi trắc nghiệm có **gạch chân chính xác** nhóm chữ cái cần kiểm tra phát âm theo tài liệu gốc, kèm phiên âm IPA chuẩn và giải thích tiếng Việt.
- **Word Stress (Nhấn âm):** 10 câu hỏi trắc nghiệm trọng âm kèm phiên âm IPA có dấu trọng âm chính `ˈ` và giải thích ngắn gọn bằng tiếng Việt.
- **Word Form (Biến đổi từ):** 21 câu hỏi tự luận điền từ trực tiếp, chấm đáp án không phân biệt chữ hoa/thường, tự động loại bỏ khoảng trắng thừa, không chấp nhận sai chính tả, kèm giải thích từ loại, cách biến đổi và nghĩa tiếng Việt.

> **Nguồn dữ liệu chính thức:** Toàn bộ 41 câu hỏi và đáp án được trích xuất 100% nguyên văn từ tài liệu `supernigga.docx` (đối chiếu cả văn bản và hình ảnh gốc). Không tự sáng tác thêm câu hỏi và không thay đổi đáp án gốc.

---

## 2. Tính năng nổi bật

### 3 Chế độ học tập
1. **Practice Mode (Luyện tập):** Chấm và giải thích ngay sau mỗi câu, cho phép làm lại câu hỏi, có thanh tiến độ, nút Previous/Next và bộ chuyển nhanh số câu.
2. **Exam Mode (Kiểm tra):** Ẩn đáp án trong suốt quá trình làm bài, đồng hồ đếm ngược tùy chọn, đánh dấu câu cần xem lại, cảnh báo khi còn câu chưa làm, chấm điểm thang 10 sau khi nộp bài.
3. **Mixed Mode (Đề tổng hợp):** Kết hợp cả 3 phần, cho phép chọn số câu, xáo trộn câu hỏi và xáo trộn phương án A/B/C/D mà vẫn giữ nguyên đáp án chính xác, không lặp câu.

### 15 Tiện ích tích hợp
- **Mistake Notebook (Sổ tay lỗi sai):** Tự động lưu câu làm sai, luyện tập riêng, xem giải thích và xóa khi đã nắm vững (có xác nhận).
- **Favorites (Câu yêu thích):** Đánh dấu câu quan trọng và luyện tập riêng.
- **Study Statistics (Thống kê học tập):** Tổng câu đã làm, đúng/sai, tỷ lệ chính xác, tiến độ từng phần, điểm trung bình thang 10, lịch sử làm bài.
- **Random Quiz (Đề ngẫu nhiên):** Sinh đề nhanh không lặp câu từ ngân hàng 41 câu hiện có.
- **Answer Review (Xem lại đáp án):** Lọc tất cả / câu đúng / câu sai sau khi nộp bài, giữ nguyên phần gạch chân phát âm và giải thích chi tiết.
- **Text-to-Speech (Đọc phát âm):** Phát âm chuẩn Anh-Anh / Anh-Mỹ bằng Web Speech API tích hợp sẵn trên trình duyệt.
- **IPA Vocabulary (Từ vựng & Phiên âm IPA):** Tra cứu nhanh toàn bộ từ vựng trong 41 câu hỏi kèm nút nghe phát âm.
- **Word Family (Gia đình từ):** Tổng hợp 17 họ từ xuất hiện trong phần Word Form (Danh từ, Động từ, Tính từ, Trạng từ).
- **Study Timer (Đồng hồ học tập):** Đồng hồ đếm giờ học trực tiếp ngay trên thanh tiêu đề.
- **Continue Learning (Tiếp tục bài học):** Tự động lưu phiên đang làm dở để quay lại bất cứ lúc nào.
- **Question Navigator (Bảng điều hướng câu hỏi):** Xem trạng thái đã làm / chưa làm / đang đánh dấu và nhảy tới bất kỳ câu nào.
- **Personalization (Cá nhân hóa):** Light Mode / Dark Mode, 3 cỡ chữ (Nhỏ / Vừa / Lớn), bật/tắt hiệu ứng chuyển cảnh.
- **Reset Data (Đặt lại dữ liệu):** Xóa tiến độ hoặc lỗi sai có hộp thoại xác nhận an toàn.
- **Score System (Hệ thống chấm điểm thang 10):** Tự động quy đổi điểm thang 10 và nhận xét khích lệ.
- **Offline Mode & PWA:** Hoạt động hoàn toàn không cần mạng sau lần tải đầu tiên nhờ Service Worker và Cache API; không phụ thuộc CDN ngoài.

---

## 3. Cấu trúc thư mục dự án

```text
Hoc-anh-van/
├── index.html                      # Khung giao diện PWA mobile-first
├── manifest.json                   # Cấu hình Web App Manifest (ENG8, standalone)
├── service-worker.js               # Service Worker cache offline App Shell
├── README.md                       # Tài liệu hướng dẫn dự án
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions tự động triển khai GitHub Pages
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
└── js/
    ├── questions.js                # Ngân hàng 41 câu hỏi, IPA, giải thích, Word Family
    ├── storage.js                  # Quản lý dữ liệu học tập bằng localStorage
    ├── statistics.js               # Tính toán thống kê & điểm thang 10
    ├── quiz.js                     # Bộ máy chấm điểm, xáo trộn & quản lý phiên làm bài
    ├── install.js                  # Đăng ký Service Worker & cài đặt PWA thực tế
    └── app.js                      # Bộ điều khiển giao diện & 15 tiện ích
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

Toàn bộ ngân hàng câu hỏi nằm trong tệp `js/questions.js`:
- Mảng `PRONUNCIATION_QUESTIONS`: Mỗi phương án có `{ label, word, before, underlined, after, ipa, meaning }` để đảm bảo gạch chân chính xác vị trí chữ cái cần kiểm tra.
- Mảng `STRESS_QUESTIONS`: Mỗi phương án có `{ label, word, ipa, stress, syllables, meaning }`.
- Mảng `WORD_FORM_QUESTIONS`: Mỗi câu gồm `{ id, number, sentence, hint, answer, wordType, explanation, meaning }`.

Sau khi cập nhật nội dung, hãy tăng phiên bản `CACHE_NAME` trong `service-worker.js` (ví dụ từ `eng8-master-v1.0.0` lên `eng8-master-v1.0.1`) để thiết bị người dùng tự động tải bản mới.

---

## 6. Triển khai lên GitHub Pages

Repository mục tiêu: `https://github.com/nnnamgimini5/Hoc-anh-van`

1. Tải toàn bộ nội dung trong thư mục dự án lên nhánh `main` của repository `Hoc-anh-van` (giữ nguyên cấu trúc thư mục, bao gồm `.github/workflows/deploy.yml`).
2. Vào **Settings → Pages** trong repository trên GitHub.
3. Ở mục **Build and deployment → Source**, chọn **GitHub Actions** (hoặc **Deploy from a branch** → nhánh `main`, thư mục `/ (root)`).
4. Chờ workflow **Deploy ENGLISH 8 MASTER to GitHub Pages** chạy hoàn tất (khoảng 1–2 phút).
5. Truy cập ứng dụng tại:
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
