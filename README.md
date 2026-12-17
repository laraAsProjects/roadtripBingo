# Roadtrip-Bingo

Status: in use since 17.12.2026 (first version).

A cute bingo for long drives with guests in Northern Norway. Each player gets their own 4×4 card with things to
spot on the road. Tap a field when you see it: an animal runs, flies or hops across the screen. A full row,
column or diagonal is a bingo and starts a small party.

Live: https://roadtrip-bingo.laraas.ch

## How it works

- **Groups:** the admin creates a group (e.g. «guests this week») and shares its link or QR code.
  Guests type their name and get a card; no account or password needed. Opening the link again on another phone
  and tapping your name brings your card back.
- **Cards:** 4×4, drawn at random from a list of things tagged easy, medium or hard. Every card has one line that
  is easy to get; the hard items are spread so no line needs two of them. Cards in a group differ.
- **Animals:** 12 Northern Norway animals (orca, seal, sea eagle, owl, hare, reindeer, moose, fox, puffin, sheep,
  humpback whale, lemming), each with its own movement. Every player sees each animal once before any repeats,
  and every player has their own animal next to their name.
- **Bingo:** the line turns dark blue and one of three parties plays, in turn: animals cheering, Norwegian flag
  confetti, an animal party. A full card gets an extra celebration.
- **Admin page** (`/admin`): create, close, reopen and delete groups; see each player's progress; edit the list of
  things to spot; see recent technical problems with their reference codes.
- **Friendly errors:** players only see plain messages (old link, round over, server busy); technical details go to
  the server log and the admin page under a short reference code.
- **Light and private:** plain Node, no npm packages, no outside requests (font and QR code are served by the app).
  The list of things, groups and passwords live only on the server, never in this repository.
  «Reduce motion» on the phone is respected.

## Project layout

| Path | What |
|---|---|
| `server.js` | the server: admin login, groups, join, ticks, item list, QR code, backups |
| `lib/game.js` | game rules: list parsing and checks, balanced cards, bingo lines |
| `public/` | pages (player, admin, login), drawings `art.js` + movements `anim.css`, styles, fonts, icons |
| `vendor/qrcode-generator.js` | QR code library by Kazuhiko Arase (MIT, unchanged) |
| `items.example.json` | placeholder list, used until the admin saves a real one |
| `test/` | unit tests (cards, bingo lines) and API tests against a real server |
| `deploy/` | server setup script and steps (`deploy/README.md`) |
| `data/` | settings, groups, the real list and backups: only on the server, **never committed** |

## Run locally

```sh
mkdir -p data && cp config.example.json data/config.json   # then edit: secret, password, ownerName
PORT=8031 npm start                                        # http://localhost:8031/admin
npm test
```

Node 20 or newer. App icons: `node tools/make-icons.js` writes `public/icon.svg`.

## Licences

- Nunito font: SIL Open Font License 1.1 (`public/fonts/OFL-Nunito.txt`).
- qrcode-generator 2.0.4: MIT (`vendor/qrcode-generator-LICENSE.txt`).
- Drawings: original, made for this project.

Next steps and ideas: `ROADMAP.md`.
