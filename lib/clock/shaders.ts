/** GLSL for the lit clock (lib/clock/gl.ts). Colours are linear; `show` maps them to the screen. */

const LIGHT = /* glsl */ `
precision highp float;
uniform vec3 uKey;
uniform vec3 uEye;
vec3 room(vec3 d, float rough) {
  float s = .05 + rough * .55;
  vec3 c = mix(vec3(.05, .03, .035), vec3(.1, .13, .34), smoothstep(-.3, .9, d.y));
  c += vec3(3.2, 2.8, 2.1) * smoothstep(1. - .07 - s, 1. - .01, dot(d, uKey)) / (1. + rough * 5.);
  c += vec3(1.1, .95, .7) * smoothstep(.09 + s, 0., abs(d.y - .5 - .3 * d.x)) * smoothstep(-.3, .3, d.z) / (1. + rough * 3.);
  c += vec3(.5, .17, .07) * smoothstep(-.25, -.95, d.y);
  return c;
}
vec3 gild(vec3 n, vec3 v, vec3 tint, float rough) {
  vec3 f = tint + (1. - tint) * pow(1. - max(dot(n, v), 0.), 5.);
  return f * room(reflect(-v, n), rough) + tint * (.07 + .3 * max(dot(n, uKey), 0.));
}
vec4 show(vec3 c, float a) {
  c = c / (1. + .32 * max(c.r, max(c.g, c.b)));
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  return vec4(c * a, a);
}
const vec3 GILT = vec3(1., .69, .27);
const vec3 EMBER = vec3(.74, .115, .035);
`;

const VIEW = /* glsl */ `
uniform mat3 uView;
uniform float uFit;
const float DIST = 5.2;
vec4 project(vec3 p) {
  float w = (DIST - p.z) / DIST;
  return vec4(p.xy * uFit, -p.z * .3 * w, w);
}
`;

/** Rings, bodies, hand and borders: any mesh, gilded or enamelled. */
export const METAL_VS = /* glsl */ `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
uniform mat3 uTurn;
uniform vec3 uMove;
uniform float uSize;
out vec3 vPos;
out vec3 vNormal;
${VIEW}
void main() {
  vPos = uView * (uTurn * (aPos * uSize) + uMove);
  vNormal = uView * uTurn * aNormal;
  gl_Position = project(vPos);
}`;

export const METAL_FS = /* glsl */ `#version 300 es
${LIGHT}
in vec3 vPos;
in vec3 vNormal;
uniform vec3 uTint;
uniform float uRough;
uniform float uEnamel;
out vec4 color;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vPos);
  vec3 gilt = gild(n, v, uTint, uRough);
  vec3 glaze = uTint * (.3 + 1.1 * max(dot(n, uKey), 0.)) + room(reflect(-v, n), .02) * (.05 + .5 * pow(1. - max(dot(n, v), 0.), 4.));
  color = show(mix(gilt, glaze, uEnamel), 1.);
}`;

/** The face: rim, ivory letter ring and enamel sky in one quad, relief taken from a drawn mask. */
export const FACE_VS = /* glsl */ `#version 300 es
layout(location = 0) in vec3 aPos;
out vec2 vFace;
out vec3 vPos;
${VIEW}
void main() {
  vFace = aPos.xy;
  vPos = uView * aPos;
  gl_Position = project(vPos);
}`;

export const FACE_FS = /* glsl */ `#version 300 es
${LIGHT}
#define TAU 6.28318530718
in vec2 vFace;
in vec3 vPos;
uniform mat3 uView;
uniform vec3 uKeyLocal;
uniform sampler2D uMarks;
uniform sampler2D uLit;
uniform vec4 uRings[6];
uniform float uRadii[6];
uniform vec4 uBodies[6];
uniform vec3 uHand;
uniform vec4 uBand;
out vec4 color;

float marks(vec2 p, float lod) { return textureLod(uMarks, vec2(p.x, -p.y) * .5 + .5, lod).a; }
float inked(vec2 p) { return smoothstep(.3, .7, texture(uMarks, vec2(p.x, -p.y) * .5 + .5).a); }
float relief(vec2 p, float r) {
  float a = atan(p.x, p.y);
  float turned = sin(a * 36. + r * 44.) * sin(a * 36. - r * 44.) * .0005 * smoothstep(.16, .5, r) * step(r, uBand.z);
  return marks(p, 2.4) * (r > uBand.x ? .0038 : .003) + turned;
}
float shade(vec2 p) {
  vec3 l = uKeyLocal;
  float dark = 0.;
  for (int i = 0; i < 6; i++) {
    vec3 n = uRings[i].xyz;
    float t = (uRings[i].w * n.z - dot(vec3(p, 0.), n)) / dot(l, n);
    vec3 q = vec3(p, 0.) + l * t - vec3(0., 0., uRings[i].w);
    float d = abs(length(q) - uRadii[i]);
    float soft = .012 + .14 * max(t, 0.);
    if (t > 0.) dark = max(dark, (1. - smoothstep(.004, .006 + soft, d)) * .5 / (1. + 3. * t));
    vec3 b = uBodies[i].xyz - vec3(p, 0.);
    float bd = length(b - l * dot(b, l));
    if (uBodies[i].w > 0.) dark = max(dark, (1. - smoothstep(uBodies[i].w * .7, uBodies[i].w * 1.5, bd)) * .6);
  }
  if (uHand.z > 0.) {
    vec2 q = p + l.xy / l.z * .1;
    vec2 dir = uHand.xy;
    float along = clamp(dot(q, dir), .15, .66);
    dark = max(dark, (1. - smoothstep(.008, .045, length(q - dir * along))) * .55);
  }
  return dark;
}
void main() {
  float r = length(vFace);
  float aa = fwidth(r) * 1.2;
  if (r > 1.) {
    vec2 q = vFace + uKeyLocal.xy / uKeyLocal.z * .1;
    float a = .55 * (1. - smoothstep(.92, 1.2, length(q)));
    float edge = 1. - smoothstep(1., 1. + aa, r);
    color = vec4(0., 0., .015, 1.) * a * (1. - edge) + vec4(.02, .02, .06, 1.) * edge;
    return;
  }
  float e = .0025;
  float h = relief(vFace, r);
  vec2 slope = vec2(relief(vFace + vec2(e, 0.), length(vFace + vec2(e, 0.))) - h, relief(vFace + vec2(0., e), length(vFace + vec2(0., e))) - h) / e;
  vec3 n = normalize(uView * normalize(vec3(-slope, 1.)));
  vec3 v = normalize(uEye - vPos);
  float ndl = max(dot(n, uKey), 0.);
  vec3 gloss = room(reflect(-v, n), .03);
  float ink = inked(vFace);
  float turn = fract(atan(vFace.x, vFace.y) / TAU);

  // Rim: night enamel, raised numerals.
  float hour = texture(uLit, vec2(turn, .25)).r;
  vec3 rim = vec3(.006, .008, .03) * (.5 + ndl) + gloss * .03;
  vec3 numeral = mix(gild(n, v, vec3(.56, .42, .26), .35) * .95 + vec3(.07, .05, .03), gild(n, v, GILT, .16) + GILT * .12, hour);
  vec3 c = mix(rim, numeral, ink);

  // Letter ring: ivory keys that turn to sky when their letter is in the name.
  if (r < uBand.x) {
    float on = texture(uLit, vec2(turn, .75)).r;
    vec3 ivory = vec3(.8, .69, .5) * (.32 + .72 * ndl) * (.93 + .07 * sin(turn * 900.)) + gloss * .02;
    vec3 sky = vec3(.014, .035, .3) * (.5 + 1.2 * ndl) + gloss * .05;
    c = mix(mix(ivory, vec3(.02, .015, .035), ink * .92), mix(sky, gild(n, v, GILT, .14) + GILT * .25, ink), on);
  }

  // Sky plate: translucent enamel over engine-turned metal. Day, the band of twilight, night.
  if (r < uBand.z) {
    vec2 q = vFace / uBand.z;
    float dusk = 1.34 - length(q - vec2(0., -1.62));
    float fw = fwidth(dusk) + .004;
    vec3 day = mix(vec3(.02, .055, .44), vec3(.045, .13, .74), smoothstep(-.3, 1., q.y));
    vec3 night = vec3(.006, .008, .034);
    vec3 glass = mix(day, EMBER, smoothstep(-fw, fw, dusk));
    glass = mix(glass, night, smoothstep(-fw, fw, dusk - .085));
    float glint = pow(max(dot(reflect(-v, n), uKey), 0.), 9.);
    c = glass * (.3 + .62 * ndl + 1.1 * glint) + gloss * .028;
  }
  c *= 1. - shade(vFace);
  color = show(c, 1.);
}`;

/** The centre: a domed disc that turns over to change its numeral. */
export const BOSS_VS = METAL_VS.replace("out vec3 vNormal;", "out vec3 vNormal;\nout vec2 vFace;").replace(
  "void main() {",
  "void main() {\n  vFace = aPos.xy;",
);

export const BOSS_FS = /* glsl */ `#version 300 es
${LIGHT}
in vec3 vPos;
in vec3 vNormal;
in vec2 vFace;
uniform sampler2D uNumeral;
uniform mat3 uFacing;
uniform vec3 uTint;
out vec4 color;
float mark(vec2 p, float lod) { return textureLod(uNumeral, vec2(p.x, -p.y) * .5 + .5, lod).a; }
void main() {
  float r = length(vFace);
  if (r > 1.) discard;
  float e = .02;
  float h = mark(vFace, 2.5);
  vec2 slope = vec2(mark(vFace + vec2(e, 0.), 2.5) - h, mark(vFace + vec2(0., e), 2.5) - h) / e * .05;
  vec3 n = normalize(uFacing * normalize(vec3(vFace * .28 * smoothstep(.0, 1., r) - slope, 1.)));
  vec3 v = normalize(uEye - vPos);
  float ink = smoothstep(.35, .65, mark(vFace, 0.));
  vec3 night = vec3(.008, .01, .036) * (.6 + max(dot(n, uKey), 0.)) + room(reflect(-v, n), .02) * .05;
  vec3 c = mix(night, vec3(.86, .74, .53) * (.45 + .7 * max(dot(n, uKey), 0.)), ink);
  float ring = smoothstep(.87, .885, r);
  c = mix(c, gild(normalize(n + uFacing * vec3(normalize(vFace) * (r - .94) * 9., 0.)), v, uTint, .12), ring);
  color = show(c, 1.);
}`;

/** The figure: a drawn wire, its pins and the rings of a repeated strike, all impostors in one buffer. */
export const THREAD_VS = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aSide;
layout(location = 2) in vec2 aCorner;
layout(location = 3) in vec2 aStep;
uniform float uDrawn;
uniform float uWidth;
uniform float uLift;
uniform vec3 uCast;
uniform float uShadow;
out vec2 vCorner;
out vec2 vSide;
out vec2 vStep;
out vec3 vPos;
${VIEW}
void main() {
  float kind = aStep.y;
  float spread = uShadow > 0. ? 2.6 : 1.;
  vec2 at = aPos;
  if (kind < .5) at += aSide * aCorner.x * uWidth * spread;
  else {
    float pop = smoothstep(aStep.x - .001, aStep.x + .12, uDrawn);
    float size = kind < 1.5 ? uWidth * 2.9 * mix(1., 1.5, uShadow) : uWidth * (2.9 + (kind - 1.) * 2.6);
    at += aCorner * size * pop * (1. + .5 * sin(pop * 3.14159));
  }
  vCorner = aCorner;
  vSide = aSide;
  vStep = aStep;
  vPos = uView * (vec3(at, uLift) + uCast);
  gl_Position = project(vPos);
}`;

export const THREAD_FS = /* glsl */ `#version 300 es
${LIGHT}
uniform mat3 uView;
uniform float uDrawn;
uniform float uTotal;
uniform float uShadow;
uniform float uAlpha;
uniform vec3 uTint;
in vec2 vCorner;
in vec2 vSide;
in vec2 vStep;
in vec3 vPos;
out vec4 color;
void main() {
  if (vStep.x > uDrawn) discard;
  float kind = vStep.y;
  float d = length(vCorner);
  if (uShadow > 0.) {
    float a = kind < .5 ? 1. - vCorner.x * vCorner.x : kind < 1.5 ? 1. - smoothstep(.2, 1., d) : 0.;
    color = vec4(0., 0., .01, 1.) * a * a * .42 * uAlpha;
    return;
  }
  vec3 n;
  float a = uAlpha;
  if (kind < .5) {
    n = vec3(vSide * vCorner.x, sqrt(max(0., 1. - vCorner.x * vCorner.x)));
  } else if (kind < 1.5) {
    if (d > 1.) discard;
    n = vec3(vCorner, sqrt(max(0., 1. - d * d)));
    a *= 1. - smoothstep(1. - fwidth(d) * 1.5, 1., d);
  } else {
    float w = .9 / (2.9 + (kind - 1.) * 2.6);
    float t = (d - (1. - w)) / w;
    if (abs(t) > 1.) discard;
    n = vec3(vCorner / d * t, sqrt(max(0., 1. - t * t)));
    a *= 1. - smoothstep(.7, 1., abs(t));
  }
  vec3 v = normalize(uEye - vPos);
  n = normalize(uView * n);
  float tip = uDrawn < uTotal ? exp(-(uDrawn - vStep.x) * 5.) : 0.;
  vec3 c = uTint * (.42 + .6 * max(dot(n, uKey), 0.)) + gild(n, v, uTint, .1) * .4 + vec3(1.6, 1.2, .6) * tip;
  color = show(c, a);
}`;
