# Roadtrip-Bingo: roadmap

Status: Claude-Notizen / Recherche, ungeprüft (17.12.2026).

## Next

1. **The owner tries the first version** (local link or after going live) and gives feedback.
2. **Real item list:** the owner decides whether to give it to Claude for a first sweep (shorter,
   better phrasing, easy/medium/hard) or to paste it herself on the admin page («Liste der Dinge»). Aim: about
   14 easy, 12 medium, 6 hard or more (2× what one card needs).
3. **Go live** at `roadtrip-bingo.laraas.ch`: push the repo, DNS A record `roadtrip-bingo`, then
   `deploy/setup-roadtripbingo.sh` on the server (steps in `deploy/README.md`).

## Open points (for the owner)

- Card mix: 7 easy, 6 medium, 3 hard with one all-easy row or column. Try on a drive, then tune (`card` in `data/config.json`).
- Should the owner be able to see a player's whole card on the admin page (not only which fields are ticked)?
- One card per group (whole week) for now. A «new round» button (new cards for everyone in a group) if wanted.
- «Who's close» view for the group (e.g. «Anna: 1 to Bingo!») and a shout when someone wins: not in v1.
- Sound on tap: none in v1.
- Very long single words (over ~15 letters) rely on the phone's hyphenation; check on the owner's phone with the real list.
