# Portfolio interaction lab

This feature is an original Glass Gallery adaptation of an expressive brand icon and optional browser game. It deliberately reuses the existing portfolio’s paper, accent, typography and card tokens.

- The Blotcat logo replaces AB in the navbar on every route. Its head stays fixed and only its pupils follow the mouse or the most recent touch, using bounded local coordinates. The logo remains the existing Home link and has a localized accessible name. Reduced-motion users see a static neutral gaze; blur or leaving the viewport resets the pupils. Nothing follows the cursor itself, and no pointer data leaves the browser.
- Engineering Arcade is at /arcade, accessible from Home and Projects. Three activity selectors keep progress while switching. Network Routing contains four deterministic 6×6 routing puzzles inspired by HeLa, Moneta, AFU.ID, HYstory. Each must connect nodes in order and reach the server; obstacles are immutable. Arrow keys or WASD work when the board has focus, and touch/keyboard buttons are available. The board is ready immediately and the labeled, large four-button keypad sits next to it: above the board on mobile and below it on desktop. Signal Decoder contains six binary-weight challenges; Engineering Quiz contains eight practical questions and explanations. No timers, account, external APIs, or live production requests are involved. ID/EN labels follow the existing language setting.
- The game models concepts, not the production architecture or real service status. Project links are public and open in new tabs.

## Verification
- Node 22: `node --experimental-strip-types --test tests/arcade.test.mjs tests/engineering-lab.test.mjs`
- `npm run build`
- Manual: Home & Projects entry links; stationary desktop logo with left/right pupil tracking, mobile touch gaze and no second cursor; keyboard controls work only when board focused; reset and advance through all four levels; verify ID/EN switch, narrow touch view, reduced-motion mode, focus indicators, no overlapping live-chat widget. No deployment required for local test.
