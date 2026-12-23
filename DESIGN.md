---
name: Numen
description: A name draws its own figure across a nine-hour clock, with every sum shown.
colors:
  day-900: "#0f1859"
  day-800: "#162477"
  day-700: "#1d2f9c"
  day-600: "#2a46cb"
  day-500: "#4a66e6"
  day-400: "#8294f5"
  night-950: "#070919"
  night-900: "#0b0e26"
  night-850: "#141937"
  bone-50: "#f9efdb"
  bone-100: "#eee2c9"
  bone-200: "#dccfb4"
  bone-300: "#bfb59f"
  bone-400: "#a49b8a"
  bone-500: "#8d8779"
  bone-200-on-day: "#dfe2f6"
  bone-300-on-day: "#c8cdf0"
  bone-400-on-day: "#b7bdea"
  bone-500-on-day: "#a5ace0"
  gold-100: "#ffe7b4"
  gold-200: "#f4cf85"
  gold-300: "#eab54d"
  gold-400: "#c98f2f"
  gold-600: "#7d5a24"
  ember-300: "#f59e7d"
  ember-400: "#e2663d"
  ember-500: "#cf4a22"
  sage-400: "#86bfa6"
typography:
  display:
    fontFamily: "UnifrakturCook, 'Old English Text MT', serif"
    fontSize: "clamp(2.875rem, min(6.5vw, 11.6svh), 7.5rem)"
    fontWeight: 700
    lineHeight: 0.9
  headline:
    fontFamily: "UnifrakturCook, 'Old English Text MT', serif"
    fontSize: "clamp(2.375rem, 5vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.98
  numeral:
    fontFamily: "UnifrakturCook, 'Old English Text MT', serif"
    fontSize: "clamp(6rem, 13vw, 12rem)"
    fontWeight: 700
    lineHeight: 0.8
  body:
    fontFamily: "Texturina, Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  figures:
    fontFamily: "Texturina, Georgia, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum', 'lnum'"
rounded:
  none: "0"
  full: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.gold-300}"
    textColor: "{colors.night-900}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.gold-100}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.bone-50}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3.25rem"
  field:
    backgroundColor: "{colors.day-900}"
    textColor: "{colors.bone-50}"
    rounded: "{rounded.none}"
    padding: "0 0.875rem"
    height: "3.25rem"
---

# Design System: Numen

## The idea

**Your name draws its own figure across the clock.**

The clock has nine hours. Every letter stands at the hour of its value, so a name is a path from hour to hour, and that path is the sum: each point is one of its terms. Type and the line follows your hands. Two people never leave the same drawing, and the drawing is never decoration. If a line is on the clock, a number put it there.

Every page is a state of the same clock:

| Page | The clock shows |
|---|---|
| Home | the name as it is typed, then each of the six numbers as you scroll |
| Reading | the figure of the section you are in |
| Compatibility | two figures on one face, one leaf, one ember |
| Forecast | the hand on this year's place in the cycle of nine |
| Angel numbers | the sequence, digit to digit |
| Numbers | the star that a number's multiples draw |
| Method | any word you try |

The page is the clock's own sky. It opens on day, crosses a band of ember, and results are read at night.

## Colors

Three grounds, one metal, one fire.

- **Day** (`day-700`): the ground of the header and of every opening. `day-900` is its well (fields), `day-800` its hover. `day-400` is a numeral at rest on day, and the Personal Month in a forecast.
- **Night** (`night-900`): the ground of every result and the footer. `night-950` is its well and the clock's rim.
- **Ember** (`ember-500`): the horizon. As `ember-400` and `ember-300` it marks a master number, a karmic debt, the second person's figure, and a field in error. Nothing else.
- **Gilt** (`gold-300`): the clock's metal, the one primary button, the pressed state's underline. As text (`gold-200`): links and worked sums.
- **Leaf** (`gold-100`): the thread of a figure.
- **Bone** (`bone-50` headings and numerals, `bone-100` body, `bone-200` leads, `bone-300` secondary). On day the secondary bones lean toward the sky (`*-on-day`, set by `.ground-day`), so nothing reads as grey on blue.
- **Verdigris** (`sage-400`): strengths only.

## Typography

UnifrakturCook is for h1, h2, the wordmark and numerals. Below h2 it is too dense to scan, so everything read is Texturina, cut from the same broad pen.

Scale does the work that rules and boxes did before: numerals run from 2.25rem in the row of six to 17rem on a number's own page. Body is 1.125rem at 1.6, capped at 68ch. Sums are tabular lining figures in pale gilt, one step to a line.

Labels are plain sentence-case Texturina in `bone-300`. No small caps, no tracked capitals, no label above a heading.

Both faces have system fallbacks stretched to their measured width (top of `app/globals.css`), so nothing on the page moves when they arrive.

## Layout

A 96rem container with gutters of 1.25, 2 and 3rem. From 64rem an opening is two columns: words and form on the left, the clock on the right at up to 84svh.

- **Home:** the clock is pinned while the six numbers pass it, each one turning the hand and drawing its own figure. On a phone it is pinned at the top at 38svh, on an opaque day ground, when the screen is at least 38rem tall.
- **Results:** content on the left; the clock and an index of sections stay beside it from 64rem.
- **The form comes first.** On a phone at 390 by 844 the name, the date and the button are on screen before any scrolling.

Sections are separated by air, not by rules or alternating grounds.

## Shapes and depth

The circle and the square corner. The page is flat: no cards, no shadows, no blur, no gradients except the horizon's hard edges. The clock is the one lit object on it, and it alone has metal, relief and a shadow.

## Components

- **Button:** square, 3.25rem tall, Texturina 650. Gilt plate for the action the form exists for, outline for a second one, plain text for the rest. Pressed moves down 1px.
- **Field:** a well cut into the ground with a 2px gilt underline. Label above, hint below in `bone-300`. In error the underline is `ember-300`, the message sits below and focus moves to the field.
- **Row of six:** six numerals with their names under them, straight after the form: the answer at once, and the clock's controls. The one being read has a gilt underline.
- **Reckoning:** a number's figure, its value, its name, its worked sum, then its meaning. Longer text waits behind a `More` disclosure; the sum never does.
- **Figure:** a small face with nine faint hours and one thread. Reaching for a star draws it again.
- **Medallion:** a numeral in a small dial face, for numbers inside running content.
- **Tag:** a word in its own colour, no box: ember for "Master" and "Karmic debt".
- **Hear this name:** strikes a bell for each letter as the thread is traced again. Silent until pressed.
- **Ad unit:** a small "Advertisement" label between two hairlines, between sections, never beside the clock.

## The clock

`lib/clock/state.ts` turns a result into a `ClockState`. Two faces render it:

1. **`ClockFace`**, a flat SVG rendered on the server. It is there from the first paint and stays if the lit one can't run.
2. **`lib/clock/gl.ts`**, a lit clock in WebGL2 with no library. It loads once the clock is on screen and the page is idle, takes the SVG's place on its first frame and stops drawing when nothing moves. If frames run long it draws less finely, and if that is not enough it leaves the page to the SVG (`pace.ts`): the clock never holds up the calculator.

Add to `ClockState` first, then to both faces. Its label says in words everything the picture shows.

### Motion
- **Cast:** the rings lift out of the face, turn and settle flat. On load, and when a reading is cast.
- **Thread:** the figure is drawn point by point. While typing, the thread keeps up with the last letter.
- **Turn:** the hand and bodies turn to a new number.
- **Lean:** the light moves with a mouse. Not with touch.
- With `prefers-reduced-motion: reduce` the clock is simply set, and nothing scrolls or draws by itself.

Everything else on a page is a 150ms colour change.

## Rules

- A line on the clock always comes from a number. No ornamental figures, stars or orbits.
- A number never appears without a route to its working.
- The rings keep one order everywhere: Life Path, Expression, Soul Urge, Personality, Birthday, Maturity.
- Ember is rationed to the list above. A word in a heading never changes colour.
- The privacy promise stays beside any field that takes a name or a birth date.
- Focus is a 2px `gold-200` outline, 3px off. Targets are at least 2.75rem tall.
- Decoration never delays the calculator: no loader, no intro, no locked scroll.
