import { useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Lock, MessageCircle, Minus, Plus, Star, X } from "lucide-react";
import { CityMap, RouteLine } from "../map/CityMap";
import { makeRoute } from "../map/city";
import { money } from "../shared";
import { dishes, firstPicks, lineText, menuOf, shopOf, shops, subtotal, unitPrice, wallets } from "./data";

function Stepper({ value, min = 1, onChange, t }) {
  return (
    <span className="bb-stepper">
      <button type="button" aria-label={t("Un de moins", "One less")} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus aria-hidden="true" /></button>
      <b key={value}>{value}</b>
      <button type="button" aria-label={t("Un de plus", "One more")} onClick={() => onChange(value + 1)}><Plus aria-hidden="true" /></button>
    </span>
  );
}

export function Dish({ t, id, plus = [], basket, kitchen, add, setPanel }) {
  const dish = dishes[id];
  const [picks, setPicks] = useState([...firstPicks(id), ...plus]);
  const [qty, setQty] = useState(1);
  const entry = { key: `${id}-${[...picks].sort().join()}`, dish: id, qty, picks };
  const elsewhere = basket.length > 0 && !menuOf(kitchen).includes(id);
  const toggle = (group, option) => setPicks((list) => {
    if (group.one) return [...list.filter((one) => !group.options.some((other) => other.id === one)), option];
    return list.includes(option) ? list.filter((one) => one !== option) : [...list, option];
  });
  return (
    <div className={`bb-dish${dish.dark ? " dark" : ""}`} style={{ "--c": dish.color }}>
      <div className="bb-scroll">
        <div className="bb-photo">
          <img src={dish.photo} alt="" />
          <button type="button" className="bb-round" aria-label={t("Fermer", "Close")} onClick={() => setPanel(null)}><ChevronDown aria-hidden="true" /></button>
          <div className="bb-photo-text"><h2>{t(...dish.name)}</h2><p>{shopOf(id).name}</p></div>
        </div>
        <div className="bb-sheet">
          <p className="bb-lead">{t(...dish.text)}</p>
          {dish.options.map((group) => (
            <fieldset key={group.id}>
              <legend>{t(...group.name)}</legend>
              {group.options.map((option) => (
                <label key={option.id} className={group.one ? "one" : ""}>
                  <input type={group.one ? "radio" : "checkbox"} name={`${id}-${group.id}`} checked={picks.includes(option.id)} onChange={() => toggle(group, option.id)} />
                  <span>{t(...option.name)}</span>
                  <small>{option.price > 0 ? `+ ${money(option.price)}` : ""}</small>
                  <i><Check aria-hidden="true" /></i>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </div>
      <div className="bb-foot">
        {elsewhere && <p>{t(`Votre panier vient de ${kitchen.name}. Ce plat le remplacera.`, `Your basket is from ${kitchen.name}. This dish will replace it.`)}</p>}
        <Stepper value={qty} onChange={setQty} t={t} />
        <button type="button" className="bb-main-button" onClick={() => add(entry)}><span>{t("Ajouter", "Add")}</span><b key={unitPrice(entry) * qty}>{money(unitPrice(entry) * qty)}</b></button>
      </div>
    </div>
  );
}

export function Basket({ t, basket, setQty, kitchen, place, setPanel, openDish }) {
  const sum = subtotal(basket);
  const more = menuOf(kitchen).filter((id) => !basket.some(({ dish }) => dish === id)).reverse().slice(0, 3);
  return (
    <div className="bb-basket">
      <header><button type="button" className="bb-round plain bb-only-phone" aria-label={t("Fermer", "Close")} onClick={() => setPanel(null)}><X aria-hidden="true" /></button><div><h2>{t("Votre panier", "Your basket")}</h2><p>{kitchen.name}</p></div></header>
      <div className="bb-scroll">
        <ul className="bb-lines">
          {basket.map((line) => (
            <li key={line.key}>
              <button type="button" className="bb-line-photo" aria-label={t(...dishes[line.dish].name)} onClick={() => openDish(line.dish)}><img src={dishes[line.dish].photo} alt="" /></button>
              <div><b>{t(...dishes[line.dish].name)}</b><small>{lineText(line, t)}</small><span className="bb-line-foot"><em>{money(unitPrice(line) * line.qty)}</em><Stepper value={line.qty} min={0} onChange={(qty) => setQty(line.key, qty)} t={t} /></span></div>
            </li>
          ))}
        </ul>
        {more.length > 0 && (
          <section className="bb-more">
            <h3>{t("Avec ceci ?", "Anything else?")}</h3>
            <div>{more.map((id) => <button key={id} type="button" onClick={() => openDish(id)}><img src={dishes[id].photo} alt="" /><b>{t(...dishes[id].name)}</b><small>{money(dishes[id].price)}</small></button>)}</div>
          </section>
        )}
        <dl className="bb-sum">
          <div><dt>{t("Plats", "Dishes")}</dt><dd>{money(sum)}</dd></div>
          <div><dt>{t("Livraison", "Delivery")}, {place.text}</dt><dd>{money(kitchen.fee)}</dd></div>
        </dl>
      </div>
      <div className="bb-foot"><button type="button" className="bb-main-button" onClick={() => setPanel({ type: "pay" })}><span>{t("Commander", "Check out")}</span><b key={sum}>{money(sum + kitchen.fee)}</b></button></div>
    </div>
  );
}

export function Pay({ t, basket, kitchen, place, setPanel, pay }) {
  const [wallet, setWallet] = useState("wave");
  const [waiting, setWaiting] = useState(false);
  const total = subtotal(basket) + kitchen.fee;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(pay, 1900);
    return () => clearTimeout(timer);
  });
  return (
    <div className="bb-basket">
      <header><button type="button" className="bb-round plain" aria-label={t("Retour au panier", "Back to basket")} onClick={() => setPanel({ type: "basket" })}><ArrowLeft aria-hidden="true" /></button><div><h2>{t("Paiement", "Payment")}</h2><p>{t(...place.name)}, {place.text}</p></div></header>
      <div className="bb-scroll">
        <p className="bb-total">{money(total)}</p>
        <fieldset className="bb-wallets" disabled={waiting}>
          <legend>{t("Payer avec", "Pay with")}</legend>
          {wallets.map(({ id, name }) => (
            <label key={id} className="one">
              <span className={`bb-wallet ${id}`} aria-hidden="true">{{ wave: "W", orange: "OM", cash: "F" }[id]}</span>
              <input type="radio" name="wallet" checked={wallet === id} onChange={() => setWallet(id)} />
              <span>{t(...name)}</span><i><Check aria-hidden="true" /></i>
            </label>
          ))}
        </fieldset>
        <p className="bb-note"><Lock aria-hidden="true" />{wallet === "cash" ? t("Préparez l'appoint si possible.", "Have the exact change if you can.") : t("Vous validez le montant dans votre application de paiement. Ici, le paiement est simulé.", "You approve the amount in your payment app. Here, the payment is simulated.")}</p>
      </div>
      <div className="bb-foot">
        <button type="button" className={`bb-main-button${waiting ? " waiting" : ""}`} aria-live="polite" onClick={() => setWaiting(true)} disabled={waiting}>
          <span>{waiting ? t("Validation en cours", "Waiting for approval") : wallet === "cash" ? t("Commander", "Place order") : t("Payer", "Pay")}</span><b>{money(total)}</b>
        </button>
      </div>
    </div>
  );
}

const ride = makeRoute([[13, 4], [13, 5], [12, 5], [11, 5], [11, 6], [11, 7], [10, 7], [9, 7], [9, 8], [9, 9], [8, 9], [7, 9], [7, 10], [7, 11], [6, 11]]);
const kitchenShare = 0.3;

export function Tracking({ t, order, place, setPanel }) {
  const [stars, setStars] = useState(0);
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState("");
  const shop = shops.find(({ id }) => id === order.shop);
  const done = order.share >= 1;
  const cooking = order.share < kitchenShare;
  const share = Math.max(0, (order.share - kitchenShare) / (1 - kitchenShare));
  const moto = ride.along(share);
  const minutes = Math.max(1, Math.round((1 - order.share) * 27));
  const steps = [
    [t("Payée", "Paid"), true, false],
    [t("En cuisine", "Cooking"), true, cooking],
    [t("En route", "On the way"), !cooking, !cooking && !done],
    [t("Livrée", "Delivered"), done, false],
  ];
  return (
    <div className="bb-track">
      <div className="bb-map">
        <CityMap x={moto.x} y={moto.y} zoom={done ? 1.5 : 1.12} label={t("Plan du trajet", "Map of the ride")}>
          {[[10.5, 7, "Avenue de la Mer"], [8, 5.4, "Jardin de Ouakam"], [6, 9.2, "Rue OKM 214"], [12, 6.3, "Cité Avion"], [8.4, 11.6, "Cité Comico"]].map(([i, j, name]) => <text key={name} className="avenue" x={i * 92} y={j * 84 + 5}>{name}</text>)}
          <RouteLine route={ride} share={share} />
          <g transform={`translate(${ride.start.join(" ")})`}><circle r="15" className="bb-dot" /><text y="-26">{shop.name}</text></g>
          <g transform={`translate(${ride.end.join(" ")})`}><path className="bb-home" d="M0 0C-9-15-21-23-21-38a21 21 0 0 1 42 0C21-23 9-15 0 0Z" /><circle cy="-38" r="8" className="bb-home-eye" /></g>
          <g className="bb-moto" style={{ transform: `translate(${moto.x}px, ${moto.y}px)` }}><circle r="27" /><path className="bb-scooter" d="M-13 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M5 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M-4 6H3C4-1 7 0 8 2L4-11H0M-14 0C-12-5-3-5-3 0M-13-6H-5" /></g>
        </CityMap>
        <button type="button" className="bb-round" aria-label={t("Fermer", "Close")} onClick={() => setPanel(null)}><ChevronDown aria-hidden="true" /></button>
      </div>
      <div className="bb-track-sheet">
        {done ? (
          <div className="bb-done"><h2>{t("Bon appétit !", "Enjoy your meal!")}</h2><p>{t("Livrée à l'instant. Comment était-ce ?", "Just delivered. How was it?")}</p>
            <div className="bb-stars" role="group" aria-label={t("Votre note", "Your rating")}>{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" aria-label={`${value} / 5`} aria-pressed={stars === value} onClick={() => setStars(value)}><Star aria-hidden="true" fill={value <= stars ? "currentColor" : "none"} /></button>)}</div>
            {stars > 0 && <p role="status">{t("Merci, c'est transmis à la cuisine.", "Thank you, the kitchen has it.")}</p>}
          </div>
        ) : (
          <div className="bb-eta"><p>{cooking ? t(`${shop.name} prépare votre commande`, `${shop.name} is preparing your order`) : t("Moussa arrive dans", "Moussa arrives in")}</p><h2><b key={minutes}>{minutes}</b> min</h2></div>
        )}
        <ol className="bb-steps">{steps.map(([name, on, now]) => <li key={name} className={`${on ? "on" : ""}${now ? " now" : ""}`}>{name}</li>)}</ol>
        {!done && (
          <div className="bb-rider"><span aria-hidden="true">MD</span><div><b>Moussa Diallo</b><small>{t("Moto noire, DK 4821", "Black motorbike, DK 4821")}</small></div>
            <button type="button" className="bb-round plain" aria-expanded={writing} aria-label={t("Écrire à Moussa", "Message Moussa")} onClick={() => setWriting(!writing)}><MessageCircle aria-hidden="true" /></button></div>
        )}
        {!done && writing && (
          <div className="bb-chat">{sent ? <p role="status">{sent}</p> : [t("Je descends", "Coming down"), t("Laissez au gardien", "Leave it with the guard"), t("Portail bleu, 2e étage", "Blue gate, 2nd floor")].map((text) => <button key={text} type="button" onClick={() => setSent(text)}>{text}</button>)}</div>
        )}
        <ul className="bb-recap">{order.lines.map((line) => <li key={line.key}><img src={dishes[line.dish].photo} alt="" /><span>{line.qty} {t(...dishes[line.dish].name)}</span></li>)}<li><span>{place.text}</span><b>{money(order.total)}</b></li></ul>
      </div>
    </div>
  );
}
