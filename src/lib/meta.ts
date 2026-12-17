export interface ChangelogItem {
  version: string;
  date: string;
  changes: string[];
}

export interface CoffeeInfo {
  title: string;
  blurb: string;
  accountName: string;
  accountNumber: string;
  bank: string;
  method: string;
  thanks: string;
  qrAlt: string;
  qrPath: string;
}

export interface AppMeta {
  name: string;
  shortName: string;
  appCode: string;
  version: string;
  date: string;
  author: string;
  authorShort: string;
  role: string;
  github: string;
  liveUrl: string;
  sourceRef: string;
  timezone: string;
  coffee: CoffeeInfo;
  changelog: ChangelogItem[];
}

export const NSN_APP_META: AppMeta = {
  name: "CrossTune — Trình Phát Nhạc Đa Nền Tảng",
  shortName: "CrossTune",
  appCode: "NSN_CROSSTUNE",
  version: "1.2.0",
  date: "2026-12-17",
  author: "Nguyễn Sơn Nam (Nsnnam)",
  authorShort: "NSN",
  role: "Tác giả · Hệ thống ứng dụng NSN App Standard",
  github: "https://github.com/Nsnnam/crosstune",
  liveUrl: "https://nsnnam.github.io/crosstune/",
  sourceRef: "https://crosstune.vercel.app/",
  timezone: "Asia/Ho_Chi_Minh",
  coffee: {
    title: "Mời cà phê ☕",
    blurb:
      "Nếu CrossTune mang lại trải nghiệm nghe nhạc mượt mà và hữu ích cho bạn, hãy ủng hộ tác giả một tách cà phê nhé!",
    accountName: "NGUYEN SON NAM",
    accountNumber: "8855989777",
    bank: "BIDV — PGD Nguyễn Tất Thành",
    method: "Quét mã VietQR bên dưới để chuyển khoản nhanh",
    thanks: "Cảm ơn bạn đã ủng hộ!",
    qrAlt: "QR VietQR ủng hộ - BIDV 8855989777",
    qrPath: "/docs/coffee-qr.jpg",
  },
  changelog: [
    {
      version: "1.2.0",
      date: "2026-12-17",
      changes: [
        "Tự động cập nhật các Playlist & Bảng xếp hạng thịnh hành theo quốc gia (VN, US, KR, JP, GB) và theo thể loại (Pop, Hip-Hop, EDM) cùng Audius Trending Playlists vào mục Khám phá & Playlist",
        "Tự động phiên bài hát từ bảng xếp hạng sang link YouTube thật (resolveTrackToYouTube) khi phát hoặc bấm 'Phiên tất cả sang YouTube' trên toàn bộ Playlist",
        "Thêm hộp thoại chọn Playlist (PlaylistPickerModal) khi bấm dấu + & nút Phát tất cả trên thẻ Playlist/Thư viện/Đã thích",
        "Đồng bộ hàng đợi (queue) theo danh sách đang nghe để bấm Next luôn chuyển đúng bài tiếp theo",
      ],
    },
    {
      version: "1.1.0",
      date: "2026-12-15",
      changes: [
        "Sửa triệt để lỗi giao diện màn hình nhỏ (Mobile): sử dụng 100dvh chống lọt đáy thanh phát nhạc & menu dưới, bổ sung Mobile Drawer Menu và tối ưu PlayerBar trên điện thoại",
        "Đưa thanh 5 nút chức năng nhanh (Ưa thích, Thêm vào Playlist, Hàng đợi, Tải về, Thông tin) vào ngay bên trong ảnh bìa bài hát, tối ưu diện tích và luôn hiển thị rõ ràng",
        "Khắc phục lỗi ghi đè localStorage khi tải lại trang; tự động lưu giữ Lyrics cache, Playlist, Thư viện, Bài hát ưa thích, Hàng đợi và bài đang phát",
        "Tích hợp tải nhạc về máy đa định dạng (MP3, WAV Lossless 16-bit, OGG, LRC, TXT, JPG) & tìm kiếm bản Audius / sao chép lệnh yt-dlp",
        "Tự động cập nhật Top Thịnh hành từ YouTube Music (filter=music_songs) & Audius theo khu vực, hỗ trợ tìm kiếm YouTube trực tiếp và phát chạy nền qua Media Session API",
        "Thêm giao diện Giáng Sinh (dây thông đèn nhấp nháy, tuyết rơi, thanh seekbar ông già Noel cưỡi tuần lộc) & cho phép tùy chỉnh/xóa hình nền",
      ],
    },
    {
      version: "1.0.0",
      date: "2026-12-15",
      changes: [
        "Khởi tạo ứng dụng CrossTune theo chuẩn NSN App Standard",
        "Tái tạo giao diện Obsidian Dark & Warm Amber đặc trưng với font Be Vietnam Pro & Plus Jakarta Sans",
        "Hỗ trợ tìm kiếm nhạc trực tuyến qua iTunes Search API & phát nhạc YouTube IFrame / HTML5 Audio",
        "Tích hợp 10-Band AI Equalizer (32Hz–16kHz), chế độ Mixup chuyển bài mượt (0–20s)",
        "Tích hợp lời bài hát đồng bộ thời gian thực (Synced LRC) qua LRCLIB API & chế độ MV toàn màn hình",
        "Hỗ trợ lưu Thư viện, Bài hát đã thích, Playlist cá nhân & cài đặt vào localStorage (tiền tố nsn-crosstune-*)",
      ],
    },
  ],
};

export function getBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH || "";
}

export function withBasePath(path: string): string {
  const base = getBasePath();
  if (!base) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}
