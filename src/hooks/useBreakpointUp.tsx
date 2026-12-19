import defaultTheme from "tailwindcss/defaultTheme";
import { useMediaQuery } from "./useMediaQuery";

export function useBreakpointUp(min: keyof typeof defaultTheme.screens) {
  return useMediaQuery(`(min-width: ${defaultTheme.screens[min]})`);
}
