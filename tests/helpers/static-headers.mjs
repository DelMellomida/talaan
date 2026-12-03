/** @typedef {{ name: string, value: string | undefined }} Header */
/** @typedef {{ path: string, headers: Header[] }} Rule */

/**
 * The Pages subset used by this project has exact paths and trailing splats.
 * @param {string} text
 * @returns {Rule[]}
 */
export function parseStaticHeaders(text) {
  /** @type {Rule[]} */
  const rules = [];
  for (const line of text.split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith("#")) continue;
    if (!/^\s/.test(line) && /^\/[^\s:*]*\*?$/.test(entry)) {
      rules.push({ path: entry, headers: [] });
      continue;
    }
    const rule = rules.at(-1);
    const detach = /^!\s+([\w-]+)$/.exec(entry);
    const attach = /^([\w-]+):\s*(.+)$/.exec(entry);
    if (!rule || !/^\s/.test(line) || (!detach && !attach)) {
      throw new Error(`Unsupported Pages header rule: ${line}`);
    }
    rule.headers.push(
      detach
        ? { name: detach[1].toLowerCase(), value: undefined }
        : { name: attach[1].toLowerCase(), value: attach[2] },
    );
  }
  return rules;
}

/**
 * @param {readonly Rule[]} rules
 * @param {string} pathname
 * @returns {Record<string, string>}
 */
export function headersForPath(rules, pathname) {
  const headers = new Map();
  for (const rule of rules) {
    const matches = rule.path.endsWith("*")
      ? pathname.startsWith(rule.path.slice(0, -1))
      : pathname === rule.path;
    if (!matches) continue;
    for (const { name, value } of rule.headers) {
      if (value === undefined) {
        headers.delete(name);
      } else {
        const previous = headers.get(name);
        headers.set(name, previous ? `${previous}, ${value}` : value);
      }
    }
  }
  return Object.fromEntries(headers);
}
