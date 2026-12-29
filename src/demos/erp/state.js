import { clients, orders, products } from "./data";

export const productOf = Object.fromEntries(products.map((product) => [product.id, product]));
export const clientOf = Object.fromEntries(clients.map((client) => [client.id, client]));
export const totalOf = (lines) => Object.entries(lines).reduce((sum, [id, quantity]) => sum + productOf[id].price * quantity, 0);
export const countOf = (lines) => Object.values(lines).reduce((sum, quantity) => sum + quantity, 0);
export const daysLeft = (product) => Math.floor(product.stock / product.perDay);

const paid = { wave: 0, orange: 0, cash: 85000 };
for (const { pay, lines } of orders) if (pay !== "credit") paid[pay] += totalOf(lines);

export const initial = () => ({
  view: "home",
  open: null, // { kind: "order" | "product" | "client" | "sale", id }
  products: products.map(({ id, stock }) => ({ id, stock, coming: 0 })),
  clients: clients.map(({ id, debt, late }) => ({ id, debt, late, reminded: false })),
  orders,
  till: paid,
  moves: [
    { at: 655, label: ["Carburant du camion 1", "Fuel, truck 1"], mode: "cash", amount: -25000 },
    { at: 540, label: ["Manutention du matin", "Morning porters"], mode: "cash", amount: -15000 },
  ],
  draft: { client: "astou", pay: "wave", lines: {} },
  note: null,
});

/* One place for the rules: a sale takes the goods out, brings the money in or adds to what the client owes. */
export function reducer(state, action) {
  const product = (id, change) => state.products.map((one) => (one.id === id ? { ...one, ...change(one) } : one));
  const client = (id, change) => state.clients.map((one) => (one.id === id ? { ...one, ...change(one) } : one));
  const draft = (change) => ({ ...state, draft: { ...state.draft, ...change } });
  switch (action.type) {
    case "reset": return initial();
    case "go": return { ...state, view: action.view, open: null, note: null };
    case "open": return { ...state, open: action.open, view: action.view ?? state.view, note: null };
    case "client": return draft({ client: action.id });
    case "pay": return draft({ pay: action.mode });
    case "line": {
      const left = state.products.find(({ id }) => id === action.id).stock;
      const lines = { ...state.draft.lines, [action.id]: Math.min(left, action.quantity) };
      if (lines[action.id] <= 0) delete lines[action.id];
      return draft({ lines });
    }
    case "sell": {
      const { client: buyer, pay, lines } = state.draft;
      const id = state.orders[0].id + 1;
      const total = totalOf(lines);
      return {
        ...state,
        view: "orders",
        open: { kind: "order", id },
        products: state.products.map((one) => (lines[one.id] ? { ...one, stock: one.stock - lines[one.id] } : one)),
        clients: pay === "credit" ? client(buyer, ({ debt }) => ({ debt: debt + total })) : state.clients,
        till: pay === "credit" ? state.till : { ...state.till, [pay]: state.till[pay] + total },
        orders: [{ id, client: buyer, at: action.at, stage: "new", pay, lines }, ...state.orders],
        draft: { client: buyer, pay: "wave", lines: {} },
        note: ["Commande enregistrée, le stock est à jour", "Order saved, stock is up to date"],
      };
    }
    case "advance": {
      const next = { new: "ready", ready: "road", road: "done" };
      return { ...state, orders: state.orders.map((order) => (order.id === action.id ? { ...order, stage: next[order.stage] ?? order.stage } : order)) };
    }
    case "restock": return { ...state, products: product(action.id, ({ coming }) => ({ coming: coming + action.quantity })), note: ["Commande envoyée au fournisseur", "Order sent to the supplier"] };
    case "receive": return { ...state, products: product(action.id, ({ stock, coming }) => ({ stock: stock + coming, coming: 0 })), note: ["Livraison rangée dans le stock", "Delivery put into stock"] };
    case "remind": return { ...state, clients: client(action.id, () => ({ reminded: true })) };
    case "collect": return {
      ...state,
      clients: client(action.id, ({ debt }) => ({ debt: debt - action.amount, late: debt === action.amount ? 0 : clientOf[action.id].late })),
      till: { ...state.till, [action.mode]: state.till[action.mode] + action.amount },
      moves: [{ at: action.at, label: [clientOf[action.id].name, clientOf[action.id].name], mode: action.mode, amount: action.amount }, ...state.moves],
      note: ["Paiement reçu", "Payment received"],
    };
    case "note": return { ...state, note: null };
    default: return state;
  }
}
