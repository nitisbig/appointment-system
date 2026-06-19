import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrightSmile Dental — Modern Dentistry & Easy Online Booking",
  description:
    "Book your dental appointment online in seconds. Cleanings, whitening, orthodontics and more with BrightSmile Dental.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
