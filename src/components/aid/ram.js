import {
  Bone, BufferAttribute, BufferGeometry, DetachedBindMode, InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute,
  Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Skeleton, SkinnedMesh, SRGBColorSpace, Texture, Vector2, Vector3,
} from "three";

/*
 * The ram. "The White sheep 3d Model" by iRahulRajput, CC BY 4.0, lightened and given a
 * skeleton. The files hold the shape and which bones move each point; every movement is computed here.
 */

const GROUND = -0.718;

/* Joints of the model at rest, in the order the file uses. */
const joints = {
  body: [0, 0.1, -0.3],
  chest: [0, 0.1, 0],
  neck: [0, 0.3, 0.42],
  head: [0, 0.47, 0.6],
  earLeft: [0.14, 0.575, 0.655],
  earRight: [-0.14, 0.575, 0.655],
  tail: [0, 0.43, -0.86],
};
const parents = { chest: "body", neck: "chest", head: "neck", earLeft: "head", earRight: "head", tail: "body" };

/* Hip or shoulder, knee, ankle and hoof tip, as [z, y]. `bend` is the way the knee points, `start` the moment of the step. */
const front = { hip: [0.235, -0.04], knee: [0.262, -0.41], ankle: [0.245, -0.64], toe: [0.325, GROUND], bend: 1 };
const rear = { hip: [-0.69, 0], knee: [-0.79, -0.385], ankle: [-0.78, -0.64], toe: [-0.685, GROUND], bend: -1 };
const legs = [
  { ...front, x: 0.075, start: 0.25 },
  { ...front, x: -0.075, start: 0.75 },
  { ...rear, x: 0.15, start: 0 },
  { ...rear, x: -0.15, start: 0.5 },
];

const STRIDE = 0.5; // distance covered by one full cycle of steps
const PLANTED = 0.64; // part of the cycle a hoof stays on the ground
const SLOWING = 1.1; // cycles taken to stop

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/* 0 straight down, positive forward. */
const angleOf = (z, y) => Math.atan2(z, -y);

/* Distance left before stopping, for `left` cycles still to walk. */
export const distanceLeft = (left) => STRIDE * (left <= 0 ? 0 : left < SLOWING ? (left * left) / (2 * SLOWING) : left - SLOWING / 2);

function readGeometry(buffer) {
  const [count, indices, indexSize] = new Uint32Array(buffer, 0, 3);
  let offset = 16;
  const take = (Type, size) => {
    const array = new Type(buffer, offset, count * size);
    offset += array.byteLength;
    return array;
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new InterleavedBufferAttribute(new InterleavedBuffer(take(Int16Array, 4), 4), 3, 0, true));
  geometry.setAttribute("normal", new InterleavedBufferAttribute(new InterleavedBuffer(take(Int8Array, 4), 4), 3, 0, true));
  geometry.setAttribute("uv", new BufferAttribute(take(Uint16Array, 2), 2, true));
  geometry.setAttribute("skinIndex", new BufferAttribute(take(Uint8Array, 4), 4));
  geometry.setAttribute("skinWeight", new BufferAttribute(take(Uint8Array, 4), 4, true));
  geometry.setIndex(new BufferAttribute(new (indexSize === 2 ? Uint16Array : Uint32Array)(buffer, offset, indices), 1));
  return geometry;
}

/*
 * Loose fibers on the wool. The same shape drawn several times, a little further out each
 * time, keeping only small dots: stacked, the dots read as strands. Not on the face or the legs.
 */
function createFibers(geometry, map, layers) {
  const stacked = new InstancedBufferGeometry();
  stacked.index = geometry.index;
  stacked.attributes = geometry.attributes;
  stacked.instanceCount = layers;
  const material = new MeshStandardMaterial({ map, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRest; varying float vHeight; varying float vWool;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vWool = 0.0;
        for (int i = 0; i < 4; i++) {
          float bone = skinIndex[i];
          if (bone < 2.5 || bone == 6.0 || (bone > 6.5 && mod(bone - 7.0, 3.0) < 0.5)) vWool += skinWeight[i];
        }
        vWool *= smoothstep(-0.36, -0.28, position.y);
        vHeight = (float(gl_InstanceID) + 1.0) / ${layers.toFixed(1)};
        vRest = position;
        transformed += (objectNormal * vHeight + vec3(0.0, -0.55, -0.15) * vHeight * vHeight) * 0.021 * vWool;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vRest; varying float vHeight; varying float vWool;
        float grainOf(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec3 cell = vRest * 300.0;
        float strand = grainOf(floor(cell));
        float tuft = 0.6 + 0.4 * grainOf(floor(vRest * 42.0) + 7.0);
        float reach = strand * tuft * smoothstep(0.55, 0.95, vWool);
        if (length(fract(cell) - 0.5) > 0.62 * (1.0 - vHeight * 0.75) || reach < vHeight * 0.9 + 0.06) discard;
        diffuseColor.rgb *= 0.82 + 0.4 * vHeight;`);
  };
  return { geometry: stacked, material };
}

/* Decoded away from the main thread, so that the page never waits for a picture. */
async function loadTexture(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Ram not loaded: ${response.status}`);
  const texture = new Texture(await createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }));
  texture.needsUpdate = true;
  return texture;
}

export async function loadRam({ shape, color, normal, anisotropy = 4, fibers = 0, signal }) {
  const [geometry, map, normalMap] = await Promise.all([
    fetch(shape, { signal }).then((response) => {
      if (!response.ok) throw new Error(`Ram not loaded: ${response.status}`);
      return response.arrayBuffer();
    }).then(readGeometry),
    loadTexture(color, signal),
    loadTexture(normal, signal),
  ]);
  for (const texture of [map, normalMap]) {
    texture.flipY = false;
    texture.anisotropy = anisotropy;
  }
  map.colorSpace = SRGBColorSpace;

  const material = new MeshPhysicalMaterial({
    map, normalMap, normalScale: new Vector2(0.75, -0.75), roughness: 0.95, sheen: 0.12, sheenRoughness: 0.5, sheenColor: 0xfff6ea,
  });
  /* Eyes, nose and hooves are the dark parts, and the only shiny ones. */
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb * diffuseColor.rgb * 1.6, diffuseColor.rgb, smoothstep(0.02, 0.5, dot(diffuseColor.rgb, vec3(0.333))));"
    ).replace(
      "#include <roughnessmap_fragment>",
      "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.42, roughnessFactor, smoothstep(0.004, 0.05, dot(diffuseColor.rgb, vec3(0.333))));"
    );
  };

  /* `root` is moved around the scene. The mesh itself stays put and follows the bones. */
  const root = new Object3D();
  const bones = {};
  for (const [name, place] of Object.entries(joints)) {
    const bone = (bones[name] = new Bone());
    const parent = joints[parents[name]];
    bone.position.set(...place).sub(parent ? new Vector3(...parent) : new Vector3());
    (bones[parents[name]] ?? root).add(bone);
  }
  const limbs = legs.map((leg) => {
    const parts = ["hip", "knee", "ankle"].map((joint) => {
      const bone = new Bone();
      bone.position.set(leg.x, leg[joint][1], leg[joint][0]);
      root.add(bone);
      return bone;
    });
    const upper = [leg.knee[0] - leg.hip[0], leg.knee[1] - leg.hip[1]];
    const lower = [leg.ankle[0] - leg.knee[0], leg.ankle[1] - leg.knee[1]];
    return {
      ...leg, parts,
      upper: Math.hypot(...upper), upperAngle: angleOf(...upper),
      lower: Math.hypot(...lower), lowerAngle: angleOf(...lower),
      heel: [leg.ankle[0] - leg.toe[0], leg.ankle[1] - leg.toe[1]],
    };
  });
  root.updateMatrixWorld(true);
  const mesh = new SkinnedMesh(geometry, material);
  mesh.bindMode = DetachedBindMode;
  mesh.bind(new Skeleton([...Object.keys(joints).map((name) => bones[name]), ...limbs.flatMap((limb) => limb.parts)]), new Matrix4());
  mesh.frustumCulled = false;

  let fluff;
  if (fibers) {
    const { geometry: stacked, material: strands } = createFibers(geometry, map, fibers);
    fluff = new SkinnedMesh(stacked, strands);
    fluff.bindMode = DetachedBindMode;
    fluff.bind(mesh.skeleton, new Matrix4());
    fluff.frustumCulled = false;
  }

  const hip = new Vector3();

  /*
   * One moment of the ram's life. `left`: steps still to walk. `yaw`, `pitch`, `tilt`: where the head turns.
   * `ears`: two angles. `stamp`: 0 to 1, a front hoof lifted.
   */
  function pose({ left, time, yaw = 0, pitch = 0, tilt = 0, ears = [0, 0], stamp = 0 }) {
    const cycle = -left;
    const pace = clamp(left / SLOWING);
    const swing = Math.PI * 2 * cycle;
    const breath = Math.sin(time * 1.7);

    const { body, chest, neck, head, tail } = bones;
    body.position.set(0.01 * pace * Math.sin(swing), joints.body[1] - pace * (0.02 - 0.007 * Math.cos(swing * 2 + 0.6)) + breath * 0.0012, joints.body[2]);
    body.rotation.set(0.008 * pace * Math.sin(swing * 2), 0.022 * pace * Math.sin(swing + 0.5), 0.02 * pace * Math.sin(swing));
    body.scale.setScalar(1 + breath * 0.0025);
    chest.rotation.set(0, -0.035 * pace * Math.sin(swing + 0.5) + yaw * 0.06, -0.012 * pace * Math.sin(swing));
    neck.rotation.set(0.035 * pace * Math.sin(swing * 2 + 1) + breath * 0.006 + pitch * 0.45, yaw * 0.42, tilt * 0.4, "YXZ");
    head.rotation.set(0.03 * pace * Math.sin(swing * 2 + 0.3) + pitch * 0.55, yaw * 0.52, tilt * 0.6, "YXZ");
    bones.earLeft.rotation.set(0, -ears[0] * 0.6, ears[0]);
    bones.earRight.rotation.set(0, ears[1] * 0.6, -ears[1]);
    tail.rotation.set(0, 0.12 * pace * Math.sin(swing) + 0.05 * Math.sin(time * 0.9), 0);
    body.updateMatrix();

    const now = -distanceLeft(left);
    limbs.forEach((limb, index) => {
      /* Hooves are planted at fixed points of the floor, then carried to the next one. */
      const own = cycle + 40 - limb.start;
      const step = Math.floor(own);
      const part = own - step;
      const plant = (number) => -distanceLeft(-(number - 40 + limb.start + PLANTED / 2));
      const travel = clamp((part - PLANTED) / (1 - PLANTED));
      const [here, next] = [plant(step), plant(step + 1)];
      const effort = clamp((next - here) / STRIDE);
      const carried = here + (next - here) * smooth(0, 1, travel);
      let lift = effort * 0.075 * Math.sin(Math.PI * travel) ** 1.4;
      let roll = effort * (travel > 0 ? 0.55 * (1 - smooth(0.25, 0.95, travel)) + 0.45 * Math.sin(Math.PI * clamp(travel * 1.6)) : 0.55 * smooth(PLANTED * 0.72, PLANTED, part));
      if (index === 0 && stamp) {
        lift += 0.085 * stamp;
        roll += 0.7 * stamp;
      }
      const toeZ = limb.toe[0] + carried - now + (index === 0 ? stamp * 0.03 : 0);
      const [cos, sin] = [Math.cos(roll), Math.sin(roll)];
      const ankleZ = toeZ + limb.heel[1] * sin + limb.heel[0] * cos;
      const ankleY = GROUND + lift + limb.heel[1] * cos - limb.heel[0] * sin;

      hip.set(limb.x, limb.hip[1] - joints.body[1], limb.hip[0] - joints.body[2]).applyMatrix4(body.matrix);
      const [reachZ, reachY] = [ankleZ - hip.z, ankleY - hip.y];
      const reach = clamp(Math.hypot(reachZ, reachY), 0.2, limb.upper + limb.lower - 0.0004);
      const inner = Math.acos(clamp((limb.upper ** 2 + reach ** 2 - limb.lower ** 2) / (2 * limb.upper * reach), -1, 1));
      const upperAngle = angleOf(reachZ, reachY) + inner * limb.bend;
      const kneeZ = hip.z + Math.sin(upperAngle) * limb.upper;
      const kneeY = hip.y - Math.cos(upperAngle) * limb.upper;
      const lowerAngle = angleOf(ankleZ - kneeZ, ankleY - kneeY);
      const [thigh, shin, hoof] = limb.parts;
      thigh.position.set(hip.x, hip.y, hip.z);
      thigh.rotation.x = limb.upperAngle - upperAngle;
      shin.position.set(limb.x + (hip.x - limb.x) * 0.4, kneeY, kneeZ);
      shin.rotation.x = limb.lowerAngle - lowerAngle;
      hoof.position.set(limb.x, ankleY, ankleZ);
      hoof.rotation.x = roll;
    });
  }

  return {
    root, mesh, fluff, pose, textures: [map, normalMap], ground: GROUND,
    dispose() {
      geometry.dispose();
      material.dispose();
      fluff?.material.dispose();
      for (const texture of [map, normalMap]) {
        texture.dispose();
        texture.image.close();
      }
      mesh.skeleton.dispose();
    },
  };
}
