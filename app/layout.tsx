import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memory Keeper Admin",
  description: "Upload photos for Grandpa",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FAF9F6]">
        {children}
        {/* YE SCRIPT SABSE ZAROORI HAI - ISKE BINA UPLOAD NAHI CHALEGA */}
        <script src="https://upload-widget.cloudinary.com/global/all.js" async></script>
      </body>
    </html>
  );
}