import { Portrait } from "@/components/ui/Portrait";
import { cutOut } from "@/lib/teamChanges";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

/* The logo, filled with the seven portraits: three in the upper form, four in the lower one.
   Lengths are hundredths of the width (cqw). H is the height of a form; every cut follows the 2:1 slope of the logo. */
const H = 37;
const SLOPE = H / 2;
const GAP = 1.2;

const down = (width) => `polygon(0 0, ${width}cqw 0, 100% 100%, ${SLOPE}cqw 100%)`;
const up = (width) => `polygon(${SLOPE}cqw 0, 100% 0, ${width}cqw 100%, 0 100%)`;

/* left and width: the box of the cell. face: where the portrait sits in it, when not the whole box. head: size of the face. */
const cells = [
  { id: "assane", left: 0, width: 15.3 + SLOPE, clip: `polygon(0 0, 15.3cqw 0, 100% 100%, 0 100%)`, face: [1.5, 27], head: 0.66, ground: "bg-mint", round: "rounded-l-full" },
  { id: "sidy", left: 15.3 + GAP, width: 19 + SLOPE, clip: down(19), ground: "bg-emerald" },
  { id: "ibnoul", left: 34.3 + 2 * GAP, width: 19 + SLOPE, clip: down(19), ground: "bg-haze" },
  { id: "ameth", lower: true, left: 0, width: 20.1 + SLOPE, clip: up(20.1), ground: "bg-haze" },
  { id: "sadikh", lower: true, left: 20.1 + GAP, width: 20.1 + SLOPE, clip: up(20.1), head: 0.58, ground: "bg-emerald" },
  { id: "ousseynou", lower: true, left: 40.2 + 2 * GAP, width: 20.1 + SLOPE, clip: up(20.1), ground: "bg-mint" },
  { id: "birane", lower: true, left: 60.3 + 3 * GAP, width: 36.1, clip: `polygon(${SLOPE}cqw 0, 100% 0, 100% 100%, 0 100%)`, face: [9, 27], head: 0.58, ground: "bg-haze", round: "rounded-r-full" },
];

export function TeamLogo({ team, className }) {
  const { t } = useLanguage();
  return (
    <div role="img" aria-label={t("Les sept membres de SenDev Vision, réunis dans la forme du logo", "The seven members of SenDev Vision, brought together in the shape of the logo")} className={cn("on-light @container", className)}>
      <div className="relative" style={{ height: `${2 * H + 3}cqw` }}>
        {cells.map(({ id, lower, left, width, clip, face = [0, width], head = 0.5, ground, round }, index) => (
          <div key={id} className="scene-rise absolute" style={{ left: `${left}cqw`, top: lower ? `${H + 3}cqw` : 0, width: `${width}cqw`, height: `${H}cqw`, clipPath: clip, animationDelay: `${index * 0.08}s` }}>
            <div className={cn("relative size-full overflow-hidden", ground, round)}>
              <div className="absolute inset-y-0" style={{ left: `${face[0]}cqw`, width: `${face[1]}cqw` }}>
                <Portrait member={cutOut(team.find((member) => member.id === id))} headTop={0.5 - head / 2} headSize={head} className="size-full !overflow-visible" />
              </div>
            </div>
          </div>
        ))}
        <span className="vee scene-drop absolute right-0 top-0" style={{ width: `${H}cqw`, height: `${H}cqw` }} aria-hidden="true" />
      </div>
    </div>
  );
}
