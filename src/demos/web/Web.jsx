import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import "@fontsource-variable/jost";
import "@fontsource/gilda-display/latin-400.css";
import "@fontsource/gilda-display/latin-ext-400.css";
import { useLanguage } from "@/lib/language";
import { dateText, money, useAutoplay } from "../shared";
import { Booking } from "./Booking";
import { addDays, cabins, hours, isFree, nightsOf, roads } from "./data";
import delta from "./img/delta.webp";
import hero from "./img/hero.webp";
import "./web.css";

/* Three nights, in about ten days, when every cabin is free. */
function firstStay() {
  const now = new Date();
  for (let day = 9; ; day += 1) {
    const stay = { from: addDays(now, day), to: addDays(now, day + 3) };
    if (day > 60 || cabins.every(({ id }) => isFree(id, stay))) return stay;
  }
}

export default function Web({ auto = false }) {
  const { language, t } = useLanguage();
  const page = useRef(null);
  const [cabinId, setCabinId] = useState("aigrette");
  const [photo, setPhoto] = useState(0);
  const [stay, setStay] = useState(firstStay);
  const [guests, setGuests] = useState(2);
  const [outings, setOutings] = useState(["aube"]);
  const [booking, setBooking] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [choosing, setChoosing] = useState(false);
  /* The cabins show their own price and button: the reminder at the bottom steps aside. */
  const scroll = ({ currentTarget: view }) => {
    const part = view.querySelector(".pon-cabins");
    setScrolled(view.scrollTop > 40);
    setChoosing(Boolean(part) && part.offsetTop < view.scrollTop + view.clientHeight * 0.6 && part.offsetTop + part.offsetHeight > view.scrollTop + view.clientHeight * 0.4);
  };
  const cabin = cabins.find(({ id }) => id === cabinId);
  const nights = nightsOf(stay);
  const day = (date) => dateText(date, { weekday: "short", day: "numeric", month: "short" }, language);

  const scrollTo = (id, behavior = "smooth") => {
    const root = page.current;
    root.scrollTo({ top: id ? root.querySelector(`#pon-${id}`).offsetTop - 60 : 0, behavior });
  };
  const go = (id) => {
    setBooking(null);
    requestAnimationFrame(() => scrollTo(id));
  };
  const choose = (id) => {
    setCabinId(id);
    setPhoto(0);
  };
  const toggle = (id) => setOutings((list) => (list.includes(id) ? list.filter((one) => one !== id) : [...list, id]));
  useEffect(() => {
    if (booking && !auto) page.current.scrollTo({ top: 0 });
  }, [booking, auto]);

  useAutoplay([
    [2600, () => scrollTo("cases")],
    [1900, () => choose("martin")],
    [1900, () => choose("pelican")],
    [2200, () => scrollTo("journee")],
    [3200, () => { setBooking("dates"); page.current.scrollTo({ top: 0 }); }],
    [2600, () => setBooking("done")],
    [3200, () => { setBooking(null); choose("aigrette"); requestAnimationFrame(() => scrollTo(null, "instant")); }],
  ], auto);

  const links = [["cases", t("Les cases", "Cabins")], ["journee", t("Une journée", "A day")], ["venir", t("Venir", "Getting here")]];

  return (
    <div className="pon">
      <div className="pon-page" ref={page} onScroll={scroll}>
        <header className={`pon-head${scrolled || booking ? " solid" : ""}`}>
          <button type="button" className="pon-name" aria-label={t("Accueil", "Home")} onClick={() => go(null)}><span className="demo-blur" aria-hidden="true">Le Lodge</span></button>
          <nav aria-label={t("Le lodge", "The lodge")}>{links.map(([id, label]) => <button key={id} type="button" onClick={() => go(id)}>{label}</button>)}</nav>
          {!booking && <button type="button" className="pon-cta small" onClick={() => setBooking("dates")}>{t("Réserver", "Book")}</button>}
        </header>

        {booking ? (
          <Booking {...{ t, language, stay, setStay, guests, setGuests, cabin, choose, outings, toggle, step: booking, setStep: setBooking, leave: () => go(null) }} />
        ) : (
          <main>
            <section className="pon-hero">
              <img src={hero} alt={t("Les cases du lodge au crépuscule, au-dessus de la lagune", "The cabins of the lodge at dusk, above the lagoon")} />
              <h2>{t("Dormir", "Sleep")} <span>{t("au-dessus", "above")}</span> {t("de l'eau", "the water")}</h2>
              <div className="pon-ask">
                <button type="button" onClick={() => setBooking("dates")}><small>{t("Arrivée", "Arrival")}</small>{day(stay.from)}</button>
                <button type="button" onClick={() => setBooking("dates")}><small>{t("Départ", "Departure")}</small>{stay.to ? day(stay.to) : t("À choisir", "Choose")}</button>
                <Count label={t("Voyageurs", "Guests")} value={guests} max={6} onChange={setGuests} t={t} />
                <button type="button" className="pon-cta" onClick={() => setBooking("cabin")}>{t("Voir les cases libres", "See free cabins")}<ArrowRight aria-hidden="true" /></button>
              </div>
            </section>

            <section className="pon-intro">
              <img src={delta} alt={t("Les bras d'eau du delta vus du ciel", "The channels of the delta from above")} loading="lazy" />
              <div>
                <h2>{t("Six cases, un ponton, et le delta du Saloum tout autour.", "Six cabins, one pontoon, and the Saloum delta all around.")}</h2>
                <p>{t("Il n'y a pas de route jusqu'ici. On laisse la voiture à Foundiougne, on monte dans la pirogue, et le téléphone capte de moins en moins. Les gens du village de Mar Lodj ont bâti les cases, ils tiennent aussi la cuisine et les barques.", "No road comes this far. You leave the car in Foundiougne, step into the boat, and the phone signal fades. People from the village of Mar Lodj built the cabins; they run the kitchen and the boats too.")}</p>
              </div>
            </section>

            <section className="pon-cabins" id="pon-cases">
              <div className="pon-cabin-photo">
                {cabin.photos.map((src, index) => <img key={src} src={src} alt="" className={index === photo ? "on" : ""} />)}
                <div className="pon-dots">{cabin.photos.map((src, index) => <button key={src} type="button" aria-label={t(`Photo ${index + 1}`, `Picture ${index + 1}`)} aria-pressed={index === photo} onClick={() => setPhoto(index)}><img src={src} alt="" /></button>)}</div>
              </div>
              <div className="pon-cabin-text">
                <h2>{t("Les cases", "The cabins")}</h2>
                <div className="pon-names" role="group" aria-label={t("Choisir une case", "Choose a cabin")}>
                  {cabins.map(({ id, name }) => <button key={id} type="button" aria-pressed={id === cabinId} onClick={() => choose(id)}>{name}</button>)}
                </div>
                <div key={cabinId} className="pon-fade">
                  <p className="pon-lead">{t(...cabin.text)}</p>
                  <ul>{cabin.has.map((item) => <li key={item[0]}>{t(...item)}</li>)}<li>{t(`${cabin.size} m², jusqu'à ${cabin.guests} personnes`, `${cabin.size} m², up to ${cabin.guests} people`)}</li></ul>
                  <div className="pon-price"><p><b>{money(cabin.price)}</b>{t("la nuit, petit déjeuner compris", "a night, breakfast included")}</p><button type="button" className="pon-cta" onClick={() => setBooking("dates")}>{t("Choisir mes dates", "Choose my dates")}</button></div>
                </div>
              </div>
            </section>

            <section className="pon-day" id="pon-journee">
              <h2>{t("Une journée ici", "A day here")}</h2>
              <div className="pon-hours" tabIndex="0" role="group" aria-label={t("Les heures de la journée", "The hours of the day")}>
                {hours.map(({ id, at, photo: src, name, text, price }) => {
                  const on = outings.includes(id);
                  return (
                    <article key={id}>
                      <img src={src} alt="" loading="lazy" />
                      <time>{at}</time>
                      <h3>{t(...name)}</h3>
                      <p>{t(...text)}</p>
                      <button type="button" aria-pressed={on} onClick={() => toggle(id)}>{on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}<span>{on ? t("Dans mon séjour", "In my stay") : t("Ajouter", "Add")}</span><b>{price ? money(price) : t("Offert", "Free")}</b></button>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="pon-way" id="pon-venir">
              <h2>{t("De Dakar au ponton", "From Dakar to the pontoon")}</h2>
              <ol>{roads.map(({ name, time, text }) => <li key={time}><b>{time}</b><h3>{t(...name)}</h3><p>{t(...text)}</p></li>)}</ol>
            </section>

            <footer className="pon-foot">
              <p className="pon-big" aria-hidden="true"><span className="demo-blur">Le Lodge</span></p>
              <div><p>Mar Lodj, {t("delta du Saloum", "Saloum delta")}<br />{t("Sénégal", "Senegal")}</p><p>{t("Nous répondons sur WhatsApp", "We answer on WhatsApp")}<br />{t("de 8 h à 20 h", "from 8:00 to 20:00")}</p><button type="button" className="pon-cta" onClick={() => setBooking("dates")}>{t("Réserver", "Book")}</button></div>
            </footer>
          </main>
        )}
        {!booking && nights > 0 && scrolled && !choosing && (
          <button type="button" className="pon-float" onClick={() => setBooking("dates")}><span>{cabin.name}<small>{t(`${nights} nuits`, `${nights} nights`)}, {day(stay.from)}</small></span><b>{money(cabin.price * nights)}</b></button>
        )}
      </div>
    </div>
  );
}

export function Count({ label, value, max, onChange, t }) {
  return (
    <div className="pon-count"><small>{label}</small><span>
      <button type="button" aria-label={t("Un de moins", "One less")} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus aria-hidden="true" /></button><b>{value}</b>
      <button type="button" aria-label={t("Un de plus", "One more")} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus aria-hidden="true" /></button></span></div>
  );
}
