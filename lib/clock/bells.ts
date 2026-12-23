/**
 * Nine bells, one to an hour. The first seven take the notes the site's
 * correspondences give them (1 is C, 2 is D, on to 7, B); 8 and 9 go on up the
 * scale. Synthesised here, so nothing is downloaded.
 */
const NOTES = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33];
/** The partials of a cast bell: hum, prime, tierce, quint, nominal and one bright edge. */
const PARTIALS: [ratio: number, gain: number, seconds: number][] = [
  [0.5, 0.35, 3.2],
  [1, 0.5, 2.4],
  [1.19, 0.28, 1.7],
  [1.5, 0.16, 1.3],
  [2, 0.32, 1.1],
  [2.74, 0.12, 0.5],
];

let audio: AudioContext | null = null;

/** Strike the bell of one hour. Only ever called from a press, so the browser lets it sound. */
export function strikeBell(hour: number, loudness = 0.16): void {
  audio ??= new AudioContext();
  void audio.resume();
  const note = NOTES[hour - 1];
  if (!note) return;
  const now = audio.currentTime;
  const out = audio.createGain();
  out.gain.value = loudness;
  out.connect(audio.destination);
  for (const [ratio, gain, seconds] of PARTIALS) {
    const tone = audio.createOscillator();
    const swell = audio.createGain();
    tone.frequency.value = note * ratio;
    swell.gain.setValueAtTime(0, now);
    swell.gain.linearRampToValueAtTime(gain, now + 0.004);
    swell.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    tone.connect(swell).connect(out);
    tone.start(now);
    tone.stop(now + seconds);
  }
}
