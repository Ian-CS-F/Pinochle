# Pinochle

Four-handed partnership pinochle, online with friends or against bots.

| File | What it does |
| --- | --- |
| `index.html`, `style.css`, `app.js` | The website. No build step. |
| `cards.js` | The card artwork: pips, the Norse court, the card back and the serpent ring. |
| `engine.js` | All the rules, meld values and bots. Used by both the website and the server. |
| `server/` | The Supabase edge function `pinochle` and its two tables. It deals, checks every move, and only sends each player their own cards. |
| `test.mjs` | Rules tests and simulated games: `node test.mjs` |
| `dev/server.mjs` | Runs the whole game locally at http://localhost:8123 |

## Changing a rule

Edit `engine.js`, run `node test.mjs`, copy it to `server/engine.js`, then redeploy the function:

    supabase functions deploy pinochle --no-verify-jwt

The website and the server must run the same `engine.js`.
