import type { BrowserContext, Request } from "@playwright/test";

function crossesOrigin(url: string, origin: string): boolean {
  const target = new URL(url);
  if (target.protocol === "ws:") target.protocol = "http:";
  if (target.protocol === "wss:") target.protocol = "https:";
  return (
    (target.protocol === "http:" || target.protocol === "https:") &&
    target.origin !== origin
  );
}

export async function guardNetwork(context: BrowserContext, origin: string) {
  const violations = new Set<string>();

  function record(request: Request) {
    if (crossesOrigin(request.url(), origin)) {
      violations.add(`${request.method()} ${request.url()}`);
    }
  }

  context.on("request", record);
  await context.route("**/*", async (route) => {
    if (crossesOrigin(route.request().url(), origin)) {
      record(route.request());
      await route.abort("blockedbyclient");
    } else {
      await route.fallback();
    }
  });
  await context.routeWebSocket("**/*", (socket) => {
    if (crossesOrigin(socket.url(), origin)) {
      violations.add(`WebSocket ${socket.url()}`);
      socket.close();
    } else {
      socket.connectToServer();
    }
  });

  return violations;
}
