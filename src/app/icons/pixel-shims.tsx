import type { SVGProps } from "react";
import type { PixelIconName } from "./pixel-icon";
import { PixelIcon } from "./pixel-icon";

// Drop-in replacements for the lucide names the service pages used, so those
// pages keep their markup while rendering pixelarticons. Size still comes
// from the className (h-4 w-4 etc.); stroke props are ignored.
type ShimProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  size?: number;
  strokeWidth?: number | string;
};

const shim = (name: PixelIconName) => {
  // biome-ignore lint/correctness/noComponentHookFactories: built once per name at module load, never during render.
  const Shim = ({ strokeWidth: _strokeWidth, ...props }: ShimProps) => (
    <PixelIcon name={name} {...props} />
  );
  Shim.displayName = `Pixel(${name})`;
  return Shim;
};

export const ArrowDown = shim("arrow-down");
export const ArrowLeft = shim("arrow-left");
export const Bot = shim("robot");
export const Check = shim("check");
export const CheckCircle2 = shim("check");
export const Database = shim("database");
export const Eclipse = shim("moon");
export const Eye = shim("eye");
export const FilePenLine = shim("pencil");
export const Globe = shim("globe");
export const ImageIcon = shim("image");
export const Loader2 = shim("loader");
export const MessageSquare = shim("message");
export const Moon = shim("moon");
export const Newspaper = shim("newspaper");
export const Plug = shim("plug");
export const Presentation = shim("presentation");
export const Satellite = shim("orbit");
export const Search = shim("search");
export const Sparkles = shim("sparkles");
