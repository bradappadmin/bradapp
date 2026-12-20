/** Pictorial make badges for Guess the logo.
 * Files live in web/public/emblems and come from Wikimedia Commons
 * (or a Commons derivative with the brand word cropped or omitted).
 * Brands whose only free files are wordmarks or spelled names are left out.
 */

const EMBLEMS: Record<string, string> = {
  Audi: "/emblems/audi.svg",
  Bentley: "/emblems/bentley.svg",
  Cadillac: "/emblems/cadillac.jpg",
  Chevrolet: "/emblems/chevrolet.svg",
  Chrysler: "/emblems/chrysler.svg",
  Citroën: "/emblems/citroen.svg",
  Cupra: "/emblems/cupra.svg",
  Dodge: "/emblems/dodge.svg",
  Ferrari: "/emblems/ferrari.jpg",
  Honda: "/emblems/honda.svg",
  Hyundai: "/emblems/hyundai.svg",
  Jaguar: "/emblems/jaguar-leaper.png",
  Lexus: "/emblems/lexus.svg",
  Mazda: "/emblems/mazda-wings.png",
  McLaren: "/emblems/mclaren.svg",
  "Mercedes-Benz": "/emblems/mercedes-benz.svg",
  Mitsubishi: "/emblems/mitsubishi.svg",
  Opel: "/emblems/opel-blitz.png",
  Peugeot: "/emblems/peugeot.jpg",
  Polestar: "/emblems/polestar.svg",
  Renault: "/emblems/renault.svg",
  Skoda: "/emblems/skoda-arrow.png",
  Smart: "/emblems/smart.svg",
  Subaru: "/emblems/subaru.svg",
  Suzuki: "/emblems/suzuki.svg",
  Tesla: "/emblems/tesla.svg",
  Toyota: "/emblems/toyota.svg",
  Vauxhall: "/emblems/vauxhall.png",
  Volvo: "/emblems/volvo-iron-mark.svg",
};

export function emblemForMake(make: string): string | null {
  return EMBLEMS[make] ?? null;
}
