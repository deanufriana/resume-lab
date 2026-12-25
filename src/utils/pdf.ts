import type { Resume } from "../types/resume";

const A4_WIDTH_MM = 210;

const PAGED_PRINT_CSS = `
@page {
  size: A4 portrait;
  margin: 10mm;
}

h1, h2, h3, h4 {
  break-after: avoid;
  page-break-after: avoid;
}

.break-inside-avoid, li, p, header, footer {
  break-inside: avoid;
  page-break-inside: avoid;
}
`;

export function buildResumeFilenameBase(resumeData: Resume): string {
  const name = resumeData.basics?.name?.trim();
  return name ? `${name.replace(/\s+/g, "_")}_Resume` : "Resume";
}

function cleanupPagedArtifacts(printRoot: HTMLElement | null, previousTitle: string) {
  document.body.classList.remove("pagedjs-printing");
  if (printRoot && document.body.contains(printRoot)) {
    document.body.removeChild(printRoot);
  }
  document.querySelectorAll("[data-pagedjs-inserted-styles]").forEach((el) => el.remove());
  document.title = previousTitle;
}

/**
 * Paginates the resume with Paged.js into an offscreen print container and
 * opens the browser print dialog so "Save as PDF" produces selectable,
 * ATS-readable text with clickable links.
 */
export async function printResumeWithPagedJS(
  resumeData: Resume,
  element: HTMLElement,
): Promise<void> {
  const previousTitle = document.title;
  const existingRoot = document.getElementById("pagedjs-print-root");
  if (existingRoot) {
    cleanupPagedArtifacts(existingRoot, previousTitle);
  }

  const printRoot = document.createElement("div");
  printRoot.id = "pagedjs-print-root";
  Object.assign(printRoot.style, {
    position: "fixed",
    left: "-99999px",
    top: "0",
    width: `${A4_WIDTH_MM}mm`,
    backgroundColor: "#ffffff",
    visibility: "hidden",
    pointerEvents: "none",
  });

  const clone = element.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.querySelectorAll(".no-print").forEach((el) => el.remove());

  Object.assign(clone.style, {
    width: "100%",
    padding: "0",
    margin: "0",
    transform: "none",
    transition: "none",
    border: "none",
    boxShadow: "none",
    minHeight: "0",
    overflow: "visible",
    backgroundColor: "#ffffff",
  });

  document.body.appendChild(printRoot);

  try {
    await document.fonts.ready;

    const { Previewer } = await import("pagedjs");
    const previewer = new Previewer();
    await previewer.preview(
      clone.outerHTML,
      [{ "resume-lab-paged.css": PAGED_PRINT_CSS }],
      printRoot,
    );

    document.body.classList.add("pagedjs-printing");
    document.title = buildResumeFilenameBase(resumeData);

    await new Promise<void>((resolve) => {
      let cleaned = false;
      let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
      const finish = () => {
        if (cleaned) return;
        cleaned = true;
        if (fallbackTimer !== undefined) clearTimeout(fallbackTimer);
        window.removeEventListener("afterprint", finish);
        cleanupPagedArtifacts(printRoot, previousTitle);
        resolve();
      };

      window.addEventListener("afterprint", finish, { once: true });
      window.print();
      // Generous fallback so the print dialog isn't torn down mid-preview on non-blocking browsers
      fallbackTimer = setTimeout(finish, 60_000);
    });
  } catch (error) {
    cleanupPagedArtifacts(printRoot, previousTitle);
    console.error("Error generating PDF with Paged.js:", error);
    throw error;
  }
}
