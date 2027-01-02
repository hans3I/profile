import type { DoodleName } from "@/lib/doodles";

/** Each project's icon and crayon, and the stick figure that acts it out. */
export const DRAWN: Record<string, { icon: DoodleName; color: string; scene?: string }> = {
  traffic: { icon: "car", color: "red", scene: "traffic" },
  headline: { icon: "news", color: "purple", scene: "reader" },
  forest: { icon: "tree-pine", color: "green", scene: "gardener" },
  ev: { icon: "bolt", color: "yellow", scene: "charger" },
  birds: { icon: "bird", color: "blue", scene: "listener" },
  delivery: { icon: "map", color: "orange", scene: "courier" },
  fishing: { icon: "fish", color: "blue" },
  pangan: { icon: "corn", color: "yellow" },
  nutrition: { icon: "cupcake", color: "red" },
  comments: { icon: "chat", color: "green" },
  pixelfish: { icon: "gamepad", color: "purple" },
  nfwm: { icon: "layout-grid", color: "blue", scene: "tidier" },
  detektif: { icon: "search", color: "orange" },
};
