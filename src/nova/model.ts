import * as T from "three";
import { makeDisplay } from "./face";

// Superellipsoid shells with rounded cross sections and a tapered waist.
function shell(w: number, h: number, d: number, curve = 0.82, waist = 0) {
  const g = new T.BufferGeometry(),
    xyz: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const power = (n: number) => Math.sign(n) * Math.abs(n) ** curve;
  const cols = w > 0.45 ? 72 : 24,
    rows = w > 0.45 ? 48 : 16;
  for (let j = 0; j <= rows; j++) {
    const phi = Math.PI * (j / rows - 0.5),
      y = power(Math.sin(phi)),
      r = power(Math.cos(phi));
    for (let i = 0; i < cols; i++) {
      const a = (i * Math.PI * 2) / cols,
        x = r * power(Math.sin(a)),
        z = r * power(Math.cos(a));
      xyz.push(w * x * (1 + y * waist), h * y, d * z * (1 + y * waist));
      uv.push(x * 0.5 + 0.5, y * 0.5 + 0.5);
      if (j < rows) {
        const k = j * cols + i,
          l = j * cols + ((i + 1) % cols);
        idx.push(k, l, k + cols, l, l + cols, k + cols);
      }
    }
  }
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function assemble() {
  const root = new T.Group(),
    display = makeDisplay();
  const metal = (color: number, roughness: number, metalness: number) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const pearl = metal(0xe3edf6, 0.24, 0.34),
    alloy = metal(0x7891a9, 0.26, 0.75),
    rubber = metal(0x132135, 0.36, 0.55);
  const lens = metal(0x030915, 0.16, 0.36);
  lens.emissive.set(0xffffff);
  lens.emissiveMap = display.map;
  lens.envMapIntensity = 0.21;
  const light = new T.MeshBasicMaterial({ color: 0x70faff });
  const ice = new T.MeshBasicMaterial({ color: 0xe9ffff });
  function put(parent: T.Object3D, mesh: T.Object3D, x = 0, y = 0, z = 0) {
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function part(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
    return put(parent, new T.Mesh(g, m), x, y, z);
  }
  function ring(
    parent: T.Object3D,
    r: number,
    t: number,
    m: T.Material,
    x: number,
    y: number,
    z: number
  ) {
    return part(parent, new T.TorusGeometry(r, t, 10, 48), m, x, y, z);
  }
  const body = put(root, new T.Group(), 0, -0.72);
  const head = put(root, new T.Group(), 0, 0.49);
  // Helmet, recessed bevel and wraparound optical glass.
  part(head, shell(1.13, 0.814, 0.829, 0.76, 0.025), pearl);
  part(head, shell(1.045, 0.705, 0.544, 0.77), alloy, 0, -0.017, 0.39);
  part(head, shell(1.019, 0.677, 0.54, 0.77), rubber, 0, -0.017, 0.42);
  part(head, shell(0.981, 0.635, 0.54, 0.77), lens, 0, -0.018, 0.451);
  for (const side of [-1, 1]) {
    const ear = put(head, new T.Group(), side * 1.073, -0.046, -0.063);
    ear.rotation.y = (side * Math.PI) / 2;
    part(ear, shell(0.403, 0.428, 0.119), rubber);
    part(ear, shell(0.382, 0.393, 0.122), pearl, 0, 0, 0.08);
    ring(ear, 0.25, 0.024, alloy, 0, 0, 0.187);
    ring(ear, 0.211, 0.017, light, 0, 0, 0.193);
    part(ear, shell(0.176, 0.176, 0.038, 1), rubber, 0, 0, 0.199);
    part(ear, shell(0.089, 0.089, 0.02, 1), light, 0, 0, 0.231);
  }
  part(body, shell(0.46, 0.255, 0.4), rubber, 0, 0.49);
  part(body, shell(0.478, 0.04, 0.437), light, 0, 0.42);
  part(body, shell(0.385, 0.171, 0.35), rubber, 0, -0.473);
  part(body, shell(0.302, 0.066, 0.282), light, 0, -0.589);
  // Baked soft occlusion under the helmet.
  const breast = shell(0.605, 0.572, 0.497, 0.81, 0.22);
  const colors = [];
  for (let i = 0; i < breast.attributes.position.count; i++) {
    const y = breast.attributes.position.getY(i);
    const shade = 1 - 0.8 * T.MathUtils.smoothstep(y, 0.15, 0.51);
    colors.push(shade, shade, shade);
  }
  breast.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const armor = pearl.clone();
  armor.vertexColors = true;
  part(body, breast, armor, 0, -0.021);
  ring(body, 0.44, 0.049, alloy, 0, 0.392, 0).rotation.x = Math.PI / 2;
  const core = put(body, new T.Group(), 0, 0.028, 0.485);
  core.rotation.x = -0.12;
  part(core, shell(0.204, 0.204, 0.06, 1), rubber);
  ring(core, 0.199, 0.018, alloy, 0, 0, 0.022);
  ring(core, 0.144, 0.012, light, 0, 0, 0.048);
  part(core, shell(0.105, 0.105, 0.028, 1), light, 0, 0, 0.06);
  part(core, shell(0.072, 0.072, 0.016, 1), ice, 0, 0, 0.082);
  for (let i = -1; i <= 1; i++)
    part(body, shell(0.014, 0.026, 0.012, 0.65), alloy, i * 0.052, -0.296, 0.419);
  const arms = [-1, 1].map((side) => {
    const shoulder = put(body, new T.Group(), side * 0.646, 0.207, 0);
    part(shoulder, shell(0.177, 0.184, 0.184, 1), rubber);
    part(shoulder, shell(0.179, 0.255, 0.199), alloy, 0, -0.134);
    const elbow = put(shoulder, new T.Group(), 0, -0.303);
    part(elbow, shell(0.187, 0.346, 0.215, 0.85, 0.12), pearl, 0, -0.135);
    part(elbow, shell(0.134, 0.071, 0.136), rubber, 0, -0.448);
    part(elbow, shell(0.117, 0.025, 0.115), light, 0, -0.473);
    for (const finger of [-1, 1]) {
      const tip = part(elbow, shell(0.065, 0.109, 0.095, 0.78), pearl, finger * 0.071, -0.552);
      tip.rotation.z = -finger * 0.16;
    }
    shoulder.rotation.z = side * 0.38;
    elbow.rotation.z = -side * 0.12;
    return { shoulder, elbow, side };
  });
  return { root, head, body, arms, display };
}
