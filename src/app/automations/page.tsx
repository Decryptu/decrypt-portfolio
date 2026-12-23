import type { Metadata } from "next";
import { CaseStudy } from "./case-study";
import { DecisionTree } from "./decision-tree";
import { Hero } from "./hero";
import { MotionProvider } from "./motion-provider";
import { SavingsCalculator } from "./savings-calculator";

export const metadata: Metadata = {
  alternates: { canonical: "/automations" },
  description:
    "Custom bots that replace expensive SaaS subscriptions with API-based automations, at roughly 10× lower cost, with artistic direction baked in.",
  openGraph: {
    description:
      "Custom bots that replace expensive SaaS subscriptions with API-based automations, at roughly 10× lower cost, with artistic direction baked in.",
    images: [
      {
        alt: "Decrypt Automations",
        height: 1081,
        url: "https://decrypt.im/og-automations.png",
        width: 1920,
      },
    ],
    title:
      "Automations: Custom Bots That Replace Costly SaaS | Decrypt Portfolio",
    url: "https://decrypt.im/automations",
  },
  title: "Automations: Custom Bots That Replace Costly SaaS",
  twitter: {
    card: "summary_large_image",
    description:
      "Custom bots that replace expensive SaaS subscriptions with API-based automations, at roughly 10× lower cost, with artistic direction baked in.",
    images: ["https://decrypt.im/og-automations.png"],
    title:
      "Automations: Custom Bots That Replace Costly SaaS | Decrypt Portfolio",
  },
};

export default function AutomationsPage() {
  return (
    <div className="bg-black bg-gradient-to-tl from-zinc-900/0 via-zinc-900/30 to-zinc-900/0 pb-32">
      <Hero />
      <MotionProvider>
        <SavingsCalculator />
        <CaseStudy />
        <DecisionTree />
      </MotionProvider>
      <ClosingBlock />
    </div>
  );
}

const ClosingBlock: React.FC = () => (
  <section className="mx-auto max-w-3xl px-6 pb-16 text-center">
    <div className="mx-auto h-px w-24 bg-zinc-800" />
    <p className="mt-8 text-zinc-400">
      Hosted on infrastructure I run, monitored, and maintained after launch,
      not just shipped. Ten years of design means the output looks right too.
    </p>
  </section>
);
