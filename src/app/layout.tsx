import type { Metadata } from "next";
import "./globals.css";
import { withBasePath } from "@/lib/meta";

export const metadata: Metadata = {
  title: "🎵 CrossTune — Trình phát nhạc đa nền tảng · NSN",
  description:
    "CrossTune — Trình phát nhạc đa nền tảng Spotify, YouTube & SoundCloud với 10-Band AI EQ, Mixup, Lời bài hát đồng bộ & Chế độ MV.",
  icons: {
    icon: withBasePath("/favicon.svg"),
    shortcut: withBasePath("/favicon.svg"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="icon" type="image/svg+xml" href={withBasePath("/favicon.svg")} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#141415] text-[#ededed] antialiased overflow-hidden">
        {children}
      </body>
    </html>
  );
}
