import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Body & Sleeves — Coming Soon",
  description: "Something new is coming. Sign up to be the first to know when Body & Sleeves launches.",
  openGraph: {
    title: "Body & Sleeves — Coming Soon",
    description: "Premium apparel. Launching soon.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
