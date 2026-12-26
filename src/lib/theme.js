import { createContext, useContext } from "react";

/*
 * Every theme of the site. Colors live in index.css under [data-theme="id"].
 * `opening` starts the home page on the logo wearing a hat (FestiveOpening.jsx).
 * `mode` picks the light or dark base, `swatch` is the preview in the menu.
 */
export const themes = [
  { id: "clair", label: "Clair", mode: "light", bar: "#0B1530", swatch: ["#ffffff", "#0b1530", "#10b981"] },
  { id: "noir", label: "Noir", mode: "dark", bar: "#080D1A", swatch: ["#080d1a", "#eef2f9", "#10b981"] },
  { id: "noel", label: "Noël", mode: "dark", festive: true, opening: true, bar: "#071512", swatch: ["#0c211b", "#e5484d", "#10b981"] },
  { id: "nouvel-an", label: "Nouvel An", mode: "dark", festive: true, opening: true, bar: "#0C0A12", swatch: ["#17131f", "#fff3d0", "#e8b949"] },
  { id: "independance", label: "4 avril", mode: "light", festive: true, bar: "#0B1530", swatch: ["#00853f", "#fdef42", "#e31b23"] },
  { id: "korite", label: "Korité et Tabaski", mode: "dark", festive: true, bar: "#090D22", swatch: ["#111738", "#f0c75e", "#10b981"] },
  { id: "magal", label: "Magal et Gamou", mode: "light", festive: true, bar: "#0B3B3F", swatch: ["#0b3b3f", "#fbf8f1", "#d2a03a"] },
  { id: "octobre-rose", label: "Octobre Rose", mode: "light", festive: true, bar: "#4A1030", swatch: ["#4a1030", "#fbd9e6", "#f0709f"] },
  { id: "lions", label: "Allez les Lions", mode: "light", festive: true, bar: "#00592D", swatch: ["#00592d", "#f9d71c", "#e31b23"] },
];
export const themeById = (id) => themes.find((theme) => theme.id === id);

/*
 * Africa Cup of Nations: dates are set by the CAF, so no calendar can compute them.
 * Add a line for each new edition. Months are 1 to 12.
 */
const cups = [{ year: 2027, from: [6, 19], to: [7, 17] }];
const isCup = (date) => {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return cups.some(({ year, from, to }) => date.getFullYear() === year && day >= from[0] * 100 + from[1] && day <= to[0] * 100 + to[1]);
};

/* Month and day in the Islamic calendar. Can differ by a day from the local moon sighting. */
function islamicDate(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric", day: "numeric" }).formatToParts(date);
    const read = (type) => Number(parts.find((part) => part.type === type)?.value);
    return { month: read("month"), day: read("day") };
  } catch {
    return {};
  }
}

/* Safar 18 and Rabi al-awwal 12, with a margin: Senegal often starts the month a day later. */
const isMagal = ({ month, day }) => month === 2 && day >= 17 && day <= 20;
const isGamou = ({ month, day }) => month === 3 && day >= 11 && day <= 14;

/* The celebration running on `date`, or undefined. */
export function seasonOf(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (month === 12) return day <= 26 ? "noel" : "nouvel-an";
  if (month === 1 && day <= 6) return "nouvel-an";
  if (month === 4 && day <= 6) return "independance";
  if (month === 10) return "octobre-rose";
  if (isCup(date)) return "lions";
  const moon = islamicDate(date);
  if (isMagal(moon) || isGamou(moon)) return "magal";
  const ramadan = moon.month === 9;
  const korite = moon.month === 10 && moon.day <= 3;
  const tabaski = moon.month === 12 && moon.day >= 9 && moon.day <= 12;
  return ramadan || korite || tabaski ? "korite" : undefined;
}

export function greetingFor(id, date) {
  if (id === "noel") return "Joyeux Noël et bonnes fêtes";
  if (id === "nouvel-an") return `Bonne année ${date.getFullYear() + (date.getMonth() > 5 ? 1 : 0)}`;
  if (id === "independance") return "Bonne fête de l'Indépendance";
  if (id === "korite") return islamicDate(date).month === 9 ? "Bon Ramadan" : "Dewenati";
  if (id === "magal") {
    const moon = islamicDate(date);
    return isMagal(moon) ? "Bon Magal" : isGamou(moon) ? "Bon Gamou" : "Bon Magal, bon Gamou";
  }
  if (id === "octobre-rose") return "Octobre Rose, pensez au dépistage";
  if (id === "lions") return "Allez les Lions\u00a0!";
  return undefined;
}

export const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);
