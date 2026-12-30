import bed from "./img/bed.webp";
import dawn from "./img/dawn.webp";
import deck from "./img/deck.webp";
import dinner from "./img/dinner.webp";
import family from "./img/family.webp";
import kayak from "./img/kayak.webp";
import pelicans from "./img/pelicans.webp";
import shower from "./img/shower.webp";

export const cabins = [
  { id: "aigrette", name: "Aigrette", photos: [bed, shower, deck], price: 65000, guests: 2, size: 28,
    text: ["Le lit face à la lagune. On ouvre les portes et la marée fait le reste.", "The bed faces the lagoon. Open the doors and the tide does the rest."], has: [["Grand lit et moustiquaire", "Large bed and mosquito net"], ["Douche dehors, à l'abri", "Sheltered outdoor shower"], ["Terrasse au-dessus de l'eau", "Deck above the water"]] },
  { id: "martin", name: "Martin-pêcheur", photos: [deck, bed, shower], price: 78000, guests: 3, size: 34,
    text: ["Une échelle descend de la terrasse jusqu'à l'eau. Le hamac est à l'ombre tout l'après-midi.", "A ladder runs from the deck to the water. The hammock stays in the shade all afternoon."], has: [["Grand lit et lit simple", "Large bed and a single"], ["Hamac et échelle de bain", "Hammock and swimming ladder"], ["Deux kayaks réservés à la case", "Two kayaks kept for the cabin"]] },
  { id: "pelican", name: "Pélican", photos: [family, bed, shower], price: 120000, guests: 6, size: 62,
    text: ["Seule au bout du ponton, avec une balançoire sous la véranda. Pour une famille ou des amis.", "Alone at the end of the pontoon, with a swing under the veranda. For a family or friends."], has: [["Deux chambres et une mezzanine", "Two bedrooms and a loft"], ["Véranda sur trois côtés", "Veranda on three sides"], ["Table pour huit", "Table for eight"]] },
];

export const hours = [
  { id: "aube", at: "06:40", photo: dawn, price: 0, name: ["Partir avec Ibou", "Out with Ibou"], text: ["La brume est encore sur l'eau quand il pousse la pirogue. On relève les filets avec lui.", "Mist is still on the water when he pushes off. You lift the nets with him."] },
  { id: "kayak", at: "11:00", photo: kayak, price: 8000, name: ["Le tunnel de palétuviers", "The mangrove tunnel"], text: ["Deux heures de kayak à marée haute, dans des bras d'eau larges comme une porte.", "Two hours by kayak at high tide, through channels as wide as a door."] },
  { id: "pelicans", at: "18:40", photo: pelicans, price: 12000, name: ["Le retour des pélicans", "The pelicans come home"], text: ["Ils passent au ras de la pirogue pour rejoindre leur île. On coupe le moteur.", "They skim past the boat on the way to their island. The engine is off."] },
  { id: "diner", at: "20:30", photo: dinner, price: 15000, name: ["Dîner sur le ponton", "Dinner on the pontoon"], text: ["Le poisson du matin, le riz du village et les lampes. On mange tous ensemble.", "The morning's fish, rice from the village and the lamps. Everyone eats together."] },
];

export const roads = [
  { name: ["En voiture", "By car"], time: "3 h 30", text: ["Dakar, Fatick, Foundiougne, puis le parking gardé de l'embarcadère.", "Dakar, Fatick, Foundiougne, then the guarded car park at the landing."] },
  { name: ["Avec notre chauffeur", "With our driver"], time: "3 h", text: ["Il vient vous chercher chez vous ou à l'aéroport, 45 000 F la voiture.", "Picked up at home or at the airport, 45,000 F per car."] },
  { name: ["En pirogue, pour finir", "By boat, to finish"], time: "25 min", text: ["Comprise dans le séjour. La dernière part à 18:00.", "Included in your stay. The last one leaves at 18:00."] },
];

/* Made-up bookings, always the same for a given day. */
export const isTaken = (cabin, date) => {
  const day = Math.floor(date.getTime() / 864e5);
  return (day * 7 + cabins.findIndex(({ id }) => id === cabin) * 5) % 19 < 3;
};
export const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const nightsOf = ({ from, to }) => (from && to ? Math.round((to - from) / 864e5) : 0);
export const isFree = (cabin, { from, to }) => Array.from({ length: nightsOf({ from, to }) }, (_, night) => addDays(from, night)).every((date) => !isTaken(cabin, date));
