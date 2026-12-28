import { createContext, useContext } from "react";

/*
 * Every theme of the site. Colors live in index.css under [data-theme="id"].
 * `opening` starts the home page on the logo wearing a hat, or horns (FestiveOpening.jsx).
 * `mode` picks the light or dark base, `bar` colors the phone browser's top bar.
 */
export const themes = [
  { id: "clair", mode: "light", bar: "#0B1530" },
  { id: "noir", mode: "dark", bar: "#080D1A" },
  { id: "noel", mode: "dark", festive: true, opening: true, bar: "#071512" },
  { id: "nouvel-an", mode: "dark", festive: true, opening: true, bar: "#0C0A12" },
  { id: "independance", mode: "light", festive: true, bar: "#0B1530" },
  { id: "korite", mode: "dark", festive: true, bar: "#090D22" },
  { id: "aid", mode: "dark", festive: true, opening: true, bar: "#040C09" },
  { id: "magal", mode: "light", festive: true, bar: "#0B3B3F" },
  { id: "octobre-rose", mode: "light", festive: true, bar: "#4A1030" },
  { id: "lions", mode: "light", festive: true, bar: "#00592D" },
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
  if (korite || tabaski) return "aid";
  return ramadan ? "korite" : undefined;
}

const greetings = {
  noel: "Merry Christmas and happy holidays",
  independance: "Happy Independence Day",
  korite: "Ramadan Mubarak",
  "octobre-rose": "Pink October, think about screening",
  lions: "Go Lions!",
};

export function greetingFor(id, date, language = "fr") {
  const english = language === "en";
  if (english && greetings[id]) return greetings[id];
  if (id === "noel") return "Joyeux Noël et bonnes fêtes";
  if (id === "nouvel-an") return `${english ? "Happy New Year" : "Bonne année"} ${date.getFullYear() + (date.getMonth() > 5 ? 1 : 0)}`;
  if (id === "independance") return "Bonne fête de l'Indépendance";
  if (id === "korite") return "Bon Ramadan";
  /* Korité is Aïd el-Fitr, on the first days of month 10. Tabaski keeps the general greeting. */
  if (id === "aid") return islamicDate(date).month === 10 ? (english ? "Eid al-Fitr Mubarak" : "Aïd el-Fitr Mubarak") : "Eid Mubarak";
  if (id === "magal") {
    const moon = islamicDate(date);
    if (english) return isMagal(moon) ? "Happy Magal" : isGamou(moon) ? "Happy Gamou" : "Happy Magal, happy Gamou";
    return isMagal(moon) ? "Bon Magal" : isGamou(moon) ? "Bon Gamou" : "Bon Magal, bon Gamou";
  }
  if (id === "octobre-rose") return "Octobre Rose, pensez au dépistage";
  if (id === "lions") return "Allez les Lions\u00a0!";
  return undefined;
}

export const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);
