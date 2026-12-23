import docs from "../data/knowledge.json";
import imported from "../data/books.json";
export { docs, imported };
export function search(q: string, limit = 16) {
  const s = q.toLowerCase().trim();
  const terms = Array.from(
    new Set(s.match(/[a-z0-9]+|[\u4e00-\u9fff]{2}/g) || []),
  );
  if (!s) return [];
  return docs
    .map((d) => {
      const title = d.title.toLowerCase(),
        text = d.text.toLowerCase();
      let score = title.includes(s) ? 40 : 0;
      score += text.includes(s) ? 10 : 0;
      for (const t of terms)
        score += (title.includes(t) ? 8 : 0) + (text.includes(t) ? 1 : 0);
      return { ...d, score };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
export function count(s: string) {
  return Array.from(s.replace(/\s/g, "")).length;
}
