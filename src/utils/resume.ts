import type { Resume } from "../types/resume";
import { getDefaultTheme } from "../themes";

const ARRAY_KEYS = [
  "work",
  "volunteer",
  "education",
  "awards",
  "certificates",
  "publications",
  "skills",
  "languages",
  "interests",
  "references",
  "projects",
] as const;

export function createEmptyResume(): Resume {
  return {
    basics: {
      name: "",
      label: "",
      email: "",
      phone: "",
      url: "",
      summary: "",
      location: { city: "", region: "", countryCode: "", address: "" },
      profiles: [],
    },
    work: [],
    volunteer: [],
    education: [],
    awards: [],
    certificates: [],
    publications: [],
    skills: [],
    languages: [],
    interests: [],
    references: [],
    projects: [],
    meta: { theme: getDefaultTheme().id },
  };
}

export function hasResumeContent(resume: Resume): boolean {
  const b = resume.basics;
  return Boolean(
    b?.name?.trim() ||
    b?.label?.trim() ||
    b?.summary?.trim() ||
    resume.work?.length ||
    resume.education?.length ||
    resume.skills?.length ||
    resume.projects?.length,
  );
}

/**
 * Splits multi-line pasted text into cleaned bullet items, stripping leading
 * bullet symbols (•, -, *) and numbered prefixes (1., 2)).
 */
export function parsePastedBullets(pasted: string): string[] {
  if (!pasted.includes("\n")) return [];
  return pasted
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[•\-*]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validates and normalizes an untrusted resume payload into a safe Resume structure.
 * Throws if the root value is not a plain object.
 */
export function normalizeResume(raw: unknown): Resume {
  if (!isPlainObject(raw)) {
    throw new Error("Root JSON value must be an object.");
  }

  const normalized: Resume = { ...(raw as Partial<Resume>) };

  if (raw.basics !== undefined) {
    if (isPlainObject(raw.basics)) {
      const basics: NonNullable<Resume["basics"]> = {
        ...(raw.basics as NonNullable<Resume["basics"]>),
      };
      if (raw.basics.location !== undefined && !isPlainObject(raw.basics.location)) {
        basics.location = {};
      }
      if (raw.basics.profiles !== undefined && !Array.isArray(raw.basics.profiles)) {
        basics.profiles = [];
      }
      normalized.basics = basics;
    } else {
      normalized.basics = {};
    }
  }

  if (raw.meta !== undefined && !isPlainObject(raw.meta)) {
    normalized.meta = {};
  }

  for (const key of ARRAY_KEYS) {
    if (key in raw) {
      const value = raw[key];
      normalized[key] = Array.isArray(value) ? (value as never) : [];
    }
  }

  return normalized;
}
