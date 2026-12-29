import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/hooks";
import { cutOut } from "@/lib/teamChanges";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

/* Group photo made from the eight cut-outs, from left to right:
   x = place on the row (0-1), up = height of the chin above the floor, in heads, size = scale of the head,
   depth = 1 at the back, 5 at the front,
   near = furthest distance from Birane, in heads. Assane's photo is narrow: Birane and Ameth
   hide its sides, so these three stay close on every screen. */
const poses = {
  henri: { x: 0.075, up: 0.55, size: 1, depth: 4 },
  ibnoul: { x: 0.18, up: 1.45, size: 1, depth: 2 },
  ousseynou: { x: 0.295, up: 0.5, size: 1, depth: 5 },
  sadikh: { x: 0.4, up: 1.22, size: 1.05, depth: 1 },
  birane: { x: 0.52, up: 0.62, size: 1, depth: 3 },
  assane: { x: 0.665, near: 0.832, up: 1.22, size: 1.05, depth: 2 },
  ameth: { x: 0.81, near: 1.664, up: 0.6, size: 1, depth: 5 },
  sidy: { x: 0.9, up: 1.55, size: 0.95, depth: 1 },
};
const order = Object.keys(poses);

const leftOf = ({ x, near }) => (near ? `min(${x * 100}cqw, ${poses.birane.x * 100}cqw + var(--head) * ${near})` : `${x * 100}%`);

const placeOf = ({ id, frame }) => {
  const { up, size } = poses[id];
  const height = size / (frame.chin - frame.top); // in heads
  return {
    left: leftOf(poses[id]),
    width: `calc(var(--head) * ${height * frame.ratio})`,
    height: `calc(var(--head) * ${height})`,
    bottom: `calc(var(--head) * ${up - (1 - frame.chin) * height})`,
    marginLeft: `calc(var(--head) * ${-frame.cx * height * frame.ratio})`,
  };
};

/* The upper half of the logo, stretched across the page, with the team standing in front of it. */
export function TeamHero({ team, onSelect, onMeet }) {
  const { t } = useLanguage();
  const [active, setActive] = useState(null);
  const reduced = useReducedMotion();
  const mark = useRef(null);
  const members = order.map((id) => team.find((member) => member.id === id));

  const follow = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    mark.current.style.setProperty("--lean", (event.clientX / window.innerWidth - 0.5).toFixed(3));
  };

  return (
    <section className="team-hero" onPointerMove={follow}>
      <div className="shell">
        <h1 className="text-[clamp(2.25rem,6vw,5rem)] leading-[1.02] tracking-[-0.032em]">
          <span className="hero-line"><span>{t("Huit développeurs,", "Eight developers,")}</span></span>{" "}
          <span className="hero-line"><span style={{ animationDelay: "0.1s" }}>{t("une aventure née à\u00a0l'école", "one adventure born at\u00a0school")}</span></span>
        </h1>
        <div className="hero-side mt-6 flex flex-col gap-x-14 gap-y-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl text-lead text-slate">
            {t(
              "Diplômés en génie logiciel, nous avons appris à travailler ensemble avant de travailler pour vous. Choisissez un visage pour faire connaissance.",
              "Software engineering graduates, we learned to work together before working for you. Pick a face to get to know us."
            )}
          </p>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button to="/contact">{t("Démarrer un projet", "Start a project")}</Button>
            <Button variant="outline" onClick={onMeet}>{t("Rencontrer l'équipe", "Meet the team")}</Button>
          </div>
        </div>
      </div>

      <div ref={mark} className="team-mark on-light">
        <div className="team-bar bg-mint" />
        <span className="team-vee" aria-hidden="true" />
        <div className="team-crew" aria-hidden="true">
          <div className="team-row">
            {members.map((member, index) => {
              const photo = cutOut(member);
              const { depth } = poses[member.id];
              return (
                <div key={member.id} className="team-mate" style={{ ...placeOf(photo), zIndex: depth, "--depth": depth - 3, animationDelay: `${0.5 + Math.abs(index - 3.5) * 0.07}s` }}>
                  <img src={photo.image} alt="" className={cn("size-full max-w-none", active !== member.id && "grayscale")} />
                </div>
              );
            })}
          </div>
        </div>
        <ul className="team-row z-10">
          {members.map((member) => {
            const { up, size } = poses[member.id];
            return (
              <li key={member.id}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`${t("Découvrir", "Meet")} ${member.name}`}
                  onClick={() => onSelect(team.indexOf(member))}
                  onPointerEnter={() => setActive(member.id)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(member.id)}
                  onBlur={() => setActive(null)}
                  className="team-face"
                  style={{ left: leftOf(poses[member.id]), bottom: `calc(var(--head) * ${up - 0.1})`, height: `calc(var(--head) * ${size * 1.15})` }}
                >
                  <span className={cn("team-tag", active === member.id && "opacity-100")} aria-hidden="true">{member.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
