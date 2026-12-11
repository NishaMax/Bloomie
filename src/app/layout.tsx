import "@fontsource-variable/dm-sans";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bloomie | Handmade Bouquets for Meaningful Moments",
  description:
    "Discover handmade Bloomie bouquets for birthdays, weddings, proposals, and the moments worth celebrating.",
  openGraph: {
    title: "Bloomie | Handmade Bouquets",
    description: "Handmade bouquets for life's meaningful moments.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}