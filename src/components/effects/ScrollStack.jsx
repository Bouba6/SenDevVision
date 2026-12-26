/* Adapted from Trove (github.com/Bouba6/trove-ui). */
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/* First card pins just under the site header. */
const TOP = 104;

/** Cards pin and pile up. Each one shrinks slightly as the next covers it. */
export function ScrollStack({ items }) {
  const target = useRef(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end end"] });

  return (
    <ol ref={target} className="relative">
      {items.map((item, index) => <StackItem key={index} index={index} count={items.length} progress={scrollYProgress}>{item}</StackItem>)}
    </ol>
  );
}

function StackItem({ index, count, progress, children }) {
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * 0.045]);
  return (
    <li className="sticky pb-8" style={{ top: TOP + index * 14 }}>
      <motion.div style={{ scale, transformOrigin: "50% 0%" }}>{children}</motion.div>
    </li>
  );
}
