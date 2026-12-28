import { lazy, Suspense, useMemo } from "react";
import { OrbitCards } from "@/components/effects/OrbitCards";
import { Box, Card, Check, CLOUD, EMERALD, Globe2D, INK, Mobile, Model, Shirt, WHITE } from "@/components/illustrations/primitives";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";

const Globe = lazy(() => import("@/components/effects/Globe").then(({ Globe }) => ({ default: Globe })));

const dakar = { name: "Dakar", lat: 14.69, lng: -17.44 };
/* Decorative directions, not offices or clients: they stay unnamed. */
const routes = [
  { lat: 48.86, lng: 2.35 },
  { lat: 45.5, lng: -73.57 },
  { lat: -23.55, lng: -46.63 },
  { lat: -1.29, lng: 36.82 },
];

const CloudIcon = () => <path d={CLOUD} transform="translate(0 11) scale(.6)" fill={EMERALD} />;
const Chart = () => (
  <g fill="none" strokeWidth="6">
    <path d="M4 48L18 34L30 40" stroke={INK} />
    <path d="M30 40L44 20L56 10M43 9H57V23" stroke={EMERALD} />
  </g>
);
const Pin = () => (
  <>
    <path d="M30 58L13 32A20 20 0 1 1 47 32Z" fill={INK} />
    <circle cx="30" cy="22" r="8" fill={EMERALD} />
  </>
);

/* For each service: its icon, then the picture that follows it on the ring. */
const looks = {
  "dev-web": [Globe2D, Shirt, "on-light bg-mint"],
  "ui-ux": [Mobile, Pin, "on-light bg-emerald"],
  branding: [Box, Card, "on-light bg-haze"],
  "data-ia": [Model, Chart, "on-light bg-white"],
  cloud: [CloudIcon, () => <Check x={4} y={4} size={52} fill={WHITE} />, "on-light bg-emerald"],
};

const Picture = ({ of: Item, className }) => (
  <svg viewBox="0 0 60 60" className={className}><Item x={0} y={0} /></svg>
);

const cardsOf = (services) => services.flatMap(({ id, title }, index) => {
  const gap = 360 / services.length;
  const [icon, picture, ground] = looks[id];
  return [
    {
      key: id,
      angle: index * gap,
      width: 14.4,
      height: 6,
      className: "on-light bg-white",
      content: (
        <div className="flex h-full items-center gap-[0.9em] pl-[1.1em] pr-[1.2em]">
          <Picture of={icon} className="size-[3em] shrink-0" />
          <span className="text-[1.12em] font-semibold leading-[1.15] tracking-tight">{title}</span>
        </div>
      ),
    },
    {
      key: `${id}-picture`,
      angle: (index + 0.5) * gap,
      width: 7,
      height: 6,
      className: ground,
      content: <div className="grid h-full place-items-center pr-[0.5em]"><Picture of={picture} className="size-[3.6em]" /></div>,
    },
  ];
});

/* The five services circling Dakar. Decorative: the list just below links to each service. */
export function ServiceOrbit() {
  const { t } = useLanguage();
  const { contact, services } = useContent();
  const cards = useMemo(() => cardsOf(services), [services]);
  return (
    <figure>
      <OrbitCards cards={cards}>
        <div className="pointer-events-none relative size-[29em]">
          {/* Solid, so that the cards disappear behind the globe. The inset matches the canvas margin around the sphere. */}
          <div className="absolute inset-[3.7%] rounded-full bg-navy-raised" />
          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <Globe label={t("Globe terrestre centré sur Dakar, entouré de nos services", "Globe centred on Dakar, surrounded by our services")} home={dakar} routes={routes} focus={dakar} />
            </Suspense>
          </div>
        </div>
      </OrbitCards>
      <figcaption className="shell mt-4 text-center text-[0.9375rem] text-slate-inverse">
        {contact.city}. {contact.cityNote}.
      </figcaption>
    </figure>
  );
}
