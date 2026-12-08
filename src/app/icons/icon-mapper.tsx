import type React from "react";
import type { PixelIconName } from "./pixel-icon";
import { PixelIcon } from "./pixel-icon";

// Content frontmatter still uses the original icon names; each one maps to a
// pixelarticons glyph or to one of the hand-drawn bitmaps in ./bitmaps.
const contentIcons: Record<string, PixelIconName> = {
  Boxes: "package",
  BrainCircuit: "cpu",
  ChartCandlestick: "candles",
  Clapperboard: "clapperboard",
  Coins: "coins",
  CreditCard: "card",
  Compass: "compass",
  Cone: "cone",
  Film: "film",
  Gamepad2: "gamepad",
  Gauge: "gauge",
  Gem: "diamond-gem",
  Gift: "gift",
  Globe: "globe",
  Grip: "grip",
  Hexagon: "hexagon",
  Images: "images",
  Keyboard: "keyboard",
  Mailbox: "mailbox",
  Newspaper: "newspaper",
  Orbit: "orbit",
  PawPrint: "paw",
  RadioTower: "radio-tower",
  Scale: "scale",
  Scissors: "scissors",
  Shield: "shield",
  ShipWheel: "ship-wheel",
  Smartphone: "smartphone",
  Sparkles: "sparkles",
  SquareLibrary: "library",
  Telescope: "telescope",
  Trees: "tree",
  View: "eye",
  Wand: "wand",
  WavesHorizontal: "waves",
  Zap: "zap",
};

interface IconMapperProps {
  className?: string;
  name: string;
  size?: number;
}

const IconMapper: React.FC<IconMapperProps> = ({ name, className, size }) => (
  <PixelIcon
    className={className}
    name={contentIcons[name] ?? "sparkles"}
    size={size}
  />
);

export default IconMapper;
