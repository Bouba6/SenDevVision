import { Bell, Blocks, Coffee, Cloud, Code, Gauge, Hash, Infinity as Loop, KeyRound, Lock, Network, Search, ShieldCheck } from "lucide-react";
import { techLogos } from "@/data/techLogos";

/* Technologies and practices without a free logo get a plain icon. */
const fallbacks = [
  [/^c#/, Hash], [/^java$/, Coffee], [/api/, Network], [/^aws/, Cloud], [/ci\/cd/, Loop],
  [/oauth/, KeyRound], [/chiffrement|encryption/, Lock], [/security|sécurité/, ShieldCheck], [/push/, Bell],
  [/store/, Search], [/monitoring/, Gauge], [/getx|architecture|hive/, Blocks],
];
const match = (list, name) => list.find(([pattern]) => pattern.test(name.toLowerCase()))?.[1];

function TechIcon({ name }) {
  const path = match(techLogos, name);
  if (path) return <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0 fill-current"><path d={path} /></svg>;
  const Icon = match(fallbacks, name) ?? Code;
  return <Icon className="size-7 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
}

export function TechList({ items }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2.5">
      {items.map((name) => (
        <li key={name} className="flex min-h-28 flex-col justify-between gap-4 rounded-[4px] bg-mist p-4 transition-colors duration-200 hover:bg-mint">
          <TechIcon name={name} />
          <span className="text-[0.9375rem] font-medium leading-tight">{name}</span>
        </li>
      ))}
    </ul>
  );
}
