import { createServer } from "vite";

const kept = new Set("header nav main section footer h1 h2 h3 h4 p ul ol li dl dt dd blockquote a strong em".split(" "));
const dropped = new Set("svg canvas img video iframe script style link input textarea select template".split(" "));
const tag = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^>"])*)>/g;

/**
 * Keeps the text, titles, lists and links of a page drawn by React, without drawings, classes or styles.
 * Pictures of public/ with a description stay, so that Google can list them.
 * What is hidden from screen readers is left out too: it repeats or decorates the rest.
 */
export function readable(html) {
  let output = "";
  let position = 0;
  let depth = 0; // inside a dropped element
  for (const match of html.matchAll(tag)) {
    const [whole, closing, name, attributes] = match;
    const alone = attributes.endsWith("/");
    if (!depth) output += html.slice(position, match.index);
    position = match.index + whole.length;
    if (!depth && name === "img" && / src="\/(?!src\/)/.test(attributes) && / alt="[^"]+"/.test(attributes)) {
      output += `<img${/ src="[^"]*"/.exec(attributes)[0]}${/ alt="[^"]*"/.exec(attributes)[0]}>`;
    } else if (depth) {
      if (!alone) depth += closing ? -1 : 1;
    } else if (!closing && (dropped.has(name) || / (aria-hidden="true"|role="img")/.test(attributes))) {
      if (!alone) depth = 1;
    } else if (kept.has(name)) {
      const href = !closing && / href="[^"]*"/.exec(attributes)?.[0];
      output += closing ? `</${name}>\n` : `<${name}${href || ""}>`;
    } else if (name !== "span" || /class="[^"]*\b(block|flex|grid)\b/.test(attributes)) output += " ";
  }
  output += html.slice(position);
  for (let before; before !== output; ) {
    before = output;
    output = output.replace(/<(\w+)(?: [^>]*)?>\s*<\/\1>\s*/g, "");
  }
  return output.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}

/** Draws pages without a browser, with the code of the site. */
export async function pageReader(root) {
  const server = await createServer({
    root,
    mode: "production",
    logLevel: "error",
    appType: "custom",
    cacheDir: "node_modules/.vite-pages", // not the one of the local site, which may be open during a build
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { "react-router-dom": "react-router" } }, // the former cannot be loaded by Node here
  });
  try {
    const { render } = await server.ssrLoadModule("/src/prerender.jsx");
    return { read: (path) => readable(render(path)), close: () => server.close() };
  } catch (error) {
    await server.close();
    throw error;
  }
}
