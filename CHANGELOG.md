# Changelog — CrossTune (NSN Edition)

Tất cả các thay đổi đáng chú ý của dự án được ghi nhận theo chuẩn [Keep a Changelog](https://keepachangelog.com/vi/1.0.0/) và [Semantic Versioning](https://semver.org/). Múi giờ chuẩn: `Asia/Ho_Chi_Minh` (GMT+7).

## [1.0.0] - 2026-12-15

### Added
- Khởi tạo ứng dụng **CrossTune** độc lập theo chuẩn **NSN App Standard**.
- Tái tạo giao diện Obsidian Dark & Warm Amber (`#141415` / `#e5884b`) với font `Be Vietnam Pro` & `Plus Jakarta Sans`.
- Tích hợp danh mục nhạc Thịnh hành, Top Mixes, Album nổi bật, Playlist nổi bật.
- Tích hợp tìm kiếm trực tuyến qua iTunes Search API & phát nhạc qua YouTube IFrame API / HTML5 Audio.
- Tích hợp **10-Band AI Equalizer** (`32Hz` – `16kHz`) qua Web Audio API `BiquadFilterNode` cùng thanh trượt **Mixup (0–20s)**.
- Tích hợp **Lời bài hát đồng bộ thời gian thực (LRC)** qua LRCLIB API & chế độ toàn màn hình Lyrics/MV.
- Lưu trữ Thư viện, Bài hát đã thích, Playlist cá nhân & Lịch sử vào `localStorage` (`nsn-crosstune-*`).
- Cấu hình GitHub Actions tự động build static export (`output: "export"`) và triển khai lên GitHub Pages.
