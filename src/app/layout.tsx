import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniTask",
  description: "Lightweight Kanban board for small teams",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="h-full" suppressHydrationWarning>{children}</body>
    </html>
  );
}
