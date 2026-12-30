import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { assemble } from "./model";
import type { Motion } from "./motion";

export function createRenderer(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 25);
  camera.position.set(0, 0.13, 7.65);
  camera.lookAt(0, -0.07, 0);
  const studio = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(studio, 0.02);
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.66;
  studio.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff7ea, 1.95);
  key.position.set(-4, 6, 4);
  const rim = new T.DirectionalLight(0x86eaff, 3.2);
  rim.position.set(4, 2, -3);
  const { root, head, body, arms, display } = assemble();
  scene.add(root, key, rim, new T.HemisphereLight(0xe4f6ff, 0x608ca7, 0.87));
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, w < 400 || navigator.hardwareConcurrency <= 4 ? 1.25 : 1.75)
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function paint(s: Motion, dt: number) {
    const { lift, open, wave, cheer, age, beam } = s.step(dt);
    root.position.y = lift;
    body.rotation.set(s.pitch * 0.34, s.lean, -s.lean * 0.3, "YXZ");
    head.rotation.set(s.pitch + s.relaxed * 0.06, s.yaw, s.tilt, "YXZ");
    for (const { side, shoulder, elbow } of arms) {
      const hello = side > 0 ? wave : 0;
      const rest = 0.38 + 0.075 * Math.sin(s.time * 1.8 + side);
      shoulder.rotation.z = T.MathUtils.damp(
        shoulder.rotation.z,
        side * (rest + 1.02 * hello + 1.24 * cheer + 0.4 * beam),
        18,
        dt
      );
      shoulder.rotation.x = -0.24 - 0.28 * hello - 0.28 * cheer;
      elbow.rotation.z = T.MathUtils.damp(
        elbow.rotation.z,
        side * (-0.12 + hello * (1.12 + 0.46 * Math.sin(age * 13)) + cheer * 0.71),
        20,
        dt
      );
      elbow.rotation.x = -0.14 - 0.28 * beam;
    }
    display.draw(s.gazeX, s.gazeY, open, s.smile);
    renderer.render(scene, camera);
    return lift;
  }
  function dispose() {
    const materials = new Set<T.Material>();
    root.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        materials.add(obj.material);
      }
    });
    materials.forEach((m) => m.dispose());
    display.map.dispose();
    reflection.dispose();
    renderer.dispose();
  }
  resize();
  return { paint, resize, dispose };
}
