# Chain Reaction — Share Links

Chain Reaction shares levels without a server: the whole level travels inside the link itself.
There are two kinds of link.

| Link | Made from | Opens as |
|---|---|---|
| `chainreaction.html#c=…` | Workshop → **🔗 Share as challenge** | A challenge for a friend to solve |
| `chainreaction.html#s=…` | Win panel → **🔗 Share my solution** | A replay of how a level was solved |

Both use the same building block: a **7-character part code**.

---

## The part code

Every part on the board becomes exactly 7 characters, all base-36 digits (`0–9`, `a–z`):

| Chars | Example `00k0k10` | Meaning |
|---|---|---|
| 1 | `0` | Part type: its position in `CODE_TYPES`, written with `0–9a–zA–Z` (`0` plank, `m` marble, `e` portal, `A` windmill…). The first 36 match plain base 36; capitals carry types 36–61. |
| 2–3 | `0k` | x ÷ 10 (`0k` = 20, so x = 200) |
| 4–5 | `0k` | y ÷ 10 (y = 200) |
| 6 | `1` | Rotation ÷ 15° (`1` = 15°). For a **timer** this holds its seconds instead. |
| 7 | `0` | Flags, added together: `1` flipped (conveyors, seesaws), `2` sleeping (💤 fans, conveyors, magnets) |

This works because parts snap to a 10-unit grid on a 400 × 500 board and rotate in 15° steps,
so every value fits in one or two base-36 characters.

`00k0k10` → a plank at (200, 200), rotated 15°, not flipped.

### `CODE_TYPES` is append-only

The type character is a position in the `CODE_TYPES` list in `chainreaction.html`.
**Only ever add new parts to the end of that list.** Inserting or reordering would change the
meaning of every link already sent. `PART` (the physics/drawing table) can be in any order;
`CODE_TYPES` cannot.

---

## Solution link: `#s=`

```
#s=I44y~00k0k10~Noa
   │  │       └─ name typed in the share dialog (URL-encoded, optional)
   │  └───────── the parts that solved it, 7 characters each
   └──────────── the level
```

The level is either:

- `I` + the level's id (`I44y` = level 1): three letters and digits it keeps for good, so levels can be added,
  moved or renamed without a link landing on another level (each level's `id` is in `LEVELS`), or
- a whole challenge code (`v1.…`, see below) when the solved level was a challenge.

Opening it loads that level, places the parts and plays them automatically under a
"🎬 Noa's solution" banner. Watching never awards stars and never overwrites the viewer's own
saved layout; **Try it yourself** clears the board.

---

## Challenge link: `#c=`

```
#c=v1.<fixed parts>.<friend's parts>.<wires>.<par>.<name>
```

| Field | Content |
|---|---|
| `v1` | Format version |
| fixed parts | Every part that stays on the board (goals included), 7 characters each |
| friend's parts | One type character per part in the friend's tray: the parts taken out of the machine, then any spare parts |
| wires | 4 characters per connection: index of one part + index of the other, each 2 base-36 characters, counting within *fixed parts*. A conveyor, gear or pulley pointing at a motor, windmill or gear is a **drive belt**; anything else is a **wire** from a button or windmill to the part it switches. |
| par | How many parts the creator took out, in base 36. Three stars means solving with that many or fewer. |
| name | The creator's name (URL-encoded, optional) |

Goals are not stored separately: every basket, bell, star and target balloon among the
fixed parts is a goal. Danger zones and timers are rules that come along the same way.

A challenge can only be shared after the machine has reached its goals once, so every shared
challenge is solvable. Goals and wired parts always stay fixed, so the goals and wires survive.

---

## Privacy

| Concern | Reality |
|---|---|
| What's in the link | Level, part positions and the optional name. No stars, progress, account or device info. |
| Does a server see it? | No. Everything after `#` stays in the browser and is never sent to the web server, so GitHub Pages never receives it. Nothing is stored anywhere. |
| Who can read it? | Anyone who has the link: the link *is* the data, name included. |
