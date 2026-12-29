import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CalendarPlus, MessageCircle, Search, SendHorizontal } from "lucide-react";
import { LineChart } from "../charts";
import { count, dateText, hour } from "../shared";
import { answers, blocks, busy, doctors, missed, weeks, weeksBefore } from "./data";
import { Face } from "./parts";
import { days, doctorOf } from "./state";

const now = new Date();
const monthsAgo = (shift, day) => new Date(now.getFullYear(), now.getMonth() + shift, day);

export function Patients({ state, dispatch, t, language }) {
  const [query, setQuery] = useState("");
  const clean = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const list = state.people.filter(({ name, phone }) => clean(name + phone).includes(clean(query.trim()))).sort((a, b) => a.name.localeCompare(b.name));
  const shown = state.people.find(({ id }) => id === state.patient);
  return (
    <div className={`rdv-two${shown ? " picked" : ""}`}>
      <section className="rdv-list">
        <header className="rdv-head"><h2>{t("Patients", "Patients")}</h2></header>
        <label className="rdv-search"><Search aria-hidden="true" /><input value={query} aria-label={t("Chercher un patient", "Search a patient")} placeholder={t("Nom ou téléphone", "Name or phone")} onChange={(event) => setQuery(event.target.value)} /></label>
        <ul>{list.map((one) => <li key={one.id}><button type="button" aria-pressed={(state.patient ?? "coumba") === one.id} onClick={() => dispatch({ type: "set", to: { patient: one.id } })}><Face person={one.id} people={state.people} /><span><b>{one.name}</b><small>{one.phone}</small></span></button></li>)}{!list.length && <li className="none">{t("Aucun patient à ce nom.", "No patient by that name.")}</li>}</ul>
      </section>
      {shown ? <Sheet key={shown.id} person={shown} state={state} dispatch={dispatch} t={t} language={language} /> : <Sheet key="first" person={state.people.find(({ id }) => id === "coumba")} state={state} dispatch={dispatch} t={t} language={language} />}
    </div>
  );
}

function Sheet({ person, state, dispatch, t, language }) {
  const doctor = doctorOf[person.doctor];
  const coming = state.list.filter((one) => one.patient === person.id && (one.status === "booked" || one.status === "waiting")).sort((a, b) => a.day - b.day || a.at - b.at);
  const { chart } = person;
  const labels = chart?.values.map((_, index) => dateText(monthsAgo(index - chart.values.length + 1, 1), { month: "short" }, language));
  const amount = (value) => `${value.toLocaleString(language === "fr" ? "fr-FR" : "en-GB")} ${chart.unit}`;
  return (
    <section className="rdv-sheet">
      <button type="button" className="rdv-link back" onClick={() => dispatch({ type: "set", to: { patient: null } })}><ArrowLeft aria-hidden="true" />{t("Patients", "Patients")}</button>
      <header className={person.doctor}>
        <Face person={person.id} people={state.people} />
        <div><h2>{person.name}</h2><p>{person.age ? `${person.age} ${t(person.age > 1 ? "ans" : "an", person.age > 1 ? "years old" : "year old")}, ` : ""}{person.phone}</p></div>
        <div className="rdv-doing"><button type="button" className="rdv-soft" onClick={() => dispatch({ type: "thread", id: person.id })}><MessageCircle aria-hidden="true" />{t("Écrire", "Write")}</button><button type="button" className="rdv-solid" onClick={() => dispatch({ type: "go", view: "plan", to: { day: 1, week: false, doctor: person.doctor, draft: { doctor: person.doctor, day: 1, at: 750, name: person.name, phone: person.phone, why: 1 } } })}><CalendarPlus aria-hidden="true" />{t("Rendez-vous", "Appointment")}</button></div>
      </header>
      <div className="rdv-folder">
        {chart && <article className="wide"><h3>{t(...chart.name)}</h3><p className="rdv-value">{amount(chart.values.at(-1))}<small>{t(`${amount(chart.values[0])} il y a six mois`, `${amount(chart.values[0])} six months ago`)}</small></p><LineChart values={chart.values} labels={labels} format={amount} short={(value) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} label={t(...chart.name)} height={170} /></article>}
        <article className="facts"><h3>{t("À savoir", "Good to know")}</h3>{person.alert && <p className="rdv-alert">{t(...person.alert)}</p>}<dl><div><dt>{t("Groupe sanguin", "Blood group")}</dt><dd>{person.blood ?? t("Inconnu", "Unknown")}</dd></div><div><dt>{t("Traitement", "Treatment")}</dt><dd>{person.care ? t(...person.care) : t("Aucun", "None")}</dd></div><div><dt>{t("Médecin", "Doctor")}</dt><dd className="who"><img src={doctor.photo} alt="" />{doctor.short}</dd></div></dl></article>
        <article className="wide"><h3>{t("Visites", "Visits")}</h3>
          <ol className="rdv-history">
            {coming.slice(0, 2).map((one) => <li key={one.id} className={`coming ${one.doctor}`}><time>{dateText(days[one.day], { day: "numeric", month: "short" }, language)}</time><div><b>{t(...one.why)}</b><p>{t("Prévu à", "Booked at")} {hour(one.at)}, {doctorOf[one.doctor].short}</p></div></li>)}
            {person.visits.map(({ month, day, why, note }) => <li key={month}><time>{dateText(monthsAgo(month, day), { day: "numeric", month: "short", ...(monthsAgo(month, day).getFullYear() !== now.getFullYear() && { year: "numeric" }) }, language)}</time><div><b>{t(...why)}</b><p>{t(...note)}</p></div></li>)}
            {!person.visits.length && <li><div><p>{t("Pas encore de visite notée.", "No visit recorded yet.")}</p></div></li>}
          </ol>
        </article>
      </div>
    </section>
  );
}

export function Talk({ state, dispatch, t }) {
  const [text, setText] = useState("");
  const [reading, setReading] = useState(false);
  const end = useRef(null);
  const waiting = useRef([]);
  const messages = state.threads[state.thread] ?? [];
  const person = state.people.find(({ id }) => id === state.thread);
  const list = Object.entries(state.threads).sort(([, a], [, b]) => b.at(-1).at - a.at(-1).at);
  useEffect(() => { end.current.scrollTop = end.current.scrollHeight; }, [messages.length, state.thread]);
  useEffect(() => () => waiting.current.forEach(clearTimeout), []);
  const send = (pair) => {
    if (!pair[0].trim()) return;
    const { thread } = state;
    dispatch({ type: "say", id: thread, text: pair });
    setText("");
    if (messages.at(-1)?.from === "them") waiting.current.push(setTimeout(() => dispatch({ type: "say", id: thread, from: "them", text: ["Merci beaucoup !", "Thank you very much!"] }), 2200));
  };
  const open = (id) => { dispatch({ type: "thread", id }); setReading(true); };
  return (
    <div className={`rdv-two talk${reading ? " picked" : ""}`}>
      <section className="rdv-list">
        <header className="rdv-head"><h2>{t("Messages", "Messages")}</h2></header>
        <ul>{list.map(([id, thread]) => { const last = thread.at(-1); return <li key={id}><button type="button" aria-pressed={state.thread === id} onClick={() => open(id)}><Face person={id} people={state.people} /><span><b>{state.people.find((one) => one.id === id).name}<time>{hour(last.at)}</time></b><small className={last.from === "them" && !state.read[id] ? "unread" : ""}>{t(...last.text)}</small></span></button></li>; })}</ul>
      </section>
      <section className="rdv-thread">
        <header><button type="button" className="rdv-round back" aria-label={t("Retour", "Back")} onClick={() => setReading(false)}><ArrowLeft aria-hidden="true" /></button><button type="button" className="who" onClick={() => dispatch({ type: "go", view: "people", to: { patient: person.id } })}><Face person={person.id} people={state.people} /><span><b>{person.name}</b><small>WhatsApp, {person.phone}</small></span></button></header>
        <div className="rdv-bubbles" ref={end} aria-live="polite">{messages.map((message, index) => <p key={index} className={`${message.from}${message.fresh ? " fresh" : ""}`}>{t(...message.text)}<time>{hour(message.at)}</time></p>)}</div>
        <footer>
          {messages.at(-1)?.from === "them" && <div>{answers.map((answer) => <button key={answer[1]} type="button" onClick={() => send(answer)}>{t(...answer)}</button>)}</div>}
          <form onSubmit={(event) => { event.preventDefault(); send([text, text]); }}><input value={text} aria-label={t("Votre message", "Your message")} placeholder={t("Votre message", "Your message")} onChange={(event) => setText(event.target.value)} /><button type="submit" aria-label={t("Envoyer", "Send")} disabled={!text.trim()}><SendHorizontal aria-hidden="true" /></button></form>
        </footer>
      </section>
    </div>
  );
}

export function Activity({ state, t, language }) {
  const labels = weeks.map((_, index) => dateText(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (weeks.length - 1 - index) * 7), { day: "numeric", month: "short" }, language));
  const total = weeks.reduce((sum, value) => sum + value, 0);
  const rise = Math.round((total / weeksBefore.reduce((sum, value) => sum + value, 0) - 1) * 100);
  const [cell, setCell] = useState([5, 1]);
  const weekdays = [1, 2, 3, 4, 5, 6].map((day) => dateText(new Date(2026, 1, 1 + day), { weekday: "short" }, language).replace(".", ""));
  const longDays = [1, 2, 3, 4, 5, 6].map((day) => dateText(new Date(2026, 1, 1 + day), { weekday: "long" }, language));
  const online = state.list.filter((one) => one.online).length;
  return (
    <div className="rdv-stats">
      <header className="rdv-head"><h2>{t("Activité", "Activity")}</h2></header>
      <div>
        <article className="visits"><h3>{t("Visites par semaine", "Visits by week")}</h3><p className="rdv-value">{count(total)}<small>{t(`en douze semaines, ${rise} % de plus qu'avant`, `in twelve weeks, ${rise}% more than before`)}</small></p><LineChart values={weeks} before={weeksBefore} labels={labels} format={(value) => t(`${value} visites`, `${value} visits`)} short={count} label={t("Visites par semaine", "Visits by week")} height={210} /><p className="rdv-legend"><span>{t("Ces douze semaines", "These twelve weeks")}</span><span>{t("Les douze d'avant", "The twelve before")}</span></p></article>
        <article className="missed"><h3>{t("Rendez-vous manqués", "Missed appointments")}</h3><p className="rdv-value">{missed.at(-1)} %<small>{t(`contre ${missed[0]} % avant les rappels WhatsApp`, `against ${missed[0]}% before WhatsApp reminders`)}</small></p><ol>{missed.map((value, index) => <li key={index} style={{ "--part": value / missed[0] }}><b>{value}</b><i /><span>{dateText(monthsAgo(index - 5, 1), { month: "short" }, language).replace(".", "")}</span></li>)}</ol></article>
        <article className="busy"><h3>{t("Quand le cabinet est plein", "When the practice is full")}</h3><p className="rdv-value">{Math.round(busy[cell[0]][cell[1]] * 100)} %<small>{longDays[cell[0]]}, {blocks[cell[1]]} h {t("à", "to")} {blocks[cell[1]] + 2} h</small></p>
          <div className="rdv-heat"><span />{weekdays.map((name) => <span key={name}>{name}</span>)}{blocks.map((block, row) => [<span key={block}>{block} h</span>, ...busy.map((column, day) => <button key={`${day}-${block}`} type="button" aria-pressed={cell[0] === day && cell[1] === row} aria-label={`${longDays[day]} ${block} h, ${Math.round(column[row] * 100)} %`} style={{ "--full": `${Math.round(column[row] * 100)}%` }} onPointerEnter={() => setCell([day, row])} onFocus={() => setCell([day, row])} onClick={() => setCell([day, row])} />)])}</div>
        </article>
        <article className="team"><h3>{t("Les médecins, ces six jours", "The doctors, these six days")}</h3><ul>{doctors.map(({ id, photo, name, job }) => { const mine = state.list.filter((one) => one.doctor === id); return <li key={id} className={id}><img src={photo} alt="" /><span><b>{name}</b><small>{t(...job)}</small></span><strong>{mine.length}<small>{t("rendez-vous", "appointments")}</small></strong></li>; })}</ul><p className="rdv-mute">{t(`${online} rendez-vous pris en ligne par les patients.`, `${online} appointments booked online by patients.`)}</p></article>
      </div>
    </div>
  );
}
