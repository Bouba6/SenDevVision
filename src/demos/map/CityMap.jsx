import { beach, buildings, lanes, land, park, streets } from "./city";
import "./map.css";

/* The district, seen by a camera placed at `x`, `y`. Colors come from the CSS variables of the app that shows it. */
export function CityMap({ x, y, zoom = 1, className = "", label, children }) {
  return (
    <svg className={`city ${className}`} viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <g className="city-camera" style={{ transform: `scale(${zoom}) translate(${-x}px, ${-y}px)` }}>
        <path className="city-land" d={land} />
        <path className="city-beach" d={beach} />
        <path className="city-park" d={park} />
        {buildings.map((d, tone) => <path key={tone} className={`city-building tone-${tone}`} d={d} />)}
        <path className="city-lane" d={lanes} />
        <path className="city-edge" d={streets.small} />
        <path className="city-edge large" d={streets.large} />
        <path className="city-street" d={streets.small} />
        <path className="city-street large" d={streets.large} />
        {children}
      </g>
    </svg>
  );
}

export function RouteLine({ route, share = 0 }) {
  return (
    <>
      <path className="city-route under" d={route.d} />
      <path className="city-route" d={route.d} pathLength="1" style={{ strokeDasharray: 1, strokeDashoffset: -share }} />
    </>
  );
}
