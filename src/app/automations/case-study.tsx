import Image from "next/image";

interface Pair {
  readonly id: string;
  readonly label: string;
}

const PAIRS: readonly Pair[] = [
  { id: "thumb-1", label: "Thumbnail" },
  { id: "thumb-2", label: "Thumbnail" },
  { id: "thumb-3", label: "Thumbnail" },
  { id: "thumb-4", label: "Thumbnail" },
  { id: "thumb-5", label: "Thumbnail" },
  { id: "thumb-6", label: "Thumbnail" },
] as const;

interface Stat {
  readonly id: string;
  readonly label: string;
  readonly value: string;
}

const STATS: readonly Stat[] = [
  { id: "cost-before", label: "Before, with stock photos", value: "$4,000/yr" },
  { id: "cost-after", label: "After, bot + API costs", value: "~$300/yr" },
  { id: "time", label: "Editor time saved", value: "~10 min/article" },
  { id: "satisfaction", label: "Quality preserved", value: "Editor-approved" },
] as const;

export const CaseStudy: React.FC = () => (
  <section className="mx-auto max-w-7xl px-6 py-16 md:py-24 lg:px-8">
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm tracking-wide text-zinc-400 uppercase">
        Case study
      </p>
      <h2 className="font-display mt-2 text-3xl font-bold text-zinc-100 sm:text-4xl">
        Cryptoast: thumbnails on autopilot
      </h2>
      <p className="mt-4 text-zinc-400">
        A Discord bot. Editors paste a title, get back an optimized thumbnail in
        WebP, watermarked, SEO-named, compressed, correct dimensions. Same look,
        zero stock library subscription.
      </p>
    </div>

    <div className="mt-10 grid gap-4 md:grid-cols-4">
      {STATS.map((stat) => (
        <div
          className="rounded-xl border border-white/10 bg-white/[0.035] p-5 shadow-sm backdrop-blur"
          key={stat.id}
        >
          <p className="font-display text-2xl font-bold text-zinc-100">
            {stat.value}
          </p>
          <p className="mt-1 text-xs tracking-wide text-zinc-400 uppercase">
            {stat.label}
          </p>
        </div>
      ))}
    </div>

    <div className="mt-12 grid gap-6 sm:grid-cols-2">
      {PAIRS.map((pair, index) => (
        <div
          className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-sm backdrop-blur"
          key={pair.id}
        >
          <p className="mb-3 text-xs tracking-wide text-zinc-400 uppercase">
            {pair.label}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <BeforeAfterImage
              alt={`Article thumbnail ${index + 1}, before the bot`}
              label="Before"
              src={`/automations/case-study/${pair.id}-before.webp`}
            />
            <BeforeAfterImage
              alt={`Article thumbnail ${index + 1}, made by the bot`}
              label="After"
              src={`/automations/case-study/${pair.id}-after.webp`}
            />
          </div>
        </div>
      ))}
    </div>
  </section>
);

interface BeforeAfterImageProps {
  readonly alt: string;
  readonly label: string;
  readonly src: string;
}

const BeforeAfterImage: React.FC<BeforeAfterImageProps> = ({
  alt,
  label,
  src,
}) => (
  <div className="relative aspect-video overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800">
    <Image
      alt={alt}
      className="object-cover"
      fill
      sizes="(min-width: 768px) 25vw, 50vw"
      src={src}
    />
    <span className="absolute bottom-2 left-2 rounded bg-zinc-900/80 px-2 py-0.5 text-xs text-zinc-200">
      {label}
    </span>
  </div>
);
