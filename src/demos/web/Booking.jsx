import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { dateText, money } from "../shared";
import { addDays, cabins, hours, isFree, isTaken, nightsOf } from "./data";

const steps = ["dates", "cabin", "extras"];

function Month({ first, stay, onPick, cabin, today, language, t }) {
  const locale = language === "en" ? "en-GB" : "fr-FR";
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const shift = (first.getDay() + 6) % 7;
  return (
    <div className="pon-month">
      <h3>{first.toLocaleDateString(locale, { month: "long", year: "numeric" })}</h3>
      <div className="pon-week" aria-hidden="true">{Array.from({ length: 7 }, (_, day) => <span key={day}>{new Date(2024, 0, 1 + day).toLocaleDateString(locale, { weekday: "narrow" })}</span>)}</div>
      <div className="pon-days">
        {Array.from({ length: days }, (_, index) => {
          const date = addDays(first, index);
          const end = !stay.to && stay.from && date > stay.from;
          const taken = date < today || (end ? !isFree(cabin.id, { from: stay.from, to: date }) : isTaken(cabin.id, date));
          const edge = +date === +stay.from ? " from" : +date === +stay.to ? " to" : "";
          const within = stay.to && date > stay.from && date < stay.to ? " in" : "";
          return <button key={index} type="button" style={index === 0 ? { gridColumnStart: shift + 1 } : undefined} className={`${edge}${within}${edge && stay.to ? " joined" : ""}`} disabled={taken} aria-pressed={Boolean(edge)} aria-label={`${dateText(date, { day: "numeric", month: "long" }, language)}${taken ? t(", complet", ", full") : ""}`} onClick={() => onPick(date)}>{index + 1}</button>;
        })}
      </div>
    </div>
  );
}

/* Dates, cabin, extras: the summary follows on the side. */
export function Booking({ t, language, stay, setStay, guests, setGuests, cabin, choose, outings, toggle, step, setStep, leave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [missing, setMissing] = useState(false);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [month, setMonth] = useState(new Date(stay.from.getFullYear(), stay.from.getMonth(), 1));
  const nights = nightsOf(stay);
  const day = (date, options = { weekday: "short", day: "numeric", month: "long" }) => dateText(date, options, language);
  const chosen = hours.filter(({ id }) => outings.includes(id));
  const total = cabin.price * nights + chosen.reduce((sum, { price }) => sum + price * guests, 0);
  const fits = guests <= cabin.guests && nights > 0 && isFree(cabin.id, stay);
  const index = steps.indexOf(step);
  const pick = (date) => setStay(!stay.to && stay.from && date > stay.from ? { ...stay, to: date } : { from: date, to: null });
  const titles = { dates: t("Quand venez-vous ?", "When are you coming?"), cabin: t("Quelle case ?", "Which cabin?"), extras: t("Et sur place ?", "And while you are here?") };
  const next = () => {
    if (step !== "extras") return setStep(steps[index + 1]);
    if (!name.trim() || phone.replace(/\D/g, "").length < 7) return setMissing(true);
    return setStep("done");
  };

  if (step === "done") {
    return (
      <main className="pon-done">
        <img src={cabin.photos[0]} alt="" />
        <div>
          <h2>{t("Votre case vous attend", "Your cabin is waiting")}</h2>
          <p>{t(`${cabin.name}, du ${day(stay.from)} au ${stay.to ? day(stay.to) : ""}. La pirogue vous prend à Foundiougne à 16:00.`, `${cabin.name}, from ${day(stay.from)} to ${stay.to ? day(stay.to) : ""}. The boat picks you up in Foundiougne at 16:00.`)}</p>
          <dl><div><dt>{t("Réservation", "Booking")}</dt><dd>PON 2714</dd></div><div><dt>{t("À payer sur place", "To pay on site")}</dt><dd>{money(total)}</dd></div></dl>
          <button type="button" className="pon-cta" onClick={leave}>{t("Revenir au lodge", "Back to the lodge")}</button>
        </div>
      </main>
    );
  }
  return (
    <main className="pon-book">
      <div className="pon-book-main">
        <div className="pon-book-top">
          <button type="button" className="pon-back" onClick={() => (index ? setStep(steps[index - 1]) : leave())}><ArrowLeft aria-hidden="true" />{t("Retour", "Back")}</button>
          <p>{index + 1} / 3</p>
        </div>
        <h2>{titles[step]}</h2>
        {step === "dates" && (
          <>
            <div className="pon-months">
              {[0, 1].map((offset) => <Month key={offset} first={new Date(month.getFullYear(), month.getMonth() + offset, 1)} {...{ stay, onPick: pick, cabin, today, language, t }} />)}
              <button type="button" className="pon-turn before" aria-label={t("Mois précédent", "Previous month")} disabled={month <= today} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ArrowLeft aria-hidden="true" /></button>
              <button type="button" className="pon-turn after" aria-label={t("Mois suivant", "Next month")} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ArrowRight aria-hidden="true" /></button>
            </div>
            <p className="pon-hint">{stay.to ? t("Touchez une autre date pour recommencer. Les jours barrés sont complets.", "Tap another date to start again. Crossed days are full.") : t("Et maintenant, le jour du départ.", "And now, the day you leave.")}</p>
          </>
        )}
        {step === "cabin" && (
          <div className="pon-pick">
            {cabins.map((one) => {
              const small = one.guests < guests;
              const open = !small && isFree(one.id, stay);
              return (
                <button key={one.id} type="button" disabled={!open} aria-pressed={one.id === cabin.id} onClick={() => choose(one.id)}>
                  <img src={one.photos[0]} alt="" />
                  <span><b>{one.name}</b><small>{small ? t(`Pour ${one.guests} personnes au plus`, `For ${one.guests} people at most`) : open ? t(...one.has[2]) : t("Complète à ces dates", "Full on these dates")}</small></span>
                  <em>{money(one.price)}</em><i><Check aria-hidden="true" /></i>
                </button>
              );
            })}
          </div>
        )}
        {step === "extras" && (
          <>
            <div className="pon-pick slim">
              {hours.map(({ id, photo, name: title, price, at }) => (
                <button key={id} type="button" aria-pressed={outings.includes(id)} onClick={() => toggle(id)}>
                  <img src={photo} alt="" /><span><b>{t(...title)}</b><small>{at}</small></span><em>{price ? money(price) : t("Offert", "Free")}</em><i><Check aria-hidden="true" /></i>
                </button>
              ))}
            </div>
            <div className="pon-form">
              <label>{t("Votre nom", "Your name")}<input value={name} autoComplete="off" onChange={(event) => setName(event.target.value)} aria-invalid={missing && !name.trim()} /></label>
              <label>{t("Votre numéro WhatsApp", "Your WhatsApp number")}<input value={phone} inputMode="tel" autoComplete="off" placeholder="77 000 00 00" onChange={(event) => setPhone(event.target.value)} aria-invalid={missing && phone.replace(/\D/g, "").length < 7} /></label>
              {missing && <p role="alert">{t("Il nous faut un nom et un numéro pour vous garder la case.", "We need a name and a number to hold the cabin.")}</p>}
              <p>{t("Site de démonstration : rien n'est envoyé.", "Demo site: nothing is sent.")}</p>
            </div>
          </>
        )}
      </div>
      <aside>
        <img src={cabin.photos[0]} alt="" />
        <div>
          <h3>{cabin.name}</h3>
          <p>{day(stay.from)}{stay.to ? t(` au ${day(stay.to)}`, ` to ${day(stay.to)}`) : ""}</p>
          <div className="pon-guests"><span>{t("Voyageurs", "Guests")}</span><select value={guests} aria-label={t("Voyageurs", "Guests")} onChange={(event) => setGuests(Number(event.target.value))}>{[1, 2, 3, 4, 5, 6].map((value) => <option key={value}>{value}</option>)}</select></div>
          <dl>
            {nights > 0 && <div><dt>{t(`${nights} nuit${nights > 1 ? "s" : ""}`, `${nights} night${nights > 1 ? "s" : ""}`)}</dt><dd>{money(cabin.price * nights)}</dd></div>}
            {chosen.map(({ id, name: title, price }) => <div key={id}><dt>{t(...title)}</dt><dd>{price ? money(price * guests) : t("Offert", "Free")}</dd></div>)}
            <div className="sum"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          {nights > 0 && !fits && step !== "dates" && <p className="pon-alert">{t("Cette case ne convient pas : choisissez-en une autre.", "This cabin does not fit: choose another one.")}</p>}
          <button type="button" className="pon-cta" disabled={!nights || (step !== "dates" && !fits)} onClick={next}>{step === "extras" ? t("Garder la case", "Hold the cabin") : t("Continuer", "Continue")}</button>
        </div>
      </aside>
    </main>
  );
}
