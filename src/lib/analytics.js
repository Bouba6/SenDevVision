import { gaId } from "@/data/site";

/*
 * Google Analytics, only with the visitor's consent: nothing is loaded from Google and no
 * cookie is set before "Accepter". Without an ID, or on a local machine, it stays off.
 */
const storageKey = "sdv-audience";
const sixMonths = 182 * 864e5;

export const measurable = Boolean(gaId) && !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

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

function start() {
  window[`ga-disable-${gaId}`] = false;
  if (!window.dataLayer) {
    window.dataLayer = [];
    gtag("js", new Date());
    gtag("config", gaId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 13 * 30 * 86400,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.append(script);
  }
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

/** Pages live after the `#`, which Google ignores: each one is sent as a real address. */
export function trackPage(pathname) {
  const page = window.location.origin + (pathname === "/" ? "/accueil" : pathname);
  if (!running || page === lastPage) return;
  gtag("event", "page_view", { page_location: page, page_title: pathname, page_referrer: lastPage ?? document.referrer });
  lastPage = page;
}

export function trackEvent(name, details) {
  if (running) gtag("event", name, { page_location: lastPage, ...details });
}
