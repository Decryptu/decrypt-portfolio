import { ArrowDown } from "pixelarticons/react/ArrowDown.js";
import { ArrowLeft } from "pixelarticons/react/ArrowLeft.js";
import { ArrowRight } from "pixelarticons/react/ArrowRight.js";
import { Briefcase } from "pixelarticons/react/Briefcase.js";
import { Card } from "pixelarticons/react/Card.js";
import { Check } from "pixelarticons/react/Check.js";
import { Clapperboard } from "pixelarticons/react/Clapperboard.js";
import { Close } from "pixelarticons/react/Close.js";
import { Cloud } from "pixelarticons/react/Cloud.js";
import { Code } from "pixelarticons/react/Code.js";
import { Coins } from "pixelarticons/react/Coins.js";
import { Compass } from "pixelarticons/react/Compass.js";
import { Contact } from "pixelarticons/react/Contact.js";
import { Copy } from "pixelarticons/react/Copy.js";
import { Cpu } from "pixelarticons/react/Cpu.js";
import { Database } from "pixelarticons/react/Database.js";
import { DiamondGem } from "pixelarticons/react/DiamondGem.js";
import { ExternalLink } from "pixelarticons/react/ExternalLink.js";
import { Eye } from "pixelarticons/react/Eye.js";
import { Figma } from "pixelarticons/react/Figma.js";
import { Gamepad } from "pixelarticons/react/Gamepad.js";
import { Gift } from "pixelarticons/react/Gift.js";
import { Github } from "pixelarticons/react/Github.js";
import { Globe } from "pixelarticons/react/Globe.js";
import { Home } from "pixelarticons/react/Home.js";
import { Image } from "pixelarticons/react/Image.js";
import { Images } from "pixelarticons/react/Images.js";
import { Keyboard } from "pixelarticons/react/Keyboard.js";
import { Library } from "pixelarticons/react/Library.js";
import { Loader } from "pixelarticons/react/Loader.js";
import { Lock } from "pixelarticons/react/Lock.js";
import { Mail } from "pixelarticons/react/Mail.js";
import { Mailbox } from "pixelarticons/react/Mailbox.js";
import { MapPin } from "pixelarticons/react/MapPin.js";
import { Message } from "pixelarticons/react/Message.js";
import { Moon } from "pixelarticons/react/Moon.js";
import { MoreHorizontal } from "pixelarticons/react/MoreHorizontal.js";
import { Package } from "pixelarticons/react/Package.js";
import { Pencil } from "pixelarticons/react/Pencil.js";
import { Plug } from "pixelarticons/react/Plug.js";
import { Presentation } from "pixelarticons/react/Presentation.js";
import { Robot } from "pixelarticons/react/Robot.js";
import { Scale } from "pixelarticons/react/Scale.js";
import { Scissors } from "pixelarticons/react/Scissors.js";
import { Search } from "pixelarticons/react/Search.js";
import { Server } from "pixelarticons/react/Server.js";
import { Shield } from "pixelarticons/react/Shield.js";
import { Smartphone } from "pixelarticons/react/Smartphone.js";
import { Sparkles } from "pixelarticons/react/Sparkles.js";
import { Terminal } from "pixelarticons/react/Terminal.js";
import { Tree } from "pixelarticons/react/Tree.js";
import { Upload } from "pixelarticons/react/Upload.js";
import { Wand } from "pixelarticons/react/Wand.js";
import { Waves } from "pixelarticons/react/Waves.js";
import { X } from "pixelarticons/react/X.js";
import { Zap } from "pixelarticons/react/Zap.js";
import type { ComponentType, SVGProps } from "react";
import type { BitmapName } from "./bitmaps";
import { bitmaps, bitmapToPath } from "./bitmaps";

type SvgComponent = ComponentType<SVGProps<SVGSVGElement>>;

const library = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  briefcase: Briefcase,
  card: Card,
  check: Check,
  clapperboard: Clapperboard,
  close: Close,
  cloud: Cloud,
  code: Code,
  coins: Coins,
  compass: Compass,
  contact: Contact,
  copy: Copy,
  cpu: Cpu,
  database: Database,
  "diamond-gem": DiamondGem,
  "external-link": ExternalLink,
  eye: Eye,
  figma: Figma,
  gamepad: Gamepad,
  gift: Gift,
  github: Github,
  globe: Globe,
  home: Home,
  image: Image,
  images: Images,
  keyboard: Keyboard,
  library: Library,
  loader: Loader,
  lock: Lock,
  mail: Mail,
  mailbox: Mailbox,
  "map-pin": MapPin,
  message: Message,
  moon: Moon,
  "more-horizontal": MoreHorizontal,
  package: Package,
  pencil: Pencil,
  plug: Plug,
  presentation: Presentation,
  robot: Robot,
  scale: Scale,
  scissors: Scissors,
  search: Search,
  server: Server,
  shield: Shield,
  smartphone: Smartphone,
  sparkles: Sparkles,
  terminal: Terminal,
  tree: Tree,
  upload: Upload,
  wand: Wand,
  waves: Waves,
  x: X,
  zap: Zap,
} satisfies Record<string, SvgComponent>;

export type LibraryName = keyof typeof library;
export type PixelIconName = LibraryName | BitmapName;

const bitmapPaths = Object.fromEntries(
  Object.entries(bitmaps).map(([name, rows]) => [name, bitmapToPath(rows)])
) as Record<BitmapName, string>;

interface PixelIconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: PixelIconName;
  size?: number;
  title?: string;
}

export const PixelIcon = ({
  name,
  size = 24,
  title,
  ...props
}: PixelIconProps) => {
  const a11y = title
    ? { "aria-label": title, role: "img" }
    : { "aria-hidden": true };
  // Crisp edges: the grid only works if the browser never antialiases it.
  const shared = {
    height: size,
    shapeRendering: "crispEdges",
    width: size,
    ...a11y,
    ...props,
  } as const;

  if (name in bitmapPaths) {
    return (
      // biome-ignore lint/a11y/noSvgWithoutTitle: titled when `title` is set, otherwise aria-hidden via `shared`.
      <svg
        fill="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        {...shared}
      >
        {title ? <title>{title}</title> : null}
        <path d={bitmapPaths[name as BitmapName]} />
      </svg>
    );
  }
  const Icon: SvgComponent = library[name as LibraryName];
  return <Icon {...shared} />;
};

export const isPixelIconName = (name: string): name is PixelIconName =>
  name in library || name in bitmapPaths;
