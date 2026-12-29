import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Prefix a file in /public with the GitHub Pages base path,
// e.g. asset("/images/logo.png") -> "/blueberry-school/images/logo.png".
export function asset(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

// Every photo is saved as name-480, -800, -1200 and -1600.webp. This lists them all so
// each screen downloads the smallest file that still looks sharp.
export function srcSet(path: string) {
  if (!path.endsWith("-1600.webp")) return undefined;
  return [480, 800, 1200, 1600].map((w) => `${asset(path.replace("-1600.webp", `-${w}.webp`))} ${w}w`).join(", ");
}
