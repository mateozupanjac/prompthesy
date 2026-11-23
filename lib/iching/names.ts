/** "Da Zhuang – The Power of the Great" → "The Power of the Great" */
export const englishName = (name: string) =>
  name.split(" – ").slice(1).join(" – ") || name;

/** "Second: Poised confidence…" → "Poised confidence…" */
export const lineText = (text: string) =>
  text.replace(/^(Bottom|First|Second|Third|Fourth|Fifth|Top):\s*/, "");
