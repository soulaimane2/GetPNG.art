import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Logo Extractor - AI-Powered Background Removal",
  description: "Extract logos and designs with AI. Upload, crop, and get crystal-clear transparent PNGs instantly.",
  icons: {
    icon: "/assets/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="antialiased bg-white">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
