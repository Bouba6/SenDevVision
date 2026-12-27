import { cn } from "@/lib/utils";

/* Places a cut-out portrait so the head always has the same size and position.
   headTop / headSize are fractions of the container height; the head grows
   slightly when needed so the photo always reaches the bottom edge. A photo that kept its
   background (`cut: false`) fills the container instead. */
export function Portrait({ member, headTop = 0.2, headSize = 0.44, className }) {
  const { cx, top, chin } = member.frame;
  if (member.cut === false) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <img src={member.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${cx * 100}% ${top * 100}%` }} />
      </div>
    );
  }
  const height = Math.max(headSize / (chin - top), (1 - headTop) / (1 - top));
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={member.image}
        alt=""
        loading="lazy"
        className="absolute left-1/2 max-w-none"
        style={{
          height: `${height * 100}%`,
          top: `${(headTop - top * height) * 100}%`,
          transform: `translateX(${-cx * 100}%)`,
        }}
      />
    </div>
  );
}
