# CLAUDE.md

Tài liệu định hướng cho dự án **genfilekanji** — công cụ sinh file PDF luyện viết tay tiếng Nhật (kanji/hiragana) theo phong cách "xóa mù kanji - chiết tự".

## 1. Mục tiêu sản phẩm

Một tool nhận vào danh sách từ vựng tiếng Nhật (dạng JSON) và xuất ra một file **PDF luyện viết tay** giống hệt định dạng của file tham khảo `Bai2-luyenviet.pdf`. Người dùng dán/nhập JSON → bấm "Xuất PDF" → nhận về file PDF sẵn sàng in ra giấy để luyện viết.

Đây là công cụ cá nhân/nội bộ cho người tạo tài liệu học tiếng Nhật (giáo viên, người tự học chia sẻ tài liệu), không phải sản phẩm SaaS thương mại. Ưu tiên: **độ chính xác của layout PDF khi in ra giấy** hơn là độ hoa mỹ của giao diện nhập liệu.

## 2. Input — Schema JSON

Mảng các object, mỗi object là một từ vựng:

```json
[
  {
    "word": "新聞",
    "reading": "しんぶん",
    "hanviet": "TÂN VĂN",
    "meaning": "Báo",
    "example": "父は新聞を読みます",
    "exampleVi": "Bố tôi đang đọc báo"
  }
]
```

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `word` | string | có | Từ/cụm từ cần luyện viết. Có thể là kanji, hoặc thuần hiragana (từ ngữ pháp như これ, その, あの) |
| `reading` | string | có | Cách đọc hiragana. Nếu `word` đã thuần hiragana thì `reading` thường trùng `word` hoặc để rỗng |
| `hanviet` | string | **có thể rỗng** | Âm Hán Việt. Từ ngữ pháp thuần hiragana (これ, この, あの…) sẽ không có Hán Việt → để `""` |
| `meaning` | string | có | Nghĩa tiếng Việt ngắn gọn |
| `example` | string | có | Câu ví dụ tiếng Nhật có chứa `word` |
| `exampleVi` | string | có | Dịch nghĩa câu ví dụ |

### Quy tắc hiển thị quan trọng (rút ra từ bản tham khảo)

Có **2 kiểu block** khác nhau tùy `word` có chứa kanji hay không:

- **Từ có kanji** (本, 辞書, 雑誌, 新聞…): hiển thị `word（reading）` trên header dòng, dòng phụ bên dưới là `HANVIET - meaning` (viết hoa phần Hán Việt), ví dụ: `辞書（じしょ）` rồi `TỪ THƯ - Từ điển`.
- **Từ thuần hiragana / từ ngữ pháp** (これ, あれ, それ, この, その, あの…): **không** hiển thị `reading` (vì trùng `word`) và **không** hiển thị dòng Hán Việt. Chỉ hiển thị `word` lớn, rồi bên dưới là `meaning` (in nghiêng, không viết hoa toàn bộ), ví dụ: `これ` rồi `Đây`.

→ Logic render phải tự phát hiện: nếu `hanviet` rỗng (hoặc `word` không chứa ký tự kanji) thì dùng layout kiểu 2, ngược lại dùng layout kiểu 1. Không hard-code theo danh sách từ.

## 3. Output — Đặc tả layout trang PDF

Tham khảo `Bai2-luyenviet.pdf`. Khổ giấy **A4 dọc**, mỗi trang gồm nhiều block từ vựng xếp theo chiều dọc, mỗi block gồm 2 phần: **header thông tin** + **hàng ô luyện viết**.

```
┌──────────────────────────────────────────────────────────┐
│ これ                                    これは本です       │
│ Đây                                    Đây là quyển sách  │
│ ┌┄┄┬┄┄┐┌┄┄┬┄┄┐┌┄┄┬┄┄┐┌┄┄┬┄┄┐┌┄┄┬┄┄┐┌┄┄┬┄┄┐┌┄┄┬┄┄┐...      │
│ ┊  ┊  ┊┊  ┊  ┊┊  ┊  ┊┊  ┊  ┊┊  ┊  ┊┊  ┊  ┊┊  ┊  ┊...      │
│ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄...      │
│ └┄┄┴┄┄┘└┄┄┴┄┄┘└┄┄┴┄┄┘└┄┄┴┄┄┘└┄┄┴┄┄┘└┄┄┴┄┄┘└┄┄┴┄┄┘...      │
└──────────────────────────────────────────────────────────┘
```

### 3.1 Header trang
- Trái: có thể để trống hoặc metadata tùy chọn (bản gốc có timestamp export, không bắt buộc)
- Giữa: tiêu đề bài học (tùy chọn, có thể là input riêng hoặc bỏ qua ở bản MVP)
- Footer mỗi trang: số trang `n/N` (phải), có thể thêm watermark/branding nhẹ chéo góc trang (tùy chọn thẩm mỹ, không phải yêu cầu chức năng cốt lõi)

### 3.2 Mỗi block từ vựng
Bố cục 2 cột trong 1 block:
- **Cột trái**: `word` (font lớn, đậm) + dòng phụ bên dưới (reading+hanviet hoặc meaning, tùy loại — xem mục 2)
- **Cột phải** (căn phải, cùng hàng với `word`): câu `example` (tiếng Nhật), dòng dưới là `exampleVi` (in nghiêng, cỡ nhỏ hơn)

### 3.3 Khu vực ô luyện viết (phần quan trọng nhất)

- Một hàng gồm **N ô vuông** liền nhau, mỗi ô có **đường viền nét đứt (dashed border)** mờ.
- Bên trong mỗi ô có **2 đường nét đứt mờ hơn** chia ô thành 4 phần bằng nhau (1 dọc + 1 ngang, dạng dấu thập `+`) — đây là lưới định vị nét chữ chuẩn kiểu vở tập viết Nhật (genkouyoushi đơn giản hóa).
- Kích thước ô ước lượng: hình vuông, đủ lớn để viết kanji nhiều nét (bản gốc dùng khoảng 6 ô/hàng cho kanji phức tạp — 本, 辞書, 雑誌, 新聞 — và khoảng 10 ô/hàng cho hiragana/từ ngắn — これ, あれ, それ, この, その, あの). Số ô cụ thể có thể tính theo bề rộng trang khả dụng chia cho kích thước ô cố định, không cần hard-code.
- **Cơ chế "xóa mù" (fade-out tracing)**: đây là tên gọi cốt lõi của phương pháp (tiêu đề gốc "XÓA MÙ KANJI"). Các ô **đầu hàng** in chữ mẫu màu xám mờ (opacity thấp, ví dụ ~15-30%) để học viên **tô đè lên** luyện nét; càng về sau độ mờ càng giảm dần (hoặc chữ mẫu biến mất hẳn), các ô **cuối hàng để trắng hoàn toàn** để học viên **tự viết lại từ trí nhớ** — không còn chữ mẫu dẫn đường. Đây là mục đích sư phạm chính, cần làm đúng: không phải toàn bộ ô đều có chữ mờ giống nhau.
  - Gợi ý tham số cấu hình: `traceCount` (số ô có chữ mẫu, có thể set fade giảm dần) và tổng số ô mỗi hàng; phần còn lại luôn trắng.

## 4. Đề xuất kiến trúc kỹ thuật

Chưa có code trong repo — đây là gợi ý khởi điểm, cần xác nhận lại với user trước khi implement nếu có thay đổi lớn.

- **Runtime**: Node.js + TypeScript.
- **PDF engine**: render HTML/CSS → PDF bằng **Puppeteer** (headless Chromium print-to-PDF), thay vì vẽ PDF bằng API cấp thấp (pdf-lib/jsPDF thuần). Lý do: layout có lưới ô nét đứt, chữ Kanji/Hiragana/tiếng Việt có dấu trộn lẫn, căn chỉnh 2 cột — làm bằng HTML/CSS + flexbox/grid dễ chính xác và dễ chỉnh sửa hơn nhiều so với vẽ tọa độ tay.
- **Font**: bundle sẵn font hỗ trợ tiếng Nhật + tiếng Việt có dấu (ví dụ Noto Sans JP / Noto Serif JP cho phần kanji, một font sans có dấu tốt cho phần tiếng Việt) dưới dạng file local (không phụ thuộc CDN) để đảm bảo render đúng trong Chromium headless và khi in.
- **Frontend**: trang tĩnh đơn giản — textarea nhập JSON (có validate + hiển thị lỗi rõ ràng nếu JSON sai) + nút "Xuất PDF". Có thể thêm preview nhanh 1 block trước khi xuất để kiểm tra layout. Không cần thiết kế cầu kỳ — đây là công cụ thao tác nhanh, ưu tiên rõ ràng và ít thao tác hơn là thẩm mỹ.
- **Server**: Express nhỏ phục vụ UI tĩnh + endpoint `POST /api/export` nhận JSON, chạy Puppeteer, trả về PDF buffer để tải xuống.

### Cấu trúc thư mục đề xuất

```
genfilekanji/
  package.json
  src/
    server.ts             # Express: serve UI + POST /api/export
    pdf/
      template.ts          # build HTML string từ danh sách từ vựng
      template.css          # style in ấn: khổ trang, lưới ô, font
      renderPdf.ts          # wrapper Puppeteer: HTML -> PDF buffer
      wordBlock.ts          # logic phân loại block kanji vs hiragana (mục 2)
    public/
      index.html            # UI nhập JSON + nút xuất
      app.js
      styles.css
    fonts/                  # font .woff2 bundle sẵn (Noto Sans/Serif JP...)
  CLAUDE.md
```

## 5. Quyết định đã chốt (không cần hỏi lại)

- **Số ô/hàng**: tự tính theo bề rộng trang khả dụng chia cho kích thước ô cố định (không hard-code số ô). Kết quả tương đương bản gốc: ~6 ô cho kanji phức tạp, ~10 ô cho hiragana/từ ngắn.
- **`traceCount` / fade**: fade dần nhiều bậc — vài ô đầu (vd 3-4 ô) giảm dần độ mờ (vd 30% → 20% → 10%), các ô còn lại trong hàng để trắng hoàn toàn. Không dùng kiểu chỉ 2 trạng thái mờ/trắng đồng nhất.
- **Khổ giấy**: chỉ A4 dọc. Không thêm option chọn khổ giấy khác.
- **Watermark/branding**: bỏ hoàn toàn, không giữ watermark của bản gốc ("Nhai kanji", `@thocodehoctiengnhat") và không thêm branding riêng.
- **Ngắt trang**: tự động ngắt trang khi hết chỗ trên trang A4 (không cần cấu hình gom số từ/trang thủ công).

## 6. Quy ước phát triển

- Không thêm cấu hình/abstraction cho các trường hợp chưa có trong spec (ví dụ: đa ngôn ngữ ngoài Việt/Nhật) — chỉ build đúng những gì mục 2-3 mô tả.
- Logic phân loại "từ có kanji hay không" nên dùng regex kiểm tra Unicode range kanji (`\p{Script=Han}`), không dựa vào việc `hanviet` có rỗng hay không (vì đó là dữ liệu input có thể thiếu sót, còn ký tự trong `word` là nguồn sự thật đáng tin hơn).
- Test bằng cách xuất thử với chính bộ dữ liệu trong file tham khảo (これ, あれ, それ, この, その, あの, 本, 辞書, 雑誌, 新聞) và so sánh trực quan với `Bai2-luyenviet.pdf`.
