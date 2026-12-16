/** Ten Midnight Garage photographic bays — Wikimedia Commons (family demo). */
export const GARAGE_BAY_BACKGROUNDS = [
  { id: "workshop", src: "/images/garage-bays/01-workshop.jpg", label: "Luxury workshop bay" },
  {
    id: "formula-one-pit",
    src: "/images/garage-bays/02-formula-one-pit.jpg",
    label: "Formula One pit garage",
  },
  {
    id: "paddock-garages",
    src: "/images/garage-bays/03-paddock-garages.jpg",
    label: "Race paddock garages",
  },
  { id: "indy-pit", src: "/images/garage-bays/04-indy-pit.jpg", label: "Indy pit stop bay" },
  { id: "tesla-bay", src: "/images/garage-bays/05-tesla-bay.jpg", label: "Tesla garage bay" },
  {
    id: "tesla-gigafactory",
    src: "/images/garage-bays/06-tesla-gigafactory.jpg",
    label: "Tesla Gigafactory",
  },
  {
    id: "audi-a6-etron-black",
    src: "/images/garage-bays/07-audi-a6-etron-black.jpg",
    label: "Audi garage · black A6 e-tron",
  },
  {
    id: "mechanic-shop",
    src: "/images/garage-bays/08-mechanic-shop.jpg",
    label: "Mechanic workshop",
  },
  {
    id: "nuerburgring-paddock",
    src: "/images/garage-bays/09-nuerburgring-paddock.jpg",
    label: "Nürburgring paddock boxes",
  },
  { id: "most-pitlane", src: "/images/garage-bays/10-most-pitlane.jpg", label: "Pit lane garages" },
] as const;

export type GarageBayBackground = (typeof GARAGE_BAY_BACKGROUNDS)[number];

const ROTATE_MS = 48_000;

export function pickRandomGarageBackground(
  exceptId?: string,
): GarageBayBackground {
  const pool = exceptId
    ? GARAGE_BAY_BACKGROUNDS.filter((b) => b.id !== exceptId)
    : [...GARAGE_BAY_BACKGROUNDS];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick ?? GARAGE_BAY_BACKGROUNDS[0];
}

export function applyGarageBackground(src: string): void {
  document.documentElement.style.setProperty("--bay-photo-url", `url("${src}")`);
}

export function preloadGarageBackground(src: string): void {
  const img = new Image();
  img.src = src;
}

/** Rotate through the bay photos while the app is open. */
export function startGarageBackgroundRotation(): () => void {
  let current = pickRandomGarageBackground();
  applyGarageBackground(current.src);
  const next = pickRandomGarageBackground(current.id);
  preloadGarageBackground(next.src);

  const timer = window.setInterval(() => {
    current = pickRandomGarageBackground(current.id);
    applyGarageBackground(current.src);
    const upcoming = pickRandomGarageBackground(current.id);
    preloadGarageBackground(upcoming.src);
  }, ROTATE_MS);

  return () => window.clearInterval(timer);
}
