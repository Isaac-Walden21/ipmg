import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPMG Employee Training Portal",
  description: "Indiana Professional Management Group — Employee Training & Development",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
