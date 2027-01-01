import React, { useLayoutEffect, useRef } from "react";
import { registerRoot, Composition, useCurrentFrame } from "remotion";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = (...a) => new T.Vector3(...a);
const ink = 0x212334,
  red = 0xd73726,
  brass = 0xf4ac33,
  ivory = 0xfff5d9,
  teal = 0x12515a;
const ease = (f, a, b) => {
  const t = T.MathUtils.clamp((f - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function railway(canvas) {
  const engine = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  engine.setSize(1080, 1920, false);
  engine.shadowMap.enabled = true;
  engine.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(37, 9 / 16, 0.05, 90);
  scene.background = new T.Color(0xffebc5);
  scene.fog = new T.FogExp2(0xffe7be, 0.044);
  const add = (p, m, x, y, z) => {
    p.add(m);
    m.position.set(x, y, z);
    return m;
  };
  const group = (p, ...a) => add(p, new T.Group(), ...a);
  const materials = new Map();
  function mesh(p, geo, c, ...a) {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({ color: c, roughness: 0.72 }),
      );
    const m = add(p, new T.Mesh(geo, materials.get(c)), ...a);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const sphere = new T.SphereGeometry(1, 32, 20),
    cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 20);
  function oval(p, c, x, y, z, w, h = w, d = w) {
    const m = mesh(p, sphere, c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    const m = mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : cube,
      c,
      x,
      y,
      z,
    );
    if (!r) m.scale.set(w, h, d);
    return m;
  }
  const Y = V(0, 1, 0);
  function link(m, a, b, r) {
    const delta = b.clone().sub(a);
    m.position.lerpVectors(a, b, 0.5);
    m.scale.set(r, delta.length(), r);
    m.quaternion.setFromUnitVectors(Y, delta.normalize());
    return m;
  }
  const rod = (p, c, a, b, r) =>
    link(mesh(p, tube, c, 0, 0, 0), V(...a), V(...b), r);
  scene.add(new T.HemisphereLight(0xfff6ea, 0xe2bcae, 1.41));
  const sun = add(scene, new T.DirectionalLight(0xffdfab, 3.25), -4, 6, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    top: 5,
    bottom: -4,
    near: 0.1,
    far: 22,
  });
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00012;
  add(scene, new T.DirectionalLight(0xffedbf, 2.4), 2, 4, -5);
  // Mountain pass, spruce trees and a timber station.
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 32; i++) {
    const x = rand() * 40 - 20,
      h = 5 + rand() * 10,
      z = -12 - rand() * 14;
    mesh(
      scene,
      new T.ConeGeometry(6, h, 6),
      i % 2 ? 0x526883 : 0x6a8496,
      x,
      h / 2 - 3,
      z,
    );
    mesh(
      scene,
      new T.ConeGeometry(1.52, h * 0.255, 6),
      ivory,
      x,
      h * 0.875 - 2.99,
      z,
    );
  }
  box(scene, 0x888667, 0, -0.56, -6, 40, 1, 12);
  for (let i = 0; i < 44; i++) {
    const x = rand() * 22 - 11,
      h = 1 + rand() * 4,
      z = -6 - rand() * 5;
    for (let j = 0; j < 3; j++)
      mesh(
        scene,
        new T.ConeGeometry(h * (0.24 - j * 0.04), h * 0.58, 8),
        [0x20494b, 0x316157, 0x457365][j],
        x,
        h * (0.33 + j * 0.19),
        z,
      );
  }
  for (let i = 0; i < 19; i++) {
    const x = (i - 9) * 0.38;
    box(
      scene,
      [0xb57145, 0xbc8053, 0xce9061, 0xab693e][i % 4],
      x,
      -0.08,
      0.65,
      0.376,
      0.16,
      4.3,
      0.009,
    );
    for (const z of [-1.34, 1.5])
      oval(scene, 0x694739, x, 0, z, 0.026, 0.006, 0.026);
    for (let j = 0; j < 3; j++)
      box(
        scene,
        0x955b3a,
        x + 0.27 * rand() - 0.13,
        0.001,
        rand() * 3 - 1,
        0.006,
        0.001,
        0.12 + rand() * 0.65,
      );
  }
  for (const z of [-2.6, -3.6]) box(scene, ink, 0, 0.04, z, 50, 0.13, 0.12);
  for (let i = -12; i <= 12; i++)
    box(scene, 0x643e30, i * 0.49, -0.03, -3.1, 0.28, 0.14, 1.65);
  for (const x of [-2.05, 2.05]) {
    box(scene, teal, x, 2.2, -1.22, 0.24, 4.4, 0.28);
    for (const y of [0.18, 3.82])
      box(scene, ink, x, y, -1.22, 0.33, 0.36, 0.36, 0.025);
    rod(scene, teal, [x, 3.2, -1.22], [x * 0.55, 4.16, -1.22], 0.11);
  }
  box(scene, 0x553737, 0, 4.28, -1.21, 7, 0.26, 0.42);
  for (let i = -6; i <= 6; i++)
    box(scene, 0x855039, i * 0.6, 4.55, 0, 0.18, 0.27, 4);
  box(scene, 0x754631, 0, 4.73, 0, 9, 0.15, 5);
  // Signal and mechanical pivot
  const sx = 0.93;
  rod(scene, teal, [sx, 0, -1], [sx, 3.62, -1], 0.076);
  for (let i = 0; i < 6; i++)
    rod(scene, ivory, [sx, i * 0.55, -1], [sx, i * 0.55 + 0.24, -1], 0.078);
  const blade = group(scene, sx, 3.27, -0.91);
  box(blade, red, -0.63, 0, 0, 1.46, 0.236, 0.09, 0.026);
  box(blade, ivory, -1.09, 0, 0, 0.2, 0.24, 0.096);
  oval(blade, ink, 0, 0, 0.07, 0.185, 0.185, 0.055);
  oval(blade, brass, 0, 0, 0.13, 0.091, 0.091, 0.025);
  const base = 0.53;
  box(scene, ink, base, 0.09, 0, 1.05, 0.18, 0.57, 0.05);
  box(scene, teal, base, 0.25, 0, 0.62, 0.38, 0.43, 0.067);
  for (const x of [-0.38, 0.38])
    for (const z of [-0.19, 0.19]) oval(scene, brass, base + x, 0.18, z, 0.032);
  const lever = group(scene, base, 0.33, 0);
  rod(lever, ink, [0, 0, 0], [0, 1.12, 0], 0.046);
  rod(lever, brass, [0, 0.78, 0], [0, 1, 0], 0.062);
  rod(lever, red, [0, 1.04, -0.32], [0, 1.04, 0.32], 0.085);
  for (const z of [-0.32, 0.32]) oval(lever, brass, 0, 1.04, z, 0.087);
  oval(scene, ink, base, 0.33, 0.22, 0.19, 0.19, 0.05);
  oval(scene, brass, base, 0.33, 0.277, 0.092, 0.092, 0.02);
  // Local express
  const train = group(scene, -24, 0, -3.1);
  for (let i = 0; i < 5; i++) {
    const car = group(train, -i * 4.15, 0, 0);
    box(car, 0x9b2922, 0, 1.17, 0, 4, 1.88, 1.65, 0.17);
    box(car, ivory, 0, 1.49, 0, 4.015, 0.91, 1.67, 0.1);
    box(car, ink, 0, 2.13, 0, 4.04, 0.23, 1.69, 0.1);
    for (let j = -2; j <= 2; j++) {
      box(car, 0x1c404e, j * 0.74, 1.5, 0.84, 0.61, 0.65, 0.04, 0.02);
      box(car, 0x81afb6, j * 0.74, 1.74, 0.865, 0.57, 0.095, 0.02);
    }
    for (const x of [-1.37, 1.37])
      oval(car, ink, x, 0.36, 0.62, 0.3, 0.3, 0.12);
    box(car, brass, 0, 0.78, 0.837, 3.94, 0.047, 0.02);
  }
  // Rounded character with boots fixed in world space.
  const body = group(scene, 0, 0, 0);
  box(body, 0xf59a16, 0, 0.34, 0, 0.65, 0.8, 0.5, 0.19);
  box(body, teal, 0, 0.073, 0, 0.65, 0.32, 0.515, 0.11);
  for (const x of [-0.204, 0.204]) {
    box(body, teal, x, 0.362, 0.239, 0.092, 0.56, 0.056, 0.022);
    oval(body, brass, x, 0.39, 0.276, 0.036, 0.036, 0.012);
  }
  box(body, teal, 0, 0.24, 0.256, 0.39, 0.27, 0.044, 0.032);
  oval(body, red, 0, 0.715, 0, 0.363, 0.128, 0.303);
  const head = group(body, 0, 1.12, 0);
  const outline = oval(head, ink, 0, 0, 0, 0.531, 0.512, 0.514);
  outline.material = new T.MeshBasicMaterial({ color: ink, side: T.BackSide });
  oval(head, 0xfff5e5, 0, 0.004, 0.017, 0.505, 0.486, 0.488).receiveShadow =
    false;
  oval(head, teal, 0, 0.383, 0, 0.561, 0.242, 0.533);
  oval(head, ink, 0, 0.321, 0.21, 0.57, 0.063, 0.485);
  oval(head, brass, 0, 0.452, 0.499, 0.097, 0.091, 0.025);
  const eyes = [],
    brows = [];
  for (const side of [-1, 1]) {
    eyes.push(oval(head, ink, side * 0.185, 0.04, 0.473, 0.04, 0.072, 0.027));
    brows.push(oval(head, ink, side * 0.185, 0.174, 0.45, 0.11, 0.022, 0.029));
    oval(
      head,
      0xf7b190,
      side * 0.29,
      -0.087,
      0.408,
      0.068,
      0.035,
      0.016,
    ).rotation.y = side * 0.62;
  }
  const mouth = oval(head, ink, 0, -0.161, 0.484, 0.086, 0.024, 0.02);
  const smile = mesh(
    head,
    new T.TorusGeometry(0.106, 0.017, 8, 32, Math.PI),
    ink,
    0,
    -0.105,
    0.479,
  );
  smile.rotation.z = Math.PI;
  const limbs = [-1, 1].map((s) => {
    const x = -0.56 + s * 0.32,
      z = s * 0.145;
    oval(scene, 0x67422d, x, 0.002, z, 0.235, 0.004, 0.17);
    box(scene, ink, x, 0.058, z, 0.41, 0.116, 0.29, 0.042);
    box(scene, 0x663b32, x, 0.147, z, 0.395, 0.192, 0.276, 0.087);
    box(scene, 0x563126, x - 0.046, 0.233, z, 0.278, 0.15, 0.26, 0.04);
    const segment = (c) => mesh(scene, tube, c, 0, 0, 0);
    return {
      s,
      foot: V(x - 0.047, 0.22, z),
      leg: segment(teal),
      shin: segment(teal),
      knee: oval(scene, teal, 0, 0, 0, 0.102),
      upper: segment(0xf59a16),
      fore: segment(0xffb02b),
      elbow: oval(scene, 0xffa21b, 0, 0, 0, 0.104),
      glove: oval(scene, 0x492c27, 0, 0, 0, 0.12, 0.129, 0.117),
    };
  });
  function frame(f) {
    const E = (a, b) => ease(f, a, b),
      pulse = (a, b, c) => E(a, b) - E(b, c);
    const grab = E(39, 72) - E(302, 332),
      pull = pulse(85, 112, 135) + pulse(144, 165, 184);
    const brace = E(180, 207) - E(227, 264);
    const snap = E(211, 233),
      recoil = pulse(222, 236, 263),
      relax = E(302, 337);
    lever.rotation.z = -0.012 + 0.088 * pull + 0.59 * snap + 0.042 * recoil;
    blade.rotation.z = -0.83 * E(234, 258) - 0.045 * pulse(251, 258, 269);
    train.position.x = -8 + Math.max(0, f - 266) * 0.19;
    const breath = 0.015 * Math.sin(f * 0.107);
    body.position.set(
      -0.58 +
        0.178 * grab -
        0.106 * pull -
        0.136 * brace -
        0.205 * snap -
        0.015 * recoil +
        0.18 * relax,
      0.91 +
        breath -
        0.065 * grab -
        0.108 * pull -
        0.145 * brace -
        0.072 * recoil,
      0,
    );
    body.rotation.z =
      -0.23 * grab +
      0.19 * pull +
      0.17 * brace +
      0.34 * snap +
      0.103 * recoil -
      0.35 * relax;
    body.rotation.y = 0.65;
    const glance = pulse(8, 22, 48) + pulse(243, 274, 304);
    head.rotation.y = -0.34 + 0.19 * grab - 0.53 * E(348, 384);
    head.rotation.x =
      -0.29 * glance + 0.184 * grab - 0.19 * E(250, 276) + 0.1 * E(378, 400);
    head.rotation.z = 0.1 * Math.sin(f * 0.09) * grab - 0.13 * glance;
    const strain = pull + brace,
      shock = pulse(220, 233, 268) + pulse(320, 332, 367);
    eyes.forEach((m, i) => {
      m.scale.y =
        0.072 *
        (1 - 0.77 * strain + 0.46 * shock) *
        (1 -
          0.93 *
            (pulse(31, 33, 36) + pulse(131, 133, 136) + pulse(367, 369, 372)));
      brows[i].rotation.z = (i ? 1 : -1) * (0.55 * strain - 0.23 * shock);
      brows[i].position.y =
        0.166 + 0.046 * shock + 0.035 * glance - 0.036 * strain;
    });
    smile.visible = f >= 373;
    mouth.visible = !smile.visible;
    mouth.scale.y = 0.022 + 0.065 * shock + 0.018 * strain;
    mouth.scale.x = 0.082 + 0.028 * strain - 0.031 * shock;
    body.updateMatrixWorld(true);
    lever.updateMatrixWorld(true);
    for (const l of limbs) {
      const { s, foot } = l;
      const hip = body.localToWorld(V(s * 0.145, 0.04, 0));
      const knee = hip.clone().lerp(foot, 0.52);
      knee.x +=
        Math.sqrt(
          Math.max(0.003, 0.424 ** 2 - hip.distanceToSquared(foot) / 4),
        ) * 0.78;
      knee.z += s * 0.084;
      link(l.leg, hip, knee, 0.111);
      link(l.shin, knee, foot, 0.097);
      l.knee.position.copy(knee);
      const shoulder = body.localToWorld(V(-s * 0.235, 0.563, s * 0.14));
      const hand = body.localToWorld(V(-s * 0.33, -0.055, s * 0.244));
      hand.lerp(lever.localToWorld(V(0, 1.04, s * 0.235)), grab);
      hand.y +=
        0.14 * pulse(40, 56, 72) + 0.068 * (1 - grab) * Math.sin(f * 0.12 + s);
      const elbow = shoulder.clone().lerp(hand, 0.48);
      elbow.y -= 0.23 * grab + 0.055;
      elbow.z += s * 0.147;
      elbow.x -= 0.082;
      link(l.upper, shoulder, elbow, 0.103);
      link(l.fore, elbow, hand, 0.088);
      l.elbow.position.copy(elbow);
      l.glove.position.copy(hand);
    }
    const close = pulse(74, 116, 183),
      wide = E(238, 281),
      end = E(391, 431);
    camera.position.set(
      1.1 - 1.54 * E(5, 72) + 1.1 * close + 0.93 * wide,
      1.5 + 0.48 * close - 0.62 * wide + 0.7 * end,
      6.48 -
        1.68 * close +
        0.88 * wide -
        2.29 * end +
        1.04 * pulse(201, 231, 266),
    );
    camera.lookAt(
      -0.08 - 0.022 * close - 0.33 * end - 0.31 * pulse(206, 232, 273),
      1.52 + 0.071 * close + 0.18 * wide - 0.19 * end,
      0,
    );
    engine.render(scene, camera);
  }
  return {
    frame,
    dispose() {
      scene.traverse((m) => m.geometry?.dispose());
      materials.forEach((m) => m.dispose());
      engine.dispose();
    },
  };
}
function Proof() {
  const f = useCurrentFrame(),
    canvas = useRef(),
    world = useRef();
  useLayoutEffect(() => {
    world.current = railway(canvas.current);
    return () => world.current.dispose();
  }, []);
  useLayoutEffect(() => world.current.frame(f), [f]);
  return <canvas ref={canvas} style={{ width: "100%", height: "100%" }} />;
}
registerRoot(() => (
  <Composition
    id="Signal"
    component={Proof}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={450}
  />
));
