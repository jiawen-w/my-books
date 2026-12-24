"use client";
import { useEffect, useState, useRef } from "react";
import {
  BookOpen,
  Library,
  PenLine,
  Database,
  Search,
  Lock,
  Plus,
  Download,
  X,
  Check,
  LoaderCircle,
  FileText,
  ChevronRight,
} from "lucide-react";
type Book = {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  content: string;
  words: number;
  cover?: string;
  epub?: string;
  created_at: string;
  status?: string;
  parts?: string[];
  chapters?: string[];
  imported?: boolean;
};
export default function Home({ offline = false }: { offline?: boolean } = {}) {
  const [localDocs, setLocalDocs] = useState<any[]>([
    {
      title: "从问题开始读书",
      text: "读书前先把你想解决的问题写在纸上。读到一半，再看看这个问题有没有变。",
    },
    {
      title: "读书笔记怎么写",
      text: "隔天合上书，把最想告诉朋友的一个例子写下来。",
    },
    {
      title: "读书之后",
      text: "用一次具体行动检验书里的建议，记下它在什么条件下失效。",
    },
  ]);
  async function importFiles(files: File[]) {
    try {
      const entries = await Promise.all(
        files.map(async (f) => ({
          title: f.name.replace(/\.(md|txt)$/i, ""),
          text: await f.text(),
        })),
      );
      if (!entries.length) return;
      setLocalDocs((prev) => [...entries, ...prev]);
      setTab("书架");
      setFilter("全部");
      setShelfQuery("");
    } catch {
      setError("读取文件失败，请选择 UTF-8 文本。");
    }
  }
  const [tab, setTab] = useState("书架"),
    [books, setBooks] = useState<Book[]>([]),
    [stats, setStats] = useState<any>({}),
    [ready, setReady] = useState(false),
    [loaded, setLoaded] = useState(false),
    [topic, setTopic] = useState(""),
    [query, setQuery] = useState(""),
    [results, setResults] = useState<any[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(""),
    [reader, setReader] = useState<Book | null>(null),
    [filter, setFilter] = useState("全部"),
    [shelfQuery, setShelfQuery] = useState("");
  const active = useRef(false);
  async function load() {
    try {
      if (offline) {
        setBooks(
          localDocs.map((d, i) => ({
            id: "local-" + i,
            title: d.title,
            content: d.text,
            words: Array.from(d.text.replace(/\s/g, "")).length,
            subtitle: d.text.slice(0, 42),
            topic: d.title,
            created_at: "",
            imported: true,
          })),
        );
        setStats({
          documents: localDocs.length,
          characters: localDocs.reduce((a, d) => a + d.text.length, 0),
        });
        setLoaded(true);
        return;
      }
      const r = await fetch("/api/library");
      if (!r.ok) throw Error("书架加载失败，请刷新重试。");
      const d: any = await r.json();
      setBooks(d.books);
      setStats(d.stats);
      setReady(d.ready);
      setLoaded(true);
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [localDocs]);
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    if (offline) {
      setResults(
        localDocs
          .map((d, id) => ({ ...d, id, kind: "本地文本" }))
          .filter((d) =>
            (d.title + d.text)
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          ),
      );
      return;
    }
    const c = new AbortController();
    const t = setTimeout(
      () =>
        fetch("/api/search?q=" + encodeURIComponent(query), {
          signal: c.signal,
        })
          .then((r) => r.json())
          .then((d) => setResults(d as any[]))
          .catch(() => {}),
      250,
    );
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [query, localDocs]);
  async function write(existing?: Book) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setError("");
    setTab("写一本书");
    try {
      let b = existing;
      async function post(body: any) {
        const r = await fetch("/api/write", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const d: any = await r.json();
        if (!r.ok) throw Error(d.error || "生成失败");
        return d;
      }
      if (!b) {
        setProgress("正在检索你的文章，构思全书目录…");
        b = await post({ action: "create", topic });
      }
      await load();
      while (b && b.status !== "complete") {
        setProgress(
          `正在写第 ${(b.parts?.length || 0) + 1} / 6 章 · ${b.chapters?.[b.parts?.length || 0] || ""}`,
        );
        b = await post({ action: "next", id: b.id });
        await load();
      }
      setProgress("全书已完成并保存到书架。");
      setReader(b || null);
    } catch (e: any) {
      setError(e.message);
      setProgress("已完成的章节会保留，可从书架继续。");
      await load();
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  function download(b: Book) {
    const url = URL.createObjectURL(
      new Blob([b.content], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = b.title + ".md";
    a.click();
    URL.revokeObjectURL(url);
  }
  const shown = books.filter(
    (b) =>
      (filter === "全部" ||
        (filter === "已完成"
          ? b.status !== "writing"
          : b.status === "writing")) &&
      `${b.title}${b.topic}`.includes(shelfQuery),
  );
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="./">
          <div className="brandmark">
            <BookOpen size={23} />
          </div>
          <span>
            我的书房<small>私人书房</small>
          </span>
        </a>
        <div className="navlabel">我的阅读与写作</div>
        <nav>
          {[
            { name: "书架", icon: Library },
            { name: "写一本书", icon: PenLine },
            { name: "知识库", icon: Database },
          ].map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={tab === name ? "selected" : ""}
              onClick={() => setTab(name)}
            >
              <Icon size={19} />
              {name}
              {name === "书架" && (
                <span className="navcount">{books.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="side-note">
          <span className="tiny">每一次思考，都有回响</span>
          <p>
            把读过的书，
            <br />
            变成自己的知识。
          </p>
          <div className="rule" />
          <small>你的文章 · 你的视角 · 你的书</small>
        </div>
        <div className="owner">
          <div className="avatar">书</div>
          <span>
            我的书房
            <small>
              <Lock size={11} />
              个人书架
            </small>
          </span>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <span>
            我的空间 <ChevronRight size={14} /> {tab}
          </span>
          <div className="private">
            <Lock size={13} /> 个人知识空间
          </div>
        </header>
        <main>
          {offline && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <label className="primary" style={{ cursor: "pointer" }}>
                导入书稿
                <input
                  style={{ maxWidth: 145 }}
                  type="file"
                  multiple
                  accept=".md,.txt"
                  onChange={(e) => {
                    importFiles(Array.from(e.target.files || []));
                    e.target.value = "";
                  }}
                />
              </label>
              <span className="muted">
                公开体验版 · Markdown 和 TXT 仅在当前页面读取，刷新后清除。
              </span>
            </div>
          )}
          {tab === "书架" && (
            <>
              <section className="heading">
                <div>
                  <span className="eyebrow">THE PERSONAL LIBRARY</span>
                  <h1>
                    我的书架<span>每一本，都从我的思考出发。</span>
                  </h1>
                </div>
                <button
                  className="primary"
                  onClick={() => setTab(offline ? "知识库" : "写一本书")}
                >
                  {offline ? <Search size={18} /> : <Plus size={18} />}
                  {offline ? "搜索知识库" : "写一本新书"}
                </button>
              </section>
              <section className="hero">
                <div className="hero-copy">
                  <span className="hero-label">
                    <PenLine size={15} /> 从一个好奇的问题开始
                  </span>
                  <h2>
                    让积累的知识，
                    <br />
                    长成下一本书。
                  </h2>
                  <p>
                    {offline
                      ? "读一篇示例笔记，或导入自己的书稿。"
                      : "给一个话题，从你的书评与创作中寻找线索。"}
                    <br />
                    {offline
                      ? "输入关键词，就能在书架上找到相关段落。"
                      : "沿着熟悉的经验，写出一本属于自己的短书。"}
                  </p>
                  <button
                    onClick={() =>
                      offline ? setReader(books[0] || null) : setTab("写一本书")
                    }
                  >
                    {offline ? "开始阅读" : "开始我的下一本书"}{" "}
                    {offline ? <BookOpen size={16} /> : <Plus size={16} />}
                  </button>
                </div>
                <div className="book-art" aria-hidden="true">
                  <div className="art-back">思考的痕迹</div>
                  <div className="art-book">
                    <span>我的书房 · 个人知识文库</span>
                    <b>
                      读过的世界
                      <br />
                      写下的自己
                    </b>
                    <div className="orbit one" />
                    <div className="orbit two" />
                    <small>从知识，到一本书</small>
                  </div>
                </div>
              </section>
              <div className="stats">
                <div>
                  <strong>
                    {stats.documents || "—"}
                    <small>篇</small>
                  </strong>
                  <span>{offline ? "本地文本" : "个人原创文章"}</span>
                </div>
                <div>
                  <strong>
                    {stats.characters
                      ? stats.characters < 10000
                        ? stats.characters
                        : (stats.characters / 10000).toFixed(1)
                      : "—"}
                    <small>{stats.characters < 10000 ? "字" : "万字"}</small>
                  </strong>
                  <span>知识库积累</span>
                </div>
                <div>
                  <strong>
                    {books.length}
                    <small>本</small>
                  </strong>
                  <span>书架中的电子书</span>
                </div>
                <div>
                  <strong>
                    20,000<small>字以内</small>
                  </strong>
                  <span>每本新书的篇幅</span>
                </div>
              </div>
              <div className="shelf-head">
                <div className="filters">
                  {["全部", "已完成", "写作中"].map((f) => (
                    <button
                      className={filter === f ? "active" : ""}
                      onClick={() => setFilter(f)}
                      key={f}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <label className="search">
                  <Search size={17} />
                  <input
                    aria-label="搜索书架"
                    value={shelfQuery}
                    onChange={(e) => setShelfQuery(e.target.value)}
                    placeholder="搜索书名或话题"
                  />
                </label>
              </div>
              <div className="book-grid">
                {shown.map((b, i) => (
                  <article className="book-card" key={b.id}>
                    <button
                      className={"cover cover-" + (i % 4)}
                      onClick={() => setReader(b)}
                      aria-label={"阅读" + b.title}
                    >
                      {b.cover ? (
                        <img src={b.cover} alt={b.title + "封面"} />
                      ) : (
                        <>
                          <small>我的书房 · 知识文库</small>
                          <h3>{b.title}</h3>
                          <span>{b.topic}</span>
                          <div className="cover-line" />
                        </>
                      )}
                      <span className="book-badge">
                        {b.status === "writing"
                          ? "写作中"
                          : b.id.includes("100k")
                            ? "长篇原稿"
                            : "电子书"}
                      </span>
                    </button>
                    <h3>
                      <button onClick={() => setReader(b)}>{b.title}</button>
                    </h3>
                    <p>{b.subtitle}</p>
                    <div className="book-meta">
                      <span>
                        {b.words < 10000
                          ? b.words + " 字"
                          : (b.words / 10000).toFixed(1) + " 万字"}
                      </span>
                      <span>
                        {b.status === "writing"
                          ? `${b.parts?.length || 0}/6 章`
                          : b.imported
                            ? "已导入"
                            : "已完成"}
                      </span>
                    </div>
                    {b.status === "writing" && (
                      <button
                        className="resume"
                        disabled={busy}
                        onClick={() => write(b)}
                      >
                        继续写作
                      </button>
                    )}
                  </article>
                ))}
              </div>
              {loaded && !shown.length && (
                <div className="empty">还没有匹配的书。试试新的话题吧。</div>
              )}
            </>
          )}
          {tab === "写一本书" && (
            <>
              <div className="heading">
                <div>
                  <span className="eyebrow">A BOOK OF YOUR OWN</span>
                  <h1>今天，想弄懂什么？</h1>
                  <p>从你的知识出发，让一个话题变成一本短书。</p>
                </div>
              </div>
              <div className="write-layout">
                <section className="compose">
                  <h2>
                    <PenLine size={21} /> 新书工作台
                  </h2>
                  <label htmlFor="topic">我想写的话题</label>
                  <textarea
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    maxLength={160}
                    placeholder="例如：AI 时代，普通家庭该如何培养孩子的学习能力？"
                    disabled={busy}
                  />
                  <div className="suggestions">
                    {[
                      "AI时代的教育与学习",
                      "读书与个人成长",
                      "产品与商业思维",
                    ].map((t) => (
                      <button
                        key={t}
                        disabled={busy}
                        onClick={() => setTopic(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="writing-spec">
                    <span>6 个章节</span>
                    <span>目标 1.2–1.8 万字</span>
                    <span>上限 2 万字</span>
                  </div>
                  <button
                    className="primary generate"
                    onClick={() => write()}
                    disabled={busy || !topic.trim() || !ready}
                  >
                    {busy ? (
                      <LoaderCircle className="spin" size={18} />
                    ) : (
                      <PenLine size={18} />
                    )}{" "}
                    {busy
                      ? "正在写作"
                      : ready
                        ? "开始写这本书"
                        : "等待连接写作模型"}
                  </button>
                  {!ready && (
                    <p className="notice">
                      {offline ? (
                        <a href="https://github.com/jiawen-w/my-books#启用写作">
                          此公开版支持阅读与检索。自动写书需要独立部署服务端，查看指南。
                        </a>
                      ) : (
                        "自动写书需先配置服务端 OPENAI_API_KEY。"
                      )}
                    </p>
                  )}
                  <div role="status" className="progress">
                    {progress}
                  </div>
                  <p className="muted">
                    写作时请保持页面打开。中断后，可在书架继续已保存的章节。
                  </p>
                </section>
                <aside className="method">
                  <span className="eyebrow">你的写作底色</span>
                  <h2>
                    用你熟悉的语言，
                    <br />
                    理解新的问题。
                  </h2>
                  {[
                    ["检索自己的知识", "从豆瓣书评、知乎创作中寻找相关素材。"],
                    ["沿着你的经验展开", "根据个人档案选择合适的表达与类比。"],
                    [
                      "保留思考的来源",
                      "正文标记引用编号，书末附原始文章链接。",
                    ],
                    [
                      "写完，回到你的书架",
                      "逐章保存，在线阅读或导出 Markdown。",
                    ],
                  ].map(([t, p]) => (
                    <div className="method-item" key={t}>
                      <Check size={17} />
                      <div>
                        <b>{t}</b>
                        <p>{p}</p>
                      </div>
                    </div>
                  ))}
                </aside>
              </div>
            </>
          )}
          {tab === "知识库" && (
            <>
              <div className="heading">
                <div>
                  <span className="eyebrow">YOUR KNOWLEDGE, CONNECTED</span>
                  <h1>积累，都是素材。</h1>
                  <p>
                    {offline ? (
                      `共 ${localDocs.length} 篇本地文本`
                    ) : (
                      <>
                        {" "}
                        已导入 {stats.douban || 0} 篇豆瓣书评与{" "}
                        {stats.zhihu || 0} 篇知乎创作。
                      </>
                    )}
                  </p>
                </div>
              </div>
              <section className="knowledge-search">
                <Search size={22} />
                <input
                  placeholder="搜索你写过的观点、读过的书、关心的话题…"
                  aria-label="搜索知识库"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </section>
              <p className="muted">
                {offline
                  ? "搜索示例和已导入的书稿。"
                  : "当前为本地知识库的导入快照；目录更新后需重新同步到站点。"}
              </p>
              {!query && (
                <div className="empty">
                  <Database size={38} />
                  <h2>从一段熟悉的思考开始</h2>
                  <p>输入关键词，查看原文与可用于写作的素材。</p>
                </div>
              )}
              {query && results.length === 0 && (
                <div className="empty">未找到相关内容，请尝试其他关键词。</div>
              )}
              {results.map((d) => (
                <article className="result" key={d.id}>
                  <div>
                    <span className="tag">{d.kind}</span>
                    <small>{d.date?.slice(0, 10)}</small>
                  </div>
                  <h3>{d.title}</h3>
                  <p>
                    {d.text
                      .slice(
                        Math.max(
                          0,
                          d.text
                            .toLowerCase()
                            .indexOf(query.trim().toLowerCase()) - 70,
                        ),
                      )
                      .slice(0, 280)}
                    {d.text.length > 280 ? "…" : ""}
                  </p>
                  {offline && (
                    <button onClick={() => setReader(books[d.id])}>
                      阅读原文
                    </button>
                  )}
                  {d.url && (
                    <a href={d.url} target="_blank" rel="noreferrer">
                      查看原文
                    </a>
                  )}
                </article>
              ))}
            </>
          )}
          {error && (
            <div className="error" role="alert">
              {error}
              <button aria-label="关闭提示" onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}
          <footer>
            <span>My Books · 私人书房</span>
            <span>读有所思，思有所写。</span>
          </footer>
        </main>
      </div>
      {reader && (
        <div className="modal">
          <section
            className="reader"
            role="dialog"
            aria-modal="true"
            aria-label={reader.title}
          >
            <div className="reader-toolbar">
              <button onClick={() => setReader(null)}>
                <X size={20} />
                返回书架
              </button>
              <div>
                <button onClick={() => download(reader)}>
                  <Download size={17} />
                  Markdown
                </button>
                {reader.epub && (
                  <a href={reader.epub} download>
                    <Download size={17} />
                    EPUB
                  </a>
                )}
                <button onClick={() => window.print()}>打印 / PDF</button>
              </div>
            </div>
            <article>
              <span className="eyebrow">我的书房 · 私人文库</span>
              <h1>{reader.title}</h1>
              <p className="reader-sub">{reader.subtitle}</p>
              {reader.status === "writing" && (
                <p className="notice">
                  此书正在写作，已完成 {reader.parts?.length || 0}/6 章。
                </p>
              )}
              <div className="reader-content">
                {reader.content
                  .split("\n")
                  .map((line, i) =>
                    line.startsWith("### ") ? (
                      <h3 key={i}>{line.slice(4)}</h3>
                    ) : line.startsWith("## ") ? (
                      <h2 key={i}>{line.slice(3)}</h2>
                    ) : line.startsWith("# ") ? null : (
                      <p key={i}>{line}</p>
                    ),
                  )}
              </div>
            </article>
          </section>
        </div>
      )}
    </div>
  );
}
