import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark, Compass, MapPin, ReceiptText, Search, ShoppingBag } from "lucide-react";
import "@fontsource-variable/figtree";
import "@fontsource-variable/ojuju";
import { useLanguage } from "@/lib/language";
import { money, useAutoplay, useStored } from "../shared";
import { dishes, firstPicks, places, shopOf, shops, subtotal } from "./data";
import { Basket, Dish, Pay, Tracking } from "./panels";
import { Home, Orders, Saved, SearchScreen, Shop } from "./screens";
import qr from "./qr.svg";
import "./mobile.css";

const line = (dish, qty = 1, plus = []) => ({ key: `${dish}-${plus.join()}`, dish, qty, picks: [...firstPicks(dish), ...plus] });
export default function Mobile({ auto = false, start = {} }) {
  const { t } = useLanguage();
  const live = auto === false && !start.screen;
  const [tab, setTab] = useState(start.tab ?? "home");
  const [shop, setShop] = useState(start.shop ?? null);
  const [panel, setPanel] = useState(start.screen ? { type: start.screen, dish: start.dish } : null);
  const [basket, setBasket] = useStored("livraison-basket", start.basket?.map((id) => line(id)) ?? [], live);
  const [saved, setSaved] = useStored("livraison-saved", ["mafe", "gambas"], live);
  const [place, setPlace] = useState("maison");
  const [order, setOrder] = useState(start.share ? { id: 1042, shop: "fatou", lines: [line("thieb")], total: 3700, share: start.share } : null);
  const main = useRef(null);
  const count = basket.reduce((sum, { qty }) => sum + qty, 0);

  /* The order moves on: kitchen, then the ride. About half a minute, in place of half an hour. */
  const riding = Boolean(order) && order.share < 1 && !start.share;
  useEffect(() => {
    if (!riding) return;
    const timer = setInterval(() => setOrder((now) => now && { ...now, share: Math.min(1, now.share + 0.0165) }), 500);
    return () => clearInterval(timer);
  }, [riding]);

  const go = (next, nextShop = null) => {
    setTab(next);
    setShop(nextShop);
    setPanel(null);
    main.current?.scrollTo({ top: 0 });
  };
  const openDish = useCallback((dish) => setPanel({ type: "dish", dish }), []);
  const add = (entry) => {
    const from = shopOf(entry.dish).id;
    const home = basket.length ? basketShop : from;
    setBasket((lines) => {
      const base = shops.find(({ id }) => id === home).menu.some(({ dishes: list }) => list.includes(entry.dish)) ? lines : [];
      const same = base.find(({ key }) => key === entry.key);
      return same ? base.map((one) => (one === same ? { ...one, qty: one.qty + entry.qty } : one)) : [...base, entry];
    });
    setPanel(null);
  };
  /* A basket belongs to one kitchen: the first that cooks everything in it, the open one first. */
  const cooksAll = (kitchen) => basket.every(({ dish }) => kitchen.menu.some(({ dishes: list }) => list.includes(dish)));
  const basketShop = (shops.find((one) => one.id === shop && cooksAll(one)) ?? shops.find(cooksAll) ?? shops[0]).id;
  const setQty = (key, qty) => setBasket((lines) => (qty ? lines.map((one) => (one.key === key ? { ...one, qty } : one)) : lines.filter((one) => one.key !== key)));
  const kitchen = shops.find(({ id }) => id === basketShop);
  const pay = () => {
    setOrder({ id: 1042, shop: basketShop, lines: basket, total: subtotal(basket) + kitchen.fee, share: 0 });
    setBasket([]);
    setPanel({ type: "track" });
  };
  const toggleSaved = (dish) => setSaved((list) => (list.includes(dish) ? list.filter((id) => id !== dish) : [dish, ...list]));

  useAutoplay([
    [2600, () => main.current?.querySelector(".bb-hero")?.scrollTo({ left: 330, behavior: "smooth" })],
    [1900, () => openDish("yassa")],
    [2600, () => add(line("yassa", 2, ["alloco"]))],
    [1700, () => setPanel({ type: "basket" })],
    [2400, () => setPanel({ type: "pay" })],
    [2600, () => { pay(); setOrder((now) => ({ ...now, share: 0.3 })); }],
    [9000, () => { setOrder(null); setBasket([]); go("home"); main.current?.querySelector(".bb-hero")?.scrollTo({ left: 0 }); }],
  ], auto);

  const rest = { type: order ? "track" : "basket", rest: true };
  const shown = panel ?? rest;
  const app = { t, shop, setShop: (id) => go(tab, id), openDish, saved, toggleSaved, basket, setQty, kitchen, place: places.find(({ id }) => id === place), setPlace, order, go, setPanel, add, pay };
  const tabs = [
    ["home", Compass, t("Découvrir", "Discover")],
    ["search", Search, t("Chercher", "Search")],
    ["orders", ReceiptText, t("Commandes", "Orders")],
    ["saved", Bookmark, t("Favoris", "Saved")],
  ];
  const Screen = shop ? Shop : { home: Home, search: SearchScreen, orders: Orders, saved: Saved }[tab];

  return (
    <div className="bb">
      <div className="bb-app">
        <header className="bb-top">
          <button type="button" className="bb-logo" aria-label={t("Accueil", "Home")} onClick={() => go("home")}><span className="demo-blur" aria-hidden="true">produit</span></button>
          <label className="bb-place">
            <MapPin aria-hidden="true" />
            <span className="bb-hide">{t("Adresse de livraison", "Delivery address")}</span>
            <select value={place} onChange={(event) => setPlace(event.target.value)}>
              {places.map(({ id, name, text }) => <option key={id} value={id}>{t(...name)}, {text}</option>)}
            </select>
          </label>
          <nav className="bb-tabs" aria-label={t("Écrans", "Screens")}>
            {tabs.map(([id, Icon, label]) => (
              <button key={id} type="button" aria-current={tab === id && !shop ? "page" : undefined} onClick={() => go(id)}>
                <span className="bb-icon"><Icon aria-hidden="true" />{id === "orders" && order && order.share < 1 && <i />}</span>{label}
              </button>
            ))}
          </nav>
        </header>
        <div className="bb-main" ref={main} key={`${tab}-${shop}`}>
          <Screen {...app} />
        </div>
        {count > 0 && !panel && (
          <button type="button" className="bb-bar" onClick={() => setPanel({ type: "basket" })}>
            <span className="bb-stack">{basket.slice(-3).map(({ key, dish }) => <img key={key} src={dishes[dish].photo} alt="" />)}</span>
            <span>{t("Voir le panier", "View basket")}</span>
            <b>{money(subtotal(basket))}</b>
          </button>
        )}
        <aside className={`bb-panel${shown.rest ? " rest" : ""}`} key={shown.type + (shown.dish ?? "")}>
          {shown.type === "dish" && <Dish {...app} id={shown.dish} plus={start.plus} />}
          {shown.type === "basket" && (basket.length ? <Basket {...app} /> : (
            <div className="bb-none"><ShoppingBag aria-hidden="true" /><h2>{t("Votre panier est vide", "Your basket is empty")}</h2><p>{t("Choisissez un plat, il s'ajoutera ici.", "Pick a dish and it will show here.")}</p><img src={qr} alt={t("Code à scanner", "Code to scan")} width="112" height="112" /><p>{t("Ou scannez pour l'ouvrir sur votre téléphone.", "Or scan to open it on your phone.")}</p></div>
          ))}
          {shown.type === "pay" && <Pay {...app} />}
          {shown.type === "track" && order && <Tracking {...app} />}
        </aside>
      </div>
    </div>
  );
}
