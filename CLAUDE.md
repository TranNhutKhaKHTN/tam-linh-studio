# Tâm Linh Studio — quy tắc cho Claude

Mục tiêu: **tiết kiệm token**. Claude (hoặc AI khác) chỉ viết kịch bản JSON; máy đọc giọng, căn phụ đề, render, đưa vào series.

## Làm một tập (cách rẻ nhất)

1. `python3 studio/server.py prompt --ep N` → prompt chuẩn (luật nội dung, thư viện hình, định dạng, ví dụ). Kế hoạch: `plans/tam-linh.json`.
   **Không đọc** `src/` hay `studio/*.py` để viết kịch bản; prompt đã đủ. 1–2 lượt WebSearch để tả đúng tín ngưỡng.
2. Viết `projects/_inbox/tap-NN.json`.
3. `python3 studio/server.py check projects/_inbox/tap-NN.json` → sửa đến khi hết `✗ LỖI` và `⚠ LUẬT`.
4. Nhập vào UI (bắt buộc): `python3 studio/server.py import projects/_inbox/tap-NN.json --ep N`. Chỉ nhập 1 lần/tập (lần 2 tạo dự án đuôi `-2`). Người dùng bấm nút làm video trên UI.
5. Chỉ khi được bảo làm video luôn: thay bước 4 bằng `caffeinate -i python3 studio/server.py make <file> --ep N`, rồi `python3 studio/server.py publish <slug> --ep N` (link vào `../motion-video/upload/series-tam-linh/`, ghi `videos.json`, chạy `series_check`, phải ra `✓`). Bước này thay cho bước 2–4 của quy tắc "video vào series" trong `startup/CLAUDE.md`.
6. Báo cáo ngắn: tập số, title, đường dẫn.

## Khi nào mới sửa code

- **Thêm hình:** vẽ component trong `src/lib/decor.tsx`, thêm 1 mục `DECOR` trong `src/engine.tsx`, thêm 1 dòng `I(...)` trong `studio/gen_catalog.py` rồi chạy `python3 studio/gen_catalog.py` (không sửa tay `catalog.json`). `npx tsc --noEmit -p .`, xem ở trang Thư viện.
- **Giọng, tốc độ, nhạc, thư mục đăng:** `studio/profiles.json`. **Luật viết:** `studio/prompt.md`, `LAW` trong `studio/check.py`.
- Không viết code riêng cho từng tập.
