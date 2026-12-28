import mission from "@/assets/about/mission.webp";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

/* Photo of "Notre mission". Author: src/assets/about/CREDITS.md */
export function GuidePhoto({ className }) {
  const { t } = useLanguage();
  return (
    <div className={cn("relative", className)}>
      <div className="scene-wipe aspect-[4/3] overflow-hidden rounded-br-[clamp(4rem,10vw,9rem)] bg-haze">
        <img
          src={mission}
          alt={t("Cinq personnes en réunion autour d'une table, avec des ordinateurs portables", "Five people in a meeting around a table, with laptops")}
          width="1400"
          height="1050"
          loading="lazy"
          decoding="async"
          className="scene-settle size-full object-cover"
        />
      </div>
      <span className="vee scene-drop absolute -top-4 left-[8%] !size-14 lg:-top-6 lg:!size-24" aria-hidden="true" />
    </div>
  );
}
