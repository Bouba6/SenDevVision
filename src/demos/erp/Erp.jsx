import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Boxes, Check, ChartNoAxesColumn, ClipboardList, Command, Plus, Search, Truck, Users, Wallet } from "lucide-react";
import "@fontsource-variable/geist";
import { useLanguage } from "@/lib/language";
import { useAutoplay } from "../shared";
import { clients, products } from "./data";
import { Drawer } from "./Drawer";
import { initial, productOf, reducer } from "./state";
import { Deliveries, HomeView, People, Orders, Stock, Till } from "./views";
import "./erp.css";

const plain = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const views = { home: HomeView, orders: Orders, stock: Stock, clients: People, road: Deliveries, till: Till };

export default function Erp({ auto = false }) {
  const { language, t } = useLanguage();
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const [finding, setFinding] = useState(false);
  const main = useRef(null);
  const app = { state, dispatch, t, language, at: 676 };
  const low = state.products.filter(({ id, stock, coming }) => stock < productOf[id].min && !coming).length;
  const nav = [
    ["home", ChartNoAxesColumn, t("Accueil", "Home")],
    ["orders", ClipboardList, t("Commandes", "Orders"), state.orders.filter(({ stage }) => stage === "new").length],
    ["stock", Boxes, t("Stock", "Stock"), low],
    ["clients", Users, t("Clients", "Clients")],
    ["road", Truck, t("Livraisons", "Deliveries"), state.orders.filter(({ stage }) => stage === "road").length],
    ["till", Wallet, t("Caisse", "Till")],
  ];
  const View = views[state.view];

  useEffect(() => {
    if (auto) return;
    const keys = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setFinding((open) => !open);
      }
      if (event.key === "Escape") dispatch({ type: "open", open: null });
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [auto]);
  useEffect(() => { main.current?.scrollTo({ top: 0 }); }, [state.view]);
  useEffect(() => {
    if (!state.note) return;
    const timer = setTimeout(() => dispatch({ type: "note" }), 3200);
    return () => clearTimeout(timer);
  }, [state.note]);

  useAutoplay([
    [3000, () => dispatch({ type: "open", open: { kind: "sale" } })],
    [900, () => dispatch({ type: "line", id: "riz", quantity: 8 })],
    [700, () => dispatch({ type: "line", id: "huile", quantity: 3 })],
    [700, () => dispatch({ type: "line", id: "tomate", quantity: 5 })],
    [1500, () => dispatch({ type: "sell", at: 677 })],
    [2800, () => dispatch({ type: "go", view: "stock" })],
    [1500, () => dispatch({ type: "open", open: { kind: "product", id: "sucre" } })],
    [3000, () => dispatch({ type: "go", view: "road" })],
    [4500, () => dispatch({ type: "reset" })],
  ], auto);

  return (
    <div className="erp">
      <div className={`erp-app at-${state.view}`}>
        <aside className="erp-side">
          <p className="erp-brand"><i className="demo-blur" aria-hidden="true"><b /><b /><b /></i><span><span className="demo-blur" aria-hidden="true">Produit</span><small>{t("Dépôt de Colobane", "Colobane warehouse")}</small></span></p>
          <button type="button" className="erp-find" onClick={() => setFinding(true)}><Search aria-hidden="true" /><span>{t("Chercher", "Search")}</span><kbd><Command aria-hidden="true" />K</kbd></button>
          <nav aria-label={t("Écrans", "Screens")}>
            {nav.map(([id, Icon, label, count]) => (
              <button key={id} type="button" aria-current={state.view === id ? "page" : undefined} onClick={() => dispatch({ type: "go", view: id })}>
                <Icon aria-hidden="true" /><span>{label}</span>{Boolean(count) && <em>{count}</em>}
              </button>
            ))}
          </nav>
          <p className="erp-user"><span aria-hidden="true">MS</span><b>Mariama Sané<small>{t("Gérante", "Manager")}</small></b></p>
        </aside>
        <main className="erp-main" ref={main}>
          <View key={state.view} {...app} />
        </main>
        <button type="button" className="erp-new" onClick={() => dispatch({ type: "open", open: { kind: "sale" } })}><Plus aria-hidden="true" /><span>{t("Nouvelle commande", "New order")}</span></button>
        {state.open && <Drawer key={`${state.open.kind}-${state.open.id}`} {...app} />}
        {finding && <Finder {...app} nav={nav} close={() => setFinding(false)} />}
        <p className="erp-note" role="status">{state.note && <span><Check aria-hidden="true" />{t(...state.note)}</span>}</p>
      </div>
    </div>
  );
}

/* Everything, from the keyboard: screens, goods, clients, orders. */
function Finder({ t, state, dispatch, nav, close }) {
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const field = useRef(null);
  useEffect(() => field.current.focus(), []);
  const all = useMemo(() => [
    { name: t("Nouvelle commande", "New order"), kind: t("Action", "Action"), run: { type: "open", open: { kind: "sale" } } },
    ...nav.map(([id, , label]) => ({ name: label, kind: t("Écran", "Screen"), run: { type: "go", view: id } })),
    ...products.map(({ id, name, ref, photo }) => ({ name: t(...name), more: ref, photo, kind: t("Produit", "Product"), run: { type: "open", view: "stock", open: { kind: "product", id } } })),
    ...clients.map(({ id, name, area }) => ({ name, more: area, kind: t("Client", "Client"), run: { type: "open", view: "clients", open: { kind: "client", id } } })),
    ...state.orders.map(({ id, client }) => ({ name: `${t("Commande", "Order")} ${id}`, more: clients.find((one) => one.id === client).name, kind: t("Commande", "Order"), run: { type: "open", view: "orders", open: { kind: "order", id } } })),
  ], [t, nav, state.orders]);
  const found = all.filter(({ name, more = "" }) => plain(`${name} ${more}`).includes(plain(query.trim()))).slice(0, 8);
  const run = (item) => {
    dispatch(item.run);
    close();
  };
  const keys = (event) => {
    if (event.key === "Escape") { event.stopPropagation(); close(); }
    if (event.key === "Enter" && found[at]) run(found[at]);
    const way = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (way) {
      event.preventDefault();
      setAt((at + way + found.length) % found.length);
    }
  };
  return (
    <div className="erp-finder" onKeyDown={keys}>
      <button type="button" className="erp-veil" tabIndex="-1" aria-label={t("Fermer", "Close")} onClick={close} />
      <div role="dialog" aria-label={t("Chercher", "Search")}>
        <label><Search aria-hidden="true" /><input ref={field} value={query} aria-label={t("Chercher", "Search")} placeholder={t("Un produit, un client, une commande", "A product, a client, an order")} onChange={(event) => { setQuery(event.target.value); setAt(0); }} /></label>
        <ul>
          {found.map((item, index) => (
            <li key={item.name + item.kind}><button type="button" className={index === at ? "on" : ""} onPointerMove={() => setAt(index)} onClick={() => run(item)}>{item.photo && <img src={item.photo} alt="" />}<span>{item.name}<small>{item.more}</small></span><em>{item.kind}</em></button></li>
          ))}
          {!found.length && <li className="none">{t("Rien à ce nom.", "Nothing by that name.")}</li>}
        </ul>
      </div>
    </div>
  );
}
