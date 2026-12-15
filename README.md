# 🎵 CrossTune — Trình Phát Nhạc Đa Nền Tảng (NSN Edition)

Ứng dụng web nghe nhạc đa nền tảng (**Spotify · YouTube · SoundCloud**) hiện đại, tích hợp **10-Band AI Equalizer**, **Mixup chuyển bài mượt (0–20s)**, **Lời bài hát đồng bộ thời gian thực (Synced LRC)** và **Chế độ Toàn màn hình Lyrics / MV**.

- 🌐 **Live Demo (GitHub Pages):** [https://nsnnam.github.io/crosstune/](https://nsnnam.github.io/crosstune/)
- 📦 **GitHub Repository:** [https://github.com/Nsnnam/crosstune](https://github.com/Nsnnam/crosstune)

## ✨ Tính năng nổi bật

- **Đa nền tảng không quảng cáo:** Duyệt danh sách Thịnh hành, Top Mixes, Album nổi bật và tìm kiếm trực tuyến hàng triệu bài hát qua iTunes Search API.
- **Phát nhạc trực tiếp & Nhập link URL:** Hỗ trợ phát YouTube qua YouTube IFrame API, HTML5 Audio stream và dán link trực tiếp (`.mp3`, `.m4a`, `youtube.com`, `youtu.be`).
- **10-Band AI Equalizer (`32Hz–16kHz`):** Tự động phân tích thể loại bài hát (AI Tự động), hỗ trợ 9 preset phòng thu (Pop, Ballad, Hip-Hop, EDM, Rock, Jazz, Bass Boost, Vocal) và tinh chỉnh thủ công từng dải tần.
- **Lời bài hát đồng bộ (LRCLIB):** Tự động tải và cuộn lời bài hát khớp nhịp thời gian thực, cho phép chạm vào từng câu hát để tua nhanh.
- **Thư viện cá nhân (LocalStorage):** Lưu bài hát Đã thích, Playlist cá nhân, Lịch sử nghe và cài đặt giao diện hoàn toàn trên trình duyệt với tiền tố `nsn-crosstune-*`.

## 📋 Thông tin chuẩn NSN App Standard

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Tác giả** | Nguyễn Sơn Nam (`Nsnnam` / `NamNS` / `NSN`) |
| **Phiên bản** | `1.0.0` |
| **Múi giờ** | `Asia/Ho_Chi_Minh` (GMT+7) |
| **Ngăn xếp công nghệ** | Next.js 16 (Static Export), React 19, TypeScript, Tailwind CSS v4 |
| **Ủng hộ tác giả** | `NGUYEN SON NAM · 8855989777 · BIDV — PGD Nguyễn Tất Thành` |

## 🛠️ Chạy cục bộ

```bash
npm install
npm run dev
```

Build static export (khớp GitHub Pages):

```powershell
$env:NEXT_PUBLIC_BASE_PATH="/crosstune"; npm run check
```
