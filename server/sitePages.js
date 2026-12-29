import { pageReader } from "./pageText.js";
import { contact, logo, logoSymbol, socials } from "../src/data/site.js";
import { pages, siteUrl } from "../src/data/pages.js";

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const addressOf = (path) => siteUrl + path;
const picture = `${siteUrl}/partage.jpg`;

/* Tells Google who we are. Data, not a script: the security policy does not apply to it. */
const company = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "SenDev Vision", url: addressOf("/") },
    {
      "@type": "Organization",
      name: "SenDev Vision",
      url: addressOf("/"),
      logo: siteUrl + logoSymbol,
      image: siteUrl + logo.src,
      ...(socials.length && { sameAs: socials }),
      email: contact.email,
      telephone: contact.phone,
      address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" },
    },
  ],
};

function headOf({ path, title, description }) {
  const tags = { type: "website", site_name: "SenDev Vision", locale: "fr_FR", url: addressOf(path), title, description, image: picture, "image:width": "1200", "image:height": "630", "image:alt": "SenDev Vision, sites web, applications, IA et cloud, à Dakar" };
  return [
    `<link rel="canonical" href="${addressOf(path)}" />`,
    ...Object.entries(tags).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(path === "/" ? [`<script type="application/ld+json">${JSON.stringify(company)}</script>`] : []),
  ];
}

/** Puts the texts of a page in the built index.html: `text` is what the page says. */
export function pageHtml(html, page, text = "") {
  const head = page.hidden ? [`<meta name="robots" content="noindex" />`] : headOf(page);
  if (!page.hidden) head.push("<noscript><style>.boot { display: none; }</style></noscript>");
  return html
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(page.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => (page.hidden ? "" : `<meta name="description" content="${escape(page.description)}" />`))
    .replace("</head>", () => `  ${head.join("\n  ")}\n</head>`)
    .replace("<!--page-->", () => text);
}

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(({ path }) => `  <url><loc>${addressOf(path)}</loc>${path === "/apropos" ? `<image:image><image:loc>${siteUrl}${logo.src}</image:loc></image:image>` : ""}</url>`).join("\n")}
</urlset>
`;

/* One HTML file per address, so that each has its own title and an unknown address answers 404. */
export function sitePages() {
  let root;
  return {
    name: "site-pages",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      root = config.root;
    },
    async generateBundle(_, bundle) {
      const index = bundle["index.html"];
      const html = index.source;
      const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      const reader = await pageReader(root);
      try {
        for (const page of pages) {
          const text = reader.read(page.path);
          if (!text.includes("<h1>")) throw new Error(`Page sans titre : ${page.path}`);
          const source = pageHtml(html, page, text);
          if (page.path !== "/") emit(`${page.path.slice(1)}.html`, source);
          else {
            index.source = source;
            emit("accueil.html", source);
          }
        }
      } finally {
        await reader.close();
      }
      emit("admin.html", pageHtml(html, { title: "Admin | SenDev Vision", hidden: true }));
      emit("404.html", pageHtml(html, { title: "Page introuvable | SenDev Vision", hidden: true }));
      emit("sitemap.xml", sitemap());
      emit("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
    },
  };
}
