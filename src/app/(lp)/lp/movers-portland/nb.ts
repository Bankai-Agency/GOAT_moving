/**
 * Non-breaking spaces for English copy, so a line never ends on a stranded
 * short word or splits a number from its unit.
 *
 *  - an article, short preposition or conjunction is glued to the next word;
 *  - a number is glued to the word after it ("3 hours", "$30 gas");
 *  - a trailing initial is glued to the name before it ("Molli O.").
 *
 * Only the kind of space changes: the words stay exactly as written.
 */
const SHORT_WORDS = /\b(a|an|the|of|in|to|for|on|at|by|is|as|and|or)[ \t]+/gi;
const NUMBER_UNIT = /(\d)[ \t]+(?=[A-Za-z%])/g;
const INITIAL = /[ \t]+(?=[A-Z]\.(?:\s|$))/g;
const NBSP = " ";

export function nb(text: string): string {
  return text
    .replace(SHORT_WORDS, `$1${NBSP}`)
    .replace(NUMBER_UNIT, `$1${NBSP}`)
    .replace(INITIAL, NBSP);
}
