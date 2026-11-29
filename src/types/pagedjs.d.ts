declare module "pagedjs" {
  export interface PagedFlow {
    pages: unknown[];
    total: number;
    performance: number;
  }

  export class Previewer {
    preview(
      content?: HTMLElement | DocumentFragment | string,
      stylesheets?: Array<string | Record<string, string>>,
      renderTo?: HTMLElement,
    ): Promise<PagedFlow>;
  }
}
