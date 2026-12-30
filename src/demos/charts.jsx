import { useState } from "react";
import "./charts.css";

/*
 * One line over time, and the period before it as a dashed line. The value under the pointer, or reached with the
 * arrow keys, shows above the chart. Colors: --chart, --chart-grid, --chart-text.
 */
export function LineChart({ values, before, labels, format, short = format, label, height = 220 }) {
  const [at, setAt] = useState(null);
  const step = 10 ** Math.floor(Math.log10(Math.max(...values, ...(before ?? []))));
  const top = Math.ceil(Math.max(...values, ...(before ?? [])) / (step / 2)) * (step / 2);
  const x = (index) => (index / (labels.length - 1)) * 1000;
  const y = (value) => 300 - (value / top) * 300;
  const path = (list) => `M${list.map((value, index) => `${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join("L")}`;
  const last = values.length - 1;
  const shown = at ?? last;
  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(last, Math.round(((event.clientX - box.left) / box.width) * (labels.length - 1)))));
  };
  const keys = (event) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!way) return;
    event.preventDefault();
    setAt(Math.max(0, Math.min(last, shown + way)));
  };
  const share = (shown / (labels.length - 1)) * 100;
  return (
    <figure className="chart" style={{ "--h": `${height}px` }}>
      <div className="chart-scale" aria-hidden="true">{[1, 0.5, 0].map((part) => <span key={part}>{short(top * part)}</span>)}</div>
      <div className="chart-plot" role="img" tabIndex="0" aria-label={`${label}. ${labels[shown]} : ${format(values[shown])}`} onPointerMove={move} onPointerLeave={() => setAt(null)} onKeyDown={keys} onBlur={() => setAt(null)}>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          {[0, 150, 300].map((line) => <path key={line} className="chart-grid" d={`M0 ${line}H1000`} />)}
          <path className="chart-area" d={`${path(values)}L${x(last)} 300L0 300Z`} />
          {before && <path className="chart-line before" d={path(before)} />}
          <path className="chart-line" pathLength="1" d={path(values)} />
        </svg>
        {at !== null && <i className="chart-cross" style={{ left: `${share}%` }} />}
        <i className="chart-point" style={{ left: `${share}%`, top: `${(y(values[shown]) / 300) * 100}%` }} />
        {at !== null && (
          <p className="chart-tip" style={{ left: `${share}%`, transform: `translateX(${share > 70 ? "calc(-100% - 12px)" : "12px"})` }}>
            <span>{labels[shown]}</span><b>{format(values[shown])}</b>{before && <small>{format(before[shown])}</small>}
          </p>
        )}
      </div>
      <div className="chart-days" aria-hidden="true">{labels.map((name, index) => (index % Math.ceil(labels.length / 4) === 0 ? <span key={index} style={{ left: `${(index / (labels.length - 1)) * 100}%` }}>{name}</span> : null))}</div>
    </figure>
  );
}

/* The trend of a row, no scale. */
export function Spark({ values }) {
  const top = Math.max(...values);
  const low = Math.min(...values) * 0.6;
  const place = (value, index) => `${((index / (values.length - 1)) * 96 + 2).toFixed(1)} ${(26 - ((value - low) / (top - low || 1)) * 22).toFixed(1)}`;
  const [cx, cy] = place(values.at(-1), values.length - 1).split(" ");
  return <svg className="spark" viewBox="0 0 102 30" aria-hidden="true"><path d={`M${values.map(place).join("L")}`} /><circle cx={cx} cy={cy} r="2.6" /></svg>;
}
