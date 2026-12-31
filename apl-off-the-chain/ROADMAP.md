# APL, off the chain — roadmap

Shipped (v1): the tutorial from "APL, out loud" with the microphone swapped for
a camera. Every example has Run and Perform; Perform opens a stage that shows
the line as a sequence of moves, hangs the next pose from your own shoulders as
dashed arms, and checks the result against what the tutorial prints.
- The alphabet: 45 poses and 23 two-stroke overstrikes, enough for every symbol
  on the original page's symbol bar, the ten digits and the decimal point. Arms
  spell; a jump runs the line, a lean to the left rubs out, a duck clears. A
  held pose repeats. Lowering your arms moves to the next number or symbol.
- Pose detection is MediaPipe Pose Landmarker 1.5.0 (lite model), fetched from
  jsDelivr and Google's model store only when the camera is turned on.
- No camera needed: a mannequin makes any move you tap, through the same
  reader, and "Watch it done" performs a whole line.
- The page's content-security policy allows downloads from those two hosts and
  nothing else. The pose library tries to post usage statistics to Google
  (`odml.pa.googleapis.com/v1/log`) about once a minute; the policy refuses it
  and the library then stops trying. To allow it instead, add that host to
  `connect-src` in `src/page.html` and say so on the page: the library's README
  asks for users' informed consent.

How it is put together:
- `src/poses.js` is the logic with no page in it: the pose table, the reader
  (arm shapes from landmarks), the typist (strokes to a line of APL), jump,
  lean and duck, and the choreography for a line. `src/app.js` is the page.
- `tools/build.py` writes `index.html`. It takes the engine, the typeface, the
  tutorial text and five marked regions of script (`@share:` … `@end:`) from
  `../apl/index.html`, so the two pages keep one copy of each. Run it after
  changing either page's source.
- `tools/test.js` (node, no dependencies): 107 checks on the logic, including
  every tutorial line's choreography.
- `tools/e2e.js` (Playwright): the real pose model reading a drawn figure that
  stands in for a person, every pose, a performed example, and one photograph.

Not yet built, roughly in priority order, with who each one is for:

1. **Tune it on real people (everyone who turns the camera on).** The reader's
   thresholds (`armShape` in `src/poses.js`) come from geometry, a drawn figure
   and one photograph. A session with a few real bodies, sleeves, rooms and
   webcams should move them. Until then some poses will want exaggerating.
2. **A warm-up (first-time players).** Twenty seconds that check the camera can
   see both arms at full stretch and learn what this person's "level", "high"
   and "up" look like.
3. **A click when a stroke lands (players standing far from the screen).** A
   short Web Audio tick on each strike and a tone on run, so the screen does not
   have to be read from three metres away.
4. **Another way to run (players who cannot jump, and slow machines).** Under
   about eight frames a second a half-second jump can fall between frames. A
   held two-arm pose could run the line as well.
5. **Seated and one-arm alphabets (players who cannot make these poses).** Today
   the fallback is tapping the moves or typing.
6. **Letters (freestyle players).** One pose writes a name: the one the example
   wants, or the last one given a value. A second layer, flag semaphore say,
   would spell new ones.
7. **Your pose as generation zero (everyone, for the finale).** Draw the
   skeleton into the Life grid and run `life` on it.
8. **Keep the library close (the site's owner).** If the CDN or the model store
   ever goes away, the four files (about 20 MB) can be served from this
   repository instead; `tools/e2e.js` already fetches and caches them.

Not yet tested: real people in front of a real camera, beyond one photograph;
Safari, Firefox and phones (only Chromium, with phone-sized emulation); the
graphics-card path on real hardware (here it ran on a software renderer at
about six frames a second); a real screen reader.
