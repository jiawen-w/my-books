import { createRoot } from "react-dom/client";
import { useState } from "react";
import catalog from "./catalog.json";
import "./shelf.css";

import Articles from "./Articles";
function Shelf() {
  const archive = new URLSearchParams(location.search).has("articles");
  const [q, setQ] = useState("");
  const shown = catalog.filter((b) =>
    [b.title, b.subtitle, b.tag]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="collection">
      <header>
        <div className="mark">远</div>
        <b>远行客的书房</b>
        <nav>
          <a aria-current={!archive ? "page" : undefined} href="./">
            电子书
          </a>
          <a aria-current={archive ? "page" : undefined} href="?articles=1">
            文章集 · 797
          </a>
        </nav>
      </header>
      {archive ? (
        <Articles />
      ) : (
        <main>
          <section>
            <div>
              <h1>我的电子书</h1>
              <p>远行客 著　·　4 部作品，5 个版本</p>
            </div>
            <input
              type="search"
              aria-label="搜索电子书"
              placeholder="搜索书名或主题"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </section>
          <div className="shelf">
            {shown.map((b) => (
              <article key={b.slug}>
                <a
                  href={"./books/" + b.slug + ".html"}
                  aria-label={"阅读" + b.title + " " + b.tag}
                >
                  <img
                    width="1200"
                    height="1800"
                    src={"./books/" + b.slug + ".png"}
                    alt={b.title + "封面"}
                  />
                </a>
                <small>{b.tag}</small>
                <h2>
                  <a href={"./books/" + b.slug + ".html"}>{b.title}</a>
                </h2>
                <p>{b.subtitle}</p>
                <div className="actions">
                  <a href={"./books/" + b.slug + ".html"}>在线阅读</a>
                  <a download href={"./books/" + b.slug + ".epub"}>
                    下载 EPUB
                  </a>
                </div>
              </article>
            ))}
          </div>
          {!shown.length && <p>没有找到这本书，试试“学习”或“软件工程”。</p>}
        </main>
      )}
      <footer>
        © 远行客　·　<a href="?local=1">阅读本地文件</a>
        　·　文章、电子书与封面版权归作者及相应权利人所有。
      </footer>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
if (new URLSearchParams(location.search).has("local")) {
  Promise.all([import("../app/page"), import("../app/globals.css")]).then(
    ([{ default: Home }]) => root.render(<Home offline />),
  );
} else root.render(<Shelf />);
