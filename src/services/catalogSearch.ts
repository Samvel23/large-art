import type { ICatalogSearchEntry } from "../types/catalog";

// Everything is folded to one phonetic Latin key, so "Մայրենի", "mayreni", "mayreni" typed with
// mistakes, or Russian "майрени" all meet in the same place. Ambiguous letters (տ/թ, կ/ք, ց/ծ/չ/ճ…)
// fold together on purpose: users type them inconsistently.
const armenianToLatin: Record<string, string> = {
  ա: "a", բ: "b", գ: "g", դ: "d", ե: "e", զ: "z", է: "e", ը: "y", թ: "t", ժ: "j",
  ի: "i", լ: "l", խ: "x", ծ: "c", կ: "k", հ: "h", ձ: "z", ղ: "g", ճ: "c", մ: "m",
  յ: "y", ն: "n", շ: "s", ո: "o", չ: "c", պ: "p", ջ: "j", ռ: "r", ս: "s", վ: "v",
  տ: "t", ր: "r", ց: "c", ւ: "v", փ: "p", ք: "k", օ: "o", ֆ: "f",
};

const cyrillicToLatin: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "j", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "x", ц: "c", ч: "c", ш: "s", щ: "s", ъ: "", ы: "y", ь: "",
  э: "e", ю: "u", я: "ya",
};

// Latin spellings people use for Armenian sounds, folded to the single letters above.
const latinDigraphs: [RegExp, string][] = [
  [/(^|\s)ye/g, "$1e"],
  [/kh/g, "x"],
  [/gh/g, "g"],
  [/zh/g, "j"],
  [/sh/g, "s"],
  [/ch/g, "c"],
  [/t[sz]/g, "c"],
  [/dz/g, "z"],
  [/th/g, "t"],
  [/ph/g, "p"],
  [/ou/g, "u"],
  [/q/g, "k"],
  [/w/g, "v"],
];

const MAX_TERMS = 8;
const MIN_FUZZY_LENGTH = 4;
const MIN_BARCODE_FRAGMENT = 4;

export const toSearchKey = (value: string): string => {
  let text = value
    .replace(/[йЙ]/g, "y") // before NFKD, which would turn "й" into "и" + breve
    .normalize("NFKD") // also splits the "և" ligature into "եւ"
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ու/g, "u");

  for (const [pattern, replacement] of latinDigraphs) {
    text = text.replace(pattern, replacement);
  }

  let key = "";
  for (const char of text) {
    key += armenianToLatin[char] ?? cyrillicToLatin[char] ?? char;
  }

  return key.replace(/[^a-z0-9]+/g, " ").trim();
};

// Levenshtein distance with an early exit once every path exceeds `max`.
const withinDistance = (a: string, b: string, max: number): boolean => {
  if (Math.abs(a.length - b.length) > max) {
    return false;
  }
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      rowMin = Math.min(rowMin, current[j]);
    }
    if (rowMin > max) {
      return false;
    }
    previous = current;
  }
  return previous[b.length] <= max;
};

const fuzzyWordMatch = (term: string, words: string[]): boolean => {
  if (term.length < MIN_FUZZY_LENGTH) {
    return false;
  }
  const maxEdits = term.length >= 7 ? 2 : 1;
  return words.some(
    (word) =>
      withinDistance(term, word, maxEdits) ||
      (word.length > term.length && withinDistance(term, word.slice(0, term.length), maxEdits)),
  );
};

const scoreTerm = (term: string, entry: ICatalogSearchEntry): number => {
  const nameWords = entry.nameKey.split(" ");
  const otherWords = entry.otherKey.split(" ");
  const canSubstring = term.length >= 2;

  if (nameWords.includes(term)) return 40;
  if (nameWords.some((word) => word.startsWith(term))) return 30;
  if (canSubstring && entry.nameKey.includes(term)) return 18;
  if (otherWords.includes(term)) return 14;
  if (otherWords.some((word) => word.startsWith(term))) return 10;
  if (canSubstring && entry.otherKey.includes(term)) return 6;
  if (/^\d+$/.test(term) && term.length >= MIN_BARCODE_FRAGMENT && entry.barcode.includes(term)) {
    return 25;
  }
  if (fuzzyWordMatch(term, nameWords)) return 8;
  if (fuzzyWordMatch(term, otherWords)) return 3;
  return 0;
};

export interface ISearchMatch {
  entry: ICatalogSearchEntry;
  score: number;
}

// Every term must match somewhere (AND); fields are weighted name > author/details > fuzzy.
export const searchCatalog = (
  entries: ICatalogSearchEntry[],
  rawQuery: string,
): ISearchMatch[] => {
  const queryKey = toSearchKey(rawQuery);
  const terms = [...new Set(queryKey.split(" ").filter(Boolean))].slice(0, MAX_TERMS);
  if (terms.length === 0) {
    return [];
  }
  const compactQuery = rawQuery.replace(/\s+/g, "");

  const matches: ISearchMatch[] = [];
  for (const entry of entries) {
    if (entry.barcode === compactQuery) {
      matches.push({ entry, score: 1000 });
      continue;
    }

    let score = 0;
    let matchedAll = true;
    for (const term of terms) {
      const termScore = scoreTerm(term, entry);
      if (termScore === 0) {
        matchedAll = false;
        break;
      }
      score += termScore;
    }
    if (!matchedAll) {
      continue;
    }

    if (entry.nameKey === queryKey) {
      score += 60;
    } else if (entry.nameKey.startsWith(queryKey)) {
      score += 40;
    }
    matches.push({ entry, score });
  }

  return matches.sort(
    (a, b) =>
      b.score - a.score ||
      Number(b.entry.inStock) - Number(a.entry.inStock) ||
      a.entry.nameKey.localeCompare(b.entry.nameKey) ||
      a.entry.id - b.entry.id,
  );
};
