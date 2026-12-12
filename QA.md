# The Art of X · Refinement review

12 December 2026. Windows local production preview at http://127.0.0.1:4176/. Chromium 160.0.8195.19. Open [the comparison viewer](output/playwright/review.html) for before and after pairs, including each service. The two WebM recordings show real-time motion. Section captures use reduced motion to make comparisons at rest. Original captures are viewport crops. Refined section captures include the whole section, which can extend below the fold.

## Results

- TypeScript, Vite production build and all eight server tests passed. Compiled JS 126.97 kB and CSS 7.02 kB gzip. No new dependencies.
- All 26 archived files under public, shared, api and server matched the checkpoint byte for byte. Compared every title, thumbnail, destination and WhatsApp URL to the local JSON. All nine images decoded at both review sizes. Project images depend on the remote host.
- The nine original viewport sizes plus 1366 × 600, 1280 × 540 and 1024 × 600 passed without horizontal page overflow. Selectors and captions were checked in all six states at all twelve sizes. The hero controls fit in these viewports.
- Keyboard checks covered Escape and focus return, Enter and Space service selection and arrow-key traversal of all nine project links. The gallery buttons moved forward four positions and back in both recordings. Demo form validation, simulated failure, retry, success and navigation back to Work passed. No external enquiry or deployment.
- Axe initially flagged white text on the violet swatch. Changing that label to black cleared the finding. Final scans of desktop and mobile home and invalid enquiry states returned no WCAG A/AA violations for the configured rules. This is a partial automated check.

## Visual review

Evidence paths refer to output/playwright/after. Single-reviewer assessment using the workspace rubric.

| Area | Score | Observation |
| --- | ---: | --- |
| Originality | 19/20 | opening, line and construction show three readings of the same axes. service0–5 use six distinct compositions within a consistent selector. |
| Brand | 15/15 | The source geometry and inventory match. The larger X ends at the hero. The process and closing use paths and the isolated focal dot. |
| Visual design | 14/15 | about shows added separation between lines and headline. service3 shows the name moved clear of the photograph. Gallery thumbnails retain their varying original resolution. |
| Animation | 17/20 | Both tour recordings and frames sheets show assembly, controls, forward and reverse scrolling. Fast scrolling can leave a photograph partly masked until the reveal completes. |
| Responsive | 10/10 | short, hero, gray and service captures show the phone layout and short desktop review. |
| Performance | 6/10 | Throttled frame pacing remains variable. See below. |
| UX | 9/10 | The interactive controls and demo journey passed. Viewing all work requires scrolling the rail. |

Total 90/100. This score is a design assessment, not certification.

## Motion and performance evidence

The desktop tour lasts 43.24 seconds and the mobile tour lasts 41.36 seconds. The script exercises pointer tilt on desktop and touch selection on mobile. It checks all six settled service states, forward and reverse gallery movement and navigation into the demo. To separate screenshot-induced viewport shifts from the actual interaction, the final recordings run independently of still capture. The recording harness requests decoding of all project images upon reaching the gallery for repeatable inspection. Normal browsing uses native lazy loading.

390 × 844, local preview, Chromium 4× CPU slowdown, no network throttle. In report.json and the two standalone motion files, LCP ranged from 1,644 to 2,012 ms, CLS was 0 and recorded artwork interaction event duration ranged from 128 to 240 ms. The full suite recorded a 6.2 s interval. Individual runs also showed long intervals. The short synthetic scroll is highly sensitive to a single stall.

A further control comparison in profile.json sampled a 2.4 s forward and reverse scroll. Blank and reduced-motion runs each returned 145 frame intervals. Animated runs returned 104 and 139. The first had a 2,467 ms interval and two observed long tasks of 63 and 82 ms. The second had a 50 ms maximum interval. The cause of the large outliers remains unresolved. No field INP, physical device, screen reader, Safari or Firefox results are claimed.

## Repeat locally

With the production preview running, use npm run test:browser for behavior, screenshots, axe and the lab run. Run node qa/browser.mjs --motion and node qa/profile.mjs separately. Run node qa/review.mjs --stills for the paired screenshots, node qa/review.mjs for the recordings and node qa/frames.mjs for frame sheets and viewer checks. The earlier source archive and first comparison captures stay under output.
