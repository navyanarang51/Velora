import { budgetLabels, products } from "./quizData.js";

export function getDominantStyle(selectedAnswers) {
  const scores = {};

  selectedAnswers.forEach(answer => {
    (answer.tags || []).forEach(tag => {
      scores[tag] = (scores[tag] || 0) + 1;
    });
  });

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  return ranked.length ? ranked[0][0] : "Minimal Chic";
}

export function getBudgetLabel(maxBudget) {
  return budgetLabels.find(item => maxBudget <= item.max)?.label || "Flexible Budget";
}

export function getRecommendations(style, selectedAnswers, maxBudget, occasion) {
  const profileTags = new Set([style]);

  selectedAnswers.forEach(answer => {
    (answer.tags || []).forEach(tag => profileTags.add(tag));
  });

  let rankedProducts = products.map(product => {
    let score = 0;

    product.tags.forEach(tag => {
      if (profileTags.has(tag)) score += tag === style ? 5 : 2;
    });

    if (product.occasions.includes(occasion)) score += 3;

    if (maxBudget === Infinity || product.price <= maxBudget) score += 2;
    else score -= 3;

    return { ...product, score };
  });

  const withinBudget = rankedProducts
    .filter(product => maxBudget === Infinity || product.price <= maxBudget)
    .sort((a, b) => b.score - a.score);

  // If the selected budget is below every available product, show
  // style matches transparently instead of returning an empty section.
  if (withinBudget.length === 0) {
    return {
      items: rankedProducts.sort((a, b) => b.score - a.score).slice(0, 3),
      note: "Your current VELORA sample range starts above your selected budget, so these are style matches to use as inspiration."
    };
  }

  return {
    items: withinBudget.slice(0, 3),
    note: "Selected for your aesthetic, occasion and budget preferences."
  };
}
