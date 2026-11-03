import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { calSans, geistSans } from "@/lib/fonts";
import { Analytics } from "./components/analytics";
import NavigationBar from "./components/navigation-bar";
import "./global.css";

export const metadata: Metadata = {
  description:
    "Independent designer and full-stack developer specializing in graphic design, web design, UI/UX, and web/mobile app development.",
  icons: {
    shortcut: "/favicon.png",
  },
  metadataBase: new URL("https://decrypt.im"),
  openGraph: {
    description:
      "Independent designer and full-stack developer specializing in graphic design, web design, UI/UX, and web/mobile app development.",
    images: [
      {
        height: 1080,
        url: "https://decrypt.im/og.png",
        width: 1920,
      },
    ],
    locale: "en-US",
    siteName: "decrypt.im",
    title: "Decrypt Portfolio | Independent Designer & Full-Stack Developer",
    type: "website",
    url: "https://decrypt.im/",
  },
  robots: {
    follow: true,
    googleBot: {
      follow: true,
      index: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
    index: true,
  },
  title: {
    default: "Decrypt Portfolio | Independent Designer & Full-Stack Developer",
    template: "%s | Decrypt Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Decrypt",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={`${geistSans.variable} ${calSans.variable}`} lang="en">
      <body
        className={`bg-black ${
          process.env.NODE_ENV === "development" ? "debug-screens" : undefined
        }`}
      >
        <NavigationBar />
        <Analytics />
        <SpeedInsights />
        {children}
      </body>
    </html>
  );
}
