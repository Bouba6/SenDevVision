import { drawings } from "@/data/en/drawings";
import { useLanguage } from "@/lib/language";

/* Drawing kit shared by every illustration: brand colors and UI fragments. */
export const INK = "var(--color-ink)";
export const EMERALD = "var(--color-emerald)";
export const MINT = "var(--color-mint)";
export const HAZE = "var(--color-haze)";
export const MIST = "var(--color-mist)";
export const LINE = "#b9c6d8";
export const WHITE = "#fff";

export const Bar = ({ x, y, w, h = 8, fill = LINE }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />
);

/* Real words inside the drawings, in French here and in English in data/en/drawings.js. Keep them short, and 17 units or more to stay readable on phones. */
export const T = ({ x, y, size = 18, fill = INK, bold = true, end, middle, mono, children }) => {
  const { language } = useLanguage();
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={bold ? 600 : 500}
      fill={fill}
      textAnchor={middle ? "middle" : end ? "end" : "start"}
      fontFamily={mono ? "ui-monospace, Menlo, monospace" : undefined}
      xmlSpace="preserve"
    >
      {(language === "en" && drawings[children.replace("\u00a0", " ")]) || children}
    </text>
  );
};

/* Button in the brand form: square left, half-round right. */
export function Pill({ x, y, w, h = 36, size = 17, fill = INK, color = WHITE, children }) {
  return (
    <g>
      <path d={`M${x} ${y}H${x + w - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w - h / 2} ${y + h}H${x}Z`} fill={fill} />
      <T x={x + (w - h / 6) / 2} y={y + h / 2 + size * 0.35} size={size} fill={color} middle>{children}</T>
    </g>
  );
}

/* Objects, drawn in a 60x60 box. */
const at = (x, y, size) => `translate(${x} ${y}) scale(${size / 60})`;
export const Shirt = ({ x, y, size = 60, fill = EMERALD }) => (
  <path transform={at(x, y, size)} d="M20 4L2 14L10 28L16 25V58H44V25L50 28L58 14L40 4A10 9 0 0 1 20 4Z" fill={fill} />
);
export const Bag = ({ x, y, size = 60, fill = INK }) => (
  <g transform={at(x, y, size)}>
    <path d="M8 20H52L56 58H4Z" fill={fill} />
    <path d="M20 28V14A10 10 0 0 1 40 14V28" fill="none" stroke={EMERALD} strokeWidth="5" />
  </g>
);
export const Mug = ({ x, y, size = 60, fill = EMERALD }) => (
  <g transform={at(x, y, size)}>
    <path d="M42 22H48A9 9 0 0 1 48 42H42" fill="none" stroke={fill} strokeWidth="6" />
    <path d="M6 12H44V44A10 10 0 0 1 34 54H16A10 10 0 0 1 6 44Z" fill={fill} />
  </g>
);
export const Card = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <rect y="10" width="60" height="42" rx="5" fill={INK} />
    <path d="M0 20H60V30H0Z" fill={EMERALD} />
    <rect x="8" y="38" width="18" height="6" fill={WHITE} />
  </g>
);
export const Box = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <path d="M4 16H56V56H4Z" fill={EMERALD} />
    <path d="M10 4H50L56 16H4Z" fill={INK} />
    <path d="M24 16H36V32H24Z" fill={INK} />
  </g>
);
export const Truck = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <path d="M0 12H36V46H0Z" fill={EMERALD} />
    <path d="M36 22H49L60 34V46H36Z" fill={INK} />
    {[14, 46].map((cx) => <circle key={cx} cx={cx} cy="47" r="7.5" fill={INK} stroke={WHITE} strokeWidth="3" />)}
  </g>
);
export const Model = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <path d="M10 9L48 30M10 30H48M10 51L48 30" fill="none" stroke={INK} strokeWidth="4" />
    {[9, 30, 51].map((cy) => <circle key={cy} cx="10" cy={cy} r="8" fill={INK} />)}
    <circle cx="46" cy="30" r="13" fill={EMERALD} />
  </g>
);
/* Cloud, 100x64. */
export const CLOUD = "M24 64A22 22 0 0 1 21 20.2A30 30 0 0 1 76 18.4A23 23 0 0 1 77 64Z";
export const Globe2D = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <rect y="6" width="60" height="48" rx="5" fill={INK} />
    <path d="M5 18H55V49H5Z" fill={WHITE} />
    <path d="M10 24H30V44H10Z" fill={EMERALD} />
    <path d="M35 27H50M35 35H50M35 43H45" stroke={INK} strokeWidth="4" />
  </g>
);
export const Mobile = ({ x, y, size = 60 }) => (
  <g transform={at(x, y, size)}>
    <rect x="13" width="34" height="60" rx="6" fill={INK} />
    <path d="M18 8H42V48H18Z" fill={WHITE} />
    <path d="M22 13H38V27H22Z" fill={EMERALD} />
    <path d="M22 34H38M22 41H32" stroke={INK} strokeWidth="4" />
  </g>
);

export function Browser({ x, y, w, h, url, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="9" fill={WHITE} />
      <path d={`M0 28V9A9 9 0 0 1 9 0H${w - 9}A9 9 0 0 1 ${w} 9V28Z`} fill={INK} />
      {[16, 30, 44].map((cx) => <circle key={cx} cx={cx} cy="14" r="4" fill={WHITE} opacity=".45" />)}
      {url
        ? <T x={w / 2} y={19.5} size={15} fill={WHITE} bold={false} middle>{url}</T>
        : <rect x={w * 0.32} y="8" width={w * 0.4} height="12" rx="6" fill={WHITE} opacity=".16" />}
      {children}
    </g>
  );
}

export function Phone({ x, y, w, h, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={w * 0.15} fill={INK} />
      <rect x="7" y="7" width={w - 14} height={h - 14} rx={w * 0.11} fill={WHITE} />
      <rect x={w / 2 - w * 0.14} y="14" width={w * 0.28} height="8" rx="4" fill={INK} />
      {children}
    </g>
  );
}

/* A person built from the logo's forms: round head, half-round shoulders. */
export function Person({ x, y, size = 80, fill = INK, head = fill }) {
  const r = size / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={r} cy={size * 0.3} r={size * 0.25} fill={head} />
      <path d={`M0 ${size * 1.12}A${r} ${r} 0 0 1 ${size} ${size * 1.12}Z`} fill={fill} />
    </g>
  );
}

export const Check = ({ x, y, size = 20, fill = EMERALD }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
    <circle cx="10" cy="10" r="10" fill={fill} />
    <path d="M5.5 10.3L8.7 13.4L14.5 7.2" fill="none" stroke={INK} strokeWidth="2.4" />
  </g>
);
