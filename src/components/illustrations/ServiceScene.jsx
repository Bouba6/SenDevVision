import { cn } from "@/lib/utils";
import {
  Bag, Box, Browser, CLOUD, Card, EMERALD, Globe2D, HAZE, INK, MINT, MIST, Mobile, Model, Mug, Phone, Pill, Shirt, T, WHITE,
} from "./primitives";

/* An online shop, on a computer and on a phone. */
function Website() {
  const products = [[Bag, "15 000 F"], [Mug, "4 500 F"], [Shirt, "8 000 F"]];
  return (
    <>
      <path d="M220 0H640V440H220A220 220 0 0 1 220 0Z" fill={HAZE} />
      <Browser x={36} y={34} w={432} h={372} url="votre-boutique.sn">
        <T x={24} y={66} size={24}>Votre boutique</T>
        <Bag x={378} y={42} size={30} />
        <path d="M24 86H408V212H24Z" fill={MINT} />
        <T x={44} y={128} size={27}>Nouveautés</T>
        <Pill x={44} y={148} w={138} h={42} size={19}>Acheter</Pill>
        <Shirt x={268} y={94} size={110} />
        {products.map(([Item, price], index) => (
          <g key={price} transform={`translate(${24 + index * 132} 226)`}>
            <rect width="120" height="126" fill={MIST} />
            <Item x={32} y={14} size={56} />
            <T x={60} y={106} size={20} middle>{price}</T>
          </g>
        ))}
      </Browser>
      <Phone x={440} y={104} w={168} h={318}>
        <T x={84} y={50} size={19} middle>Panier</T>
        <path d="M20 64H148V188H20Z" fill={MINT} />
        <Shirt x={36} y={78} size={96} />
        <T x={20} y={216} size={18} bold={false}>T-shirt</T>
        <T x={20} y={242} size={23}>8 000 F</T>
        <Pill x={20} y={256} w={128} h={42} size={19} fill={EMERALD} color={INK}>Payer</Pill>
      </Phone>
    </>
  );
}

/* Two apps: a wallet and a delivery in progress. */
function MobileApp() {
  return (
    <>
      <path d="M220 0H420A220 220 0 0 1 420 440H0Z" fill={MINT} />
      <Phone x={128} y={18} w={206} h={404}>
        <T x={24} y={62} size={22}>Bonjour Awa</T>
        <path d="M22 80H164A20 20 0 0 1 184 100V164H22Z" fill={EMERALD} />
        <T x={36} y={110} size={18} bold={false}>Solde</T>
        <T x={36} y={144} size={27}>125 000 F</T>
        <Pill x={22} y={180} w={162} h={42} size={19}>Envoyer</Pill>
        <T x={24} y={262} size={18}>Aujourd'hui</T>
        {[["Marché", "-4 500"], ["Taxi", "-2 000"], ["Client", "+30 000"]].map(([name, amount], index) => (
          <g key={name}>
            <T x={24} y={296 + index * 32} size={17} bold={false}>{name}</T>
            <T x={184} y={296 + index * 32} size={17} fill={index === 2 ? "var(--color-emerald-deep)" : INK} end>{amount}</T>
          </g>
        ))}
      </Phone>
      <Phone x={364} y={46} w={196} h={376}>
        <T x={22} y={58} size={21}>Livraison</T>
        <path d="M7 74H189V256H7Z" fill={HAZE} />
        <path d="M7 122H189M62 74V256M132 74V256M7 200H189" stroke={WHITE} strokeWidth="11" />
        <path d="M36 226V200H132V132" fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <circle cx="36" cy="228" r="11" fill={INK} />
        <path d="M132 140L112 106A23 23 0 1 1 152 106Z" fill={EMERALD} />
        <circle cx="132" cy="95" r="8" fill={WHITE} />
        <T x={22} y={280} size={18} bold={false}>Arrivée dans</T>
        <T x={22} y={307} size={25}>8 min</T>
        <Pill x={22} y={320} w={152} h={36} size={17} fill={EMERALD} color={INK}>Appeler</Pill>
      </Phone>
    </>
  );
}

const nodes = [
  [28, 30, Globe2D, "Site web"],
  [372, 30, Mobile, "Application"],
  [28, 310, Card, "Paiements"],
  [372, 310, Box, "Stock"],
];
const links = ["M148 130V220H204", "M492 130V220H436", "M148 310V220H204", "M492 310V220H436"];

/* Every tool plugged into one system. */
function ConnectedSystem() {
  return (
    <>
      <path d="M0 0H540A100 100 0 0 1 640 100V440H0Z" fill={HAZE} />
      {links.map((d) => (
        <g key={d} fill="none" strokeWidth="6" strokeLinejoin="round">
          <path d={d} stroke={INK} />
          <path d={d} stroke={EMERALD} strokeDasharray="16 44" className="data-flow" />
        </g>
      ))}
      <path d="M190 164H394A56 56 0 0 1 394 276H190Z" fill={INK} />
      <T x={312} y={212} size={27} fill={WHITE} middle>Votre</T>
      <T x={312} y={246} size={27} fill={WHITE} middle>système</T>
      {nodes.map(([x, y, Item, label]) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <rect width="240" height="100" rx="8" fill={WHITE} />
          <Item x={18} y={20} size={60} />
          <T x={94} y={58} size={23}>{label}</T>
        </g>
      ))}
    </>
  );
}

/* A sales forecast, and an assistant that answers a real question. */
function DataAI() {
  return (
    <>
      <path d="M220 0H420A220 220 0 0 1 420 440H220A220 220 0 0 1 220 0Z" fill={MINT} />
      <Browser x={30} y={34} w={400} h={300} url="Tableau de bord">
        <T x={24} y={68} size={26}>Ventes</T>
        {[110, 160, 210].map((y) => <path key={y} d={`M24 ${y}H376`} stroke={HAZE} strokeWidth="2" />)}
        <path d="M24 226L76 196L128 208L180 150L226 162V240H24Z" fill={HAZE} />
        <path d="M24 226L76 196L128 208L180 150L226 162" fill="none" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
        <path d="M226 162L276 122L320 130L372 88" fill="none" stroke={EMERALD} strokeWidth="7" strokeDasharray="13 9" />
        <circle cx="226" cy="162" r="10" fill={EMERALD} />
        <T x={376} y={72} size={21} fill="var(--color-emerald-deep)" end>Prévision</T>
        <path d="M24 241H376" stroke={INK} strokeWidth="3" />
        <T x={24} y={266} size={18} bold={false}>Janv.</T>
        <T x={226} y={266} size={18} bold={false} middle>Juin</T>
      </Browser>
      <rect x="312" y="206" width="308" height="222" rx="12" fill={INK} />
      <T x={334} y={240} size={20} fill={WHITE}>Assistant IA</T>
      <circle cx="594" cy="233" r="7" fill={EMERALD} />
      <path d="M356 256H604V304H380A24 24 0 0 1 356 280Z" fill={EMERALD} />
      <T x={480} y={286} size={19} middle>Quoi commander ?</T>
      <path d="M330 318H552A30 30 0 0 1 582 348V384A24 24 0 0 1 558 408H330Z" fill={WHITE} />
      <T x={348} y={352} size={19}>Des t-shirts : il en</T>
      <T x={348} y={382} size={19}>reste pour 3 jours.</T>
    </>
  );
}

/* The project goes up to the cloud, and reaches the customers. */
function CloudDeploy() {
  const hosted = [[Globe2D, "Site web"], [Mobile, "Application"], [Model, "Modèle IA"]];
  return (
    <>
      <path d="M220 0H420L640 440H220A220 220 0 0 1 220 0Z" fill={HAZE} />
      <path d={CLOUD} transform="translate(68 6) scale(4.6)" fill={EMERALD} />
      <T x={300} y={104} size={32} middle>Cloud</T>
      {hosted.map(([Item, label], index) => (
        <g key={label} transform={`translate(${116 + index * 126} 132)`}>
          <rect width="116" height="124" rx="8" fill={WHITE} />
          <Item x={28} y={18} size={60} />
          <T x={58} y={106} size={19} middle>{label}</T>
        </g>
      ))}
      <path d="M168 354V318M149 334L168 315L187 334" fill="none" stroke={INK} strokeWidth="9" />
      <path d="M432 308V346M413 330L432 349L451 330" fill="none" stroke={INK} strokeWidth="9" />
      <rect x="56" y="362" width="224" height="66" rx="8" fill={WHITE} />
      <path d="M92 380L76 395L92 410M106 380L122 395L106 410" fill="none" stroke={INK} strokeWidth="6" />
      <T x={138} y={402} size={22}>Votre projet</T>
      <path d="M320 362H531A33 33 0 0 1 531 428H320Z" fill={WHITE} />
      <circle cx="352" cy="384" r="11" fill={EMERALD} />
      <path d="M333 416A19 19 0 0 1 371 416Z" fill={INK} />
      <T x={388} y={402} size={22}>Vos clients</T>
    </>
  );
}

const scenes = { "dev-web": Website, "ui-ux": MobileApp, branding: ConnectedSystem, "data-ia": DataAI, cloud: CloudDeploy };

/* One scene per service id. Decorative: the title and text beside it carry the meaning. */
export function ServiceScene({ id, className }) {
  const Scene = scenes[id];
  return (
    <svg viewBox="0 0 640 440" aria-hidden="true" className={cn("art block h-auto w-full select-none", className)}>
      <Scene />
    </svg>
  );
}
