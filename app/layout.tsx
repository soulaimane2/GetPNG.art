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
          <script dangerouslySetInnerHTML={{__html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WQKRKXS3');`}} />
          <script dangerouslySetInnerHTML={{__html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '814587883497360');
fbq('track', 'PageView');
`}} />
        </head>
        <body className="antialiased bg-white">
          <noscript>
            <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WQKRKXS3"
              height="0" width="0" style={{display: 'none', visibility: 'hidden'}}></iframe>
          </noscript>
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
