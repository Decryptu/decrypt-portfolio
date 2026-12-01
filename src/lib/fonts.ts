import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

export const geistSans = localFont({
  src: [
    {
      path: "../../public/fonts/Geist/Geist-Thin.woff2",
      style: "normal",
      weight: "100",
    },
    {
      path: "../../public/fonts/Geist/Geist-UltraLight.woff2",
      style: "normal",
      weight: "200",
    },
    {
      path: "../../public/fonts/Geist/Geist-Light.woff2",
      style: "normal",
      weight: "300",
    },
    {
      path: "../../public/fonts/Geist/Geist-Regular.woff2",
      style: "normal",
      weight: "400",
    },
    {
      path: "../../public/fonts/Geist/Geist-Medium.woff2",
      style: "normal",
      weight: "500",
    },
    {
      path: "../../public/fonts/Geist/Geist-SemiBold.woff2",
      style: "normal",
      weight: "600",
    },
    {
      path: "../../public/fonts/Geist/Geist-Bold.woff2",
      style: "normal",
      weight: "700",
    },
    {
      path: "../../public/fonts/Geist/Geist-Black.woff2",
      style: "normal",
      weight: "800",
    },
    {
      path: "../../public/fonts/Geist/Geist-UltraBlack.woff2",
      style: "normal",
      weight: "900",
    },
  ],
  variable: "--font-geist-sans",
});

export const calSans = localFont({
  src: "../../public/fonts/CalSans-SemiBold.ttf",
  style: "normal",
  variable: "--font-calsans",
  weight: "600",
});

export const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});
