import defaultTheme from "tailwindcss/defaultTheme";
import { useMediaQuery } from "./useMediaQuery";

export function useBreakpointDown(max: keyof typeof defaultTheme.screens) {
  return useMediaQuery(`(max-width: ${defaultTheme.screens[max]})`);
}
