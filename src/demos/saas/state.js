import { dateText, hour } from "../shared";
import { CLOSE, NOW, OPEN, appointments, doctors, patients, threads } from "./data";

export const doctorOf = Object.fromEntries(doctors.map((doctor) => [doctor.id, doctor]));

/* The next six open days. The practice is closed on Sunday. */
export const days = (() => {
  const list = [];
  const now = new Date();
  for (let shift = 0; list.length < 6; shift += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + shift);
    if (date.getDay() !== 0) list.push(date);
  }
  return list;
})();

export const initial = () => ({
  view: "plan", now: NOW, day: 0, week: false, doctor: "sarr", list: appointments, people: patients, threads,
  read: { sokhna: true, cheikh: true, mame: true }, open: null, draft: null, patient: null, thread: "rokhaya",
  online: { sarr: true, kane: true, faye: true }, note: null,
});

/* Is this time free for this doctor? `except` is the appointment that moves. */
export const isFree = (state, { doctor, day, at, length }, except) => at >= (day === 0 ? state.now : OPEN) && at + length <= CLOSE
  && !state.list.some((one) => one.id !== except && one.doctor === doctor && one.day === day && one.status !== "absent" && at < one.at + one.length && one.at < at + length);

export const freeTimes = (state, doctor, day, length = doctorOf[doctor].length, except) => {
  const times = [];
  for (let at = OPEN; at + length <= CLOSE; at += 30) if ((at < 750 || at >= 870) && isFree(state, { doctor, day, at, length }, except)) times.push(at);
  return times;
};

const write = (state, patient, from, fr, en) => ({ ...state.threads, [patient]: [...(state.threads[patient] ?? []), { from, at: state.now, text: [fr, en], fresh: true }] });
const first = (state, id) => state.people.find((one) => one.id === id).name.split(" ")[0];

export function reducer(state, action) {
  switch (action.type) {
    case "go":
      return { ...state, open: null, draft: null, patient: null, ...action.to, view: action.view };
    case "set":
      return { ...state, ...action.to };
    case "tick":
      return { ...state, now: Math.min(CLOSE - 60, state.now + 1) };
    case "open":
      return { ...state, open: action.id, draft: null };
    case "slot":
      return { ...state, open: null, draft: { doctor: action.doctor, day: action.day, at: action.at, name: "", phone: "", why: 0 } };
    case "draft":
      return { ...state, draft: { ...state.draft, ...action.change } };
    case "book": {
      const { doctor, day, at, name, phone, why } = action.entry;
      const known = state.people.find((one) => one.name.toLowerCase() === name.trim().toLowerCase());
      const patient = known?.id ?? `new${state.people.length}`;
      const people = known ? state.people : [{ id: patient, name: name.trim(), phone: phone || "77 000 00 00", doctor, visits: [] }, ...state.people];
      const entry = { id: state.list.length + 1, day, doctor, at, length: doctorOf[doctor].length, patient, why, status: "booked", online: action.online, fresh: true };
      const next = { ...state, people };
      const who = first(next, patient);
      const on = (language) => (day === 0 ? { fr: "aujourd'hui", en: "today" }[language] : dateText(days[day], { weekday: "long", day: "numeric", month: "long" }, language));
      return { ...next, list: [...state.list, entry], draft: null, open: action.online ? state.open : entry.id, note: action.online ? null : [`Rendez-vous pris, message envoyé à ${who}`, `Booked, message sent to ${who}`], threads: write(next, patient, "us", `Bonjour ${who}, votre rendez-vous avec ${doctorOf[doctor].short} est ${on("fr") === "aujourd'hui" ? "" : "le "}${on("fr")} à ${hour(at)}. Répondez 1 pour confirmer.`, `Hello ${who}, your appointment with ${doctorOf[doctor].short} is ${on("en")} at ${hour(at)}. Reply 1 to confirm.`) };
    }
    case "move": {
      const one = state.list.find(({ id }) => id === action.id);
      const next = { ...one, ...action.to };
      if (!isFree(state, next, one.id)) return state;
      const who = first(state, one.patient);
      return { ...state, list: state.list.map((item) => (item.id === one.id ? next : item)), note: [`Déplacé à ${hour(next.at)}, ${who} est au courant`, `Moved to ${hour(next.at)}, ${who} has been told`], threads: write(state, one.patient, "us", `Bonjour ${who}, votre rendez-vous passe à ${hour(next.at)} avec ${doctorOf[next.doctor].short}. Cela vous convient\u00a0?`, `Hello ${who}, your appointment moves to ${hour(next.at)} with ${doctorOf[next.doctor].short}. Does that suit you?`) };
    }
    case "status": {
      const { doctor } = state.list.find(({ id }) => id === action.id);
      return {
        ...state,
        list: state.list.map((item) => {
          if (item.id === action.id) return { ...item, status: action.status, since: action.status === "waiting" ? state.now : item.since };
          /* One patient at a time: the previous one leaves. */
          return action.status === "inside" && item.doctor === doctor && item.status === "inside" ? { ...item, status: "done" } : item;
        }),
      };
    }
    case "thread":
      return { ...state, view: "talk", open: null, draft: null, patient: null, thread: action.id, read: { ...state.read, [action.id]: true } };
    case "say":
      return { ...state, threads: write(state, action.id, action.from ?? "us", ...action.text), read: { ...state.read, [action.id]: true } };
    case "online":
      return { ...state, online: { ...state.online, [action.id]: !state.online[action.id] } };
    case "reset":
      return initial();
    default:
      return state;
  }
}
