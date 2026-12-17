# Roadtrip-Bingo on the server

Status: Claude-Notizen / Recherche, ungeprüft (17.12.2026). Live since 17.12.2026.

Runs in the shared server setup (`~/server/`, see `/workspace/CLAUDE.md` "Server for public apps") as one more
service `roadtripbingo` plus one Caddy block, at `https://roadtrip-bingo.<domain>`. Inside its container it listens
on port 3000 like the other apps; only Caddy talks to it, so no port is opened on the server. Everything is done by
`setup-roadtripbingo.sh`; it is safe to run again (backups first, stops with a message, never deletes).

1. Push this repo to GitHub (`laraAsProjects/roadtripBingo`, branch `main`).
2. DNS: an A record `roadtrip-bingo` → the server IP (like `biathlon`).
3. On the server:
   `cd ~/server`, then
   `curl -fsSLO https://raw.githubusercontent.com/laraAsProjects/roadtripBingo/main/deploy/setup-roadtripbingo.sh && sh setup-roadtripbingo.sh`
   The first time it asks for the admin password (hidden) and the name guests see in error messages.
4. Open `https://roadtrip-bingo.<domain>/admin`, log in, paste the item list, make a group.

- **Update** after a code change: the same command again.
- **New password:** `cd ~/server && sh setup-roadtripbingo.sh --new-password`
- **Data:** only on the server in `~/server/roadtripbingo-data/` (`config.json` = password, secret, name, card mix;
  `state.json` = groups, players, cards; `items.json` = the list; `backups/` = one copy of `state.json` per day,
  the last 60, and the previous list before each change).
- **Errors** a guest reports with a code: `docker compose logs roadtripbingo | grep -A20 <code>` (also on the admin page).
