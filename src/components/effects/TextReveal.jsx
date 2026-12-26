/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useRef } from "react";

/** Words darken one by one as the paragraph scrolls through the viewport. */
export function TextReveal({ children, className }) {
  const target = useRef(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.85", "end 0.45"] });
  const reduced = useReducedMotion();
  const words = children.split(" ");

  return (
    <p ref={target} className={cn("text-[clamp(1.75rem,1.1rem+2.6vw,3.25rem)] font-semibold leading-[1.18] tracking-[-0.025em]", className)}>
      {reduced ? children : words.map((word, index) => <Word key={index} progress={scrollYProgress} range={[index / words.length, (index + 1) / words.length]}>{word}</Word>)}
    </p>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span> </>;
}
