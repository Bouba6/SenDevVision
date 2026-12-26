const between = (low, high) => low + Math.random() * (high - low);
const colors = ["#e8b949", "#fff3d0", "#ff7a59", "#34d399", "#9db7ff"];
const pick = () => colors[Math.floor(Math.random() * colors.length)];

function burst(x, y, scale) {
  const color = pick();
  const second = pick();
  return Array.from({ length: 54 }, (_, index) => {
    const angle = (index / 54) * Math.PI * 2;
    const speed = (index % 2 ? between(120, 150) : between(60, 90)) * scale;
    return { x, y, velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed, life: 1, color: index % 2 ? color : second };
  });
}

export const newShow = () => ({ next: 0, rockets: [], sparks: [] });

/*
 * Rockets rise, then open. Only while the top of the page is in view.
 * `place` gives, from 0 to 1, where the next rocket goes; `ground` is where it starts.
 */
export function drawFireworks(show, { context, width, height, delta, time }, { place = () => between(0.08, 0.95), ground = 1 } = {}) {
  if (time > show.next && window.scrollY < height * 0.6) {
    show.next = time + between(0.7, 1.8);
    show.rockets.push({ x: place() * width, y: height * ground, top: between(0.14, 0.42) * height });
  }
  show.rockets = show.rockets.filter((rocket) => {
    rocket.y -= (rocket.y - rocket.top + 60) * 1.9 * delta;
    context.globalAlpha = 0.8;
    context.fillStyle = "#fff3d0";
    context.fillRect(rocket.x - 1, rocket.y, 2, 14);
    if (rocket.y > rocket.top) return true;
    show.sparks.push(...burst(rocket.x, rocket.y, Math.min(1.25, width / 900 + 0.35)));
    return false;
  });
  context.lineWidth = 3;
  context.lineCap = "round";
  show.sparks = show.sparks.filter((spark) => {
    const slow = Math.exp(-1.5 * delta);
    spark.velocityX *= slow;
    spark.velocityY = spark.velocityY * slow + 42 * delta;
    spark.x += spark.velocityX * delta;
    spark.y += spark.velocityY * delta;
    spark.life -= delta / 1.9;
    if (spark.life <= 0) return false;
    context.globalAlpha = Math.sqrt(spark.life);
    context.strokeStyle = spark.color;
    context.beginPath();
    context.moveTo(spark.x, spark.y);
    context.lineTo(spark.x - spark.velocityX * 0.14, spark.y - spark.velocityY * 0.14);
    context.stroke();
    return true;
  });
}
