import type { Metadata } from "next";
import type React from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  description:
    "Get in touch with Decrypt for forward deployed engineering, backend and infrastructure, security hardening, product work or custom automations. Reach out by email, GitHub or X.",
  path: "/contact",
  title: "Contact: Hire a Forward Deployed Engineer",
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
