TFI BANISA

Run with Node.js 22 or later. In this folder run npm start, then open
http://127.0.0.1:3000/ for local play or /online for rooms.
Run npm test to check local play, room actions, live updates and verification.
Deploy the whole folder including photos/ and films.json to one Node instance.
Rooms are held in memory and disappear on restart.

The master roster is tfi-characters.json. It includes the 73 public card names
from https://playtfibanisa.com/#cards and an expansion based on Wikipedia's
annual Telugu film lists for 2001 through 2026. Individual source URLs are in
the JSON and films.json. The 50 additions rank by credited films and include lead and supporting
cast. Music and comedian credits are incomplete. Some spelling variants or
people with the same name can remain. Treat the data as a working index.

Choose the full pool, the original 73 names or portraits only when hosting
or starting a local game. Custom additions are included in any pool.
The deck shows 48 cards per page. Search includes common aliases.
Portraits link to Wikimedia Commons, TMDB, TFDA and Idlebrain. Third-party reuse rights are unverified. 76 are cached locally.
Monograms stand in for missing photos. Remote images need internet access.

Shared movie credits are checked in films.json. If a match cannot be confirmed,
the table decides. Unanswered online claims are accepted after 15 seconds.
After editing roster or film data, run node sync-roster.js and npm test.
Restart the server to load changes. Keep the full directory together.
