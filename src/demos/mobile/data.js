import bissap from "./img/bissap.webp";
import burger from "./img/burger.webp";
import dibi from "./img/dibi.webp";
import fataya from "./img/fataya.webp";
import gambas from "./img/gambas.webp";
import mafe from "./img/mafe.webp";
import salade from "./img/salade.webp";
import thiakry from "./img/thiakry.webp";
import thieb from "./img/thieb.webp";
import yassa from "./img/yassa.webp";

/* Texts are pairs, [French, English], read with t(...pair). `color` is the ground of the photograph: it carries on over the screen. */
const size = { id: "taille", name: ["Quelle faim ?", "How hungry?"], one: true, options: [
  { id: "solo", name: ["Pour une personne", "For one"], price: 0 },
  { id: "grand", name: ["Bien servi", "Large"], price: 1000 },
  { id: "deux", name: ["Pour deux", "For two"], price: 2800 },
] };
const extras = (...options) => ({ id: "plus", name: ["Et avec ?", "Add something?"], options });
const chili = { id: "piment", name: ["Piment à part", "Chilli on the side"], price: 0 };
const egg = { id: "oeuf", name: ["Œuf au plat", "Fried egg"], price: 300 };
const plantain = { id: "alloco", name: ["Alloco", "Fried plantain"], price: 700 };
const rice = { id: "riz", name: ["Riz en plus", "Extra rice"], price: 500 };

export const dishes = {
  thieb: { photo: thieb, color: "#d43530", name: ["Thiéboudienne", "Thieboudienne"], short: ["Riz rouge, mérou farci, légumes", "Red rice, stuffed grouper, vegetables"], text: ["Le mérou est farci au persil et à l'ail, puis cuit avec les légumes. Le riz finit dans ce bouillon.", "The grouper is stuffed with parsley and garlic, then cooked with the vegetables. The rice finishes in that broth."], price: 3000, options: [size, extras({ id: "xoon", name: ["Xooñ, le riz grillé du fond", "Xooñ, the crisp rice"], price: 300 }, { id: "poisson", name: ["Part de mérou en plus", "Extra grouper"], price: 1500 }, chili)] },
  yassa: { photo: yassa, color: "#eeb22f", dark: true, name: ["Yassa poulet", "Chicken yassa"], short: ["Poulet braisé, oignons au citron", "Grilled chicken, lemon onions"], text: ["Une nuit de marinade au citron et à la moutarde, un passage sur la braise, puis des oignons fondus et des olives.", "A night in lemon and mustard, a turn on the coals, then melted onions and olives."], price: 2800, options: [size, extras(rice, egg, plantain, chili)] },
  mafe: { photo: mafe, color: "#ad4927", name: ["Mafé bœuf", "Beef mafe"], short: ["Sauce arachide, patate douce", "Peanut sauce, sweet potato"], text: ["Le bœuf mijote trois heures dans la pâte d'arachide, avec de la patate douce et des carottes.", "Beef simmered for three hours in peanut paste, with sweet potato and carrots."], price: 2800, options: [size, extras(rice, plantain, chili)] },
  dibi: { photo: dibi, color: "#1c3828", name: ["Dibi agneau", "Lamb dibi"], short: ["Agneau à la braise, oignons, moutarde", "Charcoal lamb, onions, mustard"], text: ["Côtes et épaule d'agneau au feu de bois, servies dans le papier avec oignons crus, moutarde et pain grillé.", "Lamb ribs and shoulder over wood fire, in the paper with raw onion, mustard and grilled bread."], price: 4500, options: [{ id: "poids", name: ["Quel poids ?", "What weight?"], one: true, options: [{ id: "500", name: ["500 g", "500 g"], price: 0 }, { id: "750", name: ["750 g", "750 g"], price: 2200 }, { id: "1000", name: ["1 kg", "1 kg"], price: 4300 }] }, extras(plantain, { id: "pain", name: ["Pain grillé", "Grilled bread"], price: 200 }, chili)] },
  fataya: { photo: fataya, color: "#0157bc", name: ["Fataya", "Fataya"], short: ["Cinq chaussons au bœuf, sauce tomate", "Five beef turnovers, tomato sauce"], text: ["Frits à la commande, pour que la pâte reste croustillante. La sauce tomate est relevée.", "Fried to order so the dough stays crisp. The tomato sauce has a kick."], price: 1500, options: [{ id: "farce", name: ["Quelle farce ?", "Which filling?"], one: true, options: [{ id: "boeuf", name: ["Bœuf", "Beef"], price: 0 }, { id: "thon", name: ["Thon", "Tuna"], price: 0 }, { id: "mixte", name: ["Moitié moitié", "Half and half"], price: 200 }] }, extras(chili)] },
  gambas: { photo: gambas, color: "#08afbb", dark: true, name: ["Gambas grillées", "Grilled prawns"], short: ["Beurre à l'ail, attiéké, tomates", "Garlic butter, attieke, tomatoes"], text: ["Quatre grosses gambas ouvertes et grillées au beurre d'ail, avec un attiéké citronné.", "Four large prawns, split and grilled in garlic butter, with lemony attieke."], price: 6500, options: [size, extras(plantain, chili)] },
  burger: { photo: burger, color: "#f4739e", dark: true, name: ["Burger Kër", "Kër burger"], short: ["Bœuf, cheddar, œuf, frites maison", "Beef, cheddar, egg, house fries"], text: ["Bœuf haché le matin, cheddar fondu et œuf coulant dans un pain au sésame. Les frites sont coupées ici.", "Beef ground this morning, melted cheddar and a runny egg in a sesame bun. Fries cut in house."], price: 3500, options: [{ id: "cuisson", name: ["Quelle cuisson ?", "How cooked?"], one: true, options: [{ id: "point", name: ["À point", "Medium"], price: 0 }, { id: "bien", name: ["Bien cuit", "Well done"], price: 0 }] }, extras({ id: "double", name: ["Deuxième steak", "Second patty"], price: 1200 }, { id: "fromage", name: ["Cheddar en plus", "Extra cheddar"], price: 400 })] },
  salade: { photo: salade, color: "#c3dd6e", dark: true, name: ["Salade mangue avocat", "Mango avocado salad"], short: ["Pois chiches, concombre, menthe", "Chickpeas, cucumber, mint"], text: ["Avocat et mangue mûrs du jour, pois chiches, concombre et menthe, avec une sauce au citron vert.", "Ripe avocado and mango, chickpeas, cucumber and mint, with a lime dressing."], price: 2500, options: [extras(egg, { id: "poulet", name: ["Poulet braisé", "Grilled chicken"], price: 1000 })] },
  thiakry: { photo: thiakry, color: "#bf9acd", dark: true, name: ["Thiakry", "Thiakry"], short: ["Mil, lait caillé, mangue, raisins", "Millet, curd, mango, raisins"], text: ["Couscous de mil et lait caillé bien froid, avec mangue, raisins secs et coco râpée.", "Millet couscous in cold curd, with mango, raisins and grated coconut."], price: 1200, options: [extras({ id: "coco", name: ["Coco râpée", "Grated coconut"], price: 100 }, { id: "mangue", name: ["Mangue en plus", "Extra mango"], price: 300 })] },
  bissap: { photo: bissap, color: "#a8243f", name: ["Bissap menthe", "Mint bissap"], short: ["Hibiscus infusé, menthe fraîche", "Hibiscus infusion, fresh mint"], text: ["Fleurs d'hibiscus infusées à froid toute la nuit, avec peu de sucre et de la menthe.", "Hibiscus flowers steeped cold overnight, with little sugar and some mint."], price: 800, options: [{ id: "sucre", name: ["Le sucre ?", "Sugar?"], one: true, options: [{ id: "peu", name: ["Peu", "A little"], price: 0 }, { id: "sans", name: ["Sans", "None"], price: 0 }] }] },
};

export const shops = [
  { id: "fatou", name: "Chez Fatou Bâ", area: "Ouakam", kind: ["Cuisine sénégalaise", "Senegalese"], tag: "senegal", rate: 4.8, votes: 412, time: [20, 30], fee: 500, menu: [{ name: ["Les plats du midi", "Lunch dishes"], dishes: ["thieb", "yassa", "mafe"] }, { name: ["Pour finir", "To finish"], dishes: ["thiakry", "bissap"] }] },
  { id: "braise", name: "La Braise", area: "Almadies", kind: ["Dibiterie", "Charcoal grill"], tag: "grill", rate: 4.7, votes: 288, time: [25, 35], fee: 700, menu: [{ name: ["À la braise", "From the coals"], dishes: ["dibi", "yassa"] }, { name: ["À partager", "To share"], dishes: ["fataya", "bissap"] }] },
  { id: "plage", name: "Table de Ngor", area: "Ngor", kind: ["Poissons et fruits de mer", "Seafood"], tag: "mer", rate: 4.9, votes: 167, time: [30, 40], fee: 800, menu: [{ name: ["De la mer", "From the sea"], dishes: ["gambas", "thieb"] }, { name: ["Frais", "Fresh"], dishes: ["salade", "bissap"] }] },
  { id: "ker", name: "Kër Burger", area: "Mermoz", kind: ["Burgers", "Burgers"], tag: "burger", rate: 4.5, votes: 530, time: [15, 25], fee: 500, menu: [{ name: ["Burgers", "Burgers"], dishes: ["burger"] }, { name: ["À côté", "On the side"], dishes: ["fataya", "salade", "bissap"] }] },
  { id: "vert", name: "Le Bol vert", area: "Fann", kind: ["Salades et desserts", "Salads and desserts"], tag: "frais", rate: 4.6, votes: 94, time: [15, 25], fee: 500, menu: [{ name: ["Salades", "Salads"], dishes: ["salade"] }, { name: ["Douceurs", "Sweet"], dishes: ["thiakry", "bissap"] }] },
];
export const menuOf = (shop) => shop.menu.flatMap(({ dishes: list }) => list);
export const shopOf = (dish) => shops.find((shop) => menuOf(shop).includes(dish));

export const tags = [
  { id: "senegal", name: ["Sénégalais", "Senegalese"], dish: "thieb" },
  { id: "grill", name: ["Grillades", "Grill"], dish: "dibi" },
  { id: "mer", name: ["De la mer", "Seafood"], dish: "gambas" },
  { id: "burger", name: ["Burgers", "Burgers"], dish: "burger" },
  { id: "frais", name: ["Frais", "Fresh"], dish: "salade" },
];

export const places = [
  { id: "maison", name: ["Maison", "Home"], text: "Cité Comico, Ouakam" },
  { id: "bureau", name: ["Bureau", "Office"], text: "Sacré-Cœur 3, villa 88" },
];

export const wallets = [
  { id: "wave", name: ["Wave", "Wave"] },
  { id: "orange", name: ["Orange Money", "Orange Money"] },
  { id: "cash", name: ["Espèces à la livraison", "Cash on delivery"] },
];

/* What a line costs, and the choices made in words. */
const chosen = ({ dish, picks }) => dishes[dish].options.flatMap(({ options }) => options.filter(({ id }) => picks.includes(id)));
export const unitPrice = (line) => dishes[line.dish].price + chosen(line).reduce((sum, { price }) => sum + price, 0);
export const lineText = (line, t) => chosen(line).map(({ name }) => t(...name)).join(", ");
export const firstPicks = (dish) => dishes[dish].options.filter(({ one }) => one).map(({ options }) => options[0].id);
export const subtotal = (lines) => lines.reduce((sum, line) => sum + unitPrice(line) * line.qty, 0);
