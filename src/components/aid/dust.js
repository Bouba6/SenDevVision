import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector3 } from "three";

const between = (low, high) => low + Math.random() * (high - low);
const GOLD = "vec3(1.0, 0.64, 0.24)";

/* A grain is a soft disc: small and bright near the focus, wide and faint away from it. */
const grain = /* glsl */ `
  varying float vLight;
  varying float vSoft;
  void main() {
    float far = length(gl_PointCoord - 0.5) * 2.0;
    float disc = 1.0 - smoothstep(1.0 - vSoft, 1.0, far);
    gl_FragColor = vec4(${GOLD} * disc * vLight, 1.0);
    #include <colorspace_fragment>
  }`;
const lens = /* glsl */ `
  uniform float uScale;
  varying float vLight;
  varying float vSoft;
  void show(vec3 place, float size, float light) {
    vec4 seen = viewMatrix * vec4(place, 1.0);
    float blur = min(1.0, abs(-seen.z - 6.4) / 3.2);
    gl_Position = projectionMatrix * seen;
    gl_PointSize = max(1.5, uScale * size * (1.0 + blur * 5.0) / -seen.z);
    vLight = light / (1.0 + blur * blur * 14.0);
    vSoft = mix(0.95, 0.75, blur);
  }`;

const cloud = (count, attributes, material) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  for (const [name, size, make] of attributes) {
    geometry.setAttribute(name, new BufferAttribute(Float32Array.from(Array.from({ length: count }, make).flat()), size));
  }
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
};
const glow = { transparent: true, depthWrite: false, blending: AdditiveBlending };

/* Dust that floats in the light during the whole scene. */
export function createDust(count) {
  const uniforms = { uTime: { value: 0 }, uScale: { value: 1 }, uShown: { value: 0 }, uLeave: { value: 0 } };
  const material = new ShaderMaterial({
    ...glow, uniforms, fragmentShader: grain,
    vertexShader: /* glsl */ `
      attribute vec3 aPlace; attribute vec4 aSeed;
      uniform float uTime, uShown, uLeave;
      ${lens}
      void main() {
        vec3 place = aPlace;
        place.y = mod(place.y + uTime * (0.02 + 0.035 * aSeed.x), 3.4) - 0.1;
        place.x += sin(uTime * 0.16 + aSeed.y * 6.3) * 0.28;
        place.z += cos(uTime * 0.12 + aSeed.z * 6.3) * 0.22;
        place += (place - vec3(0.0, 0.8, 0.0)) * uLeave * (0.5 + aSeed.w);
        float edge = smoothstep(-0.1, 0.3, place.y) * smoothstep(3.3, 2.6, place.y);
        float twinkle = 0.55 + 0.45 * sin(uTime * (0.5 + aSeed.w) + aSeed.y * 40.0);
        show(place, 0.008 + 0.012 * aSeed.x * aSeed.x, edge * twinkle * smoothstep(aSeed.z * 0.7, aSeed.z * 0.7 + 0.3, uShown) * (1.0 - uLeave) * 0.9);
      }`,
  });
  const points = cloud(count, [
    ["aPlace", 3, () => [between(-3.4, 3.4), between(0, 3.4), between(-3, 4)]],
    ["aSeed", 4, () => [Math.random(), Math.random(), Math.random(), Math.random()]],
  ], material);
  return { points, uniforms };
}

/* A burst: grains leave the ram, slow down in the air and drift down. Everything is computed by the graphics card. */
export function createBurst(count, { force = 1, life = 3.4 } = {}) {
  const uniforms = { uAge: { value: 1e3 }, uScale: { value: 1 }, uForce: { value: force }, uLife: { value: life }, uFrom: { value: new Vector3(0, 0.8, 0) } };
  const material = new ShaderMaterial({
    ...glow, uniforms, fragmentShader: grain,
    vertexShader: /* glsl */ `
      attribute vec3 aPlace; attribute vec4 aSeed;
      uniform float uAge, uForce, uLife; uniform vec3 uFrom;
      ${lens}
      void main() {
        float age = max(0.0, uAge - aSeed.w * 0.18);
        float drag = 2.1;
        vec3 place = uFrom + aPlace * vec3(0.55, 0.4, 0.45) + normalize(aPlace + vec3(0.0, 0.55, 0.12)) * (0.7 + 2.5 * aSeed.x) * uForce * (1.0 - exp(-drag * age)) / drag;
        place.y -= 0.1 * age * age;
        place.x += sin(age * 1.7 + aSeed.y * 6.3) * 0.07 * age;
        float left = 1.0 - age / (uLife * (0.55 + 0.45 * aSeed.z));
        float light = age > 0.0 && left > 0.0 ? smoothstep(0.0, 0.12, age) * left * (0.7 + 0.5 * sin(age * 9.0 + aSeed.y * 50.0)) : 0.0;
        show(place, 0.009 + 0.017 * aSeed.y * aSeed.y, light * 1.7);
        if (light <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
  });
  const points = cloud(count, [
    ["aPlace", 3, () => {
      const [turn, up] = [between(0, Math.PI * 2), between(-1, 1)];
      const flat = Math.sqrt(1 - up * up);
      return [Math.cos(turn) * flat, up, Math.sin(turn) * flat];
    }],
    ["aSeed", 4, () => [Math.random(), Math.random(), Math.random(), Math.random()]],
  ], material);
  points.visible = false;
  return {
    points, uniforms,
    fire() {
      uniforms.uAge.value = 0;
      points.visible = true;
    },
    advance(delta) {
      if (!points.visible) return;
      uniforms.uAge.value += delta;
      if (uniforms.uAge.value > life + 0.3) points.visible = false;
    },
  };
}
