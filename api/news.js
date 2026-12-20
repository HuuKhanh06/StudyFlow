import { collect } from "../lib/news.js";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const feed = await collect(async (url) => {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(6500),
      redirect: "error",
    });
    if (!response.ok) throw Error("Source unavailable");
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      if ((size += chunk.length) > 4000000) throw Error("Source too large");
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString("utf8");
  });
  if (feed.items.length)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=1800, stale-while-revalidate=300",
    );
  res.status(feed.items.length ? 200 : 503).json(feed);
}
