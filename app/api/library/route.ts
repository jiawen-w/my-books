import { env } from "cloudflare:workers";
import { docs, imported } from "../../../lib/library";
export async function GET() {
  const bucket = (env as any).BUCKET;
  let saved: any[] = [];
  if (bucket) {
    const list = await bucket.list({ prefix: "books/" });
    saved = (
      await Promise.all(
        list.objects.map(async (o: any) => {
          const v = await bucket.get(o.key);
          return v ? await v.json() : null;
        }),
      )
    ).filter(Boolean);
  }
  return Response.json(
    {
      books: [
        ...saved.sort((a, b) => b.created_at.localeCompare(a.created_at)),
        ...imported,
      ],
      stats: {
        documents: docs.length,
        douban: docs.filter((d) => d.kind === "豆瓣书评").length,
        zhihu: docs.filter((d) => d.kind === "知乎创作").length,
        characters: docs.reduce((s, d) => s + d.text.length, 0),
      },
      ready: Boolean((env as any).OPENAI_API_KEY),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
