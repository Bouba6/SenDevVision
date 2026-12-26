import { cn } from "@/lib/utils";
import { Bar, Browser, Check, EMERALD, HAZE, INK, LINE, MINT, MIST, Person, Shirt, T, WHITE } from "./primitives";

function Strategy() {
  const columns = [
    { x: 24, label: "À faire", cards: [["Panier", MINT], ["Paiement", MIST], ["Tests", MIST]] },
    { x: 144, label: "En cours", cards: [["Accueil", EMERALD], ["Menu", MIST]] },
    { x: 264, label: "Fait", cards: [["Maquette", MIST], ["Logo", MINT]] },
  ];
  return (
    <>
      <rect width="680" height="460" fill={HAZE} />
      <Browser x={96} y={56} w={372} h={286}>
        {columns.map(({ x, label, cards }) => (
          <g key={x}>
            <T x={x} y={61} size={20}>{label}</T>
            {cards.map(([task, fill], index) => (
              <g key={task}>
                <rect x={x} y={74 + index * 66} width="100" height="56" rx="4" fill={fill} />
                <T x={x + 10} y={108 + index * 66} size={18} bold={false}>{task}</T>
              </g>
            ))}
          </g>
        ))}
      </Browser>
      <rect x="380" y="256" width="196" height="136" rx="9" fill={INK} />
      <T x={400} y={288} size={20} fill={WHITE}>Objectif</T>
      <path d="M404 362L446 328L482 342L548 284" fill="none" stroke={EMERALD} strokeWidth="7" />
      <path d="M526 282H552V308" fill="none" stroke={EMERALD} strokeWidth="7" />
      <Person x={206} y={344} size={104} fill={INK} head={EMERALD} />
    </>
  );
}

function Build() {
  return (
    <>
      <rect width="680" height="460" fill={MINT} />
      <rect x="96" y="60" width="350" height="290" rx="10" fill={INK} />
      {[120, 138, 156].map((cx) => <circle key={cx} cx={cx} cy="84" r="5" fill={WHITE} opacity=".4" />)}
      {[["<Boutique>", 0, EMERALD], ["<Menu />", 1, WHITE], ["<Produits />", 1, WHITE], ["<Panier />", 1, WHITE], ["<Paiement />", 1, WHITE], ["</Boutique>", 0, EMERALD]].map(([text, indent, fill], row) => (
        <T key={text} x={122 + indent * 28} y={128 + row * 34} size={23} fill={fill} mono>{text}</T>
      ))}
      <Browser x={320} y={206} w={216} h={184}>
        <T x={18} y={58} size={20}>Votre boutique</T>
        <path d="M18 72H198V166H18Z" fill={MINT} />
        <Shirt x={66} y={78} size={82} />
      </Browser>
      <path d="M150 372H292A26 26 0 0 1 292 424H150Z" fill={WHITE} />
      <Check x={164} y={385} size={26} />
      <T x={200} y={405} size={21}>Testé</T>
    </>
  );
}

function Partnership() {
  return (
    <>
      <rect width="680" height="460" fill={HAZE} />
      <Browser x={196} y={52} w={254} h={176}>
        <T x={22} y={64} size={25}>Votre projet</T>
        {["Maquette", "Boutique", "Paiement"].map((label, index) => (
          <g key={label}>
            <Check x={22} y={80 + index * 29} size={21} fill={index < 2 ? EMERALD : HAZE} />
            <T x={54} y={97 + index * 29} size={19} bold={false}>{label}</T>
          </g>
        ))}
      </Browser>
      <Person x={130} y={222} size={170} fill={INK} head={EMERALD} />
      <Person x={362} y={222} size={170} fill={EMERALD} head={INK} />
      <path d="M60 396H620V412H60Z" fill={INK} />
      <path d="M298 364H364V396H298Z" fill={WHITE} />
      <Bar x={310} y={376} w={40} h={7} fill={INK} />
    </>
  );
}

const scenes = [Strategy, Build, Partnership];

/* Fills a 68:46 frame, meant to be clipped by `form-a`. */
export function StudioScene({ index }) {
  const Scene = scenes[index];
  return <svg viewBox="0 0 680 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="art size-full"><Scene /></svg>;
}

/* Seven people, side by side: the team born at school. */
function Story() {
  const people = [[0, 92], [70, 118], [160, 92], [218, 150], [336, 92], [396, 118], [482, 78]];
  return (
    <>
      <path d="M0 40H440A120 120 0 0 1 440 280H0Z" fill={HAZE} />
      <path d="M20 20H120L70 120Z" fill={MINT} />
      {people.map(([x, size], index) => (
        <Person key={x} x={x} y={262 - 1.12 * size} size={size} fill={index % 2 ? EMERALD : INK} head={index % 2 ? INK : EMERALD} />
      ))}
      <path d="M0 262H560V280H0Z" fill={INK} />
    </>
  );
}

/* From the idea to a product in use. */
function Mission() {
  return (
    <>
      <path d="M120 20H560V260H0Z" fill={MINT} />
      <path d="M64 206C150 206 150 120 236 120H300" fill="none" stroke={INK} strokeWidth="5" strokeDasharray="4 13" strokeLinecap="round" />
      <circle cx="64" cy="206" r="42" fill={INK} />
      <T x={64} y={213} size={22} fill={WHITE} middle>Idée</T>
      <Browser x={300} y={36} w={210} h={174}>
        <T x={18} y={60} size={23}>Votre produit</T>
        <path d="M18 74H192V158H18Z" fill={MINT} />
        <Shirt x={70} y={80} size={72} />
      </Browser>
      <Check x={486} y={186} size={48} />
    </>
  );
}

const about = { histoire: Story, mission: Mission };

export function AboutScene({ id, className }) {
  const Scene = about[id];
  if (!Scene) return null;
  return <svg viewBox="0 0 560 280" aria-hidden="true" className={cn("art block h-auto w-full", className)}><Scene /></svg>;
}
