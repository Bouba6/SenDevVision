import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, LayoutGrid, Rows3 } from "lucide-react";
import { LineChart, Spark } from "../charts";
import { CityMap, RouteLine } from "../map/CityMap";
import { makeRoute, node } from "../map/city";
import { count, dateText, hour, money } from "../shared";
import { earlier, lately, modes, products, stages, trend, trucks } from "./data";
import { Avatar, Level, Mode, Photos, Stage } from "./parts";
import { clientOf, countOf, daysLeft, productOf, totalOf } from "./state";

const inMillions = (value) => (value ? `${(value / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M` : "0");

function Head({ title, children }) {
  return <header className="erp-head"><h2>{title}</h2>{children}</header>;
}

export function HomeView({ state, dispatch, t, language }) {
  const [span, setSpan] = useState(30);
  const today = new Date();
  const sold = state.orders.reduce((sum, { lines }) => sum + totalOf(lines), 0);
  const values = [...lately.slice(1), sold].slice(-span);
  const before = earlier.slice(-span);
  const total = values.reduce((sum, value) => sum + value, 0);
  const change = Math.round((total / before.reduce((sum, value) => sum + value, 0) - 1) * 100);
  const labels = values.map((_, index) => dateText(new Date(today.getFullYear(), today.getMonth(), today.getDate() - span + 1 + index), { day: "numeric", month: "short" }, language));
  const low = state.products.filter(({ id, stock, coming }) => stock < productOf[id].min && !coming);
  const late = state.clients.filter((client) => client.late > 10 && !client.reminded).sort((a, b) => b.late - a.late);
  const best = [...products].sort((a, b) => b.perDay * b.price - a.perDay * a.price).slice(0, 5);
  const top = best[0].perDay * best[0].price;
  const cash = Object.values(state.till).reduce((sum, value) => sum + value, 0);
  const open = (kind, id, view) => dispatch({ type: "open", view, open: { kind, id } });
  return (
    <>
      <Head title={t("Bonjour Mariama", "Good morning Mariama")}><p>{dateText(today, { weekday: "long", day: "numeric", month: "long" }, language)}</p></Head>
      <div className="erp-home">
        <section className="erp-sales">
          <div className="erp-figure">
            <div><h3>{t("Ventes", "Sales")}</h3><p className="erp-big">{money(total)}</p><p><b className={change >= 0 ? "up" : "down"}>{change >= 0 ? "+" : ""}{change} %</b> {t(`par rapport aux ${span} jours d'avant`, `against the ${span} days before`)}</p></div>
            <div className="erp-switch" role="group" aria-label={t("Période", "Period")}>{[7, 14, 30].map((days) => <button key={days} type="button" aria-pressed={span === days} onClick={() => setSpan(days)}>{days} {t("jours", "days")}</button>)}</div>
          </div>
          <LineChart key={span} values={values} before={before} labels={labels} format={money} short={inMillions} label={t("Ventes par jour", "Sales by day")} height={232} />
          <p className="erp-legend"><span>{t("Ces jours-ci", "This period")}</span><span className="before">{t("Période d'avant", "Period before")}</span></p>
        </section>
        <section className="erp-todo">
          <h3>{t("À faire", "To do")}<em>{low.length + late.length}</em></h3>
          {low.map((one) => <button key={one.id} type="button" onClick={() => open("product", one.id, "stock")}><img src={productOf[one.id].photo} alt="" /><span><b>{t(...productOf[one.id].name)}</b>{t(`${one.stock} en stock, ${daysLeft({ ...productOf[one.id], ...one })} jours de vente`, `${one.stock} in stock, ${daysLeft({ ...productOf[one.id], ...one })} days of sales`)}</span><i>{t("Commander", "Order")}</i></button>)}
          {late.map((one) => <button key={one.id} type="button" onClick={() => open("client", one.id, "clients")}><Avatar id={one.id} /><span><b>{clientOf[one.id].name}</b>{t(`${money(one.debt)}, ${one.late} jours de retard`, `${money(one.debt)}, ${one.late} days late`)}</span><i>{t("Relancer", "Remind")}</i></button>)}
          {!low.length && !late.length && <p className="erp-calm">{t("Tout est à jour. Bonne journée.", "All up to date. Have a good day.")}</p>}
        </section>
        <section className="erp-best">
          <h3>{t("Ce qui se vend le mieux", "Best sellers")}</h3>
          <ul>{best.map(({ id, photo, name, perDay, price }) => <li key={id}><button type="button" onClick={() => open("product", id, "stock")}><img src={photo} alt="" /><span>{t(...name)}</span><b>{money(perDay * price)}<small>{t(" par jour", " a day")}</small></b><i><u style={{ width: `${((perDay * price) / top) * 100}%` }} /></i></button></li>)}</ul>
        </section>
        <section className="erp-cash">
          <h3>{t("En caisse aujourd'hui", "Cash in today")}</h3>
          <p className="erp-big small">{money(cash)}</p>
          <div className="erp-split" aria-hidden="true">{["orange", "wave", "cash"].map((mode) => <i key={mode} className={mode} style={{ flexGrow: state.till[mode] }} />)}</div>
          <ul>{["orange", "wave", "cash"].map((mode) => <li key={mode}><Mode mode={mode} t={t} /><b>{money(state.till[mode])}</b></li>)}</ul>
          <button type="button" className="erp-link" onClick={() => dispatch({ type: "go", view: "till" })}>{t("Ouvrir la caisse", "Open the till")}<ChevronRight aria-hidden="true" /></button>
        </section>
      </div>
    </>
  );
}

export function Orders({ state, dispatch, t }) {
  const [stage, setStage] = useState("all");
  const list = state.orders.filter((order) => stage === "all" || order.stage === stage);
  const selected = state.open?.kind === "order" ? state.open.id : null;
  return (
    <>
      <Head title={t("Commandes", "Orders")} />
      <div className="erp-tabs" role="group" aria-label={t("Étape", "Stage")}>
        {[["all", [t("Toutes", "All"), t("Toutes", "All")]], ...stages].map(([id, name]) => <button key={id} type="button" aria-pressed={stage === id} onClick={() => setStage(id)}>{t(...name)}<em>{id === "all" ? state.orders.length : state.orders.filter((order) => order.stage === id).length}</em></button>)}
      </div>
      <div className="erp-table orders" role="table" aria-label={t("Commandes du jour", "Today's orders")}>
        <div role="row" className="head"><span role="columnheader">{t("Commande", "Order")}</span><span role="columnheader">{t("Client", "Client")}</span><span role="columnheader">{t("Articles", "Items")}</span><span role="columnheader">{t("Paiement", "Payment")}</span><span role="columnheader">{t("Étape", "Stage")}</span><span role="columnheader" className="num">{t("Montant", "Amount")}</span></div>
        {list.map((order) => (
          <button key={order.id} type="button" role="row" aria-selected={selected === order.id} onClick={() => dispatch({ type: "open", open: { kind: "order", id: order.id } })}>
            <span role="cell" className="a"><b>{order.id}</b><small>{hour(order.at)}</small></span>
            <span role="cell" className="b"><Avatar id={order.client} /><b>{clientOf[order.client].name}</b></span>
            <span role="cell" className="c"><Photos lines={order.lines} /><small>{countOf(order.lines)}</small></span>
            <span role="cell" className="d"><Mode mode={order.pay} t={t} /></span>
            <span role="cell" className="e"><Stage stage={order.stage} t={t} /></span>
            <span role="cell" className="num f"><b>{money(totalOf(order.lines))}</b></span>
          </button>
        ))}
        {!list.length && <p className="erp-calm">{t("Aucune commande à cette étape.", "No order at this stage.")}</p>}
      </div>
    </>
  );
}

export function Stock({ state, dispatch, t }) {
  const [grid, setGrid] = useState(false);
  const [onlyLow, setOnlyLow] = useState(false);
  const rows = state.products.map((one) => ({ ...productOf[one.id], ...one })).filter(({ stock, min }) => !onlyLow || stock < min);
  const worth = state.products.reduce((sum, { id, stock }) => sum + stock * productOf[id].buy, 0);
  const show = (id) => dispatch({ type: "open", open: { kind: "product", id } });
  const selected = state.open?.kind === "product" ? state.open.id : null;
  const left = (product) => (product.coming ? t(`+ ${product.coming} en route`, `+ ${product.coming} coming`) : t(`${daysLeft(product)} jours`, `${daysLeft(product)} days`));
  return (
    <>
      <Head title={t("Stock", "Stock")}><p>{t("Valeur", "Worth")} {money(worth)}</p></Head>
      <div className="erp-tabs">
        <button type="button" aria-pressed={!onlyLow} onClick={() => setOnlyLow(false)}>{t("Tout", "All")}<em>{products.length}</em></button>
        <button type="button" aria-pressed={onlyLow} onClick={() => setOnlyLow(true)}>{t("À recommander", "Running low")}<em>{state.products.filter(({ id, stock }) => stock < productOf[id].min).length}</em></button>
        <span className="erp-switch"><button type="button" aria-pressed={!grid} aria-label={t("En liste", "As a list")} onClick={() => setGrid(false)}><Rows3 aria-hidden="true" /></button><button type="button" aria-pressed={grid} aria-label={t("En photos", "As pictures")} onClick={() => setGrid(true)}><LayoutGrid aria-hidden="true" /></button></span>
      </div>
      {grid ? (
        <div className="erp-grid">{rows.map((product) => <button key={product.id} type="button" onClick={() => show(product.id)}><img src={product.photo} alt="" /><b>{t(...product.name)}</b><span><strong>{product.stock}</strong>{left(product)}</span><Level stock={product.stock} coming={product.coming} product={product} /></button>)}</div>
      ) : (
        <div className="erp-table stock" role="table" aria-label="Stock">
          <div role="row" className="head"><span role="columnheader">{t("Produit", "Product")}</span><span role="columnheader">{t("En stock", "In stock")}</span><span role="columnheader">{t("Il en reste pour", "Lasts")}</span><span role="columnheader">{t("Ventes, 14 jours", "Sales, 14 days")}</span><span role="columnheader" className="num">{t("Prix", "Price")}</span><span role="columnheader" className="num">{t("Marge", "Margin")}</span></div>
          {rows.map((product) => (
            <button key={product.id} type="button" role="row" aria-selected={selected === product.id} onClick={() => show(product.id)}>
              <span role="cell" className="a"><img src={product.photo} alt="" /><span><b>{t(...product.name)}</b><small>{product.ref}</small></span></span>
              <span role="cell" className="b"><b>{product.stock}</b><Level stock={product.stock} coming={product.coming} product={product} /></span>
              <span role="cell" className="c">{product.stock < product.min && !product.coming ? <strong className="erp-warn">{left(product)}</strong> : left(product)}</span>
              <span role="cell" className="d"><Spark values={trend(product.id)} /></span>
              <span role="cell" className="num e"><b>{money(product.price)}</b></span>
              <span role="cell" className="num f">{Math.round((1 - product.buy / product.price) * 100)} %</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function People({ state, dispatch, t }) {
  const owed = state.clients.reduce((sum, { debt }) => sum + debt, 0);
  const rows = [...state.clients].sort((a, b) => b.debt - a.debt);
  const selected = state.open?.kind === "client" ? state.open.id : null;
  return (
    <>
      <Head title={t("Clients", "Clients")}><p>{t("On vous doit", "You are owed")} {money(owed)}</p></Head>
      <div className="erp-table clients" role="table" aria-label={t("Clients", "Clients")}>
        <div role="row" className="head"><span role="columnheader">{t("Client", "Client")}</span><span role="columnheader">{t("Quartier", "Area")}</span><span role="columnheader">{t("Crédit utilisé", "Credit used")}</span><span role="columnheader">{t("Retard", "Late")}</span><span role="columnheader" className="num">{t("Doit", "Owes")}</span></div>
        {rows.map(({ id, debt, late, reminded }) => {
          const client = clientOf[id];
          return (
            <button key={id} type="button" role="row" aria-selected={selected === id} onClick={() => dispatch({ type: "open", open: { kind: "client", id } })}>
              <span role="cell" className="a"><Avatar id={id} /><span><b>{client.name}</b><small>{client.phone}</small></span></span>
              <span role="cell" className="b">{client.area}</span>
              <span role="cell" className="c"><span className={`erp-level${debt / client.limit > 0.8 ? " low" : ""}`} aria-hidden="true"><i style={{ width: `${(debt / client.limit) * 100}%` }} /></span><small>{Math.round((debt / client.limit) * 100)} % {t("de", "of")} {money(client.limit)}</small></span>
              <span role="cell" className="d">{reminded ? t("Relancé", "Reminded") : late ? <strong className="erp-warn">{t(`${late} jours`, `${late} days`)}</strong> : "—"}</span>
              <span role="cell" className="num e"><b>{debt ? money(debt) : t("À jour", "Settled")}</b></span>
            </button>
          );
        })}
      </div>
    </>
  );
}

const rounds = trucks.map((truck) => ({ ...truck, route: makeRoute(truck.stops) }));
const places = { diop: [10, 7], astou: [12, 9], marche: [7, 12] };

export function Deliveries({ state, dispatch, t }) {
  const [clock, setClock] = useState(0);
  const [followed, setFollowed] = useState(null);
  useEffect(() => {
    const timer = setInterval(() => setClock((now) => now + 1), 500);
    return () => clearInterval(timer);
  }, []);
  const live = rounds.map((round) => {
    const share = Math.min(0.97, round.start + clock * 0.0045);
    return { ...round, share, place: round.route.along(share), left: Math.ceil((1 - share) * 38) };
  });
  const target = live.find(({ id }) => id === followed);
  const view = target ? { ...target.place, zoom: 1.35 } : { x: 960, y: 930, zoom: 0.68 };
  return (
    <div className="erp-road">
      <CityMap {...view} label={t("Plan des tournées", "Map of the rounds")}>
        {live.map(({ id, route, share, color }) => <g key={id} style={{ "--route": color, "--route-done": `${color}40` }}><RouteLine route={route} share={share} /></g>)}
        <g transform={`translate(${node(14, 12).join(" ")})`}><rect className="erp-depot" x="-19" y="-19" width="38" height="38" rx="9" /><text y="42">{t("Dépôt", "Warehouse")}</text></g>
        {Object.entries(places).map(([id, [i, j]]) => <g key={id} transform={`translate(${node(i, j).join(" ")})`}><circle className="erp-stop" r="11" /><text y="-20">{clientOf[id].name}</text></g>)}
        {live.map(({ id, place, color }) => <g key={id} className="erp-truck" style={{ transform: `translate(${place.x}px, ${place.y}px)`, "--route": color }}><circle r="25" /><path d="M-12-7H3V6H-12ZM3-2H9L12 2V6H3ZM-8 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0" /></g>)}
      </CityMap>
      <div className="erp-rounds">
        <h2>{t("Livraisons", "Deliveries")}</h2>
        {live.map((round) => (
          <article key={round.id} style={{ "--route": round.color }}>
            <button type="button" aria-pressed={followed === round.id} onClick={() => setFollowed(followed === round.id ? null : round.id)}>
              <span><b>{round.driver}</b><small>{round.plate}</small></span><strong>{round.left} min</strong>
              <i><u style={{ width: `${round.share * 100}%` }} /></i>
            </button>
            <ul>{round.orders.map((id) => state.orders.find((order) => order.id === id)).map((order) => <li key={order.id}><button type="button" onClick={() => dispatch({ type: "open", open: { kind: "order", id: order.id } })}><Photos lines={order.lines} max={3} /><span>{clientOf[order.client].name}</span><ArrowUpRight aria-hidden="true" /></button></li>)}</ul>
          </article>
        ))}
        <p>{t(`${state.orders.filter(({ stage }) => stage === "ready").length} commandes prêtes attendent le prochain camion.`, `${state.orders.filter(({ stage }) => stage === "ready").length} orders are ready for the next truck.`)}</p>
      </div>
    </div>
  );
}

export function Till({ state, t }) {
  const [counted, setCounted] = useState("");
  const gap = Number(counted.replace(/\D/g, "")) - (state.till.cash - 40000);
  const sales = state.orders.filter(({ pay }) => pay !== "credit").map(({ id, at, client, pay, lines }) => ({ key: id, at, label: [clientOf[client].name, clientOf[client].name], mode: pay, amount: totalOf(lines) }));
  const moves = [...state.moves.map((move, index) => ({ ...move, key: `m${index}` })), ...sales].sort((a, b) => b.at - a.at);
  const inTill = { ...state.till, cash: state.till.cash - 40000 };
  return (
    <>
      <Head title={t("Caisse", "Till")}><p>{t("Ouverte à 08:00 avec 85 000 F", "Opened at 08:00 with 85,000 F")}</p></Head>
      <div className="erp-accounts">{modes.slice(0, 3).map(([mode]) => <section key={mode} className={mode}><Mode mode={mode} t={t} /><p className="erp-big small">{money(inTill[mode])}</p></section>)}</div>
      <div className="erp-till">
        <section>
          <h3>{t("Mouvements", "Movements")}</h3>
          <ul className="erp-moves">{moves.map(({ key, at, label, mode, amount }) => <li key={key}><time>{hour(at)}</time><b>{t(...label)}</b><Mode mode={mode} t={t} /><strong className={amount < 0 ? "out" : ""}>{amount > 0 ? "+ " : "− "}{money(Math.abs(amount))}</strong></li>)}</ul>
        </section>
        <section className="erp-count">
          <h3>{t("Compter le tiroir", "Count the drawer")}</h3>
          <p>{t("Il doit y avoir", "There should be")} <b>{money(inTill.cash)}</b>.</p>
          <label>{t("Vous comptez", "You count")}<span><input inputMode="numeric" value={counted && count(Number(counted.replace(/\D/g, "")))} placeholder="0" onChange={(event) => setCounted(event.target.value)} />F</span></label>
          {counted && <p role="status" className={gap ? "gap" : "exact"}>{gap ? t(`${gap > 0 ? "En trop" : "Il manque"} ${money(Math.abs(gap))}`, `${gap > 0 ? "Over by" : "Short by"} ${money(Math.abs(gap))}`) : t("Le compte est bon.", "It balances.")}</p>}
          <button type="button" className="erp-ghost" onClick={() => setCounted(String(inTill.cash))}>{t("Mettre le bon montant", "Fill in the right amount")}</button>
        </section>
      </div>
    </>
  );
}
