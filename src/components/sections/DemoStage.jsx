import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import { useReducedMotion } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

/*
 * A demo running by itself, as a picture of it that is always up to date. The real app, drawn at its own size
 * then scaled down: it is only mounted near the screen, only plays on screen, and cannot be touched here.
 * On a narrow screen a computer app shows its phone version, which stays readable.
 */
export function DemoStage({ demo, title, className }) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const approach = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "500px" });
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
    for (const observer of [size, approach, watch]) observer.observe(box.current);
    return () => {
      for (const observer of [size, approach, watch]) observer.disconnect();
    };
  }, []);

  const { App, phone, id } = demo;
  const narrow = !phone && width > 0 && width < 560;
  const appWidth = narrow ? 420 : demo.width;
  const appHeight = narrow ? 560 : demo.height;
  const scaled = (scale, w, h, content) => (
    <div inert className="flex-none" style={{ width: w * scale, height: h * scale }}>
      <div className="origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>{near && <Suspense fallback={null}>{content}</Suspense>}</div>
    </div>
  );
  const playing = seen && !reduced;
  const handset = (scale, props) => scaled(scale, 414, 804, <PhoneFrame className="aspect-auto h-full">{<App {...props} />}</PhoneFrame>);

  return (
    <Link to={`/demo/${id}`} aria-label={t(`Essayer : ${title.toLowerCase()}`, `Try: ${title.toLowerCase()}`)} className={cn("group block", className)}>
      <div ref={box}>
        {width > 0 && (phone ? (
          <div className="flex items-center justify-center gap-[5%] overflow-hidden rounded-br-[7rem] bg-haze py-8 md:py-12">
            {width >= 820 && handset(0.56, { start: demo.sides[0] })}
            {handset(0.72, { auto: playing })}
            {width >= 820 && handset(0.56, { start: demo.sides[1] })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-control bg-navy shadow-float">
            <div aria-hidden="true" className="flex h-7 items-center gap-1.5 px-3 md:h-9 md:px-4">
              {[0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-line-inverse md:size-2.5" />)}
            </div>
            <div className="overflow-hidden bg-white">{scaled(width / appWidth, appWidth, appHeight, <App auto={playing} />)}</div>
          </div>
        ))}
      </div>
      <span className="mt-6 inline-flex items-center gap-4 text-lead font-medium">
        {t(`Essayer : ${title.toLowerCase()}`, `Try: ${title.toLowerCase()}`)}
        <span className="grid size-11 place-items-center rounded-l-[4px] rounded-r-full bg-mint transition-colors duration-200 group-hover:bg-emerald group-hover:text-on-accent">
          <ArrowRight className="size-5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
