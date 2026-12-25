import { twMerge } from "tailwind-merge";

type ClassInput =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassInput[]
  | Record<string, unknown>;

function toClassString(input: ClassInput): string {
  if (!input) return "";
  if (typeof input === "string" || typeof input === "number") return String(input);
  if (Array.isArray(input)) {
    return input.map(toClassString).filter(Boolean).join(" ");
  }
  if (typeof input === "object") {
    return Object.keys(input)
      .filter((key) => Boolean(input[key]))
      .join(" ");
  }
  return "";
}

export function cn(...inputs: ClassInput[]) {
  return twMerge(inputs.map(toClassString).filter(Boolean).join(" "));
}
