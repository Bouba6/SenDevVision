import { useTheme } from "@/lib/theme";

const Gift = ({ x, y, w, h, fill, ribbon }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} fill={fill} />
    <path d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} stroke={ribbon} strokeWidth="4" />
    <path d={`M${w / 2} 0L${w / 2 - 8} -7V1ZM${w / 2} 0L${w / 2 + 8} -7V1Z`} fill={ribbon} />
  </g>
);

const Flags = () => (
  <>
    {[34, 90, 146].map((x) => (
      <g key={x} transform={`translate(${x} -14)`}>
        <path d="M0 0V40" stroke="#55617a" strokeWidth="3" />
        <g transform="translate(-34 0)">
          <path d="M0 0H11.5V22H0Z" fill="#00853f" />
          <path d="M11 0H23V22H11Z" fill="#fdef42" />
          <path d="M22.5 0H34V22H22.5Z" fill="#e31b23" />
          <path d="M17 6L18.4 9.3L22 9.6L19.2 12L20.1 15.5L17 13.6L13.9 15.5L14.8 12L12 9.6L15.6 9.3Z" fill="#00853f" />
        </g>
      </g>
    ))}
  </>
);

const loads = {
  noel: (
    <>
      <path d="M22 26L44 -6L66 26Z" fill="#10b981" />
      <path d="M28 12L44 -14L60 12Z" fill="#34d399" />
      <circle cx="44" cy="-14" r="4" fill="#f5c451" />
      <Gift x={72} y={2} w={30} h={24} fill="#e5484d" ribbon="#fff" />
      <Gift x={106} y={8} w={24} h={18} fill="#f5c451" ribbon="#e5484d" />
      <Gift x={134} y={0} w={22} h={26} fill="#f4f7fb" ribbon="#10b981" />
    </>
  ),
  independance: <Flags />,
  lions: <Flags />,
  /* Bags for the pilgrimage. */
  magal: (
    <>
      <path d="M20 26V12A7 7 0 0 1 27 5H52A7 7 0 0 1 59 12V26Z" fill="#a4552f" />
      <path d="M33 5V0H46V5M20 15H59" fill="none" stroke="#6d3519" strokeWidth="3" />
      <path d="M64 10H108V26H64Z" fill="#fdfbf6" stroke="#a98a44" strokeWidth="1.5" />
      <path d="M72 10V26M80 10V26M88 10V26M96 10V26" stroke="#0f8a6a" strokeWidth="3" />
      <path d="M64 10V2A4 4 0 0 1 68 -2H104A4 4 0 0 1 108 2V10Z" fill="#d2a03a" />
      <path d="M114 26C110 12 118 6 126 5L122 -1H138L134 5C142 6 150 12 146 26Z" fill="#0f8a6a" />
    </>
  ),
};

const Wheel = ({ x }) => (
  <g transform={`translate(${x} 92)`}>
    <circle r="13" fill="#11182b" stroke="#55617a" strokeWidth="1.5" />
    <g className="wheel">
      <circle r="7" fill="#dbe4ee" />
      <path d="M0 -7V7M-7 0H7" stroke="#55617a" strokeWidth="2" />
    </g>
  </g>
);

/* Dakar's painted minibus crosses the bottom of the home page, loaded for the celebration. */
export function CarRapide() {
  const { theme } = useTheme();
  const load = loads[theme.id];
  if (!load) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden">
      <div className="drive w-28 lg:w-36">
        <svg viewBox="0 -22 208 128" className="block h-auto w-full">
          <g className="bounce-road">
            {load}
            <path d="M12 26H164" stroke="#8791a5" strokeWidth="4" />
            <path d="M8 30H160C170 30 176 36 180 46L188 62H8Z" fill="#f7c52b" />
            <path d="M8 60H188L200 66V92H8Z" fill="#1c5fd1" />
            <path d="M8 58H188L190 64H8Z" fill="#fff" />
            {[18, 52, 86, 120].map((x) => <path key={x} d={`M${x} 37H${x + 27}V55H${x}Z`} fill="#13203f" />)}
            <path d="M153 37H164C168 38 170 42 172 47L175 55H153Z" fill="#cfe3fb" />
            <text x="78" y="82" fontSize="16" fontWeight="700" textAnchor="middle" fill="#fff" letterSpacing="2">{theme.id === "lions" ? "LIONS" : "DAKAR"}</text>
            <path d="M126 70L134 78L126 86L118 78Z" fill="#f7c52b" />
            <circle cx="126" cy="78" r="3" fill="#e31b23" />
            <path d="M192 70H200V80H192Z" fill="#fff3d0" />
            <path d="M8 70H13V80H8Z" fill="#e31b23" />
          </g>
          <Wheel x={42} />
          <Wheel x={164} />
        </svg>
      </div>
    </div>
  );
}
