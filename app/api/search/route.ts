import { search } from "../../../lib/library";
export async function GET(req: Request) {
  return Response.json(
    search(new URL(req.url).searchParams.get("q") || "", 30),
  );
}
