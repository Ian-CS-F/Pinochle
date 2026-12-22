# Pinochle

Four-handed partnership pinochle, online with friends or against bots.

| File | What it does |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The website. No build step. |
| `cards.js`, `art.js`, `deck-*.js` | The card artwork: shared pieces, then one file for each deck (Norse, Western, Trees, Ocean, Wildlife, Birds, Mountains, National Parks, Olympians, Celtic, Wonders, Churches). |
| `engine.js` | All the rules, meld values and bots. Bots bid from a point count fitted to simulated hands, and choose each card by imagining 24 layouts of the cards they cannot see (fitting the meld, the pass and the play so far) and playing each choice out. Used by both the website and the server. |
| `server/` | The Supabase edge function `pinochle` and its two tables. It deals, checks every move, and only sends each player their own cards. |
| `test.mjs` | Rules tests and simulated games: `node test.mjs` |
| `record.js` | Packs each finished hand into 30 bytes for training, and unpacks it again. |
| `text.html` | A plain-text seat that plays by typed commands. |
| `dev/simulate.mjs` | Plays bots against each other to test changes and make training hands. |
| `dev/server.mjs` | Runs the whole game locally at http://localhost:8123 |

## Changing a rule

Edit `engine.js`, run `node test.mjs`, copy it to `server/engine.js`, then redeploy the function:

    supabase functions deploy pinochle --no-verify-jwt

The website and the server must run the same `engine.js`.

**Bot thinking.** A password-locked setting for games against bots that shows the reason behind each bot's move. The password is in `app.js` (`THINK_WORD`), so it is a light lock, not security.

**Bot confidence.** A house rule: bots bid up to 80, 90, 100, 110 or 120% of a hand's estimate. Each hand record keeps the level.

**Seating.** In the lobby the host can swap any two seats and choose which seats are bots. A bot seat the host sets is kept from people who join, until the host opens it (also possible during a game, under Bot seats in the menu).
