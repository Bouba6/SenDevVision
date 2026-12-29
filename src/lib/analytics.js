import { gaId } from "@/data/site";

/*
 * Google Analytics, only with the visitor's consent: nothing is loaded from Google and no
 * cookie is set before "Accepter". Without an ID, or on a local machine, it stays off.
 */
const storageKey = "sdv-audience";
const sixMonths = 182 * 864e5;

export const measurable = Boolean(gaId) && !import.meta.env.SSR && !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

/* While developing, the banner shows and remembers the answer, but nothing is ever measured. */
export const askable = measurable || import.meta.env.DEV;

/** "yes", "no", or null when the question must be asked (again, after six months). */
export function savedChoice() {
  try {
    const { answer, date } = JSON.parse(localStorage.getItem(storageKey));
    return Date.now() - date < sixMonths ? answer : null;
  } catch {
    return null;
  }
}

let running = false;
let lastPage;

function gtag() {
  // Google's script expects the `arguments` object itself, not an array.
  window.dataLayer.push(arguments);
}

function load(page) {
  window.dataLayer = [];
  gtag("set", {
    ...page,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: 13 * 30 * 86400,
  });
  gtag("js", new Date());
  gtag("config", gaId); // counts the first page itself, even when told not to
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.append(script);
}

function start() {
  window[`ga-disable-${gaId}`] = false;
  running = true;
}

function stop() {
  running = false;
  lastPage = undefined;
  window[`ga-disable-${gaId}`] = true;
  const domains = window.location.hostname.split(".").map((_, index, parts) => parts.slice(index).join("."));
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
  }
}

export function applyChoice(answer) {
  if (measurable && answer === "yes") start();
  else if (running) stop();
}

export function saveChoice(answer) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ answer, date: Date.now() }));
  } catch { /* storage blocked: the choice holds until the page is closed */ }
  applyChoice(answer);
}

/** Sends a page view, once per page. */
export function trackPage(pathname) {
  const page = window.location.origin + (pathname === "/" ? "/accueil" : pathname);
  if (!running || page === lastPage) return;
  const details = { page_location: page, page_title: pathname, page_referrer: lastPage ?? document.referrer };
  if (window.dataLayer) {
    gtag("set", details); // also gives Google's own events, such as scrolls, the right address
    gtag("event", "page_view", details);
  } else load(details);
  lastPage = page;
}

export function trackEvent(name, details) {
  if (running) gtag("event", name, { page_location: lastPage, ...details });
}
