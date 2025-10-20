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
        <head>
          <script async src="https://www.googletagmanager.com/gtag/js?id=G-LTJEB104NQ"></script>
          <script dangerouslySetInnerHTML={{__html: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-LTJEB104NQ');
`}} />
        </head>
        <body className="antialiased bg-white">
          <noscript>
            <img height="1" width="1" style={{display: 'none'}}
              src="https://www.facebook.com/tr?id=814587883497360&ev=PageView&noscript=1"
            />
          </noscript>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
