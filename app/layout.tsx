import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Platform Physics Tweaker",
  description:
    "A browser-based platformer movement lab for testing controller feel in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
