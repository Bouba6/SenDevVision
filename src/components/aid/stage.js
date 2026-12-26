import {
  ACESFilmicToneMapping, AdditiveBlending, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, ShadowMaterial, SpotLight, Vector2, Vector3, WebGLRenderer,
} from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { createBurst, createDust } from "./dust";
import { distanceLeft, loadRam } from "./ram";

const FIBERS = 9; // layers of loose wool, on computers
const NIGHT = 0x030b08;
const HEADING = 0.78; // the ram walks towards the right and towards the visitor
const STEPS = 2.4; // cycles of steps from the dark to the center
const PACE = 0.86; // cycles per second

/* The film, in seconds. Its first image, without the ram, is also the picture shown while it loads (set.webp). */
const cue = { look: 2.5, end: 4.5 };

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/* Lets the page answer the visitor between two pieces of work. */
const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));

/* Follows a target like a weight on a spring: used for everything the visitor triggers. */
const spring = (stiffness, damping) => ({
  value: 0, speed: 0, target: 0,
  advance(delta) {
    const steps = Math.ceil(delta / 0.012);
    for (let i = 0; i < steps; i++) {
      this.speed += ((this.target - this.value) * stiffness - this.speed * damping) * (delta / steps);
      this.value += this.speed * (delta / steps);
    }
    return this.value;
  },
});

const backdropShader = {
  uniforms: { uLight: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: /* glsl */ `
    varying vec2 vUv; uniform float uLight;
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 from = (vUv - vec2(0.5, 0.5)) * vec2(1.6, 1.0);
      float glow = exp(-dot(from, from) * 15.0);
      float halo = exp(-dot(from, from) * 5.0);
      vec3 color = vec3(0.0009, 0.0034, 0.0025) + (vec3(0.009, 0.0125, 0.0062) * glow + vec3(0.0012, 0.0085, 0.006) * halo) * uLight;
      gl_FragColor = vec4(color, 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (noise(gl_FragCoord.xy) - 0.5) / 160.0; // hides the bands of a dark gradient
    }`,
};

/* The crescent: a disc minus another, with a soft edge for the focus and a faint glow. */
const moonShader = {
  uniforms: { uShown: { value: 0 }, uBlur: { value: 0.1 }, uPulse: { value: 0 } },
  vertexShader: backdropShader.vertexShader,
  fragmentShader: /* glsl */ `
    varying vec2 vUv; uniform float uShown, uBlur, uPulse;
    void main() {
      vec2 at = (vUv - 0.5) * 3.2;
      float disc = length(at) - 1.0;
      float bite = 1.0 - length(at - vec2(0.105, 0.07));
      float edge = max(disc, bite);
      float shape = 1.0 - smoothstep(-uBlur, uBlur, edge);
      float side = clamp(dot(normalize(at + 1e-4), normalize(vec2(-0.84, -0.54))) * 0.5 + 0.5, 0.0, 1.0);
      float glow = exp(-abs(disc) * 7.0) * pow(side, 3.0) * 0.075 * smoothstep(1.6, 1.25, length(at));
      vec3 gold = mix(vec3(0.5, 0.23, 0.05), vec3(0.72, 0.4, 0.12), side);
      gl_FragColor = vec4(gold * (shape * 0.95 + glow * (1.0 + uPulse * 2.0)) * uShown, 1.0);
      #include <colorspace_fragment>
    }`,
};

/* Polished dark stone: a blurred mirror that loses sharpness away from the hooves, and a pool of warm light. */
const floorShader = {
  name: "AidFloor",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uLight: { value: 0 }, uTexel: { value: new Vector2() } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vMirror; varying vec3 vPlace;
    void main() { vMirror = textureMatrix * vec4(position, 1.0); vPlace = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uLight; uniform vec2 uTexel; varying vec4 vMirror; varying vec3 vPlace;
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 at = vMirror.xy / vMirror.w;
      float away = smoothstep(0.1, 2.4, vPlace.z + 0.35);
      vec2 spread = uTexel * mix(1.2, 9.0, away);
      float turn = noise(gl_FragCoord.xy) * 6.283;
      vec3 mirror = vec3(0.0);
      for (int i = 0; i < 12; i++) {
        float ring = sqrt((float(i) + 0.5) / 12.0);
        float angle = float(i) * 2.39996 + turn;
        mirror += texture2D(tDiffuse, at + vec2(cos(angle), sin(angle)) * ring * spread).rgb;
      }
      mirror /= 12.0;
      float pool = exp(-dot(vPlace.xz * vec2(0.62, 0.8), vPlace.xz * vec2(0.62, 0.8)));
      vec3 stone = vec3(0.0009, 0.0034, 0.0025) + vec3(0.02, 0.0205, 0.013) * pool * uLight;
      float keep = mix(0.34, 0.03, away);
      vec3 color = stone + mirror * keep;
      gl_FragColor = vec4(color, smoothstep(-4.2, -0.6, vPlace.z));
      #include <colorspace_fragment>
      gl_FragColor.rgb += (noise(gl_FragCoord.yx) - 0.5) / 160.0;
    }`,
};

/* Large soft lamps around the ram, seen only as reflections and ambient light. */
function studio(renderer) {
  const room = new Scene();
  const lamp = (color, power, width, height, ...place) => {
    const panel = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }));
    panel.position.set(...place);
    panel.lookAt(0, 0.6, 0);
    room.add(panel);
  };
  lamp(0xfff1de, 5, 4, 2.4, 2.5, 4.5, 3);
  lamp(0xffc47a, 7, 1.4, 4, -4.5, 2.4, -3);
  lamp(0xffd9a0, 5, 1.2, 4, 4.8, 2, -2.6);
  lamp(0x2f7a5e, 0.9, 8, 5, -5, 1.5, 4);
  const maker = new PMREMGenerator(renderer);
  const target = maker.fromScene(room, 0.05);
  maker.dispose();
  room.traverse((item) => {
    item.geometry?.dispose();
    item.material?.dispose();
  });
  return target;
}

/*
 * The Eid scene. Resolves once the ram is ready; the film starts at the first frame drawn.
 * `onArrival` is called when the ram has arrived and can be played with.
 */
export async function createStage(canvas, { files, small, onArrival, signal }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(NIGHT);

  const release = [() => renderer.dispose()];
  const dispose = () => release.splice(0).reverse().forEach((free) => free());
  let ram;
  try {
    ram = await loadRam({ ...files, anisotropy: small ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy()), fibers: small ? 0 : FIBERS, signal });
    signal?.throwIfAborted();
  } catch (error) {
    dispose();
    throw error;
  }
  release.push(ram.dispose);

  const scene = new Scene();
  scene.fog = new Fog(NIGHT, 7.5, 12);
  await breathe();
  const light = studio(renderer);
  scene.environment = light.texture;
  release.push(() => light.dispose());
  const camera = new PerspectiveCamera(26, 1, 0.5, 30);

  const backdrop = new Mesh(new PlaneGeometry(26, 15), new ShaderMaterial({ ...backdropShader, depthWrite: false }));
  backdrop.position.set(0, 1.3, -6.5);
  const moon = new Mesh(new PlaneGeometry(3.2, 3.2), new ShaderMaterial({ ...moonShader, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  const floor = new Reflector(new PlaneGeometry(30, 22), { shader: floorShader, textureWidth: 512, textureHeight: 512, clipBias: 0.001, multisample: 0 });
  floor.material.transparent = true;
  /* The crescent and the fibers are not mirrored: two moons would compete with the ram, and the mirror is blurred anyway. */
  const mirrorScene = floor.onBeforeRender;
  floor.onBeforeRender = (...view) => {
    const hidden = [moon, shade, ram.fluff].filter((item) => item?.visible);
    hidden.forEach((item) => (item.visible = false));
    mirrorScene.apply(floor, view);
    hidden.forEach((item) => (item.visible = true));
  };
  floor.rotation.x = -Math.PI / 2;
  const shade = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: 0.62, fog: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.002;
  shade.receiveShadow = true;
  scene.add(backdrop, moon, floor, shade);

  ram.mesh.castShadow = true;
  ram.mesh.receiveShadow = true;
  ram.root.rotation.y = HEADING;
  scene.add(ram.root, ram.mesh);
  if (ram.fluff) {
    ram.fluff.receiveShadow = true;
    scene.add(ram.fluff);
  }

  const key = new SpotLight(0xfff0dd, 0, 14, 0.42, 0.95, 1.6);
  key.position.set(2.7, 3.7, 4.3);
  key.target.position.set(0.1, 0.6, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 10;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 7;
  const rim = new DirectionalLight(0xffd59a, 0);
  rim.position.set(-2.2, 2.6, -5.2);
  const edge = new DirectionalLight(0xffdca6, 0);
  edge.position.set(4.5, 2.2, -3.4);
  const face = new DirectionalLight(0xf3f6ef, 0);
  face.position.set(-1.6, 1, 5);
  const air = new HemisphereLight(0x9fd8c2, 0x0a1a14, 0);
  scene.add(key, key.target, rim, edge, face, air);

  const dust = createDust(small ? 90 : 170);
  const burst = createBurst(small ? 170 : 340);
  const sparkle = createBurst(small ? 24 : 40, { force: 0.34, life: 2.4 });
  scene.add(dust.points, burst.points, sparkle.points);
  release.push(() => {
    scene.traverse((item) => {
      if (item === ram.mesh || item === ram.fluff) return;
      item.geometry?.dispose();
      item.material?.dispose();
    });
    floor.dispose();
    key.shadow.map?.dispose();
  });

  const lean = [spring(14, 7), spring(14, 7)]; // the camera follows the pointer a little
  const gaze = [spring(26, 9), spring(26, 9)]; // so does the head
  const toss = spring(95, 9);
  const tilt = spring(40, 8);
  const ears = [spring(260, 13), spring(260, 13)];
  const stamp = spring(120, 17);
  const flash = spring(20, 8);
  let [time, exit, frame, previous, running, arrived] = [0, 0, 0, 0, false, false];
  let [hovered, nextFlick, ratio, portrait] = [false, 7, 1, false];
  /* Lighter settings for a device that cannot follow: fewer fibers, then fewer pixels. */
  const lighter = [() => ram.fluff && (ram.fluff.geometry.instanceCount = 4), () => (ratio = 0.8), () => {
    ratio = 0.62;
    if (ram.fluff) ram.fluff.visible = false;
  }];
  /* `heavy`: even the lightest settings are too much, so the scene stops when nothing happens. */
  const pace = { level: 0, frames: 0, total: 0, before: 0, fixed: false, heavy: false };
  let calmFrom = cue.end + 1; // moment of the film from which the scene draws less often
  const wake = () => {
    calmFrom = Math.max(calmFrom, time + 3.5);
    if (running && !frame) {
      previous = 0;
      frame = requestAnimationFrame(loop);
    }
  };
  const timers = new Set();
  const later = (wait, act) => {
    const id = setTimeout(() => {
      timers.delete(id);
      act();
    }, wait);
    timers.add(id);
  };
  release.push(() => timers.forEach(clearTimeout));
  const flick = (side, power = 7) => (ears[side].speed += power);

  const at = new Vector3();
  const toward = new Vector3(Math.sin(HEADING), 0, Math.cos(HEADING));

  function draw(delta) {
    time += delta;
    const left = Math.max(0, STEPS - time * PACE);
    const lit = smooth(0, 1.3, time);
    ram.mesh.visible = time > 0;
    if (ram.fluff && time === 0) ram.fluff.visible = false;
    else if (ram.fluff) ram.fluff.visible = pace.fixed || pace.level < lighter.length;
    const settled = smooth(cue.look, cue.look + 1.5, time);
    const push = smooth(0, cue.end, time);

    if (time > nextFlick) {
      flick(Math.random() < 0.5 ? 0 : 1, 5);
      nextFlick = time + 3 + Math.random() * 4;
    }
    const looking = [gaze[0].advance(delta), gaze[1].advance(delta)];
    const idle = settled * 0.03;
    ram.root.position.copy(toward).multiplyScalar(-distanceLeft(left)).add(at.set(portrait ? -0.06 : -0.1, -ram.ground, 0));
    ram.pose({
      left, time,
      yaw: settled * (-HEADING * 0.86 + looking[0] * 0.2) + idle * Math.sin(time * 0.43),
      pitch: settled * (0.03 + looking[1] * 0.1) + idle * Math.sin(time * 0.61 + 1) + toss.advance(delta),
      tilt: tilt.advance(delta),
      ears: [ears[0].advance(delta), ears[1].advance(delta)],
      stamp: clamp(stamp.advance(delta)),
    });
    ram.root.updateMatrixWorld(true);

    const shine = flash.advance(delta);
    key.intensity = 98 * lit * (1 + shine * 0.12);
    rim.intensity = 2.3 * lit + shine * 0.9;
    edge.intensity = 1.5 * lit;
    face.intensity = 0.3 * lit;
    air.intensity = 0.34 * lit;
    scene.environmentIntensity = 0.28 * lit;
    backdrop.material.uniforms.uLight.value = 1 + shine * 0.3;
    floor.material.uniforms.uLight.value = 1;

    moon.material.uniforms.uShown.value = (1 - smooth(0.35, 0.8, exit));
    moon.material.uniforms.uBlur.value = 0.012;
    moon.material.uniforms.uPulse.value = shine;

    dust.uniforms.uTime.value = time;
    dust.uniforms.uShown.value = smooth(0, 2, time);
    dust.uniforms.uLeave.value = smooth(0.1, 0.8, exit);
    burst.advance(delta);
    sparkle.advance(delta);

    const [x, y] = [lean[0].advance(delta), lean[1].advance(delta)];
    const back = portrait ? 8.6 : 6.7;
    camera.position.set(x * 0.24 - 0.35 * (1 - push), 0.98 + y * 0.09 + exit * 0.22, back + 0.7 * (1 - push) - exit * 2.4);
    camera.lookAt(x * 0.03, (portrait ? 0.5 : 0.4) + exit * 0.42, 0);
    renderer.render(scene, camera);

    if (!arrived && time > cue.look) {
      arrived = true;
      onArrival?.();
    }
  }

  function resize() {
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height) return;
    portrait = width / height < 0.85;
    const dots = Math.min(devicePixelRatio, small ? 1.75 : 1.6) * ratio;
    renderer.setPixelRatio(dots);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    /* The ram keeps the same share of the width on narrow screens. */
    camera.fov = portrait ? clamp((2 * Math.atan(0.17 / camera.aspect) * 180) / Math.PI, 26, 44) : camera.aspect < 1.45 ? 26 + (1.45 - camera.aspect) * 14 : 26;
    /* A phone held sideways: the ram moves to the right, the words are on the left. */
    if (matchMedia("(max-height: 480px) and (orientation: landscape)").matches) camera.setViewOffset(width, height, -width * 0.22, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    moon.scale.setScalar(portrait ? 1.2 : 1.34);
    moon.position.set(0.02, portrait ? 1.35 : 1.1, -2.6);
    const mirror = Math.round(Math.min(height * dots, 1100) * (small ? 0.4 : 0.5));
    floor.getRenderTarget().setSize(Math.round(mirror * camera.aspect), mirror);
    floor.material.uniforms.uTexel.value.set(1 / (mirror * camera.aspect), 1 / mirror);
    const scale = (height * dots) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    for (const item of [dust, burst, sparkle]) item.uniforms.uScale.value = scale;
  }

  /*
   * Every 45 frames: too slow, so try something lighter. If that changes nothing, the browser
   * itself holds the rate back (a phone saving its battery), so the full quality returns.
   * Slower than that, the device is really struggling.
   */
  function follow(passed) {
    pace.total += passed;
    if (++pace.frames < 45) return;
    const mean = pace.total / pace.frames;
    pace.frames = pace.total = 0;
    if (pace.before && mean > pace.before * 0.88) {
      pace.fixed = true;
      pace.heavy = mean > 45;
      if (pace.heavy) return;
      ratio = 1;
      if (ram.fluff) {
        ram.fluff.visible = true;
        ram.fluff.geometry.instanceCount = FIBERS;
      }
      resize();
    } else if (mean > 22 && pace.level < lighter.length) {
      pace.before = mean;
      lighter[pace.level++]();
      resize();
    } else {
      pace.before = 0;
      pace.heavy = pace.level === lighter.length && mean > 30;
    }
  }

  function loop(now) {
    frame = 0;
    if (!running) return;
    const calm = time > calmFrom;
    if (calm && pace.heavy && previous) return; // the last image stays
    frame = requestAnimationFrame(loop);
    const passed = previous ? now - previous : 16;
    if (calm && previous && passed < 30) return; // at rest, half the images are enough
    previous = now;
    if (!calm && !pace.fixed) follow(Math.min(passed, 200));
    draw(Math.min(0.1, passed / 1000));
  }

  /*
   * Everything is prepared in small steps before the film: textures, programs, then one hidden image
   * per part of the scene. Done at once in the first image, it would freeze the page for a moment.
   */
  resize();
  const parts = [ram.mesh, shade, floor, ram.fluff, dust.points, burst.points, sparkle.points].filter(Boolean);
  const steps = [
    ...ram.textures.map((texture) => () => renderer.initTexture(texture)),
    () => renderer.compileAsync(scene, camera),
    () => {
      /* The mirror needs its own version of the programs. */
      renderer.setRenderTarget(floor.getRenderTarget());
      const compiled = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      return compiled;
    },
    ...parts.map((part) => () => {
      const states = parts.map((item) => item.visible);
      parts.forEach((item) => (item.visible = item === part));
      renderer.render(scene, camera);
      parts.forEach((item, index) => (item.visible = states[index]));
    }),
  ];
  try {
    for (const step of steps) {
      await step();
      await breathe();
      signal?.throwIfAborted();
    }
  } catch (error) {
    dispose();
    throw error;
  }
  const watch = new ResizeObserver(() => {
    resize();
    if (!frame && canvas.clientWidth) draw(0);
  });
  watch.observe(canvas);
  release.push(() => watch.disconnect(), () => {
    running = false;
    cancelAnimationFrame(frame);
  });

  return {
    dispose, draw,
    /* Stops drawing when the scene is out of sight, and gives the picture's memory back. */
    play(on) {
      if (on === running) return;
      running = on;
      previous = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      if (on) {
        resize();
        frame = requestAnimationFrame(loop);
      } else renderer.setSize(1, 1, false);
    },
    leave: (progress) => (exit = progress),
    /* Pointer position, from -1 to 1. */
    point(x, y) {
      wake();
      lean[0].target = x;
      lean[1].target = y;
      gaze[0].target = x;
      gaze[1].target = -y;
    },
    hello(on) {
      if (on === hovered) return;
      hovered = on;
      wake();
      tilt.target = on ? 0.13 : 0;
      if (!on || time < cue.look) return;
      flick(0);
      later(140, () => flick(1));
      sparkle.fire();
    },
    celebrate() {
      if (time < cue.look) return;
      wake();
      burst.fire();
      flash.speed += 7;
      toss.speed -= 3.6;
      later(170, () => (toss.speed += 1.4));
      flick(0, 9);
      flick(1, 9);
      stamp.target = 1;
      later(330, () => (stamp.target = 0));
    },
  };
}
