# Roadtrip-Bingo

Status: Claude-Notizen / Recherche, ungeprüft (17.12.2026), except the section «Decisions», which summarises the owner's decisions.

A bingo for the long drives in Northern Norway with guests: the owner makes a group, the guests open its link
(or QR code), type their name and get a 4×4 card with things to see on the road. Every tick brings an
animal, every full line a party.

Idea, research and the design rounds are kept in the owner's private notes.

## Decisions (owner, 17.12.2026)

- **Card 4×4** to start (more readable; easy bingos can be fun), no free field. Can change later.
- **Balance:** everyone can get at least one line fairly easily; the rest is harder, so more bingos come after the first.
  Hard items may be very hard, so not every line needs one. Exact mix: try out.
- **Groups:** e.g. «guests this week»; everyone joins with their name and gets a card; old groups stay visible.
  Only insiders, easy to use.
- **No offline mode** (almost always connection in Norway).
- **Look:** cute, Northern Norway animals; summer scenery with sea and sharp mountains, no snow.
  Background **R1**: the road runs along the shore into a tunnel, no centre line, nothing on the car roof;
  the rorbu with the grass roof has a black roof. Ticked fields **S3 blue** (like the sea; not too many colours).
- **Animals 1–12** (orca, seal, sea eagle, short-eared owl, white mountain hare, reindeer, moose, fox, puffin, sheep,
  humpback fluke, lemming), one movement each; an animal on every tap, preferring ones the player hasn't seen yet.
  Keep the drawings for other projects too.
- **Bingo celebrations F1–F3:** keep all three and rotate through them.
- **Logo I** with the tunnel road at the top left of the app; **app icon I-mini** (browser tab) without the car:
  mountains, hare and card.
- **Item list:** The owner decides whether anything in it is private, then either gives it to Claude for
  a first sweep (shorter, better phrasing) or uploads it directly to the server. Placeholders until then.
- **Name** Roadtrip-Bingo; code public on GitHub (`laraAsProjects/roadtripBingo`), the list and all data only on the server.
- The owner likes the design page with older rounds folded away at the bottom (only what's relevant now at the top).

## Built so far: first version (Claude, 17.12.2026)

- **Admin** (`/admin`): one password (`data/config.json` or env `PASSWORD` + `SECRET`), cookie for 400 days,
  10 wrong tries per 15 min blocked (like sportLog). New group with a free name; per group: join link + QR code
  (made on the server, no outside service), players with a mini card (ticked fields), seen x/16, bingos, last activity;
  close / reopen a group and remove a player, each after a confirmation (removed players stay in the data).
  Old groups stay. Item list editor; «Technische Probleme» shows the last errors with their reference code.
- **Join** (`/j/<code>`, e.g. `/j/fjord-elg-4821`): type your name → card. The phone remembers you. On another phone
  (or after clearing): open the link again and tap your name. A name that is already taken is refused with a hint to tap it.
  No guest password. Unknown codes are rate-limited (30 per 15 min per IP).
- **Card:** 4×4, random from the item list: 7 easy, 6 medium, 3 hard (configurable in `data/config.json` → `card`).
  One random row or column is all easy (`easyLine`, e.g. 3 = 3 easy + 1 medium); hard items never share a row or
  column, so no line needs two hard items. Cards in a group differ: items used least in the group are preferred,
  and of 24 tries the card most different from the others is kept. Cards keep their items when the list changes later.
- **Tap** = ticked (blue); tap again = free again, with «Rückgängig» for 4 s. Each tick → the next animal of the
  player's own shuffled deck (each of the 12 once before repeats, never twice in a row). A line (row, column, diagonal)
  that is complete for the first time → the line turns stronger blue and a party plays: F1, F2, F3, F1 … per player
  (counted on the server, so it continues on another phone). «2× Bingo!» counts the complete lines. Full card →
  «Volle Karte!» party and badge.
- **Errors:** players only see plain messages (unknown/old link, round closed, name taken, server busy/unreachable,
  list not ready; anything else: «Bitte sag es <ownerName> (Code ABC123)»). `ownerName` is a server setting, not in the
  code. Details go to the server log and the admin page under the same code.
- **Item list:** only on the server (`data/items.json`); without it `items.example.json` (32 placeholders) is used.
  Admin page: one item per line, the level as a heading (`# leicht`, `# mittel`, `# schwer`) or in the line
  (`schwer: Elch`, `Elch | schwer`). «Prüfen» / «Speichern»: errors block saving (missing level, too long, too few items
  of a level for one card); hints for duplicates, more than 4 words, very long words, and fewer than 2× the items a card needs.
  The previous list is copied to `data/backups/` before each save.
- **Look:** design page drawings and movements reused directly (`public/art.js`, `public/anim.css`): scene R1, logo I,
  icon I-mini, animals 1–12, parties F1–F3. Nunito self-hosted (SIL OFL, `public/fonts/`), no outside requests.
  Phone first (390 px); long words get a smaller font until they fit. «Bewegung reduzieren» on the phone: no movements,
  the animal appears as a still picture with its name, the party only as «Bingo!».

| Path | What |
|---|---|
| `server.js` | the server: admin login, groups, join, ticks, item list, QR code, backups |
| `lib/game.js` | game rules: item list parsing/checks, balanced cards, bingo lines (tested on their own) |
| `public/` | pages (`player.*`, `admin.*`, `login.*`), drawings `art.js` + `anim.css`, `style.css`, fonts, icons |
| `vendor/qrcode-generator.js` | QR code library by Kazuhiko Arase, MIT, unchanged (licence next to it) |
| `items.example.json` | placeholder list (used when the server has no `data/items.json`) |
| `test/` | `npm test`: card/bingo unit tests and API tests against a real server with a temporary data folder |
| `deploy/` | server setup script and steps |
| `data/` | password, `state.json`, `items.json`, `backups/`: **never committed** |

## How to run locally

```sh
cp config.example.json data/config.json   # then edit: secret (long random), password, ownerName
PORT=8031 npm start                        # http://localhost:8031/admin
npm test                                   # 22 tests
```

No npm packages are needed (Node 20 or newer). App icon: `node tools/make-icons.js` writes `public/icon.svg`;
the PNG icons are screenshots of it (192 and 512 px).

## Licences

- Code: no licence file yet (same as sportLog).
- Nunito font: SIL Open Font License 1.1 (`public/fonts/OFL-Nunito.txt`).
- qrcode-generator 2.0.4: MIT (`vendor/qrcode-generator-LICENSE.txt`).
- Drawings: made new by Claude for this project (no known characters).
