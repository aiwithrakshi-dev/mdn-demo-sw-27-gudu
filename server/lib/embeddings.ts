/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

const VECTOR_DIM = 128;

/**
 * Deterministic multilingual embedding (English, Kannada, Hindi) running 100% locally on CPU.
 * Uses normalized character n-gram + word token feature hashing into a 128-dim unit vector.
 */
export function computeLocalEmbedding(text: string): number[] {
  const vec = new Float64Array(VECTOR_DIM);
  const normalized = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return Array.from(vec);
  }

  const tokens = normalized.split(" ");
  for (const token of tokens) {
    if (!token) continue;
    // Word-level hash
    const h = fnv1a(token);
    const idx = Math.abs(h) % VECTOR_DIM;
    const sign = (h & 1) === 0 ? 1 : -1;
    vec[idx] += sign * 2.0;

    // Character trigrams for morphological & Kannada/Hindi stem matching
    const padded = `_${token}_`;
    for (let i = 0; i <= padded.length - 3; i++) {
      const tri = padded.slice(i, i + 3);
      const th = fnv1a(tri);
      const tidx = Math.abs(th) % VECTOR_DIM;
      const tsign = (th & 1) === 0 ? 1 : -1;
      vec[tidx] += tsign * 0.7;
    }
  }

  // L2 normalize
  let normSq = 0;
  for (let i = 0; i < VECTOR_DIM; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq) || 1;
  return Array.from(vec, v => Number((v / norm).toFixed(5)));
}

function fnv1a(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash | 0;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

export function detectLanguage(text: string): "kn" | "hi" | "en" {
  let kn = 0;
  let hi = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0c80 && code <= 0x0cff) kn++;
    else if (code >= 0x0900 && code <= 0x097f) hi++;
  }
  if (kn >= 4 && kn >= hi) return "kn";
  if (hi >= 4) return "hi";
  return "en";
}

/**
 * Reciprocal Rank Fusion (RRF) merging keyword and vector ranked lists.
 */
export function reciprocalRankFusion<T extends { id: number }>(
  keywordRanked: T[],
  vectorRanked: T[],
  k = 60
): Array<{ item: T; score: number }> {
  const scores = new Map<number, { item: T; score: number }>();

  keywordRanked.forEach((item, idx) => {
    const prev = scores.get(item.id);
    const add = 1 / (k + idx + 1);
    scores.set(item.id, { item, score: (prev?.score ?? 0) + add });
  });

  vectorRanked.forEach((item, idx) => {
    const prev = scores.get(item.id);
    const add = 1 / (k + idx + 1);
    scores.set(item.id, { item, score: (prev?.score ?? 0) + add });
  });

  return Array.from(scores.values()).sort((a, b) => b.score - a.score);
}
