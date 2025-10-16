import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Logo Extractor - Remove Background from Designs",
  description: "Upload an image, crop the design, and get a transparent PNG",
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
