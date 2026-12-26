import { cn } from "@/lib/utils";
import { EMERALD, INK, MINT } from "./primitives";

/* One familiar object per value, in the brand colors. */
const marks = {
  Innovation: (
    <>
      <path d="M36 70A29 29 0 1 1 60 70V74H36Z" fill={MINT} />
      <path d="M33 34H63L48 64Z" fill={EMERALD} />
      <path d="M36 78H60V84A12 12 0 0 1 36 84Z" fill={INK} />
      <path d="M48 0V9M10 13L17 20M86 13L79 20M2 46H11M94 46H85" stroke={INK} strokeWidth="5" />
    </>
  ),
  Excellence: (
    <>
      <path d="M26 52L14 94L32 86L42 96L50 62ZM70 52L82 94L64 86L54 96L46 62Z" fill={INK} />
      <circle cx="48" cy="36" r="35" fill={EMERALD} />
      <circle cx="48" cy="36" r="26" fill={MINT} />
      <path d="M48 17L53.6 29.2L67 30.8L57.1 39.9L59.8 53.1L48 46.5L36.2 53.1L38.9 39.9L29 30.8L42.4 29.2Z" fill={INK} />
    </>
  ),
  Collaboration: (
    <>
      <circle cx="28" cy="25" r="15" fill={INK} />
      <circle cx="68" cy="25" r="15" fill={EMERALD} />
      <path d="M0 78A30 30 0 0 1 60 78Z" fill={INK} />
      <path d="M36 78A30 30 0 0 1 96 78Z" fill={EMERALD} />
      <path d="M36 78A30 30 0 0 1 48 54A30 30 0 0 1 60 78Z" fill={MINT} />
    </>
  ),
  "Durabilité": (
    <>
      <path d="M48 92V42" stroke={INK} strokeWidth="6" />
      <path d="M45 62A35 35 0 0 1 10 27A35 35 0 0 1 45 62Z" fill={INK} />
      <path d="M10 27H20A25 35 0 0 1 45 62H42A32 35 0 0 1 10 27Z" fill={INK} />
      <path d="M51 48V38A34 34 0 0 1 85 4V14A34 34 0 0 1 51 48Z" fill={EMERALD} />
      <path d="M20 92H76" stroke={MINT} strokeWidth="8" />
    </>
  ),
  Adaptation: (
    <>
      <rect x="2" y="10" width="68" height="50" rx="5" fill={INK} />
      <path d="M8 16H64V54H8Z" fill={MINT} />
      <path d="M28 60H44V72H54V79H18V72H28Z" fill={INK} />
      <rect x="54" y="32" width="38" height="60" rx="6" fill={INK} />
      <path d="M60 39H86V82H60Z" fill={EMERALD} />
    </>
  ),
  Passion: (
    <>
      <path d="M48 90L10 50A23 23 0 0 1 48 24A23 23 0 0 1 86 50Z" fill={EMERALD} />
      <path d="M24 44A11 11 0 0 1 35 32" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  Impact: (
    <>
      <circle cx="42" cy="54" r="40" fill={INK} />
      <circle cx="42" cy="54" r="29" fill={MINT} />
      <circle cx="42" cy="54" r="17" fill={INK} />
      <circle cx="42" cy="54" r="6" fill={MINT} />
      <path d="M42 54L78 18" stroke={EMERALD} strokeWidth="6" />
      <path d="M68 28V12L80 0V16H96L84 28Z" fill={EMERALD} />
    </>
  ),
};

export function ValueMark({ name, className }) {
  return <svg viewBox="0 0 96 96" aria-hidden="true" className={cn("art block", className)}>{marks[name]}</svg>;
}
