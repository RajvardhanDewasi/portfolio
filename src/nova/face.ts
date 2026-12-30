import { CanvasTexture, SRGBColorSpace, LinearFilter } from "three";

export function makeDisplay() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const c = canvas.getContext("2d")!;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = LinearFilter;
  let last = "";
  function draw(x: number, y: number, open: number, joy: number) {
    const key = [x, y, open, joy].map((n) => Math.round(n * 60)).join();
    if (key === last) return;
    last = key;
    c.fillStyle = "black";
    c.fillRect(0, 0, 512, 288);
    c.save();
    c.translate(256 + x * 45, 145 + y * 24);
    c.shadowColor = "#00dcff";
    c.lineCap = "round";
    for (const mid of [-93, 93]) {
      const h = 36 * open * (1 - joy * 0.78),
        w = 30 * (1 - open + open * joy);
      const gradient = c.createLinearGradient(0, -50, 0, 50);
      gradient.addColorStop(0, "#00cfff");
      gradient.addColorStop(0.7, "#71ffff");
      gradient.addColorStop(1, "#edffff");
      c.strokeStyle = gradient;
      c.lineWidth = 8 + open * (34 - joy * 22);
      c.beginPath();
      c.moveTo(mid - w, h * 0.7);
      c.quadraticCurveTo(mid, -h * 2.35 - joy * 33, mid + w, h * 0.7);
      c.shadowBlur = 23;
      c.stroke();
      c.shadowBlur = 9;
      c.stroke();
    }
    c.lineWidth = 7;
    c.strokeStyle = "#76faff";
    c.shadowBlur = 9;
    c.beginPath();
    c.moveTo(-19 - joy * 9, 33);
    c.quadraticCurveTo(0, 49 + joy * 17, 19 + joy * 9, 33);
    c.stroke();
    c.restore();
    map.needsUpdate = true;
  }
  return { map, draw };
}
