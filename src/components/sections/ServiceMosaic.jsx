import {
  Box, Browser, CLOUD, Card, Check, EMERALD, HAZE, INK, MINT, Mobile, Phone, Pill, Shirt, T, WHITE,
} from "@/components/illustrations/primitives";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

/*
 * What we build, in shapes that follow the logo's construction: rows of 200,
 * a 100 radius, a 2:1 cut and a constant 16 gap. The emerald accent moves to
 * the row matching `active` (3 is the IA tile, 4 lights all of them).
 */
const ROW = 216;

function Website() {
  return (
    <Browser x={96} y={26} w={440} h={200} url="votre-boutique.sn">
      <T x={26} y={78} size={34}>Votre boutique</T>
      <T x={26} y={110} size={21} bold={false}>en ligne, partout</T>
      <Pill x={26} y={126} w={142} h={40} size={20}>Acheter</Pill>
      <path d="M292 44H414V200H292Z" fill={MINT} />
      <Shirt x={304} y={56} size={98} />
    </Browser>
  );
}

function MobileApp() {
  return (
    <>
      <Phone x={228} y={18} w={176} h={260}>
        <T x={20} y={52} size={20}>Bonjour Awa</T>
        <path d="M18 66H140A18 18 0 0 1 158 84V134H18Z" fill={EMERALD} />
        <T x={28} y={92} size={17} bold={false}>Solde</T>
        <T x={28} y={120} size={21}>125 000 F</T>
        <Pill x={18} y={146} w={140} h={34} size={17}>Envoyer</Pill>
      </Phone>
      <path d="M420 64H544A36 36 0 0 1 544 136H420Z" fill={WHITE} />
      <Check x={432} y={85} size={30} />
      <T x={474} y={95} size={20}>Paiement</T>
      <T x={474} y={120} size={20}>reçu</T>
    </>
  );
}

function ConnectedSystem() {
  const nodes = [[14, Mobile, "Application"], [73, Card, "Paiements"], [132, Box, "Stock"]];
  return (
    <>
      <path d="M396 100H470M432 100V40H470M432 100V158H470" fill="none" stroke={INK} strokeWidth="5" />
      <path d="M212 56H358A44 44 0 0 1 358 144H212Z" fill={INK} />
      <T x={300} y={94} size={24} fill={WHITE} middle>Votre</T>
      <T x={300} y={123} size={24} fill={WHITE} middle>système</T>
      {nodes.map(([y, Item, label]) => (
        <g key={label}>
          <rect x="466" y={y} width="186" height="52" rx="6" fill={WHITE} />
          <Item x={478} y={y + 9} size={34} />
          <T x={524} y={y + 33} size={20}>{label}</T>
        </g>
      ))}
    </>
  );
}

const rows = [
  { ground: "M100 0H546L646 200H100A100 100 0 0 1 100 0Z", fill: HAZE, accent: "M564 0H764L664 200Z", Scene: Website },
  { ground: "M216 0H602V200H216Z", fill: MINT, accent: "M618 0H664A100 100 0 0 1 664 200H618Z", Scene: MobileApp },
  { ground: "M118 0H664A100 100 0 0 1 664 200H218Z", fill: HAZE, accent: "M100 0L200 200H0Z", Scene: ConnectedSystem },
];

export function ServiceMosaic({ active }) {
  const { t } = useLanguage();
  return (
    <svg
      viewBox="0 0 764 632"
      role="img"
      aria-label={t(
        "Illustration : une boutique en ligne, une application de paiement, un assistant IA, un déploiement cloud et un système connecté",
        "Illustration: an online shop, a payment app, an AI assistant, a cloud deployment and a connected system"
      )}
      className="art block h-auto w-full select-none overflow-visible"
    >
      {rows.map(({ ground, fill, accent, Scene }, index) => (
        <g key={accent} transform={`translate(0 ${index * ROW})`}>
          <g className={index === 1 ? "from-right" : "from-left"} style={{ animationDelay: `${index * 90}ms` }}>
            <clipPath id={`service-scene-${index}`}><path d={ground} /></clipPath>
            <path d={ground} fill={fill} />
            <g clipPath={`url(#service-scene-${index})`}><Scene /></g>
            <path
              d={accent}
              className={cn("transition-[fill] duration-500", active === index || active === 4 ? "fill-emerald" : "fill-ink")}
            />
            {index === 1 && (
              <>
                <path d="M0 0H200V200H0Z" className={cn("transition-[fill] duration-500", active >= 3 ? "fill-emerald" : "fill-ink")} />
                <path d="M28 42H142A30 30 0 0 1 172 72V112A30 30 0 0 1 142 142H76L46 170V142H28Z" fill={WHITE} />
                <T x={100} y={115} size={66} middle>IA</T>
                <path d={CLOUD} transform="translate(634 66)" fill={WHITE} />
                <path d="M684 122V88M670 101L684 86L698 101" fill="none" stroke={INK} strokeWidth="7" />
              </>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}
