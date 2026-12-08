---
name: verify
description: Boots the Numen Next.js dev server and checks that the home page renders the numerology dial for the sample name.
---

# Verify numerology (Numen)

Everything is computed in the browser, so no env file or backend is needed.

1. Install: `bun install --frozen-lockfile`
2. Start, probe and stop in one command (port 3100 is taken by Playwright's own server, so use another):

   ```bash
   (bun run dev --port 3140 >/dev/null 2>&1 &)
   for i in $(seq 60); do curl -fsS -o /dev/null localhost:3140 && break; sleep 1; done
   curl -sS -w '%{http_code}\n' -o home.html localhost:3140
   grep -o 'aria-label="Dial set to[^"]*"' home.html | head -1
   grep -o '<title>[^<]*</title>' home.html
   pkill -f 'next dev --port 314[0]'; rm home.html
   ```

3. Expected: `200`, a line starting `aria-label="Dial set to Life Path 1, Expression 8, Soul Urge 7, ...`, and `<title>Numen · Esoteric Numerology Calculator</title>`.

For a change to the reading form or a result page, also run `bun run test:e2e` (Playwright boots its own server on 3100 and asserts the dial and the reading link are visible).
