import { cn } from "@/lib/utils";

/* One stretch of string, 200 wide, repeated across the page. Objects hang at three heights of the curve. */
const spots = [[28, 13], [76, 21], [124, 21], [172, 13]];
const delay = (index) => ({ animationDelay: `${(index % 5) * -0.55}s` });

const bulbColors = ["#e5484d", "#f5c451", "#34d399", "#f4f7fb"];
const Bulbs = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <rect x="-3" y="-1" width="6" height="6" fill="#4d6b60" />
    <circle cy="12" r="13" fill={bulbColors[index]} opacity=".2" className="glow" style={delay(index)} />
    <path d="M-4.5 5H4.5C8 11 5 19 0 21C-5 19 -8 11 -4.5 5Z" fill={bulbColors[index]} className="glow" style={delay(index)} />
  </g>
));

const STAR = "M0 0L2.9 6.1L9.5 7L4.7 11.7L5.9 18.3L0 15.1L-5.9 18.3L-4.7 11.7L-9.5 7L-2.9 6.1Z";
const Stars = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <g className="sway" style={delay(index)}>
      <path d="M0 -1V7" stroke="#8a733a" strokeWidth="1.5" />
      <path d={STAR} transform={`translate(0 5) scale(${index % 2 ? 0.8 : 1})`} fill={index % 2 ? "#fff3d0" : "#e8b949"} />
    </g>
  </g>
));

const flagColors = ["#00853f", "#fdef42", "#e31b23"];
const Flags = () => [16, 44, 72, 100, 128, 156, 184].map((x, index) => (
  <path
    key={x}
    d="M-12 0H12L0 24Z"
    transform={`translate(${x} ${4 + 17 * (1 - ((x - 100) / 100) ** 2)}) rotate(${(100 - x) * 0.17})`}
    fill={flagColors[index % 3]}
  />
));

const Lanterns = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <g className="sway" style={delay(index)}>
      <path d="M0 -1V8" stroke="#8d7b46" strokeWidth="1.5" />
      {index % 2 ? (
        <path d="M5 8A12 12 0 1 0 12 26A9.5 9.5 0 1 1 5 8Z" fill="#f0c75e" />
      ) : (
        <>
          <path d="M-6 12L0 7L6 12Z" fill="#f0c75e" />
          <path d="M-7 12H7L9 24L5 31H-5L-9 24Z" fill="#f0c75e" />
          <path d="M-4 15H4L5.5 24L3 28H-3L-5.5 24Z" fill="#fff3d0" className="glow" style={delay(index)} />
        </>
      )}
    </g>
  </g>
));

/* Eight-pointed stars, two squares turned by 45 degrees. */
const Rosettes = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <g className="sway" style={delay(index)}>
      <path d="M0 -1V8" stroke="#a98a44" strokeWidth="1.5" />
      <g transform="translate(0 18)" fill={index % 2 ? "#0f8a6a" : "#d2a03a"}>
        <path d="M-8 -8H8V8H-8Z" />
        <path d="M-8 -8H8V8H-8Z" transform="rotate(45)" />
        <circle r="4" fill="#fdfbf6" />
      </g>
    </g>
  </g>
));

const Ribbons = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y - 1})`}>
    <g className="sway" style={delay(index)} fill="none" stroke={index % 2 ? "#f7a8c4" : "#e8447f"} strokeWidth="5">
      <path d="M-8 29L5 9C8 3 4 0.5 0 0.5C-4 0.5 -8 3 -5 9L8 29" />
    </g>
  </g>
));

const shirtColors = [["#00853f", "#fdef42"], ["#fdef42", "#00853f"], ["#ffffff", "#00853f"], ["#e31b23", "#ffffff"]];
const Jerseys = () => spots.map(([x, y], index) => (
  <g key={x} transform={`translate(${x} ${y - 2})`}>
    <g className="sway" style={delay(index)}>
      <path d="M-6 1L-15 8L-11 15L-8 13V30H8V13L11 15L15 8L6 1A6 5 0 0 1 -6 1Z" fill={shirtColors[index][0]} stroke="#06301b" strokeWidth="1.2" />
      <text y="23" fontSize="11" fontWeight="700" textAnchor="middle" fill={shirtColors[index][1]}>{[10, 7, 12, 9][index]}</text>
    </g>
  </g>
));

const kinds = {
  magal: [Rosettes, "#a98a44"],
  "octobre-rose": [Ribbons, "#c98aa5"],
  lions: [Jerseys, "#48634f"],
  noel: [Bulbs, "#4d6b60"],
  "nouvel-an": [Stars, "#8a733a"],
  independance: [Flags, "#8791a5"],
  korite: [Lanterns, "#8d7b46"],
};

/* Hangs under the header at the top of the page, and folds away on scroll. */
export function Garland({ id, hidden }) {
  if (!kinds[id]) return null;
  const [Items, string] = kinds[id];
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-full -z-10 flex overflow-hidden transition-[translate,visibility] duration-500 ease-brand",
        hidden && "invisible -translate-y-full [&_*]:animate-none!"
      )}
    >
      {Array.from({ length: 14 }, (_, index) => (
        <svg key={index} viewBox="0 0 200 56" className="h-[42px] w-[150px] shrink-0 lg:h-[56px] lg:w-[200px]">
          <path d="M0 4Q100 38 200 4" fill="none" stroke={string} strokeWidth="1.5" />
          <Items />
        </svg>
      ))}
    </div>
  );
}
