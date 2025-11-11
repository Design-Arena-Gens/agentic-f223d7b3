import type { Metadata } from "next";
import "./globals.css";
import { Cinzel, Inter } from "next/font/google";

const display = Cinzel({ subsets: ["latin"], weight: ["400", "600", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "रत्नावली की संध्या",
  description: "भानगढ़ के राजमहल में रत्नावली और सिंधु की कथा का संवेदनशील अनुभव।"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi" className={`${display.className} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
