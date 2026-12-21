export type BentoItem = {
  id: number;
  title: string;
  category: string;
  url: string;
  video: boolean;
  landscape: boolean;
};

export type Slot = "big" | "tall" | "small" | "wide" | "full";
export type Placed = { item: BentoItem; slot: Slot };

export const SLOT_CLASS: Record<Slot, string> = {
  big: "col-span-2 row-span-2",
  tall: "row-span-2",
  small: "",
  wide: "col-span-2",
  full: "col-span-2 md:col-span-4",
};

const BLOCK: Slot[] = ["big", "tall", "small", "small", "wide", "wide"];

const TAIL: Record<number, Slot[]> = {
  1: ["full"],
  2: ["wide", "wide"],
  3: ["wide", "small", "small"],
  4: ["small", "small", "small", "small"],
  5: ["big", "small", "small", "small", "small"],
};

function assign(items: BentoItem[], slots: Slot[]): Placed[] {
  const pool = [...items];
  const out: (Placed | null)[] = slots.map(() => null);

  const take = (match: (i: BentoItem) => boolean): BentoItem | undefined => {
    const at = pool.findIndex(match);
    return at >= 0 ? pool.splice(at, 1)[0] : undefined;
  };

  slots.forEach((slot, i) => {
    let picked: BentoItem | undefined;
    if (slot === "tall") picked = take((x) => !x.landscape);
    if (slot === "wide" || slot === "full") picked = take((x) => x.landscape);
    if (picked) out[i] = { item: picked, slot };
  });

  slots.forEach((slot, i) => {
    if (out[i]) return;
    const picked = pool.shift();
    if (picked) out[i] = { item: picked, slot };
  });

  return out.filter((p): p is Placed => p !== null);
}

export function bentoPlace(items: BentoItem[]): Placed[] {
  const result: Placed[] = [];
  for (let i = 0; i < items.length; i += 6) {
    const chunk = items.slice(i, i + 6);
    result.push(...assign(chunk, chunk.length === 6 ? BLOCK : TAIL[chunk.length]));
  }
  return result;
}