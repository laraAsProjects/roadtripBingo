# Roadtrip-Bingo: notes for agents

- Read `README.md` first (decisions and what is built). Next steps: `ROADMAP.md`.
- **Public repo** `laraAsProjects/roadtripBingo`: no real names, no secrets, no item list in git. The owner's name only
  as the `ownerName` setting on the server. The real item list lives only in `data/items.json` on the server.
- `data/` is gitignored (config, state, items, backups). Never commit it.
- Plain Node (>= 20), no npm dependencies; keep it that way unless there is a good reason. `npm test` must pass.
- Players never see technical errors: use `fail(res, status, code)` in `server.js` with a message in `MESSAGES`;
  unexpected errors get a reference code (log + admin page).
- Drawings and movements come from the approved design page (kept in the owner's private notes, outside this repo);
  change them there first if the owner asks for a design change, then copy into `public/art.js` / `public/anim.css`.
- Before handing over a UI change: click through it at 390 px (join, tick, bingo, errors, reduced motion).
- Server: only via `deploy/setup-roadtripbingo.sh` (see `deploy/README.md`); never touch other apps.
- Git: commit after each task; push by yourself after each checked change, after checking the history for names, secrets and data (owner, 17.12.2026).
