# Numen

A numerology calculator that shows its working. Type a name and a birth date, and every letter takes its hour on a
gothic astronomical clock. The name draws its own figure across the dial.

**[numen.lscaturchio.xyz](https://numen.lscaturchio.xyz)** · [35-second demo](public/videos/numen-demo.mp4) ·
[Method](https://numen.lscaturchio.xyz/about)

[![The home page: a nine-hour astronomical clock with a sample name drawn across it, beside the form that draws yours](docs/screenshot.png)](https://numen.lscaturchio.xyz)

Everything is computed in the browser. There is no database and no API route, so a name and a birth date are never sent
anywhere.

## The sum is the point

Every reduction is written out in full, so you can check it:

```ts
import { buildReading, coreWorkings } from "./lib/numerology";

const reading = buildReading({
  fullName: "Thomas John Hancock",
  birth: { year: 1990, month: 5, day: 15 },
});
console.log(coreWorkings(reading));
```

```
{
  lifePath: "15 → 6, 1990 → 19 → 10 → 1; 5 + 6 + 1 = 12 → 3",
  expression: "2+8+6+4+1+1 + 1+6+8+5 + 8+1+5+3+6+3+2 = 70 → 7",
  soulUrge: "6+1 + 6 + 1+6 = 20 → 2",
  personality: "2+8+4+1 + 1+8+5 + 8+5+3+3+2 = 50 → 5",
  birthday: "15 → 6",
  maturity: "3 + 7 = 10 → 1",
}
```

The engine is plain TypeScript with no framework imports. It is tested against worked examples from published method
guides (Decoz, numerology.com and others), never against its own output. The cases in
[`content/data/methods_*.json`](content/data) carry the arithmetic by hand, and the tests assert the same numbers.

## What it calculates

- **Core numbers** ([`core.ts`](lib/numerology/core.ts)): Life Path, Expression/Destiny, Soul Urge, Personality,
  Birthday and Maturity. Master numbers 11, 22 and 33 are kept unreduced, and Y can be treated as a vowel.
- **Advanced numbers** ([`advanced.ts`](lib/numerology/advanced.ts)): Balance, Karmic Lessons, Hidden Passion,
  Subconscious Self, Rational Thought, Cornerstone, Capstone and First Vowel. Karmic Debt (13, 14, 16, 19) is flagged on
  any core number whose unreduced total hits one.
- **Chaldean** ([`chaldean.ts`](lib/numerology/chaldean.ts)): the compound and root name number under the Chaldean
  letter table.
- **Cycles** ([`cycles.ts`](lib/numerology/cycles.ts)): Personal Year, Month and Day, plus the four Pinnacles and
  Challenges with their age ranges.
- **Esoteric extras** ([`esoteric.ts`](lib/numerology/esoteric.ts)): Tarot Birth Card, Planes of Expression, Life
  Cycles, Bridge numbers, Western sun sign and Chinese zodiac.
- **Compatibility** ([`compatibility.ts`](lib/numerology/compatibility.ts)): a 0-100 harmony score between two Life
  Paths.
- **Angel numbers** ([`angel.ts`](lib/numerology/angel.ts)): classifies sequences such as 111, 1221 or 1234 as
  repeating, mirrored or ascending.

[`report.ts`](lib/numerology/report.ts) assembles the name and date numbers into one `Reading` object, which is what
the site renders. The text for each number (meanings, correspondences, the angel-number library) is JSON in
[`content/data`](content/data). The site has pages for a full reading, compatibility, forecast, angel numbers and a
number-by-number encyclopedia.

## The clock

The clock lives in [`lib/clock`](lib/clock). What it shows ([`state.ts`](lib/clock/state.ts)) and where each letter
stands ([`geometry.ts`](lib/clock/geometry.ts)) are plain, tested functions.

It is drawn twice from the same state: a flat SVG that is in the page from the start, and a lit WebGL2 clock that takes
its place once the page is quiet. Neither needs a library. You can also hear a name, on nine bells synthesised in
[`bells.ts`](lib/clock/bells.ts).

## Run it

Node.js 24 and [Bun](https://bun.sh).

```bash
git clone https://github.com/gr8monk3ys/numerology
cd numerology
bun install
bun run dev      # http://localhost:3000
```

```bash
bun run test            # vitest, every *.test.ts(x) under lib/ and components/
bun run check           # lint, typecheck, dependency boundaries, tests and the build
bun run test:e2e        # Playwright smoke spec
bun run test:mutation   # Stryker on lib/numerology (local only, ~1.5 min)
```

The mutation report lands in `reports/mutation/`. CI runs everything else on every pull request and every push to `main`. Built with Next.js 16,
React 19, Tailwind CSS v4 and TypeScript.

<details>
<summary>Ads</summary>

The site carries Google AdSense under the same publisher account as healthcalc.xyz ([`lib/adsense.ts`](lib/adsense.ts),
[`public/ads.txt`](public/ads.txt)). No ad code loads until `NEXT_PUBLIC_ADSENSE_GOOGLE_CMP=1` is set, which is done
once a consent message is published in AdSense under Privacy & messaging (Google's tag then asks for ad consent where
the law requires it). With it set, the tag loads on every page in production and Auto ads work. Ads never receive a
visitor's name or birth date.

Two in-page units stay hidden until their slot ids are also set:

- `NEXT_PUBLIC_ADSENSE_SLOT_READING`: under the core numbers of a reading.
- `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT`: on the home page and each number's page.

</details>

## Disclaimer

This is for reflection and entertainment. It makes no claims about anything.

## Licence

[GPL-3.0](LICENSE). Made by [Lorenzo Scaturchio](https://lscaturchio.xyz).
