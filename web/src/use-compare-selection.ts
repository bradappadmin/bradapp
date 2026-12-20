import { useEffect, useState } from "react";
import {
  COMPARE_SELECTION_EVENT,
  loadCompareSelection,
  type ComparePick,
} from "./compare-selection";

/** Live compare tray for header counts and other chrome. */
export function useCompareSelection(): ComparePick[] {
  const [picks, setPicks] = useState<ComparePick[]>(() => loadCompareSelection());

  useEffect(() => {
    function sync() {
      setPicks(loadCompareSelection());
    }
    window.addEventListener(COMPARE_SELECTION_EVENT, sync);
    window.addEventListener("storage", sync);
    sync();
    return () => {
      window.removeEventListener(COMPARE_SELECTION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return picks;
}
