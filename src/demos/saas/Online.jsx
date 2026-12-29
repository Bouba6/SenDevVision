import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, MapPin } from "lucide-react";
import { dateText, hour, money } from "../shared";
import { doctors, reasons } from "./data";
import { days, doctorOf, freeTimes } from "./state";

/* The page that patients open, live beside what the practice decides. What is booked here lands in the schedule. */
export function Online({ state, dispatch, t, language }) {
  const [step, setStep] = useState("doctor");
  const [pick, setPick] = useState({ doctor: "sarr", day: 1, at: null, name: "", phone: "", why: 0 });
  const change = (values) => setPick({ ...pick, ...values });
  const open = doctors.filter(({ id }) => state.online[id]);
  const chosen = doctorOf[pick.doctor];
  const times = freeTimes(state, pick.doctor, pick.day);
  const booked = state.list.filter((one) => one.online).slice(-4).reverse();
  const day = dateText(days[pick.day], { weekday: "long", day: "numeric", month: "long" }, language);
  const book = (event) => {
    event.preventDefault();
    dispatch({ type: "book", online: true, entry: { ...pick, why: reasons[pick.why] } });
    setStep("done");
  };
  const current = step === "doctor" || state.online[pick.doctor] || step === "done" ? step : "doctor";
  return (
    <div className="rdv-online">
      <section className="rdv-settings">
        <header className="rdv-head"><h2>{t("Rendez-vous en ligne", "Online booking")}</h2></header>
        <p className="rdv-mute">{t("Vos patients ouvrent cette page depuis WhatsApp ou Google. Essayez-la : ce que vous réservez arrive dans le planning.", "Your patients open this page from WhatsApp or Google. Try it: what you book lands in the schedule.")}</p>
        <h3>{t("Qui prend des rendez-vous en ligne", "Who takes online bookings")}</h3>
        <ul>{doctors.map(({ id, name, job, photo }) => <li key={id}><img src={photo} alt="" /><span><b>{name}</b><small>{t(...job)}</small></span><button type="button" role="switch" aria-checked={state.online[id]} aria-label={name} onClick={() => dispatch({ type: "online", id })}><i /></button></li>)}</ul>
        <h3>{t("Derniers pris en ligne", "Latest online bookings")}</h3>
        <ul className="rdv-next">{booked.map((one) => <li key={one.id} className={one.fresh ? "fresh" : ""}><button type="button" onClick={() => dispatch({ type: "go", view: "plan", to: { day: one.day, week: false, doctor: one.doctor, open: one.id } })}><time>{hour(one.at)}</time><span><b>{state.people.find(({ id }) => id === one.patient).name}</b><small>{one.day === 0 ? t("Aujourd'hui", "Today") : dateText(days[one.day], { weekday: "long", day: "numeric" }, language)}, {doctorOf[one.doctor].short}</small></span><ArrowRight aria-hidden="true" /></button></li>)}</ul>
      </section>
      <div className="rdv-phone">
        <div className={`rdv-public ${pick.doctor}`}>
          {current === "doctor" && (
            <div className="step">
              <p className="place"><MapPin aria-hidden="true" />{t("Plateau, Dakar", "Plateau, Dakar")}</p>
              <h2>{t("Cabinet du Plateau", "Plateau Practice")}</h2>
              <p className="ask">{t("Qui voulez-vous voir ?", "Who would you like to see?")}</p>
              {open.map(({ id, name, job, photo }) => {
                const next = days.findIndex((_, index) => freeTimes(state, id, index).length);
                return <button key={id} type="button" className={`person ${id}`} onClick={() => { setPick({ ...pick, doctor: id, day: next, at: null }); setStep("time"); }}><img src={photo} alt="" /><span><b>{name}</b>{t(...job)}<em>{next === 0 ? t("Libre aujourd'hui", "Free today") : t("Libre demain", "Free tomorrow")}</em></span></button>;
              })}
              {!open.length && <p className="rdv-mute">{t("Appelez le cabinet pour prendre rendez-vous.", "Call the practice to book.")}</p>}
            </div>
          )}
          {current === "time" && (
            <div className="step">
              <button type="button" className="rdv-link" onClick={() => setStep("doctor")}><ArrowLeft aria-hidden="true" />{t("Retour", "Back")}</button>
              <div className="chosen"><img src={chosen.photo} alt="" /><h2>{chosen.name}</h2><p>{t(...chosen.job)}, {money(chosen.fee)}</p></div>
              <div className="rdv-days">{days.map((date, index) => <button key={index} type="button" aria-pressed={pick.day === index} aria-label={dateText(date, { weekday: "long", day: "numeric", month: "long" }, language)} onClick={() => change({ day: index, at: null })}><small>{dateText(date, { weekday: "short" }, language).replace(".", "")}</small>{date.getDate()}</button>)}</div>
              <div className="times">{times.map((at) => <button key={at} type="button" onClick={() => { change({ at }); setStep("form"); }}>{hour(at)}</button>)}{!times.length && <p>{t("Complet ce jour-là.", "Full that day.")}</p>}</div>
            </div>
          )}
          {current === "form" && (
            <form className="step" onSubmit={book}>
              <button type="button" className="rdv-link" onClick={() => setStep("time")}><ArrowLeft aria-hidden="true" />{t("Retour", "Back")}</button>
              <h2>{hour(pick.at)}</h2><p className="ask">{day}, {chosen.short}</p>
              <label>{t("Votre nom", "Your name")}<input required minLength="2" value={pick.name} autoComplete="off" onChange={(event) => change({ name: event.target.value })} /></label>
              <label>{t("Votre numéro WhatsApp", "Your WhatsApp number")}<input required inputMode="tel" value={pick.phone} autoComplete="off" onChange={(event) => change({ phone: event.target.value })} /></label>
              <fieldset><legend>{t("Pourquoi venez-vous ?", "Why are you coming?")}</legend>{reasons.slice(0, 3).map((reason, index) => <button key={reason[1]} type="button" aria-pressed={pick.why === index} onClick={() => change({ why: index })}>{t(...reason)}</button>)}</fieldset>
              <button type="submit" className="rdv-solid">{t("Confirmer", "Confirm")}</button>
            </form>
          )}
          {current === "done" && (
            <div className="step done">
              <div className="ticket"><Check aria-hidden="true" /><p>{day}</p><strong>{hour(pick.at)}</strong><div><img src={chosen.photo} alt="" /><span><b>{chosen.name}</b>{t(`Salle ${chosen.room}`, `Room ${chosen.room}`)}</span></div></div>
              <p>{t(`C'est réservé, ${pick.name.split(" ")[0]}. Vous recevrez un rappel sur WhatsApp.`, `You are booked, ${pick.name.split(" ")[0]}. You will get a reminder on WhatsApp.`)}</p>
              <button type="button" className="rdv-solid" onClick={() => { setPick({ doctor: "sarr", day: 1, at: null, name: "", phone: "", why: 0 }); setStep("doctor"); }}>{t("Un autre rendez-vous", "Another appointment")}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
