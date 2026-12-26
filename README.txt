TFI BANISA

Run with Node.js 22 or later. In this folder run npm start, then open
http://127.0.0.1:3000/ for local play or /online for rooms.
Run npm test to check local play, room actions, live updates and verification.
Deploy the whole folder including photos/ and films.json to one Node instance.
Rooms are held in memory and disappear on restart.

Movie verification
The index contains 211 films with selected cast and crew credits, including
directors and composers. Each films.json entry has a title, Wikipedia source,
credited card names and alternate titles. Coverage is partial. A shared credit
confirms a match automatically. Otherwise the online table can accept or
challenge for 15 seconds. Unanswered claims are accepted. In local play the
players judge unconfirmed matches. Custom names may not have credits.
After changing films.json or verify.js run node sync-films.js, then npm test.
Restart the server after editing. The local page embeds the index for offline use.

Portraits
149 of 176 cards have bundled Wikimedia Commons images. See Card image credits
on either page for authors, source links and licenses. The other 27 use generated
illustrations. Keep photos/ beside both HTML files.
