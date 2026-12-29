import farine from "./img/farine.webp";
import huile from "./img/huile.webp";
import lait from "./img/lait.webp";
import oignon from "./img/oignon.webp";
import riz from "./img/riz.webp";
import savon from "./img/savon.webp";
import sucre from "./img/sucre.webp";
import the from "./img/the.webp";
import tomate from "./img/tomate.webp";

/* Texts are pairs, [French, English]. `perDay`: units sold a day. `min`: order again under this level. */
export const products = [
  { id: "riz", photo: riz, name: ["Riz parfumé 25 kg", "Fragrant rice 25 kg"], ref: "RIZ-25", buy: 12600, price: 14500, stock: 186, room: 300, min: 80, perDay: 14, supplier: "Moulins du Port", lead: 2 },
  { id: "huile", photo: huile, name: ["Huile 20 L", "Cooking oil 20 L"], ref: "HUI-20", buy: 21400, price: 24000, stock: 64, room: 120, min: 40, perDay: 6, supplier: "Huilerie Baobab", lead: 3 },
  { id: "sucre", photo: sucre, name: ["Sucre 50 kg", "Sugar 50 kg"], ref: "SUC-50", buy: 27800, price: 31000, stock: 23, room: 140, min: 45, perDay: 8, supplier: "Sucrière du Fleuve", lead: 2 },
  { id: "lait", photo: lait, name: ["Lait en poudre 25 kg", "Milk powder 25 kg"], ref: "LAI-25", buy: 58000, price: 64500, stock: 31, room: 60, min: 15, perDay: 3, supplier: "Laiterie Teranga", lead: 5 },
  { id: "tomate", photo: tomate, name: ["Concentré de tomate, 12 boîtes", "Tomato paste, 12 cans"], ref: "TOM-12", buy: 8900, price: 10500, stock: 142, room: 200, min: 60, perDay: 11, supplier: "Conserverie Niayes", lead: 2 },
  { id: "farine", photo: farine, name: ["Farine 50 kg", "Flour 50 kg"], ref: "FAR-50", buy: 17900, price: 20500, stock: 58, room: 110, min: 50, perDay: 7, supplier: "Moulins du Port", lead: 2 },
  { id: "oignon", photo: oignon, name: ["Oignons 25 kg", "Onions 25 kg"], ref: "OIG-25", buy: 7200, price: 9000, stock: 96, room: 150, min: 40, perDay: 12, supplier: "GIE Potou", lead: 1 },
  { id: "savon", photo: savon, name: ["Savon de ménage, 48 pains", "Laundry soap, 48 bars"], ref: "SAV-48", buy: 9800, price: 11800, stock: 77, room: 120, min: 30, perDay: 4, supplier: "Savonnerie Rufisque", lead: 3 },
  { id: "the", photo: the, name: ["Thé vert, 40 boîtes", "Green tea, 40 boxes"], ref: "THE-40", buy: 15400, price: 18500, stock: 44, room: 80, min: 20, perDay: 3, supplier: "Comptoir Sahel", lead: 6 },
];

export const clients = [
  { id: "astou", name: "Boutique Astou Ndiaye", area: "Médina", phone: "77 512 08 44", debt: 0, late: 0, limit: 600000, since: 2021, tone: "#e5b8a0" },
  { id: "rond", name: "Supérette du Rond-point", area: "Colobane", phone: "78 220 61 90", debt: 486000, late: 34, limit: 500000, since: 2020, tone: "#a9c9d8" },
  { id: "fatim", name: "Restaurant Chez Fatim", area: "Point E", phone: "76 404 17 23", debt: 62000, late: 0, limit: 300000, since: 2023, tone: "#e9cf7f" },
  { id: "diop", name: "Épicerie Diop et fils", area: "Grand Dakar", phone: "77 633 52 10", debt: 245000, late: 18, limit: 400000, since: 2019, tone: "#b7cfa4" },
  { id: "ecole", name: "Cantine de l'école Yoff 2", area: "Yoff", phone: "33 820 14 76", debt: 0, late: 0, limit: 800000, since: 2022, tone: "#c9b8dc" },
  { id: "khady", name: "Alimentation Khady", area: "Parcelles", phone: "70 118 93 05", debt: 118000, late: 0, limit: 350000, since: 2024, tone: "#e3aebd" },
  { id: "marche", name: "Demi-gros Marché Castors", area: "Castors", phone: "77 940 28 61", debt: 310000, late: 6, limit: 1200000, since: 2018, tone: "#c6c2b2" },
];

export const stages = [["new", ["À préparer", "To prepare"]], ["ready", ["Prête", "Ready"]], ["road", ["En livraison", "On the road"]], ["done", ["Livrée", "Delivered"]]];
export const modes = [["wave", ["Wave", "Wave"]], ["orange", ["Orange Money", "Orange Money"]], ["cash", ["Espèces", "Cash"]], ["credit", ["À crédit", "On credit"]]];

/* Today's orders, the latest first. `at`: minutes since midnight. */
export const orders = [
  { id: 2318, client: "marche", at: 662, stage: "new", pay: "credit", lines: { riz: 12, huile: 4, tomate: 10 } },
  { id: 2317, client: "astou", at: 649, stage: "new", pay: "wave", lines: { riz: 6, savon: 3, the: 2 } },
  { id: 2316, client: "khady", at: 638, stage: "new", pay: "cash", lines: { sucre: 2, farine: 3 } },
  { id: 2315, client: "ecole", at: 611, stage: "ready", pay: "orange", lines: { riz: 10, oignon: 6, huile: 2, tomate: 4 } },
  { id: 2314, client: "fatim", at: 598, stage: "ready", pay: "wave", lines: { huile: 3, oignon: 4, riz: 4 } },
  { id: 2313, client: "diop", at: 571, stage: "road", pay: "cash", lines: { lait: 2, sucre: 1, the: 3 } },
  { id: 2312, client: "marche", at: 552, stage: "road", pay: "orange", lines: { farine: 10, sucre: 5 } },
  { id: 2311, client: "astou", at: 530, stage: "road", pay: "wave", lines: { riz: 8, tomate: 6 } },
  { id: 2310, client: "khady", at: 507, stage: "done", pay: "wave", lines: { oignon: 8, savon: 4 } },
  { id: 2309, client: "ecole", at: 494, stage: "done", pay: "orange", lines: { lait: 3, riz: 5 } },
  { id: 2308, client: "diop", at: 485, stage: "done", pay: "cash", lines: { riz: 7, huile: 1 } },
];

/* Sales of the last 30 days, then of the 30 days before, in F. Sundays are quiet. */
const month = (base, slope, seed) => Array.from({ length: 30 }, (_, day) => Math.round((base + day * slope + Math.sin(day * 1.7 + seed) * 190000 + Math.sin(day * 0.6 + seed) * 120000) * (day % 7 === 5 ? 0.42 : 1) / 500) * 500);
export const lately = month(1180000, 17000, 1);
export const earlier = month(1060000, 9000, 4);
export const trend = (id) => {
  const { perDay } = products.find((product) => product.id === id);
  return Array.from({ length: 14 }, (_, day) => Math.max(1, Math.round(perDay * (1 + Math.sin(day * 1.3 + id.length * 2) * 0.35 + day * 0.012))));
};

/* The three trucks: crossings of the map (../map/city), and the orders on board. */
export const trucks = [
  { id: "t1", driver: "Ibrahima Fall", plate: "DK 7702 AB", color: "#c7401d", stops: [[14, 12], [14, 11], [13, 11], [12, 11], [12, 10], [12, 9], [11, 9], [10, 9], [10, 8], [10, 7]], orders: [2313, 2311], start: 0.42 },
  { id: "t2", driver: "Cheikh Gueye", plate: "DK 3318 BC", color: "#14735a", stops: [[14, 12], [14, 13], [13, 13], [12, 13], [11, 13], [10, 13], [9, 13], [9, 12], [8, 12], [7, 12]], orders: [2312], start: 0.68 },
];
