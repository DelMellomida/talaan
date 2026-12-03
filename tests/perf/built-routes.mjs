import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { cwd } from "node:process";

/** @returns {string[]} */
export function builtRoutes(directory = resolve(cwd(), "dist")) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => {
      const directoryParts = entry.parentPath
        .slice(directory.length)
        .split(/[/\\]/)
        .filter(Boolean);
      const route =
        "/" + [...directoryParts, entry.name].map(encodeURIComponent).join("/");
      return route.replace(/(?:^|\/)index\.html$/, "/").replace(/\.html$/, "");
    })
    .sort();
}

/** @param {string} route */
export function isPublicPage(route) {
  return route !== "/404" && !/^\/(?:app|_design)(?:\/|$)/.test(route);
}
