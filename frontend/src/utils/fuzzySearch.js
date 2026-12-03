function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, idx) => idx);
  const curr = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function subsequenceScore(query, target) {
  let qi = 0;
  let consecutive = 0;
  let score = 0;

  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) {
      consecutive += 1;
      const isWordStart = ti === 0 || target[ti - 1] === " " || target[ti - 1] === "-";
      score += 4 + consecutive * 2 + (isWordStart ? 5 : 0);
      qi += 1;
    } else {
      consecutive = 0;
    }
  }

  if (qi !== query.length) return 0;
  const densityPenalty = Math.max(0, target.length - query.length) * 0.15;
  return Math.max(10, score - densityPenalty);
}

function scoreTokenAgainstText(token, text, weight) {
  if (!text) return 0;

  if (text === token) return 100 * weight;
  if (text.startsWith(token)) return 90 * weight;
  if (text.includes(token)) return 75 * weight;

  const words = text.split(/[\s,._/-]+/).filter(Boolean);
  let bestWordScore = 0;

  for (const word of words) {
    if (word.startsWith(token)) {
      bestWordScore = Math.max(bestWordScore, 85);
      continue;
    }

    const maxDist = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
    if (maxDist > 0 && Math.abs(word.length - token.length) <= maxDist) {
      const dist = levenshtein(token, word);
      if (dist <= maxDist) {
        bestWordScore = Math.max(bestWordScore, dist === 1 ? 65 : 50);
      }
    }
  }

  if (bestWordScore > 0) {
    return bestWordScore * weight;
  }

  if (token.length >= 3) {
    const sub = subsequenceScore(token, text);
    if (sub > 0) {
      return Math.min(60, sub) * weight;
    }
  }

  return 0;
}

function scoreExpense(expense, tokens) {
  const title = String(expense.title || "").toLowerCase();
  const description = String(expense.description || "").toLowerCase();
  const category = String(expense.category || "").toLowerCase();
  const amountStr = String(expense.amount ?? "");

  let totalScore = 0;

  for (const token of tokens) {
    const isNumeric = /^\d+$/.test(token);
    let tokenBest = 0;

    if (isNumeric) {
      if (amountStr === token) {
        tokenBest = 120;
      } else if (amountStr.startsWith(token)) {
        tokenBest = 90;
      } else if (amountStr.includes(token)) {
        tokenBest = 70;
      }
    }

    tokenBest = Math.max(
      tokenBest,
      scoreTokenAgainstText(token, title, 1.25),
      scoreTokenAgainstText(token, description, 0.9),
      scoreTokenAgainstText(token, category, 0.8)
    );

    if (tokenBest === 0) {
      return 0;
    }

    totalScore += tokenBest;
  }

  return totalScore;
}

export function fuzzySearchExpenses(expenses = [], query = "") {
  const trimmed = String(query || "").trim().toLowerCase();
  if (!trimmed) return expenses;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return expenses;

  return expenses
    .map((expense, index) => ({
      expense,
      index,
      score: scoreExpense(expense, tokens),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
    .map((entry) => entry.expense);
}

