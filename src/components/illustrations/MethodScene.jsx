import { cn } from "@/lib/utils";
import { Bar, Browser, Check, EMERALD, HAZE, INK, LINE, MINT, Shirt, T, WHITE } from "./primitives";

function Analysis() {
  return (
    <>
      <path d="M110 0H210L320 220H110A110 110 0 0 1 110 0Z" fill={HAZE} />
      <path d="M76 24H190L214 48V200H76Z" fill={WHITE} />
      <path d="M190 24V48H214Z" fill={LINE} />
      <T x={92} y={58} size={18}>Besoins</T>
      {[76, 104, 132, 160].map((y, index) => (
        <g key={y}>
          {index < 3 ? <Check x={94} y={y} size={18} /> : <circle cx="103" cy={y + 9} r="8" fill="none" stroke={LINE} strokeWidth="2.5" />}
          <Bar x={122} y={y + 6} w={[70, 54, 64, 44][index]} h={7} />
        </g>
      ))}
      <circle cx="222" cy="120" r="36" fill={MINT} fillOpacity=".75" stroke={INK} strokeWidth="9" />
      <path d="M248 147L280 180" stroke={INK} strokeWidth="13" />
    </>
  );
}

function Design() {
  return (
    <>
      <path d="M110 0H210A110 110 0 0 1 210 220H0Z" fill={MINT} />
      <Browser x={64} y={28} w={190} h={150}>
        <g fill="none" stroke={LINE} strokeWidth="2.5">
          <path d="M16 70H94V136H16ZM16 70L94 136M94 70L16 136" />
        </g>
        <T x={16} y={57} size={18}>Maquette</T>
      </Browser>
      <path d="M176 102H270V196H176Z" fill="none" stroke={EMERALD} strokeWidth="4" />
      {[[176, 102], [270, 102], [176, 196], [270, 196]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x - 6} y={y - 6} width="12" height="12" fill={WHITE} stroke={EMERALD} strokeWidth="4" />
      ))}
      <Shirt x={186} y={112} size={74} />
      <path d="M254 176L254 216L264 207L273 222L281 217L272 203L285 201Z" fill={INK} stroke={WHITE} strokeWidth="3" />
    </>
  );
}

function Development() {
  return (
    <>
      <path d="M110 0H210L320 220H110A110 110 0 0 1 110 0Z" fill={HAZE} />
      <rect x="44" y="26" width="204" height="152" rx="9" fill={INK} />
      {[62, 76, 90].map((cx) => <circle key={cx} cx={cx} cy="42" r="4" fill={WHITE} opacity=".4" />)}
      <T x={62} y={78} size={17} fill={EMERALD} mono>{"<Page>"}</T>
      <T x={82} y={102} size={17} fill={WHITE} mono>{"<Menu />"}</T>
      <T x={82} y={126} size={17} fill={WHITE} mono>{"<Panier />"}</T>
      <T x={62} y={150} size={17} fill={EMERALD} mono>{"</Page>"}</T>
      <path d="M150 154H270A24 24 0 0 1 270 202H150Z" fill={WHITE} />
      <Check x={162} y={167} size={22} />
      <T x={194} y={184} size={18}>Testé</T>
    </>
  );
}

function Launch() {
  return (
    <>
      <path d="M110 0H210A110 110 0 0 1 210 220H0Z" fill={MINT} />
      {[150, 178].map((y) => (
        <g key={y}>
          <rect x="64" y={y} width="180" height="24" rx="4" fill={INK} />
          <circle cx="82" cy={y + 12} r="4.5" fill={EMERALD} />
          <Bar x={96} y={y + 9} w={52} h={6} fill="#5b6b8c" />
          <Bar x={204} y={y + 9} w={26} h={6} fill="#5b6b8c" />
        </g>
      ))}
      <Browser x={84} y={18} w={140} h={94}>
        <Shirt x={10} y={37} size={48} />
        <T x={66} y={58} size={18}>En</T>
        <T x={66} y={78} size={18}>ligne</T>
      </Browser>
      <path d="M154 144V122M142 133L154 121L166 133" fill="none" stroke={INK} strokeWidth="5" />
      <Check x={208} y={6} size={32} />
    </>
  );
}

const scenes = [Analysis, Design, Development, Launch];

export function MethodScene({ step, className }) {
  const Scene = scenes[step];
  return <svg viewBox="0 0 320 222" aria-hidden="true" className={cn("art block h-auto", className)}><Scene /></svg>;
}
