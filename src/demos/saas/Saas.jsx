import { useEffect, useReducer } from "react";
import { CalendarDays, ChartNoAxesColumn, Check, Link2, MessageCircle, Users } from "lucide-react";
import "@fontsource-variable/onest";
import { useLanguage } from "@/lib/language";
import { hour, useAutoplay } from "../shared";
import { Online } from "./Online";
import { Plan } from "./Plan";
import { initial, reducer } from "./state";
import { Activity, Patients, Talk } from "./views";
import "./saas.css";

/* Monrang ("my turn"): the day of a medical practice, sold by subscription. Every screen shares the same appointments. */
const views = { plan: Plan, people: Patients, talk: Talk, online: Online, stats: Activity };

export default function Saas({ auto = false }) {
  const { language, t } = useLanguage();
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const View = views[state.view];
  const unread = Object.entries(state.threads).filter(([id, messages]) => messages.at(-1).from === "them" && !state.read[id]).length;
  const nav = [
    ["plan", CalendarDays, t("Planning", "Schedule")],
    ["people", Users, t("Patients", "Patients")],
    ["talk", MessageCircle, t("Messages", "Messages"), unread],
    ["online", Link2, t("En ligne", "Online")],
    ["stats", ChartNoAxesColumn, t("Activité", "Activity")],
  ];
  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "tick" }), 12000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!state.note) return;
    const timer = setTimeout(() => dispatch({ type: "set", to: { note: null } }), 3400);
    return () => clearTimeout(timer);
  }, [state.note]);

  useAutoplay([
    [2600, () => dispatch({ type: "open", id: 4 })],
    [1800, () => dispatch({ type: "status", id: 4, status: "inside" })],
    [2000, () => dispatch({ type: "open", id: null })],
    [1100, () => dispatch({ type: "move", id: 14, to: { at: 750 } })],
    [3000, () => dispatch({ type: "go", view: "people", to: { patient: "coumba" } })],
    [3600, () => dispatch({ type: "go", view: "stats" })],
    [3800, () => dispatch({ type: "reset" })],
  ], auto);

  return (
    <div className="rdv">
      <div className={`rdv-app at-${state.view}`}>
        <aside className="rdv-rail">
          <p className="rdv-mark" aria-label="Monrang"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15.5" /><path d="M20 11v9.5l6.5 4" /></svg></p>
          <nav aria-label={t("Écrans", "Screens")}>
            {nav.map(([id, Icon, label, count]) => <button key={id} type="button" aria-current={state.view === id ? "page" : undefined} onClick={() => dispatch({ type: "go", view: id })}><span><Icon aria-hidden="true" />{Boolean(count) && <em>{count}</em>}</span>{label}</button>)}
          </nav>
          <time>{hour(state.now)}</time>
        </aside>
        <main className="rdv-main"><View state={state} dispatch={dispatch} t={t} language={language} /></main>
        <p className="rdv-note" role="status">{state.note && <span><Check aria-hidden="true" />{t(...state.note)}</span>}</p>
      </div>
    </div>
  );
}
