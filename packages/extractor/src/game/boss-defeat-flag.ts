/**
 * The save flag that actually records a boss kill, given the arena row's
 * `defeatBossFlagId`.
 *
 * The param value is right for almost every row, but four Liurnia night-boss
 * rows (Death Rite Bird 1036450340, Night's Cavalry 1036480340 / 1039430340,
 * Deathbird 1037420340) carry the boss's CHARACTER entity id instead. That id
 * is never set as a persistent flag (`common.evs.py` clears it as scratch
 * state); the map's death event sets `…0800` (issue #14). So: trust the param
 * when some death event sets that flag; otherwise, if it names a character a
 * death event kills AND that event's flag sits in the same 1000-flag block, use
 * that flag.
 *
 * The same-block guard matters: many correct rows (Godrick 10000800, the
 * Erdtree Avatars, …) are also character ids whose death event's FIRST flag is
 * a different one — a global "boss beaten" flag (Godrick → 9101) or a
 * neighbouring block's flag (1033420800 → 1033422800). Those must stay as-is.
 */
export const settleDefeatFlag = (
  paramFlag: number,
  characterByFlag: ReadonlyMap<number, number>,
  flagByCharacter: ReadonlyMap<number, number>,
): number => {
  if (characterByFlag.has(paramFlag)) return paramFlag;
  const killFlag = flagByCharacter.get(paramFlag);
  return killFlag !== undefined &&
    Math.floor(killFlag / 1000) === Math.floor(paramFlag / 1000)
    ? killFlag
    : paramFlag;
};

/** Invert `characterByFlag` (first flag seen per character wins). */
export const flagByCharacterOf = (
  characterByFlag: ReadonlyMap<number, number>,
): Map<number, number> => {
  const out = new Map<number, number>();
  for (const [flag, character] of characterByFlag)
    if (!out.has(character)) out.set(character, flag);
  return out;
};
