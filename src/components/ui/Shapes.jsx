/* Shared clip paths. Rendered once, in the layout. */
export function ShapeDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="sdv-form-a" clipPathUnits="objectBoundingBox">
          {/* M23 0 H45 L68 46 H23 A23 23 0 0 1 23 0, scaled from 68x46 */}
          <path transform="scale(0.0147059 0.0217391)" d="M23 0H45L68 46H23A23 23 0 0 1 23 0Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
