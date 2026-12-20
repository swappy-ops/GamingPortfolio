/**
 * Tiny WebAudio UI sound engine. Zero assets: every "voice" is an oscillator
 * blip, like real console menu chips did. User can mute from the dock or any
 * settings surface; state persists in localStorage.
 */

let ctx: AudioContext | null = null;

export function soundOn(): boolean {
  try {
    return window.localStorage.getItem("gp-sound") !== "off";
  } catch {
    return true;
  }
}

export function toggleSound(): boolean {
  const next = !soundOn();
  try {
    window.localStorage.setItem("gp-sound", next ? "on" : "off");
  } catch {
    /* private mode: state just won't persist */
  }
  return next;
}

function ac(): AudioContext | null {
  if (!soundOn()) return null;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq: number, dur: number, type: OscillatorType, gain = 0.04, when = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Sweep between two frequencies: the classic hardware menu slide. */
function sweep(from: number, to: number, dur: number, type: OscillatorType = "sine", gain = 0.03) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  /** cursor move on a list */
  move() {
    blip(540, 0.05, "triangle", 0.022);
  },
  /** confirm / enter */
  select() {
    blip(740, 0.06, "square", 0.028);
    blip(1180, 0.09, "square", 0.024, 0.05);
  },
  /** back / cancel */
  back() {
    blip(320, 0.09, "triangle", 0.03);
  },
  /** generic key tick */
  tick() {
    blip(880, 0.03, "square", 0.016);
  },
  /** device / blade switch whoosh */
  swap() {
    sweep(280, 900, 0.16, "sine", 0.03);
    blip(1320, 0.05, "triangle", 0.014, 0.1);
  },
  /** heavy panel toggle: low thunk plus contact click */
  clunk() {
    blip(96, 0.09, "square", 0.05);
    blip(420, 0.03, "square", 0.02, 0.05);
  },
  /** interface power-on arpeggio */
  boot() {
    [261, 330, 392, 523].forEach((f, i) => blip(f, 0.13, "sine", 0.032, i * 0.07));
  },
  /** launch sting */
  launch() {
    sweep(200, 1400, 0.3, "sawtooth", 0.018);
  },
};
