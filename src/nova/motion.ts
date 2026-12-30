export type Reaction = "wave" | "cheer" | "project";
export class Motion {
  time = 0;
  lastInput = 0;
  x = 0;
  y = 0;
  gazeX = 0;
  gazeY = 0;
  yaw = 0;
  pitch = 0;
  lean = 0;
  smile = 0;
  hover = false;
  relaxed = 0;
  blinkAt = 2.1;
  tiltAt = 4;
  tilt = 0;
  started = -10;
  reaction: Reaction = "wave";
  act(action: Reaction) {
    this.reaction = action;
    this.started = this.lastInput = this.time;
  }
  step(dt: number) {
    const t = (this.time += dt);
    const damp = (v: number, to: number, speed: number) =>
      v + (to - v) * (1 - Math.exp(-dt * speed));
    const age = t - this.started;
    const envelope = (duration: number) =>
      age < duration ? Math.sin((Math.PI * age) / duration) ** 0.75 : 0;
    const wave = this.reaction === "wave" ? envelope(1.55) : 0;
    const cheer = this.reaction === "cheer" ? envelope(1.28) : 0;
    const beam = this.reaction === "project" ? envelope(0.85) : 0;
    this.relaxed = damp(this.relaxed, t - this.lastInput > 6 && !this.hover ? 1 : 0, 2);
    const attention = 1 - this.relaxed * 0.85;
    this.gazeX = damp(this.gazeX, this.x * attention, 18);
    this.gazeY = damp(this.gazeY, this.y * attention + beam * 0.35, 18);
    this.yaw = damp(this.yaw, this.gazeX * 0.54, 8);
    this.pitch = damp(this.pitch, this.gazeY * 0.32, 8);
    this.lean = damp(this.lean, this.yaw * 0.42, 4);
    this.smile = damp(this.smile, Math.max(this.hover ? 0.65 : 0, cheer, wave), 10);
    if (t > this.blinkAt + 0.2) this.blinkAt = t + 2 + Math.random() * 4;
    const blink = Math.max(0, 1 - Math.abs(t - this.blinkAt - 0.09) / 0.09);
    if (t > this.tiltAt + 2) this.tiltAt = t + 4 + Math.random() * 6;
    const curious = Math.sin((Math.PI * Math.max(0, t - this.tiltAt)) / 2);
    this.tilt = damp(
      this.tilt,
      curious * 0.12 - 0.045 + wave * 0.17 + cheer * 0.1 * Math.sin(age * 11),
      5
    );
    return {
      lift: Math.sin(t * 1.85) * 0.055 + cheer * 0.19 + wave * 0.07,
      open: (1 - blink) * (1 - this.relaxed * 0.22),
      wave,
      cheer,
      age,
      beam,
    };
  }
}
