import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

// Variable font: one file covers every weight.
export const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export const calSans = localFont({
  src: "../../public/fonts/CalSans-SemiBold.woff2",
  style: "normal",
  variable: "--font-calsans",
  weight: "600",
});

export const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});
