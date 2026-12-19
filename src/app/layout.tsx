import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReelGenius AI — Your Photos. Your Imagination. Your AI Videos.",
  description:
    "Create realistic AI dancing videos, photo animations, talking avatars, and multilingual reels.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
