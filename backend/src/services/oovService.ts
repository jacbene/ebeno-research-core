// backend/src/services/oovService.ts
// Detection des mots OOV (Out-Of-Vocabulary) + suggestions via glossaire

import natural from 'natural';

const normalize = (word: string): string => word.toLowerCase().trim();

// ============================================================
// Chargement lazy des dictionnaires FR + EN
// ============================================================
let frSet: Set<string> | null = null;
let enSet: Set<string> | null = null;
let loadingPromise: Promise<void> | null = null;

const loadFrSet = async (): Promise<Set<string>> => {
  if (frSet) return frSet;
  try {
    const mod: any = await import('an-array-of-french-words');
    const arr: string[] = mod?.default || mod;
    frSet = new Set((Array.isArray(arr) ? arr : []).map(normalize));
  } catch (err) {
    console.error('[oov] Failed to load FR dictionary:', err);
    frSet = new Set();
  }
  return frSet;
};

const loadEnSet = async (): Promise<Set<string>> => {
  if (enSet) return enSet;
  try {
    const mod: any = await import('an-array-of-english-words');
    const arr: string[] = mod?.default || mod;
    enSet = new Set((Array.isArray(arr) ? arr : []).map(normalize));
  } catch (err) {
    console.error('[oov] Failed to load EN dictionary:', err);
    enSet = new Set();
  }
  return enSet;
};

const ensureLoaded = async (): Promise<void> => {
  if (!loadingPromise) {
    loadingPromise = Promise.all([loadFrSet(), loadEnSet()]).then(() => {});
  }
  return loadingPromise;
};

// ============================================================
// Check known word
// ============================================================
export const isKnownWord = (word: string): boolean => {
  const norm = normalize(word);
  if (!norm || norm.length < 2) return true;
  return (frSet?.has(norm) ?? false) || (enSet?.has(norm) ?? false);
};

// ============================================================
// Tokenization (garde les apostrophes et tirets dans un mot)
// Ex: "Mvog-amougou" -> 1 token
//     "l'école"      -> 1 token
//     "mvogameau"    -> 1 token
// ============================================================
interface Token {
  word: string;
  start: number;
  end: number;
}

const tokenize = (text: string): Token[] => {
  const regex = /[\p{L}\p{N}]+(?:[-'\u2019][\p{L}\p{N}]+)*/gu;
  const tokens: Token[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return tokens;
};

const isPureNumber = (word: string): boolean => /^\d+$/.test(word);

// ============================================================
// Detection OOV + fuzzy match glossaire
// ============================================================
export interface SuspectSuggestion {
  value: string;
  type: string;
  score: number;
}

export interface Suspect {
  word: string;
  start: number;
  end: number;
  reason: 'OOV' | 'GLOSSARY_MATCH';
  suggestions: SuspectSuggestion[];
}

export interface GlossaryEntry {
  entity_value: string;
  entity_type: string;
  aliases?: string[] | null;
}

const FUZZY_THRESHOLD = 0.75;
const MIN_WORD_LEN_FOR_OOV = 2;
const MIN_WORD_LEN_FOR_FUZZY = 4;
const MAX_SUGGESTIONS_PER_WORD = 3;

export const detectSuspects = async (
  text: string,
  glossary: GlossaryEntry[] = []
): Promise<Suspect[]> => {
  await ensureLoaded();

  const tokens = tokenize(text);
  const suspects: Suspect[] = [];

  // Construire index glossaire : [value+type+key, ...]
  const glossaryIndex: Array<{ key: string; value: string; type: string }> = [];
  for (const entry of glossary) {
    if (entry.entity_value) {
      glossaryIndex.push({
        key: normalize(entry.entity_value),
        value: entry.entity_value,
        type: entry.entity_type,
      });
    }
    if (Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) {
        if (alias) {
          glossaryIndex.push({
            key: normalize(alias),
            value: entry.entity_value,
            type: entry.entity_type,
          });
        }
      }
    }
  }

  for (const token of tokens) {
    if (token.word.length < MIN_WORD_LEN_FOR_OOV) continue;
    if (isPureNumber(token.word)) continue;

    const norm = normalize(token.word);

    // 1. Exact match dans le glossaire -> skip (connu)
    if (glossaryIndex.some((g) => g.key === norm)) continue;

    // 2. Match dans les dictionnaires FR/EN -> skip
    if (isKnownWord(norm)) continue;

    // 3. OOV -> chercher suggestions fuzzy dans le glossaire
    const suggestionsMap = new Map<string, SuspectSuggestion>();
    if (norm.length >= MIN_WORD_LEN_FOR_FUZZY && glossaryIndex.length > 0) {
      for (const g of glossaryIndex) {
        try {
          const score = natural.JaroWinklerDistance(norm, g.key);
          if (score >= FUZZY_THRESHOLD) {
            const existing = suggestionsMap.get(g.value);
            if (existing) {
              if (score > existing.score) {
                existing.score = score;
                existing.type = g.type;
              }
            } else {
              suggestionsMap.set(g.value, { value: g.value, type: g.type, score });
            }
          }
        } catch {
          // ignore individual errors
        }
      }
    }

    const suggestions = Array.from(suggestionsMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SUGGESTIONS_PER_WORD);

    suspects.push({
      word: token.word,
      start: token.start,
      end: token.end,
      reason: suggestions.length > 0 ? 'GLOSSARY_MATCH' : 'OOV',
      suggestions,
    });
  }

  return suspects;
};
