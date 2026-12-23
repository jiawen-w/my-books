import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  cpSync,
} from "node:fs";
import { join } from "node:path";
const base = "private";
const read = (file) => readFileSync(join(base, file), "utf8");
const docs = [],
  books = [];
let profile = "用具体场景讲清问题，明确标注来源，避免虚构细节。";
if (existsSync(base)) {
  for (const [file, kind] of [
    ["douban_reviews", "豆瓣书评"],
    ["zhihu_creations", "知乎创作"],
  ]) {
    const path = "knowledge-base/" + file + ".json";
    if (!existsSync(join(base, path))) continue;
    for (const { title, text, url, date } of JSON.parse(read(path))) {
      if (!title || typeof text !== "string" || !/^https?:\/\//i.test(url))
        throw Error("检查文章字段 " + path);
      docs.push({
        id: String(docs.length + 1),
        kind,
        title: String(title),
        text,
        url,
        date: String(date || ""),
      });
    }
  }
  if (!docs.length) throw Error("private/ 中未找到可导入的文章，请参阅 README");
  if (existsSync(join(base, "my_knowledge_profile.md")))
    profile = read("my_knowledge_profile.md");
  if (existsSync("private/books"))
    for (const id of readdirSync("private/books")) {
      if (!/^[a-z0-9_-]+$/i.test(id)) continue;
      const dir = "books/" + id + "/";
      if (!existsSync(join(base, dir, "book.json"))) continue;
      const {
        title,
        subtitle = "",
        topic = "",
      } = JSON.parse(read(dir + "book.json"));
      const content = read(dir + id + "_full.md");
      const book = {
        id,
        title,
        subtitle,
        topic,
        content,
        imported: true,
        words: content.replace(/\s/g, "").length,
      };
      for (const [field, file] of [
        ["cover", "cover.png"],
        ["epub", id + ".epub"],
      ]) {
        if (!existsSync(join(base, dir, file))) continue;
        mkdirSync("public/" + dir, { recursive: true });
        cpSync(join(base, dir, file), "public/" + dir + file);
        book[field] = "/" + dir + file;
      }
      books.push(book);
    }
} else {
  const notes = [
    "读完一章，合上书，试着写出一个还没弄懂的问题。",
    "隔天再读笔记，用自己的话解释昨天的例子，标出想不起来的部分。",
    "找一件生活中的小事，试试书里的方法，记下哪些地方不适用。",
  ];
  notes.forEach((text, i) =>
    docs.push({
      id: String(i + 1),
      kind: i ? "知乎创作" : "豆瓣书评",
      title: ["读书时怎样提问", "读书笔记如何复习", "读书之后的实践"][i],
      text,
      url: "https://example.org/#note-" + i,
      date: "",
    }),
  );
  books.push({
    id: "demo",
    title: "读完之后",
    subtitle: "示例短文 · 三个读书练习",
    topic: "读书",
    content: notes.join("\n\n"),
    words: notes.join("").length,
    imported: true,
  });
}
mkdirSync("data", { recursive: true });
for (const [name, value] of Object.entries({ knowledge: docs, profile, books }))
  writeFileSync("data/" + name + ".json", JSON.stringify(value));
