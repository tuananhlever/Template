import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { store } from "@/config/store";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: store.name,
  description: `${store.name} is a clothing shop. Choose a piece and check out in one window.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={store.locale.split("-")[0] || "en"}
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
