import stock from "@/assets/projects/stock.webp";
import stockLarge from "@/assets/projects/stock-large.webp";
import stockPhone from "@/assets/projects/stock-phone.webp";
import credit from "@/assets/projects/credit.webp";
import creditLarge from "@/assets/projects/credit-large.webp";
import creditPhone from "@/assets/projects/credit-phone.webp";
import { useContent } from "@/lib/content";
import { cn } from "@/lib/utils";

const captures = {
  stock: { screen: stock, large: stockLarge, phone: stockPhone },
  credit: { screen: credit, large: creditLarge, phone: creditPhone },
};

/* A computer with its phone in front, on the round form of the logo. Styles: .devices in index.css. */
function Devices({ id, alt, flipped }) {
  const { screen, large, phone } = captures[id];
  return (
    <div className={cn("devices", flipped && "devices-flipped")}>
      <span className="devices-arc" aria-hidden="true" />
      <div className="device-screen">
        <img src={screen} srcSet={`${screen} 1500w, ${large} 2200w`} sizes="(width >= 64rem) 60vw, 92vw" alt={alt} width="1500" height="938" loading="lazy" />
      </div>
      <div className="device-phone">
        <img src={phone} alt="" width="480" height="1039" loading="lazy" />
      </div>
    </div>
  );
}

/* Real screens of software built by the team. The data on them is fictional. */
export function ProjectShowcase() {
  const { projects } = useContent();
  return (
    <ul className="space-y-[clamp(5rem,10vw,9rem)]">
      {projects.map(({ id, title, text, points, alt }, index) => {
        const flipped = index % 2 === 1;
        return (
          <li
            key={id}
            className={cn("grid items-center gap-x-[clamp(2.5rem,4vw,4rem)] gap-y-10", flipped ? "lg:grid-cols-[20rem_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_20rem]")}
          >
            <Devices id={id} alt={alt} flipped={flipped} />
            <div className={cn(flipped && "lg:order-first")}>
              <h3 className="text-balance text-title">{title}</h3>
              <p className="mt-5 text-lead text-slate">{text}</p>
              <ul className="mt-8 border-t border-line">
                {points.map((point) => (
                  <li key={point} className="flex items-baseline gap-3 border-b border-line py-3.5 font-medium">
                    <span className="vee" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
