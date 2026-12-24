# 👻 Tâm Linh Studio

Làm video series "Tâm Linh Dân Gian" (dọc 1080×1920): AI viết **kịch bản JSON**, bấm nút là có video.

## Dùng hằng ngày

1. Mở: `./start.sh` → http://127.0.0.1:3960
2. **Tạo video** → chọn tập → **Copy prompt cho AI** → dán vào ChatGPT / Gemini / Claude web.
3. Dán JSON AI trả về → **Kiểm tra** (có lỗi thì **Copy lỗi gửi lại AI**) → **Nhập + tạo video ngay**.
4. **Output** → xem video → **Đưa vào series**.

Làm nhiều tập: nhập hết kịch bản rồi vào **Kế hoạch & tiến độ → Làm hàng loạt**.

## Cần có

Node 18+, Python 3.9+, ffmpeg, và VoiceStudio ở `../VoiceStudio` (tự bật khi tạo video). Giọng đọc `21c5900a`.

## Thư mục

| Đâu | Gì |
|---|---|
| `studio/prompt.md` | luật viết kịch bản gửi cho AI |
| `studio/profiles.json` | giọng, tốc độ, nhạc, thư mục đăng |
| `plans/tam-linh.json` | kế hoạch tập |
| `examples/mau.json` | kịch bản mẫu (tập 35) |
| `HUONG-DAN-VIET-KICH-BAN.md` | prompt đầy đủ để gửi người / AI khác (tự sinh khi mở Studio) |
| `src/` | bộ dựng hình |

Video lưu ở `out/`, bản đăng ở `../motion-video/upload/series-tam-linh/`.
Nhạc nền không nằm trong repo (bản quyền): tự đặt file vào `public/music/midnight-empty-village.mp3`, thiếu file thì video không có nhạc.
