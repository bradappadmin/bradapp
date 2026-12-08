/** Studio car renders for listing cards/heroes.
 * Free Wikipedia / Wikimedia Commons photos of real cars (no paid CDN).
 * Seed catalogue URLs live in car-photo-map.json; live wiki fetch fills gaps.
 * Cards sit on a shared white studio matte in CarVisual for a uniform look.
 * SVG is the offline / miss / load-error fallback.
 */
import photoMap from "./car-photo-map.json";
import { carBodyArt, carPaint } from "./car-visuals";

/** Shared white studio matte behind free photos (CSS frame). */
export const STUDIO_BACKGROUND_COLOR = "255,255,255,255";

const WIKIMEDIA_USER_AGENT =
  "BradAppBot/0.1 (https://github.com/bradappadmin/bradapp; family garage demo)";

const wikiThumbCache = new Map<string, string | null>();

type PhotoMapFile = {
  photos: Record<string, string>;
};

function photoMapKey(make: string, model: string): string {
  return `${make.trim().toLowerCase()}|${model.trim().toLowerCase()}`;
}

/** Sync lookup into the generated Wikimedia seed map. */
export function mappedStudioPhotoUrl(input: { make: string; model: string }): string | null {
  const photos = (photoMap as PhotoMapFile).photos;
  return photos[photoMapKey(input.make, input.model)] ?? null;
}

/** Listing paint names for curated bay / form colours. */
const COLOUR_TO_PAINT: Record<string, string> = {
  "Arctic White": "White",
  "British Racing Green": "British Racing Green",
  "Laser Blue": "Blue",
  "Midnight Black": "Black",
  "Nardo Grey": "Nardo Grey",
  "Racing Red": "Red",
  Silver: "Silver",
  "Storm Grey": "Grey",
  "Sunset Orange": "Orange",
  "Volcano Yellow": "Yellow",
};

/** Curated bay paints for admin listing forms (matches studio URL helper). */
export const STUDIO_PAINT_COLOURS = Object.keys(COLOUR_TO_PAINT).sort((a, b) =>
  a.localeCompare(b),
);

/** Paint `<select>` options — curated list, plus current if it is outside the set. */
export function paintOptionsFor(current: string): string[] {
  if (STUDIO_PAINT_COLOURS.includes(current)) {
    return [...STUDIO_PAINT_COLOURS];
  }
  return [current, ...STUDIO_PAINT_COLOURS];
}

const MAKE_ALIASES: Record<string, string> = {
  "Mercedes-Benz": "mercedes",
  "Mercedes-AMG": "mercedes",
  Vauxhall: "opel",
  "Land Rover": "land rover",
  Mini: "mini",
  Skoda: "skoda",
  "Aston Martin": "aston martin",
  "Alfa Romeo": "alfa romeo",
};

/** BradApp / UK body labels → normalised body tokens. */
const BODY_TO_VARIANT: Record<string, string> = {
  Hatchback: "hatchback",
  Saloon: "sedan",
  Sedan: "sedan",
  Estate: "estate",
  SUV: "suv",
  Coupe: "coupe",
  Convertible: "convertible",
  MPV: "mpv",
  Pickup: "pickup",
};

const FUEL_TO_POWERTRAIN: Record<string, string> = {
  Petrol: "petrol",
  Diesel: "diesel",
  Hybrid: "hybrid",
  Electric: "electric",
  PHEV: "phev",
};

export type StudioCarTokens = {
  make: string;
  modelFamily: string;
  modelRange?: string;
  modelVariant?: string;
  modelYear?: string;
  powerTrain?: string;
};

/**
 * Resolve make/model (+ optional body/year/fuel) into normalised studio tokens
 * so performance lines (RS6, M3, Civic Type R) stay consistent in helpers/tests.
 */
export function resolveStudioCarTokens(input: {
  make: string;
  model: string;
  bodyType?: string;
  year?: number;
  fuel?: string;
}): StudioCarTokens {
  const make = normalizeMake(input.make);
  const rawModel = input.model.trim().replace(/\s+/g, " ");
  const modelKey = rawModel.toLowerCase();

  let modelFamily = modelKey;
  let modelRange: string | undefined;

  // Audi RS / R lines — family is the base (a6), range is rs6.
  const audiRs = modelKey.match(/^rs\s*([0-9]+)$/i);
  if (make === "audi" && audiRs) {
    modelFamily = `a${audiRs[1]}`;
    modelRange = `rs${audiRs[1]}`;
  } else if (make === "audi" && /^r8$/.test(modelKey)) {
    modelFamily = "r8";
  } else if (make === "bmw" && /^m([2-8])$/.test(modelKey)) {
    const n = modelKey.replace(/^m/, "");
    modelFamily = `${n} series`;
    modelRange = `m${n}`;
  } else if (make === "bmw" && /^[1-8]\s*series$/.test(modelKey)) {
    modelFamily = modelKey.replace(/\s+/g, " ");
  } else if (/^civic type r$/.test(modelKey) || /^civic\s+type\s*r$/.test(modelKey)) {
    modelFamily = "civic";
    modelRange = "type r";
  } else if (/^golf r$/.test(modelKey)) {
    modelFamily = "golf";
    modelRange = "r";
  } else if (/^focus st$/.test(modelKey)) {
    modelFamily = "focus";
    modelRange = "st";
  } else if (/^gr supra$/.test(modelKey)) {
    modelFamily = "supra";
    modelRange = "gr";
  } else if (/^gr yaris$/.test(modelKey)) {
    modelFamily = "yaris";
    modelRange = "gr";
  } else if (make === "mercedes" && /^c\s*63/.test(modelKey)) {
    modelFamily = "c-class";
    modelRange = "c 63";
  } else if (make === "mercedes" && /^a\s*45/.test(modelKey)) {
    modelFamily = "a-class";
    modelRange = "a 45";
  } else if (make === "mercedes" && /^c-class$/.test(modelKey)) {
    modelFamily = "c-class";
  } else if (make === "mercedes" && /^glc$/.test(modelKey)) {
    modelFamily = "glc";
  } else if (/^gt-r$/.test(modelKey) || /^gtr$/.test(modelKey)) {
    modelFamily = "gt-r";
  } else if (/^mx-5$/.test(modelKey) || /^mx5$/.test(modelKey)) {
    modelFamily = "mx-5";
  } else if (/^cr-v$/.test(modelKey)) {
    modelFamily = "cr-v";
  } else if (/^cx-5$/.test(modelKey)) {
    modelFamily = "cx-5";
  } else if (/^f-type$/.test(modelKey)) {
    modelFamily = "f-type";
  } else if (/^range rover sport$/.test(modelKey)) {
    modelFamily = "range rover sport";
  } else if (/^model [3y]$/.test(modelKey)) {
    modelFamily = modelKey;
  } else if (/^roadster$/.test(modelKey)) {
    modelFamily = "roadster";
  } else if (/^sf90 stradale$/.test(modelKey)) {
    modelFamily = "sf90";
  } else {
    modelFamily = MODEL_FAMILY_ALIASES[modelKey] ?? modelKey;
  }

  const modelVariant = input.bodyType ? BODY_TO_VARIANT[input.bodyType] : undefined;
  const powerTrain = input.fuel ? FUEL_TO_POWERTRAIN[input.fuel] : undefined;
  const modelYear =
    typeof input.year === "number" && Number.isFinite(input.year) && input.year >= 1990
      ? String(Math.trunc(input.year))
      : undefined;

  return {
    make,
    modelFamily,
    ...(modelRange ? { modelRange } : {}),
    ...(modelVariant ? { modelVariant } : {}),
    ...(modelYear ? { modelYear } : {}),
    ...(powerTrain ? { powerTrain } : {}),
  };
}

/** Prefer sharper modelFamily tokens for known performance lines. */
const MODEL_FAMILY_ALIASES: Record<string, string> = {
  "3 series": "3 series",
  "c-class": "c-class",
  "model 3": "model 3",
  "model y": "model y",
  "range rover sport": "range rover sport",
  "gt-r": "gt-r",
  "f-type": "f-type",
  "mx-5": "mx-5",
  "cr-v": "cr-v",
  "cx-5": "cx-5",
  "civic type r": "civic",
  huracán: "huracan",
  "720s": "720s",
};

function normalizeMake(make: string): string {
  return (MAKE_ALIASES[make] ?? make).trim().toLowerCase();
}

/** Prefer the core model family name without trim fluff. */
export function normalizeModelFamily(model: string): string {
  return resolveStudioCarTokens({ make: "Generic", model }).modelFamily;
}

export type CarImageInput = {
  make: string;
  model: string;
  colour?: string;
  bodyType?: string;
  year?: number;
  fuel?: string;
  /** Thumbnail ~480, card ~800, hero ~1400. */
  width?: number;
  /** Studio camera angle; 23 is a common ¾ front. */
  angle?: string;
};

/** Wikipedia article titles to try for a make/model (free, no API key). */
export function wikipediaTitleCandidates(input: {
  make: string;
  model: string;
  year?: number;
}): string[] {
  const make = input.make.trim();
  const model = input.model.trim().replace(/\s+/g, " ");
  const titles: string[] = [];
  const add = (title: string) => {
    const t = title.trim();
    if (t && !titles.includes(t)) titles.push(t);
  };

  add(`${make} ${model}`);

  const rs = model.match(/^RS\s*([0-9]+)$/i);
  if (rs) add(`${make} RS ${rs[1]}`);

  if (/^roadster$/i.test(model) && /tesla/i.test(make)) {
    add("Tesla Roadster (second generation)");
    add("Tesla Roadster (2008)");
  }

  if (/^vauxhall$/i.test(make)) add(`Opel ${model}`);

  if (/mercedes/i.test(make) && /^c\s*63/i.test(model)) {
    add("Mercedes-AMG C 63");
    add("Mercedes-AMG C63");
  }

  if (/sf90/i.test(model)) add("Ferrari SF90 Stradale");

  if (/^golf r$/i.test(model)) add("Volkswagen Golf R");

  if (/^civic type r$/i.test(model)) add("Honda Civic Type R");

  if (/^gt-r$/i.test(model) || /^gtr$/i.test(model)) add("Nissan GT-R");

  if (typeof input.year === "number" && Number.isFinite(input.year)) {
    add(`${Math.trunc(input.year)} ${make} ${model}`);
  }

  return titles;
}

async function fetchWikipediaThumbnail(
  title: string,
  width: number,
): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: String(Math.min(1280, Math.max(240, width))),
    redirects: "1",
    titles: title,
  });
  try {
    const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": WIKIMEDIA_USER_AGENT,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { thumbnail?: { source?: string }; missing?: boolean }> };
    };
    for (const page of Object.values(data.query?.pages ?? {})) {
      if (page.missing) continue;
      const source = page.thumbnail?.source?.trim();
      if (source) return source;
    }
  } catch {
    return null;
  }
  return null;
}

function studioCacheKey(input: CarImageInput): string {
  return [
    input.make.trim().toLowerCase(),
    input.model.trim().toLowerCase(),
    input.year ?? "",
    input.width ?? 800,
  ].join("|");
}

/**
 * Resolves a free real-car photo URL: seed map → Wikipedia / Wikimedia → white-studio SVG.
 * No paid CDN and no app secret required.
 */
export async function resolveCarStudioImageUrl(input: CarImageInput): Promise<string> {
  const mapped = mappedStudioPhotoUrl(input);
  if (mapped) {
    return mapped;
  }

  const key = studioCacheKey(input);
  if (wikiThumbCache.has(key)) {
    const hit = wikiThumbCache.get(key);
    return hit ?? carStudioSvgDataUrl(input);
  }

  const width = input.width ?? 800;
  for (const title of wikipediaTitleCandidates(input)) {
    const url = await fetchWikipediaThumbnail(title, width);
    if (url) {
      wikiThumbCache.set(key, url);
      return url;
    }
  }

  wikiThumbCache.set(key, null);
  return carStudioSvgDataUrl(input);
}

/** Sync: seed Wikimedia map first, else white-studio SVG (no network). */
export function carStudioImageUrl(input: CarImageInput): string {
  return mappedStudioPhotoUrl(input) ?? carStudioSvgDataUrl(input);
}

/** Clears the in-memory Wikipedia thumb cache (tests). */
export function clearCarStudioImageCache(): void {
  wikiThumbCache.clear();
}

/** Original white-studio SVG — photoreal-leaning ¾ car, no third-party watermark. */
export function carStudioSvgDataUrl(input: CarImageInput): string {
  const paint = carPaint(input.colour ?? "Arctic White");
  const art = carBodyArt(input.bodyType);
  const uid = "s";
  const accent = art.accent
    ? `<path d="${art.accent}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" stroke-linecap="round"/>`
    : "";
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" width="${input.width ?? 800}" role="img">
  <defs>
    <linearGradient id="${uid}-studio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f4f6f8"/>
      <stop offset="100%" stop-color="#e8ecf1"/>
    </linearGradient>
    <linearGradient id="${uid}-body" x1="0.15" y1="0" x2="0.55" y2="1">
      <stop offset="0%" stop-color="${paint.highlight}"/>
      <stop offset="32%" stop-color="${paint.base}"/>
      <stop offset="72%" stop-color="${paint.shade}"/>
      <stop offset="100%" stop-color="${paint.deep}"/>
    </linearGradient>
    <linearGradient id="${uid}-glass" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${paint.glassEdge}"/>
      <stop offset="40%" stop-color="${paint.glass}"/>
      <stop offset="100%" stop-color="rgba(6,10,18,0.82)"/>
    </linearGradient>
    <linearGradient id="${uid}-shine" x1="0" y1="0" x2="1" y2="0.15">
      <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
      <stop offset="28%" stop-color="rgba(255,255,255,0.42)"/>
      <stop offset="48%" stop-color="rgba(255,255,255,0.1)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>
  <rect width="200" height="120" fill="url(#${uid}-studio)"/>
  <ellipse cx="100" cy="102" rx="78" ry="8" fill="${paint.glow}"/>
  <ellipse cx="100" cy="100" rx="70" ry="5" fill="rgba(15,23,42,0.12)"/>
  <path d="${art.under}" fill="rgba(15,23,42,0.18)"/>
  <path d="${art.body}" fill="url(#${uid}-body)"/>
  <path d="${art.body}" fill="url(#${uid}-shine)" opacity="0.7"/>
  ${accent}
  <path d="${art.glass}" fill="url(#${uid}-glass)" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
  <path d="${art.grille}" fill="${paint.deep}" opacity="0.9"/>
  <ellipse cx="${art.headlight.cx}" cy="${art.headlight.cy}" rx="${art.headlight.rx}" ry="${art.headlight.ry}" fill="${paint.light}" opacity="0.95"/>
  <ellipse cx="${art.taillight.cx}" cy="${art.taillight.cy}" rx="${art.taillight.rx}" ry="${art.taillight.ry}" fill="#ef4444" opacity="0.92"/>
  <g>
    <ellipse cx="${art.wheels[0].cx}" cy="${art.wheels[0].cy + art.wheels[0].r * 0.22}" rx="${art.wheels[0].r * 1.05}" ry="${art.wheels[0].r * 0.22}" fill="rgba(0,0,0,0.28)"/>
    <circle cx="${art.wheels[0].cx}" cy="${art.wheels[0].cy}" r="${art.wheels[0].r}" fill="#090c12"/>
    <circle cx="${art.wheels[0].cx}" cy="${art.wheels[0].cy}" r="${art.wheels[0].r * 0.62}" fill="${paint.rim}"/>
    <circle cx="${art.wheels[0].cx}" cy="${art.wheels[0].cy}" r="${art.wheels[0].r * 0.22}" fill="${paint.rim}" stroke="${paint.chrome}" stroke-width="0.8"/>
  </g>
  <g>
    <ellipse cx="${art.wheels[1].cx}" cy="${art.wheels[1].cy + art.wheels[1].r * 0.22}" rx="${art.wheels[1].r * 1.05}" ry="${art.wheels[1].r * 0.22}" fill="rgba(0,0,0,0.28)"/>
    <circle cx="${art.wheels[1].cx}" cy="${art.wheels[1].cy}" r="${art.wheels[1].r}" fill="#090c12"/>
    <circle cx="${art.wheels[1].cx}" cy="${art.wheels[1].cy}" r="${art.wheels[1].r * 0.62}" fill="${paint.rim}"/>
    <circle cx="${art.wheels[1].cx}" cy="${art.wheels[1].cy}" r="${art.wheels[1].r * 0.22}" fill="${paint.rim}" stroke="${paint.chrome}" stroke-width="0.8"/>
  </g>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
