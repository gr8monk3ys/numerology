/**
 * The clock as a lit object: enamel, ivory and gilt, drawn with WebGL2 and no
 * library. It renders only while something is moving, so a settled clock costs
 * nothing. Returns null where WebGL2 is missing; the drawn face stays up then.
 */
import { RADII, uprightTurn, type Point } from "./geometry";
import { nextDetail, SAMPLE } from "./pace";
import { BOSS_FS, BOSS_VS, FACE_FS, FACE_VS, METAL_FS, METAL_VS, THREAD_FS, THREAD_VS } from "./shaders";
import type { ClockState, Thread } from "./state";

export interface LitClock {
  set(state: ClockState): void;
  /** Lift the rings off the face, turn them over and let them settle. */
  cast(): void;
  /** Draw the first figure again from its start, telling the caller as each point is reached. */
  trace(onPoint: (index: number) => void, onEnd: () => void): void;
  /** Where the visitor is looking from: -1 to 1 on each axis. */
  look(x: number, y: number): void;
  destroy(): void;
}

export interface LitClockOptions {
  /** Font families for the numerals and the letters. */
  display: string;
  text: string;
  /** No movement: every change is simply shown. */
  still: boolean;
  onFirstFrame(): void;
  onLost(): void;
}

type V3 = [number, number, number];
/** Column-major, as WebGL reads it. */
type M3 = number[];

const RINGS = RADII.rings;
const RAD = Math.PI / 180;
/** The canvas is larger than the clock so lifted rings and the shadow aren't cut off. */
export const BLEED = 1.24;
const LEAF: V3 = [1, 0.8, 0.42];
const EMBER_LEAF: V3 = [1, 0.3, 0.12];
const LIT_WIDTH = 1080;

const mul = (a: M3, b: M3): M3 => {
  const out: M3 = [];
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) out.push(a[r]! * b[c * 3]! + a[3 + r]! * b[c * 3 + 1]! + a[6 + r]! * b[c * 3 + 2]!);
  return out;
};
const apply = (m: M3, v: V3): V3 => [
  m[0]! * v[0] + m[3]! * v[1] + m[6]! * v[2],
  m[1]! * v[0] + m[4]! * v[1] + m[7]! * v[2],
  m[2]! * v[0] + m[5]! * v[1] + m[8]! * v[2],
];
const transposed = (m: M3): M3 => [m[0]!, m[3]!, m[6]!, m[1]!, m[4]!, m[7]!, m[2]!, m[5]!, m[8]!];
/** Rotation about a unit axis. */
const about = ([x, y, z]: V3, angle: number): M3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
};
const unit = (v: V3): V3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** A clock angle (clockwise from the top) as a direction, y up. */
const toward = (angle: number): [number, number] => [Math.sin(angle * RAD), Math.cos(angle * RAD)];

/** A value that eases to its target like something with weight. */
class Weighted {
  speed = 0;
  constructor(public value: number, public target = value, private stiffness = 42, private damping = 11) {}
  step(dt: number): boolean {
    const pull = (this.target - this.value) * this.stiffness - this.speed * this.damping;
    this.speed += pull * dt;
    this.value += this.speed * dt;
    if (Math.abs(this.target - this.value) < 0.0004 && Math.abs(this.speed) < 0.002) {
      this.value = this.target;
      this.speed = 0;
      return false;
    }
    return true;
  }
  snap() {
    this.value = this.target;
    this.speed = 0;
  }
}
/** Turn an angle the short way round. */
function turnTo(w: Weighted, angle: number) {
  w.target = w.value + ((((angle - w.value) % 360) + 540) % 360) - 180;
}

function torus(radius: number, tube: number, around = 180, across = 12) {
  const data: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= around; i++) {
    const a = (i / around) * Math.PI * 2;
    for (let j = 0; j <= across; j++) {
      const b = (j / across) * Math.PI * 2;
      const n: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
      data.push(Math.cos(a) * radius + n[0] * tube, Math.sin(a) * radius + n[1] * tube, n[2] * tube, ...n);
      if (i < around && j < across) {
        const k = i * (across + 1) + j;
        index.push(k, k + across + 1, k + 1, k + 1, k + across + 1, k + across + 2);
      }
    }
  }
  return { data, index };
}

function sphere(across = 28, up = 18) {
  const data: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= up; i++) {
    const t = (i / up) * Math.PI;
    for (let j = 0; j <= across; j++) {
      const a = (j / across) * Math.PI * 2;
      const n: V3 = [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)];
      data.push(...n, ...n);
      if (i < up && j < across) {
        const k = i * (across + 1) + j;
        index.push(k, k + across + 1, k + 1, k + 1, k + across + 1, k + across + 2);
      }
    }
  }
  return { data, index };
}

/** A sword hand pointing up, ridged along its middle so its two flanks catch different light. */
function hand() {
  const outline: [number, number][] = [[0.012, 0.1], [0.012, 0.3], [0.036, 0.4], [0.013, 0.49], [0.011, 0.6], [0.03, 0.62], [0.0, 0.7]];
  const data: number[] = [];
  const index: number[] = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < outline.length - 1; i++) {
      const [x0, y0] = outline[i]!;
      const [x1, y1] = outline[i + 1]!;
      const ridge = 0.018;
      const n = unit([side * ridge, 0, (x0 + x1) / 2 + 0.004]);
      const k = data.length / 6;
      for (const p of [[0, y0, ridge], [side * x0, y0, 0], [0, y1, ridge], [side * x1, y1, 0]]) data.push(...p, ...n);
      index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
  }
  return { data, index };
}

/** Lay a figure out as wire, pins and strike rings. Returns its length and where each point falls along it. */
function layThread(points: Point[]) {
  const data: number[] = [];
  const stops: number[] = [];
  const at = points.map((p) => toward(p.angle).map((c) => c * RADII.figure) as [number, number]);
  let run = 0;
  const quad = (corners: [number, number][], place: (c: [number, number]) => { p: [number, number]; s: number }, side: [number, number], kind: number) => {
    for (const i of [0, 1, 2, 2, 1, 3]) {
      const corner = corners[i]!;
      const { p, s } = place(corner);
      data.push(...p, ...side, ...corner, s, kind);
    }
  };
  points.forEach((point, i) => {
    const from = at[i - 1];
    const here = at[i]!;
    if (from) {
      const length = Math.hypot(here[0] - from[0], here[1] - from[1]);
      const side: [number, number] = [-(here[1] - from[1]) / length, (here[0] - from[0]) / length];
      const start = run;
      run += length;
      quad([[-1, 0], [1, 0], [-1, 1], [1, 1]], ([, along]) => ({ p: along ? here : from, s: start + along * length }), side, 0);
    }
    stops.push(run);
    const square: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let k = Math.min(point.strikes, 5); k >= 1; k--) quad(square, () => ({ p: here, s: run }), [0, 0], k);
  });
  return { data: new Float32Array(data), total: run, stops };
}

interface Wire {
  points: Point[];
  tone: Thread["tone"];
  buffer: WebGLBuffer;
  vao: WebGLVertexArrayObject;
  count: number;
  total: number;
  stops: number[];
  drawn: number;
  rate: number;
  fade: number;
  leaving: boolean;
}

/** Learned once and kept from page to page: how finely this device can draw. 0 leaves it to the drawn clock. */
let detail = 1;

export function createLitClock(canvas: HTMLCanvasElement, options: LitClockOptions): LitClock | null {
  if (!detail) return null;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  const gl = context;
  const still = options.still;

  function program(vs: string, fs: string) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    const found = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(p, name));
      return found.get(name) ?? null;
    };
    return { p, u };
  }
  const face = program(FACE_VS, FACE_FS);
  const metal = program(METAL_VS, METAL_FS);
  const boss = program(BOSS_VS, BOSS_FS);
  const thread = program(THREAD_VS, THREAD_FS);
  for (const { p } of [face, metal, boss, thread]) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      for (const s of gl.getAttachedShaders(p) ?? []) console.warn("Numen clock:", gl.getShaderInfoLog(s));
      return null;
    }
  }

  function mesh({ data, index }: { data: number[]; index: number[] }) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    for (const slot of [0, 1]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 24, slot * 12);
    }
    return { vao, count: index.length };
  }
  const plane = (s: number) => ({ data: [-s, -s, 0, 0, 0, 1, s, -s, 0, 0, 0, 1, -s, s, 0, 0, 0, 1, s, s, 0, 0, 0, 1], index: [0, 1, 2, 2, 1, 3] });
  const faceMesh = mesh(plane(1.22));
  const bossMesh = mesh(plane(1));
  const ringMeshes = RINGS.map((r) => mesh(torus(r, 0.0062)));
  const borders = [mesh(torus(0.994, 0.016)), mesh(torus(RADII.bandOuter, 0.0075, 180, 8)), mesh(torus(RADII.bandInner, 0.009, 180, 8))];
  const ball = mesh(sphere());
  const handMesh = mesh(hand());

  // The drawn mask: numerals and letters, read back as relief and as ink.
  const small = canvas.clientWidth * Math.min(devicePixelRatio, 2) < 900;
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = small ? 1024 : 2048;
  const marksTexture = gl.createTexture();
  const plate = document.createElement("canvas");
  plate.width = plate.height = 512;
  const numeralTexture = gl.createTexture();
  function upload(texture: WebGLTexture | null, source: HTMLCanvasElement) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function engrave(state: ClockState) {
    const c = sheet.getContext("2d")!;
    const half = sheet.width / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, sheet.width, sheet.height);
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const strike = (text: string, angle: number, radius: number, font: string, size: number) => {
      const [x, y] = toward(angle);
      c.setTransform(1, 0, 0, 1, half + x * radius * half, half - y * radius * half);
      c.rotate(uprightTurn(angle) * RAD);
      c.font = font;
      c.fillText(text, 0, size * 0.34 * half);
    };
    for (let n = 1; n <= 9; n++) strike(String(n), (n - 1) * 40, RADII.numeral, `700 ${0.115 * half}px ${options.display}`, 0.115);
    const size = state.band.length > 9 ? 0.078 : 0.07;
    for (const m of state.band) strike(m.label, m.angle, RADII.letter, `650 ${size * half}px ${options.text}`, size);
    upload(marksTexture, sheet);
  }
  function strikeNumeral(text: string) {
    const c = plate.getContext("2d")!;
    c.clearRect(0, 0, 512, 512);
    c.textAlign = "center";
    c.font = `700 ${text.length > 2 ? 210 : text.length > 1 ? 270 : 340}px ${options.display}`;
    const box = c.measureText(text);
    c.fillText(text, 256 + (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2, 256 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    upload(numeralTexture, plate);
  }

  // Which hours and which letter keys are lit, by angle.
  const litNow = new Float32Array(LIT_WIDTH * 2);
  const litNext = new Float32Array(LIT_WIDTH * 2);
  const litBytes = new Uint8Array(LIT_WIDTH * 2);
  const litTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, litTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  function light(state: ClockState) {
    litNext.fill(0);
    const paint = (row: number, angle: number, width: number) => {
      const from = Math.round(((angle - width / 2) / 360) * LIT_WIDTH);
      const to = Math.round(((angle + width / 2) / 360) * LIT_WIDTH);
      for (let i = from; i < to; i++) litNext[row * LIT_WIDTH + ((i + LIT_WIDTH) % LIT_WIDTH)] = 1;
    };
    state.hours.forEach((on, i) => on && paint(0, i * 40, 40));
    const angles = state.band.map((m) => m.angle).sort((a, b) => a - b);
    const gap = Math.min(...angles.slice(1).map((a, i) => a - angles[i]!));
    for (const m of state.band) if (m.lit) paint(1, m.angle, Math.min(gap, 40) * 0.94);
  }
  function uploadLit() {
    for (let i = 0; i < litNow.length; i++) litBytes[i] = litNow[i]! * 255;
    gl.bindTexture(gl.TEXTURE_2D, litTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, LIT_WIDTH, 2, 0, gl.RED, gl.UNSIGNED_BYTE, litBytes);
  }

  const tiltX = new Weighted(0, -0.2, 26, 9);
  const tiltY = new Weighted(0, 0.1, 26, 9);
  const handTurn = new Weighted(0, 0, 30, 7.5);
  const handSize = new Weighted(0, 0, 60, 13);
  const bodies = RINGS.map(() => ({
    turn: new Weighted(0, 0, 20, 7),
    size: new Weighted(0, 0, 60, 12),
    lift: new Weighted(0, 0, 60, 9),
    flagged: false,
  }));
  let flip = 1;
  let numeral = "";
  let pendingNumeral = "";
  let bandLabels = "";
  let tumble = 1;
  let wires: Wire[] = [];
  let tracing: { wire: Wire; next: number; onPoint(i: number): void; onEnd(): void } | null = null;
  let frame = 0;
  let last = 0;
  let visible = true;
  let dead = false;
  let shown = false;
  let restless = true;

  function wireFor(t: Thread): Wire {
    const { data, total, stops } = layThread(t.points);
    const vao = gl.createVertexArray()!;
    const buffer = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (let slot = 0; slot < 4; slot++) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 32, slot * 8);
    }
    const seconds = Math.min(2.6, Math.max(0.5, t.points.length * 0.15));
    return { points: t.points, tone: t.tone, buffer, vao, count: data.length / 8, total, stops, drawn: still ? total + 1 : 0, rate: total / seconds + 0.2, fade: 1, leaving: false };
  }
  function drop(w: Wire) {
    gl.deleteBuffer(w.buffer);
    gl.deleteVertexArray(w.vao);
  }
  /** How much of `next` the drawn wire already covers: typing on extends it, anything else starts again. */
  function shared(old: Point[], next: Point[]) {
    let n = 0;
    while (n < old.length && n < next.length && old[n]!.angle === next[n]!.angle) n++;
    return n;
  }

  function weave(threads: Thread[]) {
    const current = wires.filter((w) => !w.leaving);
    threads.forEach((t, i) => {
      const old = current[i];
      const kept = old && old.tone === t.tone ? shared(old.points, t.points) : 0;
      const unchanged = old && kept === old.points.length && kept === t.points.length && old.points.every((p, k) => p.strikes === t.points[k]!.strikes);
      if (unchanged) return;
      const next = wireFor(t);
      if (old && kept > 0 && kept >= Math.min(old.points.length, t.points.length)) {
        next.drawn = still ? next.drawn : Math.min(old.drawn, next.stops[kept - 1] ?? 0);
        next.rate = 3.4;
        drop(old);
        wires[wires.indexOf(old)] = next;
      } else {
        if (old) old.leaving = true;
        wires.push(next);
      }
    });
    current.slice(threads.length).forEach((w) => (w.leaving = true));
    tracing?.onEnd();
    tracing = null;
  }

  function set(state: ClockState) {
    const labels = state.band.map((m) => m.label + m.angle.toFixed(1)).join();
    if (labels !== bandLabels) {
      bandLabels = labels;
      engrave(state);
    }
    light(state);
    if (state.centre !== (pendingNumeral || numeral) || !shown) {
      if (still || !shown) {
        numeral = state.centre;
        pendingNumeral = "";
        strikeNumeral(numeral);
      } else {
        pendingNumeral = state.centre;
        if (flip >= 0.5) flip = 0;
      }
    }
    bodies.forEach((b, ring) => {
      const body = state.bodies.find((s) => s.ring === ring);
      b.size.target = body ? (body.active ? 0.041 : 0.029) : 0;
      b.lift.target = body?.active ? 1 : 0;
      if (body) {
        turnTo(b.turn, body.angle);
        b.flagged = body.flagged;
      }
    });
    handSize.target = state.hand === null ? 0 : 1;
    if (state.hand !== null) turnTo(handTurn, state.hand);
    weave(state.threads);
    wake();
  }

  function advance(dt: number): boolean {
    let moving = false;
    const springs = [tiltX, tiltY, handTurn, handSize, ...bodies.flatMap((b) => [b.turn, b.size, b.lift])];
    for (const s of springs) {
      if (still) s.snap();
      else if (s.step(dt)) moving = true;
    }
    if (tumble < 1) {
      tumble = Math.min(1, tumble + dt / 2.7);
      moving = true;
    }
    if (flip < 1) {
      const before = flip;
      flip = Math.min(1, flip + dt / 0.5);
      if (before < 0.5 && flip >= 0.5) {
        numeral = pendingNumeral;
        pendingNumeral = "";
        strikeNumeral(numeral);
      }
      moving = true;
    }
    let relit = !shown;
    for (let i = 0; i < litNow.length; i++) {
      const gap = litNext[i]! - litNow[i]!;
      if (gap !== 0) {
        litNow[i] = still || Math.abs(gap) < 0.01 ? litNext[i]! : litNow[i]! + gap * Math.min(1, dt * 11);
        relit = true;
      }
    }
    if (relit) {
      uploadLit();
      moving = true;
    }
    for (const w of wires) {
      if (w.leaving) {
        w.fade -= still ? 1 : dt * 4;
        moving = true;
      } else if (w.drawn < w.total + 0.13) {
        w.drawn += w.rate * dt;
        moving = true;
      }
    }
    if (tracing) {
      const { wire, onPoint } = tracing;
      while (tracing.next < wire.stops.length && wire.stops[tracing.next]! <= wire.drawn) onPoint(tracing.next++);
      if (tracing.next >= wire.stops.length) {
        const { onEnd } = tracing;
        tracing = null;
        onEnd();
      }
    }
    for (const w of wires) if (w.leaving && w.fade <= 0) drop(w);
    wires = wires.filter((w) => !(w.leaving && w.fade <= 0));
    return moving;
  }

  /** How far the rings are turned out of the face during a cast: up fast, down slow, with a last small rock. */
  function rise(t: number) {
    if (t >= 1) return 0;
    if (t < 0.3) return 1 - (1 - t / 0.3) ** 3;
    const f = (t - 0.3) / 0.7;
    return (1 - f) ** 2.6 * Math.cos(f * Math.PI * 1.9);
  }

  function draw() {
    const view = mul(about([1, 0, 0], tiltX.value), about([0, 1, 0], tiltY.value));
    const back = transposed(view);
    const key = unit([-0.42 + tiltY.value * 1.6, 0.62 + tiltX.value * 1.2, 0.78]);
    const keyLocal = apply(back, key);
    const eye: V3 = [0, 0, 5.2];
    const fit = 1 / BLEED;

    const turns = RINGS.map((_, i) => {
      const lag = Math.min(1, Math.max(0, tumble * 1.25 - i * 0.05));
      const out = rise(tumble < 1 ? lag : 1);
      const axis: V3 = [Math.cos(i * 1.05 + 0.3), Math.sin(i * 1.05 + 0.3), 0];
      const angle = out * (i % 2 ? -1 : 1) * (1.15 - i * 0.06);
      return { m: about(axis, angle), z: 0.022 + bodies[i]!.lift.value * 0.035 + RINGS[i]! * Math.abs(Math.sin(angle)) };
    });
    const places = bodies.map((b, i) => {
      const [x, y] = toward(b.turn.value);
      const p = apply(turns[i]!.m, [x * RINGS[i]!, y * RINGS[i]!, 0]);
      return [p[0], p[1], p[2] + turns[i]!.z] as V3;
    });
    const [hx, hy] = toward(handTurn.value);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const begin = ({ p, u }: ReturnType<typeof program>) => {
      gl.useProgram(p);
      gl.uniformMatrix3fv(u("uView"), false, view);
      gl.uniform1f(u("uFit"), fit);
      gl.uniform3fv(u("uKey"), key);
      gl.uniform3fv(u("uEye"), eye);
      return u;
    };

    // Face
    let u = begin(face);
    gl.uniform3fv(u("uKeyLocal"), keyLocal);
    gl.uniform4f(u("uBand"), RADII.bandOuter, 0, RADII.bandInner, 0);
    gl.uniform4fv(u("uRings"), turns.flatMap((t) => [t.m[6]!, t.m[7]!, t.m[8]!, t.z]));
    gl.uniform1fv(u("uRadii"), [...RINGS]);
    gl.uniform4fv(u("uBodies"), places.flatMap((p, i) => [...p, Math.max(0, bodies[i]!.size.value)]));
    gl.uniform3f(u("uHand"), hx, hy, handSize.value > 0.5 ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, marksTexture);
    gl.uniform1i(u("uMarks"), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, litTexture);
    gl.uniform1i(u("uLit"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(faceMesh.vao);
    gl.drawElements(gl.TRIANGLES, faceMesh.count, gl.UNSIGNED_SHORT, 0);

    const threads = (shadow: boolean) => {
      const t = begin(thread);
      gl.depthMask(false);
      gl.uniform1f(t("uShadow"), shadow ? 1 : 0);
      gl.uniform1f(t("uWidth"), small ? 0.0084 : 0.0062);
      wires.forEach((w, i) => {
        const lift = 0.115 + (i % 2) * 0.02;
        gl.uniform1f(t("uLift"), shadow ? 0.003 : lift);
        gl.uniform3f(t("uCast"), shadow ? (-keyLocal[0] / keyLocal[2]) * lift : 0, shadow ? (-keyLocal[1] / keyLocal[2]) * lift : 0, 0);
        gl.uniform1f(t("uDrawn"), w.drawn);
        gl.uniform1f(t("uTotal"), w.total);
        gl.uniform1f(t("uAlpha"), Math.max(0, w.fade));
        gl.uniform3fv(t("uTint"), w.tone === "ember" ? EMBER_LEAF : LEAF);
        gl.bindVertexArray(w.vao);
        gl.drawArrays(gl.TRIANGLES, 0, w.count);
      });
      gl.depthMask(true);
    };
    threads(true);

    // Metal
    u = begin(metal);
    const place = (m: { vao: WebGLVertexArrayObject | null; count: number }, turn: M3, move: V3, size: number, tint: V3, rough: number, enamel = 0) => {
      gl.uniformMatrix3fv(u("uTurn"), false, turn);
      gl.uniform3fv(u("uMove"), move);
      gl.uniform1f(u("uSize"), size);
      gl.uniform3fv(u("uTint"), tint);
      gl.uniform1f(u("uRough"), rough);
      gl.uniform1f(u("uEnamel"), enamel);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
    };
    const flat: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const gilt: V3 = [1, 0.69, 0.27];
    borders.forEach((b) => place(b, flat, [0, 0, 0.004], 1, gilt, 0.1));
    ringMeshes.forEach((r, i) => {
      const live = Math.max(0, Math.min(1, bodies[i]!.lift.value));
      place(r, turns[i]!.m, [0, 0, turns[i]!.z], 1, [0.5 + 0.5 * live, 0.34 + 0.35 * live, 0.14 + 0.13 * live], 0.16);
    });
    places.forEach((p, i) => {
      const b = bodies[i]!;
      if (b.size.value > 0.001) place(ball, flat, p, b.size.value, b.flagged ? [0.78, 0.12, 0.035] : gilt, 0.05, b.flagged ? 1 : 0);
    });
    if (handSize.value > 0.01) {
      place(handMesh, about([0, 0, 1], -handTurn.value * RAD), [0, 0, 0.085], Math.max(0, handSize.value), [1, 0.8, 0.45], 0.2);
    }

    threads(false);

    // Centre
    u = begin(boss);
    const over = flip < 1 ? (flip < 0.5 ? flip : flip - 1) * Math.PI : 0;
    const turn = about([1, 0, 0], over);
    gl.uniformMatrix3fv(u("uTurn"), false, turn);
    gl.uniformMatrix3fv(u("uFacing"), false, mul(view, turn));
    gl.uniform3f(u("uMove"), 0, 0, 0.15);
    gl.uniform1f(u("uSize"), RADII.centre);
    gl.uniform3fv(u("uTint"), gilt);
    gl.bindTexture(gl.TEXTURE_2D, numeralTexture);
    gl.uniform1i(u("uNumeral"), 0);
    gl.bindVertexArray(bossMesh.vao);
    gl.drawElements(gl.TRIANGLES, bossMesh.count, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
  }

  const gaps: number[] = [];
  function tick(now: number) {
    frame = 0;
    if (dead) return;
    // A long gap (a hidden tab, a slow frame) must not fling the springs.
    const gap = last ? now - last : 0;
    const dt = Math.min(0.034, gap ? gap / 1000 : 0.016);
    last = now;
    if (gap && gaps.push(gap) === SAMPLE) {
      const next = nextDetail(gaps, detail);
      gaps.length = 0;
      if (next !== detail) {
        detail = next;
        if (!detail) return options.onLost();
        fit();
      }
    }
    restless = advance(dt);
    // Springs are stepped twice per frame so a stiff one stays stable at 30 fps.
    draw();
    if (!shown) {
      shown = true;
      options.onFirstFrame();
    }
    if (restless) wake();
    else last = 0;
  }
  function wake() {
    if (!frame && visible && !dead) frame = requestAnimationFrame(tick);
  }

  function fit() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    const side = Math.round(Math.min(1900, canvas.clientWidth * scale) * detail);
    if (side && side !== canvas.width) {
      canvas.width = canvas.height = side;
      wake();
    }
  }
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) wake();
  });
  sight.observe(canvas);
  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    set,
    cast() {
      if (still) return;
      tumble = 0;
      wake();
    },
    trace(onPoint, onEnd) {
      const wire = wires.find((w) => !w.leaving);
      if (!wire || !wire.points.length) return onEnd();
      wire.drawn = 0;
      wire.rate = Math.max(wire.total / (wire.points.length * 0.3), 0.8);
      tracing = { wire, next: 0, onPoint, onEnd };
      wake();
    },
    look(x, y) {
      if (still) return;
      tiltY.target = 0.1 + x * 0.24;
      tiltX.target = -0.2 + y * 0.2;
      wake();
    },
    destroy() {
      dead = true;
      tracing?.onEnd();
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      // Letting go waits for every frame still queued, which freezes a slow device: do it once they are through.
      const through = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const letGo = () => {
        if (through && !gl.isContextLost() && gl.getSyncParameter(through, gl.SYNC_STATUS) !== gl.SIGNALED) setTimeout(letGo, 250);
        else gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
      setTimeout(letGo, 250);
    },
  };
}
