import { useEffect, useState } from "react";
type Entry = {
  id: string;
  title: string;
  text: string;
  book: string;
  kind: string;
  url: string;
  date: string;
  source: string;
};
const years = Array.from({ length: 15 }, (_, i) => String(2026 - i));
const params = new URLSearchParams(location.search);
function address(
  id: string,
  q: string,
  source: string,
  year: string,
  page: number,
) {
  const url = new URLSearchParams({ articles: "1" });
  if (q) url.set("q", q);
  if (source) url.set("source", source);
  if (year) url.set("year", year);
  if (page > 1) url.set("page", String(page));
  if (id) url.set("id", id);
  return "?" + url;
}
export default function Articles() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState(params.get("q") || "");
  const [source, setSource] = useState(params.get("source") || "");
  const [year, setYear] = useState(params.get("year") || "");
  const [page, setPage] = useState(Number(params.get("page")) || 1);
  const id = params.get("id");
  useEffect(() => {
    fetch("./articles.json")
      .then((r) => r.json())
      .then(data=>setEntries(data as Entry[]))
      .catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    if (!id) history.replaceState(null, "", address("", q, source, year, page));
  }, [q, source, year, page, id]);
  if (failed) return <p>文章加载失败，请刷新重试。</p>;
  if (!entries.length) return <p role="status">正在打开文章库…</p>;
  const query = q.trim().toLowerCase();
  const filtered = entries.filter(
    (e) =>
      (!source || source === e.source) &&
      e.date.startsWith(year) &&
      (!query ||
        [e.title, e.book, e.text].join(" ").toLowerCase().includes(query)),
  );
  const count = Math.ceil(filtered.length / 20);
  const current = Math.max(1, Math.min(count, Math.floor(page)));
  const url = (key = "") => address(key, q, source, year, current);
  const item = entries.find((e) => e.id === id);
  if (item)
    return (
      <article className="essay">
        <a href={url()}>返回文章列表</a>
        <h1>{item.title}</h1>
        <p>
          {item.date}　{item.source} · {item.kind}　
          {item.book && "《" + item.book + "》"}
        </p>
        <a href={item.url} target="_blank" rel="noreferrer">
          查看{item.source}原文
        </a>
        <div className="bodyText">
          {item.text
            ? item.text.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)
            : "这篇文章含转载或摘录，请通过上方链接阅读原文。"}
        </div>
        <a href={url()}>返回文章列表</a>
      </article>
    );
  function change(n: number) {
    setPage(n);
    scrollTo(0, 0);
  }
  return (
    <main className="archive">
      <section>
        <div>
          <h1>文章集</h1>
          <p>2012 — 2026　·　419 篇豆瓣书影音评论，378 篇知乎创作</p>
        </div>
        <input
          type="search"
          placeholder="搜索标题、书名或正文"
          aria-label="搜索文章"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </section>
      <div className="options">
        {["", "豆瓣", "知乎"].map((v) => (
          <button
            key={v}
            aria-pressed={v === source}
            onClick={() => {
              setSource(v);
              setPage(1);
            }}
          >
            {v || "全部"}
          </button>
        ))}
        <select
          aria-label="年份"
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
            setPage(1);
          }}
        >
          <option value="">所有年份</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <span>{filtered.length} 篇</span>
      </div>
      {filtered.slice((current - 1) * 20, current * 20).map((e) => {
        const start = query
          ? Math.max(0, e.text.toLowerCase().indexOf(query) - 42)
          : 0;
        return (
          <a className="entry" key={e.id} href={url(e.id)}>
            <small>
              {e.date}　{e.source} · {e.kind}　{e.book && "《" + e.book + "》"}
            </small>
            <h2>{e.title}</h2>
            <p>
              {e.text
                ? (start ? "…" : "") +
                  e.text.slice(start, start + 120) +
                  (e.text.length > start + 120 ? "…" : "")
                : "转载或摘录 · 查看原文链接"}
            </p>
          </a>
        );
      })}
      {count > 1 ? (
        <div className="options pager">
          <button disabled={current === 1} onClick={() => change(current - 1)}>
            上一页
          </button>
          {current} / {count}
          <button
            disabled={current === count}
            onClick={() => change(current + 1)}
          >
            下一页
          </button>
        </div>
      ) : count === 0 ? (
        <p>没有找到符合条件的文章，试试其他关键词或年份。</p>
      ) : null}
    </main>
  );
}
