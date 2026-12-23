import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "My Books · 私人书房",
  description: "让读过的书、写过的思考，长成下一本书。",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
