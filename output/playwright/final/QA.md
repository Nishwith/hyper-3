# Sample 03 · Final refinement review

[Local home](http://127.0.0.1:4176/) · [Demo enquiry](http://127.0.0.1:4176/enquire/) · [Before changes](../../pre-final.tar)

This pass covers the five requested changes. Earlier carousel screenshots and reviews describe the previous design.

| Evidence | Desktop | Mobile |
| --- | --- | --- |
| Hero with artwork 03 and floating WhatsApp | [1440](opening-1440x900.jpg) | [390](opening-390x844.jpg) |
| Six services, release into Latest Drops and return | [28 s](services-1440.webm) | [27 s](services-390.webm) |
| Latest Drops | [Desktop](drops-1440.jpg) | [Mobile](drops-390.jpg) |
| Founders | [Desktop](founders-1440.jpg) | [Mobile](founders-390.jpg) |
| WhatsApp on enquiry | [Desktop](whatsapp-enquiry-1440.jpg) | [Mobile](whatsapp-submit-390.jpg) |

## Verification

- npm run build passed, including TypeScript. Gzipped JavaScript measured 127.02 kB and CSS 7.76 kB.
- npm test passed all eight enquiry tests. npm run test:browser verified demo validation, simulated failure, retry and success. No live enquiry or WhatsApp message was sent.
- [Normal motion checks](checks.json) and [reduced motion checks](report.json) passed in Playwright Chromium at 320×680, 360×800, 390×844, 768×1024, 820×900, 1024×600, 1024×768, 1280×540, 1280×720, 1366×600, 1440×900 and 1920×1080.
- The hero fit the first screen with no measured initial layout shift or horizontal overflow. All nine linked frames measured 9:16. Both 6:7 portraits measured 506 × 590.33 CSS pixels on desktop and 304.19 × 354.88 on mobile. Reviewed face framing, short screens and WhatsApp clearance.
- node qa/targeted.mjs checked layout and interaction. node qa/services.mjs recorded native smooth scrolling in both directions. Each service was checked for visibility. Additional rapid jumps passed during live resizing from desktop through mobile and the stacked layout back to short desktop.
- The six compositions stack at 320×680 and with reduced motion. Keyboard controls, menu dismissal and gallery navigation passed. Axe reported zero violations on the sampled desktop and mobile home, service and invalid enquiry states.
- Browser emulation does not cover physical devices or other browser engines. External thumbnails require network access. The approved WhatsApp destination was checked against shared content without sending a message.

## File changes

Compared existing files against the checkpoint. Added files are identified below.

- Hero and page layout — src/main.tsx, src/Prism.tsx, src/style.css
- Service sequence — src/Studies.tsx, src/studies.css
- Portfolio and portrait sizing — src/story.css
- Floating contact control — new src/WhatsApp.tsx, public/whatsapp.svg and public/whatsapp-LICENSE.txt
- Browser QA — qa/browser.mjs and new qa/targeted.mjs and qa/services.mjs
- Local evidence — output/pre-final.tar and output/playwright/final/

Shared content, other samples, server contracts and dependencies were left unchanged. No deployment or production integration was activated.
