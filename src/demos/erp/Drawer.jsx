import { useState } from "react";
import { ArrowLeft, Check, FileText, Minus, Plus, Printer, X } from "lucide-react";
import { LineChart } from "../charts";
import { count, dateText, hour, money } from "../shared";
import { clients, modes, products, stages } from "./data";
import { Avatar, Level, Mode } from "./parts";
import { clientOf, countOf, daysLeft, productOf, totalOf } from "./state";

const items = (lines, t) => { const number = countOf(lines); return `${number} ${number > 1 ? t("articles", "items") : t("article", "item")}`; };

/* What is open sits beside the list, never over it on a computer. */
export function Drawer(app) {
  const { state, dispatch, t } = app;
  const { kind } = state.open;
  const Content = { order: Order, product: Product, client: Client, sale: Sale }[kind];
  return (
    <aside className={`erp-drawer ${kind}`} aria-label={t("Détail", "Details")}>
      <button type="button" className="erp-close" aria-label={t("Fermer", "Close")} onClick={() => dispatch({ type: "open", open: null })}><X aria-hidden="true" /></button>
      <Content {...app} />
    </aside>
  );
}

function Quantity({ value, onChange, max = 999, t }) {
  return (
    <span className="erp-quantity">
      <button type="button" aria-label={t("Moins", "Less")} onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0}><Minus aria-hidden="true" /></button>
      <input inputMode="numeric" aria-label={t("Quantité", "Quantity")} value={value} onChange={(event) => onChange(Math.min(max, Number(event.target.value.replace(/\D/g, ""))))} />
      <button type="button" aria-label={t("Plus", "More")} onClick={() => onChange(value + 1)} disabled={value >= max}><Plus aria-hidden="true" /></button>
    </span>
  );
}

function Lines({ lines, t }) {
  return <ul className="erp-lines">{Object.entries(lines).map(([id, quantity]) => <li key={id}><img src={productOf[id].photo} alt="" /><span><b>{t(...productOf[id].name)}</b><small>{quantity} × {money(productOf[id].price)}</small></span><b>{money(quantity * productOf[id].price)}</b></li>)}</ul>;
}

function Order({ state, dispatch, t, language }) {
  const [paper, setPaper] = useState(false);
  const order = state.orders.find(({ id }) => id === state.open.id);
  const client = clientOf[order.client];
  const total = totalOf(order.lines);
  const at = stages.findIndex(([id]) => id === order.stage);
  const next = [t("Commande prête", "Mark as ready"), t("Charger dans le camion", "Load on the truck"), t("Confirmer la livraison", "Confirm delivery")][at];
  if (paper) {
    return (
      <div className="erp-body">
        <button type="button" className="erp-link back" onClick={() => setPaper(false)}><ArrowLeft aria-hidden="true" />{t("Commande", "Order")} {order.id}</button>
        <article className="erp-paper">
          <header><p><span className="demo-blur" aria-hidden="true">Produit</span><small>{t("Dépôt de Colobane, Dakar", "Colobane warehouse, Dakar")}</small></p><h2>{t("Facture", "Invoice")}<small>F-{order.id}</small></h2></header>
          <div><p><small>{t("Pour", "To")}</small>{client.name}<br />{client.area}</p><p><small>{t("Date", "Date")}</small>{dateText(new Date(), { day: "numeric", month: "long", year: "numeric" }, language)}</p></div>
          <table><tbody>{Object.entries(order.lines).map(([id, quantity]) => <tr key={id}><td>{quantity}</td><td>{t(...productOf[id].name)}</td><td>{money(quantity * productOf[id].price)}</td></tr>)}</tbody><tfoot><tr><td /><td>Total</td><td>{money(total)}</td></tr></tfoot></table>
          <p className={`erp-seal${order.pay === "credit" ? " due" : ""}`}>{order.pay === "credit" ? t("À payer", "Due") : t("Payée", "Paid")}</p>
        </article>
        <button type="button" className="erp-ghost" onClick={() => window.print()}><Printer aria-hidden="true" />{t("Imprimer", "Print")}</button>
      </div>
    );
  }
  return (
    <>
      <div className="erp-body">
        <h2>{t("Commande", "Order")} {order.id}</h2>
        <p className="erp-under">{t("Prise à", "Taken at")} {hour(order.at)}</p>
        <div className="erp-who"><Avatar id={client.id} /><span><b>{client.name}</b><small>{client.area}, {client.phone}</small></span></div>
        <ol className="erp-path">{stages.map(([id, name], index) => <li key={id} className={index < at ? "past" : index === at ? "now" : ""}><i>{index <= at && <Check aria-hidden="true" />}</i>{t(...name)}</li>)}</ol>
        <Lines lines={order.lines} t={t} />
        <dl className="erp-sum"><div><dt>{items(order.lines, t)}</dt><dd><Mode mode={order.pay} t={t} /></dd></div><div className="total"><dt>Total</dt><dd>{money(total)}</dd></div></dl>
      </div>
      <footer>
        <button type="button" className="erp-ghost" onClick={() => setPaper(true)}><FileText aria-hidden="true" />{t("Facture", "Invoice")}</button>
        {next ? <button type="button" className="erp-solid" onClick={() => dispatch({ type: "advance", id: order.id })}>{next}</button> : <p className="erp-ok"><Check aria-hidden="true" />{t("Livrée et terminée", "Delivered and closed")}</p>}
      </footer>
    </>
  );
}

function Product({ state, dispatch, t, language }) {
  const product = { ...productOf[state.open.id], ...state.products.find(({ id }) => id === state.open.id) };
  const [quantity, setQuantity] = useState(Math.ceil((product.room - product.stock) / 20) * 10);
  const today = new Date();
  /* The stock to come if sales go on like this. */
  const ahead = Array.from({ length: 15 }, (_, day) => Math.max(0, product.stock - day * product.perDay) + (day >= product.lead ? product.coming : 0));
  const labels = ahead.map((_, day) => dateText(new Date(today.getFullYear(), today.getMonth(), today.getDate() + day), { day: "numeric", month: "short" }, language));
  return (
    <>
      <div className="erp-body">
        <div className="erp-shot"><img src={product.photo} alt="" /><div><h2>{t(...product.name)}</h2><p className="erp-under">{product.ref}<br />{product.supplier}</p></div></div>
        <div className="erp-facts"><p><b>{product.stock}</b>{t("en stock", "in stock")}</p><p><b>{daysLeft(product)} {t("j", "d")}</b>{t("de vente", "of sales")}</p><p><b>{money(product.price - product.buy)}</b>{t("de marge", "margin")}</p></div>
        <Level stock={product.stock} coming={product.coming} product={product} />
        <h3>{t("Si les ventes continuent ainsi", "If sales go on like this")}</h3>
        <LineChart values={ahead} labels={labels} format={(value) => t(`${count(value)} restants`, `${count(value)} left`)} short={count} label={t("Stock à venir", "Stock to come")} height={150} />
      </div>
      <footer>
        {product.coming ? (
          <><p>{t(`${product.coming} arrivent dans ${product.lead} jours`, `${product.coming} arrive in ${product.lead} days`)}</p><button type="button" className="erp-solid" onClick={() => dispatch({ type: "receive", id: product.id })}>{t("Reçu, ranger", "Received, store")}</button></>
        ) : (
          <><Quantity value={quantity} onChange={setQuantity} t={t} /><button type="button" className="erp-solid" disabled={!quantity} onClick={() => dispatch({ type: "restock", id: product.id, quantity })}>{t("Commander", "Order")}<small>{money(quantity * product.buy)}</small></button></>
        )}
      </footer>
    </>
  );
}

function Client({ state, dispatch, t, at }) {
  const client = { ...clientOf[state.open.id], ...state.clients.find(({ id }) => id === state.open.id) };
  const [amount, setAmount] = useState(client.debt);
  const [mode, setMode] = useState("wave");
  const history = state.orders.filter((order) => order.client === client.id);
  return (
    <>
      <div className="erp-body">
        <div className="erp-who big"><Avatar id={client.id} /><span><h2>{client.name}</h2><small>{client.area}, {t("client depuis", "client since")} {client.since}</small></span></div>
        <div className="erp-facts"><p><b>{money(client.debt)}</b>{t("à payer", "to pay")}</p><p><b>{client.late || "0"} {t("j", "d")}</b>{t("de retard", "late")}</p><p><b>{money(client.limit - client.debt)}</b>{t("de crédit libre", "credit left")}</p></div>
        {client.debt > 0 && client.late > 0 && (
          <section className="erp-chat">
            <h3>{t("Rappel WhatsApp", "WhatsApp reminder")}</h3>
            <p>{t(`Bonjour, votre compte chez nous est à ${money(client.debt)} depuis ${client.late} jours. Vous pouvez payer par Wave ou passer au dépôt. Merci, Mariama.`, `Hello, your account with us has been at ${money(client.debt)} for ${client.late} days. You can pay with Wave or come by the warehouse. Thank you, Mariama.`)}</p>
            <button type="button" className="erp-ghost" disabled={client.reminded} onClick={() => dispatch({ type: "remind", id: client.id })}>{client.reminded ? <><Check aria-hidden="true" />{t("Envoyé à l'instant", "Sent just now")}</> : t("Envoyer le rappel", "Send the reminder")}</button>
          </section>
        )}
        <h3>{t("Commandes du jour", "Today's orders")}</h3>
        {history.length ? <ul className="erp-lines">{history.map((order) => <li key={order.id}><button type="button" onClick={() => dispatch({ type: "open", view: "orders", open: { kind: "order", id: order.id } })}><span><b>{order.id}</b><small>{hour(order.at)}, {items(order.lines, t)}</small></span><b>{money(totalOf(order.lines))}</b></button></li>)}</ul> : <p className="erp-calm">{t("Rien aujourd'hui.", "Nothing today.")}</p>}
      </div>
      <footer>
        {client.debt > 0 ? (
          <div className="erp-collect"><label><span>{t("Montant reçu", "Amount received")}</span><input inputMode="numeric" value={count(amount)} onChange={(event) => setAmount(Math.min(client.debt, Number(event.target.value.replace(/\D/g, ""))))} /></label><select aria-label={t("Mode de paiement", "Payment method")} value={mode} onChange={(event) => setMode(event.target.value)}>{modes.slice(0, 3).map(([id, name]) => <option key={id} value={id}>{t(...name)}</option>)}</select>
            <button type="button" className="erp-solid" disabled={!amount} onClick={() => { dispatch({ type: "collect", id: client.id, amount, mode, at }); setAmount(client.debt - amount); }}>{t("Encaisser", "Take payment")}</button></div>
        ) : <p className="erp-ok"><Check aria-hidden="true" />{t("Compte à jour", "Account settled")}</p>}
      </footer>
    </>
  );
}

function Sale({ state, dispatch, t, at }) {
  const { draft } = state;
  const total = totalOf(draft.lines);
  const buyer = { ...clientOf[draft.client], ...state.clients.find(({ id }) => id === draft.client) };
  const over = draft.pay === "credit" && buyer.debt + total > buyer.limit;
  return (
    <>
      <div className="erp-body">
        <h2>{t("Nouvelle commande", "New order")}</h2>
        <label className="erp-buyer"><Avatar id={draft.client} /><span>{t("Client", "Client")}</span><select value={draft.client} onChange={(event) => dispatch({ type: "client", id: event.target.value })}>{clients.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
        <div className="erp-shelf">
          {products.map(({ id, photo, name, price }) => {
            const { stock } = state.products.find((one) => one.id === id);
            const quantity = draft.lines[id] ?? 0;
            const set = (value) => dispatch({ type: "line", id, quantity: value });
            return (
              <div key={id} className={quantity ? "on" : ""}>
                <button type="button" onClick={() => set(quantity + 1)} disabled={quantity >= stock}><img src={photo} alt="" /><b>{t(...name)}</b><span>{money(price)}</span><small>{t(`reste ${stock - quantity}`, `${stock - quantity} left`)}</small></button>
                {quantity > 0 && <Quantity value={quantity} max={stock} onChange={set} t={t} />}
              </div>
            );
          })}
        </div>
      </div>
      <footer className="sale">
        <div className="erp-modes" role="group" aria-label={t("Paiement", "Payment")}>{modes.map(([id, name]) => <button key={id} type="button" aria-pressed={draft.pay === id} onClick={() => dispatch({ type: "pay", mode: id })}>{t(...name)}</button>)}</div>
        {over && <p className="erp-warn">{t(`Dépasse le crédit de ce client (${money(buyer.limit)}).`, `Over this client's credit (${money(buyer.limit)}).`)}</p>}
        <button type="button" className="erp-solid" disabled={!total || over} onClick={() => dispatch({ type: "sell", at })}><span>{t("Enregistrer", "Save")}{total > 0 && `, ${items(draft.lines, t)}`}</span><b key={total}>{money(total)}</b></button>
      </footer>
    </>
  );
}
