# Portfolio interaction lab

This feature is an original Glass Gallery adaptation of the idea of a cursor companion and optional browser game. It deliberately reuses the existing portfolio’s paper, accent, typography and card tokens.

- The Blotcat companion is decorative and never replaces the native pointer or intercepts clicks. It appears on Home and Projects only. Its accessible toggle remembers your choice locally. It is disabled on touch/coarse-pointer devices and when the OS requests reduced motion; the animation stops on blur, leaving the viewport, or when the tab is hidden. No pointer data leaves the browser.
- Engineering Arcade is at /arcade, accessible from Home and Projects. It contains four deterministic 6×6 routing puzzles inspired by HeLa, Moneta, AFU.ID, HYstory. Each must connect nodes in order and reach the server; obstacles are immutable. Arrow keys or WASD work when the board has focus, and touch/keyboard buttons are available. No timers, account, external APIs, or live production requests are involved. ID/EN labels follow the existing language setting.
- The game models concepts, not the production architecture or real service status. Project links are public and open in new tabs.

## Verification
- Node 22: `node --experimental-strip-types --test tests/arcade.test.mjs`
- `npm run build`
- Manual: Home & Projects entry links; desktop mouse follow, link hover, toggle persistence; keyboard controls work only when board focused; reset and advance through all four levels; verify ID/EN switch, narrow touch view, reduced-motion mode, focus indicators, no overlapping live-chat widget. No deployment required for local test.
