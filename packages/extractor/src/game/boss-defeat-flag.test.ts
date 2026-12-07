import { describe, expect, it } from 'vitest';

import { flagByCharacterOf, settleDefeatFlag } from './boss-defeat-flag.ts';

// Death-event links as boss-names.ts reads them: defeat flag → killed character.
const characterByFlag = new Map([
  [10000800, 10000800], // Godrick: character id == flag (the common case)
  [1036450800, 1036450340], // Death Rite Bird (Liurnia): character id ≠ flag
  [1252380800, 1052380800], // Starscourge Radahn: festival flag block
  [9101, 10000800], // Godrick's death event also sets the global "beaten" flag
  [1033422800, 1033420800], // a neighbouring-block flag set on Adula's death
]);
const flagByCharacter = flagByCharacterOf(characterByFlag);

describe('settleDefeatFlag', () => {
  it('keeps a param flag that a death event sets', () => {
    expect(settleDefeatFlag(10000800, characterByFlag, flagByCharacter)).toBe(
      10000800,
    );
    expect(settleDefeatFlag(1252380800, characterByFlag, flagByCharacter)).toBe(
      1252380800,
    );
  });

  it('maps a param holding the CHARACTER id to the flag its death event sets (issue #14)', () => {
    expect(settleDefeatFlag(1036450340, characterByFlag, flagByCharacter)).toBe(
      1036450800,
    );
  });

  it('keeps a param flag whose character’s death event flag is in another block', () => {
    // Without the same-block guard these would wrongly become 9101 / 1033422800.
    const sparse = new Map([
      [9101, 10000800],
      [1033422800, 1033420800],
    ]);
    const inverse = flagByCharacterOf(sparse);
    expect(settleDefeatFlag(10000800, sparse, inverse)).toBe(10000800);
    expect(settleDefeatFlag(1033420800, sparse, inverse)).toBe(1033420800);
  });

  it('leaves an unknown flag untouched', () => {
    expect(settleDefeatFlag(30000800, characterByFlag, flagByCharacter)).toBe(
      30000800,
    );
  });
});
