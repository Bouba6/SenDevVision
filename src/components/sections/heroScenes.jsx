import { EMERALD, HAZE, INK, MINT, MIST, WHITE } from "@/components/illustrations/primitives";

/*
 * The four examples of the home page, each drawn twice in the same 800 x 760 space: as a wireframe, and finished.
 * Shared measurements come first, so that the two always line up. The examples are fictional.
 */
const NAVY = "var(--hero-navy)";
const ON_ACCENT = "var(--color-on-accent)";

const cards = [58, 199, 340];
const hills = (x) => `M${x} 308L${x + 45} 262L${x + 67} 283L${x + 87} 268L${x + 124} 308`;
const pill = (left, top, right, bottom) => {
  const r = (bottom - top) / 2;
  return `M${left + 3} ${top}H${right - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${left + 3}A3 3 0 0 1 ${left} ${bottom - 3}V${top + 3}A3 3 0 0 1 ${left + 3} ${top}Z`;
};
const waves = ["M39 164C80 156 130 168 200 169C262 169 296 158 344 159C396 160 436 173 482 165", "M39 199C84 191 128 204 190 204C252 204 292 193 342 194C394 195 438 206 482 199"];
const sun = { cx: 393, cy: 137, r: 43 };
const days = [552, 590, 628, 666, 704];
const slots = [225, 269, 313];
const roads = [
  "M112 492C180 470 230 508 262 540C280 560 286 580 290 600",
  "M232 351C240 420 256 450 262 540C264 560 262 580 264 600",
  "M482 452C420 440 370 462 330 498C312 520 300 560 290 600",
  "M362 474C376 520 384 560 392 600",
];
const done = "M160 562C192 552 214 524 262 522C276 521 284 522 296 521";
const ahead = "M326 520C360 512 404 478 424 420";
const pin = "M424 420C408 404 408 392 408 390A16 16 0 0 1 440 390C440 392 440 404 424 420Z";
const past = "M553 640C570 612 590 636 612 626C628 616 634 588 650 596";
const forecast = "M650 596C676 612 692 552 736 540";
const levels = [560, 616, 672];

const words = {
  fr: {
    title: ["Dormir", "face à l'océan"], book: "Réserver", menu: ["Chambres", "Table", "Accès"],
    visit: "Rendez-vous", doctor: "Pédiatre", days: "LMMJV", hours: ["9 h 00", "11 h 30", "14 h 30"], confirm: "Confirmer",
    deliveries: "Livraisons", trucks: ["Camion 3, arrivée 15 h 10", "Camion 5, retard 20 min"], demand: "Demande prévue",
  },
  en: {
    title: ["Sleep", "facing the ocean"], book: "Book", menu: ["Rooms", "Dining", "Access"],
    visit: "Appointment", doctor: "Pediatrician", days: "MTWTF", hours: ["9:00", "11:30", "14:30"], confirm: "Confirm",
    deliveries: "Deliveries", trucks: ["Truck 3, arriving 15:10", "Truck 5, 20 min late"], demand: "Expected demand",
  },
};

/* The words shown by both layers, at the same place and size. `on`: their color in the finished product. */
const texts = (w) => [
  { x: 63, y: 104, size: 29, on: NAVY, text: w.title[0] },
  { x: 63, y: 138, size: 29, on: NAVY, text: w.title[1] },
  { x: 80, y: 187, size: 17, on: ON_ACCENT, text: w.book },
  { x: 552, y: 92, size: 25, on: WHITE, text: w.visit },
  { x: 607, y: 133, size: 17, on: WHITE, text: w.doctor },
  ...slots.map((top, i) => ({ x: 567, y: top + 24, size: 17, on: NAVY, text: w.hours[i] })),
  { x: 636, y: 390, size: 18, on: ON_ACCENT, middle: true, text: w.confirm },
  { x: 134, y: 387, size: 23, on: NAVY, text: w.deliveries },
  { x: 156, y: 631, size: 17, on: NAVY, text: w.trucks[0] },
  { x: 156, y: 681, size: 17, on: NAVY, text: w.trucks[1] },
  { x: 547, y: 504, size: 21, on: NAVY, text: w.demand },
];

const Words = ({ of, finished }) => texts(of).map(({ x, y, size, on, middle, text }) => (
  <text key={`${x}-${y}`} x={x} y={y} fontSize={size} fontWeight={finished ? 600 : 500} fill={finished ? on : undefined} textAnchor={middle ? "middle" : undefined} letterSpacing={size > 20 ? "-0.02em" : undefined}>{text}</text>
));

export function Wireframes({ language }) {
  return (
    <>
      <g fill="none" stroke="var(--hero-line)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M39 28H482V322H39ZM39 62H482M39 232H482" />
        <circle cx="58" cy="45" r="6" /><circle cx="77" cy="45" r="6" />
        <path d="M329 45H365M383 45H419M437 45H468" />
        <circle {...sun} />
        {waves.map((wave) => <path key={wave} d={wave} />)}
        <path d={pill(63, 160, 188, 203)} />
        {cards.map((x) => <path key={x} d={`M${x} 247H${x + 124}V308H${x}Z${hills(x)}`} />)}

        <rect x="529" y="28" width="233" height="403" rx="28" />
        <path d="M618 43H672M607 144H692" />
        <circle cx="573" cy="128" r="21" /><circle cx="573" cy="122" r="7" /><path d="M559 143A14 13 0 0 1 587 143" />
        {days.map((x) => <rect key={x} x={x} y="171" width="31" height="35" />)}
        {slots.map((top) => <rect key={top} x="552" y={top} width="186" height="35" />)}
        <path d={pill(552, 364, 738, 405)} />

        <path d="M39 351H482V700H39ZM112 351V700M112 600H482M112 650H482" />
        <path d="M58 386H94M58 416H94M58 446H94M58 476H94" />
        {roads.map((road) => <path key={road} d={road} />)}
        <path d={done} strokeDasharray="8 8" /><path d={ahead} strokeDasharray="8 8" />
        <path d="M268 497H305V523H268ZM305 505H318L327 514V523H305" />
        <circle cx="282" cy="525" r="6" /><circle cx="314" cy="525" r="6" />
        <path d={pin} /><circle cx="424" cy="390" r="5" />
        <circle cx="136" cy="625" r="8" /><circle cx="136" cy="675" r="8" />

        <rect x="529" y="470" width="233" height="230" rx="8" />
        {levels.map((y) => <path key={y} d={`M553 ${y}H744`} />)}
        <path d={past} /><path d={forecast} strokeDasharray="8 8" />
      </g>
      <g fill="var(--color-slate)"><Words of={words[language]} /></g>
    </>
  );
}

export function Products({ language }) {
  const w = words[language];
  return (
    <>
      <path d="M39 28H482V322H39Z" fill={WHITE} />
      <circle cx="58" cy="45" r="6" fill={EMERALD} /><circle cx="77" cy="45" r="6" fill={NAVY} />
      {[347, 402, 453].map((x, i) => <text key={x} x={x} y="49" fontSize="11.5" fontWeight="600" textAnchor="middle" fill={NAVY}>{w.menu[i]}</text>)}
      <path d="M39 62H482V232H39Z" fill={HAZE} />
      <circle {...sun} fill={EMERALD} />
      <path d={`${waves[0]}V232H39Z`} fill={MINT} /><path d={`${waves[1]}V232H39Z`} fill={NAVY} />
      <path d={pill(63, 160, 188, 203)} fill={EMERALD} />
      {cards.map((x, i) => (
        <g key={x}>
          <path d={`M${x} 247H${x + 124}V308H${x}Z`} fill={[HAZE, MINT, MIST][i]} />
          <path d={`${hills(x)}Z`} fill={[NAVY, NAVY, EMERALD][i]} />
        </g>
      ))}

      <rect x="529" y="28" width="233" height="403" rx="28" fill={WHITE} />
      <path d="M529 56A28 28 0 0 1 557 28H734A28 28 0 0 1 762 56V158H529Z" fill={NAVY} />
      <path d="M618 43H672" stroke={WHITE} strokeWidth="4" strokeLinecap="round" opacity=".5" />
      <circle cx="573" cy="128" r="21" fill={MINT} />
      <circle cx="573" cy="122" r="7" fill={NAVY} /><path d="M559 143A14 13 0 0 1 587 143Q573 153 559 143Z" fill={NAVY} />
      {days.map((x, i) => (
        <g key={x}>
          <rect x={x} y="171" width="31" height="35" rx="4" fill={i === 3 ? EMERALD : MIST} />
          <text x={x + 15.5} y="194" fontSize="15" fontWeight="600" textAnchor="middle" fill={i === 3 ? ON_ACCENT : NAVY}>{w.days[i]}</text>
        </g>
      ))}
      {slots.map((top, i) => <rect key={top} x="552" y={top} width="186" height="35" rx="4" fill={i === 1 ? MINT : MIST} />)}
      <path d="M708 287L714 293L725 281" fill="none" stroke={NAVY} strokeWidth="3.5" />
      <path d={pill(552, 364, 738, 405)} fill={EMERALD} />

      <path d="M39 351H482V700H39Z" fill={WHITE} />
      <path d="M39 351H112V700H39Z" fill={NAVY} />
      <g stroke={WHITE} strokeWidth="6"><path d="M58 386H94" /><path d="M58 416H94M58 446H94M58 476H94" opacity=".5" /></g>
      <path d="M112 351H482V600H112Z" fill={HAZE} />
      <g fill="none" stroke={WHITE} strokeWidth="13">{roads.map((road) => <path key={road} d={road} />)}</g>
      <path d={done} fill="none" stroke={EMERALD} strokeWidth="7" strokeLinecap="round" />
      <path d={ahead} fill="none" stroke={EMERALD} strokeWidth="7" strokeDasharray="8 8" />
      <path d="M268 497H303V523H268ZM307 505H318L327 514V523H307Z" fill={NAVY} />
      <g fill={NAVY} stroke={WHITE} strokeWidth="2.5"><circle cx="282" cy="525" r="6" /><circle cx="314" cy="525" r="6" /></g>
      <path d={pin} fill={NAVY} /><circle cx="424" cy="390" r="5" fill={WHITE} />
      <path d="M122 360H280V399H122Z" fill={WHITE} />
      <path d="M112 650H482" stroke={HAZE} strokeWidth="2" />
      <circle cx="136" cy="625" r="8" fill={EMERALD} /><circle cx="136" cy="675" r="8" fill={NAVY} />

      <rect x="529" y="470" width="233" height="230" rx="8" fill={WHITE} />
      <path d={`${past}V672H553Z`} fill={HAZE} /><path d={`${forecast}V672H650Z`} fill={MINT} />
      <g stroke={INK} strokeOpacity=".16" strokeWidth="2">{levels.map((y) => <path key={y} d={`M553 ${y}H744`} />)}</g>
      <path d={past} fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <path d={forecast} fill="none" stroke={EMERALD} strokeWidth="5" strokeDasharray="8 7" />
      <circle cx="650" cy="596" r="7" fill={NAVY} />
      <Words of={w} finished />
    </>
  );
}
