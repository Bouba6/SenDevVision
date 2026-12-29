import stock from "@/assets/projects/stock.webp";
import stockPhone from "@/assets/projects/stock-phone.webp";
import credit from "@/assets/projects/credit.webp";
import creditPhone from "@/assets/projects/credit-phone.webp";
import site from "@/assets/projects/site.webp";
import sitePhone from "@/assets/projects/site-phone.webp";
import { cn } from "@/lib/utils";

const screens = { stock: [stock, stockPhone], credit: [credit, creditPhone], site: [site, sitePhone] };

/* Real screens of something built by the team: a computer, with a phone on the right, or on the left when `flipped`. */
export function Screens({ id, alt, flipped, eager, className }) {
  const [screen, phone] = screens[id];
  const loading = eager ? "eager" : "lazy";
  return (
    <div className={cn("relative pb-[7%]", flipped ? "pl-[9%]" : "pr-[9%]", className)}>
      <img src={screen} alt={alt} width="1500" height="938" loading={loading} className="block h-auto w-full rounded-lg border border-line shadow-float" />
      <img
        src={phone}
        alt=""
        width="480"
        height="1039"
        loading={loading}
        className={cn("absolute bottom-0 h-auto w-[21%] rounded-[clamp(0.5rem,1.6vw,1.25rem)] border-[clamp(2px,0.4vw,5px)] border-line-strong shadow-float", flipped ? "left-0" : "right-0")}
      />
    </div>
  );
}
