import type { BrowserContext, Request } from "playwright/test";

export interface MockResponse {
  status?: number;
  body?: unknown;
}

/** Answers one call; keyed by `"METHOD /path"`, the path below `/api/bff`. */
export type BffHandlers = Record<string, (request: Request) => MockResponse>;

/**
 * Answers the browser's calls to the BFF, so flows run without an API. A call
 * that has no handler gets a 501, which the page shows as a failure instead of
 * the test silently passing against a missing mock.
 */
export async function mockBff(context: BrowserContext, handlers: BffHandlers) {
  await context.route("**/api/bff/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api\/bff/, "");
    const handler = handlers[`${request.method()} ${path}`];

    if (!handler) {
      await route.fulfill({ status: 501, json: { code: "NOT_MOCKED" } });
      return;
    }

    const { status = 200, body = {} } = handler(request);
    await route.fulfill({ status, json: body });
  });
}
