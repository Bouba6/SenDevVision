import { useState } from "react";
import { ArrowLeft, Bookmark, Clock, Plus, Search, Star, X } from "lucide-react";
import { money } from "../shared";
import { dishes, menuOf, shopOf, shops, tags } from "./data";

const heroes = ["thieb", "yassa", "gambas", "dibi", "burger"];

function Facts({ shop, t }) {
  return (
    <p className="bb-facts">
      <span><Star aria-hidden="true" />{shop.rate.toLocaleString(t("fr-FR", "en-GB"))}</span>
      <span>{shop.time.join("–")} min</span>
      <span>{t("Livraison", "Delivery")} {money(shop.fee)}</span>
    </p>
  );
}

function ShopCard({ shop, t, setShop }) {
  const list = menuOf(shop).slice(0, 3);
  return (
    <button type="button" className="bb-shop" onClick={() => setShop(shop.id)}>
      <span className="bb-strip">{list.map((id) => <img key={id} src={dishes[id].photo} alt="" loading="lazy" />)}</span>
      <b>{shop.name}</b>
      <small>{t(...shop.kind)}, {shop.area}</small>
      <Facts shop={shop} t={t} />
    </button>
  );
}

export function DishCard({ id, t, openDish, saved, toggleSaved }) {
  const dish = dishes[id];
  const kept = saved.includes(id);
  return (
    <article className={`bb-card${dish.dark ? " dark" : ""}`} style={{ "--c": dish.color }}>
      <button type="button" className="bb-card-open" onClick={() => openDish(id)}>
        <img src={dish.photo} alt="" loading="lazy" />
        <b>{t(...dish.name)}</b>
        <small>{shopOf(id).name}</small>
        <span>{money(dish.price)}</span>
      </button>
      <button type="button" className="bb-keep" aria-pressed={kept} aria-label={t(`Garder ${dish.name[0]} en favori`, `Save ${dish.name[1]}`)} onClick={() => toggleSaved(id)}>
        <Bookmark aria-hidden="true" fill={kept ? "currentColor" : "none"} />
      </button>
    </article>
  );
}

export function Home(app) {
  const { t, openDish, go, order } = app;
  const [tag, setTag] = useState(null);
  const list = tag ? shops.filter((shop) => shop.tag === tag) : shops;
  return (
    <>
      {order && order.share < 1 && (
        <button type="button" className="bb-live" onClick={() => app.setPanel({ type: "track" })}>
          <i style={{ width: `${8 + order.share * 92}%` }} />
          <span>{order.share < 0.3 ? t("Votre commande est en cuisine", "Your order is in the kitchen") : t("Moussa est en route", "Moussa is on the way")}</span><b>{t("Suivre", "Track")}</b>
        </button>
      )}
      <button type="button" className="bb-search-door" onClick={() => go("search")}><Search aria-hidden="true" />{t("Un plat, une cuisine", "A dish, a kitchen")}</button>
      <section className="bb-hero" aria-label={t("À manger maintenant", "Eat now")} tabIndex="0">
        {heroes.map((id) => {
          const dish = dishes[id];
          return (
            <button key={id} type="button" className={dish.dark ? "dark" : ""} style={{ "--c": dish.color }} onClick={() => openDish(id)}>
              <img src={dish.photo} alt="" />
              <span className="bb-hero-name">{t(...dish.name)}</span>
              <span className="bb-hero-foot"><span>{shopOf(id).name}<br />{shopOf(id).time.join("–")} min</span><b>{money(dish.price)}</b></span>
            </button>
          );
        })}
      </section>
      <div className="bb-tags" role="group" aria-label={t("Envie de", "In the mood for")}>
        {tags.map(({ id, name, dish }) => (
          <button key={id} type="button" aria-pressed={tag === id} onClick={() => setTag(tag === id ? null : id)}>
            <img src={dishes[dish].photo} alt="" />{t(...name)}
          </button>
        ))}
      </div>
      <section className="bb-section">
        <h2>{t("Ouvert autour de vous", "Open around you")}</h2>
        <div className="bb-shops">{list.map((shop) => <ShopCard key={shop.id} {...app} shop={shop} />)}</div>
      </section>
      <section className="bb-section">
        <h2>{t("Moins de 3 000 F", "Under 3,000 F")}</h2>
        <div className="bb-cards">{["mafe", "fataya", "salade", "thiakry"].map((id) => <DishCard key={id} id={id} {...app} />)}</div>
      </section>
    </>
  );
}

export function Shop(app) {
  const { t, shop: id, setShop, openDish } = app;
  const shop = shops.find((one) => one.id === id);
  const cover = dishes[shop.menu[0].dishes[0]];
  return (
    <div className="bb-place-page">
      <div className={`bb-cover${cover.dark ? " dark" : ""}`} style={{ "--c": cover.color }}>
        <img src={cover.photo} alt="" />
        <button type="button" className="bb-round" aria-label={t("Retour", "Back")} onClick={() => setShop(null)}><ArrowLeft aria-hidden="true" /></button>
        <div><h1>{shop.name}</h1><p>{t(...shop.kind)}, {shop.area}</p></div>
      </div>
      <div className="bb-shop-facts"><Facts shop={shop} t={t} /><p><Clock aria-hidden="true" />{t("Ouvert jusqu'à 23:00", "Open until 23:00")}</p></div>
      {shop.menu.map(({ name, dishes: list }) => (
        <section key={name[0]} className="bb-section">
          <h2>{t(...name)}</h2>
          <ul className="bb-menu">
            {list.map((key) => {
              const dish = dishes[key];
              return (
                <li key={key}>
                  <button type="button" onClick={() => openDish(key)}>
                    <span><b>{t(...dish.name)}</b><small>{t(...dish.short)}</small><em>{money(dish.price)}</em></span>
                    <span className="bb-thumb"><img src={dish.photo} alt="" loading="lazy" /><i><Plus aria-hidden="true" /></i></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

const plain = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function SearchScreen(app) {
  const { t } = app;
  const [query, setQuery] = useState("");
  const words = plain(query).trim();
  const found = Object.keys(dishes).filter((id) => {
    const { name, short } = dishes[id];
    return plain(`${t(...name)} ${t(...short)} ${shopOf(id).name}`).includes(words);
  });
  const kitchens = shops.filter((shop) => words && plain(`${shop.name} ${t(...shop.kind)} ${shop.area}`).includes(words));
  return (
    <section className="bb-section bb-find">
      <h1>{t("Chercher", "Search")}</h1>
      <label className="bb-field">
        <Search aria-hidden="true" />
        <span className="bb-hide">{t("Un plat, une cuisine", "A dish, a kitchen")}</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Gambas, mangue, Ngor…", "Prawns, mango, Ngor…")} />
        {query && <button type="button" aria-label={t("Effacer", "Clear")} onClick={() => setQuery("")}><X aria-hidden="true" /></button>}
      </label>
      {kitchens.length > 0 && <div className="bb-shops">{kitchens.map((shop) => <ShopCard key={shop.id} {...app} shop={shop} />)}</div>}
      {found.length > 0 ? <div className="bb-cards">{found.map((id) => <DishCard key={id} id={id} {...app} />)}</div>
        : kitchens.length === 0 && <p className="bb-empty">{t(`Aucun plat avec « ${query} » ce soir. Essayez un ingrédient.`, `Nothing with “${query}” tonight. Try an ingredient.`)}</p>}
    </section>
  );
}

const history = [
  { id: 1041, shop: "Chez Fatou Bâ", day: ["Vendredi", "Friday"], lines: [["thieb", 2], ["bissap", 2]], total: 8100 },
  { id: 1036, shop: "Kër Burger", day: ["Lundi 21 décembre", "Monday 21 December"], lines: [["burger", 1], ["fataya", 1]], total: 5500 },
];
export function Orders({ t, order, setPanel, openDish }) {
  return (
    <section className="bb-section">
      <h1>{t("Commandes", "Orders")}</h1>
      <ul className="bb-orders">
        {order && (
          <li className="now">
            <span className="bb-stack big">{order.lines.slice(0, 3).map(({ key, dish }) => <img key={key} src={dishes[dish].photo} alt="" />)}</span>
            <div><b>{shops.find(({ id }) => id === order.shop).name}</b><p>{order.share < 1 ? t("En cours", "In progress") : t("Livrée à l'instant", "Just delivered")}, {money(order.total)}</p></div>
            <button type="button" className="bb-small solid" onClick={() => setPanel({ type: "track" })}>{t("Suivre", "Track")}</button>
          </li>
        )}
        {history.map(({ id, shop, day, lines, total }) => (
          <li key={id}>
            <span className="bb-stack big">{lines.map(([dish]) => <img key={dish} src={dishes[dish].photo} alt="" />)}</span>
            <div><b>{shop}</b><p>{t(...day)}, {money(total)}</p><p>{lines.map(([dish, qty]) => `${qty} ${t(...dishes[dish].name)}`).join(", ")}</p></div>
            <button type="button" className="bb-small" onClick={() => openDish(lines[0][0])}>{t("Reprendre", "Again")}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Saved(app) {
  const { t, saved } = app;
  return (
    <section className="bb-section">
      <h1>{t("Favoris", "Saved")}</h1>
      {saved.length ? <div className="bb-cards">{saved.map((id) => <DishCard key={id} id={id} {...app} />)}</div>
        : <p className="bb-empty">{t("Touchez le marque-page d'un plat pour le retrouver ici.", "Tap the bookmark on a dish to find it here.")}</p>}
    </section>
  );
}
