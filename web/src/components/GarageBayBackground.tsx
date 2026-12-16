import { useEffect } from "react";
import { startGarageBackgroundRotation } from "../garage-backgrounds";

/** Applies a random rotating photographic garage bay behind the app chrome. */
export function GarageBayBackground() {
  useEffect(() => startGarageBackgroundRotation(), []);
  return null;
}
