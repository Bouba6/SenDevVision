import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";

/* Closing block in the shape of the whole logo: the title in the upper form, the text and buttons in the lower one.
   The three forms come together as the block scrolls in. */
export function LogoCall({ title, children, actions }) {
  const reduced = useReducedMotion();
  const block = useRef(null);
  const { scrollYProgress } = useScroll({ target: block, offset: ["start end", "center 0.62"] });
  const upper = useTransform(scrollYProgress, [0.1, 0.8], ["-70%", "0%"]);
  const lower = useTransform(scrollYProgress, [0.2, 0.9], ["70%", "0%"]);
  const drop = useTransform(scrollYProgress, [0.45, 1], ["-190%", "0%"]);
  const turn = useTransform(scrollYProgress, [0.45, 1], [-60, 0]);
  const move = (style) => (reduced ? undefined : style);

  return (
    <section ref={block} className="section-y relative overflow-clip">
      <div className="shell">
        <div className="logo-call">
          <motion.div style={move({ x: upper })} className="logo-call-upper on-ink bg-navy text-white">
            <h2 className="text-title max-w-[13em] lg:text-display">{title}</h2>
          </motion.div>
          <motion.span style={move({ y: drop, rotate: turn })} className="logo-call-vee" aria-hidden="true" />
          <motion.div style={move({ x: lower })} className="logo-call-lower on-light bg-emerald">
            <p className="max-w-lg text-lead">{children}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">{actions}</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
