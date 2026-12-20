"use client";

import Image from "next/image";
import Link from "next/link";
import type {
  ComponentType,
  FC,
  HTMLAttributes,
  ImgHTMLAttributes,
  JSX,
  ReactNode,
} from "react";
import { createElement } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import ClickableImage from "./clickable-image";
import CodeBlock from "./code-block";
import { PokeldnTweet } from "./pokeldn-tweet";

interface ComponentProps extends HTMLAttributes<HTMLElement> {
  className?: string;
}

// Define a new interface for Link props that includes the href property
interface LinkProps extends ComponentProps {
  href: string; // Making href a required property
}

// Define the Callout component
interface CalloutProps {
  children: ReactNode;
  emoji: string;
  variant?: "default" | "danger"; // Define allowable variants
}

const Callout: FC<CalloutProps> = ({
  emoji,
  children,
  variant = "default",
}) => {
  // Define base styles
  const baseStyles = "px-4 rounded p-1 text-sm flex items-center mb-8";

  // Conditional styling based on the variant
  const variantStyles = {
    danger:
      "border border-red-500 bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-100",
    default:
      "border border-zinc-200 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100",
  };

  // Select the correct variant style, defaulting to 'default'
  return (
    <div className={`${baseStyles} ${variantStyles[variant]}`}>
      <div className="mr-4 flex w-4 items-center">{emoji}</div>
      <div className="callout w-full">{children}</div>
    </div>
  );
};

function createHeading(type: keyof JSX.IntrinsicElements, style: string) {
  return ({ className, ...props }: ComponentProps) =>
    createElement(type, {
      className: clsx(style, className),
      ...props,
    });
}

function clsx(...args: (string | undefined | null)[]) {
  return args.filter(Boolean).join(" ");
}

const sharedComponents = {
  a: ({ className, href, ...props }: LinkProps) => (
    <Link
      className={`font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100 ${className || ""}`}
      href={href}
      {...props}
    />
  ),
  blockquote: ({ className, ...props }: ComponentProps) => (
    <blockquote
      className={clsx(
        "mt-6 border-l-2 border-zinc-300 pl-6 text-zinc-800 italic dark:border-zinc-700 dark:text-zinc-200 [&>*]:text-zinc-600 dark:[&>*]:text-zinc-400",
        className
      )}
      {...props}
    />
  ),
  Callout,
  PokeldnTweet,
  code: ({ className, ...props }: ComponentProps) => (
    <code
      className={clsx(
        "relative rounded px-[0.3rem] py-[0.2rem] font-mono text-sm font-light text-zinc-600 dark:text-zinc-400",
        className
      )}
      {...props}
    />
  ),
  h1: createHeading("h1", "mt-2 scroll-m-20 text-4xl font-bold tracking-tight"),
  h2: createHeading(
    "h2",
    "mt-10 scroll-m-20 border-b border-b-zinc-300 dark:border-b-zinc-700 pb-1 text-3xl font-semibold tracking-tight first:mt-0"
  ),
  h3: createHeading(
    "h3",
    "mt-8 scroll-m-20 text-2xl font-semibold tracking-tight"
  ),
  h4: createHeading(
    "h4",
    "mt-8 scroll-m-20 text-xl font-semibold tracking-tight"
  ),
  h5: createHeading(
    "h5",
    "mt-8 scroll-m-20 text-lg font-semibold tracking-tight"
  ),
  h6: createHeading(
    "h6",
    "mt-8 scroll-m-20 text-base font-semibold tracking-tight"
  ),
  hr: ({ ...props }) => (
    <hr
      className="my-4 border-zinc-200 md:my-8 dark:border-zinc-800"
      {...props}
    />
  ),
  Image,
  img: ({
    src,
    ...props
  }: ImgHTMLAttributes<HTMLImageElement> & {
    src: string;
  }) => <ClickableImage alt={props.alt} src={src || ""} />,
  li: ({ className, ...props }: ComponentProps) => (
    <li className={clsx("mt-2", className)} {...props} />
  ),
  ol: ({ className, ...props }: ComponentProps) => (
    <ol className={clsx("my-6 ml-6 list-decimal", className)} {...props} />
  ),
  p: ({ className, ...props }: ComponentProps) => (
    <p
      className={clsx("leading-7 [&:not(:first-child)]:mt-6", className)}
      {...props}
    />
  ),
  pre: CodeBlock,
  table: ({ className, ...props }: HTMLAttributes<HTMLTableElement>) => (
    <div className="my-6 w-full overflow-y-auto">
      <table className={clsx("w-full", className)} {...props} />
    </div>
  ),
  td: ({ className, ...props }: ComponentProps) => (
    <td
      className={clsx(
        "border border-zinc-200 px-4 py-2 text-left dark:border-zinc-700 [&[align=center]]:text-center [&[align=right]]:text-right",
        className
      )}
      {...props}
    />
  ),
  th: ({ className, ...props }: ComponentProps) => (
    <th
      className={clsx(
        "border border-zinc-200 px-4 py-2 text-left font-bold dark:border-zinc-700 [&[align=center]]:text-center [&[align=right]]:text-right",
        className
      )}
      {...props}
    />
  ),
  tr: ({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) => (
    <tr
      className={clsx(
        "m-0 border-t border-zinc-300 p-0 even:bg-zinc-100 dark:border-zinc-700 dark:even:bg-zinc-900",
        className
      )}
      {...props}
    />
  ),
  ul: ({ className, ...props }: ComponentProps) => (
    <ul className={clsx("my-6 ml-6 list-disc", className)} {...props} />
  ),
};

// parse the Velite generated MDX code into a React component function
const useMDXComponent = (code: string) => {
  const fn = new Function(code);
  return fn({ Fragment, jsx, jsxs }).default;
};

interface MDXProps {
  code: string;
  components?: Record<string, ComponentType>;
  ditherImages?: boolean;
}

// MDXContent component
export const Mdx = ({ code, components, ditherImages = true }: MDXProps) => {
  const Component = useMDXComponent(code);
  const imageComponents = ditherImages
    ? sharedComponents
    : {
        ...sharedComponents,
        img: ({ alt, src }: { alt?: string; src?: string }) => (
          <ClickableImage alt={alt} dither={false} src={src || ""} />
        ),
      };
  return <Component components={{ ...imageComponents, ...components }} />;
};
