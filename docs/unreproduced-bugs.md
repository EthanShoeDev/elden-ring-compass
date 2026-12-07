# Unreproduced bug reports

A ledger of user-reported problems we **investigated but could not confirm**. In each one our data
and save reading look correct, but we never saw the reporter's save, so we can't rule out a real
bug. Each entry records what was checked, what it would take to settle it, and the most likely
explanation, so the next person (or the next report of the same thing) starts from there.

Reports we _did_ reproduce don't belong here: fix them and cite the issue in the code comment and
the regression test (see the `#14` notes in `packages/extractor/src/game/boss-defeat-flag.ts` and
`apps/web/src/lib/quests/lines/edgar.ts`).

Related:

- [Save-flag diff checkpoints](./projects/future/save-flag-diff-checkpoints.md): the planned tool
  for working out unknown flag meanings by diffing saves. Many entries here would be settled by one
  before/after save pair.
- Quest steps with unknown or assumed flags are tracked in code, not here: `knownGaps()` in
  `apps/web/src/lib/quests/index.ts` (`flagTodo` / `evidence: 'assumed'`).
- Bug reports use the issue form at `.github/ISSUE_TEMPLATE/bug-report.yml`, which asks for the
  save file.

## How to triage a "shows as incomplete" report

What worked for issue #14, in order:

1. **Find the exact pin.** Reporters quote the map's `x`/`y`. Project every boss/grace with
   `overworldMarkerToMasterPixel` (`apps/web/src/lib/map-affine.ts`) and take the nearest one, so
   you get the flag id we actually check rather than guessing from the name.
2. **Cross-check the flag id** against independent sources in `docs/cloned-repos-as-docs/`:
   - `dlc-data-sources/Elden-Ring-CT-TGA/…/Event Flag Manager/.cea` (named `isDefeated` flags);
   - `dlc-data-sources/ER-Save-Editor/src/db/{bosses,event_flags}.rs` (flag ids + byte/bit
     offsets, which also checks our `eventFlagOffset` addressing);
   - `dlc-data-sources/soulstruct/src/soulstruct/eldenring/events/vanilla/*.evs.py` (decompiled
     EMEVD: the event that actually _sets_ the flag is the ground truth).
3. **Read the flag across real saves.** Parse every local save (below) with
   `parseSave` + `eventFlagOffset` and print the flag per character. A flag that is never set on
   any character is suspect; one that is set on characters known to have done the thing is
   confirmed.
4. **Re-run the derived view** (`eventsDbView`, `questProgress`) on those saves, before and after
   a fix.

Local saves to test against (22 characters, all base game):

| File                                                                    | Characters                                                    |
| ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| `packages/save-parser/test/fixtures/ER0000.sl2` (committed fixture)     | 5, early game                                                 |
| `docs/cloned-repos-as-docs/dlc-data-sources/ER-Save-Lib/test/Test.sl2`  | 6, mid–late game (Edgar invasion beaten, Liurnia bosses dead) |
| `…/ER-Save-Lib/test/ER0000.sl2`                                         | same characters as `Test.sl2`                                 |
| `…/ER-Save-Lib/test/ER0000_Steelovsky.sl2`                              | 10, mixed                                                     |

The ER-Save-Lib saves live in a gitignored reference clone: use them for investigation, don't
commit them as fixtures.

## Entry template

```md
### <short title> (#<issue>)

- **Reported:** YYYY-MM-DD, what the user saw, in their words where possible.
- **What we check:** flag id(s) / data row / code path.
- **Checked:** what we verified and against which sources/saves.
- **Most likely:** the leading explanation.
- **To settle it:** the save state (or before/after pair) that would confirm or rule it out.
- **Status:** open | needs save from reporter | closed (reason, date)
```

## Open

### Church of Vows Bell Bearing Hunter shown as not defeated (#14)

- **Reported:** 2026-12-06. Bell Bearing Hunter at map `x: 2384, y: 4726` (Church of Vows,
  Liurnia) still listed as incomplete after killing it. Reported together with four Liurnia night
  bosses that _were_ a real bug (wrong defeat flags, fixed).
- **What we check:** defeat flag `1037460800` (`GameAreaParam` row for `m60_37_46_00`).
- **Checked:**
  - It's the flag the kill sets: `m60_37_46_00.evs.py`, `CommonFunc_90005860(flag=1037460800, …)`.
  - It matches CT-TGA (`isDefeated`) and ER-Save-Editor (`BellBearingHunterChurchofVows`).
  - Our `eventFlagOffset` gives `[490975, 7]`, the same address as ER-Save-Editor's `0x77ddf` bit 7.
  - It reads as set on 6 local characters who killed it.
- **Most likely:** the hunter wasn't actually killed on that character, or the save was uploaded
  before the game wrote it (it only appears at night, `TimeOfDayInRange(20:00–05:30)`).
- **To settle it:** the reporter's save, to check flag `1037460800` directly.
- **Status:** needs save from reporter.

### Ranni's Chamber grace shown as undiscovered (#14)

- **Reported:** 2026-12-06. Ranni's Chamber at `x: 1607, y: 3688` listed as undiscovered "even
  though I have discovered and rested at it".
- **What we check:** grace flag `76247` (`BonfireWarpParam`, bonfire entity `1034501951`).
  Ranni's Rise is a separate grace (`76228`, entity `1034501950`), 30 px away on our map.
- **Checked:**
  - `76247` is Ranni's Chamber in CT-TGA. Our address `[3280, 0]` matches CT-TGA's old
    hardcoded `+cd0` bit 0.
  - The Chamber grace only spawns late in Ranni's questline. `m60_34_50_00.evs.py` registers its
    asset via `CommonFunc_9005810(flag=1034500703, …)`, and `1034500703` is set by Ranni's stage
    machine on reaching stage 3749 (`common.evs.py`).
  - Across the local saves, several characters have Rise (`76228`) lit without Chamber (`76247`),
    which is the expected state partway through Ranni's quest.
- **Most likely:** the reporter rested at **Ranni's Rise**, the grace you get first. They were
  wrapping up Liurnia, well before the Chamber grace appears.
- **To settle it:** the reporter's save: check `76228`, `76247` and Ranni's stage flags
  (3740–3757).
- **Status:** needs save from reporter.

## Closed

_(Move entries here with the resolution and date, rather than deleting them.)_
