TFI BANISA - FREE FAN PROTOTYPE

Run
1. Keep TFI-Banisa-free.html, online.html and server.js in the same folder.
2. With Node.js installed, open a terminal in that folder and run: node server.js
3. Open http://127.0.0.1:3000/ in a browser. Choose Play Free for pass-and-play, or Room Play for separate tabs.
4. Stop the server with Ctrl+C. Rooms disappear on restart or after inactivity.

Tests and phases
Phase 1: local game and catalog. Run: node phase1.test.js
Phase 2: room server. Run: node phase2.test.js
Both suites passed, covering validation, deals, turns, draws, recycling and wins. A two-tab room play-through also passed.

Scope
This is a local fan prototype, not a complete copy of playtfibanisa.com. Its 103-name starter catalog is not exhaustive; all included cards are free and extra names can be added.
Portraits are linked from Wikimedia Commons, with illustrations when unavailable. There is no commerce or automatic film verification. The server runs only on this computer; internet play requires an accessible deployment.

Phase 3: WebSocket live updates. Run: node phase3.test.js. The WebSocket suite and a two-tab room play-through passed.
Phase 4: 80 built-in cards link to Wikimedia Commons portraits; other or custom names use a generated illustration. If a photo cannot load, it falls back to the illustration. Open Card image credits on either page for source, creator and license links.
Image checks: catalog search, custom-card fallback, failed-photo fallback, local play, and room play were exercised in Chrome.
The default server binds to 127.0.0.1. Other devices need an accessible server deployment and address; room state is in memory and is lost on restart.

Deployment copy: edit files in tfi-deploy. Pushes to main can trigger Render to run npm test and redeploy. GitHub Actions also runs tests. Rooms are in memory and disappear on restart or free-service sleep; use one instance.
