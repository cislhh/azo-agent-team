import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "资源规划",
  description: "围绕真实团队容量制定交付计划。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
