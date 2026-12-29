const stop = new Set(
  "a an how the does do in on of for to is are why what when where and can did that this about with how explain tell me la las el lo de al los un una para con en del se es son que como por cual cuales y sobre cuando donde influye afecta funciona does affect shape".split(
    " ",
  ),
);
export function keywords(q: string) {
  return (q.toLowerCase().match(/[\p{L}\d]+/gu) || []).filter(
    (w) => !stop.has(w.normalize("NFD").replace(/\p{M}/gu, "")),
  );
}
export type Page = {
  title: string;
  pageid: number;
  extract?: string;
  index: number;
};
function similarity(a: Set<string>, b: Set<string>) {
  return (
    [...a].filter((w) => b.has(w)).length /
    Math.sqrt((a.size || 1) * (b.size || 1))
  );
}
// Query-biased TextRank with a penalty for repeating evidence.
export function rank(q: string, pages: Page[], es: boolean) {
  const query = new Set(keywords(q));
  const splitter = new Intl.Segmenter(es ? "es" : "en", {
    granularity: "sentence",
  });
  const nodes = pages
    .sort((a, b) => a.index - b.index)
    .flatMap((page, i) =>
      [...splitter.segment(page.extract || "")]
        .map((x) => x.segment.trim())
        .filter((x) => x.length >= 34 && x.length <= 620 && !x.endsWith("..."))
        .slice(0, 10)
        .map((text, j) => {
          const words = new Set(keywords(text));
          const weight =
            0.05 +
            similarity(query, words) * 4 +
            similarity(query, new Set(keywords(page.title))) +
            0.6 / (i + 1) +
            0.25 / (j + 1);
          return { page, text, weight, words };
        }),
    );
  const edges = nodes.map((a, i) => {
    const row = nodes.map((b, j) =>
      i === j ? 0 : similarity(a.words, b.words),
    );
    const sum = row.reduce((a, b) => a + b, 0);
    return row.map((v) => v / (sum || 1));
  });
  let scores = nodes.map((n) => n.weight);
  for (let step = 0; step < 16; step++)
    scores = nodes.map(
      (n, i) =>
        0.45 * n.weight +
        0.55 * scores.reduce((s, x, j) => s + x * edges[j][i], 0),
    );
  const selected: typeof nodes = [];
  while (selected.length < 3) {
    const candidates = nodes
      .map((node, i) => ({
        node,
        score:
          scores[i] *
          (1 -
            Math.max(
              0,
              ...selected.map((n) => similarity(n.words, node.words)),
            )),
      }))
      .filter(
        (x) =>
          x.score > 0.02 &&
          !selected.some((n) => n.page.pageid === x.node.page.pageid),
      );
    if (!candidates.length) break;
    selected.push(candidates.sort((a, b) => b.score - a.score)[0].node);
  }
  return selected;
}
