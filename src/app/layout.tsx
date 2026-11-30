import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Kings, EB_Garamond } from "next/font/google";
import "./globals.css";
import LenisScroll from "@/components/common/LenisScroll";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { siteConfig } from "@/config/site";

const ebGaramond = EB_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-eb-garamond",
  display: "swap",
});

const kings = Kings({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-kings",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: siteConfig.authors,
  creator: siteConfig.creator,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: "@trhgatu",
  },
  icons: siteConfig.icons,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${kings.variable} ${ebGaramond.variable}`}
      suppressHydrationWarning={true}
    >
      <body>
        <div id="page-wrapper">
          <div className="lenis-body">
            <div className="lenis-content">
              <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                forcedTheme="dark"
                enableSystem={false}
                disableTransitionOnChange
              >
                <LenisScroll />
                <main>{children}</main>
                <Analytics />
              </ThemeProvider>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
