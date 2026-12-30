import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronRight, Globe, MessageCircle, Plus, X } from "lucide-react";
import { dateText, hour } from "../shared";
import { CLOSE, OPEN, doctors, reasons } from "./data";
import { Face } from "./parts";
import { days, doctorOf, freeTimes, isFree } from "./state";

const MINUTE = 1.6;
const hours = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, index) => OPEN + index * 60);

export function Plan({ state, dispatch, t, language }) {
  const { week, day, doctor } = state;
  const columns = week
    ? days.map((date, index) => ({ key: index, day: index, doctor, date }))
    : doctors.map(({ id }) => ({ key: id, day, doctor: id }));
  return (
    <div className="rdv-plan">
      <section className="rdv-board">
        <header className="rdv-head">
          <h2>{week ? t("Les six prochains jours", "The next six days") : dateText(days[day], { weekday: "long", day: "numeric", month: "long" }, language)}</h2>
          <div className="rdv-switch" role="group" aria-label={t("Affichage", "View")}>
            <button type="button" aria-pressed={!week} onClick={() => dispatch({ type: "set", to: { week: false } })}>{t("Jour", "Day")}</button>
            <button type="button" aria-pressed={week} onClick={() => dispatch({ type: "set", to: { week: true } })}>{t("Semaine", "Week")}</button>
          </div>
        </header>
        <div className="rdv-days" role="group" aria-label={t("Jour", "Day")}>
          {days.map((date, index) => <button key={index} type="button" aria-pressed={day === index} aria-label={dateText(date, { weekday: "long", day: "numeric", month: "long" }, language)} onClick={() => dispatch({ type: "set", to: { day: index, open: null, draft: null } })}><small>{dateText(date, { weekday: "short" }, language).replace(".", "")}</small>{date.getDate()}</button>)}
        </div>
        <div className="rdv-pick" role="group" aria-label={t("Médecin", "Doctor")}>
          {doctors.map(({ id, short, photo }) => <button key={id} type="button" className={id} aria-pressed={doctor === id} onClick={() => dispatch({ type: "set", to: { doctor: id } })}><img src={photo} alt="" />{short}</button>)}
        </div>
        <Grid key={week} columns={columns} state={state} dispatch={dispatch} t={t} language={language} />
      </section>
      <Aside state={state} dispatch={dispatch} t={t} language={language} />
    </div>
  );
}

function Grid({ columns, state, dispatch, t, language }) {
  const box = useRef(null);
  const [drag, setDrag] = useState(null);
  const moved = useRef(false);
  const start = useRef(state.now);
  const today = columns.some(({ day }) => day === 0);
  useEffect(() => { box.current.scrollTop = today ? (start.current - OPEN - 105) * MINUTE : 0; }, [today]);

  /* With a mouse, an appointment is dragged to another time or day. By touch, the panel does it. */
  const grab = (event, one) => {
    moved.current = false;
    if (event.pointerType !== "mouse" || event.button || one.status !== "booked") return;
    const from = { x: event.clientX, y: event.clientY, scroll: box.current.scrollTop };
    const scale = event.currentTarget.getBoundingClientRect().height / event.currentTarget.offsetHeight;
    let last = null;
    const move = ({ clientX, clientY }) => {
      if (!last && Math.hypot(clientX - from.x, clientY - from.y) < 6) return;
      moved.current = true;
      const under = columns.find(({ key, doctor }) => {
        if (doctor !== one.doctor) return false;
        const side = box.current.querySelector(`[data-key="${key}"]`).getBoundingClientRect();
        return clientX >= side.left && clientX < side.right;
      });
      const way = (clientY - from.y) / scale + box.current.scrollTop - from.scroll;
      const at = Math.max(OPEN, Math.min(CLOSE - one.length, Math.round((one.at + way / MINUTE) / 15) * 15));
      const { doctor, day } = under ?? last?.to ?? one;
      last = { id: one.id, to: { doctor, day, at }, free: isFree(state, { ...one, doctor, day, at }, one.id) };
      setDrag(last);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      if (last?.free) dispatch({ type: "move", id: one.id, to: last.to });
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  return (
    <div className={`rdv-grid${drag ? " dragging" : ""}`} ref={box} style={{ "--minute": `${MINUTE}px`, "--columns": columns.length }}>
      <div className="rdv-heads">
        <i />
        {columns.map(({ key, doctor, day, date }) => (
          <p key={key} className={`${doctor}${date ? " date" : ""}${state.doctor === doctor ? " picked" : ""}`}>
            {date ? <><small>{dateText(date, { weekday: "long" }, language)}</small><b>{date.getDate()}</b></> : <><img src={doctorOf[doctor].photo} alt="" /><span><b>{doctorOf[doctor].short}</b><small>{t(...doctorOf[doctor].job)}</small></span><em>{state.list.filter((one) => one.doctor === doctor && one.day === day).length}</em></>}
          </p>
        ))}
      </div>
      <div className="rdv-body">
        <div className="rdv-hours" aria-hidden="true">{hours.map((at) => <time key={at} style={{ top: `calc(${at - OPEN} * var(--minute))` }}>{hour(at)}</time>)}</div>
        {columns.map(({ key, doctor, day }) => {
          const list = state.list.filter((one) => (drag?.id === one.id ? drag.to.doctor === doctor && drag.to.day === day : one.doctor === doctor && one.day === day));
          const draft = state.draft?.doctor === doctor && state.draft.day === day ? state.draft : null;
          return (
            <div key={key} data-key={key} className={`rdv-column ${doctor}${state.doctor === doctor ? " picked" : ""}`}>
              <i className="rdv-break" style={{ top: `calc(270 * var(--minute))`, height: `calc(120 * var(--minute))` }}>{!state.week && t("Pause", "Break")}</i>
              {freeTimes(state, doctor, day, 30).map((at) => <button key={at} type="button" className="rdv-free" style={{ top: `calc(${at - OPEN} * var(--minute))` }} aria-label={`${t("Prendre", "Book")} ${hour(at)}, ${doctorOf[doctor].short}`} onClick={() => dispatch({ type: "slot", doctor, day, at })}><Plus aria-hidden="true" />{hour(at)}</button>)}
              {list.map((one) => {
                const lifted = drag?.id === one.id;
                const at = lifted ? drag.to.at : one.at;
                const person = state.people.find(({ id }) => id === one.patient);
                return (
                  <button key={one.id} type="button" className={`rdv-one ${one.status}${one.fresh ? " fresh" : ""}${lifted ? ` lifted${drag.free ? "" : " taken"}` : ""}`} aria-pressed={state.open === one.id} style={{ top: `calc(${at - OPEN} * var(--minute))`, height: `calc(${one.length} * var(--minute) - 3px)` }} onPointerDown={(event) => grab(event, one)} onClick={() => !moved.current && dispatch({ type: "open", id: one.id })}>
                    <b>{person.name}</b><span>{lifted ? hour(at) : t(...one.why)}</span>
                    {one.status === "done" && <Check aria-hidden="true" />}{one.online && one.status === "booked" && <Globe aria-hidden="true" />}{one.status === "waiting" && <em>{state.now - one.since} min</em>}
                  </button>
                );
              })}
              {draft && <i className="rdv-ghost" style={{ top: `calc(${draft.at - OPEN} * var(--minute))`, height: `calc(${doctorOf[doctor].length} * var(--minute) - 3px)` }}>{draft.name || t("Nouveau rendez-vous", "New appointment")}</i>}
              {day === 0 && <i className="rdv-now" style={{ top: `calc(${state.now - OPEN} * var(--minute))` }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Aside(app) {
  const { state } = app;
  const open = state.list.find(({ id }) => id === state.open);
  return <aside className={`rdv-aside${open || state.draft ? " up" : ""}`}>{state.draft ? <Draft {...app} /> : open ? <Visit key={open.id} {...app} one={open} /> : <Room {...app} />}</aside>;
}

function Room({ state, dispatch, t }) {
  const list = state.list.filter(({ day }) => day === 0);
  const waiting = list.filter(({ status }) => status === "waiting").sort((a, b) => a.since - b.since);
  const next = list.filter(({ status }) => status === "booked").sort((a, b) => a.at - b.at).slice(0, 4);
  const name = (id) => state.people.find((one) => one.id === id).name;
  return (
    <>
      <h3>{t("Salle d'attente", "Waiting room")}<em>{waiting.length}</em></h3>
      <ul className="rdv-waiting">
        {waiting.map((one) => (
          <li key={one.id} className={one.doctor}>
            <button type="button" onClick={() => dispatch({ type: "open", id: one.id })}><Face person={one.patient} people={state.people} /><span><b>{name(one.patient)}</b><small>{hour(one.at)}, {doctorOf[one.doctor].short}</small></span><strong>{state.now - one.since}<small>min</small></strong></button>
            <button type="button" className="rdv-soft" onClick={() => dispatch({ type: "status", id: one.id, status: "inside" })}>{t("Faire entrer", "Call in")}</button>
          </li>
        ))}
        {!waiting.length && <li className="none">{t("Personne n'attend.", "Nobody is waiting.")}</li>}
      </ul>
      <h3>{t("En consultation", "With the doctor")}</h3>
      <ul className="rdv-rooms">
        {doctors.map(({ id, photo, short }) => {
          const one = list.find((item) => item.doctor === id && item.status === "inside");
          return <li key={id}><img src={photo} alt="" /><span><b>{one ? name(one.patient) : t("Libre", "Free")}</b><small>{short}</small></span>{one && <button type="button" className="rdv-round" aria-label={`${t("Terminer", "End")}, ${name(one.patient)}`} onClick={() => dispatch({ type: "status", id: one.id, status: "done" })}><Check aria-hidden="true" /></button>}</li>;
        })}
      </ul>
      <h3>{t("Ensuite", "Next")}</h3>
      <ul className="rdv-next">{next.map((one) => <li key={one.id}><button type="button" onClick={() => dispatch({ type: "open", id: one.id })}><time>{hour(one.at)}</time><span><b>{name(one.patient)}</b><small>{doctorOf[one.doctor].short}</small></span><ChevronRight aria-hidden="true" /></button></li>)}</ul>
    </>
  );
}

const nextSteps = {
  booked: ["waiting", ["Le patient est arrivé", "The patient is here"]],
  waiting: ["inside", ["Faire entrer", "Call in"]],
  inside: ["done", ["Terminer la consultation", "End the visit"]],
};
const statusTexts = { booked: ["Prévu", "Booked"], waiting: ["En salle d'attente", "In the waiting room"], inside: ["En consultation", "With the doctor"], done: ["Terminé", "Done"], absent: ["Pas venu", "Missed"] };

function Visit({ state, dispatch, t, language, one }) {
  const [moving, setMoving] = useState(false);
  const person = state.people.find(({ id }) => id === one.patient);
  const doctor = doctorOf[one.doctor];
  const next = one.day === 0 ? nextSteps[one.status] : null;
  const times = freeTimes(state, one.doctor, one.day, one.length, one.id).filter((at) => at !== one.at);
  return (
    <div className="rdv-visit">
      <button type="button" className="rdv-round close" aria-label={t("Fermer", "Close")} onClick={() => dispatch({ type: "open", id: null })}><X aria-hidden="true" /></button>
      <Face person={one.patient} people={state.people} />
      <h3>{person.name}</h3>
      <p className="rdv-mute">{person.age && `${person.age} ${t(person.age > 1 ? "ans" : "an", person.age > 1 ? "years old" : "year old")}, `}{person.phone}</p>
      {person.alert && <p className="rdv-alert">{t(...person.alert)}</p>}
      <dl className={one.doctor}>
        <div><dt>{t("Heure", "Time")}</dt><dd key={one.at}>{hour(one.at)}<small>{one.day === 0 ? t("aujourd'hui", "today") : dateText(days[one.day], { weekday: "long", day: "numeric" }, language)}</small></dd></div>
        <div><dt>{t("Motif", "Reason")}</dt><dd>{t(...one.why)}</dd></div>
        <div><dt>{t("Médecin", "Doctor")}</dt><dd><img src={doctor.photo} alt="" />{doctor.short}</dd></div>
        <div><dt>{t("État", "Status")}</dt><dd>{t(...statusTexts[one.status])}{one.status === "waiting" && `, ${state.now - one.since} min`}</dd></div>
      </dl>
      {moving ? (
        <div className="rdv-times"><p>{t("Nouvelle heure", "New time")}</p>{times.map((at) => <button key={at} type="button" onClick={() => { dispatch({ type: "move", id: one.id, to: { at } }); setMoving(false); }}>{hour(at)}</button>)}{!times.length && t("La journée est complète.", "The day is full.")}</div>
      ) : (
        <div className="rdv-doing">
          {next && <button type="button" className="rdv-solid" onClick={() => dispatch({ type: "status", id: one.id, status: next[0] })}>{t(...next[1])}</button>}
          {one.status === "booked" && <button type="button" className="rdv-soft" onClick={() => setMoving(true)}>{t("Déplacer", "Move")}</button>}
          <button type="button" className="rdv-soft" onClick={() => dispatch({ type: "go", view: "people", to: { patient: one.patient } })}>{t("Dossier", "Record")}</button>
          <button type="button" className="rdv-soft" onClick={() => dispatch({ type: "thread", id: one.patient })}><MessageCircle aria-hidden="true" />{t("Écrire", "Write")}</button>
          {one.status === "booked" && one.day === 0 && <button type="button" className="rdv-soft" onClick={() => dispatch({ type: "status", id: one.id, status: "absent" })}>{t("Pas venu", "Missed")}</button>}
        </div>
      )}
    </div>
  );
}

function Draft({ state, dispatch, t, language }) {
  const { draft } = state;
  const change = (values) => dispatch({ type: "draft", change: values });
  const typed = draft.name.trim().toLowerCase();
  const known = typed.length > 1 ? state.people.filter(({ name }) => name.toLowerCase().includes(typed) && name.toLowerCase() !== typed).slice(0, 3) : [];
  return (
    <form className="rdv-draft" onSubmit={(event) => { event.preventDefault(); dispatch({ type: "book", entry: { ...draft, why: reasons[draft.why] } }); }}>
      <button type="button" className="rdv-link" onClick={() => dispatch({ type: "open", id: null })}><ArrowLeft aria-hidden="true" />{t("Retour", "Back")}</button>
      <h3>{hour(draft.at)}</h3>
      <p className="rdv-mute">{dateText(days[draft.day], { weekday: "long", day: "numeric", month: "long" }, language)}, {doctorOf[draft.doctor].short}</p>
      <label>{t("Nom du patient", "Patient's name")}<input value={draft.name} autoComplete="off" onChange={(event) => change({ name: event.target.value })} /></label>
      {known.map((one) => <button key={one.id} type="button" className="rdv-known" onClick={() => change({ name: one.name, phone: one.phone })}><Face person={one.id} people={state.people} /><span><b>{one.name}</b><small>{one.phone}</small></span></button>)}
      <label>{t("Téléphone", "Phone")}<input inputMode="tel" autoComplete="off" value={draft.phone} onChange={(event) => change({ phone: event.target.value })} /></label>
      <fieldset><legend>{t("Motif", "Reason")}</legend>{reasons.map((reason, index) => <button key={reason[1]} type="button" aria-pressed={draft.why === index} onClick={() => change({ why: index })}>{t(...reason)}</button>)}</fieldset>
      <button type="submit" className="rdv-solid" disabled={draft.name.trim().length < 2}>{t("Prendre le rendez-vous", "Book the appointment")}</button>
    </form>
  );
}
