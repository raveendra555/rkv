import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LuxStay – Premium Hotel Booking Platform",
    template: "%s | LuxStay",
  },
  description:
    "Discover and book the world's finest hotels. LuxStay connects travelers with premium hotel experiences.",
  keywords: ["hotel booking", "luxury hotels", "travel", "accommodation"],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "LuxStay",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white">{children}</body>
    </html>
  );
}
