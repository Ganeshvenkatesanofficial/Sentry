/** Shared document metadata and layout for the Sentry console. */
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sentry — AI scam-shield",
  description: "Forward any scam call. Sentry handles it.",
  icons: { icon: "/art/sentry-shield.svg" },
  themeColor: "#F22F46",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
