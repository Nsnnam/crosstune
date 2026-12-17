# Changelog — CrossTune (NSN Edition)

Tất cả các thay đổi đáng chú ý của dự án được ghi nhận theo chuẩn [Keep a Changelog](https://keepachangelog.com/vi/1.0.0/) và [Semantic Versioning](https://semver.org/). Múi giờ chuẩn: `Asia/Ho_Chi_Minh` (GMT+7).

## [1.2.0] - 2026-12-17

### Added & Improved
- **Khám phá & Playlist thịnh hành theo quốc gia:** Tự động cập nhật Top 25 Thịnh hành, Top Pop, Top Rap/Hip-Hop, Top Dance/EDM theo quốc gia (`VN`, `US`, `KR`, `JP`, `GB`) cùng các Audius Trending Playlists.
- **Tự động phiên bài hát sang YouTube:** Tự động tìm và gắn `youtubeId` thật khi phát bài hát từ bảng xếp hạng, kèm nút **Phiên tất cả sang YouTube** cho cả Playlist.
- **Chọn Playlist & Phát tất cả:** Hộp thoại chọn Playlist khi bấm dấu `+`, nút Phát tất cả trên thẻ Playlist/Thư viện/Đã thích và đồng bộ hàng đợi theo danh sách đang nghe.

## [1.1.0] - 2026-12-15

### Added & Improved
- **Tối ưu giao diện Mobile (`100dvh`):** Khắc phục triệt để lỗi lọt đáy mất thanh phát nhạc và menu điều hướng trên điện thoại; thêm nút mở **Mobile Drawer Menu** ở góc trái TopBar và thu gọn `PlayerBar` phù hợp màn hình nhỏ.
- **Nút chức năng nhanh ngay trong ảnh bài hát:** Đưa 5 nút (Ưa thích, Thêm vào Playlist, Hàng đợi, Tải về, Thông tin) vào lớp phủ gradient dưới ảnh bìa, tối ưu diện tích và bấm ngay không cần phát nhạc.
- **Lưu trữ bền vững (`localStorage`):** Sửa lỗi ghi đè dữ liệu khi F5; tự động lưu cache lời bài hát (`nsn-crosstune-lyrics-cache`), bài đang phát, hàng đợi, playlist cá nhân và bài hát ưa thích.
- **Tải nhạc đa định dạng:** Hỗ trợ tải MP3, chuyển đổi WAV 16-bit PCM trực tiếp trên trình duyệt, OGG, lời `.LRC`/`.TXT` và ảnh bìa `.JPG`.
- **YouTube Music Trending & Chạy nền:** Tự động cập nhật bảng xếp hạng từ YouTube Music (`filter=music_songs`) & Audius, tìm kiếm YouTube trực tiếp, hỗ trợ YouTube Playlist, và phát nhạc chạy nền qua `Media Session API`.
- **Giao diện Giáng Sinh:** Dây đèn thông Noel, hiệu ứng tuyết rơi, thanh seekbar ông già Noel cưỡi tuần lộc và tùy chỉnh/xóa ảnh nền.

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
