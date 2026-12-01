import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { calSans, geistMono, geistSans } from "@/lib/fonts";
import { Analytics } from "./components/analytics";
import { DitherField } from "./components/dither/dither-field";
import NavigationBar from "./components/navigation-bar";
import "./global.css";

export const metadata: Metadata = {
  description:
    "Forward deployed engineer: I scope products with the team, then build and run them end to end. Backend, auth, security, self-hosted infrastructure, monitoring, and design.",
  icons: {
    shortcut: "/favicon.png",
  },
  metadataBase: new URL("https://decrypt.im"),
  openGraph: {
    description:
      "Forward deployed engineer: I scope products with the team, then build and run them end to end. Backend, auth, security, self-hosted infrastructure, monitoring, and design.",
    images: [
      {
        height: 1080,
        url: "https://decrypt.im/og.png",
        width: 1920,
      },
    ],
    locale: "en-US",
    siteName: "decrypt.im",
    title:
      "Decrypt | Forward Deployed Engineer: Product, Backend & Infrastructure",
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
    default:
      "Decrypt | Forward Deployed Engineer: Product, Backend & Infrastructure",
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
    <html
      className={`${geistSans.variable} ${geistMono.variable} ${calSans.variable}`}
      lang="en"
    >
      <body
        className={`bg-black ${
          process.env.NODE_ENV === "development" ? "debug-screens" : undefined
        }`}
      >
        <DitherField />
        <NavigationBar />
        <Analytics />
        <SpeedInsights />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
