import { clientOf, productOf } from "./state";
import { modes, stages } from "./data";

export function Avatar({ id }) {
  const { name, tone } = clientOf[id];
  const letters = name.split(" ").filter((word) => /^[A-ZÉ]/.test(word)).slice(-2).map((word) => word[0]).join("");
  return <span className="erp-avatar" style={{ background: tone }} aria-hidden="true">{letters}</span>;
}

export function Photos({ lines, max = 4 }) {
  const ids = Object.keys(lines);
  return <span className="erp-photos">{ids.slice(0, max).map((id) => <img key={id} src={productOf[id].photo} alt="" />)}{ids.length > max && <i>+{ids.length - max}</i>}</span>;
}

export const Stage = ({ stage, t }) => <span className={`erp-stage ${stage}`}>{t(...stages.find(([id]) => id === stage)[1])}</span>;
export const Mode = ({ mode, t }) => <span className={`erp-mode ${mode}`}>{t(...modes.find(([id]) => id === mode)[1])}</span>;

/* What is on the shelf, against the room there is. The notch is the level where one orders again. */
export function Level({ stock, coming, product }) {
  return (
    <span className={`erp-level${stock < product.min ? " low" : ""}`} aria-hidden="true">
      <i style={{ width: `${Math.min(100, (stock / product.room) * 100)}%` }} />
      <i className="coming" style={{ width: `${Math.min(100 - (stock / product.room) * 100, (coming / product.room) * 100)}%` }} />
      <b style={{ left: `${(product.min / product.room) * 100}%` }} />
    </span>
  );
}
