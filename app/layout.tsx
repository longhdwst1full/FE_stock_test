import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FE Stock - Thị trường Chứng khoán Việt Nam",
  description:
    "Theo dõi thị trường chứng khoán Việt Nam realtime với dữ liệu chi tiết, biểu đồ và tin tức",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">{children}</body>
    </html>
  );
}
